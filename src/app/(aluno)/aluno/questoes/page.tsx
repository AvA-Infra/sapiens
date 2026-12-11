import type { Metadata } from "next";
import Link from "next/link";
import { BookX, FileQuestion, SlidersHorizontal } from "lucide-react";
import { QuestionCard } from "@/components/aluno/QuestionCard";
import { EmptyState, PageTitle } from "@/components/app/ui";
import { Button } from "@/components/ui/Button";
import { pismModules } from "@/config/content";
import { getStudent } from "@/lib/pism/aluno";
import { loadAnswerState, QUESTION_FIELDS, toView, type QuestionRow } from "@/lib/pism/questoes-data";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Questões" };

const PER_PAGE = 10;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const isUuid = (v: string) => /^[0-9a-f-]{36}$/i.test(v);

export default async function QuestoesPage({ searchParams }: PageProps<"/aluno/questoes">) {
  const { user, modulos } = await getStudent();
  const sp = await searchParams;
  const f = {
    modulo: Number(one(sp.modulo)) || 0,
    disciplina: isUuid(one(sp.disciplina)) ? one(sp.disciplina) : "",
    assunto: isUuid(one(sp.assunto)) ? one(sp.assunto) : "",
    dificuldade: Number(one(sp.dificuldade)) || 0,
    origem: ["pism", "autoral", "outra"].includes(one(sp.origem)) ? one(sp.origem) : "",
    status: ["nao", "erradas", "certas", "favoritas"].includes(one(sp.status)) ? one(sp.status) : "",
    pagina: Math.max(1, Number(one(sp.pagina)) || 1),
  };
  const supabase = await createClient();
  const [disc, assuntos, reservadas, estado] = await Promise.all([
    supabase.from("disciplinas").select("id, nome").order("ordem"),
    supabase.from("assuntos").select("id, titulo, disciplina_id, modulo").order("ordem"),
    supabase.rpc("pism_questoes_reservadas"),
    loadAnswerState(supabase, user.id),
  ]);

  let query = supabase.from("questoes").select(QUESTION_FIELDS).eq("publicada", true).order("criado_em", { ascending: false }).limit(1000);
  if (f.modulo && modulos.includes(f.modulo)) query = query.eq("modulo", f.modulo);
  if (f.disciplina) query = query.eq("disciplina_id", f.disciplina);
  if (f.assunto) query = query.eq("assunto_id", f.assunto);
  if (f.dificuldade) query = query.eq("dificuldade", f.dificuldade);
  if (f.origem) query = query.eq("origem", f.origem);
  const { data } = await query;

  const bloqueadas = new Set(((reservadas.data ?? []) as unknown as string[]).map(String));
  let rows = ((data ?? []) as unknown as QuestionRow[]).filter((q) => !bloqueadas.has(q.id));
  if (f.status === "nao") rows = rows.filter((q) => !estado.ultima.has(q.id));
  if (f.status === "erradas") rows = rows.filter((q) => estado.ultima.get(q.id)?.correta === false);
  if (f.status === "certas") rows = rows.filter((q) => estado.ultima.get(q.id)?.correta === true);
  if (f.status === "favoritas") rows = rows.filter((q) => estado.favoritas.has(q.id));

  const total = rows.length;
  const paginas = Math.max(1, Math.ceil(total / PER_PAGE));
  const pagina = Math.min(f.pagina, paginas);
  const page = rows.slice((pagina - 1) * PER_PAGE, pagina * PER_PAGE);
  const assuntosVisiveis = (assuntos.data ?? []).filter((a) => modulos.includes(a.modulo) && (!f.disciplina || a.disciplina_id === f.disciplina));
  const link = (p: number) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(f)) if (v && k !== "pagina") q.set(k, String(v));
    q.set("pagina", String(p));
    return `/aluno/questoes?${q}`;
  };
  const select = "input min-h-11 py-2";

  return (
    <>
      <PageTitle
        title="Banco de questões"
        lead="Resolva, veja a correção na hora e a resolução comentada. Os erros vão para o seu caderno de erros."
        actions={
          <Button href="/aluno/questoes/caderno" variant="secondary">
            <BookX className="size-5" aria-hidden /> Caderno de erros
          </Button>
        }
      />

      <form method="get" className="card mb-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Filtros">
        {modulos.length > 1 ? (
          <label className="text-sm font-semibold text-navy-900">
            Módulo
            <select name="modulo" defaultValue={f.modulo || ""} className={select}>
              <option value="">Todos os meus</option>
              {modulos.map((m) => (
                <option key={m} value={m}>
                  {pismModules.find((x) => x.n === m)?.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <label className="text-sm font-semibold text-navy-900">
          Disciplina
          <select name="disciplina" defaultValue={f.disciplina} className={select}>
            <option value="">Todas</option>
            {(disc.data ?? []).map((d) => (
              <option key={d.id} value={d.id}>
                {d.nome}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold text-navy-900">
          Assunto
          <select name="assunto" defaultValue={f.assunto} className={select}>
            <option value="">Todos</option>
            {assuntosVisiveis.map((a) => (
              <option key={a.id} value={a.id}>
                {a.titulo}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold text-navy-900">
          Dificuldade
          <select name="dificuldade" defaultValue={f.dificuldade || ""} className={select}>
            <option value="">Todas</option>
            <option value="1">Fácil</option>
            <option value="2">Média</option>
            <option value="3">Difícil</option>
          </select>
        </label>
        <label className="text-sm font-semibold text-navy-900">
          Origem
          <select name="origem" defaultValue={f.origem} className={select}>
            <option value="">Todas</option>
            <option value="pism">Provas do PISM</option>
            <option value="autoral">Autorais</option>
            <option value="outra">Outros vestibulares</option>
          </select>
        </label>
        <label className="text-sm font-semibold text-navy-900">
          Mostrar
          <select name="status" defaultValue={f.status} className={select}>
            <option value="">Todas</option>
            <option value="nao">Não respondidas</option>
            <option value="erradas">Que errei</option>
            <option value="certas">Que acertei</option>
            <option value="favoritas">Favoritas</option>
          </select>
        </label>
        <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-1">
          <button type="submit" className="btn-press inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-navy-900 px-4 font-semibold text-paper dark:bg-primary">
            <SlidersHorizontal className="size-4" aria-hidden /> Filtrar
          </button>
          <Link href="/aluno/questoes" className="inline-flex min-h-11 items-center rounded-xl px-3 font-semibold text-ink-soft hover:bg-tint">
            Limpar
          </Link>
        </div>
      </form>

      <p className="mb-4 text-sm text-ink-soft" aria-live="polite">
        {total} {total === 1 ? "questão" : "questões"}
        {paginas > 1 ? ` · página ${pagina} de ${paginas}` : ""}
      </p>

      {page.length ? (
        <div className="space-y-4">
          {page.map((q, i) => (
            <QuestionCard key={q.id} q={toView(q, { favorita: estado.favoritas.has(q.id), ultima: estado.ultima.get(q.id), numero: (pagina - 1) * PER_PAGE + i + 1 })} />
          ))}
        </div>
      ) : (
        <EmptyState icon={FileQuestion} title="Nenhuma questão com esses filtros" text="Tente tirar algum filtro." action={<Button href="/aluno/questoes" variant="secondary">Limpar filtros</Button>} />
      )}

      {paginas > 1 ? (
        <nav aria-label="Páginas" className="mt-8 flex items-center justify-between gap-3">
          {pagina > 1 ? <Button href={link(pagina - 1)} variant="secondary">← Anteriores</Button> : <span />}
          {pagina < paginas ? <Button href={link(pagina + 1)} variant="secondary">Próximas →</Button> : <span />}
        </nav>
      ) : null}
    </>
  );
}
