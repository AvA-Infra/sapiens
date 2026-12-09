import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight, CalendarCheck, CircleHelp, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PageHeader, Section } from "@/components/ui/Section";
import { classes } from "@/config/content";
import { whatsappLink } from "@/config/site";
import { CatalogGrid } from "@/components/courses/CatalogGrid";
import { getCatalog } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Cursos e turmas",
  description:
    "Cursos da Sapiens Biomédicas para Medicina, saúde e ENEM em Campos dos Goytacazes, com matrícula online.",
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

export default async function CursosPage() {
  // Cursos à venda vêm do banco (painel do admin). Sem nenhum publicado, a página mostra as turmas de content.ts.
  const courses = await getCatalog();
  const online = courses.length > 0;

  return (
    <>
      <PageHeader
        title="Escolha a turma que cabe na sua rotina."
        intro={
          online
            ? "Matrícula online com Pix, cartão parcelado ou boleto: o acesso é liberado assim que o pagamento é confirmado. Prefere falar com a gente? Chame no WhatsApp."
            : "Fale com a gente pelo WhatsApp e garanta sua vaga."
        }
        crumbs={[{ label: "Cursos", href: "/cursos" }]}
      >
        <Button href={whatsappLink()} size="lg" variant={online ? "secondary" : "primary"}>
          <MessageCircle className="size-5" aria-hidden /> {online ? "Prefere falar com a gente?" : "Falar no WhatsApp"}
        </Button>
      </PageHeader>

      {online ? (
        <Section labelledBy="catalogo">
          <h2 id="catalogo" className="sr-only">
            Cursos disponíveis
          </h2>
          <CatalogGrid courses={courses} />
        </Section>
      ) : (
      <Section>
        {/* Cada turma é uma linha do grid de 12: nome à esquerda, ficha e ação à direita. */}
        <ul className="border-t border-line">
          {classes.map((c, i) => (
            <li
              key={c.id}
              data-reveal
              style={{ "--i": i } as CSSProperties}
              className="grid gap-6 border-b border-line py-10 lg:grid-cols-12 lg:gap-10 lg:py-14"
            >
              <div className="lg:col-span-4">
                <p className="num text-sm font-semibold text-brand">Turma {String(i + 1).padStart(2, "0")}</p>
                <h2 className="mt-2 text-title text-navy-900">{c.name}</h2>
              </div>
              <div className="lg:col-span-8">
                <dl className="divide-y divide-line border-y border-line">
                  {[
                    ["Para quem", c.target],
                    ["Dias e horários", c.schedule],
                    ["Investimento", c.price],
                  ].map(([k, v]) => (
                    <div key={k} className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
                      <dt className="text-sm font-semibold text-ink-soft">{k}</dt>
                      <dd className="text-ink">{v}</dd>
                    </div>
                  ))}
                </dl>
                <Button
                  href={whatsappLink(`Olá! Quero me matricular na turma "${c.name}".`)}
                  className="group mt-7"
                >
                  Quero me matricular <ArrowRight className="nudge size-4" aria-hidden />
                </Button>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm text-ink-soft">
          Edite as turmas em <code>src/config/content.ts</code> (lista <code>classes</code>).
        </p>
      </Section>
      )}

      {/* Próximos passos: dois links grandes lado a lado, separados por fio (sem cartões). */}
      <Section tone="soft" compactTop>
        <div className="grid gap-10 md:grid-cols-2 md:gap-10">
          {next.map((n, i) => (
            <Link
              key={n.href}
              href={n.href}
              data-reveal
              style={{ "--i": i } as CSSProperties}
              className="group block border-t-2 border-navy-900 pt-6"
            >
              <n.icon className="size-6 text-brand" aria-hidden />
              <span className="mt-4 block text-2xl font-bold text-navy-900 transition-colors group-hover:text-brand">
                {n.title}
              </span>
              <span className="mt-2 block text-ink-soft">{n.text}</span>
              <span className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-brand">
                <span className="link-underline">{n.cta}</span>
                <ArrowRight className="nudge size-4" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </Section>
    </>
  );
}
