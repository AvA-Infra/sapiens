"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Barcode, CreditCard, Lock, QrCode, Tag, X, type LucideIcon } from "lucide-react";
import { TermsContent } from "@/components/legal/TermsContent";
import { Button } from "@/components/ui/Button";
import { onlyDigits } from "@/lib/br";
import { cn } from "@/lib/cn";
import { formatCep } from "@/lib/demo/format";
import type { Address, CheckoutCourse, PayMethod } from "@/lib/demo/store";
import { formatBRL, installmentLabel } from "@/lib/money";
import { cotar, PIX_MINUTES, type Cotacao } from "@/lib/payments/mock";
import { Field, Modal, Spinner, TrustBadges, inputClass } from "../ui";
import { CardForm, cardErrors, cardIds, emptyCard, type CardData } from "./CardForm";

const methods: { id: PayMethod; label: string; note: string; icon: LucideIcon; badge?: string }[] = [
  { id: "pix", label: "Pix", note: "Aprovação imediata", icon: QrCode, badge: "Recomendado" },
  { id: "cartao", label: "Cartão de crédito", note: "Em até 12x", icon: CreditCard },
  { id: "boleto", label: "Boleto", note: "Até 3 dias úteis", icon: Barcode },
];

const emptyAddress = (): Address => ({ cep: "", rua: "", numero: "", complemento: "", bairro: "", cidade: "", uf: "" });
type AddrKey = "cep" | "rua" | "numero" | "bairro" | "cidade" | "uf";

function addressErrors(a: Address): Record<AddrKey, string | null> {
  return {
    cep: onlyDigits(a.cep).length !== 8 ? "Informe o CEP com 8 números." : null,
    rua: !a.rua.trim() ? "Informe a rua." : null,
    numero: !a.numero.trim() ? "Informe o número." : null,
    bairro: !a.bairro.trim() ? "Informe o bairro." : null,
    cidade: !a.cidade.trim() ? "Informe a cidade." : null,
    uf: !/^[A-Za-z]{2}$/.test(a.uf.trim()) ? "UF com 2 letras." : null,
  };
}

function CouponField({ course, quote, onApply }: { course: CheckoutCourse; quote: Cotacao; onApply: (q: Cotacao) => void }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  function apply() {
    const q = cotar(course, code);
    if (q.error) {
      setError(q.error);
      return;
    }
    setError(null);
    onApply(q);
  }

  if (quote.coupon) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-control border border-primary bg-tint px-4 py-3">
        <p className="flex items-center gap-2 text-sm font-semibold text-brand">
          <Tag className="size-4" aria-hidden /> Cupom {quote.coupon} aplicado: − {formatBRL(quote.discountCents)}
        </p>
        <button
          type="button"
          onClick={() => {
            onApply(cotar(course, null));
            setCode("");
          }}
          className="grid size-11 place-items-center rounded-full text-ink-soft hover:bg-surface hover:text-navy-900"
          aria-label={`Remover cupom ${quote.coupon}`}
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    );
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="flex min-h-11 items-center gap-2 font-semibold text-brand">
        <Tag className="size-4" aria-hidden /> Tenho um cupom de desconto
      </button>
    );
  }

  return (
    <div>
      <label htmlFor="cupom" className="font-semibold text-navy-900">
        Cupom de desconto
      </label>
      <div className="mt-1.5 flex gap-2">
        <input
          id="cupom"
          value={code}
          autoFocus
          autoComplete="off"
          autoCapitalize="characters"
          maxLength={30}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ""));
            setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              apply();
            }
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "cupom-erro" : "cupom-dica"}
          className={cn(inputClass, "mt-0 uppercase")}
        />
        <Button variant="secondary" onClick={apply} disabled={!code}>
          Aplicar
        </Button>
      </div>
      {error ? (
        <p id="cupom-erro" role="alert" className="mt-1.5 text-sm font-semibold text-red-700 dark:text-red-300">
          {error}
        </p>
      ) : (
        <p id="cupom-dica" className="mt-1.5 text-sm text-ink-soft">
          Cupom de teste: <span className="font-mono font-semibold">SAPIENS10</span> (10% de desconto).
        </p>
      )}
    </div>
  );
}

function BoletoAddress({ value, onChange, showErrors }: { value: Address; onChange: (a: Address) => void; showErrors: boolean }) {
  const [touched, setTouched] = useState<Partial<Record<AddrKey, boolean>>>({});
  const [looking, setLooking] = useState(false);
  const [found, setFound] = useState<string | null>(null);
  const latest = useRef(value);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    latest.current = value;
  });
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const errs = addressErrors(value);
  const show = (k: AddrKey) => (showErrors || touched[k] ? errs[k] : null);
  const touch = (k: AddrKey) => setTouched((t) => ({ ...t, [k]: true }));
  const set = (k: keyof Address, v: string) => onChange({ ...value, [k]: v });

  // Busca de CEP SIMULADA: nenhum serviço externo é chamado.
  function onCep(raw: string) {
    const cep = formatCep(raw);
    onChange({ ...value, cep });
    if (timer.current) clearTimeout(timer.current);
    if (onlyDigits(cep).length !== 8) {
      setLooking(false);
      return;
    }
    setLooking(true);
    setFound(null);
    timer.current = setTimeout(() => {
      const v = latest.current;
      setLooking(false);
      onChange({ ...v, rua: v.rua || "Avenida Vinte e Oito de Março", bairro: v.bairro || "Centro", cidade: "Campos dos Goytacazes", uf: "RJ" });
      setFound("Endereço preenchido pelo CEP (simulado). Confira e informe o número.");
      document.getElementById("e-numero")?.focus();
    }, 700);
  }

  return (
    <fieldset className="space-y-5 rounded-card border border-line p-5">
      <legend className="px-1 font-bold text-navy-900">Endereço de cobrança</legend>
      <p className="text-sm text-ink-soft">O boleto exige o endereço de quem paga.</p>
      <div className="grid gap-5 sm:grid-cols-[12rem_1fr] sm:items-end">
        <Field
          id="e-cep"
          label="CEP"
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder="00000-000"
          value={value.cep}
          onChange={(e) => onCep(e.target.value)}
          onBlur={() => touch("cep")}
          error={show("cep")}
        />
        <p aria-live="polite" className="min-h-6 pb-3 text-sm text-ink-soft">
          {looking ? (
            <span className="inline-flex items-center gap-2">
              <Spinner /> Buscando endereço...
            </span>
          ) : (
            found
          )}
        </p>
      </div>
      <Field id="e-rua" label="Rua" autoComplete="address-line1" value={value.rua} onChange={(e) => set("rua", e.target.value)} onBlur={() => touch("rua")} error={show("rua")} />
      <div className="grid grid-cols-2 gap-5">
        <Field id="e-numero" label="Número" inputMode="numeric" autoComplete="off" value={value.numero} onChange={(e) => set("numero", e.target.value)} onBlur={() => touch("numero")} error={show("numero")} />
        <Field id="e-comp" label="Complemento" optional autoComplete="address-line2" value={value.complemento} onChange={(e) => set("complemento", e.target.value)} />
      </div>
      <div className="grid gap-5 sm:grid-cols-[1fr_1fr_6rem]">
        <Field id="e-bairro" label="Bairro" autoComplete="off" value={value.bairro} onChange={(e) => set("bairro", e.target.value)} onBlur={() => touch("bairro")} error={show("bairro")} />
        <Field id="e-cidade" label="Cidade" autoComplete="address-level2" value={value.cidade} onChange={(e) => set("cidade", e.target.value)} onBlur={() => touch("cidade")} error={show("cidade")} />
        <Field id="e-uf" label="UF" autoComplete="address-level1" maxLength={2} value={value.uf} onChange={(e) => set("uf", e.target.value.toUpperCase())} onBlur={() => touch("uf")} error={show("uf")} />
      </div>
    </fieldset>
  );
}

export type PayRequest = { method: PayMethod; installments: number; cardNumber?: string; address: Address | null };

/** Etapa 3: cupom, forma de pagamento, termos e o botão de pagar. */
export function StepPayment({
  course,
  quote,
  onQuote,
  method,
  onMethod,
  installments,
  onInstallments,
  busy,
  error,
  onPay,
}: {
  course: CheckoutCourse;
  quote: Cotacao;
  onQuote: (q: Cotacao) => void;
  method: PayMethod;
  onMethod: (m: PayMethod) => void;
  installments: number;
  onInstallments: (n: number) => void;
  busy: boolean;
  error: string | null;
  onPay: (r: PayRequest) => void;
}) {
  const [card, setCard] = useState<CardData>(emptyCard);
  const [address, setAddress] = useState<Address>(emptyAddress);
  const [terms, setTerms] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [modal, setModal] = useState<"termos" | "contrato" | null>(null);

  const total = quote.totalCents;
  const payLabel =
    method === "pix"
      ? `Gerar Pix · ${formatBRL(total)}`
      : method === "boleto"
        ? `Gerar boleto · ${formatBRL(total)}`
        : `Pagar ${installments > 1 ? installmentLabel(total, installments) : formatBRL(total)}`;

  function submit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    if (method === "cartao") {
      const errs = cardErrors(card);
      const first = (Object.keys(errs) as (keyof CardData)[]).find((k) => errs[k]);
      if (first) return document.getElementById(cardIds[first])?.focus();
    }
    if (method === "boleto") {
      const errs = addressErrors(address);
      const first = (Object.keys(errs) as AddrKey[]).find((k) => errs[k]);
      if (first) return document.getElementById(first === "cep" ? "e-cep" : `e-${first}`)?.focus();
    }
    if (!terms) return document.getElementById("aceite")?.focus();
    onPay({ method, installments, cardNumber: method === "cartao" ? card.number : undefined, address: method === "boleto" ? address : null });
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-8">
      <CouponField course={course} quote={quote} onApply={onQuote} />

      <fieldset>
        <legend className="font-bold text-navy-900">Forma de pagamento</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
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
                <input type="radio" name="metodo" value={m.id} checked={on} onChange={() => onMethod(m.id)} className="sr-only" />
                <span className="flex items-center justify-between gap-2">
                  <m.icon className={cn("size-5", on ? "text-brand" : "text-ink-soft")} aria-hidden />
                  {m.badge && <span className="rounded-full bg-primary px-2 py-0.5 text-[0.7rem] font-semibold text-on-primary">{m.badge}</span>}
                </span>
                <span className="font-semibold text-navy-900">{m.label}</span>
                <span className="text-sm text-ink-soft">{m.id === "cartao" ? `Em até ${course.maxInstallments}x` : m.note}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div>
        {method === "pix" && (
          <div className="flex gap-4 rounded-card bg-soft p-5">
            <QrCode className="size-6 shrink-0 text-brand" aria-hidden />
            <div className="text-sm text-ink-soft">
              <p className="font-semibold text-navy-900">Aprovação imediata</p>
              <p className="mt-1">
                Ao confirmar, mostramos o QR Code e o código copia e cola. Ele vale por {PIX_MINUTES} minutos e a matrícula é liberada
                assim que o pagamento cai.
              </p>
            </div>
          </div>
        )}
        {method === "cartao" && (
          <CardForm
            card={card}
            onChange={setCard}
            installments={installments}
            onInstallments={onInstallments}
            totalCents={total}
            maxInstallments={course.maxInstallments}
            showErrors={submitted}
          />
        )}
        {method === "boleto" && (
          <div className="space-y-5">
            <div className="flex gap-4 rounded-card bg-soft p-5">
              <Barcode className="size-6 shrink-0 text-brand" aria-hidden />
              <p className="text-sm text-ink-soft">
                <span className="block font-semibold text-navy-900">Compensação em até 3 dias úteis</span>
                A matrícula é liberada quando o banco confirmar o pagamento. Para começar hoje, prefira o Pix.
              </p>
            </div>
            <BoletoAddress value={address} onChange={setAddress} showErrors={submitted} />
          </div>
        )}
      </div>

      <div>
        <label className="flex items-start gap-3">
          <input
            id="aceite"
            type="checkbox"
            checked={terms}
            onChange={(e) => setTerms(e.target.checked)}
            aria-invalid={submitted && !terms ? true : undefined}
            aria-describedby={submitted && !terms ? "aceite-erro" : undefined}
            className="mt-0.5 size-5 shrink-0 accent-[var(--primary)]"
          />
          <span className="text-ink">
            Li e aceito os{" "}
            <button type="button" onClick={() => setModal("termos")} className="font-semibold text-brand underline underline-offset-2">
              Termos de uso
            </button>{" "}
            e o{" "}
            <button type="button" onClick={() => setModal("contrato")} className="font-semibold text-brand underline underline-offset-2">
              Contrato de prestação de serviços
            </button>
            .
          </span>
        </label>
        {submitted && !terms && (
          <p id="aceite-erro" className="mt-1.5 pl-8 text-sm font-semibold text-red-700 dark:text-red-300">
            Para continuar, aceite os termos e o contrato.
          </p>
        )}
      </div>

      {error && (
        <p role="alert" className="rounded-card border border-red-300 bg-red-50 p-4 text-sm font-medium text-red-800 dark:border-red-400/40 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </p>
      )}

      <div className="space-y-4">
        <Button type="submit" size="lg" className="w-full" disabled={busy} aria-busy={busy}>
          {busy ? (
            <>
              <Spinner /> Processando pagamento…
            </>
          ) : (
            <>
              <Lock className="size-4" aria-hidden /> {payLabel}
            </>
          )}
        </Button>
        <TrustBadges />
      </div>
      <p aria-live="polite" className="sr-only">
        {busy ? "Processando pagamento, aguarde." : ""}
      </p>

      <Modal open={modal === "termos"} onClose={() => setModal(null)} title="Termos de uso">
        <TermsContent className="space-y-4 text-base" />
      </Modal>
      <Modal open={modal === "contrato"} onClose={() => setModal(null)} title="Contrato de prestação de serviços">
        <div className="space-y-4">
          <p className="rounded-card border border-dashed border-highlight/50 bg-soft p-4 text-ink-soft">
            <strong className="font-mono text-sm text-brand">[PREENCHER]</strong> Texto do contrato de prestação de serviços educacionais
            (objeto, valor e forma de pagamento, vigência, cancelamento e reembolso, incluindo o direito de desistir em 7 dias nas
            compras online, art. 49 do CDC). Revisar com um advogado.
          </p>
        </div>
      </Modal>
    </form>
  );
}
