-- =====================================================================================================
-- 0003_escola.sql — Escola com planos, matérias, exercícios e pagamentos
--
-- Complementa 0001_init.sql (profiles, courses, modules, lessons, enrollments, lesson_progress) com o que
-- o portal novo precisa: planos por curso, matérias (courses > subjects > modules > lessons), aulas grátis,
-- exercícios com correção no servidor, respostas dos alunos e histórico de pagamentos.
--
-- O conteúdo (cursos, planos, matérias, aulas e exercícios) é gerado a partir de src/config/courses.ts:
--   node --experimental-strip-types scripts/seed-from-config.ts > supabase/seed-escola.sql
-- Rode esta migração e depois o seed-escola.sql no SQL Editor do Supabase.
-- =====================================================================================================

begin;

-- ---------------------------------------------------------------- cursos: cor e chamada
alter table public.courses add column if not exists color text;
alter table public.courses add column if not exists tagline text;
alter table public.courses add column if not exists position int not null default 0;

-- ---------------------------------------------------------------- planos
create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  code text not null check (code in ('mensal', 'semestral', 'anual')),
  name text not null,
  months int not null check (months > 0),
  monthly_cents int not null check (monthly_cents >= 0),
  includes text[] not null default '{}',
  recommended boolean not null default false,
  active boolean not null default true,
  unique (course_id, code)
);
alter table public.plans enable row level security;
drop policy if exists "plans: todos veem os ativos" on public.plans;
create policy "plans: todos veem os ativos" on public.plans for select using (active or public.has_role('admin'));
drop policy if exists "plans: admin altera" on public.plans;
create policy "plans: admin altera" on public.plans for all
  using (public.has_role('admin')) with check (public.has_role('admin'));

-- ---------------------------------------------------------------- matérias
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  title text not null,
  position int not null default 0
);
create index if not exists subjects_course_idx on public.subjects (course_id, position);
alter table public.subjects enable row level security;
drop policy if exists "subjects: ver" on public.subjects;
create policy "subjects: ver" on public.subjects for select
  using (exists (select 1 from public.courses c where c.id = course_id and (c.published or public.is_staff())));
drop policy if exists "subjects: staff altera" on public.subjects;
create policy "subjects: staff altera" on public.subjects for all
  using (public.is_staff()) with check (public.is_staff());

alter table public.modules add column if not exists subject_id uuid references public.subjects (id) on delete set null;
create index if not exists modules_subject_idx on public.modules (subject_id, position);

-- ---------------------------------------------------------------- aulas grátis (amostra sem login)
alter table public.lessons add column if not exists free boolean not null default false;

-- ---------------------------------------------------------------- matrícula com plano e validade
alter table public.enrollments add column if not exists plan_id uuid references public.plans (id) on delete set null;
alter table public.enrollments add column if not exists activated_at timestamptz;
alter table public.enrollments add column if not exists expires_at timestamptz;
-- Matrícula nova nasce pendente; vira "ativa" quando o webhook confirma o pagamento.
alter table public.enrollments alter column status set default 'pendente';

-- Matriculado = matrícula ativa e dentro da validade.
create or replace function public.is_enrolled(course uuid)
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.enrollments
    where user_id = auth.uid() and course_id = course and status = 'ativa'
      and (expires_at is null or expires_at > now())
  )
$$;

-- Pode ver a aula: staff; qualquer pessoa, se a aula for grátis; aluno matriculado, se publicada.
create or replace function public.can_view_lesson(lesson uuid)
returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_staff() or exists (
    select 1
    from public.lessons l
    join public.modules m on m.id = l.module_id
    where l.id = lesson and l.published and (l.free or public.is_enrolled(m.course_id))
  )
$$;

-- ---------------------------------------------------------------- exercícios
-- Exercício da aula (lesson_id) ou do módulo (module_id, vale para as aulas sem exercício próprio).
create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid references public.lessons (id) on delete cascade,
  module_id uuid references public.modules (id) on delete cascade,
  prompt text not null,
  -- [{"id":"a","text":"..."}, ...]
  choices jsonb not null,
  answer text not null,
  explanation text not null default '',
  position int not null default 0,
  check ((lesson_id is null) <> (module_id is null))
);
create index if not exists exercises_lesson_idx on public.exercises (lesson_id, position);
create index if not exists exercises_module_idx on public.exercises (module_id, position);
alter table public.exercises enable row level security;
drop policy if exists "exercises: ver se pode ver a aula" on public.exercises;
create policy "exercises: ver se pode ver a aula" on public.exercises for select using (
  public.is_staff()
  or (lesson_id is not null and public.can_view_lesson(lesson_id))
  or (module_id is not null and exists (
    select 1 from public.modules m where m.id = module_id and public.is_enrolled(m.course_id)
  ))
);
drop policy if exists "exercises: staff altera" on public.exercises;
create policy "exercises: staff altera" on public.exercises for all
  using (public.is_staff()) with check (public.is_staff());
-- O gabarito não sai para o navegador: alunos leem só enunciado e alternativas.
-- A correção acontece em public.answer_exercise (abaixo).
revoke select on public.exercises from anon, authenticated;
grant select (id, lesson_id, module_id, prompt, choices, position) on public.exercises to anon, authenticated;

-- ---------------------------------------------------------------- respostas
create table if not exists public.exercise_answers (
  user_id uuid not null references public.profiles (id) on delete cascade,
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  choice text not null,
  correct boolean not null,
  answered_at timestamptz not null default now(),
  primary key (user_id, exercise_id)
);
alter table public.exercise_answers enable row level security;
drop policy if exists "answers: ver as próprias ou staff" on public.exercise_answers;
create policy "answers: ver as próprias ou staff" on public.exercise_answers for select
  using (user_id = auth.uid() or public.is_staff());
drop policy if exists "answers: apagar as próprias (refazer a lista)" on public.exercise_answers;
create policy "answers: apagar as próprias (refazer a lista)" on public.exercise_answers for delete
  using (user_id = auth.uid());
-- Sem policy de insert: só a função abaixo grava (com a correção calculada no servidor).

create or replace function public.answer_exercise(exercise uuid, picked text)
returns table (correct boolean, answer text, explanation text)
language plpgsql security definer set search_path = public as $$
declare
  e public.exercises;
  can boolean;
begin
  if auth.uid() is null then
    raise exception 'login necessário';
  end if;
  select * into e from public.exercises where id = exercise;
  if not found then
    raise exception 'exercício não encontrado';
  end if;
  can := public.is_staff()
    or (e.lesson_id is not null and public.can_view_lesson(e.lesson_id))
    or (e.module_id is not null and exists (
      select 1 from public.modules m where m.id = e.module_id and public.is_enrolled(m.course_id)
    ));
  if not can then
    raise exception 'sem acesso a este exercício';
  end if;
  insert into public.exercise_answers (user_id, exercise_id, choice, correct)
  values (auth.uid(), exercise, picked, picked = e.answer)
  on conflict (user_id, exercise_id) do update
    set choice = excluded.choice, correct = excluded.correct, answered_at = now();
  return query select picked = e.answer, e.answer, e.explanation;
end;
$$;
revoke all on function public.answer_exercise(uuid, text) from public;
grant execute on function public.answer_exercise(uuid, text) to authenticated;

-- ---------------------------------------------------------------- pagamentos
do $$ begin
  create type public.payment_status as enum ('pendente', 'pago', 'recusado', 'estornado');
exception when duplicate_object then null; end $$;

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references public.enrollments (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete restrict,
  -- "mercadopago", "stripe"... (PAYMENT_PROVIDER)
  provider text not null,
  -- Identificador da cobrança no provedor; o webhook procura por ele.
  provider_ref text,
  method text not null check (method in ('pix', 'cartao')),
  amount_cents int not null check (amount_cents >= 0),
  installments int not null default 1 check (installments between 1 and 12),
  -- Só bandeira e 4 últimos dígitos. Nunca o número do cartão.
  card_label text,
  status public.payment_status not null default 'pendente',
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  unique (provider, provider_ref)
);
create index if not exists payments_user_idx on public.payments (user_id, created_at desc);
alter table public.payments enable row level security;
drop policy if exists "payments: ver os próprios ou admin" on public.payments;
create policy "payments: ver os próprios ou admin" on public.payments for select
  using (user_id = auth.uid() or public.has_role('admin'));
-- Sem insert/update para alunos: a rota de checkout e o webhook (service_role) gravam.

commit;
