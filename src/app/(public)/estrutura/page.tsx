import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Clock, MapPin, Navigation } from "lucide-react";
import { MapEmbed } from "@/components/MapEmbed";
import { SpaceGallery } from "@/components/SpaceGallery";
import { Button } from "@/components/ui/Button";
import { PageHeader, Section, SectionTitle } from "@/components/ui/Section";
import { isPlaceholder, spacePhotos } from "@/config/content";
import { mapsLink, site } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Estrutura e localização",
  description:
    "Conheça o espaço do Aprovação PISM no Shopping Avenida 28, no Centro de Campos dos Goytacazes, e veja como chegar.",
  path: "/estrutura",
});

export default function EstruturaPage() {
  const { address, hours } = site;
  const hoursReady = hours.some((h) => !isPlaceholder(h.value));

  return (
    <>
      <PageHeader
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
        {/* Endereço e horários em texto à esquerda (4 colunas), mapa grande à direita (8). */}
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col lg:col-span-4" data-reveal>
            <SectionTitle id="chegar">Venha conhecer</SectionTitle>
            <ul className="mt-8 divide-y divide-line border-y border-line">
              <li className="flex gap-4 py-5">
                <span className="mt-0.5 shrink-0 text-brand">
                  <MapPin className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-soft">Endereço</p>
                  <address className="mt-1 not-italic text-ink">
                    {address.street}, {address.district}
                    <br />
                    {address.reference}
                    <br />
                    {address.city} - {address.state}, {address.zip}
                  </address>
                </div>
              </li>
              <li className="flex gap-4 py-5">
                <span className="mt-0.5 shrink-0 text-brand">
                  <Clock className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-soft">Horários</p>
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
                      <span className="font-mono text-sm text-brand">[PREENCHER]</span> Horário de atendimento. Edite em{" "}
                      <code>src/config/site.ts</code>.
                    </p>
                  )}
                </div>
              </li>
            </ul>
            <div className="mt-8">
              <Button href={mapsLink()}>
                <Navigation className="size-4" aria-hidden /> Traçar rota no Google Maps
              </Button>
            </div>
          </div>
          <div className="lg:col-span-8" data-reveal style={{ "--i": 1 } as CSSProperties}>
            <MapEmbed className="h-80 sm:h-full sm:min-h-[26rem]" />
          </div>
        </div>
      </Section>
    </>
  );
}
