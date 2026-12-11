"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { ArrowRight, Clock } from "lucide-react";
import { courses, isCourseId, type CourseId } from "@/config/courses";
import { cn } from "@/lib/cn";

export type PostCard = {
  slug: string;
  title: string;
  description: string;
  date: string;
  dateLabel: string;
  topic: string;
  minutes: number;
  courses: string[];
};

const noSubscribe = () => () => {};
const readCourse = () => {
  const c = new URLSearchParams(window.location.search).get("curso");
  return isCourseId(c) ? c : null;
};

const fits = (p: PostCard, c: CourseId | null) => !c || p.courses.length === 0 || p.courses.includes(c);

function Dots({ ids }: { ids: string[] }) {
  const list = ids.length ? courses.filter((c) => ids.includes(c.id)) : courses;
  return (
    <span className="inline-flex items-center gap-1" title={ids.length ? list.map((c) => c.name).join(", ") : "Todos os cursos"}>
      {list.map((c) => (
        <span key={c.id} aria-hidden className="size-2 rounded-full" style={{ background: c.color }} />
      ))}
      <span className="sr-only">{ids.length ? list.map((c) => c.name).join(", ") : "Todos os cursos"}</span>
    </span>
  );
}

/** Lista do blog com filtro por curso (?curso=exatas). Artigos sem curso definido aparecem em todos. */
export function BlogBrowser({ posts }: { posts: PostCard[] }) {
  const fromUrl = useSyncExternalStore(noSubscribe, readCourse, () => null);
  const [picked, setPicked] = useState<CourseId | null | undefined>(undefined);
  const course = picked === undefined ? fromUrl : picked;

  function choose(c: CourseId | null) {
    setPicked(c);
    window.history.replaceState(window.history.state, "", c ? `?curso=${c}` : window.location.pathname);
  }

  const list = posts.filter((p) => fits(p, course));
  const [first, ...rest] = list;

  return (
    <div>
      <div role="group" aria-label="Filtrar por curso" className="flex flex-wrap gap-2">
        {[{ id: null, name: "Todos", color: undefined as string | undefined }, ...courses].map((c) => {
          const on = course === c.id;
          return (
            <button
              key={c.id ?? "todos"}
              type="button"
              aria-pressed={on}
              onClick={() => choose(c.id as CourseId | null)}
              className={cn(
                "btn-press inline-flex min-h-11 items-center gap-2 rounded-full border px-5 text-sm font-semibold transition-colors",
                on ? "border-primary bg-primary text-on-primary" : "border-line text-ink-soft hover:border-line-strong hover:text-ink",
              )}
              data-course={c.id ?? undefined}
            >
              {c.color && <span aria-hidden className="size-2 rounded-full" style={{ background: on ? "currentColor" : c.color }} />}
              {c.name}
            </button>
          );
        })}
      </div>

      {!first ? (
        <p className="mt-12 text-ink-soft">Nenhum artigo para este curso ainda.</p>
      ) : (
        <>
          <Link
            href={`/blog/${first.slug}`}
            className="group mt-10 grid gap-8 rounded-3xl border border-line bg-surface/60 p-7 transition-colors hover:border-primary/60 sm:p-10 lg:grid-cols-[1.4fr_1fr] lg:items-end"
          >
            <h2 className="font-display text-4xl font-bold leading-[1.05] text-ink transition-colors group-hover:text-primary sm:text-5xl">
              {first.title}
            </h2>
            <div>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-soft">
                <Dots ids={first.courses} />
                <span className="font-semibold text-ink">{first.topic}</span>
                <time dateTime={first.date}>{first.dateLabel}</time>
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-3.5" aria-hidden /> {first.minutes} min
                </span>
              </p>
              <p className="mt-4 text-lg text-ink-soft">{first.description}</p>
              <span className="mt-6 inline-flex items-center gap-2 font-semibold text-primary">
                Ler artigo <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </span>
            </div>
          </Link>

          {rest.length > 0 && (
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {rest.map((p) => (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}`} className="group grid gap-3 py-7 sm:grid-cols-[11rem_1fr_auto] sm:items-baseline sm:gap-8">
                    <p className="flex items-center gap-3 text-sm text-ink-soft">
                      <Dots ids={p.courses} />
                      <time dateTime={p.date}>{p.dateLabel}</time>
                    </p>
                    <div>
                      <h2 className="font-display text-2xl font-bold text-ink transition-colors group-hover:text-primary sm:text-3xl">{p.title}</h2>
                      <p className="mt-2 max-w-2xl text-ink-soft">{p.description}</p>
                    </div>
                    <p className="text-sm text-ink-soft">
                      <span className="font-semibold text-ink">{p.topic}</span> · {p.minutes} min
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
