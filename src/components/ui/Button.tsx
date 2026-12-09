import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "accent" | "navy" | "whatsapp";
type Size = "default" | "sm" | "lg";

// Alvo de toque mínimo de 44 px; leve "afundar" ao pressionar. Botões são sempre pílula (999px).
const base =
  "relative inline-flex select-none items-center justify-center gap-2 rounded-full font-semibold " +
  "transition-[background-color,color,box-shadow,transform,border-color] duration-200 ease-out " +
  "active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50";

const sizes: Record<Size, string> = {
  sm: "min-h-11 px-4 text-[0.95rem]",
  default: "min-h-12 px-6 text-base",
  lg: "min-h-14 px-7 text-[1.05rem]",
};

const variants: Record<Variant, string> = {
  // Ação principal: azul primário chapado, sem brilho.
  primary: "bg-primary text-on-primary hover:bg-primary-hover",
  // Contorno: funciona sobre branco e sobre azul-marinho (.tone-deep).
  secondary: "border border-line-strong bg-surface text-navy-900 hover:border-navy-900 hover:text-navy-900",
  ghost: "text-navy-900 hover:bg-tint",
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
