import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { ArrowUpRight, MapPin, MessageCircle, Phone } from "lucide-react";
import { InstagramIcon } from "@/components/brand/InstagramIcon";
import { ContactForm } from "@/components/ContactForm";
import { MapEmbed } from "@/components/MapEmbed";
import { PageHeader, Section } from "@/components/ui/Section";
import { mapsLink, site, whatsappLink } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contato e localização",
  description:
    "Fale com o Aprovação PISM por WhatsApp, telefone, Instagram ou formulário. Av. Vinte e Oito de Março, 574, Campos dos Goytacazes.",
  path: "/contato",
});

export default function ContatoPage() {
  const { address, contact } = site;

  const channels = [
    { href: whatsappLink(), icon: MessageCircle, label: "WhatsApp", value: contact.phoneDisplay, note: "O jeito mais rápido", external: true },
    { href: `tel:+${contact.whatsappNumber}`, icon: Phone, label: "Telefone", value: contact.phoneDisplay, note: "Ligar agora", external: false },
    { href: contact.instagram, icon: InstagramIcon, label: "Instagram", value: "@sapiensvestibulares", note: "Aprovações e novidades", external: true },
    {
      href: mapsLink(),
      icon: MapPin,
      label: address.reference,
      value: `${address.street}, ${address.district}`,
      note: `${address.city} - ${address.state}, ${address.zip}`,
      external: true,
    },
  ];

  return (
    <>
      <PageHeader
        title="Fale com a gente."
        intro="O jeito mais rápido é o WhatsApp. Se preferir, mande uma mensagem pelo formulário."
        crumbs={[{ label: "Contato", href: "/contato" }]}
      />
      <Section compactTop>
        {/* Canais em lista (5 colunas) e formulário (6 colunas), no grid de 12. */}
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-10">
          <ul className="divide-y divide-line border-y border-line lg:col-span-5 lg:self-start">
            {channels.map((c, i) => (
              <li key={c.label} data-reveal style={{ "--i": i } as CSSProperties}>
                <a
                  href={c.href}
                  {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex items-start gap-4 py-5"
                >
                  <c.icon className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold uppercase tracking-[0.08em] text-ink-soft">{c.label}</span>
                    <span className="mt-1 block font-semibold text-navy-900 transition-colors group-hover:text-brand">{c.value}</span>
                    <span className="block text-sm text-ink-soft">{c.note}</span>
                  </span>
                  <ArrowUpRight
                    className="size-4 shrink-0 text-ink-soft transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand"
                    aria-hidden
                  />
                </a>
              </li>
            ))}
          </ul>
          <div className="lg:col-span-7 xl:col-span-6 xl:col-start-7" data-reveal style={{ "--i": 1 } as CSSProperties}>
            <ContactForm />
          </div>
        </div>

        <div data-reveal className="mt-12">
          <MapEmbed className="h-80 sm:h-96" />
        </div>
      </Section>
    </>
  );
}
