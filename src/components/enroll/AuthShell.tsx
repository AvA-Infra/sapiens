import Image from "next/image";
import type { ReactNode } from "react";

/** Moldura das telas de acesso (entrar, esqueci a senha): formulário à esquerda, foto de estudo à direita. */
export function AuthShell({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  return (
    <div className="grid min-h-[calc(100svh-var(--nav-h))] lg:grid-cols-[1fr_1fr]">
      <div className="flex items-center px-4 py-12 sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <h1 className="rise-text font-display text-4xl font-bold leading-tight text-ink sm:text-5xl">{title}</h1>
          <p className="mt-3 text-lg text-ink-soft">{lead}</p>
          <div className="mt-9">{children}</div>
        </div>
      </div>
      <div className="relative hidden overflow-hidden lg:block">
        <Image src="/fotos/estudo-noite.jpg" alt="" fill sizes="50vw" className="object-cover" priority />
        <div className="glass absolute inset-x-10 bottom-10 max-w-md rounded-[22px] p-7">
          <p className="font-display text-2xl font-bold leading-snug text-navy-900">Uma aula por noite, no seu ritmo, até a prova.</p>
          <p className="mt-3 text-ink-soft">Videoaulas, listas com correção na hora e o seu progresso salvo em cada matéria.</p>
        </div>
      </div>
    </div>
  );
}
