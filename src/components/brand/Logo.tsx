import Image from "next/image";
import { brand } from "@/config/brand";
import { cn } from "@/lib/utils";

/**
 * Símbolo do design original: o cérebro azul luminoso (public/marca/cerebro-2x.png, fundo removido), agora
 * como símbolo do Aprovação PISM. O arquivo vem recortado no tamanho do cérebro; a máscara oval esmaece as
 * quinas cortadas retas (importante sobre fundo branco). Servido em 1x e 2x pelo Next.
 * O ícone do app e o favicon continuam com o símbolo de barras (src/app/icon.svg), que funciona em 16 px.
 */
export function LogoMark({ className, title, priority }: { className?: string; title?: string; priority?: boolean }) {
  return (
    <span className={cn("inline-flex shrink-0 items-center justify-center", className)}>
      <Image
        src="/marca/cerebro-2x.png"
        alt={title ?? ""}
        aria-hidden={title ? undefined : true}
        width={194}
        height={244}
        priority={priority}
        className="h-full w-auto object-contain [-webkit-mask-image:radial-gradient(ellipse_closest-side,#000_80%,transparent_100%)] [mask-image:radial-gradient(ellipse_closest-side,#000_80%,transparent_100%)]"
      />
    </span>
  );
}

/** Medidas do design original (nome em caixa alta e linha de apoio fina embaixo). */
const sizes = {
  sm: { mark: "h-10", name: "text-[1.2rem]", tag: "text-[0.5rem]" },
  md: { mark: "h-12", name: "text-[1.45rem]", tag: "text-[0.58rem]" },
  lg: { mark: "h-16", name: "text-[2.1rem]", tag: "text-[0.64rem]" },
} as const;

/**
 * Cérebro + nome, no formato do design original: nome em caixa alta e a linha de apoio embaixo.
 * `compact`: o nome recolhe (com mola) e fica só o símbolo (navbar ao rolar).
 * O nome continua no HTML (só recortado), então o link segue com o mesmo nome acessível.
 */
export function Logo({
  className,
  size = "md",
  compact = false,
  priority,
  tag = brand.logo.tagline,
}: {
  className?: string;
  size?: keyof typeof sizes;
  compact?: boolean;
  priority?: boolean;
  /** Linha de baixo do logo (ex.: "Área do aluno"). */
  tag?: string;
}) {
  const s = sizes[size];
  return (
    <span className={cn("inline-flex items-center text-navy-900", className)}>
      <span className="inline-flex shrink-0 drop-shadow-[0_1px_3px_rgb(27_155_224/0.3)] dark:drop-shadow-none">
        <LogoMark className={s.mark} priority={priority} />
      </span>
      <span
        className={cn(
          "logo-word grid transition-[grid-template-columns,opacity,margin] duration-500 ease-[var(--ease-spring)]",
          compact ? "ml-0 grid-cols-[0fr] opacity-0" : "ml-3 grid-cols-[1fr] opacity-100",
        )}
      >
        <span className="flex min-w-0 flex-col overflow-hidden whitespace-nowrap pt-0.5 leading-none">
          <span className={cn("font-display font-bold uppercase leading-[1.1] tracking-[0.04em]", s.name)}>{brand.name}</span>
          <span className={cn("mt-1 whitespace-nowrap font-semibold uppercase tracking-[0.18em] text-brand", s.tag)}>{tag}</span>
        </span>
      </span>
    </span>
  );
}
