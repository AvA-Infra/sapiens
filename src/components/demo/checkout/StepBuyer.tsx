"use client";

import type { FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { formatCpf, formatPhone, isValidCpf, normalizePhone, onlyDigits } from "@/lib/br";
import { formatDate, fullName, isValidBirth, isValidEmail } from "@/lib/demo/format";
import type { Person } from "@/lib/demo/store";
import { Field, useTouched } from "../ui";

export type BuyerData = { cpf: string; birth: string; otherPayer: boolean; payer: Person };

export const emptyBuyer = (): BuyerData => ({
  cpf: "",
  birth: "",
  otherPayer: false,
  payer: { nome: "", cpf: "", email: "", phone: "" },
});

type Key = "cpf" | "birth" | "pnome" | "pcpf" | "pemail" | "pphone";

export function buyerErrors(b: BuyerData): Record<Key, string | null> {
  return {
    cpf: !onlyDigits(b.cpf) ? "Informe seu CPF." : !isValidCpf(b.cpf) ? "CPF inválido. Confira os números." : null,
    birth: !b.birth ? "Informe sua data de nascimento." : !isValidBirth(b.birth) ? "Data inválida. Use dia/mês/ano." : null,
    pnome: b.otherPayer && !fullName(b.payer.nome) ? "Informe nome e sobrenome do responsável." : null,
    pcpf: b.otherPayer && !isValidCpf(b.payer.cpf) ? "CPF do responsável inválido." : null,
    pemail: b.otherPayer && !isValidEmail(b.payer.email) ? "E-mail do responsável inválido." : null,
    pphone: b.otherPayer && !normalizePhone(b.payer.phone) ? "Informe o WhatsApp do responsável com DDD." : null,
  };
}

const ids: Record<Key, string> = { cpf: "d-cpf", birth: "d-birth", pnome: "d-pnome", pcpf: "d-pcpf", pemail: "d-pemail", pphone: "d-pphone" };

/** Etapa 2: dados de quem compra e, se for o caso, do responsável financeiro. */
export function StepBuyer({ value, onChange, onDone }: { value: BuyerData; onChange: (b: BuyerData) => void; onDone: () => void }) {
  const t = useTouched<Key>();
  const errs = buyerErrors(value);
  const setPayer = (k: keyof Person, v: string) => onChange({ ...value, payer: { ...value.payer, [k]: v } });

  function submit(e: FormEvent) {
    e.preventDefault();
    t.submit();
    const first = (Object.keys(errs) as Key[]).find((k) => errs[k]);
    if (first) {
      document.getElementById(ids[first])?.focus();
      return;
    }
    onDone();
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id={ids.cpf}
          label="CPF"
          inputMode="numeric"
          autoComplete="off"
          placeholder="000.000.000-00"
          value={value.cpf}
          onChange={(e) => onChange({ ...value, cpf: formatCpf(e.target.value) })}
          onBlur={() => t.touch("cpf")}
          error={t.show("cpf") || onlyDigits(value.cpf).length === 11 ? errs.cpf : null}
        />
        <Field
          id={ids.birth}
          label="Data de nascimento"
          inputMode="numeric"
          autoComplete="bday"
          placeholder="dd/mm/aaaa"
          value={value.birth}
          onChange={(e) => onChange({ ...value, birth: formatDate(e.target.value) })}
          onBlur={() => t.touch("birth")}
          error={t.show("birth") || value.birth.length === 10 ? errs.birth : null}
        />
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-card border border-line-strong p-4 has-[:checked]:border-primary has-[:checked]:bg-tint">
        <input
          type="checkbox"
          checked={value.otherPayer}
          onChange={(e) => onChange({ ...value, otherPayer: e.target.checked })}
          aria-controls="responsavel"
          className="mt-0.5 size-5 shrink-0 accent-[var(--primary)]"
        />
        <span>
          <span className="block font-semibold text-navy-900">Quem vai pagar é outra pessoa (pai, mãe ou responsável)</span>
          <span className="mt-0.5 block text-sm text-ink-soft">A cobrança e o recibo saem no nome do responsável financeiro.</span>
        </span>
      </label>

      {value.otherPayer && (
        <fieldset id="responsavel" className="space-y-5 rounded-card border border-line p-5">
          <legend className="px-1 font-bold text-navy-900">Responsável financeiro</legend>
          <Field
            id={ids.pnome}
            label="Nome completo"
            autoComplete="off"
            value={value.payer.nome}
            onChange={(e) => setPayer("nome", e.target.value)}
            onBlur={() => t.touch("pnome")}
            error={t.show("pnome") ? errs.pnome : null}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              id={ids.pcpf}
              label="CPF"
              inputMode="numeric"
              autoComplete="off"
              placeholder="000.000.000-00"
              value={value.payer.cpf}
              onChange={(e) => setPayer("cpf", formatCpf(e.target.value))}
              onBlur={() => t.touch("pcpf")}
              error={t.show("pcpf") || onlyDigits(value.payer.cpf).length === 11 ? errs.pcpf : null}
            />
            <Field
              id={ids.pphone}
              label="WhatsApp"
              type="tel"
              inputMode="tel"
              autoComplete="off"
              placeholder="(22) 99999-9999"
              value={value.payer.phone}
              onChange={(e) => setPayer("phone", formatPhone(e.target.value))}
              onBlur={() => t.touch("pphone")}
              error={t.show("pphone") ? errs.pphone : null}
            />
          </div>
          <Field
            id={ids.pemail}
            label="E-mail"
            type="email"
            inputMode="email"
            autoComplete="off"
            value={value.payer.email}
            onChange={(e) => setPayer("email", e.target.value)}
            onBlur={() => t.touch("pemail")}
            error={t.show("pemail") ? errs.pemail : null}
          />
        </fieldset>
      )}

      <Button type="submit" size="lg" className="w-full sm:w-auto">
        Continuar para o pagamento
      </Button>
    </form>
  );
}
