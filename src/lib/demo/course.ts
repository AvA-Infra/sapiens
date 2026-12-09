import type { CatalogCourse } from "@/lib/catalog-shared";
import type { CheckoutCourse } from "@/lib/demo/store";
import { effectivePrice } from "@/lib/money";

/** Só o que o checkout e as áreas de demonstração precisam do curso (vai para o navegador). */
export function toCheckoutCourse(c: CatalogCourse): CheckoutCourse {
  return {
    slug: c.slug,
    title: c.title,
    kind: c.kind,
    schedule: c.schedule,
    accessMonths: c.access_months,
    priceCents: effectivePrice(c),
    listCents: c.promo_price_cents !== null ? c.price_cents : null,
    maxInstallments: c.max_installments,
  };
}
