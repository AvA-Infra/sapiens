import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";
import { safeNext } from "@/lib/auth";

export const metadata: Metadata = { title: "Entrar", robots: { index: false } };

/** Avisos que chegam por ?motivo= (redirecionamentos do proxy e das ações de login). */
const notices: Record<string, { tone: "info" | "warn"; text: string }> = {
  saiu: { tone: "info", text: "Você saiu da plataforma." },
  ativado: { tone: "info", text: "Acesso ativado. Entre com o e-mail e a senha que você acabou de criar." },
  "outro-dispositivo": {
    tone: "warn",
    text: "Sua conta foi aberta em outro aparelho e esta sessão foi encerrada. Se não foi você, troque a senha e avise a escola.",
  },
  "limite-dispositivos": {
    tone: "warn",
    text: "Você chegou ao limite de trocas de aparelho desta semana. Fale com a escola pelo WhatsApp para liberar.",
  },
  bloqueado: { tone: "warn", text: "Esta conta está bloqueada. Fale com a escola pelo WhatsApp." },
};

// searchParams é dado de requisição: lido dentro de um Suspense (Cache Components).
async function Form({ searchParams }: { searchParams: Promise<{ next?: string; motivo?: string }> }) {
  const { next, motivo } = await searchParams;
  const notice = motivo ? notices[motivo] : undefined;
  return (
    <>
      {notice ? (
        <p
          role="status"
          className={
            notice.tone === "warn"
              ? "mb-6 rounded-[10px] border border-amber-200 bg-amber-50 p-4 font-medium text-amber-900"
              : "mb-6 rounded-[10px] border border-line bg-soft p-4 font-medium text-navy-900"
          }
        >
          {notice.text}
        </p>
      ) : null}
      <LoginForm next={next ? safeNext(next, "") : ""} />
    </>
  );
}

export default function EntrarPage({ searchParams }: PageProps<"/entrar">) {
  return (
    <AuthShell
      title="Entrar"
      lead="Acesse a plataforma do Aprovação PISM."
      footer={
        <p>
          Primeiro acesso?{" "}
          <Link href="/ativar" className="font-semibold text-brand underline-offset-4 hover:underline">
            Tenho um código de ativação
          </Link>
        </p>
      }
    >
      <Suspense fallback={<div className="skeleton h-80" aria-label="Carregando" />}>
        <Form searchParams={searchParams as Promise<{ next?: string; motivo?: string }>} />
      </Suspense>
    </AuthShell>
  );
}
