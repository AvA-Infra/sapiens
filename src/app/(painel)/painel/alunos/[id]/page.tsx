import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MessageCircle } from "lucide-react";
import { ExampleTag, PageTitle, Stat } from "@/components/app/ui";
import { ActionButton } from "@/components/painel/forms";
import { EditStudentForm, ReissueTokenForm } from "@/components/painel/StudentForms";
import { whatsappMessages } from "@/config/brand";
import { whatsappTo } from "@/config/site";
import { requireAdmin } from "@/lib/auth";
import { extendAccess, resetDevices, revokeTokens, setBlocked } from "@/lib/pism/admin-actions";
import { firstName, fmtDate, fmtDateTime } from "@/lib/pism/aluno";
import { timeAgo } from "@/lib/pism/device";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Aluno" };

async function Ficha({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const admin = createAdminClient();
  const { data: a } = await admin.from("acessos").select("*, turmas(nome)").eq("id", id).maybeSingle();
  if (!a) notFound();
  const [{ data: turmas }, { data: tokens }, sess, stats] = await Promise.all([
    admin.from("turmas").select("id, nome").order("nome"),
    admin.from("tokens_ativacao").select("id, final, expira_em, usado_em, revogado_em, criado_em").eq("acesso_id", id).order("criado_em", { ascending: false }).limit(5),
    a.user_id ? admin.from("sessoes").select("id, dispositivo, ip_aprox, criado_em, ultimo_acesso_em, encerrado_em, motivo_encerramento").eq("user_id", a.user_id).order("criado_em", { ascending: false }).limit(6) : Promise.resolve({ data: [] }),
    a.user_id
      ? Promise.all([
          admin.from("questao_respostas").select("id", { count: "exact", head: true }).eq("user_id", a.user_id),
          admin.from("aula_progresso").select("aula_id", { count: "exact", head: true }).eq("user_id", a.user_id).eq("concluida", true),
          admin.from("simulado_tentativas").select("id", { count: "exact", head: true }).eq("user_id", a.user_id).neq("status", "em_andamento"),
        ])
      : Promise.resolve(null),
  ]);
  const hoje = new Date().toISOString().slice(0, 10);
  const tokenValido = (tokens ?? []).find((t) => !t.usado_em && !t.revogado_em && t.expira_em > new Date().toISOString());
  const venc = fmtDate(`${a.vencimento}T12:00:00-03:00`, { day: "2-digit", month: "long", year: "numeric" });
  const h2 = "font-display text-xl font-bold text-navy-900";

  return (
    <>
      <PageTitle
        title={a.nome}
        back={{ href: "/painel/alunos", label: "Alunos" }}
        lead={
          <>
            {(a.turmas as { nome: string } | null)?.nome} · acesso até {venc}
            {a.vencimento < hoje ? <strong className="text-red-700"> (vencido)</strong> : null}
            {a.status === "bloqueado" ? <strong className="text-red-700"> · bloqueado</strong> : null}
            {a.status === "pendente" ? <strong className="text-amber-700"> · aguardando ativação</strong> : null}
            {a.is_demo ? <ExampleTag /> : null}
          </>
        }
        actions={
          <a href={whatsappTo(a.whatsapp, `Oi, ${firstName(a.nome)}! `)} target="_blank" rel="noopener noreferrer" className="btn-press inline-flex min-h-11 items-center gap-2 rounded-xl bg-whatsapp px-4 font-semibold text-white">
            <MessageCircle className="size-5" aria-hidden /> WhatsApp
          </a>
        }
      />

      {stats ? (
        <section aria-label="Uso" className="mb-8 grid grid-cols-3 gap-3">
          <Stat value={stats[1].count ?? 0} label="aulas concluídas" />
          <Stat value={stats[0].count ?? 0} label="questões" />
          <Stat value={stats[2].count ?? 0} label="simulados" />
        </section>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <section className="card p-5 sm:p-6" aria-labelledby="dados">
          <h2 id="dados" className={`${h2} mb-4`}>Dados e matrícula</h2>
          <EditStudentForm turmas={turmas ?? []} v={{ ...a, inicio: a.inicio, vencimento: a.vencimento }} />
        </section>

        <div className="space-y-6">
          <section className="card space-y-3 p-5" aria-labelledby="acesso">
            <h2 id="acesso" className={h2}>Acesso</h2>
            <p className="text-sm text-ink-soft">Estender a partir do vencimento atual (ou de hoje, se já venceu):</p>
            <div className="flex flex-wrap gap-2">
              {[30, 90, 180, 365].map((d) => (
                <ActionButton key={d} action={extendAccess.bind(null, a.id, d)}>
                  +{d} dias
                </ActionButton>
              ))}
            </div>
            <a href={whatsappTo(a.whatsapp, whatsappMessages.renovacao(firstName(a.nome), venc))} target="_blank" rel="noopener noreferrer" className="inline-block text-sm font-semibold text-brand underline">
              Mandar lembrete de renovação
            </a>
            <div className="border-t border-line pt-3">
              {a.status === "bloqueado" ? (
                <ActionButton action={setBlocked.bind(null, a.id, false)}>Desbloquear</ActionButton>
              ) : (
                <ActionButton action={setBlocked.bind(null, a.id, true)} confirm="Bloquear o acesso? O aluno sai de todos os aparelhos na hora." className="border-red-300 text-red-700 hover:bg-red-50">
                  Bloquear acesso
                </ActionButton>
              )}
            </div>
          </section>

          {!a.user_id ? (
            <section className="card space-y-3 p-5" aria-labelledby="token">
              <h2 id="token" className={h2}>Token de ativação</h2>
              {tokenValido ? (
                <p className="text-sm">
                  Token válido terminando em <strong className="font-mono">{tokenValido.final}</strong>, até {fmtDateTime(tokenValido.expira_em)}.
                </p>
              ) : (
                <p className="text-sm text-ink-soft">Nenhum token válido.</p>
              )}
              <ReissueTokenForm acessoId={a.id} />
              {tokenValido ? (
                <ActionButton action={revokeTokens.bind(null, a.id)} confirm="Revogar o token? Ele deixa de funcionar na hora.">
                  Revogar token
                </ActionButton>
              ) : null}
            </section>
          ) : (
            <section className="card space-y-3 p-5" aria-labelledby="aparelhos">
              <h2 id="aparelhos" className={h2}>Aparelhos</h2>
              <p className="text-sm text-ink-soft">Conta ativada em {a.ativado_em ? fmtDateTime(a.ativado_em) : "—"}.</p>
              <ul className="divide-y divide-line text-sm">
                {(sess.data ?? []).map((s) => (
                  <li key={s.id} className="py-2">
                    <span className="block font-semibold text-ink">{s.dispositivo}</span>
                    <span className="text-ink-soft">
                      {fmtDateTime(s.criado_em)}
                      {s.encerrado_em ? ` · encerrada (${s.motivo_encerramento ?? "—"})` : ` · ativa, ${timeAgo(s.ultimo_acesso_em)}`}
                    </span>
                  </li>
                ))}
              </ul>
              <ActionButton action={resetDevices.bind(null, a.user_id, a.id)} confirm="Desconectar todos os aparelhos e liberar as trocas da semana?">
                Zerar aparelhos
              </ActionButton>
            </section>
          )}
        </div>
      </div>
    </>
  );
}

export default function AlunoPage({ params }: PageProps<"/painel/alunos/[id]">) {
  return (
    <Suspense fallback={<div className="skeleton h-96" />}>
      <Ficha params={params as Promise<{ id: string }>} />
    </Suspense>
  );
}
