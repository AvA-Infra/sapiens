import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import {
  ArrowRight,
  Calculator,
  CalendarDays,
  Check,
  ClipboardCheck,
  FileQuestion,
  MessageCircle,
  PlayCircle,
  Radio,
  Star,
  Target,
  type LucideIcon,
} from "lucide-react";
import { FaqList } from "@/components/FaqList";
import { Countdown } from "@/components/pism/Countdown";
import { PlatformShowcase } from "@/components/pism/PlatformShowcase";
import { Button } from "@/components/ui/Button";
import { brand, whatsappMessages } from "@/config/brand";
import { pismClasses, pismGuide, pismModules, platformFeatures } from "@/config/content";
import { faqs } from "@/config/faq";
import { site, whatsappLink } from "@/config/site";
import { ufjfApproved } from "@/lib/approved-stats";
import { getPismConfig } from "@/lib/pism/config";

const numerals = ["I", "II", "III"] as const;

const featureIcons: Record<(typeof platformFeatures)[number]["id"], LucideIcon> = {
  videoaulas: PlayCircle,
  lives: Radio,
  simulados: ClipboardCheck,
  questoes: FileQuestion,
  plano: Target,
  agenda: CalendarDays,
};

/** Título de seção: alinhado à esquerda, com um parágrafo curto opcional ao lado (desktop) ou embaixo. */
function SectionHead({ id, title, lead, children }: { id: string; title: string; lead?: string; children?: ReactNode }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-12" data-reveal>
      <h2 id={id} className="text-title text-navy-900">
        {title}
      </h2>
      {lead || children ? (
        <div className="max-w-xl text-lead text-ink-soft lg:justify-self-end">
          {lead ? <p>{lead}</p> : null}
          {children}
        </div>
      ) : null}
    </div>
  );
}

/**
 * HOME do Aprovação PISM. Ordem: hero com a plataforma, faixa de confiança, como funciona o PISM, turmas,
 * plataforma, aprovados na UFJF, como entrar, calculadora, dúvidas e chamada final.
 * Tema claro, uma cor de marca (azul) e o marinho só na faixa de números, na chamada final e no rodapé.
 * Textos em src/config/content.ts e faq.ts; data da prova no painel do admin.
 */
export default async function HomePage() {
  const config = await getPismConfig();
  const rating = site.googleRating.toFixed(1).replace(".", ",");
  const approvedCount = ufjfApproved.length;

  return (
    <>
      {/* 1. Hero */}
      <section aria-labelledby="home-titulo" className="bg-paper pb-16 pt-10 sm:pt-14 lg:pb-24 lg:pt-16">
        <div className="container-site grid items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
          <div className="rise">
            <p className="inline-flex items-center rounded-full border border-line bg-soft px-3.5 py-1.5 text-sm font-semibold text-brand">
              {brand.logo.tagline}
            </p>
            <h1 id="home-titulo" className="mt-6 font-display text-[clamp(2.5rem,5.2vw,4.25rem)] font-bold leading-[1.04] tracking-[-0.03em] text-navy-900">
              Sua vaga na UFJF começa no PISM
            </h1>
            <p className="mt-6 max-w-xl text-lead text-ink-soft">
              Três provas, uma em cada ano do ensino médio. Preparamos você para cada uma delas, com videoaulas, aulas ao vivo,
              simulados no formato da prova e um plano de estudos para a sua rotina.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href={whatsappLink()} size="lg">
                Quero me matricular <ArrowRight className="size-5" aria-hidden />
              </Button>
              <Button href="/pism" size="lg" variant="secondary">
                Como funciona o PISM
              </Button>
            </div>
            <Countdown target={config.provaData} label={`Faltam para o ${config.provaRotulo}`} className="mt-10" />
          </div>
          <div className="rise" style={{ "--d": "0.08s" } as CSSProperties}>
            <PlatformShowcase />
          </div>
        </div>
      </section>

      {/* 2. Faixa de confiança (números fixos, sem contador) */}
      <section aria-label="Resultados e avaliações" className="tone-deep">
        <div className="container-site">
          <dl className="grid divide-y divide-line py-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:py-10">
            <div className="flex flex-col-reverse gap-1 py-5 sm:px-8 sm:py-0 sm:first:pl-0">
              <dt className="text-ink-soft">aprovações na UFJF publicadas pela escola</dt>
              <dd className="num font-display text-4xl font-bold text-navy-900 sm:text-5xl">{approvedCount}</dd>
            </div>
            <div className="flex flex-col-reverse gap-1 py-5 sm:px-8 sm:py-0">
              <dt className="text-ink-soft">nota da escola no Google</dt>
              <dd className="flex items-center gap-2 font-display text-4xl font-bold text-navy-900 sm:text-5xl">
                {rating}
                <Star className="size-7 fill-current text-highlight" aria-hidden />
              </dd>
            </div>
            <div className="flex flex-col-reverse gap-1 py-5 sm:px-8 sm:py-0">
              <dt className="text-ink-soft">módulos, com uma turma para cada</dt>
              <dd className="num font-display text-4xl font-bold text-navy-900 sm:text-5xl">3</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* 3. Como funciona o PISM */}
      <section id="como-funciona" aria-labelledby="como-titulo" className="scroll-mt-[var(--nav-h)] bg-paper py-section">
        <div className="container-site">
          <SectionHead id="como-titulo" title="Como funciona o PISM" lead={pismGuide.intro} />
          <ol className="relative mt-14 grid gap-6 md:grid-cols-3">
            <span aria-hidden className="absolute left-6 top-6 hidden h-px w-[calc(100%-3rem)] bg-line-strong md:block" />
            {pismModules.map((m, i) => (
              <li key={m.n} className="relative" data-reveal style={{ "--i": i } as CSSProperties}>
                <span className="relative grid size-12 place-items-center rounded-full bg-primary font-display text-lg font-bold text-on-primary">
                  {numerals[i]}
                </span>
                <div className="card mt-5 p-6">
                  <p className="text-sm font-semibold text-ink-soft">{m.year}</p>
                  <div className="mt-1 flex items-baseline justify-between gap-4">
                    <h3 className="font-display text-2xl font-bold text-navy-900">{m.name}</h3>
                    <p className="num shrink-0 font-semibold text-brand">peso {m.weight}</p>
                  </div>
                  <p className="mt-3 text-ink-soft">{m.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-col gap-5 rounded-card border border-line bg-soft p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between" data-reveal>
            <div>
              <p className="font-display text-lg font-semibold text-navy-900">{pismGuide.formula}</p>
              <p className="mt-2 max-w-3xl text-sm text-ink-soft">{pismGuide.earlyStart}</p>
            </div>
            <Button href="/pism" variant="secondary" className="self-start lg:self-auto">
              Guia completo do PISM <ArrowRight className="size-4" aria-hidden />
            </Button>
          </div>
        </div>
      </section>

      {/* 4. Turmas: três cartões iguais */}
      <section id="turmas" aria-labelledby="turmas-titulo" className="scroll-mt-[var(--nav-h)] bg-soft py-section">
        <div className="container-site">
          <SectionHead
            id="turmas-titulo"
            title="Uma turma para cada módulo"
            lead="A matrícula é feita com a nossa equipe, pelo WhatsApp. Depois, você recebe um código para ativar o acesso à plataforma."
          />
          <ul className="mt-12 grid gap-5 md:grid-cols-3">
            {pismClasses.map((c, i) => (
              <li key={c.id} className="card flex flex-col p-6 sm:p-7" data-reveal style={{ "--i": i } as CSSProperties}>
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-display text-2xl font-bold text-navy-900">{c.name}</h3>
                  <span className="grid size-11 place-items-center rounded-full border border-line font-display text-base font-bold text-brand" aria-hidden>
                    {numerals[i]}
                  </span>
                </div>
                <p className="mt-1 text-sm text-ink-soft">peso {pismModules[i]?.weight} no PISM</p>
                <p className="mt-5 font-medium text-ink">{c.target}</p>
                <ul className="mb-6 mt-4 grid gap-2.5 border-t border-line pt-4">
                  {c.highlights.map((h) => (
                    <li key={h} className="flex gap-2.5 text-ink">
                      <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden /> {h}
                    </li>
                  ))}
                </ul>
                <p className="mt-auto border-t border-line pt-4 text-sm text-ink-soft">
                  <span className="font-semibold text-navy-900">{c.price ?? "Valores sob consulta"}</span> pelo WhatsApp
                </p>
                <Button href={whatsappLink(whatsappMessages.turma(c.name))} className="mt-5 w-full">
                  Quero me matricular
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. Plataforma */}
      <section id="plataforma" aria-labelledby="plataforma-titulo" className="scroll-mt-[var(--nav-h)] bg-paper py-section">
        <div className="container-site">
          <SectionHead
            id="plataforma-titulo"
            title="A plataforma do aluno"
            lead="Tudo do seu módulo num lugar só, no celular e no computador. O acesso abre com o código que a escola envia depois da matrícula."
          />
          <div className="mt-14 grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
            <ul className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
              {platformFeatures.map((f, i) => {
                const Icon = featureIcons[f.id];
                return (
                  <li key={f.id} data-reveal style={{ "--i": i } as CSSProperties}>
                    <span className="grid size-11 place-items-center rounded-[10px] bg-tint text-primary" aria-hidden>
                      <Icon className="size-5" />
                    </span>
                    <h3 className="mt-4 font-display text-lg font-bold text-navy-900">{f.title}</h3>
                    <p className="mt-1.5 text-ink-soft">{f.text}</p>
                  </li>
                );
              })}
            </ul>
            <div data-reveal>
              <PlatformShowcase variant="aula" />
            </div>
          </div>
        </div>
      </section>

      {/* 6. Aprovados na UFJF */}
      {approvedCount > 0 && (
        <section id="aprovados" aria-labelledby="aprovados-titulo" className="scroll-mt-[var(--nav-h)] bg-soft py-section">
          <div className="container-site">
            <SectionHead id="aprovados-titulo" title={`${approvedCount} aprovações na UFJF`}>
              <p>Publicadas no Instagram da escola, com nome, curso e ano. Cada aprovação aparece uma vez.</p>
            </SectionHead>
            <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {ufjfApproved.slice(0, 12).map((a, i) => (
                <li key={a.id} className="card flex items-center gap-4 p-4" data-reveal style={{ "--i": i % 4 } as CSSProperties}>
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-tint font-display font-bold text-brand" aria-hidden>
                    {a.name.charAt(0)}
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
            <Button href="/quem-cursa-aprova?instituicao=UFJF" variant="secondary" className="mt-8">
              Ver {approvedCount > 12 ? `todas as ${approvedCount}` : "o mural"} <ArrowRight className="size-4" aria-hidden />
            </Button>
          </div>
        </section>
      )}

      {/* 7. Como entrar */}
      <section aria-labelledby="passos-titulo" className="bg-paper py-section">
        <div className="container-site">
          <SectionHead id="passos-titulo" title="Da matrícula à primeira aula" />
          <ol className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              { t: "Fale com a equipe", d: "Escolha a turma do seu módulo e feche a matrícula pelo WhatsApp." },
              { t: "Receba o seu código", d: "A escola envia um código de ativação de uso único, só seu." },
              { t: "Ative e comece", d: "Em Entrar, use o código no primeiro acesso e crie a sua senha. Aulas, questões e simulados abrem na hora." },
            ].map((s, i) => (
              <li key={s.t} className="card p-6" data-reveal style={{ "--i": i } as CSSProperties}>
                <span className="num grid size-10 place-items-center rounded-full bg-primary font-display font-bold text-on-primary" aria-hidden>
                  {i + 1}
                </span>
                <h3 className="mt-5 font-display text-xl font-bold text-navy-900">{s.t}</h3>
                <p className="mt-2 text-ink-soft">{s.d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3" data-reveal>
            <Button href={whatsappLink()} size="lg">
              Quero me matricular <ArrowRight className="size-5" aria-hidden />
            </Button>
            <Link href="/entrar" className="link-underline font-semibold text-brand">
              Já tenho conta ou código: entrar
            </Link>
          </div>
        </div>
      </section>

      {/* 8. Calculadora */}
      <section aria-labelledby="calc-titulo" className="bg-soft py-section">
        <div className="container-site">
          <div className="card flex flex-col gap-6 p-7 sm:p-10 lg:flex-row lg:items-center lg:justify-between" data-reveal>
            <div className="flex gap-5">
              <span className="hidden size-12 shrink-0 place-items-center rounded-[10px] bg-tint text-primary sm:grid" aria-hidden>
                <Calculator className="size-6" />
              </span>
              <div>
                <h2 id="calc-titulo" className="font-display text-[clamp(1.5rem,2.6vw,2rem)] font-bold leading-tight text-navy-900">
                  Quanto você precisa tirar em cada módulo?
                </h2>
                <p className="mt-2 max-w-2xl text-ink-soft">
                  Coloque as suas notas, reais ou estimadas, e veja a pontuação ponderada na hora. É uma estimativa: quem decide é o edital.
                </p>
              </div>
            </div>
            <Button href="/calculadora-pism" size="lg" className="self-start lg:self-auto">
              Abrir a Calculadora PISM
            </Button>
          </div>
        </div>
      </section>

      {/* 9. Dúvidas */}
      <section aria-labelledby="faq-titulo" className="bg-paper py-section">
        <div className="container-site grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start" data-reveal>
            <h2 id="faq-titulo" className="text-title text-navy-900">
              Dúvidas frequentes
            </h2>
            <p className="mt-5 max-w-sm text-ink-soft">Se faltar alguma coisa, a equipe responde no WhatsApp.</p>
            <Link href="/duvidas" className="link-underline mt-4 inline-block font-semibold text-brand">
              Todas as dúvidas
            </Link>
          </div>
          <div data-reveal>
            <FaqList items={faqs} />
          </div>
        </div>
      </section>

      {/* 10. Chamada final */}
      <section aria-labelledby="final-titulo" className="tone-deep border-b border-line">
        <div className="container-site grid gap-8 py-20 sm:py-24 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div data-reveal>
            <h2 id="final-titulo" className="text-title text-navy-900">
              Comece pelo módulo em que você está
            </h2>
            <p className="mt-4 max-w-lg text-lead text-ink-soft">
              Fale com a equipe, escolha a turma e receba o seu código de acesso. {brand.slogan}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end" data-reveal>
            <Button href={whatsappLink()} variant="light" size="lg">
              <MessageCircle className="size-5" aria-hidden /> Quero me matricular
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
