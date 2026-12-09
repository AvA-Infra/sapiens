"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CalendarCheck, Check } from "lucide-react";
import { WhatsAppIcon } from "@/components/WhatsAppFab";
import { whatsappLink } from "@/config/site";
import { cn } from "@/lib/cn";

const days = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"] as const;
const periods = ["Manhã", "Tarde", "Noite"] as const;

function Choice({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "relative flex min-h-12 items-center justify-center gap-1.5 rounded-control border px-3 text-[0.95rem] font-semibold transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.97]",
        active
          ? "border-accent bg-accent text-accent-fg shadow-[0_8px_20px_-10px_rgb(20_88_230/0.8)]"
          : "border-line-strong text-navy-900 hover:border-sky-500 hover:text-sky-600",
      )}
    >
      {active && <Check className="size-4" aria-hidden />}
      {children}
    </button>
  );
}

function Step({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <legend className="flex items-center gap-3 font-semibold text-navy-900">
      <span className="font-mono text-xs text-sky-600">{n}</span>
      {children}
    </legend>
  );
}

/**
 * Agendamento de visita sem sistema externo: a pessoa escolhe dia e período e o pedido
 * segue pronto para o WhatsApp da escola, que confirma o horário na conversa.
 * Nenhum dado é enviado ou guardado pelo site.
 * Os tokens se ajustam sozinhos: funciona sobre branco e dentro de uma faixa azul-marinho (.tone-deep).
 */
export function VisitScheduler() {
  const [name, setName] = useState("");
  const [day, setDay] = useState<string | null>(null);
  const [period, setPeriod] = useState<string | null>(null);
  const reduce = useReducedMotion();

  const ready = day !== null && period !== null;
  const message =
    `Olá! Vim pelo site da Sapiens e quero agendar uma visita` +
    (ready ? ` na ${day.toLowerCase()}, no período da ${period.toLowerCase()}` : "") +
    "." +
    (name.trim() ? ` Meu nome é ${name.trim()}.` : "");

  return (
    <form
      className="card relative overflow-hidden p-6 backdrop-blur-sm sm:p-8"
      onSubmit={(e) => {
        e.preventDefault();
        if (ready) window.open(whatsappLink(message), "_blank", "noopener,noreferrer");
      }}
    >
      <div className="mb-7 flex items-center justify-between gap-4 border-b border-line pb-5">
        <p className="flex items-center gap-3 font-display text-2xl font-bold text-navy-900">
          <CalendarCheck className="size-6 text-sky-500" aria-hidden /> Agendar visita
        </p>
        <p className="font-mono text-xs text-ink-soft" aria-hidden>
          {[day, period].filter(Boolean).length}/2
        </p>
      </div>

      <fieldset>
        <Step n="01">Qual dia fica melhor?</Step>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {days.map((d) => (
            <Choice key={d} active={day === d} onClick={() => setDay(d)}>
              {d}
            </Choice>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-7">
        <Step n="02">Em qual período?</Step>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {periods.map((p) => (
            <Choice key={p} active={period === p} onClick={() => setPeriod(p)}>
              {p}
            </Choice>
          ))}
        </div>
      </fieldset>

      <div className="mt-7">
        <label htmlFor="visita-nome" className="flex items-center gap-3 font-semibold text-navy-900">
          <span className="font-mono text-xs text-sky-600">03</span>
          Seu nome <span className="font-normal text-ink-soft">(opcional)</span>
        </label>
        <input
          id="visita-nome"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="given-name"
          maxLength={60}
          placeholder="Como podemos te chamar?"
          className="field mt-3 block min-h-12 w-full rounded-control border border-line-strong bg-transparent px-4 py-3 text-ink placeholder:text-ink-soft/70"
        />
      </div>

      <button
        type="submit"
        disabled={!ready}
        className="mt-8 inline-flex min-h-14 w-full items-center justify-center gap-2.5 rounded-control bg-whatsapp px-8 text-lg font-semibold text-white shadow-[0_12px_30px_-12px_rgb(14_122_63/0.8)] transition-[filter,transform,opacity] duration-200 hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
      >
        <WhatsAppIcon className="size-5" /> Pedir horário pelo WhatsApp
      </button>
      <div className="mt-3 min-h-12 text-sm text-ink-soft" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={ready ? `${day}-${period}` : "pending"}
            initial={reduce ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
          >
            {ready
              ? `Vamos abrir o WhatsApp com o pedido para ${day.toLowerCase()} à ${period.toLowerCase()}. A escola confirma o horário na conversa.`
              : "Escolha o dia e o período para continuar."}
          </motion.p>
        </AnimatePresence>
      </div>
    </form>
  );
}
