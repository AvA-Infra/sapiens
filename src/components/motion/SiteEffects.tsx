"use client";

import { useEffect } from "react";

/**
 * Entrada ao rolar, num só lugar e sem re-render. O CSS nunca esconde nada: o conteúdo nasce visível.
 * Só os elementos com `data-reveal` que ainda estão ABAIXO da tela quando a página abre ganham, ao entrar
 * na tela, um fade + subida curta (300ms, Web Animations). O que já está visível na abertura não anima.
 * Se o JavaScript falhar ou a pessoa pedir menos movimento, nada anima e tudo continua legível.
 * `style={{ "--i": n }}` escalona irmãos (40ms cada).
 */
export function SiteEffects() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          io.unobserve(e.target);
          const el = e.target as HTMLElement;
          const i = Number(getComputedStyle(el).getPropertyValue("--i")) || 0;
          el.animate(
            [
              { opacity: 0, translate: "0 12px" },
              { opacity: 1, translate: "0 0" },
            ],
            { duration: 300, delay: Math.min(i, 6) * 40, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
          );
        }
      },
      { threshold: 0.05 },
    );

    const watch = (el: Element) => {
      if (seen.has(el)) return;
      seen.add(el);
      // Já visível (ou acima) quando chegou: fica como está, sem animar.
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      io.observe(el);
    };
    const scan = (node: ParentNode) => node.querySelectorAll("[data-reveal]").forEach(watch);
    scan(document);

    // Páginas novas (navegação) e listas filtradas: observa o que entrar no DOM.
    const mo = new MutationObserver((muts) => {
      for (const m of muts)
        for (const n of m.addedNodes) {
          if (!(n instanceof Element)) continue;
          if (n.matches("[data-reveal]")) watch(n);
          scan(n);
        }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return null;
}
