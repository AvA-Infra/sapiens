import { courses, getCourse, type Course, type CourseId, type Exercise, type Lesson, type Module, type Plan, type Subject } from "@/config/courses";
import { whatsappLink } from "@/config/site";

/**
 * Leitura do catálogo (src/config/courses.ts): números calculados, nunca digitados à mão.
 * Arquivo puro (sem React), usado no servidor e no navegador.
 */

export type FlatLesson = Lesson & {
  course: CourseId;
  subject: Pick<Subject, "id" | "name">;
  module: Pick<Module, "id" | "title">;
  /** Posição da aula no curso inteiro (0, 1, 2...). */
  index: number;
};

const flatCache = new Map<CourseId, FlatLesson[]>();

/** Todas as aulas de um curso, na ordem matéria > módulo > aula. */
export function lessonsOf(course: Course): FlatLesson[] {
  const cached = flatCache.get(course.id);
  if (cached) return cached;
  const out: FlatLesson[] = [];
  for (const s of course.subjects)
    for (const m of s.modules)
      for (const l of m.lessons)
        out.push({ ...l, course: course.id, subject: { id: s.id, name: s.name }, module: { id: m.id, title: m.title }, index: out.length });
  flatCache.set(course.id, out);
  return out;
}

export function findLesson(lessonId: string): { course: Course; lesson: FlatLesson; module: Module } | null {
  for (const c of courses) {
    const lesson = lessonsOf(c).find((l) => l.id === lessonId);
    if (lesson) {
      const mod = c.subjects.flatMap((s) => s.modules).find((m) => m.id === lesson.module.id)!;
      return { course: c, lesson, module: mod };
    }
  }
  return null;
}

/** Exercícios da aula; sem exercícios próprios, usa o banco do módulo. */
export const exercisesFor = (lesson: Lesson, module: Module): Exercise[] =>
  lesson.exercises && lesson.exercises.length > 0 ? lesson.exercises : module.exercises;

export const freeLessons = (course: Course) => lessonsOf(course).filter((l) => l.free);

export function courseStats(course: Course) {
  const lessons = lessonsOf(course);
  const minutes = lessons.reduce((t, l) => t + l.minutes, 0);
  const exercises = course.subjects
    .flatMap((s) => s.modules)
    .reduce((t, m) => t + m.exercises.length + m.lessons.reduce((u, l) => u + (l.exercises?.length ?? 0), 0), 0);
  return {
    subjects: course.subjects.length,
    modules: course.subjects.reduce((t, s) => t + s.modules.length, 0),
    lessons: lessons.length,
    hours: Math.round(minutes / 60),
    minutes,
    exercises,
  };
}

export const subjectStats = (s: Subject) => {
  const lessons = s.modules.flatMap((m) => m.lessons);
  return { lessons: lessons.length, minutes: lessons.reduce((t, l) => t + l.minutes, 0) };
};

/* ------------------------------ Planos e valores ------------------------------ */

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export const money = (cents: number) => brl.format(cents / 100);

/** Valor total do plano (preço mensal × meses). */
export const planTotal = (p: Plan) => p.monthlyCents * p.months;

/** Economia em relação a pagar o plano mensal pelo mesmo período. */
export function planSaving(course: Course, p: Plan) {
  const monthly = course.plans.find((x) => x.id === "mensal");
  if (!monthly || p.id === "mensal") return 0;
  return monthly.monthlyCents * p.months - planTotal(p);
}

export function getPlan(course: Course, planId: string | null | undefined): Plan {
  return course.plans.find((p) => p.id === planId) ?? course.plans.find((p) => p.recommended) ?? course.plans[0];
}

/* Preço de exemplo (plan.sample) nunca aparece no site e não entra na matrícula.
   Curso sem nenhum plano real fica "sob consulta": valores e matrícula pelo WhatsApp. */

/** Planos com preço real, os únicos que o site mostra e vende. */
export const sellablePlans = (course: Course) => course.plans.filter((p) => !p.sample);

/** O curso tem ao menos um plano com preço real (mostra valores e leva ao checkout). */
export const onSale = (course: Course) => sellablePlans(course).length > 0;

/** Plano real escolhido (ou o recomendado, ou o primeiro); null se o curso está sob consulta. */
export function getSellablePlan(course: Course, planId: string | null | undefined): Plan | null {
  const plans = sellablePlans(course);
  return plans.find((p) => p.id === planId) ?? plans.find((p) => p.recommended) ?? plans[0] ?? null;
}

/** Menor preço mensal entre os planos reais; null se o curso está sob consulta. */
export function cheapestMonthly(course: Course): number | null {
  const plans = sellablePlans(course);
  return plans.length > 0 ? Math.min(...plans.map((p) => p.monthlyCents)) : null;
}

export const consultMessage = (course: Course) => `Olá! Quero me matricular no curso de ${course.name}. Quais são os valores?`;

/** Para onde vai o "Quero me matricular": o checkout, se há preço real; senão, o WhatsApp. */
export const enrollHref = (course: Course, planId?: Plan["id"]) =>
  onSale(course) ? `/matricula?curso=${course.id}${planId ? `&plano=${planId}` : ""}` : whatsappLink(consultMessage(course));

/** Depoimentos reais (sample: false). Sem nenhum, a seção de depoimentos não aparece. */
export const realTestimonials = (course: Course) => course.testimonials.filter((t) => !t.sample);

export const formatMinutes = (min: number) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h === 0 ? `${m} min` : m === 0 ? `${h} h` : `${h} h ${m} min`;
};

export { courses, getCourse };
