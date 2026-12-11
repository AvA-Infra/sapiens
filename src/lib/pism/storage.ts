import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Arquivos enviados pela plataforma ficam guardados como "storage:<bucket>/<caminho>" (no lugar de uma
 * URL). Vídeos grandes são divididos em partes (o plano gratuito do Supabase aceita até 50 MB por
 * arquivo): "storage:pism-videos/<caminho>#p=<partes>&s=<bytes>&t=<tipo>", com os objetos
 * "<caminho>.p0", "<caminho>.p1"... Só o servidor transforma isso em algo que o navegador acessa.
 */
export const STORAGE_PREFIX = "storage:";
export const BUCKETS = { video: "pism-videos", material: "pism-materiais" } as const;
export type UploadKind = keyof typeof BUCKETS;
/** Tamanho de cada parte de vídeo (abaixo do limite de 50 MB por arquivo do plano gratuito). */
export const PART_SIZE = 45 * 1024 * 1024;

export const isStored = (ref: string | null | undefined): ref is string => Boolean(ref?.startsWith(STORAGE_PREFIX));

export type Stored = { bucket: string; path: string; parts: number; size: number; type: string };

export function parseStored(ref: string): Stored {
  const [main, meta = ""] = ref.slice(STORAGE_PREFIX.length).split("#");
  const i = main.indexOf("/");
  const q = new URLSearchParams(meta);
  return { bucket: main.slice(0, i), path: main.slice(i + 1), parts: Number(q.get("p")) || 0, size: Number(q.get("s")) || 0, type: q.get("t") || "video/mp4" };
}

const allowed = (bucket: string) => (Object.values(BUCKETS) as string[]).includes(bucket);
export const partPath = (path: string, i: number) => `${path}.p${i}`;

/** URL assinada para um arquivo (inteiro) da plataforma; links comuns passam direto. */
export async function resolveMedia(ref: string | null | undefined, seconds = 6 * 3600) {
  if (!ref) return null;
  if (!isStored(ref)) return ref;
  const s = parseStored(ref);
  if (!allowed(s.bucket) || s.parts) return null;
  const { data } = await createAdminClient().storage.from(s.bucket).createSignedUrl(s.path, seconds);
  return data?.signedUrl ?? null;
}

/** URLs assinadas de cada parte de um vídeo dividido. */
export async function signedParts(s: Stored, seconds = 600) {
  if (!allowed(s.bucket)) return [];
  const paths = Array.from({ length: s.parts }, (_, i) => partPath(s.path, i));
  const { data } = await createAdminClient().storage.from(s.bucket).createSignedUrls(paths, seconds);
  return (data ?? []).map((d) => d.signedUrl ?? "");
}

/** Apaga um arquivo enviado (ao trocar o vídeo de uma aula, por exemplo). Nunca derruba a ação. */
export async function removeStored(ref: string | null | undefined) {
  if (!isStored(ref)) return;
  const s = parseStored(ref);
  if (!allowed(s.bucket)) return;
  const paths = s.parts ? Array.from({ length: s.parts }, (_, i) => partPath(s.path, i)) : [s.path];
  await createAdminClient().storage.from(s.bucket).remove(paths).catch(() => {});
}

/** Endereço para exibir a imagem de uma questão: as enviadas passam pela rota que confere o acesso. */
export const questionImageSrc = (questaoId: string, ref: string | null) => (isStored(ref) ? `/api/questao-imagem/${questaoId}` : ref);
