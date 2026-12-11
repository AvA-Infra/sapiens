-- =====================================================================================================
-- 0004_pism.sql: plataforma Aprovação PISM (acesso por token, sessão única, aulas, lives, questões,
-- simulados, plano de estudos, agenda, avisos, notificações e auditoria).
--
-- IDEMPOTENTE: pode rodar mais de uma vez (create ... if not exists, drop policy if exists, create or replace).
-- SÓ ACRESCENTA: não altera nem apaga as tabelas do site antigo (courses, lessons, enrollments...), que
-- continua funcionando até a troca. A limpeza do que era de pagamento fica em 0006_limpeza_pos_pism.sql.
--
-- Princípios: RLS em todas as tabelas; o navegador nunca lê gabarito nem resolução antes de responder;
-- escritas sensíveis (tokens, sessões, auditoria) só pela service_role, no servidor; dados de demonstração
-- levam is_demo = true e saem com `npm run demo:reset`.
-- =====================================================================================================

begin;

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------------ perfis: campos novos
alter table public.profiles add column if not exists whatsapp text;
alter table public.profiles add column if not exists apelido text;
alter table public.profiles add column if not exists sessao_ativa uuid;
alter table public.profiles add column if not exists trocas_liberadas_em timestamptz;
alter table public.profiles add column if not exists bloqueado boolean not null default false;
alter table public.profiles add column if not exists is_demo boolean not null default false;
-- Pelo navegador só se edita nome, WhatsApp e apelido (e o papel, que a policy de 0001 restringe ao admin;
-- o painel do site antigo usa isso). Sessão ativa, bloqueio e liberação de trocas: só o servidor.
revoke update on public.profiles from anon, authenticated;
grant update (nome, role, whatsapp, apelido) on public.profiles to authenticated;

-- ------------------------------------------------------------------ helpers de papel
create or replace function public.pism_is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select role = 'admin' from public.profiles where id = auth.uid()), false)
$$;

create or replace function public.pism_is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select role in ('professor', 'admin') from public.profiles where id = auth.uid()), false)
$$;

-- ------------------------------------------------------------------ configuração (linha única)
create table if not exists public.pism_config (
  id int primary key default 1 check (id = 1),
  prova_data timestamptz,
  prova_rotulo text not null default 'PISM',
  -- Nota máxima de cada módulo, para a calculadora (estimativa). Ex.: {"1": 100, "2": 100, "3": 100}
  calc_max jsonb not null default '{"1": 100, "2": 100, "3": 100}',
  limite_trocas_semana int not null default 3 check (limite_trocas_semana >= 0),
  token_validade_dias int not null default 7 check (token_validade_dias between 1 and 90),
  atualizado_em timestamptz not null default now()
);
insert into public.pism_config (id) values (1) on conflict (id) do nothing;
alter table public.pism_config enable row level security;
drop policy if exists "config: todos leem" on public.pism_config;
create policy "config: todos leem" on public.pism_config for select using (true);
drop policy if exists "config: admin altera" on public.pism_config;
create policy "config: admin altera" on public.pism_config for update
  using (public.pism_is_admin()) with check (public.pism_is_admin());

-- ------------------------------------------------------------------ turmas e disciplinas
create table if not exists public.turmas (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  tipo text not null check (tipo in ('pism1', 'pism2', 'pism3', 'revisao', 'demo')),
  -- Módulos do PISM que a turma enxerga (aulas, questões e simulados).
  modulos int[] not null default '{1}',
  ano int,
  ativa boolean not null default true,
  is_demo boolean not null default false,
  criado_em timestamptz not null default now()
);

create table if not exists public.turma_professores (
  turma_id uuid not null references public.turmas (id) on delete cascade,
  professor_id uuid not null references public.profiles (id) on delete cascade,
  primary key (turma_id, professor_id)
);

create table if not exists public.disciplinas (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  slug text not null unique,
  cor text not null default '#1f4fbf',
  ordem int not null default 0
);

create table if not exists public.professor_disciplinas (
  professor_id uuid not null references public.profiles (id) on delete cascade,
  disciplina_id uuid not null references public.disciplinas (id) on delete cascade,
  pode_editar boolean not null default true,
  primary key (professor_id, disciplina_id)
);

-- ------------------------------------------------------------------ acesso por token
create table if not exists public.acessos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  nome text not null,
  whatsapp text not null,
  email text,
  turma_id uuid not null references public.turmas (id) on delete restrict,
  inicio date not null default current_date,
  vencimento date not null,
  responsavel_nome text,
  responsavel_whatsapp text,
  status text not null default 'pendente' check (status in ('pendente', 'ativo', 'bloqueado')),
  ativado_em timestamptz,
  termos_versao text,
  termos_aceite_em timestamptz,
  observacoes text,
  criado_por uuid references public.profiles (id) on delete set null,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  is_demo boolean not null default false,
  check (vencimento >= inicio)
);
create index if not exists acessos_user_idx on public.acessos (user_id);
create index if not exists acessos_turma_idx on public.acessos (turma_id);

create table if not exists public.tokens_ativacao (
  id uuid primary key default gen_random_uuid(),
  acesso_id uuid not null references public.acessos (id) on delete cascade,
  -- SHA-256 do token normalizado. O token em texto nunca é gravado.
  token_hash text not null unique,
  -- Só os 4 últimos caracteres, para o admin reconhecer qual token mandou.
  final text not null,
  expira_em timestamptz not null,
  usado_em timestamptz,
  revogado_em timestamptz,
  criado_por uuid references public.profiles (id) on delete set null,
  criado_em timestamptz not null default now()
);
create index if not exists tokens_acesso_idx on public.tokens_ativacao (acesso_id, criado_em desc);

create table if not exists public.sessoes (
  -- id da sessão do Supabase Auth (claim session_id do JWT).
  id uuid primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  dispositivo_id text,
  dispositivo text not null default 'Navegador',
  ip_aprox text,
  troca boolean not null default false,
  criado_em timestamptz not null default now(),
  ultimo_acesso_em timestamptz not null default now(),
  encerrado_em timestamptz,
  motivo_encerramento text
);
create index if not exists sessoes_user_idx on public.sessoes (user_id, criado_em desc);

-- Módulos que o usuário enxerga: turmas com acesso ativo e dentro da validade.
create or replace function public.pism_meus_modulos()
returns int[] language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(distinct m), '{}')
  from public.acessos a
  join public.turmas t on t.id = a.turma_id
  cross join lateral unnest(t.modulos) m
  where a.user_id = auth.uid() and a.status = 'ativo'
    and current_date between a.inicio and a.vencimento
$$;

create or replace function public.pism_minhas_turmas()
returns uuid[] language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(distinct x), '{}') from (
    select a.turma_id as x from public.acessos a
    where a.user_id = auth.uid() and a.status = 'ativo' and current_date between a.inicio and a.vencimento
    union
    select tp.turma_id from public.turma_professores tp where tp.professor_id = auth.uid()
  ) s
$$;

create or replace function public.pism_acesso_ativo()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.acessos a
    where a.user_id = auth.uid() and a.status = 'ativo' and current_date between a.inicio and a.vencimento
  )
$$;

-- Professor pode editar conteúdo desta disciplina (admin pode tudo).
create or replace function public.pism_edita_disciplina(d uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.pism_is_admin() or exists (
    select 1 from public.professor_disciplinas pd
    where pd.professor_id = auth.uid() and pd.disciplina_id = d and pd.pode_editar
  )
$$;

-- Professor dá aula nesta turma (admin: todas).
create or replace function public.pism_leciona_turma(t uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.pism_is_admin() or exists (
    select 1 from public.turma_professores tp where tp.professor_id = auth.uid() and tp.turma_id = t
  )
$$;

-- ------------------------------------------------------------------ conteúdo: assuntos e aulas
create table if not exists public.assuntos (
  id uuid primary key default gen_random_uuid(),
  disciplina_id uuid not null references public.disciplinas (id) on delete cascade,
  modulo int not null check (modulo between 1 and 3),
  titulo text not null,
  ordem int not null default 0,
  is_demo boolean not null default false
);
create index if not exists assuntos_disc_idx on public.assuntos (disciplina_id, modulo, ordem);

create table if not exists public.lives (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descricao text,
  professor_id uuid references public.profiles (id) on delete set null,
  disciplina_id uuid references public.disciplinas (id) on delete set null,
  inicio timestamptz not null,
  duracao_min int not null default 60 check (duracao_min > 0),
  plataforma text not null default 'zoom' check (plataforma in ('zoom', 'youtube', 'link')),
  zoom_reuniao_id text,
  zoom_senha text,
  url text,
  material_url text,
  gravacao_url text,
  is_demo boolean not null default false,
  criado_por uuid references public.profiles (id) on delete set null,
  criado_em timestamptz not null default now()
);
create index if not exists lives_inicio_idx on public.lives (inicio);

create table if not exists public.live_turmas (
  live_id uuid not null references public.lives (id) on delete cascade,
  turma_id uuid not null references public.turmas (id) on delete cascade,
  primary key (live_id, turma_id)
);

create table if not exists public.aulas (
  id uuid primary key default gen_random_uuid(),
  assunto_id uuid not null references public.assuntos (id) on delete cascade,
  titulo text not null,
  descricao text,
  ordem int not null default 0,
  video_provedor text not null default 'arquivo' check (video_provedor in ('youtube', 'bunny', 'panda', 'arquivo')),
  video_ref text,
  duracao_seg int,
  publicada boolean not null default false,
  -- Aula criada a partir da gravação de uma live.
  live_id uuid references public.lives (id) on delete set null,
  is_demo boolean not null default false,
  criado_por uuid references public.profiles (id) on delete set null,
  criado_em timestamptz not null default now()
);
create index if not exists aulas_assunto_idx on public.aulas (assunto_id, ordem);
create unique index if not exists aulas_live_uidx on public.aulas (live_id) where live_id is not null;

create table if not exists public.aula_materiais (
  id uuid primary key default gen_random_uuid(),
  aula_id uuid not null references public.aulas (id) on delete cascade,
  nome text not null,
  url text not null,
  ordem int not null default 0
);

create table if not exists public.aula_progresso (
  user_id uuid not null references public.profiles (id) on delete cascade,
  aula_id uuid not null references public.aulas (id) on delete cascade,
  posicao_seg int not null default 0,
  concluida boolean not null default false,
  atualizado_em timestamptz not null default now(),
  primary key (user_id, aula_id)
);

create table if not exists public.aula_anotacoes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  aula_id uuid not null references public.aulas (id) on delete cascade,
  tempo_seg int not null default 0,
  texto text not null check (length(texto) between 1 and 2000),
  criado_em timestamptz not null default now()
);
create index if not exists anotacoes_idx on public.aula_anotacoes (user_id, aula_id, tempo_seg);

create table if not exists public.aula_duvidas (
  id uuid primary key default gen_random_uuid(),
  aula_id uuid not null references public.aulas (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  texto text not null check (length(texto) between 3 and 2000),
  criado_em timestamptz not null default now(),
  resposta text,
  respondida_por uuid references public.profiles (id) on delete set null,
  respondida_em timestamptz,
  is_demo boolean not null default false
);
create index if not exists duvidas_aula_idx on public.aula_duvidas (aula_id, criado_em);

-- Módulo de uma aula (via assunto) e se o usuário pode assisti-la.
create or replace function public.pism_pode_ver_aula(a uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.pism_is_staff() or exists (
    select 1 from public.aulas au join public.assuntos s on s.id = au.assunto_id
    where au.id = a and au.publicada and s.modulo = any (public.pism_meus_modulos())
  )
$$;

-- ------------------------------------------------------------------ questões
create table if not exists public.questoes (
  id uuid primary key default gen_random_uuid(),
  disciplina_id uuid not null references public.disciplinas (id) on delete cascade,
  assunto_id uuid references public.assuntos (id) on delete set null,
  modulo int not null check (modulo between 1 and 3),
  dificuldade int not null default 2 check (dificuldade between 1 and 3),
  tipo text not null default 'objetiva' check (tipo in ('objetiva', 'discursiva')),
  origem text not null default 'autoral' check (origem in ('pism', 'autoral', 'outra')),
  origem_detalhe text,
  -- Markdown com fórmulas KaTeX ($...$ e $$...$$).
  enunciado text not null,
  imagem_url text,
  -- [{"id":"a","texto":"..."}]; vazio nas discursivas.
  alternativas jsonb not null default '[]',
  gabarito text,
  resolucao text,
  resolucao_video_url text,
  pontos numeric not null default 1 check (pontos > 0),
  publicada boolean not null default true,
  is_exemplo boolean not null default false,
  is_demo boolean not null default false,
  criado_por uuid references public.profiles (id) on delete set null,
  criado_em timestamptz not null default now(),
  check (tipo = 'discursiva' or jsonb_array_length(alternativas) >= 2)
);
create index if not exists questoes_filtro_idx on public.questoes (modulo, disciplina_id, assunto_id, dificuldade);

create table if not exists public.questao_respostas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  questao_id uuid not null references public.questoes (id) on delete cascade,
  resposta text not null,
  -- null nas discursivas (o banco de questões mostra a resolução, sem nota).
  correta boolean,
  criado_em timestamptz not null default now()
);
create index if not exists respostas_user_idx on public.questao_respostas (user_id, questao_id, criado_em desc);

create table if not exists public.questao_favoritas (
  user_id uuid not null references public.profiles (id) on delete cascade,
  questao_id uuid not null references public.questoes (id) on delete cascade,
  criado_em timestamptz not null default now(),
  primary key (user_id, questao_id)
);

-- ------------------------------------------------------------------ simulados
create table if not exists public.simulados (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descricao text,
  modulo int not null check (modulo between 1 and 3),
  duracao_min int not null default 120 check (duracao_min > 0),
  abre_em timestamptz not null,
  fecha_em timestamptz not null,
  ranking boolean not null default true,
  publicado boolean not null default true,
  is_demo boolean not null default false,
  criado_por uuid references public.profiles (id) on delete set null,
  criado_em timestamptz not null default now(),
  check (fecha_em > abre_em)
);

create table if not exists public.simulado_turmas (
  simulado_id uuid not null references public.simulados (id) on delete cascade,
  turma_id uuid not null references public.turmas (id) on delete cascade,
  primary key (simulado_id, turma_id)
);

create table if not exists public.simulado_questoes (
  simulado_id uuid not null references public.simulados (id) on delete cascade,
  questao_id uuid not null references public.questoes (id) on delete restrict,
  ordem int not null default 0,
  pontos numeric not null default 1 check (pontos > 0),
  primary key (simulado_id, questao_id)
);

create table if not exists public.simulado_tentativas (
  id uuid primary key default gen_random_uuid(),
  simulado_id uuid not null references public.simulados (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  iniciado_em timestamptz not null default now(),
  prazo_em timestamptz not null,
  enviado_em timestamptz,
  status text not null default 'em_andamento' check (status in ('em_andamento', 'enviado', 'corrigido')),
  nota numeric,
  nota_max numeric,
  is_demo boolean not null default false,
  unique (simulado_id, user_id)
);

create table if not exists public.simulado_respostas (
  tentativa_id uuid not null references public.simulado_tentativas (id) on delete cascade,
  questao_id uuid not null references public.questoes (id) on delete cascade,
  resposta text,
  foto_path text,
  marcada boolean not null default false,
  tempo_seg int not null default 0,
  correta boolean,
  pontos numeric,
  comentario text,
  corrigido_por uuid references public.profiles (id) on delete set null,
  corrigido_em timestamptz,
  atualizado_em timestamptz not null default now(),
  primary key (tentativa_id, questao_id)
);

-- O aluno vê o simulado se está publicado, é de uma turma dele e de um módulo que ele enxerga.
create or replace function public.pism_pode_ver_simulado(s uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.pism_is_staff() or exists (
    select 1 from public.simulados si join public.simulado_turmas st on st.simulado_id = si.id
    where si.id = s and si.publicado and st.turma_id = any (public.pism_minhas_turmas())
  )
$$;

-- ------------------------------------------------------------------ plano de estudos
create table if not exists public.plano_perfil (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  modulo int not null check (modulo between 1 and 3),
  curso_pretendido text,
  -- Horas por dia da semana: {"seg": 2, "ter": 1.5, ...}
  disponibilidade jsonb not null default '{}',
  dificuldades uuid[] not null default '{}',
  turno_escola text check (turno_escola in ('manha', 'tarde', 'noite', 'nao')),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table if not exists public.plano_tarefas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  semana date not null,
  dia date not null,
  disciplina_id uuid references public.disciplinas (id) on delete set null,
  assunto_id uuid references public.assuntos (id) on delete set null,
  aula_id uuid references public.aulas (id) on delete set null,
  tipo text not null check (tipo in ('aula', 'questoes', 'revisao', 'simulado')),
  titulo text not null,
  minutos int not null default 30 check (minutos > 0),
  ordem int not null default 0,
  feita_em timestamptz,
  ajustada_por uuid references public.profiles (id) on delete set null,
  criado_em timestamptz not null default now()
);
create index if not exists tarefas_user_idx on public.plano_tarefas (user_id, semana, dia, ordem);

-- ------------------------------------------------------------------ agenda, avisos, notificações
create table if not exists public.eventos (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descricao text,
  tipo text not null check (tipo in ('aula_presencial', 'plantao', 'prazo_pism', 'escola')),
  inicio timestamptz not null,
  fim timestamptz,
  dia_inteiro boolean not null default false,
  local text,
  -- null = evento geral (todas as turmas).
  turma_id uuid references public.turmas (id) on delete cascade,
  is_demo boolean not null default false,
  criado_por uuid references public.profiles (id) on delete set null,
  criado_em timestamptz not null default now()
);
create index if not exists eventos_inicio_idx on public.eventos (inicio);

create table if not exists public.avisos (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  corpo text not null,
  fixado boolean not null default false,
  turma_id uuid references public.turmas (id) on delete cascade,
  autor_id uuid references public.profiles (id) on delete set null,
  publicado_em timestamptz not null default now(),
  is_demo boolean not null default false
);

create table if not exists public.notificacoes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  tipo text not null,
  titulo text not null,
  corpo text,
  link text,
  lida_em timestamptz,
  criado_em timestamptz not null default now()
);
create index if not exists notificacoes_user_idx on public.notificacoes (user_id, criado_em desc);

create table if not exists public.push_inscricoes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  criado_em timestamptz not null default now()
);

create table if not exists public.auditoria (
  id bigint generated always as identity primary key,
  ator_id uuid references public.profiles (id) on delete set null,
  acao text not null,
  entidade text not null,
  entidade_id text,
  detalhes jsonb not null default '{}',
  criado_em timestamptz not null default now()
);
create index if not exists auditoria_idx on public.auditoria (criado_em desc);

-- ================================================================== RLS
alter table public.turmas enable row level security;
alter table public.turma_professores enable row level security;
alter table public.disciplinas enable row level security;
alter table public.professor_disciplinas enable row level security;
alter table public.acessos enable row level security;
alter table public.tokens_ativacao enable row level security;
alter table public.sessoes enable row level security;
alter table public.assuntos enable row level security;
alter table public.lives enable row level security;
alter table public.live_turmas enable row level security;
alter table public.aulas enable row level security;
alter table public.aula_materiais enable row level security;
alter table public.aula_progresso enable row level security;
alter table public.aula_anotacoes enable row level security;
alter table public.aula_duvidas enable row level security;
alter table public.questoes enable row level security;
alter table public.questao_respostas enable row level security;
alter table public.questao_favoritas enable row level security;
alter table public.simulados enable row level security;
alter table public.simulado_turmas enable row level security;
alter table public.simulado_questoes enable row level security;
alter table public.simulado_tentativas enable row level security;
alter table public.simulado_respostas enable row level security;
alter table public.plano_perfil enable row level security;
alter table public.plano_tarefas enable row level security;
alter table public.eventos enable row level security;
alter table public.avisos enable row level security;
alter table public.notificacoes enable row level security;
alter table public.push_inscricoes enable row level security;
alter table public.auditoria enable row level security;

-- turmas: aluno vê as dele; equipe vê todas; admin altera.
drop policy if exists "turmas: ver" on public.turmas;
create policy "turmas: ver" on public.turmas for select
  using (public.pism_is_staff() or id = any (public.pism_minhas_turmas()));
drop policy if exists "turmas: admin altera" on public.turmas;
create policy "turmas: admin altera" on public.turmas for all
  using (public.pism_is_admin()) with check (public.pism_is_admin());

drop policy if exists "turma_professores: equipe vê" on public.turma_professores;
create policy "turma_professores: equipe vê" on public.turma_professores for select using (public.pism_is_staff());
drop policy if exists "turma_professores: admin altera" on public.turma_professores;
create policy "turma_professores: admin altera" on public.turma_professores for all
  using (public.pism_is_admin()) with check (public.pism_is_admin());

drop policy if exists "disciplinas: logados veem" on public.disciplinas;
create policy "disciplinas: logados veem" on public.disciplinas for select using (auth.uid() is not null);
drop policy if exists "disciplinas: admin altera" on public.disciplinas;
create policy "disciplinas: admin altera" on public.disciplinas for all
  using (public.pism_is_admin()) with check (public.pism_is_admin());

drop policy if exists "prof_disc: equipe vê" on public.professor_disciplinas;
create policy "prof_disc: equipe vê" on public.professor_disciplinas for select using (public.pism_is_staff());
drop policy if exists "prof_disc: admin altera" on public.professor_disciplinas;
create policy "prof_disc: admin altera" on public.professor_disciplinas for all
  using (public.pism_is_admin()) with check (public.pism_is_admin());

-- acessos: o aluno lê o próprio; admin tudo; professor vê os das turmas dele (desempenho).
drop policy if exists "acessos: ver" on public.acessos;
create policy "acessos: ver" on public.acessos for select
  using (user_id = auth.uid() or public.pism_is_admin() or public.pism_leciona_turma(turma_id));
drop policy if exists "acessos: admin altera" on public.acessos;
create policy "acessos: admin altera" on public.acessos for all
  using (public.pism_is_admin()) with check (public.pism_is_admin());

-- tokens: só admin lê (sem hash útil); quem grava é o servidor (service_role).
drop policy if exists "tokens: admin lê" on public.tokens_ativacao;
create policy "tokens: admin lê" on public.tokens_ativacao for select using (public.pism_is_admin());

drop policy if exists "sessoes: ver as próprias ou admin" on public.sessoes;
create policy "sessoes: ver as próprias ou admin" on public.sessoes for select
  using (user_id = auth.uid() or public.pism_is_admin());

-- assuntos: logado com acesso ao módulo, ou equipe. Professor edita os das disciplinas dele.
drop policy if exists "assuntos: ver" on public.assuntos;
create policy "assuntos: ver" on public.assuntos for select
  using (public.pism_is_staff() or modulo = any (public.pism_meus_modulos()));
drop policy if exists "assuntos: editar" on public.assuntos;
create policy "assuntos: editar" on public.assuntos for all
  using (public.pism_edita_disciplina(disciplina_id)) with check (public.pism_edita_disciplina(disciplina_id));

drop policy if exists "aulas: ver" on public.aulas;
create policy "aulas: ver" on public.aulas for select using (public.pism_pode_ver_aula(id));
drop policy if exists "aulas: editar" on public.aulas;
create policy "aulas: editar" on public.aulas for all
  using (public.pism_edita_disciplina((select s.disciplina_id from public.assuntos s where s.id = assunto_id)))
  with check (public.pism_edita_disciplina((select s.disciplina_id from public.assuntos s where s.id = assunto_id)));

drop policy if exists "materiais: ver" on public.aula_materiais;
create policy "materiais: ver" on public.aula_materiais for select using (public.pism_pode_ver_aula(aula_id));
drop policy if exists "materiais: editar" on public.aula_materiais;
create policy "materiais: editar" on public.aula_materiais for all
  using (public.pism_is_staff()) with check (public.pism_is_staff());

drop policy if exists "progresso: o próprio" on public.aula_progresso;
create policy "progresso: o próprio" on public.aula_progresso for all
  using (user_id = auth.uid()) with check (user_id = auth.uid() and public.pism_pode_ver_aula(aula_id));
drop policy if exists "progresso: equipe vê" on public.aula_progresso;
create policy "progresso: equipe vê" on public.aula_progresso for select using (public.pism_is_staff());

drop policy if exists "anotacoes: as próprias" on public.aula_anotacoes;
create policy "anotacoes: as próprias" on public.aula_anotacoes for all
  using (user_id = auth.uid()) with check (user_id = auth.uid() and public.pism_pode_ver_aula(aula_id));

-- dúvidas: todos que veem a aula veem as dúvidas dela (e as respostas); aluno pergunta; equipe responde.
drop policy if exists "duvidas: ver" on public.aula_duvidas;
create policy "duvidas: ver" on public.aula_duvidas for select using (public.pism_pode_ver_aula(aula_id));
drop policy if exists "duvidas: perguntar" on public.aula_duvidas;
create policy "duvidas: perguntar" on public.aula_duvidas for insert
  with check (user_id = auth.uid() and resposta is null and public.pism_pode_ver_aula(aula_id));
drop policy if exists "duvidas: equipe responde" on public.aula_duvidas;
create policy "duvidas: equipe responde" on public.aula_duvidas for update
  using (public.pism_is_staff()) with check (public.pism_is_staff());
drop policy if exists "duvidas: apagar a própria ou equipe" on public.aula_duvidas;
create policy "duvidas: apagar a própria ou equipe" on public.aula_duvidas for delete
  using (user_id = auth.uid() or public.pism_is_staff());

-- lives: aluno vê as das turmas dele; professor edita as dele; admin todas.
drop policy if exists "lives: ver" on public.lives;
create policy "lives: ver" on public.lives for select using (
  public.pism_is_staff()
  or exists (select 1 from public.live_turmas lt where lt.live_id = id and lt.turma_id = any (public.pism_minhas_turmas()))
);
drop policy if exists "lives: editar" on public.lives;
create policy "lives: editar" on public.lives for all
  using (public.pism_is_admin() or professor_id = auth.uid())
  with check (public.pism_is_admin() or (public.pism_is_staff() and professor_id = auth.uid()));
drop policy if exists "live_turmas: ver" on public.live_turmas;
create policy "live_turmas: ver" on public.live_turmas for select
  using (public.pism_is_staff() or turma_id = any (public.pism_minhas_turmas()));
drop policy if exists "live_turmas: editar" on public.live_turmas;
create policy "live_turmas: editar" on public.live_turmas for all
  using (public.pism_leciona_turma(turma_id)) with check (public.pism_leciona_turma(turma_id));

-- questões: o aluno lê enunciado e alternativas (o gabarito é tirado por privilégio de coluna abaixo).
drop policy if exists "questoes: ver" on public.questoes;
create policy "questoes: ver" on public.questoes for select
  using (public.pism_is_staff() or (publicada and modulo = any (public.pism_meus_modulos())));
drop policy if exists "questoes: editar" on public.questoes;
create policy "questoes: editar" on public.questoes for all
  using (public.pism_edita_disciplina(disciplina_id)) with check (public.pism_edita_disciplina(disciplina_id));
revoke select on public.questoes from anon, authenticated;
grant select (id, disciplina_id, assunto_id, modulo, dificuldade, tipo, origem, origem_detalhe, enunciado,
  imagem_url, alternativas, pontos, publicada, is_exemplo, is_demo, criado_por, criado_em)
  on public.questoes to authenticated;

drop policy if exists "respostas: ver as próprias ou equipe" on public.questao_respostas;
create policy "respostas: ver as próprias ou equipe" on public.questao_respostas for select
  using (user_id = auth.uid() or public.pism_is_staff());
-- Sem policy de insert: só public.pism_responder_questao grava (com a correção calculada no servidor).

drop policy if exists "favoritas: as próprias" on public.questao_favoritas;
create policy "favoritas: as próprias" on public.questao_favoritas for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- simulados
drop policy if exists "simulados: ver" on public.simulados;
create policy "simulados: ver" on public.simulados for select using (public.pism_pode_ver_simulado(id));
drop policy if exists "simulados: equipe edita" on public.simulados;
create policy "simulados: equipe edita" on public.simulados for all
  using (public.pism_is_admin() or criado_por = auth.uid())
  with check (public.pism_is_admin() or (public.pism_is_staff() and criado_por = auth.uid()));
drop policy if exists "sim_turmas: ver" on public.simulado_turmas;
create policy "sim_turmas: ver" on public.simulado_turmas for select
  using (public.pism_is_staff() or turma_id = any (public.pism_minhas_turmas()));
drop policy if exists "sim_turmas: editar" on public.simulado_turmas;
create policy "sim_turmas: editar" on public.simulado_turmas for all
  using (public.pism_leciona_turma(turma_id)) with check (public.pism_leciona_turma(turma_id));
drop policy if exists "sim_questoes: ver" on public.simulado_questoes;
create policy "sim_questoes: ver" on public.simulado_questoes for select using (public.pism_pode_ver_simulado(simulado_id));
drop policy if exists "sim_questoes: editar" on public.simulado_questoes;
create policy "sim_questoes: editar" on public.simulado_questoes for all
  using (public.pism_is_staff()) with check (public.pism_is_staff());

drop policy if exists "tentativas: ver" on public.simulado_tentativas;
create policy "tentativas: ver" on public.simulado_tentativas for select
  using (user_id = auth.uid() or public.pism_is_staff());
drop policy if exists "sim_respostas: ver" on public.simulado_respostas;
create policy "sim_respostas: ver" on public.simulado_respostas for select using (
  public.pism_is_staff()
  or exists (select 1 from public.simulado_tentativas t where t.id = tentativa_id and t.user_id = auth.uid())
);
-- Escritas em tentativas e respostas: só pelas funções pism_* abaixo.

-- plano de estudos: o aluno cuida do próprio; a equipe vê e ajusta.
drop policy if exists "plano_perfil: o próprio" on public.plano_perfil;
create policy "plano_perfil: o próprio" on public.plano_perfil for all
  using (user_id = auth.uid() or public.pism_is_staff()) with check (user_id = auth.uid() or public.pism_is_staff());
drop policy if exists "tarefas: as próprias" on public.plano_tarefas;
create policy "tarefas: as próprias" on public.plano_tarefas for all
  using (user_id = auth.uid() or public.pism_is_staff()) with check (user_id = auth.uid() or public.pism_is_staff());

-- agenda: evento geral (turma null) para todos os logados; de turma, só para quem é dela.
drop policy if exists "eventos: ver" on public.eventos;
create policy "eventos: ver" on public.eventos for select using (
  public.pism_is_staff() or (auth.uid() is not null and (turma_id is null or turma_id = any (public.pism_minhas_turmas())))
);
drop policy if exists "eventos: editar" on public.eventos;
create policy "eventos: editar" on public.eventos for all
  using (public.pism_is_admin() or (turma_id is not null and public.pism_leciona_turma(turma_id)))
  with check (public.pism_is_admin() or (turma_id is not null and public.pism_leciona_turma(turma_id)));

drop policy if exists "avisos: ver" on public.avisos;
create policy "avisos: ver" on public.avisos for select using (
  public.pism_is_staff() or (auth.uid() is not null and (turma_id is null or turma_id = any (public.pism_minhas_turmas())))
);
drop policy if exists "avisos: editar" on public.avisos;
create policy "avisos: editar" on public.avisos for all
  using (public.pism_is_admin() or (turma_id is not null and public.pism_leciona_turma(turma_id)))
  with check (public.pism_is_admin() or (turma_id is not null and public.pism_leciona_turma(turma_id)));

drop policy if exists "notificacoes: as próprias" on public.notificacoes;
create policy "notificacoes: as próprias" on public.notificacoes for select using (user_id = auth.uid());
drop policy if exists "notificacoes: marcar lida" on public.notificacoes;
create policy "notificacoes: marcar lida" on public.notificacoes for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "push: as próprias" on public.push_inscricoes;
create policy "push: as próprias" on public.push_inscricoes for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "auditoria: admin lê" on public.auditoria;
create policy "auditoria: admin lê" on public.auditoria for select using (public.pism_is_admin());

-- ================================================================== funções de negócio

-- Estado da sessão em uma consulta (o proxy chama em toda requisição logada).
create or replace function public.pism_estado_sessao()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  p public.profiles;
  sid uuid := nullif(auth.jwt() ->> 'session_id', '')::uuid;
  sessao public.sessoes;
  ac record;
begin
  select * into p from public.profiles where id = auth.uid();
  if not found then return jsonb_build_object('papel', null); end if;
  select * into sessao from public.sessoes where id = sid;
  select a.status, a.vencimento, a.inicio into ac from public.acessos a
    where a.user_id = p.id order by (a.status = 'ativo') desc, a.vencimento desc limit 1;
  return jsonb_build_object(
    'papel', p.role,
    'bloqueado', p.bloqueado,
    'sessao', case
      when p.role <> 'aluno' then 'ok'
      when sid is not null and p.sessao_ativa = sid then 'ok'
      -- Logou mas ainda não confirmou a troca de aparelho (ou nem registrou a sessão).
      when sessao.id is null or sessao.encerrado_em is null then 'pendente'
      else 'encerrada' end,
    'acesso', case
      when p.role <> 'aluno' then 'ok'
      when ac is null then 'sem_acesso'
      when ac.status = 'bloqueado' then 'bloqueado'
      when ac.status <> 'ativo' then 'sem_acesso'
      when current_date > ac.vencimento then 'vencido'
      when current_date < ac.inicio then 'nao_iniciado'
      else 'ok' end,
    'vencimento', ac.vencimento
  );
end;
$$;

-- Atualiza "último acesso" da sessão atual (chamado com moderação pelo app).
create or replace function public.pism_tocar_sessao()
returns void language sql security definer set search_path = public as $$
  update public.sessoes set ultimo_acesso_em = now()
  where id = nullif(auth.jwt() ->> 'session_id', '')::uuid and user_id = auth.uid() and encerrado_em is null
$$;

-- Encerra uma sessão do Supabase Auth (o refresh token deixa de valer). Sem permissão no schema auth,
-- segue em frente: o proxy derruba a sessão antiga de qualquer forma.
create or replace function public.pism_encerrar_sessao_auth(s uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  begin
    delete from auth.sessions where id = s;
  exception when others then null;
  end;
end;
$$;
revoke all on function public.pism_encerrar_sessao_auth(uuid) from public, anon, authenticated;

-- Depois do login: registra a sessão. Se outra sessão estiver ativa em outro aparelho, devolve 'conflito'
-- com os dados dela (o aluno decide se continua). Equipe (professor/admin) não tem limite de aparelhos.
create or replace function public.pism_registrar_login(p_dispositivo_id text, p_dispositivo text, p_ip text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  sid uuid := nullif(auth.jwt() ->> 'session_id', '')::uuid;
  p public.profiles;
  atual public.sessoes;
begin
  if uid is null or sid is null then raise exception 'sem sessão'; end if;
  select * into p from public.profiles where id = uid;
  if p.bloqueado then return jsonb_build_object('status', 'bloqueado'); end if;

  if p.sessao_ativa is not null and p.sessao_ativa <> sid then
    select * into atual from public.sessoes where id = p.sessao_ativa;
  end if;

  if p.role = 'aluno' and atual.id is not null and atual.encerrado_em is null
     and coalesce(atual.dispositivo_id, '') <> coalesce(p_dispositivo_id, '-') then
    -- A sessão nova fica "pendente" (registrada, mas não é a ativa) até o aluno confirmar a troca.
    insert into public.sessoes (id, user_id, dispositivo_id, dispositivo, ip_aprox)
      values (sid, uid, p_dispositivo_id, coalesce(p_dispositivo, 'Navegador'), p_ip)
      on conflict (id) do nothing;
    return jsonb_build_object('status', 'conflito', 'dispositivo', atual.dispositivo,
      'ultimo_acesso_em', atual.ultimo_acesso_em);
  end if;

  -- Mesmo aparelho, sessão antiga encerrada ou primeira vez: assume sem perguntar.
  if atual.id is not null and atual.encerrado_em is null then
    update public.sessoes set encerrado_em = now(), motivo_encerramento = 'novo login no mesmo aparelho' where id = atual.id;
    perform public.pism_encerrar_sessao_auth(atual.id);
  end if;
  insert into public.sessoes (id, user_id, dispositivo_id, dispositivo, ip_aprox)
    values (sid, uid, p_dispositivo_id, coalesce(p_dispositivo, 'Navegador'), p_ip)
    on conflict (id) do update set ultimo_acesso_em = now(), encerrado_em = null, motivo_encerramento = null;
  update public.profiles set sessao_ativa = sid where id = uid;
  return jsonb_build_object('status', 'ok');
end;
$$;

-- Informações da sessão que está ativa em outro aparelho (para a tela de confirmação).
create or replace function public.pism_sessao_concorrente()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('dispositivo', s.dispositivo, 'ultimo_acesso_em', s.ultimo_acesso_em)
  from public.profiles p join public.sessoes s on s.id = p.sessao_ativa
  where p.id = auth.uid() and s.id <> nullif(auth.jwt() ->> 'session_id', '')::uuid and s.encerrado_em is null
$$;

-- O aluno confirmou: derruba o outro aparelho e assume, respeitando o limite de trocas por semana.
create or replace function public.pism_confirmar_troca()
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  sid uuid := nullif(auth.jwt() ->> 'session_id', '')::uuid;
  p public.profiles;
  limite int;
  usadas int;
begin
  if uid is null or sid is null then raise exception 'sem sessão'; end if;
  select * into p from public.profiles where id = uid;
  select limite_trocas_semana into limite from public.pism_config where id = 1;
  select count(*) into usadas from public.sessoes
    where user_id = uid and troca and criado_em > greatest(now() - interval '7 days', coalesce(p.trocas_liberadas_em, '-infinity'));
  if usadas >= coalesce(limite, 3) then
    update public.sessoes set encerrado_em = now(), motivo_encerramento = 'limite de trocas' where id = sid;
    return jsonb_build_object('status', 'limite', 'limite', limite);
  end if;
  if p.sessao_ativa is not null and p.sessao_ativa <> sid then
    update public.sessoes set encerrado_em = now(), motivo_encerramento = 'outro dispositivo' where id = p.sessao_ativa and encerrado_em is null;
    perform public.pism_encerrar_sessao_auth(p.sessao_ativa);
  end if;
  update public.sessoes set troca = true, encerrado_em = null, ultimo_acesso_em = now() where id = sid;
  update public.profiles set sessao_ativa = sid where id = uid;
  return jsonb_build_object('status', 'ok', 'restantes', coalesce(limite, 3) - usadas - 1);
end;
$$;

-- Banco de questões: grava a resposta, corrige no servidor e só então devolve gabarito e resolução.
create or replace function public.pism_responder_questao(p_questao uuid, p_resposta text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  q public.questoes;
  ok boolean;
begin
  if auth.uid() is null then raise exception 'login necessário'; end if;
  select * into q from public.questoes where id = p_questao;
  if not found then raise exception 'questão não encontrada'; end if;
  if not (public.pism_is_staff() or (q.publicada and q.modulo = any (public.pism_meus_modulos()))) then
    raise exception 'sem acesso a esta questão';
  end if;
  if length(coalesce(p_resposta, '')) = 0 or length(p_resposta) > 5000 then raise exception 'resposta inválida'; end if;
  ok := case when q.tipo = 'objetiva' then lower(p_resposta) = lower(q.gabarito) else null end;
  insert into public.questao_respostas (user_id, questao_id, resposta, correta) values (auth.uid(), p_questao, p_resposta, ok);
  return jsonb_build_object('correta', ok, 'gabarito', q.gabarito, 'resolucao', q.resolucao,
    'resolucao_video_url', q.resolucao_video_url, 'tipo', q.tipo);
end;
$$;

-- Simulado: começa (ou retoma) a tentativa dentro da janela.
create or replace function public.pism_iniciar_simulado(p_simulado uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  s public.simulados;
  t public.simulado_tentativas;
begin
  if auth.uid() is null then raise exception 'login necessário'; end if;
  if not public.pism_pode_ver_simulado(p_simulado) then raise exception 'sem acesso a este simulado'; end if;
  select * into s from public.simulados where id = p_simulado;
  select * into t from public.simulado_tentativas where simulado_id = p_simulado and user_id = auth.uid();
  if found then return t.id; end if;
  if now() < s.abre_em then raise exception 'o simulado ainda não abriu'; end if;
  if now() > s.fecha_em then raise exception 'o simulado já fechou'; end if;
  insert into public.simulado_tentativas (simulado_id, user_id, prazo_em, is_demo)
    values (p_simulado, auth.uid(), least(now() + make_interval(mins => s.duracao_min), s.fecha_em), s.is_demo)
    returning * into t;
  insert into public.simulado_respostas (tentativa_id, questao_id)
    select t.id, sq.questao_id from public.simulado_questoes sq where sq.simulado_id = p_simulado
    on conflict do nothing;
  return t.id;
end;
$$;

-- Salvamento automático de uma resposta (com 2 min de tolerância depois do prazo, por conexão lenta).
create or replace function public.pism_salvar_resposta(p_tentativa uuid, p_questao uuid, p_resposta text,
  p_marcada boolean, p_tempo_seg int, p_foto text default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  t public.simulado_tentativas;
begin
  select * into t from public.simulado_tentativas where id = p_tentativa and user_id = auth.uid();
  if not found then raise exception 'tentativa não encontrada'; end if;
  if t.status <> 'em_andamento' then raise exception 'simulado já enviado'; end if;
  if now() > t.prazo_em + interval '2 minutes' then raise exception 'tempo esgotado'; end if;
  update public.simulado_respostas
    set resposta = left(p_resposta, 10000), marcada = coalesce(p_marcada, false),
        tempo_seg = greatest(0, least(coalesce(p_tempo_seg, 0), 86400)),
        foto_path = coalesce(p_foto, foto_path), atualizado_em = now()
    where tentativa_id = p_tentativa and questao_id = p_questao;
end;
$$;

-- Recalcula a nota de uma tentativa; vira 'corrigido' quando não falta discursiva sem nota.
create or replace function public.pism_recalcular_tentativa(p_tentativa uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  total numeric;
  maximo numeric;
  faltam int;
begin
  select coalesce(sum(r.pontos), 0), coalesce(sum(sq.pontos), 0),
         count(*) filter (where q.tipo = 'discursiva' and r.pontos is null)
    into total, maximo, faltam
  from public.simulado_respostas r
  join public.simulado_tentativas t on t.id = r.tentativa_id
  join public.simulado_questoes sq on sq.simulado_id = t.simulado_id and sq.questao_id = r.questao_id
  join public.questoes q on q.id = r.questao_id
  where r.tentativa_id = p_tentativa;
  update public.simulado_tentativas
    set nota = total, nota_max = maximo, status = case when faltam = 0 then 'corrigido' else 'enviado' end
    where id = p_tentativa and status <> 'em_andamento';
end;
$$;
revoke all on function public.pism_recalcular_tentativa(uuid) from public, anon, authenticated;

-- Envio final: corrige as objetivas no servidor.
create or replace function public.pism_enviar_simulado(p_tentativa uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  t public.simulado_tentativas;
begin
  select * into t from public.simulado_tentativas where id = p_tentativa and user_id = auth.uid();
  if not found then raise exception 'tentativa não encontrada'; end if;
  if t.status = 'em_andamento' then
    update public.simulado_respostas r
      set correta = (q.tipo = 'objetiva' and lower(coalesce(r.resposta, '')) = lower(q.gabarito)),
          pontos = case when q.tipo = 'objetiva'
                        then case when lower(coalesce(r.resposta, '')) = lower(q.gabarito) then sq.pontos else 0 end
                        when coalesce(r.resposta, '') = '' and r.foto_path is null then 0
                        else null end
      from public.questoes q, public.simulado_questoes sq
      where r.tentativa_id = p_tentativa and q.id = r.questao_id
        and sq.simulado_id = t.simulado_id and sq.questao_id = r.questao_id;
    update public.simulado_tentativas set status = 'enviado', enviado_em = now() where id = p_tentativa;
    perform public.pism_recalcular_tentativa(p_tentativa);
  end if;
  select * into t from public.simulado_tentativas where id = p_tentativa;
  return jsonb_build_object('status', t.status, 'nota', t.nota, 'nota_max', t.nota_max);
end;
$$;

-- Professor/admin corrige uma discursiva.
create or replace function public.pism_corrigir_discursiva(p_tentativa uuid, p_questao uuid, p_pontos numeric, p_comentario text)
returns void language plpgsql security definer set search_path = public as $$
declare
  maximo numeric;
begin
  if not public.pism_is_staff() then raise exception 'só a equipe corrige'; end if;
  select sq.pontos into maximo from public.simulado_questoes sq
    join public.simulado_tentativas t on t.simulado_id = sq.simulado_id
    where t.id = p_tentativa and sq.questao_id = p_questao;
  if maximo is null then raise exception 'questão fora do simulado'; end if;
  if p_pontos < 0 or p_pontos > maximo then raise exception 'nota fora do intervalo (0 a %)', maximo; end if;
  update public.simulado_respostas
    set pontos = p_pontos, correta = (p_pontos >= maximo), comentario = nullif(trim(p_comentario), ''),
        corrigido_por = auth.uid(), corrigido_em = now()
    where tentativa_id = p_tentativa and questao_id = p_questao;
  perform public.pism_recalcular_tentativa(p_tentativa);
end;
$$;

-- Resultado completo (com gabarito e resolução) só depois do envio, para o dono da tentativa ou a equipe.
create or replace function public.pism_resultado_simulado(p_tentativa uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  t public.simulado_tentativas;
  itens jsonb;
  media numeric;
  posicao int;
  participantes int;
begin
  select * into t from public.simulado_tentativas where id = p_tentativa;
  if not found or not (t.user_id = auth.uid() or public.pism_is_staff()) then raise exception 'sem acesso'; end if;
  if t.status = 'em_andamento' then raise exception 'simulado ainda não enviado'; end if;
  select jsonb_agg(jsonb_build_object(
      'questao_id', q.id, 'ordem', sq.ordem, 'disciplina_id', q.disciplina_id, 'assunto_id', q.assunto_id,
      'tipo', q.tipo, 'enunciado', q.enunciado, 'imagem_url', q.imagem_url, 'alternativas', q.alternativas,
      'gabarito', q.gabarito, 'resolucao', q.resolucao, 'resolucao_video_url', q.resolucao_video_url,
      'resposta', r.resposta, 'foto_path', r.foto_path, 'correta', r.correta, 'pontos', r.pontos,
      'pontos_max', sq.pontos, 'comentario', r.comentario, 'tempo_seg', r.tempo_seg) order by sq.ordem)
    into itens
  from public.simulado_respostas r
  join public.questoes q on q.id = r.questao_id
  join public.simulado_questoes sq on sq.simulado_id = t.simulado_id and sq.questao_id = r.questao_id
  where r.tentativa_id = p_tentativa;
  select avg(nota), count(*) into media, participantes from public.simulado_tentativas
    where simulado_id = t.simulado_id and status <> 'em_andamento' and nota is not null;
  select count(*) + 1 into posicao from public.simulado_tentativas
    where simulado_id = t.simulado_id and status <> 'em_andamento' and nota > coalesce(t.nota, 0);
  return jsonb_build_object('tentativa', to_jsonb(t), 'itens', coalesce(itens, '[]'), 'media', media,
    'posicao', posicao, 'participantes', participantes);
end;
$$;

-- Ranking de um simulado (apelido ou primeiro nome), só se o simulado tiver ranking ligado.
create or replace function public.pism_ranking_simulado(p_simulado uuid)
returns table (posicao bigint, nome text, nota numeric, eu boolean)
language sql stable security definer set search_path = public as $$
  select rank() over (order by t.nota desc), coalesce(nullif(p.apelido, ''), split_part(p.nome, ' ', 1)),
         t.nota, t.user_id = auth.uid()
  from public.simulado_tentativas t
  join public.profiles p on p.id = t.user_id
  join public.simulados s on s.id = t.simulado_id
  where t.simulado_id = p_simulado and t.status <> 'em_andamento' and t.nota is not null and s.ranking
    and public.pism_pode_ver_simulado(p_simulado)
  order by t.nota desc
  limit 50
$$;

-- Média de acerto da turma por assunto (painel do professor).
create or replace function public.pism_acerto_por_assunto(p_turma uuid default null)
returns table (disciplina_id uuid, assunto_id uuid, respostas bigint, acertos bigint)
language sql stable security definer set search_path = public as $$
  select q.disciplina_id, q.assunto_id, count(*), count(*) filter (where r.correta)
  from public.questao_respostas r
  join public.questoes q on q.id = r.questao_id
  where public.pism_is_staff() and r.correta is not null
    and (p_turma is null or r.user_id in (select a.user_id from public.acessos a where a.turma_id = p_turma))
  group by 1, 2
$$;

-- ------------------------------------------------------------------ storage: fotos das discursivas
insert into storage.buckets (id, name, public) values ('pism-respostas', 'pism-respostas', false)
  on conflict (id) do nothing;
drop policy if exists "pism-respostas: aluno envia na própria pasta" on storage.objects;
create policy "pism-respostas: aluno envia na própria pasta" on storage.objects for insert to authenticated
  with check (bucket_id = 'pism-respostas' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "pism-respostas: ver a própria ou equipe" on storage.objects;
create policy "pism-respostas: ver a própria ou equipe" on storage.objects for select to authenticated
  using (bucket_id = 'pism-respostas' and ((storage.foldername(name))[1] = auth.uid()::text or public.pism_is_staff()));

commit;
