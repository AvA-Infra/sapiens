import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { MessageCircle } from "lucide-react";
import { ApprovedWall } from "@/components/ApprovedWall";
import { InstagramIcon } from "@/components/brand/InstagramIcon";
import { Counter } from "@/components/motion/Counter";
import { Button } from "@/components/ui/Button";
import { PageHeader, Pending, Section } from "@/components/ui/Section";
import { approved } from "@/config/content";
import { site, whatsappLink } from "@/config/site";
import { totals } from "@/lib/approved-stats";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Quem cursa, aprova",
  description:
    "Aprovações de alunos da Sapiens em Medicina e em outros cursos, com as publicações originais do Instagram.",
  path: "/quem-cursa-aprova",
});

export default function QuemCursaAprovaPage() {
  const stats = [
    { value: totals.approvals, label: "aprovações publicadas" },
    { value: totals.medicine, label: "em Medicina" },
    { value: totals.institutions, label: "instituições" },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Aprovados"
        title="Quem cursa, aprova."
        intro="Cada aprovação abaixo foi publicada no Instagram da Sapiens. Busque pelo nome, filtre por área, faculdade e ano, e abra a publicação original em cada cartão."
        crumbs={[{ label: "Quem cursa, aprova", href: "/quem-cursa-aprova" }]}
      >
        <dl className="grid w-full max-w-2xl grid-cols-3 divide-x divide-line rounded-card border border-line bg-surface shadow-card">
          {stats.map((s, i) => (
            <div key={s.label} className="flex flex-col-reverse px-4 py-4 sm:px-6 sm:py-5" style={{ "--i": i } as CSSProperties}>
              <dt className="mt-1.5 text-xs text-ink-soft sm:text-sm">{s.label}</dt>
              <dd className="font-display text-4xl font-extrabold leading-none text-navy-900 sm:text-5xl">
                <Counter value={s.value} />
              </dd>
            </div>
          ))}
        </dl>
      </PageHeader>

      <Section compactTop>
        <div>
          {approved.length === 0 ? (
            <Pending>
              Nenhuma aprovação cadastrada. Veja <code>src/config/approved-data.ts</code>.
            </Pending>
          ) : (
            <ApprovedWall items={approved} />
          )}
        </div>

        <div className="card relative mt-20 overflow-hidden p-8 sm:p-12" data-reveal>
          <div aria-hidden className="glow absolute -right-20 -top-24 -z-0 h-72 w-[30rem] opacity-70" />
          <div className="relative flex flex-wrap items-end justify-between gap-8">
            <div>
              <p className="text-eyebrow text-sky-600">Próxima publicação</p>
              <p className="mt-3 text-title text-navy-900">Quer ser o próximo da lista?</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button href={whatsappLink()} size="lg">
                <MessageCircle className="size-5" aria-hidden /> Falar no WhatsApp
              </Button>
              <Button href={site.contact.instagram} variant="secondary" size="lg">
                <InstagramIcon className="size-5" /> Ver no Instagram
              </Button>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
