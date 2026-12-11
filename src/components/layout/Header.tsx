"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { brand } from "@/config/brand";
import { nav } from "@/config/nav";
import { whatsappLink } from "@/config/site";
import { cn } from "@/lib/cn";

const isActive = (pathname: string, href: string) =>
  !href.includes("#") && (pathname === href || pathname.startsWith(`${href}/`));

function useScrolled(at = 8) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > at);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [at]);
  return scrolled;
}

/**
 * Menu do site público: barra branca fixa, que encolhe um pouco ao rolar (de 72px para 60px no desktop) e
 * ganha uma borda. Desktop: logo | links | Entrar + Quero me matricular (WhatsApp).
 * Celular: logo, o botão de matrícula sempre à vista e a gaveta com os mesmos links (fecha com Esc e ao trocar de página).
 */
export function Header() {
  const pathname = usePathname() ?? "";
  const scrolled = useScrolled();
  const [open, setOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);

  // Fecha a gaveta ao trocar de página (ajuste de estado durante o render, sem efeito).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    sheetRef.current?.querySelector<HTMLElement>("a,button")?.focus();
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const enroll = whatsappLink();

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="nav-shell" data-scrolled={scrolled || open}>
        <div
          className={cn(
            "container-site flex items-center gap-6 transition-[height] duration-200",
            scrolled ? "h-[var(--nav-h)] lg:h-[3.75rem]" : "h-[var(--nav-h)]",
          )}
        >
          <Link href="/" aria-label={`${brand.name}, página inicial`} className="shrink-0 rounded-[10px]">
            <Logo size="sm" tag={null} />
          </Link>

          <nav aria-label="Principal" className="hidden flex-1 justify-center lg:flex">
            <ul className="flex items-center gap-1">
              {nav.map((l) => {
                const on = isActive(pathname, l.href);
                return (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      aria-current={on ? "page" : undefined}
                      className={cn(
                        "flex h-10 items-center whitespace-nowrap rounded-[10px] px-3 text-[0.9375rem] font-medium transition-colors",
                        on ? "text-primary" : "text-ink-soft hover:bg-soft hover:text-navy-900",
                      )}
                    >
                      {l.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="ml-auto hidden items-center gap-2 lg:flex">
            <Button href="/entrar" variant="secondary" size="sm">
              Entrar
            </Button>
            <Button href={enroll} size="sm">
              Quero me matricular
            </Button>
          </div>

          <div className="ml-auto flex items-center gap-2 lg:hidden">
            <Button href={enroll} size="sm" className="px-3.5">
              Matricular
            </Button>
            <button
              type="button"
              aria-expanded={open}
              aria-controls="menu-celular"
              aria-label={open ? "Fechar menu" : "Abrir menu"}
              onClick={() => setOpen((o) => !o)}
              className="grid size-10 place-items-center rounded-[10px] border border-line text-navy-900 hover:bg-soft"
            >
              {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
            </button>
          </div>
        </div>
      </div>

      <div
        id="menu-celular"
        ref={sheetRef}
        data-open={open}
        hidden={!open}
        className="menu-sheet fixed inset-x-0 bottom-0 top-[var(--nav-h)] flex flex-col overflow-y-auto border-t border-line bg-paper lg:hidden"
      >
        <nav aria-label="Menu" className="flex-1 px-4 pt-2 sm:px-6">
          <ul>
            {[{ href: "/", label: "Início" }, ...nav].map((l) => {
              const on = l.href === "/" ? pathname === "/" : isActive(pathname, l.href);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    aria-current={on ? "page" : undefined}
                    className={cn(
                      "flex min-h-14 items-center border-b border-line font-display text-xl font-semibold",
                      on ? "text-primary" : "text-navy-900",
                    )}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        {/* Ações fixas no pé da gaveta: matrícula sempre à vista. */}
        <div className="sticky bottom-0 grid gap-2 border-t border-line bg-paper px-4 py-4 sm:px-6">
          <Button href={enroll} size="lg">
            Quero me matricular
          </Button>
          <Button href="/entrar" variant="secondary" size="lg">
            Entrar
          </Button>
        </div>
      </div>
    </header>
  );
}
