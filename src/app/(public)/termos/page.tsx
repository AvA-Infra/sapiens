import type { Metadata } from "next";
import { TermsContent } from "@/components/legal/TermsContent";
import { PageHeader, Section } from "@/components/ui/Section";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Termos de uso",
  description:
    "Termos de uso do site e da plataforma de aulas da Sapiens Biomédicas.",
  path: "/termos",
});

export default function TermosPage() {
  return (
    <>
      <PageHeader title="Termos de uso" crumbs={[{ label: "Termos de uso", href: "/termos" }]} />
      <Section compactTop>
        <TermsContent />
      </Section>
    </>
  );
}
