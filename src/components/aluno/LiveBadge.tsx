"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useNow } from "@/lib/use-now";

type Status = "agendada" | "ao_vivo" | "encerrada";
const statusAt = (inicio: string, dur: number, now: number): Status => {
  const s = new Date(inicio).getTime();
  if (now < s - 10 * 60_000) return "agendada";
  if (now <= s + dur * 60_000 + 15 * 60_000) return "ao_vivo";
  return "encerrada";
};

/**
 * Selo da live que se atualiza sozinho: "começa em 2 h 10 min" → "AO VIVO AGORA" → "Encerrada".
 * `refresh`: recarrega a página quando o estado muda (para a sala abrir sozinha na hora).
 */
export function LiveBadge({ inicio, duracao, refresh = false }: { inicio: string; duracao: number; refresh?: boolean }) {
  const router = useRouter();
  const now = useNow(30_000);
  const status = now ? statusAt(inicio, duracao, now) : null;
  const first = useRef<Status | null>(null);
  useEffect(() => {
    if (!status) return;
    if (first.current === null) first.current = status;
    else if (refresh && status !== first.current) router.refresh();
  }, [status, refresh, router]);

  if (!now || !status) return <span className="inline-block h-6 w-28" aria-hidden />;
  if (status === "ao_vivo")
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-2 py-1 text-xs font-bold uppercase tracking-wide text-white">
        <span className="size-2 animate-pulse rounded-full bg-white motion-reduce:animate-none" aria-hidden /> Ao vivo agora
      </span>
    );
  if (status === "encerrada") return <span className="rounded-md bg-soft px-2 py-1 text-xs font-bold uppercase tracking-wide text-ink-soft">Encerrada</span>;
  const min = Math.round((new Date(inicio).getTime() - now) / 60_000);
  const txt = min >= 1440 ? `em ${Math.round(min / 1440)} ${Math.round(min / 1440) === 1 ? "dia" : "dias"}` : min >= 60 ? `em ${Math.floor(min / 60)} h ${min % 60} min` : `em ${min} min`;
  return <span className="rounded-md bg-tint px-2 py-1 text-xs font-bold uppercase tracking-wide text-brand">Começa {txt}</span>;
}
