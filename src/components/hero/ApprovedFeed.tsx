"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Pause, Play } from "lucide-react";
import type { Approved } from "@/config/content";
import { cn } from "@/lib/cn";

const ROWS = 5;
const ROW_H = 68; // px: altura fixa de cada linha, então o cartão nunca muda de tamanho (sem layout shift)
const TICK = 2600;
const ease = [0.16, 1, 0.3, 1] as const;

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

type Row = { key: string; a: Approved };

/**
 * Feed das aprovações publicadas: a cada poucos segundos uma nova entra no topo, como um placar.
 * É uma vitrine das publicações reais (não é "ao vivo"). Para quando:
 * - a pessoa passa o mouse ou foca o cartão, ou aperta o botão de pausa (WCAG 2.2.2);
 * - o cartão sai da tela ou a aba fica em segundo plano;
 * - há "reduzir movimento" ou o aparelho é fraco (classe .lite): aí vira uma lista parada.
 */
export function ApprovedFeed({ items, total }: { items: Approved[]; total: number }) {
  const [rows, setRows] = useState<Row[]>(() => items.slice(0, ROWS).map((a) => ({ key: a.id, a })));
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [visible, setVisible] = useState(false);
  // "Parado" = reduzir movimento ou aparelho fraco. Só é conhecido no navegador: começa como false
  // (igual ao HTML do servidor) e é lido depois da hidratação, evitando diferença entre servidor e cliente.
  const [still, setStill] = useState(false);
  const next = useRef(ROWS);
  const tick = useRef(0);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setStill(mq.matches || document.documentElement.classList.contains("lite"));
    const t = setTimeout(read, 0);
    mq.addEventListener("change", read);
    const el = box.current;
    if (!el) return () => {
      clearTimeout(t);
      mq.removeEventListener("change", read);
    };
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => {
      clearTimeout(t);
      mq.removeEventListener("change", read);
      io.disconnect();
    };
  }, []);

  const running = !still && !paused && !hover && visible && items.length > ROWS;

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      if (document.hidden) return;
      const a = items[next.current % items.length];
      next.current += 1;
      tick.current += 1;
      setRows((r) => [{ key: `${a.id}-${tick.current}`, a }, ...r].slice(0, ROWS));
    }, TICK);
    return () => clearInterval(id);
  }, [running, items]);

  const animated = !still;

  return (
    <div
      ref={box}
      className="card relative overflow-hidden shadow-glow"
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocusCapture={() => setHover(true)}
      onBlurCapture={() => setHover(false)}
    >
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="relative flex size-2.5" aria-hidden>
            {running && <span className="ping absolute inset-0 rounded-full bg-sky-400" />}
            <span className={cn("relative size-2.5 rounded-full", running ? "bg-sky-400" : "bg-line-strong")} />
          </span>
          <div>
            <p className="font-display text-xl font-bold leading-none text-navy-900">Aprovações publicadas</p>
            <p className="mt-1 font-mono text-xs text-ink-soft">{total} no Instagram da escola</p>
          </div>
        </div>
        {animated && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Retomar a lista de aprovados" : "Pausar a lista de aprovados"}
            className="grid size-9 place-items-center rounded-full border border-line text-ink-soft transition-colors hover:border-sky-500 hover:text-sky-600"
          >
            {paused ? <Play className="size-3.5" aria-hidden /> : <Pause className="size-3.5" aria-hidden />}
          </button>
        )}
      </div>

      <ul
        className="relative overflow-hidden"
        style={{ height: ROWS * ROW_H }}
        aria-label={`Aprovações mais recentes, de um total de ${total}`}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {rows.map(({ key, a }, i) => (
            <motion.li
              key={key}
              layout={animated ? "position" : false}
              initial={animated ? { opacity: 0, y: -ROW_H / 2, scale: 0.98 } : false}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={animated ? { opacity: 0, transition: { duration: 0.25 } } : undefined}
              transition={{ duration: 0.6, ease }}
              className="absolute inset-x-0 flex items-center gap-3.5 border-b border-line/70 px-5"
              style={{ height: ROW_H, top: i * ROW_H }}
            >
              <span
                aria-hidden
                className={cn(
                  "grid size-9 shrink-0 place-items-center rounded-full font-mono text-[0.7rem] font-medium",
                  a.course === "Medicina" ? "bg-accent text-accent-fg" : "bg-sky-100 text-sky-600",
                )}
              >
                {initials(a.name)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-[1.3rem] font-bold leading-tight text-navy-900">
                  {a.name}
                </span>
                <span className="block truncate text-sm text-ink-soft">
                  {a.course} <span className="text-line-strong">·</span>{" "}
                  <span className="font-semibold text-sky-600">{a.university}</span>
                </span>
              </span>
              {a.year && (
                <span className="shrink-0 rounded-full border border-line px-2 py-0.5 font-mono text-xs text-ink-soft">
                  {a.year}
                </span>
              )}
            </motion.li>
          ))}
        </AnimatePresence>
        {/* Esmaece a última linha */}
        <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-surface to-transparent" />
      </ul>

      <div className="border-t border-line px-5 py-3">
        <Link
          href="/quem-cursa-aprova"
          className="group flex min-h-10 items-center justify-between text-sm font-semibold text-sky-600 hover:text-navy-900"
        >
          Ver todas as {total} aprovações
          <ArrowRight className="nudge size-4" aria-hidden />
        </Link>
      </div>
    </div>
  );
}
