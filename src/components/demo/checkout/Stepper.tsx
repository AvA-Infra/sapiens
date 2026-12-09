"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

export type Step = 1 | 2 | 3 | 4;
export const STEPS: { n: Step; label: string }[] = [
  { n: 1, label: "Conta" },
  { n: 2, label: "Dados" },
  { n: 3, label: "Pagamento" },
  { n: 4, label: "Confirmação" },
];

/**
 * Etapas do checkout. As concluídas viram botão para voltar; depois que o pedido é criado,
 * `locked` impede voltar (o pedido já existe).
 */
export function Stepper({
  current,
  reached,
  locked,
  onGo,
}: {
  current: Step;
  reached: Step;
  locked: boolean;
  onGo: (s: Step) => void;
}) {
  return (
    <nav aria-label="Etapas da compra">
      <ol className="flex items-center gap-1.5 sm:gap-3">
        {STEPS.map((s, i) => {
          const done = s.n < current || (s.n <= reached && s.n !== current && s.n < 4);
          const active = s.n === current;
          const canGo = !locked && done && s.n < 4;
          const dot = (
            <>
              <span
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-full border text-sm font-bold transition-colors",
                  active && "border-primary bg-primary text-on-primary",
                  done && !active && "border-primary bg-tint text-brand",
                  !active && !done && "border-line-strong bg-surface text-ink-soft",
                )}
              >
                {done && !active ? <Check className="size-4" aria-hidden /> : s.n}
              </span>
              <span className={cn("text-sm font-semibold", active ? "text-navy-900" : "text-ink-soft", !active && "max-sm:sr-only")}>
                {s.label}
                {done && !active && <span className="sr-only"> (concluída)</span>}
              </span>
            </>
          );
          return (
            <li key={s.n} className="flex min-w-0 items-center gap-1.5 sm:gap-3" aria-current={active ? "step" : undefined}>
              {canGo ? (
                <button
                  type="button"
                  onClick={() => onGo(s.n)}
                  className="-m-1 flex min-h-11 items-center gap-2 rounded-full p-1 hover:bg-tint"
                  aria-label={`Voltar para a etapa ${s.n}: ${s.label}`}
                >
                  {dot}
                </button>
              ) : (
                <span className="flex min-h-11 items-center gap-2">{dot}</span>
              )}
              {i < STEPS.length - 1 && (
                <span aria-hidden className={cn("h-px w-4 shrink-0 sm:w-8", s.n < current ? "bg-primary" : "bg-line-strong")} />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
