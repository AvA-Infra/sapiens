"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireStaff } from "@/lib/auth";
import { audit } from "@/lib/pism/audit";
import { notify, studentsOf } from "@/lib/pism/notify";
import { removeStored } from "@/lib/pism/storage";
import { createClient } from "@/lib/supabase/server";

/**
 * Ações do painel do professor. Usam a sessão do próprio professor: o RLS só deixa editar aulas e
 * questões das disciplinas em que ele tem permissão, e lives/simulados que ele criou (admin: tudo).
 */

const uuid = z.string().uuid();
const optUuid = z.union([uuid, z.literal("")]).optional();
export type FormState = { error?: string; ok?: boolean; fieldErrors?: Record<string, string>; id?: string; message?: string };

function fe(issues: { path: PropertyKey[]; message: string }[]) {
  const out: Record<string, string> = {};
  for (const i of issues) out[String(i.path[0])] ??= i.message;
  return out;
}
const denied = (e: { message?: string; code?: string } | null) =>
  e?.code === "42501" || /row-level security|permission/i.test(e?.message ?? "") ? "Você não tem permissão para editar esta disciplina." : "Não foi possível salvar. Confira os dados.";
/** datetime-local (sem fuso) em horário de Brasília → ISO. */
const brt = (v: string) => new Date(`${v}:00-03:00`).toISOString();

/* --------------------------------- Conteúdo --------------------------------- */

const assuntoSchema = z.object({ disciplina_id: uuid, modulo: z.coerce.number().int().min(1).max(3), titulo: z.string().trim().min(2).max(120), ordem: z.coerce.number().int().min(0).max(999).default(0) });

export async function createAssunto(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireStaff();
  const parsed = assuntoSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fe(parsed.error.issues) };
  const supabase = await createClient();
  const { error } = await supabase.from("assuntos").insert({ ...parsed.data, is_demo: me.isDemo });
  if (error) return { error: denied(error) };
  revalidatePath("/painel/aulas");
  return { ok: true };
}

const aulaSchema = z.object({
  id: optUuid,
  assunto_id: uuid,
  titulo: z.string().trim().min(2).max(160),
  descricao: z.string().trim().max(4000).optional(),
  ordem: z.coerce.number().int().min(0).max(999).default(0),
  video_provedor: z.enum(["youtube", "bunny", "panda", "arquivo"]),
  video_ref: z.string().trim().max(500).optional(),
  duracao_min: z.coerce.number().min(0).max(600).optional(),
  publicada: z.string().optional(),
  materiais: z.string().max(4000).optional(),
});

/** Aula: dados, vídeo (provedor + referência) e materiais (uma linha por material: "Nome | https://..."). */
export async function saveAula(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireStaff();
  const parsed = aulaSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fe(parsed.error.issues) };
  const d = parsed.data;
  const materiais = (d.materiais ?? "")
    .split(/\r?\n/)
    .map((l) => l.split("|").map((s) => s.trim()))
    .filter(([n, u]) => n && u && (/^https?:\/\//.test(u) || /^storage:pism-materiais\//.test(u)))
    .map(([nome, url], ordem) => ({ nome, url, ordem }));
  if (d.video_provedor === "arquivo" && d.video_ref && !/^storage:pism-videos\//.test(d.video_ref) && !/^\/videos\//.test(d.video_ref))
    return { fieldErrors: { video_ref: "Envie o vídeo pelo botão." } };
  if (d.publicada === "on" && !d.video_ref) return { fieldErrors: { video_ref: "Envie o vídeo antes de publicar (ou desmarque “Publicada”)." } };
  const supabase = await createClient();
  const row = {
    assunto_id: d.assunto_id,
    titulo: d.titulo,
    descricao: d.descricao || null,
    ordem: d.ordem,
    video_provedor: d.video_provedor,
    video_ref: d.video_ref || null,
    duracao_seg: d.duracao_min ? Math.round(d.duracao_min * 60) : null,
    publicada: d.publicada === "on",
  };
  let id = d.id || "";
  if (id) {
    const { data: antes } = await supabase.from("aulas").select("video_ref").eq("id", id).maybeSingle();
    const { error } = await supabase.from("aulas").update(row).eq("id", id);
    if (error) return { error: denied(error) };
    if (antes?.video_ref && antes.video_ref !== row.video_ref) await removeStored(antes.video_ref);
  } else {
    const { data, error } = await supabase.from("aulas").insert({ ...row, criado_por: me.id, is_demo: me.isDemo }).select("id").single();
    if (error || !data) return { error: denied(error) };
    id = data.id;
  }
  await supabase.from("aula_materiais").delete().eq("aula_id", id);
  if (materiais.length) await supabase.from("aula_materiais").insert(materiais.map((m) => ({ ...m, aula_id: id })));
  await audit(me.id, d.id ? "editou aula" : "criou aula", "aula", id, { titulo: d.titulo, publicada: row.publicada });
  revalidatePath("/painel/aulas");
  if (!d.id) redirect(`/painel/aulas/${id}`);
  return { ok: true, id };
}

/* --------------------------------- Questões --------------------------------- */

const questaoSchema = z.object({
  id: optUuid,
  disciplina_id: uuid,
  assunto_id: optUuid,
  modulo: z.coerce.number().int().min(1).max(3),
  dificuldade: z.coerce.number().int().min(1).max(3),
  tipo: z.enum(["objetiva", "discursiva"]),
  origem: z.enum(["pism", "autoral", "outra"]),
  origem_detalhe: z.string().trim().max(120).optional(),
  enunciado: z.string().trim().min(5, "Escreva o enunciado").max(10000),
  imagem_url: z
    .union([z.string().trim().url(), z.string().regex(/^storage:pism-materiais\/[^#\s]+\.(png|jpe?g|webp)(#.*)?$/i, "Imagem inválida"), z.literal("")])
    .optional(),
  gabarito: z.string().trim().max(5).optional(),
  resolucao: z.string().trim().max(10000).optional(),
  resolucao_video_url: z.union([z.string().trim().url(), z.literal("")]).optional(),
  pontos: z.coerce.number().positive().max(100).default(1),
  publicada: z.string().optional(),
});

const LETRAS = ["a", "b", "c", "d", "e"] as const;

export async function saveQuestao(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireStaff();
  const parsed = questaoSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fe(parsed.error.issues) };
  const d = parsed.data;
  const alternativas = LETRAS.map((id) => ({ id, texto: String(formData.get(`alt_${id}`) ?? "").trim() })).filter((a) => a.texto);
  if (d.tipo === "objetiva") {
    if (alternativas.length < 2) return { fieldErrors: { alt_a: "Preencha ao menos duas alternativas" } };
    if (!d.gabarito || !alternativas.some((a) => a.id === d.gabarito)) return { fieldErrors: { gabarito: "Escolha a alternativa correta" } };
  }
  const row = {
    disciplina_id: d.disciplina_id,
    assunto_id: d.assunto_id || null,
    modulo: d.modulo,
    dificuldade: d.dificuldade,
    tipo: d.tipo,
    origem: d.origem,
    origem_detalhe: d.origem_detalhe || null,
    enunciado: d.enunciado,
    imagem_url: d.imagem_url || null,
    alternativas: d.tipo === "objetiva" ? alternativas : [],
    gabarito: d.tipo === "objetiva" ? d.gabarito : null,
    resolucao: d.resolucao || null,
    resolucao_video_url: d.resolucao_video_url || null,
    pontos: d.pontos,
    publicada: d.publicada === "on",
  };
  const supabase = await createClient();
  let id = d.id || "";
  if (id) {
    const { data: before } = await supabase.from("questoes").select("imagem_url").eq("id", id).maybeSingle();
    const { error } = await supabase.from("questoes").update(row).eq("id", id);
    if (error) return { error: denied(error) };
    if (before?.imagem_url && before.imagem_url !== row.imagem_url) await removeStored(before.imagem_url);
  } else {
    const { data, error } = await supabase.from("questoes").insert({ ...row, criado_por: me.id, is_demo: me.isDemo }).select("id").single();
    if (error || !data) return { error: denied(error) };
    id = data.id;
  }
  await audit(me.id, d.id ? "editou questão" : "criou questão", "questao", id);
  revalidatePath("/painel/questoes");
  if (!d.id) redirect(`/painel/questoes/${id}?salva=1`);
  return { ok: true, id };
}

/** Separa uma linha de CSV (vírgula ou ponto e vírgula, aspas duplas para textos com separador). */
function splitCsvLine(line: string, sep: string) {
  const out: string[] = [];
  let cur = "";
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (c === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (c === '"') q = false;
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === sep) {
      out.push(cur);
      cur = "";
    } else cur += c;
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

/**
 * Importação de questões por CSV. Colunas (cabeçalho obrigatório, nesta ordem ou em qualquer ordem):
 * disciplina (slug ou nome), modulo, dificuldade, tipo, origem, origem_detalhe, assunto, enunciado,
 * a, b, c, d, e, gabarito, resolucao. Modelo em /painel/questoes/importar.
 */
export async function importQuestoesCsv(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireStaff();
  const file = formData.get("arquivo");
  if (!(file instanceof File) || file.size === 0) return { error: "Escolha o arquivo .csv." };
  if (file.size > 2_000_000) return { error: "Arquivo grande demais (máximo 2 MB)." };
  const text = (await file.text()).replace(/^﻿/, "");
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return { error: "O arquivo não tem questões." };
  const sep = lines[0].includes(";") ? ";" : ",";
  const head = splitCsvLine(lines[0], sep).map((h) => h.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""));
  const col = (row: string[], name: string) => row[head.indexOf(name)] ?? "";
  for (const req of ["disciplina", "modulo", "enunciado"]) if (!head.includes(req)) return { error: `Falta a coluna "${req}".` };

  const supabase = await createClient();
  const [{ data: disc }, { data: assuntos }] = await Promise.all([supabase.from("disciplinas").select("id, slug, nome"), supabase.from("assuntos").select("id, titulo, disciplina_id, modulo")]);
  const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
  const rows: Record<string, unknown>[] = [];
  const erros: string[] = [];
  lines.slice(1).forEach((line, i) => {
    const r = splitCsvLine(line, sep);
    const n = i + 2;
    const d = (disc ?? []).find((x) => norm(x.slug) === norm(col(r, "disciplina")) || norm(x.nome) === norm(col(r, "disciplina")));
    const modulo = Number(col(r, "modulo"));
    const tipo = norm(col(r, "tipo")) === "discursiva" ? "discursiva" : "objetiva";
    const alternativas = LETRAS.map((id) => ({ id, texto: col(r, id) })).filter((a) => a.texto);
    const gabarito = norm(col(r, "gabarito"));
    if (!d) return void erros.push(`linha ${n}: disciplina "${col(r, "disciplina")}" não encontrada`);
    if (![1, 2, 3].includes(modulo)) return void erros.push(`linha ${n}: módulo deve ser 1, 2 ou 3`);
    if (col(r, "enunciado").length < 5) return void erros.push(`linha ${n}: enunciado vazio`);
    if (tipo === "objetiva" && (alternativas.length < 2 || !alternativas.some((a) => a.id === gabarito))) return void erros.push(`linha ${n}: alternativas ou gabarito inválidos`);
    const assunto = (assuntos ?? []).find((a) => a.disciplina_id === d.id && a.modulo === modulo && norm(a.titulo) === norm(col(r, "assunto")));
    const origem = ["pism", "autoral", "outra"].includes(norm(col(r, "origem"))) ? norm(col(r, "origem")) : "autoral";
    rows.push({
      disciplina_id: d.id,
      assunto_id: assunto?.id ?? null,
      modulo,
      dificuldade: [1, 2, 3].includes(Number(col(r, "dificuldade"))) ? Number(col(r, "dificuldade")) : 2,
      tipo,
      origem,
      origem_detalhe: col(r, "origem_detalhe") || null,
      enunciado: col(r, "enunciado"),
      alternativas: tipo === "objetiva" ? alternativas : [],
      gabarito: tipo === "objetiva" ? gabarito : null,
      resolucao: col(r, "resolucao") || null,
      publicada: false,
      criado_por: me.id,
      is_demo: me.isDemo,
    });
  });
  if (erros.length) return { error: `Nada foi importado. Corrija: ${erros.slice(0, 8).join("; ")}${erros.length > 8 ? `; e mais ${erros.length - 8}` : ""}.` };
  const { error } = await supabase.from("questoes").insert(rows);
  if (error) return { error: denied(error) };
  await audit(me.id, "importou questões (CSV)", "questao", null, { quantidade: rows.length });
  revalidatePath("/painel/questoes");
  return { ok: true, message: `${rows.length} questões importadas como rascunho. Revise e publique.` };
}

/* --------------------------------- Simulados --------------------------------- */

const simuladoSchema = z.object({
  id: optUuid,
  titulo: z.string().trim().min(3).max(160),
  descricao: z.string().trim().max(2000).optional(),
  modulo: z.coerce.number().int().min(1).max(3),
  duracao_min: z.coerce.number().int().min(5).max(600),
  abre_em: z.string().min(10),
  fecha_em: z.string().min(10),
  ranking: z.string().optional(),
  publicado: z.string().optional(),
});

/** Simulado: dados, turmas e questões (com a pontuação de cada uma). */
export async function saveSimulado(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireStaff();
  const parsed = simuladoSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fe(parsed.error.issues) };
  const d = parsed.data;
  const abre = brt(d.abre_em);
  const fecha = brt(d.fecha_em);
  if (fecha <= abre) return { fieldErrors: { fecha_em: "Precisa fechar depois de abrir" } };
  const turmas = formData.getAll("turmas").map(String).filter((t) => uuid.safeParse(t).success);
  if (!turmas.length) return { fieldErrors: { turmas: "Escolha ao menos uma turma" } };
  const questoes = formData.getAll("questoes").map(String).filter((q) => uuid.safeParse(q).success);
  const supabase = await createClient();
  const row = { titulo: d.titulo, descricao: d.descricao || null, modulo: d.modulo, duracao_min: d.duracao_min, abre_em: abre, fecha_em: fecha, ranking: d.ranking === "on", publicado: d.publicado === "on" };
  let id = d.id || "";
  if (id) {
    const { error } = await supabase.from("simulados").update(row).eq("id", id);
    if (error) return { error: denied(error) };
  } else {
    const { data, error } = await supabase.from("simulados").insert({ ...row, criado_por: me.id, is_demo: me.isDemo }).select("id").single();
    if (error || !data) return { error: denied(error) };
    id = data.id;
  }
  // Questões só mudam enquanto ninguém começou.
  const { count } = await supabase.from("simulado_tentativas").select("id", { count: "exact", head: true }).eq("simulado_id", id);
  if (!count) {
    await supabase.from("simulado_questoes").delete().eq("simulado_id", id);
    if (questoes.length)
      await supabase.from("simulado_questoes").insert(questoes.map((q, i) => ({ simulado_id: id, questao_id: q, ordem: i + 1, pontos: Number(formData.get(`pontos_${q}`)) || 1 })));
  }
  await supabase.from("simulado_turmas").delete().eq("simulado_id", id);
  await supabase.from("simulado_turmas").insert(turmas.map((t) => ({ simulado_id: id, turma_id: t })));
  if (!d.id && row.publicado) await notify(await studentsOf(turmas), { tipo: "simulado", titulo: `Novo simulado: ${d.titulo}`, corpo: `Abre ${new Date(abre).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" })}`, link: `/aluno/simulados/${id}` });
  await audit(me.id, d.id ? "editou simulado" : "criou simulado", "simulado", id, { titulo: d.titulo, questoes: questoes.length, travado: Boolean(count) });
  revalidatePath("/painel/simulados");
  if (!d.id) redirect(`/painel/simulados/${id}`);
  return { ok: true, id, message: count ? "Salvo. As questões não mudaram porque alunos já começaram." : "Salvo." };
}

/** Correção de discursiva. Quando a tentativa fica toda corrigida, o aluno é avisado. */
export async function gradeAnswer(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireStaff();
  const tentativa = String(formData.get("tentativa") ?? "");
  const questao = String(formData.get("questao") ?? "");
  const pontos = Number(String(formData.get("pontos") ?? "").replace(",", "."));
  const comentario = String(formData.get("comentario") ?? "").slice(0, 2000);
  if (!uuid.safeParse(tentativa).success || !uuid.safeParse(questao).success || Number.isNaN(pontos)) return { error: "Informe a nota." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("pism_corrigir_discursiva", { p_tentativa: tentativa, p_questao: questao, p_pontos: pontos, p_comentario: comentario });
  if (error) return { error: /fora do intervalo/.test(error.message) ? error.message.replace(/^.*nota/, "Nota") : "Não foi possível salvar a correção." };
  const { data: t } = await supabase.from("simulado_tentativas").select("user_id, status, simulado_id, simulados(titulo)").eq("id", tentativa).maybeSingle();
  if (t?.status === "corrigido")
    await notify([t.user_id], { tipo: "correcao", titulo: "Seu simulado foi corrigido", corpo: (t.simulados as unknown as { titulo: string } | null)?.titulo, link: `/aluno/simulados/${t.simulado_id}/resultado` });
  await audit(me.id, "corrigiu discursiva", "tentativa", tentativa, { questao, pontos });
  revalidatePath("/painel/correcoes");
  return { ok: true };
}

/* ----------------------------------- Lives ----------------------------------- */

const liveSchema = z.object({
  id: optUuid,
  titulo: z.string().trim().min(3).max(160),
  descricao: z.string().trim().max(2000).optional(),
  disciplina_id: optUuid,
  professor_id: optUuid,
  inicio: z.string().min(10),
  duracao_min: z.coerce.number().int().min(10).max(600),
  plataforma: z.enum(["zoom", "youtube", "link"]),
  zoom_reuniao_id: z.string().trim().max(30).optional(),
  zoom_senha: z.string().trim().max(30).optional(),
  url: z.union([z.string().trim().url(), z.literal("")]).optional(),
  material_url: z.union([z.string().trim().url(), z.literal("")]).optional(),
});

export async function saveLive(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireStaff();
  const parsed = liveSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fe(parsed.error.issues) };
  const d = parsed.data;
  const turmas = formData.getAll("turmas").map(String).filter((t) => uuid.safeParse(t).success);
  if (!turmas.length) return { fieldErrors: { turmas: "Escolha ao menos uma turma" } };
  if (d.plataforma === "zoom" && !d.zoom_reuniao_id && !d.url) return { fieldErrors: { zoom_reuniao_id: "Informe o ID da reunião ou o link" } };
  if (d.plataforma !== "zoom" && !d.url) return { fieldErrors: { url: "Informe o link" } };
  const supabase = await createClient();
  const row = {
    titulo: d.titulo,
    descricao: d.descricao || null,
    disciplina_id: d.disciplina_id || null,
    professor_id: me.role === "admin" ? d.professor_id || me.id : me.id,
    inicio: brt(d.inicio),
    duracao_min: d.duracao_min,
    plataforma: d.plataforma,
    zoom_reuniao_id: d.zoom_reuniao_id || null,
    zoom_senha: d.zoom_senha || null,
    url: d.url || null,
    material_url: d.material_url || null,
  };
  let id = d.id || "";
  if (id) {
    const { error } = await supabase.from("lives").update(row).eq("id", id);
    if (error) return { error: denied(error) };
  } else {
    const { data, error } = await supabase.from("lives").insert({ ...row, criado_por: me.id, is_demo: me.isDemo }).select("id").single();
    if (error || !data) return { error: denied(error) };
    id = data.id;
  }
  await supabase.from("live_turmas").delete().eq("live_id", id);
  await supabase.from("live_turmas").insert(turmas.map((t) => ({ live_id: id, turma_id: t })));
  if (!d.id) await notify(await studentsOf(turmas), { tipo: "live", titulo: `Aula ao vivo marcada: ${d.titulo}`, corpo: new Date(row.inicio).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "full", timeStyle: "short" }), link: `/aluno/ao-vivo/${id}` });
  await audit(me.id, d.id ? "editou live" : "agendou live", "live", id, { titulo: d.titulo });
  revalidatePath("/painel/lives");
  return { ok: true, id, message: "Live salva." };
}

/** Depois da live: a gravação vira uma aula no assunto escolhido. */
export async function publishRecording(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireStaff();
  const parsed = z
    .object({ live_id: uuid, assunto_id: uuid, video_provedor: z.enum(["youtube", "bunny", "panda", "arquivo"]), video_ref: z.string().trim().min(3).max(500) })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Escolha o assunto e informe o vídeo da gravação." };
  const supabase = await createClient();
  const { data: live } = await supabase.from("lives").select("titulo, descricao, duracao_min").eq("id", parsed.data.live_id).maybeSingle();
  if (!live) return { error: "Live não encontrada." };
  const aula = {
        live_id: parsed.data.live_id,
        assunto_id: parsed.data.assunto_id,
        titulo: `${live.titulo} (gravação)`,
        descricao: live.descricao,
        video_provedor: parsed.data.video_provedor,
        video_ref: parsed.data.video_ref,
        duracao_seg: live.duracao_min * 60,
        publicada: true,
        criado_por: me.id,
        is_demo: me.isDemo,
  };
  const { data: existente } = await supabase.from("aulas").select("id").eq("live_id", parsed.data.live_id).maybeSingle();
  const { data, error } = existente
    ? await supabase.from("aulas").update(aula).eq("id", existente.id).select("id").single()
    : await supabase.from("aulas").insert(aula).select("id").single();
  if (error || !data) return { error: denied(error) };
  await supabase.from("lives").update({ gravacao_url: `/aluno/aulas/${data.id}` }).eq("id", parsed.data.live_id);
  await audit(me.id, "publicou gravação de live", "aula", data.id);
  revalidatePath("/painel/lives");
  return { ok: true, message: "Gravação publicada em Aulas." };
}

/* --------------------------------- Agenda --------------------------------- */

const eventoSchema = z.object({
  titulo: z.string().trim().min(3).max(160),
  descricao: z.string().trim().max(2000).optional(),
  tipo: z.enum(["aula_presencial", "plantao", "prazo_pism", "escola"]),
  inicio: z.string().min(10),
  fim: z.string().optional(),
  dia_inteiro: z.string().optional(),
  local: z.string().trim().max(160).optional(),
  turma_id: optUuid,
});

export async function createEvento(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireStaff();
  const parsed = eventoSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fe(parsed.error.issues) };
  const d = parsed.data;
  if (!d.turma_id && me.role !== "admin") return { fieldErrors: { turma_id: "Escolha a turma (eventos para todos só o admin cria)" } };
  const diaInteiro = d.dia_inteiro === "on";
  const supabase = await createClient();
  const { error } = await supabase.from("eventos").insert({
    titulo: d.titulo,
    descricao: d.descricao || null,
    tipo: d.tipo,
    inicio: diaInteiro ? new Date(`${d.inicio.slice(0, 10)}T12:00:00-03:00`).toISOString() : brt(d.inicio),
    fim: !diaInteiro && d.fim ? brt(d.fim) : null,
    dia_inteiro: diaInteiro,
    local: d.local || null,
    turma_id: d.turma_id || null,
    criado_por: me.id,
    is_demo: me.isDemo,
  });
  if (error) return { error: denied(error) };
  await audit(me.id, "criou evento", "evento", null, { titulo: d.titulo });
  revalidatePath("/painel/agenda");
  return { ok: true, message: "Evento criado." };
}

export async function deleteEvento(id: string) {
  const me = await requireStaff();
  if (!uuid.safeParse(id).success) return;
  const supabase = await createClient();
  await supabase.from("eventos").delete().eq("id", id);
  await audit(me.id, "apagou evento", "evento", id);
  revalidatePath("/painel/agenda");
}

/* ------------------------------ Dúvidas e avisos ------------------------------ */

export async function answerDoubt(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireStaff();
  const id = String(formData.get("id") ?? "");
  const resposta = String(formData.get("resposta") ?? "").trim();
  if (!uuid.safeParse(id).success) return { error: "Dúvida inválida." };
  if (resposta.length < 2) return { error: "Escreva a resposta." };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("aula_duvidas")
    .update({ resposta: resposta.slice(0, 4000), respondida_por: me.id, respondida_em: new Date().toISOString() })
    .eq("id", id)
    .select("user_id, aula_id, aulas(titulo)")
    .single();
  if (error || !data) return { error: "Não foi possível responder." };
  await notify([data.user_id], { tipo: "duvida", titulo: "O professor respondeu a sua dúvida", corpo: (data.aulas as unknown as { titulo: string } | null)?.titulo, link: `/aluno/aulas/${data.aula_id}` });
  revalidatePath("/painel/duvidas");
  return { ok: true };
}

export async function createAviso(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireStaff();
  const parsed = z
    .object({ titulo: z.string().trim().min(3).max(160), corpo: z.string().trim().min(3).max(4000), turma_id: optUuid, fixado: z.string().optional() })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fe(parsed.error.issues) };
  const d = parsed.data;
  if (!d.turma_id && me.role !== "admin") return { fieldErrors: { turma_id: "Escolha a turma (avisos para todos só o admin publica)" } };
  const supabase = await createClient();
  const { error } = await supabase.from("avisos").insert({ titulo: d.titulo, corpo: d.corpo, turma_id: d.turma_id || null, fixado: d.fixado === "on", autor_id: me.id, is_demo: me.isDemo });
  if (error) return { error: denied(error) };
  await notify(await studentsOf(d.turma_id ? [d.turma_id] : null), { tipo: "aviso", titulo: d.titulo, corpo: d.corpo.slice(0, 140), link: "/aluno/avisos" });
  await audit(me.id, "publicou aviso", "aviso", null, { titulo: d.titulo, turma: d.turma_id || "todas" });
  revalidatePath("/painel/avisos");
  return { ok: true, message: "Aviso publicado e alunos notificados." };
}


/* --------------------------------- Exclusões --------------------------------- */
// Sempre com a sessão da pessoa: o RLS decide se ela pode apagar (disciplina dela / criada por ela / admin).

export async function deleteAula(id: string) {
  const me = await requireStaff();
  if (!uuid.safeParse(id).success) return;
  const supabase = await createClient();
  const [{ data: aula }, { data: mats }] = await Promise.all([
    supabase.from("aulas").select("titulo, video_ref").eq("id", id).maybeSingle(),
    supabase.from("aula_materiais").select("url").eq("aula_id", id),
  ]);
  if (!aula) return;
  const { error, count } = await supabase.from("aulas").delete({ count: "exact" }).eq("id", id);
  if (error || !count) redirect(`/painel/aulas/${id}?erro=permissao`);
  await Promise.all([removeStored(aula.video_ref), ...(mats ?? []).map((m) => removeStored(m.url))]);
  await audit(me.id, "apagou aula", "aula", id, { titulo: aula.titulo });
  revalidatePath("/painel/aulas");
  redirect("/painel/aulas");
}

export async function deleteAssunto(id: string) {
  const me = await requireStaff();
  if (!uuid.safeParse(id).success) return;
  const supabase = await createClient();
  const { count: aulas } = await supabase.from("aulas").select("id", { count: "exact", head: true }).eq("assunto_id", id);
  if (aulas) return;
  await supabase.from("assuntos").delete().eq("id", id);
  await audit(me.id, "apagou assunto", "assunto", id);
  revalidatePath("/painel/aulas");
}

export async function deleteQuestao(id: string) {
  const me = await requireStaff();
  if (!uuid.safeParse(id).success) return;
  const supabase = await createClient();
  const { data: before } = await supabase.from("questoes").select("imagem_url").eq("id", id).maybeSingle();
  const { error, count } = await supabase.from("questoes").delete({ count: "exact" }).eq("id", id);
  if (error?.code === "23503") redirect(`/painel/questoes/${id}?erro=simulado`);
  if (error || !count) redirect(`/painel/questoes/${id}?erro=permissao`);
  await removeStored(before?.imagem_url);
  await audit(me.id, "apagou questão", "questao", id);
  revalidatePath("/painel/questoes");
  redirect("/painel/questoes");
}

export async function deleteSimulado(id: string) {
  const me = await requireStaff();
  if (!uuid.safeParse(id).success) return;
  const supabase = await createClient();
  const { count: tentativas } = await supabase.from("simulado_tentativas").select("id", { count: "exact", head: true }).eq("simulado_id", id);
  if (tentativas && me.role !== "admin") redirect(`/painel/simulados/${id}?erro=tentativas`);
  const { error, count } = await supabase.from("simulados").delete({ count: "exact" }).eq("id", id);
  if (error || !count) redirect(`/painel/simulados/${id}?erro=permissao`);
  await audit(me.id, "apagou simulado", "simulado", id, { tentativas: tentativas ?? 0 });
  revalidatePath("/painel/simulados");
  redirect("/painel/simulados");
}

export async function deleteLive(id: string) {
  const me = await requireStaff();
  if (!uuid.safeParse(id).success) return;
  const supabase = await createClient();
  await supabase.from("lives").delete().eq("id", id);
  await audit(me.id, "apagou live", "live", id);
  revalidatePath("/painel/lives");
}

export async function deleteAviso(id: string) {
  const me = await requireStaff();
  if (!uuid.safeParse(id).success) return;
  const supabase = await createClient();
  await supabase.from("avisos").delete().eq("id", id);
  await audit(me.id, "apagou aviso", "aviso", id);
  revalidatePath("/painel/avisos");
}
