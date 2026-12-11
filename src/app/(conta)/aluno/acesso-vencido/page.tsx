import type { Metadata } from "next";
import { Suspense } from "react";
import { CalendarClock, MessageCircle } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { whatsappMessages } from "@/config/brand";
import { whatsappLink } from "@/config/site";
import { requireRole } from "@/lib/auth";
import { signOut } from "@/lib/auth-actions";
import { fmtDate } from "@/lib/pism/aluno";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Acesso vencido", robots: { index: false } };

async function Content() {
  const user = await requireRole(["aluno"]);
  const supabase = await createClient();
  const { data } = await supabase.rpc("pism_estado_sessao");
  const estado = data as { acesso?: string; vencimento?: string | null } | null;
  const futuro = estado?.acesso === "nao_iniciado";
  const semAcesso = estado?.acesso === "sem_acesso";
  const venc = estado?.vencimento ? fmtDate(`${estado.vencimento}T12:00:00-03:00`, { day: "2-digit", month: "long", year: "numeric" }) : null;

  return (
    <>
      <h1 className="mt-8 font-display text-4xl font-bold leading-tight text-navy-900 sm:text-5xl">
        {futuro ? "Seu acesso ainda vai começar" : semAcesso ? "Seu acesso não está ativo" : "Seu acesso venceu"}
      </h1>
      <p className="mx-auto mt-4 max-w-md text-lg text-ink-soft">
        {futuro
          ? "A sua turma começa em breve. Assim que a data chegar, é só entrar de novo."
          : semAcesso
            ? "Não encontramos uma matrícula ativa na sua conta. Fale com a escola para resolver."
            : `O acesso de ${user.nome.split(" ")[0]} terminou${venc ? ` em ${venc}` : ""}. Seu progresso, anotações e resultados continuam guardados: ao renovar, tudo volta como estava.`}
      </p>
      <div className="mt-9 flex flex-col items-center gap-3">
        <Button href={whatsappLink(whatsappMessages.renovar(user.nome))} variant="whatsapp" size="lg">
          <MessageCircle className="size-5" aria-hidden /> {futuro ? "Falar com a escola" : "Renovar pelo WhatsApp"}
        </Button>
        <form action={signOut}>
          <button type="submit" className="min-h-11 px-4 font-semibold text-ink-soft underline underline-offset-2 hover:text-ink">
            Sair da conta
          </button>
        </form>
      </div>
    </>
  );
}

/** Para onde o proxy manda o aluno com acesso vencido, ainda não iniciado ou sem matrícula ativa. */
export default function AcessoVencidoPage() {
  return (
    <main id="conteudo" className="grid min-h-dvh place-items-center px-4 py-16 text-center">
      <div className="max-w-xl">
        <div className="relative mx-auto w-fit">
          <LogoMark className="size-16" />
          <CalendarClock className="absolute -bottom-2 -right-3 size-8 rounded-full bg-paper p-1 text-primary" aria-hidden />
        </div>
        <Suspense fallback={<div className="skeleton mx-auto mt-8 h-48 max-w-md" aria-label="Carregando" />}>
          <Content />
        </Suspense>
      </div>
    </main>
  );
}
