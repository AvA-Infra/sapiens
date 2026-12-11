import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { UserPlus, Users } from "lucide-react";
import { EmptyState, ExampleTag, PageTitle } from "@/components/app/ui";
import { ActionButton } from "@/components/painel/forms";
import { Button } from "@/components/ui/Button";
import { requireAdmin } from "@/lib/auth";
import { extendAccess } from "@/lib/pism/admin-actions";
import { fmtDate } from "@/lib/pism/aluno";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Alunos e tokens" };

const STATUS: Record<string, { label: string; cls: string }> = {
  ativo: { label: "Ativo", cls: "bg-emerald-100 text-emerald-900" },
  pendente: { label: "Aguardando ativação", cls: "bg-amber-100 text-amber-900" },
  bloqueado: { label: "Bloqueado", cls: "bg-red-100 text-red-900" },
  vencido: { label: "Vencido", cls: "bg-line text-ink" },
};

async function List({ searchParams }: { searchParams: PageProps<"/painel/alunos">["searchParams"] }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const turma = typeof sp.turma === "string" ? sp.turma : "";
  const status = typeof sp.status === "string" ? sp.status : "";
  const admin = createAdminClient();
  const hoje = new Date().toISOString().slice(0, 10);
  let query = admin.from("acessos").select("id, nome, whatsapp, status, vencimento, is_demo, turmas(nome)").order("criado_em", { ascending: false }).limit(300);
  if (q) query = query.or(`nome.ilike.%${q.replace(/[%,()]/g, "")}%,whatsapp.ilike.%${q.replace(/[%,()]/g, "")}%`);
  if (turma) query = query.eq("turma_id", turma);
  if (status === "vencido") query = query.lt("vencimento", hoje);
  else if (status) query = query.eq("status", status);
  const [{ data: rows }, { data: turmas }] = await Promise.all([query, admin.from("turmas").select("id, nome").order("nome")]);

  return (
    <>
      <form className="mb-5 flex flex-wrap items-end gap-3" role="search">
        <label className="min-w-48 flex-1 text-sm font-semibold text-navy-900">
          Buscar
          <input name="q" defaultValue={q} placeholder="Nome ou WhatsApp" className="input mt-1" />
        </label>
        <label className="text-sm font-semibold text-navy-900">
          Turma
          <select name="turma" defaultValue={turma} className="input mt-1">
            <option value="">Todas</option>
            {(turmas ?? []).map((t) => (
              <option key={t.id} value={t.id}>
                {t.nome}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold text-navy-900">
          Situação
          <select name="status" defaultValue={status} className="input mt-1">
            <option value="">Todas</option>
            <option value="ativo">Ativos</option>
            <option value="pendente">Aguardando ativação</option>
            <option value="bloqueado">Bloqueados</option>
            <option value="vencido">Vencidos</option>
          </select>
        </label>
        <button type="submit" className="min-h-11 rounded-xl border border-line px-4 font-semibold hover:bg-tint">
          Filtrar
        </button>
      </form>
      {rows?.length ? (
        <>
        {/* Celular: um cartão por aluno, com as ações à mão. */}
        <ul className="space-y-3 md:hidden">
          {rows.map((a) => {
            const st = a.vencimento < hoje && a.status === "ativo" ? STATUS.vencido : STATUS[a.status];
            return (
              <li key={a.id} className="card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/painel/alunos/${a.id}`} className="font-semibold text-ink hover:text-primary hover:underline">
                      {a.nome}
                    </Link>
                    {a.is_demo ? <ExampleTag /> : null}
                    <span className="block text-sm text-ink-soft">{a.whatsapp}</span>
                  </div>
                  <span className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold ${st.cls}`}>{st.label}</span>
                </div>
                <p className="mt-2 text-sm text-ink-soft">
                  {(a.turmas as unknown as { nome: string } | null)?.nome} · vence{" "}
                  <span className="num">{fmtDate(`${a.vencimento}T12:00:00-03:00`, { day: "2-digit", month: "2-digit", year: "2-digit" })}</span>
                </p>
                <div className="mt-3 flex gap-2">
                  <ActionButton action={extendAccess.bind(null, a.id, 30)}>+30 dias</ActionButton>
                  <Link href={`/painel/alunos/${a.id}`} className="inline-flex min-h-10 items-center rounded-xl border border-line px-3 text-sm font-semibold hover:bg-tint">
                    Abrir
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="card hidden overflow-x-auto md:block">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead className="border-b border-line text-ink-soft">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Aluno</th>
                <th scope="col" className="px-4 py-3 font-semibold">Turma</th>
                <th scope="col" className="px-4 py-3 font-semibold">Situação</th>
                <th scope="col" className="px-4 py-3 font-semibold">Vence</th>
                <th scope="col" className="px-4 py-3 font-semibold"><span className="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((a) => {
                const st = a.vencimento < hoje && a.status === "ativo" ? STATUS.vencido : STATUS[a.status];
                return (
                  <tr key={a.id}>
                    <td className="px-4 py-3">
                      <Link href={`/painel/alunos/${a.id}`} className="font-semibold text-ink hover:text-primary hover:underline">
                        {a.nome}
                      </Link>
                      {a.is_demo ? <ExampleTag /> : null}
                      <span className="block text-ink-soft">{a.whatsapp}</span>
                    </td>
                    <td className="px-4 py-3">{(a.turmas as unknown as { nome: string } | null)?.nome}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${st.cls}`}>{st.label}</span>
                    </td>
                    <td className="num px-4 py-3">{fmtDate(`${a.vencimento}T12:00:00-03:00`, { day: "2-digit", month: "2-digit", year: "2-digit" })}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <ActionButton action={extendAccess.bind(null, a.id, 30)}>+30 dias</ActionButton>
                        <Link href={`/painel/alunos/${a.id}`} className="inline-flex min-h-10 items-center rounded-xl border border-line px-3 text-sm font-semibold hover:bg-tint">
                          Abrir
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
      ) : (
        <EmptyState icon={Users} title="Nenhum aluno encontrado" text={q || turma || status ? "Mude os filtros." : "Cadastre o primeiro aluno depois da venda no WhatsApp."} />
      )}
    </>
  );
}

export default function AlunosPage({ searchParams }: PageProps<"/painel/alunos">) {
  return (
    <>
      <PageTitle
        title="Alunos e tokens"
        lead="Venda fechada no WhatsApp? Cadastre o aluno e envie o token de ativação."
        actions={
          <Button href="/painel/alunos/novo">
            <UserPlus className="size-5" aria-hidden /> Novo aluno
          </Button>
        }
      />
      <Suspense fallback={<div className="skeleton h-96" />}>
        <List searchParams={searchParams} />
      </Suspense>
    </>
  );
}
