import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { site } from "@/config/site";

// A imagem do app/opengraph-image.tsx só é herdada por quem não define openGraph; aqui ela vai explícita.
const ogImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${brand.name}: ${brand.slogan}`,
};

/**
 * Metadados de uma página pública: título, descrição, endereço canônico e a prévia de compartilhamento
 * (Open Graph / X) com o mesmo título e descrição. O metadata do Next é mesclado de forma rasa:
 * sem isto, cada página herdaria o openGraph do layout inteiro (com o título da home).
 * A imagem vem de src/app/opengraph-image.tsx (gerada com next/og).
 */
export function pageMetadata({
  title,
  description,
  path,
  noindex = false,
}: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "pt_BR",
      siteName: site.name,
      url: path,
      title: `${title} | ${site.name}`,
      description,
      images: [ogImage],
    },
    twitter: { card: "summary_large_image", title: `${title} | ${site.name}`, description, images: [ogImage] },
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
  };
}
