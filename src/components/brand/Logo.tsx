import { brand } from "@/config/brand";
import { cn } from "@/lib/utils";

/**
 * Símbolo do Aprovação PISM: três barras na proporção dos pesos do PISM (2, 3 e 5) sobre o azul da marca.
 * É o mesmo desenho do favicon (src/app/icon.svg), em uma cor só, sem brilho. Funciona de 16 px a cartaz.
 */
export function LogoMark({ className, title }: { className?: string; title?: string; priority?: boolean }) {
  return (
    <svg
      viewBox="0 0 48 48"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={cn("shrink-0", className)}
    >
      <rect width="48" height="48" rx="11" fill="var(--logo-bg, #1f4fbf)" />
      <rect x="10" y="28.4" width="7" height="9.6" rx="1.5" fill="var(--logo-fg, #fff)" />
      <rect x="20.5" y="23.6" width="7" height="14.4" rx="1.5" fill="var(--logo-fg, #fff)" />
      <rect x="31" y="14" width="7" height="24" rx="1.5" fill="var(--logo-fg, #fff)" />
    </svg>
  );
}

const sizes = {
  sm: { mark: "size-9", name: "text-[1.125rem]", tag: "text-[0.6875rem]" },
  md: { mark: "size-10", name: "text-[1.25rem]", tag: "text-xs" },
  lg: { mark: "size-12", name: "text-[1.5rem]", tag: "text-[0.8125rem]" },
} as const;

/**
 * Símbolo + nome. A linha de apoio (tag) aparece embaixo do nome; `compact` esconde o nome e deixa só o
 * símbolo (o nome continua acessível pelo link que envolve o logo).
 */
export function Logo({
  className,
  size = "md",
  compact = false,
  tag = brand.logo.tagline,
}: {
  className?: string;
  size?: keyof typeof sizes;
  compact?: boolean;
  priority?: boolean;
  /** Linha de baixo do logo (ex.: "Área do aluno"). null = sem linha. */
  tag?: string | null;
}) {
  const s = sizes[size];
  return (
    <span className={cn("inline-flex items-center gap-2.5 text-navy-900", className)}>
      <LogoMark className={s.mark} />
      <span className={cn("logo-word flex min-w-0 flex-col leading-none", compact && "sr-only")}>
        <span className={cn("whitespace-nowrap font-display font-bold tracking-[-0.02em]", s.name)}>{brand.name}</span>
        {tag ? <span className={cn("mt-1 whitespace-nowrap font-medium text-ink-soft", s.tag)}>{tag}</span> : null}
      </span>
    </span>
  );
}
