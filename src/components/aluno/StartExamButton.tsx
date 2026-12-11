"use client";

import { useActionState } from "react";
import { startExam, type StartState } from "@/lib/pism/simulado-actions";

export function StartExamButton({ simulado, label }: { simulado: string; label: string }) {
  const [state, action, pending] = useActionState(startExam, {} as StartState);
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="simulado" value={simulado} />
      <button type="submit" disabled={pending} className="btn-press inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-primary px-6 font-semibold text-on-primary disabled:opacity-60 sm:w-auto">
        {pending ? "Abrindo..." : label}
      </button>
      {state.error ? (
        <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-300">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
