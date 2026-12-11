"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Check, Copy, MessageCircle } from "lucide-react";
import { ActionForm, ErrorsProvider, Field } from "@/components/painel/forms";
import { whatsappMessages } from "@/config/brand";
import { site, whatsappTo } from "@/config/site";
import { createStudent, reissueToken, updateStudent, type TokenState } from "@/lib/pism/admin-actions";

type Turma = { id: string; nome: string };
export type StudentValues = {
  id?: string;
  nome?: string;
  whatsapp?: string;
  email?: string | null;
  turma_id?: string;
  inicio?: string;
  vencimento?: string;
  responsavel_nome?: string | null;
  responsavel_whatsapp?: string | null;
  observacoes?: string | null;
};

function StudentFields({ turmas, v }: { turmas: Turma[]; v: StudentValues }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field name="nome" label="Nome completo" className="sm:col-span-2">
        <input id="f-nome" name="nome" defaultValue={v.nome} required className="input" autoComplete="off" />
      </Field>
      <Field name="whatsapp" label="WhatsApp do aluno" hint="Com DDD. É por aqui que o token vai.">
        <input id="f-whatsapp" name="whatsapp" defaultValue={v.whatsapp} required inputMode="tel" className="input" />
      </Field>
      <Field name="email" label="E-mail (opcional)" hint="O aluno escolhe o e-mail na ativação.">
        <input id="f-email" name="email" type="email" defaultValue={v.email ?? ""} className="input" />
      </Field>
      <Field name="turma_id" label="Turma" className="sm:col-span-2">
        <select id="f-turma_id" name="turma_id" defaultValue={v.turma_id ?? turmas[0]?.id} className="input">
          {turmas.map((t) => (
            <option key={t.id} value={t.id}>
              {t.nome}
            </option>
          ))}
        </select>
      </Field>
      <Field name="inicio" label="Início do acesso">
        <input id="f-inicio" name="inicio" type="date" defaultValue={v.inicio} required className="input" />
      </Field>
      <Field name="vencimento" label="Vencimento">
        <input id="f-vencimento" name="vencimento" type="date" defaultValue={v.vencimento} required className="input" />
      </Field>
      <Field name="responsavel_nome" label="Responsável (se menor)">
        <input id="f-responsavel_nome" name="responsavel_nome" defaultValue={v.responsavel_nome ?? ""} className="input" />
      </Field>
      <Field name="responsavel_whatsapp" label="WhatsApp do responsável">
        <input id="f-responsavel_whatsapp" name="responsavel_whatsapp" defaultValue={v.responsavel_whatsapp ?? ""} inputMode="tel" className="input" />
      </Field>
      <Field name="observacoes" label="Observações internas" className="sm:col-span-2">
        <textarea id="f-observacoes" name="observacoes" defaultValue={v.observacoes ?? ""} rows={2} className="input" />
      </Field>
    </div>
  );
}

/** Mostra o token recém-gerado (só desta vez) com copiar e enviar pelo WhatsApp. */
export function TokenReveal({ state }: { state: TokenState }) {
  const [copied, setCopied] = useState(false);
  if (!state.token || !state.nome || !state.whatsapp) return null;
  const msg = whatsappMessages.ativacao(state.nome.split(" ")[0], site.url, state.token);
  return (
    <div role="status" className="rounded-card border-2 border-emerald-600 bg-emerald-50 p-5 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-50">
      <p className="font-semibold">Token de ativação de {state.nome}</p>
      <p className="mt-2 select-all font-mono text-3xl font-bold tracking-wider">{state.token}</p>
      <p className="mt-1 text-sm">
        Vale até {state.expira ? new Date(state.expira).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "—"} e só pode ser usado uma vez. Ele não aparece de novo: se perder, gere outro.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <a href={whatsappTo(state.whatsapp, msg)} target="_blank" rel="noopener noreferrer" className="btn-press inline-flex min-h-11 items-center gap-2 rounded-xl bg-whatsapp px-4 font-semibold text-white">
          <MessageCircle className="size-5" aria-hidden /> Enviar pelo WhatsApp
        </a>
        <button
          type="button"
          onClick={() => navigator.clipboard.writeText(msg).then(() => setCopied(true))}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-emerald-700 px-4 font-semibold"
        >
          {copied ? <Check className="size-5" aria-hidden /> : <Copy className="size-5" aria-hidden />} {copied ? "Copiado" : "Copiar mensagem"}
        </button>
      </div>
    </div>
  );
}

export function NewStudentForm({ turmas, defaults }: { turmas: Turma[]; defaults: StudentValues }) {
  const [state, action, pending] = useActionState(createStudent, {} as TokenState);
  if (state.token) {
    return (
      <div className="space-y-4">
        <TokenReveal state={state} />
        <div className="flex flex-wrap gap-3">
          {/* Recarrega de propósito: volta o formulário ao estado inicial. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/painel/alunos/novo" className="inline-flex min-h-11 items-center rounded-xl bg-primary px-5 font-semibold text-on-primary">
            Cadastrar outro aluno
          </a>
          <Link href={`/painel/alunos/${state.acessoId}`} className="inline-flex min-h-11 items-center rounded-xl border border-line px-5 font-semibold">
            Ver ficha do aluno
          </Link>
        </div>
      </div>
    );
  }
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-5" noValidate>
      <ErrorsProvider errors={fe}>
        <StudentFields turmas={turmas} v={defaults} />
      </ErrorsProvider>
      {state.error ? <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-800">{state.error}</p> : null}
      <button type="submit" disabled={pending} className="btn-press min-h-12 rounded-xl bg-primary px-6 font-semibold text-on-primary disabled:opacity-60">
        {pending ? "Gerando..." : "Cadastrar e gerar token"}
      </button>
    </form>
  );
}

export function EditStudentForm({ turmas, v }: { turmas: Turma[]; v: StudentValues }) {
  return (
    <ActionForm action={updateStudent}>
      <input type="hidden" name="id" value={v.id} />
      <StudentFields turmas={turmas} v={v} />
    </ActionForm>
  );
}

export function ReissueTokenForm({ acessoId }: { acessoId: string }) {
  const [state, action, pending] = useActionState(reissueToken, {} as TokenState);
  return (
    <div className="space-y-3">
      {state.token ? <TokenReveal state={state} /> : null}
      {state.error ? <p role="alert" className="text-sm font-medium text-red-700">{state.error}</p> : null}
      <form action={action}>
        <input type="hidden" name="acesso_id" value={acessoId} />
        <button type="submit" disabled={pending} className="btn-press inline-flex min-h-11 items-center rounded-xl bg-primary px-4 font-semibold text-on-primary disabled:opacity-60">
          {pending ? "Gerando..." : state.token ? "Gerar outro token" : "Gerar novo token"}
        </button>
      </form>
    </div>
  );
}
