"use server";

import { notify, staffFor } from "@/lib/pism/notify";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { rateLimit } from "@/lib/ratelimit";
import { createClient } from "@/lib/supabase/server";

const uuid = z.string().uuid();

/**
 * Salva onde o aluno parou (chamado a cada ~15 s de vídeo e ao pausar/sair). `concluida` só sobe:
 * uma vez concluída, a aula não "desconclui" ao rever o começo. O RLS confere que ele pode ver a aula.
 */
export async function saveProgress(aulaId: string, posicao: number, concluida?: boolean) {
  const user = await requireUser();
  if (!uuid.safeParse(aulaId).success) return;
  const pos = Math.max(0, Math.min(86_400, Math.round(posicao)));
  const supabase = await createClient();
  const { data: atual } = await supabase.from("aula_progresso").select("concluida").eq("user_id", user.id).eq("aula_id", aulaId).maybeSingle();
  await supabase.from("aula_progresso").upsert({
    user_id: user.id,
    aula_id: aulaId,
    posicao_seg: pos,
    concluida: Boolean(atual?.concluida || concluida),
    atualizado_em: new Date().toISOString(),
  });
}

/** Botão "Marcar como concluída" (ou desfazer). */
export async function setCompleted(aulaId: string, concluida: boolean) {
  const user = await requireUser();
  if (!uuid.safeParse(aulaId).success) return;
  const supabase = await createClient();
  const { data: atual } = await supabase.from("aula_progresso").select("posicao_seg").eq("user_id", user.id).eq("aula_id", aulaId).maybeSingle();
  await supabase.from("aula_progresso").upsert({
    user_id: user.id,
    aula_id: aulaId,
    posicao_seg: atual?.posicao_seg ?? 0,
    concluida,
    atualizado_em: new Date().toISOString(),
  });
  revalidatePath(`/aluno/aulas/${aulaId}`);
  revalidatePath("/aluno/aulas");
}

export type Note = { id: string; tempo_seg: number; texto: string; criado_em: string };

export async function addNote(aulaId: string, tempo: number, texto: string): Promise<Note | { error: string }> {
  const user = await requireUser();
  const t = texto.trim();
  if (!uuid.safeParse(aulaId).success || t.length < 1 || t.length > 2000) return { error: "Escreva a anotação (até 2.000 caracteres)." };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("aula_anotacoes")
    .insert({ user_id: user.id, aula_id: aulaId, tempo_seg: Math.max(0, Math.round(tempo)), texto: t })
    .select("id, tempo_seg, texto, criado_em")
    .single();
  if (error || !data) return { error: "Não foi possível salvar a anotação." };
  return data;
}

export async function deleteNote(id: string) {
  const user = await requireUser();
  if (!uuid.safeParse(id).success) return;
  const supabase = await createClient();
  await supabase.from("aula_anotacoes").delete().eq("id", id).eq("user_id", user.id);
}

export type AskState = { error?: string; ok?: boolean };

/** Dúvida na aula: vai para a caixa de dúvidas do professor da disciplina. 10 por hora por aluno. */
export async function askQuestion(_prev: AskState, formData: FormData): Promise<AskState> {
  const user = await requireUser();
  const aulaId = String(formData.get("aula_id") ?? "");
  const texto = String(formData.get("texto") ?? "").trim();
  if (!uuid.safeParse(aulaId).success) return { error: "Aula inválida." };
  if (texto.length < 3) return { error: "Escreva a sua dúvida." };
  if (texto.length > 2000) return { error: "Texto muito longo (até 2.000 caracteres)." };
  if (!(await rateLimit(`duvida:${user.id}`, 10, 60 * 60 * 1000)).ok) return { error: "Você mandou muitas dúvidas seguidas. Tente de novo mais tarde." };
  const supabase = await createClient();
  const { error } = await supabase.from("aula_duvidas").insert({ aula_id: aulaId, user_id: user.id, texto, is_demo: user.isDemo });
  if (error) return { error: "Não foi possível enviar agora." };
  const { data: aula } = await supabase.from("aulas").select("titulo, assuntos(disciplina_id)").eq("id", aulaId).maybeSingle();
  const disc = (aula?.assuntos as unknown as { disciplina_id: string } | null)?.disciplina_id ?? null;
  await notify(await staffFor(disc), { tipo: "duvida", titulo: `Nova dúvida de ${user.nome.split(" ")[0]}`, corpo: aula?.titulo, link: "/painel/duvidas", email: false });
  revalidatePath(`/aluno/aulas/${aulaId}`);
  return { ok: true };
}
