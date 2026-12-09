import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense, type CSSProperties } from "react";
import { CalendarClock, Check, Clock, GraduationCap, MessageCircle, Users } from "lucide-react";
import { ApprovedTile } from "@/components/approved/ApprovedTile";
import { BuyBar } from "@/components/courses/BuyBar";
import { KindBadge, PriceTag, SeatsNote, waitlistLink } from "@/components/courses/CourseCard";
import { FaqList } from "@/components/FaqList";
import { Button } from "@/components/ui/Button";
import { Breadcrumb, Pending, Section, SectionTitle } from "@/components/ui/Section";
import { whatsappLink } from "@/config/site";
import { areas, recentApproved } from "@/lib/approved-stats";
import { areaOf } from "@/lib/areas";
import { getCatalogCourse, isSoldOut, kindLabel } from "@/lib/catalog";
import { effectivePrice, formatBRL, installmentLabel } from "@/lib/money";

export async function generateMetadata({ params }: PageProps<"/cursos/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCatalogCourse(slug);
  if (!course) return { title: "Curso", robots: { index: false } };
  const description = course.short_description ?? `${kindLabel[course.kind]} da Sapiens Biomédicas em Campos dos Goytacazes.`;
  return {
    title: course.title,
    description,
    alternates: { canonical: `/cursos/${course.slug}` },
    openGraph: { type: "website", locale: "pt_BR", url: `/cursos/${course.slug}`, title: course.title, description },
    twitter: { card: "summary_large_image", title: course.title, description },
  };
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((it, i) => (
        <li key={`${i}-${it}`} className="flex gap-3">
          <Check className="mt-1 size-5 shrink-0 text-brand" aria-hidden />
          <span className="text-ink">{it}</span>
        </li>
      ))}
    </ul>
  );
}

async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = await getCatalogCourse(slug);
  if (!course) notFound();

  const soldOut = isSoldOut(course);
  const price = effectivePrice(course);
  const area = course.approved_area ? areas.find((a) => a.id === course.approved_area) : undefined;
  const related = course.approved_area ? recentApproved.filter((a) => areaOf(a.course) === course.approved_area).slice(0, 4) : [];
  const cta = soldOut
    ? { href: waitlistLink(course.title), label: "Entrar na lista de espera" }
    : { href: `/checkout/${course.slug}`, label: "Quero este curso" };
  const priceLine = course.max_installments > 1 ? installmentLabel(price, course.max_installments) : formatBRL(price);

  return (
    <>
      <header className="border-b border-line bg-paper">
        <div className="container-site pb-12 pt-8 sm:pb-16 sm:pt-10">
          <Breadcrumb
            items={[
              { label: "Cursos", href: "/cursos" },
              { label: course.title, href: `/cursos/${course.slug}` },
            ]}
          />
          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-10 sm:mt-12">
            <div className="lg:col-span-7">
              <KindBadge kind={course.kind} />
              <h1 className="rise-text mt-4 text-display text-navy-900 [font-size:clamp(2.25rem,5vw,4rem)] [overflow-wrap:break-word]">
                {course.title}
              </h1>
              {course.short_description && <p className="mt-6 max-w-2xl text-lead text-ink-soft">{course.short_description}</p>}
              <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm">
                {course.access_months && (
                  <div className="flex items-center gap-2">
                    <Clock className="size-4 text-brand" aria-hidden />
                    <dt className="sr-only">Acesso</dt>
                    <dd>
                      {course.access_months} {course.access_months === 1 ? "mês" : "meses"} de acesso
                    </dd>
                  </div>
                )}
                {course.schedule && (
                  <div className="flex items-center gap-2">
                    <CalendarClock className="size-4 text-brand" aria-hidden />
                    <dt className="sr-only">Dias e horários</dt>
                    <dd>{course.schedule}</dd>
                  </div>
                )}
                {course.teachers.length > 0 && (
                  <div className="flex items-center gap-2">
                    <GraduationCap className="size-4 text-brand" aria-hidden />
                    <dt className="sr-only">Professores</dt>
                    <dd>{course.teachers.join(", ")}</dd>
                  </div>
                )}
              </dl>
            </div>

            {/* Bloco de compra (no celular, a barra fixa embaixo faz o mesmo papel) */}
            <aside aria-label="Preço e matrícula" className="lg:col-span-5 lg:col-start-8">
              <div className="card p-6 sm:p-7">
                <PriceTag course={course} size="lg" />
                <div className="mt-3">
                  <SeatsNote course={course} />
                </div>
                <Button href={cta.href} size="lg" className="mt-6 w-full">
                  {soldOut && <MessageCircle className="size-5" aria-hidden />} {cta.label}
                </Button>
                <p className="mt-4 text-sm text-ink-soft">
                  {soldOut
                    ? "As vagas acabaram. Na lista de espera, a gente avisa se abrir vaga ou turma nova."
                    : "Pix, cartão parcelado ou boleto. O acesso é liberado assim que o pagamento é confirmado. Você tem 7 dias para desistir da compra online."}
                </p>
                <a
                  href={whatsappLink(`Olá! Tenho uma dúvida sobre o curso "${course.title}".`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-brand hover:text-navy-900"
                >
                  <MessageCircle className="size-4" aria-hidden /> Prefere falar com a gente?
                </a>
              </div>
            </aside>
          </div>
        </div>
      </header>

      {(course.includes.length > 0 || course.audience || course.long_description) && (
        <Section labelledBy="sobre-curso">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7" data-reveal>
              <SectionTitle id="sobre-curso">O que está incluído</SectionTitle>
              {course.long_description && <p className="mt-6 text-lead text-ink">{course.long_description}</p>}
              {course.includes.length > 0 ? (
                <div className="mt-8">
                  <List items={course.includes} />
                </div>
              ) : (
                <Pending className="mt-8">O admin ainda não listou o que o curso inclui.</Pending>
              )}
            </div>
            {course.audience && (
              <div className="lg:col-span-4 lg:col-start-9" data-reveal style={{ "--i": 1 } as CSSProperties}>
                <div className="border-t-2 border-navy-900 pt-6">
                  <h2 className="flex items-center gap-3 text-2xl font-bold text-navy-900">
                    <Users className="size-6 text-brand" aria-hidden /> Para quem é
                  </h2>
                  <p className="mt-4 text-ink">{course.audience}</p>
                </div>
                {course.schedule && (
                  <div className="mt-10 border-t-2 border-navy-900 pt-6">
                    <h2 className="flex items-center gap-3 text-2xl font-bold text-navy-900">
                      <CalendarClock className="size-6 text-brand" aria-hidden /> Dias e horários
                    </h2>
                    <p className="mt-4 text-ink">{course.schedule}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </Section>
      )}

      {area && related.length > 0 && (
        <Section tone="soft" labelledBy="aprovacoes-curso">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl" data-reveal>
              <SectionTitle id="aprovacoes-curso">Aprovações em {area.title}</SectionTitle>
              <p className="mt-5 text-lead text-ink-soft">
                {area.total} aprovações publicadas nesta área. Algumas das mais recentes:
              </p>
            </div>
            <Button href={`/quem-cursa-aprova?area=${area.id}`} variant="secondary">
              Ver todas
            </Button>
          </div>
          <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {related.map((a, i) => (
              <li key={a.id} data-reveal style={{ "--i": i } as CSSProperties}>
                <ApprovedTile a={a} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      {course.faq.length > 0 && (
        <Section labelledBy="faq-curso">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-4" data-reveal>
              <SectionTitle id="faq-curso">Dúvidas sobre este curso</SectionTitle>
            </div>
            <div className="lg:col-span-8">
              <FaqList items={course.faq.map((f, i) => ({ id: `faq-${i}`, question: f.q, answer: f.a }))} />
            </div>
          </div>
        </Section>
      )}

      <Section tone="deep" labelledBy="cta-curso">
        <div className="flex flex-wrap items-center justify-between gap-8">
          <div>
            <h2 id="cta-curso" className="text-title text-navy-900">
              {soldOut ? "Quer ser avisado da próxima turma?" : "Garanta a sua vaga"}
            </h2>
            <p className="mt-3 text-lead text-ink-soft">
              {formatBRL(price)} à vista{course.max_installments > 1 ? ` ou ${priceLine}` : ""}
            </p>
          </div>
          <Button href={cta.href} size="lg">
            {cta.label}
          </Button>
        </div>
      </Section>

      {/* Espaço para a barra fixa de compra não cobrir o fim da página no celular */}
      <div aria-hidden className="h-[4.75rem] lg:hidden" />
      <BuyBar
        price={formatBRL(price)}
        note={course.max_installments > 1 ? `ou ${priceLine}` : undefined}
        href={cta.href}
        label={soldOut ? "Lista de espera" : "Quero este curso"}
      />
    </>
  );
}

/** O endereço (slug) é lido dentro do Suspense (Cache Components); os dados do curso vêm do catálogo em cache. */
export default function Page({ params }: PageProps<"/cursos/[slug]">) {
  return (
    <Suspense fallback={<div className="container-site py-24 text-ink-soft">Carregando o curso...</div>}>
      <CoursePage params={params as Promise<{ slug: string }>} />
    </Suspense>
  );
}
