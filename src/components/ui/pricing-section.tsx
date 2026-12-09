"use client";

import NumberFlow from "@number-flow/react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Minus } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { allBenefits, plans, plansAreExamples } from "@/config/plans";
import { whatsappLink } from "@/config/site";
import { cn } from "@/lib/cn";

/* ATENÇÃO: todos os planos, valores e benefícios vêm de src/config/plans.ts e são FICTÍCIOS (exemplo). */

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

type Mode = "total" | "mes";

/** Alterna entre o valor total do plano e o equivalente por mês (conta direta sobre os valores de exemplo). */
function PricingSwitch({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  const reduce = useReducedMotion();
  const options: { value: Mode; label: string }[] = [
    { value: "total", label: "Valor total" },
    { value: "mes", label: "Por mês" },
  ];
  return (
    <div role="group" aria-label="Como mostrar os preços" className="flex w-fit gap-1 rounded-control border border-line bg-sky-50 p-1">
      {options.map((o) => {
        const active = mode === o.value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "relative min-h-11 rounded-[0.6rem] px-6 text-[0.95rem] font-semibold transition-colors",
              active ? "text-navy-900" : "text-ink-soft hover:text-navy-900",
            )}
          >
            {active && (
              <motion.span
                layoutId="pricing-switch"
                aria-hidden
                className="absolute inset-0 rounded-[0.6rem] border border-line bg-surface shadow-card"
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }}
              />
            )}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Planos: seletor total/mês e três cartões. O cabeçalho da página fica em app/(public)/planos/page.tsx. */
export default function PricingSection() {
  const [mode, setMode] = useState<Mode>("total");
  const base = plans[0].total / plans[0].months;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-6">
        {plansAreExamples && (
          <p className="max-w-xl rounded-card border border-dashed border-sky-500/50 bg-sky-50 p-4 text-ink-soft">
            <strong className="mr-1.5 font-mono text-sm font-medium text-sky-600">[EXEMPLO]</strong>
            Os planos, valores e benefícios abaixo são fictícios, só para mostrar como a página vai ficar. A escola ainda vai
            definir os reais.
          </p>
        )}
        <PricingSwitch mode={mode} onChange={setMode} />
      </div>

      <ul className="mt-10 grid list-none gap-4 lg:grid-cols-3">
        {plans.map((plan, index) => {
          const perMonth = Math.round(plan.total / plan.months);
          const value = mode === "total" ? plan.total : perMonth;
          const saving = plan.months > 1 ? Math.round((1 - plan.total / plan.months / base) * 100) : 0;
          const cta = `Olá! Vi o plano ${plan.name} no site e gostaria de saber mais sobre a matrícula.`;

          return (
            <li
              key={plan.id}
              data-reveal
              style={{ "--i": index } as CSSProperties}
              className={cn("card spotlight lift flex min-w-0 flex-col p-7 sm:p-8", plan.popular && "border-sky-500/50 shadow-glow")}
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-3xl font-bold leading-none text-navy-900">{plan.name}</h2>
                {plan.popular && (
                  <span className="rounded-full bg-accent px-3 py-1 font-mono text-[0.7rem] uppercase tracking-wider text-accent-fg">
                    Mais escolhido
                  </span>
                )}
              </div>
              <p className="mt-2 font-semibold text-sky-600">{plan.tagline}</p>

              <div className="mt-6 flex flex-wrap items-baseline gap-x-2">
                <NumberFlow
                  value={value}
                  locales="pt-BR"
                  format={{ style: "currency", currency: "BRL", maximumFractionDigits: 0 }}
                  className="font-display text-6xl font-extrabold leading-none text-navy-900"
                />
                <span className="font-medium text-ink-soft">
                  {mode === "mes" ? "/mês" : plan.months === 1 ? "por 1 mês" : `por ${plan.months} meses`}
                </span>
              </div>
              <p className="mt-2 text-sm text-ink-soft">
                {mode === "total"
                  ? plan.months > 1
                    ? `Equivale a ${brl.format(perMonth)} por mês`
                    : "Pagamento mensal"
                  : plan.months > 1
                    ? `Total de ${brl.format(plan.total)} por ${plan.months} meses`
                    : "Sem fidelidade"}
                {saving > 0 && ` · ${saving}% menos por mês que o Mensal`}
              </p>

              <Button
                href={whatsappLink(cta)}
                size="lg"
                variant={plan.popular ? "primary" : "secondary"}
                className="group mt-7 w-full"
              >
                Quero esse plano <ArrowRight className="nudge size-5" aria-hidden />
              </Button>

              <ul className="mt-7 space-y-3 border-t border-line pt-6">
                {allBenefits.map((b) => {
                  const included = (plan.includes as readonly string[]).includes(b);
                  return (
                    <li key={b} className="flex items-center gap-3">
                      <span
                        className={cn(
                          "grid size-6 shrink-0 place-content-center rounded-full",
                          included ? "bg-sky-100 text-sky-600" : "bg-sky-50 text-ink-soft/60",
                        )}
                      >
                        {included ? <Check className="size-3.5" aria-hidden /> : <Minus className="size-3.5" aria-hidden />}
                      </span>
                      <span className={cn(included ? "text-ink" : "text-ink-soft/70 line-through")}>
                        {b}
                        <span className="sr-only">{included ? " (incluído)" : " (não incluído)"}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>

              {plansAreExamples && (
                <p className="mt-auto pt-6 font-mono text-[0.7rem] uppercase tracking-wider text-sky-600">Plano de exemplo</p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
