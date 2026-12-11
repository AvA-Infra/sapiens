import type { Metadata } from "next";
import { SignupForm } from "@/components/AuthForm";
import { PageHeader, Pending, Section } from "@/components/ui/Section";
import { redirect } from "next/navigation";
import { isDemoMode } from "@/lib/demo/mode";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Criar conta", robots: { index: false } };

export default function CadastrarPage() {
  // Na demonstração, a conta é criada dentro da matrícula (curso e plano → conta → pagamento).
  if (isDemoMode || !isSupabaseConfigured) redirect("/matricula");
  return (
    <>
      <PageHeader
        title="Criar conta"
        intro="O acesso às aulas é liberado pela escola depois da matrícula."
        crumbs={[{ label: "Criar conta", href: "/cadastrar" }]}
      />
      <Section compactTop>
        <div className="card max-w-lg p-6 sm:p-8">
          {!isSupabaseConfigured && (
            <div className="mb-6">
              <Pending>
                Cadastro desativado até o Supabase ser configurado no <code>.env.local</code>.
              </Pending>
            </div>
          )}
          <SignupForm />
        </div>
      </Section>
    </>
  );
}
