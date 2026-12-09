import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "accent" | "navy" | "whatsapp";
type Size = "default" | "sm" | "lg";

// Altura mínima de 48 px em todos os tamanhos; "afunda" ao pressionar; foco com anel na cor do curso.
// Botões são sempre pílula (999px).
const base =
  "relative inline-flex select-none items-center justify-center gap-2 rounded-full font-semibold tracking-[-0.005em] " +
  "transition-[background-color,color,box-shadow,transform,border-color] duration-200 ease-out " +
  "active:scale-[0.965] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary " +
  "disabled:pointer-events-none disabled:opacity-50";

const sizes: Record<Size, string> = {
  sm: "min-h-12 px-5 text-[0.95rem]",
  default: "min-h-12 px-6 text-base",
  lg: "min-h-14 px-8 text-[1.05rem]",
};

const variants: Record<Variant, string> = {
  // Ação principal: azul primário chapado, sem brilho.
  // Ação principal: cor do curso chapada, texto escuro (contraste AA).
  primary: "bg-primary text-on-primary hover:bg-primary-hover active:bg-primary",
  // Secundário: contorno claro sobre o fundo escuro.
  secondary: "border border-line-strong bg-transparent text-navy-900 hover:border-primary hover:text-primary active:bg-tint",
  // Fantasma: só texto, ganha fundo suave no hover.
  ghost: "text-navy-900 hover:bg-tint active:bg-line",
  // Azul-marinho cheio (inverte no tema escuro).
  navy: "bg-navy-900 text-paper hover:bg-navy-700",
  // Destaque suave (fundo azul bem claro, texto azul): ações secundárias dentro de cartões.
  accent: "bg-tint text-brand hover:bg-highlight-soft",
  whatsapp: "bg-whatsapp text-white hover:brightness-110",
};

type Props = { variant?: Variant; size?: Size } & (
  | ({ href: string } & Omit<ComponentProps<typeof Link>, "href">)
  | ({ href?: undefined } & ComponentProps<"button">)
);

export function Button({ variant = "primary", size = "default", className, ...rest }: Props) {
  const classes = cn(base, sizes[size], variants[variant], className);
  if (rest.href !== undefined) {
    const { href, ...linkProps } = rest;
    const external = /^https?:/.test(href);
    return (
      <Link
        href={href}
        className={classes}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...linkProps}
      />
    );
  }
  return <button type="button" className={classes} {...(rest as ComponentProps<"button">)} />;
}
