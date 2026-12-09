import { AssistantWidget } from "@/components/AssistantWidget";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { RouteCurtain } from "@/components/intro/RouteCurtain";
import { WhatsAppFab } from "@/components/WhatsAppFab";

/**
 * Site público (antes do login): navbar fixa (no celular, header fino + dock embaixo) e rodapé marinho.
 * O `pt` reserva a altura da navbar no topo (constante: encolher a barra não move o conteúdo)
 * e o `pb-[var(--dock)]` reserva a do dock no celular.
 * A sidebar fica só nas áreas logadas, no grupo (app).
 */
export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      <a
        href="#conteudo"
        className="sr-only z-[80] rounded-control bg-primary px-4 py-2.5 font-semibold text-on-primary shadow-pop focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Pular para o conteúdo
      </a>
      <Header />
      {/* Cortina de transição (núcleo da entrada que cresce e vira a página do curso). */}
      <RouteCurtain />
      <main id="conteudo" tabIndex={-1} className="flex-1 pt-[var(--nav-h)] outline-none">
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
