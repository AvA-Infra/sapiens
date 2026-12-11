import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Plus } from "lucide-react";
import { DisciplinePill, EmptyState, ExampleTag, PageTitle } from "@/components/app/ui";
import { AssuntoForm } from "@/components/painel/ContentForms";
import { ActionButton } from "@/components/painel/forms";
import { deleteAssunto } from "@/lib/pism/prof-actions";
import { Button } from "@/components/ui/Button";
import { requireStaff } from "@/lib/auth";
import { assuntosDe, editableDisciplinas } from "@/lib/pism/painel";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Aulas" };

export default async function PainelAulas() {
  const user = await requireStaff();
  const disc = await editableDisciplinas(user);
  const assuntos = await assuntosDe(disc.map((d) => d.id));
  const { data: aulas } = assuntos.length
    ? await createAdminClient().from("aulas").select("id, titulo, assunto_id, publicada, ordem, is_demo, live_id").in("assunto_id", assuntos.map((a) => a.id)).order("ordem")
    : { data: [] };
  return (
    <>
      <PageTitle
        title="Aulas"
        lead={user.role === "admin" ? "Todas as disciplinas." : "Só aparecem as disciplinas em que você tem permissão de edição."}
        actions={assuntos.length ? <Button href="/painel/aulas/nova"><Plus className="size-5" aria-hidden /> Nova aula</Button> : null}
      />
      {disc.length ? (
        <section className="card mb-8 p-5" aria-labelledby="novo-assunto">
          <h2 id="novo-assunto" className="mb-3 font-display text-lg font-bold text-navy-900">Novo assunto</h2>
          <AssuntoForm disciplinas={disc} />
        </section>
      ) : (
        <EmptyState icon={BookOpen} title="Sem disciplinas liberadas" text="Peça à administração para liberar suas disciplinas em Professores." />
      )}
      <div className="space-y-6">
        {disc.map((d) => {
          const as = assuntos.filter((a) => a.disciplina_id === d.id);
          if (!as.length) return null;
          return (
            <section key={d.id} aria-labelledby={`d-${d.id}`}>
              <h2 id={`d-${d.id}`} className="mb-3"><DisciplinePill nome={d.nome} cor={d.cor} /></h2>
              <ul className="space-y-3">
                {as.map((a) => {
                  const list = (aulas ?? []).filter((x) => x.assunto_id === a.id);
                  return (
                    <li key={a.id} className="card p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold text-navy-900">Módulo {a.modulo} · {a.titulo}</p>
                        <Link href={`/painel/aulas/nova?assunto=${a.id}`} className="text-sm font-semibold text-brand underline">+ aula aqui</Link>
                      </div>
                      {list.length ? (
                        <ol className="mt-2 divide-y divide-line text-sm">
                          {list.map((x) => (
                            <li key={x.id} className="flex items-center justify-between gap-3 py-2">
                              <Link href={`/painel/aulas/${x.id}`} className="font-medium text-ink hover:text-primary hover:underline">
                                {x.titulo}
                              </Link>
                              <span className="flex items-center gap-2 text-xs">
                                {x.is_demo ? <ExampleTag /> : null}
                                {x.live_id ? <span className="rounded-md bg-tint px-1.5 py-0.5 font-semibold text-brand">gravação</span> : null}
                                <span className={x.publicada ? "rounded-md bg-emerald-100 px-1.5 py-0.5 font-semibold text-emerald-900" : "rounded-md bg-line px-1.5 py-0.5 font-semibold text-ink"}>
                                  {x.publicada ? "publicada" : "rascunho"}
                                </span>
                              </span>
                            </li>
                          ))}
                        </ol>
                      ) : (
                        <div className="mt-1 flex items-center justify-between gap-3">
                          <p className="text-sm text-ink-soft">Sem aulas ainda.</p>
                          <ActionButton action={deleteAssunto.bind(null, a.id)} confirm={`Apagar o assunto “${a.titulo}”?`} className="min-h-9 text-xs">
                            Apagar assunto
                          </ActionButton>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
