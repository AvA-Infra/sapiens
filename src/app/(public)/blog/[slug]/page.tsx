import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight, Clock, MessageCircle } from "lucide-react";
import { ArticleJsonLd } from "@/components/JsonLd";
import { Button } from "@/components/ui/Button";
import { Breadcrumb } from "@/components/ui/Section";
import { whatsappLink } from "@/config/site";
import { formatDate, getPost, getPosts } from "@/lib/blog";

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      locale: "pt_BR",
      url: `/blog/${post.slug}`,
      title: post.title,
      description: post.description,
      publishedTime: post.date,
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.description },
  };
}

/**
 * O endereço (slug) é lido dentro do <Suspense>: assim a moldura da página é a mesma para todos os
 * artigos e a navegação a partir do blog é instantânea, com o texto entrando logo em seguida.
 */
export default function PostPage({ params }: PageProps<"/blog/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="container-site max-w-3xl pb-24 pt-12" aria-busy="true">
          <div className="h-5 w-32 rounded-full bg-sky-100" />
          <div className="mt-8 h-14 w-full rounded-xl bg-sky-100" />
          <div className="mt-3 h-14 w-2/3 rounded-xl bg-sky-100" />
          <div className="mt-8 h-5 w-full rounded-full bg-sky-50" />
          <div className="mt-3 h-5 w-5/6 rounded-full bg-sky-50" />
        </div>
      }
    >
      <PostContent params={params} />
    </Suspense>
  );
}

async function PostContent({ params }: { params: PageProps<"/blog/[slug]">["params"] }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const others = getPosts().filter((p) => p.slug !== post.slug).slice(0, 2);
  const path = `/blog/${post.slug}`;

  return (
    <article>
      <ArticleJsonLd title={post.title} description={post.description} path={path} date={post.date} />

      {/* Barra de progresso de leitura: animação ligada à rolagem, em CSS puro */}
      <div aria-hidden className="read-progress fixed inset-x-0 top-0 z-[55] h-0.5 bg-gradient-to-r from-sky-500 to-sky-400" />

      <header className="relative isolate overflow-hidden border-b border-line">
        <div aria-hidden className="bg-grid absolute inset-0 -z-10" />
        <div aria-hidden className="glow absolute -top-40 right-[-10%] -z-10 h-[26rem] w-[38rem] opacity-60" />
        <div className="container-site max-w-4xl pb-12 pt-8 sm:pb-16 sm:pt-10">
          <Breadcrumb items={[{ label: "Blog", href: "/blog" }, { label: post.title, href: path }]} />
          <p className="rise mt-10 inline-flex items-center gap-3 font-mono text-xs uppercase tracking-wider text-ink-soft sm:mt-14">
            <span className="rounded-full bg-sky-100 px-2.5 py-1 text-sky-600">{post.topic}</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3" aria-hidden /> {post.minutes} min de leitura
            </span>
          </p>
          <h1 className="rise mt-5 text-display text-navy-900 [font-size:clamp(2.6rem,6.5vw,5rem)]" style={{ "--d": "60ms" } as CSSProperties}>
            {post.title}
          </h1>
          <p className="rise mt-6 max-w-2xl text-lead text-ink-soft" style={{ "--d": "120ms" } as CSSProperties}>
            {post.description}
          </p>
          <p className="rise mt-8 flex items-center gap-3 border-t border-line pt-5 text-sm text-ink-soft" style={{ "--d": "180ms" } as CSSProperties}>
            <span className="grid size-8 place-items-center rounded-full bg-accent font-mono text-[0.65rem] text-accent-fg" aria-hidden>
              S
            </span>
            <span>
              Equipe Sapiens · <time dateTime={post.date}>{formatDate(post.date)}</time>
            </span>
          </p>
        </div>
      </header>

      <div className="container-site max-w-4xl py-12 sm:py-16">
        <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />

        <aside className="card relative mt-16 overflow-hidden p-7 sm:p-9">
          <div aria-hidden className="glow absolute -right-24 -top-24 h-64 w-96 opacity-60" />
          <p className="relative text-eyebrow text-sky-600">Sapiens Biomédicas</p>
          <p className="relative mt-3 font-display text-4xl font-bold text-navy-900">Quer estudar com a gente?</p>
          <p className="relative mt-2 max-w-md text-ink-soft">
            A Sapiens fica no Shopping Avenida 28, no Centro de Campos. Chame no WhatsApp e a gente explica as turmas.
          </p>
          <Button href={whatsappLink(`Olá! Li o artigo "${post.title}" no site da Sapiens e quero saber mais sobre o curso.`)} className="relative mt-6">
            <MessageCircle className="size-5" aria-hidden /> Falar no WhatsApp
          </Button>
        </aside>

        {others.length > 0 && (
          <nav aria-label="Outros artigos" className="mt-14">
            <h2 className="text-3xl font-bold text-navy-900">Continue lendo</h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
              {others.map((p) => (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}`} className="card spotlight lift group flex h-full flex-col p-6">
                    <p className="font-display text-2xl font-semibold text-navy-900 transition-colors group-hover:text-sky-600">{p.title}</p>
                    <p className="mt-2 text-ink-soft">{p.description}</p>
                    <span className="mt-auto inline-flex items-center gap-2 pt-4 text-sm font-semibold text-sky-600">
                      Ler artigo <ArrowRight className="nudge size-4" aria-hidden />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </article>
  );
}
