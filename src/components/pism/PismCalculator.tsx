"use client";

import { useId, useState } from "react";
import { Info, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { whatsappMessages } from "@/config/brand";
import { pismModules } from "@/config/content";
import { whatsappLink } from "@/config/site";
import { cn } from "@/lib/cn";

type Max = { 1: number; 2: number; 3: number };
const fmt = (n: number) => n.toLocaleString("pt-BR", { maximumFractionDigits: 1 });

/** Pontuação ponderada do PISM: Módulo I × 2 + Módulo II × 3 + Módulo III × 5 (pesos em content.ts). */
export function weightedScore(notes: Partial<Record<1 | 2 | 3, number>>) {
  return pismModules.reduce((t, m) => t + (notes[m.n] ?? 0) * m.weight, 0);
}

/**
 * Calculadora PISM: o aluno digita a nota de cada módulo (real ou estimada) e vê a pontuação final
 * ponderada. Os máximos por módulo vêm do painel do admin. É uma ESTIMATIVA: vale o edital.
 * `initial`: notas já preenchidas (ex.: projeção a partir de um simulado, na área do aluno).
 */
export function PismCalculator({
  max,
  initial,
  showCta = true,
  className,
}: {
  max: Max;
  initial?: Partial<Record<1 | 2 | 3, number>>;
  showCta?: boolean;
  className?: string;
}) {
  const uid = useId();
  const [values, setValues] = useState<Record<1 | 2 | 3, string>>({
    1: initial?.[1] != null ? String(initial[1]) : "",
    2: initial?.[2] != null ? String(initial[2]) : "",
    3: initial?.[3] != null ? String(initial[3]) : "",
  });

  const notes: Partial<Record<1 | 2 | 3, number>> = {};
  const errors: Partial<Record<1 | 2 | 3, string>> = {};
  for (const m of pismModules) {
    const raw = values[m.n].replace(",", ".").trim();
    if (raw === "") continue;
    const n = Number(raw);
    if (Number.isNaN(n) || n < 0 || n > max[m.n]) errors[m.n] = `Use um número de 0 a ${fmt(max[m.n])}.`;
    else notes[m.n] = n;
  }
  const total = weightedScore(notes);
  const totalMax = pismModules.reduce((t, m) => t + max[m.n] * m.weight, 0);
  const filled = Object.keys(notes).length;
  const pct = totalMax > 0 ? (total / totalMax) * 100 : 0;

  return (
    <div className={cn("grid gap-6 lg:grid-cols-[1.2fr_1fr]", className)}>
      <form className="card grid gap-5 p-6 sm:p-8" onSubmit={(e) => e.preventDefault()} noValidate>
        {pismModules.map((m) => {
          const id = `${uid}-m${m.n}`;
          const err = errors[m.n];
          return (
            <div key={m.n}>
              <label htmlFor={id} className="flex items-baseline justify-between gap-3 font-semibold text-navy-900">
                <span>
                  {m.name} <span className="font-normal text-ink-soft">({m.year.replace(" do ensino médio", "")})</span>
                </span>
                <span className="num text-sm font-semibold text-brand">peso {m.weight}</span>
              </label>
              <div className="mt-2 flex items-center gap-3">
                <input
                  id={id}
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder={`0 a ${fmt(max[m.n])}`}
                  value={values[m.n]}
                  onChange={(e) => setValues((v) => ({ ...v, [m.n]: e.target.value }))}
                  aria-invalid={err ? true : undefined}
                  aria-describedby={err ? `${id}-erro` : undefined}
                  className="input num w-full text-lg"
                />
                <span className="num w-28 shrink-0 text-right text-sm text-ink-soft">
                  {notes[m.n] != null ? `= ${fmt(notes[m.n]! * m.weight)} pts` : ""}
                </span>
              </div>
              {err ? (
                <p id={`${id}-erro`} className="mt-1.5 text-sm font-semibold text-[#b42318] dark:text-[#ff8a80]">
                  {err}
                </p>
              ) : null}
            </div>
          );
        })}
      </form>

      <div className="flex flex-col gap-4">
        <div className="rounded-card bg-deep p-6 text-on-deep sm:p-8" aria-live="polite">
          <p className="text-sm font-semibold text-on-deep-soft">Pontuação ponderada (estimativa)</p>
          <p className="num mt-2 font-display text-[clamp(3rem,8vw,4.5rem)] font-bold leading-none tracking-[-0.04em]">
            {fmt(total)}
          </p>
          <p className="num mt-2 text-on-deep-soft">de {fmt(totalMax)} possíveis</p>
          <div className="mt-6 h-2.5 overflow-hidden rounded-full bg-white/15" aria-hidden>
            <div className="h-full rounded-full bg-highlight transition-[width] duration-500" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-4 text-sm text-on-deep-soft">
            {filled < 3
              ? `Preencha ${3 - filled === 1 ? "o módulo que falta" : `os ${3 - filled} módulos que faltam`} para ver a conta completa.`
              : "Conta: (Módulo I × 2) + (Módulo II × 3) + (Módulo III × 5)."}
          </p>
        </div>
        <p className="flex gap-3 rounded-card bg-tint p-4 text-sm text-ink">
          <Info className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
          <span>
            <strong>É uma estimativa.</strong> Notas mínimas, desempate, cotas e o cálculo exato de cada curso estão no edital oficial da
            UFJF, que é sempre o que vale.
          </span>
        </p>
        {showCta ? (
          <Button href={whatsappLink(whatsappMessages.calculadora(fmt(total)))} variant="primary" size="lg">
            <MessageCircle className="size-5" aria-hidden /> Quero ajuda para chegar lá
          </Button>
        ) : null}
      </div>
    </div>
  );
}
