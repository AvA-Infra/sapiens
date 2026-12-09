"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { onlyDigits } from "@/lib/br";
import { formatCard, formatExpiry, isValidExpiry } from "@/lib/demo/format";
import { formatBRL, installmentLabel, installmentValue } from "@/lib/money";
import { testCardResult } from "@/lib/payments/mock";
import { Field, inputClass } from "../ui";

export type CardData = { number: string; holder: string; expiry: string; cvv: string };
export const emptyCard = (): CardData => ({ number: "", holder: "", expiry: "", cvv: "" });

type Key = keyof CardData;

export function cardErrors(c: CardData): Record<Key, string | null> {
  const digits = onlyDigits(c.number);
  return {
    number:
      digits.length < 16
        ? "Informe os 16 números do cartão."
        : !testCardResult(digits)
          ? "Na demonstração, use o cartão de teste 4242 4242 4242 4242."
          : null,
    holder: c.holder.trim().split(/\s+/).length < 2 ? "Digite o nome como está no cartão." : null,
    expiry: !isValidExpiry(c.expiry) ? "Validade inválida ou vencida (MM/AA)." : null,
    cvv: onlyDigits(c.cvv).length < 3 ? "O CVV tem 3 números, no verso do cartão." : null,
  };
}

export const cardIds: Record<Key, string> = { number: "c-number", holder: "c-holder", expiry: "c-expiry", cvv: "c-cvv" };

/** Cartão desenhado (sem marca de bandeira real), com frente e verso. */
function CardPreview({ card, flipped }: { card: CardData; flipped: boolean }) {
  const digits = onlyDigits(card.number).padEnd(16, "•");
  const groups = digits.match(/.{1,4}/g) ?? [];
  return (
    <div aria-hidden className="card-3d mx-auto w-full max-w-[22rem]">
      <div className="card-3d-inner relative aspect-[1.586] w-full" data-flipped={flipped}>
        <div className="card-face absolute inset-0 flex flex-col justify-between rounded-2xl bg-[linear-gradient(135deg,#0B2545_0%,#1F4FBF_70%,#3E9BE0_100%)] p-5 text-white shadow-pop">
          <div className="flex items-start justify-between">
            <span className="h-8 w-11 rounded-md bg-[linear-gradient(135deg,#f5d77a,#c9a227)] opacity-90" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">Crédito</span>
          </div>
          <p className="font-mono text-[1.15rem] tracking-[0.12em] sm:text-xl">{groups.join(" ")}</p>
          <div className="flex items-end justify-between gap-4 text-xs uppercase">
            <span className="min-w-0">
              <span className="block text-[0.6rem] tracking-[0.15em] text-white/60">Nome</span>
              <span className="block truncate font-semibold tracking-wider">{card.holder.trim() || "Seu nome aqui"}</span>
            </span>
            <span className="shrink-0">
              <span className="block text-[0.6rem] tracking-[0.15em] text-white/60">Validade</span>
              <span className="block font-mono font-semibold">{card.expiry || "MM/AA"}</span>
            </span>
          </div>
        </div>
        <div className="card-face card-back absolute inset-0 flex flex-col justify-center gap-4 rounded-2xl bg-[linear-gradient(135deg,#1F4FBF_0%,#0B2545_100%)] text-white shadow-pop">
          <span className="h-10 w-full bg-navy-900/90" />
          <div className="flex items-center gap-3 px-5">
            <span className="h-9 flex-1 rounded bg-white/85" />
            <span className="grid h-9 w-14 place-items-center rounded bg-white font-mono font-bold text-navy-900">
              {onlyDigits(card.cvv).padEnd(3, "•")}
            </span>
          </div>
          <p className="px-5 text-[0.6rem] uppercase tracking-[0.15em] text-white/60">Código de segurança</p>
        </div>
      </div>
    </div>
  );
}

export function CardForm({
  card,
  onChange,
  installments,
  onInstallments,
  totalCents,
  maxInstallments,
  showErrors,
}: {
  card: CardData;
  onChange: (c: CardData) => void;
  installments: number;
  onInstallments: (n: number) => void;
  totalCents: number;
  maxInstallments: number;
  showErrors: boolean;
}) {
  const [touched, setTouched] = useState<Partial<Record<Key, boolean>>>({});
  const [flipped, setFlipped] = useState(false);
  const errs = cardErrors(card);
  const show = (k: Key) => (showErrors || touched[k] ? errs[k] : null);
  const touch = (k: Key) => setTouched((t) => ({ ...t, [k]: true }));

  return (
    <div className="space-y-6">
      <CardPreview card={card} flipped={flipped} />
      <p className="rounded-control bg-soft px-4 py-3 text-sm text-ink-soft">
        Cartões de teste: <span className="font-mono font-semibold text-navy-900">4242 4242 4242 4242</span> (aprovado) ou{" "}
        <span className="font-mono font-semibold text-navy-900">4000 0000 0000 0002</span> (recusado). Os dados do cartão não são
        salvos nem enviados.
      </p>
      <Field
        id={cardIds.number}
        label="Número do cartão"
        inputMode="numeric"
        autoComplete="cc-number"
        placeholder="0000 0000 0000 0000"
        value={card.number}
        onChange={(e) => onChange({ ...card, number: formatCard(e.target.value) })}
        onBlur={() => touch("number")}
        error={show("number") ?? (onlyDigits(card.number).length === 16 ? errs.number : null)}
      />
      <Field
        id={cardIds.holder}
        label="Nome impresso no cartão"
        autoComplete="cc-name"
        autoCapitalize="characters"
        value={card.holder}
        onChange={(e) => onChange({ ...card, holder: e.target.value.toUpperCase().replace(/[^A-ZÀ-Ý\s]/g, "") })}
        onBlur={() => touch("holder")}
        error={show("holder")}
      />
      <div className="grid grid-cols-2 gap-5">
        <Field
          id={cardIds.expiry}
          label="Validade"
          inputMode="numeric"
          autoComplete="cc-exp"
          placeholder="MM/AA"
          value={card.expiry}
          onChange={(e) => onChange({ ...card, expiry: formatExpiry(e.target.value) })}
          onBlur={() => touch("expiry")}
          error={show("expiry") ?? (card.expiry.length === 5 ? errs.expiry : null)}
        />
        <Field
          id={cardIds.cvv}
          label="CVV"
          inputMode="numeric"
          autoComplete="cc-csc"
          placeholder="123"
          maxLength={3}
          value={card.cvv}
          onChange={(e) => onChange({ ...card, cvv: onlyDigits(e.target.value).slice(0, 3) })}
          onFocus={() => setFlipped(true)}
          onBlur={() => {
            setFlipped(false);
            touch("cvv");
          }}
          error={show("cvv")}
        />
      </div>
      <div>
        <label htmlFor="c-parcelas" className="font-semibold text-navy-900">
          Parcelas
        </label>
        <select
          id="c-parcelas"
          value={installments}
          onChange={(e) => onInstallments(Number(e.target.value))}
          className={cn(inputClass, "appearance-auto")}
        >
          {Array.from({ length: maxInstallments }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n === 1 ? `1x de ${formatBRL(totalCents)} (à vista)` : `${installmentLabel(totalCents, n)} · total ${formatBRL(installmentValue(totalCents, n) * n)}`}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
