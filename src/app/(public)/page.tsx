import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight, Calculator, Check, KeyRound, MessageCircle } from "lucide-react";
import { FaqList } from "@/components/FaqList";
import { ModuleNuclei } from "@/components/home/ModuleNuclei";
import { IntroGate } from "@/components/intro/IntroGate";
import { Counter } from "@/components/motion/Counter";
import { Countdown } from "@/components/pism/Countdown";
import { PlatformShowcase } from "@/components/pism/PlatformShowcase";
import { Button } from "@/components/ui/Button";
import { brand, whatsappMessages } from "@/config/brand";
import { pismClasses, pismGuide, pismModules, platformFeatures } from "@/config/content";
import { faqs } from "@/config/faq";
import { whatsappLink } from "@/config/site";
import { ufjfApproved } from "@/lib/approved-stats";
import { formatDate, getPosts } from "@/lib/blog";
import { getPismConfig } from "@/lib/pism/config";

/**
 * HOME do Aprovação PISM, no design original da home (abertura animada, núcleos, comparação lado a lado,
 * fotos grandes): abertura com um núcleo por módulo, hero com a contagem para a próxima prova, como funciona
 * o PISM (pesos 2, 3 e 5), turmas lado a lado (matrícula pelo WhatsApp), aprovados na UFJF, passos da
 * matrícula, vitrine da plataforma, calculadora e dúvidas. Textos em src/config/content.ts e faq.ts; data da prova no painel do admin.
 */
export default async function HomePage() {
  const config = await getPismConfig();
  // Na home, só os artigos sobre o PISM (os demais continuam no /blog).
  const posts = getPosts().filter((p) => p.topic === "PISM").slice(0, 3);

  return (
    <>
      {/* Abertura animada (primeira visita da sessão): partículas → PISM → célula → um núcleo por módulo. */}
      <div className="intro-cover" aria-hidden />
      <IntroGate />

      {/* 1. Hero: título, chamada e os três módulos como núcleos */}
      <section aria-labelledby="home-titulo" className="relative overflow-hidden pb-20 pt-12 sm:pt-16 lg:pb-28 lg:pt-20">
        <div className="container-site">
          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <div>
              <p className="rise flex items-center gap-2.5 font-semibold text-brand" style={{ "--d": "0.05s" } as CSSProperties}>
                <span className="size-2.5 rounded-full bg-primary" aria-hidden /> {brand.logo.tagline}
              </p>
              <h1 id="home-titulo" className="rise-text mt-5 text-display text-navy-900">
                Sua vaga na UFJF começa no PISM
              </h1>
            </div>
            <div className="rise lg:pb-3" style={{ "--d": "0.1s" } as CSSProperties}>
              <p className="text-lead text-ink">
                O PISM soma três provas, uma por ano do ensino médio. A gente prepara você para cada uma delas, com aulas,
                simulados no formato da prova e um plano de estudos feito para a sua rotina.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button href="/matricula" size="lg">
                  Quero me matricular <ArrowRight className="nudge size-5" aria-hidden />
                </Button>
                <Button href="/pism" size="lg" variant="secondary">
                  Como funciona o PISM
                </Button>
              </div>
              {/* <a> de propósito: a abertura só toca num carregamento completo (script do <head>). */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/?intro=1" className="link-underline mt-4 inline-flex min-h-12 items-center text-sm font-semibold text-ink-soft hover:text-navy-900">
                Ver a abertura de novo
              </a>
            </div>
          </div>
          <div className="mt-12 lg:mt-16">
            <ModuleNuclei items={pismModules} />
          </div>
          <Countdown target={config.provaData} label={`Faltam para o ${config.provaRotulo}`} className="rise mt-12" />
        </div>
      </section>

      {/* 2. Como funciona o PISM */}
      <section id="como-funciona" aria-labelledby="como-titulo" className="scroll-mt-20 bg-soft/70 py-section">
        <div className="container-site">
          <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end" data-reveal>
            <h2 id="como-titulo" className="text-title text-navy-900">
              Como funciona o PISM
            </h2>
            <p className="max-w-xl text-ink-soft lg:justify-self-end">{pismGuide.intro}</p>
          </div>
          <ol className="relative mt-14 grid gap-5 md:grid-cols-3">
            <span aria-hidden className="absolute left-7 top-7 hidden h-0.5 w-[calc(100%-3.5rem)] bg-line-strong md:block" />
            {pismModules.map((m, i) => (
              <li key={m.n} className="relative" data-reveal style={{ "--i": i } as CSSProperties}>
                <span className="num relative grid size-14 place-items-center rounded-full bg-primary font-display text-xl font-bold text-on-primary shadow-card">
                  {["I", "II", "III"][i]}
                </span>
                <div className="card mt-5 p-6">
                  <p className="text-sm font-semibold text-brand">{m.year}</p>
                  <h3 className="mt-1 flex items-baseline justify-between font-display text-2xl font-bold text-navy-900">
                    {m.name}
                    <span className="num text-base font-semibold text-ink-soft">peso {m.weight}</span>
                  </h3>
                  <p className="mt-3 text-ink-soft">{m.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div
            className="mt-10 flex flex-col gap-6 rounded-3xl bg-deep p-7 text-on-deep sm:p-10 lg:flex-row lg:items-center lg:justify-between"
            data-reveal
          >
            <p className="max-w-2xl font-display text-xl font-semibold leading-snug sm:text-2xl">{pismGuide.earlyStart}</p>
            <Link
              href="/pism"
              className="btn-press inline-flex min-h-14 shrink-0 items-center gap-2 rounded-[14px] bg-on-deep px-7 font-semibold text-deep hover:bg-white"
            >
              Guia completo do PISM <ArrowRight className="nudge size-5" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Turmas */}
      <section id="turmas" aria-labelledby="turmas-titulo" className="scroll-mt-20 py-section">
        <div className="container-site">
          <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end" data-reveal>
            <h2 id="turmas-titulo" className="text-title text-navy-900">
              Uma turma para cada módulo
            </h2>
            <p className="max-w-xl text-ink-soft lg:justify-self-end lg:text-right">
              A matrícula é feita com a nossa equipe, pelo WhatsApp. Depois, você recebe o código para ativar o acesso à plataforma.
            </p>
          </div>

          {/* No celular: um cartão por turma, empilhados (a tabela lado a lado não cabe). */}
          <ul className="mt-10 grid gap-4 md:hidden">
            {pismClasses.map((c, i) => (
              <li key={c.id} data-module={i + 1} data-reveal style={{ "--i": i } as CSSProperties} className="rounded-3xl border border-line bg-surface p-5">
                <p className="inline-flex items-center gap-2.5 font-display text-2xl font-bold text-navy-900">
                  <span className="size-3 rounded-full bg-primary" aria-hidden /> {c.name}
                </p>
                <p className="mt-1 text-sm text-ink-soft">peso {pismModules[i]?.weight} no PISM</p>
                <p className="mt-3 text-ink">{c.target}</p>
                <ul className="mt-4 grid gap-2">
                  {c.highlights.map((h) => (
                    <li key={h} className="flex gap-2 text-ink">
                      <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden /> {h}
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                  <a
                    href={whatsappLink(whatsappMessages.turma(c.name))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center gap-2 font-semibold text-navy-900 hover:text-primary"
                  >
                    <MessageCircle className="size-4 text-primary" aria-hidden /> {c.price ?? "Sob consulta"}
                  </a>
                  <Button href={`/matricula?modulo=${i + 1}`} size="sm">
                    Quero me matricular
                  </Button>
                </div>
              </li>
            ))}
          </ul>

          {/* Do tablet para cima: as turmas lado a lado, numa tabela. */}
          <div className="mt-12 max-md:hidden" data-reveal style={{ "--i": 1 } as CSSProperties}>
            <table className="w-full border-separate border-spacing-0 text-left">
              <caption className="sr-only">Turmas do Aprovação PISM, uma por módulo</caption>
              <thead>
                <tr>
                  <th scope="col" className="w-[22%] pb-6 align-bottom text-sm font-semibold text-ink-soft">
                    Turma
                  </th>
                  {pismClasses.map((c, i) => (
                    <th key={c.id} id={`turma-${i + 1}`} scope="col" data-module={i + 1} className="scroll-mt-28 pb-6 align-bottom">
                      <span className="inline-flex items-center gap-2.5 font-display text-2xl font-bold text-navy-900">
                        <span className="size-3 rounded-full bg-primary" aria-hidden /> {c.name}
                      </span>
                      <span className="mt-1 block text-sm font-normal text-ink-soft">peso {pismModules[i]?.weight} no PISM</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="[&_td]:border-t [&_td]:border-line [&_td]:py-4 [&_td]:pr-4 [&_td]:align-top [&_th]:border-t [&_th]:border-line [&_th]:py-4 [&_th]:align-top">
                <tr>
                  <th scope="row" className="font-semibold text-navy-900">Para quem</th>
                  {pismClasses.map((c) => (
                    <td key={c.id} className="text-ink">{c.target}</td>
                  ))}
                </tr>
                <tr>
                  <th scope="row" className="font-semibold text-navy-900">Na turma</th>
                  {pismClasses.map((c, i) => (
                    <td key={c.id} data-module={i + 1}>
                      <ul className="grid gap-2">
                        {c.highlights.map((h) => (
                          <li key={h} className="flex gap-2 text-ink">
                            <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden /> {h}
                          </li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row" className="font-semibold text-navy-900">Valores</th>
                  {pismClasses.map((c, i) => (
                    <td key={c.id} data-module={i + 1}>
                      <a
                        href={whatsappLink(whatsappMessages.turma(c.name))}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-12 items-center gap-2 font-semibold text-navy-900 hover:text-primary"
                      >
                        <MessageCircle className="size-4 text-primary" aria-hidden /> {c.price ?? "Sob consulta"}
                      </a>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row" className="!border-t-0">
                    <span className="sr-only">Matrícula</span>
                  </th>
                  {pismClasses.map((c, i) => (
                    <td key={c.id} data-module={i + 1} className="!border-t-0">
                      <Button href={`/matricula?modulo=${i + 1}`} size="sm">
                        Quero me matricular
                      </Button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-ink-soft" data-reveal>
            <KeyRound className="size-5 text-primary" aria-hidden />
            Já se matriculou e recebeu o código?
            <Link href="/ativar" className="link-underline font-semibold text-brand">
              Ativar meu acesso
            </Link>
          </p>
        </div>
      </section>

      {/* 4. Aprovados na UFJF */}
      {ufjfApproved.length > 0 && (
        <section aria-labelledby="aprovados-titulo" className="bg-soft/70 py-section">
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
                Aprovados na UFJF
              </h2>
              <p className="mt-5 max-w-lg text-lead text-ink-soft" data-reveal style={{ "--i": 1 } as CSSProperties}>
                Aprovações publicadas no Instagram da escola, com nome e curso.
              </p>
              <p className="mt-10 flex flex-col-reverse" data-reveal style={{ "--i": 2 } as CSSProperties}>
                <span className="mt-1 text-sm text-ink-soft">aprovações na UFJF</span>
                <span className="num font-display text-[clamp(2.5rem,6vw,4.5rem)] font-bold leading-none tracking-[-0.04em] text-primary">
                  <Counter value={ufjfApproved.length} />
                </span>
              </p>
              <ul className="mt-10 flex flex-wrap gap-2" data-reveal style={{ "--i": 3 } as CSSProperties}>
                {ufjfApproved.slice(0, 10).map((a) => (
                  <li key={a.id} className="rounded-full bg-surface px-3.5 py-1.5 text-sm text-ink">
                    {a.name} <span className="text-ink-soft">· {a.course}</span>
                  </li>
                ))}
              </ul>
              <Button href="/quem-cursa-aprova?instituicao=UFJF" variant="secondary" className="mt-10" data-reveal>
                Ver o mural só com a UFJF <ArrowRight className="nudge size-4" aria-hidden />
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Da matrícula à primeira aula: os passos, ao lado de uma foto (como no design original) */}
      <section aria-labelledby="passos-titulo" className="py-section">
        <div className="container-site grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div>
            <h2 id="passos-titulo" className="text-title text-navy-900" data-reveal>
              Da matrícula à primeira aula
            </h2>
            <ol className="mt-12 grid gap-10">
              {[
                { t: "Fale com a equipe", d: "Escolha a turma do seu módulo e feche a matrícula pelo WhatsApp." },
                { t: "Receba o seu código", d: "A escola manda um código de ativação de uso único, só seu." },
                { t: "Ative e comece", d: "Crie a sua senha em Ativar acesso: aulas, questões, simulados e o plano de estudos abrem na hora." },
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
              <Button href="/matricula" size="lg">
                Quero me matricular <ArrowRight className="nudge size-5" aria-hidden />
              </Button>
              <Button href="/ativar" variant="ghost" size="lg">
                <KeyRound className="size-5" aria-hidden /> Já tenho o código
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

      {/* 5. Vitrine da plataforma */}
      <section aria-labelledby="plataforma-titulo" className="bg-soft/70 py-section">
        <div className="container-site grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <h2 id="plataforma-titulo" className="text-title text-navy-900" data-reveal>
              Tudo o que você precisa, no celular e no computador
            </h2>
            <ul className="mt-10 grid gap-6 sm:grid-cols-2">
              {platformFeatures.map((f, i) => (
                <li key={f.id} data-reveal style={{ "--i": i } as CSSProperties}>
                  <h3 className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
                    <span className="size-2 rounded-full bg-highlight" aria-hidden /> {f.title}
                  </h3>
                  <p className="mt-1.5 text-ink-soft">{f.text}</p>
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal style={{ "--i": 1 } as CSSProperties}>
            <PlatformShowcase />
          </div>
        </div>
      </section>

      {/* 6. Calculadora */}
      <section aria-labelledby="calc-titulo" className="bg-primary text-on-primary">
        <div className="container-site grid gap-8 py-16 sm:py-20 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div data-reveal>
            <h2 id="calc-titulo" className="text-title text-on-primary">
              Quanto você precisa tirar em cada módulo?
            </h2>
            <p className="mt-4 max-w-xl text-lg text-on-primary/85">
              Coloque as suas notas, reais ou estimadas, e veja a pontuação ponderada na hora. É uma estimativa: quem decide é o edital.
            </p>
          </div>
          <div className="lg:justify-self-end" data-reveal style={{ "--i": 1 } as CSSProperties}>
            <Link
              href="/calculadora-pism"
              className="btn-press inline-flex min-h-14 items-center gap-2 rounded-[14px] bg-on-primary px-7 font-semibold text-primary hover:bg-tint"
            >
              <Calculator className="size-5" aria-hidden /> Abrir a Calculadora PISM
            </Link>
          </div>
        </div>
      </section>

      {/* Blog (design original): o artigo mais novo em destaque, os outros ao lado */}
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
            <ul className={`mt-12 grid gap-4 ${posts.length === 3 ? "md:grid-cols-[1.4fr_1fr]" : "md:grid-cols-2"}`}>
              {posts.map((p, i) => (
                <li key={p.slug} className={i === 0 && posts.length === 3 ? "md:row-span-2" : ""} data-reveal style={{ "--i": i } as CSSProperties}>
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

      {/* 7. Dúvidas */}
      <section aria-labelledby="faq-titulo" className="py-section">
        <div className="container-site grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start" data-reveal>
            <h2 id="faq-titulo" className="text-title text-navy-900">
              Dúvidas sobre o PISM e as turmas
            </h2>
            <p className="mt-5 max-w-sm text-ink-soft">Se faltar alguma coisa, a equipe responde no WhatsApp.</p>
          </div>
          <div data-reveal style={{ "--i": 1 } as CSSProperties}>
            <FaqList items={faqs} />
          </div>
        </div>
      </section>

      {/* 8. Chamada final */}
      <section aria-labelledby="final-titulo" className="tone-deep relative isolate overflow-hidden">
        <Image src="/fotos/estudo-noite.jpg" alt="" fill sizes="100vw" className="-z-10 object-cover opacity-[0.12]" />
        <div className="container-site grid gap-8 py-20 sm:py-24 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div data-reveal>
            <h2 id="final-titulo" className="text-title text-navy-900">
              Comece pelo módulo em que você está
            </h2>
            <p className="mt-4 max-w-lg text-ink-soft">{brand.slogan}</p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end" data-reveal style={{ "--i": 1 } as CSSProperties}>
            <Button href={whatsappLink()} variant="whatsapp" size="lg">
              <MessageCircle className="size-5" aria-hidden /> Falar no WhatsApp
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
