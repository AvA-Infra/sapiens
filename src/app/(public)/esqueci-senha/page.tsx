import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetRequestForm } from "@/components/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";

export const metadata: Metadata = { title: "Esqueci minha senha", robots: { index: false } };

// ?erro=link chega quando o link do e-mail expirou. searchParams é dado de requisição: fica no Suspense.
async function Form({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await searchParams;
  return <ResetRequestForm linkError={erro === "link"} />;
}

export default function EsqueciSenhaPage({ searchParams }: PageProps<"/esqueci-senha">) {
  return (
    <AuthShell title="Esqueceu a senha?" lead="Acontece. Em um minuto você cria outra.">
      <Suspense fallback={<div className="skeleton h-60" aria-label="Carregando" />}>
        <Form searchParams={searchParams as Promise<{ erro?: string }>} />
      </Suspense>
    </AuthShell>
  );
}
