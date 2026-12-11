"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { audit } from "@/lib/pism/audit";
import { CONFIG_TAG } from "@/lib/pism/config";
import { generateToken, hashToken } from "@/lib/pism/token";
import { createAdminClient } from "@/lib/supabase/admin";

const uuid = z.string().uuid();
const phone = z.string().trim().regex(/^[\d\s()+-]{10,20}$/, "WhatsApp com DDD (só números)");
const optPhone = z.union([phone, z.literal("")]).optional();
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida");

export type FormState = { error?: string; ok?: boolean; fieldErrors?: Record<string, string> };
export type TokenState = FormState & { token?: string; nome?: string; whatsapp?: string; acessoId?: string; expira?: string };

function fe(issues: { path: PropertyKey[]; message: string }[]) {
  const out: Record<string, string> = {};
  for (const i of issues) out[String(i.path[0])] ??= i.message;
  return out;
}

/** Cria um token novo para a matrícula (revoga os anteriores ainda válidos). Devolve o token em texto UMA vez. */
async function issueToken(acessoId: string, adminId: string) {
  const admin = createAdminClient();
  const { data: cfg } = await admin.from("pism_config").select("token_validade_dias").eq("id", 1).maybeSingle();
  const dias = cfg?.token_validade_dias ?? 7;
  const now = new Date().toISOString();
  await admin.from("tokens_ativacao").update({ revogado_em: now }).eq("acesso_id", acessoId).is("usado_em", null).is("revogado_em", null);
  for (let tentativa = 0; tentativa < 3; tentativa++) {
    const token = generateToken();
    const expira = new Date(Date.now() + dias * 86_400_000).toISOString();
    const { error } = await admin.from("tokens_ativacao").insert({ acesso_id: acessoId, token_hash: hashToken(token), final: token.slice(-4), expira_em: expira, criado_por: adminId });
    if (!error) return { token, expira };
  }
  throw new Error("não foi possível gerar o token");
}

const studentSchema = z.object({
  nome: z.string().trim().min(3, "Nome completo").max(120),
  whatsapp: phone,
  email: z.union([z.string().trim().toLowerCase().email("E-mail inválido"), z.literal("")]).optional(),
  turma_id: uuid,
  inicio: day,
  vencimento: day,
  responsavel_nome: z.string().trim().max(120).optional(),
  responsavel_whatsapp: optPhone,
  observacoes: z.string().trim().max(1000).optional(),
});

/** Cadastro de aluno pelo admin (depois da venda no WhatsApp): cria a matrícula e o token de ativação. */
export async function createStudent(_prev: TokenState, formData: FormData): Promise<TokenState> {
  const me = await requireAdmin();
  const parsed = studentSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fe(parsed.error.issues) };
  if (parsed.data.vencimento < parsed.data.inicio) return { fieldErrors: { vencimento: "O vencimento precisa ser depois do início" } };
  const admin = createAdminClient();
  const { data: turma } = await admin.from("turmas").select("is_demo").eq("id", parsed.data.turma_id).maybeSingle();
  const { data, error } = await admin
    .from("acessos")
    .insert({
      ...parsed.data,
      email: parsed.data.email || null,
      responsavel_nome: parsed.data.responsavel_nome || null,
      responsavel_whatsapp: parsed.data.responsavel_whatsapp || null,
      observacoes: parsed.data.observacoes || null,
      criado_por: me.id,
      is_demo: Boolean(turma?.is_demo) || me.isDemo,
    })
    .select("id")
    .single();
  if (error || !data) return { error: "Não foi possível cadastrar. Confira os dados." };
  const { token, expira } = await issueToken(data.id, me.id);
  await audit(me.id, "cadastrou aluno e gerou token", "acesso", data.id, { nome: parsed.data.nome, turma: parsed.data.turma_id });
  revalidatePath("/painel/alunos");
  return { ok: true, token, expira, nome: parsed.data.nome, whatsapp: parsed.data.whatsapp, acessoId: data.id };
}

/** Novo token para quem perdeu, deixou vencer ou precisa reativar. */
export async function reissueToken(_prev: TokenState, formData: FormData): Promise<TokenState> {
  const me = await requireAdmin();
  const id = String(formData.get("acesso_id") ?? "");
  if (!uuid.safeParse(id).success) return { error: "Matrícula inválida." };
  const admin = createAdminClient();
  const { data: a } = await admin.from("acessos").select("nome, whatsapp, user_id").eq("id", id).maybeSingle();
  if (!a) return { error: "Matrícula não encontrada." };
  if (a.user_id) return { error: "Este aluno já ativou a conta. Para trocar o e-mail ou a senha, use “Esqueci minha senha”." };
  const { token, expira } = await issueToken(id, me.id);
  await audit(me.id, "reenviou token", "acesso", id);
  revalidatePath(`/painel/alunos/${id}`);
  return { ok: true, token, expira, nome: a.nome, whatsapp: a.whatsapp, acessoId: id };
}

export async function revokeTokens(acessoId: string) {
  const me = await requireAdmin();
  if (!uuid.safeParse(acessoId).success) return;
  await createAdminClient().from("tokens_ativacao").update({ revogado_em: new Date().toISOString() }).eq("acesso_id", acessoId).is("usado_em", null).is("revogado_em", null);
  await audit(me.id, "revogou token", "acesso", acessoId);
  revalidatePath(`/painel/alunos/${acessoId}`);
}

/** Encerra todas as sessões do aluno (derruba os aparelhos). */
async function endSessions(userId: string, motivo: string) {
  const admin = createAdminClient();
  const { data: abertas } = await admin.from("sessoes").select("id").eq("user_id", userId).is("encerrado_em", null);
  await admin.from("sessoes").update({ encerrado_em: new Date().toISOString(), motivo_encerramento: motivo }).eq("user_id", userId).is("encerrado_em", null);
  for (const s of abertas ?? []) await admin.rpc("pism_encerrar_sessao_auth", { s: s.id });
}

export async function setBlocked(acessoId: string, blocked: boolean) {
  const me = await requireAdmin();
  if (!uuid.safeParse(acessoId).success) return;
  const admin = createAdminClient();
  const { data: a } = await admin.from("acessos").select("user_id").eq("id", acessoId).maybeSingle();
  if (!a) return;
  await admin.from("acessos").update({ status: blocked ? "bloqueado" : a.user_id ? "ativo" : "pendente", atualizado_em: new Date().toISOString() }).eq("id", acessoId);
  if (a.user_id) {
    await admin.from("profiles").update({ bloqueado: blocked }).eq("id", a.user_id);
    if (blocked) await endSessions(a.user_id, "bloqueado pela escola");
  }
  await audit(me.id, blocked ? "bloqueou aluno" : "desbloqueou aluno", "acesso", acessoId);
  revalidatePath("/painel/alunos");
  revalidatePath(`/painel/alunos/${acessoId}`);
}

/** Estende o acesso a partir do vencimento atual (ou de hoje, se já venceu). Um clique na lista. */
export async function extendAccess(acessoId: string, dias: number) {
  const me = await requireAdmin();
  if (!uuid.safeParse(acessoId).success || ![7, 30, 90, 180, 365].includes(dias)) return;
  const admin = createAdminClient();
  const { data: a } = await admin.from("acessos").select("vencimento").eq("id", acessoId).maybeSingle();
  if (!a) return;
  const hoje = new Date().toISOString().slice(0, 10);
  const base = new Date(`${a.vencimento > hoje ? a.vencimento : hoje}T12:00:00Z`);
  base.setUTCDate(base.getUTCDate() + dias);
  const novo = base.toISOString().slice(0, 10);
  await admin.from("acessos").update({ vencimento: novo, atualizado_em: new Date().toISOString() }).eq("id", acessoId);
  await audit(me.id, `estendeu acesso (+${dias} dias)`, "acesso", acessoId, { de: a.vencimento, para: novo });
  revalidatePath("/painel/alunos");
  revalidatePath(`/painel/alunos/${acessoId}`);
  revalidatePath("/painel/relatorios");
}

/** Zera os aparelhos: derruba as sessões e libera de novo as trocas da semana. */
export async function resetDevices(userId: string, acessoId: string) {
  const me = await requireAdmin();
  if (!uuid.safeParse(userId).success) return;
  await endSessions(userId, "aparelhos zerados pela escola");
  await createAdminClient().from("profiles").update({ sessao_ativa: null, trocas_liberadas_em: new Date().toISOString() }).eq("id", userId);
  await audit(me.id, "zerou aparelhos", "acesso", acessoId);
  revalidatePath(`/painel/alunos/${acessoId}`);
}

const editSchema = studentSchema.extend({ id: uuid });

export async function updateStudent(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireAdmin();
  const parsed = editSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fe(parsed.error.issues) };
  const { id, ...d } = parsed.data;
  if (d.vencimento < d.inicio) return { fieldErrors: { vencimento: "O vencimento precisa ser depois do início" } };
  const admin = createAdminClient();
  const { error } = await admin
    .from("acessos")
    .update({ ...d, email: d.email || null, responsavel_nome: d.responsavel_nome || null, responsavel_whatsapp: d.responsavel_whatsapp || null, observacoes: d.observacoes || null, atualizado_em: new Date().toISOString() })
    .eq("id", id);
  if (error) return { error: "Não foi possível salvar." };
  const { data: a } = await admin.from("acessos").select("user_id").eq("id", id).maybeSingle();
  if (a?.user_id) await admin.from("profiles").update({ nome: d.nome, whatsapp: d.whatsapp }).eq("id", a.user_id);
  await audit(me.id, "editou aluno", "acesso", id);
  revalidatePath(`/painel/alunos/${id}`);
  return { ok: true };
}

/* ---------------------------------- Turmas ---------------------------------- */

const turmaSchema = z.object({
  id: z.union([uuid, z.literal("")]).optional(),
  nome: z.string().trim().min(2).max(80),
  tipo: z.enum(["pism1", "pism2", "pism3", "revisao", "demo"]),
  ano: z.coerce.number().int().min(2020).max(2100),
  ativa: z.string().optional(),
});

export async function saveTurma(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireAdmin();
  const parsed = turmaSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fe(parsed.error.issues) };
  const modulos = formData.getAll("modulos").map(Number).filter((n) => [1, 2, 3].includes(n));
  if (!modulos.length) return { fieldErrors: { modulos: "Escolha ao menos um módulo" } };
  const profs = formData.getAll("professores").map(String).filter((p) => uuid.safeParse(p).success);
  const admin = createAdminClient();
  const row = { nome: parsed.data.nome, tipo: parsed.data.tipo, ano: parsed.data.ano, modulos, ativa: parsed.data.ativa === "on", is_demo: parsed.data.tipo === "demo" || me.isDemo };
  let id = parsed.data.id || "";
  if (id) await admin.from("turmas").update(row).eq("id", id);
  else {
    const { data, error } = await admin.from("turmas").insert(row).select("id").single();
    if (error || !data) return { error: "Não foi possível criar a turma." };
    id = data.id;
  }
  await admin.from("turma_professores").delete().eq("turma_id", id);
  if (profs.length) await admin.from("turma_professores").insert(profs.map((p) => ({ turma_id: id, professor_id: p })));
  await audit(me.id, parsed.data.id ? "editou turma" : "criou turma", "turma", id, { nome: row.nome });
  revalidatePath("/painel/turmas");
  return { ok: true };
}

/* -------------------------------- Professores -------------------------------- */

const teacherSchema = z.object({
  nome: z.string().trim().min(3).max(120),
  email: z.string().trim().toLowerCase().email("E-mail inválido"),
  papel: z.enum(["professor", "admin"]),
});

export type TeacherState = FormState & { senha?: string; email?: string };

/** Cria a conta de um professor com senha provisória (mostrada uma vez; ele troca no primeiro acesso). */
export async function createTeacher(_prev: TeacherState, formData: FormData): Promise<TeacherState> {
  const me = await requireAdmin();
  const parsed = teacherSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fe(parsed.error.issues) };
  const senha = `Pism-${randomBytes(6).toString("base64url")}9`;
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({ email: parsed.data.email, password: senha, email_confirm: true, user_metadata: { nome: parsed.data.nome } });
  if (error || !data.user) return { error: /already|exists|registered/i.test(error?.message ?? "") ? "Já existe uma conta com este e-mail." : "Não foi possível criar a conta." };
  await admin.from("profiles").update({ nome: parsed.data.nome, role: parsed.data.papel, is_demo: me.isDemo }).eq("id", data.user.id);
  const disc = formData.getAll("disciplinas").map(String).filter((d) => uuid.safeParse(d).success);
  if (disc.length) await admin.from("professor_disciplinas").insert(disc.map((d) => ({ professor_id: data.user.id, disciplina_id: d, pode_editar: true })));
  await audit(me.id, `criou conta de ${parsed.data.papel}`, "perfil", data.user.id, { email: parsed.data.email });
  revalidatePath("/painel/professores");
  return { ok: true, senha, email: parsed.data.email };
}

/** Permissões do professor: quais disciplinas ele edita. */
export async function saveTeacherDisciplines(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireAdmin();
  const id = String(formData.get("professor_id") ?? "");
  if (!uuid.safeParse(id).success) return { error: "Professor inválido." };
  const papel = String(formData.get("papel") ?? "professor");
  const admin = createAdminClient();
  const disc = formData.getAll("disciplinas").map(String).filter((d) => uuid.safeParse(d).success);
  await admin.from("professor_disciplinas").delete().eq("professor_id", id);
  if (disc.length) await admin.from("professor_disciplinas").insert(disc.map((d) => ({ professor_id: id, disciplina_id: d, pode_editar: true })));
  if (["professor", "admin"].includes(papel) && id !== me.id) await admin.from("profiles").update({ role: papel }).eq("id", id);
  await audit(me.id, "alterou permissões do professor", "perfil", id, { disciplinas: disc.length, papel });
  revalidatePath("/painel/professores");
  return { ok: true };
}

/* ------------------------------- Configurações ------------------------------- */

const configSchema = z.object({
  prova_data: z.string().optional(),
  prova_rotulo: z.string().trim().min(2).max(60),
  max1: z.coerce.number().positive().max(10000),
  max2: z.coerce.number().positive().max(10000),
  max3: z.coerce.number().positive().max(10000),
  limite_trocas_semana: z.coerce.number().int().min(0).max(50),
  token_validade_dias: z.coerce.number().int().min(1).max(90),
});

export async function saveConfig(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireAdmin();
  const parsed = configSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fe(parsed.error.issues) };
  const d = parsed.data;
  // datetime-local chega sem fuso: é horário de Brasília.
  const prova = d.prova_data ? new Date(`${d.prova_data}:00-03:00`).toISOString() : null;
  const { error } = await createAdminClient()
    .from("pism_config")
    .update({
      prova_data: prova,
      prova_rotulo: d.prova_rotulo,
      calc_max: { 1: d.max1, 2: d.max2, 3: d.max3 },
      limite_trocas_semana: d.limite_trocas_semana,
      token_validade_dias: d.token_validade_dias,
      atualizado_em: new Date().toISOString(),
    })
    .eq("id", 1);
  if (error) return { error: "Não foi possível salvar." };
  await audit(me.id, "alterou configurações", "config", "1", d);
  updateTag(CONFIG_TAG);
  revalidatePath("/painel/configuracoes");
  return { ok: true };
}
