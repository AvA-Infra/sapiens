import type { Metadata } from "next";
import Link from "next/link";
import { BookCheck, Bookmark } from "lucide-react";
import { QuestionCard } from "@/components/aluno/QuestionCard";
import { EmptyState, PageTitle } from "@/components/app/ui";
import { Button } from "@/components/ui/Button";
import { getStudent } from "@/lib/pism/aluno";
import { loadAnswerState, QUESTION_FIELDS, toView, type QuestionRow } from "@/lib/pism/questoes-data";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Caderno de erros" };

/**
 * Caderno de erros: as questões cuja ÚLTIMA resposta do aluno foi errada (acertou depois, sai sozinha),
 * agrupadas por disciplina, para refazer. Aba de favoritas ao lado.
 */
export default async function CadernoPage({ searchParams }: PageProps<"/aluno/questoes/caderno">) {
  const { user } = await getStudent();
  const sp = await searchParams;
  const aba = sp.aba === "favoritas" ? "favoritas" : "erros";
  const supabase = await createClient();
  const estado = await loadAnswerState(supabase, user.id);
  const ids = aba === "erros" ? [...estado.ultima].filter(([, v]) => v.correta === false).map(([k]) => k) : [...estado.favoritas];
  const { data } = ids.length ? await supabase.from("questoes").select(QUESTION_FIELDS).in("id", ids.slice(0, 300)) : { data: [] };
  const rows = (data ?? []) as unknown as QuestionRow[];
  const grupos = new Map<string, QuestionRow[]>();
  for (const q of rows) grupos.set(q.disciplinas?.nome ?? "Outras", [...(grupos.get(q.disciplinas?.nome ?? "Outras") ?? []), q]);

  return (
    <>
      <PageTitle back={{ href: "/aluno/questoes", label: "Banco de questões" }} title="Caderno de erros" lead="Refaça o que você errou. Quando acertar, a questão sai daqui." />
      <nav className="mb-6 inline-flex rounded-xl border border-line p-1" aria-label="Abas">
        {[
          { id: "erros", label: `Erros (${[...estado.ultima.values()].filter((v) => v.correta === false).length})` },
          { id: "favoritas", label: `Favoritas (${estado.favoritas.size})` },
        ].map((t) => (
          <Link
            key={t.id}
            href={`/aluno/questoes/caderno?aba=${t.id}`}
            aria-current={aba === t.id ? "page" : undefined}
            className={cn("min-h-10 rounded-lg px-4 py-2 text-sm font-semibold", aba === t.id ? "bg-navy-900 text-paper dark:bg-primary" : "text-ink-soft")}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      {rows.length === 0 ? (
        aba === "erros" ? (
          <EmptyState icon={BookCheck} title="Nenhum erro pendente" text="Tudo que você errou já foi refeito e acertado. Continue resolvendo questões." action={<Button href="/aluno/questoes">Resolver questões</Button>} />
        ) : (
          <EmptyState icon={Bookmark} title="Nenhuma favorita" text="Toque no marcador de uma questão para guardá-la aqui." />
        )
      ) : (
        <div className="space-y-10">
          {[...grupos].map(([disc, qs]) => (
            <section key={disc} aria-label={disc}>
              <h2 className="mb-3 font-display text-xl font-bold text-navy-900">
                {disc} <span className="text-base font-semibold text-ink-soft">({qs.length})</span>
              </h2>
              <div className="space-y-4">
                {qs.map((q) => (
                  <QuestionCard key={q.id} q={toView(q, { favorita: estado.favoritas.has(q.id), ultima: estado.ultima.get(q.id) })} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
