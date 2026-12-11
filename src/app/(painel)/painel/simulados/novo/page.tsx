import type { Metadata } from "next";
import { PageTitle } from "@/components/app/ui";
import { SimuladoForm } from "@/components/painel/ContentForms";
import { requireStaff } from "@/lib/auth";
import { toLocalInput } from "@/lib/pism/painel";
import { simuladoFormData } from "@/lib/pism/painel-sim";

export const metadata: Metadata = { title: "Novo simulado" };

export default async function NovoSimulado() {
  const user = await requireStaff();
  const { turmas, questoes } = await simuladoFormData(user);
  const abre = new Date(Date.now() + 86_400_000);
  abre.setUTCHours(11, 0, 0, 0);
  return (
    <>
      <PageTitle title="Novo simulado" back={{ href: "/painel/simulados", label: "Simulados" }} />
      <div className="card max-w-4xl p-5 sm:p-7">
        <SimuladoForm turmas={turmas} questoes={questoes} travado={false} v={{ abre_em: toLocalInput(abre.toISOString()), fecha_em: toLocalInput(new Date(abre.getTime() + 7 * 86_400_000).toISOString()) }} />
      </div>
    </>
  );
}
