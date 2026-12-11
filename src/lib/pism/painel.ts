import "server-only";
import { cache } from "react";
import type { CurrentUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

/** Pendências do painel (para os contadores do menu e a visão geral). */
export const getPendencias = cache(async () => {
  const supabase = await createClient();
  const [correcoes, duvidas] = await Promise.all([
    supabase
      .from("simulado_respostas")
      .select("tentativa_id, simulado_tentativas!inner(status), questoes!inner(tipo)", { count: "exact", head: true })
      .is("pontos", null)
      .eq("simulado_tentativas.status", "enviado")
      .eq("questoes.tipo", "discursiva"),
    supabase.from("aula_duvidas").select("id", { count: "exact", head: true }).is("resposta", null),
  ]);
  return { correcoes: correcoes.count ?? 0, duvidas: duvidas.count ?? 0 };
});

export const TZ = "America/Sao_Paulo";
/** datetime-local (BRT) a partir de um ISO, para preencher formulários. */
export const toLocalInput = (iso: string | null | undefined) =>
  iso ? new Date(new Date(iso).getTime() - 3 * 3_600_000).toISOString().slice(0, 16) : "";

/** Disciplinas que a pessoa pode editar (admin: todas). */
export async function editableDisciplinas(user: CurrentUser) {
  const admin = createAdminClient();
  const { data: all } = await admin.from("disciplinas").select("id, nome, slug, cor").order("ordem");
  if (user.role === "admin") return all ?? [];
  const { data: pd } = await admin.from("professor_disciplinas").select("disciplina_id").eq("professor_id", user.id).eq("pode_editar", true);
  const ok = new Set((pd ?? []).map((p) => p.disciplina_id));
  return (all ?? []).filter((d) => ok.has(d.id));
}

/** Turmas em que a pessoa dá aula (admin: todas as ativas). */
export async function staffTurmas(user: CurrentUser) {
  const admin = createAdminClient();
  if (user.role === "admin") {
    const { data } = await admin.from("turmas").select("id, nome").eq("ativa", true).order("nome");
    return data ?? [];
  }
  const { data } = await admin.from("turma_professores").select("turmas!inner(id, nome, ativa)").eq("professor_id", user.id);
  return (data ?? []).map((r) => r.turmas as unknown as { id: string; nome: string; ativa: boolean }).filter((t) => t.ativa).map(({ id, nome }) => ({ id, nome }));
}

/** Assuntos (com o nome da disciplina) das disciplinas informadas. */
export async function assuntosDe(disciplinaIds: string[]) {
  if (!disciplinaIds.length) return [];
  const { data } = await createAdminClient()
    .from("assuntos")
    .select("id, titulo, disciplina_id, modulo, ordem, disciplinas(nome, ordem)")
    .in("disciplina_id", disciplinaIds)
    .order("modulo")
    .order("ordem")
    .order("titulo");
  return (data ?? []).map((a) => ({ id: a.id, titulo: a.titulo, disciplina_id: a.disciplina_id, modulo: a.modulo, disciplina: (a.disciplinas as unknown as { nome: string } | null)?.nome ?? "" }));
}
