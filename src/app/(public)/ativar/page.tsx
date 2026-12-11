import type { Metadata } from "next";
import { Suspense } from "react";
import { ActivationForm } from "@/components/auth/ActivationForm";
import { AuthShell } from "@/components/auth/AuthShell";

export const metadata: Metadata = {
  title: "Ativar acesso",
  description: "Recebeu o código da escola? Ative o seu acesso à plataforma do Aprovação PISM.",
  robots: { index: false },
};

// ?codigo=PISM-XXXX-XXXX vem do link enviado no WhatsApp: já chega preenchido.
async function Form({ searchParams }: { searchParams: Promise<{ codigo?: string }> }) {
  const { codigo } = await searchParams;
  return <ActivationForm initialToken={codigo?.slice(0, 20)} />;
}

export default function AtivarPage({ searchParams }: PageProps<"/ativar">) {
  return (
    <AuthShell title="Ative o seu acesso" lead="Use o código que a escola mandou no seu WhatsApp.">
      <Suspense fallback={<div className="skeleton h-72" aria-label="Carregando" />}>
        <Form searchParams={searchParams as Promise<{ codigo?: string }>} />
      </Suspense>
    </AuthShell>
  );
}
