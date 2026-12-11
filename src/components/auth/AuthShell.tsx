import type { ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";

/**
 * Moldura das telas de acesso (entrar, ativar, esqueci a senha, nova senha): cartão branco centralizado
 * sobre o cinza-claro, com o logo, o título, o formulário e, embaixo, os links para as outras telas.
 */
export function AuthShell({
  title,
  lead,
  children,
  footer,
}: {
  title: string;
  lead?: ReactNode;
  children: ReactNode;
  /** Links cruzados no pé do cartão (ex.: "Primeiro acesso? Tenho um código"). */
  footer?: ReactNode;
}) {
  return (
    <div className="flex min-h-[calc(100svh-var(--nav-h))] items-start justify-center bg-soft px-4 py-10 sm:items-center sm:py-16">
      <div className="w-full max-w-[28rem]">
        <div className="card p-6 sm:p-9">
          <Logo size="sm" />
          <h1 className="mt-8 font-display text-[1.875rem] font-bold leading-tight tracking-[-0.02em] text-navy-900">{title}</h1>
          {lead ? <div className="mt-2 text-ink-soft">{lead}</div> : null}
          <div className="mt-7">{children}</div>
        </div>
        {footer ? <div className="mt-5 space-y-2 text-center text-[0.9375rem] text-ink-soft">{footer}</div> : null}
      </div>
    </div>
  );
}
