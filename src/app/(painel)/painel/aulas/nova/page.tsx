import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTitle } from "@/components/app/ui";
import { AulaForm } from "@/components/painel/ContentForms";
import { requireStaff } from "@/lib/auth";
import { assuntosDe, editableDisciplinas } from "@/lib/pism/painel";

export const metadata: Metadata = { title: "Nova aula" };

async function Form({ searchParams }: { searchParams: PageProps<"/painel/aulas/nova">["searchParams"] }) {
  const user = await requireStaff();
  const sp = await searchParams;
  const assuntos = await assuntosDe((await editableDisciplinas(user)).map((d) => d.id));
  if (!assuntos.length) return <p className="text-ink-soft">Crie um assunto antes, em Aulas.</p>;
  return <AulaForm assuntos={assuntos} v={{ assunto_id: typeof sp.assunto === "string" ? sp.assunto : undefined, video_provedor: "youtube" }} />;
}

export default function NovaAula({ searchParams }: PageProps<"/painel/aulas/nova">) {
  return (
    <>
      <PageTitle title="Nova aula" back={{ href: "/painel/aulas", label: "Aulas" }} />
      <div className="card max-w-3xl p-5 sm:p-7">
        <Suspense fallback={<div className="skeleton h-96" />}>
          <Form searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}
