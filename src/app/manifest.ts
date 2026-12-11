import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";
import { site } from "@/config/site";

/**
 * PWA: "Adicionar à tela inicial" abre direto na área do aluno, em tela cheia, com o ícone da marca.
 * Ícones gerados em src/app/icon.tsx e apple-icon.tsx (o símbolo de src/components/brand/Logo.tsx).
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.shortName,
    description: site.description,
    lang: "pt-BR",
    id: "/aluno",
    start_url: "/aluno?origem=app",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: brand.colors.deep,
    categories: ["education"],
    icons: [
      { src: "/marca/simbolo.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icone/192", sizes: "192x192", type: "image/png" },
      { src: "/icone/512", sizes: "512x512", type: "image/png" },
      { src: "/icone/512-maskable", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Questões", url: "/aluno/questoes" },
      { name: "Simulados", url: "/aluno/simulados" },
      { name: "Agenda", url: "/aluno/agenda" },
    ],
  };
}
