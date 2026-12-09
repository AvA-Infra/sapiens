"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Check, Copy, Lock, RotateCcw, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/cn";

/** Peças do checkout de demonstração: campo com rótulo/erro, copiar, selos e diálogo. */

export const inputClass =
  "field mt-1.5 block min-h-12 w-full rounded-control border border-line-strong bg-surface px-4 py-3 text-base text-ink placeholder:text-ink-soft/70";

type FieldProps = {
  label: string;
  error?: string | null;
  hint?: ReactNode;
  optional?: boolean;
  className?: string;
} & Omit<ComponentProps<"input">, "className">;

/** Campo com rótulo, dica e erro ligados por aria-describedby. */
export function Field({ label, error, hint, optional, className, id, ...input }: FieldProps) {
  const auto = useId();
  const fid = id ?? auto;
  const hintId = hint ? `${fid}-dica` : undefined;
  const errId = error ? `${fid}-erro` : undefined;
  return (
    <div className={className}>
      <label htmlFor={fid} className="font-semibold text-navy-900">
        {label} {optional && <span className="font-normal text-ink-soft">(opcional)</span>}
      </label>
      <input
        id={fid}
        className={inputClass}
        aria-invalid={error ? true : undefined}
        aria-describedby={[errId, hintId].filter(Boolean).join(" ") || undefined}
        {...input}
      />
      {error ? (
        <p id={errId} className="mt-1.5 text-sm font-semibold text-red-700 dark:text-red-300">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="mt-1.5 text-sm text-ink-soft">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** Erro mostrado só depois que o campo foi tocado (ou o formulário foi enviado). */
export function useTouched<K extends string>() {
  const [touched, setTouched] = useState<Partial<Record<K, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  return {
    touch: (k: K) => setTouched((t) => (t[k] ? t : { ...t, [k]: true })),
    show: (k: K) => submitted || Boolean(touched[k]),
    submit: () => setSubmitted(true),
    reset: () => {
      setTouched({});
      setSubmitted(false);
    },
  };
}

export function CopyField({ label, value, mono = true }: { label: string; value: string; mono?: boolean }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const id = useId();
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Sem permissão de área de transferência: seleciona o texto para copiar à mão.
      const el = document.getElementById(id) as HTMLTextAreaElement | null;
      el?.select();
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2500);
  }
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-navy-900">
        {label}
      </label>
      <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
        <textarea
          id={id}
          readOnly
          rows={2}
          value={value}
          onFocus={(e) => e.currentTarget.select()}
          className={cn(inputClass, "mt-0 min-h-12 resize-none break-all text-sm", mono && "font-mono")}
        />
        <button
          type="button"
          onClick={copy}
          className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full border border-line-strong bg-surface px-5 font-semibold text-navy-900 transition-colors hover:border-navy-900"
        >
          {copied ? <Check className="size-4 text-brand" aria-hidden /> : <Copy className="size-4" aria-hidden />}
          {copied ? "Copiado!" : "Copiar"}
        </button>
      </div>
      <p aria-live="polite" className="sr-only">
        {copied ? "Código copiado." : ""}
      </p>
    </div>
  );
}

export function TrustBadges({ className }: { className?: string }) {
  const items = [
    { icon: ShieldCheck, text: "Pagamento seguro" },
    { icon: Lock, text: "Dados protegidos" },
    { icon: RotateCcw, text: "7 dias para desistir" },
  ];
  return (
    <ul className={cn("flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-ink-soft", className)}>
      {items.map((i) => (
        <li key={i.text} className="flex items-center gap-1.5">
          <i.icon className="size-4 text-brand" aria-hidden /> {i.text}
        </li>
      ))}
    </ul>
  );
}

/** Diálogo modal nativo (<dialog>): foco preso, Esc fecha e o foco volta para quem abriu. */
export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className="m-auto w-[min(42rem,calc(100vw-2rem))] rounded-card border border-line bg-paper p-0 text-ink shadow-pop backdrop:bg-navy-900/50"
    >
      <div className="flex max-h-[85dvh] flex-col">
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
          <h2 id={titleId} className="text-xl font-bold text-navy-900">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-full px-4 font-semibold text-brand hover:bg-tint"
          >
            Fechar
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
      </div>
    </dialog>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-block size-4 animate-spin rounded-full border-2 border-current border-r-transparent", className)}
    />
  );
}
