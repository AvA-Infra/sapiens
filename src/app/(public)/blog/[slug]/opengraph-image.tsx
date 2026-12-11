import { getPost, getPosts } from "@/lib/blog";
import { ogSize, renderOg } from "@/lib/og";

// Prévia de compartilhamento de cada artigo, com o título dele.
export const alt = "Artigo do blog do Aprovação PISM";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  return renderOg({ eyebrow: post ? `Blog · ${post.topic}` : "Blog", title: post?.title ?? "Blog do Aprovação PISM" });
}
