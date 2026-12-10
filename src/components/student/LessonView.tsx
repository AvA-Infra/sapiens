"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Download, FileText, Lock } from "lucide-react";
import { cn } from "@/lib/cn";
import { exercisesFor, findLesson, lessonsOf } from "@/lib/school/catalog";
import { setLessonDone, touchLesson } from "@/lib/school/store";
import { SamplePlayer } from "@/components/course/SamplePlayer";
import { Button } from "@/components/ui/Button";
import { Exercises } from "./Exercises";
import { Bar } from "./bits";
import { lessonVideo, moduleProgress, useStudent } from "./useStudent";

/** Material de exemplo: gera um arquivo de texto com o resumo da aula (o protótipo não tem PDFs reais). */
function download(name: string, lessonTitle: string, summary: string) {
  const text = `SAPIENS · ${name}\nAula: ${lessonTitle}\n\n${summary}\n\n(Material de exemplo do protótipo. Na versão final, aqui vai o PDF da aula.)\n`;
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name.toLowerCase().normalize("NFD").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-")}.txt`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function DoneButton({ done, onToggle }: { done: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={done}
      className={cn(
        "btn-press inline-flex min-h-12 items-center gap-3 rounded-full border px-5 font-semibold transition-colors",
        done ? "border-course bg-course text-on-course" : "border-line-strong text-ink hover:border-course",
      )}
    >
      <span
        aria-hidden
        className={cn("grid size-6 place-items-center rounded-full border-2 transition-colors", done ? "border-on-course" : "border-current")}
      >
        {done && (
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
            <path className="success-check" d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        )}
      </span>
      {done ? "Aula concluída" : "Marcar como concluída"}
    </button>
  );
}

export function LessonView({ id }: { id: string }) {
  const { user, data, course } = useStudent();
  const found = findLesson(id);
  const [tab, setTab] = useState<"exercicios" | "materiais">("exercicios");

  const ownCourse = found && course && found.course.id === course.id;
  useEffect(() => {
    if (user && ownCourse) touchLesson(user.id, id);
  }, [user, ownCourse, id]);

  if (!user || !course) return null;

  if (!found || !ownCourse) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center sm:px-8">
        <Lock className="mx-auto size-10 text-course" aria-hidden />
        <h1 className="mt-5 font-display text-3xl font-bold text-ink">Esta aula não faz parte do seu curso.</h1>
        <p className="mt-3 text-ink-soft">
          {found ? `Ela é do curso de ${found.course.name}.` : "O link pode estar errado ou a aula mudou de lugar."} As suas aulas estão no catálogo.
        </p>
        <Button href="/aluno/aulas" className="mt-8">
          Ver as minhas aulas
        </Button>
      </div>
    );
  }

  const { lesson, module } = found;
  const all = lessonsOf(course);
  const prev = all[lesson.index - 1];
  const next = all[lesson.index + 1];
  const done = Boolean(data.progress[lesson.id]);
  const exercises = exercisesFor(lesson, module);
  const materials = lesson.materials ?? [];
  const video = lessonVideo(lesson);
  const subject = course.subjects.find((s) => s.id === lesson.subject.id)!;
  const mp = moduleProgress(module, data.progress);

  return (
    <div className="mx-auto max-w-[90rem] px-4 py-6 sm:px-8 lg:py-10">
      <nav aria-label="Trilha" className="text-sm text-ink-soft">
        <Link href="/aluno/aulas" className="font-semibold hover:text-ink">
          Aulas
        </Link>
        <span aria-hidden> / </span>
        {lesson.subject.name}
        <span aria-hidden> / </span>
        {module.title}
      </nav>

      <div className="mt-5 grid gap-8 xl:grid-cols-[1fr_22rem]">
        <div className="min-w-0">
          <SamplePlayer key={lesson.id} src={video.src} poster={video.poster} title={lesson.title} className="rounded-3xl" />
          <p className="mt-2 text-xs text-ink-soft">Vídeo de exemplo do protótipo. Créditos em /creditos.</p>

          <div className="mt-6 flex flex-wrap items-start justify-between gap-5">
            <div className="min-w-0 max-w-2xl">
              <h1 className="font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">{lesson.title}</h1>
              <p className="mt-2 text-ink-soft">
                {lesson.subject.name} · {lesson.minutes} min
              </p>
            </div>
            <DoneButton done={done} onToggle={() => setLessonDone(user.id, lesson.id, !done)} />
          </div>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-ink">{lesson.summary}</p>

          {done && next && (
            <Link
              href={`/aluno/aula/${next.id}`}
              className="reveal-in group mt-6 flex items-center justify-between gap-4 rounded-2xl border border-course/50 bg-course-deep/50 px-5 py-4"
            >
              <span>
                <span className="block text-sm font-semibold text-course">Próxima aula</span>
                <span className="block font-semibold text-ink">{next.title}</span>
              </span>
              <ArrowRight className="size-5 shrink-0 text-course transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          )}

          <div role="tablist" aria-label="Conteúdo da aula" className="mt-10 flex gap-6 border-b border-line">
            {(
              [
                ["exercicios", `Exercícios (${exercises.length})`],
                ["materiais", `Materiais (${materials.length})`],
              ] as const
            ).map(([t, label]) => (
              <button
                key={t}
                role="tab"
                id={`tab-${t}`}
                aria-selected={tab === t}
                aria-controls={`painel-${t}`}
                type="button"
                onClick={() => setTab(t)}
                className={cn(
                  "relative min-h-12 font-semibold transition-colors",
                  tab === t ? "text-ink" : "text-ink-soft hover:text-ink",
                )}
              >
                {label}
                {tab === t && <span aria-hidden className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-course" />}
              </button>
            ))}
          </div>
          <div id={`painel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-6">
            {tab === "exercicios" ? (
              <Exercises userId={user.id} items={exercises} answers={data.answers} />
            ) : materials.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-line-strong p-8 text-center">
                <FileText className="mx-auto size-8 text-ink-soft" aria-hidden />
                <p className="mt-3 font-semibold text-ink">Esta aula não tem material para baixar.</p>
                <p className="mt-1 text-sm text-ink-soft">O resumo do módulo fica na primeira aula dele.</p>
              </div>
            ) : (
              <ul className="space-y-3">
                {materials.map((m) => (
                  <li key={m.name}>
                    <button
                      type="button"
                      onClick={() => download(m.name, lesson.title, lesson.summary)}
                      className="btn-press group flex min-h-16 w-full items-center gap-4 rounded-2xl border border-line bg-surface/60 px-5 py-3 text-left transition-colors hover:border-course"
                    >
                      <FileText className="size-6 shrink-0 text-course" aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold text-ink">{m.name}</span>
                        <span className="block text-sm text-ink-soft">
                          {m.kind} · {m.pages} {m.pages === 1 ? "página" : "páginas"}
                        </span>
                      </span>
                      <Download className="size-5 text-ink-soft transition-colors group-hover:text-course" aria-hidden />
                      <span className="sr-only">Baixar</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:justify-between">
            {prev ? (
              <Button href={`/aluno/aula/${prev.id}`} variant="ghost">
                <ArrowLeft className="size-4" aria-hidden /> Anterior
              </Button>
            ) : (
              <span />
            )}
            {next && (
              <Button href={`/aluno/aula/${next.id}`} variant="secondary">
                Próxima: {next.title.length > 34 ? `${next.title.slice(0, 32)}…` : next.title} <ArrowRight className="size-4" aria-hidden />
              </Button>
            )}
          </div>
        </div>

        {/* Lista de aulas da matéria */}
        <aside aria-label={`Aulas de ${subject.name}`} className="xl:sticky xl:top-6 xl:max-h-[calc(100dvh-3rem)] xl:self-start xl:overflow-y-auto">
          <div className="rounded-3xl border border-line bg-surface/60 p-4">
            <div className="px-2 pt-1">
              <p className="font-display text-lg font-bold text-ink">{subject.name}</p>
              <p className="mt-1 text-sm text-ink-soft">
                Este módulo: {mp.done} de {mp.total} aulas
              </p>
              <Bar value={mp.percent} className="mt-3" label="Progresso do módulo" />
            </div>
            {subject.modules.map((m) => (
              <div key={m.id} className="mt-5">
                <p className="px-2 text-xs font-semibold text-ink-soft">{m.title}</p>
                <ul className="mt-2 space-y-1">
                  {m.lessons.map((l) => {
                    const current = l.id === lesson.id;
                    const ok = Boolean(data.progress[l.id]);
                    return (
                      <li key={l.id}>
                        <Link
                          href={`/aluno/aula/${l.id}`}
                          aria-current={current ? "page" : undefined}
                          className={cn(
                            "flex min-h-12 items-center gap-3 rounded-xl px-2 py-2 text-sm transition-colors",
                            current ? "bg-surface-2 text-ink" : "text-ink-soft hover:bg-surface-2/60 hover:text-ink",
                          )}
                        >
                          <span
                            aria-hidden
                            className={cn(
                              "grid size-6 shrink-0 place-items-center rounded-full border",
                              ok ? "border-course bg-course text-on-course" : current ? "border-course" : "border-line-strong",
                            )}
                          >
                            {ok && <Check className="size-3.5" />}
                          </span>
                          <span className="min-w-0 flex-1 leading-snug">{l.title}</span>
                          <span className="shrink-0 text-xs">{l.minutes}′</span>
                          {ok && <span className="sr-only">(concluída)</span>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
