"use client";

import { useActionState } from "react";
import { ActionForm, ErrorsProvider, Field, GroupError } from "@/components/painel/forms";
import { createTeacher, saveConfig, saveTeacherDisciplines, saveTurma, type TeacherState } from "@/lib/pism/admin-actions";

type Opt = { id: string; nome: string };

export function TurmaForm({ v, profs }: { v?: { id: string; nome: string; tipo: string; ano: number | null; modulos: number[]; ativa: boolean; professores: string[] }; profs: Opt[] }) {
  return (
    <ActionForm action={saveTurma} resetOnOk={!v} submitLabel={v ? "Salvar turma" : "Criar turma"}>
      <input type="hidden" name="id" value={v?.id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Field name="nome" label="Nome" className="sm:col-span-3">
          <input id="f-nome" name="nome" defaultValue={v?.nome} className="input" placeholder="PISM 1 · 2027" />
        </Field>
        <Field name="tipo" label="Tipo">
          <select id="f-tipo" name="tipo" defaultValue={v?.tipo ?? "pism1"} className="input">
            <option value="pism1">PISM 1</option>
            <option value="pism2">PISM 2</option>
            <option value="pism3">PISM 3</option>
            <option value="revisao">Revisão</option>
            <option value="demo">Demonstração</option>
          </select>
        </Field>
        <Field name="ano" label="Ano">
          <input id="f-ano" name="ano" type="number" defaultValue={v?.ano ?? new Date().getFullYear() + 1} className="input" />
        </Field>
        <label className="flex items-center gap-2 self-end pb-3 font-semibold">
          <input type="checkbox" name="ativa" defaultChecked={v?.ativa ?? true} className="size-5" /> Ativa
        </label>
      </div>
      <fieldset>
        <legend className="text-sm font-semibold text-navy-900">Módulos que a turma vê</legend>
        <div className="mt-2 flex gap-4">
          {[1, 2, 3].map((m) => (
            <label key={m} className="flex items-center gap-2">
              <input type="checkbox" name="modulos" value={m} defaultChecked={v ? v.modulos.includes(m) : m === 1} className="size-5" /> Módulo {m}
            </label>
          ))}
        </div>
        <GroupError name="modulos" />
      </fieldset>
      {profs.length ? (
        <fieldset>
          <legend className="text-sm font-semibold text-navy-900">Professores da turma</legend>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
            {profs.map((p) => (
              <label key={p.id} className="flex items-center gap-2">
                <input type="checkbox" name="professores" value={p.id} defaultChecked={v?.professores.includes(p.id)} className="size-5" /> {p.nome}
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
    </ActionForm>
  );
}

export function TeacherCreateForm({ disciplinas }: { disciplinas: Opt[] }) {
  const [state, action, pending] = useActionState(createTeacher, {} as TeacherState);
  return (
    <ErrorsProvider errors={state.fieldErrors}>
      {state.senha ? (
        <div role="status" className="mb-5 rounded-card border-2 border-emerald-600 bg-emerald-50 p-4 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-50">
          <p className="font-semibold">Conta criada para {state.email}</p>
          <p className="mt-1 text-sm">Senha provisória (aparece só agora; peça para trocar em Perfil):</p>
          <p className="mt-1 select-all font-mono text-xl font-bold">{state.senha}</p>
        </div>
      ) : null}
      <form action={action} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="nome" label="Nome">
            <input id="f-nome" name="nome" className="input" />
          </Field>
          <Field name="email" label="E-mail">
            <input id="f-email" name="email" type="email" className="input" />
          </Field>
          <Field name="papel" label="Papel">
            <select id="f-papel" name="papel" className="input" defaultValue="professor">
              <option value="professor">Professor(a)</option>
              <option value="admin">Administração</option>
            </select>
          </Field>
        </div>
        <DisciplineChecks disciplinas={disciplinas} marcadas={[]} />
        {state.error ? <p role="alert" className="text-sm font-medium text-red-700">{state.error}</p> : null}
        <button type="submit" disabled={pending} className="btn-press min-h-11 rounded-xl bg-primary px-5 font-semibold text-on-primary disabled:opacity-60">
          {pending ? "Criando..." : "Criar conta"}
        </button>
      </form>
    </ErrorsProvider>
  );
}

function DisciplineChecks({ disciplinas, marcadas }: { disciplinas: Opt[]; marcadas: string[] }) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-navy-900">Pode editar aulas e questões de</legend>
      <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
        {disciplinas.map((d) => (
          <label key={d.id} className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="disciplinas" value={d.id} defaultChecked={marcadas.includes(d.id)} className="size-4" /> {d.nome}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function TeacherPermsForm({ id, papel, disciplinas, marcadas, self }: { id: string; papel: string; disciplinas: Opt[]; marcadas: string[]; self: boolean }) {
  return (
    <ActionForm action={saveTeacherDisciplines} submitLabel="Salvar permissões">
      <input type="hidden" name="professor_id" value={id} />
      {self ? (
        <input type="hidden" name="papel" value={papel} />
      ) : (
        <label className="block text-sm font-semibold text-navy-900">
          Papel
          <select name="papel" defaultValue={papel} className="input mt-1 max-w-xs">
            <option value="professor">Professor(a)</option>
            <option value="admin">Administração</option>
          </select>
        </label>
      )}
      <DisciplineChecks disciplinas={disciplinas} marcadas={marcadas} />
    </ActionForm>
  );
}

export function ConfigForm({ v }: { v: { prova_data: string; prova_rotulo: string; max: Record<1 | 2 | 3, number>; limite: number; validade: number } }) {
  return (
    <ActionForm action={saveConfig}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="prova_data" label="Data e hora da próxima prova" hint="Alimenta a contagem regressiva do site e da plataforma.">
          <input id="f-prova_data" name="prova_data" type="datetime-local" defaultValue={v.prova_data} className="input" />
        </Field>
        <Field name="prova_rotulo" label="Nome da prova na contagem">
          <input id="f-prova_rotulo" name="prova_rotulo" defaultValue={v.prova_rotulo} className="input" />
        </Field>
      </div>
      <fieldset>
        <legend className="text-sm font-semibold text-navy-900">Nota máxima de cada módulo (calculadora e projeção)</legend>
        <p className="text-xs text-ink-soft">Confira no edital vigente da COPESE/UFJF.</p>
        <div className="mt-2 grid grid-cols-3 gap-3">
          {([1, 2, 3] as const).map((m) => (
            <Field key={m} name={`max${m}`} label={`Módulo ${m}`}>
              <input id={`f-max${m}`} name={`max${m}`} type="number" step="0.1" defaultValue={v.max[m]} className="input" />
            </Field>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="limite_trocas_semana" label="Trocas de aparelho por semana">
          <input id="f-limite_trocas_semana" name="limite_trocas_semana" type="number" defaultValue={v.limite} className="input" />
        </Field>
        <Field name="token_validade_dias" label="Validade do token (dias)">
          <input id="f-token_validade_dias" name="token_validade_dias" type="number" defaultValue={v.validade} className="input" />
        </Field>
      </div>
    </ActionForm>
  );
}
