import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Faixa infinita em CSS puro (sem JavaScript). A segunda cópia só fecha o ciclo e fica escondida
 * de leitores de tela. Pausa no hover; com "reduzir movimento" vira uma lista quebrada em linhas.
 */
export function Marquee({
  items,
  label,
  className,
  secondsPerItem = 2.4,
}: {
  items: ReactNode[];
  label: string;
  className?: string;
  secondsPerItem?: number;
}) {
  const style = { "--marquee-duration": `${Math.max(20, items.length * secondsPerItem)}s` } as CSSProperties;
  return (
    <div className={cn("marquee", className)} style={style}>
      <ul className="marquee-track" aria-label={label}>
        {items.map((it, i) => (
          <li key={i}>{it}</li>
        ))}
      </ul>
      <ul className="marquee-track" aria-hidden>
        {items.map((it, i) => (
          <li key={i}>{it}</li>
        ))}
      </ul>
    </div>
  );
}
