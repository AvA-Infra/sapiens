import type { CSSProperties } from "react";
import { ArrowRight, MapPin, MessageCircle, Star } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { Approved } from "@/config/content";
import { site, whatsappLink } from "@/config/site";
import { ApprovedFeed } from "./ApprovedFeed";

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/**
 * Primeira dobra: promessa à esquerda, prova à direita (o feed com as aprovações reais).
 * Entrada em CSS puro (.rise), sem esperar o JavaScript: o título é o LCP da página.
 * Fundo: grid fino + glow azul suave atrás do feed. A ação principal é o WhatsApp.
 */
export function Hero({ recent, total }: { recent: Approved[]; total: number }) {
  const rating = site.googleRating.toFixed(1).replace(".", ",");

  return (
    <section className="relative isolate overflow-hidden bg-paper" aria-labelledby="hero-title">
      <div aria-hidden className="bg-grid absolute inset-0 -z-10" />
      <div className="container-site grid items-center gap-14 pb-20 pt-10 sm:pt-16 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:pb-28 lg:pt-20">
        <div>
          <p
            className="rise inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 py-1.5 pl-2 pr-3.5 text-[0.8rem] text-ink-soft sm:text-sm shadow-card backdrop-blur"
            style={d(0)}
          >
            <span className="grid size-6 place-items-center rounded-full bg-sky-100 text-sky-600">
              <MapPin className="size-3.5" aria-hidden />
            </span>
            {site.address.reference}, Centro de Campos
          </p>

          <h1 id="hero-title" className="rise-text mt-7 text-display text-navy-900" style={d(0)}>
            A vaga na área da saúde <span className="text-sky-600">começa em Campos.</span>
          </h1>

          <p className="rise-text mt-7 max-w-xl text-lead text-ink-soft" style={d(40)}>
            Preparação para Medicina, outras carreiras da saúde e ENEM, no Centro de Campos dos Goytacazes. Veja quem já
            passou e escolha sua turma.
          </p>

          <div className="rise mt-9 flex flex-wrap gap-3" style={d(180)}>
            <Button href={whatsappLink()} size="lg">
              <MessageCircle className="size-5" aria-hidden /> Falar no WhatsApp
            </Button>
            <Button href="/quem-cursa-aprova" variant="secondary" size="lg" className="group">
              Ver aprovados <ArrowRight className="nudge size-5" aria-hidden />
            </Button>
          </div>

          <div className="rise mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-6" style={d(240)}>
            <p className="flex items-center gap-3">
              <span className="flex gap-0.5 text-sky-500" aria-hidden>
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="size-4 fill-current" />
                ))}
              </span>
              <span className="text-ink-soft">
                <strong className="font-semibold text-navy-900">Nota {rating}</strong> no Google
              </span>
            </p>
            <span aria-hidden className="hidden h-4 w-px bg-line-strong sm:block" />
            <p className="text-ink-soft">
              <strong className="font-semibold text-navy-900">{total}</strong> aprovações publicadas
            </p>
          </div>
        </div>

        <div className="rise relative" style={d(200)}>
          <div aria-hidden className="glow glow-animate absolute -inset-x-10 -inset-y-14 -z-10 opacity-90" />
          <ApprovedFeed items={recent} total={total} />
        </div>
      </div>
    </section>
  );
}
