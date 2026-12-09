"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { BookOpen, ClipboardList, FlaskConical, Globe, LayoutDashboard, LogOut, Receipt, School, Users, type LucideIcon } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { cn } from "@/lib/cn";
import { demoSignOut } from "@/lib/demo/account";
import { useDemoUser } from "@/lib/demo/store";
import { SimPanel } from "../SimPanel";

type Item = { href: string; label: string; icon: LucideIcon; exact?: boolean };
const groups: { title: string; items: Item[] }[] = [
  {
    title: "Aluno",
    items: [
      { href: "/demo/aluno", label: "Meus cursos", icon: BookOpen, exact: true },
      { href: "/demo/aluno/pagamentos", label: "Pagamentos", icon: Receipt },
    ],
  },
  {
    title: "Administração",
    items: [
      { href: "/demo/admin", label: "Vendas", icon: LayoutDashboard, exact: true },
      { href: "/demo/admin/pedidos", label: "Pedidos", icon: ClipboardList },
      { href: "/demo/admin/alunos", label: "Alunos e matrículas", icon: Users },
    ],
  },
  { title: "Professor", items: [{ href: "/demo/professor", label: "Meus alunos", icon: School }] },
];

function NavItems({ pathname, compact = false }: { pathname: string; compact?: boolean }) {
  const active = (it: Item) => (it.exact ? pathname === it.href : pathname === it.href || pathname.startsWith(`${it.href}/`));
  const link = (it: Item) => {
    const on = active(it);
    return (
      <Link
        key={it.href}
        href={it.href}
        aria-current={on ? "page" : undefined}
        className={cn(
          "flex items-center gap-3 font-semibold transition-colors",
          compact ? "min-h-11 shrink-0 rounded-full px-4 text-sm" : "min-h-12 rounded-xl px-3",
          on ? "bg-navy-900 text-paper" : "text-ink hover:bg-tint hover:text-navy-900",
        )}
      >
        <it.icon className={cn("shrink-0", compact ? "size-4" : "size-5")} aria-hidden />
        <span className="truncate">{it.label}</span>
      </Link>
    );
  };
  if (compact) return <>{groups.flatMap((g) => g.items).map(link)}</>;
  return (
    <>
      {groups.map((g) => (
        <div key={g.title}>
          <p className="px-3 pb-1.5 text-xs font-bold uppercase tracking-[0.18em] text-ink-soft">{g.title}</p>
          <div className="space-y-1">{g.items.map(link)}</div>
        </div>
      ))}
    </>
  );
}

/** O endereço atual é lido dentro do Suspense (Cache Components); antes disso, os links aparecem sem destaque. */
function Nav({ compact = false }: { compact?: boolean }) {
  return (
    <Suspense fallback={<NavItems pathname="" compact={compact} />}>
      <ActiveNav compact={compact} />
    </Suspense>
  );
}
function ActiveNav({ compact }: { compact: boolean }) {
  return <NavItems pathname={usePathname()} compact={compact} />;
}

/** Áreas logadas da DEMONSTRAÇÃO (aluno, admin e professor), no mesmo desenho do painel real. */
export function DemoShell({ children }: { children: ReactNode }) {
  const { user } = useDemoUser();

  return (
    <div className="min-h-dvh bg-paper">
      <p className="flex items-center justify-center gap-2 bg-navy-900 px-4 py-2 text-center text-xs font-medium text-white lg:pl-64">
        <FlaskConical className="size-4 shrink-0 text-highlight" aria-hidden /> Ambiente de demonstração — os dados ficam só neste navegador
      </p>

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-line bg-paper lg:flex">
        <Link href="/" className="block px-5 pb-4 pt-5">
          <Logo size="sm" />
        </Link>
        <div className="mx-4 rounded-2xl bg-soft px-4 py-3">
          <p className="truncate font-semibold text-navy-900">{user?.nome ?? "Visitante"}</p>
          <p className="text-sm text-ink-soft">{user ? user.email : "Sem conta logada"}</p>
        </div>
        <nav aria-label="Áreas da demonstração" className="mt-5 flex-1 space-y-5 overflow-y-auto px-3">
          <Nav />
        </nav>
        <div className="space-y-1 border-t border-line p-3">
          <Link href="/" className="flex min-h-12 items-center gap-3 rounded-xl px-3 font-semibold text-ink hover:bg-tint hover:text-navy-900">
            <Globe className="size-5 shrink-0" aria-hidden /> Voltar ao site
          </Link>
          <div className="flex items-center gap-2">
            {user ? (
              <button
                type="button"
                onClick={demoSignOut}
                className="flex min-h-12 flex-1 items-center gap-3 rounded-xl px-3 font-semibold text-ink hover:bg-tint hover:text-navy-900"
              >
                <LogOut className="size-5 shrink-0" aria-hidden /> Sair
              </button>
            ) : (
              <span className="flex-1" />
            )}
            <ThemeToggle />
          </div>
        </div>
      </aside>

      <div className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur lg:hidden">
        <div className="flex h-14 items-center justify-between gap-3 px-4">
          <Link href="/" aria-label="Voltar ao site">
            <Logo size="sm" compact />
          </Link>
          {user ? (
            <button type="button" onClick={demoSignOut} className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold text-navy-900 hover:bg-tint">
              <LogOut className="size-4" aria-hidden /> Sair
            </button>
          ) : null}
        </div>
        <nav aria-label="Áreas da demonstração" className="flex gap-1.5 overflow-x-auto px-3 pb-2.5 [scrollbar-width:none]">
          <Nav compact />
        </nav>
      </div>

      <main id="conteudo" className="min-w-0 lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-10">{children}</div>
      </main>
      <SimPanel sidebar />
    </div>
  );
}
