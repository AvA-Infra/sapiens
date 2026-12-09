import type { CheckoutCourse, DemoOrder, OrderStatus, PayMethod } from "@/lib/demo/store";

/**
 * Vendas FICTÍCIAS para o painel do admin não ficar vazio na demonstração. São geradas sempre iguais
 * (semente fixa), com datas relativas a "agora". Os nomes são inventados e não representam alunos reais.
 */

const NAMES = [
  "Mariana Alves", "João Pedro Lima", "Beatriz Rocha", "Lucas Ferreira", "Gabriela Martins", "Rafael Souza",
  "Larissa Costa", "Thiago Ribeiro", "Isabela Gomes", "Matheus Carvalho", "Júlia Pereira", "Felipe Barbosa",
  "Letícia Nunes", "Gustavo Teixeira", "Camila Duarte", "Pedro Henrique Dias", "Sofia Moreira", "Vinícius Cardoso",
  "Amanda Freitas", "Bruno Azevedo", "Clara Mendes", "Daniel Pinto", "Eduarda Ramos", "Henrique Castro",
  "Lívia Araújo", "Miguel Batista", "Nicole Farias", "Otávio Monteiro", "Rebeca Lopes", "Samuel Correia",
];

function prng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const slugEmail = (nome: string) =>
  nome
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, ".") + "@exemplo.com";

export function seedOrders(courses: CheckoutCourse[], now: number): DemoOrder[] {
  if (courses.length === 0) return [];
  const rand = prng(28);
  const out: DemoOrder[] = [];
  const COUNT = 42;
  for (let i = 0; i < COUNT; i++) {
    const nome = NAMES[i % NAMES.length];
    const course = courses[Math.floor(rand() * courses.length)];
    const r = rand();
    // Os 3 mais recentes são Pix ainda dentro do prazo de 30 minutos.
    const recentPix = i < 3;
    const method: PayMethod = recentPix ? "pix" : r < 0.55 ? "pix" : r < 0.88 ? "cartao" : "boleto";
    const created = recentPix ? now - (4 + i * 7) * 60_000 : now - Math.floor(rand() * 40 * 86_400_000) - 3_600_000;
    const s = rand();
    // Recusado só acontece no cartão; Pix e boleto não pagos expiram.
    const status: OrderStatus = recentPix ? "pendente" : s < 0.82 ? "pago" : method === "cartao" ? "recusado" : "expirado";
    const discount = rand() < 0.2 ? Math.round(course.priceCents * 0.1) : 0;
    const total = course.priceCents - discount;
    const createdIso = new Date(created).toISOString();
    const paidAt = status === "pago" ? new Date(created + (method === "boleto" ? 86_400_000 : 120_000)).toISOString() : null;
    out.push({
      id: `SAP-${String(300000 + i * 3917).slice(0, 6)}`,
      userId: `seed-${i % NAMES.length}`,
      buyer: { nome, cpf: "", email: slugEmail(nome), phone: "", birth: "" },
      payer: null,
      address: null,
      course,
      method,
      installments: method === "cartao" ? [1, 3, 6, 10, 12][Math.floor(rand() * 5)] : 1,
      listCents: course.priceCents,
      discountCents: discount,
      totalCents: total,
      coupon: discount ? "SAPIENS10" : null,
      status,
      declineReason: status === "recusado" ? "Pagamento não autorizado pelo banco." : null,
      createdAt: createdIso,
      paidAt,
      expiresAt: method === "pix" ? new Date(created + 30 * 60_000).toISOString() : null,
      pixCode: null,
      boletoLine: null,
      history: [],
    });
  }
  return out;
}
