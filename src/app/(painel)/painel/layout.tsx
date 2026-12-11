import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import { Suspense, type ReactNode } from "react";
import { AppShell, type NavGroup } from "@/components/app/AppShell";
import { requireStaff } from "@/lib/auth";
import { getUnreadCount } from "@/lib/pism/aluno";
import { getPendencias } from "@/lib/pism/painel";

export const metadata: Metadata = {
  title: { default: "Painel", template: "%s · Painel · Aprovação PISM" },
  robots: { index: false, follow: false },
};

async function PanelFrame({ children }: { children: ReactNode }) {
  const user = await requireStaff();
  const [p, unread] = await Promise.all([getPendencias(), getUnreadCount(user.id)]);
  const admin = user.role === "admin";
  const groups: NavGroup[] = [
    { items: [{ href: "/painel", label: "Visão geral", icon: "painel", exact: true }] },
    ...(admin
      ? [
          {
            title: "Escola",
            items: [
              { href: "/painel/alunos", label: "Alunos e tokens", icon: "alunos" as const },
              { href: "/painel/turmas", label: "Turmas", icon: "turmas" as const },
              { href: "/painel/professores", label: "Professores", icon: "perfil" as const },
            ],
          },
        ]
      : []),
    {
      title: "Conteúdo",
      items: [
        { href: "/painel/aulas", label: "Aulas", icon: "aulas" },
        { href: "/painel/questoes", label: "Questões", icon: "questoes" },
        { href: "/painel/simulados", label: "Simulados", icon: "simulados" },
        { href: "/painel/correcoes", label: "Correções", icon: "correcoes", badge: p.correcoes },
        { href: "/painel/lives", label: "Lives", icon: "live" },
        { href: "/painel/agenda", label: "Agenda", icon: "agenda" },
      ],
    },
    {
      title: "Turma",
      items: [
        { href: "/painel/duvidas", label: "Dúvidas", icon: "duvidas", badge: p.duvidas },
        { href: "/painel/avisos", label: "Avisos", icon: "avisos" },
        { href: "/painel/desempenho", label: "Desempenho", icon: "desempenho" },
      ],
    },
    ...(admin
      ? [
          {
            title: "Gestão",
            items: [
              { href: "/painel/relatorios", label: "Relatórios", icon: "ajuda" as const },
              { href: "/painel/configuracoes", label: "Configurações", icon: "config" as const },
              { href: "/painel/auditoria", label: "Auditoria", icon: "auditoria" as const },
            ],
          },
        ]
      : []),
  ];
  return (
    <AppShell groups={groups} user={{ nome: user.nome, papel: admin ? "Administração" : "Professor(a)" }} unread={unread} notificationsHref="/painel/notificacoes">
      {children}
    </AppShell>
  );
}

/** Painel do professor e do admin. Cada página confere o papel de novo (requireStaff / requireAdmin). */
export default function PainelLayout({ children }: LayoutProps<"/painel">) {
  return (
    <Suspense fallback={<div className="min-h-dvh lg:pl-72" aria-busy="true"><div className="mx-auto max-w-6xl space-y-4 px-4 py-10 lg:px-10"><div className="skeleton h-10 w-64" /><div className="skeleton h-64" /></div></div>}>
      <PanelFrame>{children}</PanelFrame>
    </Suspense>
  );
}
