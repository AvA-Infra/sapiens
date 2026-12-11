"use client";

import { useMemo } from "react";
import type { Course, Lesson, Module, Subject } from "@/config/courses";
import { getCourse, lessonsOf, exercisesFor, type FlatLesson } from "@/lib/school/catalog";
import { currentEnrollment, useSchool, type Enrollment, type UserData } from "@/lib/school/store";
import type { DemoAccount } from "@/lib/demo/store";

export type Student = {
  ready: boolean;
  user: DemoAccount | null;
  data: UserData;
  enrollment: Enrollment | null;
  course: Course | null;
  /** Matrícula ativa (pagou e está no prazo). */
  active: boolean;
};

/** Quem está logado, a matrícula e o curso dela. Base de todas as telas da área do aluno. */
export function useStudent(): Student {
  const { ready, user, data } = useSchool();
  return useMemo(() => {
    const enrollment = currentEnrollment(data);
    const course = getCourse(enrollment?.course) ?? null;
    const active = enrollment?.status === "ativa" && (!enrollment.expiresAt || enrollment.expiresAt > new Date().toISOString());
    return { ready, user, data, enrollment, course, active };
  }, [ready, user, data]);
}

/* ---------------------------- Progresso (funções puras) ---------------------------- */

export const pct = (done: number, total: number) => (total ? Math.round((done / total) * 100) : 0);

export function progressOf(lessons: Pick<Lesson, "id">[], progress: UserData["progress"]) {
  const done = lessons.filter((l) => progress[l.id]).length;
  return { done, total: lessons.length, percent: pct(done, lessons.length) };
}

export const moduleProgress = (m: Module, p: UserData["progress"]) => progressOf(m.lessons, p);
export const subjectProgress = (s: Subject, p: UserData["progress"]) => progressOf(s.modules.flatMap((m) => m.lessons), p);

/** Próxima aula: a primeira não concluída depois da última vista; senão a primeira não concluída. */
export function nextLessons(course: Course, data: UserData, count = 3): FlatLesson[] {
  const all = lessonsOf(course);
  const last = data.lastLesson ? all.findIndex((l) => l.id === data.lastLesson!.id) : -1;
  const ordered = [...all.slice(last + 1), ...all.slice(0, last + 1)];
  return ordered.filter((l) => !data.progress[l.id]).slice(0, count);
}

/** Placar de exercícios de um conjunto de aulas. */
export function scoreOf(course: Course, data: UserData, filter?: (m: Module) => boolean) {
  let answered = 0;
  let correct = 0;
  let total = 0;
  for (const s of course.subjects)
    for (const m of s.modules) {
      if (filter && !filter(m)) continue;
      const ids = new Set<string>();
      for (const l of m.lessons) for (const e of exercisesFor(l, m)) ids.add(e.id);
      total += ids.size;
      for (const id of ids) {
        const a = data.answers[id];
        if (a) {
          answered++;
          if (a.correct) correct++;
        }
      }
    }
  return { answered, correct, total };
}

/** Vídeo de exemplo da aula, pelo assunto (o protótipo tem três clipes de domínio público/CC). */
export function lessonVideo(l: Pick<FlatLesson, "subject">) {
  const n = l.subject.name.toLowerCase();
  if (/biolog|qu[ií]mica/.test(n)) return { src: "/videos/mitose.mp4", poster: "/videos/mitose.jpg" };
  if (/f[ií]sica|matem/.test(n)) return { src: "/videos/pendulo.mp4", poster: "/videos/pendulo.jpg" };
  return { src: "/videos/terra.mp4", poster: "/videos/terra.jpg" };
}

/** Capa do card da aula: foto da matéria, variando dentro do grupo para a grade não repetir a mesma imagem. */
const POSTERS: [RegExp, string[]][] = [
  [/biolog/, ["/fotos/celulas-fluorescencia.jpg", "/videos/mitose.jpg", "/fotos/dna.jpg", "/fotos/microscopio.jpg", "/fotos/coracao-modelo.jpg"]],
  [/qu[ií]mica/, ["/fotos/quimica.jpg", "/fotos/laboratorio-microscopio.jpg"]],
  [/f[ií]sica/, ["/videos/pendulo.jpg", "/fotos/equilibrio.jpg", "/fotos/quadro-formulas.jpg"]],
  [/matem/, ["/fotos/quadro-matematica.jpg", "/fotos/compasso.jpg", "/fotos/quadro-formulas.jpg"]],
  [/reda/, ["/fotos/redacao.jpg", "/fotos/caderno-vela.jpg"]],
  [/hist/, ["/fotos/busto.jpg", "/fotos/livros.jpg"]],
  [/geogr/, ["/videos/terra.jpg", "/fotos/mapa-mundi.jpg", "/fotos/mapa-cidade.jpg"]],
  [/filos|socio/, ["/fotos/livros.jpg", "/fotos/busto.jpg"]],
];

export function lessonPoster(l: Pick<FlatLesson, "subject" | "index">) {
  const n = l.subject.name.toLowerCase();
  const pool = POSTERS.find(([re]) => re.test(n))?.[1] ?? ["/fotos/estudo-noite.jpg"];
  return pool[l.index % pool.length];
}
