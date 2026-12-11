import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight, ArrowUpRight, Check, MessageCircle } from "lucide-react";
import { CourseNuclei } from "@/components/home/CourseNuclei";
import { IntroGate } from "@/components/intro/IntroGate";
import { Counter } from "@/components/motion/Counter";
import { Button } from "@/components/ui/Button";
import { courseLabel, courses, type Course } from "@/config/courses";
import { whatsappLink } from "@/config/site";
import { totals, universityRanking } from "@/lib/approved-stats";
import { formatDate, getPosts } from "@/lib/blog";
import { cheapestMonthly, consultMessage, courseStats, freeLessons, money, onSale, sellablePlans } from "@/lib/school/catalog";

/**
 * HOME (hub). Na primeira visita da sessão, a entrada animada cobre a página (IntroGate);
 * "Pular" ou escolher um curso fecha a entrada. A home mostra os três cursos como núcleos,
 * a comparação rápida de valores, as aprovações reais, como funciona e o blog.
 */
/** "a partir de" com o menor preço real; null enquanto os preços do curso são de exemplo. */
function fromPrice(c: Course) {
  const cents = cheapestMonthly(c);
  return cents === null ? null : money(cents);
}

/** Célula da comparação para plano sem preço real: "Sob consulta", que abre o WhatsApp. */
function ConsultCell({ course }: { course: Course }) {
  return (
    <td data-course={course.id}>
      <a
        href={whatsappLink(consultMessage(course))}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-12 items-center gap-2 font-semibold text-navy-900 hover:text-primary"
      >
        <MessageCircle className="size-4 text-primary" aria-hidden /> Sob consulta
      </a>
    </td>
  );
}

export default function HomePage() {
  const nuclei = courses.map((c) => {
    const st = courseStats(c);
    return { id: c.id, name: courseLabel(c), pending: !!c.brandPending, promise: c.promise, color: c.color, lessons: st.lessons, hours: st.hours, from: fromPrice(c) };
  });
  const posts = getPosts().slice(0, 3);
  // Só as linhas de plano que algum curso vende com preço real; os de exemplo (sample) ficam "sob consulta".
  const plans = (["mensal", "semestral", "anual"] as const).filter((pid) => courses.some((c) => sellablePlans(c).some((p) => p.id === pid)));
  const anyOnSale = courses.some(onSale);

  return (
    <>
      <div className="intro-cover" aria-hidden />
      <IntroGate />

      {/* 1. Escolha do curso */}
      <section aria-labelledby="home-titulo" className="relative overflow-hidden pb-20 pt-12 sm:pt-16 lg:pb-28 lg:pt-20">
        <div className="container-site">
          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <h1 id="home-titulo" className="rise-text text-display text-navy-900">
              Escolha por onde a sua aprovação começa
            </h1>
            <div className="rise lg:pb-3" style={{ "--d": "0.1s" } as CSSProperties}>
              <p className="text-lead text-ink">
                Videoaulas, material e exercícios corrigidos na hora, organizados por curso. Assista às aulas grátis antes de assinar.
              </p>
              <Link href="/?intro=1" className="link-underline mt-4 inline-flex min-h-12 items-center text-sm font-semibold text-ink-soft hover:text-navy-900">
                Ver a abertura de novo
              </Link>
            </div>
          </div>
          <div className="mt-12 lg:mt-16">
            <CourseNuclei items={nuclei} />
          </div>
        </div>
      </section>

      {/* 2. Comparação rápida de valores */}
      <section id="comparar" aria-labelledby="comparar-titulo" className="scroll-mt-20 bg-soft/70 py-section">
        <div className="container-site">
          <div className="grid gap-5 lg:grid-cols-[1fr_1fr] lg:items-end" data-reveal>
            <h2 id="comparar-titulo" className="text-title text-navy-900">
              Os cursos, lado a lado
            </h2>
            <p className="text-ink-soft lg:justify-self-end lg:text-right">
              {anyOnSale ? "Preço por mês em cada plano. O plano semestral é o recomendado." : "Valores sob consulta: fale com a equipe no WhatsApp."}
            </p>
          </div>

          <div className="-mx-4 mt-12 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0" data-reveal style={{ "--i": 1 } as CSSProperties}>
            <table className="w-full min-w-[44rem] border-separate border-spacing-0 text-left">
              <caption className="sr-only">Comparação de cursos, conteúdo e preços</caption>
              <thead>
                <tr>
                  <th scope="col" className="w-[24%] pb-6 align-bottom text-sm font-semibold text-ink-soft">
                    Por mês
                  </th>
                  {courses.map((c) => (
                    <th key={c.id} scope="col" data-course={c.id} className="pb-6 align-bottom">
                      <Link href={`/${c.id}`} className="group inline-flex items-center gap-2.5 font-display text-2xl font-bold text-navy-900 hover:text-primary">
                        <span className="size-3 rounded-full bg-primary" aria-hidden /> {courseLabel(c)}
                        <ArrowUpRight className="size-4 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                      </Link>
                      {c.brandPending ? <span className="mt-1 block text-sm font-normal text-ink-soft">nome a definir</span> : null}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="[&_td]:border-t [&_td]:border-line [&_td]:py-4 [&_th]:border-t [&_th]:border-line [&_th]:py-4">
                {plans.map((pid) => (
                  <tr key={pid}>
                    <th scope="row" className="font-semibold text-navy-900">
                      {courses[0].plans.find((p) => p.id === pid)?.name}
                      {pid === "semestral" && <span className="ml-2 text-sm font-normal text-ink-soft">recomendado</span>}
                    </th>
                    {courses.map((c) => {
                      const p = sellablePlans(c).find((x) => x.id === pid);
                      if (!p) return <ConsultCell key={c.id} course={c} />;
                      return (
                        <td key={c.id} data-course={c.id}>
                          <Link
                            href={`/matricula?curso=${c.id}&plano=${pid}`}
                            className={
                              pid === "semestral"
                                ? "num inline-flex min-h-12 items-center rounded-full bg-primary px-4 font-display text-xl font-bold text-on-primary transition-transform hover:scale-[1.03]"
                                : "num inline-flex min-h-12 items-center font-display text-xl font-bold text-navy-900 hover:text-primary"
                            }
                          >
                            {money(p.monthlyCents)}
                          </Link>
                        </td>
                      );
                    })}
                  </tr>
                ))}
                {plans.length === 0 && (
                  <tr>
                    <th scope="row" className="font-semibold text-navy-900">Valores</th>
                    {courses.map((c) => (
                      <ConsultCell key={c.id} course={c} />
                    ))}
                  </tr>
                )}
                <tr>
                  <th scope="row" className="font-semibold text-navy-900">Conteúdo</th>
                  {courses.map((c) => {
                    const st = courseStats(c);
                    return (
                      <td key={c.id} className="num text-ink">
                        {st.lessons} aulas · {st.hours} h · {st.exercises} exercícios
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <th scope="row" className="font-semibold text-navy-900">Matérias</th>
                  {courses.map((c) => (
                    <td key={c.id} className="text-ink">
                      {c.subjects.map((s) => s.name).join(", ")}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row" className="font-semibold text-navy-900">Aulas grátis</th>
                  {courses.map((c) => (
                    <td key={c.id} data-course={c.id} className="text-ink">
                      <span className="inline-flex items-center gap-2">
                        <Check className="size-4 text-primary" aria-hidden /> {freeLessons(c).length} para assistir sem cadastro
                      </span>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 3. Aprovações reais */}
      <section aria-labelledby="aprovados-titulo" className="py-section">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-16">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl lg:aspect-[4/5]" data-reveal>
            <Image
              src="/fotos/estudo-noite.jpg"
              alt="Estudante à noite, sob a luz de um abajur, fazendo anotações ao lado do notebook"
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="hero-drift object-cover"
            />
          </div>
          <div>
            <h2 id="aprovados-titulo" className="text-title text-navy-900" data-reveal>
              Quem estudou aqui, passou
            </h2>
            <p className="mt-5 max-w-lg text-lead text-ink-soft" data-reveal style={{ "--i": 1 } as CSSProperties}>
              Cada número abaixo é uma aprovação publicada no Instagram do SAPIENS, com nome, curso e faculdade.
            </p>
            <dl className="mt-10 grid grid-cols-3 gap-4" data-reveal style={{ "--i": 2 } as CSSProperties}>
              {[
                { v: totals.approvals, l: "aprovações" },
                { v: totals.medicine, l: "em Medicina" },
                { v: totals.institutions, l: "instituições" },
              ].map((s) => (
                <div key={s.l} className="flex flex-col-reverse">
                  <dt className="mt-1 text-sm text-ink-soft">{s.l}</dt>
                  <dd className="num font-display text-[clamp(2.5rem,6vw,4.5rem)] font-bold leading-none tracking-[-0.04em] text-primary">
                    <Counter value={s.v} />
                  </dd>
                </div>
              ))}
            </dl>
            <ul className="mt-10 flex flex-wrap gap-2" data-reveal style={{ "--i": 3 } as CSSProperties}>
              {universityRanking.slice(0, 10).map((u) => (
                <li key={u.label} className="rounded-full bg-surface px-3.5 py-1.5 text-sm text-ink">
                  {u.label} <span className="num text-ink-soft">· {u.count}</span>
                </li>
              ))}
            </ul>
            <Button href="/quem-cursa-aprova" variant="secondary" className="mt-10" data-reveal>
              Abrir o mural de aprovados <ArrowRight className="nudge size-4" aria-hidden />
            </Button>
          </div>
        </div>
      </section>

      {/* 4. Como funciona: uma sequência de verdade */}
      <section aria-labelledby="como-titulo" className="bg-soft/70 py-section">
        <div className="container-site grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div>
            <h2 id="como-titulo" className="text-title text-navy-900" data-reveal>
              Da escolha à primeira aula em cinco minutos
            </h2>
            <ol className="mt-12 grid gap-10">
              {[
                { t: "Escolha o curso e o plano", d: anyOnSale ? "Compare os valores acima ou entre na página do curso. Antes, assista às aulas grátis." : "Entre na página do curso e assista às aulas grátis. Os valores, a equipe passa no WhatsApp." },
                { t: "Crie a conta e pague", d: "Nome, e-mail e senha. Pix libera na hora; cartão em até 12 vezes nos planos longos." },
                { t: "Comece de onde quiser", d: "A área do aluno abre na hora, com o curso inteiro, o material em PDF e os exercícios." },
              ].map((s, i) => (
                <li key={s.t} className="grid grid-cols-[3.5rem_1fr] gap-5" data-reveal style={{ "--i": i } as CSSProperties}>
                  <span className="num grid size-14 place-items-center rounded-full bg-primary font-display text-xl font-bold text-on-primary" aria-hidden>
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-2xl font-bold text-navy-900">{s.t}</h3>
                    <p className="mt-2 text-ink-soft">{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-12 flex flex-wrap gap-3" data-reveal>
              <Button href={anyOnSale ? "/matricula" : whatsappLink("Olá! Quero me matricular. Quais são os valores dos cursos?")} size="lg">
                Quero me matricular <ArrowRight className="nudge size-5" aria-hidden />
              </Button>
              <Button href="/entrar" variant="ghost" size="lg">
                Já sou aluno
              </Button>
            </div>
          </div>
          <div className="relative min-h-80 overflow-hidden rounded-3xl" data-reveal style={{ "--i": 1 } as CSSProperties}>
            <Image
              src="/fotos/caderno-vela.jpg"
              alt="Caderno aberto com anotações à mão, ao lado de uma vela acesa e de um notebook"
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* 5. Blog */}
      {posts.length > 0 && (
        <section aria-labelledby="blog-titulo" className="py-section">
          <div className="container-site">
            <div className="flex flex-wrap items-end justify-between gap-6" data-reveal>
              <h2 id="blog-titulo" className="text-title text-navy-900">
                Para estudar sabendo como a prova funciona
              </h2>
              <Link href="/blog" className="inline-flex min-h-12 items-center gap-2 font-semibold text-primary">
                <span className="link-underline">Todos os artigos</span> <ArrowRight className="nudge size-4" aria-hidden />
              </Link>
            </div>
            <ul className="mt-12 grid gap-4 md:grid-cols-[1.4fr_1fr]">
              {posts.map((p, i) => (
                <li key={p.slug} className={i === 0 ? "md:row-span-2" : ""} data-reveal style={{ "--i": i } as CSSProperties}>
                  <Link
                    href={`/blog/${p.slug}`}
                    className={`group flex h-full flex-col justify-between rounded-3xl p-6 transition-colors sm:p-8 ${i === 0 ? "bg-primary text-on-primary" : "bg-surface hover:bg-surface-2"}`}
                  >
                    <p className={`text-sm ${i === 0 ? "text-on-primary/75" : "text-ink-soft"}`}>
                      {p.topic} · {formatDate(p.date)} · {p.minutes} min
                    </p>
                    <h3 className={`mt-6 font-display font-bold ${i === 0 ? "text-4xl text-on-primary sm:text-5xl" : "text-2xl text-navy-900 group-hover:text-primary"}`}>
                      {p.title}
                    </h3>
                    {i === 0 && <p className="mt-6 max-w-lg text-on-primary/85">{p.description}</p>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 6. Ajuda para escolher */}
      <section aria-labelledby="ajuda-titulo" className="tone-deep">
        <div className="container-site grid gap-8 py-20 sm:py-24 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <h2 id="ajuda-titulo" className="text-title text-navy-900" data-reveal>
            Ainda em dúvida? Fale com a gente
          </h2>
          <div className="flex flex-wrap gap-3 lg:justify-end" data-reveal style={{ "--i": 1 } as CSSProperties}>
            <Button href={whatsappLink("Olá! Estou em dúvida sobre qual curso escolher.")} variant="whatsapp" size="lg">
              <MessageCircle className="size-5" aria-hidden /> Conversar no WhatsApp
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
