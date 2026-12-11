import { NextResponse, type NextRequest } from "next/server";
import { site } from "@/config/site";
import { getCurrentUser } from "@/lib/auth";
import { buildIcs } from "@/lib/pism/agenda";
import { loadAgenda } from "@/lib/pism/agenda-data";
import { createClient } from "@/lib/supabase/server";

/**
 * Agenda em .ics (próximos 90 dias, ou só uma live com ?live=<id>). Abre direto na agenda do celular.
 * Exige login: o RLS entrega só os compromissos da turma do aluno.
 */
export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.redirect(new URL("/entrar", req.url));
  const supabase = await createClient();
  const from = new Date(Date.now() - 86_400_000);
  const to = new Date(Date.now() + 90 * 86_400_000);
  let items = await loadAgenda(supabase, from, to, "/aluno");
  const live = req.nextUrl.searchParams.get("live");
  if (live) items = items.filter((i) => i.id === `live-${live}`);
  const ics = buildIcs(items, site.url);
  return new NextResponse(ics, {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": `attachment; filename="${live ? "aula-ao-vivo" : "agenda-aprovacao-pism"}.ics"`,
      "cache-control": "private, no-store",
    },
  });
}
