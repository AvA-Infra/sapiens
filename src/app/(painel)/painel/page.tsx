import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardList, MessagesSquare, Plus, Radio, UserPlus } from "lucide-react";
import { BlockTitle, PageTitle, Stat } from "@/components/app/ui";
import { Button } from "@/components/ui/Button";
import { requireStaff } from "@/lib/auth";
import { firstName, fmtDateTime, liveStatus } from "@/lib/pism/aluno";
import { getPendencias } from "@/lib/pism/painel";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Visão geral" };

export default async function PainelHome() {
  const user = await requireStaff();
  const admin = user.role === "admin";
  const supabase = await createClient();
  const hoje = new Date().toISOString().slice(0, 10);
  const em15 = new Date(Date.now() + 15 * 86_400_000).toISOString().slice(0, 10);
  const [p, ativos, pendentes, vencendo, lives] = await Promise.all([
    getPendencias(),
    supabase.from("acessos").select("id", { count: "exact", head: true }).eq("status", "ativo").gte("vencimento", hoje),
    supabase.from("acessos").select("id", { count: "exact", head: true }).eq("status", "pendente"),
    supabase.from("acessos").select("id", { count: "exact", head: true }).eq("status", "ativo").gte("vencimento", hoje).lte("vencimento", em15),
    supabase.from("lives").select("id, titulo, inicio, duracao_min").gte("inicio", new Date(Date.now() - 6 * 3_600_000).toISOString()).order("inicio").limit(5),
  ]);
  const proximas = (lives.data ?? []).filter((l) => liveStatus(l) !== "encerrada");

  return (
    <>
      <PageTitle
        title={`Olá, ${firstName(user.nome)}.`}
        lead={admin ? "Resumo da escola e do que precisa da sua atenção." : "O que precisa da sua atenção hoje."}
        actions={
          <>
            {admin ? (
              <Button href="/painel/alunos/novo">
                <UserPlus className="size-5" aria-hidden /> Novo aluno
              </Button>
            ) : null}
            <Button href="/painel/lives?nova=1" variant="secondary">
              <Plus className="size-5" aria-hidden /> Agendar live
            </Button>
          </>
        }
      />
      <section aria-label="Números" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {admin ? (
          <>
            <Stat tone="primary" value={ativos.count ?? 0} label="alunos com acesso ativo" />
            <Stat value={pendentes.count ?? 0} label="aguardando ativação" hint="token enviado, conta não criada" />
            <Stat value={vencendo.count ?? 0} label="vencem em 15 dias" />
          </>
        ) : null}
        <Stat value={p.correcoes} label="discursivas para corrigir" />
        {!admin ? <Stat value={p.duvidas} label="dúvidas sem resposta" /> : null}
      </section>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <section aria-labelledby="pendencias">
          <BlockTitle id="pendencias" title="Pendências" />
          <ul className="space-y-2">
            <li>
              <Link href="/painel/correcoes" className="card flex items-center gap-3 p-4 hover:border-primary">
                <ClipboardList className="size-6 text-primary" aria-hidden />
                <span className="flex-1 font-semibold text-ink">Correções de discursivas</span>
                <span className="num font-display text-2xl font-bold text-navy-900">{p.correcoes}</span>
              </Link>
            </li>
            <li>
              <Link href="/painel/duvidas" className="card flex items-center gap-3 p-4 hover:border-primary">
                <MessagesSquare className="size-6 text-primary" aria-hidden />
                <span className="flex-1 font-semibold text-ink">Dúvidas dos alunos</span>
                <span className="num font-display text-2xl font-bold text-navy-900">{p.duvidas}</span>
              </Link>
            </li>
            {admin && (vencendo.count ?? 0) > 0 ? (
              <li>
                <Link href="/painel/relatorios#vencendo" className="card flex items-center gap-3 p-4 hover:border-primary">
                  <UserPlus className="size-6 text-amber-600" aria-hidden />
                  <span className="flex-1 font-semibold text-ink">Acessos vencendo (renovação)</span>
                  <span className="num font-display text-2xl font-bold text-navy-900">{vencendo.count}</span>
                </Link>
              </li>
            ) : null}
          </ul>
        </section>
        <section aria-labelledby="lives">
          <BlockTitle id="lives" title="Próximas lives" href="/painel/lives" />
          {proximas.length ? (
            <ul className="space-y-2">
              {proximas.map((l) => (
                <li key={l.id} className="card flex items-center gap-3 p-4">
                  <Radio className={liveStatus(l) === "ao_vivo" ? "size-6 text-red-600" : "size-6 text-primary"} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-ink">{l.titulo}</span>
                    <span className="text-sm text-ink-soft">{liveStatus(l) === "ao_vivo" ? <strong className="text-red-600">AO VIVO AGORA</strong> : fmtDateTime(l.inicio)}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-card bg-soft p-4 text-ink-soft">Nenhuma live marcada.</p>
          )}
        </section>
      </div>
    </>
  );
}
