import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { ArrowRight, ArrowUpRight, MessageCircle, Quote } from "lucide-react";
import { CourseVisit } from "@/components/course/CourseVisit";
import { Curriculum } from "@/components/course/Curriculum";
import { FaqAccordion, Monogram, PlansTable } from "@/components/course/bits";
import { SamplePlayer } from "@/components/course/SamplePlayer";
import { Counter } from "@/components/motion/Counter";
import { Button } from "@/components/ui/Button";
import { approved } from "@/config/content";
import { belongsTo, courseLabel, courses, getCourse } from "@/config/courses";
import { whatsappLink } from "@/config/site";
import { cheapestMonthly, courseStats, enrollHref, freeLessons, money, onSale, realTestimonials } from "@/lib/school/catalog";
import { pageMetadata } from "@/lib/seo";

// Os três cursos são pré-renderizados no build (generateStaticParams); curso desconhecido vira 404.
export const instant = false;

export function generateStaticParams() {
  return courses.map((c) => ({ curso: c.id }));
}

export async function generateMetadata({ params }: PageProps<"/[curso]">): Promise<Metadata> {
  const { curso } = await params;
  const c = getCourse(curso);
  if (!c) return {};
  return pageMetadata({ title: `Curso de ${c.name}`, description: `${c.heroLead} ${c.promise}`, path: `/${c.id}` });
}

export default async function CoursePage({ params }: PageProps<"/[curso]">) {
  const { curso } = await params;
  const course = getCourse(curso);
  if (!course) notFound();

  const stats = courseStats(course);
  const free = freeLessons(course);
  const mine = approved.filter((a) => belongsTo(course, a.course)).sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
  const institutions = new Set(mine.flatMap((a) => a.university.split(/\s+e\s+/))).size;
  const cheapest = cheapestMonthly(course);
  const from = cheapest === null ? null : money(cheapest);
  const selling = onSale(course);
  const enroll = enrollHref(course);
  const testimonials = realTestimonials(course);

  return (
    <div data-course={course.id} className="has-buybar">
      <CourseVisit id={course.id} />

      {/* 1. Hero do curso: a matéria-prima do curso em tela grande */}
      <section aria-labelledby="curso-titulo" className={`tex-${course.id} relative overflow-hidden`}>
        <div className="mx-auto grid max-w-[90rem] lg:min-h-[calc(100svh-var(--nav-h))] lg:grid-cols-[1.05fr_1fr]">
          <div className="relative order-2 flex flex-col justify-center px-4 pb-14 pt-10 sm:px-6 lg:order-1 lg:px-8 lg:py-20 xl:pl-[max(2rem,calc((100vw-76rem)/2+2rem))]">
            <p className="rise flex items-center gap-2.5 font-semibold text-primary" style={{ "--d": "0.05s" } as CSSProperties}>
              <span className="size-2.5 rounded-full bg-primary" aria-hidden /> {course.brandPending ? `Curso de ${course.name} · nome a definir` : courseLabel(course)}
            </p>
            <h1 id="curso-titulo" className="rise-text mt-5 max-w-[13ch] text-display text-navy-900">
              {course.heroTitle}
            </h1>
            <p className="rise mt-7 max-w-xl text-lead text-ink" style={{ "--d": "0.12s" } as CSSProperties}>
              {course.heroLead}
            </p>
            <div className="rise mt-9 flex flex-wrap gap-3" style={{ "--d": "0.2s" } as CSSProperties}>
              <Button href={enroll} size="lg">
                Quero me matricular <ArrowRight className="nudge size-5" aria-hidden />
              </Button>
              <Button href="#aulas-gratis" size="lg" variant="secondary">
                Assistir aula grátis
              </Button>
            </div>
            <p className="rise mt-5 text-sm text-ink-soft" style={{ "--d": "0.26s" } as CSSProperties}>
              {from ? (
                <>
                  A partir de <strong className="num text-navy-900">{from}/mês</strong>. 7 dias para desistir com reembolso.
                </>
              ) : (
                <>
                  <strong className="text-navy-900">Valores sob consulta</strong> pelo WhatsApp.
                </>
              )}
            </p>

            <dl className="rise mt-12 grid max-w-xl grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4" style={{ "--d": "0.32s" } as CSSProperties}>
              {[
                { v: stats.lessons, l: "videoaulas" },
                { v: stats.hours, l: "horas de aula" },
                { v: stats.exercises, l: "exercícios" },
                { v: mine.length, l: "aprovados" },
              ].map((s) => (
                <div key={s.l} className="flex flex-col-reverse">
                  <dt className="text-sm text-ink-soft">{s.l}</dt>
                  <dd className="num font-display text-4xl font-bold tracking-[-0.03em] text-navy-900">
                    <Counter value={s.v} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative order-1 h-[44svh] min-h-72 lg:order-2 lg:h-auto">
            <Image
              src={course.images.hero}
              alt={course.images.heroAlt}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="hero-drift object-cover"
            />
            <ul className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-2 lg:bottom-10 lg:left-auto lg:right-8 lg:max-w-sm lg:justify-end">
              {course.careers.map((c) => (
                <li key={c} className="glass rounded-[10px] px-3 py-1.5 text-sm font-semibold text-navy-900">
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 2. Aulas grátis */}
      <section id="aulas-gratis" aria-labelledby="gratis-titulo" className="scroll-mt-20 py-section">
        <div className="container-site">
          <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end" data-reveal>
            <h2 id="gratis-titulo" className="max-w-[16ch] text-title text-navy-900">
              Assista a {free.length === 1 ? "uma aula" : `${free.length} aulas`} antes de decidir
            </h2>
            <p className="max-w-md text-ink-soft">Sem cadastro e sem cartão. É a mesma aula que os alunos assistem, com o mesmo material.</p>
          </div>
          <div className="mt-12 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
            {free.map((l, i) => (
              <article key={l.id} data-reveal style={{ "--i": i } as CSSProperties} className={i === 0 ? "" : "lg:pt-16"}>
                <SamplePlayer src={course.video.src} poster={course.video.poster} title={l.title} />
                <div className="mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <h3 className="font-display text-xl font-bold text-navy-900 sm:text-2xl">{l.title}</h3>
                  <p className="num text-sm text-ink-soft">
                    {l.subject.name} · {l.minutes} min
                  </p>
                </div>
                <p className="mt-2 max-w-2xl text-ink-soft">{l.summary}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Vitrine das videoaulas */}
      <section aria-labelledby="vitrine-titulo" className="bg-soft/70 py-section">
        <div className="container-site">
          <div className="mb-12 grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end" data-reveal>
            <h2 id="vitrine-titulo" className="text-title text-navy-900">
              Tudo o que você vai assistir
            </h2>
            <p className="text-lead text-ink-soft lg:justify-self-end lg:text-right">
              <span className="num text-navy-900">{stats.subjects}</span> matérias, <span className="num text-navy-900">{stats.modules}</span> módulos e{" "}
              <span className="num text-navy-900">{stats.lessons}</span> aulas, somando{" "}
              <span className="num text-navy-900">{stats.hours} horas</span> de conteúdo.
            </p>
          </div>
          <Curriculum course={course} />
        </div>
      </section>

      {/* 4. Método e diferenciais */}
      <section aria-labelledby="metodo-titulo" className="py-section">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div className="relative min-h-80 overflow-hidden rounded-3xl lg:min-h-full" data-reveal>
            <Image src={course.images.second} alt={course.images.secondAlt} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
          </div>
          <div>
            <h2 id="metodo-titulo" className="text-title text-navy-900" data-reveal>
              Como o curso funciona
            </h2>
            <dl className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2">
              {course.method.map((m, i) => (
                <div key={m.title} data-reveal style={{ "--i": i } as CSSProperties}>
                  <dt className="font-display text-xl font-bold text-navy-900">
                    <span className="mb-4 block h-1 w-10 rounded-full bg-primary" aria-hidden />
                    {m.title}
                  </dt>
                  <dd className="mt-3 text-ink-soft">{m.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* 5. Professores */}
      <section aria-labelledby="professores-titulo" className="bg-soft/70 py-section">
        <div className="container-site">
          <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end" data-reveal>
            <h2 id="professores-titulo" className="text-title text-navy-900">
              Quem dá as aulas
            </h2>
            <p className="text-sm text-ink-soft">Nomes e minibios de exemplo, até a escola enviar a equipe real.</p>
          </div>
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {course.teachers.map((t, i) => (
              <li key={t.id} data-reveal style={{ "--i": i } as CSSProperties} className={i === 1 ? "md:mt-14" : i === 2 ? "md:mt-28" : ""}>
                <Monogram name={t.name} course={course.id} className="text-6xl sm:text-7xl" />
                <h3 className="mt-5 font-display text-2xl font-bold text-navy-900">{t.name}</h3>
                <p className="font-semibold text-primary">{t.subject}</p>
                <p className="mt-2 text-ink-soft">{t.bio}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 6. Aprovados do curso (reais, do Instagram da escola) */}
      {mine.length > 0 && (
        <section aria-labelledby="aprovados-titulo" className="py-section">
          <div className="container-site grid gap-12 lg:grid-cols-[0.9fr_1.4fr] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start" data-reveal>
              <p className="num font-display text-[clamp(5rem,14vw,10rem)] font-bold leading-[0.85] tracking-[-0.05em] text-primary">
                <Counter value={mine.length} />
              </p>
              <h2 id="aprovados-titulo" className="mt-4 text-title text-navy-900">
                aprovações em {institutions} instituições
              </h2>
              <p className="mt-5 max-w-md text-ink-soft">
                Todas publicadas no Instagram da escola, com nome, curso e faculdade. Abra o mural para ver cada publicação original.
              </p>
              <Button href={`/quem-cursa-aprova?curso=${course.id}`} variant="secondary" className="mt-8">
                Ver o mural de {course.name} <ArrowUpRight className="size-4" aria-hidden />
              </Button>
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {mine.slice(0, 12).map((a, i) => (
                <li key={a.id} data-reveal style={{ "--i": i % 3 } as CSSProperties} className="flex gap-3 rounded-2xl bg-surface p-3 sm:p-4">
                  <Monogram name={a.name} course={course.id} className="size-12 shrink-0 rounded-xl text-base" />
                  <div className="min-w-0">
                    <p className="truncate font-display font-bold text-navy-900">{a.name}</p>
                    <p className="truncate text-sm text-ink-soft">
                      {a.course} · {a.university}
                    </p>
                    <p className="num text-sm text-primary">{a.year}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 7. Depoimentos: só os reais (sample: false); sem nenhum, a seção não aparece */}
      {testimonials.length > 0 && (
      <section aria-labelledby="depoimentos-titulo" className="bg-soft/70 py-section">
        <div className="container-site grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-center lg:gap-16">
          <div>
            <h2 id="depoimentos-titulo" className="text-title text-navy-900" data-reveal>
              O que dizem os alunos
            </h2>
            {testimonials.map((t, i) => (
              <figure key={t.id} data-reveal style={{ "--i": i + 1 } as CSSProperties} className={i === 0 ? "mt-10" : "mt-8 border-t border-line pt-8"}>
                {i === 0 && <Quote className="mb-4 size-8 text-primary" aria-hidden />}
                <blockquote className={i === 0 ? "font-display text-2xl font-semibold leading-snug text-navy-900 sm:text-3xl" : "text-lg text-ink"}>
                  {t.text}
                </blockquote>
                <figcaption className="mt-4 text-ink-soft">
                  <strong className="text-navy-900">{t.author}</strong> · {t.detail}
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl" data-reveal style={{ "--i": 2 } as CSSProperties}>
            <Image src={course.images.third} alt={course.images.thirdAlt} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
          </div>
        </div>
      </section>
      )}

      {/* 8. Planos e valores */}
      <section id="planos" aria-labelledby="planos-titulo" className={`tex-${course.id} scroll-mt-20 py-section`}>
        <div className="container-site">
          <div className="mb-14 grid gap-5 lg:grid-cols-[1fr_1fr] lg:items-end" data-reveal>
            <h2 id="planos-titulo" className="text-title text-navy-900">
              Planos e valores
            </h2>
            <p className="text-ink-soft lg:justify-self-end lg:text-right">
              {selling
                ? `Todos os planos liberam o curso inteiro de ${course.name}. Muda o tempo de acesso e o que vem junto.`
                : `O curso inteiro de ${course.name}, com videoaulas, material e exercícios.`}
            </p>
          </div>
          <PlansTable course={course} />
        </div>
      </section>

      {/* 9. Dúvidas */}
      <section aria-labelledby="faq-titulo" className="py-section">
        <div className="container-site grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start" data-reveal>
            <h2 id="faq-titulo" className="text-title text-navy-900">
              Antes de você perguntar
            </h2>
            <p className="mt-5 max-w-sm text-ink-soft">Acesso, pagamento, cancelamento e certificado. Se faltar algo, a equipe responde no WhatsApp.</p>
          </div>
          <div data-reveal style={{ "--i": 1 } as CSSProperties}>
            <FaqAccordion items={course.faq} />
          </div>
        </div>
      </section>

      {/* 10. CTA final: campo inteiro na cor do curso */}
      <section aria-labelledby="cta-titulo" className="bg-primary text-on-primary">
        <div className="container-site grid gap-10 py-20 sm:py-28 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <h2 id="cta-titulo" className="text-display text-on-primary [font-size:clamp(2.5rem,6vw,5rem)]" data-reveal>
            A próxima aprovação pode ser a sua
          </h2>
          <div data-reveal style={{ "--i": 1 } as CSSProperties}>
            <p className="text-lg text-on-primary/85">
              {selling
                ? "Escolha o plano, crie a sua conta e comece a assistir hoje. Pix libera na hora."
                : "Fale com a equipe no WhatsApp: a gente passa os valores e faz a sua matrícula."}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={enroll}
                className="btn-press inline-flex min-h-14 items-center gap-2 rounded-full bg-on-primary px-8 font-semibold text-primary hover:bg-deep"
              >
                Quero me matricular <ArrowRight className="nudge size-5" aria-hidden />
              </Link>
              {selling && (
              <a
                href={whatsappLink(course.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-press inline-flex min-h-14 items-center gap-2 rounded-full border-2 border-on-primary/40 px-7 font-semibold text-on-primary hover:border-on-primary"
              >
                <MessageCircle className="size-5" aria-hidden /> WhatsApp
              </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Barra fixa de matrícula no celular */}
      <div className="glass glass-strong fixed inset-x-0 bottom-0 z-40 px-4 py-3 lg:hidden" style={{ borderRadius: 0 }}>
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <p className="text-sm leading-tight text-ink-soft">
            {courseLabel(course)}
            <br />
            <strong className="num text-base text-navy-900">{from ? `a partir de ${from}/mês` : "Valores sob consulta"}</strong>
          </p>
          <Button href={enroll} size="sm">
            Matricular
          </Button>
        </div>
      </div>
    </div>
  );
}
