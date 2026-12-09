import Image from "next/image";
import type { ReactNode } from "react";
import type { Approved } from "@/config/content";
import { areaOf } from "@/lib/areas";
import { cn } from "@/lib/cn";

export function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

const areaTag = { medicina: "Medicina", saude: "Saúde", outros: "Outros cursos" } as const;

/**
 * Cartão de aprovado (home e mural): iniciais ou foto, nome em destaque, curso, faculdade e ano.
 * `children` recebe ações extras (no mural: abrir a publicação do Instagram).
 */
export function ApprovedTile({ a, className, children }: { a: Approved; className?: string; children?: ReactNode }) {
  const area = areaOf(a.course);
  return (
    <article className={cn("card spotlight lift group flex h-full flex-col p-4 sm:p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        {a.photo ? (
          <Image src={a.photo} alt={`Foto de ${a.name}`} width={48} height={48} className="size-12 rounded-full object-cover" />
        ) : (
          <span
            aria-hidden
            className={cn(
              "grid size-12 place-items-center rounded-full font-mono text-sm font-medium",
              area === "medicina" ? "bg-accent text-accent-fg" : "bg-sky-100 text-sky-600",
            )}
          >
            {initialsOf(a.name)}
          </span>
        )}
        {a.year && (
          <span className="rounded-full border border-line px-2.5 py-0.5 font-mono text-xs text-ink-soft">{a.year}</span>
        )}
      </div>
      <h3 className="mt-5 text-[1.5rem] font-bold leading-none text-navy-900 sm:text-[1.85rem]">{a.name}</h3>
      <p className="mt-2 text-ink">{a.course}</p>
      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm">
        <span className="font-semibold text-sky-600">{a.university}</span>
        <span aria-hidden className="text-line-strong">·</span>
        <span className="font-mono text-xs uppercase tracking-wider text-ink-soft">{areaTag[area]}</span>
      </p>
      {a.quote && <p className="mt-3 italic text-ink-soft">“{a.quote}”</p>}
      {children}
    </article>
  );
}
