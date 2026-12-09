import { onlyDigits } from "@/lib/br";
import {
  getDemoState,
  randomId,
  setDemoState,
  type Address,
  type CheckoutCourse,
  type DemoOrder,
  type OrderStatus,
  type PayMethod,
  type Person,
} from "@/lib/demo/store";

/**
 * GATEWAY SIMULADO (modo demonstração). Tem a mesma interface que o gateway real vai ter:
 * para ligar o Mercado Pago (ou outro), basta implementar `GatewayPagamento` chamando a API dele
 * no servidor e trocar `gateway` no fim deste arquivo. Aqui tudo acontece no navegador:
 * nada é cobrado, nada é enviado para fora e os dados do cartão não são guardados.
 */

export type NovoPedido = {
  userId: string;
  buyer: Person & { birth: string };
  payer: Person | null;
  address: Address | null;
  course: CheckoutCourse;
  method: PayMethod;
  installments: number;
  coupon: string | null;
  /** Só o número é conferido (é cartão de teste?). Nada do cartão é salvo. */
  cardNumber?: string;
};

export interface GatewayPagamento {
  criarPedido(input: NovoPedido): Promise<DemoOrder>;
  consultarStatus(id: string): Promise<{ status: OrderStatus; pedido: DemoOrder }>;
  confirmarPagamento(id: string): Promise<DemoOrder>;
  recusarPagamento(id: string, motivo?: string): Promise<DemoOrder>;
  expirarPagamento(id: string): Promise<DemoOrder>;
}

export class GatewayError extends Error {}

/** Cupons de teste. */
const COUPONS: Record<string, { percent: number }> = { SAPIENS10: { percent: 10 } };

export const TEST_CARDS = {
  aprovado: "4242424242424242",
  recusado: "4000000000000002",
} as const;

export const DECLINE_REASON = "Pagamento não autorizado pelo banco.";
export const PIX_MINUTES = 30;
const BOLETO_DAYS = 3;

export type Cotacao = { listCents: number; discountCents: number; totalCents: number; coupon: string | null; error?: string };

/** Preço com cupom. Na versão real, este cálculo é feito no servidor ao criar o pedido. */
export function cotar(course: Pick<CheckoutCourse, "priceCents">, coupon: string | null): Cotacao {
  const listCents = course.priceCents;
  const code = coupon?.trim().toUpperCase() || null;
  if (!code) return { listCents, discountCents: 0, totalCents: listCents, coupon: null };
  const c = COUPONS[code];
  if (!c) return { listCents, discountCents: 0, totalCents: listCents, coupon: null, error: "Cupom inválido ou expirado. Confira o código e tente de novo." };
  const discountCents = Math.round((listCents * c.percent) / 100);
  return { listCents, discountCents, totalCents: listCents - discountCents, coupon: code };
}

export function testCardResult(number: string): "aprovado" | "recusado" | null {
  const d = onlyDigits(number);
  if (d === TEST_CARDS.aprovado) return "aprovado";
  if (d === TEST_CARDS.recusado) return "recusado";
  return null;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const nowIso = () => new Date().toISOString();

function orderNumber(): string {
  const n = Number.parseInt(randomId().slice(0, 8), 16) % 900000;
  return `SAP-${String(n + 100000)}`;
}

/** Código "copia e cola" no formato do Pix, mas de mentira (chave e recebedor de demonstração). */
function fakePixCode(id: string, totalCents: number): string {
  const amount = (totalCents / 100).toFixed(2);
  const key = `demo-${randomId().slice(0, 12)}`;
  const body =
    `000201` +
    `26${String(22 + key.length).padStart(2, "0")}0014br.gov.bcb.pix01${String(key.length).padStart(2, "0")}${key}` +
    `52040000530398654${String(amount.length).padStart(2, "0")}${amount}5802BR` +
    `5920SAPIENS DEMONSTRACAO6006CAMPOS62${String(4 + id.length).padStart(2, "0")}05${String(id.length).padStart(2, "0")}${id}6304`;
  return body + randomId().slice(0, 4).toUpperCase();
}

/** Linha digitável com a cara de um boleto, mas com banco "999" (inexistente). */
function fakeBoletoLine(totalCents: number): string {
  const digits = (n: number) => Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join("");
  const a = `9999${digits(6)}`;
  const b = digits(11);
  const c = digits(11);
  const value = String(totalCents).padStart(10, "0");
  return `${a.slice(0, 5)}.${a.slice(5)} ${b.slice(0, 5)}.${b.slice(5)} ${c.slice(0, 5)}.${c.slice(5)} ${digits(1)} ${digits(4)}${value}`;
}

function find(id: string): DemoOrder {
  const o = getDemoState().orders.find((x) => x.id === id);
  if (!o) throw new GatewayError("Pedido não encontrado.");
  return o;
}

function update(id: string, patch: Partial<DemoOrder>, note: string): DemoOrder {
  let out: DemoOrder | null = null;
  setDemoState((s) => ({
    ...s,
    orders: s.orders.map((o) => {
      if (o.id !== id) return o;
      const status = patch.status ?? o.status;
      out = { ...o, ...patch, history: [...o.history, { at: nowIso(), status, note }] };
      return out;
    }),
  }));
  if (!out) throw new GatewayError("Pedido não encontrado.");
  return out;
}

/** Pix/boleto vencidos viram "expirado" quando alguém consulta. */
function expireIfLate(o: DemoOrder): DemoOrder {
  if (o.status === "pendente" && o.expiresAt && new Date(o.expiresAt).getTime() <= Date.now()) {
    return update(o.id, { status: "expirado" }, o.method === "pix" ? "Pix expirou sem pagamento" : "Boleto venceu sem pagamento");
  }
  return o;
}

export const mockGateway: GatewayPagamento = {
  async criarPedido(input) {
    const q = cotar(input.course, input.coupon);
    if (q.error) throw new GatewayError(q.error);

    let status: OrderStatus = "pendente";
    let declineReason: string | null = null;
    if (input.method === "cartao") {
      const result = testCardResult(input.cardNumber ?? "");
      if (!result) throw new GatewayError("Na demonstração, use o cartão de teste 4242 4242 4242 4242.");
      await wait(2500); // "processando" no gateway
      const forcedDecline = getDemoState().nextCardDecline;
      status = result === "recusado" || forcedDecline ? "recusado" : "pago";
      if (status === "recusado") declineReason = DECLINE_REASON;
      if (forcedDecline) setDemoState((s) => ({ ...s, nextCardDecline: false }));
    } else {
      await wait(2000);
    }

    const id = orderNumber();
    const created = nowIso();
    const expiresAt =
      input.method === "pix"
        ? new Date(Date.now() + PIX_MINUTES * 60_000).toISOString()
        : input.method === "boleto"
          ? new Date(Date.now() + BOLETO_DAYS * 86_400_000).toISOString()
          : null;
    const order: DemoOrder = {
      id,
      userId: input.userId,
      buyer: input.buyer,
      payer: input.payer,
      address: input.method === "boleto" ? input.address : null,
      course: input.course,
      method: input.method,
      installments: input.method === "cartao" ? Math.min(Math.max(1, input.installments), input.course.maxInstallments) : 1,
      listCents: q.listCents,
      discountCents: q.discountCents,
      totalCents: q.totalCents,
      coupon: q.coupon,
      status,
      declineReason,
      createdAt: created,
      paidAt: status === "pago" ? created : null,
      expiresAt,
      pixCode: input.method === "pix" ? fakePixCode(id, q.totalCents) : null,
      boletoLine: input.method === "boleto" ? fakeBoletoLine(q.totalCents) : null,
      history: [
        { at: created, status: "pendente", note: "Pedido criado" },
        ...(status !== "pendente"
          ? [{ at: created, status, note: status === "pago" ? "Cartão aprovado" : DECLINE_REASON }]
          : []),
      ],
    };
    setDemoState((s) => ({ ...s, orders: [...s.orders, order] }));
    return order;
  },

  async consultarStatus(id) {
    const pedido = expireIfLate(find(id));
    return { status: pedido.status, pedido };
  },

  async confirmarPagamento(id) {
    const o = expireIfLate(find(id));
    if (o.status !== "pendente") throw new GatewayError(`O pedido não está aguardando pagamento (${o.status}).`);
    return update(id, { status: "pago", paidAt: nowIso() }, o.method === "pix" ? "Pix recebido" : o.method === "boleto" ? "Boleto compensado" : "Pagamento aprovado");
  },

  async recusarPagamento(id, motivo = DECLINE_REASON) {
    const o = find(id);
    if (o.status !== "pendente") throw new GatewayError(`O pedido não está aguardando pagamento (${o.status}).`);
    return update(id, { status: "recusado", declineReason: motivo }, motivo);
  },

  async expirarPagamento(id) {
    const o = find(id);
    if (o.status !== "pendente") throw new GatewayError(`O pedido não está aguardando pagamento (${o.status}).`);
    return update(id, { status: "expirado", expiresAt: nowIso() }, o.method === "pix" ? "Pix expirou sem pagamento" : "Boleto venceu sem pagamento");
  },
};

/** O gateway em uso. Na versão real, troque pelo adaptador do provedor escolhido. */
export const gateway: GatewayPagamento = mockGateway;
