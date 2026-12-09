import { onlyDigits } from "@/lib/br";

/** Máscaras e validações dos campos do checkout de demonstração. */

export const formatCard = (s: string) =>
  onlyDigits(s)
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");

export const formatExpiry = (s: string) => {
  const d = onlyDigits(s).slice(0, 4);
  return d.length <= 2 ? d : `${d.slice(0, 2)}/${d.slice(2)}`;
};

export const formatCep = (s: string) => {
  const d = onlyDigits(s).slice(0, 8);
  return d.length <= 5 ? d : `${d.slice(0, 5)}-${d.slice(5)}`;
};

export const formatDate = (s: string) => {
  const d = onlyDigits(s).slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
};

/** Data dd/mm/aaaa válida, no passado e com idade plausível (8 a 100 anos). */
export function isValidBirth(s: string): boolean {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s);
  if (!m) return false;
  const [day, month, year] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const d = new Date(year, month - 1, day);
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) return false;
  const age = (Date.now() - d.getTime()) / (365.25 * 86_400_000);
  return age >= 8 && age <= 100;
}

/** Validade MM/AA ainda não vencida. */
export function isValidExpiry(s: string): boolean {
  const m = /^(\d{2})\/(\d{2})$/.exec(s);
  if (!m) return false;
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
}

export const isValidEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());

export const fullName = (s: string) => s.trim().split(/\s+/).filter(Boolean).length >= 2;

export const dateTimeBR = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })
    : "-";

export const dateBR = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("pt-BR") : "-");

export const methodLabel = { pix: "Pix", cartao: "Cartão de crédito", boleto: "Boleto" } as const;

export const statusLabel = {
  pendente: "Aguardando pagamento",
  pago: "Pago",
  recusado: "Recusado",
  expirado: "Expirado",
} as const;

export const statusTone = {
  pendente: "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-400/40 dark:bg-amber-950/40 dark:text-amber-200",
  pago: "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-400/40 dark:bg-emerald-950/40 dark:text-emerald-200",
  recusado: "border-red-300 bg-red-50 text-red-800 dark:border-red-400/40 dark:bg-red-950/40 dark:text-red-200",
  expirado: "border-line-strong bg-soft text-ink-soft",
} as const;
