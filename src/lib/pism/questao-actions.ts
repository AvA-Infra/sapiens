"use server";

import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { renderMath } from "@/lib/math";
import { rateLimit } from "@/lib/ratelimit";
import { createClient } from "@/lib/supabase/server";

export type AnswerResult =
  | { ok: true; correta: boolean | null; gabarito: string | null; resolucaoHtml: string; videoUrl: string | null; tipo: "objetiva" | "discursiva" }
  | { ok: false; error: string };

/**
 * Corrige no SERVIDOR (função pism_responder_questao): o navegador nunca recebe o gabarito antes de responder.
 * A resposta fica registrada (caderno de erros e estatísticas). 120 respostas por 10 min por aluno.
 */
export async function answerQuestion(questaoId: string, resposta: string): Promise<AnswerResult> {
  const user = await requireUser();
  if (!z.string().uuid().safeParse(questaoId).success) return { ok: false, error: "Questão inválida." };
  const r = resposta.trim();
  if (!r || r.length > 5000) return { ok: false, error: "Escolha uma alternativa (ou escreva a resposta)." };
  if (!(await rateLimit(`responder:${user.id}`, 120, 10 * 60 * 1000)).ok) return { ok: false, error: "Muitas respostas seguidas. Respire e tente de novo em alguns minutos." };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("pism_responder_questao", { p_questao: questaoId, p_resposta: r });
  if (error) return { ok: false, error: /reservada/.test(error.message) ? "Esta questão está num simulado em andamento. Ela volta para o banco depois que o simulado fechar." : "Não foi possível corrigir agora. Tente de novo." };
  const d = data as { correta: boolean | null; gabarito: string | null; resolucao: string | null; resolucao_video_url: string | null; tipo: "objetiva" | "discursiva" };
  return { ok: true, correta: d.correta, gabarito: d.gabarito, resolucaoHtml: renderMath(d.resolucao), videoUrl: d.resolucao_video_url, tipo: d.tipo };
}

export async function toggleFavorite(questaoId: string, favorita: boolean) {
  const user = await requireUser();
  if (!z.string().uuid().safeParse(questaoId).success) return;
  const supabase = await createClient();
  if (favorita) await supabase.from("questao_favoritas").upsert({ user_id: user.id, questao_id: questaoId });
  else await supabase.from("questao_favoritas").delete().eq("user_id", user.id).eq("questao_id", questaoId);
}
