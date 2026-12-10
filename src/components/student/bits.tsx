"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { Check, Play } from "lucide-react";
import { cn } from "@/lib/cn";
import type { FlatLesson } from "@/lib/school/catalog";
import { lessonPoster, lessonVideo } from "./useStudent";

/** Hora local (só no navegador; null no servidor). */
export function useHour(): number | null {
  return useSyncExternalStore(
    () => () => {},
    () => new Date().getHours(),
    () => null,
  );
}

export function greeting(hour: number | null) {
  if (hour === null) return "Olá";
  if (hour < 5) return "Boa madrugada";
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

export function Bar({ value, className, label }: { value: number; className?: string; label?: string }) {
  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn("h-1.5 overflow-hidden rounded-full bg-surface-2", className)}
    >
      <div className="h-full rounded-full bg-course transition-[width] duration-700 ease-out" style={{ width: `${value}%` }} />
    </div>
  );
}

export function Ring({ value, size = 132, label }: { value: number; size?: number; label: string }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${value}%`}>
      <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="60" cy="60" r={r} fill="none" stroke="var(--surface-2)" strokeWidth="9" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="var(--course)"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value / 100)}
          className="transition-[stroke-dashoffset] duration-1000 ease-out"
        />
      </svg>
      <span className="font-display text-3xl font-bold text-ink">
        {value}
        <span className="text-lg text-ink-soft">%</span>
      </span>
    </div>
  );
}

/** Card de aula com prévia do vídeo ao passar o mouse (sem som, a partir de um ponto diferente por aula). */
export function LessonCard({ lesson, done, className, emphasis }: { lesson: FlatLesson; done: boolean; className?: string; emphasis?: string }) {
  const video = lessonVideo(lesson);
  const ref = useRef<HTMLVideoElement>(null);
  const [hover, setHover] = useState(false);

  function enter() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.matchMedia("(hover: none)").matches) return;
    setHover(true);
    const v = ref.current;
    if (!v) return;
    if (v.readyState >= 1 && v.duration) v.currentTime = (lesson.index * 2.3) % Math.max(1, v.duration - 2);
    v.play().catch(() => {});
  }
  function leave() {
    setHover(false);
    ref.current?.pause();
  }

  return (
    <Link
      href={`/aluno/aula/${lesson.id}`}
      onMouseEnter={enter}
      onMouseLeave={leave}
      onFocus={enter}
      onBlur={leave}
      className={cn("group btn-press block overflow-hidden rounded-2xl border border-line bg-surface/70 transition-colors hover:border-course/60", className)}
    >
      <div className="relative aspect-video overflow-hidden bg-surface-2">
        <Image src={lessonPoster(lesson)} alt="" fill sizes="(min-width: 1024px) 320px, 90vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
        <video
          ref={ref}
          src={hover ? video.src : undefined}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden
          className={cn("absolute inset-0 size-full object-cover transition-opacity duration-500", hover ? "opacity-100" : "opacity-0")}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        <span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
          {lesson.minutes} min
        </span>
        {done ? (
          <span className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-course text-on-course" title="Concluída">
            <Check className="size-4" aria-hidden />
            <span className="sr-only">Concluída</span>
          </span>
        ) : (
          <span className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white/15 text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
            <Play className="size-4 fill-current" aria-hidden />
          </span>
        )}
      </div>
      <div className="p-4">
        <p className="text-xs font-semibold text-course">
          {emphasis ?? `${lesson.subject.name} · ${lesson.module.title.split(":")[0]}`}
        </p>
        <p className="mt-1 font-semibold leading-snug text-ink">{lesson.title}</p>
      </div>
    </Link>
  );
}
