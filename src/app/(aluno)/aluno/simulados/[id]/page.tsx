import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Clock, FileQuestion, Timer, Trophy } from "lucide-react";
import { StartExamButton } from "@/components/aluno/StartExamButton";
import { PageTitle } from "@/components/app/ui";
import { Countdown } from "@/components/pism/Countdown";
import { pismModules } from "@/config/content";
import { fmtDateTime, getStudent } from "@/lib/pism/aluno";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Simulado" };

export default async function SimuladoPage({ params }: PageProps<"/aluno/simulados/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { user } = await getStudent();
  const supabase = await createClient();
  const [{ data: s }, { data: t }, { count }] = await Promise.all([
    supabase.from("simulados").select("id, titulo, descricao, modulo, duracao_min, abre_em, fecha_em, ranking").eq("id", id).eq("publicado", true).maybeSingle(),
    supabase.from("simulado_tentativas").select("status").eq("simulado_id", id).eq("user_id", user.id).maybeSingle(),
    supabase.from("simulado_questoes").select("questao_id", { count: "exact", head: true }).eq("simulado_id", id),
  ]);
  if (!s) notFound();
  if (t && t.status !== "em_andamento") redirect(`/aluno/simulados/${id}/resultado`);
  const now = Date.now();
  const aberto = new Date(s.abre_em).getTime() <= now && new Date(s.fecha_em).getTime() > now;
  const futuro = new Date(s.abre_em).getTime() > now;

  return (
    <>
      <PageTitle back={{ href: "/aluno/simulados", label: "Simulados" }} title={s.titulo} lead={pismModules.find((m) => m.n === s.modulo)?.name} />
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="card space-y-5 p-6">
          {s.descricao ? <p className="whitespace-pre-line text-ink">{s.descricao}</p> : null}
          <ul className="grid gap-3 sm:grid-cols-2">
            <li className="flex items-center gap-3"><FileQuestion className="size-5 text-primary" aria-hidden /> {count ?? 0} questões</li>
            <li className="flex items-center gap-3"><Timer className="size-5 text-primary" aria-hidden /> {s.duracao_min} minutos de prova</li>
            <li className="flex items-center gap-3"><Clock className="size-5 text-primary" aria-hidden /> Aberto até {fmtDateTime(s.fecha_em)}</li>
            {s.ranking ? <li className="flex items-center gap-3"><Trophy className="size-5 text-primary" aria-hidden /> Com ranking da turma</li> : null}
          </ul>
          <div className="rounded-card bg-soft p-4 text-sm text-ink">
            <p className="font-semibold text-navy-900">Antes de começar</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>O tempo começa a contar quando você clicar em começar e não para se você sair.</li>
              <li>As respostas são salvas sozinhas. Se a internet cair, continue: elas sobem quando ela voltar.</li>
              <li>Nas discursivas, escreva ou mande a foto da resolução feita no papel.</li>
              <li>O gabarito sai quando o simulado fechar para a turma toda.</li>
            </ul>
          </div>
          {aberto ? (
            <StartExamButton simulado={s.id} label={t?.status === "em_andamento" ? "Continuar o simulado" : "Começar agora"} />
          ) : futuro ? (
            <Countdown target={s.abre_em} label="Abre em" />
          ) : (
            <p className="font-semibold text-ink-soft">Este simulado já fechou.</p>
          )}
        </div>
      </div>
    </>
  );
}
