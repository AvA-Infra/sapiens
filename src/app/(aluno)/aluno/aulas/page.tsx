import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, CheckCircle2, Circle, PlayCircle } from "lucide-react";
import { EmptyState, ExampleTag, PageTitle } from "@/components/app/ui";
import { pismModules } from "@/config/content";
import { getStudent } from "@/lib/pism/aluno";
import { fmtClock } from "@/lib/pism/video";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Aulas" };

type Row = { id: string; titulo: string; ordem: number; duracao_seg: number | null; is_demo: boolean; assunto_id: string };

/** Catálogo: Módulo → Disciplina → Assunto → Aula, com o progresso do aluno em cada nível. */
export default async function AulasPage({ searchParams }: PageProps<"/aluno/aulas">) {
  const { user, modulos } = await getStudent();
  const sp = await searchParams;
  const pedido = Number(sp.modulo);
  const modulo = modulos.includes(pedido) ? pedido : (modulos[0] ?? 1);
  const supabase = await createClient();

  const [disc, assuntos, aulas, progresso] = await Promise.all([
    supabase.from("disciplinas").select("id, nome, cor, slug").order("ordem"),
    supabase.from("assuntos").select("id, disciplina_id, titulo, ordem").eq("modulo", modulo).order("ordem"),
    supabase.from("aulas").select("id, titulo, ordem, duracao_seg, is_demo, assunto_id, assuntos!inner(modulo)").eq("publicada", true).eq("assuntos.modulo", modulo).order("ordem"),
    supabase.from("aula_progresso").select("aula_id, concluida, posicao_seg").eq("user_id", user.id),
  ]);

  const prog = new Map((progresso.data ?? []).map((p) => [p.aula_id, p]));
  const porAssunto = new Map<string, Row[]>();
  for (const a of (aulas.data ?? []) as unknown as Row[]) porAssunto.set(a.assunto_id, [...(porAssunto.get(a.assunto_id) ?? []), a]);
  const blocos = (disc.data ?? [])
    .map((d) => {
      const lista = (assuntos.data ?? []).filter((s) => s.disciplina_id === d.id && porAssunto.has(s.id));
      const todas = lista.flatMap((s) => porAssunto.get(s.id) ?? []);
      const feitas = todas.filter((a) => prog.get(a.id)?.concluida).length;
      return { ...d, assuntos: lista, total: todas.length, feitas };
    })
    .filter((d) => d.total > 0);

  return (
    <>
      <PageTitle title="Aulas" lead="Videoaulas organizadas por módulo, disciplina e assunto. O progresso fica salvo em cada aula." />
      {modulos.length > 1 ? (
        <nav aria-label="Módulos" className="mb-6 flex flex-wrap gap-2">
          {modulos.map((m) => (
            <Link
              key={m}
              href={`/aluno/aulas?modulo=${m}`}
              aria-current={m === modulo ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center rounded-full border px-5 font-semibold",
                m === modulo ? "border-primary bg-primary text-on-primary" : "border-line text-ink-soft hover:text-ink",
              )}
            >
              {pismModules.find((x) => x.n === m)?.name ?? `Módulo ${m}`}
            </Link>
          ))}
        </nav>
      ) : null}

      {blocos.length === 0 ? (
        <EmptyState icon={BookOpen} title="Nenhuma aula publicada ainda" text="Assim que os professores publicarem, as aulas aparecem aqui." />
      ) : (
        <div className="space-y-4">
          {blocos.map((d) => (
            <details key={d.id} className="card group overflow-hidden" open={blocos.length <= 2}>
              <summary className="flex cursor-pointer list-none items-center gap-4 p-5 [&::-webkit-details-marker]:hidden">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl font-display text-lg font-bold" style={{ background: `${d.cor}1f`, color: d.cor }} aria-hidden>
                  {d.nome.slice(0, 2)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-xl font-bold text-navy-900">{d.nome}</span>
                  <span className="text-sm text-ink-soft">
                    {d.feitas} de {d.total} aulas concluídas
                  </span>
                  <span className="mt-2 block h-1.5 max-w-xs overflow-hidden rounded-full bg-line" aria-hidden>
                    <span className="block h-full rounded-full" style={{ width: `${(d.feitas / d.total) * 100}%`, background: d.cor }} />
                  </span>
                </span>
                <span className="text-2xl text-ink-soft transition-transform group-open:rotate-45" aria-hidden>
                  +
                </span>
              </summary>
              <div className="space-y-5 border-t border-line p-5">
                {d.assuntos.map((s) => (
                  <section key={s.id} aria-label={s.titulo}>
                    <h3 className="text-sm font-bold uppercase tracking-[0.12em] text-ink-soft">{s.titulo}</h3>
                    <ul className="mt-2 divide-y divide-line rounded-2xl border border-line">
                      {(porAssunto.get(s.id) ?? []).map((a) => {
                        const p = prog.get(a.id);
                        return (
                          <li key={a.id}>
                            <Link href={`/aluno/aulas/${a.id}`} className="flex min-h-14 items-center gap-3 px-4 py-3 hover:bg-tint">
                              {p?.concluida ? (
                                <CheckCircle2 className="size-5 shrink-0 text-emerald-600" aria-label="Concluída" />
                              ) : p?.posicao_seg ? (
                                <PlayCircle className="size-5 shrink-0 text-primary" aria-label="Em andamento" />
                              ) : (
                                <Circle className="size-5 shrink-0 text-line-strong" aria-label="Não assistida" />
                              )}
                              <span className="min-w-0 flex-1 truncate font-semibold text-ink">{a.titulo}</span>
                              {a.is_demo ? <ExampleTag /> : null}
                              {a.duracao_seg ? <span className="num shrink-0 text-sm text-ink-soft">{fmtClock(a.duracao_seg)}</span> : null}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                ))}
              </div>
            </details>
          ))}
        </div>
      )}
    </>
  );
}
