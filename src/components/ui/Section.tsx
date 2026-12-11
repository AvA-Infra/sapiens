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
  // Transparente: deixa ver a textura (grão e luz difusa) do fundo da página.
  light: "text-ink",
  soft: "bg-soft text-ink",
  deep: "tone-deep",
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

/** Rótulo pequeno acima do título. Usado em poucas seções (não em todas), como texto simples. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("mb-4 text-eyebrow text-brand", className)}>{children}</p>;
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
      className={cn("group inline-flex min-h-11 items-center gap-2 font-semibold text-brand hover:text-navy-900", className)}
    >
      <span className="link-underline">{children}</span>
      <ArrowRight className="nudge size-4" aria-hidden />
    </Link>
  );
}

/** Cabeçalho de seção, alinhado à esquerda: título, apoio e (opcional) um link à direita. Sem selo em cima. */
export function SectionHeader({
  id,
  title,
  intro,
  action,
  className,
}: {
  id: string;
  title: ReactNode;
  intro?: ReactNode;
  action?: { href: string; label: string };
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-x-10 gap-y-6", className)}>
      <div className="max-w-3xl" data-reveal>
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

/**
 * Seção em duas colunas (grid de 12): título, apoio e link fixos à esquerda (4 colunas, acompanham a rolagem
 * no desktop) e o conteúdo à direita (8 colunas). Quebra o padrão "título em cima + cartões embaixo".
 */
export function SplitLayout({
  id,
  title,
  intro,
  action,
  children,
}: {
  id: string;
  title: ReactNode;
  intro?: ReactNode;
  action?: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-10">
      <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start" data-reveal>
        <SectionTitle id={id}>{title}</SectionTitle>
        {intro && <p className="mt-5 max-w-md text-lead text-ink-soft">{intro}</p>}
        {action && (
          <ArrowLink href={action.href} className="mt-5">
            {action.label}
          </ArrowLink>
        )}
      </div>
      <div className="min-w-0 lg:col-span-8">{children}</div>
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
            <Link href="/" className="hover:text-brand">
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
                  <Link href={c.href} className="hover:text-brand">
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
 * Cabeçalho padrão das páginas internas, editorial e alinhado à esquerda: a trilha de navegação é a única
 * linha acima do título (sem selo). No desktop o título ocupa 8 das 12 colunas e o texto de apoio fica
 * nas 4 da direita, alinhado à base do título.
 */
export function PageHeader({
  title,
  intro,
  crumbs,
  children,
  below,
}: {
  title: ReactNode;
  intro?: ReactNode;
  /** Trilha depois de "Início" (a última é a página atual). */
  crumbs?: Crumb[];
  /** Ações (botões) abaixo do texto. */
  children?: ReactNode;
  /** Bloco em largura total abaixo do título (ex.: números do mural). */
  below?: ReactNode;
}) {
  const side = intro || children;
  return (
    <header className="border-b border-line bg-paper">
      <div className="container-site pb-12 pt-8 sm:pb-16 sm:pt-10">
        {crumbs && <Breadcrumb items={crumbs} />}
        <div className={cn("grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10", crumbs ? "mt-8 sm:mt-12" : "mt-6")}>
          <h1
            className={cn(
              "rise-text text-display text-navy-900 [font-size:clamp(2.25rem,5.2vw,4.25rem)] [overflow-wrap:break-word]",
              side ? "lg:col-span-8" : "lg:col-span-10",
            )}
          >
            {title}
          </h1>
          {side && (
            <div className="rise-text lg:col-span-4 lg:pb-2" style={{ "--d": "60ms" } as CSSProperties}>
              {intro && <p className="text-lead text-ink-soft">{intro}</p>}
              {children && <div className={cn("flex flex-wrap gap-3", Boolean(intro) && "mt-6")}>{children}</div>}
            </div>
          )}
        </div>
        {below && (
          <div className="rise mt-10 sm:mt-12" style={{ "--d": "120ms" } as CSSProperties}>
            {below}
          </div>
        )}
      </div>
    </header>
  );
}

/** Aviso visível de conteúdo que a escola ainda precisa fornecer. */
/**
 * Os avisos [PREENCHER] (o que a escola ainda precisa informar) só aparecem com NEXT_PUBLIC_MOSTRAR_PENDENCIAS=1.
 * Para o público, o espaço some: o site nunca mostra um rascunho.
 */
export const showPending = process.env.NEXT_PUBLIC_MOSTRAR_PENDENCIAS === "1";

export function Pending({ children, className }: { children: ReactNode; className?: string }) {
  if (!showPending) return null;
  return (
    <p className={cn("min-w-0 rounded-card border border-dashed border-highlight/50 bg-soft p-5 text-ink-soft [overflow-wrap:anywhere]", className)}>
      <span className="mr-2 font-mono text-sm text-brand">[PREENCHER]</span>
      {children}
    </p>
  );
}
