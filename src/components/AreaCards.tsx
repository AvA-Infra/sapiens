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
 * As três áreas, cada uma com o número real de aprovações, onde mais passaram (ou os cursos)
 * e um link para o mural já filtrado. Medicina, o foco da casa, ganha o destaque.
 */
export function AreaCards({ areas }: { areas: AreaSummary[] }) {
  return (
    <ul className="grid gap-4 lg:grid-cols-3">
      {areas.map((area, i) => {
        const max = Math.max(...area.top.map((t) => t.count), 1);
        const Icon = icons[area.id];
        const featured = area.id === "medicina";
        return (
          <li
            key={area.id}
            data-reveal
            style={{ "--i": i } as CSSProperties}
            className={cn("card spotlight lift group flex flex-col p-7 sm:p-8", featured && "border-sky-500/40 shadow-glow")}
          >
            <div className="flex items-start justify-between gap-4">
              <span
                className={cn(
                  "grid size-12 place-items-center rounded-control",
                  featured ? "bg-accent text-accent-fg" : "border border-line bg-sky-50 text-sky-600",
                )}
              >
                <Icon className="size-5" aria-hidden />
              </span>
              {featured && (
                <span className="rounded-full bg-sky-100 px-2.5 py-1 font-mono text-[0.7rem] uppercase tracking-wider text-sky-600">
                  Foco da casa
                </span>
              )}
            </div>

            <p className="mt-8 font-display text-[5.5rem] font-extrabold leading-[0.8] text-navy-900 tabular-nums">
              <Counter value={area.total} />
            </p>
            <p className="mt-2 font-mono text-xs uppercase tracking-wider text-ink-soft">aprovações publicadas</p>

            <h3 className="mt-6 text-3xl font-bold text-navy-900">{area.title}</h3>
            <p className="mt-2 text-ink-soft">{area.description}</p>

            <div className="mt-7 border-t border-line pt-5">
              <p className="text-sm font-semibold text-navy-900">{area.topLabel}</p>
              <ul className="mt-3 space-y-2.5">
                {area.top.map((t) => (
                  <li key={t.label} className="grid grid-cols-[minmax(0,8.5rem)_1fr_1.75rem] items-center gap-3 text-sm">
                    <span className="truncate text-ink">{t.label}</span>
                    <span className="h-1.5 overflow-hidden rounded-full bg-sky-100" aria-hidden>
                      <span className="block h-full rounded-full bg-sky-500" style={{ width: `${(t.count / max) * 100}%` }} />
                    </span>
                    <span className="text-right font-mono text-xs text-navy-900">{t.count}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={`/quem-cursa-aprova?area=${area.id}`}
              className="mt-auto inline-flex min-h-11 items-center gap-2 pt-7 font-semibold text-sky-600 hover:text-navy-900"
            >
              <span className="link-underline">Ver as {area.total} aprovações</span>
              <ArrowRight className="nudge size-4" aria-hidden />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
