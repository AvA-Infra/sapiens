import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { HeartHandshake, Target } from "lucide-react";
import { Eyebrow, PageHeader, Pending, Section, SectionHeader, SectionTitle } from "@/components/ui/Section";
import { TeacherCard } from "@/components/ui/TeacherCard";
import { teachers } from "@/config/content";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Sobre e equipe",
  description:
    "A história da Sapiens Biomédicas, nossos valores e os professores que dão aula no Centro de Campos.",
  path: "/sobre",
});

export default function SobrePage() {
  return (
    <>
      <PageHeader
        eyebrow="Sobre"
        title="Um curso feito por empreendedoras, para quem quer entrar na área da saúde."
        crumbs={[{ label: "Sobre", href: "/sobre" }]}
      />

      <Section labelledBy="historia">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start" data-reveal>
            <Eyebrow>História</Eyebrow>
            <SectionTitle id="historia">Do presencial ao digital</SectionTitle>
          </div>
          <div className="space-y-6 text-lead" data-reveal style={{ "--i": 1 } as CSSProperties}>
            <p className="text-ink">
              A Sapiens nasceu como curso de Biomédicas presencial no Centro de Campos dos Goytacazes, dentro do Shopping
              Avenida 28. Agora ganha uma plataforma digital para que o aluno estude também fora da sala.
            </p>
            <Pending>
              Conte a história real da escola: quando começou, quem fundou, o que motivou. Edite em{" "}
              <code>src/app/(public)/sobre/page.tsx</code>.
            </Pending>
          </div>
        </div>
      </Section>

      <Section tone="soft" labelledBy="missao">
        <div className="grid gap-4 md:grid-cols-2">
          <article className="card spotlight p-8 sm:p-10" data-reveal>
            <span className="grid size-11 place-items-center rounded-control border border-line bg-sky-50 text-sky-600">
              <Target className="size-5" aria-hidden />
            </span>
            <h2 id="missao" className="mt-8 text-4xl font-bold text-navy-900">
              Missão
            </h2>
            <div className="mt-4">
              <Pending>Texto da missão, nas palavras da escola.</Pending>
            </div>
          </article>
          <article className="card spotlight p-8 sm:p-10" data-reveal style={{ "--i": 1 } as CSSProperties}>
            <span className="grid size-11 place-items-center rounded-control border border-line bg-sky-50 text-sky-600">
              <HeartHandshake className="size-5" aria-hidden />
            </span>
            <h2 className="mt-8 text-4xl font-bold text-navy-900">Valores</h2>
            <p className="mt-4 text-lg text-ink">
              Somos uma empresa de empreendedoras e todo estudante é bem-vindo aqui, incluindo a comunidade LGBTQ+. Estudar
              para o vestibular já pesa o bastante; o ambiente não precisa pesar junto.
            </p>
          </article>
        </div>
      </Section>

      <Section labelledBy="equipe">
        <SectionHeader id="equipe" eyebrow="Equipe" title="Professores" className="mb-14" />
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
