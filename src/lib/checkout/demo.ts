import "server-only";
import { getCatalogCourse, type CatalogCourse } from "@/lib/catalog";
import { effectivePrice } from "@/lib/money";

export type DemoMethod = "pix" | "cartao" | "boleto";

/** Lê o "pedido" do protótipo da URL. O valor é sempre recalculado no servidor a partir do curso. */
export async function readDemoOrder(
  slug: string,
  sp: { metodo?: string; parcelas?: string },
): Promise<{ course: CatalogCourse; method: DemoMethod; installments: number; amount: number } | null> {
  const course = await getCatalogCourse(slug);
  if (!course) return null;
  const method: DemoMethod = sp.metodo === "cartao" || sp.metodo === "boleto" ? sp.metodo : "pix";
  const n = Number.parseInt(sp.parcelas ?? "1", 10);
  const installments = method === "cartao" && Number.isFinite(n) ? Math.min(Math.max(n, 1), course.max_installments) : 1;
  return { course, method, installments, amount: effectivePrice(course) };
}

export const demoQuery = (o: { method: DemoMethod; installments: number }) => `metodo=${o.method}&parcelas=${o.installments}`;
