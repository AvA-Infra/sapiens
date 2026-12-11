"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Player de vídeo do site: capa com botão grande, skeleton enquanto o vídeo carrega e controles nativos
 * depois de começar (teclado, legenda e tela cheia de graça). Nunca deixa área em branco.
 */
export function SamplePlayer({
  src,
  poster,
  title,
  className,
  autoPlay = false,
}: {
  src: string;
  poster: string;
  title: string;
  className?: string;
  autoPlay?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(autoPlay);
  const [loading, setLoading] = useState(false);

  const start = () => {
    setStarted(true);
    setLoading(true);
    const v = ref.current;
    if (!v) return;
    v.controls = true;
    void v.play().catch(() => setLoading(false));
  };

  return (
    <div className={cn("relative isolate aspect-video overflow-hidden rounded-2xl bg-deep", className)}>
      <video
        ref={ref}
        src={src}
        poster={poster}
        preload="metadata"
        playsInline
        loop
        muted={false}
        controls={started}
        autoPlay={autoPlay}
        aria-label={title}
        onWaiting={() => setLoading(true)}
        onPlaying={() => setLoading(false)}
        className="size-full object-cover"
      />
      {loading && <div className="skeleton pointer-events-none absolute inset-0 rounded-none opacity-60" aria-hidden />}
      {!started && (
        <button
          type="button"
          onClick={start}
          className="group absolute inset-0 flex flex-col items-start justify-end gap-3 bg-[linear-gradient(to_top,rgb(4_14_17/0.85),transparent_60%)] p-5 text-left sm:p-7"
        >
          <span className="btn-press grid size-16 place-items-center rounded-full bg-primary text-on-primary shadow-pop transition-transform duration-300 group-hover:scale-105 sm:size-20">
            <Play className="ml-1 size-7 fill-current sm:size-8" aria-hidden />
          </span>
          <span className="font-display text-lg font-bold text-white sm:text-2xl">{title}</span>
          <span className="sr-only">Assistir</span>
        </button>
      )}
    </div>
  );
}
