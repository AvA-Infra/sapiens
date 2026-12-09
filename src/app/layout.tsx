import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Figtree, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { JsonLd } from "@/components/JsonLd";
import { SiteEffects } from "@/components/motion/SiteEffects";
import { themeScript } from "@/components/theme/theme";
import { site } from "@/config/site";
import "./globals.css";

// Títulos em Barlow Condensed: grotesca estreita, na mesma linha do "SAPIENS" da logo oficial.
// O peso 800 é o dos títulos gigantes (hero e cabeçalhos de página). Só os pesos usados, para baixar menos arquivos.
const display = Barlow_Condensed({
  variable: "--font-display-face",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

// Texto de leitura em Figtree.
const body = Figtree({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

// Rótulos técnicos (ano, faculdade, rótulos de seção): mono discreta para o ar "preciso".
// Sem preload: aparece só em rótulos pequenos, então não disputa a banda com o título (LCP) no 4G.
const mono = Geist_Mono({
  variable: "--font-mono-face",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Preparatório em Campos dos Goytacazes`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "pré-vestibular Campos dos Goytacazes",
    "curso preparatório Medicina Campos",
    "cursinho ENEM Campos dos Goytacazes",
    "Sapiens Biomédicas",
    "curso de Biomédicas",
  ],
  alternates: { canonical: "/" },
  formatDetection: { telephone: false },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: site.name,
    url: "/",
  },
  // Prévia grande ao compartilhar (WhatsApp, LinkedIn, X). A imagem é gerada em src/app/opengraph-image.tsx.
  twitter: { card: "summary_large_image" },
  robots: site.indexable
    ? { index: true, follow: true, googleBot: { "max-image-preview": "large", "max-snippet": -1 } }
    : { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: o script do <head> adiciona classes ("dark", "js", "lite") antes da hidratação.
    <html
      lang="pt-BR"
      className={`${display.variable} ${body.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <JsonLd />
        {children}
        {/* Entradas ao rolar, spotlight dos cartões e rolagem suave (Lenis), num único componente leve. */}
        <SiteEffects />
        {/* Estatísticas de visita sem cookies e sem identificar a pessoa. Só existe no deploy da Vercel. */}
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
