import Link from "next/link";
import { ArrowLeft, FlaskConical } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { SimPanel } from "@/components/demo/SimPanel";
import { site } from "@/config/site";
import { isDemoMode } from "@/lib/demo/mode";

/** Checkout limpo: sem a navbar do site, só o logo e "Voltar ao site", para não distrair na hora de pagar. */
export const metadata = { robots: { index: false, follow: false } };

export default function CheckoutLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-soft">
      {isDemoMode && (
        <p className="flex items-center justify-center gap-2 bg-navy-900 px-4 py-2 text-center text-xs font-medium text-white sm:text-sm">
          <FlaskConical className="size-4 shrink-0 text-highlight" aria-hidden />
          Ambiente de demonstração — nenhum pagamento real é processado
        </p>
      )}
      <header className="border-b border-line bg-paper">
        <div className="container-site flex h-16 items-center justify-between gap-4">
          <Link href="/" aria-label="SAPIENS Biomédicas, página inicial" className="rounded-full">
            <Logo size="sm" />
          </Link>
          <Link href="/cursos" className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold text-navy-900 hover:bg-tint">
            <ArrowLeft className="size-4" aria-hidden /> Voltar ao site
          </Link>
        </div>
      </header>
      <main id="conteudo" className="flex-1 pb-16 sm:pb-20">
        {children}
      </main>
      <footer className="border-t border-line bg-paper">
        <div className="container-site flex flex-wrap items-center justify-between gap-3 py-5 text-sm text-ink-soft">
          <p>© {site.copyrightYear} SAPIENS Biomédicas</p>
          <nav aria-label="Links legais" className="flex gap-4">
            <Link href="/termos" className="hover:text-navy-900">Termos</Link>
            <Link href="/privacidade" className="hover:text-navy-900">Privacidade</Link>
          </nav>
        </div>
      </footer>
      <SimPanel />
    </div>
  );
}
