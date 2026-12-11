"use client";

import Link from "next/link";
import { useOptimistic, useTransition } from "react";
import { Check, ClipboardCheck, FileQuestion, PlayCircle, RotateCcw } from "lucide-react";
import { toggleTask } from "@/lib/plano/actions";
import { cn } from "@/lib/cn";

export type TaskView = {
  id: string;
  tipo: "aula" | "questoes" | "revisao" | "simulado";
  titulo: string;
  minutos: number;
  feita: boolean;
  href: string | null;
  cor?: string | null;
};

const icons = { aula: PlayCircle, questoes: FileQuestion, revisao: RotateCcw, simulado: ClipboardCheck };
const labels = { aula: "Aula", questoes: "Questões", revisao: "Revisão", simulado: "Simulado" };

/** Uma tarefa do plano: marcar como feita (otimista) e abrir o que ela pede. */
export function TaskCheck({ task }: { task: TaskView }) {
  const [done, setDone] = useOptimistic(task.feita);
  const [, start] = useTransition();
  const Icon = icons[task.tipo];
  return (
    <li className={cn("flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 transition-opacity", done && "opacity-60")}>
      <button
        type="button"
        role="checkbox"
        aria-checked={done}
        aria-label={done ? `Desmarcar: ${task.titulo}` : `Marcar como feita: ${task.titulo}`}
        onClick={() =>
          start(async () => {
            setDone(!done);
            await toggleTask(task.id, !done);
          })
        }
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-xl border-2 transition-colors",
          done ? "border-primary bg-primary text-on-primary" : "border-line-strong hover:border-primary",
        )}
      >
        {done ? <Check className="size-5" aria-hidden /> : null}
      </button>
      <span className="grid size-9 shrink-0 place-items-center rounded-xl" style={{ background: task.cor ? `${task.cor}1f` : undefined }} aria-hidden>
        <Icon className="size-5" style={{ color: task.cor ?? "var(--primary)" }} />
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn("block truncate font-semibold text-navy-900", done && "line-through")}>{task.titulo}</span>
        <span className="text-sm text-ink-soft">
          {labels[task.tipo]} · {task.minutos} min
        </span>
      </span>
      {task.href && !done ? (
        <Link href={task.href} className="btn-press shrink-0 rounded-xl px-3 py-2 text-sm font-semibold text-brand hover:bg-tint">
          Abrir
        </Link>
      ) : null}
    </li>
  );
}

