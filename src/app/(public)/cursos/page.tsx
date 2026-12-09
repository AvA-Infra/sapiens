import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight, CalendarCheck, CircleHelp, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PageHeader, Section } from "@/components/ui/Section";
import { classes } from "@/config/content";
import { whatsappLink } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Cursos e turmas",
  description:
    "Turmas e planos da Sapiens Biomédicas para Medicina, saúde e ENEM em Campos dos Goytacazes.",
  path: "/cursos",
});

const next = [
  {
    href: "/#agendar-visita",
    icon: CalendarCheck,
    title: "Prefere conhecer antes?",
    text: "Escolha um dia e um período para visitar a unidade.",
    cta: "Agendar visita",
  },
  {
    href: "/duvidas",
    icon: CircleHelp,
    title: "Ainda com dúvidas?",
    text: "Matrícula, provas, aulas online e outras perguntas comuns.",
    cta: "Ver dúvidas frequentes",
  },
];

export default function CursosPage() {
  return (
    <>
      <PageHeader
        eyebrow="Cursos"
        title="Escolha a turma que cabe na sua rotina."
        intro="Ainda não há matrícula online. Fale com a gente pelo WhatsApp e garanta sua vaga."
        crumbs={[{ label: "Cursos", href: "/cursos" }]}
      >
        <Button href={whatsappLink()} size="lg">
          <MessageCircle className="size-5" aria-hidden /> Falar no WhatsApp
        </Button>
      </PageHeader>

      <Section>
        <ul className="grid gap-4 md:grid-cols-2">
          {classes.map((c, i) => (
            <li
              key={c.id}
              data-reveal
              style={{ "--i": i } as CSSProperties}
              className="card spotlight lift flex flex-col p-7 sm:p-9"
            >
              <p className="font-mono text-xs uppercase tracking-wider text-sky-600">Turma {String(i + 1).padStart(2, "0")}</p>
              <h2 className="mt-3 text-4xl font-bold text-navy-900">{c.name}</h2>
              <dl className="mt-7 divide-y divide-line border-y border-line">
                {[
                  ["Para quem", c.target],
                  ["Dias e horários", c.schedule],
                  ["Investimento", c.price],
                ].map(([k, v]) => (
                  <div key={k} className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr] sm:gap-4">
                    <dt className="font-mono text-xs uppercase tracking-wider text-ink-soft sm:pt-1">{k}</dt>
                    <dd className="text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
              <Button
                href={whatsappLink(`Olá! Quero me matricular na turma "${c.name}".`)}
                className="group mt-8 self-start"
              >
                Quero me matricular <ArrowRight className="nudge size-4" aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm text-ink-soft">
          Edite as turmas em <code>src/config/content.ts</code> (lista <code>classes</code>).
        </p>

        <div className="mt-16 grid gap-4 md:grid-cols-2">
          {next.map((n, i) => (
            <Link
              key={n.href}
              href={n.href}
              data-reveal
              style={{ "--i": i } as CSSProperties}
              className="card spotlight lift group flex items-start gap-5 p-7"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-control border border-line bg-sky-50 text-sky-600">
                <n.icon className="size-5" aria-hidden />
              </span>
              <span>
                <span className="block font-display text-3xl font-bold text-navy-900">{n.title}</span>
                <span className="mt-1 block text-ink-soft">{n.text}</span>
                <span className="mt-4 inline-flex items-center gap-2 font-semibold text-sky-600">
                  <span className="link-underline">{n.cta}</span>
                  <ArrowRight className="nudge size-4" aria-hidden />
                </span>
              </span>
            </Link>
          ))}
        </div>
      </Section>
    </>
  );
}
