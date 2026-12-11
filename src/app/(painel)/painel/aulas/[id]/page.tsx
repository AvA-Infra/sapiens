import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Trash2 } from "lucide-react";
import { PageTitle } from "@/components/app/ui";
import { ActionButton } from "@/components/painel/forms";
import { deleteAula } from "@/lib/pism/prof-actions";
import { AulaForm } from "@/components/painel/ContentForms";
import { requireStaff } from "@/lib/auth";
import { assuntosDe, editableDisciplinas } from "@/lib/pism/painel";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Editar aula" };

async function Editor({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireStaff();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const admin = createAdminClient();
  const [{ data: aula }, { data: mats }] = await Promise.all([
    admin.from("aulas").select("*, assuntos(disciplina_id)").eq("id", id).maybeSingle(),
    admin.from("aula_materiais").select("nome, url").eq("aula_id", id).order("ordem"),
  ]);
  if (!aula) notFound();
  const disc = await editableDisciplinas(user);
  if (!disc.some((d) => d.id === (aula.assuntos as { disciplina_id: string } | null)?.disciplina_id)) notFound();
  const assuntos = await assuntosDe(disc.map((d) => d.id));
  return (
    <>
      <PageTitle
        title={aula.titulo}
        back={{ href: "/painel/aulas", label: "Aulas" }}
        lead={sp.erro ? <strong className="text-red-700">Você não tem permissão para apagar esta aula.</strong> : undefined}
        actions={
          <ActionButton action={deleteAula.bind(null, id)} confirm="Apagar esta aula, o vídeo e os materiais enviados? Não dá para desfazer." className="border-red-300 text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40">
            <Trash2 className="size-4" aria-hidden /> Apagar aula
          </ActionButton>
        }
      />
      <div className="card max-w-3xl p-5 sm:p-7">
        <AulaForm assuntos={assuntos} v={{ ...aula, materiais: mats ?? [] }} />
      </div>
    </>
  );
}

export default function AulaEditPage({ params, searchParams }: PageProps<"/painel/aulas/[id]">) {
  return (
    <Suspense fallback={<div className="skeleton h-96" />}>
      <Editor params={params as Promise<{ id: string }>} searchParams={searchParams} />
    </Suspense>
  );
}
