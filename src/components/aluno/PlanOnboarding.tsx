"use client";

import { useActionState, useState } from "react";
import { savePlanProfile, type PerfilState } from "@/lib/plano/actions";
import { DIA_LABEL, DIAS, type Dia } from "@/lib/plano/gerar";
import { cn } from "@/lib/cn";

const OPCOES = [0, 30, 60, 90, 120, 180];
const fmt = (m: number) => (m === 0 ? "Livre" : m < 60 ? `${m} min` : `${m / 60} h`.replace(".5 h", " h 30"));

/** As 4 perguntas do plano: módulo, curso, rotina (turno + tempo por dia) e dificuldades. */
export function PlanOnboarding({
  modulos,
  disciplinas,
  initial,
}: {
  modulos: { n: number; name: string }[];
  disciplinas: { id: string; nome: string; cor: string }[];
  initial?: { modulo: number; curso_pretendido: string | null; turno_escola: string | null; dificuldades: string[]; disponibilidade: Partial<Record<Dia, number>> } | null;
}) {
  const [state, action, pending] = useActionState(savePlanProfile, {} as PerfilState);
  const [disp, setDisp] = useState<Record<Dia, number>>(() => Object.fromEntries(DIAS.map((d) => [d, initial?.disponibilidade?.[d] ?? (d === "dom" ? 0 : 60)])) as Record<Dia, number>);
  const total = Object.values(disp).reduce((a, b) => a + b, 0);
  const legend = "float-left w-full font-display text-xl font-bold text-navy-900";

  return (
    <form action={action} className="space-y-8">
      <fieldset className="card p-5 sm:p-6 [&>legend~*]:clear-both">
        <legend className={legend}>1. Qual módulo você vai fazer?</legend>
        <div className="mt-4 flex flex-wrap gap-2">
          {modulos.map((m, i) => (
            <label key={m.n} className="cursor-pointer">
              <input type="radio" name="modulo" value={m.n} defaultChecked={initial ? initial.modulo === m.n : i === 0} className="peer sr-only" />
              <span className="inline-flex min-h-11 items-center rounded-full border border-line px-5 font-semibold peer-checked:border-primary peer-checked:bg-primary peer-checked:text-on-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary">
                {m.name}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="card p-5 sm:p-6 [&>legend~*]:clear-both">
        <legend className={legend}>2. Que curso você quer na UFJF?</legend>
        <p className="mt-1 text-sm text-ink-soft">Opcional. Ajuda a gente a te mostrar a meta certa.</p>
        <input name="curso_pretendido" defaultValue={initial?.curso_pretendido ?? ""} maxLength={120} placeholder="Ex.: Medicina, Direito, Engenharia..." className="input mt-3" aria-label="Curso pretendido" />
      </fieldset>

      <fieldset className="card p-5 sm:p-6 [&>legend~*]:clear-both">
        <legend className={legend}>3. Como é a sua rotina?</legend>
        <p className="mt-3 font-semibold text-navy-900">Você estuda na escola em qual turno?</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {[
            ["manha", "Manhã"],
            ["tarde", "Tarde"],
            ["noite", "Noite"],
            ["nao", "Não estou na escola"],
          ].map(([v, l]) => (
            <label key={v} className="cursor-pointer">
              <input type="radio" name="turno_escola" value={v} defaultChecked={(initial?.turno_escola ?? "manha") === v} className="peer sr-only" />
              <span className="inline-flex min-h-11 items-center rounded-full border border-line px-4 font-semibold peer-checked:border-primary peer-checked:bg-primary peer-checked:text-on-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary">
                {l}
              </span>
            </label>
          ))}
        </div>
        <p className="mt-6 font-semibold text-navy-900">Quanto tempo livre para estudar em cada dia?</p>
        <ul className="mt-3 space-y-2">
          {DIAS.map((d) => (
            <li key={d} className="flex flex-wrap items-center gap-2">
              <span className="w-20 font-semibold text-ink">{DIA_LABEL[d]}</span>
              <input type="hidden" name={`disp_${d}`} value={disp[d]} />
              <div className="grid w-full grid-cols-6 gap-1 sm:flex sm:w-auto sm:flex-wrap" role="radiogroup" aria-label={`Tempo na ${DIA_LABEL[d]}`}>
                {OPCOES.map((o) => (
                  <button
                    key={o}
                    type="button"
                    role="radio"
                    aria-checked={disp[d] === o}
                    onClick={() => setDisp((x) => ({ ...x, [d]: o }))}
                    className={cn("min-h-10 rounded-lg border px-1 text-xs font-semibold sm:px-3 sm:text-sm", disp[d] === o ? "border-primary bg-primary text-on-primary" : "border-line text-ink-soft hover:text-ink")}
                  >
                    {fmt(o)}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-ink-soft">
          Total: <strong className="text-ink">{Math.floor(total / 60)} h{total % 60 ? ` ${total % 60} min` : ""}</strong> por semana.
        </p>
      </fieldset>

      <fieldset className="card p-5 sm:p-6 [&>legend~*]:clear-both">
        <legend className={legend}>4. Em quais disciplinas você tem mais dificuldade?</legend>
        <p className="mt-1 text-sm text-ink-soft">Elas ganham mais tempo no plano. Marque quantas quiser.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {disciplinas.map((d) => (
            <label key={d.id} className="cursor-pointer">
              <input type="checkbox" name="dificuldades" value={d.id} defaultChecked={initial?.dificuldades.includes(d.id)} className="peer sr-only" />
              <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 font-semibold peer-checked:border-transparent peer-checked:bg-navy-900 peer-checked:text-paper peer-focus-visible:ring-2 peer-focus-visible:ring-primary dark:peer-checked:bg-primary">
                <span className="size-2 rounded-full" style={{ background: d.cor }} aria-hidden /> {d.nome}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {state.error ? (
        <p role="alert" className="rounded-xl bg-red-50 p-4 font-medium text-red-800 dark:bg-red-950/40 dark:text-red-100">
          {state.error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className="btn-press min-h-14 w-full rounded-card bg-primary px-6 text-lg font-semibold text-on-primary disabled:opacity-60 sm:w-auto">
        {pending ? "Montando o seu plano..." : initial ? "Salvar e refazer o plano" : "Montar meu plano"}
      </button>
    </form>
  );
}
