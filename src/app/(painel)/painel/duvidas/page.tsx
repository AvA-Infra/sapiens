import type { Metadata } from "next";
import { Suspense } from "react";
import { MessagesSquare } from "lucide-react";
import { EmptyState, PageTitle } from "@/components/app/ui";
import { DoubtAnswerForm } from "@/components/painel/ContentForms";
import { requireStaff } from "@/lib/auth";
import { fmtDateTime } from "@/lib/pism/aluno";
import { editableDisciplinas } from "@/lib/pism/painel";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Dúvidas" };

type Row = { id: string; texto: string; resposta: string | null; criado_em: string; profiles: { nome: string } | null; aulas: { titulo: string; assuntos: { disciplina_id: string; titulo: string } } };

async function Inbox({ searchParams }: { searchParams: PageProps<"/painel/duvidas">["searchParams"] }) {
  const user = await requireStaff();
  const sp = await searchParams;
  const respondidas = sp.ver === "respondidas";
  const disc = new Set((await editableDisciplinas(user)).map((d) => d.id));
  let q = createAdminClient()
    .from("aula_duvidas")
    .select("id, texto, resposta, criado_em, profiles!aula_duvidas_user_id_fkey(nome), aulas!inner(titulo, assuntos!inner(disciplina_id, titulo))")
    .order("criado_em", { ascending: respondidas ? false : true })
    .limit(60);
  q = respondidas ? q.not("resposta", "is", null) : q.is("resposta", null);
  const { data } = await q;
  const rows = ((data ?? []) as unknown as Row[]).filter((r) => user.role === "admin" || disc.has(r.aulas.assuntos.disciplina_id));
  return (
    <>
      <nav className="mb-5 flex gap-2" aria-label="Filtro">
        <a href="/painel/duvidas" aria-current={!respondidas ? "page" : undefined} className={`rounded-xl px-4 py-2 font-semibold ${!respondidas ? "bg-primary text-on-primary" : "border border-line"}`}>Sem resposta</a>
        <a href="/painel/duvidas?ver=respondidas" aria-current={respondidas ? "page" : undefined} className={`rounded-xl px-4 py-2 font-semibold ${respondidas ? "bg-primary text-on-primary" : "border border-line"}`}>Respondidas</a>
      </nav>
      {rows.length ? (
        <ul className="space-y-4">
          {rows.map((r) => (
            <li key={r.id} className="card p-5">
              <p className="text-sm text-ink-soft">
                <strong className="text-ink">{r.profiles?.nome ?? "Aluno"}</strong> em <em>{r.aulas.titulo}</em> ({r.aulas.assuntos.titulo}) · {fmtDateTime(r.criado_em)}
              </p>
              <p className="mt-2 whitespace-pre-wrap text-ink">{r.texto}</p>
              <div className="mt-4">
                <DoubtAnswerForm id={r.id} resposta={r.resposta} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={MessagesSquare} title={respondidas ? "Nenhuma dúvida respondida" : "Caixa vazia"} text={respondidas ? undefined : "Nenhuma dúvida esperando resposta."} />
      )}
    </>
  );
}

export default function DuvidasPage({ searchParams }: PageProps<"/painel/duvidas">) {
  return (
    <>
      <PageTitle title="Dúvidas" lead="Perguntas feitas pelos alunos nas aulas. O aluno é avisado quando você responde." />
      <Suspense fallback={<div className="skeleton h-96" />}>
        <Inbox searchParams={searchParams} />
      </Suspense>
    </>
  );
}
