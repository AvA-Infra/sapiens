import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Clock, MapPin, Navigation } from "lucide-react";
import { MapEmbed } from "@/components/MapEmbed";
import { SpaceGallery } from "@/components/SpaceGallery";
import { Button } from "@/components/ui/Button";
import { PageHeader, Section, SectionHeader } from "@/components/ui/Section";
import { isPlaceholder, spacePhotos } from "@/config/content";
import { mapsLink, site } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Estrutura e localização",
  description:
    "Conheça o espaço da Sapiens no Shopping Avenida 28, no Centro de Campos dos Goytacazes, e veja como chegar.",
  path: "/estrutura",
});

export default function EstruturaPage() {
  const { address, hours } = site;
  const hoursReady = hours.some((h) => !isPlaceholder(h.value));

  return (
    <>
      <PageHeader
        eyebrow="Estrutura"
        title="O espaço onde você vai estudar."
        intro="Dentro do Shopping Avenida 28, no Centro de Campos."
        crumbs={[{ label: "Estrutura", href: "/estrutura" }]}
      />

      <Section labelledBy="fotos" compactTop>
        <h2 id="fotos" className="sr-only">
          Fotos do espaço
        </h2>
        <SpaceGallery photos={spacePhotos} />
      </Section>

      <Section tone="soft" labelledBy="chegar">
        <SectionHeader id="chegar" eyebrow="Como chegar" title="Venha conhecer" className="mb-12" />
        <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
          <div className="card flex flex-col p-7 sm:p-8" data-reveal>
            <ul className="space-y-7">
              <li className="flex gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-control border border-line bg-sky-50 text-sky-600">
                  <MapPin className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-ink-soft">Endereço</p>
                  <address className="mt-1 not-italic text-ink">
                    {address.street}, {address.district}
                    <br />
                    {address.reference}
                    <br />
                    {address.city} - {address.state}, {address.zip}
                  </address>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-control border border-line bg-sky-50 text-sky-600">
                  <Clock className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-ink-soft">Horários</p>
                  {hoursReady ? (
                    <ul className="mt-1 text-ink">
                      {hours.map((h) => (
                        <li key={h.label}>
                          {h.label}: {h.value}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-ink-soft">
                      <span className="font-mono text-sm text-sky-600">[PREENCHER]</span> Horário de atendimento. Edite em{" "}
                      <code>src/config/site.ts</code>.
                    </p>
                  )}
                </div>
              </li>
            </ul>
            <div className="mt-10 lg:mt-auto lg:pt-10">
              <Button href={mapsLink()}>
                <Navigation className="size-4" aria-hidden /> Traçar rota no Google Maps
              </Button>
            </div>
          </div>
          <div data-reveal style={{ "--i": 1 } as CSSProperties}>
            <MapEmbed className="h-80 sm:h-full sm:min-h-[26rem]" />
          </div>
        </div>
      </Section>
    </>
  );
}
