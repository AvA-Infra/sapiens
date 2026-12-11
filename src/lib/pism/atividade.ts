import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { streak } from "@/lib/plano/gerar";
import { isoDay, todayIso } from "./aluno";

const TZ = "America/Sao_Paulo";
const localDay = (iso: string) => isoDay(new Date(new Date(iso).toLocaleString("en-US", { timeZone: TZ })));

/**
 * Dias em que o aluno estudou (últimos 60): respondeu questão, assistiu aula, fez tarefa do plano ou
 * enviou simulado. Alimenta a sequência ("streak") e o calendário de constância.
 */
export const getActivity = cache(async (userId: string) => {
  const supabase = await createClient();
  const desde = new Date(Date.now() - 60 * 86_400_000).toISOString();
  const [q, a, t, s] = await Promise.all([
    supabase.from("questao_respostas").select("criado_em, correta").eq("user_id", userId).gte("criado_em", desde),
    supabase.from("aula_progresso").select("atualizado_em").eq("user_id", userId).gte("atualizado_em", desde),
    supabase.from("plano_tarefas").select("feita_em").eq("user_id", userId).gte("feita_em", desde),
    supabase.from("simulado_tentativas").select("enviado_em").eq("user_id", userId).gte("enviado_em", desde),
  ]);
  const dias = new Set<string>();
  for (const r of q.data ?? []) dias.add(localDay(r.criado_em));
  for (const r of a.data ?? []) dias.add(localDay(r.atualizado_em));
  for (const r of t.data ?? []) if (r.feita_em) dias.add(localDay(r.feita_em));
  for (const r of s.data ?? []) if (r.enviado_em) dias.add(localDay(r.enviado_em));

  const semana = Date.now() - 7 * 86_400_000;
  const daSemana = (q.data ?? []).filter((r) => new Date(r.criado_em).getTime() >= semana && r.correta != null);
  return {
    dias,
    sequencia: streak(dias, todayIso()),
    questoesSemana: daSemana.length,
    acertoSemana: daSemana.length ? Math.round((daSemana.filter((r) => r.correta).length / daSemana.length) * 100) : null,
  };
});
