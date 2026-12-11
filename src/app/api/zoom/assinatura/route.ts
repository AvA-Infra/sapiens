import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { rateLimit } from "@/lib/ratelimit";
import { createClient } from "@/lib/supabase/server";
import { zoomEnabled, zoomSignature } from "@/lib/pism/zoom";

/**
 * Assinatura para entrar na live pelo Zoom embutido. Só para quem está logado e pode ver a live
 * (o RLS de `lives` filtra pela turma). O número e a senha da reunião nunca vão para quem não pode.
 */
export async function POST(req: NextRequest) {
  if (!zoomEnabled()) return NextResponse.json({ error: "zoom_desligado" }, { status: 404 });
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "login" }, { status: 401 });
  if (!(await rateLimit(`zoom:${user.id}`, 20, 10 * 60 * 1000)).ok) return NextResponse.json({ error: "limite" }, { status: 429 });

  const { liveId } = (await req.json().catch(() => ({}))) as { liveId?: string };
  if (!liveId || !/^[0-9a-f-]{36}$/i.test(liveId)) return NextResponse.json({ error: "live" }, { status: 400 });
  const supabase = await createClient();
  const { data: live } = await supabase.from("lives").select("plataforma, zoom_reuniao_id, zoom_senha, professor_id").eq("id", liveId).maybeSingle();
  if (!live || live.plataforma !== "zoom" || !live.zoom_reuniao_id) return NextResponse.json({ error: "live" }, { status: 404 });

  const mn = live.zoom_reuniao_id.replace(/\D/g, "");
  const host = user.role !== "aluno" && live.professor_id === user.id;
  const { signature, sdkKey } = zoomSignature(mn, host ? 1 : 0);
  return NextResponse.json({ signature, sdkKey, meetingNumber: mn, password: live.zoom_senha ?? "", userName: user.nome, userEmail: user.email });
}
