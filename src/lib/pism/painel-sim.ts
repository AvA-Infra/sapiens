import "server-only";
import type { CurrentUser } from "@/lib/auth";
import { editableDisciplinas, staffTurmas } from "@/lib/pism/painel";
import { createAdminClient } from "@/lib/supabase/admin";

const plain = (s: string) => s.replace(/\$\$?([^$]*)\$\$?/g, "$1").replace(/\*\*/g, "").slice(0, 140);

/** Dados do formulário de simulado: turmas da pessoa e questões das disciplinas que ela edita. */
export async function simuladoFormData(user: CurrentUser) {
  const disc = await editableDisciplinas(user);
  const [turmas, { data: qs }] = await Promise.all([
    staffTurmas(user),
    disc.length
      ? createAdminClient().from("questoes").select("id, modulo, tipo, enunciado, publicada, disciplinas(nome)").in("disciplina_id", disc.map((d) => d.id)).order("criado_em", { ascending: false }).limit(1500)
      : Promise.resolve({ data: [] as never[] }),
  ]);
  const questoes = (qs ?? []).map((q: { id: string; modulo: number; tipo: string; enunciado: string; publicada: boolean; disciplinas: unknown }) => ({
    id: q.id,
    modulo: q.modulo,
    tipo: q.tipo,
    publicada: q.publicada,
    disciplina: (q.disciplinas as { nome: string } | null)?.nome ?? "",
    resumo: plain(q.enunciado),
  }));
  return { turmas, questoes };
}
