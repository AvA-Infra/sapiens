import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MathText } from "@/components/app/MathText";
import { Trash2 } from "lucide-react";
import { PageTitle } from "@/components/app/ui";
import { ActionButton } from "@/components/painel/forms";
import { deleteQuestao } from "@/lib/pism/prof-actions";
import { QuestaoForm } from "@/components/painel/ContentForms";
import { requireStaff } from "@/lib/auth";
import { assuntosDe, editableDisciplinas } from "@/lib/pism/painel";
import { questionImageSrc } from "@/lib/pism/storage";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Editar questão" };

async function Editor({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireStaff();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { data: q } = await createAdminClient().from("questoes").select("*").eq("id", id).maybeSingle();
  if (!q) notFound();
  const disc = await editableDisciplinas(user);
  if (!disc.some((d) => d.id === q.disciplina_id)) notFound();
  const assuntos = await assuntosDe(disc.map((d) => d.id));
  return (
    <>
      <PageTitle
        title="Editar questão"
        back={{ href: "/painel/questoes", label: "Questões" }}
        lead={
          sp.erro === "simulado" ? (
            <strong className="text-red-700">Esta questão está em um simulado e não pode ser apagada. Tire-a do simulado antes, ou desmarque “Publicada”.</strong>
          ) : sp.erro ? (
            <strong className="text-red-700">Você não tem permissão para apagar esta questão.</strong>
          ) : sp.salva ? (
            "Questão criada."
          ) : undefined
        }
        actions={
          <ActionButton action={deleteQuestao.bind(null, id)} confirm="Apagar esta questão? As respostas dos alunos a ela também somem." className="border-red-300 text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40">
            <Trash2 className="size-4" aria-hidden /> Apagar
          </ActionButton>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_24rem]">
        <div className="card p-5 sm:p-7">
          <QuestaoForm disciplinas={disc} assuntos={assuntos} v={q} />
        </div>
        <aside className="card h-fit p-5" aria-label="Pré-visualização">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-soft">Como o aluno vê (versão salva)</p>
          <MathText text={q.enunciado} className="text-ink" />
          {q.imagem_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={questionImageSrc(q.id, q.imagem_url) ?? undefined} alt="" className="mt-3 max-h-56 rounded-xl border border-line object-contain" />
          ) : null}
          {q.tipo === "objetiva" ? (
            <ol className="mt-3 space-y-1.5 text-sm">
              {(q.alternativas as { id: string; texto: string }[]).map((a) => (
                <li key={a.id} className={a.id === q.gabarito ? "rounded-lg bg-emerald-50 px-2 py-1 font-semibold text-emerald-900" : "px-2 py-1"}>
                  <span className="uppercase">{a.id})</span> <MathText text={a.texto} as="span" />
                </li>
              ))}
            </ol>
          ) : null}
        </aside>
      </div>
    </>
  );
}

export default function QuestaoEdit({ params, searchParams }: PageProps<"/painel/questoes/[id]">) {
  return (
    <Suspense fallback={<div className="skeleton h-96" />}>
      <Editor params={params as Promise<{ id: string }>} searchParams={searchParams} />
    </Suspense>
  );
}
