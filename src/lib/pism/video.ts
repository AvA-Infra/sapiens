/**
 * Provedores de vídeo. Para trocar de provedor, cadastre a aula com outro `video_provedor`:
 *  - arquivo: caminho de um .mp4 (na demonstração, /videos/*.mp4); controle total (velocidade, progresso).
 *  - youtube: o ID de um vídeo NÃO LISTADO (ex.: dQw4w9WgXcQ) ou o link inteiro.
 *  - bunny:   o link de embed do Bunny Stream (https://iframe.mediadelivery.net/embed/<biblioteca>/<video>).
 *  - panda:   o link de embed do Panda Video (https://player-vz-....tv.pandavideo.com.br/embed/?v=<id>).
 * Bunny e Panda têm token de segurança por domínio: configure no painel deles o domínio do site.
 */
export type VideoProvider = "arquivo" | "youtube" | "bunny" | "panda";

export function youtubeId(ref: string) {
  const m = ref.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : /^[\w-]{11}$/.test(ref) ? ref : null;
}

/** Endereço do player embutido, começando em `start` segundos. null = não embutível (arquivo ou ref inválida). */
export function embedUrl(provider: VideoProvider, ref: string | null, start = 0, origin = "") {
  if (!ref) return null;
  const t = Math.max(0, Math.floor(start));
  if (provider === "youtube") {
    const id = youtubeId(ref);
    if (!id) return null;
    const q = new URLSearchParams({ enablejsapi: "1", rel: "0", modestbranding: "1", playsinline: "1", start: String(t), fs: "0" });
    if (origin) q.set("origin", origin);
    return `https://www.youtube-nocookie.com/embed/${id}?${q}`;
  }
  if (provider === "bunny") {
    if (!/^https:\/\/iframe\.mediadelivery\.net\/embed\//.test(ref)) return null;
    const u = new URL(ref);
    u.searchParams.set("t", String(t));
    u.searchParams.set("preload", "true");
    return u.toString();
  }
  if (provider === "panda") {
    if (!/^https:\/\/[\w.-]+\.pandavideo\.com\.br\//.test(ref)) return null;
    const u = new URL(ref);
    if (t) u.searchParams.set("startTime", String(t));
    return u.toString();
  }
  return null;
}

/** "754" → "12:34"; "3754" → "1:02:34". */
export function fmtClock(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}
