import type { Metadata } from "next";
import { Trash2 } from "lucide-react";
import { PageTitle } from "@/components/app/ui";
import { ActionButton } from "@/components/painel/forms";
import { deleteAviso } from "@/lib/pism/prof-actions";
import { AvisoForm } from "@/components/painel/ContentForms";
import { requireStaff } from "@/lib/auth";
import { fmtDateTime } from "@/lib/pism/aluno";
import { staffTurmas } from "@/lib/pism/painel";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Avisos" };

export default async function PainelAvisos() {
  const user = await requireStaff();
  const turmas = await staffTurmas(user);
  const { data: avisos } = await createAdminClient().from("avisos").select("id, titulo, corpo, fixado, publicado_em, autor_id, turmas(nome)").order("publicado_em", { ascending: false }).limit(30);
  return (
    <>
      <PageTitle title="Avisos" lead="O aviso aparece no início da plataforma e cada aluno recebe uma notificação." />
      <section className="card mb-10 p-5 sm:p-7" aria-labelledby="novo">
        <h2 id="novo" className="mb-4 font-display text-xl font-bold text-navy-900">Novo aviso</h2>
        <AvisoForm turmas={turmas} admin={user.role === "admin"} />
      </section>
      <ul className="space-y-3">
        {(avisos ?? []).map((a) => (
          <li key={a.id} className="card p-5">
            <p className="text-sm text-ink-soft">
              {fmtDateTime(a.publicado_em)} · {(a.turmas as unknown as { nome: string } | null)?.nome ?? "Todas as turmas"}
              {a.fixado ? " · fixado" : ""}
            </p>
            <p className="mt-1 font-semibold text-ink">{a.titulo}</p>
            <p className="mt-1 whitespace-pre-wrap text-ink-soft">{a.corpo}</p>
            {user.role === "admin" || a.autor_id === user.id ? (
              <div className="mt-3">
                <ActionButton action={deleteAviso.bind(null, a.id)} confirm="Apagar este aviso?">
                  <Trash2 className="size-4" aria-hidden /> Apagar
                </ActionButton>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </>
  );
}
