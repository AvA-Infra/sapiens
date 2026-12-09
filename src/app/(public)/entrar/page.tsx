import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/AuthForm";
import { DemoLoginForm } from "@/components/enroll/DemoAuth";
import { AuthShell } from "@/components/enroll/AuthShell";
import { safeNext } from "@/lib/auth";
import { isDemoMode } from "@/lib/demo/mode";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Entrar", robots: { index: false } };

/** Sem Supabase (ou no modo demonstração) o login é o da demonstração, guardado no navegador. */
const demo = isDemoMode || !isSupabaseConfigured;

// searchParams é dado de requisição: lido dentro de um Suspense (Cache Components).
async function Form({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const dest = next ? safeNext(next) : "";
  return demo ? <DemoLoginForm next={dest} /> : <LoginForm next={dest} />;
}

export default function EntrarPage({ searchParams }: PageProps<"/entrar">) {
  return (
    <AuthShell title="Bom te ver de volta." lead="Entre para continuar a aula de onde você parou.">
      <Suspense fallback={<div className="skeleton h-80" aria-label="Carregando" />}>
        <Form searchParams={searchParams as Promise<{ next?: string }>} />
      </Suspense>
    </AuthShell>
  );
}
