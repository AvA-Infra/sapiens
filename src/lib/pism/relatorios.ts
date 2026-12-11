import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export type ReportRow = {
  id: string;
  nome: string;
  whatsapp: string;
  turma: string;
  vencimento: string;
  status: string;
  responsavel_nome: string | null;
  responsavel_whatsapp: string | null;
  user_id: string | null;
  ultimoAcesso: string | null;
  questoes7: number;
  acerto7: number | null;
  aulas7: number;
};

/** Uma linha por matrícula, com o uso dos últimos 7 dias. Só para o admin (usa a service role). */
export async function loadReport(): Promise<ReportRow[]> {
  const admin = createAdminClient();
  const desde = new Date(Date.now() - 7 * 86_400_000).toISOString();
  const [{ data: acessos }, { data: sess }, { data: resp }, { data: aulas }] = await Promise.all([
    admin.from("acessos").select("id, nome, whatsapp, vencimento, status, responsavel_nome, responsavel_whatsapp, user_id, turmas(nome)").order("nome"),
    admin.from("sessoes").select("user_id, ultimo_acesso_em").order("ultimo_acesso_em", { ascending: false }).limit(5000),
    admin.from("questao_respostas").select("user_id, correta").gte("criado_em", desde).limit(20000),
    admin.from("aula_progresso").select("user_id").eq("concluida", true).gte("atualizado_em", desde).limit(20000),
  ]);
  const ultimo = new Map<string, string>();
  for (const s of sess ?? []) if (!ultimo.has(s.user_id)) ultimo.set(s.user_id, s.ultimo_acesso_em);
  return (acessos ?? []).map((a) => {
    const r = a.user_id ? (resp ?? []).filter((x) => x.user_id === a.user_id) : [];
    return {
      id: a.id,
      nome: a.nome,
      whatsapp: a.whatsapp,
      turma: (a.turmas as unknown as { nome: string } | null)?.nome ?? "",
      vencimento: a.vencimento,
      status: a.status,
      responsavel_nome: a.responsavel_nome,
      responsavel_whatsapp: a.responsavel_whatsapp,
      user_id: a.user_id,
      ultimoAcesso: a.user_id ? (ultimo.get(a.user_id) ?? null) : null,
      questoes7: r.length,
      acerto7: r.length ? Math.round((r.filter((x) => x.correta).length / r.length) * 100) : null,
      aulas7: a.user_id ? (aulas ?? []).filter((x) => x.user_id === a.user_id).length : 0,
    };
  });
}
