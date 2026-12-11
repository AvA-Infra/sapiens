import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight, Calculator, ExternalLink, MessageCircle } from "lucide-react";
import { FaqList } from "@/components/FaqList";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { Countdown } from "@/components/pism/Countdown";
import { Button } from "@/components/ui/Button";
import { isPlaceholder, pismGuide, pismModules } from "@/config/content";
import { faqs } from "@/config/faq";
import { site, whatsappLink } from "@/config/site";
import { getPismConfig } from "@/lib/pism/config";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "PISM UFJF: guia completo",
  description: `Como funciona o PISM da UFJF: os três módulos (1º, 2º e 3º ano), os pesos 2, 3 e 5, como a pontuação final é calculada e o calendário. Guia do ${site.name}, preparatório PISM em ${site.address.city}.`,
  path: "/pism",
});

/** Guia do PISM. Todos os textos ficam em src/config/content.ts (pismGuide e pismModules). */
export default async function PismPage() {
  const config = await getPismConfig();
  const calendar = pismGuide.calendar.filter((c) => c.date && !isPlaceholder(c.date));
  const edital = isPlaceholder(pismGuide.editalUrl) ? null : pismGuide.editalUrl;
  const pismFaqs = faqs.filter((f) => ["o-que-e-pism", "quando-comecar"].includes(f.id));

  return (
    <article>
      <BreadcrumbJsonLd items={[{ name: "Início", path: "/" }, { name: "Guia do PISM", path: "/pism" }]} />
      <header className="relative overflow-hidden">
        <div aria-hidden className="bg-grid absolute inset-0 [mask-image:linear-gradient(to_bottom,#000,transparent_85%)]" />
        <div className="container-site relative pb-16 pt-12 sm:pt-16">
          <p className="text-eyebrow text-brand">Guia completo</p>
          <h1 className="mt-3 max-w-[16ch] text-display text-navy-900">PISM: como funciona a avaliação seriada da UFJF</h1>
          <p className="mt-6 max-w-2xl text-lead text-ink">{pismGuide.intro}</p>
          <Countdown target={config.provaData} label={`Faltam para o ${config.provaRotulo}`} className="mt-10" />
        </div>
      </header>

      <section aria-labelledby="modulos" className="bg-soft/70 py-section">
        <div className="container-site">
          <h2 id="modulos" className="text-title text-navy-900" data-reveal>
            Os três módulos
          </h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {pismModules.map((m, i) => (
              <li key={m.n} className="card p-7" data-reveal style={{ "--i": i } as CSSProperties}>
                <p className="num font-display text-6xl font-extrabold leading-none tracking-[-0.04em] text-primary">{m.weight}</p>
                <p className="mt-1 text-sm font-semibold text-ink-soft">peso</p>
                <h3 className="mt-6 font-display text-2xl font-bold text-navy-900">{m.name}</h3>
                <p className="mt-1 font-semibold text-brand">{m.year}</p>
                <p className="mt-3 text-ink-soft">{m.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="calculo" className="py-section">
        <div className="container-site grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <h2 id="calculo" className="text-title text-navy-900" data-reveal>
              Como a pontuação final é calculada
            </h2>
            <p className="mt-6 rounded-2xl bg-deep p-6 font-display text-xl font-semibold leading-snug text-on-deep sm:text-2xl" data-reveal>
              {pismGuide.formula}
            </p>
            <p className="mt-5 max-w-xl text-ink-soft" data-reveal>
              {pismGuide.formulaNote}
            </p>
            <p className="mt-5 max-w-xl text-ink" data-reveal>
              {pismGuide.earlyStart}
            </p>
            <div className="mt-8 flex flex-wrap gap-3" data-reveal>
              <Button href="/calculadora-pism" size="lg">
                <Calculator className="size-5" aria-hidden /> Simular minha pontuação
              </Button>
              {edital ? (
                <Button href={edital} size="lg" variant="secondary">
                  Edital oficial <ExternalLink className="size-4" aria-hidden />
                </Button>
              ) : null}
            </div>
          </div>
          <div className="card p-6 sm:p-8" data-reveal style={{ "--i": 1 } as CSSProperties}>
            <h3 className="font-display text-xl font-bold text-navy-900">Exemplo de conta</h3>
            <p className="mt-2 text-sm text-ink-soft">Notas ilustrativas, numa escala de 0 a 100 por módulo.</p>
            <dl className="mt-6 grid gap-3">
              {[
                { m: pismModules[0], n: 60 },
                { m: pismModules[1], n: 70 },
                { m: pismModules[2], n: 80 },
              ].map(({ m, n }) => (
                <div key={m.n} className="flex items-baseline justify-between border-b border-line pb-3">
                  <dt className="text-ink">
                    {m.name}: {n} × {m.weight}
                  </dt>
                  <dd className="num font-semibold text-navy-900">{n * m.weight}</dd>
                </div>
              ))}
              <div className="flex items-baseline justify-between pt-1">
                <dt className="font-semibold text-navy-900">Pontuação ponderada</dt>
                <dd className="num font-display text-3xl font-bold text-primary">{60 * 2 + 70 * 3 + 80 * 5}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {calendar.length > 0 && (
        <section aria-labelledby="calendario" className="bg-soft/70 py-section">
          <div className="container-site">
            <h2 id="calendario" className="text-title text-navy-900" data-reveal>
              Calendário
            </h2>
            <ol className="mt-10 grid gap-3 sm:grid-cols-3">
              {calendar.map((c) => (
                <li key={c.label} className="card p-6" data-reveal>
                  <p className="text-sm font-semibold text-ink-soft">{c.label}</p>
                  <p className="mt-2 font-display text-2xl font-bold text-navy-900">{c.date}</p>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-sm text-ink-soft">Datas do edital. Confira sempre a página oficial da UFJF.</p>
          </div>
        </section>
      )}

      <section aria-labelledby="perguntas" className="py-section">
        <div className="container-site grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <h2 id="perguntas" className="text-title text-navy-900" data-reveal>
            Perguntas comuns
          </h2>
          <div data-reveal>
            <FaqList items={pismFaqs} />
            <p className="mt-6 text-ink-soft">
              Mais dúvidas na página{" "}
              <Link href="/duvidas" className="link-underline font-semibold text-brand">
                Dúvidas frequentes
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="comecar" className="tone-deep">
        <div className="container-site flex flex-col gap-6 py-16 sm:py-20 lg:flex-row lg:items-center lg:justify-between">
          <h2 id="comecar" className="text-title text-navy-900">
            Prepare-se para o seu módulo
          </h2>
          <div className="flex flex-wrap gap-3">
            <Button href={whatsappLink()} variant="whatsapp" size="lg">
              <MessageCircle className="size-5" aria-hidden /> Falar no WhatsApp
            </Button>
            <Button href="/#turmas" variant="secondary" size="lg">
              Ver as turmas <ArrowRight className="nudge size-5" aria-hidden />
            </Button>
          </div>
        </div>
      </section>
    </article>
  );
}
