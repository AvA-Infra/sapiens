"use server";

import { randomUUID } from "node:crypto";
import { requireStaff } from "@/lib/auth";
import { BUCKETS, PART_SIZE, STORAGE_PREFIX, partPath, type UploadKind } from "@/lib/pism/storage";
import { createAdminClient } from "@/lib/supabase/admin";

const MIME: Record<UploadKind, RegExp> = {
  video: /^video\/(mp4|webm|quicktime)$/,
  material: /^(application\/pdf|image\/(png|jpeg|webp)|application\/vnd\.openxmlformats-officedocument\.(wordprocessingml\.document|presentationml\.presentation))$/,
};
const MAX: Record<UploadKind, number> = { video: 5 * 1024 ** 3, material: 45 * 1024 ** 2 };

export type UploadTicket = { ok: true; uploadUrls: string[]; partSize: number; ref: string } | { ok: false; error: string };

/**
 * Prepara o envio (só equipe): devolve URLs de upload assinadas. Vídeos acima de 45 MB vão em partes,
 * que o navegador envia uma a uma direto para o Storage.
 */
export async function createUpload(kind: UploadKind, fileName: string, contentType: string, size: number): Promise<UploadTicket> {
  await requireStaff();
  if (!(kind in BUCKETS)) return { ok: false, error: "Tipo de arquivo inválido." };
  if (!MIME[kind].test(contentType))
    return { ok: false, error: kind === "video" ? "Envie um vídeo MP4, WebM ou MOV." : "Envie PDF, imagem (PNG, JPG, WebP), Word ou PowerPoint." };
  if (!Number.isFinite(size) || size <= 0) return { ok: false, error: "Arquivo vazio." };
  if (size > MAX[kind]) return { ok: false, error: kind === "video" ? "Vídeo acima de 5 GB. Exporte em 720p." : "Arquivo acima de 45 MB. Comprima o PDF antes de enviar." };
  const base = fileName
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(-60);
  const path = `${new Date().toISOString().slice(0, 7)}/${randomUUID()}-${base || "arquivo"}`;
  const bucket = BUCKETS[kind];
  const parts = kind === "video" && size > PART_SIZE ? Math.ceil(size / PART_SIZE) : 0;
  const storage = createAdminClient().storage.from(bucket);
  const urls: string[] = [];
  for (const p of parts ? Array.from({ length: parts }, (_, i) => partPath(path, i)) : [path]) {
    const { data, error } = await storage.createSignedUploadUrl(p);
    if (error || !data) return { ok: false, error: "Não foi possível preparar o envio. Tente de novo." };
    urls.push(data.signedUrl);
  }
  const meta = parts ? `#p=${parts}&s=${size}&t=${encodeURIComponent(contentType)}` : "";
  return { ok: true, uploadUrls: urls, partSize: PART_SIZE, ref: `${STORAGE_PREFIX}${bucket}/${path}${meta}` };
}
