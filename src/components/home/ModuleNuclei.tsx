import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import type { PismModule } from "@/config/content";

/**
 * Os três módulos do PISM como núcleos (a versão parada da abertura animada, no design original da home).
 * Cada núcleo leva à turma do módulo, mais abaixo na página. A cor vem de [data-module] (globals.css).
 */
export function ModuleNuclei({ items }: { items: PismModule[] }) {
  return (
    <ul className="grid gap-5 md:grid-cols-3 md:gap-6">
      {items.map((m, i) => (
        <li key={m.n} data-module={m.n} className="rise" style={{ "--d": `${0.15 + i * 0.08}s` } as CSSProperties}>
          <Link
            href={`#turma-${m.n}`}
            className="group flex items-center gap-5 rounded-[24px] bg-surface p-4 transition-[background-color,transform] duration-300 hover:-translate-y-1 md:flex-col md:items-stretch md:p-6"
          >
            <span className="relative grid aspect-square w-28 shrink-0 place-items-center rounded-full bg-[var(--course-deep)] transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-[1.04] sm:w-32 md:w-full">
              <span aria-hidden className="absolute inset-[30%] rounded-full border border-primary/50" />
              <span aria-hidden className="absolute inset-[42%] rounded-full bg-primary/80" />
              <span className="num relative mt-[58%] hidden font-display text-sm font-bold text-primary md:block">peso {m.weight}</span>
            </span>
            <span className="min-w-0 flex-1 md:mt-2">
              <span className="flex items-center justify-between gap-3">
                <span className="font-display text-3xl font-bold text-navy-900 md:text-4xl">{m.name}</span>
                <ArrowRight className="nudge size-6 shrink-0 text-primary" aria-hidden />
              </span>
              <span className="mt-1 block text-ink-soft">{m.year}</span>
              <span className="num mt-3 block text-sm font-semibold text-primary">Peso {m.weight} na nota final</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
