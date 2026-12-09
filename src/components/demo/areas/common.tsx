"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { statusLabel, statusTone } from "@/lib/demo/format";
import type { OrderStatus } from "@/lib/demo/store";

export function PageTitle({ eyebrow, title, intro }: { eyebrow?: string; title: string; intro?: ReactNode }) {
  return (
    <div className="mb-8">
      {eyebrow && <p className="text-eyebrow text-brand">{eyebrow}</p>}
      <h1 className="mt-1 text-3xl font-bold text-navy-900 sm:text-4xl">{title}</h1>
      {intro && <p className="mt-2 max-w-2xl text-ink-soft">{intro}</p>}
    </div>
  );
}

export function StatusPill({ status }: { status: OrderStatus }) {
  return (
    <span className={cn("inline-flex whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold", statusTone[status])}>
      {statusLabel[status]}
    </span>
  );
}

export function Loading() {
  return (
    <div aria-hidden className="space-y-4">
      <div className="h-10 w-2/3 animate-pulse rounded-control bg-soft" />
      <div className="h-32 animate-pulse rounded-card bg-soft" />
      <div className="h-32 animate-pulse rounded-card bg-soft" />
    </div>
  );
}

export function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="card p-5">
      <p className="text-sm font-semibold text-ink-soft">{label}</p>
      <p className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-navy-900">{value}</p>
      {note && <p className="mt-1 text-sm text-ink-soft">{note}</p>}
    </div>
  );
}
