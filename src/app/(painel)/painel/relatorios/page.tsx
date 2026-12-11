import type { Metadata } from "next";
import Link from "next/link";
import { Download, MessageCircle } from "lucide-react";
import { PageTitle } from "@/components/app/ui";
import { ActionButton } from "@/components/painel/forms";
import { brand, whatsappMessages } from "@/config/brand";
import { whatsappTo } from "@/config/site";
import { requireAdmin } from "@/lib/auth";
import { extendAccess } from "@/lib/pism/admin-actions";
import { firstName, fmtDate, fmtDateTime } from "@/lib/pism/aluno";
import { loadReport, type ReportRow } from "@/lib/pism/relatorios";

export const metadata: Metadata = { title: "Relatórios" };

const d = (v: string) => fmtDate(`${v}T12:00:00-03:00`, { day: "2-digit", month: "2-digit" });

function parentsMessage(r: ReportRow) {
  return `Olá, ${r.responsavel_nome ? firstName(r.responsavel_nome) : ""}! Resumo da semana de ${firstName(r.nome)} no ${brand.name}: ${r.aulas7} aula(s) concluída(s), ${r.questoes7} questões resolvidas${r.acerto7 != null ? ` com ${r.acerto7}% de acerto` : ""}. Qualquer dúvida, estamos por aqui.`;
}

function Table({ rows, cols }: { rows: ReportRow[]; cols: ("ultimo" | "venc" | "semana" | "acoes" | "renovar" | "pais")[] }) {
  if (!rows.length) return <p className="rounded-card bg-soft p-4 text-ink-soft">Ninguém aqui. Ótimo sinal.</p>;
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[40rem] text-left text-sm">
        <thead className="border-b border-line text-ink-soft">
          <tr>
            <th scope="col" className="px-4 py-3">Aluno</th>
            {cols.includes("ultimo") ? <th scope="col" className="px-4 py-3">Último acesso</th> : null}
            {cols.includes("venc") ? <th scope="col" className="px-4 py-3">Vence</th> : null}
            {cols.includes("semana") ? <th scope="col" className="px-4 py-3">Semana</th> : null}
            <th scope="col" className="px-4 py-3"><span className="sr-only">Ações</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="px-4 py-2.5">
                <Link href={`/painel/alunos/${r.id}`} className="font-semibold text-ink hover:underline">{r.nome}</Link>
                <span className="block text-ink-soft">{r.turma}</span>
              </td>
              {cols.includes("ultimo") ? <td className="px-4 py-2.5">{r.ultimoAcesso ? fmtDateTime(r.ultimoAcesso) : "nunca"}</td> : null}
              {cols.includes("venc") ? <td className="num px-4 py-2.5">{d(r.vencimento)}</td> : null}
              {cols.includes("semana") ? (
                <td className="px-4 py-2.5">
                  {r.aulas7} aulas · {r.questoes7} questões{r.acerto7 != null ? ` · ${r.acerto7}%` : ""}
                </td>
              ) : null}
              <td className="px-4 py-2.5">
                <div className="flex flex-wrap justify-end gap-2">
                  {cols.includes("acoes") ? (
                    <a href={whatsappTo(r.whatsapp, whatsappMessages.reengajar(firstName(r.nome)))} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-line px-3 font-semibold hover:bg-tint">
                      <MessageCircle className="size-4 text-whatsapp" aria-hidden /> Chamar
                    </a>
                  ) : null}
                  {cols.includes("renovar") ? (
                    <>
                      <a href={whatsappTo(r.whatsapp, whatsappMessages.renovacao(firstName(r.nome), d(r.vencimento)))} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-line px-3 font-semibold hover:bg-tint">
                        <MessageCircle className="size-4 text-whatsapp" aria-hidden /> Lembrar
                      </a>
                      <ActionButton action={extendAccess.bind(null, r.id, 30)}>+30 dias</ActionButton>
                    </>
                  ) : null}
                  {cols.includes("pais") && r.responsavel_whatsapp ? (
                    <a href={whatsappTo(r.responsavel_whatsapp, parentsMessage(r))} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-line px-3 font-semibold hover:bg-tint">
                      <MessageCircle className="size-4 text-whatsapp" aria-hidden /> Enviar ao responsável
                    </a>
                  ) : null}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function RelatoriosPage() {
  await requireAdmin();
  const rows = await loadReport();
  const hoje = new Date().toISOString().slice(0, 10);
  const em15 = new Date(Date.now() + 15 * 86_400_000).toISOString().slice(0, 10);
  const semana = new Date(Date.now() - 7 * 86_400_000).toISOString();
  const ativos = rows.filter((r) => r.status === "ativo" && r.vencimento >= hoje);
  const inativos = ativos.filter((r) => !r.ultimoAcesso || r.ultimoAcesso < semana);
  const vencendo = ativos.filter((r) => r.vencimento <= em15).sort((a, b) => a.vencimento.localeCompare(b.vencimento));
  const comResp = ativos.filter((r) => r.responsavel_whatsapp);
  const h2 = "mb-1 font-display text-xl font-bold text-navy-900";
  return (
    <>
      <PageTitle
        title="Relatórios"
        actions={
          <a href="/painel/relatorios/csv" className="btn-press inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-4 font-semibold hover:bg-tint">
            <Download className="size-5" aria-hidden /> Exportar CSV
          </a>
        }
      />
      <div className="space-y-12">
        <section aria-labelledby="inativos">
          <h2 id="inativos" className={h2}>Sem entrar há 7 dias ou mais ({inativos.length})</h2>
          <p className="mb-4 text-ink-soft">Quem some antes da prova costuma não voltar sozinho. Uma mensagem resolve muito.</p>
          <Table rows={inativos} cols={["ultimo", "acoes"]} />
        </section>
        <section aria-labelledby="vencendo" id="vencendo" className="scroll-mt-24">
          <h2 className={h2}>Vencendo nos próximos 15 dias ({vencendo.length})</h2>
          <p className="mb-4 text-ink-soft">Lembrete de renovação pelo WhatsApp e extensão em um clique.</p>
          <Table rows={vencendo} cols={["venc", "renovar"]} />
        </section>
        <section aria-labelledby="pais">
          <h2 id="pais" className={h2}>Resumo semanal para os responsáveis ({comResp.length})</h2>
          <p className="mb-4 text-ink-soft">A mensagem já vem pronta com aulas, questões e acerto da semana. Só aparecem alunos com WhatsApp do responsável cadastrado.</p>
          <Table rows={comResp} cols={["semana", "pais"]} />
        </section>
      </div>
    </>
  );
}
