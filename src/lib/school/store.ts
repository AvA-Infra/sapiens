"use client";

import { useSyncExternalStore } from "react";
import type { CourseId, Plan } from "@/config/courses";
import { currentAccount, getDemoState, randomId, setDemoState, useDemoState, type DemoAccount } from "@/lib/demo/store";

/**
 * Estado da escola no MODO DEMONSTRAÇÃO (só no navegador, localStorage).
 *
 * A conta e a sessão reaproveitam o store da demonstração que já existia (lib/demo/store.ts), então
 * quem entra por /entrar, pelo checkout antigo ou pela matrícula nova é a mesma pessoa.
 * Aqui ficam o que é da escola nova: matrículas por plano, pagamentos (simulados), aulas concluídas,
 * respostas dos exercícios e a última aula vista.
 *
 * Com o Supabase ligado (NEXT_PUBLIC_CHECKOUT_MODE diferente de "demo"), as mesmas informações
 * vivem nas tabelas enrollments, payments, lesson_progress e exercise_answers
 * (supabase/migrations/0003_escola.sql), protegidas por RLS.
 */

export type EnrollmentStatus = "pendente" | "ativa" | "cancelada";
export type PayMethod = "pix" | "cartao";

export type Enrollment = {
  id: string;
  course: CourseId;
  plan: Plan["id"];
  status: EnrollmentStatus;
  createdAt: string;
  activatedAt: string | null;
  expiresAt: string | null;
};

export type Payment = {
  id: string;
  enrollmentId: string;
  course: CourseId;
  plan: Plan["id"];
  method: PayMethod;
  amountCents: number;
  installments: number;
  /** Cartão: só a bandeira e os 4 últimos dígitos (nunca o número). */
  cardLabel: string | null;
  status: "pago" | "recusado";
  at: string;
};

export type UserData = {
  enrollments: Enrollment[];
  payments: Payment[];
  progress: Record<string, string>; // aulaId -> data em que concluiu
  answers: Record<string, { choice: string; correct: boolean; at: string }>;
  lastLesson: { id: string; at: string } | null;
};

type SchoolState = { v: 1; users: Record<string, UserData> };

const KEY = "sapiens-escola-v1";
/** Cookie lido pelo proxy (src/proxy.ts) para liberar a área do aluno na demonstração. */
export const ACCESS_COOKIE = "sapiens-acesso";

const emptyUser = (): UserData => ({ enrollments: [], payments: [], progress: {}, answers: {}, lastLesson: null });
const empty = (): SchoolState => ({ v: 1, users: {} });

let cache: SchoolState | null = null;
let memory: string | null = null;
const listeners = new Set<() => void>();

function load(): SchoolState {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    raw = memory;
  }
  if (!raw) return empty();
  try {
    const p = JSON.parse(raw) as SchoolState;
    if (p?.v === 1 && p.users) return p;
  } catch {
    /* corrompido: recomeça */
  }
  return empty();
}

function getState(): SchoolState {
  if (!cache) cache = load();
  return cache;
}

function setState(update: (s: SchoolState) => SchoolState) {
  cache = update(getState());
  const raw = JSON.stringify(cache);
  memory = raw;
  try {
    window.localStorage.setItem(KEY, raw);
  } catch {
    /* sem localStorage: só nesta aba */
  }
  syncAccessCookie();
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function updateUser(userId: string, fn: (u: UserData) => UserData) {
  setState((s) => ({ ...s, users: { ...s.users, [userId]: fn(s.users[userId] ?? emptyUser()) } }));
}

export function userData(userId: string | null | undefined): UserData {
  if (!userId) return emptyUser();
  return getState().users[userId] ?? emptyUser();
}

/** Matrícula que vale agora: a ativa mais recente; senão a pendente mais recente. */
export function currentEnrollment(u: UserData): Enrollment | null {
  const sorted = [...u.enrollments].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return sorted.find((e) => e.status === "ativa") ?? sorted.find((e) => e.status === "pendente") ?? null;
}

/**
 * Cookie que o proxy lê: "ativa:<curso>" libera /aluno; "pendente:<curso>" manda para os planos;
 * sem cookie, manda para /entrar. É só uma demonstração: no modo real quem decide é o Supabase.
 */
export function syncAccessCookie() {
  try {
    const account = currentAccount(getDemoState());
    const e = account ? currentEnrollment(userData(account.id)) : null;
    const value = e ? `${e.status}:${e.course}` : "";
    document.cookie = value
      ? `${ACCESS_COOKIE}=${value}; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax`
      : `${ACCESS_COOKIE}=; path=/; max-age=0; samesite=lax`;
  } catch {
    /* sem document (servidor) */
  }
}

/* ------------------------------ Ações ------------------------------ */

const now = () => new Date().toISOString();
const addMonths = (iso: string, months: number) => {
  const d = new Date(iso);
  d.setMonth(d.getMonth() + months);
  return d.toISOString();
};

/** Cria (ou reaproveita) a matrícula pendente do curso e plano escolhidos. */
export function startEnrollment(userId: string, course: CourseId, plan: Plan["id"]): Enrollment {
  const existing = userData(userId).enrollments.find((e) => e.course === course && e.status === "pendente");
  const enrollment: Enrollment = existing
    ? { ...existing, plan }
    : { id: randomId("mat_"), course, plan, status: "pendente", createdAt: now(), activatedAt: null, expiresAt: null };
  updateUser(userId, (u) => ({
    ...u,
    enrollments: [...u.enrollments.filter((e) => e.id !== enrollment.id), enrollment],
  }));
  return enrollment;
}

/** Pagamento aprovado: registra no histórico e ativa a matrícula pelo período do plano. */
export function confirmPayment(
  userId: string,
  enrollmentId: string,
  input: { method: PayMethod; amountCents: number; installments: number; cardLabel: string | null; months: number },
): Payment {
  const at = now();
  const u = userData(userId);
  const e = u.enrollments.find((x) => x.id === enrollmentId);
  if (!e) throw new Error("Matrícula não encontrada.");
  const payment: Payment = {
    id: randomId("pag_"),
    enrollmentId,
    course: e.course,
    plan: e.plan,
    method: input.method,
    amountCents: input.amountCents,
    installments: input.installments,
    cardLabel: input.cardLabel,
    status: "pago",
    at,
  };
  updateUser(userId, (x) => ({
    ...x,
    payments: [payment, ...x.payments],
    enrollments: x.enrollments.map((m) =>
      m.id === enrollmentId ? { ...m, status: "ativa", activatedAt: at, expiresAt: addMonths(at, input.months) } : m,
    ),
  }));
  return payment;
}

export function setLessonDone(userId: string, lessonId: string, done: boolean) {
  updateUser(userId, (u) => {
    const progress = { ...u.progress };
    if (done) progress[lessonId] = now();
    else delete progress[lessonId];
    return { ...u, progress };
  });
}

export function touchLesson(userId: string, lessonId: string) {
  if (userData(userId).lastLesson?.id === lessonId) return;
  updateUser(userId, (u) => ({ ...u, lastLesson: { id: lessonId, at: now() } }));
}

export function saveAnswer(userId: string, exerciseId: string, choice: string, correct: boolean) {
  updateUser(userId, (u) => ({ ...u, answers: { ...u.answers, [exerciseId]: { choice, correct, at: now() } } }));
}

export function resetAnswers(userId: string, exerciseIds: string[]) {
  updateUser(userId, (u) => {
    const answers = { ...u.answers };
    for (const id of exerciseIds) delete answers[id];
    return { ...u, answers };
  });
}

/** Sair: encerra a sessão da demonstração e apaga o cookie de acesso. */
export function signOutDemo() {
  setDemoState((s) => ({ ...s, sessionId: null }));
  syncAccessCookie();
  listeners.forEach((l) => l());
}

/* ------------------------------ Hooks ------------------------------ */

const serverSnapshot = () => null;

/** Pessoa logada na demonstração + os dados dela. `ready` é false no servidor e no primeiro render. */
export function useSchool(): { ready: boolean; user: DemoAccount | null; data: UserData } {
  const demo = useDemoState();
  const school = useSyncExternalStore(subscribe, getState, serverSnapshot);
  const user = currentAccount(demo);
  return {
    ready: demo !== null && school !== null,
    user,
    data: user && school ? (school.users[user.id] ?? emptyUser()) : emptyUser(),
  };
}
