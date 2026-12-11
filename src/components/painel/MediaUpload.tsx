"use client";

import { useId, useRef, useState } from "react";
import { FileUp, LoaderCircle, Plus, Trash2, Upload } from "lucide-react";
import { createUpload } from "@/lib/pism/upload-actions";

type Kind = "video" | "material";
const ACCEPT: Record<Kind, string> = {
  video: "video/mp4,video/webm,video/quicktime",
  material: "application/pdf,image/png,image/jpeg,image/webp,.docx,.pptx",
};

const fmtSize = (b: number) => (b > 1e9 ? `${(b / 1e9).toFixed(1)} GB` : `${Math.max(1, Math.round(b / 1e6))} MB`);

/** Envia o arquivo direto para o Storage (URL assinada gerada no servidor), com progresso. */
function putWithProgress(url: string, file: Blob, type: string, onProgress: (p: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (key) {
      xhr.setRequestHeader("apikey", key);
      xhr.setRequestHeader("authorization", `Bearer ${key}`);
    }
    xhr.setRequestHeader("content-type", type || "application/octet-stream");
    xhr.setRequestHeader("x-upsert", "false");
    xhr.setRequestHeader("cache-control", "max-age=31536000");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () =>
      xhr.status < 300
        ? resolve()
        : reject(
            new Error(
              xhr.status === 413 || /too large|maximum allowed size/i.test(xhr.responseText)
                ? "Arquivo maior que o limite do armazenamento. Exporte o vídeo em 720p (veja a dica abaixo) ou aumente o limite no Supabase."
                : "O envio falhou. Confira a internet e tente de novo.",
            ),
          );
    xhr.onerror = () => reject(new Error("Sem conexão durante o envio. Tente de novo."));
    xhr.send(file);
  });
}

function useUploader(kind: Kind) {
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  async function upload(file: File) {
    setError(null);
    setProgress(0);
    try {
      const ticket = await createUpload(kind, file.name, file.type, file.size);
      if (!ticket.ok) throw new Error(ticket.error);
      const n = ticket.uploadUrls.length;
      for (let i = 0; i < n; i++) {
        // Vídeo grande: partes de 45 MB, uma de cada vez (o progresso soma todas).
        const blob = n > 1 ? file.slice(i * ticket.partSize, (i + 1) * ticket.partSize) : file;
        const done = n > 1 ? i * ticket.partSize : 0;
        await putWithProgress(ticket.uploadUrls[i], blob, file.type, (p) => setProgress((done + p * blob.size) / file.size));
      }
      return ticket.ref;
    } catch (e) {
      setError(e instanceof Error ? e.message : "O envio falhou.");
      return null;
    } finally {
      setProgress(null);
    }
  }
  return { upload, progress, error };
}

function Progress({ value, name }: { value: number; name: string }) {
  return (
    <div className="space-y-1.5" role="status" aria-live="polite">
      <p className="flex items-center gap-2 text-sm font-semibold text-ink">
        <LoaderCircle className="size-4 animate-spin" aria-hidden /> Enviando {name}… {Math.round(value * 100)}%
      </p>
      <div className="h-2 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${value * 100}%` }} />
      </div>
      <p className="text-xs text-ink-soft">Não feche esta página até terminar.</p>
    </div>
  );
}

/** Lê a duração de um vídeo local (para preencher os minutos da aula). */
function readDuration(file: File) {
  return new Promise<number | null>((resolve) => {
    const v = document.createElement("video");
    v.preload = "metadata";
    v.onloadedmetadata = () => {
      URL.revokeObjectURL(v.src);
      resolve(Number.isFinite(v.duration) ? v.duration : null);
    };
    v.onerror = () => resolve(null);
    v.src = URL.createObjectURL(file);
  });
}

/** Campo de vídeo da aula: envia o arquivo e guarda a referência no input escondido `name`. */
export function VideoUploadField({ name, initial, onDuration }: { name: string; initial?: string | null; onDuration?: (seconds: number) => void }) {
  const [ref, setRef] = useState(initial ?? "");
  const [fileName, setFileName] = useState<string | null>(null);
  const { upload, progress, error } = useUploader("video");
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const stored = ref.startsWith("storage:");

  async function onPick(file: File | undefined) {
    if (!file) return;
    setFileName(`${file.name} (${fmtSize(file.size)})`);
    const dur = await readDuration(file);
    if (dur && onDuration) onDuration(dur);
    const r = await upload(file);
    if (r) setRef(r);
    else setFileName(null);
    if (input.current) input.current.value = "";
  }

  return (
    <div className="space-y-3 rounded-card border border-dashed border-line-strong p-4">
      <input type="hidden" name={name} value={ref} />
      {progress != null ? (
        <Progress value={progress} name={fileName ?? "vídeo"} />
      ) : (
        <>
          <p className="text-sm text-ink">
            {ref ? (
              <>
                <strong>{stored ? "Vídeo enviado" : "Vídeo atual"}:</strong> {fileName ?? (stored ? ref.split("/").pop()?.replace(/^[0-9a-f-]{37}/, "") : ref)}
              </>
            ) : (
              "Nenhum vídeo ainda."
            )}
          </p>
          <label htmlFor={id} className="btn-press inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-primary px-4 font-semibold text-on-primary focus-within:outline-2">
            <Upload className="size-5" aria-hidden /> {ref ? "Trocar vídeo" : "Escolher vídeo"}
          </label>
          <input ref={input} id={id} type="file" accept={ACCEPT.video} className="sr-only" onChange={(e) => onPick(e.target.files?.[0])} />
        </>
      )}
      {error ? <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-300">{error}</p> : null}
      <p className="text-xs text-ink-soft">
        MP4 é o melhor formato. Para o envio e o carregamento ficarem rápidos, exporte em 720p (no celular: “Alta” em vez de “4K”; no
        computador: HandBrake, predefinição “Fast 720p30”). O vídeo só abre para alunos logados, por um link que expira.
      </p>
    </div>
  );
}

/** Imagem de questão: envia (PNG, JPG ou WebP), mostra a prévia e guarda a referência em `name`. */
export function ImageUploadField({ name, initial, preview }: { name: string; initial?: string | null; preview?: string | null }) {
  const [ref, setRef] = useState(initial ?? "");
  const [src, setSrc] = useState<string | null>(preview ?? (initial && !initial.startsWith("storage:") ? initial : null));
  const { upload, progress, error } = useUploader("material");
  const input = useRef<HTMLInputElement>(null);
  const id = useId();

  async function onPick(file: File | undefined) {
    if (!file) return;
    const r = await upload(file);
    if (r) {
      setRef(r);
      setSrc(URL.createObjectURL(file));
    }
    if (input.current) input.current.value = "";
  }

  return (
    <div className="space-y-3">
      <input type="hidden" name={name} value={ref} />
      {progress != null ? <Progress value={progress} name="imagem" /> : null}
      {src && progress == null ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="Prévia da imagem da questão" className="max-h-64 rounded-xl border border-line bg-white object-contain" />
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={id} className="btn-press inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-line-strong px-4 font-semibold text-ink focus-within:outline-2">
          <Upload className="size-5" aria-hidden /> {ref ? "Trocar imagem" : "Enviar imagem"}
        </label>
        <input ref={input} id={id} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => onPick(e.target.files?.[0])} />
        {ref ? (
          <button type="button" onClick={() => { setRef(""); setSrc(null); }} className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 font-semibold text-red-700 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-950">
            <Trash2 className="size-4" aria-hidden /> Remover
          </button>
        ) : null}
      </div>
      {error ? <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-300">{error}</p> : null}
      <p className="text-xs text-ink-soft">PNG, JPG ou WebP (gráficos, mapas, figuras da prova). Só alunos logados veem.</p>
    </div>
  );
}

type Material = { nome: string; url: string };

/** Lista de materiais da aula (arquivos enviados ou links), serializada no input `name`. */
export function MaterialsField({ name, initial }: { name: string; initial: Material[] }) {
  const [items, setItems] = useState<Material[]>(initial);
  const [link, setLink] = useState("");
  const { upload, progress, error } = useUploader("material");
  const [sending, setSending] = useState<string | null>(null);
  const id = useId();
  const serialized = items.map((m) => `${m.nome.replace(/\|/g, "-")} | ${m.url}`).join("\n");

  async function onPick(files: FileList | null) {
    for (const file of Array.from(files ?? [])) {
      setSending(file.name);
      const ref = await upload(file);
      if (ref) setItems((l) => [...l, { nome: file.name.replace(/\.[a-z0-9]+$/i, ""), url: ref }]);
    }
    setSending(null);
  }

  return (
    <div className="space-y-3">
      <input type="hidden" name={name} value={serialized} />
      {items.length ? (
        <ul className="divide-y divide-line rounded-card border border-line">
          {items.map((m, i) => (
            <li key={`${m.url}-${i}`} className="flex items-center gap-2 p-2">
              <FileUp className="size-4 shrink-0 text-ink-soft" aria-hidden />
              <input
                aria-label="Nome do material"
                value={m.nome}
                onChange={(e) => setItems((l) => l.map((x, j) => (j === i ? { ...x, nome: e.target.value } : x)))}
                className="input h-10 flex-1 py-1"
              />
              <span className="hidden max-w-40 truncate text-xs text-ink-soft sm:inline">{m.url.startsWith("storage:") ? "arquivo enviado" : m.url}</span>
              <button type="button" onClick={() => setItems((l) => l.filter((_, j) => j !== i))} className="grid size-10 place-items-center rounded-lg hover:bg-tint" aria-label={`Remover ${m.nome}`}>
                <Trash2 className="size-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-ink-soft">Nenhum material.</p>
      )}
      {progress != null ? <Progress value={progress} name={sending ?? "arquivo"} /> : null}
      {error ? <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-300">{error}</p> : null}
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={id} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-line px-4 font-semibold hover:bg-tint">
          <Upload className="size-4" aria-hidden /> Enviar PDF ou arquivo
        </label>
        <input id={id} type="file" multiple accept={ACCEPT.material} className="sr-only" onChange={(e) => onPick(e.target.files)} disabled={progress != null} />
        <span className="text-sm text-ink-soft">ou</span>
        <input type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://link do material" aria-label="Link do material" className="input h-11 min-w-0 flex-1" />
        <button
          type="button"
          onClick={() => {
            if (!/^https?:\/\//.test(link)) return;
            setItems((l) => [...l, { nome: "Material", url: link }]);
            setLink("");
          }}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line px-3 font-semibold hover:bg-tint"
        >
          <Plus className="size-4" aria-hidden /> Link
        </button>
      </div>
    </div>
  );
}
