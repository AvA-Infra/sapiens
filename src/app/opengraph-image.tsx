import { ogSize, renderOg } from "@/lib/og";

// Prévia de compartilhamento do site inteiro (as páginas herdam). Gerada no build com next/og.
export const alt = "Aprovação PISM: preparatório para o PISM da UFJF.";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOg({ eyebrow: "Preparatório para o PISM da UFJF", title: "Sua vaga na UFJF começa no PISM." });
}
