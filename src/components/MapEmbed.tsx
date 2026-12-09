"use client";

import { useState } from "react";
import { MapPin, Navigation } from "lucide-react";
import { mapsLink, site } from "@/config/site";
import { useConsent } from "@/lib/consent";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";

/**
 * Mapa do Google. Só carrega o iframe (que pode definir cookies do Google) quando a pessoa
 * permitiu conteúdos de terceiros no aviso de cookies ou clicou em "Carregar mapa".
 * Antes disso mostra o endereço e um link direto para o Google Maps.
 */
export function MapEmbed({ className }: { className?: string }) {
  const consent = useConsent();
  const [clicked, setClicked] = useState(false);
  const { address } = site;
  const box = cn("w-full overflow-hidden rounded-card border border-line shadow-card", className);

  if (consent === "all" || clicked) {
    return (
      <iframe
        title={`Mapa: Sapiens Biomédicas, ${address.street}, ${address.city}`}
        src={`https://maps.google.com/maps?q=${encodeURIComponent(`${address.street}, ${address.city} - ${address.state}`)}&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className={box}
      />
    );
  }

  return (
    <div className={cn(box, "relative grid place-items-center bg-surface p-6 text-center")}>
      <div aria-hidden className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]" />
      <div className="relative">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-primary text-on-primary shadow-glow">
          <MapPin className="size-6" aria-hidden />
        </span>
        <p className="mt-5 font-display text-3xl font-bold text-navy-900">{address.reference}</p>
        <p className="mt-1 text-ink-soft">
          {address.street}, {address.district}, {address.city} - {address.state}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Button size="sm" onClick={() => setClicked(true)}>
            Carregar mapa
          </Button>
          <Button size="sm" variant="secondary" href={mapsLink()}>
            <Navigation className="size-4" aria-hidden /> Abrir no Google Maps
          </Button>
        </div>
        <p className="mt-4 text-sm text-ink-soft">O mapa é um conteúdo do Google e pode usar cookies próprios.</p>
      </div>
    </div>
  );
}
