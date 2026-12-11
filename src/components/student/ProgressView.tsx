"use client";

import Link from "next/link";
import { lessonsOf } from "@/lib/school/catalog";
import { Bar, Ring } from "./bits";
import { moduleProgress, pct, progressOf, scoreOf, subjectProgress, useStudent } from "./useStudent";

export function ProgressView() {
  const { data, course } = useStudent();
  if (!course) return null;
  const overall = progressOf(lessonsOf(course), data.progress);
  const score = scoreOf(course, data);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 lg:py-12">
      <h1 className="font-display text-4xl font-bold text-ink sm:text-5xl">Progresso</h1>
      <p className="mt-2 text-lg text-ink-soft">Aulas concluídas e acertos nos exercícios, por matéria e por módulo.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-6 rounded-3xl border border-line bg-surface/60 p-6">
          <Ring value={overall.percent} label="Aulas concluídas" />
          <div>
            <p className="font-semibold text-ink">Aulas concluídas</p>
            <p className="mt-1 text-ink-soft">
              {overall.done} de {overall.total} aulas do curso
            </p>
          </div>
        </div>
        <div className="flex items-center gap-6 rounded-3xl border border-line bg-surface/60 p-6">
          <Ring value={pct(score.correct, score.answered)} label="Taxa de acerto" />
          <div>
            <p className="font-semibold text-ink">Taxa de acerto</p>
            <p className="mt-1 text-ink-soft">
              {score.answered === 0
                ? `Nenhuma das ${score.total} questões respondida ainda`
                : `${score.correct} acertos em ${score.answered} respostas (${score.total} questões no curso)`}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-12 space-y-10">
        {course.subjects.map((s) => {
          const sp = subjectProgress(s, data.progress);
          const ss = scoreOf(course, data, (m) => s.modules.includes(m));
          return (
            <section key={s.id} aria-labelledby={`p-${s.id}`} className="rounded-3xl border border-line bg-surface/40 p-5 sm:p-7">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 id={`p-${s.id}`} className="font-display text-2xl font-bold text-ink">
                  {s.name}
                </h2>
                <p className="text-sm text-ink-soft">
                  {sp.percent}% das aulas · {ss.answered ? `${pct(ss.correct, ss.answered)}% de acerto` : "sem exercícios feitos"}
                </p>
              </div>
              <Bar value={sp.percent} className="mt-4 h-2" label={`Progresso em ${s.name}`} />
              <table className="mt-6 w-full text-left text-sm">
                <caption className="sr-only">Módulos de {s.name}</caption>
                <thead>
                  <tr className="text-ink-soft">
                    <th scope="col" className="pb-2 font-semibold">Módulo</th>
                    <th scope="col" className="w-1/4 pb-2 font-semibold max-sm:hidden">Aulas</th>
                    <th scope="col" className="w-24 pb-2 text-right font-semibold">Acertos</th>
                  </tr>
                </thead>
                <tbody>
                  {s.modules.map((m) => {
                    const mp = moduleProgress(m, data.progress);
                    const ms = scoreOf(course, data, (x) => x.id === m.id);
                    const first = m.lessons.find((l) => !data.progress[l.id]) ?? m.lessons[0];
                    return (
                      <tr key={m.id} className="border-t border-line">
                        <td className="py-3 pr-4">
                          <Link href={`/aluno/aula/${first.id}`} className="font-semibold text-ink hover:text-course">
                            {m.title}
                          </Link>
                          <Bar value={mp.percent} className="mt-2 sm:hidden" label={`Progresso em ${m.title}`} />
                        </td>
                        <td className="py-3 pr-4 max-sm:hidden">
                          <div className="flex items-center gap-3">
                            <Bar value={mp.percent} className="flex-1" label={`Progresso em ${m.title}`} />
                            <span className="w-10 shrink-0 text-ink-soft">
                              {mp.done}/{mp.total}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 text-right font-semibold text-ink">
                          {ms.answered ? `${ms.correct}/${ms.answered}` : <span className="font-normal text-ink-soft">–</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </section>
          );
        })}
      </div>
    </div>
  );
}
