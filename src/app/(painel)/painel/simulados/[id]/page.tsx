import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Trash2 } from "lucide-react";
import { PageTitle } from "@/components/app/ui";
import { ActionButton } from "@/components/painel/forms";
import { deleteSimulado } from "@/lib/pism/prof-actions";
import { SimuladoForm } from "@/components/painel/ContentForms";
import { requireStaff } from "@/lib/auth";
import { fmtDateTime } from "@/lib/pism/aluno";
import { toLocalInput } from "@/lib/pism/painel";
import { simuladoFormData } from "@/lib/pism/painel-sim";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Simulado" };

async function Editor({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireStaff();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const supabase = await createClient();
  const { data: s } = await supabase.from("simulados").select("*").eq("id", id).maybeSingle();
  if (!s) notFound();
  const admin = createAdminClient();
  const [{ data: sq }, { data: st }, { data: tents }, form] = await Promise.all([
    admin.from("simulado_questoes").select("questao_id, pontos").eq("simulado_id", id).order("ordem"),
    admin.from("simulado_turmas").select("turma_id").eq("simulado_id", id),
    admin.from("simulado_tentativas").select("id, status, nota, nota_max, enviado_em, profiles(nome)").eq("simulado_id", id).order("nota", { ascending: false, nullsFirst: false }),
    simuladoFormData(user),
  ]);
  const podeEditar = user.role === "admin" || s.criado_por === user.id;
  return (
    <>
      <PageTitle
        title={s.titulo}
        back={{ href: "/painel/simulados", label: "Simulados" }}
        lead={
          sp.erro === "tentativas" ? (
            <strong className="text-red-700">Alunos já fizeram este simulado: só a administração pode apagá-lo.</strong>
          ) : sp.erro ? (
            <strong className="text-red-700">Você não tem permissão para apagar este simulado.</strong>
          ) : (
            `Módulo ${s.modulo} · ${fmtDateTime(s.abre_em)} → ${fmtDateTime(s.fecha_em)}`
          )
        }
        actions={
          podeEditar ? (
            <ActionButton
              action={deleteSimulado.bind(null, id)}
              confirm={(tents ?? []).length ? `Apagar o simulado e as ${(tents ?? []).length} tentativa(s) dos alunos? Não dá para desfazer.` : "Apagar este simulado?"}
              className="border-red-300 text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40"
            >
              <Trash2 className="size-4" aria-hidden /> Apagar
            </ActionButton>
          ) : null
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="card p-5 sm:p-7">
          {podeEditar ? (
            <SimuladoForm
              turmas={form.turmas}
              questoes={form.questoes}
              travado={(tents ?? []).length > 0}
              v={{ ...s, abre_em: toLocalInput(s.abre_em), fecha_em: toLocalInput(s.fecha_em), turmas: (st ?? []).map((t) => t.turma_id), questoes: (sq ?? []).map((q) => ({ id: q.questao_id, pontos: Number(q.pontos) })) }}
            />
          ) : (
            <p className="text-ink-soft">Só quem criou o simulado (ou a administração) pode editar.</p>
          )}
        </div>
        <aside className="card h-fit p-5" aria-labelledby="tent">
          <h2 id="tent" className="font-display text-lg font-bold text-navy-900">Tentativas ({(tents ?? []).length})</h2>
          <ol className="mt-3 divide-y divide-line text-sm">
            {(tents ?? []).map((t) => (
              <li key={t.id} className="flex justify-between gap-2 py-2">
                <span className="truncate">{(t.profiles as unknown as { nome: string } | null)?.nome ?? "Aluno"}</span>
                <span className="num shrink-0 font-semibold">
                  {t.status === "em_andamento" ? "fazendo" : t.nota != null ? `${Number(t.nota)}/${Number(t.nota_max)}` : "—"}
                  {t.status === "enviado" ? <Link href="/painel/correcoes" className="ml-1 text-amber-700 underline">corrigir</Link> : null}
                </span>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </>
  );
}

export default function SimuladoPage({ params, searchParams }: PageProps<"/painel/simulados/[id]">) {
  return (
    <Suspense fallback={<div className="skeleton h-96" />}>
      <Editor params={params as Promise<{ id: string }>} searchParams={searchParams} />
    </Suspense>
  );
}
