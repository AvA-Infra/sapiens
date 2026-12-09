import { DemoShell } from "@/components/demo/areas/DemoShell";

/** Áreas de DEMONSTRAÇÃO (aluno, admin e professor), separadas das áreas reais (/aluno e /admin, com login do Supabase). */
export const metadata = { robots: { index: false, follow: false } };

export default function DemoLayout({ children }: LayoutProps<"/">) {
  return <DemoShell>{children}</DemoShell>;
}
