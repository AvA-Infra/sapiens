import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight, Clock } from "lucide-react";
import { PageHeader, Pending, Section } from "@/components/ui/Section";
import { formatDate, getPosts } from "@/lib/blog";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Blog",
  description:
    "Artigos da Sapiens sobre ENEM, redação e preparação para Medicina: como a prova funciona e como organizar os estudos.",
  path: "/blog",
});

function Meta({ topic, date, minutes }: { topic: string; date: string; minutes: number }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-wider text-ink-soft">
      <span className="rounded-full bg-sky-100 px-2.5 py-1 text-sky-600">{topic}</span>
      <time dateTime={date}>{formatDate(date)}</time>
      <span className="inline-flex items-center gap-1">
        <Clock className="size-3" aria-hidden /> {minutes} min
      </span>
    </p>
  );
}

export default function BlogPage() {
  const posts = getPosts();
  const [first, ...rest] = posts;

  return (
    <>
      <PageHeader
        eyebrow="Blog"
        title="Para estudar sabendo como a prova funciona."
        intro="Guias diretos sobre ENEM, redação e a rotina de quem quer Medicina."
        crumbs={[{ label: "Blog", href: "/blog" }]}
      />
      <Section compactTop>
        {!first ? (
          <Pending>
            Nenhum artigo publicado. Crie um arquivo <code>.md</code> em <code>content/blog</code> (veja o LEIA-ME da pasta).
          </Pending>
        ) : (
          <>
            <Link
              href={`/blog/${first.slug}`}
              data-reveal
              className="card spotlight lift group relative grid gap-8 overflow-hidden p-7 sm:p-10 lg:grid-cols-[1.4fr_1fr] lg:items-end"
            >
              <div aria-hidden className="glow absolute -right-32 -top-32 h-80 w-[32rem] opacity-60" />
              <div className="relative">
                <p className="mb-5 text-eyebrow text-sky-600">Em destaque</p>
                <h2 className="text-4xl font-bold text-navy-900 transition-colors group-hover:text-sky-600 sm:text-6xl">
                  {first.title}
                </h2>
              </div>
              <div className="relative">
                <Meta topic={first.topic} date={first.date} minutes={first.minutes} />
                <p className="mt-4 text-lg text-ink-soft">{first.description}</p>
                <span className="mt-6 inline-flex items-center gap-2 font-semibold text-sky-600">
                  <span className="link-underline">Ler artigo</span>
                  <ArrowRight className="nudge size-4" aria-hidden />
                </span>
              </div>
            </Link>

            {rest.length > 0 && (
              <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {rest.map((p, i) => (
                  <li key={p.slug} data-reveal style={{ "--i": i % 3 } as CSSProperties}>
                    <Link href={`/blog/${p.slug}`} className="card spotlight lift group flex h-full flex-col p-7">
                      <Meta topic={p.topic} date={p.date} minutes={p.minutes} />
                      <h2 className="mt-5 text-3xl font-bold text-navy-900 transition-colors group-hover:text-sky-600">{p.title}</h2>
                      <p className="mt-3 text-ink-soft">{p.description}</p>
                      <span className="mt-auto inline-flex items-center gap-2 pt-6 font-semibold text-sky-600">
                        <span className="link-underline">Ler artigo</span>
                        <ArrowRight className="nudge size-4" aria-hidden />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </Section>
    </>
  );
}
