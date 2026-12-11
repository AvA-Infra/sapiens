import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTitle } from "@/components/app/ui";
import { requireAdmin } from "@/lib/auth";
import { fmtDateTime } from "@/lib/pism/aluno";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Auditoria" };

async function Log({ searchParams }: { searchParams: PageProps<"/painel/auditoria">["searchParams"] }) {
  await requireAdmin();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.pagina) || 1);
  const admin = createAdminClient();
  const { data: rows } = await admin.from("auditoria").select("id, ator_id, acao, entidade, entidade_id, detalhes, criado_em").order("criado_em", { ascending: false }).range((page - 1) * 50, page * 50 - 1);
  const ids = [...new Set((rows ?? []).map((r) => r.ator_id).filter(Boolean))] as string[];
  const { data: atores } = ids.length ? await admin.from("profiles").select("id, nome").in("id", ids) : { data: [] };
  const nome = new Map((atores ?? []).map((a) => [a.id, a.nome]));
  return (
    <>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="border-b border-line text-ink-soft">
            <tr>
              <th scope="col" className="px-4 py-3">Quando</th>
              <th scope="col" className="px-4 py-3">Quem</th>
              <th scope="col" className="px-4 py-3">O quê</th>
              <th scope="col" className="px-4 py-3">Detalhes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {(rows ?? []).map((r) => (
              <tr key={r.id}>
                <td className="num whitespace-nowrap px-4 py-2.5">{fmtDateTime(r.criado_em)}</td>
                <td className="px-4 py-2.5">{r.ator_id ? (nome.get(r.ator_id) ?? "—") : "Sistema"}</td>
                <td className="px-4 py-2.5 font-semibold">
                  {r.acao} <span className="font-normal text-ink-soft">({r.entidade})</span>
                </td>
                <td className="max-w-xs truncate px-4 py-2.5 font-mono text-xs text-ink-soft" title={JSON.stringify(r.detalhes)}>
                  {Object.keys(r.detalhes ?? {}).length ? JSON.stringify(r.detalhes) : ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <nav className="mt-4 flex justify-between" aria-label="Páginas">
        {page > 1 ? <a href={`?pagina=${page - 1}`} className="font-semibold text-brand underline">← Mais recentes</a> : <span />}
        {(rows ?? []).length === 50 ? <a href={`?pagina=${page + 1}`} className="font-semibold text-brand underline">Mais antigos →</a> : null}
      </nav>
    </>
  );
}

export default function AuditoriaPage({ searchParams }: PageProps<"/painel/auditoria">) {
  return (
    <>
      <PageTitle title="Auditoria" lead="Tudo o que a equipe fez de sensível: cadastros, tokens, bloqueios, permissões, publicações." />
      <Suspense fallback={<div className="skeleton h-96" />}>
        <Log searchParams={searchParams} />
      </Suspense>
    </>
  );
}
