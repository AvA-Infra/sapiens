import Image from "next/image";
import { cn } from "@/lib/utils";

const sizes = {
  sm: { brain: "h-10", name: "text-[1.35rem]", tag: "text-[0.5rem]" },
  md: { brain: "h-12", name: "text-[1.7rem]", tag: "text-[0.58rem]" },
  lg: { brain: "h-16", name: "text-[2.1rem]", tag: "text-[0.64rem]" },
} as const;

/**
 * Só o cérebro (sapiens-cerebro, fundo removido). O arquivo vem recortado no tamanho do cérebro,
 * então o container tem a altura do cérebro e não da imagem toda. `object-contain` + drop-shadow azul.
 * O PNG original tem as bordas laterais e a de baixo cortadas retas; a máscara oval esmaece essas quinas
 * (importante sobre fundo branco). O drop-shadow fica no wrapper, fora da máscara.
 * O Next serve em 1x e 2x (retina) a partir de public/marca/cerebro-2x.png.
 */
export function LogoMark({
  className,
  title,
  float = false,
  priority,
}: {
  className?: string;
  title?: string;
  float?: boolean;
  priority?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 drop-shadow-[0_1px_3px_rgb(27_155_224/0.3)] dark:drop-shadow-none",
        float && "animate-float",
        className,
      )}
    >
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

/**
 * Cérebro + wordmark em texto. As cores seguem o tema (títulos em azul-marinho no claro, quase branco no escuro).
 * `compact`: o nome recolhe (largura e opacidade, com mola) e fica só o símbolo. Usado na navbar ao rolar.
 * O nome continua no HTML (só recortado), então o link segue com o mesmo nome acessível.
 */
export function Logo({
  className,
  size = "md",
  priority,
  compact = false,
  tag = "Cursos preparatórios",
}: {
  className?: string;
  size?: keyof typeof sizes;
  priority?: boolean;
  compact?: boolean;
  /** Linha de baixo do logo (ex.: o curso escolhido). */
  tag?: string;
}) {
  const s = sizes[size];
  return (
    <span className={cn("inline-flex items-center text-navy-900", className)}>
      <LogoMark priority={priority} className={s.brain} />
      <span
        className={cn(
          "logo-word grid transition-[grid-template-columns,opacity,margin] duration-500 ease-[var(--ease-spring)]",
          compact ? "ml-0 grid-cols-[0fr] opacity-0" : "ml-3 grid-cols-[1fr] opacity-100",
        )}
      >
        <span className="flex min-w-0 flex-col overflow-hidden whitespace-nowrap leading-none">
        <span className={cn("font-display font-bold uppercase tracking-[0.04em]", s.name)}>Sapiens</span>
        <span className={cn("mt-1 whitespace-nowrap font-semibold uppercase tracking-[0.18em] text-brand", s.tag)}>
          {tag}
        </span>
        </span>
      </span>
    </span>
  );
}
