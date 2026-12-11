import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Log de auditoria: quem fez o quê e quando. Grava com a service_role (o navegador não escreve
 * nessa tabela). Nunca derruba a ação principal: se falhar, só registra no log do servidor.
 */
export async function audit(atorId: string | null, acao: string, entidade: string, entidadeId?: string | null, detalhes: Record<string, unknown> = {}) {
  try {
    await createAdminClient()
      .from("auditoria")
      .insert({ ator_id: atorId, acao, entidade, entidade_id: entidadeId ?? null, detalhes });
  } catch (e) {
    console.error("[auditoria]", acao, e);
  }
}
