import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export type Role = "aluno" | "professor" | "admin";
export type CurrentUser = {
  id: string;
  email: string;
  nome: string;
  role: Role;
  apelido: string | null;
  whatsapp: string | null;
  isDemo: boolean;
};

/**
 * Usuário logado, ou null. Valida o JWT (getClaims) e lê o perfil.
 * `cache` evita repetir a consulta na mesma requisição.
 * A sessão única e a validade do acesso são conferidas antes, no proxy (src/proxy.ts).
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  // Sessão é dado de requisição, com ou sem Supabase configurado (senão o build sem .env quebra).
  await connection();
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("nome, role, apelido, whatsapp, is_demo")
    .eq("id", claims.sub)
    .single();
  if (!profile) return null;
  return {
    id: claims.sub,
    email: (claims.email as string | undefined) ?? "",
    nome: profile.nome || (claims.email as string | undefined) || "Aluno",
    role: profile.role as Role,
    apelido: profile.apelido,
    whatsapp: profile.whatsapp,
    isDemo: Boolean(profile.is_demo),
  };
});

/** Exige login. Sem sessão, redireciona para /entrar. */
export async function requireUser(next?: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(next ? `/entrar?next=${encodeURIComponent(next)}` : "/entrar");
  return user;
}

/** Início de cada papel. */
export const homeOf = (role: Role) => (role === "aluno" ? "/aluno" : "/painel");

/** Exige um dos papéis. Quem está logado sem permissão volta para o próprio início. */
export async function requireRole(roles: Role[]): Promise<CurrentUser> {
  const user = await requireUser();
  if (!roles.includes(user.role)) redirect(homeOf(user.role));
  return user;
}

export const isStaff = (role: Role) => role === "admin" || role === "professor";

/** Painel: professor ou admin. */
export const requireStaff = () => requireRole(["admin", "professor"]);

/** Só admin (alunos, turmas, professores, relatórios, configurações, auditoria). */
export const requireAdmin = () => requireRole(["admin"]);

/** Aceita só caminhos internos conhecidos, evitando open redirect via ?next=. */
export function safeNext(value: string | null | undefined, fallback = "/aluno"): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return fallback;
  return ["/aluno", "/painel"].some((p) => value === p || value.startsWith(`${p}/`)) ? value : fallback;
}
