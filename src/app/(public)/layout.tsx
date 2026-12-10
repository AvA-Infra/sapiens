import { Suspense } from "react";
import { AssistantWidget } from "@/components/AssistantWidget";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { RouteCurtain } from "@/components/intro/RouteCurtain";
import { WhatsAppFab } from "@/components/WhatsAppFab";

/**
 * Site público (Parte 1, sem login): menu fixo com seletor de curso, cortina de transição entre páginas
 * e rodapé. O `pt` reserva a altura do menu (--nav-h: 56px no celular, 64px no desktop).
 * A área do aluno tem a própria moldura, no grupo (aluno).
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
      {/* Menu e cortina leem o endereço atual: em rotas dinâmicas isso só existe na hora do pedido. */}
      <Suspense fallback={<div aria-hidden className="fixed inset-x-0 top-0 z-50 h-[var(--nav-h)]" />}>
        <Header />
        {/* Cortina de transição (núcleo da entrada que cresce e vira a página do curso). */}
        <RouteCurtain />
      </Suspense>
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
