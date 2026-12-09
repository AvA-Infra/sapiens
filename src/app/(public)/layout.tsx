import { AssistantWidget } from "@/components/AssistantWidget";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { WhatsAppFab } from "@/components/WhatsAppFab";
import { GlassFilter } from "@/components/ui/liquid-glass-button";

/**
 * Site público (antes do login): barra fixa no topo e rodapé azul-marinho.
 * O `pt-[4.75rem]` deixa espaço para a barra (altura dela no topo da página).
 * A sidebar fica só nas áreas logadas, no grupo (app).
 */
export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-paper">
      <a
        href="#conteudo"
        className="sr-only z-[80] rounded-control bg-accent px-4 py-2.5 font-semibold text-accent-fg shadow-pop focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Pular para o conteúdo
      </a>
      {/* Filtro SVG do vidro líquido: uma única vez por página */}
      <GlassFilter />
      <Header />
      <main id="conteudo" tabIndex={-1} className="flex-1 pt-[4.75rem] outline-none">
        {children}
      </main>
      <Footer />
      <WhatsAppFab />
      {/* Assistente virtual (IA): só existe quando a chave da API está configurada no servidor. */}
      {process.env.ANTHROPIC_API_KEY ? <AssistantWidget /> : null}
      <CookieBanner />
    </div>
  );
}
