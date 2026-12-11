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
import { totals, ufjfApproved } from "@/lib/approved-stats";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Quem cursa, aprova",
  description:
    "Aprovações de alunos do Aprovação PISM na UFJF e em outras instituições, com as publicações originais do Instagram.",
  path: "/quem-cursa-aprova",
});

export default function QuemCursaAprovaPage() {
  const stats = [
    { value: totals.approvals, label: "aprovações publicadas" },
    { value: ufjfApproved.length, label: "na UFJF" },
    { value: totals.institutions, label: "instituições" },
  ];

  return (
    <>
      <PageHeader
        title="Quem cursa, aprova."
        intro="Cada aprovação abaixo foi publicada no Instagram da escola. Busque pelo nome, filtre pela UFJF, por faculdade e por ano, e abra a publicação original em cada cartão."
        crumbs={[{ label: "Quem cursa, aprova", href: "/quem-cursa-aprova" }]}
        below={
          <dl className="grid grid-cols-3 border-t-2 border-navy-900 lg:max-w-3xl">
            {stats.map((s, i) => (
              <div key={s.label} className="flex flex-col-reverse justify-end pr-4 pt-5" style={{ "--i": i } as CSSProperties}>
                <dt className="mt-1.5 text-sm text-ink-soft">{s.label}</dt>
                <dd className="num font-display text-4xl font-extrabold leading-none tracking-[-0.04em] text-navy-900 sm:text-5xl">
                  <Counter value={s.value} />
                </dd>
              </div>
            ))}
          </dl>
        }
      />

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
          <div className="relative flex flex-wrap items-end justify-between gap-8">
            <div>
              <p className="text-eyebrow text-brand">Próxima publicação</p>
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
