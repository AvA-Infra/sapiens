import type { Metadata } from "next";
import { BlogBrowser } from "@/components/blog/BlogBrowser";
import { PageHeader, Pending, Section } from "@/components/ui/Section";
import { formatDate, getPosts } from "@/lib/blog";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Blog",
  description:
    "Artigos do Aprovação PISM sobre o PISM da UFJF, redação e organização dos estudos: como a prova funciona e como se preparar para cada módulo.",
  path: "/blog",
});

export default function BlogPage() {
  const posts = getPosts().map((p) => ({
    slug: p.slug,
    title: p.title,
    description: p.description,
    date: p.date,
    dateLabel: formatDate(p.date),
    topic: p.topic,
    minutes: p.minutes,
    courses: p.courses,
  }));

  return (
    <>
      <PageHeader
        title="Para estudar sabendo como a prova funciona."
        intro="Guias diretos sobre o PISM, redação e a rotina de estudo de cada módulo."
        crumbs={[{ label: "Blog", href: "/blog" }]}
      />
      <Section compactTop>
        {posts.length === 0 ? (
          <Pending>
            Nenhum artigo publicado. Crie um arquivo <code>.md</code> em <code>content/blog</code> (veja o LEIA-ME da pasta).
          </Pending>
        ) : (
          <BlogBrowser posts={posts} />
        )}
      </Section>
    </>
  );
}
