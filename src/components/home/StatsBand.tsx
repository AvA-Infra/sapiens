import type { CSSProperties } from "react";
import { Counter } from "@/components/motion/Counter";
import { Marquee } from "@/components/motion/Marquee";
import { ArrowLink } from "@/components/ui/Section";

type Stat = { value: number; label: string; note: string };

/**
 * Faixa azul-marinho de prova social: os três números (contam ao entrar na tela)
 * e o marquee das instituições, tudo calculado a partir das publicações reais.
 */
export function StatsBand({ stats, universities }: { stats: Stat[]; universities: { label: string; count: number }[] }) {
  return (
    <section className="tone-deep bg-deep-grid relative overflow-hidden" aria-labelledby="numeros">
      <div className="container-site pb-14 pt-16 sm:pt-20">
        <div className="flex flex-wrap items-end justify-between gap-6" data-reveal>
          <h2 id="numeros" className="max-w-xl font-display text-3xl font-bold leading-tight text-navy-900 sm:text-4xl">
            Resultados publicados, com nome, curso e faculdade.
          </h2>
          <ArrowLink href="/quem-cursa-aprova">Ver o mural completo</ArrowLink>
        </div>

        <dl className="mt-12 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-3">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className="bg-deep px-6 py-8 sm:px-8 sm:py-10"
              data-reveal
              style={{ "--i": i } as CSSProperties}
            >
              <dt className="text-eyebrow text-on-deep-soft">{s.label}</dt>
              <dd className="mt-4">
                <Counter value={s.value} className="block font-display text-[clamp(4rem,9vw,6.5rem)] font-extrabold leading-[0.85] tracking-tight text-navy-900 tabular-nums" />
                <span className="mt-3 block text-ink-soft">{s.note}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="pb-16 sm:pb-20">
        <p className="container-site mb-5 text-eyebrow text-on-deep-soft">Onde os alunos passaram</p>
        <Marquee
          label="Instituições com alunos aprovados"
          items={universities.map((u) => (
            <span key={u.label} className="inline-flex items-baseline gap-2 whitespace-nowrap rounded-full border border-line bg-surface px-5 py-2.5 font-display text-xl font-bold uppercase tracking-wide text-navy-900">
              {u.label}
              <span className="font-mono text-xs font-normal tracking-normal text-sky-600">{u.count}</span>
            </span>
          ))}
        />
      </div>
    </section>
  );
}
