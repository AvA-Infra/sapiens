"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, Video } from "lucide-react";

type ZoomClient = {
  init: (o: Record<string, unknown>) => Promise<void>;
  join: (o: Record<string, unknown>) => Promise<void>;
  leaveMeeting?: () => Promise<void>;
};
declare global {
  interface Window {
    ZoomMtgEmbedded?: { createClient: () => ZoomClient };
  }
}

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement("script");
    s.src = src;
    s.async = false;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(src));
    document.head.appendChild(s);
  });
}

/**
 * Zoom embutido na página (Meeting SDK, Component View). Carrega o SDK do CDN da Zoom só quando o aluno
 * clica em "Entrar". Se algo falhar (navegador antigo, bloqueio de rede), oferece abrir no app do Zoom.
 */
export function ZoomRoom({ liveId, version, fallbackUrl }: { liveId: string; version: string; fallbackUrl: string | null }) {
  const root = useRef<HTMLDivElement>(null);
  const client = useRef<ZoomClient | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "in" | "error">("idle");

  useEffect(() => () => void client.current?.leaveMeeting?.().catch(() => {}), []);

  async function join() {
    setState("loading");
    try {
      const res = await fetch("/api/zoom/assinatura", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ liveId }) });
      if (!res.ok) throw new Error("assinatura");
      const s = (await res.json()) as { signature: string; sdkKey: string; meetingNumber: string; password: string; userName: string; userEmail: string };
      const base = `https://source.zoom.us/${version}`;
      for (const lib of ["react.min.js", "react-dom.min.js", "redux.min.js", "redux-thunk.min.js", "lodash.min.js"]) await loadScript(`${base}/lib/vendor/${lib}`);
      await loadScript(`${base}/zoom-meeting-embedded-${version}.min.js`);
      if (!window.ZoomMtgEmbedded || !root.current) throw new Error("sdk");
      client.current = window.ZoomMtgEmbedded.createClient();
      await client.current.init({ zoomAppRoot: root.current, language: "pt-PT", patchJsMedia: true, leaveOnPageUnload: true });
      await client.current.join({ signature: s.signature, sdkKey: s.sdkKey, meetingNumber: s.meetingNumber, password: s.password, userName: s.userName, userEmail: s.userEmail });
      setState("in");
    } catch {
      setState("error");
    }
  }

  return (
    <div className="space-y-3">
      <div ref={root} className={state === "in" ? "min-h-[28rem] overflow-hidden rounded-card bg-black" : "hidden"} />
      {state !== "in" ? (
        <div className="grid aspect-video place-items-center rounded-card bg-deep p-6 text-center text-on-deep">
          <div>
            <Video className="mx-auto size-10 text-highlight" aria-hidden />
            {state === "error" ? (
              <p className="mt-3 max-w-sm text-on-deep-soft">Não conseguimos abrir o Zoom aqui. Entre pelo aplicativo do Zoom.</p>
            ) : (
              <p className="mt-3 max-w-sm text-on-deep-soft">A aula acontece aqui mesmo, sem sair da plataforma.</p>
            )}
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {state !== "error" ? (
                <button
                  type="button"
                  onClick={join}
                  disabled={state === "loading"}
                  className="btn-press inline-flex min-h-12 items-center gap-2 rounded-xl bg-on-deep px-6 font-semibold text-deep disabled:opacity-70"
                >
                  {state === "loading" ? "Conectando..." : "Entrar na aula"}
                </button>
              ) : null}
              {fallbackUrl ? (
                <a href={fallbackUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/30 px-5 font-semibold hover:bg-white/10">
                  Abrir no app do Zoom <ExternalLink className="size-4" aria-hidden />
                </a>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
