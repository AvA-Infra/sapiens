import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, ClipboardCheck, Flame, Megaphone, PlayCircle, Radio, Sparkles, Target } from "lucide-react";
import { BlockTitle, DisciplinePill, EmptyState, Stat } from "@/components/app/ui";
import { TaskCheck } from "@/components/aluno/TaskCheck";
import { Countdown } from "@/components/pism/Countdown";
import { Button } from "@/components/ui/Button";
import { firstName, fmtDateTime, fmtDay, fmtTime, getStudent, getUpcomingLives, liveStatus, todayIso } from "@/lib/pism/aluno";
import { getActivity } from "@/lib/pism/atividade";
import { getPismConfig } from "@/lib/pism/config";
import { taskHref } from "@/lib/plano/links";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Início" };

function greeting() {
  const h = Number(new Intl.DateTimeFormat("pt-BR", { hour: "numeric", hour12: false, timeZone: "America/Sao_Paulo" }).format(new Date()));
  return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
}

type Continue = {
  aula_id: string;
  posicao_seg: number;
  aulas: { titulo: string; duracao_seg: number | null; assuntos: { titulo: string; disciplinas: { nome: string; cor: string } } } | null;
};

export default async function AlunoHome() {
  const { user, turma } = await getStudent();
  const supabase = await createClient();
  const hoje = todayIso();
  const nowIso = new Date().toISOString();
  const em7 = new Date(Date.now() + 7 * 86_400_000).toISOString();

  const [config, atividade, { lives }, perfil, tarefas, continuar, simulados, tentativas, eventos, avisos] = await Promise.all([
    getPismConfig(),
    getActivity(user.id),
    getUpcomingLives(7),
    supabase.from("plano_perfil").select("user_id").eq("user_id", user.id).maybeSingle(),
    supabase
      .from("plano_tarefas")
      .select("id, tipo, titulo, minutos, feita_em, aula_id, assunto_id, disciplina_id, disciplinas(cor)")
      .eq("user_id", user.id)
      .eq("dia", hoje)
      .order("ordem"),
    supabase
      .from("aula_progresso")
      .select("aula_id, posicao_seg, aulas(titulo, duracao_seg, assuntos(titulo, disciplinas(nome, cor)))")
      .eq("user_id", user.id)
      .eq("concluida", false)
      .gt("posicao_seg", 5)
      .order("atualizado_em", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase.from("simulados").select("id, titulo, modulo, fecha_em, duracao_min").eq("publicado", true).lte("abre_em", nowIso).gte("fecha_em", nowIso).order("fecha_em"),
    supabase.from("simulado_tentativas").select("simulado_id, status").eq("user_id", user.id),
    supabase.from("eventos").select("id, titulo, tipo, inicio, local").gte("inicio", nowIso).lte("inicio", em7).order("inicio").limit(4),
    supabase.from("avisos").select("id, titulo, corpo, fixado, publicado_em").order("fixado", { ascending: false }).order("publicado_em", { ascending: false }).limit(2),
  ]);

  const status = new Map((tentativas.data ?? []).map((t) => [t.simulado_id, t.status]));
  const abertos = (simulados.data ?? []).filter((s) => status.get(s.id) !== "enviado" && status.get(s.id) !== "corrigido");
  const cont = continuar.data as unknown as Continue | null;
  const tasks = (tarefas.data ?? []).map((t) => ({
    id: t.id,
    tipo: t.tipo as "aula" | "questoes" | "revisao" | "simulado",
    titulo: t.titulo,
    minutos: t.minutos,
    feita: Boolean(t.feita_em),
    href: taskHref(t),
    cor: (t.disciplinas as unknown as { cor: string } | null)?.cor ?? null,
  }));
  const feitas = tasks.filter((t) => t.feita).length;

  const agenda = [
    ...lives.map((l) => ({ id: `l-${l.id}`, titulo: l.titulo, inicio: l.inicio, tipo: "Ao vivo", href: `/aluno/ao-vivo/${l.id}`, agora: liveStatus(l) === "ao_vivo" })),
    ...(eventos.data ?? []).map((e) => ({ id: `e-${e.id}`, titulo: e.titulo, inicio: e.inicio, tipo: e.local ?? "Agenda", href: "/aluno/agenda", agora: false })),
  ]
    .sort((a, b) => a.inicio.localeCompare(b.inicio))
    .slice(0, 4);

  return (
    <div className="space-y-10">
      {/* Cabeçalho: cumprimento, turma e contagem para a prova */}
      <section className="grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-end">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-brand">
            <span aria-hidden className="size-2 rounded-full bg-primary" /> {turma?.nome ?? "Aprovação PISM"}
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold text-ink sm:text-5xl">
            {greeting()}, {firstName(user.apelido || user.nome)}.
          </h1>
          <p className="mt-2 text-lg text-ink-soft">
            {tasks.length
              ? feitas === tasks.length
                ? "Tudo feito por hoje. Mandou bem."
                : `Hoje: ${tasks.length - feitas} ${tasks.length - feitas === 1 ? "tarefa" : "tarefas"} no seu plano.`
              : "Bora estudar um pouco hoje?"}
          </p>
        </div>
        {config.provaData && new Date(config.provaData).getTime() > Date.now() ? (
          <div className="rounded-card border border-line bg-surface p-5 lg:justify-self-end">
            <Countdown target={config.provaData} label={`Faltam para o ${config.provaRotulo}`} compact />
          </div>
        ) : null}
      </section>

      {/* Números rápidos */}
      <section aria-label="Seus números" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat
          tone="primary"
          value={
            <span className="inline-flex items-center gap-1.5">
              <Flame className="size-7" aria-hidden /> {atividade.sequencia}
            </span>
          }
          label={atividade.sequencia === 1 ? "dia seguido" : "dias seguidos"}
        />
        <Stat value={atividade.questoesSemana} label="questões na semana" />
        <Stat value={atividade.acertoSemana != null ? `${atividade.acertoSemana}%` : "—"} label="de acerto na semana" />
        <Stat value={tasks.length ? `${feitas}/${tasks.length}` : "—"} label="tarefas de hoje" />
      </section>

      <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-10">
          {/* Continuar assistindo */}
          {cont?.aulas ? (
            <section aria-labelledby="continuar">
              <BlockTitle id="continuar" title="Continuar de onde parou" />
              <Link href={`/aluno/aulas/${cont.aula_id}`} className="card group flex items-center gap-4 p-4 transition-colors hover:border-primary sm:p-5">
                <span className="grid size-14 shrink-0 place-items-center rounded-card bg-tint text-primary">
                  <PlayCircle className="size-8" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <DisciplinePill nome={cont.aulas.assuntos.disciplinas.nome} cor={cont.aulas.assuntos.disciplinas.cor} />
                  <span className="mt-1 block truncate font-semibold text-navy-900 group-hover:text-primary">{cont.aulas.titulo}</span>
                  <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-line">
                    <span
                      className="block h-full rounded-full bg-primary"
                      style={{ width: `${Math.min(100, (cont.posicao_seg / Math.max(1, cont.aulas.duracao_seg ?? 600)) * 100)}%` }}
                    />
                  </span>
                </span>
              </Link>
            </section>
          ) : null}

          {/* Plano de hoje */}
          <section aria-labelledby="hoje">
            <BlockTitle id="hoje" title="Seu plano para hoje" href="/aluno/plano" linkLabel="Semana inteira" />
            {!perfil.data ? (
              <EmptyState
                icon={Target}
                title="Monte seu plano de estudos"
                text="Responda 4 perguntas rápidas e a gente organiza a sua semana: aulas, questões e revisões no tempo que você tem."
                action={<Button href="/aluno/plano/comecar">Montar meu plano</Button>}
              />
            ) : tasks.length ? (
              <ul className="space-y-2">
                {tasks.map((t) => (
                  <TaskCheck key={t.id} task={t} />
                ))}
              </ul>
            ) : (
              <EmptyState icon={Sparkles} title="Dia livre no seu plano" text="Que tal resolver algumas questões ou revisar o caderno de erros?" action={<Button href="/aluno/questoes" variant="secondary">Resolver questões</Button>} />
            )}
          </section>
        </div>

        <div className="space-y-10">
          {/* Simulados abertos */}
          <section aria-labelledby="simulados-abertos">
            <BlockTitle id="simulados-abertos" title="Simulados abertos" href="/aluno/simulados" />
            {abertos.length ? (
              <ul className="space-y-2">
                {abertos.slice(0, 3).map((s) => (
                  <li key={s.id}>
                    <Link href={`/aluno/simulados/${s.id}`} className="card flex items-center gap-3 p-4 hover:border-primary">
                      <ClipboardCheck className="size-6 shrink-0 text-primary" aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-navy-900">{s.titulo}</span>
                        <span className="text-sm text-ink-soft">
                          {status.get(s.id) === "em_andamento" ? "Em andamento · " : ""}Fecha {fmtDateTime(s.fecha_em)}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-card bg-soft p-4 text-ink-soft">Nenhum simulado aberto agora.</p>
            )}
          </section>

          {/* Próximos compromissos */}
          <section aria-labelledby="proximos">
            <BlockTitle id="proximos" title="Próximos dias" href="/aluno/agenda" linkLabel="Agenda" />
            {agenda.length ? (
              <ul className="space-y-2">
                {agenda.map((a) => (
                  <li key={a.id}>
                    <Link href={a.href} className="card flex items-center gap-3 p-4 hover:border-primary">
                      {a.agora ? (
                        <Radio className="size-6 shrink-0 text-red-600" aria-hidden />
                      ) : (
                        <CalendarDays className="size-6 shrink-0 text-primary" aria-hidden />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-navy-900">{a.titulo}</span>
                        <span className="text-sm text-ink-soft">
                          {a.agora ? <strong className="text-red-600">AO VIVO AGORA</strong> : `${fmtDay(a.inicio)}, ${fmtTime(a.inicio)}`} · {a.tipo}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-card bg-soft p-4 text-ink-soft">Nada marcado para os próximos 7 dias.</p>
            )}
          </section>

          {/* Avisos */}
          {avisos.data?.length ? (
            <section aria-labelledby="avisos-recentes">
              <BlockTitle id="avisos-recentes" title="Avisos" href="/aluno/avisos" />
              <ul className="space-y-2">
                {avisos.data.map((a) => (
                  <li key={a.id} className="card p-4">
                    <p className="flex items-center gap-2 font-semibold text-navy-900">
                      <Megaphone className="size-4 shrink-0 text-primary" aria-hidden /> {a.titulo}
                    </p>
                    <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{a.corpo}</p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
