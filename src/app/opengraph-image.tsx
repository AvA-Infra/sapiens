import { ogSize, renderOg } from "@/lib/og";

// Prévia de compartilhamento do site inteiro (as páginas herdam). Gerada no build com next/og.
export const alt = "SAPIENS Biomédicas: a vaga na área da saúde começa em Campos. Preparatório para Medicina, saúde e ENEM.";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOg({ eyebrow: "Preparatório para Medicina, saúde e ENEM", title: "A vaga na área da saúde começa em Campos." });
}
