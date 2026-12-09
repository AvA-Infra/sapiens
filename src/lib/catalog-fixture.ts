import type { CatalogCourse } from "./catalog-shared";

/**
 * Catálogo de DEMONSTRAÇÃO: os 3 cursos de exemplo (textos em [PREENCHER]). Usado no modo demonstração
 * (lib/demo/mode) ou com CATALOG_FIXTURE=1 fora de produção. O checkout de demonstração não cobra nada.
 */
const base = {
  long_description: "[PREENCHER descrição longa: o que o aluno vai viver no curso]",
  audience: "[PREENCHER para quem é]",
  access_months: 12,
  promo_price_cents: null,
  max_installments: 12,
  thumbnail_url: null,
  teachers: [],
  status: "publicado" as const,
};

export const catalogFixture: CatalogCourse[] = [
  {
    ...base,
    id: "00000000-0000-4000-8000-000000000001",
    slug: "presencial-medicina-exemplo",
    title: "[PREENCHER nome do curso presencial]",
    kind: "presencial",
    short_description: "[PREENCHER descrição curta]",
    includes: ["[PREENCHER item incluído]", "[PREENCHER item incluído]", "[PREENCHER item incluído]"],
    schedule: "[PREENCHER dias e horários]",
    price_cents: 100000,
    seats_total: 30,
    seats_taken: 27,
    featured: true,
    approved_area: "medicina",
    faq: [{ q: "[PREENCHER pergunta]", a: "[PREENCHER resposta]" }],
  },
  {
    ...base,
    id: "00000000-0000-4000-8000-000000000002",
    slug: "online-enem-exemplo",
    title: "[PREENCHER nome do curso online]",
    kind: "online",
    short_description: "[PREENCHER descrição curta]",
    includes: ["[PREENCHER item incluído]", "[PREENCHER item incluído]"],
    schedule: null,
    price_cents: 50000,
    seats_total: null,
    seats_taken: 0,
    featured: false,
    approved_area: "saude",
    faq: [],
  },
  {
    ...base,
    id: "00000000-0000-4000-8000-000000000003",
    slug: "hibrido-exemplo",
    title: "[PREENCHER nome do curso híbrido]",
    kind: "hibrido",
    short_description: "[PREENCHER descrição curta]",
    includes: ["[PREENCHER item incluído]", "[PREENCHER item incluído]"],
    schedule: "[PREENCHER dias e horários dos encontros presenciais]",
    price_cents: 80000,
    seats_total: 20,
    seats_taken: 20,
    featured: false,
    approved_area: null,
    faq: [],
  },
];
