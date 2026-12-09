"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  BookOpen,
  Building2,
  House,
  Layers,
  LogIn,
  MessageCircle,
  Newspaper,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Button } from "@/components/ui/Button";
import { nav } from "@/config/nav";
import { whatsappLink } from "@/config/site";
import { cn } from "@/lib/cn";

/** Cada página é uma "ferramenta" da barra, como no editor de fotos do celular. */
const icons: Record<string, LucideIcon> = {
  "/": House,
  "/sobre": Users,
  "/cursos": BookOpen,
  "/planos": Layers,
  "/estrutura": Building2,
  "/quem-cursa-aprova": Trophy,
  "/blog": Newspaper,
  "/contato": MessageCircle,
};

const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname !== "" && pathname.startsWith(href);

/** Distância de rolagem a partir da qual a navbar encolhe. */
const SHRINK_AT = 80;

function useCompact() {
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > SHRINK_AT);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return compact;
}

/**
 * A barra de ferramentas (usada no topo, no desktop, e no dock de baixo, no celular).
 *
 * - Item ativo: "levanta" 4px e fica sobre o indicador azul, que desliza entre os itens com uma curva de mola
 *   (CSS `linear()`, sem biblioteca). A posição do indicador é medida no navegador (offsetLeft/offsetWidth do link)
 *   e acompanha o tamanho dos itens enquanto a barra encolhe (ResizeObserver).
 * - Encolhida (só no topo): os rótulos recolhem e ficam só os ícones, com dica (tooltip) no hover e no foco.
 *   O rótulo continua no HTML, só recortado, então o nome acessível do link não muda; a dica é visual (aria-hidden)
 *   e some com Esc (WCAG 1.4.13).
 * - Com "reduzir movimento" as transições viram troca de estado (regra global em globals.css).
 */
function Toolbar({ pathname, variant, compact = false }: { pathname: string; variant: "top" | "dock"; compact?: boolean }) {
  const listRef = useRef<HTMLUListElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const [tipsOff, setTipsOff] = useState(false);
  const active = nav.find((i) => isActive(pathname, i.href))?.href ?? null;
  const activeRef = useRef(active);
  const dock = variant === "dock";

  // "instant" = sem transição: primeira medida e ajustes de tamanho (fonte carregando, barra encolhendo).
  const place = (instant: boolean) => {
    const ind = indicatorRef.current;
    const el = activeRef.current
      ? listRef.current?.querySelector<HTMLElement>(`[data-href="${activeRef.current}"]`)
      : null;
    if (!ind) return;
    if (!el) {
      ind.style.opacity = "0";
      return;
    }
    ind.style.transition = instant || ind.style.opacity !== "1" ? "none" : "";
    ind.style.width = `${el.offsetWidth}px`;
    ind.style.height = `${el.offsetHeight}px`;
    ind.style.transform = `translate(${el.offsetLeft}px, ${el.offsetTop}px)`;
    ind.style.opacity = "1";
  };
  const placeRef = useRef(place);

  useLayoutEffect(() => {
    activeRef.current = active;
    placeRef.current = place;
    place(false);
  });

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const ro = new ResizeObserver(() => placeRef.current(true));
    list.querySelectorAll("a").forEach((a) => ro.observe(a));
    document.fonts?.ready.then(() => placeRef.current(true));
    return () => ro.disconnect();
  }, []);

  // No dock (rolagem lateral), mantém a ferramenta ativa visível.
  useEffect(() => {
    if (!dock) return;
    const list = listRef.current;
    const el = active ? list?.querySelector<HTMLElement>(`[data-href="${active}"]`) : null;
    if (!list || !el) return;
    list.scrollTo({ left: el.offsetLeft - (list.clientWidth - el.offsetWidth) / 2 });
  }, [dock, active]);

  // Esc esconde as dicas até o ponteiro ou o foco se mover de novo.
  useEffect(() => {
    if (!compact) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setTipsOff(true);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [compact]);

  const showTips = compact && !tipsOff;

  return (
    <ul
      ref={listRef}
      onPointerMove={tipsOff ? () => setTipsOff(false) : undefined}
      onFocus={tipsOff ? () => setTipsOff(false) : undefined}
      className={cn(
        "relative flex items-center",
        dock
          ? "h-[4.5rem] gap-1 overflow-x-auto overscroll-x-contain pl-3 pr-10 [scrollbar-width:none] md:justify-center md:px-3 [&::-webkit-scrollbar]:hidden"
          : "gap-0.5",
      )}
    >
      <span
        ref={indicatorRef}
        aria-hidden
        className="absolute left-0 top-0 rounded-full bg-primary opacity-0 shadow-[0_6px_14px_-8px_rgb(var(--shadow-rgb)/0.7)] [translate:0_-4px] transition-[transform,width,height] duration-500 ease-[var(--ease-spring)]"
      />
      {nav.map((item) => {
        const Icon = icons[item.href];
        const on = item.href === active;
        return (
          <li key={item.href} className="shrink-0">
            <Link
              href={item.href}
              data-href={item.href}
              aria-current={on ? "page" : undefined}
              className={cn(
                "group/tool relative z-10 flex flex-col items-center justify-center rounded-full font-semibold",
                "transition-[transform,color,height,padding] duration-500 ease-[var(--ease-spring)]",
                "focus-visible:outline-offset-2",
                on ? "-translate-y-1 text-on-primary" : "text-ink-soft hover:-translate-y-0.5 hover:text-navy-900",
                dock ? "h-14 min-w-[4.25rem] px-2" : compact ? "h-10 px-2.5" : "h-14 px-3",
              )}
            >
              <Icon
                className="size-5 shrink-0 transition-transform duration-300 group-hover/tool:scale-105"
               
                aria-hidden
              />
              <span
                className={cn(
                  "grid text-[0.6875rem] leading-none tracking-[0.01em] transition-[grid-template-rows,grid-template-columns,opacity,margin] duration-500 ease-[var(--ease-spring)]",
                  compact ? "mt-0 grid-cols-[0fr] grid-rows-[0fr] opacity-0" : "mt-1.5 grid-cols-[1fr] grid-rows-[1fr] opacity-100",
                )}
              >
                <span className="min-h-0 min-w-0 overflow-hidden whitespace-nowrap py-px">{item.label}</span>
              </span>
              {!dock && (
                <span
                  aria-hidden
                  className={cn(
                    "pointer-events-none absolute left-1/2 top-[calc(100%+0.625rem)] -translate-x-1/2 whitespace-nowrap rounded-full bg-navy-900 px-2.5 py-1 text-xs font-semibold text-paper opacity-0 shadow-pop",
                    "translate-y-1 transition-[opacity,translate] duration-200",
                    showTips && "group-hover/tool:translate-y-0 group-hover/tool:opacity-100 group-focus-visible/tool:translate-y-0 group-focus-visible/tool:opacity-100",
                  )}
                >
                  {item.label}
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function CurrentToolbar(props: { variant: "top" | "dock"; compact?: boolean }) {
  return <Toolbar pathname={usePathname()} {...props} />;
}

function NavToolbar(props: { variant: "top" | "dock"; compact?: boolean }) {
  return (
    <Suspense fallback={<Toolbar pathname="" {...props} />}>
      <CurrentToolbar {...props} />
    </Suspense>
  );
}

/**
 * Navegação do site público.
 *
 * Desktop (a partir de 1024px): logo à esquerda, a barra de ferramentas em pílula no centro e
 * Área do aluno + WhatsApp à direita. Depois de 80px de rolagem tudo encolhe com mola: a pílula fica só
 * com ícones, o logo vira só o símbolo e a sombra aumenta. A barra é fixa e o conteúdo tem um espaço
 * reservado de altura constante, então encolher não mexe no layout da página.
 *
 * Celular e tablet: header fino no topo (logo, Área do aluno, WhatsApp), que também encolhe, e a barra de
 * ferramentas fixa embaixo, como num app de edição de foto, respeitando a área segura do iPhone.
 * A altura do dock fica em --dock (globals.css), usada pelo botão flutuante, pelo aviso de cookies e pelo rodapé.
 */
export function Header() {
  const compact = useCompact();

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50" style={{ viewTransitionName: "site-header" }}>
        {/* Desktop */}
        {/* Ao rolar, uma faixa clara atrás de tudo (logo e botões não ficam soltos sobre o conteúdo). */}
        <div
          aria-hidden
          className={cn(
            "absolute inset-x-0 top-0 hidden h-[4.5rem] border-b border-line bg-paper/85 backdrop-blur-md transition-opacity duration-300 lg:block",
            compact ? "opacity-100" : "opacity-0",
          )}
        />
        <div
          className={cn(
            "relative mx-auto hidden w-full max-w-[90rem] grid-cols-[1fr_auto_1fr] items-center gap-6 px-8 transition-[height] duration-500 ease-[var(--ease-spring)] lg:grid",
            compact ? "h-[4.5rem]" : "h-[5.5rem]",
          )}
        >
          <Link href="/" aria-label="SAPIENS Biomédicas, página inicial" className="pointer-events-auto justify-self-start rounded-full">
            <span className="hidden xl:inline-flex">
              <Logo size="sm" priority compact={compact} />
            </span>
            <span className="inline-flex xl:hidden">
              <Logo size="sm" compact />
            </span>
          </Link>

          <nav
            aria-label="Principal"
            className={cn(
              "pointer-events-auto rounded-full border border-line bg-paper/85 backdrop-blur-md transition-[padding,box-shadow] duration-500 ease-[var(--ease-spring)]",
              compact ? "p-1 shadow-pop" : "p-1.5 shadow-card",
            )}
          >
            <NavToolbar variant="top" compact={compact} />
          </nav>

          <div className="pointer-events-auto flex items-center gap-2 justify-self-end">
            <span className="hidden xl:block">
              <ThemeToggle />
            </span>
            <Button href="/aluno" prefetch={false} size="sm" variant="secondary" className="whitespace-nowrap">
              <LogIn className="size-4" aria-hidden />
              <span className="max-xl:sr-only">Área do aluno</span>
            </Button>
            <Button href={whatsappLink()} size="sm" className="whitespace-nowrap">
              <MessageCircle className="size-4" aria-hidden /> WhatsApp
            </Button>
          </div>
        </div>

        {/* Celular e tablet: header fino */}
        <div
          className={cn(
            "pointer-events-auto border-b bg-paper/90 backdrop-blur-md transition-[border-color,box-shadow] duration-300 lg:hidden",
            compact ? "border-line shadow-card" : "border-transparent",
          )}
        >
          <div
            className={cn(
              // Fundo de ponta a ponta; o conteúdo respeita o entalhe do iPhone deitado.
              "container-site flex items-center justify-between gap-3 pl-[max(1rem,env(safe-area-inset-left))]! pr-[max(1rem,env(safe-area-inset-right))]! sm:pl-[max(1.5rem,env(safe-area-inset-left))]! sm:pr-[max(1.5rem,env(safe-area-inset-right))]! transition-[height] duration-500 ease-[var(--ease-spring)]",
              compact ? "h-12" : "h-14",
            )}
          >
            <Link href="/" aria-label="SAPIENS Biomédicas, página inicial" className="rounded-full">
              <Logo size="sm" compact={compact} />
            </Link>
            <div className="flex items-center gap-2">
              <Link
                href="/aluno"
                prefetch={false}
                aria-label="Área do aluno"
                className="grid size-10 place-items-center rounded-full border border-line-strong bg-surface text-navy-900 transition-colors hover:border-navy-900"
              >
                <LogIn className="size-[1.125rem]" aria-hidden />
              </Link>
              <Button href={whatsappLink()} size="sm" className="min-h-10! whitespace-nowrap px-4!">
                <MessageCircle className="size-4" aria-hidden /> WhatsApp
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Celular e tablet: a barra de ferramentas fixa embaixo */}
      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] shadow-[0_-8px_24px_-18px_rgb(var(--shadow-rgb)/0.35)] lg:hidden"
        style={{ viewTransitionName: "site-dock" }}
      >
        <NavToolbar variant="dock" />
        {/* Indica que a barra rola para o lado. Fica fora da lista (sem mask-image no contêiner de rolagem,
            que no Safari atrapalha toque e rolagem) e não intercepta toques. */}
        <span
          aria-hidden
          className="pointer-events-none absolute right-0 top-0 h-[4.5rem] w-10 bg-gradient-to-l from-paper to-transparent md:hidden"
        />
      </nav>
    </>
  );
}
