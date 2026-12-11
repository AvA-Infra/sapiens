import type { Metadata } from "next";
import { Suspense } from "react";
import { ChartColumn } from "lucide-react";
import { DisciplinePill, EmptyState, PageTitle } from "@/components/app/ui";
import { requireStaff } from "@/lib/auth";
import { staffTurmas } from "@/lib/pism/painel";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Desempenho da turma" };

async function Report({ searchParams }: { searchParams: PageProps<"/painel/desempenho">["searchParams"] }) {
  const user = await requireStaff();
  const sp = await searchParams;
  const turmas = await staffTurmas(user);
  const turma = typeof sp.turma === "string" && turmas.some((t) => t.id === sp.turma) ? sp.turma : user.role === "admin" ? "" : (turmas[0]?.id ?? "");
  if (user.role !== "admin" && !turmas.length) return <EmptyState icon={ChartColumn} title="Sem turmas" text="Você ainda não está em nenhuma turma." />;
  const supabase = await createClient();
  const admin = createAdminClient();
  const [{ data: stats }, { data: disc }, { data: assuntos }] = await Promise.all([
    supabase.rpc("pism_acerto_por_assunto", { p_turma: turma || null }),
    admin.from("disciplinas").select("id, nome, cor").order("ordem"),
    admin.from("assuntos").select("id, titulo, modulo"),
  ]);
  const rows = (stats ?? []) as { disciplina_id: string; assunto_id: string | null; respostas: number; acertos: number }[];
  const porDisc = (disc ?? [])
    .map((d) => {
      const r = rows.filter((x) => x.disciplina_id === d.id);
      const t = r.reduce((a, x) => a + Number(x.respostas), 0);
      const c = r.reduce((a, x) => a + Number(x.acertos), 0);
      return { ...d, t, p: t ? Math.round((c / t) * 100) : null };
    })
    .filter((d) => d.t);
  const nomeAssunto = new Map((assuntos ?? []).map((a) => [a.id, `M${a.modulo} · ${a.titulo}`]));
  const nomeDisc = new Map((disc ?? []).map((d) => [d.id, d.nome]));
  const criticos = rows
    .filter((r) => r.assunto_id && Number(r.respostas) >= 10)
    .map((r) => ({ ...r, p: Math.round((Number(r.acertos) / Number(r.respostas)) * 100) }))
    .sort((a, b) => a.p - b.p)
    .slice(0, 10);

  return (
    <>
      <form className="mb-6 flex items-end gap-3">
        <label className="text-sm font-semibold text-navy-900">
          Turma
          <select name="turma" defaultValue={turma} className="input mt-1">
            {user.role === "admin" ? <option value="">Todas</option> : null}
            {turmas.map((t) => (
              <option key={t.id} value={t.id}>{t.nome}</option>
            ))}
          </select>
        </label>
        <button type="submit" className="min-h-11 rounded-xl border border-line px-4 font-semibold hover:bg-tint">Ver</button>
      </form>
      {porDisc.length ? (
        <div className="grid gap-10 lg:grid-cols-2">
          <section aria-labelledby="disc">
            <h2 id="disc" className="mb-4 font-display text-xl font-bold text-navy-900">Acerto por disciplina</h2>
            <ul className="space-y-3">
              {porDisc.map((d) => (
                <li key={d.id}>
                  <div className="flex justify-between text-sm">
                    <DisciplinePill nome={d.nome} cor={d.cor} />
                    <span className="num text-ink-soft"><strong className="text-ink">{d.p}%</strong> · {d.t} respostas</span>
                  </div>
                  <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-line" role="img" aria-label={`${d.nome}: ${d.p}%`}>
                    <div className="h-full rounded-full" style={{ width: `${d.p}%`, background: "var(--primary)" }} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="crit">
            <h2 id="crit" className="mb-1 font-display text-xl font-bold text-navy-900">Assuntos que pedem revisão</h2>
            <p className="mb-4 text-sm text-ink-soft">Menor acerto da turma (com pelo menos 10 respostas). Bons candidatos a uma live de revisão.</p>
            {criticos.length ? (
              <ol className="space-y-2">
                {criticos.map((c) => (
                  <li key={c.assunto_id} className="flex items-center justify-between gap-3 rounded-xl border border-line px-4 py-3">
                    <span>
                      <span className="block font-semibold text-ink">{nomeAssunto.get(c.assunto_id!) ?? "—"}</span>
                      <span className="text-sm text-ink-soft">{nomeDisc.get(c.disciplina_id)} · {c.respostas} respostas</span>
                    </span>
                    <span className="num font-bold text-red-700 dark:text-red-300">{c.p}%</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-ink-soft">Ainda poucas respostas por assunto.</p>
            )}
          </section>
        </div>
      ) : (
        <EmptyState icon={ChartColumn} title="Sem respostas ainda" text="Quando os alunos resolverem questões, o desempenho aparece aqui." />
      )}
    </>
  );
}

export default function DesempenhoTurma({ searchParams }: PageProps<"/painel/desempenho">) {
  return (
    <>
      <PageTitle title="Desempenho da turma" lead="Acertos no banco de questões, por disciplina e por assunto." />
      <Suspense fallback={<div className="skeleton h-96" />}>
        <Report searchParams={searchParams} />
      </Suspense>
    </>
  );
}
