"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Eye, EyeOff, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { whatsappMessages } from "@/config/brand";
import { whatsappLink } from "@/config/site";
import { activationStep, type ActivationState, type TokenProblem } from "@/lib/pism/activation-actions";

const link = "font-semibold text-brand underline underline-offset-2";

const problems: Record<TokenProblem, string> = {
  invalido: "Não encontramos esse código. Confira se digitou igual ao que recebeu no WhatsApp.",
  usado: "Esse código já foi usado. Se a conta é sua, é só entrar com e-mail e senha.",
  expirado: "Esse código venceu. Peça um novo para a escola, leva um minuto.",
  revogado: "Esse código foi cancelado pela escola. Peça um novo pelo WhatsApp.",
  bloqueado: "Esta matrícula está bloqueada. Fale com a escola pelo WhatsApp.",
  limite: "Muitas tentativas seguidas. Espere alguns minutos e tente de novo.",
};

function FieldError({ id, text }: { id: string; text?: string }) {
  return text ? (
    <p id={id} className="mt-1 text-sm font-medium text-red-700 dark:text-red-300">
      {text}
    </p>
  ) : null;
}

/** Força da senha, só como ajuda visual (quem decide é o servidor). */
function strength(p: string) {
  let s = 0;
  if (p.length >= 8) s++;
  if (p.length >= 12) s++;
  if (/[a-zA-Z]/.test(p) && /\d/.test(p)) s++;
  if (/[^a-zA-Z0-9]/.test(p) || /[A-Z]/.test(p)) s++;
  return s;
}

function TokenStep({ state, action, pending }: { state: ActivationState; action: (f: FormData) => void; pending: boolean }) {
  return (
    <form action={action} className="space-y-5" noValidate>
      <div>
        <label htmlFor="token" className="font-semibold text-navy-900">
          Código de ativação
        </label>
        <input
          id="token"
          name="token"
          autoComplete="one-time-code"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="PISM-XXXX-XXXX"
          defaultValue={state.token}
          required
          className="input mt-1.5 font-mono text-lg uppercase tracking-[0.12em]"
          aria-invalid={state.fieldErrors?.token || state.problem ? true : undefined}
          aria-describedby="token-ajuda"
        />
        <p id="token-ajuda" className="mt-1.5 text-sm text-ink-soft">
          Você recebeu este código da escola, pelo WhatsApp, depois da matrícula.
        </p>
        <FieldError id="token-erro" text={state.fieldErrors?.token} />
      </div>
      {state.problem ? (
        <div role="alert" className="rounded-xl bg-red-50 p-4 text-red-900 dark:bg-red-950/40 dark:text-red-100">
          <p className="font-medium">{problems[state.problem]}</p>
          {state.problem !== "limite" && state.problem !== "usado" ? (
            <a href={whatsappLink(whatsappMessages.tokenInvalido)} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 font-semibold underline underline-offset-2">
              <MessageCircle className="size-4" aria-hidden /> Pedir um código novo
            </a>
          ) : state.problem === "usado" ? (
            <Link href="/entrar" className="mt-2 inline-block font-semibold underline underline-offset-2">
              Ir para o login
            </Link>
          ) : null}
        </div>
      ) : null}
      <Button type="submit" disabled={pending} size="lg" className="w-full">
        {pending ? "Conferindo..." : "Continuar"}
      </Button>
      <p className="text-center text-ink-soft">
        Já ativou?{" "}
        <Link href="/entrar" className={link}>
          Entrar
        </Link>
      </p>
    </form>
  );
}

function AccountStep({ state, action, pending }: { state: ActivationState; action: (f: FormData) => void; pending: boolean }) {
  const fe = state.fieldErrors ?? {};
  const [show, setShow] = useState(false);
  const [pw, setPw] = useState("");
  const s = strength(pw);
  return (
    <form action={action} className="space-y-5" noValidate>
      <div className="rounded-2xl bg-tint p-5 text-navy-900">
        <p className="font-display text-2xl font-bold">Olá, {state.nome?.split(" ")[0]}!</p>
        {state.turma ? <p className="mt-1">Turma: {state.turma}</p> : null}
        <p className="mt-1 text-sm text-ink-soft">Agora crie o seu login. Ele é pessoal: só funciona em um aparelho por vez.</p>
      </div>
      <input type="hidden" name="passo" value="conta" />
      <input type="hidden" name="token" value={state.token} />
      <div>
        <label htmlFor="email" className="font-semibold text-navy-900">
          E-mail
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state.email}
          required
          className="input mt-1.5"
          aria-invalid={fe.email ? true : undefined}
          aria-describedby={fe.email ? "email-erro" : undefined}
        />
        <FieldError id="email-erro" text={fe.email} />
      </div>
      <div>
        <label htmlFor="password" className="font-semibold text-navy-900">
          Senha
        </label>
        <div className="relative mt-1.5">
          <input
            id="password"
            name="password"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            required
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            className="input pr-12"
            aria-invalid={fe.password ? true : undefined}
            aria-describedby="senha-regra"
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            className="absolute inset-y-0 right-0 grid w-12 place-items-center text-ink-soft hover:text-ink"
            aria-label={show ? "Esconder senha" : "Mostrar senha"}
          >
            {show ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
          </button>
        </div>
        <div className="mt-2 grid grid-cols-4 gap-1" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`h-1.5 rounded-full ${i < s ? (s >= 3 ? "bg-emerald-500" : "bg-amber-500") : "bg-line"}`} />
          ))}
        </div>
        <p id="senha-regra" className="mt-1.5 text-sm text-ink-soft">
          Ao menos 8 caracteres, com letras e números.
        </p>
        <FieldError id="password-erro" text={fe.password} />
      </div>
      <div>
        <label htmlFor="confirm" className="font-semibold text-navy-900">
          Repita a senha
        </label>
        <input
          id="confirm"
          name="confirm"
          type={show ? "text" : "password"}
          autoComplete="new-password"
          required
          className="input mt-1.5"
          aria-invalid={fe.confirm ? true : undefined}
          aria-describedby={fe.confirm ? "confirm-erro" : undefined}
        />
        <FieldError id="confirm-erro" text={fe.confirm} />
      </div>
      <div>
        <label className="flex items-start gap-3 text-ink">
          <input type="checkbox" name="consent" className="mt-1 size-5 shrink-0 accent-[var(--primary)]" aria-describedby={fe.consent ? "consent-erro" : undefined} />
          <span>
            Li e aceito os{" "}
            <Link href="/termos" target="_blank" className={link}>
              termos de uso
            </Link>{" "}
            e a{" "}
            <Link href="/privacidade" target="_blank" className={link}>
              política de privacidade
            </Link>
            . Se tenho menos de 18 anos, meu responsável está de acordo.
          </span>
        </label>
        <FieldError id="consent-erro" text={fe.consent} />
      </div>
      {state.error ? (
        <p role="alert" className="rounded-xl bg-red-50 p-4 font-medium text-red-800 dark:bg-red-950/40 dark:text-red-100">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" disabled={pending} size="lg" className="w-full">
        {pending ? "Criando sua conta..." : "Criar conta e entrar"}
      </Button>
    </form>
  );
}

/** Ativação em dois passos: código da escola, depois e-mail + senha + aceite dos termos. */
export function ActivationForm({ initialToken }: { initialToken?: string }) {
  const [state, action, pending] = useActionState(activationStep, { step: "token", token: initialToken } as ActivationState);
  return state.step === "token" ? (
    <TokenStep state={state} action={action} pending={pending} />
  ) : (
    <AccountStep state={state} action={action} pending={pending} />
  );
}
