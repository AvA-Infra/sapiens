import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ActivationForm } from "@/components/auth/ActivationForm";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/Button";
import { getCurrentUser, homeOf } from "@/lib/auth";
import { signOutToActivate } from "@/lib/auth-actions";

export const metadata: Metadata = {
  title: "Primeiro acesso",
  description: "Recebeu o código da escola? Ative o seu acesso à plataforma do Aprovação PISM.",
  robots: { index: false },
};

/**
 * Quem já está logado não é jogado para o painel: vê com qual conta está e escolhe ir para a plataforma
 * ou sair para ativar outro código. ?codigo=PISM-XXXX-XXXX (link do WhatsApp) já chega preenchido.
 */
async function Content({ searchParams }: { searchParams: Promise<{ codigo?: string }> }) {
  const [{ codigo }, user] = await Promise.all([searchParams, getCurrentUser()]);
  if (user) {
    return (
      <div>
        <p className="rounded-[10px] border border-line bg-soft p-4 text-ink" role="status">
          Você já está logado como <strong className="text-navy-900">{user.nome}</strong>
          {user.email ? <span className="block text-sm text-ink-soft">{user.email}</span> : null}
        </p>
        <div className="mt-6 grid gap-3">
          <Button href={homeOf(user.role)} size="lg">
            Ir para a plataforma
          </Button>
          <form action={signOutToActivate}>
            <Button type="submit" variant="secondary" size="lg" className="w-full">
              Sair e ativar outro código
            </Button>
          </form>
        </div>
      </div>
    );
  }
  return <ActivationForm initialToken={codigo?.slice(0, 20)} />;
}

export default function AtivarPage({ searchParams }: PageProps<"/ativar">) {
  return (
    <AuthShell
      title="Primeiro acesso"
      lead="Use o código de ativação que a escola mandou no seu WhatsApp para criar a sua senha."
      footer={
        <p>
          Já tem conta?{" "}
          <Link href="/entrar" className="font-semibold text-brand underline-offset-4 hover:underline">
            Entrar
          </Link>
        </p>
      }
    >
      <Suspense fallback={<div className="skeleton h-72" aria-label="Carregando" />}>
        <Content searchParams={searchParams as Promise<{ codigo?: string }>} />
      </Suspense>
    </AuthShell>
  );
}
