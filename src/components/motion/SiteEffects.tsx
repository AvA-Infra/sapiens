"use client";

import { useEffect } from "react";
import { setLenis } from "@/lib/lenis";

/**
 * Efeitos globais do site, num só lugar e sem re-render:
 * 1) Entrada ao rolar: todo elemento com `data-reveal` ganha a classe `.is-in` ao entrar na tela
 *    (o CSS faz o fade + subida; `style={{ "--i": n }}` cria o escalonamento). Funciona em
 *    componentes de servidor, sem precisar de um wrapper cliente em cada seção.
 * 2) Spotlight: os cartões `.spotlight` recebem a posição do cursor em --mx/--my (só com mouse).
 * 3) Rolagem suave (Lenis): só em desktop com mouse, sem "reduzir movimento" e fora de aparelho fraco.
 */
export function SiteEffects() {
  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const lite = root.classList.contains("lite");

    // 1) Entradas ao rolar
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 },
    );
    const scan = (node: ParentNode) => node.querySelectorAll("[data-reveal]:not(.is-in)").forEach((el) => io.observe(el));
    scan(document);
    // Novas páginas (navegação) e listas filtradas: observa o que entrar no DOM.
    const mo = new MutationObserver((muts) => {
      for (const m of muts)
        for (const n of m.addedNodes) {
          if (!(n instanceof Element)) continue;
          if (n.matches("[data-reveal]")) io.observe(n);
          scan(n);
        }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    // 2) Spotlight
    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>(".spotlight");
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    if (finePointer) document.addEventListener("pointermove", onMove, { passive: true });

    // 3) Rolagem suave (carregada sob demanda: não pesa no celular)
    let destroyed = false;
    let lenis: { destroy: () => void } | null = null;
    if (finePointer && !reduce && !lite) {
      import("lenis").then(({ default: Lenis }) => {
        if (destroyed) return;
        const l = new Lenis({ autoRaf: true, lerp: 0.12, anchors: { offset: -88 } });
        lenis = l;
        setLenis(l);
      });
    }

    return () => {
      destroyed = true;
      io.disconnect();
      mo.disconnect();
      document.removeEventListener("pointermove", onMove);
      lenis?.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}
