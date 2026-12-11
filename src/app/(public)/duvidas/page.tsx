import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { FaqList } from "@/components/FaqList";
import { FaqJsonLd } from "@/components/JsonLd";
import { Button } from "@/components/ui/Button";
import { PageHeader, Section } from "@/components/ui/Section";
import { faqs } from "@/config/faq";
import { whatsappLink } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Dúvidas frequentes",
  description:
    "Onde fica o Aprovação PISM, para quais provas o curso prepara, como fazer a matrícula e outras perguntas de quem está escolhendo um preparatório em Campos.",
  path: "/duvidas",
});

export default function DuvidasPage() {
  return (
    <>
      <FaqJsonLd />
      <PageHeader
        title="Perguntas de quem está escolhendo o curso."
        intro="Se a sua não estiver aqui, pergunte pelo WhatsApp. A gente responde."
        crumbs={[{ label: "Dúvidas frequentes", href: "/duvidas" }]}
      />
      <Section compactTop>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-8" data-reveal>
            <h2 className="sr-only">Perguntas frequentes</h2>
            <FaqList items={faqs} />
          </div>
          <aside className="card relative overflow-hidden p-7 sm:p-8 lg:sticky lg:top-28 lg:col-span-4 lg:self-start" data-reveal>
            <p className="relative text-eyebrow text-brand">Ainda com dúvida?</p>
            <p className="relative mt-3 font-display text-2xl font-bold leading-tight text-navy-900">Pergunte direto para a escola.</p>
            <p className="relative mt-3 text-ink-soft">Mande sua pergunta pelo WhatsApp. A gente responde.</p>
            <Button href={whatsappLink("Olá! Vim pelo site do Aprovação PISM e tenho uma dúvida.")} className="relative mt-7 w-full">
              <MessageCircle className="size-5" aria-hidden /> Perguntar no WhatsApp
            </Button>
          </aside>
        </div>
      </Section>
    </>
  );
}
