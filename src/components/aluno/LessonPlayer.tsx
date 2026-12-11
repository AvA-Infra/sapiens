"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { Check, Expand, Gauge, NotebookPen, RotateCcw, Trash2 } from "lucide-react";
import { addNote, deleteNote, saveProgress, setCompleted, type Note } from "@/lib/pism/aula-actions";
import { embedUrl, fmtClock, type VideoProvider } from "@/lib/pism/video";
import { cn } from "@/lib/cn";

const SPEEDS = [0.75, 1, 1.25, 1.5, 1.75, 2];
const SAVE_EVERY = 15;

/**
 * Marca d'água com o e-mail do aluno, mudando de lugar a cada 20 s. Desencoraja gravar a tela e
 * compartilhar: o vazamento aponta para a conta. Fica por cima do vídeo sem bloquear cliques.
 */
function Watermark({ text }: { text: string }) {
  const spots = ["left-[6%] top-[8%]", "right-[6%] top-[14%]", "left-[10%] bottom-[16%]", "right-[8%] bottom-[22%]", "left-1/3 top-[45%]"];
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % spots.length), 20_000);
    return () => clearInterval(t);
  }, [spots.length]);
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute z-10 select-none font-mono text-[11px] text-white/45 transition-all duration-1000 [text-shadow:0_1px_2px_rgb(0_0_0/0.6)] sm:text-xs",
        spots[i],
      )}
    >
      {text}
    </span>
  );
}

export type LessonPlayerProps = {
  aula: { id: string; titulo: string; provedor: VideoProvider; ref: string | null; duracao_seg: number | null };
  startAt: number;
  concluida: boolean;
  watermark: string;
  notes: Note[];
};

export function LessonPlayer({ aula, startAt, concluida: concluidaInicial, watermark, notes: initialNotes }: LessonPlayerProps) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const time = useRef(startAt);
  const lastSaved = useRef(startAt);
  const [current, setCurrent] = useState(startAt);
  const [speed, setSpeed] = useState(1);
  const [done, setDone] = useState(concluidaInicial);
  const [resume, setResume] = useState(startAt > 10);
  const [notes, setNotes] = useState(initialNotes);
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);

  const isFile = aula.provedor === "arquivo";
  const isYoutube = aula.provedor === "youtube";
  const tracked = isFile || isYoutube;
  // O YouTube só manda o tempo do vídeo se souber a origem da página: espera o navegador informar.
  const waiting = isYoutube && !origin;
  const src = isFile ? aula.ref : waiting ? null : embedUrl(aula.provedor, aula.ref, startAt, origin);

  const persist = useCallback(
    (finished = false) => {
      if (!tracked) return;
      lastSaved.current = time.current;
      void saveProgress(aula.id, time.current, finished || undefined);
    },
    [aula.id, tracked],
  );

  const onTick = useCallback(
    (t: number, duration?: number) => {
      time.current = t;
      setCurrent(t);
      if (Math.abs(t - lastSaved.current) >= SAVE_EVERY) persist();
      // 90% assistido conta como concluída.
      const total = duration || aula.duracao_seg || 0;
      if (total > 0 && t / total >= 0.9 && !done) {
        setDone(true);
        persist(true);
      }
    },
    [aula.duracao_seg, done, persist],
  );

  // Salva ao sair da página ou trocar de aba.
  useEffect(() => {
    const save = () => persist();
    const vis = () => document.visibilityState === "hidden" && save();
    window.addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", vis);
    return () => {
      window.removeEventListener("pagehide", save);
      document.removeEventListener("visibilitychange", vis);
      save();
    };
  }, [persist]);

  // YouTube: lê o tempo pelo postMessage do player (sem carregar o script da API).
  useEffect(() => {
    if (!isYoutube) return;
    const onMsg = (e: MessageEvent) => {
      if (!/youtube(-nocookie)?\.com$/.test(new URL(e.origin).hostname)) return;
      try {
        const d = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        const info = d?.info;
        if (info && typeof info.currentTime === "number") onTick(info.currentTime, info.duration);
        if (info && info.playerState === 0) persist(true);
      } catch {
        /* mensagens de outros iframes */
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [isYoutube, onTick, persist]);

  const ytCommand = (func: string, args: unknown[] = []) =>
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), "*");

  const seek = (t: number) => {
    if (isFile && video.current) {
      video.current.currentTime = t;
      void video.current.play();
    } else if (isYoutube) {
      ytCommand("seekTo", [t, true]);
      ytCommand("playVideo");
    }
    time.current = t;
    setCurrent(t);
  };

  const changeSpeed = (s: number) => {
    setSpeed(s);
    if (isFile && video.current) video.current.playbackRate = s;
    if (isYoutube) ytCommand("setPlaybackRate", [s]);
  };

  const fullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void box.current?.requestFullscreen?.();
  };

  const toggleDone = () =>
    start(async () => {
      const next = !done;
      setDone(next);
      await setCompleted(aula.id, next);
    });

  const saveNote = () =>
    start(async () => {
      setNoteError(null);
      const r = await addNote(aula.id, time.current, note);
      if ("error" in r) setNoteError(r.error);
      else {
        setNotes((n) => [...n, r].sort((a, b) => a.tempo_seg - b.tempo_seg));
        setNote("");
      }
    });

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
      <div className="min-w-0">
        <div ref={box} className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black" onContextMenu={(e) => e.preventDefault()}>
          {waiting ? null : !src ? (
            <div className="grid size-full place-items-center p-6 text-center text-white/80">Vídeo ainda não disponível para esta aula.</div>
          ) : isFile ? (
            <video
              ref={video}
              src={src}
              controls
              controlsList="nodownload noremoteplayback"
              disablePictureInPicture
              playsInline
              preload="metadata"
              className="size-full"
              onLoadedMetadata={(e) => {
                if (startAt > 0 && startAt < e.currentTarget.duration - 5) e.currentTarget.currentTime = startAt;
                e.currentTarget.playbackRate = speed;
              }}
              onTimeUpdate={(e) => onTick(e.currentTarget.currentTime, e.currentTarget.duration)}
              onPause={() => persist()}
              onEnded={() => {
                setDone(true);
                persist(true);
              }}
            />
          ) : (
            <iframe
              ref={frame}
              src={src}
              title={aula.titulo}
              className="size-full"
              allow="autoplay; encrypted-media; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              onLoad={() => isYoutube && frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1 }), "*")}
            />
          )}
          {src ? <Watermark text={watermark} /> : null}
          {resume ? (
            <div className="absolute inset-x-3 top-3 z-20 flex flex-wrap items-center gap-2 rounded-xl bg-black/75 px-3 py-2 text-sm text-white backdrop-blur">
              Continuando de {fmtClock(startAt)}.
              <button
                type="button"
                className="font-semibold underline underline-offset-2"
                onClick={() => {
                  seek(0);
                  setResume(false);
                }}
              >
                Voltar ao início
              </button>
              <button type="button" className="ml-auto text-white/70 hover:text-white" onClick={() => setResume(false)} aria-label="Fechar aviso">
                ✕
              </button>
            </div>
          ) : null}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleDone}
            disabled={pending}
            aria-pressed={done}
            className={cn(
              "btn-press inline-flex min-h-11 items-center gap-2 rounded-xl px-4 font-semibold transition-colors",
              done ? "bg-emerald-600 text-white hover:bg-emerald-700" : "bg-primary text-on-primary hover:bg-primary/90",
            )}
          >
            <Check className="size-5" aria-hidden /> {done ? "Concluída" : "Marcar como concluída"}
          </button>
          {tracked ? (
            <label className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-3 font-semibold text-ink">
              <Gauge className="size-5 text-ink-soft" aria-hidden />
              <span className="sr-only">Velocidade</span>
              <select value={speed} onChange={(e) => changeSpeed(Number(e.target.value))} className="bg-transparent outline-none">
                {SPEEDS.map((s) => (
                  <option key={s} value={s}>
                    {String(s).replace(".", ",")}x
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          <button type="button" onClick={fullscreen} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-3 font-semibold text-ink hover:bg-tint">
            <Expand className="size-5" aria-hidden /> Tela cheia
          </button>
          {tracked && current > 0 ? (
            <span className="num ml-auto text-sm text-ink-soft" aria-live="off">
              {fmtClock(current)}
              {aula.duracao_seg ? ` / ${fmtClock(aula.duracao_seg)}` : ""}
            </span>
          ) : null}
        </div>
      </div>

      {/* Anotações com tempo */}
      <section aria-labelledby="anotacoes" className="card flex max-h-[32rem] flex-col p-4">
        <h2 id="anotacoes" className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
          <NotebookPen className="size-5 text-primary" aria-hidden /> Minhas anotações
        </h2>
        <p className="mt-1 text-sm text-ink-soft">Só você vê. {tracked ? "Cada anotação guarda o momento do vídeo." : ""}</p>
        <ul className="mt-3 flex-1 space-y-2 overflow-y-auto">
          {notes.length === 0 ? <li className="text-sm text-ink-soft">Nenhuma anotação ainda.</li> : null}
          {notes.map((n) => (
            <li key={n.id} className="group rounded-xl bg-soft p-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                {tracked ? (
                  <button type="button" onClick={() => seek(n.tempo_seg)} className="num inline-flex items-center gap-1 font-bold text-brand hover:underline">
                    <RotateCcw className="size-3.5" aria-hidden /> {fmtClock(n.tempo_seg)}
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={() =>
                    start(async () => {
                      setNotes((all) => all.filter((x) => x.id !== n.id));
                      await deleteNote(n.id);
                    })
                  }
                  className="text-ink-soft opacity-70 hover:text-red-600 group-hover:opacity-100"
                  aria-label="Apagar anotação"
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </div>
              <p className="mt-1 whitespace-pre-wrap text-ink">{n.texto}</p>
            </li>
          ))}
        </ul>
        <div className="mt-3 border-t border-line pt-3">
          <label htmlFor="nova-anotacao" className="sr-only">
            Nova anotação
          </label>
          <textarea
            id="nova-anotacao"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={2000}
            placeholder={tracked ? `Anotar em ${fmtClock(current)}...` : "Escreva uma anotação..."}
            className="input min-h-0 resize-none text-sm"
          />
          {noteError ? <p className="mt-1 text-sm text-red-700">{noteError}</p> : null}
          <button
            type="button"
            onClick={saveNote}
            disabled={pending || !note.trim()}
            className="btn-press mt-2 w-full rounded-xl bg-navy-900 px-4 py-2.5 font-semibold text-paper hover:bg-navy-800 disabled:opacity-50 dark:bg-primary"
          >
            Salvar anotação
          </button>
        </div>
      </section>
    </div>
  );
}
