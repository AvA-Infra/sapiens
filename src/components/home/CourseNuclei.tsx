"use client";

import Link from "next/link";
import type { CSSProperties, MouseEvent } from "react";
import { ArrowRight } from "lucide-react";
import { openCurtain } from "@/components/intro/RouteCurtain";
import type { CourseId } from "@/config/courses";
import { chooseCourse, useChosenCourse } from "@/lib/school/choice";
import { cn } from "@/lib/cn";

export type NucleusData = {
  id: CourseId;
  name: string;
  /** Curso ainda sem nome próprio (só Biomédicas é SAPIENS). */
  pending: boolean;
  promise: string;
  color: string;
  lessons: number;
  hours: number;
  /** Menor preço mensal real; null = valores sob consulta. */
  from: string | null;
};

/**
 * Os três cursos como núcleos (a versão parada da entrada animada). Ao clicar, o núcleo cresce e cobre
 * a tela (RouteCurtain) e a página do curso aparece por baixo. O curso já escolhido ganha um anel.
 */
export function CourseNuclei({ items }: { items: NucleusData[] }) {
  const chosen = useChosenCourse();

  const go = (e: MouseEvent<HTMLAnchorElement>, n: NucleusData) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    const circle = e.currentTarget.querySelector<HTMLElement>("[data-nucleus]");
    const b = (circle ?? e.currentTarget).getBoundingClientRect();
    chooseCourse(n.id);
    openCurtain({ x: b.left + b.width / 2, y: b.top + b.height / 2, r: b.width / 2, color: n.color, href: `/${n.id}` });
  };

  return (
    <ul className="grid gap-5 md:grid-cols-3 md:gap-6">
      {items.map((n, i) => (
        <li key={n.id} data-course={n.id} className="rise" style={{ "--d": `${0.15 + i * 0.08}s` } as CSSProperties}>
          <Link
            href={`/${n.id}`}
            onClick={(e) => go(e, n)}
            className="group flex items-center gap-5 rounded-[24px] bg-surface p-4 transition-[background-color,transform] duration-300 hover:-translate-y-1 md:flex-col md:items-stretch md:p-6"
          >
            <span
              data-nucleus
              className={cn(
                `tex-${n.id} relative grid aspect-square w-28 shrink-0 place-items-center rounded-full bg-[var(--course-deep)] transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-[1.04] sm:w-32 md:w-full`,
                chosen === n.id && "ring-2 ring-primary ring-offset-4 ring-offset-paper",
              )}
            >
              <span aria-hidden className="absolute inset-[30%] rounded-full border border-primary/50" />
              <span aria-hidden className="absolute inset-[42%] rounded-full bg-primary/80" />
              <span className="num relative mt-[58%] hidden font-display text-sm font-bold text-primary md:block">{n.lessons} aulas · {n.hours} h</span>
            </span>
            <span className="min-w-0 flex-1 md:mt-2">
              <span className="flex items-center justify-between gap-3">
                <span className="font-display text-3xl font-bold text-navy-900 md:text-4xl">{n.name}</span>
                <ArrowRight className="nudge size-6 shrink-0 text-primary" aria-hidden />
              </span>
              {n.pending ? <span className="mt-1 block text-sm font-semibold text-ink-soft">Nome do curso a definir</span> : null}
              <span className="mt-1 block text-ink-soft">{n.promise}</span>
              <span className="num mt-3 block text-sm font-semibold text-primary">{n.from ? `a partir de ${n.from}/mês` : "Valores sob consulta"}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
