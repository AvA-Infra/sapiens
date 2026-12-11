import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";

const exits = [
  { href: "/pism", label: "Como funciona o PISM" },
  { href: "/calculadora-pism", label: "Calculadora PISM" },
  { href: "/entrar", label: "Entrar na plataforma" },
];

/** Moldura das páginas de erro e 404: o símbolo no centro e três saídas úteis. */
export function LostPage({ code, title, lead, actions }: { code: string; title: string; lead: string; actions: ReactNode }) {
  return (
    <main id="conteudo" className="relative isolate grid min-h-dvh place-items-center overflow-hidden px-4 py-16 text-center">
      <div aria-hidden className="absolute left-1/2 top-1/2 -z-10 size-[42rem] max-w-[160vw] -translate-x-1/2 -translate-y-1/2 rounded-full border border-line" />
      <div aria-hidden className="absolute left-1/2 top-1/2 -z-10 size-[28rem] max-w-[110vw] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-line" />
      <div className="max-w-2xl">
        <LogoMark className="mx-auto size-16 opacity-90" />
        <p className="mt-8 font-display text-sm font-bold text-primary">{code}</p>
        <h1 className="mt-3 font-display text-5xl font-bold leading-[1.02] text-ink sm:text-6xl">{title}</h1>
        <p className="mx-auto mt-5 max-w-md text-lg text-ink-soft">{lead}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">{actions}</div>
        <ul className="mt-14 grid gap-3 sm:grid-cols-3">
          {exits.map((e) => (
            <li key={e.href}>
              <Link
                href={e.href}
                className="group btn-press flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-line px-4 text-left transition-colors hover:border-primary"
              >
                <span className="font-semibold text-ink">{e.label}</span>
                <ArrowRight className="size-4 text-ink-soft transition-transform group-hover:translate-x-1 group-hover:text-primary" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
