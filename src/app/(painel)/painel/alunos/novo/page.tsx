import type { Metadata } from "next";
import { PageTitle } from "@/components/app/ui";
import { NewStudentForm } from "@/components/painel/StudentForms";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Novo aluno" };

export default async function NovoAlunoPage() {
  await requireAdmin();
  const { data: turmas } = await createAdminClient().from("turmas").select("id, nome").eq("ativa", true).order("nome");
  const hoje = new Date();
  const fim = new Date(hoje);
  fim.setFullYear(fim.getFullYear() + 1);
  return (
    <>
      <PageTitle title="Novo aluno" back={{ href: "/painel/alunos", label: "Alunos" }} lead="O token aparece uma única vez, logo depois de salvar, com o botão para enviar pelo WhatsApp." />
      <div className="card max-w-3xl p-5 sm:p-7">
        {turmas?.length ? (
          <NewStudentForm turmas={turmas} defaults={{ inicio: hoje.toISOString().slice(0, 10), vencimento: fim.toISOString().slice(0, 10) }} />
        ) : (
          <p className="text-ink-soft">
            Crie uma turma antes. <a href="/painel/turmas" className="font-semibold text-brand underline">Ir para Turmas</a>
          </p>
        )}
      </div>
    </>
  );
}
