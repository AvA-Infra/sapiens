"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { firstName } from "@/lib/demo/store";
import { formatMinutes, lessonsOf } from "@/lib/school/catalog";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { Bar, LessonCard, Ring, greeting, useHour } from "./bits";
import { lessonPoster, nextLessons, progressOf, scoreOf, subjectProgress, useStudent } from "./useStudent";

export function Dashboard() {
  const { user, data, course } = useStudent();
  const hour = useHour();
  if (!user || !course) return null;

  const all = lessonsOf(course);
  const overall = progressOf(all, data.progress);
  const watchedMin = all.filter((l) => data.progress[l.id]).reduce((t, l) => t + l.minutes, 0);
  const score = scoreOf(course, data);
  const last = data.lastLesson ? all.find((l) => l.id === data.lastLesson!.id) : null;
  const upcoming = nextLessons(course, data, 4);
  const resume = last && !data.progress[last.id] ? last : (upcoming[0] ?? all[0]);
  const fresh = overall.done === 0 && !last;
  const finished = overall.done === overall.total;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 lg:py-12">
      <h1 className="font-display text-4xl font-bold text-ink sm:text-5xl">
        {greeting(hour)}, {firstName(user.nome)}.
      </h1>
      <p className="mt-2 text-lg text-ink-soft">
        {fresh
          ? `Seu curso de ${course.name} está liberado. Comece pela primeira aula.`
          : finished
            ? "Você concluiu todas as aulas. Hora de revisar com os exercícios."
            : `Faltam ${overall.total - overall.done} aulas para fechar o curso.`}
      </p>

      {/* Continuar de onde parei */}
      <section aria-labelledby="continuar" className="mt-8">
        <Link
          href={`/aluno/aula/${resume.id}`}
          className={cn("group btn-press relative grid overflow-hidden rounded-3xl border border-line bg-surface/70 md:grid-cols-[1.15fr_1fr]", `tex-${course.id}`)}
        >
          <div className="relative aspect-video md:aspect-auto md:min-h-72">
            <Image src={lessonPoster(resume)} alt="" fill sizes="(min-width: 768px) 560px, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" priority />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent md:bg-gradient-to-r md:from-transparent md:to-surface/90" />
            <span className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-course text-on-course shadow-[0_0_60px_-8px_var(--course)] transition-transform group-hover:scale-110">
              <Play className="size-7 translate-x-0.5 fill-current" aria-hidden />
            </span>
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-8">
            <h2 id="continuar" className="text-sm font-semibold text-course">
              {fresh ? "Primeira aula" : "Continuar de onde parei"}
            </h2>
            <p className="mt-2 font-display text-2xl font-bold leading-tight text-ink sm:text-3xl">{resume.title}</p>
            <p className="mt-2 text-ink-soft">
              {resume.subject.name} · {resume.module.title} · {resume.minutes} min
            </p>
            <p className="mt-4 line-clamp-2 text-sm text-ink-soft">{resume.summary}</p>
            <span className="mt-6 inline-flex items-center gap-2 font-semibold text-ink">
              {fresh ? "Começar agora" : "Continuar a aula"}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </span>
          </div>
        </Link>
      </section>

      {/* Progresso geral */}
      <section aria-labelledby="progresso" className="mt-10 grid gap-6 lg:grid-cols-[20rem_1fr]">
        <div className="flex items-center gap-6 rounded-3xl border border-line bg-surface/60 p-6">
          <Ring value={overall.percent} label="Progresso do curso" />
          <div>
            <h2 id="progresso" className="font-semibold text-ink">
              Progresso geral
            </h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div>
                <dt className="inline text-ink-soft">Aulas: </dt>
                <dd className="inline font-semibold text-ink">
                  {overall.done} de {overall.total}
                </dd>
              </div>
              <div>
                <dt className="inline text-ink-soft">Assistido: </dt>
                <dd className="inline font-semibold text-ink">{watchedMin ? formatMinutes(watchedMin) : "0 min"}</dd>
              </div>
              <div>
                <dt className="inline text-ink-soft">Exercícios: </dt>
                <dd className="inline font-semibold text-ink">
                  {score.correct} {score.correct === 1 ? "acerto" : "acertos"} em {score.answered}
                </dd>
              </div>
            </dl>
          </div>
        </div>
        <div className="rounded-3xl border border-line bg-surface/60 p-6">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-semibold text-ink">Por matéria</h2>
            <Link href="/aluno/progresso" className="text-sm font-semibold text-course underline-offset-4 hover:underline">
              Ver detalhes
            </Link>
          </div>
          <ul className="mt-5 space-y-5">
            {course.subjects.map((s) => {
              const p = subjectProgress(s, data.progress);
              return (
                <li key={s.id}>
                  <div className="flex justify-between text-sm">
                    <span className="font-semibold text-ink">{s.name}</span>
                    <span className="text-ink-soft">
                      {p.done}/{p.total} aulas · {p.percent}%
                    </span>
                  </div>
                  <Bar value={p.percent} className="mt-2" label={`Progresso em ${s.name}`} />
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Próximas aulas */}
      <section aria-labelledby="proximas" className="mt-12">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="proximas" className="font-display text-2xl font-bold text-ink">
            Próximas aulas
          </h2>
          <Link href="/aluno/aulas" className="text-sm font-semibold text-course underline-offset-4 hover:underline">
            Todas as aulas
          </Link>
        </div>
        {upcoming.length === 0 ? (
          <div className="mt-5 rounded-3xl border border-dashed border-line-strong p-8 text-center">
            <p className="font-display text-xl font-bold text-ink">Nenhuma aula pendente.</p>
            <p className="mt-2 text-ink-soft">Você assistiu a tudo. Que tal refazer os exercícios das matérias em que errou mais?</p>
            <Button href="/aluno/progresso" variant="secondary" className="mt-5">
              Ver meus acertos
            </Button>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {upcoming.map((l, i) => (
              <LessonCard key={l.id} lesson={l} done={false} emphasis={i === 0 ? "A seguir" : undefined} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
