/** Tipos e regras do catálogo que valem no servidor e no navegador (sem acesso ao banco). */
export type CourseKind = "presencial" | "online" | "hibrido";
export type CourseStatus = "rascunho" | "publicado" | "esgotado" | "encerrado";

export type CatalogCourse = {
  id: string;
  slug: string;
  title: string;
  kind: CourseKind;
  status: CourseStatus;
  short_description: string | null;
  long_description: string | null;
  audience: string | null;
  includes: string[];
  schedule: string | null;
  access_months: number | null;
  price_cents: number;
  promo_price_cents: number | null;
  max_installments: number;
  seats_total: number | null;
  seats_taken: number;
  featured: boolean;
  approved_area: "medicina" | "saude" | "outros" | null;
  faq: { q: string; a: string }[];
  thumbnail_url: string | null;
  teachers: string[];
};

export const seatsLeft = (c: Pick<CatalogCourse, "seats_total" | "seats_taken">) =>
  c.seats_total === null ? null : Math.max(0, c.seats_total - c.seats_taken);

/** Esgotado: marcado pelo admin ou sem vagas livres (contando as reservadas por pedidos em andamento). */
export const isSoldOut = (c: Pick<CatalogCourse, "status" | "seats_total" | "seats_taken">) =>
  c.status === "esgotado" || seatsLeft(c) === 0;

export const kindLabel: Record<CourseKind, string> = { presencial: "Presencial", online: "Online", hibrido: "Híbrido" };

/** Mostra o aviso de vagas só quando são poucas (presencial/híbrido). */
export const FEW_SEATS = 5;
