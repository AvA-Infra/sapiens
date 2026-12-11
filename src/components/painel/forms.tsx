"use client";

import { createContext, useActionState, useContext, useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type State = { error?: string; ok?: boolean; message?: string; fieldErrors?: Record<string, string> };
type Action = (prev: State, formData: FormData) => Promise<State>;

const ErrorsCtx = createContext<Record<string, string>>({});

/**
 * Formulário do painel ligado a uma Server Action: mostra erro geral, erros por campo (via <Field>) e a
 * mensagem de sucesso. `resetOnOk` limpa os campos depois de salvar (para formulários de "novo").
 */
export function ActionForm({
  action,
  children,
  submitLabel = "Salvar",
  pendingLabel = "Salvando...",
  className,
  resetOnOk = false,
  successText = "Salvo.",
  extraButtons,
}: {
  action: Action;
  children: ReactNode;
  submitLabel?: string;
  pendingLabel?: string;
  className?: string;
  resetOnOk?: boolean;
  successText?: string;
  extraButtons?: ReactNode;
}) {
  const [state, run, pending] = useActionState(action, {} as State);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok && resetOnOk) ref.current?.reset();
  }, [state, resetOnOk]);
  return (
    <ErrorsCtx.Provider value={state.fieldErrors ?? {}}>
      <form ref={ref} action={run} className={cn("space-y-4", className)} noValidate>
        {children}
        {state.error ? (
          <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-800 dark:bg-red-950/40 dark:text-red-100">
            {state.error}
          </p>
        ) : null}
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={pending} className="btn-press inline-flex min-h-11 items-center rounded-xl bg-primary px-5 font-semibold text-on-primary disabled:opacity-60">
            {pending ? pendingLabel : submitLabel}
          </button>
          {extraButtons}
          <p role="status" className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
            {state.ok && !pending ? (state.message ?? successText) : ""}
          </p>
        </div>
      </form>
    </ErrorsCtx.Provider>
  );
}

/** Rótulo + campo + erro do campo (vindo da action). */
export function Field({ name, label, hint, children, className }: { name: string; label: ReactNode; hint?: ReactNode; children: ReactNode; className?: string }) {
  const err = useContext(ErrorsCtx)[name];
  return (
    <div className={className}>
      <label className="block text-sm font-semibold text-navy-900" htmlFor={`f-${name}`}>
        {label}
      </label>
      <div className="mt-1.5" data-invalid={err ? "true" : undefined}>
        {children}
      </div>
      {hint && !err ? <p className="mt-1 text-xs text-ink-soft">{hint}</p> : null}
      {err ? <p className="mt-1 text-sm font-medium text-red-700 dark:text-red-300">{err}</p> : null}
    </div>
  );
}

/** Mostra o erro de um grupo (checkboxes etc.) sem rótulo próprio. */
export function GroupError({ name }: { name: string }) {
  const err = useContext(ErrorsCtx)[name];
  return err ? <p className="text-sm font-medium text-red-700 dark:text-red-300">{err}</p> : null;
}

/** Botão que chama uma action simples (sem estado), com confirmação opcional. */
export function ActionButton({ action, children, confirm: ask, className }: { action: () => Promise<void>; children: ReactNode; confirm?: string; className?: string }) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (ask && !window.confirm(ask)) e.preventDefault();
      }}
    >
      <button type="submit" className={cn("inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-line px-3 text-sm font-semibold hover:bg-tint", className)}>
        {children}
      </button>
    </form>
  );
}

/** Para formulários com useActionState próprio: entrega os erros por campo aos <Field>. */
export function ErrorsProvider({ errors, children }: { errors?: Record<string, string>; children: ReactNode }) {
  return <ErrorsCtx.Provider value={errors ?? {}}>{children}</ErrorsCtx.Provider>;
}
