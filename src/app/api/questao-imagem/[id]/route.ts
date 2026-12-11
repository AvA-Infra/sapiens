import { NextResponse, type NextRequest } from "next/server";
import { isStored, resolveMedia } from "@/lib/pism/storage";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

/**
 * Imagem de uma questão enviada pela plataforma. Confere com a sessão da pessoa se ela pode ver a
 * questão: pelo banco de questões (RLS) ou por um simulado em que a questão está (RLS do simulado).
 * Depois redireciona para uma URL assinada curta.
 */
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/questao-imagem/[id]">) {
  const { id } = await ctx.params;
  const none = new NextResponse(null, { status: 404 });
  if (!/^[0-9a-f-]{36}$/i.test(id)) return none;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return none;

  let ref: string | null = null;
  const { data: q } = await supabase.from("questoes").select("imagem_url").eq("id", id).maybeSingle();
  if (q) ref = q.imagem_url;
  else {
    const { data: link } = await supabase.from("simulado_questoes").select("questao_id").eq("questao_id", id).limit(1);
    if (!link?.length) return none;
    const { data } = await createAdminClient().from("questoes").select("imagem_url").eq("id", id).maybeSingle();
    ref = data?.imagem_url ?? null;
  }
  if (!isStored(ref)) return none;
  const url = await resolveMedia(ref, 3600);
  if (!url) return none;
  return NextResponse.redirect(url, { status: 302, headers: { "cache-control": "private, max-age=600" } });
}
