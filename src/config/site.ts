import { brand, whatsappMessages } from "./brand";

/**
 * Configuração central do site: contato, endereço, horários e números.
 * Nome, slogan e cores da marca ficam em src/config/brand.ts.
 * Tudo marcado com [PREENCHER] precisa ser informado pela escola; [DECIDIR] é decisão dos donos.
 * Nada aqui é inventado.
 */
// Endereço do site: o domínio definitivo (NEXT_PUBLIC_SITE_URL); num preview da Vercel, o endereço da branch
// (assim o link de ativação mandado pelo WhatsApp abre o próprio preview); senão o de produção; senão o local.
const vercelHost =
  process.env.VERCEL_ENV === "preview"
    ? (process.env.VERCEL_BRANCH_URL ?? process.env.VERCEL_URL)
    : (process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL);
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? (vercelHost ? `https://${vercelHost}` : "http://localhost:3000");

export const site = {
  name: brand.name,
  // Fixo de propósito: new Date() quebra a pré-renderização (Cache Components). Atualize a cada ano.
  copyrightYear: 2026,
  shortName: brand.shortName,
  description: brand.description,
  // [PREENCHER] trocar pelo domínio definitivo antes de publicar
  url: siteUrl,
  // O Google só pode indexar o domínio definitivo. Enquanto NEXT_PUBLIC_SITE_URL não for definido
  // (endereço provisório *.vercel.app ou localhost), o site inteiro fica com noindex.
  indexable: Boolean(process.env.NEXT_PUBLIC_SITE_URL) && !siteUrl.includes("localhost"),

  contact: {
    phoneDisplay: "(22) 99792-5771",
    whatsappNumber: "5522997925771",
    // [DECIDIR] Instagram do Sapiens: manter ou trocar pelo do Aprovação PISM.
    instagram: "https://www.instagram.com/sapiensvestibulares/",
    // [PREENCHER] e-mail oficial da escola
    email: "[PREENCHER]",
  },

  // [DECIDIR] Endereço do Sapiens, em Campos dos Goytacazes. Confirme se é o mesmo do Aprovação PISM.
  address: {
    street: "Av. Vinte e Oito de Março, 574",
    district: "Centro",
    city: "Campos dos Goytacazes",
    state: "RJ",
    zip: "28020-740",
    reference: "Dentro do Shopping Avenida 28",
  },

  // [PREENCHER] horários reais. Não publicar até serem informados.
  hours: [{ label: "[PREENCHER]", value: "[PREENCHER]" }],

  // Avaliação informada pela escola (Google)
  googleRating: 5.0,

  // [PREENCHER] anos de curso. Os totais de aprovações vêm de src/config/approved-data.ts (Instagram).
  stats: {
    yearsOfCourse: null as number | null,
  },
} as const;

export function whatsappLink(message: string = whatsappMessages.default) {
  return `https://wa.me/${site.contact.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/** Link de WhatsApp para qualquer número (aluno, responsável). Aceita o número com ou sem máscara. */
export function whatsappTo(phone: string, message: string) {
  let digits = phone.replace(/\D/g, "");
  if (digits.length === 10 || digits.length === 11) digits = `55${digits}`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function mapsLink() {
  const { street, district, city, state } = site.address;
  const q = encodeURIComponent(`${street}, ${district}, ${city} - ${state}`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}
