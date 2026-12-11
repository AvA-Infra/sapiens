"use client";

import { useId, useState } from "react";
import { MessageCircle, Plus } from "lucide-react";
import type { Faq } from "@/config/faq";
import { whatsappLink } from "@/config/site";
import { cn } from "@/lib/cn";

/**
 * Sanfona de perguntas frequentes: uma aberta por vez, acessível por teclado
 * (botão com aria-expanded/aria-controls). A altura anima só com CSS (grid-template-rows 0fr -> 1fr),
 * sem biblioteca. As respostas ficam no HTML (bom para o Google) e, fechadas, saem da navegação
 * por teclado e de leitores de tela (inert).
 * Pergunta sem resposta oficial (answer: null) leva a pessoa direto para o WhatsApp com a pergunta pronta.
 */
export function FaqList({ items }: { items: Faq[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const uid = useId();

  return (
    <ul className="space-y-3">
      {items.map((f) => {
        const isOpen = open === f.id;
        const panel = `${uid}-${f.id}`;
        return (
          <li
            key={f.id}
            className={cn(
              "card overflow-hidden transition-[border-color,box-shadow] duration-300",
              isOpen ? "border-highlight/40 shadow-pop" : "hover:border-line-strong",
            )}
          >
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panel}
                onClick={() => setOpen(isOpen ? null : f.id)}
                className="flex min-h-16 w-full items-center justify-between gap-6 px-5 py-4 text-left sm:px-6"
              >
                <span className="font-display text-[1.45rem] font-semibold leading-tight text-navy-900 sm:text-[1.6rem]">
                  {f.question}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-full border transition-[transform,background-color,border-color,color] duration-300",
                    isOpen ? "rotate-45 border-primary bg-primary text-on-primary" : "border-line text-brand",
                  )}
                >
                  <Plus className="size-4" />
                </span>
              </button>
            </h3>
            <div
              id={panel}
              role="region"
              inert={!isOpen}
              className={cn(
                "grid transition-[grid-template-rows,opacity] duration-[400ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="overflow-hidden">
                <div className="px-5 pb-6 pr-14 text-lg text-ink-soft sm:px-6 sm:pr-16">
                  {f.answer ?? (
                    <>
                      <p>Essa a gente responde na conversa, porque muda de turma para turma.</p>
                      <a
                        href={whatsappLink(`Olá! Vim pelo site do Aprovação PISM. ${f.question}`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-brand hover:text-navy-900"
                      >
                        <MessageCircle className="size-5" aria-hidden />
                        <span className="link-underline">Perguntar no WhatsApp</span>
                      </a>
                    </>
                  )}
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
