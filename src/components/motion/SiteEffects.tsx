"use client";

import { useEffect } from "react";
import { setLenis } from "@/lib/lenis";

/**
 * Efeitos globais do site, num só lugar e sem re-render:
 * 1) Entrada ao rolar: todo elemento com `data-reveal` é animado (Web Animations) ao entrar na tela,
 *    sem mudar classe nem atributo: assim não há diferença entre o HTML do servidor e o que o React hidrata
 *    (o CSS faz o fade + subida; `style={{ "--i": n }}` cria o escalonamento). Funciona em
 *    componentes de servidor, sem precisar de um wrapper cliente em cada seção.
 * 2) Rolagem suave (Lenis): só em desktop com mouse, sem "reduzir movimento" e fora de aparelho fraco.
 * 3) Reflexo do vidro (.glass) acompanhando o mouse.
 */
export function SiteEffects() {
  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const lite = root.classList.contains("lite");

    // 1) Entradas ao rolar
    const seen = new WeakSet<Element>();
    const reveal = (el: HTMLElement) => {
      if (seen.has(el)) return;
      seen.add(el);
      if (reduce) return;
      const i = Number(getComputedStyle(el).getPropertyValue("--i")) || 0;
      el.animate(
        [
          { opacity: 0, translate: "0 18px" },
          { opacity: 1, translate: "0 0" },
        ],
        { duration: 850, delay: i * 70, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" },
      );
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          reveal(e.target as HTMLElement);
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 },
    );
    const scan = (node: ParentNode) =>
      node.querySelectorAll("[data-reveal]").forEach((el) => {
        if (!seen.has(el)) io.observe(el);
      });
    scan(document);
    // Novas páginas (navegação) e listas filtradas: observa o que entrar no DOM.
    const mo = new MutationObserver((muts) => {
      for (const m of muts)
        for (const n of m.addedNodes) {
          if (!(n instanceof Element)) continue;
          if (n.matches("[data-reveal]") && !seen.has(n)) io.observe(n);
          scan(n);
        }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    // 3) Vidro: o reflexo segue o mouse dentro da peça (--gx/--gy, lidos pelo .glass::before).
    let glassEl: HTMLElement | null = null;
    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>(".glass") ?? null;
      if (glassEl && glassEl !== el) {
        glassEl.style.removeProperty("--gx");
        glassEl.style.removeProperty("--gy");
      }
      glassEl = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--gx", `${e.clientX - r.left}px`);
      el.style.setProperty("--gy", `${e.clientY - r.top}px`);
    };
    if (finePointer && !reduce) document.addEventListener("pointermove", onMove, { passive: true });

    // 2) Rolagem suave (carregada sob demanda: não pesa no celular)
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
      document.removeEventListener("pointermove", onMove);
      io.disconnect();
      mo.disconnect();
      lenis?.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}
