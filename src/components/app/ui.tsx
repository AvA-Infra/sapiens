import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

/** Título de página da plataforma: título, linha de apoio e ações à direita. */
export function PageTitle({ title, lead, actions, back }: { title: string; lead?: ReactNode; actions?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {back ? (
          <Link href={back.href} className="mb-2 inline-flex min-h-9 items-center text-sm font-semibold text-brand hover:underline">
            ← {back.label}
          </Link>
        ) : null}
        <h1 className="font-display text-3xl font-bold leading-tight tracking-[-0.02em] text-navy-900 sm:text-4xl">{title}</h1>
        {lead ? <p className="mt-2 max-w-2xl text-ink-soft">{lead}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}

/** Título de bloco dentro de uma página, com link "ver tudo" opcional. */
export function BlockTitle({ title, href, linkLabel = "Ver tudo", id }: { title: string; href?: string; linkLabel?: string; id?: string }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <h2 id={id} className="font-display text-xl font-bold text-navy-900">
        {title}
      </h2>
      {href ? (
        <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
          {linkLabel} <ArrowRight className="size-4" aria-hidden />
        </Link>
      ) : null}
    </div>
  );
}

/** Estado vazio: ícone, frase curta e, se houver, o próximo passo. */
export function EmptyState({ icon: Icon, title, text, action, className }: { icon: LucideIcon; title: string; text?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-card border border-dashed border-line-strong px-6 py-10 text-center", className)}>
      <Icon className="mx-auto size-9 text-ink-soft" aria-hidden />
      <p className="mt-3 font-display text-lg font-bold text-navy-900">{title}</p>
      {text ? <p className="mx-auto mt-1 max-w-sm text-ink-soft">{text}</p> : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

/** Número em destaque com rótulo. */
export function Stat({ value, label, hint, tone = "default" }: { value: ReactNode; label: string; hint?: ReactNode; tone?: "default" | "primary" }) {
  return (
    <div className={cn("rounded-card p-4 sm:p-5", tone === "primary" ? "bg-primary text-on-primary" : "border border-line bg-surface")}>
      <p className={cn("num font-display text-3xl font-bold leading-none tracking-[-0.03em]", tone === "primary" ? "" : "text-navy-900")}>{value}</p>
      <p className={cn("mt-1.5 text-sm font-semibold", tone === "primary" ? "text-on-primary/85" : "text-ink-soft")}>{label}</p>
      {hint ? <p className={cn("mt-1 text-xs", tone === "primary" ? "text-on-primary/75" : "text-ink-soft")}>{hint}</p> : null}
    </div>
  );
}

/** Pílula de disciplina, na cor dela. */
/**
 * Selo da disciplina. Uma cor só (a da marca), como no resto do produto: a disciplina se distingue pelo nome.
 * `cor` (a cor salva no cadastro da disciplina) é aceita por compatibilidade, mas não muda o visual.
 */
export function DisciplinePill({ nome }: { nome: string; cor?: string | null }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-tint px-2.5 py-0.5 text-xs font-bold text-primary">
      <span className="size-1.5 rounded-full bg-primary" aria-hidden />
      {nome}
    </span>
  );
}

/** Selo para conteúdo de exemplo (demonstração). */
export function ExampleTag() {
  return <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-amber-900 dark:bg-amber-900/50 dark:text-amber-100">Exemplo</span>;
}
