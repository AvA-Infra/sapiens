import type { Metadata } from "next";
import { Suspense } from "react";
import { EnrollFlow } from "@/components/enroll/EnrollFlow";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Matrícula",
  description: "Escolha a turma do seu módulo do PISM e fale com a equipe pelo WhatsApp para fechar a matrícula.",
  path: "/matricula",
});

// searchParams é dado de requisição: lido dentro de um Suspense (Cache Components).
async function Flow({ searchParams }: { searchParams: Promise<{ modulo?: string }> }) {
  const { modulo } = await searchParams;
  const n = Number(modulo);
  return <EnrollFlow initialModule={Number.isInteger(n) ? n : null} />;
}

function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-12 sm:px-6" aria-label="Carregando a matrícula">
      <div className="skeleton h-11 w-80 max-w-full" />
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-4">
          <div className="skeleton h-14 w-3/4" />
          <div className="skeleton h-6 w-1/2" />
          <div className="skeleton mt-8 h-28" />
        </div>
        <div className="skeleton h-96" />
      </div>
    </div>
  );
}

/** Matrícula em etapas (design original), sem pagamento no site: termina no WhatsApp da equipe. */
export default function MatriculaPage({ searchParams }: PageProps<"/matricula">) {
  return (
    <Suspense fallback={<Loading />}>
      <Flow searchParams={searchParams as Promise<{ modulo?: string }>} />
    </Suspense>
  );
}
