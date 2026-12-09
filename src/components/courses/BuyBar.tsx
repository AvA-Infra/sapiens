"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

/**
 * Barra fixa de compra no celular (preço + botão), logo acima do dock de navegação.
 * Enquanto ela existe, publica a própria altura em --buybar para o botão do WhatsApp e o aviso de cookies
 * subirem junto (nada fica por cima de nada). No desktop a página tem o bloco de preço lateral.
 */
export function BuyBar({ price, note, href, label }: { price: string; note?: string; href: string; label: string }) {
  useEffect(() => {
    // A classe liga --buybar só abaixo de 1024px (globals.css), onde a barra aparece.
    const root = document.documentElement;
    root.classList.add("has-buybar");
    return () => root.classList.remove("has-buybar");
  }, []);

  return (
    <div className="fixed inset-x-0 bottom-[var(--dock)] z-40 border-t border-line bg-paper px-4 py-3 shadow-[0_-8px_24px_-18px_rgb(var(--shadow-rgb)/0.35)] lg:hidden">
      <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-bold leading-tight text-navy-900">{price}</p>
          {note && <p className="truncate text-xs text-ink-soft">{note}</p>}
        </div>
        <Button href={href} className="shrink-0">
          {label}
        </Button>
      </div>
    </div>
  );
}
