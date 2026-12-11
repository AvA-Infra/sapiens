"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Hora atual que se atualiza sozinha a cada `intervalMs` (arredondada a esse passo).
 * No servidor e na primeira pintura devolve null, para não haver diferença de hidratação.
 */
export function useNow(intervalMs = 1000): number | null {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const t = window.setInterval(onChange, intervalMs);
      return () => window.clearInterval(t);
    },
    [intervalMs],
  );
  return useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / intervalMs) * intervalMs,
    () => null,
  );
}

const noopSubscribe = () => () => {};

/** Origem da página (https://…), ou "" no servidor. */
export function useOrigin(): string {
  return useSyncExternalStore(
    noopSubscribe,
    () => window.location.origin,
    () => "",
  );
}
