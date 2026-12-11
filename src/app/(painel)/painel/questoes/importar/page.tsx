import type { Metadata } from "next";
import { PageTitle } from "@/components/app/ui";
import { ImportForm } from "@/components/painel/ContentForms";
import { requireStaff } from "@/lib/auth";

export const metadata: Metadata = { title: "Importar questões" };

export default async function ImportarPage() {
  await requireStaff();
  return (
    <>
      <PageTitle title="Importar questões por CSV" back={{ href: "/painel/questoes", label: "Questões" }} />
      <div className="grid max-w-4xl gap-6 lg:grid-cols-2">
        <section className="card p-5 sm:p-6">
          <ImportForm />
        </section>
        <section className="space-y-2 text-sm text-ink-soft">
          <p>
            {/* Arquivo CSV gerado por rota, não uma página. */}
            <a href="/painel/questoes/importar/modelo" download className="font-semibold text-brand underline">Baixe o modelo</a> e preencha no Excel ou no Google Planilhas. Salve como CSV.
          </p>
          <p>Colunas: disciplina, modulo, dificuldade (1 a 3), tipo (objetiva ou discursiva), origem (pism, autoral, outra), origem_detalhe, assunto, enunciado, a, b, c, d, e, gabarito, resolucao.</p>
          <p>A disciplina pode ser o nome (Física) ou o código (fisica). O assunto precisa existir com o mesmo nome. Fórmulas entre $...$.</p>
          <p>Se uma linha tiver erro, nada é importado e a lista de erros aparece. Tudo entra como rascunho, fora do banco, para revisão.</p>
        </section>
      </div>
    </>
  );
}
