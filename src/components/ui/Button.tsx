import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "accent" | "navy" | "whatsapp";
type Size = "default" | "sm" | "lg";

// Alvo de toque mínimo de 44 px; leve "afundar" ao pressionar.
const base =
  "relative inline-flex select-none items-center justify-center gap-2 rounded-control font-semibold " +
  "transition-[background-color,color,box-shadow,transform,border-color] duration-200 ease-out " +
  "active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50";

const sizes: Record<Size, string> = {
  sm: "min-h-11 px-4 text-[0.95rem]",
  default: "min-h-12 px-6 text-base",
  lg: "min-h-14 px-7 text-[1.05rem]",
};

const variants: Record<Variant, string> = {
  // Ação principal: azul elétrico com brilho interno discreto.
  primary:
    "bg-accent text-accent-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_8px_20px_-8px_rgb(20_88_230/0.6)] hover:bg-accent-hover hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_12px_28px_-8px_rgb(20_88_230/0.7)]",
  // Contorno: funciona sobre branco e sobre azul-marinho (.tone-deep).
  secondary: "border border-line-strong bg-surface text-navy-900 hover:border-sky-500 hover:text-sky-600",
  ghost: "text-navy-900 hover:bg-sky-100",
  // Azul-marinho cheio (inverte no tema escuro).
  navy: "bg-navy-900 text-paper hover:bg-navy-700",
  // Ciano da marca: destaque pontual (ex.: "Continuar" no painel). Texto sempre escuro para manter o contraste.
  accent: "bg-sky-400 text-navy-950 shadow-md shadow-sky-500/20 hover:bg-sky-200",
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
