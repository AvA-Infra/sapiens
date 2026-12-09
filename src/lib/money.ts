/** Dinheiro sempre em centavos (inteiros) no código e no banco; só vira "R$" na tela. */
const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export const formatBRL = (cents: number) => brl.format(cents / 100);

/** Valor de cada parcela (arredondado para cima, como nos gateways). */
export const installmentValue = (cents: number, n: number) => Math.ceil(cents / Math.max(1, n));

export const installmentLabel = (cents: number, n: number) =>
  n <= 1 ? formatBRL(cents) : `${n}x de ${formatBRL(installmentValue(cents, n))}`;

/** Preço que vale hoje (promocional, se houver). */
export const effectivePrice = (c: { price_cents: number; promo_price_cents: number | null }) =>
  c.promo_price_cents ?? c.price_cents;

/** "R$ 1.200,00" ou "1200" ou "1.200,50" → centavos. Devolve null se não for um valor válido. */
export function parseBRL(input: string): number | null {
  const clean = input.replace(/[R$\s]/g, "");
  if (!clean) return null;
  const normalized = clean.includes(",") ? clean.replace(/\./g, "").replace(",", ".") : clean;
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
  return Math.round(Number(normalized) * 100);
}
