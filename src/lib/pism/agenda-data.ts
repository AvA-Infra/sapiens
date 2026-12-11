import "server-only";
import type { createClient } from "@/lib/supabase/server";
import type { AgendaItem, AgendaKind } from "./agenda";
import { getPismConfig } from "./config";

type Supabase = Awaited<ReturnType<typeof createClient>>;

/**
 * Lê lives, eventos e simulados do intervalo (o RLS deixa cada um ver só os da própria turma) e junta
 * com a data da prova do PISM (configurada pelo admin). `base` é "/aluno" ou "/painel" para os links.
 */
export async function loadAgenda(supabase: Supabase, from: Date, to: Date, base: "/aluno" | "/painel" = "/aluno"): Promise<AgendaItem[]> {
  const f = from.toISOString();
  const t = to.toISOString();
  const [lives, eventos, simulados, config] = await Promise.all([
    supabase.from("lives").select("id, titulo, descricao, inicio, duracao_min").gte("inicio", f).lte("inicio", t),
    supabase.from("eventos").select("id, titulo, descricao, tipo, inicio, fim, dia_inteiro, local").gte("inicio", f).lte("inicio", t),
    supabase.from("simulados").select("id, titulo, abre_em, fecha_em, duracao_min").eq("publicado", true).lte("abre_em", t).gte("fecha_em", f),
    getPismConfig(),
  ]);
  const items: AgendaItem[] = [];
  for (const l of lives.data ?? [])
    items.push({
      id: `live-${l.id}`,
      kind: "live",
      titulo: l.titulo,
      inicio: l.inicio,
      fim: new Date(new Date(l.inicio).getTime() + l.duracao_min * 60_000).toISOString(),
      diaInteiro: false,
      local: "Online",
      href: base === "/aluno" ? `/aluno/ao-vivo/${l.id}` : `/painel/lives`,
      descricao: l.descricao,
    });
  for (const e of eventos.data ?? [])
    items.push({ id: `ev-${e.id}`, kind: e.tipo as AgendaKind, titulo: e.titulo, inicio: e.inicio, fim: e.fim, diaInteiro: e.dia_inteiro, local: e.local, href: null, descricao: e.descricao });
  for (const s of simulados.data ?? []) {
    // O simulado aparece no dia em que abre e no dia em que fecha (quando forem dias diferentes).
    items.push({ id: `sim-${s.id}`, kind: "simulado", titulo: `${s.titulo} (abre)`, inicio: s.abre_em, fim: null, diaInteiro: false, local: "Plataforma", href: base === "/aluno" ? `/aluno/simulados/${s.id}` : "/painel/simulados", descricao: `${s.duracao_min} min de prova` });
    if (new Date(s.fecha_em) <= to && s.fecha_em.slice(0, 10) !== s.abre_em.slice(0, 10))
      items.push({ id: `simf-${s.id}`, kind: "simulado", titulo: `${s.titulo} (fecha)`, inicio: s.fecha_em, fim: null, diaInteiro: false, local: "Plataforma", href: base === "/aluno" ? `/aluno/simulados/${s.id}` : "/painel/simulados", descricao: null });
  }
  if (config.provaData) {
    const d = new Date(config.provaData);
    if (d >= from && d <= to) items.push({ id: "prova-pism", kind: "prova", titulo: config.provaRotulo, inicio: config.provaData, fim: null, diaInteiro: false, local: "UFJF", href: "/pism", descricao: "Prova do PISM" });
  }
  return items.sort((a, b) => a.inicio.localeCompare(b.inicio));
}
