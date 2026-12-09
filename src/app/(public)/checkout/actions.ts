"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { isValidCpf, normalizePhone, onlyDigits } from "@/lib/br";
import { getCatalogCourse, isSoldOut } from "@/lib/catalog";
import { checkoutMessages } from "@/lib/checkout/errors";

/**
 * Checkout do PROTÓTIPO: valida o formulário como a versão real faria e segue para a tela de pagamento
 * simulado. Não cria pedido, não salva dados e não fala com nenhum gateway.
 */

export type CheckoutState = {
  error?: string;
  fieldErrors?: Partial<Record<"phone" | "cpf" | "method" | "installments" | "terms" | "coupon", string>>;
};

export const termsVersion = async () => process.env.TERMS_VERSION || "2026-12";

const schema = z
  .object({
    slug: z.string().regex(/^[a-z0-9-]{1,80}$/),
    method: z.enum(["pix", "cartao", "boleto"], { message: "Escolha a forma de pagamento." }),
    installments: z.coerce.number().int().min(1).max(12),
    phone: z.string().transform((v, ctx) => {
      const p = normalizePhone(v);
      if (!p) ctx.addIssue({ code: "custom", message: "Informe o WhatsApp com DDD." });
      return p ?? "";
    }),
    cpf: z.string().transform((v) => onlyDigits(v)),
    terms: z.literal("on", { message: "Para continuar, aceite os termos e o contrato." }),
  })
  .superRefine((d, ctx) => {
    if (d.cpf && !isValidCpf(d.cpf)) ctx.addIssue({ code: "custom", path: ["cpf"], message: "CPF inválido." });
    if (d.method === "boleto" && !d.cpf) ctx.addIssue({ code: "custom", path: ["cpf"], message: "O boleto exige CPF." });
  });

export async function startCheckoutAction(_prev: CheckoutState, fd: FormData): Promise<CheckoutState> {
  const parsed = schema.safeParse({
    slug: fd.get("slug"),
    method: fd.get("method"),
    installments: fd.get("installments") || 1,
    phone: fd.get("phone") ?? "",
    cpf: fd.get("cpf") ?? "",
    terms: fd.get("terms"),
  });
  if (!parsed.success) {
    const fieldErrors: CheckoutState["fieldErrors"] = {};
    for (const i of parsed.error.issues) {
      const k = String(i.path[0]) as keyof NonNullable<CheckoutState["fieldErrors"]>;
      fieldErrors[k] ??= i.message;
    }
    return { fieldErrors, error: "Confira os campos destacados." };
  }
  const d = parsed.data;
  const course = await getCatalogCourse(d.slug);
  if (!course) return { error: checkoutMessages.CURSO_INDISPONIVEL };
  if (isSoldOut(course)) return { error: checkoutMessages.ESGOTADO };
  const n = d.method === "cartao" ? Math.min(d.installments, course.max_installments) : 1;
  redirect(`/checkout/pagamento/${course.slug}?metodo=${d.method}&parcelas=${n}`);
}

export type Quote = { list_cents: number; discount_cents: number; amount_cents: number; coupon?: string | null; error?: string };

/** No protótipo não há cupons cadastrados: o campo aparece, mas qualquer código é recusado com aviso. */
export async function quoteAction(...args: [courseId: string, coupon: string]): Promise<Quote | { error: string }> {
  void args;
  return { error: "Os cupons entram na versão final. Neste protótipo, nenhum desconto é aplicado." };
}
