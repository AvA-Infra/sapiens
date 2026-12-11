/**
 * Agenda unificada: lives, eventos (aula presencial, plantão, prazos do PISM, escola), simulados e o dia da
 * prova, num só formato. Funções puras (sem banco), usadas pela tela da agenda, pelo .ics e pelo painel.
 */

export type AgendaKind = "live" | "aula_presencial" | "plantao" | "prazo_pism" | "escola" | "simulado" | "prova";

export type AgendaItem = {
  id: string;
  kind: AgendaKind;
  titulo: string;
  inicio: string;
  fim: string | null;
  diaInteiro: boolean;
  local: string | null;
  href: string | null;
  descricao: string | null;
};

export const KIND_LABEL: Record<AgendaKind, string> = {
  live: "Ao vivo",
  aula_presencial: "Aula presencial",
  plantao: "Plantão",
  prazo_pism: "Prazo do PISM",
  escola: "Escola",
  simulado: "Simulado",
  prova: "Prova do PISM",
};

/** Cores por tipo (as mesmas na legenda, no mês e na lista). */
export const KIND_COLOR: Record<AgendaKind, string> = {
  live: "#dc2626",
  aula_presencial: "#1f4fbf",
  plantao: "#0e9f6e",
  prazo_pism: "#b45309",
  escola: "#6b7280",
  simulado: "#7c3aed",
  prova: "#0b2545",
};

/** "Adicionar ao Google Agenda" (abre o Google com o evento preenchido; não precisa de login no site). */
export function googleCalendarUrl(e: { titulo: string; inicio: string; fim?: string | null; descricao?: string | null; local?: string | null }) {
  const fmt = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const fim = e.fim ?? new Date(new Date(e.inicio).getTime() + 60 * 60_000).toISOString();
  const q = new URLSearchParams({ action: "TEMPLATE", text: e.titulo, dates: `${fmt(e.inicio)}/${fmt(fim)}`, ctz: "America/Sao_Paulo" });
  if (e.descricao) q.set("details", e.descricao);
  if (e.local) q.set("location", e.local);
  return `https://calendar.google.com/calendar/render?${q}`;
}

const icsEscape = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const icsDate = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsDay = (iso: string) => new Date(iso).toISOString().slice(0, 10).replace(/-/g, "");

/** Arquivo .ics (iCalendar) com os itens: abre na agenda do celular (iPhone, Android, Outlook). */
export function buildIcs(items: AgendaItem[], siteUrl: string, calName = "Aprovação PISM") {
  const stamp = icsDate(new Date().toISOString());
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Aprovacao PISM//Agenda//PT-BR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", `X-WR-CALNAME:${icsEscape(calName)}`];
  for (const e of items) {
    lines.push("BEGIN:VEVENT", `UID:${e.id}@aprovacao-pism`, `DTSTAMP:${stamp}`);
    if (e.diaInteiro) lines.push(`DTSTART;VALUE=DATE:${icsDay(e.inicio)}`);
    else {
      lines.push(`DTSTART:${icsDate(e.inicio)}`);
      lines.push(`DTEND:${icsDate(e.fim ?? new Date(new Date(e.inicio).getTime() + 3_600_000).toISOString())}`);
    }
    lines.push(`SUMMARY:${icsEscape(`${KIND_LABEL[e.kind]}: ${e.titulo}`)}`);
    if (e.descricao) lines.push(`DESCRIPTION:${icsEscape(e.descricao)}`);
    if (e.local) lines.push(`LOCATION:${icsEscape(e.local)}`);
    if (e.href) lines.push(`URL:${siteUrl}${e.href}`);
    if (!e.diaInteiro && e.kind === "live") lines.push("BEGIN:VALARM", "TRIGGER:-PT15M", "ACTION:DISPLAY", "DESCRIPTION:Começa em 15 minutos", "END:VALARM");
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  // RFC 5545: linhas com no máximo 75 octetos, continuadas com espaço.
  return lines.map((l) => l.match(/.{1,73}/gu)?.join("\r\n ") ?? l).join("\r\n");
}
