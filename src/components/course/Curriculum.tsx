"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Clock, FileText, Lock, PlayCircle } from "lucide-react";
import type { Course } from "@/config/courses";
import { cn } from "@/lib/cn";
import { formatMinutes, subjectStats } from "@/lib/school/catalog";

/**
 * Vitrine das videoaulas: uma aba por matéria; dentro, os módulos com as aulas, duração e as grátis marcadas.
 * Abas acessíveis (setas do teclado, Home/End), sem biblioteca.
 */
export function Curriculum({ course }: { course: Course }) {
  const [active, setActive] = useState(0);
  const base = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const subject = course.subjects[active];

  const onKey = (e: KeyboardEvent) => {
    const n = course.subjects.length;
    const next =
      e.key === "ArrowRight" ? (active + 1) % n : e.key === "ArrowLeft" ? (active - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[18rem_1fr] lg:gap-12">
      <div
        role="tablist"
        aria-label="Matérias"
        aria-orientation="vertical"
        onKeyDown={onKey}
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0"
      >
        {course.subjects.map((s, i) => {
          const st = subjectStats(s);
          const on = i === active;
          return (
            <button
              key={s.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              role="tab"
              id={`${base}-tab-${i}`}
              aria-selected={on}
              aria-controls={`${base}-panel`}
              tabIndex={on ? 0 : -1}
              onClick={() => setActive(i)}
              className={cn(
                "btn-press flex min-h-12 shrink-0 flex-col items-start rounded-2xl px-5 py-3.5 text-left lg:w-full",
                on ? "bg-primary text-on-primary" : "bg-surface text-navy-900 hover:bg-surface-2",
              )}
            >
              <span className="font-display text-lg font-bold">{s.name}</span>
              <span className={cn("num text-sm", on ? "text-on-primary/75" : "text-ink-soft")}>
                {st.lessons} aulas · {formatMinutes(st.minutes)}
              </span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id={`${base}-panel`} aria-labelledby={`${base}-tab-${active}`} key={subject.id} className="page-in grid gap-6">
        {subject.modules.map((m) => (
          <section key={m.id} aria-label={m.title} className="rounded-3xl bg-surface p-5 sm:p-7">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h3 className="font-display text-xl font-bold text-navy-900 sm:text-2xl">{m.title}</h3>
              <p className="num text-sm text-ink-soft">
                {m.lessons.length} aulas · {formatMinutes(m.lessons.reduce((t, l) => t + l.minutes, 0))}
              </p>
            </div>
            <ol className="mt-5 grid gap-1">
              {m.lessons.map((l) => (
                <li key={l.id}>
                  <div className="flex items-start gap-4 rounded-xl px-2 py-3 sm:px-3">
                    {l.free ? (
                      <PlayCircle className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                    ) : (
                      <Lock className="mt-0.5 size-5 shrink-0 text-ink-soft/70" aria-hidden />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-navy-900">
                        {l.title}
                        {l.free && (
                          <a href="#aulas-gratis" className="ml-2 inline-flex rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-on-primary align-middle">
                            Grátis
                          </a>
                        )}
                      </p>
                      <p className="mt-1 text-sm text-ink-soft">{l.summary}</p>
                    </div>
                    <p className="num flex shrink-0 items-center gap-1.5 text-sm text-ink-soft">
                      <Clock className="size-3.5" aria-hidden /> {l.minutes} min
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-3 flex items-center gap-2 px-2 text-sm text-ink-soft sm:px-3">
              <FileText className="size-4 text-primary" aria-hidden />
              {(() => {
                const n = m.exercises.length + m.lessons.reduce((t, l) => t + (l.exercises?.length ?? 0), 0);
                return `${n} ${n === 1 ? "exercício" : "exercícios"} com correção na hora`;
              })()}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}
