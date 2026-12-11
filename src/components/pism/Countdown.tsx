"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

const parts = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { dias: Math.floor(s / 86400), horas: Math.floor((s % 86400) / 3600), min: Math.floor((s % 3600) / 60), seg: s % 60 };
};

/**
 * Contagem regressiva até uma data. Sem data, ou com a data no passado, não mostra nada.
 * Renderiza só depois de montar no navegador (a hora do servidor e a do aparelho diferem: evita
 * descompasso de hidratação). `tone="deep"` para fundos escuros.
 */
export function Countdown({
  target,
  label,
  className,
  compact = false,
  tone = "light",
}: {
  target: string | null;
  label?: string;
  className?: string;
  compact?: boolean;
  tone?: "light" | "deep";
}) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!target) return null;
  const end = new Date(target).getTime();
  if (Number.isNaN(end) || (now !== null && end <= now)) return null;
  const p = parts(end - (now ?? end));
  const items = [
    { v: p.dias, l: "dias" },
    { v: p.horas, l: "horas" },
    { v: p.min, l: "min" },
    ...(compact ? [] : [{ v: p.seg, l: "seg" }]),
  ];
  return (
    <div className={cn("inline-flex flex-col gap-2", className)} aria-live="off">
      {label ? <p className={cn("text-sm font-semibold", tone === "deep" ? "text-on-deep-soft" : "text-ink-soft")}>{label}</p> : null}
      <dl className="flex gap-2" aria-label={now === null ? undefined : `Faltam ${p.dias} dias, ${p.horas} horas e ${p.min} minutos`}>
        {items.map((i) => (
          <div key={i.l} className={cn("flex min-w-[3.75rem] flex-col items-center rounded-[14px] bg-surface px-2 py-2 shadow-card", compact && "min-w-12 py-1.5")}>
            <dd className={cn("num font-display font-bold leading-none tracking-[-0.03em] text-navy-900", compact ? "text-xl" : "text-[1.75rem]")}>
              {now === null ? "--" : String(i.v).padStart(2, "0")}
            </dd>
            <dt className="mt-1 text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-ink-soft">{i.l}</dt>
          </div>
        ))}
      </dl>
    </div>
  );
}
