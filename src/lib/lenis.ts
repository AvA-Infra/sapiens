import type Lenis from "lenis";

/**
 * Instância única da rolagem suave (criada por SiteEffects só em desktop com mouse).
 * Quem precisa travar a rolagem (menu em tela cheia) usa stopScroll/startScroll.
 */
let instance: Lenis | null = null;

export function setLenis(l: Lenis | null) {
  instance = l;
}

export function stopScroll() {
  instance?.stop();
}

export function startScroll() {
  instance?.start();
}
