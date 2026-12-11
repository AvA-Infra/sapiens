-- ============================================================================================
-- 0005 — Ajustes da plataforma Aprovação PISM descobertos na construção das telas.
-- Só ADICIONA funções (create or replace). Não apaga nem altera dados; pode rodar de novo.
-- ============================================================================================
begin;

-- Nomes da equipe (professores e admin) para quem está logado: o aluno vê "Prof. Fulana" nas lives,
-- nas respostas das dúvidas e na agenda, sem ganhar acesso ao perfil inteiro (e-mail, WhatsApp).
create or replace function public.pism_equipe()
returns table (id uuid, nome text, papel text)
language sql stable security definer set search_path = public as $$
  select p.id, p.nome, p.role::text from public.profiles p
  where p.role in ('professor', 'admin') and auth.uid() is not null
$$;
revoke all on function public.pism_equipe() from public, anon;
grant execute on function public.pism_equipe() to authenticated;

-- Questão reservada para simulado: enquanto um simulado que a usa não fechou, ela não pode ser
-- respondida no banco de questões (senão o gabarito vazaria durante a prova).
create or replace function public.pism_questao_em_simulado_aberto(p_questao uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.simulado_questoes sq join public.simulados s on s.id = sq.simulado_id
    where sq.questao_id = p_questao and s.fecha_em > now()
  )
$$;
grant execute on function public.pism_questao_em_simulado_aberto(uuid) to authenticated;

-- Ids das questões reservadas (para o banco de questões esconder).
create or replace function public.pism_questoes_reservadas()
returns setof uuid language sql stable security definer set search_path = public as $$
  select distinct sq.questao_id from public.simulado_questoes sq join public.simulados s on s.id = sq.simulado_id
  where s.fecha_em > now() and auth.uid() is not null
$$;
revoke all on function public.pism_questoes_reservadas() from public, anon;
grant execute on function public.pism_questoes_reservadas() to authenticated;

-- Mesma função da 0004, com a trava acima para alunos.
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
  if not public.pism_is_staff() and public.pism_questao_em_simulado_aberto(p_questao) then
    raise exception 'questão reservada para um simulado em andamento';
  end if;
  if length(coalesce(p_resposta, '')) = 0 or length(p_resposta) > 5000 then raise exception 'resposta inválida'; end if;
  ok := case when q.tipo = 'objetiva' then lower(p_resposta) = lower(q.gabarito) else null end;
  insert into public.questao_respostas (user_id, questao_id, resposta, correta) values (auth.uid(), p_questao, p_resposta, ok);
  return jsonb_build_object('correta', ok, 'gabarito', q.gabarito, 'resolucao', q.resolucao,
    'resolucao_video_url', q.resolucao_video_url, 'tipo', q.tipo);
end;
$$;

-- Questões de uma tentativa de simulado (sem gabarito), para a tela da prova. Funciona mesmo com a
-- questão "não publicada" no banco: assim o professor monta simulados com questões inéditas.
create or replace function public.pism_questoes_tentativa(p_tentativa uuid)
returns table (questao_id uuid, ordem int, pontos numeric, tipo text, enunciado text, imagem_url text,
               alternativas jsonb, disciplina_id uuid, resposta text, foto_path text, marcada boolean, tempo_seg int)
language sql stable security definer set search_path = public as $$
  select q.id, sq.ordem, sq.pontos, q.tipo, q.enunciado, q.imagem_url, q.alternativas, q.disciplina_id,
         r.resposta, r.foto_path, r.marcada, r.tempo_seg
  from public.simulado_tentativas t
  join public.simulado_respostas r on r.tentativa_id = t.id
  join public.questoes q on q.id = r.questao_id
  join public.simulado_questoes sq on sq.simulado_id = t.simulado_id and sq.questao_id = q.id
  where t.id = p_tentativa and (t.user_id = auth.uid() or public.pism_is_staff())
  order by sq.ordem
$$;
revoke all on function public.pism_questoes_tentativa(uuid) from public, anon;
grant execute on function public.pism_questoes_tentativa(uuid) to authenticated;

-- Resultado: igual ao da 0004, mas para o ALUNO o gabarito, a resolução e o certo/errado de cada questão
-- só aparecem depois que o simulado fecha para todos (senão quem termina antes passa as respostas).
create or replace function public.pism_resultado_simulado(p_tentativa uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  t public.simulado_tentativas;
  s public.simulados;
  itens jsonb;
  media numeric;
  posicao int;
  participantes int;
  liberado boolean;
begin
  select * into t from public.simulado_tentativas where id = p_tentativa;
  if not found or not (t.user_id = auth.uid() or public.pism_is_staff()) then raise exception 'sem acesso'; end if;
  if t.status = 'em_andamento' then raise exception 'simulado ainda não enviado'; end if;
  select * into s from public.simulados where id = t.simulado_id;
  liberado := public.pism_is_staff() or now() >= s.fecha_em;
  select jsonb_agg(jsonb_build_object(
      'questao_id', q.id, 'ordem', sq.ordem, 'disciplina_id', q.disciplina_id, 'assunto_id', q.assunto_id,
      'tipo', q.tipo, 'enunciado', q.enunciado, 'imagem_url', q.imagem_url, 'alternativas', q.alternativas,
      'gabarito', case when liberado then q.gabarito end,
      'resolucao', case when liberado then q.resolucao end,
      'resolucao_video_url', case when liberado then q.resolucao_video_url end,
      'resposta', r.resposta, 'foto_path', r.foto_path,
      'correta', case when liberado then r.correta end,
      'pontos', case when liberado then r.pontos end,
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
    'posicao', posicao, 'participantes', participantes, 'liberado', liberado, 'fecha_em', s.fecha_em,
    'titulo', s.titulo, 'ranking', s.ranking, 'simulado_id', s.id);
end;
$$;

commit;
