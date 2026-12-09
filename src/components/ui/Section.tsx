import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { cn } from "@/lib/cn";

/**
 * Faixas do site. Alterne `light` e `soft` para dar ritmo.
 * `deep` (azul-marinho cheio) só em poucos lugares estratégicos: faixa de números e CTA final.
 */
type Tone = "light" | "soft" | "deep";

const tones: Record<Tone, string> = {
  light: "bg-paper text-ink",
  soft: "bg-sky-50 text-ink",
  deep: "tone-deep bg-deep-grid",
};

export function Section({
  tone = "light",
  className,
  children,
  id,
  labelledBy,
  bordered = false,
  compactTop = false,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
  id?: string;
  labelledBy?: string;
  /** Fio no topo: separa duas faixas do mesmo tom. */
  bordered?: boolean;
  /** Menos espaço no topo: logo abaixo do cabeçalho da página. */
  compactTop?: boolean;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn("relative scroll-mt-24 py-section", tones[tone], bordered && "border-t border-line", compactTop && "pt-8! sm:pt-12!")}
    >
      <div className={cn("container-site", className)}>{children}</div>
    </section>
  );
}

/** Rótulo técnico acima do título: mono, caixa alta, com um ponto azul. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("mb-5 inline-flex items-center gap-2.5 text-eyebrow text-sky-600", className)}>
      <span aria-hidden className="size-1.5 rounded-full bg-sky-500 shadow-[0_0_0_4px_var(--sky-100)]" />
      {children}
    </p>
  );
}

/** Título de seção no tamanho padrão do site. */
export function SectionTitle({ id, children, className }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <h2 id={id} className={cn("text-title text-navy-900", className)}>
      {children}
    </h2>
  );
}

/** Link "ver mais" com seta que avança no hover. */
export function ArrowLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={cn("group inline-flex min-h-11 items-center gap-2 font-semibold text-sky-600 hover:text-navy-900", className)}
    >
      <span className="link-underline">{children}</span>
      <ArrowRight className="nudge size-4" aria-hidden />
    </Link>
  );
}

/** Cabeçalho de seção: rótulo, título, apoio e (opcional) um link à direita. */
export function SectionHeader({
  id,
  eyebrow,
  title,
  intro,
  action,
  className,
}: {
  id: string;
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  action?: { href: string; label: string };
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-x-10 gap-y-6", className)}>
      <div className="max-w-3xl" data-reveal>
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <SectionTitle id={id}>{title}</SectionTitle>
        {intro && <p className="mt-5 max-w-2xl text-lead text-ink-soft">{intro}</p>}
      </div>
      {action && (
        <div data-reveal style={{ "--i": 1 } as CSSProperties}>
          <ArrowLink href={action.href}>{action.label}</ArrowLink>
        </div>
      )}
    </div>
  );
}

export type Crumb = { label: string; href: string };

/** Trilha "Início › Página" (visível e em dados estruturados para o Google). */
export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <>
      <BreadcrumbJsonLd items={items.map((c) => ({ name: c.label, path: c.href }))} />
      <nav aria-label="Trilha de navegação" className="text-sm">
        <ol className="flex flex-wrap items-center gap-1.5 text-ink-soft">
          <li>
            <Link href="/" className="hover:text-sky-600">
              Início
            </Link>
          </li>
          {items.map((c, i) => {
            const last = i === items.length - 1;
            return (
              <li key={c.href} className="flex items-center gap-1.5">
                <ChevronRight className="size-3.5 opacity-60" aria-hidden />
                {last ? (
                  <span aria-current="page" className="max-w-[48ch] truncate font-medium text-navy-900">
                    {c.label}
                  </span>
                ) : (
                  <Link href={c.href} className="hover:text-sky-600">
                    {c.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}

/**
 * Cabeçalho padrão das páginas internas: trilha, rótulo, título grande e frase de apoio,
 * sobre o mesmo grid fino e glow azul do hero. Todas as páginas usam este componente.
 */
export function PageHeader({
  eyebrow,
  title,
  intro,
  crumbs,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  /** Trilha depois de "Início" (a última é a página atual). */
  crumbs?: Crumb[];
  /** Ações (botões) abaixo do texto. */
  children?: ReactNode;
}) {
  return (
    <header className="relative isolate overflow-hidden border-b border-line bg-paper">
      <div aria-hidden className="bg-grid absolute inset-0 -z-10" />
      <div aria-hidden className="glow absolute -top-40 right-[-10%] -z-10 h-[28rem] w-[40rem] opacity-70" />
      <div className="container-site pb-14 pt-8 sm:pb-20 sm:pt-10">
        {crumbs && <Breadcrumb items={crumbs} />}
        <div className={crumbs ? "mt-10 sm:mt-14" : "mt-6"}>
          <Eyebrow className="rise">{eyebrow}</Eyebrow>
          <h1 className="rise max-w-5xl text-display text-navy-900 [font-size:clamp(2.5rem,7.4vw,5.75rem)] [overflow-wrap:break-word]" style={{ "--d": "60ms" } as CSSProperties}>
            {title}
          </h1>
          {intro && (
            <p className="rise mt-6 max-w-2xl text-lead text-ink-soft" style={{ "--d": "120ms" } as CSSProperties}>
              {intro}
            </p>
          )}
          {children && (
            <div className="rise mt-8 flex flex-wrap gap-3" style={{ "--d": "180ms" } as CSSProperties}>
              {children}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

/** Aviso visível de conteúdo que a escola ainda precisa fornecer. */
export function Pending({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("min-w-0 rounded-card border border-dashed border-sky-500/50 bg-sky-50 p-5 text-ink-soft [overflow-wrap:anywhere]", className)}>
      <span className="mr-2 font-mono text-sm font-medium text-sky-600">[PREENCHER]</span>
      {children}
    </p>
  );
}
