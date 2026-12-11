import { NextResponse, type NextRequest } from "next/server";
import { PART_SIZE, isStored, parseStored, resolveMedia, signedParts, type Stored } from "@/lib/pism/storage";
import { createClient } from "@/lib/supabase/server";

/**
 * Vídeo de uma aula enviado pela plataforma. A cada pedido confere, com a sessão da pessoa, se ela
 * pode ver a aula (RLS: aluno com acesso válido ao módulo, ou equipe). Vídeos inteiros: redireciona
 * para uma URL assinada curta. Vídeos em partes: responde ao Range do player juntando as partes.
 */
const CHUNK = 6 * 1024 * 1024;
const signedCache = new Map<string, { urls: string[]; until: number }>();

async function partUrls(s: Stored) {
  const key = `${s.bucket}/${s.path}`;
  const hit = signedCache.get(key);
  if (hit && hit.until > Date.now()) return hit.urls;
  const urls = await signedParts(s, 900);
  signedCache.set(key, { urls, until: Date.now() + 10 * 60_000 });
  if (signedCache.size > 500) signedCache.delete(signedCache.keys().next().value!);
  return urls;
}

export async function GET(req: NextRequest, ctx: RouteContext<"/api/aula-video/[id]">) {
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new NextResponse(null, { status: 404 });
  const supabase = await createClient();
  const { data: aula } = await supabase.from("aulas").select("video_provedor, video_ref").eq("id", id).maybeSingle();
  if (!aula || aula.video_provedor !== "arquivo" || !aula.video_ref) return new NextResponse(null, { status: 404 });

  const headers = { "cache-control": "private, no-store", "x-robots-tag": "noindex" };
  // Caminho do próprio site (ex.: /videos/x.mp4): Location relativo, sem depender do host interno.
  if (!isStored(aula.video_ref)) return new NextResponse(null, { status: 302, headers: { ...headers, location: aula.video_ref } });
  const s = parseStored(aula.video_ref);
  if (!s.parts) {
    const url = await resolveMedia(aula.video_ref, 3600);
    return url ? NextResponse.redirect(url, { status: 302, headers }) : new NextResponse(null, { status: 404 });
  }

  const total = s.size;
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") ?? "");
  let start = m && m[1] ? Number(m[1]) : 0;
  let end = m && m[2] ? Number(m[2]) : total - 1;
  if (m && !m[1] && m[2]) {
    // "bytes=-N": os últimos N bytes (o player às vezes lê o fim do MP4 primeiro).
    start = Math.max(0, total - Number(m[2]));
    end = total - 1;
  }
  if (start >= total || start > end) return new NextResponse(null, { status: 416, headers: { ...headers, "content-range": `bytes */${total}` } });

  // Uma parte por resposta, no máximo CHUNK bytes: o player pede o resto em seguida.
  const idx = Math.floor(start / PART_SIZE);
  const partEnd = Math.min((idx + 1) * PART_SIZE, total) - 1;
  end = Math.min(end, partEnd, start + CHUNK - 1);
  const urls = await partUrls(s);
  if (!urls[idx]) return new NextResponse(null, { status: 404 });
  const off = start - idx * PART_SIZE;
  const up = await fetch(urls[idx], { headers: { range: `bytes=${off}-${off + (end - start)}` } });
  if (!up.ok || !up.body) {
    signedCache.delete(`${s.bucket}/${s.path}`);
    return new NextResponse(null, { status: 502, headers });
  }
  return new NextResponse(up.body, {
    status: 206,
    headers: {
      ...headers,
      "content-type": s.type,
      "accept-ranges": "bytes",
      "content-length": String(end - start + 1),
      "content-range": `bytes ${start}-${end}/${total}`,
    },
  });
}
