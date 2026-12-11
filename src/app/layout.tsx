import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Schibsted_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { JsonLd } from "@/components/JsonLd";
import { SiteEffects } from "@/components/motion/SiteEffects";
import { themeScript } from "@/components/theme/theme";
import { brand } from "@/config/brand";
import { site } from "@/config/site";
import "./globals.css";

// Títulos em Schibsted Grotesk: grotesca de jornal, firme e institucional. Só os pesos usados.
const display = Schibsted_Grotesk({
  variable: "--font-display-face",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

// Texto de leitura (e rótulos/números, com algarismos tabulares) em Hanken Grotesk.
const body = Hanken_Grotesk({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Preparatório para o PISM da UFJF`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  keywords: [...brand.keywords, `preparatório PISM ${site.address.city}`],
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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b2545" },
  ],
  // Sem viewportFit "cover" de propósito: com ele o Safari do iPhone estende a página por trás da própria
  // barra inferior (flutuante nas versões novas do iOS) e o dock de navegação fica embaixo dela, onde o
  // Safari captura os toques. Sem "cover", o Safari mantém a página acima das barras dele. Os paddings com
  // env(safe-area-inset-*) continuam no dock e no header e só fazem efeito se o site rodar como app (PWA).
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: o script do <head> adiciona classes ("dark", "js", "lite") antes da hidratação.
    <html
      lang="pt-BR"
      className={`${display.variable} ${body.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <JsonLd />
        {children}
        {/* Entradas ao rolar, dos cartões e rolagem suave (Lenis), num único componente leve. */}
        <SiteEffects />
        {/* Estatísticas de visita sem cookies e sem identificar a pessoa. Só existe no deploy da Vercel. */}
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
