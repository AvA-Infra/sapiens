"use client";

import { useState } from "react";
import { CalendarClock, ChevronDown, Clock } from "lucide-react";
import { KindBadge } from "@/components/courses/CourseCard";
import { cn } from "@/lib/cn";
import type { CheckoutCourse, PayMethod } from "@/lib/demo/store";
import { formatBRL, installmentLabel } from "@/lib/money";
import type { Cotacao } from "@/lib/payments/mock";

type Props = { course: CheckoutCourse; quote: Cotacao; method: PayMethod | null; installments: number };

function Lines({ course, quote, method, installments }: Props) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <KindBadge kind={course.kind} />
      </div>
      <p className="mt-3 text-lg font-bold leading-snug text-navy-900">{course.title}</p>
      <ul className="mt-3 space-y-1.5 text-sm text-ink-soft">
        {course.schedule && (
          <li className="flex gap-2">
            <CalendarClock className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden /> {course.schedule}
          </li>
        )}
        {course.accessMonths && (
          <li className="flex gap-2">
            <Clock className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden /> Acesso por {course.accessMonths} meses
          </li>
        )}
      </ul>

      <dl className="mt-5 space-y-2.5 border-t border-line pt-5 text-sm">
        {course.listCents !== null && course.listCents > course.priceCents && (
          <div className="flex justify-between text-ink-soft">
            <dt>Preço cheio</dt>
            <dd>
              <s>{formatBRL(course.listCents)}</s>
            </dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-ink-soft">Valor do curso</dt>
          <dd className="text-ink">{formatBRL(quote.listCents)}</dd>
        </div>
        {quote.coupon && (
          <div className="flex justify-between font-semibold text-brand">
            <dt>Cupom {quote.coupon}</dt>
            <dd>− {formatBRL(quote.discountCents)}</dd>
          </div>
        )}
        <div className="flex items-baseline justify-between border-t border-line pt-3">
          <dt className="font-semibold text-navy-900">Total</dt>
          <dd className="font-display text-2xl font-bold text-navy-900">{formatBRL(quote.totalCents)}</dd>
        </div>
        {method === "cartao" && installments > 1 && (
          <p className="text-right text-ink-soft">{installmentLabel(quote.totalCents, installments)} no cartão</p>
        )}
        {method !== "cartao" && course.maxInstallments > 1 && (
          <p className="text-right text-ink-soft">ou {installmentLabel(quote.totalCents, course.maxInstallments)} no cartão</p>
        )}
      </dl>
    </>
  );
}

/** Resumo do pedido: coluna fixa no desktop. */
export function SummaryAside(props: Props) {
  return (
    <aside aria-label="Resumo do pedido" className="card hidden p-6 lg:sticky lg:top-6 lg:block">
      <p className="text-eyebrow text-ink-soft">Resumo do pedido</p>
      <div className="mt-4">
        <Lines {...props} />
      </div>
    </aside>
  );
}

/** Resumo do pedido no celular: recolhível no topo. */
export function SummaryMobile(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <div className="card overflow-hidden lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="resumo-celular"
        className="flex min-h-14 w-full items-center justify-between gap-3 px-5 py-3 text-left"
      >
        <span className="font-semibold text-navy-900">{open ? "Ocultar resumo" : "Ver resumo"}</span>
        <span className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
          {formatBRL(props.quote.totalCents)}
          <ChevronDown className={cn("size-5 text-ink-soft transition-transform", open && "rotate-180")} aria-hidden />
        </span>
      </button>
      <div id="resumo-celular" hidden={!open} className="border-t border-line px-5 pb-5 pt-4">
        <Lines {...props} />
      </div>
    </div>
  );
}
