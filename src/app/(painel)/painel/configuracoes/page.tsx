import type { Metadata } from "next";
import { PageTitle } from "@/components/app/ui";
import { ConfigForm } from "@/components/painel/AdminForms";
import { requireAdmin } from "@/lib/auth";
import { toLocalInput } from "@/lib/pism/painel";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Configurações" };

export default async function ConfigPage() {
  await requireAdmin();
  const { data: c } = await createAdminClient().from("pism_config").select("*").eq("id", 1).single();
  const max = (c?.calc_max ?? {}) as Record<string, number>;
  return (
    <>
      <PageTitle title="Configurações" lead="Valores usados no site público e na plataforma." />
      <div className="card max-w-3xl p-5 sm:p-7">
        <ConfigForm
          v={{
            prova_data: toLocalInput(c?.prova_data),
            prova_rotulo: c?.prova_rotulo ?? "PISM",
            max: { 1: max["1"] ?? 100, 2: max["2"] ?? 100, 3: max["3"] ?? 100 },
            limite: c?.limite_trocas_semana ?? 3,
            validade: c?.token_validade_dias ?? 7,
          }}
        />
      </div>
    </>
  );
}
