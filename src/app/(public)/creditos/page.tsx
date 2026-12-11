import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/ui/Section";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Créditos das imagens",
  description: "Autoria e licença das fotografias e vídeos usados no site do Aprovação PISM.",
  path: "/creditos",
});

const photos: { file: string; what: string; author: string }[] = [
  { file: "celulas-fluorescencia.jpg", what: "Células em microscopia de fluorescência", author: "National Cancer Institute" },
  { file: "laboratorio-microscopio.jpg", what: "Pesquisadora ao microscópio", author: "National Cancer Institute" },
  { file: "microscopio.jpg", what: "Microscópio", author: "Logan Gutierrez" },
  { file: "dna.jpg", what: "Modelo de DNA", author: "Brecht Corbeel" },
  { file: "coracao-modelo.jpg", what: "Modelo anatômico de coração", author: "jesse orrico" },
  { file: "quadro-formulas.jpg", what: "Quadro com fórmulas", author: "Vitaly Gariev" },
  { file: "quimica.jpg", what: "Aula de Química", author: "Vitaly Gariev" },
  { file: "compasso.jpg", what: "Compasso e desenho técnico", author: "Hitesh Savaliya" },
  { file: "equilibrio.jpg", what: "Esferas em equilíbrio", author: "Myles Bloomfield" },
  { file: "quadro-matematica.jpg", what: "Quadro de Matemática", author: "Erwan Hesry" },
  { file: "mapa-mundi.jpg", what: "Mapa-múndi antigo", author: "Smithsonian" },
  { file: "mapa-cidade.jpg", what: "Mapa antigo de cidade", author: "The Cleveland Museum of Art" },
  { file: "busto.jpg", what: "Busto clássico", author: "Evan Lee" },
  { file: "livros.jpg", what: "Livros", author: "Tom Hermans" },
  { file: "redacao.jpg", what: "Escrita à mão", author: "lilartsy" },
  { file: "estudo-noite.jpg", what: "Estudo à noite", author: "Карина Низаметдинова" },
  { file: "caderno-vela.jpg", what: "Caderno à luz de vela", author: "Yen Vu" },
];

const videos: { what: string; author: string; license: string; href: string }[] = [
  {
    what: "Mitose em células HeLa (H2B-GFP), usado em Biomédicas",
    author: "Ehrlich et al., PLOS ONE (2013), via Wikimedia Commons",
    license: "CC BY 4.0",
    href: "https://commons.wikimedia.org/wiki/File:Dyskerin_Is_Required_for_Tumor_Cell_Growth_through_Mechanisms_That_Are_Independent_of_Its_Role_in_Telomerase_and_Only_Partially_Related_to_Its_Function_in_Precursor_rRNA_Processing_pone.0080805.s003.ogv",
  },
  {
    what: "Pêndulo bloqueado em câmera lenta, usado em Exatas",
    author: "MikeRun, via Wikimedia Commons",
    license: "CC BY-SA 4.0",
    href: "https://commons.wikimedia.org/wiki/File:Blocked-pendulum-slow-motion.webm",
  },
  {
    what: "Rotating Blue Marble (Terra girando), usado em Humanas",
    author: "NASA Goddard Space Flight Center / Reto Stöckli",
    license: "Domínio público",
    href: "https://commons.wikimedia.org/wiki/File:Rotating_Blue_Marble.webm",
  },
];

export default function CreditosPage() {
  return (
    <>
      <PageHeader
        title="Créditos das imagens"
        intro="Fotos e vídeos de terceiros usados no site, com autoria e licença. Os vídeos das aulas são exemplos do protótipo."
        crumbs={[{ label: "Créditos", href: "/creditos" }]}
      />
      <Section compactTop>
        <div className="grid gap-14 lg:grid-cols-2">
          <section aria-labelledby="fotos">
            <h2 id="fotos" className="font-display text-2xl font-bold text-ink">
              Fotografias
            </h2>
            <p className="mt-2 text-ink-soft">
              Todas via{" "}
              <a href="https://unsplash.com" className="font-semibold text-primary underline underline-offset-4" rel="noopener noreferrer" target="_blank">
                Unsplash
              </a>
              , sob a{" "}
              <a href="https://unsplash.com/license" className="font-semibold text-primary underline underline-offset-4" rel="noopener noreferrer" target="_blank">
                Licença Unsplash
              </a>
              .
            </p>
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {photos.map((p) => (
                <li key={p.file} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-3">
                  <span className="text-ink">{p.what}</span>
                  <span className="text-ink-soft">{p.author}</span>
                </li>
              ))}
            </ul>
          </section>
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
