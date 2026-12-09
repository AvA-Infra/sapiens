import { ArrowRight, Home } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="relative isolate grid min-h-dvh flex-1 place-items-center overflow-hidden bg-paper px-4 text-center">
      <div aria-hidden className="bg-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]" />
      <div>
        <LogoMark float className="mx-auto h-24" />
        <p className="mt-8 text-eyebrow text-brand">Erro 404</p>
        <h1 className="mt-3 text-display text-navy-900 [font-size:clamp(3rem,9vw,6rem)]">Página não encontrada</h1>
        <p className="mx-auto mt-5 max-w-md text-lead text-ink-soft">O endereço pode ter mudado ou nunca ter existido.</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Button href="/" size="lg">
            <Home className="size-5" aria-hidden /> Voltar para o início
          </Button>
          <Button href="/quem-cursa-aprova" size="lg" variant="secondary" className="group">
            Ver aprovados <ArrowRight className="nudge size-5" aria-hidden />
          </Button>
        </div>
      </div>
    </main>
  );
}
