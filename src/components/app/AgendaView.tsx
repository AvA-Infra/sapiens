import Link from "next/link";
import { CalendarDays, CalendarPlus, ChevronLeft, ChevronRight, Download } from "lucide-react";
import { EmptyState } from "@/components/app/ui";
import { googleCalendarUrl, KIND_COLOR, KIND_LABEL, type AgendaItem, type AgendaKind } from "@/lib/pism/agenda";
import { cn } from "@/lib/cn";

const TZ = "America/Sao_Paulo";
export type AgendaViewMode = "mes" | "semana" | "lista";

/** yyyy-mm-dd no fuso de São Paulo. */
export const dayKey = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
const hm = (iso: string) => new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
const addDays = (key: string, n: number) => {
  const d = new Date(`${key}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const weekday = (key: string) => (new Date(`${key}T12:00:00Z`).getUTCDay() + 6) % 7; // 0 = segunda
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const monthLabel = (key: string) => cap(new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${key}T12:00:00Z`)));
const longDay = (key: string) => new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${key}T12:00:00Z`));

/** Intervalo (UTC) que cada visão precisa carregar, a partir do dia de referência. */
export function agendaRange(view: AgendaViewMode, ref: string) {
  if (view === "semana") {
    const start = addDays(ref, -weekday(ref));
    return { start, end: addDays(start, 6), from: new Date(`${start}T00:00:00-03:00`), to: new Date(`${addDays(start, 7)}T00:00:00-03:00`) };
  }
  if (view === "lista") return { start: ref, end: addDays(ref, 59), from: new Date(`${ref}T00:00:00-03:00`), to: new Date(`${addDays(ref, 60)}T00:00:00-03:00`) };
  const first = `${ref.slice(0, 7)}-01`;
  const gridStart = addDays(first, -weekday(first));
  const nextMonth = new Date(`${first}T12:00:00Z`);
  nextMonth.setUTCMonth(nextMonth.getUTCMonth() + 1);
  const last = addDays(nextMonth.toISOString().slice(0, 10), -1);
  const gridEnd = addDays(last, 6 - weekday(last));
  return { start: gridStart, end: gridEnd, from: new Date(`${gridStart}T00:00:00-03:00`), to: new Date(`${addDays(gridEnd, 1)}T00:00:00-03:00`) };
}

function shift(view: AgendaViewMode, ref: string, dir: 1 | -1) {
  if (view === "semana") return addDays(ref, 7 * dir);
  if (view === "lista") return addDays(ref, 30 * dir);
  const d = new Date(`${ref.slice(0, 7)}-01T12:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + dir);
  return d.toISOString().slice(0, 10);
}

function Dot({ kind }: { kind: AgendaKind }) {
  return <span className="size-2 shrink-0 rounded-full" style={{ background: KIND_COLOR[kind] }} aria-hidden />;
}

function ItemRow({ e }: { e: AgendaItem }) {
  const body = (
    <>
      <span className="mt-1.5"><Dot kind={e.kind} /></span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-ink">{e.titulo}</span>
        <span className="text-sm text-ink-soft">
          {e.diaInteiro ? "Dia inteiro" : `${hm(e.inicio)}${e.fim ? `–${hm(e.fim)}` : ""}`} · {KIND_LABEL[e.kind]}
          {e.local ? ` · ${e.local}` : ""}
        </span>
      </span>
    </>
  );
  return (
    <li className="flex items-start gap-2">
      {e.href ? (
        <Link href={e.href} className="flex min-w-0 flex-1 items-start gap-3 rounded-xl p-2 hover:bg-tint">
          {body}
        </Link>
      ) : (
        <div className="flex min-w-0 flex-1 items-start gap-3 p-2">{body}</div>
      )}
      <a
        href={googleCalendarUrl({ titulo: e.titulo, inicio: e.inicio, fim: e.fim, descricao: e.descricao, local: e.local })}
        target="_blank"
        rel="noopener noreferrer"
        className="grid size-10 shrink-0 place-items-center rounded-xl text-ink-soft hover:bg-tint hover:text-primary"
        aria-label={`Adicionar "${e.titulo}" ao Google Agenda`}
        title="Adicionar ao Google Agenda"
      >
        <CalendarPlus className="size-5" aria-hidden />
      </a>
    </li>
  );
}

/**
 * Agenda em três visões (mês, semana, lista), com filtro por tipo e exportação (.ics e Google).
 * Tudo por link (?visao=&data=&tipos=): funciona sem JavaScript e o endereço pode ser compartilhado.
 */
export function AgendaView({
  items,
  view,
  refDay,
  today,
  basePath,
  kinds,
  activeKinds,
  icsHref,
}: {
  items: AgendaItem[];
  view: AgendaViewMode;
  refDay: string;
  today: string;
  basePath: string;
  kinds: AgendaKind[];
  activeKinds: AgendaKind[];
  icsHref?: string;
}) {
  const { start, end } = agendaRange(view, refDay);
  const shown = items.filter((i) => activeKinds.includes(i.kind));
  const byDay = new Map<string, AgendaItem[]>();
  for (const i of shown) byDay.set(dayKey(i.inicio), [...(byDay.get(dayKey(i.inicio)) ?? []), i]);
  const qs = (o: { visao?: AgendaViewMode; data?: string; tipos?: AgendaKind[] }) => {
    const p = new URLSearchParams({ visao: o.visao ?? view, data: o.data ?? refDay });
    const t = o.tipos ?? activeKinds;
    if (t.length !== kinds.length) p.set("tipos", t.join(","));
    return `${basePath}?${p}`;
  };
  const days: string[] = [];
  for (let d = start; d <= end; d = addDays(d, 1)) days.push(d);
  const title = view === "mes" ? monthLabel(refDay) : view === "semana" ? `Semana de ${longDay(start).replace(/^\S+,\s*/, "")}` : "Próximos 60 dias";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-xl border border-line p-1" role="group" aria-label="Visão">
          {(["mes", "semana", "lista"] as const).map((v) => (
            <Link
              key={v}
              href={qs({ visao: v })}
              aria-current={v === view ? "page" : undefined}
              className={cn("min-h-9 rounded-lg px-3 py-1.5 text-sm font-semibold", v === view ? "bg-navy-900 text-paper dark:bg-primary" : "text-ink-soft hover:text-ink")}
            >
              {v === "mes" ? "Mês" : v === "semana" ? "Semana" : "Lista"}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <Link href={qs({ data: shift(view, refDay, -1) })} className="grid size-10 place-items-center rounded-xl hover:bg-tint" aria-label="Anterior">
            <ChevronLeft className="size-5" aria-hidden />
          </Link>
          <Link href={qs({ data: today })} className="min-h-10 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-tint">
            Hoje
          </Link>
          <Link href={qs({ data: shift(view, refDay, 1) })} className="grid size-10 place-items-center rounded-xl hover:bg-tint" aria-label="Próximo">
            <ChevronRight className="size-5" aria-hidden />
          </Link>
        </div>
        <h2 className="font-display text-xl font-bold text-navy-900">{title}</h2>
        {icsHref ? (
          <a href={icsHref} className="ml-auto inline-flex min-h-10 items-center gap-2 rounded-xl border border-line px-3 text-sm font-semibold hover:bg-tint">
            <Download className="size-4" aria-hidden /> Baixar agenda (.ics)
          </a>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por tipo">
        {kinds.map((k) => {
          const on = activeKinds.includes(k);
          const next = on ? activeKinds.filter((x) => x !== k) : [...activeKinds, k];
          return (
            <Link
              key={k}
              href={qs({ tipos: next.length ? next : kinds })}
              aria-pressed={on}
              className={cn("inline-flex min-h-9 items-center gap-2 rounded-full border px-3 text-sm font-semibold", on ? "border-line-strong bg-surface text-ink" : "border-dashed border-line text-ink-soft line-through")}
            >
              <Dot kind={k} /> {KIND_LABEL[k]}
            </Link>
          );
        })}
      </div>

      {view === "mes" ? (
        <div className="overflow-hidden rounded-2xl border border-line">
          <div className="grid grid-cols-7 border-b border-line bg-soft text-center text-xs font-bold uppercase tracking-wide text-ink-soft">
            {["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((d) => (
              <div key={d} className="py-2">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {days.map((d) => {
              const list = byDay.get(d) ?? [];
              const outside = d.slice(0, 7) !== refDay.slice(0, 7);
              return (
                <Link
                  key={d}
                  href={qs({ visao: "semana", data: d })}
                  className={cn("min-h-20 border-b border-r border-line p-1.5 hover:bg-tint sm:min-h-28 sm:p-2 [&:nth-child(7n)]:border-r-0", outside && "bg-soft/50 text-ink-soft")}
                  aria-label={`${longDay(d)}: ${list.length ? `${list.length} compromisso${list.length > 1 ? "s" : ""}` : "nada marcado"}`}
                >
                  <span className={cn("num inline-grid size-7 place-items-center rounded-full text-sm font-semibold", d === today && "bg-primary text-on-primary")}>{Number(d.slice(8))}</span>
                  <ul className="mt-1 space-y-0.5">
                    {list.slice(0, 3).map((e) => (
                      <li key={e.id} className="flex items-center gap-1 truncate text-[0.7rem] font-medium text-ink sm:text-xs">
                        <Dot kind={e.kind} />
                        <span className="hidden truncate sm:inline">{e.titulo}</span>
                      </li>
                    ))}
                    {list.length > 3 ? <li className="text-[0.7rem] text-ink-soft">+{list.length - 3}</li> : null}
                  </ul>
                </Link>
              );
            })}
          </div>
        </div>
      ) : (
        (() => {
          const listDays = view === "semana" ? days : days.filter((d) => byDay.has(d));
          if (!listDays.length) return <EmptyState icon={CalendarDays} title="Nada marcado neste período" text="Quando a escola marcar lives, plantões ou simulados, eles aparecem aqui." />;
          return (
            <ol className="space-y-4">
              {listDays.map((d) => (
                <li key={d} className={cn("rounded-2xl border border-line p-4", d === today && "border-primary")}>
                  <h3 className="font-semibold text-navy-900">
                    {cap(longDay(d))}
                    {d === today ? <span className="ml-2 rounded-md bg-primary px-1.5 py-0.5 text-xs text-on-primary">Hoje</span> : null}
                  </h3>
                  {(byDay.get(d) ?? []).length ? (
                    <ul className="mt-2 space-y-1">
                      {(byDay.get(d) ?? []).map((e) => (
                        <ItemRow key={e.id} e={e} />
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-sm text-ink-soft">Livre.</p>
                  )}
                </li>
              ))}
            </ol>
          );
        })()
      )}
    </div>
  );
}
