import "server-only";
import { cache } from "react";
import { requireRole, type CurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type Turma = { id: string; nome: string; tipo: string; modulos: number[] };
export type StudentContext = {
  user: CurrentUser;
  turma: Turma | null;
  modulos: number[];
  vencimento: string | null;
  diasRestantes: number | null;
};

/**
 * Quem é o aluno, a turma e os módulos que ele vê. Uma consulta por requisição (cache).
 * O proxy já garantiu sessão única e acesso válido; o RLS garante que ele só lê o que pode.
 */
export const getStudent = cache(async (): Promise<StudentContext> => {
  const user = await requireRole(["aluno"]);
  const supabase = await createClient();
  const { data } = await supabase
    .from("acessos")
    .select("vencimento, status, turmas(id, nome, tipo, modulos)")
    .eq("user_id", user.id)
    .order("vencimento", { ascending: false })
    .limit(1)
    .maybeSingle();
  const turma = (data?.turmas as unknown as Turma | null) ?? null;
  const vencimento = data?.vencimento ?? null;
  const dias = vencimento ? Math.ceil((new Date(`${vencimento}T23:59:59-03:00`).getTime() - Date.now()) / 86_400_000) : null;
  return { user, turma, modulos: turma?.modulos ?? [], vencimento, diasRestantes: dias };
});

export type Live = {
  id: string;
  titulo: string;
  descricao: string | null;
  inicio: string;
  duracao_min: number;
  plataforma: "zoom" | "youtube" | "link";
  url: string | null;
  material_url: string | null;
  gravacao_url: string | null;
  professor_id: string | null;
  disciplina: { nome: string; cor: string } | null;
};

export const LIVE_FIELDS =
  "id, titulo, descricao, inicio, duracao_min, plataforma, url, material_url, gravacao_url, professor_id, disciplina:disciplinas(nome, cor)";

/** Estado de uma live em relação a agora: entra "ao vivo" 10 min antes e sai 15 min depois do fim previsto. */
export function liveStatus(l: Pick<Live, "inicio" | "duracao_min">, now = Date.now()) {
  const start = new Date(l.inicio).getTime();
  const end = start + l.duracao_min * 60_000;
  if (now < start - 10 * 60_000) return "agendada" as const;
  if (now <= end + 15 * 60_000) return "ao_vivo" as const;
  return "encerrada" as const;
}

/** Lives das próximas horas e a que está no ar (para o selo "AO VIVO" do menu e o banner do painel). */
export const getUpcomingLives = cache(async (days = 14) => {
  const supabase = await createClient();
  const from = new Date(Date.now() - 6 * 3_600_000).toISOString();
  const to = new Date(Date.now() + days * 86_400_000).toISOString();
  const { data } = await supabase.from("lives").select(LIVE_FIELDS).gte("inicio", from).lte("inicio", to).order("inicio");
  const lives = ((data ?? []) as unknown as Live[]).filter((l) => liveStatus(l) !== "encerrada");
  return { lives, now: lives.find((l) => liveStatus(l) === "ao_vivo") ?? null };
});

export const getUnreadCount = cache(async (userId: string) => {
  const supabase = await createClient();
  const { count } = await supabase
    .from("notificacoes")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .is("lida_em", null);
  return count ?? 0;
});

/** Primeiro nome, para cumprimentos. */
export const firstName = (nome: string) => nome.trim().split(/\s+/)[0] ?? nome;

/** Datas no fuso de Juiz de Fora (America/Sao_Paulo). */
const TZ = "America/Sao_Paulo";
export const fmtDate = (iso: string, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, ...opts }).format(new Date(iso));
export const fmtDay = (iso: string) => fmtDate(iso, { weekday: "short", day: "2-digit", month: "short" });
export const fmtTime = (iso: string) => fmtDate(iso, { hour: "2-digit", minute: "2-digit" });
export const fmtDateTime = (iso: string) => `${fmtDay(iso)}, ${fmtTime(iso)}`;

/** Segunda-feira da semana de uma data (yyyy-mm-dd), no fuso local de São Paulo. */
export function weekStart(d = new Date()) {
  const local = new Date(d.toLocaleString("en-US", { timeZone: TZ }));
  const day = (local.getDay() + 6) % 7;
  local.setDate(local.getDate() - day);
  return isoDay(local);
}
export const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const todayIso = () => isoDay(new Date(new Date().toLocaleString("en-US", { timeZone: TZ })));

/** id → nome da equipe (professores e admin), pela função pism_equipe (migração 0005). */
export const getStaffNames = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.rpc("pism_equipe");
  return new Map(((data ?? []) as { id: string; nome: string }[]).map((p) => [p.id, p.nome]));
});
