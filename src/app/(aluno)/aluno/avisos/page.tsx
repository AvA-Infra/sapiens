import type { Metadata } from "next";
import { Megaphone, Pin } from "lucide-react";
import { EmptyState, PageTitle } from "@/components/app/ui";
import { fmtDateTime, getStaffNames, getStudent } from "@/lib/pism/aluno";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Avisos" };

export default async function AvisosPage() {
  await getStudent();
  const supabase = await createClient();
  const [{ data }, equipe] = await Promise.all([
    supabase.from("avisos").select("id, titulo, corpo, fixado, publicado_em, autor_id, turma_id").order("fixado", { ascending: false }).order("publicado_em", { ascending: false }).limit(50),
    getStaffNames(),
  ]);
  return (
    <>
      <PageTitle title="Avisos" lead="Recados da escola e dos professores para a sua turma." />
      {data?.length ? (
        <ul className="max-w-3xl space-y-3">
          {data.map((a) => (
            <li key={a.id} className={a.fixado ? "card border-primary p-5" : "card p-5"}>
              <p className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
                {a.fixado ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-brand">
                    <Pin className="size-4" aria-hidden /> Fixado
                  </span>
                ) : null}
                {fmtDateTime(a.publicado_em)}
                {a.autor_id && equipe.get(a.autor_id) ? ` · ${equipe.get(a.autor_id)}` : ""}
                {a.turma_id ? "" : " · Para todos"}
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-navy-900">{a.titulo}</h2>
              <p className="mt-2 whitespace-pre-line text-ink">{a.corpo}</p>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={Megaphone} title="Nenhum aviso por enquanto" />
      )}
    </>
  );
}
