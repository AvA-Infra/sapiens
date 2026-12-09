"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import { Barcode, CreditCard, Lock, QrCode, type LucideIcon } from "lucide-react";
import { quoteAction, startCheckoutAction, type CheckoutState } from "@/app/(public)/checkout/actions";
import { Button } from "@/components/ui/Button";
import { formatCpf, formatPhone } from "@/lib/br";
import { cn } from "@/lib/cn";
import { formatBRL, installmentLabel } from "@/lib/money";

type Method = "pix" | "cartao" | "boleto";

const methods: { id: Method; label: string; note: string; icon: LucideIcon }[] = [
  { id: "pix", label: "Pix", note: "Aprovação em instantes", icon: QrCode },
  { id: "cartao", label: "Cartão de crédito", note: "Parcelado", icon: CreditCard },
  { id: "boleto", label: "Boleto", note: "Compensa em até 3 dias úteis", icon: Barcode },
];

const field =
  "field mt-1.5 block min-h-12 w-full rounded-control border border-line-strong bg-surface px-4 py-3 text-ink placeholder:text-ink-soft/70";

function FieldError({ id, text }: { id: string; text?: string }) {
  return text ? (
    <p id={id} className="mt-1.5 text-sm font-semibold text-red-700 dark:text-red-300">
      {text}
    </p>
  ) : null;
}

export function CheckoutForm({
  course,
  defaults,
  termsVersion,
  gateway,
  initialError,
}: {
  course: { id: string; slug: string; title: string; priceCents: number; listCents: number | null; maxInstallments: number };
  defaults: { phone: string | null; cpf: string | null };
  termsVersion: string;
  /** Nome do gateway mostrado ao aluno (ex.: "Mercado Pago"). */
  gateway: string;
  /** Mensagem mostrada ao abrir (ex.: pagamento recusado na tela anterior). */
  initialError?: string;
}) {
  const [state, action, pending] = useActionState<CheckoutState, FormData>(startCheckoutAction, initialError ? { error: initialError } : {});
  const fe = state.fieldErrors ?? {};
  const [method, setMethod] = useState<Method>("pix");
  const [installments, setInstallments] = useState(course.maxInstallments);
  const [phone, setPhone] = useState(defaults.phone ? formatPhone(defaults.phone) : "");
  const [cpf, setCpf] = useState(defaults.cpf ? formatCpf(defaults.cpf) : "");
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discount: number; amount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [checking, startCheck] = useTransition();

  const amount = coupon?.amount ?? course.priceCents;
  const maxN = course.maxInstallments;

  function applyCoupon() {
    const code = couponInput.trim();
    if (!code) return;
    startCheck(async () => {
      const q = await quoteAction(course.id, code);
      if ("error" in q && q.error) {
        setCoupon(null);
        setCouponMsg(q.error);
      } else if ("amount_cents" in q) {
        setCoupon({ code: q.coupon ?? code.toUpperCase(), discount: q.discount_cents, amount: q.amount_cents });
        setCouponMsg(null);
      }
    });
  }

  return (
    <form action={action} className="grid gap-8 lg:grid-cols-12 lg:gap-10" noValidate>
      <input type="hidden" name="slug" value={course.slug} />
      <input type="hidden" name="coupon" value={coupon?.code ?? ""} />

      <div className="space-y-8 lg:col-span-7">
        {/* 1. Dados */}
        <fieldset className="card p-6 sm:p-7">
          <legend className="sr-only">Seus dados</legend>
          <p aria-hidden className="text-lg font-bold text-navy-900">
            1. Seus dados
          </p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="phone" className="font-semibold text-navy-900">
                WhatsApp
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder="(22) 99999-9999"
                value={phone}
                onChange={(e) => setPhone(formatPhone(e.target.value))}
                required
                className={field}
                aria-invalid={fe.phone ? true : undefined}
                aria-describedby={fe.phone ? "phone-erro" : undefined}
              />
              <FieldError id="phone-erro" text={fe.phone} />
            </div>
            <div>
              <label htmlFor="cpf" className="font-semibold text-navy-900">
                CPF{" "}
                <span className="font-normal text-ink-soft">{method === "boleto" ? "(obrigatório no boleto)" : "(opcional)"}</span>
              </label>
              <input
                id="cpf"
                name="cpf"
                inputMode="numeric"
                autoComplete="off"
                placeholder="000.000.000-00"
                value={cpf}
                onChange={(e) => setCpf(formatCpf(e.target.value))}
                required={method === "boleto"}
                className={field}
                aria-invalid={fe.cpf ? true : undefined}
                aria-describedby={fe.cpf ? "cpf-erro" : undefined}
              />
              <FieldError id="cpf-erro" text={fe.cpf} />
            </div>
          </div>
        </fieldset>

        {/* 2. Pagamento */}
        <fieldset className="card p-6 sm:p-7">
          <legend className="sr-only">Forma de pagamento</legend>
          <p aria-hidden className="text-lg font-bold text-navy-900">
            2. Forma de pagamento
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {methods.map((m) => {
              const on = method === m.id;
              return (
                <label
                  key={m.id}
                  className={cn(
                    "relative flex min-h-24 cursor-pointer flex-col gap-1 rounded-card border p-4 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--ring)]",
                    on ? "border-primary bg-tint" : "border-line-strong hover:border-navy-900",
                  )}
                >
                  <input
                    type="radio"
                    name="method"
                    value={m.id}
                    checked={on}
                    onChange={() => setMethod(m.id)}
                    className="sr-only"
                  />
                  <m.icon className={cn("size-5", on ? "text-brand" : "text-ink-soft")} aria-hidden />
                  <span className="font-semibold text-navy-900">{m.label}</span>
                  <span className="text-sm text-ink-soft">
                    {m.id === "cartao" && maxN > 1 ? `Em até ${maxN}x` : m.note}
                  </span>
                </label>
              );
            })}
          </div>

          {method === "cartao" && maxN > 1 && (
            <div className="mt-5">
              <label htmlFor="installments" className="font-semibold text-navy-900">
                Parcelas
              </label>
              <select
                id="installments"
                name="installments"
                value={installments}
                onChange={(e) => setInstallments(Number(e.target.value))}
                className={cn(field, "appearance-auto")}
              >
                {Array.from({ length: maxN }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {installmentLabel(amount, n)}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-sm text-ink-soft">
                Você confirma as parcelas na página do {gateway}, que pode aplicar juros conforme o cartão.
              </p>
            </div>
          )}
          {method !== "cartao" && <input type="hidden" name="installments" value="1" />}
        </fieldset>
      </div>

      {/* Resumo */}
      <div className="lg:col-span-5">
        <div className="card p-6 sm:p-7">
          <p className="text-lg font-bold text-navy-900">Resumo do pedido</p>
          <p className="mt-3 font-semibold text-ink">{course.title}</p>

          <dl className="mt-5 space-y-2 border-t border-line pt-5 text-sm">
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
              <dd className="text-ink">{formatBRL(course.priceCents)}</dd>
            </div>
            {coupon && (
              <div className="flex justify-between text-brand">
                <dt>Cupom {coupon.code}</dt>
                <dd>− {formatBRL(coupon.discount)}</dd>
              </div>
            )}
            <div className="flex items-baseline justify-between border-t border-line pt-3">
              <dt className="font-semibold text-navy-900">Total</dt>
              <dd className="font-display text-2xl font-bold text-navy-900">{formatBRL(amount)}</dd>
            </div>
            {method === "cartao" && installments > 1 && (
              <p className="text-right text-ink-soft">{installmentLabel(amount, installments)}</p>
            )}
          </dl>

          <div className="mt-5">
            <label htmlFor="coupon-input" className="text-sm font-semibold text-navy-900">
              Cupom de desconto
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id="coupon-input"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ""))}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    applyCoupon();
                  }
                }}
                maxLength={30}
                autoComplete="off"
                className={cn(field, "mt-0 min-h-11 uppercase")}
                aria-describedby={couponMsg || fe.coupon ? "coupon-erro" : undefined}
              />
              <Button type="button" variant="secondary" onClick={applyCoupon} disabled={checking || !couponInput.trim()}>
                {checking ? "..." : "Aplicar"}
              </Button>
            </div>
            <FieldError id="coupon-erro" text={couponMsg ?? fe.coupon} />
            {coupon && (
              <button
                type="button"
                onClick={() => {
                  setCoupon(null);
                  setCouponInput("");
                }}
                className="mt-1.5 text-sm font-semibold text-brand underline underline-offset-2"
              >
                Remover cupom
              </button>
            )}
          </div>

          <label className="mt-6 flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              name="terms"
              className="mt-0.5 size-5 shrink-0 accent-[var(--primary)]"
              aria-invalid={fe.terms ? true : undefined}
              aria-describedby={fe.terms ? "terms-erro" : undefined}
            />
            <span className="text-ink">
              Li e aceito os{" "}
              <Link href="/termos" target="_blank" className="font-semibold text-brand underline underline-offset-2">
                termos de uso e o contrato
              </Link>{" "}
              (versão {termsVersion}) e a{" "}
              <Link href="/privacidade" target="_blank" className="font-semibold text-brand underline underline-offset-2">
                política de privacidade
              </Link>
              .
            </span>
          </label>
          <FieldError id="terms-erro" text={fe.terms} />

          {state.error && (
            <p role="alert" className="mt-5 rounded-card border border-red-300 bg-red-50 p-4 text-sm font-medium text-red-800 dark:border-red-400/40 dark:bg-red-950/40 dark:text-red-200">
              {state.error}
            </p>
          )}

          <Button type="submit" size="lg" className="mt-6 w-full" disabled={pending} aria-busy={pending}>
            {pending ? "Preparando o pagamento..." : `Ir para o pagamento · ${formatBRL(amount)}`}
          </Button>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-ink-soft">
            <Lock className="size-3.5" aria-hidden /> Pagamento no ambiente seguro do {gateway}. Seus dados de cartão não passam pelo nosso site.
          </p>
        </div>
      </div>
    </form>
  );
}
