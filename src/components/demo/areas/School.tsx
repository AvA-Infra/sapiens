"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Search } from "lucide-react";
import { KindBadge } from "@/components/courses/CourseCard";
import { cn } from "@/lib/cn";
import { dateBR, dateTimeBR, methodLabel, statusLabel } from "@/lib/demo/format";
import { seedOrders } from "@/lib/demo/seed";
import { useDemoState, type CheckoutCourse, type DemoOrder, type OrderStatus, type PayMethod } from "@/lib/demo/store";
import { formatBRL, installmentLabel } from "@/lib/money";
import { Loading, PageTitle, Stat, StatusPill } from "./common";

let openedAt = 0;
const pageNow = () => (openedAt ||= Date.now());
const noop = () => () => {};

/** Vendas fictícias + as feitas na demonstração (estas marcadas como "nova"). */
function useSales(courses: CheckoutCourse[]) {
  const s = useDemoState();
  // Hora de abertura da página, lida só no navegador (no servidor é 0 e nada é mostrado).
  const now = useSyncExternalStore(noop, pageNow, () => 0);
  const seed = useMemo(() => seedOrders(courses, now), [courses, now]);
  const live = useMemo(() => {
    const t = now;
    // Pix vencido aparece como expirado mesmo que ninguém tenha consultado.
    return (s?.orders ?? []).map((o) =>
      o.status === "pendente" && o.expiresAt && new Date(o.expiresAt).getTime() <= t ? { ...o, status: "expirado" as const } : o,
    );
  }, [s, now]);
  const liveIds = useMemo(() => new Set(live.map((o) => o.id)), [live]);
  const all = useMemo(() => [...live, ...seed].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [live, seed]);
  return { ready: s !== null && now > 0, all, isNew: (o: DemoOrder) => liveIds.has(o.id), now };
}

const NewTag = () => <span className="rounded-full bg-primary px-2 py-0.5 text-[0.7rem] font-semibold text-on-primary">Nova</span>;

function monthStart(now: number) {
  const d = new Date(now);
  return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
}

export function AdminDashboard({ courses }: { courses: CheckoutCourse[] }) {
  const { ready, all, isNew, now } = useSales(courses);
  if (!ready) return <Loading />;
  const start = monthStart(now);
  const paidMonth = all.filter((o) => o.status === "pago" && o.paidAt && new Date(o.paidAt).getTime() >= start);
  const revenue = paidMonth.reduce((t, o) => t + o.totalCents, 0);
  const pixPending = all.filter((o) => o.status === "pendente" && o.method === "pix");
  const byCourse = courses
    .map((c) => {
      const list = paidMonth.filter((o) => o.course.slug === c.slug);
      return { course: c, count: list.length, cents: list.reduce((t, o) => t + o.totalCents, 0) };
    })
    .sort((a, b) => b.cents - a.cents);
  const max = Math.max(1, ...byCourse.map((b) => b.cents));
  const month = new Date(now).toLocaleDateString("pt-BR", { month: "long" });

  return (
    <>
      <PageTitle eyebrow="Administração" title="Vendas" intro="Inclui vendas fictícias para a demonstração; as compras feitas agora aparecem como “Nova”." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label={`Faturamento de ${month}`} value={formatBRL(revenue)} />
        <Stat label="Vendas pagas no mês" value={String(paidMonth.length)} />
        <Stat label="Ticket médio" value={paidMonth.length ? formatBRL(Math.round(revenue / paidMonth.length)) : "-"} />
        <Stat label="Pix aguardando" value={String(pixPending.length)} note={pixPending.length ? formatBRL(pixPending.reduce((t, o) => t + o.totalCents, 0)) : undefined} />
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <section aria-labelledby="por-curso" className="min-w-0 lg:col-span-5">
          <h2 id="por-curso" className="text-xl font-bold text-navy-900">Vendas por curso no mês</h2>
          <ul className="mt-4 space-y-4">
            {byCourse.map((b) => (
              <li key={b.course.slug}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate font-semibold text-navy-900">{b.course.title}</span>
                  <span className="shrink-0 text-ink-soft">
                    {b.count} {b.count === 1 ? "venda" : "vendas"} · <strong className="text-navy-900">{formatBRL(b.cents)}</strong>
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-soft" aria-hidden>
                  <div className="h-full rounded-full bg-primary" style={{ width: `${(b.cents / max) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="ultimos" className="min-w-0 lg:col-span-7">
          <h2 id="ultimos" className="text-xl font-bold text-navy-900">Últimos pedidos</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {all.slice(0, 8).map((o) => (
              <li key={o.id} className={cn("flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3", isNew(o) && "bg-tint/60 px-3 -mx-3")}>
                <div className="min-w-0">
                  <p className="flex items-center gap-2 truncate font-semibold text-navy-900">
                    {o.buyer.nome} {isNew(o) && <NewTag />}
                  </p>
                  <p className="truncate text-sm text-ink-soft">
                    {o.course.title} · {methodLabel[o.method]} · {dateTimeBR(o.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-navy-900">{formatBRL(o.totalCents)}</span>
                  <StatusPill status={o.status} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

const selectClass =
  "field min-h-11 rounded-control border border-line-strong bg-surface px-3 text-sm text-ink appearance-auto";

export function AdminOrders({ courses }: { courses: CheckoutCourse[] }) {
  const { ready, all, isNew } = useSales(courses);
  const [status, setStatus] = useState<OrderStatus | "">("");
  const [method, setMethod] = useState<PayMethod | "">("");
  const [q, setQ] = useState("");
  if (!ready) return <Loading />;
  const term = q.trim().toLowerCase();
  const rows = all.filter(
    (o) =>
      (!status || o.status === status) &&
      (!method || o.method === method) &&
      (!term || `${o.id} ${o.buyer.nome} ${o.buyer.email} ${o.course.title}`.toLowerCase().includes(term)),
  );

  return (
    <>
      <PageTitle eyebrow="Administração" title="Pedidos" />
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[14rem] flex-1">
          <label htmlFor="busca" className="text-sm font-semibold text-navy-900">Buscar</label>
          <div className="relative mt-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-soft" aria-hidden />
            <input id="busca" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nome, e-mail ou pedido" className={cn(selectClass, "w-full pl-9")} />
          </div>
        </div>
        <div>
          <label htmlFor="f-status" className="text-sm font-semibold text-navy-900">Status</label>
          <select id="f-status" value={status} onChange={(e) => setStatus(e.target.value as OrderStatus | "")} className={cn(selectClass, "mt-1 block")}>
            <option value="">Todos</option>
            {(Object.keys(statusLabel) as OrderStatus[]).map((k) => (
              <option key={k} value={k}>{statusLabel[k]}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="f-metodo" className="text-sm font-semibold text-navy-900">Forma</label>
          <select id="f-metodo" value={method} onChange={(e) => setMethod(e.target.value as PayMethod | "")} className={cn(selectClass, "mt-1 block")}>
            <option value="">Todas</option>
            {(Object.keys(methodLabel) as PayMethod[]).map((k) => (
              <option key={k} value={k}>{methodLabel[k]}</option>
            ))}
          </select>
        </div>
      </div>
      <p className="mt-4 text-sm text-ink-soft" aria-live="polite">
        {rows.length} {rows.length === 1 ? "pedido" : "pedidos"}
      </p>

      <div className="mt-3 overflow-x-auto rounded-card border border-line">
        <table className="w-full min-w-[46rem] text-left text-sm">
          <thead className="bg-soft text-ink-soft">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">Pedido</th>
              <th scope="col" className="px-4 py-3 font-semibold">Aluno(a)</th>
              <th scope="col" className="px-4 py-3 font-semibold">Curso</th>
              <th scope="col" className="px-4 py-3 font-semibold">Pagamento</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Valor</th>
              <th scope="col" className="px-4 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((o) => (
              <tr key={o.id} className={isNew(o) ? "bg-tint/60" : undefined}>
                <td className="px-4 py-3 align-top">
                  <span className="font-mono font-semibold text-navy-900">{o.id}</span>
                  <span className="block text-xs text-ink-soft">{dateTimeBR(o.createdAt)}</span>
                </td>
                <td className="px-4 py-3 align-top">
                  <span className="flex items-center gap-2 font-semibold text-navy-900">{o.buyer.nome} {isNew(o) && <NewTag />}</span>
                  <span className="block text-xs text-ink-soft">{o.buyer.email}</span>
                  {o.payer && <span className="block text-xs text-ink-soft">Pago por {o.payer.nome}</span>}
                </td>
                <td className="px-4 py-3 align-top text-ink">{o.course.title}</td>
                <td className="px-4 py-3 align-top text-ink">
                  {methodLabel[o.method]}
                  {o.method === "cartao" && <span className="block text-xs text-ink-soft">{installmentLabel(o.totalCents, o.installments)}</span>}
                  {o.coupon && <span className="block text-xs text-ink-soft">Cupom {o.coupon}</span>}
                </td>
                <td className="px-4 py-3 text-right align-top font-semibold text-navy-900">{formatBRL(o.totalCents)}</td>
                <td className="px-4 py-3 align-top"><StatusPill status={o.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/** Matrículas = pedidos pagos (uma por aluno e curso). */
function enrollments(all: DemoOrder[]) {
  const seen = new Set<string>();
  return all.filter((o) => {
    if (o.status !== "pago") return false;
    const k = `${o.buyer.email}|${o.course.slug}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

const accessUntil = (o: DemoOrder) => {
  if (!o.paidAt || !o.course.accessMonths) return null;
  const d = new Date(o.paidAt);
  d.setMonth(d.getMonth() + o.course.accessMonths);
  return d.toISOString();
};

export function AdminStudents({ courses }: { courses: CheckoutCourse[] }) {
  const { ready, all, isNew } = useSales(courses);
  if (!ready) return <Loading />;
  const list = enrollments(all);
  return (
    <>
      <PageTitle eyebrow="Administração" title="Alunos e matrículas" intro={`${list.length} matrículas ativas. A matrícula é criada sozinha quando o pagamento é confirmado.`} />
      <ul className="divide-y divide-line border-y border-line">
        {list.map((o) => (
          <li key={o.id} className={cn("grid gap-1 py-4 sm:grid-cols-[1fr_1fr_auto] sm:items-center sm:gap-4", isNew(o) && "bg-tint/60 px-3 -mx-3")}>
            <div className="min-w-0">
              <p className="flex items-center gap-2 font-semibold text-navy-900">{o.buyer.nome} {isNew(o) && <NewTag />}</p>
              <p className="truncate text-sm text-ink-soft">{o.buyer.email}</p>
            </div>
            <p className="text-sm text-ink">{o.course.title}</p>
            <p className="text-sm text-ink-soft">
              Desde {dateBR(o.paidAt)}
              {accessUntil(o) ? ` · até ${dateBR(accessUntil(o))}` : ""}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Professor: alunos de cada curso, sem dados de pagamento. */
export function ProfessorStudents({ courses }: { courses: CheckoutCourse[] }) {
  const { ready, all, isNew } = useSales(courses);
  if (!ready) return <Loading />;
  const list = enrollments(all);
  return (
    <>
      <PageTitle eyebrow="Professor" title="Meus alunos" intro="Alunos matriculados em cada curso. Dados de pagamento ficam só com a administração." />
      <div className="space-y-8">
        {courses.map((c) => {
          const students = list.filter((o) => o.course.slug === c.slug);
          return (
            <section key={c.slug} aria-labelledby={`p-${c.slug}`} className="card p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id={`p-${c.slug}`} className="text-lg font-bold text-navy-900">{c.title}</h2>
                <span className="flex items-center gap-2">
                  <KindBadge kind={c.kind} />
                  <span className="text-sm text-ink-soft">{students.length} {students.length === 1 ? "aluno" : "alunos"}</span>
                </span>
              </div>
              {students.length === 0 ? (
                <p className="mt-3 text-sm text-ink-soft">Nenhum aluno ainda.</p>
              ) : (
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  {students.map((o) => (
                    <li key={o.id} className={cn("flex items-center justify-between gap-3 rounded-control border border-line px-3 py-2.5", isNew(o) && "border-primary bg-tint")}>
                      <span className="min-w-0">
                        <span className="flex items-center gap-2 truncate font-semibold text-navy-900">{o.buyer.nome} {isNew(o) && <NewTag />}</span>
                        <span className="block text-xs text-ink-soft">Matrícula em {dateBR(o.paidAt)}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
