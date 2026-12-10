import type { Metadata } from "next";
import { StudentShell } from "@/components/student/StudentShell";

export const metadata: Metadata = {
  title: { default: "Área do aluno", template: "%s · Área do aluno · SAPIENS" },
  robots: { index: false, follow: false },
};

/**
 * Área do aluno (Parte 2). Só entra quem está logado e com matrícula ativa: o proxy (src/proxy.ts) confere
 * antes de a página carregar e o StudentShell confere de novo no navegador.
 */
export default function AlunoLayout({ children }: LayoutProps<"/aluno">) {
  return <StudentShell>{children}</StudentShell>;
}
