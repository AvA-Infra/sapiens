"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type ProfileState = { error?: string; ok?: boolean };

const schema = z.object({
  apelido: z.string().trim().max(30, "Apelido com até 30 caracteres").optional(),
  whatsapp: z.string().trim().regex(/^[\d\s()+-]{0,20}$/, "Use apenas números").optional(),
});

/** O aluno muda o apelido (aparece no ranking) e o WhatsApp. O nome oficial é o da matrícula. */
export async function updateProfile(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const user = await requireUser();
  const parsed = schema.safeParse({ apelido: formData.get("apelido") ?? "", whatsapp: formData.get("whatsapp") ?? "" });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ apelido: parsed.data.apelido || null, whatsapp: parsed.data.whatsapp || null })
    .eq("id", user.id);
  if (error) return { error: "Não foi possível salvar agora." };
  revalidatePath("/aluno/perfil");
  return { ok: true };
}

export async function markAllRead() {
  const user = await requireUser();
  const supabase = await createClient();
  await supabase.from("notificacoes").update({ lida_em: new Date().toISOString() }).eq("user_id", user.id).is("lida_em", null);
  revalidatePath("/aluno/notificacoes");
  revalidatePath("/painel/notificacoes");
}
