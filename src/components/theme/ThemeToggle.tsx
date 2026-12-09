"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";
import { THEME_STORAGE_KEY } from "./theme";

/** O tema vive na classe "dark" do <html>; esta função escuta as mudanças dela. */
function subscribe(cb: () => void) {
  const obs = new MutationObserver(cb);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => obs.disconnect();
}
const isDark = () => document.documentElement.classList.contains("dark");

/** Botão sol/lua. Alterna a classe no <html> e salva a escolha no localStorage. */
export function ThemeToggle({ className, withLabel = false }: { className?: string; withLabel?: boolean }) {
  // No servidor o tema é "claro" (padrão); o script do <head> corrige antes da pintura.
  const dark = useSyncExternalStore(subscribe, isDark, () => false);

  const toggle = () => {
    const next = !isDark();
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
    } catch {
      // Sem localStorage (modo privado): vale só nesta visita.
    }
  };

  const label = dark ? "Mudar para o tema claro" : "Mudar para o tema escuro";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={cn(
        "group inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-line bg-surface px-3 text-navy-900 transition-colors hover:border-sky-500 hover:text-sky-600",
        !withLabel && "size-11 px-0",
        className,
      )}
    >
      <span className="relative grid size-5 place-items-center" aria-hidden>
        <Sun
          className={cn(
            "absolute size-5 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
            dark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0",
          )}
        />
        <Moon
          className={cn(
            "absolute size-[1.15rem] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
            dark ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100",
          )}
        />
      </span>
      {withLabel && <span className="text-sm font-semibold">{dark ? "Tema claro" : "Tema escuro"}</span>}
    </button>
  );
}
