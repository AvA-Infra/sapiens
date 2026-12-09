"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import type { CatalogCourse, CourseKind } from "@/lib/catalog-shared";
import { CourseCard } from "./CourseCard";

const filters: { id: CourseKind | "todos"; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "presencial", label: "Presencial" },
  { id: "online", label: "Online" },
  { id: "hibrido", label: "Híbrido" },
];

/** Catálogo com filtro por tipo. Só mostra os filtros que têm curso. */
export function CatalogGrid({ courses }: { courses: CatalogCourse[] }) {
  const [kind, setKind] = useState<CourseKind | "todos">("todos");
  const available = filters.filter((f) => f.id === "todos" || courses.some((c) => c.kind === f.id));
  const shown = kind === "todos" ? courses : courses.filter((c) => c.kind === kind);

  return (
    <>
      {available.length > 2 && (
        <div role="group" aria-label="Filtrar por tipo de curso" className="mb-8 flex flex-wrap gap-2">
          {available.map((f) => {
            const on = f.id === kind;
            const count = f.id === "todos" ? courses.length : courses.filter((c) => c.kind === f.id).length;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={on}
                onClick={() => setKind(f.id)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 font-semibold transition-colors",
                  on ? "border-primary bg-primary text-on-primary" : "border-line-strong text-navy-900 hover:border-navy-900",
                )}
              >
                {f.label} <span className={cn("num text-sm", on ? "text-on-primary/80" : "text-ink-soft")}>{count}</span>
              </button>
            );
          })}
        </div>
      )}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((c) => (
          <li key={c.id}>
            <CourseCard course={c} />
          </li>
        ))}
      </ul>
      <p className="sr-only" aria-live="polite">
        {shown.length} {shown.length === 1 ? "curso" : "cursos"}
      </p>
    </>
  );
}
