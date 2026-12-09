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
    "Fale com a Sapiens por WhatsApp, telefone, Instagram ou formulário. Av. Vinte e Oito de Março, 574, Campos dos Goytacazes.",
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
        eyebrow="Contato"
        title="Fale com a gente."
        intro="O jeito mais rápido é o WhatsApp. Se preferir, mande uma mensagem pelo formulário."
        crumbs={[{ label: "Contato", href: "/contato" }]}
      />
      <Section compactTop>
        <div className="grid gap-4 lg:grid-cols-[1fr_1.25fr]">
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 lg:content-start">
            {channels.map((c, i) => (
              <li key={c.label} data-reveal style={{ "--i": i } as CSSProperties}>
                <a
                  href={c.href}
                  {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="card spotlight lift group flex h-full items-start gap-4 p-5"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-control border border-line bg-sky-50 text-sky-600">
                    <c.icon className="size-5" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono text-xs uppercase tracking-wider text-ink-soft">{c.label}</span>
                    <span className="mt-1 block font-semibold text-navy-900">{c.value}</span>
                    <span className="block text-sm text-ink-soft">{c.note}</span>
                  </span>
                  <ArrowUpRight
                    className="size-4 shrink-0 text-ink-soft transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-sky-600"
                    aria-hidden
                  />
                </a>
              </li>
            ))}
          </ul>
          <div data-reveal style={{ "--i": 1 } as CSSProperties}>
            <ContactForm />
          </div>
        </div>

        <div data-reveal className="mt-4">
          <MapEmbed className="h-80 sm:h-96" />
        </div>
      </Section>
    </>
  );
}
