"use client";

import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";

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

/** Lista do blog: o artigo mais recente em destaque e os outros em lista. */
export function BlogBrowser({ posts }: { posts: PostCard[] }) {
  const [first, ...rest] = posts;

  return (
    <div>
      {!first ? (
        <p className="mt-12 text-ink-soft">Nenhum artigo publicado ainda.</p>
      ) : (
        <>
          <Link
            href={`/blog/${first.slug}`}
            className="group mt-10 grid gap-8 rounded-card border border-line bg-surface/60 p-7 transition-colors hover:border-primary/60 sm:p-10 lg:grid-cols-[1.4fr_1fr] lg:items-end"
          >
            <h2 className="font-display text-4xl font-bold leading-[1.05] text-ink transition-colors group-hover:text-primary sm:text-5xl">
              {first.title}
            </h2>
            <div>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-soft">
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
