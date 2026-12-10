"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { courseStats, formatMinutes, lessonsOf } from "@/lib/school/catalog";
import { Bar, LessonCard } from "./bits";
import { moduleProgress, subjectProgress, useStudent } from "./useStudent";

export function Catalog() {
  const { data, course } = useStudent();
  const [subject, setSubject] = useState<string>("todas");
  if (!course) return null;

  const stats = courseStats(course);
  const flat = lessonsOf(course);
  const byId = new Map(flat.map((l) => [l.id, l]));
  const subjects = subject === "todas" ? course.subjects : course.subjects.filter((s) => s.id === subject);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 lg:py-12">
      <h1 className="font-display text-4xl font-bold text-ink sm:text-5xl">Aulas</h1>
      <p className="mt-2 text-lg text-ink-soft">
        {stats.subjects} matérias, {stats.modules} módulos, {stats.lessons} aulas e {formatMinutes(stats.minutes)} de conteúdo.
      </p>

      <div role="group" aria-label="Filtrar por matéria" className="sticky top-14 z-30 -mx-4 mt-8 flex gap-2 overflow-x-auto bg-paper/85 px-4 py-3 backdrop-blur-xl sm:-mx-8 sm:px-8 lg:top-0">
        {[{ id: "todas", name: "Todas" }, ...course.subjects].map((s) => {
          const on = subject === s.id;
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={on}
              onClick={() => setSubject(s.id)}
              className={cn(
                "btn-press min-h-11 shrink-0 rounded-full border px-5 text-sm font-semibold transition-colors",
                on ? "border-course bg-course text-on-course" : "border-line text-ink-soft hover:border-line-strong hover:text-ink",
              )}
            >
              {s.name}
            </button>
          );
        })}
      </div>

      <div className="mt-6 space-y-14">
        {subjects.map((s) => {
          const sp = subjectProgress(s, data.progress);
          return (
            <section key={s.id} aria-labelledby={`m-${s.id}`}>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 id={`m-${s.id}`} className="font-display text-3xl font-bold text-ink">
                  {s.name}
                </h2>
                <div className="w-full max-w-56">
                  <p className="text-right text-sm text-ink-soft">
                    {sp.done}/{sp.total} aulas · {sp.percent}%
                  </p>
                  <Bar value={sp.percent} className="mt-2" label={`Progresso em ${s.name}`} />
                </div>
              </div>
              <div className="mt-6 space-y-10">
                {s.modules.map((m, mi) => {
                  const mp = moduleProgress(m, data.progress);
                  return (
                    <div key={m.id} className="border-l-2 border-line pl-5 sm:pl-7">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                        <h3 className="font-semibold text-ink">
                          <span className="text-ink-soft">Módulo {mi + 1}. </span>
                          {m.title}
                        </h3>
                        <p className="text-sm text-ink-soft">
                          {mp.done === mp.total ? "Módulo concluído" : `${mp.done} de ${mp.total} aulas`} · {m.exercises.length}{" "}
                          {m.exercises.length === 1 ? "exercício" : "exercícios"}
                        </p>
                      </div>
                      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {m.lessons.map((l) => (
                          <LessonCard key={l.id} lesson={byId.get(l.id)!} done={Boolean(data.progress[l.id])} />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
