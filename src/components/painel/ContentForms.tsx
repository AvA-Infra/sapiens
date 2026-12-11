"use client";

import { useMemo, useState } from "react";
import { ActionForm, Field, GroupError } from "@/components/painel/forms";
import { ImageUploadField, MaterialsField, VideoUploadField } from "@/components/painel/MediaUpload";
import {
  answerDoubt,
  createAssunto,
  createAviso,
  createEvento,
  gradeAnswer,
  importQuestoesCsv,
  publishRecording,
  saveAula,
  saveLive,
  saveQuestao,
  saveSimulado,
} from "@/lib/pism/prof-actions";

type Opt = { id: string; nome: string };
type Assunto = { id: string; titulo: string; disciplina_id: string; modulo: number; disciplina: string };

/* --------------------------------- Aulas --------------------------------- */

export function AssuntoForm({ disciplinas }: { disciplinas: Opt[] }) {
  return (
    <ActionForm action={createAssunto} resetOnOk submitLabel="Criar assunto" successText="Assunto criado.">
      <div className="grid gap-3 sm:grid-cols-[1fr_8rem_2fr]">
        <Field name="disciplina_id" label="Disciplina">
          <select id="f-disciplina_id" name="disciplina_id" className="input">
            {disciplinas.map((d) => (
              <option key={d.id} value={d.id}>{d.nome}</option>
            ))}
          </select>
        </Field>
        <Field name="modulo" label="Módulo">
          <select id="f-modulo" name="modulo" className="input">
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
          </select>
        </Field>
        <Field name="titulo" label="Assunto">
          <input id="f-titulo" name="titulo" className="input" placeholder="Ex.: Cinemática" />
        </Field>
      </div>
      <input type="hidden" name="ordem" value="0" />
    </ActionForm>
  );
}

export type AulaValues = {
  id?: string;
  assunto_id?: string;
  titulo?: string;
  descricao?: string | null;
  ordem?: number;
  video_provedor?: string;
  video_ref?: string | null;
  duracao_seg?: number | null;
  publicada?: boolean;
  materiais?: { nome: string; url: string }[];
};

export function AulaForm({ assuntos, v }: { assuntos: Assunto[]; v: AulaValues }) {
  const legacy = v.video_provedor === "bunny" || v.video_provedor === "panda" ? v.video_provedor : null;
  const [prov, setProv] = useState(legacy ?? (v.video_provedor === "youtube" ? "youtube" : "arquivo"));
  const [minutos, setMinutos] = useState(v.duracao_seg ? String(Math.round(v.duracao_seg / 6) / 10) : "");
  const options: [string, string][] = [
    ["arquivo", "Enviar arquivo"],
    ["youtube", "YouTube não listado"],
    ...(legacy ? [[legacy, legacy === "bunny" ? "Bunny (atual)" : "Panda (atual)"] as [string, string]] : []),
  ];
  return (
    <ActionForm action={saveAula} submitLabel={v.id ? "Salvar aula" : "Criar aula"}>
      <input type="hidden" name="id" value={v.id ?? ""} />
      <Field name="titulo" label="Título">
        <input id="f-titulo" name="titulo" defaultValue={v.titulo} className="input" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
        <Field name="assunto_id" label="Assunto">
          <select id="f-assunto_id" name="assunto_id" defaultValue={v.assunto_id} className="input">
            {assuntos.map((a) => (
              <option key={a.id} value={a.id}>
                {a.disciplina} · M{a.modulo} · {a.titulo}
              </option>
            ))}
          </select>
        </Field>
        <Field name="ordem" label="Ordem" hint="Posição no assunto.">
          <input id="f-ordem" name="ordem" type="number" defaultValue={v.ordem ?? 0} className="input" />
        </Field>
      </div>
      <Field name="descricao" label="Descrição (opcional)">
        <textarea id="f-descricao" name="descricao" defaultValue={v.descricao ?? ""} rows={3} className="input" />
      </Field>
      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-navy-900">Vídeo da aula</legend>
        <div className="flex flex-wrap gap-2">
          {options.map(([val, label]) => (
            <label
              key={val}
              className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-4 font-semibold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary ${prov === val ? "border-primary bg-tint text-brand" : "border-line hover:bg-soft"}`}
            >
              <input type="radio" name="video_provedor" value={val} checked={prov === val} onChange={() => setProv(val)} className="sr-only" />
              {label}
            </label>
          ))}
        </div>
        {prov === "arquivo" ? (
          <VideoUploadField name="video_ref" initial={v.video_provedor === "arquivo" ? v.video_ref : null} onDuration={(s) => setMinutos(String(Math.round(s / 6) / 10))} />
        ) : (
          <Field name="video_ref" label={prov === "youtube" ? "Link do vídeo no YouTube" : "ID do vídeo"} hint={prov === "youtube" ? "Publique como NÃO LISTADO: só quem tem o link encontra." : undefined}>
            <input id="f-video_ref" key={prov} name="video_ref" defaultValue={v.video_provedor === prov ? (v.video_ref ?? "") : ""} className="input" placeholder={prov === "youtube" ? "https://youtu.be/..." : undefined} />
          </Field>
        )}
        <Field name="duracao_min" label="Duração (minutos)" hint={prov === "arquivo" ? "Preenchida sozinha ao escolher o vídeo." : undefined} className="max-w-48">
          <input id="f-duracao_min" name="duracao_min" type="number" step="0.5" value={minutos} onChange={(e) => setMinutos(e.target.value)} className="input" />
        </Field>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-navy-900">Materiais (PDFs, listas, slides)</legend>
        <MaterialsField name="materiais" initial={v.materiais ?? []} />
      </fieldset>
      <label className="flex items-center gap-2 font-semibold">
        <input type="checkbox" name="publicada" defaultChecked={v.publicada ?? false} className="size-5" /> Publicada (visível para os alunos)
      </label>
    </ActionForm>
  );
}

/* -------------------------------- Questões -------------------------------- */

export type QuestaoValues = {
  id?: string;
  disciplina_id?: string;
  assunto_id?: string | null;
  modulo?: number;
  dificuldade?: number;
  tipo?: string;
  origem?: string;
  origem_detalhe?: string | null;
  enunciado?: string;
  imagem_url?: string | null;
  alternativas?: { id: string; texto: string }[];
  gabarito?: string | null;
  resolucao?: string | null;
  resolucao_video_url?: string | null;
  pontos?: number;
  publicada?: boolean;
};

export function QuestaoForm({ disciplinas, assuntos, v }: { disciplinas: Opt[]; assuntos: Assunto[]; v: QuestaoValues }) {
  const [tipo, setTipo] = useState(v.tipo ?? "objetiva");
  const [disc, setDisc] = useState(v.disciplina_id ?? disciplinas[0]?.id ?? "");
  const [mod, setMod] = useState(String(v.modulo ?? 1));
  const alt = (id: string) => v.alternativas?.find((a) => a.id === id)?.texto ?? "";
  const opts = assuntos.filter((a) => a.disciplina_id === disc && String(a.modulo) === mod);
  return (
    <ActionForm action={saveQuestao} submitLabel={v.id ? "Salvar questão" : "Criar questão"}>
      <input type="hidden" name="id" value={v.id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-4">
        <Field name="disciplina_id" label="Disciplina" className="sm:col-span-2">
          <select id="f-disciplina_id" name="disciplina_id" value={disc} onChange={(e) => setDisc(e.target.value)} className="input">
            {disciplinas.map((d) => (
              <option key={d.id} value={d.id}>{d.nome}</option>
            ))}
          </select>
        </Field>
        <Field name="modulo" label="Módulo">
          <select id="f-modulo" name="modulo" value={mod} onChange={(e) => setMod(e.target.value)} className="input">
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
          </select>
        </Field>
        <Field name="dificuldade" label="Dificuldade">
          <select id="f-dificuldade" name="dificuldade" defaultValue={v.dificuldade ?? 2} className="input">
            <option value="1">Fácil</option>
            <option value="2">Média</option>
            <option value="3">Difícil</option>
          </select>
        </Field>
        <Field name="assunto_id" label="Assunto" className="sm:col-span-2">
          <select id="f-assunto_id" name="assunto_id" defaultValue={v.assunto_id ?? ""} key={`${disc}-${mod}`} className="input">
            <option value="">Sem assunto</option>
            {opts.map((a) => (
              <option key={a.id} value={a.id}>{a.titulo}</option>
            ))}
          </select>
        </Field>
        <Field name="tipo" label="Tipo">
          <select id="f-tipo" name="tipo" value={tipo} onChange={(e) => setTipo(e.target.value)} className="input">
            <option value="objetiva">Objetiva</option>
            <option value="discursiva">Discursiva</option>
          </select>
        </Field>
        <Field name="pontos" label="Pontos">
          <input id="f-pontos" name="pontos" type="number" step="0.5" defaultValue={v.pontos ?? 1} className="input" />
        </Field>
        <Field name="origem" label="Origem">
          <select id="f-origem" name="origem" defaultValue={v.origem ?? "autoral"} className="input">
            <option value="autoral">Autoral</option>
            <option value="pism">PISM (prova anterior)</option>
            <option value="outra">Outra</option>
          </select>
        </Field>
        <Field name="origem_detalhe" label="Detalhe da origem" className="sm:col-span-3" hint="Ex.: PISM 2024, módulo 2, questão 12. Questões de prova: verifique os direitos de uso.">
          <input id="f-origem_detalhe" name="origem_detalhe" defaultValue={v.origem_detalhe ?? ""} className="input" />
        </Field>
      </div>
      <Field name="enunciado" label="Enunciado" hint="Fórmulas entre $...$ (na linha) ou $$...$$ (destaque). **negrito**. Para um cifrão literal, use \$.">
        <textarea id="f-enunciado" name="enunciado" defaultValue={v.enunciado} rows={6} className="input font-mono text-sm" />
      </Field>
      <Field name="imagem_url" label="Imagem (opcional)">
          <ImageUploadField name="imagem_url" initial={v.imagem_url} preview={v.id && v.imagem_url?.startsWith("storage:") ? `/api/questao-imagem/${v.id}` : null} />
      </Field>
      {tipo === "objetiva" ? (
        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold text-navy-900">Alternativas (marque a correta)</legend>
          {(["a", "b", "c", "d", "e"] as const).map((l) => (
            <div key={l} className="flex items-start gap-2">
              <label className="mt-3 flex items-center gap-1.5 font-semibold uppercase">
                <input type="radio" name="gabarito" value={l} defaultChecked={v.gabarito === l} className="size-4" aria-label={`Alternativa ${l} é a correta`} /> {l}
              </label>
              <Field name={`alt_${l}`} label={<span className="sr-only">Texto da alternativa {l}</span>} className="flex-1">
                <input id={`f-alt_${l}`} name={`alt_${l}`} defaultValue={alt(l)} className="input" />
              </Field>
            </div>
          ))}
          <GroupError name="gabarito" />
        </fieldset>
      ) : null}
      <Field name="resolucao" label="Resolução comentada" hint="Aparece para o aluno depois que ele responde.">
        <textarea id="f-resolucao" name="resolucao" defaultValue={v.resolucao ?? ""} rows={5} className="input font-mono text-sm" />
      </Field>
      <Field name="resolucao_video_url" label="Vídeo da resolução (URL, opcional)">
        <input id="f-resolucao_video_url" name="resolucao_video_url" defaultValue={v.resolucao_video_url ?? ""} className="input" />
      </Field>
      <label className="flex items-center gap-2 font-semibold">
        <input type="checkbox" name="publicada" defaultChecked={v.publicada ?? true} className="size-5" /> Publicada no banco de questões
      </label>
      <p className="text-sm text-ink-soft">Desmarque para usar a questão só em simulados (ela fica fora do banco).</p>
    </ActionForm>
  );
}

export function ImportForm() {
  return (
    <ActionForm action={importQuestoesCsv} submitLabel="Importar" pendingLabel="Importando..." resetOnOk>
      <Field name="arquivo" label="Arquivo .csv">
        <input id="f-arquivo" name="arquivo" type="file" accept=".csv,text/csv" className="input" />
      </Field>
    </ActionForm>
  );
}

/* -------------------------------- Simulados -------------------------------- */

export type SimQuestion = { id: string; modulo: number; disciplina: string; resumo: string; tipo: string; publicada: boolean };
export type SimuladoValues = {
  id?: string;
  titulo?: string;
  descricao?: string | null;
  modulo?: number;
  duracao_min?: number;
  abre_em?: string;
  fecha_em?: string;
  ranking?: boolean;
  publicado?: boolean;
  turmas?: string[];
  questoes?: { id: string; pontos: number }[];
};

export function SimuladoForm({ turmas, questoes, v, travado }: { turmas: Opt[]; questoes: SimQuestion[]; v: SimuladoValues; travado: boolean }) {
  const [mod, setMod] = useState(String(v.modulo ?? 1));
  const [busca, setBusca] = useState("");
  const [sel, setSel] = useState<Map<string, number>>(() => new Map((v.questoes ?? []).map((q) => [q.id, q.pontos])));
  const lista = useMemo(
    () => questoes.filter((q) => String(q.modulo) === mod && (sel.has(q.id) || !busca || `${q.disciplina} ${q.resumo}`.toLowerCase().includes(busca.toLowerCase()))),
    [questoes, mod, busca, sel],
  );
  const total = [...sel.values()].reduce((a, b) => a + b, 0);
  return (
    <ActionForm action={saveSimulado} submitLabel={v.id ? "Salvar simulado" : "Criar simulado"}>
      <input type="hidden" name="id" value={v.id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-4">
        <Field name="titulo" label="Título" className="sm:col-span-4">
          <input id="f-titulo" name="titulo" defaultValue={v.titulo} className="input" />
        </Field>
        <Field name="modulo" label="Módulo">
          <select id="f-modulo" name="modulo" value={mod} onChange={(e) => setMod(e.target.value)} disabled={travado} className="input">
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
          </select>
          {travado ? <input type="hidden" name="modulo" value={mod} /> : null}
        </Field>
        <Field name="duracao_min" label="Duração (min)">
          <input id="f-duracao_min" name="duracao_min" type="number" defaultValue={v.duracao_min ?? 120} className="input" />
        </Field>
        <Field name="abre_em" label="Abre em">
          <input id="f-abre_em" name="abre_em" type="datetime-local" defaultValue={v.abre_em} className="input" />
        </Field>
        <Field name="fecha_em" label="Fecha em" hint="Gabarito e ranking saem depois disso.">
          <input id="f-fecha_em" name="fecha_em" type="datetime-local" defaultValue={v.fecha_em} className="input" />
        </Field>
      </div>
      <Field name="descricao" label="Instruções (opcional)">
        <textarea id="f-descricao" name="descricao" defaultValue={v.descricao ?? ""} rows={2} className="input" />
      </Field>
      <fieldset>
        <legend className="text-sm font-semibold text-navy-900">Turmas</legend>
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
          {turmas.map((t) => (
            <label key={t.id} className="flex items-center gap-2">
              <input type="checkbox" name="turmas" value={t.id} defaultChecked={v.turmas?.includes(t.id)} className="size-5" /> {t.nome}
            </label>
          ))}
        </div>
        <GroupError name="turmas" />
      </fieldset>
      <div className="flex flex-wrap gap-5">
        <label className="flex items-center gap-2 font-semibold">
          <input type="checkbox" name="ranking" defaultChecked={v.ranking ?? true} className="size-5" /> Mostrar ranking
        </label>
        <label className="flex items-center gap-2 font-semibold">
          <input type="checkbox" name="publicado" defaultChecked={v.publicado ?? true} className="size-5" /> Publicado
        </label>
      </div>
      <fieldset className="rounded-card border border-line p-4">
        <legend className="px-1 text-sm font-semibold text-navy-900">
          Questões · {sel.size} escolhidas · {total} pontos
        </legend>
        {travado ? (
          <p className="text-sm text-ink-soft">Alunos já começaram este simulado: as questões estão travadas.</p>
        ) : (
          <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Filtrar por disciplina ou texto" className="input mb-3" aria-label="Filtrar questões" />
        )}
        <ul className="max-h-[28rem] space-y-1 overflow-y-auto">
          {lista.map((q) => (
            <li key={q.id} className="flex items-start gap-3 rounded-lg px-2 py-1.5 hover:bg-soft">
              <input
                type="checkbox"
                name="questoes"
                value={q.id}
                checked={sel.has(q.id)}
                disabled={travado}
                onChange={(e) =>
                  setSel((m) => {
                    const n = new Map(m);
                    if (e.target.checked) n.set(q.id, 1);
                    else n.delete(q.id);
                    return n;
                  })
                }
                className="mt-1 size-4"
                aria-label={`Incluir: ${q.resumo}`}
              />
              <span className="min-w-0 flex-1 text-sm">
                <strong>{q.disciplina}</strong> · {q.tipo}
                {!q.publicada ? " · exclusiva de simulado" : ""}
                <span className="block truncate text-ink-soft">{q.resumo}</span>
              </span>
              {sel.has(q.id) ? (
                <label className="flex items-center gap-1 text-xs">
                  pts
                  <input
                    name={`pontos_${q.id}`}
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={sel.get(q.id)}
                    disabled={travado}
                    onChange={(e) => setSel((m) => new Map(m).set(q.id, Number(e.target.value) || 1))}
                    className="input h-9 w-16 px-2 py-1"
                  />
                </label>
              ) : null}
            </li>
          ))}
          {!lista.length ? <li className="text-sm text-ink-soft">Nenhuma questão do módulo {mod}.</li> : null}
        </ul>
      </fieldset>
      <p className="text-sm text-ink-soft">
        Dica: para o gabarito não vazar, use questões desmarcadas de &quot;Publicada no banco&quot;. Questões publicadas ficam bloqueadas no banco enquanto o simulado estiver aberto.
      </p>
    </ActionForm>
  );
}

export function GradeForm({ tentativa, questao, max, pontos, comentario }: { tentativa: string; questao: string; max: number; pontos: number | null; comentario: string | null }) {
  return (
    <ActionForm action={gradeAnswer} submitLabel="Salvar nota" successText="Nota salva.">
      <input type="hidden" name="tentativa" value={tentativa} />
      <input type="hidden" name="questao" value={questao} />
      <div className="grid gap-3 sm:grid-cols-[8rem_1fr]">
        <Field name="pontos" label={`Nota (0 a ${max})`}>
          <input id={`f-pontos-${tentativa}-${questao}`} name="pontos" type="number" step="0.25" min="0" max={max} defaultValue={pontos ?? ""} className="input" />
        </Field>
        <Field name="comentario" label="Comentário para o aluno">
          <textarea id={`f-comentario-${tentativa}-${questao}`} name="comentario" defaultValue={comentario ?? ""} rows={2} className="input" />
        </Field>
      </div>
    </ActionForm>
  );
}

/* ---------------------------------- Lives ---------------------------------- */

export type LiveValues = {
  id?: string;
  titulo?: string;
  descricao?: string | null;
  disciplina_id?: string | null;
  professor_id?: string | null;
  inicio?: string;
  duracao_min?: number;
  plataforma?: string;
  zoom_reuniao_id?: string | null;
  zoom_senha?: string | null;
  url?: string | null;
  material_url?: string | null;
  turmas?: string[];
};

export function LiveForm({ turmas, disciplinas, profs, v }: { turmas: Opt[]; disciplinas: Opt[]; profs: Opt[] | null; v: LiveValues }) {
  const [plat, setPlat] = useState(v.plataforma ?? "zoom");
  return (
    <ActionForm action={saveLive} resetOnOk={!v.id} submitLabel={v.id ? "Salvar live" : "Agendar live"}>
      <input type="hidden" name="id" value={v.id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Field name="titulo" label="Título" className="sm:col-span-3">
          <input id="f-titulo" name="titulo" defaultValue={v.titulo} className="input" />
        </Field>
        <Field name="inicio" label="Início">
          <input id="f-inicio" name="inicio" type="datetime-local" defaultValue={v.inicio} className="input" />
        </Field>
        <Field name="duracao_min" label="Duração (min)">
          <input id="f-duracao_min" name="duracao_min" type="number" defaultValue={v.duracao_min ?? 60} className="input" />
        </Field>
        <Field name="disciplina_id" label="Disciplina">
          <select id="f-disciplina_id" name="disciplina_id" defaultValue={v.disciplina_id ?? ""} className="input">
            <option value="">Geral</option>
            {disciplinas.map((d) => (
              <option key={d.id} value={d.id}>{d.nome}</option>
            ))}
          </select>
        </Field>
        {profs ? (
          <Field name="professor_id" label="Professor(a)">
            <select id="f-professor_id" name="professor_id" defaultValue={v.professor_id ?? ""} className="input">
              {profs.map((p) => (
                <option key={p.id} value={p.id}>{p.nome}</option>
              ))}
            </select>
          </Field>
        ) : null}
        <Field name="plataforma" label="Onde">
          <select id="f-plataforma" name="plataforma" value={plat} onChange={(e) => setPlat(e.target.value)} className="input">
            <option value="zoom">Zoom</option>
            <option value="youtube">YouTube ao vivo</option>
            <option value="link">Outro link (Meet etc.)</option>
          </select>
        </Field>
        {plat === "zoom" ? (
          <>
            <Field name="zoom_reuniao_id" label="ID da reunião">
              <input id="f-zoom_reuniao_id" name="zoom_reuniao_id" defaultValue={v.zoom_reuniao_id ?? ""} inputMode="numeric" className="input" />
            </Field>
            <Field name="zoom_senha" label="Senha da reunião">
              <input id="f-zoom_senha" name="zoom_senha" defaultValue={v.zoom_senha ?? ""} className="input" />
            </Field>
          </>
        ) : null}
        <Field name="url" label={plat === "zoom" ? "Link do Zoom (reserva)" : "Link da transmissão"} className="sm:col-span-2">
          <input id="f-url" name="url" defaultValue={v.url ?? ""} className="input" />
        </Field>
        <Field name="material_url" label="Material de apoio (URL)">
          <input id="f-material_url" name="material_url" defaultValue={v.material_url ?? ""} className="input" />
        </Field>
      </div>
      <Field name="descricao" label="Descrição">
        <textarea id="f-descricao" name="descricao" defaultValue={v.descricao ?? ""} rows={2} className="input" />
      </Field>
      <fieldset>
        <legend className="text-sm font-semibold text-navy-900">Turmas</legend>
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
          {turmas.map((t) => (
            <label key={t.id} className="flex items-center gap-2">
              <input type="checkbox" name="turmas" value={t.id} defaultChecked={v.turmas?.includes(t.id)} className="size-5" /> {t.nome}
            </label>
          ))}
        </div>
        <GroupError name="turmas" />
      </fieldset>
    </ActionForm>
  );
}

export function RecordingForm({ liveId, assuntos }: { liveId: string; assuntos: Assunto[] }) {
  const [prov, setProv] = useState("arquivo");
  return (
    <ActionForm action={publishRecording} submitLabel="Publicar gravação">
      <input type="hidden" name="live_id" value={liveId} />
      <div className="grid gap-3 sm:grid-cols-[1fr_14rem]">
        <Field name="assunto_id" label="Assunto">
          <select id={`f-assunto-${liveId}`} name="assunto_id" className="input">
            {assuntos.map((a) => (
              <option key={a.id} value={a.id}>
                {a.disciplina} · M{a.modulo} · {a.titulo}
              </option>
            ))}
          </select>
        </Field>
        <Field name="video_provedor" label="Vídeo">
          <select id={`f-prov-${liveId}`} name="video_provedor" value={prov} onChange={(e) => setProv(e.target.value)} className="input">
            <option value="arquivo">Enviar arquivo</option>
            <option value="youtube">YouTube não listado</option>
          </select>
        </Field>
      </div>
      {prov === "arquivo" ? (
        <VideoUploadField name="video_ref" />
      ) : (
        <Field name="video_ref" label="Link da gravação no YouTube">
          <input id={`f-ref-${liveId}`} name="video_ref" className="input" />
        </Field>
      )}
      <p className="text-xs text-ink-soft">Gravou na nuvem do Zoom? Baixe o MP4 em zoom.us → Gravações e envie aqui.</p>
    </ActionForm>
  );
}

/* --------------------------- Agenda, dúvidas, avisos --------------------------- */

export function EventoForm({ turmas, admin }: { turmas: Opt[]; admin: boolean }) {
  return (
    <ActionForm action={createEvento} resetOnOk submitLabel="Criar evento">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field name="titulo" label="Título" className="sm:col-span-2">
          <input id="f-titulo" name="titulo" className="input" />
        </Field>
        <Field name="tipo" label="Tipo">
          <select id="f-tipo" name="tipo" className="input">
            <option value="aula_presencial">Aula presencial</option>
            <option value="plantao">Plantão de dúvidas</option>
            <option value="prazo_pism">Prazo do PISM</option>
            <option value="escola">Evento da escola</option>
          </select>
        </Field>
        <Field name="inicio" label="Início">
          <input id="f-inicio" name="inicio" type="datetime-local" className="input" />
        </Field>
        <Field name="fim" label="Fim (opcional)">
          <input id="f-fim" name="fim" type="datetime-local" className="input" />
        </Field>
        <label className="flex items-center gap-2 self-end pb-3 font-semibold">
          <input type="checkbox" name="dia_inteiro" className="size-5" /> Dia inteiro
        </label>
        <Field name="local" label="Local">
          <input id="f-local" name="local" className="input" />
        </Field>
        <Field name="turma_id" label="Para">
          <select id="f-turma_id" name="turma_id" className="input">
            {admin ? <option value="">Todas as turmas</option> : null}
            {turmas.map((t) => (
              <option key={t.id} value={t.id}>{t.nome}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field name="descricao" label="Descrição">
        <textarea id="f-descricao" name="descricao" rows={2} className="input" />
      </Field>
    </ActionForm>
  );
}

export function DoubtAnswerForm({ id, resposta }: { id: string; resposta: string | null }) {
  return (
    <ActionForm action={answerDoubt} submitLabel={resposta ? "Atualizar resposta" : "Responder"} successText="Resposta enviada.">
      <input type="hidden" name="id" value={id} />
      <Field name="resposta" label={<span className="sr-only">Resposta</span>}>
        <textarea id={`f-resp-${id}`} name="resposta" defaultValue={resposta ?? ""} rows={3} className="input" placeholder="Escreva a resposta. O aluno é avisado." />
      </Field>
    </ActionForm>
  );
}

export function AvisoForm({ turmas, admin }: { turmas: Opt[]; admin: boolean }) {
  return (
    <ActionForm action={createAviso} resetOnOk submitLabel="Publicar aviso" pendingLabel="Publicando...">
      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <Field name="titulo" label="Título">
          <input id="f-titulo" name="titulo" className="input" />
        </Field>
        <Field name="turma_id" label="Para">
          <select id="f-turma_id" name="turma_id" className="input">
            {admin ? <option value="">Todas as turmas</option> : null}
            {turmas.map((t) => (
              <option key={t.id} value={t.id}>{t.nome}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field name="corpo" label="Mensagem">
        <textarea id="f-corpo" name="corpo" rows={4} className="input" />
      </Field>
      <label className="flex items-center gap-2 font-semibold">
        <input type="checkbox" name="fixado" className="size-5" /> Fixar no topo
      </label>
    </ActionForm>
  );
}
