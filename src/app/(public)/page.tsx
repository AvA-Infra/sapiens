import { Suspense, type CSSProperties } from "react";
import { ArrowUpRight, MapPin, MessageCircle } from "lucide-react";
import { ApprovedTile } from "@/components/approved/ApprovedTile";
import { AreaCards } from "@/components/AreaCards";
import { FaqList } from "@/components/FaqList";
import { Hero } from "@/components/hero/Hero";
import { HomeCourses } from "@/components/home/HomeCourses";
import { StatsBand } from "@/components/home/StatsBand";
import { WhyBento } from "@/components/home/WhyBento";
import { SpaceGallery } from "@/components/SpaceGallery";
import { Testimonials } from "@/components/Testimonials";
import { VisitScheduler } from "@/components/VisitScheduler";
import { Button } from "@/components/ui/Button";
import { ArrowLink, Eyebrow, Pending, Section, SectionHeader, SectionTitle, SplitLayout } from "@/components/ui/Section";
import { TeacherCard } from "@/components/ui/TeacherCard";
import { spacePhotos, teachers, testimonials } from "@/config/content";
import { faqs } from "@/config/faq";
import { mapsLink, site, whatsappLink } from "@/config/site";
import { areas, recentApproved, totals, universityRanking } from "@/lib/approved-stats";

export default function HomePage() {
  const approvedPreview = recentApproved.slice(0, 8);
  const years = site.stats.yearsOfCourse;

  return (
    <>
      {/* 1. Hero */}
      <Hero
        recent={recentApproved.slice(0, 40).map(({ id, name, course, university, year }) => ({ id, name, course, university, year }))}
        total={totals.approvals}
      />

      {/* 1b. Escolha seu curso (cursos publicados no painel) */}
      <HomeCourses />

      {/* 2. Prova social: números + faculdades */}
      {/* Suspense nas ilhas interativas abaixo da dobra: o React hidrata cada uma separadamente,
          em tarefas menores, sem travar o celular (menos Total Blocking Time). */}
      <Suspense>
        <StatsBand
          stats={[
            { value: totals.approvals, label: "Aprovações", note: "publicadas no Instagram da escola" },
            { value: totals.medicine, label: "Em Medicina", note: "o foco da casa" },
            { value: totals.institutions, label: "Instituições", note: "públicas e particulares" },
          ]}
          universities={universityRanking}
        />
      </Suspense>

      {/* 3. Por que a Sapiens */}
      <Section labelledBy="porque">
        <SectionHeader
          id="porque"
          title="Curso de Biomédicas num endereço que você já conhece."
          intro={
            years === null ? (
              <>
                Perto de você, com resultado publicado e conversa olho no olho.{" "}
                <span className="font-mono text-sm text-brand">[PREENCHER]</span> anos de curso.
              </>
            ) : (
              <>Perto de você, com resultado publicado e conversa olho no olho. São {years} anos de curso.</>
            )
          }
        />
        <WhyBento medicine={totals.medicine} total={totals.approvals} />
      </Section>

      {/* 4. Áreas */}
      <Section tone="soft" labelledBy="areas">
        <SplitLayout
          id="areas"
          title="Medicina na frente, e espaço para toda a área da saúde."
          intro="Os números de cada área vêm das aprovações publicadas. Toque em uma para ver o mural já filtrado."
        >
          <Suspense>
            <AreaCards areas={areas} />
          </Suspense>
        </SplitLayout>
      </Section>

      {/* 5. Quem passou */}
      <Section labelledBy="aprovados">
        <SectionHeader
          id="aprovados"
          title="Quem passou"
          intro="As aprovações mais recentes. O mural completo tem filtros por área, faculdade e ano."
          action={{ href: "/quem-cursa-aprova", label: "Ver mural completo" }}
          className="mb-14"
        />
        {approvedPreview.length === 0 ? (
          <Pending>
            Adicione os aprovados reais em <code>src/config/content.ts</code> (nome, curso, universidade, ano).
          </Pending>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {approvedPreview.map((a, i) => (
              <li key={a.id} data-reveal style={{ "--i": i % 4 } as CSSProperties}>
                <ApprovedTile a={a} />
              </li>
            ))}
          </ul>
        )}
      </Section>

      {/* 6. Equipe */}
      <Section tone="soft" labelledBy="professores">
        <SplitLayout id="professores" title="Quem dá aula" action={{ href: "/sobre", label: "Conhecer a equipe" }}>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {teachers.slice(0, 3).map((t, i) => (
              <TeacherCard key={t.id} teacher={t} index={i} />
            ))}
          </div>
        </SplitLayout>
      </Section>

      {/* 7. Depoimentos */}
      <Section labelledBy="depoimentos">
        <SectionHeader id="depoimentos" title="O que dizem os alunos" className="mb-14" />
        <Testimonials items={testimonials} />
      </Section>

      {/* 8. Estrutura */}
      <Section tone="soft" labelledBy="espaco">
        <SectionHeader
          id="espaco"
          title="Conheça o espaço"
          intro="Salas, ambiente de estudo e como chegar até a gente."
          action={{ href: "/estrutura", label: "Ver a estrutura" }}
          className="mb-14"
        />
        <SpaceGallery photos={spacePhotos} limit={5} />
      </Section>

      {/* 9. Dúvidas */}
      <Section labelledBy="duvidas">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start" data-reveal>
            <SectionTitle id="duvidas">O que mais perguntam para a gente</SectionTitle>
            <p className="mt-5 max-w-md text-lead text-ink-soft">Se a sua não estiver aqui, pergunte pelo WhatsApp.</p>
            <ArrowLink href="/duvidas" className="mt-4">
              Ver todas as perguntas
            </ArrowLink>
          </div>
          <div className="lg:col-span-8" data-reveal style={{ "--i": 1 } as CSSProperties}>
            <Suspense>
              <FaqList items={faqs.slice(0, 6)} />
            </Suspense>
          </div>
        </div>
      </Section>

      {/* 10. CTA final: agendar visita */}
      <Section tone="deep" labelledBy="visita" id="agendar-visita">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5" data-reveal>
            <Eyebrow>Agende sua visita</Eyebrow>
            <h2 id="visita" className="text-display text-navy-900 [font-size:clamp(2.25rem,4.6vw,3.75rem)]">
              Vamos conversar sobre a sua prova?
            </h2>
            <p className="mt-6 max-w-md text-lead text-ink-soft">
              Escolha um dia para conhecer o espaço e tirar suas dúvidas pessoalmente. Se preferir, chame direto no
              WhatsApp.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button href={whatsappLink()} size="lg">
                <MessageCircle className="size-5" aria-hidden /> Falar no WhatsApp
              </Button>
              <Button href="/contato" variant="secondary" size="lg">
                Outras formas de contato
              </Button>
            </div>
            <a
              href={mapsLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-10 flex max-w-md items-start gap-3 border-t border-line pt-6 text-ink-soft hover:text-navy-900"
            >
              <MapPin className="mt-0.5 size-5 shrink-0 text-highlight" aria-hidden />
              <span>
                {site.address.street}, {site.address.district}. {site.address.reference}.
                <span className="mt-1 flex items-center gap-1 text-sm font-semibold text-brand">
                  Como chegar <ArrowUpRight className="size-3.5" aria-hidden />
                </span>
              </span>
            </a>
          </div>
          <div className="lg:col-span-6 lg:col-start-7" data-reveal style={{ "--i": 1 } as CSSProperties}>
            <Suspense>
              <VisitScheduler />
            </Suspense>
          </div>
        </div>
      </Section>
    </>
  );
}
