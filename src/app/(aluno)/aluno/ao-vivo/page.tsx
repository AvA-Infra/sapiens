import type { Metadata } from "next";
import Link from "next/link";
import { PlayCircle, Radio } from "lucide-react";
import { LiveBadge } from "@/components/aluno/LiveBadge";
import { DisciplinePill, EmptyState, PageTitle } from "@/components/app/ui";
import { fmtDateTime, getStaffNames, getStudent, LIVE_FIELDS, liveStatus, type Live } from "@/lib/pism/aluno";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Ao vivo" };

export default async function AoVivoPage() {
  await getStudent();
  const supabase = await createClient();
  const desde = new Date(Date.now() - 45 * 86_400_000).toISOString();
  const [{ data }, equipe] = await Promise.all([supabase.from("lives").select(LIVE_FIELDS).gte("inicio", desde).order("inicio"), getStaffNames()]);
  const lives = (data ?? []) as unknown as Live[];
  const proximas = lives.filter((l) => liveStatus(l) !== "encerrada");
  const passadas = lives.filter((l) => liveStatus(l) === "encerrada").reverse();
  const { data: gravacoes } = await supabase.from("aulas").select("id, live_id").in("live_id", passadas.map((l) => l.id).concat("00000000-0000-0000-0000-000000000000")).eq("publicada", true);
  const aulaDaLive = new Map((gravacoes ?? []).map((g) => [g.live_id, g.id]));

  return (
    <>
      <PageTitle title="Aulas ao vivo" lead="As lives da sua turma. Na hora marcada, a sala abre aqui mesmo." />
      <section aria-labelledby="proximas">
        <h2 id="proximas" className="mb-3 font-display text-xl font-bold text-navy-900">
          Próximas
        </h2>
        {proximas.length ? (
          <ul className="grid gap-3 md:grid-cols-2">
            {proximas.map((l) => (
              <li key={l.id}>
                <Link href={`/aluno/ao-vivo/${l.id}`} className="card flex h-full flex-col gap-3 p-5 hover:border-primary">
                  <div className="flex flex-wrap items-center gap-2">
                    <LiveBadge inicio={l.inicio} duracao={l.duracao_min} />
                    {l.disciplina ? <DisciplinePill nome={l.disciplina.nome} cor={l.disciplina.cor} /> : null}
                  </div>
                  <p className="font-display text-lg font-bold text-navy-900">{l.titulo}</p>
                  <p className="mt-auto text-sm text-ink-soft">
                    {fmtDateTime(l.inicio)} · {l.duracao_min} min{l.professor_id && equipe.get(l.professor_id) ? ` · ${equipe.get(l.professor_id)}` : ""}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={Radio} title="Nenhuma live marcada" text="Quando o professor agendar, ela aparece aqui e na sua agenda." />
        )}
      </section>

      {passadas.length ? (
        <section aria-labelledby="gravacoes" className="mt-10">
          <h2 id="gravacoes" className="mb-3 font-display text-xl font-bold text-navy-900">
            Já aconteceram
          </h2>
          <ul className="divide-y divide-line rounded-card border border-line">
            {passadas.map((l) => {
              const aula = aulaDaLive.get(l.id);
              const href = aula ? `/aluno/aulas/${aula}` : l.gravacao_url;
              return (
                <li key={l.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-ink">{l.titulo}</span>
                    <span className="text-sm text-ink-soft">{fmtDateTime(l.inicio)}</span>
                  </span>
                  {href ? (
                    <Link href={href} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 font-semibold text-brand hover:bg-tint">
                      <PlayCircle className="size-5" aria-hidden /> Ver gravação
                    </Link>
                  ) : (
                    <span className="text-sm text-ink-soft">Gravação em breve</span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </>
  );
}
