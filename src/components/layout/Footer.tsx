import Link from "next/link";
import { ArrowUpRight, MapPin, MessageCircle, Phone, Star } from "lucide-react";
import { InstagramIcon } from "@/components/brand/InstagramIcon";
import { Logo } from "@/components/brand/Logo";
import { CookiePreferencesButton } from "@/components/layout/CookieBanner";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { footerNav } from "@/config/nav";
import { mapsLink, site, whatsappLink } from "@/config/site";

export function Footer() {
  const { address, contact } = site;
  const rating = site.googleRating.toFixed(1).replace(".", ",");
  const link = "group inline-flex min-h-10 items-center gap-1 text-ink-soft transition-colors hover:text-navy-900";
  const heading = "font-display text-base font-bold text-navy-900";
  const small = "inline-flex min-h-11 items-center transition-colors hover:text-navy-900";

  return (
    <footer className="tone-deep relative overflow-hidden">
      <div className="container-site grid grid-cols-2 gap-x-6 gap-y-12 pb-12 pt-16 sm:pt-20 lg:grid-cols-[1.3fr_0.6fr_0.6fr_0.6fr_1.1fr]">
        <div className="col-span-2 lg:col-span-1">
          <Logo size="md" />
          <p className="mt-6 max-w-xs text-ink-soft">
            Curso preparatório de Biomédicas, com videoaulas e exercícios corrigidos na hora. Desde Campos dos Goytacazes para o Brasil.
          </p>
          <p className="mt-5 inline-flex items-center gap-2 rounded-[12px] glass px-3 py-1.5 text-sm text-ink">
            <Star className="size-4 fill-current text-highlight" aria-hidden />
            Nota {rating} no Google
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button href={whatsappLink()} size="sm">
              <MessageCircle className="size-4" aria-hidden /> Falar no WhatsApp
            </Button>
            <Button href={contact.instagram} size="sm" variant="secondary">
              <InstagramIcon className="size-4" /> Instagram
            </Button>
          </div>
        </div>

        {footerNav.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className={heading}>{group.title}</h2>
            <ul className="mt-4 space-y-0.5">
              {group.links.map((i) => (
                <li key={i.href}>
                  <Link href={i.href} prefetch={i.href === "/aluno" ? false : undefined} className={link}>
                    <span className="link-underline">{i.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="col-span-2 lg:col-span-1">
          <h2 className={heading}>Fale com a gente</h2>
          <ul className="mt-4 space-y-4">
            <li>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="group flex gap-3 text-ink-soft hover:text-navy-900">
                <MessageCircle className="mt-1 size-4 shrink-0 text-highlight" aria-hidden />
                <span>
                  <span className="block text-sm text-on-deep-soft">WhatsApp</span>
                  <span className="text-[0.95rem] tabular-nums text-ink">{contact.phoneDisplay}</span>
                </span>
              </a>
            </li>
            <li>
              <a href={`tel:+${contact.whatsappNumber}`} className="group flex gap-3 text-ink-soft hover:text-navy-900">
                <Phone className="mt-1 size-4 shrink-0 text-highlight" aria-hidden />
                <span>
                  <span className="block text-sm text-on-deep-soft">Telefone</span>
                  <span className="text-[0.95rem] tabular-nums text-ink">{contact.phoneDisplay}</span>
                </span>
              </a>
            </li>
            <li>
              <a href={mapsLink()} target="_blank" rel="noopener noreferrer" className="group flex gap-3 text-ink-soft hover:text-navy-900">
                <MapPin className="mt-1 size-4 shrink-0 text-highlight" aria-hidden />
                <span>
                  <span className="block text-sm text-on-deep-soft">{address.reference}</span>
                  <span className="text-ink">
                    {address.street}, {address.district}
                    <br />
                    {address.city} - {address.state}, {address.zip}
                  </span>
                  <span className="mt-1 flex items-center gap-1 text-sm font-semibold text-brand">
                    Como chegar <ArrowUpRight className="size-3.5" aria-hidden />
                  </span>
                </span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Assinatura tipográfica: o nome em tamanho de cartaz, quase transparente */}
      <div aria-hidden className="pointer-events-none select-none overflow-hidden">
        <p className="container-site -mb-[0.22em] font-display text-[clamp(3rem,13.2vw,12.25rem)] font-extrabold uppercase leading-none tracking-[-0.02em] text-white/[0.05]">
          Sapiens
        </p>
      </div>

      <div className="border-t border-line">
        {/* pb extra no celular: o botão flutuante do WhatsApp não cobre os links */}
        <div className="container-site flex flex-wrap items-center justify-between gap-x-6 gap-y-1 pb-24 pt-4 text-sm text-ink-soft sm:pb-4">
          <p>© {site.copyrightYear} SAPIENS</p>
          <p className="flex flex-wrap gap-x-5">
            <Link href="/privacidade" className={small}>
              Privacidade
            </Link>
            <Link href="/termos" className={small}>
              Termos
            </Link>
            <Link href="/creditos" className={small}>
              Créditos das imagens
            </Link>
            <CookiePreferencesButton className={small} />
          </p>
          {/* Tema claro/escuro: no desktop também fica no menu do topo. */}
          <ThemeToggle withLabel className="mt-3 w-full sm:mt-0 sm:w-auto" />
        </div>
      </div>
    </footer>
  );
}
