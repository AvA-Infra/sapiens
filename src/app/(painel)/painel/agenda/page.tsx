import type { Metadata } from "next";
import { Trash2 } from "lucide-react";
import { PageTitle } from "@/components/app/ui";
import { EventoForm } from "@/components/painel/ContentForms";
import { ActionButton } from "@/components/painel/forms";
import { requireStaff } from "@/lib/auth";
import { KIND_LABEL } from "@/lib/pism/agenda";
import { fmtDate, fmtDateTime } from "@/lib/pism/aluno";
import { staffTurmas } from "@/lib/pism/painel";
import { deleteEvento } from "@/lib/pism/prof-actions";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Agenda" };

export default async function PainelAgenda() {
  const user = await requireStaff();
  const turmas = await staffTurmas(user);
  const { data: eventos } = await createAdminClient()
    .from("eventos")
    .select("id, titulo, tipo, inicio, dia_inteiro, local, turma_id, criado_por, turmas(nome)")
    .gte("inicio", new Date(Date.now() - 86_400_000).toISOString())
    .order("inicio")
    .limit(100);
  const mine = (e: { criado_por: string | null; turma_id: string | null }) => user.role === "admin" || e.criado_por === user.id;
  return (
    <>
      <PageTitle title="Agenda" lead="Aulas presenciais, plantões, prazos do PISM e eventos. Lives e simulados entram sozinhos na agenda do aluno." />
      <section className="card mb-10 p-5 sm:p-7" aria-labelledby="novo">
        <h2 id="novo" className="mb-4 font-display text-xl font-bold text-navy-900">Novo evento</h2>
        <EventoForm turmas={turmas} admin={user.role === "admin"} />
      </section>
      <ul className="card divide-y divide-line">
        {(eventos ?? []).map((e) => (
          <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <span>
              <span className="font-semibold text-ink">{e.titulo}</span>
              <span className="block text-sm text-ink-soft">
                {KIND_LABEL[e.tipo as keyof typeof KIND_LABEL] ?? e.tipo} · {e.dia_inteiro ? fmtDate(e.inicio, { day: "2-digit", month: "short" }) : fmtDateTime(e.inicio)}
                {e.local ? ` · ${e.local}` : ""} · {(e.turmas as unknown as { nome: string } | null)?.nome ?? "Todas as turmas"}
              </span>
            </span>
            {mine(e) ? (
              <ActionButton action={deleteEvento.bind(null, e.id)} confirm="Apagar este evento?">
                <Trash2 className="size-4" aria-hidden /> Apagar
              </ActionButton>
            ) : null}
          </li>
        ))}
        {!eventos?.length ? <li className="p-6 text-center text-ink-soft">Nenhum evento futuro.</li> : null}
      </ul>
    </>
  );
}
