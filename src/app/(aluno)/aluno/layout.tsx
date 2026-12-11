import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import "katex/dist/katex.min.css";
import { AppShell, type NavGroup, type NavItem } from "@/components/app/AppShell";
import { whatsappMessages } from "@/config/brand";
import { whatsappLink } from "@/config/site";
import { getStudent, getUnreadCount, getUpcomingLives } from "@/lib/pism/aluno";

export const metadata: Metadata = {
  title: { default: "Área do aluno", template: "%s · Aprovação PISM" },
  robots: { index: false, follow: false },
};

async function StudentFrame({ children }: { children: ReactNode }) {
  const { user, turma, diasRestantes } = await getStudent();
  const [unread, { now }] = await Promise.all([getUnreadCount(user.id), getUpcomingLives(1)]);

  const main: NavItem[] = [
    { href: "/aluno", label: "Início", icon: "home", exact: true },
    { href: "/aluno/aulas", label: "Aulas", icon: "aulas" },
    { href: "/aluno/questoes", label: "Questões", icon: "questoes" },
    { href: "/aluno/simulados", label: "Simulados", icon: "simulados" },
  ];
  const groups: NavGroup[] = [
    { items: [main[0], main[1], { href: "/aluno/ao-vivo", label: "Ao vivo", icon: "live", live: Boolean(now) }, main[2], main[3]] },
    {
      title: "Organização",
      items: [
        { href: "/aluno/plano", label: "Plano de estudos", icon: "plano" },
        { href: "/aluno/agenda", label: "Agenda", icon: "agenda" },
        { href: "/aluno/avisos", label: "Avisos", icon: "avisos" },
      ],
    },
    {
      title: "Você",
      items: [
        { href: "/aluno/desempenho", label: "Desempenho", icon: "desempenho" },
        { href: "/aluno/perfil", label: "Perfil", icon: "perfil" },
      ],
    },
  ];

  const banner = now ? (
    <Link
      href={`/aluno/ao-vivo/${now.id}`}
      className="flex items-center justify-center gap-3 bg-red-600 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-red-700"
    >
      <span className="relative flex size-2.5">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-white/70 motion-reduce:hidden" />
        <span className="relative inline-flex size-2.5 rounded-full bg-white" />
      </span>
      AO VIVO AGORA: {now.titulo} <span className="underline underline-offset-2">Entrar</span>
    </Link>
  ) : diasRestantes != null && diasRestantes <= 7 ? (
    <a
      href={whatsappLink(whatsappMessages.vencendo(user.nome))}
      target="_blank"
      rel="noopener noreferrer"
      className="block bg-amber-100 px-4 py-2.5 text-center text-sm font-semibold text-amber-950 hover:bg-amber-200 dark:bg-amber-950/60 dark:text-amber-100"
    >
      Seu acesso vence {diasRestantes <= 0 ? "hoje" : `em ${diasRestantes} ${diasRestantes === 1 ? "dia" : "dias"}`}. Renovar pelo WhatsApp
    </a>
  ) : null;

  return (
    <AppShell
      groups={groups}
      bottom={main}
      user={{ nome: user.nome, papel: turma?.nome ?? "Aluno" }}
      unread={unread}
      notificationsHref="/aluno/notificacoes"
      banner={banner}
    >
      {children}
    </AppShell>
  );
}

function ShellSkeleton() {
  return (
    <div className="min-h-dvh lg:pl-72" aria-busy="true" aria-label="Carregando">
      <div className="fixed inset-y-0 left-0 hidden w-72 border-r border-line bg-surface lg:block" />
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-10 lg:px-10">
        <div className="skeleton h-10 w-64" />
        <div className="skeleton h-40" />
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="skeleton h-32" />
          <div className="skeleton h-32" />
          <div className="skeleton h-32" />
        </div>
      </div>
    </div>
  );
}

/**
 * Área do aluno. O proxy (src/proxy.ts) já conferiu login, sessão única, bloqueio e validade do acesso;
 * getStudent confere o papel de novo no servidor. Tudo que lê a sessão fica dentro do Suspense.
 */
export default function AlunoLayout({ children }: LayoutProps<"/aluno">) {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <StudentFrame>{children}</StudentFrame>
    </Suspense>
  );
}
