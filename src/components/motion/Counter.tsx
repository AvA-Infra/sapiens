"use client";

import NumberFlow from "@number-flow/react";
import { useEffect, useRef, useState } from "react";

/**
 * Número que conta até o valor quando entra na tela.
 * No servidor (e sem JavaScript) já mostra o valor final: o Google e quem tem movimento reduzido
 * veem o número certo. Só zera se estiver fora da tela ao carregar, para contar quando aparecer.
 */
export function Counter({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) return; // já visível: não pisca
    setShown(0);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setShown(value);
        io.disconnect();
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [value]);

  return (
    <span ref={ref} className={className}>
      <NumberFlow value={shown} locales="pt-BR" transformTiming={{ duration: 1400, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }} spinTiming={{ duration: 1400, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }} />
    </span>
  );
}
