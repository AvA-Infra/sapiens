import type { Metadata } from "next";
import { ChartColumn } from "lucide-react";
import { EmptyState, PageTitle, Stat } from "@/components/app/ui";
import { PismCalculator } from "@/components/pism/PismCalculator";
import { getStudent, isoDay, todayIso } from "@/lib/pism/aluno";
import { getActivity } from "@/lib/pism/atividade";
import { getPismConfig } from "@/lib/pism/config";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Desempenho" };

type Resp = { correta: boolean | null; criado_em: string; questoes: { disciplina_id: string; assunto_id: string | null; disciplinas: { nome: string; cor: string } | null; assuntos: { titulo: string } | null } | null };

const addDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export default async function DesempenhoPage() {
  const { user, modulos } = await getStudent();
  const supabase = await createClient();
  const [{ data: resp }, { data: tents }, { count: aulasFeitas }, atividade, config] = await Promise.all([
    supabase.from("questao_respostas").select("correta, criado_em, questoes(disciplina_id, assunto_id, disciplinas(nome, cor), assuntos(titulo))").eq("user_id", user.id).order("criado_em", { ascending: false }).limit(5000),
    supabase.from("simulado_tentativas").select("nota, nota_max, enviado_em, simulados(titulo, modulo)").eq("user_id", user.id).neq("status", "em_andamento").order("enviado_em"),
    supabase.from("aula_progresso").select("aula_id", { count: "exact", head: true }).eq("user_id", user.id).eq("concluida", true),
    getActivity(user.id),
    getPismConfig(),
  ]);
  const rows = ((resp ?? []) as unknown as Resp[]).filter((r) => r.correta != null && r.questoes);
  const total = rows.length;
  const certas = rows.filter((r) => r.correta).length;

  const porDisc = new Map<string, { nome: string; cor: string; t: number; c: number }>();
  const porAssunto = new Map<string, { titulo: string; disc: string; t: number; c: number }>();
  for (const r of rows) {
    const q = r.questoes!;
    const d = porDisc.get(q.disciplina_id) ?? { nome: q.disciplinas?.nome ?? "Outra", cor: q.disciplinas?.cor ?? "#1f4fbf", t: 0, c: 0 };
    d.t++;
    if (r.correta) d.c++;
    porDisc.set(q.disciplina_id, d);
    if (q.assunto_id) {
      const a = porAssunto.get(q.assunto_id) ?? { titulo: q.assuntos?.titulo ?? "", disc: d.nome, t: 0, c: 0 };
      a.t++;
      if (r.correta) a.c++;
      porAssunto.set(q.assunto_id, a);
    }
  }
  const fracos = [...porAssunto.values()].filter((a) => a.t >= 3).sort((a, b) => a.c / a.t - b.c / b.t).slice(0, 5);

  // Questões por semana (8 semanas).
  const hoje = todayIso();
  const semanas = Array.from({ length: 8 }, (_, i) => addDays(hoje, -7 * (7 - i)));
  const porSemana = semanas.map((ini, i) => {
    const fim = i < 7 ? semanas[i + 1] : addDays(hoje, 1);
    const list = rows.filter((r) => {
      const d = isoDay(new Date(new Date(r.criado_em).toLocaleString("en-US", { timeZone: "America/Sao_Paulo" })));
      return d >= ini && d < fim;
    });
    return { ini, n: list.length, c: list.filter((r) => r.correta).length };
  });
  const maxSemana = Math.max(1, ...porSemana.map((s) => s.n));

  // Simulados e projeção do PISM por módulo (média do aproveitamento × nota máxima do módulo).
  const sims = (tents ?? []).filter((t) => t.nota != null && t.nota_max) as unknown as { nota: number; nota_max: number; enviado_em: string; simulados: { titulo: string; modulo: number } }[];
  const proj: Partial<Record<1 | 2 | 3, number>> = {};
  for (const m of [1, 2, 3] as const) {
    const list = sims.filter((s) => s.simulados.modulo === m);
    if (list.length) proj[m] = Math.round((list.reduce((a, s) => a + s.nota / s.nota_max, 0) / list.length) * config.calcMax[m] * 10) / 10;
  }

  // Constância: últimos 56 dias.
  const dias = Array.from({ length: 56 }, (_, i) => addDays(hoje, i - 55));

  if (!total && !sims.length && !aulasFeitas)
    return (
      <>
        <PageTitle title="Desempenho" />
        <EmptyState icon={ChartColumn} title="Ainda sem dados" text="Resolva questões, assista aulas e faça simulados. Seu desempenho aparece aqui." />
      </>
    );

  return (
    <>
      <PageTitle title="Desempenho" lead="Onde você está indo bem e onde vale a pena focar." />
      <section aria-label="Resumo" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat tone="primary" value={total ? `${Math.round((certas / total) * 100)}%` : "—"} label="de acerto geral" hint={`${certas} de ${total} questões`} />
        <Stat value={aulasFeitas ?? 0} label="aulas concluídas" />
        <Stat value={sims.length} label="simulados feitos" />
        <Stat value={atividade.sequencia} label="dias seguidos" hint={`${atividade.dias.size} dias de estudo em 60`} />
      </section>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <section aria-labelledby="disc">
          <h2 id="disc" className="mb-4 font-display text-xl font-bold text-navy-900">
            Acerto por disciplina
          </h2>
          {porDisc.size ? (
            <ul className="space-y-3">
              {[...porDisc.values()]
                .sort((a, b) => b.t - a.t)
                .map((d) => {
                  const p = Math.round((d.c / d.t) * 100);
                  return (
                    <li key={d.nome}>
                      <div className="flex justify-between text-sm">
                        <span className="font-semibold text-ink">{d.nome}</span>
                        <span className="num text-ink-soft">
                          <strong className="text-ink">{p}%</strong> · {d.t} questões
                        </span>
                      </div>
                      <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-line" role="img" aria-label={`${d.nome}: ${p}% de acerto`}>
                        <div className="h-full rounded-full" style={{ width: `${p}%`, background: "var(--primary)" }} />
                      </div>
                    </li>
                  );
                })}
            </ul>
          ) : (
            <p className="text-ink-soft">Resolva questões para ver.</p>
          )}
        </section>

        <section aria-labelledby="semanas">
          <h2 id="semanas" className="mb-4 font-display text-xl font-bold text-navy-900">
            Questões por semana
          </h2>
          <svg viewBox="0 -16 320 156" className="w-full max-w-xl" role="img" aria-label={`Questões nas últimas 8 semanas: ${porSemana.map((s) => s.n).join(", ")}`}>
            {porSemana.map((s, i) => {
              const h = (s.n / maxSemana) * 100;
              const hc = (s.c / maxSemana) * 100;
              return (
                <g key={s.ini} transform={`translate(${i * 40 + 6},0)`}>
                  <rect x="0" y={110 - h} width="28" height={h} rx="4" fill="var(--line-strong)" />
                  <rect x="0" y={110 - hc} width="28" height={hc} rx="4" fill="var(--primary)" />
                  <text x="14" y="126" textAnchor="middle" fontSize="9" fill="var(--ink-soft)">
                    {s.ini.slice(8)}/{s.ini.slice(5, 7)}
                  </text>
                  {s.n ? (
                    <text x="14" y={104 - h} textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--ink)">
                      {s.n}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </svg>
          <p className="mt-1 flex gap-4 text-xs text-ink-soft">
            <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-primary" aria-hidden /> certas</span>
            <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-line-strong" aria-hidden /> respondidas</span>
          </p>
        </section>

        <section aria-labelledby="fracos">
          <h2 id="fracos" className="mb-4 font-display text-xl font-bold text-navy-900">
            Assuntos para reforçar
          </h2>
          {fracos.length ? (
            <ol className="space-y-2">
              {fracos.map((a) => (
                <li key={a.titulo} className="flex items-center justify-between gap-3 rounded-xl border border-line px-4 py-3">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-ink">{a.titulo}</span>
                    <span className="text-sm text-ink-soft">{a.disc}</span>
                  </span>
                  <span className="num shrink-0 font-bold text-red-700 dark:text-red-300">{Math.round((a.c / a.t) * 100)}%</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-ink-soft">Responda pelo menos 3 questões de um assunto para ele entrar aqui.</p>
          )}
        </section>

        <section aria-labelledby="constancia">
          <h2 id="constancia" className="mb-4 font-display text-xl font-bold text-navy-900">
            Constância (8 semanas)
          </h2>
          <div className="grid w-fit grid-flow-col grid-rows-7 gap-1" role="img" aria-label={`${dias.filter((d) => atividade.dias.has(d)).length} dias com estudo nas últimas 8 semanas`}>
            {dias.map((d) => (
              <span key={d} title={d.split("-").reverse().join("/")} className={atividade.dias.has(d) ? "size-4 rounded-[4px] bg-primary sm:size-5" : "size-4 rounded-[4px] bg-line sm:size-5"} />
            ))}
          </div>
        </section>
      </div>

      {sims.length ? (
        <section aria-labelledby="sims" className="mt-10">
          <h2 id="sims" className="mb-4 font-display text-xl font-bold text-navy-900">
            Evolução nos simulados
          </h2>
          <ul className="space-y-2">
            {sims.map((s) => {
              const p = Math.round((s.nota / s.nota_max) * 100);
              return (
                <li key={s.enviado_em} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 sm:grid-cols-[14rem_1fr_auto]">
                  <span className="truncate font-semibold text-ink">{s.simulados.titulo}</span>
                  <span className="order-3 col-span-2 h-2.5 overflow-hidden rounded-full bg-line sm:order-none sm:col-span-1" aria-hidden>
                    <span className="block h-full rounded-full bg-primary" style={{ width: `${p}%` }} />
                  </span>
                  <span className="num font-bold text-ink">{p}%</span>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="projecao" className="mt-12">
        <h2 id="projecao" className="font-display text-xl font-bold text-navy-900">
          Projeção no PISM
        </h2>
        <p className="mb-5 mt-1 max-w-2xl text-ink-soft">
          {Object.keys(proj).length
            ? "Preenchemos com o seu aproveitamento médio nos simulados de cada módulo. Ajuste à vontade: é uma estimativa."
            : "Faça simulados para a projeção ser preenchida sozinha. Enquanto isso, teste com as notas que você espera tirar."}
        </p>
        <PismCalculator key={modulos.join(",")} max={config.calcMax} initial={proj} showCta={false} />
      </section>
    </>
  );
}
