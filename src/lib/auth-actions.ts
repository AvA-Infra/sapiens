"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { homeOf, safeNext, type Role } from "@/lib/auth";
import { registerSession } from "@/lib/pism/session";
import { ipFromHeaders, rateLimit } from "@/lib/ratelimit";
import { loginSchema, newPasswordSchema, resetRequestSchema } from "@/lib/schemas";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { site } from "@/config/site";

export type AuthState = {
  error?: string;
  /** O que a pessoa digitou, para o formulário não apagar depois de um erro. */
  email?: string;
  fieldErrors?: Partial<Record<"nome" | "email" | "password" | "confirm" | "consent" | "token", string>>;
  message?: string;
};

const NOT_CONFIGURED = "A plataforma ainda está sendo configurada. Fale com a gente pelo WhatsApp.";

function fieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const out: NonNullable<AuthState["fieldErrors"]> = {};
  for (const i of issues) {
    const k = i.path[0] as keyof typeof out;
    out[k] ??= i.message;
  }
  return out;
}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const r = await signInInner(formData);
  return { ...r, email: String(formData.get("email") ?? "").slice(0, 200) };
}

async function signInInner(formData: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured) return { error: NOT_CONFIGURED };

  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error.issues) };

  const ip = ipFromHeaders(await headers());
  const [byIp, byEmail] = await Promise.all([
    rateLimit(`login:ip:${ip}`, 10, 10 * 60 * 1000),
    rateLimit(`login:email:${parsed.data.email.toLowerCase()}`, 6, 10 * 60 * 1000),
  ]);
  if (!byIp.ok || !byEmail.ok) return { error: "Muitas tentativas. Tente de novo em alguns minutos." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  // Mensagem única: não revela se o e-mail existe.
  if (error) return { error: "E-mail ou senha incorretos." };

  const result = await registerSession(supabase);
  if (result.status === "bloqueado") {
    await supabase.auth.signOut({ scope: "local" });
    return { error: "Esta conta está bloqueada. Fale com a escola pelo WhatsApp." };
  }
  if (result.status === "conflito") redirect("/entrar/dispositivo");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
  const role = (profile?.role ?? "aluno") as Role;
  redirect(safeNext(String(formData.get("next") ?? ""), homeOf(role)));
}

/** Tela "sua conta está ativa em outro aparelho": continuar aqui (derruba o outro) ou cancelar. */
export async function confirmDeviceSwitch() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("pism_confirmar_troca");
  if (error) redirect("/entrar");
  const r = data as { status: "ok" | "limite"; limite?: number };
  if (r.status === "limite") {
    await supabase.auth.signOut({ scope: "local" });
    redirect("/entrar?motivo=limite-dispositivos");
  }
  redirect("/aluno");
}

export async function cancelDeviceSwitch() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/entrar");
}

/**
 * Esqueci minha senha: manda o e-mail com o link. A resposta é sempre a mesma,
 * exista ou não a conta, para não revelar quem está cadastrado.
 */
export async function requestPasswordReset(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const typed = String(formData.get("email") ?? "").slice(0, 200);
  const r = await requestPasswordResetInner(formData);
  return { ...r, email: typed };
}

async function requestPasswordResetInner(formData: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured) return { error: NOT_CONFIGURED };

  const parsed = resetRequestSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error.issues) };

  const ip = ipFromHeaders(await headers());
  const [byIp, byEmail] = await Promise.all([
    rateLimit(`reset:ip:${ip}`, 5, 60 * 60 * 1000),
    rateLimit(`reset:email:${parsed.data.email.toLowerCase()}`, 3, 60 * 60 * 1000),
  ]);
  if (!byIp.ok || !byEmail.ok) return { error: "Muitas tentativas. Tente de novo mais tarde." };

  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${site.url}/auth/confirmar?next=/nova-senha`,
  });
  return {
    message: "Se este e-mail tiver conta na plataforma, você vai receber um link para criar uma senha nova. Confira também a caixa de spam.",
  };
}

/** Nova senha, depois de abrir o link do e-mail (o link já deixou a pessoa logada). */
export async function updatePassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured) return { error: NOT_CONFIGURED };

  const parsed = newPasswordSchema.safeParse({ password: formData.get("password"), confirm: formData.get("confirm") });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error.issues) };

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return { error: 'O link expirou ou já foi usado. Peça um novo em "Esqueci minha senha".' };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    return {
      error:
        error.code === "same_password"
          ? "A nova senha precisa ser diferente da anterior."
          : error.code === "weak_password"
            ? "Senha fraca: misture letras e números, com ao menos 8 caracteres."
            : "Não foi possível trocar a senha agora. Tente de novo.",
    };
  }
  const result = await registerSession(supabase);
  if (result.status === "conflito") redirect("/entrar/dispositivo");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", userId).single();
  redirect(homeOf((profile?.role ?? "aluno") as Role));
}

/** Troca de senha dentro da plataforma (Perfil), sem sair. */
export async function changePassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = newPasswordSchema.safeParse({ password: formData.get("password"), confirm: formData.get("confirm") });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error.issues) };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: error.code === "same_password" ? "A nova senha precisa ser diferente da atual." : "Não foi possível trocar a senha agora." };
  return { message: "Senha trocada." };
}

/** Encerra a sessão atual (e libera a conta para outro aparelho sem contar troca). */
async function endSession() {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    const sid = data?.claims?.session_id as string | undefined;
    if (sid) {
      // Saída voluntária: libera a conta para entrar em outro aparelho sem contar troca.
      const { createAdminClient } = await import("@/lib/supabase/admin");
      await createAdminClient()
        .from("sessoes")
        .update({ encerrado_em: new Date().toISOString(), motivo_encerramento: "saiu" })
        .eq("id", sid)
        .is("encerrado_em", null);
    }
    await supabase.auth.signOut({ scope: "local" });
  }
}

export async function signOut() {
  await endSession();
  redirect("/entrar?motivo=saiu");
}

/** "Sair e ativar outro código": sai e volta para a tela de ativação. */
export async function signOutToActivate() {
  await endSession();
  redirect("/ativar");
}
