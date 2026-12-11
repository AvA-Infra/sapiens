import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FileQuestion, Plus, Upload } from "lucide-react";
import { EmptyState, ExampleTag, PageTitle } from "@/components/app/ui";
import { Button } from "@/components/ui/Button";
import { requireStaff } from "@/lib/auth";
import { editableDisciplinas } from "@/lib/pism/painel";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Questões" };

const plain = (s: string) => s.replace(/\$\$?([^$]*)\$\$?/g, "$1").replace(/\*\*/g, "").slice(0, 160);

async function List({ searchParams }: { searchParams: PageProps<"/painel/questoes">["searchParams"] }) {
  const user = await requireStaff();
  const sp = await searchParams;
  const disc = await editableDisciplinas(user);
  const d = typeof sp.disciplina === "string" && disc.some((x) => x.id === sp.disciplina) ? sp.disciplina : "";
  const m = typeof sp.modulo === "string" && ["1", "2", "3"].includes(sp.modulo) ? Number(sp.modulo) : null;
  const page = Math.max(1, Number(sp.pagina) || 1);
  if (!disc.length) return <EmptyState icon={FileQuestion} title="Sem disciplinas liberadas" text="Peça à administração para liberar suas disciplinas." />;
  let q = createAdminClient()
    .from("questoes")
    .select("id, enunciado, modulo, tipo, dificuldade, publicada, is_demo, is_exemplo, disciplinas(nome)", { count: "exact" })
    .in("disciplina_id", d ? [d] : disc.map((x) => x.id))
    .order("criado_em", { ascending: false })
    .range((page - 1) * 30, page * 30 - 1);
  if (m) q = q.eq("modulo", m);
  const { data, count } = await q;
  return (
    <>
      <form className="mb-5 flex flex-wrap items-end gap-3">
        <label className="text-sm font-semibold text-navy-900">
          Disciplina
          <select name="disciplina" defaultValue={d} className="input mt-1">
            <option value="">Todas</option>
            {disc.map((x) => (
              <option key={x.id} value={x.id}>{x.nome}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold text-navy-900">
          Módulo
          <select name="modulo" defaultValue={m ?? ""} className="input mt-1">
            <option value="">Todos</option>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
          </select>
        </label>
        <button type="submit" className="min-h-11 rounded-xl border border-line px-4 font-semibold hover:bg-tint">Filtrar</button>
        <p className="ml-auto text-sm text-ink-soft">{count ?? 0} questões</p>
      </form>
      <ul className="card divide-y divide-line">
        {(data ?? []).map((x) => (
          <li key={x.id}>
            <Link href={`/painel/questoes/${x.id}`} className="block px-4 py-3 hover:bg-soft">
              <span className="flex flex-wrap items-center gap-2 text-xs font-semibold text-ink-soft">
                {(x.disciplinas as unknown as { nome: string } | null)?.nome} · M{x.modulo} · {x.tipo} · {["", "fácil", "média", "difícil"][x.dificuldade]}
                {!x.publicada ? <span className="rounded-md bg-line px-1.5 py-0.5 text-ink">fora do banco</span> : null}
                {x.is_exemplo || x.is_demo ? <ExampleTag /> : null}
              </span>
              <span className="mt-0.5 line-clamp-2 block text-ink">{plain(x.enunciado)}</span>
            </Link>
          </li>
        ))}
        {!data?.length ? <li className="p-6 text-center text-ink-soft">Nenhuma questão com esses filtros.</li> : null}
      </ul>
      <nav className="mt-4 flex justify-between" aria-label="Páginas">
        {page > 1 ? <a href={`?disciplina=${d}&modulo=${m ?? ""}&pagina=${page - 1}`} className="font-semibold text-brand underline">← Anteriores</a> : <span />}
        {(count ?? 0) > page * 30 ? <a href={`?disciplina=${d}&modulo=${m ?? ""}&pagina=${page + 1}`} className="font-semibold text-brand underline">Próximas →</a> : null}
      </nav>
    </>
  );
}

export default function PainelQuestoes({ searchParams }: PageProps<"/painel/questoes">) {
  return (
    <>
      <PageTitle
        title="Questões"
        actions={
          <>
            <Button href="/painel/questoes/importar" variant="secondary"><Upload className="size-5" aria-hidden /> Importar CSV</Button>
            <Button href="/painel/questoes/nova"><Plus className="size-5" aria-hidden /> Nova questão</Button>
          </>
        }
      />
      <Suspense fallback={<div className="skeleton h-96" />}>
        <List searchParams={searchParams} />
      </Suspense>
    </>
  );
}
