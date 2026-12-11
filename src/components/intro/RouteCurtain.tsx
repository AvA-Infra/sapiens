"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * Cortina de transição entre páginas: um círculo na cor do módulo que nasce do ponto clicado (o núcleo da
 * entrada animada), cobre a tela, troca a página por baixo e some quando a página nova chega.
 * Fica no layout público, então sobrevive à navegação: a transição é contínua, sem corte seco.
 *
 * Uso: openCurtain({ x, y, r, color, href }) de qualquer componente.
 */

type Detail = { x: number; y: number; r: number; color: string; href: string };
const EVENT = "pism:curtain";

export function openCurtain(detail: Detail) {
  window.dispatchEvent(new CustomEvent<Detail>(EVENT, { detail }));
}

type State = (Detail & { phase: "start" | "grow" | "cover" | "fade" }) | null;

export function RouteCurtain() {
  const [state, setState] = useState<State>(null);
  const router = useRouter();
  const pathname = usePathname();
  const fromPath = useRef<string | null>(null);

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<Detail>).detail;
      fromPath.current = window.location.pathname;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        router.push(d.href);
        return;
      }
      router.prefetch(d.href);
      setState({ ...d, phase: "start" });
      // Dois quadros: o círculo aparece no tamanho do núcleo e só então cresce (a transição precisa de um "antes").
      requestAnimationFrame(() => requestAnimationFrame(() => setState((s) => (s ? { ...s, phase: "grow" } : s))));
      window.setTimeout(() => {
        setState((s) => (s ? { ...s, phase: "cover" } : s));
        router.push(d.href);
      }, 620);
    };
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, [router]);

  // A página nova chegou: some a cortina.
  // (Cada fase agenda só o próximo passo: ao trocar de fase, a limpeza do efeito não cancela a remoção final.)
  const phase = state?.phase;
  useEffect(() => {
    if (phase === "cover" && pathname !== fromPath.current) {
      const t = window.setTimeout(() => setState((s) => (s ? { ...s, phase: "fade" } : s)), 80);
      return () => window.clearTimeout(t);
    }
    if (phase === "fade") {
      const t = window.setTimeout(() => setState(null), 650);
      return () => window.clearTimeout(t);
    }
  }, [pathname, phase]);

  if (!state) return null;
  const big = state.phase !== "start";
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[95]"
      style={{
        background: `radial-gradient(circle at ${state.x}px ${state.y}px, ${state.color} 0, ${state.color} 18%, color-mix(in oklab, ${state.color} 30%, #061528) 70%)`,
        clipPath: big ? `circle(150% at ${state.x}px ${state.y}px)` : `circle(${state.r}px at ${state.x}px ${state.y}px)`,
        opacity: state.phase === "fade" ? 0 : 1,
        transition:
          state.phase === "grow"
            ? "clip-path 620ms cubic-bezier(0.7, 0, 0.2, 1)"
            : state.phase === "fade"
              ? "opacity 650ms cubic-bezier(0.16, 1, 0.3, 1)"
              : "none",
      }}
    />
  );
}
