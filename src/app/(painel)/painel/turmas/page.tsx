import type { Metadata } from "next";
import { ExampleTag, PageTitle } from "@/components/app/ui";
import { TurmaForm } from "@/components/painel/AdminForms";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Turmas" };

export default async function TurmasPage() {
  await requireAdmin();
  const admin = createAdminClient();
  const [{ data: turmas }, { data: profs }, { data: tp }, { data: acessos }] = await Promise.all([
    admin.from("turmas").select("*").order("ativa", { ascending: false }).order("nome"),
    admin.from("profiles").select("id, nome").in("role", ["professor", "admin"]).order("nome"),
    admin.from("turma_professores").select("turma_id, professor_id"),
    admin.from("acessos").select("turma_id").eq("status", "ativo"),
  ]);
  const opts = (profs ?? []).map((p) => ({ id: p.id, nome: p.nome ?? "—" }));
  return (
    <>
      <PageTitle title="Turmas" lead="Cada turma define quais módulos os alunos veem e quais professores dão aula." />
      <section className="card mb-8 p-5 sm:p-6" aria-labelledby="nova">
        <h2 id="nova" className="mb-4 font-display text-xl font-bold text-navy-900">Nova turma</h2>
        <TurmaForm profs={opts} />
      </section>
      <ul className="space-y-3">
        {(turmas ?? []).map((t) => (
          <li key={t.id}>
            <details className="card p-5">
              <summary className="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 font-semibold text-ink">
                {t.nome}
                {t.is_demo ? <ExampleTag /> : null}
                <span className="text-sm font-normal text-ink-soft">
                  Módulos {t.modulos.join(", ")} · {(acessos ?? []).filter((a) => a.turma_id === t.id).length} alunos ativos{t.ativa ? "" : " · inativa"}
                </span>
              </summary>
              <div className="mt-4 border-t border-line pt-4">
                <TurmaForm profs={opts} v={{ ...t, professores: (tp ?? []).filter((x) => x.turma_id === t.id).map((x) => x.professor_id) }} />
              </div>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
