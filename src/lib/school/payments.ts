"use client";

import { onlyDigits } from "@/lib/br";
import type { Course, Plan } from "@/config/courses";
import { testCardResult } from "@/lib/payments/mock";
import { planTotal } from "./catalog";
import { confirmPayment, startEnrollment, type Enrollment, type Payment, type PayMethod } from "./store";

/**
 * CHECKOUT DA MATRÍCULA.
 *
 * O site só conversa com esta interface. Hoje ela é atendida pelo `checkoutDemo`, que simula a cobrança no
 * navegador (nada é cobrado nem enviado). Para ligar um gateway de verdade:
 *  1. implemente `PaymentProvider` (src/lib/payments/types.ts) para o Mercado Pago ou o Stripe;
 *  2. crie um `checkoutReal` aqui que chama uma rota do servidor (ex.: POST /api/matricula), que cria a
 *     matrícula pendente no Supabase e devolve o Pix (copia e cola) ou a URL/sessão do cartão;
 *  3. o webhook (src/app/api/webhooks/payment/route.ts) marca o pagamento como pago e ativa a matrícula;
 *  4. troque `checkout` no fim deste arquivo.
 * Os dados do cartão nunca passam pelo nosso servidor no modo real: vão direto para o gateway (tokenização).
 */

export type PixCharge = { code: string; expiresAt: string; amountCents: number };

export type PayResult =
  | { ok: true; payment: Payment; enrollment: Enrollment }
  | { ok: false; reason: string };

export interface MatriculaCheckout {
  /** Cria (ou retoma) a matrícula pendente para o curso e o plano escolhidos. */
  iniciar(userId: string, course: Course, plan: Plan): Promise<Enrollment>;
  /** Gera a cobrança Pix (QR + copia e cola). */
  gerarPix(enrollment: Enrollment, amountCents: number): Promise<PixCharge>;
  /** Consulta o Pix. Na demonstração, "Já paguei" confirma. */
  confirmarPix(userId: string, enrollment: Enrollment, plan: Plan, amountCents: number): Promise<PayResult>;
  /** Cobra no cartão. Na demonstração, aceita só os cartões de teste. */
  pagarCartao(
    userId: string,
    enrollment: Enrollment,
    plan: Plan,
    input: { number: string; installments: number; amountCents: number },
  ): Promise<PayResult>;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Valor cobrado agora: mensal cobra um mês; semestral e anual cobram o período (parcelável no cartão). */
export const chargeNow = (plan: Plan) => (plan.months === 1 ? plan.monthlyCents : planTotal(plan));
export const maxInstallments = (plan: Plan) => (plan.months === 1 ? 1 : plan.months);

function pixCode(seed: string, cents: number) {
  const v = (cents / 100).toFixed(2);
  return `00020126580014br.gov.bcb.pix0136sapiens-demo-${seed.slice(-10)}5204000053039865406${v}5802BR5907SAPIENS6014CAMPOS DOS GOY62070503***6304D3M0`;
}

function finish(userId: string, enrollment: Enrollment, plan: Plan, method: PayMethod, amountCents: number, installments: number, cardLabel: string | null): PayResult {
  const payment = confirmPayment(userId, enrollment.id, { method, amountCents, installments, cardLabel, months: plan.months });
  return { ok: true, payment, enrollment: { ...enrollment, status: "ativa" } };
}

export const checkoutDemo: MatriculaCheckout = {
  async iniciar(userId, course, plan) {
    return startEnrollment(userId, course.id, plan.id);
  },
  async gerarPix(enrollment, amountCents) {
    await wait(700);
    return { code: pixCode(enrollment.id, amountCents), expiresAt: new Date(Date.now() + 30 * 60_000).toISOString(), amountCents };
  },
  async confirmarPix(userId, enrollment, plan, amountCents) {
    await wait(1600);
    return finish(userId, enrollment, plan, "pix", amountCents, 1, null);
  },
  async pagarCartao(userId, enrollment, plan, { number, installments, amountCents }) {
    await wait(1900);
    const digits = onlyDigits(number);
    const result = testCardResult(digits);
    if (result !== "aprovado") return { ok: false, reason: "Pagamento não autorizado pelo banco. Tente outro cartão ou pague com Pix." };
    return finish(userId, enrollment, plan, "cartao", amountCents, installments, `Cartão final ${digits.slice(-4)}`);
  },
};

export const checkout: MatriculaCheckout = checkoutDemo;
