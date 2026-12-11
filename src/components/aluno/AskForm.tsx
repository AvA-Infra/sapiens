"use client";

import { useActionState, useEffect, useRef } from "react";
import { Send } from "lucide-react";
import { askQuestion, type AskState } from "@/lib/pism/aula-actions";

/** Envia uma dúvida sobre a aula para o professor. */
export function AskForm({ aulaId }: { aulaId: string }) {
  const [state, action, pending] = useActionState(askQuestion, {} as AskState);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} action={action} className="card p-4">
      <input type="hidden" name="aula_id" value={aulaId} />
      <label htmlFor="duvida" className="font-semibold text-navy-900">
        Ficou com dúvida?
      </label>
      <textarea id="duvida" name="texto" rows={3} maxLength={2000} required className="input mt-2 resize-y" placeholder="Escreva a sua pergunta para o professor..." />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-ink-soft" role="status">
          {state.error ? <span className="font-medium text-red-700">{state.error}</span> : state.ok ? "Enviada. O professor responde por aqui e você recebe uma notificação." : "Seus colegas da turma também veem as perguntas e respostas."}
        </p>
        <button type="submit" disabled={pending} className="btn-press inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 font-semibold text-on-primary disabled:opacity-60">
          <Send className="size-4" aria-hidden /> {pending ? "Enviando..." : "Enviar dúvida"}
        </button>
      </div>
    </form>
  );
}
