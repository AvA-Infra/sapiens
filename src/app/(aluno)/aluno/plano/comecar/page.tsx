import type { Metadata } from "next";
import { PlanOnboarding } from "@/components/aluno/PlanOnboarding";
import { PageTitle } from "@/components/app/ui";
import { pismModules } from "@/config/content";
import { firstName, getStudent } from "@/lib/pism/aluno";
import type { Dia } from "@/lib/plano/gerar";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Montar plano de estudos" };

export default async function ComecarPage({ searchParams }: PageProps<"/aluno/plano/comecar">) {
  const { user, modulos } = await getStudent();
  const sp = await searchParams;
  const supabase = await createClient();
  const [{ data: perfil }, { data: disc }] = await Promise.all([
    supabase.from("plano_perfil").select("modulo, curso_pretendido, turno_escola, dificuldades, disponibilidade").eq("user_id", user.id).maybeSingle(),
    supabase.from("disciplinas").select("id, nome, cor").order("ordem"),
  ]);
  const mods = pismModules.filter((m) => modulos.length === 0 || modulos.includes(m.n)).map((m) => ({ n: m.n, name: `${m.name} (${m.year.replace(" do ensino médio", "")})` }));

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle
        back={perfil ? { href: "/aluno/plano", label: "Plano de estudos" } : undefined}
        title={sp.bemvindo ? `Bem-vindo(a), ${firstName(user.nome)}!` : perfil ? "Ajustar minha rotina" : "Vamos montar seu plano"}
        lead="Quatro perguntas rápidas. Com elas a gente organiza a sua semana: aulas, questões e revisões no tempo que você tem."
      />
      <PlanOnboarding
        modulos={mods}
        disciplinas={disc ?? []}
        initial={perfil ? { ...perfil, dificuldades: perfil.dificuldades ?? [], disponibilidade: perfil.disponibilidade as Partial<Record<Dia, number>> } : null}
      />
    </div>
  );
}
