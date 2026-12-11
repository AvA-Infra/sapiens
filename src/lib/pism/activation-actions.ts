"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { audit } from "@/lib/pism/audit";
import { registerSession } from "@/lib/pism/session";
import { hashToken, normalizeToken } from "@/lib/pism/token";
import { ipFromHeaders, rateLimit } from "@/lib/ratelimit";
import { activationSchema, tokenSchema } from "@/lib/schemas";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

/** Versão dos termos aceitos na ativação (mude quando /termos ou /privacidade mudarem). */
const TERMS_VERSION = "2026-12";

export type TokenProblem = "invalido" | "usado" | "expirado" | "revogado" | "bloqueado" | "limite";

export type ActivationState = {
  step: "token" | "conta";
  token?: string;
  nome?: string;
  turma?: string;
  email?: string;
  problem?: TokenProblem;
  retryAfter?: number;
  error?: string;
  fieldErrors?: Partial<Record<"token" | "email" | "password" | "confirm" | "consent", string>>;
};

type Lookup =
  | { ok: true; tokenId: string; acesso: { id: string; nome: string; email: string | null; whatsapp: string; is_demo: boolean }; turma: string }
  | { ok: false; problem: TokenProblem };

/** 5 tentativas a cada 15 minutos por IP: adivinhar um código vira impraticável. */
async function limited() {
  const ip = ipFromHeaders(await headers());
  return rateLimit(`ativar:ip:${ip}`, 5, 15 * 60 * 1000);
}

async function lookup(input: string): Promise<Lookup> {
  const token = normalizeToken(input);
  if (!token) return { ok: false, problem: "invalido" };
  const admin = createAdminClient();
  const { data } = await admin
    .from("tokens_ativacao")
    .select("id, expira_em, usado_em, revogado_em, acessos(id, nome, email, whatsapp, status, is_demo, turmas(nome))")
    .eq("token_hash", hashToken(token))
    .maybeSingle();
  if (!data) return { ok: false, problem: "invalido" };
  const acesso = data.acessos as unknown as {
    id: string;
    nome: string;
    email: string | null;
    whatsapp: string;
    status: string;
    is_demo: boolean;
    turmas: { nome: string } | null;
  };
  if (data.revogado_em) return { ok: false, problem: "revogado" };
  if (data.usado_em) return { ok: false, problem: "usado" };
  if (new Date(data.expira_em).getTime() < Date.now()) return { ok: false, problem: "expirado" };
  if (acesso.status === "bloqueado") return { ok: false, problem: "bloqueado" };
  return { ok: true, tokenId: data.id, acesso, turma: acesso.turmas?.nome ?? "" };
}

/** Passo 1: o aluno digita o código. Se valer, mostra "Olá, [nome]! Turma: [turma]". */
async function checkToken(_prev: ActivationState, formData: FormData): Promise<ActivationState> {
  if (!isSupabaseConfigured) return { step: "token", error: "A plataforma ainda está sendo configurada." };
  const parsed = tokenSchema.safeParse({ token: formData.get("token") });
  if (!parsed.success) return { step: "token", fieldErrors: { token: parsed.error.issues[0]?.message } };

  const rl = await limited();
  if (!rl.ok) return { step: "token", problem: "limite", retryAfter: rl.retryAfter };

  const found = await lookup(parsed.data.token);
  if (!found.ok) return { step: "token", problem: found.problem };
  return {
    step: "conta",
    token: normalizeToken(parsed.data.token)!,
    nome: found.acesso.nome,
    turma: found.turma,
    email: found.acesso.email ?? "",
  };
}

/** Passo 2: cria a conta (e-mail e senha), vincula à matrícula, queima o token e já entra. */
/** Uma ação só para os dois passos: o estado anterior diz em qual passo o aluno está. */
export async function activationStep(prev: ActivationState, formData: FormData): Promise<ActivationState> {
  return prev.step === "conta" && formData.get("passo") === "conta" ? activateAccount(prev, formData) : checkToken(prev, formData);
}

async function activateAccount(prev: ActivationState, formData: FormData): Promise<ActivationState> {
  const parsed = activationSchema.safeParse({
    token: formData.get("token"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirm: formData.get("confirm"),
    consent: formData.get("consent") === "on",
  });
  const keep = { step: "conta" as const, token: prev.token, nome: prev.nome, turma: prev.turma, email: String(formData.get("email") ?? "") };
  if (!parsed.success) {
    const fe: ActivationState["fieldErrors"] = {};
    for (const i of parsed.error.issues) fe[i.path[0] as keyof typeof fe] ??= i.message;
    return { ...keep, fieldErrors: fe };
  }

  const rl = await limited();
  if (!rl.ok) return { ...keep, error: `Muitas tentativas. Tente de novo em ${Math.ceil(rl.retryAfter / 60)} min.` };

  const found = await lookup(parsed.data.token);
  if (!found.ok) return { step: "token", problem: found.problem };

  const admin = createAdminClient();
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: { nome: found.acesso.nome },
  });
  if (createError || !created.user) {
    const exists = createError?.code === "email_exists" || /already|registered|exists/i.test(createError?.message ?? "");
    const weak = createError?.code === "weak_password";
    return {
      ...keep,
      fieldErrors: exists
        ? { email: "Este e-mail já tem conta. Use outro e-mail ou fale com a escola." }
        : weak
          ? { password: "Senha fraca: misture letras e números, com ao menos 8 caracteres." }
          : undefined,
      error: exists || weak ? undefined : "Não foi possível criar a conta agora. Tente de novo.",
    };
  }
  const userId = created.user.id;
  const now = new Date().toISOString();

  // Token queimado primeiro (uso único), condicionado a ainda não ter sido usado: corrida entre dois envios.
  const { data: burned } = await admin
    .from("tokens_ativacao")
    .update({ usado_em: now })
    .eq("id", found.tokenId)
    .is("usado_em", null)
    .select("id");
  if (!burned?.length) {
    await admin.auth.admin.deleteUser(userId);
    return { step: "token", problem: "usado" };
  }

  await Promise.all([
    admin
      .from("profiles")
      .update({ nome: found.acesso.nome, whatsapp: found.acesso.whatsapp, role: "aluno", is_demo: found.acesso.is_demo })
      .eq("id", userId),
    admin
      .from("acessos")
      .update({
        user_id: userId,
        email: parsed.data.email,
        status: "ativo",
        ativado_em: now,
        termos_versao: TERMS_VERSION,
        termos_aceite_em: now,
        atualizado_em: now,
      })
      .eq("id", found.acesso.id),
  ]);
  await audit(userId, "ativou o acesso", "acesso", found.acesso.id, { termos: TERMS_VERSION });

  const supabase = await createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({ email: parsed.data.email, password: parsed.data.password });
  if (signInError) redirect("/entrar?motivo=ativado");
  await registerSession(supabase);
  redirect("/aluno/plano/comecar?bemvindo=1");
}
