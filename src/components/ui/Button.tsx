import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "accent" | "navy" | "whatsapp" | "light";
type Size = "default" | "sm" | "lg";

/**
 * Botão do site e da plataforma. Cantos de 10px e três alturas fixas, para botões lado a lado ficarem
 * sempre do mesmo tamanho: sm 40px (barras e tabelas), default 48px, lg 52px (chamadas principais).
 * Primário: azul cheio. Secundário: branco com borda. Fantasma: só texto. `light`: branco sobre o marinho.
 */
const base =
  "btn inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-[10px] font-semibold " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary " +
  "disabled:pointer-events-none disabled:opacity-50";

const sizes: Record<Size, string> = {
  sm: "h-10 px-4 text-[0.9375rem]",
  default: "h-12 px-5 text-base",
  lg: "h-[3.25rem] px-6 text-base",
};

const variants: Record<Variant, string> = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover",
  secondary: "border border-line-strong bg-surface text-navy-900 hover:border-primary hover:text-primary",
  ghost: "text-navy-900 hover:bg-tint",
  navy: "bg-navy-900 text-paper hover:bg-navy-700",
  accent: "bg-tint text-brand hover:bg-highlight-soft",
  whatsapp: "bg-whatsapp text-white hover:brightness-110",
  light: "bg-white text-[#0b2545] hover:bg-[#eaf0fb]",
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
