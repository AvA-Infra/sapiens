import { useSyncExternalStore } from "react";
import type { CourseKind } from "@/lib/catalog-shared";

/**
 * Estado da DEMONSTRAÇÃO, salvo só no navegador (localStorage, com fallback em memória se estiver bloqueado).
 * Guarda a conta de teste logada, os pedidos simulados e, a partir deles, as matrículas.
 * Nunca guarda dados de cartão e nada sai do navegador.
 */

export type PayMethod = "pix" | "cartao" | "boleto";
export type OrderStatus = "pendente" | "pago" | "recusado" | "expirado";

export type DemoAccount = {
  id: string;
  nome: string;
  email: string;
  phone: string;
  /** SHA-256 da senha (é só uma demonstração, mas nem aqui a senha fica em texto). */
  passwordHash: string;
  createdAt: string;
};

export type CheckoutCourse = {
  slug: string;
  title: string;
  kind: CourseKind;
  schedule: string | null;
  accessMonths: number | null;
  priceCents: number;
  listCents: number | null;
  maxInstallments: number;
};

export type Person = { nome: string; cpf: string; email: string; phone: string };
export type Address = { cep: string; rua: string; numero: string; complemento: string; bairro: string; cidade: string; uf: string };

export type OrderEvent = { at: string; status: OrderStatus; note: string };

export type DemoOrder = {
  id: string;
  userId: string;
  buyer: Person & { birth: string };
  /** Responsável financeiro, quando quem paga é outra pessoa. */
  payer: Person | null;
  address: Address | null;
  course: CheckoutCourse;
  method: PayMethod;
  installments: number;
  listCents: number;
  discountCents: number;
  totalCents: number;
  coupon: string | null;
  status: OrderStatus;
  declineReason: string | null;
  createdAt: string;
  paidAt: string | null;
  expiresAt: string | null;
  pixCode: string | null;
  boletoLine: string | null;
  history: OrderEvent[];
};

export type DemoState = {
  v: 1;
  accounts: DemoAccount[];
  sessionId: string | null;
  orders: DemoOrder[];
  /** Painel de simulação: o próximo pagamento com cartão será recusado. */
  nextCardDecline: boolean;
};

const KEY = "sapiens-demo-v1";
const empty = (): DemoState => ({ v: 1, accounts: [], sessionId: null, orders: [], nextCardDecline: false });

let cache: DemoState | null = null;
let memory: string | null = null;
const listeners = new Set<() => void>();

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return memory;
  }
}

function load(): DemoState {
  const raw = readRaw();
  if (!raw) return empty();
  try {
    const parsed = JSON.parse(raw) as Partial<DemoState>;
    if (parsed && parsed.v === 1) {
      return {
        ...empty(),
        ...parsed,
        accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      };
    }
  } catch {
    /* estado corrompido: recomeça do zero */
  }
  return empty();
}

export function getDemoState(): DemoState {
  if (!cache) cache = load();
  return cache;
}

export function setDemoState(update: (s: DemoState) => DemoState) {
  cache = update(getDemoState());
  const raw = JSON.stringify(cache);
  memory = raw;
  try {
    window.localStorage.setItem(KEY, raw);
  } catch {
    /* sem localStorage (aba anônima, bloqueio): fica só em memória nesta aba */
  }
  listeners.forEach((l) => l());
}

export function resetDemo() {
  memory = null;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* nada a limpar */
  }
  cache = empty();
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  // Outra aba mexeu na demo (ex.: painel de simulação aberto em outra janela).
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** Estado da demo; `null` no servidor e no primeiro render (antes de ler o navegador). */
export function useDemoState(): DemoState | null {
  return useSyncExternalStore(subscribe, getDemoState, () => null);
}

export function currentAccount(s: DemoState | null): DemoAccount | null {
  if (!s?.sessionId) return null;
  return s.accounts.find((a) => a.id === s.sessionId) ?? null;
}

export function useDemoUser(): { ready: boolean; user: DemoAccount | null } {
  const s = useDemoState();
  return { ready: s !== null, user: currentAccount(s) };
}

/** Pedidos do usuário logado, do mais novo para o mais antigo. */
export function ordersOf(s: DemoState | null, userId: string | undefined): DemoOrder[] {
  if (!s || !userId) return [];
  return s.orders.filter((o) => o.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Matrícula ativa = pedido pago daquele curso. */
export function enrolledSlugs(s: DemoState | null, userId: string | undefined): Set<string> {
  return new Set(ordersOf(s, userId).filter((o) => o.status === "pago").map((o) => o.course.slug));
}

export const firstName = (nome: string) => nome.trim().split(/\s+/)[0] ?? nome;

export function randomId(prefix = ""): string {
  const bytes = new Uint8Array(8);
  try {
    crypto.getRandomValues(bytes);
  } catch {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return prefix + Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
