"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { ArrowUpRight, BarChart3, LayoutDashboard, LibraryBig, LogOut, UserRound } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/cn";
import { firstName } from "@/lib/demo/store";
import { chooseCourse } from "@/lib/school/choice";
import { courseLabel } from "@/config/courses";
import { signOutDemo } from "@/lib/school/store";
import { useStudent } from "./useStudent";

const NAV = [
  { href: "/aluno", label: "Painel", icon: LayoutDashboard },
  { href: "/aluno/aulas", label: "Aulas", icon: LibraryBig },
  { href: "/aluno/progresso", label: "Progresso", icon: BarChart3 },
  { href: "/aluno/perfil", label: "Perfil", icon: UserRound },
] as const;

const isActive = (path: string, href: string) =>
  href === "/aluno" ? path === "/aluno" : path === href || path.startsWith(`${href}/`) || (href === "/aluno/aulas" && path.startsWith("/aluno/aula/"));

function Loading() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-8" aria-label="Carregando a sua área">
      <div className="skeleton h-10 w-64" />
      <div className="skeleton h-56" />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="skeleton h-40" />
        <div className="skeleton h-40" />
        <div className="skeleton h-40" />
      </div>
    </div>
  );
}

/**
 * Moldura da área do aluno. O proxy (src/proxy.ts) já barra quem não entrou ou não pagou; aqui fica a
 * segunda checagem, no navegador, que também cobre a troca de conta sem recarregar a página.
 */
export function StudentShell({ children }: { children: ReactNode }) {
  const path = usePathname() ?? "/aluno";
  const router = useRouter();
  const { ready, user, enrollment, course, active } = useStudent();

  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace(`/entrar?next=${encodeURIComponent(path)}`);
    else if (!active) router.replace(enrollment ? `/matricula?curso=${enrollment.course}&plano=${enrollment.plan}` : "/matricula");
  }, [ready, user, active, enrollment, path, router]);

  useEffect(() => {
    if (course) chooseCourse(course.id);
  }, [course]);

  const ok = ready && user && active && course;

  function exit() {
    signOutDemo();
    router.push("/");
  }

  return (
    <div data-course={course?.id} className="min-h-dvh">
      <a
        href="#conteudo"
        className="sr-only z-[80] rounded-full bg-primary px-4 py-2.5 font-semibold text-on-primary focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Pular para o conteúdo
      </a>

      {/* Lateral (desktop) */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-line bg-soft/80 backdrop-blur-xl lg:flex">
        <div className="px-6 pt-6">
          <Link href="/aluno" aria-label="Painel do aluno" className="inline-block">
            <Logo tag={course ? course.name : "Área do aluno"} />
          </Link>
        </div>
        {ok && (
          <div className={cn("mx-4 mt-6 overflow-hidden rounded-2xl border border-line p-4", `tex-${course.id}`)}>
            <p className="flex items-center gap-2 text-xs font-semibold text-course">
              <span aria-hidden className="size-2 rounded-full bg-course" /> Matrícula ativa
            </p>
            <p className="mt-1 font-display text-lg font-bold text-ink">{courseLabel(course)}</p>
          </div>
        )}
        <nav aria-label="Área do aluno" className="mt-6 flex-1 px-3">
          <ul className="space-y-1">
            {NAV.map((n) => {
              const on = isActive(path, n.href);
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={on ? "page" : undefined}
                    className={cn(
                      "relative flex min-h-12 items-center gap-3 rounded-xl px-4 font-semibold transition-colors",
                      on ? "bg-surface-2 text-ink" : "text-ink-soft hover:bg-surface hover:text-ink",
                    )}
                  >
                    {on && <span aria-hidden className="absolute inset-y-3 left-0 w-1 rounded-full bg-course" />}
                    <n.icon className={cn("size-5", on && "text-course")} aria-hidden />
                    {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="space-y-1 border-t border-line p-3">
          <Link href={course ? `/${course.id}` : "/"} className="flex min-h-12 items-center gap-3 rounded-xl px-4 text-sm font-semibold text-ink-soft hover:bg-surface hover:text-ink">
            <ArrowUpRight className="size-5" aria-hidden /> Ver o site
          </Link>
          <button type="button" onClick={exit} className="flex min-h-12 w-full items-center gap-3 rounded-xl px-4 text-sm font-semibold text-ink-soft hover:bg-surface hover:text-ink">
            <LogOut className="size-5" aria-hidden /> Sair{user ? ` (${firstName(user.nome)})` : ""}
          </button>
        </div>
      </aside>

      {/* Topo (celular e tablet) */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-paper/85 px-4 backdrop-blur-xl lg:hidden">
        <Link href="/aluno" aria-label="Painel do aluno">
          <Logo tag={course ? course.name : "Área do aluno"} />
        </Link>
        <button type="button" onClick={exit} className="btn inline-flex h-10 items-center gap-2 rounded-[12px] px-3 text-sm font-semibold text-ink-soft hover:text-ink">
          <LogOut className="size-4" aria-hidden /> Sair
        </button>
      </header>

      <main id="conteudo" tabIndex={-1} className="min-w-0 pb-24 outline-none lg:pb-0 lg:pl-64">
        {!ok && <Loading />}
        <div hidden={!ok}>{children}</div>
      </main>

      {/* Abas (celular e tablet) */}
      <nav aria-label="Área do aluno" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        <ul className="mx-auto grid max-w-lg grid-cols-4">
          {NAV.map((n) => {
            const on = isActive(path, n.href);
            return (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={on ? "page" : undefined}
                  className={cn("btn-press flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold", on ? "text-course" : "text-ink-soft")}
                >
                  <n.icon className="size-5" aria-hidden />
                  {n.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
