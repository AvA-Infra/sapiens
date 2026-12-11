"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Bell,
  BookOpen,
  CalendarDays,
  ChartColumn,
  CircleHelp,
  ClipboardCheck,
  FileQuestion,
  Globe,
  GraduationCap,
  Home,
  KeyRound,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Megaphone,
  Menu,
  MessagesSquare,
  Radio,
  ScrollText,
  Settings,
  Target,
  User,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { THEME_STORAGE_KEY } from "@/components/theme/theme";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { signOut } from "@/lib/auth-actions";
import { cn } from "@/lib/cn";

/** Ícones por nome: o layout (servidor) passa só texto para este componente de cliente. */
const icons = {
  home: Home,
  aulas: BookOpen,
  live: Radio,
  questoes: FileQuestion,
  simulados: ClipboardCheck,
  plano: Target,
  agenda: CalendarDays,
  avisos: Megaphone,
  desempenho: ChartColumn,
  perfil: User,
  painel: LayoutDashboard,
  alunos: Users,
  turmas: GraduationCap,
  correcoes: ListChecks,
  duvidas: MessagesSquare,
  config: Settings,
  auditoria: ScrollText,
  tokens: KeyRound,
  ajuda: CircleHelp,
} satisfies Record<string, LucideIcon>;
export type IconName = keyof typeof icons;

export type NavItem = { href: string; label: string; icon: IconName; exact?: boolean; badge?: number; live?: boolean };
export type NavGroup = { title?: string; items: NavItem[] };

function useActive() {
  const pathname = usePathname();
  return (it: NavItem) => (it.exact ? pathname === it.href : pathname === it.href || pathname.startsWith(`${it.href}/`));
}

function Badge({ n, on }: { n?: number; on?: boolean }) {
  if (!n) return null;
  return (
    <span className={cn("rounded-[6px] px-2 py-0.5 text-xs font-bold", on ? "bg-paper text-navy-900" : "bg-primary text-on-primary")}>
      {n > 99 ? "99+" : n}
    </span>
  );
}

function SideNav({ groups, onNavigate }: { groups: NavGroup[]; onNavigate?: () => void }) {
  const active = useActive();
  return (
    <nav aria-label="Navegação da plataforma" className="flex-1 space-y-5 overflow-y-auto px-3 pb-4">
      {groups.map((g, gi) => (
        <div key={g.title ?? gi}>
          {g.title ? <p className="px-3 pb-1.5 text-xs font-bold uppercase tracking-[0.16em] text-ink-soft">{g.title}</p> : null}
          <ul className="space-y-0.5">
            {g.items.map((it) => {
              const on = active(it);
              const Icon = icons[it.icon];
              return (
                <li key={it.href}>
                  <Link
                    href={it.href}
                    onClick={onNavigate}
                    aria-current={on ? "page" : undefined}
                    className={cn(
                      "relative flex min-h-11 items-center gap-3 rounded-xl px-4 font-semibold transition-colors",
                      on ? "bg-surface-2 text-ink" : "text-ink-soft hover:bg-surface hover:text-ink",
                    )}
                  >
                    {on ? <span aria-hidden className="absolute inset-y-2.5 left-0 w-1 rounded-full bg-primary" /> : null}
                    <Icon className={cn("size-5 shrink-0", on && "text-primary")} aria-hidden />
                    <span className="min-w-0 flex-1 truncate">{it.label}</span>
                    {it.live ? (
                      <span className="rounded-[6px] bg-red-600 px-1.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-white">
                        ao vivo
                      </span>
                    ) : null}
                    <Badge n={it.badge} />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function SideFooter({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="space-y-1 border-t border-line p-3">
      <Link href="/" onClick={onNavigate} className="flex min-h-12 items-center gap-3 rounded-xl px-4 text-sm font-semibold text-ink-soft hover:bg-surface hover:text-ink">
        <Globe className="size-5 shrink-0" aria-hidden /> Voltar ao site
      </Link>
      <div className="flex items-center gap-2">
        <form action={signOut} className="flex-1">
          <button type="submit" className="flex min-h-12 w-full items-center gap-3 rounded-xl px-4 text-sm font-semibold text-ink-soft hover:bg-surface hover:text-ink">
            <LogOut className="size-5 shrink-0" aria-hidden /> Sair
          </button>
        </form>
        <ThemeToggle />
      </div>
    </div>
  );
}

function Bellink({ href, unread }: { href: string; unread: number }) {
  return (
    <Link
      href={href}
      className="relative grid size-11 place-items-center rounded-xl text-ink hover:bg-tint"
      aria-label={unread ? `Notificações: ${unread} novas` : "Notificações"}
    >
      <Bell className="size-5" aria-hidden />
      {unread ? (
        <span className="absolute right-1.5 top-1.5 grid min-w-4 place-items-center rounded-full bg-red-600 px-1 text-[0.65rem] font-bold leading-4 text-white">
          {unread > 9 ? "9+" : unread}
        </span>
      ) : null}
    </Link>
  );
}

/**
 * Casca das áreas logadas (aluno e painel).
 * Desktop (≥1024 px): barra lateral fixa. Celular: barra no topo (logo, sino, menu) e, no aluno,
 * barra inferior com os 4 atalhos principais + "Mais" (gaveta com o resto).
 */
export function AppShell({
  groups,
  bottom,
  user,
  unread,
  notificationsHref,
  banner,
  children,
}: {
  groups: NavGroup[];
  /** Atalhos da barra inferior no celular (até 4). Sem eles, o celular usa só a gaveta. */
  bottom?: NavItem[];
  user: { nome: string; papel: string };
  unread: number;
  notificationsHref: string;
  banner?: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const active = useActive();

  // Trocou de página: fecha a gaveta. Ajuste durante a renderização (padrão do React), sem efeito em cascata.
  const [navPath, setNavPath] = useState(pathname);
  if (navPath !== pathname) {
    setNavPath(pathname);
    setOpen(false);
  }
  // Tema: o escuro (se escolhido) vale só aqui dentro. Ao sair para o site público, volta ao claro.
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(THEME_STORAGE_KEY);
    } catch {
      /* sem localStorage */
    }
    document.documentElement.classList.toggle("dark", saved === "dark");
    return () => document.documentElement.classList.remove("dark");
  }, []);
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  // Cartão de quem está logado (o cartão "Matrícula ativa" do design original).
  const area = bottom?.length ? "Área do aluno" : "Painel da equipe";
  const who = (bell: boolean) => (
    <div className="mx-4 mb-5 flex items-center gap-2 rounded-card border border-line p-4">
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-xs font-semibold text-brand">
          <span aria-hidden className="size-2 rounded-full bg-primary" /> {user.papel}
        </p>
        <p className="mt-1 truncate font-display text-lg font-bold text-ink">{user.nome}</p>
      </div>
      {bell ? <Bellink href={notificationsHref} unread={unread} /> : null}
    </div>
  );

  return (
    <div className="min-h-dvh bg-paper lg:pl-72">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-surface focus:p-3">
        Pular para o conteúdo
      </a>

      {/* Desktop: barra lateral */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-line bg-soft lg:flex">
        <div className="flex items-center justify-between px-5 pb-5 pt-6">
          <Link href={groups[0]?.items[0]?.href ?? "/"} aria-label="Início da plataforma">
            <Logo size="sm" tag={area} />
          </Link>
        </div>
        {who(true)}
        <SideNav groups={groups} />
        <SideFooter />
      </aside>

      {/* Celular: barra no topo */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-paper px-3 lg:hidden">
        <Link href={groups[0]?.items[0]?.href ?? "/"} aria-label="Início da plataforma" className="px-1">
          <Logo size="sm" tag={area} />
        </Link>
        <div className="flex items-center">
          <Bellink href={notificationsHref} unread={unread} />
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="grid size-11 place-items-center rounded-xl text-ink hover:bg-tint"
            aria-label="Abrir menu"
            aria-expanded={open}
            aria-controls="menu-plataforma"
          >
            <Menu className="size-6" aria-hidden />
          </button>
        </div>
      </header>

      {/* Celular: gaveta */}
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu" id="menu-plataforma">
          <button type="button" className="absolute inset-0 bg-navy-950/50" aria-label="Fechar menu" tabIndex={-1} onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[min(20rem,88vw)] flex-col bg-surface shadow-2xl">
            <div className="flex items-center justify-between px-5 pb-3 pt-4">
              <p className="font-display text-lg font-bold text-navy-900">Menu</p>
              <button ref={closeRef} type="button" onClick={() => setOpen(false)} className="grid size-11 place-items-center rounded-xl hover:bg-tint" aria-label="Fechar menu">
                <X className="size-6" aria-hidden />
              </button>
            </div>
            {who(false)}
            <SideNav groups={groups} onNavigate={() => setOpen(false)} />
            <SideFooter onNavigate={() => setOpen(false)} />
          </div>
        </div>
      ) : null}

      {banner}

      <main id="conteudo" className={cn("mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10", bottom?.length ? "pb-28 lg:pb-10" : undefined)}>
        {children}
      </main>

      {/* Celular: barra inferior (aluno) */}
      {bottom?.length ? (
        <nav
          aria-label="Atalhos"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] lg:hidden"
        >
          <ul className="grid grid-cols-5">
            {bottom.map((it) => {
              const on = active(it);
              const Icon = icons[it.icon];
              return (
                <li key={it.href}>
                  <Link
                    href={it.href}
                    aria-current={on ? "page" : undefined}
                    className={cn("btn-press relative flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold", on ? "text-primary" : "text-ink-soft")}
                  >
                    <Icon className="size-5" aria-hidden />
                    {it.label}
                    {it.live ? <span className="absolute right-[28%] top-2.5 size-2.5 rounded-full bg-red-600 ring-2 ring-surface" aria-label="ao vivo agora" /> : null}
                  </Link>
                </li>
              );
            })}
            <li>
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="btn-press flex min-h-16 w-full flex-col items-center justify-center gap-1 text-xs font-semibold text-ink-soft"
                aria-label="Mais opções"
              >
                <Menu className="size-5" aria-hidden />
                Mais
              </button>
            </li>
          </ul>
        </nav>
      ) : null}
    </div>
  );
}
