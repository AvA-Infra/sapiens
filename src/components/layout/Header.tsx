"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, ChevronDown, KeyRound, LogIn, Menu, MessageCircle, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Button } from "@/components/ui/Button";
import { brand } from "@/config/brand";
import { pismModules } from "@/config/content";
import { nav } from "@/config/nav";
import { whatsappLink } from "@/config/site";
import { cn } from "@/lib/cn";

const isActive = (pathname: string, href: string) =>
  !href.includes("#") && (pathname === href || pathname.startsWith(`${href}/`));

/** Bolinha na cor do módulo (data-module define a cor). */
function Dot({ n, className }: { n: number; className?: string }) {
  return <span data-module={n} aria-hidden className={cn("inline-block size-2.5 shrink-0 rounded-full bg-primary", className)} />;
}

/**
 * Seletor de módulo: o seletor de vidro do design original (que lá escolhia o curso). Abre a lista dos
 * três módulos do PISM e leva à turma de cada um na home.
 */
function ModuleSelect() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        className="btn glass flex h-10 items-center gap-2.5 whitespace-nowrap rounded-[12px] px-4 text-[0.95rem] font-semibold text-navy-900 hover:text-primary"
      >
        <span className="xl:hidden">Módulos</span>
        <span className="max-xl:hidden">Escolha o módulo</span>
        <ChevronDown className={cn("size-4 transition-transform duration-300", open && "rotate-180")} aria-hidden />
      </button>
      <div id={listId} hidden={!open} className="glass glass-strong absolute left-1/2 top-[calc(100%+0.75rem)] w-[23rem] -translate-x-1/2 rounded-[20px] p-2">
        <ul>
          {pismModules.map((m) => (
            <li key={m.n} data-module={m.n}>
              <Link href={`/#turma-${m.n}`} onClick={() => setOpen(false)} className="group flex items-start gap-3 rounded-xl px-3 py-3 hover:bg-tint">
                <Dot n={m.n} className="mt-2" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between font-display text-lg font-bold text-navy-900 group-hover:text-primary">
                    {m.name}
                    <ArrowUpRight className="nudge size-4 text-ink-soft" aria-hidden />
                  </span>
                  <span className="block text-sm text-ink-soft">
                    {m.year} · peso {m.weight}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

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
 * Menu do site público: barra fixa (56px no celular, 64px no desktop), transparente no topo e em vidro ao rolar.
 * Ao rolar, o logo encolhe para o símbolo. Desktop: links, Entrar, Ativar acesso e "Quero me matricular"
 * (WhatsApp). Celular: menu em tela cheia (fecha com Esc e ao trocar de página).
 */
export function Header() {
  const pathname = usePathname() ?? "";
  const scrolled = useScrolled();
  const [open, setOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);

  // Fecha o menu ao trocar de página (ajuste de estado durante o render, sem efeito).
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

  return (
    <header className="fixed inset-x-0 top-0 z-50" style={{ viewTransitionName: "site-header" }}>
      <div className={cn("nav-shell glass", open && "!bg-paper")} data-scrolled={scrolled || open} style={{ borderRadius: 0 }}>
        <div className="mx-auto flex h-[var(--nav-h)] max-w-[90rem] items-center gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label={`${brand.name}, página inicial`} className="shrink-0 rounded-xl">
            <Logo size="sm" compact={scrolled && !open} className="lg:max-xl:[&_.logo-word]:!ml-0 lg:max-xl:[&_.logo-word]:!grid-cols-[0fr] lg:max-xl:[&_.logo-word]:!opacity-0 max-lg:[&_.logo-word]:!ml-2.5 max-lg:[&_.logo-word]:!grid-cols-[1fr] max-lg:[&_.logo-word]:!opacity-100" />
          </Link>

          <nav aria-label="Principal" className="ml-4 hidden flex-1 items-center lg:flex">
            <ModuleSelect />
            <ul className="ml-3 flex items-center">
              {nav.map((l) => {
                const on = isActive(pathname, l.href);
                return (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      aria-current={on ? "page" : undefined}
                      className={cn(
                        "relative flex h-10 items-center whitespace-nowrap rounded-full px-2 text-[0.95rem] font-semibold transition-colors xl:px-3",
                        on ? "text-navy-900" : "text-ink-soft hover:text-navy-900",
                      )}
                    >
                      {l.label}
                      <span
                        aria-hidden
                        className={cn(
                          "absolute inset-x-2 -bottom-0.5 h-0.5 origin-left xl:inset-x-3 rounded-full bg-primary transition-transform duration-300",
                          on ? "scale-x-100" : "scale-x-0",
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="ml-auto hidden items-center gap-1.5 lg:flex">
            <ThemeToggle className="max-2xl:hidden" />
            <Button href="/entrar" variant="ghost" size="sm" className="whitespace-nowrap px-3">
              <LogIn className="size-4" aria-hidden /> Entrar
            </Button>
            <Button href="/ativar" variant="secondary" size="sm" className="whitespace-nowrap px-3">
              <KeyRound className="size-4" aria-hidden /> <span className="max-2xl:sr-only">Ativar acesso</span>
            </Button>
            <Button href={whatsappLink()} size="sm" className="whitespace-nowrap">
              Quero me matricular
            </Button>
          </div>

          <div className="ml-auto flex items-center gap-1.5 lg:hidden">
            <Button href="/entrar" variant="ghost" size="sm" className="px-3 max-[419px]:hidden">
              Entrar
            </Button>
            <button
              type="button"
              aria-expanded={open}
              aria-controls="menu-celular"
              aria-label={open ? "Fechar menu" : "Abrir menu"}
              onClick={() => setOpen((o) => !o)}
              className="btn grid size-10 place-items-center rounded-[12px] text-navy-900 hover:bg-tint"
            >
              {open ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
            </button>
          </div>
        </div>
      </div>

      <div
        id="menu-celular"
        ref={sheetRef}
        data-open={open}
        hidden={!open}
        className="menu-sheet fixed inset-x-0 bottom-0 top-[var(--nav-h)] overflow-y-auto bg-paper px-4 pb-10 pt-6 sm:px-6 lg:hidden"
      >
        <p className="menu-item text-sm font-semibold text-ink-soft" style={{ "--i": 0 } as CSSProperties}>
          Módulos
        </p>
        <ul className="mt-3 grid gap-2">
          {pismModules.map((m, i) => (
            <li key={m.n} data-module={m.n} className="menu-item" style={{ "--i": i + 1 } as CSSProperties}>
              <Link href={`/#turma-${m.n}`} onClick={() => setOpen(false)} className="flex items-center gap-4 rounded-2xl bg-surface px-4 py-4 text-navy-900">
                <span className="size-3 rounded-full bg-primary" aria-hidden />
                <span className="flex-1">
                  <span className="block font-display text-2xl font-bold">{m.name}</span>
                  <span className="block text-sm text-ink-soft">
                    {m.year} · peso {m.weight}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <ul className="mt-8 grid">
          {[{ href: "/", label: "Início" }, ...nav].map((l, i) => {
            const on = l.href === "/" ? pathname === "/" : isActive(pathname, l.href);
            return (
              <li key={l.href} className="menu-item" style={{ "--i": i + 4 } as CSSProperties}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "flex min-h-14 items-center border-b border-line font-display text-3xl font-bold",
                    on ? "text-primary" : "text-navy-900",
                  )}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="menu-item mt-8 grid gap-3 sm:grid-cols-2" style={{ "--i": 12 } as CSSProperties}>
          <Button href={whatsappLink()} size="lg">
            <MessageCircle className="size-5" aria-hidden /> Quero me matricular
          </Button>
          <Button href="/ativar" variant="secondary" size="lg">
            <KeyRound className="size-5" aria-hidden /> Ativar acesso
          </Button>
          <Button href="/entrar" variant="ghost" size="lg" className="sm:col-span-2">
            <LogIn className="size-5" aria-hidden /> Já tenho conta: entrar
          </Button>
        </div>
        <div className="menu-item mt-8 flex justify-center" style={{ "--i": 13 } as CSSProperties}>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
