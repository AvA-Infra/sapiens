import "server-only";
import { createClient } from "@/lib/supabase/server";
import { todayIso } from "@/lib/pism/aluno";
import { gerarPlano, type PlanInput } from "./gerar";

type Supabase = Awaited<ReturnType<typeof createClient>>;

/**
 * Monta a entrada do gerador a partir do banco e grava a semana. Se o aluno já tem tarefas feitas nesta
 * semana, elas ficam; o resto é refeito a partir de hoje.
 */
export async function generateWeek(supabase: Supabase, userId: string, semana: string) {
  const { data: perfil } = await supabase.from("plano_perfil").select("*").eq("user_id", userId).maybeSingle();
  if (!perfil) return;
  const desde30 = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const desde14 = new Date(Date.now() - 14 * 86_400_000).toISOString();
  const fimSemana = new Date(`${semana}T00:00:00-03:00`).getTime() + 7 * 86_400_000;

  const [disc, assuntos, aulas, progresso, respostas, simulados, tentativas] = await Promise.all([
    supabase.from("disciplinas").select("id, nome").order("ordem"),
    supabase.from("assuntos").select("id, disciplina_id, titulo, ordem").eq("modulo", perfil.modulo).order("ordem"),
    supabase.from("aulas").select("id, assunto_id, titulo, duracao_seg, ordem, assuntos!inner(modulo)").eq("publicada", true).eq("assuntos.modulo", perfil.modulo),
    supabase.from("aula_progresso").select("aula_id, concluida, atualizado_em").eq("user_id", userId),
    supabase.from("questao_respostas").select("correta, criado_em, questoes(disciplina_id, assunto_id)").eq("user_id", userId).gte("criado_em", desde30),
    supabase.from("simulados").select("id, titulo, duracao_min, abre_em, fecha_em").eq("publicado", true).lte("abre_em", new Date(fimSemana).toISOString()).gte("fecha_em", new Date().toISOString()),
    supabase.from("simulado_tentativas").select("simulado_id").eq("user_id", userId),
  ]);

  const vistas = new Set((progresso.data ?? []).filter((p) => p.concluida).map((p) => p.aula_id));
  const acerto: PlanInput["acerto"] = {};
  const acertoAssunto: PlanInput["acertoAssunto"] = {};
  const recentes = new Set<string>();
  for (const r of respostas.data ?? []) {
    const q = r.questoes as unknown as { disciplina_id: string; assunto_id: string | null } | null;
    if (!q || r.correta == null) continue;
    (acerto[q.disciplina_id] ??= { total: 0, certas: 0 }).total++;
    if (r.correta) acerto[q.disciplina_id].certas++;
    if (q.assunto_id) {
      (acertoAssunto[q.assunto_id] ??= { total: 0, certas: 0 }).total++;
      if (r.correta) acertoAssunto[q.assunto_id].certas++;
    }
    if (r.criado_em >= desde14) recentes.add(q.disciplina_id);
  }
  const assuntoDisc = new Map((assuntos.data ?? []).map((s) => [s.id, s.disciplina_id]));
  const aulaAssunto = new Map((aulas.data ?? []).map((a) => [a.id, a.assunto_id]));
  for (const p of progresso.data ?? []) {
    if (p.atualizado_em >= desde14) {
      const d = assuntoDisc.get(aulaAssunto.get(p.aula_id) ?? "");
      if (d) recentes.add(d);
    }
  }
  const feitos = new Set((tentativas.data ?? []).map((t) => t.simulado_id));

  const tasks = gerarPlano({
    semana,
    hoje: todayIso(),
    disponibilidade: perfil.disponibilidade as PlanInput["disponibilidade"],
    dificuldades: perfil.dificuldades ?? [],
    disciplinas: disc.data ?? [],
    assuntos: assuntos.data ?? [],
    aulas: (aulas.data ?? []).map((a) => ({ id: a.id, assunto_id: a.assunto_id, titulo: a.titulo, duracao_seg: a.duracao_seg, ordem: a.ordem, vista: vistas.has(a.id) })),
    acerto,
    acertoAssunto,
    recentes: [...recentes],
    simulados: (simulados.data ?? []).filter((s) => !feitos.has(s.id)),
  });

  // Mantém o que já foi feito; troca o resto a partir de hoje.
  await supabase.from("plano_tarefas").delete().eq("user_id", userId).eq("semana", semana).is("feita_em", null).gte("dia", todayIso());
  const { data: ficaram } = await supabase.from("plano_tarefas").select("aula_id, tipo").eq("user_id", userId).eq("semana", semana);
  const aulasJa = new Set((ficaram ?? []).map((t) => t.aula_id).filter(Boolean));
  const novas = tasks.filter((t) => !(t.aula_id && aulasJa.has(t.aula_id)));
  if (novas.length) await supabase.from("plano_tarefas").insert(novas.map((t) => ({ ...t, user_id: userId, semana })));
}
