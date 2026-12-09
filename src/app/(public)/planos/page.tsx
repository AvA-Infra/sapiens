import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/ui/Section";
import PricingSection from "@/components/ui/pricing-section";

export const metadata: Metadata = {
  title: "Planos",
  description: "Planos da Sapiens Biomédicas: Mensal, Semestral e Anual Reta Final.",
  // Planos de EXEMPLO: fora do Google até a escola definir os reais (veja src/config/plans.ts).
  robots: { index: false, follow: false },
};

export default function PlanosPage() {
  return (
    <>
      <PageHeader
        eyebrow="Planos"
        title="Planos para cada fase da sua preparação."
        intro="Escolha o tempo que cabe na sua rotina. A matrícula e o pagamento, por enquanto, são combinados direto com a escola pelo WhatsApp."
        crumbs={[{ label: "Planos", href: "/planos" }]}
      />
      <Section compactTop>
        <PricingSection />
      </Section>
    </>
  );
}
