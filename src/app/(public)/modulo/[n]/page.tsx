import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { ArrowRight, Calculator, Check, MessageCircle } from "lucide-react";
import { FaqList } from "@/components/FaqList";
import { PlatformShowcase } from "@/components/pism/PlatformShowcase";
import { Button } from "@/components/ui/Button";
import { whatsappMessages } from "@/config/brand";
import { pismClasses, pismGuide, pismModulePages, pismModules, platformFeatures } from "@/config/content";
import { answeredFaqs } from "@/config/faq";
import { whatsappLink } from "@/config/site";
import { ufjfApproved } from "@/lib/approved-stats";
import { pageMetadata } from "@/lib/seo";

/**
 * PÁGINA DO MÓDULO (/modulo/1, /2, /3): o que pesa este módulo, a turma, a plataforma, aprovados, dúvidas
 * e os outros módulos. Os três módulos têm a mesma cor; o numeral (I, II, III) é o que os diferencia.
 * Os três são gerados no build; outro número mostra a página 404.
 */
const ROMAN = ["I", "II", "III"] as const;
const TOTAL_WEIGHT = pismModules.reduce((s, m) => s + m.weight, 0);

function find(n: string) {
  const i = ["1", "2", "3"].indexOf(n);
  if (i < 0) return null;
  return { i, module: pismModules[i], page: pismModulePages[i], turma: pismClasses[i] };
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
  const { i, module: m, page, turma } = f;
  const share = Math.round((m.weight / TOTAL_WEIGHT) * 100);
  const enroll = whatsappLink(whatsappMessages.turma(turma.name));
  const others = pismModules.filter((o) => o.n !== m.n);

  return (
    <>
      {/* 1. Hero do módulo */}
      <section aria-labelledby="modulo-titulo" className="bg-paper pb-16 pt-10 sm:pt-14 lg:pb-24 lg:pt-16">
        <div className="container-site grid items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div className="rise">
            <p className="inline-flex items-center rounded-full border border-line bg-soft px-3.5 py-1.5 text-sm font-semibold text-brand">
              Turma {turma.name} · {m.year}
            </p>
            <h1 id="modulo-titulo" className="mt-6 max-w-[16ch] font-display text-[clamp(2.5rem,5vw,4rem)] font-bold leading-[1.05] tracking-[-0.03em] text-navy-900">
              {page.title}
            </h1>
            <p className="mt-6 max-w-xl text-lead text-ink-soft">{page.lead}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href={enroll} size="lg">
                Quero me matricular <ArrowRight className="size-5" aria-hidden />
              </Button>
              <Button href="#na-conta" size="lg" variant="secondary">
                O peso do {m.name}
              </Button>
            </div>
            <p className="mt-5 text-sm text-ink-soft">
              <strong className="text-navy-900">{turma.price ?? "Valores sob consulta"}</strong> pelo WhatsApp. Depois da matrícula, você recebe o código de acesso.
            </p>
          </div>

          <div className="card rise p-6 sm:p-8" style={{ "--d": "0.08s" } as CSSProperties}>
            <div className="flex items-center justify-between gap-4">
              <p className="font-display text-2xl font-bold text-navy-900">{turma.name}</p>
              <span className="grid size-12 place-items-center rounded-full bg-primary font-display text-lg font-bold text-on-primary" aria-hidden>
                {ROMAN[i]}
              </span>
            </div>
            <dl className="mt-6 grid grid-cols-3 gap-4 border-y border-line py-5">
              {[
                { v: String(m.weight), l: "de peso no PISM" },
                { v: `${share}%`, l: "da pontuação final" },
                { v: `${m.n}º`, l: "ano do ensino médio" },
              ].map((s) => (
                <div key={s.l} className="flex flex-col-reverse gap-1">
                  <dt className="text-sm text-ink-soft">{s.l}</dt>
                  <dd className="num font-display text-3xl font-bold text-navy-900">{s.v}</dd>
                </div>
              ))}
            </dl>
            <ul className="mt-5 grid gap-2.5">
              {turma.highlights.map((h) => (
                <li key={h} className="flex gap-2.5 text-ink">
                  <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden /> {h}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 2. O módulo dentro da conta do PISM */}
      <section id="na-conta" aria-labelledby="conta-titulo" className="scroll-mt-[var(--nav-h)] bg-soft py-section">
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
          {/* Os três pesos lado a lado; o módulo desta página em azul, os outros em cinza. */}
          <ol className="card grid grid-cols-3 items-end gap-4 p-6 sm:gap-6 sm:p-10" aria-label="Pesos dos módulos do PISM" data-reveal>
            {pismModules.map((o, k) => {
              const on = o.n === m.n;
              return (
                <li key={o.n} className="flex flex-col items-center gap-3">
                  <span className={`num font-display text-4xl font-bold sm:text-5xl ${on ? "text-primary" : "text-ink-soft"}`}>{o.weight}</span>
                  <span aria-hidden className={`w-full rounded-t-[10px] ${on ? "bg-primary" : "bg-surface-2"}`} style={{ height: `${o.weight * 2.4}rem` }} />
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
      <section aria-labelledby="turma-titulo" className="bg-paper py-section">
        <div className="container-site grid items-center gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div>
            <h2 id="turma-titulo" className="text-title text-navy-900" data-reveal>
              Como a turma {turma.name} funciona
            </h2>
            <dl className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2">
              {platformFeatures.slice(0, 4).map((p, k) => (
                <div key={p.id} data-reveal style={{ "--i": k } as CSSProperties}>
                  <dt className="font-display text-lg font-bold text-navy-900">{p.title}</dt>
                  <dd className="mt-1.5 text-ink-soft">{p.text}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-10 text-ink-soft" data-reveal>
              Já tem o código?{" "}
              <Link href="/entrar" className="link-underline font-semibold text-brand">
                Entrar na plataforma
              </Link>
            </p>
          </div>
          <div data-reveal>
            <PlatformShowcase variant="aula" />
          </div>
        </div>
      </section>

      {/* 4. Aprovados na UFJF (reais, do Instagram da escola) */}
      {ufjfApproved.length > 0 && (
        <section aria-labelledby="aprovados-titulo" className="bg-soft py-section">
          <div className="container-site">
            <div className="flex flex-wrap items-end justify-between gap-6" data-reveal>
              <h2 id="aprovados-titulo" className="text-title text-navy-900">
                {ufjfApproved.length} aprovações na UFJF
              </h2>
              <Button href="/quem-cursa-aprova?instituicao=UFJF" variant="secondary">
                Ver o mural <ArrowRight className="size-4" aria-hidden />
              </Button>
            </div>
            <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {ufjfApproved.slice(0, 8).map((a, k) => (
                <li key={a.id} data-reveal style={{ "--i": k % 4 } as CSSProperties} className="card flex items-center gap-4 p-4">
                  <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-tint font-display font-bold text-brand">
                    {a.name.slice(0, 1)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-navy-900">{a.name}</span>
                    <span className="block text-sm text-ink-soft">
                      {a.course} · UFJF{a.year ? ` · ${a.year}` : ""}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 5. Dúvidas */}
      <section aria-labelledby="faq-titulo" className="bg-paper py-section">
        <div className="container-site grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start" data-reveal>
            <h2 id="faq-titulo" className="text-title text-navy-900">
              Dúvidas
            </h2>
            <p className="mt-5 max-w-sm text-ink-soft">Se faltar alguma coisa, a equipe responde no WhatsApp.</p>
            <Button href={enroll} variant="secondary" className="mt-8">
              <MessageCircle className="size-5" aria-hidden /> Perguntar no WhatsApp
            </Button>
          </div>
          <div data-reveal>
            <FaqList items={answeredFaqs.slice(0, 6)} />
          </div>
        </div>
      </section>

      {/* 6. Os outros módulos */}
      <section aria-labelledby="outros-titulo" className="bg-soft py-section">
        <div className="container-site">
          <h2 id="outros-titulo" className="text-title text-navy-900" data-reveal>
            Os outros módulos
          </h2>
          <ul className="mt-10 grid gap-5 md:grid-cols-2">
            {others.map((o, k) => (
              <li key={o.n} data-reveal style={{ "--i": k } as CSSProperties}>
                <Link href={`/modulo/${o.n}`} className="card lift group flex items-center gap-5 p-5 hover:border-line-strong">
                  <span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-full border border-line font-display text-lg font-bold text-brand">
                    {ROMAN[o.n - 1]}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-xl font-bold text-navy-900 group-hover:text-primary">{o.name}</span>
                    <span className="mt-0.5 block text-ink-soft">
                      {o.year} · peso {o.weight}
                    </span>
                  </span>
                  <ArrowRight className="size-5 shrink-0 text-primary" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 7. Chamada final */}
      <section aria-labelledby="final-titulo" className="tone-deep border-b border-line">
        <div className="container-site grid gap-8 py-20 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div data-reveal>
            <h2 id="final-titulo" className="text-title text-navy-900">
              Garanta a sua vaga na turma {turma.name}
            </h2>
            <p className="mt-4 max-w-lg text-lead text-ink-soft">A matrícula é com a nossa equipe, pelo WhatsApp. Leva poucos minutos.</p>
          </div>
          <div className="lg:justify-self-end" data-reveal>
            <Button href={enroll} variant="light" size="lg">
              Quero me matricular <ArrowRight className="size-5" aria-hidden />
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
