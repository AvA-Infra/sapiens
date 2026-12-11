import "server-only";
import { randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import { DEVICE_COOKIE, deviceLabel } from "@/lib/pism/device";
import { ipFromHeaders } from "@/lib/ratelimit";
import type { createClient } from "@/lib/supabase/server";

/** Identificador aleatório deste navegador (cookie de 1 ano). Mesmo aparelho = não pede confirmação. */
async function deviceId() {
  const jar = await cookies();
  let id = jar.get(DEVICE_COOKIE)?.value;
  if (!id || id.length > 64) {
    id = randomUUID();
    jar.set(DEVICE_COOKIE, id, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 365,
      path: "/",
    });
  }
  return id;
}

export type LoginResult = { status: "ok" | "conflito" | "bloqueado" };

/**
 * Registra a sessão recém-criada (sessão única por aluno). Devolve 'conflito' quando a conta está ativa em
 * outro aparelho: aí o aluno escolhe em /entrar/dispositivo. Usado no login, na ativação e na troca de senha.
 * O IP fica truncado (último bloco trocado por x): serve para o histórico, sem guardar o endereço inteiro.
 */
export async function registerSession(supabase: Awaited<ReturnType<typeof createClient>>): Promise<LoginResult> {
  const h = await headers();
  const { data, error } = await supabase.rpc("pism_registrar_login", {
    p_dispositivo_id: await deviceId(),
    p_dispositivo: deviceLabel(h.get("user-agent")),
    p_ip: ipFromHeaders(h).replace(/[.:][^.:]+$/, ".x"),
  });
  if (error) throw error;
  return data as LoginResult;
}
