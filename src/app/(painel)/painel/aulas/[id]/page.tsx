import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageTitle } from "@/components/app/ui";
import { AulaForm } from "@/components/painel/ContentForms";
import { requireStaff } from "@/lib/auth";
import { assuntosDe, editableDisciplinas } from "@/lib/pism/painel";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Editar aula" };

async function Editor({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireStaff();
  const { id } = await params;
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
      <PageTitle title={aula.titulo} back={{ href: "/painel/aulas", label: "Aulas" }} />
      <div className="card max-w-3xl p-5 sm:p-7">
        <AulaForm assuntos={assuntos} v={{ ...aula, materiais: mats ?? [] }} />
      </div>
    </>
  );
}

export default function AulaEditPage({ params }: PageProps<"/painel/aulas/[id]">) {
  return (
    <Suspense fallback={<div className="skeleton h-96" />}>
      <Editor params={params as Promise<{ id: string }>} />
    </Suspense>
  );
}
