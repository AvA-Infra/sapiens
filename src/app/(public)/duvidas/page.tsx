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
    "Onde fica a Sapiens, para quais provas o curso prepara, como fazer a matrícula e outras perguntas de quem está escolhendo um preparatório em Campos.",
  path: "/duvidas",
});

export default function DuvidasPage() {
  return (
    <>
      <FaqJsonLd />
      <PageHeader
        eyebrow="Dúvidas"
        title="Perguntas de quem está escolhendo o curso."
        intro="Se a sua não estiver aqui, pergunte pelo WhatsApp. A gente responde."
        crumbs={[{ label: "Dúvidas frequentes", href: "/duvidas" }]}
      />
      <Section compactTop>
        <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-12">
          <div data-reveal>
            <h2 className="sr-only">Perguntas frequentes</h2>
            <FaqList items={faqs} />
          </div>
          <aside className="card relative overflow-hidden p-7 sm:p-8 lg:sticky lg:top-28 lg:self-start" data-reveal>
            <div aria-hidden className="glow absolute -right-24 -top-24 h-64 w-80 opacity-60" />
            <p className="relative text-eyebrow text-sky-600">Ainda com dúvida?</p>
            <p className="relative mt-3 font-display text-4xl font-bold leading-none text-navy-900">Pergunte direto para a escola.</p>
            <p className="relative mt-3 text-ink-soft">Mande sua pergunta pelo WhatsApp. A gente responde.</p>
            <Button href={whatsappLink("Olá! Vim pelo site da Sapiens e tenho uma dúvida.")} className="relative mt-7 w-full">
              <MessageCircle className="size-5" aria-hidden /> Perguntar no WhatsApp
            </Button>
          </aside>
        </div>
      </Section>
    </>
  );
}
