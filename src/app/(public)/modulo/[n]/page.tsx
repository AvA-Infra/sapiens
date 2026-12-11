import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { ArrowRight, ArrowUpRight, Calculator, Check, KeyRound, MessageCircle } from "lucide-react";
import { FaqList } from "@/components/FaqList";
import { Counter } from "@/components/motion/Counter";
import { PlatformShowcase } from "@/components/pism/PlatformShowcase";
import { Button } from "@/components/ui/Button";
import { whatsappMessages } from "@/config/brand";
import { pismClasses, pismGuide, pismModulePages, pismModules, platformFeatures } from "@/config/content";
import { answeredFaqs } from "@/config/faq";
import { whatsappLink } from "@/config/site";
import { ufjfApproved } from "@/lib/approved-stats";
import { pageMetadata } from "@/lib/seo";

/**
 * PÁGINA DO MÓDULO (/modulo/1, /2, /3): o layout da página de curso do design original, com o conteúdo do PISM.
 * Hero com foto grande e os destaques da turma, números do módulo, o módulo dentro da conta do PISM, a turma
 * e a plataforma, aprovados na UFJF, dúvidas e os outros módulos. A cor vem de [data-module] (globals.css).
 * Os três são gerados no build; outro número vira 404.
 */
const ROMAN = ["I", "II", "III"] as const;
const TOTAL_WEIGHT = pismModules.reduce((s, m) => s + m.weight, 0);

function find(n: string) {
  const i = ["1", "2", "3"].indexOf(n);
  if (i < 0) return null;
  return { module: pismModules[i], page: pismModulePages[i], turma: pismClasses[i] };
}

export function generateStaticParams() {
  return pismModules.map((m) => ({ n: String(m.n) }));
}

export async function generateMetadata({ params }: PageProps<"/modulo/[n]">): Promise<Metadata> {
  const { n } = await params;
  const f = find(n);
  if (!f) return {};
  return pageMetadata({ title: `Turma ${f.turma.name}: ${f.module.name} do PISM`, description: f.page.lead, path: `/modulo/${n}` });
}

export default async function ModulePage({ params }: PageProps<"/modulo/[n]">) {
  const { n } = await params;
  const f = find(n);
  if (!f) notFound();
  const { module: m, page, turma } = f;
  const share = Math.round((m.weight / TOTAL_WEIGHT) * 100);
  const enroll = `/matricula?modulo=${m.n}`;
  const others = pismModules.filter((o) => o.n !== m.n);

  return (
    <div data-module={m.n}>
      {/* 1. Hero do módulo: texto de um lado, foto grande do outro (com os destaques da turma) */}
      <section aria-labelledby="modulo-titulo" className="relative overflow-hidden">
        <div className="mx-auto grid max-w-[90rem] lg:min-h-[calc(100svh-var(--nav-h))] lg:grid-cols-[1.05fr_1fr]">
          <div className="relative order-2 flex flex-col justify-center px-4 pb-14 pt-10 sm:px-6 lg:order-1 lg:px-8 lg:py-20 xl:pl-[max(2rem,calc((100vw-76rem)/2+2rem))]">
            <p className="rise flex items-center gap-2.5 font-semibold text-primary" style={{ "--d": "0.05s" } as CSSProperties}>
              <span className="size-2.5 rounded-full bg-primary" aria-hidden /> {turma.name} · {m.year}
            </p>
            <h1 id="modulo-titulo" className="rise-text mt-5 max-w-[14ch] text-display text-navy-900">
              {page.title}
            </h1>
            <p className="rise mt-7 max-w-xl text-lead text-ink" style={{ "--d": "0.12s" } as CSSProperties}>
              {page.lead}
            </p>
            <div className="rise mt-9 flex flex-wrap gap-3" style={{ "--d": "0.2s" } as CSSProperties}>
              <Button href={enroll} size="lg">
                Quero me matricular <ArrowRight className="nudge size-5" aria-hidden />
              </Button>
              <Button href="#na-conta" size="lg" variant="secondary">
                O peso do {m.name}
              </Button>
            </div>
            <p className="rise mt-5 text-sm text-ink-soft" style={{ "--d": "0.26s" } as CSSProperties}>
              <strong className="text-navy-900">{turma.price ?? "Valores sob consulta"}</strong> pelo WhatsApp. Depois da matrícula, você recebe o código de acesso.
            </p>

            <dl className="rise mt-12 grid max-w-xl grid-cols-3 gap-x-6 gap-y-6" style={{ "--d": "0.32s" } as CSSProperties}>
              {[
                { v: m.weight, s: "", l: "de peso no PISM" },
                { v: share, s: "%", l: "da pontuação final" },
                { v: m.n, s: "º", l: "ano do ensino médio" },
              ].map((s) => (
                <div key={s.l} className="flex flex-col-reverse">
                  <dt className="text-sm text-ink-soft">{s.l}</dt>
                  <dd className="num font-display text-4xl font-bold tracking-[-0.03em] text-navy-900">
                    <Counter value={s.v} />
                    {s.s}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative order-1 h-[44svh] min-h-72 lg:order-2 lg:h-auto">
            <Image src={page.photo.src} alt={page.photo.alt} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="hero-drift object-cover" />
            <ul className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-2 lg:bottom-10 lg:left-8 lg:right-auto lg:max-w-md">
              {turma.highlights.map((h) => (
                <li key={h} className="glass rounded-[10px] px-3 py-1.5 text-sm font-semibold text-navy-900">
                  {h}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 2. O módulo dentro da conta do PISM */}
      <section id="na-conta" aria-labelledby="conta-titulo" className="scroll-mt-20 bg-soft/70 py-section">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16">
          <div data-reveal>
            <h2 id="conta-titulo" className="text-title text-navy-900">
              {share}% da sua nota sai daqui
            </h2>
            <p className="mt-5 max-w-lg text-lead text-ink-soft">{m.text}</p>
            <p className="mt-6 max-w-lg font-semibold text-navy-900">{pismGuide.formula}</p>
            <p className="mt-3 max-w-lg text-sm text-ink-soft">{pismGuide.formulaNote}</p>
            <Button href="/calculadora-pism" variant="secondary" className="mt-8">
              <Calculator className="size-4" aria-hidden /> Simular na Calculadora PISM
            </Button>
          </div>
          {/* Os três pesos lado a lado; o módulo da página fica na cor dele, os outros apagados. */}
          <ol className="grid grid-cols-3 items-end gap-4 rounded-3xl bg-surface p-6 sm:gap-6 sm:p-10" aria-label="Pesos dos módulos do PISM" data-reveal style={{ "--i": 1 } as CSSProperties}>
            {pismModules.map((o, k) => {
              const on = o.n === m.n;
              return (
                <li key={o.n} data-module={o.n} className="flex flex-col items-center gap-3">
                  <span className={`num font-display text-4xl font-bold sm:text-5xl ${on ? "text-primary" : "text-ink-soft/60"}`}>{o.weight}</span>
                  <span
                    aria-hidden
                    className={`w-full rounded-t-2xl ${on ? "bg-primary" : "bg-line-strong/60"}`}
                    style={{ height: `${o.weight * 2.4}rem` }}
                  />
                  <span className={`text-center text-sm ${on ? "font-bold text-navy-900" : "text-ink-soft"}`}>
                    Módulo {ROMAN[k]}
                    {on ? <span className="sr-only"> (esta página)</span> : null}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* 3. A turma e a plataforma */}
      <section aria-labelledby="turma-titulo" className="py-section">
        <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div className="relative min-h-80 overflow-hidden rounded-3xl lg:min-h-full" data-reveal>
            <Image src={page.second.src} alt={page.second.alt} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
          </div>
          <div>
            <h2 id="turma-titulo" className="text-title text-navy-900" data-reveal>
              Como a turma {turma.name} funciona
            </h2>
            <ul className="mt-8 grid gap-3" data-reveal style={{ "--i": 1 } as CSSProperties}>
              {turma.highlights.map((h) => (
                <li key={h} className="flex gap-3 text-lg text-ink">
                  <Check className="mt-1 size-5 shrink-0 text-primary" aria-hidden /> {h}
                </li>
              ))}
            </ul>
            <dl className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2">
              {platformFeatures.slice(0, 4).map((p, k) => (
                <div key={p.id} data-reveal style={{ "--i": k } as CSSProperties}>
                  <dt className="font-display text-xl font-bold text-navy-900">
                    <span className="mb-4 block h-1 w-10 rounded-full bg-primary" aria-hidden />
                    {p.title}
                  </dt>
                  <dd className="mt-3 text-ink-soft">{p.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* 4. A plataforma por dentro */}
      <section aria-labelledby="plataforma-titulo" className="bg-soft/70 py-section">
        <div className="container-site grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div data-reveal>
            <h2 id="plataforma-titulo" className="text-title text-navy-900">
              Tudo do {m.name} num lugar só
            </h2>
            <p className="mt-5 max-w-lg text-lead text-ink-soft">
              Aulas, questões e simulados organizados por módulo, no celular e no computador. O acesso abre com o código que a escola envia depois da matrícula.
            </p>
            <p className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-ink-soft">
              <KeyRound className="size-5 text-primary" aria-hidden />
              Já tem o código?
              <Link href="/ativar" className="link-underline font-semibold text-brand">
                Ativar meu acesso
              </Link>
            </p>
          </div>
          <div data-reveal style={{ "--i": 1 } as CSSProperties}>
            <PlatformShowcase />
          </div>
        </div>
      </section>

      {/* 5. Aprovados na UFJF (reais, do Instagram da escola) */}
      {ufjfApproved.length > 0 && (
        <section aria-labelledby="aprovados-titulo" className="py-section">
          <div className="container-site grid gap-12 lg:grid-cols-[0.9fr_1.4fr] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start" data-reveal>
              <p className="num font-display text-[clamp(5rem,14vw,10rem)] font-bold leading-[0.85] tracking-[-0.05em] text-primary">
                <Counter value={ufjfApproved.length} />
              </p>
              <h2 id="aprovados-titulo" className="mt-4 text-title text-navy-900">
                aprovações na UFJF
              </h2>
              <p className="mt-5 max-w-md text-ink-soft">Todas publicadas no Instagram da escola, com nome e curso.</p>
              <Button href="/quem-cursa-aprova?instituicao=UFJF" variant="secondary" className="mt-8">
                Ver o mural da UFJF <ArrowUpRight className="size-4" aria-hidden />
              </Button>
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {ufjfApproved.slice(0, 12).map((a, k) => (
                <li key={a.id} data-reveal style={{ "--i": k % 3 } as CSSProperties} className="flex gap-3 rounded-2xl bg-surface p-3 sm:p-4">
                  <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-xl bg-[var(--course-deep)] font-display text-base font-bold text-primary">
                    {a.name.slice(0, 1)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-display font-bold text-navy-900">{a.name}</p>
                    <p className="truncate text-sm text-ink-soft">{a.course}</p>
                    {a.year ? <p className="num text-sm text-primary">{a.year}</p> : null}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 6. Dúvidas */}
      <section aria-labelledby="faq-titulo" className="bg-soft/70 py-section">
        <div className="container-site grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start" data-reveal>
            <h2 id="faq-titulo" className="text-title text-navy-900">
              Dúvidas
            </h2>
            <p className="mt-5 max-w-sm text-ink-soft">Se faltar alguma coisa, a equipe responde no WhatsApp.</p>
            <Button href={whatsappLink(whatsappMessages.turma(turma.name))} variant="whatsapp" className="mt-8">
              <MessageCircle className="size-5" aria-hidden /> Perguntar no WhatsApp
            </Button>
          </div>
          <div data-reveal style={{ "--i": 1 } as CSSProperties}>
            <FaqList items={answeredFaqs.slice(0, 6)} />
          </div>
        </div>
      </section>

      {/* 7. Os outros módulos + chamada final */}
      <section aria-labelledby="outros-titulo" className="py-section">
        <div className="container-site">
          <div className="grid gap-8 rounded-3xl bg-primary p-8 text-on-primary sm:p-12 lg:grid-cols-[1.3fr_1fr] lg:items-center" data-reveal>
            <div>
              <h2 className="text-title text-on-primary">Garanta a sua vaga na turma {turma.name}</h2>
              <p className="mt-4 max-w-lg text-lg text-on-primary/85">A matrícula é com a nossa equipe. Leva poucos minutos.</p>
            </div>
            <Link
              href={enroll}
              className="btn-press inline-flex min-h-14 items-center gap-2 justify-self-start rounded-[14px] bg-on-primary px-7 font-semibold text-primary hover:bg-tint lg:justify-self-end"
            >
              Quero me matricular <ArrowRight className="nudge size-5" aria-hidden />
            </Link>
          </div>

          <h2 id="outros-titulo" className="mt-20 text-title text-navy-900" data-reveal>
            Os outros módulos
          </h2>
          <ul className="mt-10 grid gap-5 md:grid-cols-2">
            {others.map((o, k) => (
              <li key={o.n} data-module={o.n} data-reveal style={{ "--i": k } as CSSProperties}>
                <Link href={`/modulo/${o.n}`} className="group flex items-center gap-5 rounded-[24px] bg-surface p-5 transition-transform duration-300 hover:-translate-y-1">
                  <span aria-hidden className="relative grid size-20 shrink-0 place-items-center rounded-full bg-[var(--course-deep)]">
                    <span className="absolute inset-[30%] rounded-full border border-primary/50" />
                    <span className="absolute inset-[42%] rounded-full bg-primary/80" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-3">
                      <span className="font-display text-2xl font-bold text-navy-900">{o.name}</span>
                      <ArrowRight className="nudge size-5 shrink-0 text-primary" aria-hidden />
                    </span>
                    <span className="mt-1 block text-ink-soft">
                      {o.year} · peso {o.weight}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
