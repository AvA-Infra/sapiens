import { brand } from "@/config/brand";
import { cn } from "@/lib/utils";

/**
 * LOGO PROVISÓRIO do Aprovação PISM (tipográfico, até a marca definitiva).
 * Símbolo: três barras crescentes com as alturas na proporção dos pesos do PISM (2, 3 e 5), dentro de um
 * quadrado azul. A barra mais alta (Módulo III) leva o destaque claro. Funciona sozinho na navbar encolhida
 * e no ícone do app (src/app/icon.tsx desenha o mesmo símbolo).
 */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={cn("shrink-0", className)}
    >
      <rect width="48" height="48" rx="12" fill="var(--primary)" />
      {/* Barras na proporção 2 : 3 : 5 (pesos dos módulos I, II e III). */}
      <rect x="10" y="28.4" width="7" height="9.6" rx="2" fill="#fff" opacity="0.72" />
      <rect x="20.5" y="23.6" width="7" height="14.4" rx="2" fill="#fff" opacity="0.86" />
      <rect x="31" y="14" width="7" height="24" rx="2" fill="var(--highlight-on-primary, #bfddf5)" />
    </svg>
  );
}

/** Medidas do design original (nome em caixa alta e linha de apoio fina embaixo). */
const sizes = {
  sm: { mark: "size-10", name: "text-[1.2rem]", tag: "text-[0.5rem]" },
  md: { mark: "size-12", name: "text-[1.45rem]", tag: "text-[0.58rem]" },
  lg: { mark: "size-16", name: "text-[2.1rem]", tag: "text-[0.64rem]" },
} as const;

/**
 * Símbolo + nome, no formato do design original: nome em caixa alta e a linha de apoio embaixo. `compact`: o nome recolhe (com mola) e fica só o símbolo (navbar ao rolar).
 * O nome continua no HTML (só recortado), então o link segue com o mesmo nome acessível.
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
  /** Mantido por compatibilidade. */
  priority?: boolean;
  /** Linha de baixo do logo (ex.: "Área do aluno"). */
  tag?: string;
}) {
  const s = sizes[size];
  return (
    <span className={cn("inline-flex items-center text-navy-900", className)}>
      <span className="inline-flex shrink-0 drop-shadow-[0_1px_3px_rgb(27_155_224/0.3)] dark:drop-shadow-none">
        <LogoMark className={s.mark} />
      </span>
      <span
        className={cn(
          "logo-word grid transition-[grid-template-columns,opacity,margin] duration-500 ease-[var(--ease-spring)]",
          compact ? "ml-0 grid-cols-[0fr] opacity-0" : "ml-3 grid-cols-[1fr] opacity-100",
        )}
      >
        <span className="flex min-w-0 flex-col overflow-hidden whitespace-nowrap leading-none">
          <span className={cn("font-display font-bold uppercase tracking-[0.04em]", s.name)}>{brand.name}</span>
          <span className={cn("mt-1 whitespace-nowrap font-semibold uppercase tracking-[0.18em] text-brand", s.tag)}>{tag}</span>
        </span>
      </span>
    </span>
  );
}
