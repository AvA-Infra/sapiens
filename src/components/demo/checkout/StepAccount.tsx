"use client";

import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Sparkles, UserRound } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatPhone, normalizePhone } from "@/lib/br";
import { cn } from "@/lib/cn";
import { demoSignIn, demoSignInAsDemo, demoSignOut, demoSignUp } from "@/lib/demo/account";
import { fullName, isValidEmail } from "@/lib/demo/format";
import type { DemoAccount } from "@/lib/demo/store";
import { Field, Spinner, useTouched } from "../ui";

type Tab = "criar" | "entrar";

/** Linha "Comprando como ... · Trocar conta", mostrada nas etapas seguintes. */
export function BuyingAs({ user }: { user: DemoAccount }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-soft">
      <UserRound className="size-4 text-brand" aria-hidden />
      Comprando como <strong className="font-semibold text-navy-900">{user.nome}</strong>
      <span aria-hidden>·</span>
      <button type="button" onClick={demoSignOut} className="min-h-11 font-semibold text-brand underline underline-offset-2 sm:min-h-0">
        Trocar conta
      </button>
    </p>
  );
}

function DemoButton({ onDone }: { onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      variant="accent"
      className="w-full"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await demoSignInAsDemo();
        onDone();
      }}
    >
      {busy ? <Spinner /> : <Sparkles className="size-4" aria-hidden />} Entrar com conta de demonstração
    </Button>
  );
}

function SignUpForm({ onDone }: { onDone: () => void }) {
  const [v, setV] = useState({ nome: "", email: "", phone: "", password: "", confirm: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const t = useTouched<keyof typeof v>();
  const errs = {
    nome: !v.nome.trim() ? "Informe seu nome." : !fullName(v.nome) ? "Informe nome e sobrenome." : null,
    email: !v.email.trim() ? "Informe seu e-mail." : !isValidEmail(v.email) ? "E-mail inválido. Confira se tem @ e domínio." : null,
    phone: !normalizePhone(v.phone) ? "Informe o WhatsApp com DDD." : null,
    password: v.password.length < 8 ? "A senha precisa de pelo menos 8 caracteres." : null,
    confirm: !v.confirm ? "Repita a senha." : v.confirm !== v.password ? "As senhas não são iguais." : null,
  };
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => {
    setV((s) => ({ ...s, [k]: k === "phone" ? formatPhone(e.target.value) : e.target.value }));
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    t.submit();
    setError(null);
    const first = (Object.keys(errs) as (keyof typeof errs)[]).find((k) => errs[k]);
    if (first) {
      document.getElementById(`cad-${first}`)?.focus();
      return;
    }
    setBusy(true);
    try {
      await demoSignUp(v);
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível criar a conta.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <Field id="cad-nome" label="Nome completo" autoComplete="name" value={v.nome} onChange={set("nome")} onBlur={() => t.touch("nome")} error={t.show("nome") ? errs.nome : null} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="cad-email" label="E-mail" type="email" inputMode="email" autoComplete="email" value={v.email} onChange={set("email")} onBlur={() => t.touch("email")} error={t.show("email") ? errs.email : null} />
        <Field id="cad-phone" label="WhatsApp" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="(22) 99999-9999" value={v.phone} onChange={set("phone")} onBlur={() => t.touch("phone")} error={t.show("phone") ? errs.phone : null} />
        <Field id="cad-password" label="Senha" type="password" autoComplete="new-password" value={v.password} onChange={set("password")} onBlur={() => t.touch("password")} error={t.show("password") ? errs.password : null} hint="Pelo menos 8 caracteres." />
        <Field id="cad-confirm" label="Confirme a senha" type="password" autoComplete="new-password" value={v.confirm} onChange={set("confirm")} onBlur={() => t.touch("confirm")} error={t.show("confirm") || (v.confirm.length >= v.password.length && v.confirm.length > 0) ? errs.confirm : null} />
      </div>
      {error && (
        <p role="alert" className="rounded-card border border-red-300 bg-red-50 p-4 text-sm font-medium text-red-800 dark:border-red-400/40 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={busy}>
        {busy && <Spinner />} Criar conta e continuar
      </Button>
    </form>
  );
}

function SignInForm({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [forgot, setForgot] = useState(false);
  const [busy, setBusy] = useState(false);
  const t = useTouched<"email" | "password">();
  const errs = {
    email: !isValidEmail(email) ? "Informe um e-mail válido." : null,
    password: !password ? "Informe sua senha." : null,
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    t.submit();
    setError(null);
    if (errs.email || errs.password) {
      document.getElementById(errs.email ? "ent-email" : "ent-password")?.focus();
      return;
    }
    setBusy(true);
    try {
      await demoSignIn(email, password);
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível entrar.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <Field id="ent-email" label="E-mail" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} onBlur={() => t.touch("email")} error={t.show("email") ? errs.email : null} />
      <div>
        <Field id="ent-password" label="Senha" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} onBlur={() => t.touch("password")} error={t.show("password") ? errs.password : null} />
        <button type="button" onClick={() => setForgot(true)} className="mt-2 min-h-11 text-sm font-semibold text-brand underline underline-offset-2">
          Esqueci minha senha
        </button>
        {forgot && (
          <p role="status" className="text-sm text-ink-soft">
            Na versão final, enviamos um link para redefinir a senha. Nesta demonstração, use a conta de demonstração.
          </p>
        )}
      </div>
      {error && (
        <p role="alert" className="rounded-card border border-red-300 bg-red-50 p-4 text-sm font-medium text-red-800 dark:border-red-400/40 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={busy}>
        {busy && <Spinner />} Entrar e continuar
      </Button>
    </form>
  );
}

/** Etapa 1: conta obrigatória. Criar conta é a aba padrão. */
export function StepAccount({ user, onDone }: { user: DemoAccount | null; onDone: () => void }) {
  const [tab, setTab] = useState<Tab>("criar");
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  if (user) {
    return (
      <div className="space-y-5">
        <BuyingAs user={user} />
        <Button size="lg" className="w-full sm:w-auto" onClick={onDone}>
          Continuar
        </Button>
      </div>
    );
  }

  const list: { id: Tab; label: string }[] = [
    { id: "criar", label: "Criar conta" },
    { id: "entrar", label: "Já tenho conta" },
  ];
  function onKey(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (i + (e.key === "ArrowRight" ? 1 : -1) + list.length) % list.length;
    setTab(list[next].id);
    tabs.current[next]?.focus();
  }

  return (
    <div>
      <div role="tablist" aria-label="Conta" className="grid grid-cols-2 rounded-full border border-line bg-soft p-1">
        {list.map((x, i) => (
          <button
            key={x.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            id={`aba-${x.id}`}
            role="tab"
            type="button"
            aria-selected={tab === x.id}
            aria-controls={`painel-${x.id}`}
            tabIndex={tab === x.id ? 0 : -1}
            onClick={() => setTab(x.id)}
            onKeyDown={(e) => onKey(e, i)}
            className={cn(
              "min-h-11 rounded-full px-4 font-semibold transition-colors",
              tab === x.id ? "bg-surface text-navy-900 shadow-card" : "text-ink-soft hover:text-navy-900",
            )}
          >
            {x.label}
          </button>
        ))}
      </div>
      <div id={`painel-${tab}`} role="tabpanel" aria-labelledby={`aba-${tab}`} className="mt-6">
        {tab === "criar" ? <SignUpForm onDone={onDone} /> : <SignInForm onDone={onDone} />}
      </div>
      <div className="mt-6 flex items-center gap-3 text-sm text-ink-soft" aria-hidden>
        <span className="h-px flex-1 bg-line" /> ou <span className="h-px flex-1 bg-line" />
      </div>
      <div className="mt-6">
        <DemoButton onDone={onDone} />
      </div>
    </div>
  );
}
