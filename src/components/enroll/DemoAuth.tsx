"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Loader2, MailCheck } from "lucide-react";
import { DEMO_ACCOUNT, demoSignIn, demoSignInAsDemo } from "@/lib/demo/account";
import { currentEnrollment, syncAccessCookie, userData } from "@/lib/school/store";
import { Field } from "@/components/demo/ui";
import { Button } from "@/components/ui/Button";

/**
 * Login e "esqueci minha senha" do MODO DEMONSTRAÇÃO (conta só no navegador).
 * Com o Supabase ligado, /entrar e /esqueci-senha usam os formulários de components/AuthForm.tsx.
 */

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

/** Para onde ir depois de entrar: o destino pedido, a área do aluno (matrícula ativa) ou os planos. */
function destination(userId: string, next: string) {
  const e = currentEnrollment(userData(userId));
  if (e?.status === "ativa") return next || "/aluno";
  if (e) return `/matricula?curso=${e.course}&plano=${e.plan}`;
  return "/matricula";
}

export function DemoLoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const errs = { email: emailOk(email) ? null : "Digite um e-mail válido.", senha: senha ? null : "Digite a sua senha." };

  async function enter(fn: () => Promise<{ id: string }>) {
    setBusy(true);
    setError(null);
    try {
      const acc = await fn();
      syncAccessCookie();
      router.push(destination(acc.id, next));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível entrar.");
      setBusy(false);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    setSent(true);
    if (errs.email || errs.senha) return;
    enter(() => demoSignIn(email, senha));
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <Field label="E-mail" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} error={sent ? errs.email : null} />
      <Field label="Senha" type="password" autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} error={sent ? errs.senha : null} />
      <p className="-mt-2 text-sm">
        <Link href="/esqueci-senha" className="font-semibold text-primary underline underline-offset-4">
          Esqueci minha senha
        </Link>
      </p>
      {error && (
        <p role="alert" className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-700 dark:text-red-200">
          {error}
        </p>
      )}
      <div className="flex flex-col gap-3">
        <Button type="submit" size="lg" disabled={busy} className="w-full">
          {busy && <Loader2 className="size-5 animate-spin" aria-hidden />} Entrar
        </Button>
        <Button type="button" variant="secondary" size="lg" disabled={busy} onClick={() => enter(demoSignInAsDemo)} className="w-full">
          Entrar com a conta de demonstração
        </Button>
      </div>
      <p className="text-sm text-ink-soft">
        Ainda não é aluno?{" "}
        <Link href="/matricula" className="font-semibold text-primary underline underline-offset-4">
          Faça a sua matrícula
        </Link>
      </p>
      <p className="text-xs text-ink-soft">
        Demonstração: as contas ficam só neste navegador. Conta pronta: {DEMO_ACCOUNT.email} · {DEMO_ACCOUNT.password}
      </p>
    </form>
  );
}

export function DemoResetForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSent(true);
    if (!emailOk(email)) return;
    setState("busy");
    await new Promise((r) => setTimeout(r, 900));
    setState("done");
  }

  if (state === "done") {
    return (
      <div role="status" className="reveal-in space-y-4">
        <MailCheck className="size-10 text-primary" aria-hidden />
        <p className="font-display text-2xl font-bold text-ink">Confira o seu e-mail.</p>
        <p className="text-ink-soft">
          Se existir uma conta com <span className="font-semibold text-ink">{email.trim()}</span>, enviamos um link para criar uma senha
          nova. Ele vale por uma hora. Não chegou? Olhe a caixa de spam.
        </p>
        <p className="text-xs text-ink-soft">Demonstração: nenhum e-mail é enviado de verdade.</p>
        <Button href="/entrar" variant="secondary">
          Voltar para entrar
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <p className="text-ink-soft">Digite o e-mail da sua conta. Mandamos um link para você criar uma senha nova.</p>
      <Field
        label="E-mail"
        type="email"
        autoComplete="email"
        inputMode="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={sent && !emailOk(email) ? "Digite um e-mail válido." : null}
      />
      <Button type="submit" size="lg" disabled={state === "busy"} className="w-full">
        {state === "busy" && <Loader2 className="size-5 animate-spin" aria-hidden />} Enviar link
      </Button>
      <p className="text-sm">
        <Link href="/entrar" className="font-semibold text-primary underline underline-offset-4">
          Lembrei a senha
        </Link>
      </p>
    </form>
  );
}
