import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RefreshCw, Settings2 } from "lucide-react";
import { TaskCheck } from "@/components/aluno/TaskCheck";
import { PageTitle } from "@/components/app/ui";
import { Button } from "@/components/ui/Button";
import { getStudent, todayIso, weekStart } from "@/lib/pism/aluno";
import { regenerateWeek } from "@/lib/plano/actions";
import { DIA_LABEL, DIAS } from "@/lib/plano/gerar";
import { taskHref } from "@/lib/plano/links";
import { generateWeek } from "@/lib/plano/semana";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Plano de estudos" };

const addDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

type Row = { id: string; dia: string; tipo: "aula" | "questoes" | "revisao" | "simulado"; titulo: string; minutos: number; feita_em: string | null; aula_id: string | null; assunto_id: string | null; disciplina_id: string | null; disciplinas: { cor: string } | null };

export default async function PlanoPage({ searchParams }: PageProps<"/aluno/plano">) {
  const { user } = await getStudent();
  const sp = await searchParams;
  const supabase = await createClient();
  const { data: perfil } = await supabase.from("plano_perfil").select("modulo").eq("user_id", user.id).maybeSingle();
  if (!perfil) redirect("/aluno/plano/comecar");

  const semana = weekStart();
  const hoje = todayIso();
  const select = "id, dia, tipo, titulo, minutos, feita_em, aula_id, assunto_id, disciplina_id, disciplinas(cor)";
  let { data } = await supabase.from("plano_tarefas").select(select).eq("user_id", user.id).eq("semana", semana).order("dia").order("ordem");
  // Semana nova sem plano: monta na hora (o plano é refeito toda segunda com base na semana anterior).
  if (!data?.length) {
    await generateWeek(supabase, user.id, semana);
    ({ data } = await supabase.from("plano_tarefas").select(select).eq("user_id", user.id).eq("semana", semana).order("dia").order("ordem"));
  }
  const tasks = (data ?? []) as unknown as Row[];
  const feitas = tasks.filter((t) => t.feita_em).length;
  const minutos = tasks.reduce((s, t) => s + t.minutos, 0);

  return (
    <>
      <PageTitle
        title="Plano de estudos"
        lead={`Semana de ${new Date(`${semana}T12:00:00Z`).toLocaleDateString("pt-BR", { day: "numeric", month: "long", timeZone: "UTC" })}: ${feitas} de ${tasks.length} tarefas feitas · ${Math.round(minutos / 60)} h planejadas.`}
        actions={
          <>
            <form action={regenerateWeek}>
              <button type="submit" className="btn-press inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-4 font-semibold hover:bg-tint">
                <RefreshCw className="size-4" aria-hidden /> Refazer a semana
              </button>
            </form>
            <Button href="/aluno/plano/comecar" variant="secondary">
              <Settings2 className="size-4" aria-hidden /> Ajustar minha rotina
            </Button>
          </>
        }
      />
      {sp.novo ? <p className="mb-6 rounded-card bg-tint p-4 font-medium text-navy-900">Pronto! Montamos a sua semana. Toda segunda o plano se ajusta ao que você fez e ao seu desempenho.</p> : null}
      <p className="mb-6 text-sm text-ink-soft">
        Como o plano é montado: mais tempo para as disciplinas que você marcou como difíceis e para onde seu acerto está abaixo de 60%; aulas na ordem do conteúdo, seguidas de questões do mesmo assunto; revisão do caderno de erros no fim da semana.
      </p>
      <ol className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {DIAS.map((k, i) => {
          const dia = addDays(semana, i);
          const list = tasks.filter((t) => t.dia === dia);
          return (
            <li key={k} className={cn("rounded-card border border-line p-4", dia === hoje && "border-primary bg-tint/40", dia < hoje && "opacity-80")}>
              <h2 className="mb-3 flex items-baseline justify-between font-display text-lg font-bold text-navy-900">
                {DIA_LABEL[k]}
                {dia === hoje ? <span className="rounded-md bg-primary px-2 py-0.5 text-xs text-on-primary">Hoje</span> : <span className="num text-sm font-semibold text-ink-soft">{dia.slice(8)}/{dia.slice(5, 7)}</span>}
              </h2>
              {list.length ? (
                <ul className="space-y-2">
                  {list.map((t) => (
                    <TaskCheck key={t.id} task={{ id: t.id, tipo: t.tipo, titulo: t.titulo, minutos: t.minutos, feita: Boolean(t.feita_em), href: taskHref(t), cor: t.disciplinas?.cor ?? null }} />
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-ink-soft">Descanso.</p>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}
