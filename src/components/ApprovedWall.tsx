"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Play, Search, SearchX, X } from "lucide-react";
import { ApprovedTile } from "@/components/approved/ApprovedTile";
import { InstagramIcon } from "@/components/brand/InstagramIcon";
import type { Approved } from "@/config/content";
import { courseOfApproval, courses } from "@/config/courses";
import { cn } from "@/lib/cn";

const PAGE = 24;
const ease = [0.16, 1, 0.3, 1] as const;

/** Grupos do filtro: os cursos do SAPIENS (src/config/courses.ts) e "outros" para o que não se encaixa. */
type AreaId = string;
const areaOf = (graduation: string): AreaId => courseOfApproval(graduation) ?? "outros";
const areaLabels: { id: AreaId | null; label: string; color?: string }[] = [
  { id: null, label: "Todos" },
  ...courses.map((c) => ({ id: c.id, label: c.name, color: c.color })),
  { id: "outros", label: "Outros cursos" },
];
const areaIds = new Set(areaLabels.map((a) => a.id).filter(Boolean));

type Filters = { area: AreaId | null; uni: string; year: number | null; q: string };
const empty: Filters = { area: null, uni: "", year: null, q: "" };

/** Lê os filtros do endereço (?curso=biomedicas&faculdade=FMC&ano=2026&q=ana). ?area=medicina|saude (links antigos) vira Biomédicas. */
function parse(search: string): Filters {
  const p = new URLSearchParams(search);
  const legacy = p.get("area");
  const area = p.get("curso") ?? (legacy === "medicina" || legacy === "saude" ? "biomedicas" : legacy);
  const year = Number(p.get("ano"));
  return {
    area: area && areaIds.has(area) ? area : null,
    uni: p.get("faculdade") ?? "",
    year: Number.isInteger(year) && year > 2000 ? year : null,
    q: p.get("q") ?? "",
  };
}

/** Guarda os filtros no endereço sem recarregar: dá para compartilhar o link já filtrado. */
function writeUrl(f: Filters) {
  const p = new URLSearchParams();
  if (f.area) p.set("curso", f.area);
  if (f.uni) p.set("faculdade", f.uni);
  if (f.year) p.set("ano", String(f.year));
  if (f.q.trim()) p.set("q", f.q.trim());
  const qs = p.toString();
  window.history.replaceState(window.history.state, "", qs ? `?${qs}` : window.location.pathname);
}

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

const unisOf = (a: Approved) => a.university.split(/\s+e\s+/);

function tally(values: string[]) {
  const m = new Map<string, number>();
  for (const v of values) m.set(v, (m.get(v) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

/** Controle segmentado das áreas: o fundo do item ativo desliza entre as opções. */
function AreaTabs({ value, onChange, counts }: { value: AreaId | null; onChange: (a: AreaId | null) => void; counts: Record<string, number> }) {
  const reduce = useReducedMotion();
  return (
    <div role="group" aria-label="Filtrar por curso" className="flex gap-1 overflow-x-auto rounded-control border border-line bg-soft p-1 [scrollbar-width:none]">
      {areaLabels.filter((a) => a.id === null || (counts[a.id] ?? 0) > 0).map((a) => {
        const active = value === a.id;
        return (
          <button
            key={a.label}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(a.id)}
            className={cn(
              "relative flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-[0.6rem] px-3.5 text-sm font-semibold transition-colors",
              active ? "text-navy-900" : "text-ink-soft hover:text-navy-900",
            )}
          >
            {active && (
              <motion.span
                layoutId="area-tab"
                aria-hidden
                className="absolute inset-0 rounded-[0.6rem] border border-line bg-surface shadow-card"
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }}
              />
            )}
            {a.color && <span aria-hidden className="relative size-2 rounded-full" style={{ background: a.color }} />}
            <span className="relative">{a.label}</span>
            <span className={cn("relative font-mono text-xs", active ? "text-brand" : "text-ink-soft")}>
              {counts[a.id ?? "all"] ?? 0}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  children,
  className,
}: {
  className?: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className={cn("relative block min-w-0 flex-1", className)}>
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="field min-h-12 w-full appearance-none rounded-control border border-line-strong bg-surface pl-3 pr-8 text-sm font-medium text-navy-900 sm:pl-4 sm:pr-10 sm:text-[0.95rem]"
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink-soft" aria-hidden />
    </label>
  );
}

/**
 * Publicação original do Instagram (foto ou vídeo): só carrega quando a pessoa pede.
 * Assim a página abre rápido no celular e nenhum cookie do Instagram é definido sem uma ação de quem visita.
 */
function InstagramPost({ a }: { a: Approved }) {
  const [open, setOpen] = useState(false);
  const ig = a.instagram;
  if (!ig) return null;
  return open ? (
    <div className="mt-4 h-[540px] overflow-hidden rounded-control border border-line bg-soft">
      <iframe
        title={`Publicação da aprovação de ${a.name} em ${a.course}, ${a.university}${ig.type === "reel" ? " (vídeo)" : ""}`}
        src={`https://www.instagram.com/${ig.type}/${ig.id}/embed/`}
        allowFullScreen
        className="size-full bg-paper"
      />
    </div>
  ) : (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="mt-auto inline-flex min-h-11 items-center gap-2 self-start pt-4 text-sm font-semibold text-brand hover:text-navy-900"
    >
      {ig.type === "reel" ? <Play className="size-4" aria-hidden /> : <InstagramIcon className="size-4" />}
      <span className="link-underline">Ver a publicação</span>
      <span className="sr-only">
        {" "}
        da aprovação de {a.name} em {a.course}
      </span>
    </button>
  );
}

const noSubscribe = () => () => {};
const readSearch = () => window.location.search;

export function ApprovedWall({ items }: { items: Approved[] }) {
  const reduce = useReducedMotion();
  // Filtros vindos do endereço (só existem no navegador). Valem até a pessoa mexer em algum filtro.
  const search = useSyncExternalStore(noSubscribe, readSearch, () => "");
  const [picked, setPicked] = useState<Filters | null>(null);
  const f = picked ?? parse(search);
  const [limit, setLimit] = useState(PAGE);

  const update = (patch: Partial<Filters>) => {
    const next = { ...f, ...patch };
    setPicked(next);
    setLimit(PAGE);
    writeUrl(next);
  };

  const areaCounts = useMemo(() => {
    const c: Record<string, number> = { all: items.length };
    for (const i of items) c[areaOf(i.course)] = (c[areaOf(i.course)] ?? 0) + 1;
    return c;
  }, [items]);

  const inArea = useMemo(() => items.filter((i) => f.area === null || areaOf(i.course) === f.area), [items, f.area]);
  const years = useMemo(
    () => [...new Set(items.map((i) => i.year).filter((y): y is number => y !== null))].sort((a, b) => b - a),
    [items],
  );
  const unis = useMemo(() => tally(inArea.flatMap(unisOf)), [inArea]);

  const q = norm(f.q.trim());
  const sorted = useMemo(
    () =>
      inArea
        .filter(
          (i) =>
            (f.year === null || i.year === f.year) &&
            (!f.uni || unisOf(i).includes(f.uni)) &&
            (!q || norm(`${i.name} ${i.course} ${i.university}`).includes(q)),
        )
        // Mais recentes primeiro
        .sort((a, b) => (b.year ?? 0) - (a.year ?? 0)),
    [inArea, f.year, f.uni, q],
  );

  const hasFilter = f.area !== null || f.year !== null || f.uni !== "" || f.q !== "";
  const shown = sorted.slice(0, limit);

  return (
    <div>
      {/* Barra de filtros: fica presa no topo ao rolar o mural */}
      {/* top = altura da navbar fixa (--nav-h) */}
      <div className="sticky top-[var(--nav-h)] z-30 -mx-4 border-y border-line bg-paper/85 px-4 py-3 backdrop-blur-xl sm:mx-0 sm:rounded-card sm:border sm:p-3 sm:shadow-card">
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="relative">
            <label htmlFor="busca-aprovados" className="sr-only">
              Buscar por nome, curso ou faculdade
            </label>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-soft" aria-hidden />
            <input
              id="busca-aprovados"
              type="search"
              value={f.q}
              onChange={(e) => update({ q: e.target.value })}
              placeholder="Buscar por nome, curso ou faculdade"
              autoComplete="off"
              className="field min-h-12 w-full rounded-control border border-line-strong bg-surface pl-11 pr-10 text-[0.95rem] text-ink placeholder:text-ink-soft/80 [&::-webkit-search-cancel-button]:hidden"
            />
            {f.q && (
              <button
                type="button"
                onClick={() => update({ q: "" })}
                aria-label="Limpar busca"
                className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-ink-soft hover:bg-tint hover:text-navy-900"
              >
                <X className="size-4" aria-hidden />
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <Select label="Faculdade" value={f.uni} onChange={(v) => update({ uni: v })} className="flex-[1.35] lg:w-56 lg:flex-none">
              <option value="">Todas as faculdades</option>
              {unis.map(([u, n]) => (
                <option key={u} value={u}>
                  {u} ({n})
                </option>
              ))}
            </Select>
            <Select label="Ano" value={f.year ? String(f.year) : ""} onChange={(v) => update({ year: v ? Number(v) : null })} className="lg:w-44 lg:flex-none">
              <option value="">Todos os anos</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <div className="mt-3">
          <AreaTabs value={f.area} counts={areaCounts} onChange={(a) => update({ area: a, uni: "" })} />
        </div>
      </div>

      <div className="mt-8 flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className="text-ink-soft" aria-live="polite">
          <strong className="font-display text-2xl font-bold text-navy-900">{sorted.length}</strong>{" "}
          {sorted.length === 1 ? "aprovação" : "aprovações"}
          {hasFilter && " com esses filtros"}
        </p>
        {hasFilter && (
          <button
            type="button"
            onClick={() => {
              setPicked(empty);
              setLimit(PAGE);
              writeUrl(empty);
            }}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand hover:text-navy-900"
          >
            <X className="size-4" aria-hidden /> Limpar filtros
          </button>
        )}
      </div>

      <h2 className="sr-only">Lista de aprovados</h2>
      {sorted.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-card border border-dashed border-line-strong px-6 py-16 text-center">
          <SearchX className="size-8 text-highlight" aria-hidden />
          <p className="mt-4 font-display text-2xl font-bold text-navy-900">Nenhuma aprovação encontrada</p>
          <p className="mt-1 text-ink-soft">Tente outro nome, outro ano ou limpe os filtros.</p>
        </div>
      ) : (
        <motion.ul layout={!reduce} className="mt-4 grid grid-cols-1 items-start gap-3 min-[480px]:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((a) => (
              <motion.li
                key={a.id}
                layout={reduce ? false : "position"}
                initial={reduce ? false : { opacity: 0, scale: 0.96, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, scale: 0.96, transition: { duration: 0.18 } }}
                transition={{ duration: 0.45, ease }}
              >
                <ApprovedTile a={a}>
                  <InstagramPost a={a} />
                </ApprovedTile>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}

      {sorted.length > limit && (
        <div className="mt-12 flex flex-col items-center gap-3">
          <p className="font-mono text-xs text-ink-soft">
            {limit} de {sorted.length}
          </p>
          <button
            type="button"
            onClick={() => setLimit((l) => l + PAGE)}
            className="inline-flex min-h-12 items-center gap-2 rounded-control border border-line-strong bg-surface px-7 font-semibold text-navy-900 transition-[border-color,color,transform] hover:border-highlight hover:text-brand active:scale-[0.97]"
          >
            Mostrar mais <ChevronDown className="size-4" aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
