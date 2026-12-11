"use client";

import Link from "next/link";
import type { CSSProperties, MouseEvent } from "react";
import { ArrowRight } from "lucide-react";
import { openCurtain } from "@/components/intro/RouteCurtain";
import type { PismModule } from "@/config/content";

/**
 * Os três módulos do PISM como núcleos (a versão parada da abertura animada, no design original da home).
 * Clicar num núcleo abre a página do módulo com a cortina na cor dele, como no design original.
 * Ctrl/⌘ + clique ou botão do meio seguem o link normal (nova aba). A cor vem de [data-module] (globals.css).
 */
export function ModuleNuclei({ items }: { items: PismModule[] }) {
  const go = (e: MouseEvent<HTMLAnchorElement>, m: PismModule) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    const circle = e.currentTarget.querySelector<HTMLElement>("[data-nucleus]");
    const b = (circle ?? e.currentTarget).getBoundingClientRect();
    openCurtain({ x: b.left + b.width / 2, y: b.top + b.height / 2, r: b.width / 2, color: m.color, href: `/modulo/${m.n}` });
  };

  return (
    <ul className="grid gap-5 md:grid-cols-3 md:gap-6">
      {items.map((m, i) => (
        <li key={m.n} data-module={m.n} className="rise" style={{ "--d": `${0.15 + i * 0.08}s` } as CSSProperties}>
          <Link
            href={`/modulo/${m.n}`}
            onClick={(e) => go(e, m)}
            className="group flex items-center gap-5 rounded-[24px] bg-surface p-4 transition-[background-color,transform] duration-300 hover:-translate-y-1 md:flex-col md:items-stretch md:p-6"
          >
            <span
              data-nucleus
              className="relative grid aspect-square w-28 shrink-0 place-items-center rounded-full bg-[var(--course-deep)] transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-[1.04] sm:w-32 md:w-full"
            >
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
