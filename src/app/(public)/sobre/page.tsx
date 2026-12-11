import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { HeartHandshake, Target } from "lucide-react";
import { PageHeader, Pending, Section, SectionHeader, SplitLayout } from "@/components/ui/Section";
import { TeacherCard } from "@/components/ui/TeacherCard";
import { teachers } from "@/config/content";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Sobre e equipe",
  description:
    "A história do Aprovação PISM, nossos valores e os professores que dão aula no Centro de Campos.",
  path: "/sobre",
});

export default function SobrePage() {
  return (
    <>
      <PageHeader
        title="Um curso feito por empreendedoras, para quem quer passar no vestibular."
        crumbs={[{ label: "Sobre", href: "/sobre" }]}
      />

      <Section labelledBy="historia">
        <SplitLayout id="historia" title="Do presencial ao digital">
          <div className="max-w-2xl space-y-6 text-lead" data-reveal style={{ "--i": 1 } as CSSProperties}>
            <p className="text-ink">
              A escola nasceu como curso presencial no Centro de Campos dos Goytacazes, dentro do Shopping
              Avenida 28. Agora ganha o Aprovação PISM: turmas para cada módulo do PISM e uma plataforma para estudar também fora da sala.
            </p>
            <Pending>
              Conte a história real da escola: quando começou, quem fundou, o que motivou. Edite em{" "}
              <code>src/app/(public)/sobre/page.tsx</code>.
            </Pending>
          </div>
        </SplitLayout>
      </Section>

      <Section tone="soft" labelledBy="missao">
        {/* Missão e valores em duas colunas de texto, separadas por fio (sem cartões). */}
        <div className="grid gap-12 md:grid-cols-12 md:gap-10">
          <article className="border-t-2 border-navy-900 pt-6 md:col-span-5" data-reveal>
            <h2 id="missao" className="flex items-center gap-3 text-title text-navy-900">
              <Target className="size-6 shrink-0 text-brand" aria-hidden />
              Missão
            </h2>
            <div className="mt-6">
              <Pending>Texto da missão, nas palavras da escola.</Pending>
            </div>
          </article>
          <article className="border-t-2 border-navy-900 pt-6 md:col-span-6 md:col-start-7" data-reveal style={{ "--i": 1 } as CSSProperties}>
            <h2 className="flex items-center gap-3 text-title text-navy-900">
              <HeartHandshake className="size-6 shrink-0 text-brand" aria-hidden />
              Valores
            </h2>
            <p className="mt-6 text-lead text-ink">
              Somos uma empresa de empreendedoras e todo estudante é bem-vindo aqui, incluindo a comunidade LGBTQ+. Estudar
              para o vestibular já pesa o bastante; o ambiente não precisa pesar junto.
            </p>
          </article>
        </div>
      </Section>

      <Section labelledBy="equipe">
        <SectionHeader id="equipe" title="Professores" className="mb-14" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {teachers.map((t, i) => (
            <TeacherCard key={t.id} teacher={t} index={i} />
          ))}
        </div>
        <p className="mt-10 text-sm text-ink-soft">
          Edite nomes, matérias, bios e fotos em <code>src/config/content.ts</code>. Fotos ficam em <code>public/equipe</code>.
        </p>
      </Section>
    </>
  );
}
