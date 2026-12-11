"use server";

import { notify, staffFor } from "@/lib/pism/notify";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

const uuid = z.string().uuid();

export type StartState = { error?: string };

/** Começa (ou retoma) o simulado. A janela e o prazo são conferidos no banco (pism_iniciar_simulado). */
export async function startExam(_prev: StartState, formData: FormData): Promise<StartState> {
  await requireRole(["aluno"]);
  const id = String(formData.get("simulado") ?? "");
  if (!uuid.safeParse(id).success) return { error: "Simulado inválido." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("pism_iniciar_simulado", { p_simulado: id });
  if (error) {
    const msg = /ainda não abriu/.test(error.message) ? "Este simulado ainda não abriu." : /já fechou/.test(error.message) ? "Este simulado já fechou." : "Não foi possível começar agora.";
    return { error: msg };
  }
  redirect(`/aluno/simulados/${id}/prova`);
}

export type SaveResult = { ok: true } | { ok: false; error: string; fatal?: boolean };

/** Salvamento automático de uma resposta (a cada mudança). */
export async function saveExamAnswer(input: { tentativa: string; questao: string; resposta: string | null; marcada: boolean; tempo: number; foto?: string | null }): Promise<SaveResult> {
  await requireRole(["aluno"]);
  if (!uuid.safeParse(input.tentativa).success || !uuid.safeParse(input.questao).success) return { ok: false, error: "Dados inválidos." };
  if (input.foto && !/^[0-9a-f-]{36}\/[0-9a-f-]{36}\/[\w.-]+$/i.test(input.foto)) return { ok: false, error: "Foto inválida." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("pism_salvar_resposta", {
    p_tentativa: input.tentativa,
    p_questao: input.questao,
    p_resposta: input.resposta ?? "",
    p_marcada: input.marcada,
    p_tempo_seg: Math.round(input.tempo),
    p_foto: input.foto ?? null,
  });
  if (error) {
    if (/tempo esgotado|já enviado/.test(error.message)) return { ok: false, error: "O tempo acabou ou o simulado já foi enviado.", fatal: true };
    return { ok: false, error: "Sem conexão. Sua resposta fica guardada aqui e é enviada assim que a internet voltar." };
  }
  return { ok: true };
}

/** Entrega o simulado: corrige as objetivas na hora; as discursivas vão para a fila do professor. */
export async function submitExam(tentativa: string, simulado: string) {
  await requireRole(["aluno"]);
  if (!uuid.safeParse(tentativa).success || !uuid.safeParse(simulado).success) return;
  const supabase = await createClient();
  const { data: r } = await supabase.rpc("pism_enviar_simulado", { p_tentativa: tentativa });
  if ((r as { status?: string } | null)?.status === "enviado") {
    // Ficou discursiva para corrigir: avisa quem criou o simulado e a administração.
    const { data: s } = await supabase.from("simulados").select("titulo, criado_por").eq("id", simulado).maybeSingle();
    const ids = await staffFor(null);
    if (s?.criado_por) ids.push(s.criado_por);
    await notify(ids, { tipo: "correcao", titulo: "Simulado entregue com discursiva para corrigir", corpo: s?.titulo, link: "/painel/correcoes", email: false });
  }
  revalidatePath("/aluno/simulados");
  redirect(`/aluno/simulados/${simulado}/resultado`);
}
