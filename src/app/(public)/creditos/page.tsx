import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/ui/Section";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Créditos",
  description: "Autoria e licença dos vídeos de terceiros usados nas aulas de demonstração do Aprovação PISM.",
  path: "/creditos",
});

const videos: { what: string; author: string; license: string; href: string }[] = [
  {
    what: "Mitose em células HeLa (H2B-GFP)",
    author: "Ehrlich et al., PLOS ONE (2013), via Wikimedia Commons",
    license: "CC BY 4.0",
    href: "https://commons.wikimedia.org/wiki/File:Dyskerin_Is_Required_for_Tumor_Cell_Growth_through_Mechanisms_That_Are_Independent_of_Its_Role_in_Telomerase_and_Only_Partially_Related_to_Its_Function_in_Precursor_rRNA_Processing_pone.0080805.s003.ogv",
  },
  {
    what: "Pêndulo bloqueado em câmera lenta",
    author: "MikeRun, via Wikimedia Commons",
    license: "CC BY-SA 4.0",
    href: "https://commons.wikimedia.org/wiki/File:Blocked-pendulum-slow-motion.webm",
  },
  {
    what: "Rotating Blue Marble (Terra girando)",
    author: "NASA Goddard Space Flight Center / Reto Stöckli",
    license: "Domínio público",
    href: "https://commons.wikimedia.org/wiki/File:Rotating_Blue_Marble.webm",
  },
];

export default function CreditosPage() {
  return (
    <>
      <PageHeader
        title="Créditos"
        intro="Vídeos de terceiros usados nas aulas de demonstração da plataforma, com autoria e licença."
        crumbs={[{ label: "Créditos", href: "/creditos" }]}
      />
      <Section compactTop>
        <div className="max-w-2xl">
          <section aria-labelledby="videos">
            <h2 id="videos" className="font-display text-2xl font-bold text-ink">
              Vídeos
            </h2>
            <p className="mt-2 text-ink-soft">Recortados e comprimidos para o site, sem outras alterações.</p>
            <ul className="mt-6 space-y-6">
              {videos.map((v) => (
                <li key={v.href} className="border-l-2 border-line pl-5">
                  <p className="font-semibold text-ink">{v.what}</p>
                  <p className="mt-1 text-ink-soft">{v.author}</p>
                  <p className="mt-1 text-sm">
                    <span className="text-ink-soft">{v.license} · </span>
                    <a href={v.href} className="font-semibold text-primary underline underline-offset-4" rel="noopener noreferrer" target="_blank">
                      Ver o original
                    </a>
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </Section>
    </>
  );
}
