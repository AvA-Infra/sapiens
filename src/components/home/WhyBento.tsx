import type { CSSProperties, ReactNode } from "react";
import { ArrowUpRight, HeartHandshake, MapPin, MonitorPlay, Star, Stethoscope } from "lucide-react";
import { cn } from "@/lib/cn";
import { mapsLink, site } from "@/config/site";

function Tile({ className, children, i }: { className?: string; children: ReactNode; i: number }) {
  return (
    <li
      className={cn("card spotlight lift flex flex-col overflow-hidden p-7 sm:p-8", className)}
      data-reveal
      style={{ "--i": i } as CSSProperties}
    >
      {children}
    </li>
  );
}

function Icon({ children }: { children: ReactNode }) {
  return (
    <span className="grid size-11 place-items-center rounded-control border border-line bg-sky-50 text-sky-600">{children}</span>
  );
}

/**
 * "Por que a Sapiens" em bento: cartões de tamanhos diferentes.
 * Só afirmações que já estão no site: endereço, nota do Google, foco em Medicina (pelos números),
 * plataforma online a caminho e o ambiente acolhedor (seção Sobre).
 */
export function WhyBento({ medicine, total }: { medicine: number; total: number }) {
  const rating = site.googleRating.toFixed(1).replace(".", ",");
  const share = Math.round((medicine / Math.max(total, 1)) * 100);

  return (
    <ul className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-6">
      {/* Localização: o cartão grande */}
      <Tile i={0} className="relative min-h-[22rem] md:col-span-2 lg:col-span-4">
        {/* "Mapa" abstrato: grid + ruas + pino pulsando */}
        <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-full sm:w-3/5">
          <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_70%_45%,#000_20%,transparent_70%)]" />
          <svg viewBox="0 0 400 300" className="absolute inset-0 size-full text-line-strong" fill="none" preserveAspectRatio="xMidYMid slice">
            <path d="M-20 210 C 90 190, 180 230, 420 150" stroke="currentColor" strokeWidth="10" strokeLinecap="round" opacity=".55" />
            <path d="M250 -20 L 300 320" stroke="currentColor" strokeWidth="7" strokeLinecap="round" opacity=".45" />
            <path d="M120 -20 L 210 320" stroke="currentColor" strokeWidth="4" strokeLinecap="round" opacity=".35" />
          </svg>
          <span className="absolute left-[68%] top-[44%] -translate-x-1/2 -translate-y-1/2">
            <span className="ping absolute inset-0 rounded-full bg-sky-500/40" />
            <span className="relative grid size-12 place-items-center rounded-full bg-accent text-accent-fg shadow-glow">
              <MapPin className="size-5" />
            </span>
          </span>
        </div>
        <div className="relative mt-auto max-w-sm">
          <p className="text-eyebrow text-sky-600">Localização</p>
          <h3 className="mt-3 text-4xl font-bold text-navy-900 sm:text-5xl">No Centro, dentro do Shopping Avenida 28</h3>
          <p className="mt-3 text-ink-soft">
            {site.address.street}. Você passa, conhece o espaço e conversa pessoalmente antes de decidir.
          </p>
          <a
            href={mapsLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-5 inline-flex min-h-11 items-center gap-1.5 font-semibold text-sky-600 hover:text-navy-900"
          >
            <span className="link-underline">Como chegar</span>
            <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
          </a>
        </div>
      </Tile>

      {/* Nota do Google */}
      <Tile i={1} className="lg:col-span-2">
        <Icon>
          <Star className="size-5" aria-hidden />
        </Icon>
        <p className="mt-auto pt-10 font-display text-[6.5rem] font-extrabold leading-[0.8] text-navy-900">{rating}</p>
        <p className="mt-3 flex gap-0.5 text-sky-500" aria-hidden>
          {[0, 1, 2, 3, 4].map((i) => (
            <Star key={i} className="size-4 fill-current" />
          ))}
        </p>
        <h3 className="mt-3 text-2xl font-bold text-navy-900">Nota {rating} no Google</h3>
        <p className="mt-1.5 text-ink-soft">A avaliação de quem já estudou aqui está pública para você conferir.</p>
      </Tile>

      {/* Foco em Medicina: proporção real das aprovações */}
      <Tile i={2} className="lg:col-span-2">
        <Icon>
          <Stethoscope className="size-5" aria-hidden />
        </Icon>
        <h3 className="mt-8 text-2xl font-bold text-navy-900">Foco em Medicina</h3>
        <p className="mt-1.5 text-ink-soft">
          {medicine} das {total} aprovações publicadas são em Medicina.
        </p>
        <div className="mt-auto pt-8">
          <div className="flex items-baseline justify-between font-mono text-xs text-ink-soft">
            <span>Medicina</span>
            <span className="text-sky-600">{share}%</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-sky-100" aria-hidden>
            <div className="h-full rounded-full bg-gradient-to-r from-sky-500 to-sky-400" style={{ width: `${share}%` }} />
          </div>
        </div>
      </Tile>

      {/* Plataforma online */}
      <Tile i={3} className="lg:col-span-2">
        <div className="flex items-start justify-between gap-3">
          <Icon>
            <MonitorPlay className="size-5" aria-hidden />
          </Icon>
          <span className="rounded-full border border-sky-500/30 bg-sky-100 px-2.5 py-1 font-mono text-[0.7rem] uppercase tracking-wider text-sky-600">
            Em breve
          </span>
        </div>
        <h3 className="mt-8 text-2xl font-bold text-navy-900">Plataforma online a caminho</h3>
        <p className="mt-1.5 text-ink-soft">
          Videoaulas, materiais e acompanhamento do seu progresso, no mesmo lugar em que você já estuda.
        </p>
      </Tile>

      {/* Ambiente (valores da seção Sobre) */}
      <Tile i={4} className="md:col-span-2 lg:col-span-2">
        <Icon>
          <HeartHandshake className="size-5" aria-hidden />
        </Icon>
        <h3 className="mt-8 text-2xl font-bold text-navy-900">Um ambiente que não pesa</h3>
        <p className="mt-1.5 text-ink-soft">
          Todo estudante é bem-vindo aqui. Estudar para o vestibular já pesa o bastante; o ambiente não precisa pesar junto.
        </p>
      </Tile>
    </ul>
  );
}
