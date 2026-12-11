"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, ChevronDown, LogIn, Menu, MessageCircle, UserRound, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Button } from "@/components/ui/Button";
import { courseLabel, courses, getCourse, type CourseId } from "@/config/courses";
import { whatsappLink } from "@/config/site";
import { cn } from "@/lib/cn";
import { enrollHref } from "@/lib/school/catalog";
import { chooseCourse, courseFromPath, useChosenCourse } from "@/lib/school/choice";
import { currentEnrollment, useSchool } from "@/lib/school/store";
import { firstName } from "@/lib/demo/store";

/** Links fixos do menu (os cursos ficam no seletor). */
const links = [
  { href: "/quem-cursa-aprova", label: "Aprovados" },
  { href: "/blog", label: "Blog" },
  { href: "/sobre", label: "Sobre" },
  { href: "/contato", label: "Contato" },
];

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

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

/** Bolinha com a cor do curso (data-course define a cor). */
function Dot({ id, className }: { id: CourseId; className?: string }) {
  return <span data-course={id} aria-hidden className={cn("inline-block size-2.5 shrink-0 rounded-full bg-primary", className)} />;
}

/**
 * Seletor de curso, sempre visível no menu. Mostra o curso escolhido com a cor dele;
 * ao escolher outro, guarda a escolha e abre a página do curso.
 */
function CourseSelect({ current }: { current: CourseId | null }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();
  const router = useRouter();
  const course = getCourse(current);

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
    <div ref={ref} className="relative" data-course={current ?? undefined}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "btn glass flex h-10 items-center gap-2.5 rounded-[12px] px-4 text-[0.95rem] font-semibold text-navy-900 hover:text-primary",
        )}
      >
        {course ? <Dot id={course.id} /> : null}
        <span>{course ? courseLabel(course) : "Escolha o curso"}</span>
        <ChevronDown className={cn("size-4 transition-transform duration-300", open && "rotate-180")} aria-hidden />
      </button>
      <div
        id={listId}
        hidden={!open}
        className="glass glass-strong absolute left-1/2 top-[calc(100%+0.75rem)] w-[23rem] -translate-x-1/2 rounded-[20px] p-2"
      >
        <ul>
          {courses.map((c) => (
            <li key={c.id} data-course={c.id}>
              <Link
                href={`/${c.id}`}
                onClick={() => {
                  chooseCourse(c.id);
                  setOpen(false);
                  router.prefetch(`/${c.id}`);
                }}
                aria-current={c.id === current ? "true" : undefined}
                className="group flex items-start gap-3 rounded-xl px-3 py-3 hover:bg-tint"
              >
                <Dot id={c.id} className="mt-2" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between font-display text-lg font-bold text-navy-900 group-hover:text-primary">
                    {courseLabel(c)}
                    <ArrowUpRight className="nudge size-4 text-ink-soft" aria-hidden />
                  </span>
                  {c.brandPending ? <span className="block text-xs font-semibold text-ink-soft">Nome do curso a definir</span> : null}
                  <span className="block text-sm text-ink-soft">{c.promise}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function AccountAction({ compact = false }: { compact?: boolean }) {
  const { ready, user, data } = useSchool();
  const active = user ? currentEnrollment(data)?.status === "ativa" : false;
  if (ready && user) {
    return (
      <Button href={active ? "/aluno" : "/matricula"} variant="ghost" size="sm" className="whitespace-nowrap px-4">
        <UserRound className="size-4 text-primary" aria-hidden />
        <span className={cn(compact && "max-sm:sr-only")}>{active ? "Área do aluno" : firstName(user.nome)}</span>
      </Button>
    );
  }
  return (
    <Button href="/entrar" variant="ghost" size="sm" className="whitespace-nowrap px-4">
      <LogIn className="size-4" aria-hidden />
      <span className={cn(compact && "max-sm:sr-only")}>Entrar</span>
    </Button>
  );
}

/**
 * Menu do site público.
 * Fixo, 56px no celular e 64px no desktop. No topo é transparente; ao rolar ganha fundo com desfoque e um fio.
 * Desktop: logo, seletor de curso (na cor do curso), links com o ativo destacado, Entrar e "Matricule-se".
 * Celular: logo, curso escolhido e o botão que abre o menu em tela cheia (animado, fecha com Esc).
 */
export function Header() {
  const pathname = usePathname() ?? "";
  const scrolled = useScrolled();
  const chosen = useChosenCourse();
  const current = courseFromPath(pathname) ?? chosen;
  const [open, setOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const course = getCourse(current);
  const enrollTo = course ? enrollHref(course) : "/matricula";

  // Fecha o menu ao trocar de página (ajuste de estado durante o render, sem efeito).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }
  // Trava a rolagem do fundo enquanto o menu está aberto.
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
    <header
      className="fixed inset-x-0 top-0 z-50"
      style={{ viewTransitionName: "site-header" }}
      data-course={current ?? undefined}
    >
      <div
        className={cn(
          "nav-shell glass",
          open && "!bg-paper",
        )}
        data-scrolled={scrolled || open}
        style={{ borderRadius: 0 }}
      >
        <div className="mx-auto flex h-[var(--nav-h)] max-w-[90rem] items-center gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="SAPIENS, página inicial" className="shrink-0 rounded-full">
            <Logo size="sm" priority tag="Curso de Biomédicas" className="[&_.logo-word_span:first-child]:text-[1.2rem]" />
          </Link>

          <nav aria-label="Principal" className="ml-6 hidden flex-1 items-center gap-1 lg:flex">
            <CourseSelect current={current} />
            <ul className="ml-3 flex items-center">
              {links.map((l) => {
                const on = isActive(pathname, l.href);
                return (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      aria-current={on ? "page" : undefined}
                      className={cn(
                        "relative flex h-10 items-center rounded-full px-3.5 text-[0.95rem] font-semibold transition-colors",
                        on ? "text-navy-900" : "text-ink-soft hover:text-navy-900",
                      )}
                    >
                      {l.label}
                      <span
                        aria-hidden
                        className={cn(
                          "absolute inset-x-3.5 -bottom-0.5 h-0.5 origin-left rounded-full bg-primary transition-transform duration-300",
                          on ? "scale-x-100" : "scale-x-0",
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="ml-auto hidden items-center gap-2 lg:flex">
            <ThemeToggle className="max-xl:hidden" />
            <AccountAction />
            <Button href={enrollTo} size="sm" className="whitespace-nowrap">
              Matricule-se
            </Button>
          </div>

          {/* Celular */}
          <div className="ml-auto flex items-center gap-1.5 lg:hidden">
            {course ? (
              <Link
                href={`/${course.id}`}
                className="glass flex h-10 items-center gap-2 rounded-[12px] px-3 text-sm font-semibold text-navy-900 max-[359px]:hidden"
              >
                <Dot id={course.id} /> {course.short}
              </Link>
            ) : null}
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

      {/* Menu em tela cheia (celular e tablet) */}
      <div
        id="menu-celular"
        ref={sheetRef}
        data-open={open}
        hidden={!open}
        className="menu-sheet fixed inset-x-0 bottom-0 top-[var(--nav-h)] overflow-y-auto bg-paper px-4 pb-10 pt-6 sm:px-6 lg:hidden"
      >
        <p className="menu-item text-sm font-semibold text-ink-soft" style={{ "--i": 0 } as CSSProperties}>
          Cursos
        </p>
        <ul className="mt-3 grid gap-2">
          {courses.map((c, i) => (
            <li key={c.id} data-course={c.id} className="menu-item" style={{ "--i": i + 1 } as CSSProperties}>
              <Link
                href={`/${c.id}`}
                onClick={() => chooseCourse(c.id)}
                aria-current={c.id === current ? "true" : undefined}
                className={cn(
                  "flex items-center gap-4 rounded-2xl px-4 py-4",
                  c.id === current ? "bg-primary text-on-primary" : "bg-surface text-navy-900",
                )}
              >
                <span className={cn("size-3 rounded-full", c.id === current ? "bg-on-primary" : "bg-primary")} aria-hidden />
                <span className="flex-1">
                  <span className="block font-display text-2xl font-bold">{courseLabel(c)}</span>
                  {c.brandPending ? <span className={cn("block text-xs font-semibold", c.id === current ? "text-on-primary/80" : "text-ink-soft")}>Nome do curso a definir</span> : null}
                  <span className={cn("block text-sm", c.id === current ? "text-on-primary/80" : "text-ink-soft")}>{c.promise}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <ul className="mt-8 grid">
          {[{ href: "/", label: "Início" }, ...links].map((l, i) => {
            const on = l.href === "/" ? pathname === "/" : isActive(pathname, l.href);
            return (
              <li key={l.href} className="menu-item" style={{ "--i": i + 4 } as CSSProperties}>
                <Link
                  href={l.href}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "flex min-h-14 items-center justify-between border-b border-line font-display text-3xl font-bold",
                    on ? "text-primary" : "text-navy-900",
                  )}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="menu-item mt-8 grid gap-3 sm:grid-cols-2" style={{ "--i": 10 } as CSSProperties}>
          <Button href={enrollTo} size="lg">
            Quero me matricular
          </Button>
          <Button href="/entrar" variant="secondary" size="lg">
            <LogIn className="size-5" aria-hidden /> Já sou aluno
          </Button>
          <Button href={whatsappLink(course?.whatsapp)} variant="ghost" size="lg" className="sm:col-span-2">
            <MessageCircle className="size-5" aria-hidden /> Falar no WhatsApp
          </Button>
        </div>
      </div>
    </header>
  );
}
