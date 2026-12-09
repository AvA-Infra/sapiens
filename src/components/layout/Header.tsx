"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, LogIn, Menu, MessageCircle, X } from "lucide-react";
import { InstagramIcon } from "@/components/brand/InstagramIcon";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Button } from "@/components/ui/Button";
import { nav } from "@/config/nav";
import { site, whatsappLink } from "@/config/site";
import { cn } from "@/lib/cn";
import { startScroll, stopScroll } from "@/lib/lenis";

const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname !== "" && pathname.startsWith(href);

/**
 * Links horizontais. Um "pill" desliza até o link ativo e acompanha o mouse entre os itens.
 * Sem biblioteca: a posição é medida no navegador e aplicada direto no estilo (transform + width, com transição CSS).
 */
function BarLinks({ pathname }: { pathname: string }) {
  const listRef = useRef<HTMLUListElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const active = nav.find((i) => isActive(pathname, i.href))?.href ?? null;
  const target = hovered ?? active;

  const targetRef = useRef(target);

  // Mede o link alvo e posiciona o pill. "instant" = sem transição (primeira vez, ou ajuste por fonte/tamanho).
  const place = (instant: boolean) => {
    const pill = pillRef.current;
    const t = targetRef.current;
    const el = t ? listRef.current?.querySelector<HTMLElement>(`[data-href="${t}"]`) : null;
    if (!pill) return;
    if (!el) {
      pill.style.opacity = "0";
      return;
    }
    pill.style.transition = instant || pill.style.opacity !== "1" ? "none" : "";
    // Posição relativa à lista (o pill é absoluto dentro dela). Dimensões de layout, sem transforms.
    const list = listRef.current!;
    const x = el.getBoundingClientRect().left - list.getBoundingClientRect().left - list.clientLeft;
    pill.style.width = `${el.offsetWidth}px`;
    pill.style.transform = `translateX(${x}px)`;
    pill.style.opacity = "1";
  };
  const placeRef = useRef(place);

  useLayoutEffect(() => {
    targetRef.current = target;
    placeRef.current = place;
    place(false);
  });

  // A largura dos links muda quando a fonte da web termina de carregar ou a janela muda de tamanho.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const ro = new ResizeObserver(() => placeRef.current(true));
    ro.observe(list);
    document.fonts?.ready.then(() => placeRef.current(true));
    return () => ro.disconnect();
  }, []);

  return (
    <nav aria-label="Principal" className="hidden xl:block">
      <ul
        ref={listRef}
        onPointerLeave={() => setHovered(null)}
        className="relative flex items-center gap-0.5 rounded-full border border-line bg-surface/70 p-1 shadow-card"
      >
        <span
          ref={pillRef}
          aria-hidden
          className={cn(
            "absolute left-0 top-1 bottom-1 rounded-full opacity-0 transition-[transform,width,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
            hovered && hovered !== active ? "bg-sky-50" : "bg-sky-100",
          )}
        />
        {nav.map((item) => {
          const isCurrent = item.href === active;
          return (
            <li key={item.href} className="relative">
              <Link
                href={item.href}
                data-href={item.href}
                onPointerEnter={() => setHovered(item.href)}
                onFocus={() => setHovered(item.href)}
                onBlur={() => setHovered(null)}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "relative block whitespace-nowrap rounded-full px-3 py-1.5 text-[0.875rem] font-semibold transition-colors 2xl:px-3.5",
                  isCurrent ? "text-sky-600" : "text-ink-soft hover:text-navy-900",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function CurrentBarLinks() {
  return <BarLinks pathname={usePathname()} />;
}

/** Links do menu em tela cheia: grandes, entram em sequência. */
function OverlayLinks({ pathname, onNavigate }: { pathname: string; onNavigate: () => void }) {
  return (
    <nav aria-label="Menu">
      <ul>
        {nav.map((item, i) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href} className="menu-item border-b border-line" style={{ "--i": i } as CSSProperties}>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group flex min-h-16 items-center justify-between gap-4 font-display text-[2.1rem] font-bold leading-none sm:text-5xl",
                  active ? "text-sky-600" : "text-navy-900",
                )}
              >
                {item.label}
                <ArrowUpRight
                  className={cn(
                    "size-6 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5",
                    active ? "text-sky-500" : "text-ink-soft",
                  )}
                  aria-hidden
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function CurrentOverlayLinks({ onNavigate }: { onNavigate: () => void }) {
  return <OverlayLinks pathname={usePathname()} onNavigate={onNavigate} />;
}

/**
 * Barra fixa com desfoque. No topo da página é mais alta e sem fio; ao rolar encolhe,
 * ganha fundo mais opaco e um fio embaixo. Abaixo de 1280 px vira botão de menu em tela cheia.
 */
export function Header() {
  const [scrolled, setScrolled] = useState(false);
  // "closing" mantém o menu na tela durante a animação de saída (CSS).
  const [menu, setMenu] = useState<"closed" | "open" | "closing">("closed");
  const open = menu === "open";
  const openerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Menu aberto: Esc fecha, Tab fica preso dentro dele, a página não rola e o foco vai para o botão de fechar.
  useEffect(() => {
    if (!open) return;
    const opener = openerRef.current;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    stopScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      if (e.key !== "Tab" || !panelRef.current) return;
      const items = panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      startScroll();
      opener?.focus();
    };
  }, [open]);

  function close() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return setMenu("closed");
    setMenu("closing");
    window.setTimeout(() => setMenu("closed"), 280);
  }

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-300",
          // O desfoque (caro de pintar) só liga depois de rolar; no topo a barra é quase opaca.
          scrolled
            ? "border-line bg-paper/80 shadow-[0_8px_30px_-20px_rgb(var(--shadow-rgb)/0.35)] backdrop-blur-xl backdrop-saturate-150"
            : "border-transparent bg-paper/90",
        )}
        style={{ viewTransitionName: "site-header" }}
      >
        <div
          className={cn(
            "container-site flex items-center justify-between gap-4 transition-[height] duration-300 ease-out",
            scrolled ? "h-16" : "h-[4.75rem]",
          )}
        >
          <Link
            href="/"
            aria-label="SAPIENS Biomédicas, página inicial"
            className={cn("shrink-0 origin-left transition-transform duration-300", scrolled ? "scale-[0.88]" : "scale-100")}
          >
            <Logo size="sm" priority />
          </Link>

          <Suspense fallback={<BarLinks pathname="" />}>
            <CurrentBarLinks />
          </Suspense>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            {/* No celular estes botões ficam no menu. O wrapper esconde de verdade
                (a classe "hidden" direto no Button perde para o "inline-flex" dele). */}
            <span className="hidden sm:block">
              <Button href="/aluno" prefetch={false} size="sm" variant="secondary" className="whitespace-nowrap">
                <LogIn className="size-4" aria-hidden />
                <span className="xl:max-2xl:sr-only">Área do aluno</span>
              </Button>
            </span>
            <span className="hidden lg:block">
              <Button href={whatsappLink()} size="sm" className="whitespace-nowrap">
                <MessageCircle className="size-4" aria-hidden /> WhatsApp
              </Button>
            </span>
            <button
              ref={openerRef}
              type="button"
              className="grid size-11 place-items-center rounded-control border border-line bg-surface text-navy-900 transition-colors hover:border-sky-500 xl:hidden"
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-controls="menu-principal"
              aria-label="Abrir menu"
              onClick={() => setMenu("open")}
            >
              <Menu className="size-5" aria-hidden />
            </button>
          </div>
        </div>
      </header>

      {/* Menu em tela cheia, fora do <header> (o backdrop-blur dele prenderia o position:fixed). */}
      {menu !== "closed" && (
          <div
            ref={panelRef}
            id="menu-principal"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            data-state={menu}
            className="menu-panel fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-paper text-ink xl:hidden"
            data-lenis-prevent
          >
            <div aria-hidden className="bg-grid pointer-events-none absolute inset-0" />
            <div aria-hidden className="glow pointer-events-none absolute -right-40 -top-40 h-96 w-[36rem] opacity-60" />

            <div className="container-site relative flex h-[4.75rem] shrink-0 items-center justify-between">
              <Link href="/" onClick={close} aria-label="SAPIENS Biomédicas, página inicial">
                <Logo size="sm" />
              </Link>
              <button
                ref={closeRef}
                type="button"
                className="grid size-11 place-items-center rounded-control border border-line bg-surface text-navy-900 hover:border-sky-500"
                aria-label="Fechar menu"
                onClick={close}
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>

            <div className="container-site relative flex flex-1 flex-col pb-[max(1.75rem,env(safe-area-inset-bottom))] pt-4">
              <Suspense fallback={<OverlayLinks pathname="" onNavigate={close} />}>
                <CurrentOverlayLinks onNavigate={close} />
              </Suspense>

              <div className="menu-item mt-auto grid gap-3 pt-10 sm:grid-cols-2" style={{ "--i": nav.length } as CSSProperties}>
                <Button href={whatsappLink()} onClick={close} size="lg" className="w-full">
                  <MessageCircle className="size-5" aria-hidden /> Falar no WhatsApp
                </Button>
                <Button href="/aluno" prefetch={false} onClick={close} variant="secondary" size="lg" className="w-full">
                  <LogIn className="size-5" aria-hidden /> Área do aluno
                </Button>
                <div className="flex items-center justify-between gap-3 sm:col-span-2">
                  <a
                    href={site.contact.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-11 items-center gap-2 font-semibold text-ink-soft hover:text-navy-900"
                  >
                    <InstagramIcon className="size-5 text-sky-600" />
                    @sapiensvestibulares
                  </a>
                  <ThemeToggle withLabel />
                </div>
              </div>
            </div>
          </div>
        )}
    </>
  );
}
