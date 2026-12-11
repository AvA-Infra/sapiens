"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { weekStart } from "@/lib/pism/aluno";
import { DIAS } from "./gerar";
import { generateWeek } from "./semana";

const perfilSchema = z.object({
  modulo: z.coerce.number().int().min(1).max(3),
  curso_pretendido: z.string().trim().max(120).optional(),
  turno_escola: z.enum(["manha", "tarde", "noite", "nao"]),
  dificuldades: z.array(z.string().uuid()).max(20),
  disponibilidade: z.record(z.enum(DIAS), z.coerce.number().int().min(0).max(600)),
});

export type PerfilState = { error?: string };

/** Onboarding do plano: grava o perfil e já gera a semana. */
export async function savePlanProfile(_prev: PerfilState, formData: FormData): Promise<PerfilState> {
  const user = await requireRole(["aluno"]);
  const disponibilidade = Object.fromEntries(DIAS.map((d) => [d, Number(formData.get(`disp_${d}`) ?? 0)]));
  const parsed = perfilSchema.safeParse({
    modulo: formData.get("modulo"),
    curso_pretendido: formData.get("curso_pretendido") || undefined,
    turno_escola: formData.get("turno_escola"),
    dificuldades: formData.getAll("dificuldades"),
    disponibilidade,
  });
  if (!parsed.success) return { error: "Confira as respostas: escolha o módulo, o turno da escola e o tempo de cada dia." };
  const total = Object.values(parsed.data.disponibilidade).reduce((t, n) => t + n, 0);
  if (total < 30) return { error: "Separe ao menos 30 minutos na semana para montarmos o plano." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("plano_perfil")
    .upsert({ user_id: user.id, ...parsed.data, atualizado_em: new Date().toISOString() });
  if (error) return { error: "Não foi possível salvar agora. Tente de novo." };
  await generateWeek(supabase, user.id, weekStart());
  redirect("/aluno/plano?novo=1");
}

/** Refaz as tarefas ainda não feitas da semana (mantém as concluídas). */
export async function regenerateWeek() {
  const user = await requireRole(["aluno"]);
  const supabase = await createClient();
  await generateWeek(supabase, user.id, weekStart());
  revalidatePath("/aluno/plano");
  revalidatePath("/aluno");
}

/** Marca ou desmarca uma tarefa do plano. */
export async function toggleTask(id: string, done: boolean) {
  const user = await requireRole(["aluno"]);
  if (!z.string().uuid().safeParse(id).success) return;
  const supabase = await createClient();
  await supabase
    .from("plano_tarefas")
    .update({ feita_em: done ? new Date().toISOString() : null })
    .eq("id", id)
    .eq("user_id", user.id);
  revalidatePath("/aluno/plano");
  revalidatePath("/aluno");
}

