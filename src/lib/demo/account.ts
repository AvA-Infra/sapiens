import { normalizePhone } from "@/lib/br";
import { getDemoState, randomId, setDemoState, type DemoAccount } from "@/lib/demo/store";

/** Contas da DEMONSTRAÇÃO (só no navegador). Login real continua sendo o do Supabase, em /entrar. */

export const DEMO_ACCOUNT = {
  nome: "Ana Clara Souza",
  email: "ana.demo@exemplo.com",
  phone: "22999990000",
  password: "demo1234",
  /** CPF de teste, válido só pelos dígitos verificadores. */
  cpf: "52998224725",
  birth: "14/03/2008",
} as const;

async function hash(password: string): Promise<string> {
  try {
    const data = new TextEncoder().encode(`sapiens-demo:${password}`);
    const buf = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
  } catch {
    // Sem WebCrypto (http fora de localhost): hash simples, suficiente para uma demonstração.
    let h = 0;
    for (const ch of password) h = (Math.imul(31, h) + ch.charCodeAt(0)) | 0;
    return `x${(h >>> 0).toString(16)}`;
  }
}

const norm = (email: string) => email.trim().toLowerCase();

export async function demoSignUp(input: { nome: string; email: string; phone: string; password: string }): Promise<DemoAccount> {
  const email = norm(input.email);
  if (getDemoState().accounts.some((a) => a.email === email)) {
    throw new Error("Já existe uma conta com este e-mail. Use a aba \"Já tenho conta\".");
  }
  const account: DemoAccount = {
    id: randomId("u_"),
    nome: input.nome.trim().replace(/\s+/g, " "),
    email,
    phone: normalizePhone(input.phone) ?? input.phone,
    passwordHash: await hash(input.password),
    createdAt: new Date().toISOString(),
  };
  setDemoState((s) => ({ ...s, accounts: [...s.accounts, account], sessionId: account.id }));
  return account;
}

export async function demoSignIn(emailInput: string, password: string): Promise<DemoAccount> {
  const email = norm(emailInput);
  const account = getDemoState().accounts.find((a) => a.email === email);
  if (!account || account.passwordHash !== (await hash(password))) {
    throw new Error("E-mail ou senha incorretos.");
  }
  setDemoState((s) => ({ ...s, sessionId: account.id }));
  return account;
}

/** Entra (criando, se preciso) com a conta de demonstração. */
export async function demoSignInAsDemo(): Promise<DemoAccount> {
  const existing = getDemoState().accounts.find((a) => a.email === DEMO_ACCOUNT.email);
  if (existing) {
    setDemoState((s) => ({ ...s, sessionId: existing.id }));
    return existing;
  }
  return demoSignUp(DEMO_ACCOUNT);
}

export function demoSignOut() {
  setDemoState((s) => ({ ...s, sessionId: null }));
}
