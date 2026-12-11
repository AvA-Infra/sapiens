import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight, Calculator, Check, KeyRound, MessageCircle } from "lucide-react";
import { FaqList } from "@/components/FaqList";
import { Counter } from "@/components/motion/Counter";
import { Countdown } from "@/components/pism/Countdown";
import { PlatformShowcase } from "@/components/pism/PlatformShowcase";
import { Button } from "@/components/ui/Button";
import { brand, whatsappMessages } from "@/config/brand";
import { pismClasses, pismGuide, pismModules, platformFeatures } from "@/config/content";
import { faqs } from "@/config/faq";
import { whatsappLink } from "@/config/site";
import { ufjfApproved } from "@/lib/approved-stats";
import { getPismConfig } from "@/lib/pism/config";

/**
 * HOME do Aprovação PISM: hero com a contagem para a próxima prova, como funciona o PISM (3 módulos,
 * pesos 2, 3 e 5), turmas por módulo (matrícula pelo WhatsApp), aprovados na UFJF, vitrine da plataforma,
 * calculadora e dúvidas. Textos em src/config/content.ts e faq.ts; data da prova no painel do admin.
 */
export default async function HomePage() {
  const config = await getPismConfig();
  const maxWeight = Math.max(...pismModules.map((m) => m.weight));

  return (
    <>
      {/* 1. Hero */}
      <section aria-labelledby="home-titulo" className="relative overflow-hidden">
        <div aria-hidden className="bg-grid absolute inset-0 [mask-image:linear-gradient(to_bottom,#000,transparent_85%)]" />
        <div className="container-site relative grid gap-12 pb-20 pt-12 sm:pt-16 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:pb-28 lg:pt-20">
          <div>
            <p className="rise flex items-center gap-2.5 font-semibold text-brand" style={{ "--d": "0.05s" } as CSSProperties}>
              <span className="size-2.5 rounded-full bg-primary" aria-hidden /> {brand.logo.tagline}
            </p>
            <h1 id="home-titulo" className="rise-text mt-5 max-w-[14ch] text-display text-navy-900">
              Sua vaga na UFJF começa no PISM
            </h1>
            <p className="rise mt-7 max-w-xl text-lead text-ink" style={{ "--d": "0.12s" } as CSSProperties}>
              O PISM soma três provas, uma por ano do ensino médio. A gente prepara você para cada uma delas, com aulas,
              simulados no formato da prova e um plano de estudos feito para a sua rotina.
            </p>
            <div className="rise mt-9 flex flex-wrap gap-3" style={{ "--d": "0.2s" } as CSSProperties}>
              <Button href={whatsappLink()} size="lg">
                Quero me matricular <ArrowRight className="nudge size-5" aria-hidden />
              </Button>
              <Button href="/pism" size="lg" variant="secondary">
                Como funciona o PISM
              </Button>
            </div>
            <Countdown target={config.provaData} label={`Faltam para o ${config.provaRotulo}`} className="rise mt-10" />
          </div>

          {/* Os pesos do PISM, em tamanho de cartaz */}
          <div className="rise relative" style={{ "--d": "0.18s" } as CSSProperties}>
            <div className="card relative overflow-hidden p-6 sm:p-8">
              <p className="text-eyebrow text-ink-soft">O peso de cada prova</p>
              <div
                className="mt-6 flex h-64 items-end gap-3 sm:h-72 sm:gap-5"
                role="img"
                aria-label="Pesos do PISM: Módulo I peso 2, Módulo II peso 3, Módulo III peso 5"
              >
                {pismModules.map((m) => (
                  <div key={m.n} className="flex h-full flex-1 flex-col items-center justify-end gap-3">
                    <span className="num font-display text-5xl font-extrabold leading-none tracking-[-0.04em] text-navy-900 sm:text-6xl">
                      {m.weight}
                    </span>
                    <span
                      className="w-full rounded-t-2xl bg-primary"
                      style={{ height: `${(m.weight / maxWeight) * 62}%`, opacity: 0.55 + (m.weight / maxWeight) * 0.45 }}
                    />
                    <span className="text-center text-sm font-semibold text-ink">
                      {m.name}
                      <span className="block font-normal text-ink-soft">{m.year.replace(" do ensino médio", "")}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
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
            <p className="max-w-xl text-ink-soft lg:justify-self-end">
              A matrícula é feita com a nossa equipe, pelo WhatsApp. Depois, você recebe o código para ativar o acesso à plataforma.
            </p>
          </div>
          <ul className="mt-12 grid gap-4 lg:grid-cols-3">
            {pismClasses.map((c, i) => (
              <li key={c.id} className="card flex flex-col p-7 sm:p-8" data-reveal style={{ "--i": i } as CSSProperties}>
                <h3 className="font-display text-3xl font-extrabold tracking-[-0.02em] text-navy-900">{c.name}</h3>
                <p className="mt-2 text-ink-soft">{c.target}</p>
                <ul className="mt-6 grid gap-3">
                  {c.highlights.map((h) => (
                    <li key={h} className="flex gap-3 text-ink">
                      <Check className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden /> {h}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-8">
                  <p className="font-display text-xl font-bold text-navy-900">{c.price ?? "Valores sob consulta"}</p>
                  <Button href={whatsappLink(whatsappMessages.turma(c.name))} className="mt-4 w-full" size="lg">
                    <MessageCircle className="size-5" aria-hidden /> Quero me matricular
                  </Button>
                </div>
              </li>
            ))}
          </ul>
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
          <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16">
            <div>
              <h2 id="aprovados-titulo" className="text-title text-navy-900" data-reveal>
                Aprovados na UFJF
              </h2>
              <p className="mt-5 max-w-lg text-lead text-ink-soft" data-reveal style={{ "--i": 1 } as CSSProperties}>
                Aprovações publicadas no Instagram da escola, com nome e curso.
              </p>
              <p className="mt-8 flex items-baseline gap-3" data-reveal style={{ "--i": 2 } as CSSProperties}>
                <span className="num font-display text-[clamp(3.5rem,9vw,6rem)] font-bold leading-none tracking-[-0.04em] text-primary">
                  <Counter value={ufjfApproved.length} />
                </span>
                <span className="text-ink-soft">aprovações na UFJF</span>
              </p>
              <Button href="/quem-cursa-aprova?instituicao=UFJF" variant="secondary" className="mt-10" data-reveal>
                Ver o mural só com a UFJF <ArrowRight className="nudge size-4" aria-hidden />
              </Button>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2" data-reveal style={{ "--i": 1 } as CSSProperties}>
              {ufjfApproved.slice(0, 8).map((a) => (
                <li key={a.id} className="card flex items-center gap-4 p-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-tint font-display font-bold text-brand" aria-hidden>
                    {a.name.slice(0, 1)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-navy-900">{a.name}</span>
                    <span className="block truncate text-sm text-ink-soft">
                      {a.course} · UFJF{a.year ? ` · ${a.year}` : ""}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 5. Vitrine da plataforma */}
      <section aria-labelledby="plataforma-titulo" className="py-section">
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
