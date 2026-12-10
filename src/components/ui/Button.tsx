import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "accent" | "navy" | "whatsapp";
type Size = "default" | "sm" | "lg";

/**
 * Botão do site. Um formato só (cantos de 14px) e três alturas fixas, para botões lado a lado ficarem
 * sempre do mesmo tamanho: sm 40px (barras e tabelas), default 48px, lg 56px (chamadas principais).
 * Primário cheio, secundário em vidro (.glass), fantasma só texto. Afunda ao pressionar.
 */
const base =
  "btn inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-[14px] font-semibold tracking-[-0.01em] " +
  "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary " +
  "disabled:pointer-events-none disabled:opacity-50";

const sizes: Record<Size, string> = {
  sm: "h-10 px-4 text-[0.9375rem]",
  default: "h-12 px-5 text-base",
  lg: "h-14 px-7 text-[1.0625rem]",
};

const variants: Record<Variant, string> = {
  primary:
    "btn-primary bg-primary text-on-primary shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(var(--shadow-rgb)/0.18)] hover:bg-primary-hover",
  secondary: "glass text-navy-900 hover:text-primary",
  ghost: "text-navy-900 hover:bg-tint",
  navy: "bg-navy-900 text-paper hover:bg-navy-700",
  accent: "bg-tint text-brand hover:bg-highlight-soft",
  whatsapp: "btn-primary bg-whatsapp text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.2)] hover:brightness-110",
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
