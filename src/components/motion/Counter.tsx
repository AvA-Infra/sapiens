"use client";

import { useEffect, useRef } from "react";

const fmt = new Intl.NumberFormat("pt-BR");
const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

/**
 * Número que conta até o valor quando entra na tela. Leve de propósito (sem biblioteca, sem re-render):
 * escreve direto no texto do elemento a cada quadro.
 * No servidor (e sem JavaScript) já mostra o valor final, então o Google e quem tem "reduzir movimento"
 * veem o número certo. Só zera se estiver fora da tela ao carregar, para contar quando aparecer.
 */
export function Counter({ value, className, duration = 1400 }: { value: number; className?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // Escreve no próprio nó de texto que o React criou (não troca o nó, então o React continua no controle dele).
    const el = ref.current?.firstChild;
    if (!el || !ref.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const host = ref.current;
    const r = host.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) return; // já visível: não pisca
    el.nodeValue = "0";
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          el.nodeValue = fmt.format(Math.round(value * easeOutExpo(t)));
          if (t < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.4 },
    );
    io.observe(host);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.nodeValue = fmt.format(value);
    };
  }, [value, duration]);

  return (
    <span ref={ref} className={className} style={{ fontVariantNumeric: "tabular-nums" }}>
      {fmt.format(value)}
    </span>
  );
}
