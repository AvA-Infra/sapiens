"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, Clock, FlaskConical, RotateCcw, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { methodLabel, statusLabel } from "@/lib/demo/format";
import { isDemoMode } from "@/lib/demo/mode";
import { resetDemo, setDemoState, useDemoState, type DemoOrder, type DemoState } from "@/lib/demo/store";
import { formatBRL } from "@/lib/money";
import { gateway } from "@/lib/payments/mock";

const noop = () => () => {};
function readUrlDemo(): boolean {
  try {
    return new URLSearchParams(window.location.search).get("demo") === "1";
  } catch {
    return false;
  }
}

/** Pedido que o painel controla: o da URL (?pedido=), senão o pendente mais recente. */
function targetOrder(s: DemoState): DemoOrder | null {
  let fromUrl: string | null = null;
  try {
    fromUrl = new URLSearchParams(window.location.search).get("pedido");
  } catch {
    /* sem URL */
  }
  const byUrl = fromUrl ? s.orders.find((o) => o.id === fromUrl) : undefined;
  if (byUrl) return byUrl;
  const pending = s.orders.filter((o) => o.status === "pendente").sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const mine = pending.find((o) => o.userId === s.sessionId);
  return mine ?? pending[0] ?? null;
}

/**
 * Painel de SIMULAÇÃO para a apresentação: aprova, recusa ou expira o pagamento ao vivo e reseta a demo.
 * Aparece no modo demonstração ou com ?demo=1 na URL.
 */
export function SimPanel({ aboveDock = false, sidebar = false }: { aboveDock?: boolean; sidebar?: boolean }) {
  const s = useDemoState();
  const urlDemo = useSyncExternalStore(noop, readUrlDemo, () => false);
  const visible = isDemoMode || urlDemo;
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [, setTick] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  // A URL muda sem re-render (replaceState do checkout): reavalia o pedido-alvo ao abrir e de tempos em tempos.
  useEffect(() => {
    if (!open) return;
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    panel.current?.querySelector<HTMLElement>("button, a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearInterval(id);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!visible || !s) return null;
  const order = targetOrder(s);
  const pending = order?.status === "pendente";

  async function run(label: string, fn: () => Promise<unknown>) {
    try {
      await fn();
      setMsg(label);
      // Fecha sozinho para a plateia ver a tela mudar.
      setOpen(false);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Não foi possível.");
    }
  }

  const btn =
    "flex min-h-11 w-full items-center gap-2.5 rounded-control border border-line-strong bg-surface px-3.5 text-left text-sm font-semibold text-navy-900 transition-colors hover:border-navy-900 disabled:pointer-events-none disabled:opacity-45";

  return (
    <div
      className={cn(
        "fixed left-[max(1rem,env(safe-area-inset-left))] z-[45]",
        sidebar && "lg:left-[17rem]",
        aboveDock ? "bottom-[calc(var(--dock)+var(--buybar,0px)+1rem)] lg:bottom-6" : "bottom-4 sm:bottom-6",
      )}
    >
      {open && (
        <div
          ref={panel}
          role="dialog"
          aria-label="Painel de simulação"
          className="absolute bottom-[calc(100%+0.75rem)] left-0 w-[min(20rem,calc(100vw-2rem))] rounded-card border border-line bg-paper p-4 shadow-pop"
        >
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-2 font-bold text-navy-900">
              <FlaskConical className="size-4 text-brand" aria-hidden /> Simulação
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar painel de simulação"
              className="grid size-9 place-items-center rounded-full text-ink-soft hover:bg-tint hover:text-navy-900"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>

          <div className="mt-3 rounded-control bg-soft px-3 py-2.5 text-xs text-ink-soft">
            {order ? (
              <>
                <span className="font-semibold text-navy-900">{order.id}</span> · {methodLabel[order.method]} · {formatBRL(order.totalCents)}
                <span className="block">{statusLabel[order.status]}</span>
              </>
            ) : (
              "Nenhum pedido aguardando pagamento."
            )}
          </div>

          <div className="mt-3 grid gap-2">
            <button type="button" className={btn} disabled={!pending} onClick={() => order && run(`Pedido ${order.id} aprovado.`, () => gateway.confirmarPagamento(order.id))}>
              <Check className="size-4 text-emerald-600" aria-hidden /> Aprovar pagamento
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                if (pending && order) return run(`Pedido ${order.id} recusado.`, () => gateway.recusarPagamento(order.id));
                setDemoState((st) => ({ ...st, nextCardDecline: !st.nextCardDecline }));
                setMsg(s.nextCardDecline ? "O próximo cartão volta a ser aprovado." : "O próximo pagamento com cartão será recusado.");
              }}
            >
              <X className="size-4 text-red-600" aria-hidden />
              {pending ? "Recusar pagamento" : s.nextCardDecline ? "Próximo cartão: recusar (ligado)" : "Recusar o próximo cartão"}
            </button>
            <button
              type="button"
              className={btn}
              disabled={!pending || order?.method !== "pix"}
              onClick={() => order && run("Pix expirado.", () => gateway.expirarPagamento(order.id))}
            >
              <Clock className="size-4 text-amber-600" aria-hidden /> Expirar Pix
            </button>
            {confirmReset ? (
              <button
                type="button"
                className={cn(btn, "border-red-300 text-red-800 dark:text-red-200")}
                onClick={() => {
                  resetDemo();
                  setConfirmReset(false);
                  setMsg("Demonstração zerada.");
                }}
              >
                <RotateCcw className="size-4" aria-hidden /> Confirmar: apagar tudo
              </button>
            ) : (
              <button type="button" className={btn} onClick={() => setConfirmReset(true)}>
                <RotateCcw className="size-4 text-ink-soft" aria-hidden /> Resetar demo
              </button>
            )}
          </div>

          <p aria-live="polite" className="mt-2 min-h-5 text-xs font-medium text-brand">
            {msg}
          </p>

          <nav aria-label="Atalhos da demonstração" className="mt-2 flex flex-wrap gap-x-3 gap-y-1 border-t border-line pt-3 text-xs font-semibold">
            <Link href="/demo/aluno" className="text-brand hover:underline">Área do aluno</Link>
            <Link href="/demo/admin" className="text-brand hover:underline">Admin</Link>
            <Link href="/demo/professor" className="text-brand hover:underline">Professor</Link>
          </nav>
        </div>
      )}
      <button
        ref={toggle}
        type="button"
        onClick={() => {
          setOpen((o) => !o);
          setMsg(null);
          setConfirmReset(false);
        }}
        aria-expanded={open}
        aria-label="Painel de simulação da demonstração"
        className={cn(
          "grid size-11 place-items-center rounded-full border border-line-strong bg-paper text-navy-900 shadow-card transition-colors hover:border-navy-900",
          open && "border-primary text-brand",
        )}
      >
        <FlaskConical className="size-5" aria-hidden />
      </button>
    </div>
  );
}
