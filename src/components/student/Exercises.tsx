"use client";

import { useMemo, useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import type { Exercise } from "@/config/courses";
import { cn } from "@/lib/cn";
import { resetAnswers, saveAnswer, type UserData } from "@/lib/school/store";

function Confetti({ seed }: { seed: number }) {
  const bits = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const a = -Math.PI / 2 + ((i / 13) - 0.5) * Math.PI * 1.3;
        const d = 40 + ((i * 29 + seed) % 50);
        return {
          x: `${Math.cos(a) * d}px`,
          y: `${Math.sin(a) * d}px`,
          r: `${(i * 67 + seed) % 360}deg`,
          c: i % 2 ? "var(--course)" : "var(--ink)",
        };
      }),
    [seed],
  );
  return (
    <span aria-hidden className="pointer-events-none absolute right-6 top-1/2 motion-reduce:hidden">
      {bits.map((b, i) => (
        <span key={i} className="confetti-bit" style={{ background: b.c, ["--x" as string]: b.x, ["--y" as string]: b.y, ["--r" as string]: b.r }} />
      ))}
    </span>
  );
}

/** Exercícios de múltipla escolha: correção na hora, explicação e placar. */
export function Exercises({ userId, items, answers }: { userId: string; items: Exercise[]; answers: UserData["answers"] }) {
  const [burst, setBurst] = useState<{ id: string; n: number } | null>(null);
  const answered = items.filter((e) => answers[e.id]);
  const correct = answered.filter((e) => answers[e.id].correct).length;

  function choose(e: Exercise, choice: string) {
    if (answers[e.id]) return;
    const ok = choice === e.answer;
    saveAnswer(userId, e.id, choice, ok);
    if (ok) setBurst((b) => ({ id: e.id, n: ((b?.n ?? 0) + 131) % 997 }));
  }

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-line-strong p-8 text-center">
        <p className="font-display text-xl font-bold text-ink">Esta aula não tem exercícios.</p>
        <p className="mt-2 text-ink-soft">Os exercícios do módulo aparecem na próxima aula.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p aria-live="polite" className="flex items-baseline gap-2">
          <span className="font-display text-3xl font-bold text-ink">
            {correct}
            <span className="text-ink-soft">/{items.length}</span>
          </span>
          <span className="text-ink-soft">{answered.length === items.length ? "acertos. Lista concluída." : "acertos até agora"}</span>
        </p>
        {answered.length > 0 && (
          <button
            type="button"
            onClick={() => resetAnswers(userId, items.map((e) => e.id))}
            className="btn inline-flex h-10 items-center gap-2 rounded-[12px] px-4 text-sm font-semibold text-ink-soft hover:bg-surface-2 hover:text-ink"
          >
            <RotateCcw className="size-4" aria-hidden /> Refazer a lista
          </button>
        )}
      </div>

      <ol className="mt-6 space-y-6">
        {items.map((e, i) => {
          const a = answers[e.id];
          return (
            <li key={e.id} className="rounded-3xl border border-line bg-surface/60 p-5 sm:p-7">
              <fieldset>
                <legend className="font-semibold leading-relaxed text-ink">
                  <span className="mr-2 text-course">Questão {i + 1}.</span>
                  {e.prompt}
                </legend>
                <div className="mt-5 space-y-2.5">
                  {e.choices.map((c) => {
                    const picked = a?.choice === c.id;
                    const right = a && c.id === e.answer;
                    const wrong = picked && !a.correct;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        disabled={Boolean(a)}
                        aria-pressed={picked}
                        onClick={() => choose(e, c.id)}
                        className={cn(
                          "btn-press relative flex min-h-12 w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors",
                          !a && "border-line hover:border-course hover:bg-surface-2",
                          a && !right && !wrong && "border-line opacity-60",
                          right && "border-course bg-course-deep/70",
                          wrong && "border-red-500/60 bg-red-500/8",
                        )}
                      >
                        <span
                          aria-hidden
                          className={cn(
                            "grid size-8 shrink-0 place-items-center rounded-full border text-sm font-bold uppercase",
                            right ? "border-course bg-course text-on-course" : wrong ? "border-red-600 bg-red-600 text-white" : "border-line-strong text-ink-soft",
                          )}
                        >
                          {right ? <Check className="size-4" /> : wrong ? <X className="size-4" /> : c.id}
                        </span>
                        <span className="text-ink">{c.text}</span>
                        {right && <span className="sr-only"> (alternativa correta)</span>}
                        {wrong && <span className="sr-only"> (sua resposta, incorreta)</span>}
                        {right && picked && burst?.id === e.id && <Confetti seed={burst.n} />}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              {a && (
                <div className="reveal-in mt-5 rounded-2xl bg-surface-2/70 p-4 text-sm leading-relaxed">
                  <p className={cn("font-semibold", a.correct ? "text-course" : "text-red-700 dark:text-red-300")}>
                    {a.correct ? "Acertou." : `Não foi dessa vez. A correta é a ${e.answer.toUpperCase()}.`}
                  </p>
                  <p className="mt-1 text-ink-soft">{e.explanation}</p>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
