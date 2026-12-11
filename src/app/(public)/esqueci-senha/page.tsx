import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetRequestForm } from "@/components/AuthForm";
import { DemoResetForm } from "@/components/enroll/DemoAuth";
import { AuthShell } from "@/components/enroll/AuthShell";
import { isDemoMode } from "@/lib/demo/mode";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Esqueci minha senha", robots: { index: false } };

const demo = isDemoMode || !isSupabaseConfigured;

// ?erro=link chega quando o link do e-mail expirou. searchParams é dado de requisição: fica no Suspense.
async function Form({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await searchParams;
  return demo ? <DemoResetForm /> : <ResetRequestForm linkError={erro === "link"} />;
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
