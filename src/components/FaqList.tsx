"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MessageCircle, Plus } from "lucide-react";
import type { Faq } from "@/config/faq";
import { whatsappLink } from "@/config/site";
import { cn } from "@/lib/cn";

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Sanfona de perguntas frequentes: uma aberta por vez, altura animada, acessível por teclado
 * (botão com aria-expanded/aria-controls). Pergunta sem resposta oficial (answer: null) leva a pessoa
 * direto para o WhatsApp com a pergunta pronta.
 */
export function FaqList({ items }: { items: Faq[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const reduce = useReducedMotion();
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
              isOpen ? "border-sky-500/40 shadow-pop" : "hover:border-line-strong",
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
                    "grid size-9 shrink-0 place-items-center rounded-full border transition-all duration-300",
                    isOpen ? "rotate-45 border-accent bg-accent text-accent-fg" : "border-line text-sky-600",
                  )}
                >
                  <Plus className="size-4" />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panel}
                  role="region"
                  initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                  exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={{ duration: reduce ? 0 : 0.4, ease }}
                  className="overflow-hidden"
                >
                  <div className="px-5 pb-6 pr-14 text-lg text-ink-soft sm:px-6 sm:pr-16">
                    {f.answer ?? (
                      <>
                        <p>Essa a gente responde na conversa, porque muda de turma para turma.</p>
                        <a
                          href={whatsappLink(`Olá! Vim pelo site da Sapiens. ${f.question}`)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-sky-600 hover:text-navy-900"
                        >
                          <MessageCircle className="size-5" aria-hidden />
                          <span className="link-underline">Perguntar no WhatsApp</span>
                        </a>
                      </>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}
