import { z } from "zod";

// A CSP do site bloqueia eval (sem unsafe-eval). Sem isto, o zod testa new Function() no navegador
// e o Chrome registra uma violação de CSP no console. jitless = valida sem compilar código.
z.config({ jitless: true });

/** Schema do formulário de contato. Usado no cliente (UX) e no servidor (segurança). */
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome").max(100, "Nome muito longo"),
  email: z.string().trim().email("E-mail inválido").max(160),
  phone: z
    .string()
    .trim()
    .max(20)
    .regex(/^[\d\s()+-]*$/, "Use apenas números")
    .optional()
    .or(z.literal("")),
  message: z.string().trim().min(10, "Escreva ao menos 10 caracteres").max(2000, "Mensagem muito longa"),
  consent: z.literal(true, { error: "É preciso concordar com a política de privacidade" }),
  // Honeypot: humanos não veem nem preenchem. Bots preenchem.
  website: z.string().max(0).optional(),
  // Instante em que o formulário foi exibido (ms). Envios instantâneos são bots.
  startedAt: z.number(),
  // Token do Cloudflare Turnstile (obrigatório só quando as chaves estão configuradas).
  turnstileToken: z.string().max(4096).optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;

/** Login e cadastro (área do aluno). */
export const loginSchema = z.object({
  email: z.string().trim().email("E-mail inválido").max(160),
  password: z.string().min(1, "Informe a senha").max(200),
});

/** Esqueci minha senha: pedir o link e criar a nova senha. */
export const resetRequestSchema = z.object({
  email: z.string().trim().email("E-mail inválido").max(160),
});

export const newPasswordSchema = z
  .object({
    password: z.string().min(8, "Use ao menos 8 caracteres").max(200),
    confirm: z.string().max(200),
  })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "As duas senhas não são iguais" });

export const signupSchema = z.object({
  nome: z.string().trim().min(2, "Informe seu nome").max(100, "Nome muito longo"),
  email: z.string().trim().email("E-mail inválido").max(160),
  password: z.string().min(8, "Use ao menos 8 caracteres").max(200),
  consent: z.literal(true, { error: "É preciso concordar com a política de privacidade" }),
});

export const commentSchema = z.object({
  lessonId: z.string().uuid(),
  body: z.string().trim().min(1, "Escreva sua dúvida").max(2000, "Texto muito longo"),
});

/**
 * Senha forte (ativação de conta e troca de senha): 8+ caracteres, com letra e número,
 * sem sequências óbvias. Mensagens curtas e diretas, mostradas embaixo do campo.
 */
const weak = ["12345678", "123456789", "password", "senha123", "qwerty123", "abc12345", "11111111", "aprovacao", "pism1234"];
export const strongPassword = z
  .string()
  .min(8, "Use ao menos 8 caracteres")
  .max(200)
  .refine((s) => /[a-zA-Z]/.test(s) && /\d/.test(s), "Misture letras e números")
  .refine((s) => !weak.some((w) => s.toLowerCase().includes(w)), "Essa senha é fácil de adivinhar")
  .refine((s) => !/^(.)\1+$/.test(s), "Não repita o mesmo caractere");

/** Ativação por token: o código e, depois, a conta. */
export const tokenSchema = z.object({ token: z.string().trim().min(8, "Digite o código completo").max(40) });

export const activationSchema = z
  .object({
    token: z.string().trim().min(8).max(40),
    email: z.string().trim().toLowerCase().email("E-mail inválido").max(160),
    password: strongPassword,
    confirm: z.string().max(200),
    consent: z.literal(true, { error: "É preciso aceitar os termos de uso e a política de privacidade" }),
  })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "As duas senhas não são iguais" });
