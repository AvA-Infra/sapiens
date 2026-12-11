import { requireAdmin } from "@/lib/auth";
import { audit } from "@/lib/pism/audit";
import { loadReport } from "@/lib/pism/relatorios";

const cell = (v: unknown) => {
  const s = v == null ? "" : String(v);
  // Evita injeção de fórmula ao abrir no Excel.
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return /[";\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export async function GET() {
  const me = await requireAdmin();
  const rows = await loadReport();
  const head = ["nome", "whatsapp", "turma", "situacao", "vencimento", "responsavel", "whatsapp_responsavel", "ultimo_acesso", "aulas_7d", "questoes_7d", "acerto_7d"];
  const lines = rows.map((r) => [r.nome, r.whatsapp, r.turma, r.status, r.vencimento, r.responsavel_nome, r.responsavel_whatsapp, r.ultimoAcesso, r.aulas7, r.questoes7, r.acerto7].map(cell).join(";"));
  await audit(me.id, "exportou relatório CSV", "relatorio", null, { linhas: rows.length });
  return new Response(`﻿${[head.join(";"), ...lines].join("\r\n")}`, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="alunos-${new Date().toISOString().slice(0, 10)}.csv"`,
      "cache-control": "no-store",
    },
  });
}
