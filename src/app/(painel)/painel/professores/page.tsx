import type { Metadata } from "next";
import { PageTitle } from "@/components/app/ui";
import { TeacherCreateForm, TeacherPermsForm } from "@/components/painel/AdminForms";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Professores" };

export default async function ProfessoresPage() {
  const me = await requireAdmin();
  const admin = createAdminClient();
  const [{ data: profs }, { data: disc }, { data: pd }] = await Promise.all([
    admin.from("profiles").select("id, nome, role, is_demo").in("role", ["professor", "admin"]).order("role").order("nome"),
    admin.from("disciplinas").select("id, nome").order("ordem"),
    admin.from("professor_disciplinas").select("professor_id, disciplina_id"),
  ]);
  return (
    <>
      <PageTitle title="Professores e equipe" lead="Professores editam só as disciplinas marcadas. Administração vê e edita tudo." />
      <section className="card mb-8 p-5 sm:p-6" aria-labelledby="novo">
        <h2 id="novo" className="mb-4 font-display text-xl font-bold text-navy-900">Nova conta da equipe</h2>
        <TeacherCreateForm disciplinas={disc ?? []} />
      </section>
      <ul className="space-y-3">
        {(profs ?? []).map((p) => (
          <li key={p.id}>
            <details className="card p-5">
              <summary className="cursor-pointer font-semibold text-ink">
                {p.nome} <span className="text-sm font-normal text-ink-soft">· {p.role === "admin" ? "Administração" : "Professor(a)"}{p.id === me.id ? " · você" : ""}</span>
              </summary>
              <div className="mt-4 border-t border-line pt-4">
                <TeacherPermsForm id={p.id} papel={p.role} self={p.id === me.id} disciplinas={disc ?? []} marcadas={(pd ?? []).filter((x) => x.professor_id === p.id).map((x) => x.disciplina_id)} />
              </div>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
