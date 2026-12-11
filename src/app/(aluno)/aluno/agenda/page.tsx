import type { Metadata } from "next";
import { AgendaView, agendaRange, type AgendaViewMode } from "@/components/app/AgendaView";
import { PageTitle } from "@/components/app/ui";
import { KIND_LABEL, type AgendaKind } from "@/lib/pism/agenda";
import { loadAgenda } from "@/lib/pism/agenda-data";
import { getStudent, todayIso } from "@/lib/pism/aluno";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Agenda" };

const KINDS = Object.keys(KIND_LABEL) as AgendaKind[];

export default async function AgendaPage({ searchParams }: PageProps<"/aluno/agenda">) {
  await getStudent();
  const sp = await searchParams;
  const view: AgendaViewMode = sp.visao === "semana" || sp.visao === "lista" ? sp.visao : "mes";
  const today = todayIso();
  const refDay = typeof sp.data === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.data) ? sp.data : today;
  const tipos = typeof sp.tipos === "string" ? (sp.tipos.split(",").filter((t) => KINDS.includes(t as AgendaKind)) as AgendaKind[]) : KINDS;
  const { from, to } = agendaRange(view, refDay);
  const supabase = await createClient();
  const items = await loadAgenda(supabase, from, to, "/aluno");

  return (
    <>
      <PageTitle title="Agenda" lead="Lives, simulados, plantões, aulas presenciais e os prazos do PISM, num lugar só." />
      <AgendaView items={items} view={view} refDay={refDay} today={today} basePath="/aluno/agenda" kinds={KINDS} activeKinds={tipos.length ? tipos : KINDS} icsHref="/aluno/agenda/ics" />
    </>
  );
}
