import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight, GraduationCap, HeartPulse, Stethoscope } from "lucide-react";
import { Counter } from "@/components/motion/Counter";
import type { AreaSummary } from "@/lib/approved-stats";
import type { AreaId } from "@/lib/areas";
import { cn } from "@/lib/cn";

const icons: Record<AreaId, typeof Stethoscope> = {
  medicina: Stethoscope,
  saude: HeartPulse,
  outros: GraduationCap,
};

/**
 * As três áreas em linhas (não em cartões iguais): número real de aprovações, descrição,
 * onde mais passaram (ou os cursos) com barras, e um link para o mural já filtrado.
 * Medicina, o foco da casa, vem primeiro e com o número no azul primário.
 */
export function AreaCards({ areas }: { areas: AreaSummary[] }) {
  return (
    <ul className="border-t border-line">
      {areas.map((area, i) => {
        const max = Math.max(...area.top.map((t) => t.count), 1);
        const Icon = icons[area.id];
        const featured = area.id === "medicina";
        return (
          <li
            key={area.id}
            data-reveal
            style={{ "--i": i } as CSSProperties}
            className="group grid gap-6 border-b border-line py-9 sm:grid-cols-[8.5rem_1fr] sm:gap-8 md:py-11"
          >
            <div>
              <p
                className={cn(
                  "num font-display text-[4rem] font-extrabold leading-none tracking-[-0.04em] sm:text-[4.5rem]",
                  featured ? "text-brand" : "text-navy-900",
                )}
              >
                <Counter value={area.total} />
              </p>
              <p className="mt-2 text-sm text-ink-soft">aprovações publicadas</p>
            </div>

            <div className="grid gap-7 md:grid-cols-[1fr_1fr] md:gap-10">
              <div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Icon className="size-5 text-brand" aria-hidden />
                  <h3 className="text-2xl font-bold text-navy-900">{area.title}</h3>
                  {featured && (
                    <span className="text-eyebrow text-brand">Foco da casa</span>
                  )}
                </div>
                <p className="mt-3 text-ink-soft">{area.description}</p>
                <Link
                  href={`/quem-cursa-aprova?area=${area.id}`}
                  className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold text-brand hover:text-navy-900"
                >
                  <span className="link-underline">Ver as {area.total} aprovações</span>
                  <ArrowRight className="nudge size-4" aria-hidden />
                </Link>
              </div>

              <div>
                <p className="text-sm font-semibold text-navy-900">{area.topLabel}</p>
                <ul className="mt-4 space-y-3">
                  {area.top.map((t) => (
                    <li key={t.label} className="grid grid-cols-[minmax(0,9rem)_1fr_2rem] items-center gap-3 text-sm">
                      <span className="truncate text-ink">{t.label}</span>
                      <span className="h-1 overflow-hidden rounded-full bg-tint" aria-hidden>
                        <span className="block h-full rounded-full bg-highlight" style={{ width: `${(t.count / max) * 100}%` }} />
                      </span>
                      <span className="num text-right font-semibold text-navy-900">{t.count}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
