import type { Metadata } from "next";
import { PageTitle } from "@/components/app/ui";
import { QuestaoForm } from "@/components/painel/ContentForms";
import { requireStaff } from "@/lib/auth";
import { assuntosDe, editableDisciplinas } from "@/lib/pism/painel";

export const metadata: Metadata = { title: "Nova questão" };

export default async function NovaQuestao() {
  const user = await requireStaff();
  const disc = await editableDisciplinas(user);
  const assuntos = await assuntosDe(disc.map((d) => d.id));
  return (
    <>
      <PageTitle title="Nova questão" back={{ href: "/painel/questoes", label: "Questões" }} />
      <div className="card max-w-3xl p-5 sm:p-7">
        {disc.length ? <QuestaoForm disciplinas={disc} assuntos={assuntos} v={{}} /> : <p className="text-ink-soft">Você ainda não tem disciplinas liberadas.</p>}
      </div>
    </>
  );
}
