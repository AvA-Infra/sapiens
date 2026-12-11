"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { AlertTriangle, Camera, Check, ChevronLeft, ChevronRight, CloudOff, Flag, Loader2, Timer } from "lucide-react";
import { saveExamAnswer, submitExam } from "@/lib/pism/simulado-actions";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { cn } from "@/lib/cn";
import { useNow } from "@/lib/use-now";

export type ExamQuestion = {
  id: string;
  ordem: number;
  pontos: number;
  tipo: "objetiva" | "discursiva";
  enunciadoHtml: string;
  imagemUrl: string | null;
  alternativas: { id: string; html: string }[];
  disciplina: { nome: string; cor: string } | null;
  resposta: string | null;
  fotoPath: string | null;
  fotoUrl: string | null;
  marcada: boolean;
  tempo: number;
};

type Pending = { questao: string; resposta: string | null; marcada: boolean; tempo: number; foto?: string | null };

/** Reduz a foto para no máximo 1600 px e JPEG ~80% (fotos de celular passam de 5 MB). */
async function compress(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("foto"))), "image/jpeg", 0.8));
}

/** Caminho da foto da resposta no Storage (com a hora, para não sobrescrever uma foto anterior). */
const photoPath = (userId: string, tentativa: string, questao: string) => `${userId}/${tentativa}/${questao}-${Date.now()}.jpg`;

const clock = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${h ? `${h}:` : ""}${String(m).padStart(h ? 2 : 1, "0")}:${String(s % 60).padStart(2, "0")}`;
};

/**
 * Modo prova. Cada resposta é salva sozinha no servidor (e numa cópia local, para não perder nada se a
 * internet cair). Quando o tempo acaba, o simulado é entregue automaticamente.
 */
export function ExamRunner({
  tentativa,
  simulado,
  userId,
  titulo,
  prazo,
  questions,
}: {
  tentativa: string;
  simulado: string;
  userId: string;
  titulo: string;
  prazo: string;
  questions: ExamQuestion[];
}) {
  const storeKey = `pism-sim-${tentativa}`;
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>(() => Object.fromEntries(questions.map((q) => [q.id, q.resposta ?? ""])));
  const [marked, setMarked] = useState<Record<string, boolean>>(() => Object.fromEntries(questions.map((q) => [q.id, q.marcada])));
  const [photos, setPhotos] = useState<Record<string, { path: string | null; url: string | null; busy?: boolean; error?: string }>>(() =>
    Object.fromEntries(questions.map((q) => [q.id, { path: q.fotoPath, url: q.fotoUrl }])),
  );
  const [status, setStatus] = useState<"salvo" | "salvando" | "offline" | "erro">("salvo");
  const [statusMsg, setStatusMsg] = useState("");
  const [review, setReview] = useState(false);
  const [submitting, startSubmit] = useTransition();
  const tempos = useRef<Record<string, number>>(Object.fromEntries(questions.map((q) => [q.id, q.tempo])));
  const queue = useRef<Map<string, Pending>>(new Map());
  const flushing = useRef(false);
  const textTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const submitted = useRef(false);
  const q = questions[idx];
  const end = useMemo(() => new Date(prazo).getTime(), [prazo]);
  const now = useNow(1000);
  const left = now == null ? null : end - now;

  // Tempo gasto em cada questão (só conta com a aba visível).
  useEffect(() => {
    if (!q) return;
    const t = setInterval(() => {
      if (document.visibilityState === "visible") tempos.current[q.id] = (tempos.current[q.id] ?? 0) + 1;
    }, 1000);
    return () => clearInterval(t);
  }, [q]);

  const persistLocal = () => {
    try {
      localStorage.setItem(storeKey, JSON.stringify([...queue.current.values()]));
    } catch {
      /* armazenamento cheio ou bloqueado */
    }
  };

  const flush = useCallback(async () => {
    if (flushing.current || submitted.current) return;
    flushing.current = true;
    setStatus("salvando");
    try {
      for (const [id, p] of [...queue.current]) {
        const r = await saveExamAnswer({ tentativa, ...p, tempo: tempos.current[id] ?? p.tempo });
        if (r.ok) queue.current.delete(id);
        else {
          setStatus(r.fatal ? "erro" : "offline");
          setStatusMsg(r.error);
          if (r.fatal) queue.current.clear();
          persistLocal();
          return;
        }
      }
      persistLocal();
      setStatus("salvo");
      setStatusMsg("");
    } catch {
      setStatus("offline");
      setStatusMsg("Sem conexão. Suas respostas ficam guardadas aqui e são enviadas quando a internet voltar.");
    } finally {
      flushing.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tentativa]);

  useEffect(() => {
    const on = () => void flush();
    window.addEventListener("online", on);
    const retry = setInterval(() => queue.current.size && void flush(), 15_000);
    return () => {
      window.removeEventListener("online", on);
      clearInterval(retry);
    };
  }, [flush]);

  // Recupera respostas guardadas no aparelho (internet caiu antes de salvar).
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storeKey) ?? "null") as Pending[] | null;
      if (saved?.length) {
        for (const p of saved) queue.current.set(p.questao, p);
        // Sincroniza com o armazenamento do aparelho, que só existe no navegador: precisa ser depois da hidratação.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setAnswers((a) => ({ ...a, ...Object.fromEntries(saved.map((p) => [p.questao, p.resposta ?? ""])) }));
        void flush();
      }
    } catch {
      /* sem cópia local */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só na abertura
  }, []);

  const enqueue = (questao: string, patch: Partial<Pending>) => {
    const prev = queue.current.get(questao);
    queue.current.set(questao, {
      questao,
      resposta: patch.resposta ?? prev?.resposta ?? answers[questao] ?? null,
      marcada: patch.marcada ?? prev?.marcada ?? marked[questao] ?? false,
      tempo: tempos.current[questao] ?? 0,
      foto: patch.foto ?? prev?.foto ?? null,
    });
    persistLocal();
  };

  const choose = (alt: string) => {
    setAnswers((a) => ({ ...a, [q.id]: alt }));
    enqueue(q.id, { resposta: alt });
    void flush();
  };

  const write = (text: string) => {
    setAnswers((a) => ({ ...a, [q.id]: text }));
    enqueue(q.id, { resposta: text });
    if (textTimer.current) clearTimeout(textTimer.current);
    textTimer.current = setTimeout(() => void flush(), 1500);
  };

  const toggleMark = () => {
    const v = !marked[q.id];
    setMarked((m) => ({ ...m, [q.id]: v }));
    enqueue(q.id, { marcada: v });
    void flush();
  };

  const go = (i: number) => {
    if (queue.current.size) void flush();
    setIdx(Math.max(0, Math.min(questions.length - 1, i)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const upload = async (file: File) => {
    const qid = q.id;
    setPhotos((p) => ({ ...p, [qid]: { ...p[qid], busy: true, error: undefined } }));
    try {
      if (!file.type.startsWith("image/")) throw new Error("tipo");
      const blob = await compress(file);
      const path = photoPath(userId, tentativa, qid);
      const { error } = await createBrowserSupabase().storage.from("pism-respostas").upload(path, blob, { contentType: "image/jpeg", upsert: false });
      if (error) throw error;
      setPhotos((p) => ({ ...p, [qid]: { path, url: URL.createObjectURL(blob) } }));
      enqueue(qid, { foto: path });
      await flush();
    } catch {
      setPhotos((p) => ({ ...p, [qid]: { ...p[qid], busy: false, error: "Não foi possível enviar a foto. Confira a internet e tente de novo." } }));
    }
  };

  const finish = useCallback(() => {
    if (submitted.current) return;
    startSubmit(async () => {
      await flush();
      submitted.current = true;
      try {
        localStorage.removeItem(storeKey);
      } catch {
        /* nada */
      }
      await submitExam(tentativa, simulado);
    });
  }, [flush, simulado, storeKey, tentativa]);

  // Tempo esgotado: entrega sozinho.
  useEffect(() => {
    if (left != null && left <= 0) finish();
  }, [left, finish]);

  // Aviso ao fechar a aba com resposta ainda não salva.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (queue.current.size && !submitted.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  const answered = (id: string) => Boolean(answers[id]?.trim()) || Boolean(photos[id]?.path);
  const blank = questions.filter((x) => !answered(x.id));
  const flagged = questions.filter((x) => marked[x.id]);
  const low = left != null && left < 10 * 60_000;

  return (
    <div className="min-h-dvh bg-paper">
      <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
          <p className="min-w-0 flex-1 truncate font-display font-bold text-navy-900">{titulo}</p>
          <span className="hidden items-center gap-1.5 text-sm text-ink-soft sm:inline-flex" role="status" aria-live="polite">
            {status === "salvando" ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden /> Salvando
              </>
            ) : status === "offline" ? (
              <>
                <CloudOff className="size-4 text-amber-600" aria-hidden /> Sem conexão
              </>
            ) : status === "erro" ? (
              <>
                <AlertTriangle className="size-4 text-red-600" aria-hidden /> Erro
              </>
            ) : (
              <>
                <Check className="size-4 text-emerald-600" aria-hidden /> Salvo
              </>
            )}
          </span>
          <span
            className={cn("num inline-flex min-w-24 items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 font-bold", low ? "bg-red-600 text-white" : "bg-navy-900 text-paper dark:bg-primary")}
            role="timer"
            aria-label="Tempo restante"
          >
            <Timer className="size-4" aria-hidden /> {left == null ? "--:--" : clock(left)}
          </span>
          <button type="button" onClick={() => setReview(true)} className="btn-press min-h-10 rounded-xl bg-primary px-4 font-semibold text-on-primary">
            Entregar
          </button>
        </div>
        {statusMsg ? <p className="bg-amber-50 px-4 py-2 text-center text-sm font-medium text-amber-900 dark:bg-amber-950/50 dark:text-amber-100">{statusMsg}</p> : null}
      </header>

      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-6 lg:grid-cols-[1fr_15rem]">
        <main id="conteudo" className="min-w-0">
          <article className="card p-5 sm:p-7" aria-labelledby="enunciado">
            <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
              <span className="num rounded-md bg-navy-900 px-2 py-0.5 text-paper dark:bg-primary">
                {idx + 1}/{questions.length}
              </span>
              {q.disciplina ? (
                <span className="rounded-full px-2.5 py-0.5 text-xs" style={{ background: `${q.disciplina.cor}1f`, color: q.disciplina.cor }}>
                  {q.disciplina.nome}
                </span>
              ) : null}
              <span className="text-ink-soft">
                {String(q.pontos).replace(".", ",")} {q.pontos === 1 ? "ponto" : "pontos"} · {q.tipo === "objetiva" ? "objetiva" : "discursiva"}
              </span>
              <button
                type="button"
                onClick={toggleMark}
                aria-pressed={marked[q.id]}
                className={cn("ml-auto inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5", marked[q.id] ? "bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-100" : "text-ink-soft hover:bg-tint")}
              >
                <Flag className="size-4" aria-hidden /> {marked[q.id] ? "Marcada para revisar" : "Revisar depois"}
              </button>
            </div>
            <div id="enunciado" className="math-text mt-4 text-[1.05rem] leading-relaxed text-ink" dangerouslySetInnerHTML={{ __html: q.enunciadoHtml }} />
            {q.imagemUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- imagem da questão, de qualquer origem
              <img src={q.imagemUrl} alt="Figura da questão" className="mt-4 max-h-96 rounded-xl border border-line" />
            ) : null}

            {q.tipo === "objetiva" ? (
              <fieldset className="mt-6" disabled={submitting}>
                <legend className="sr-only">Alternativas</legend>
                <ul className="space-y-2">
                  {q.alternativas.map((a) => {
                    const on = answers[q.id] === a.id;
                    return (
                      <li key={a.id}>
                        <label className={cn("flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors", on ? "border-primary bg-tint" : "border-line hover:border-line-strong")}>
                          <input type="radio" name={`r-${q.id}`} value={a.id} checked={on} onChange={() => choose(a.id)} className="sr-only" />
                          <span className={cn("grid size-7 shrink-0 place-items-center rounded-full border-2 text-sm font-bold uppercase", on ? "border-primary bg-primary text-on-primary" : "border-line-strong text-ink-soft")}>
                            {a.id}
                          </span>
                          <span className="math-text pt-0.5 text-ink" dangerouslySetInnerHTML={{ __html: a.html }} />
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </fieldset>
            ) : (
              <div className="mt-6 space-y-4">
                <div>
                  <label htmlFor={`t-${q.id}`} className="font-semibold text-navy-900">
                    Sua resposta
                  </label>
                  <textarea id={`t-${q.id}`} rows={8} value={answers[q.id] ?? ""} onChange={(e) => write(e.target.value)} maxLength={10000} className="input mt-1.5 resize-y" placeholder="Escreva aqui, ou envie a foto da resolução feita no papel." />
                </div>
                <div className="rounded-xl border border-dashed border-line-strong p-4">
                  <p className="font-semibold text-navy-900">Foto da resolução (opcional)</p>
                  <p className="text-sm text-ink-soft">Fez no papel? Tire uma foto nítida, com boa luz.</p>
                  {photos[q.id]?.url ? (
                    // eslint-disable-next-line @next/next/no-img-element -- prévia local ou URL assinada
                    <img src={photos[q.id].url!} alt="Foto enviada da resposta" className="mt-3 max-h-64 rounded-lg border border-line" />
                  ) : null}
                  <label className="btn-press mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface px-4 font-semibold text-ink hover:bg-tint">
                    {photos[q.id]?.busy ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Camera className="size-5" aria-hidden />}
                    {photos[q.id]?.path ? "Trocar a foto" : "Enviar foto"}
                    <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => e.target.files?.[0] && void upload(e.target.files[0])} disabled={photos[q.id]?.busy} />
                  </label>
                  {photos[q.id]?.error ? <p className="mt-2 text-sm font-medium text-red-700">{photos[q.id].error}</p> : null}
                </div>
              </div>
            )}
          </article>

          <div className="mt-4 flex items-center justify-between gap-3">
            <button type="button" onClick={() => go(idx - 1)} disabled={idx === 0} className="inline-flex min-h-12 items-center gap-1 rounded-xl border border-line px-4 font-semibold disabled:opacity-40">
              <ChevronLeft className="size-5" aria-hidden /> Anterior
            </button>
            {idx < questions.length - 1 ? (
              <button type="button" onClick={() => go(idx + 1)} className="btn-press inline-flex min-h-12 items-center gap-1 rounded-xl bg-navy-900 px-5 font-semibold text-paper dark:bg-primary">
                Próxima <ChevronRight className="size-5" aria-hidden />
              </button>
            ) : (
              <button type="button" onClick={() => setReview(true)} className="btn-press inline-flex min-h-12 items-center rounded-xl bg-primary px-5 font-semibold text-on-primary">
                Revisar e entregar
              </button>
            )}
          </div>
        </main>

        <nav aria-label="Questões" className="lg:sticky lg:top-24 lg:self-start">
          <p className="mb-2 text-sm font-semibold text-ink-soft">
            {questions.length - blank.length} de {questions.length} respondidas
          </p>
          <ol className="grid grid-cols-8 gap-1.5 sm:grid-cols-10 lg:grid-cols-5">
            {questions.map((x, i) => (
              <li key={x.id}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === idx ? "true" : undefined}
                  aria-label={`Questão ${i + 1}${answered(x.id) ? ", respondida" : ", em branco"}${marked[x.id] ? ", marcada para revisar" : ""}`}
                  className={cn(
                    "num relative grid aspect-square w-full place-items-center rounded-lg border text-sm font-bold",
                    answered(x.id) ? "border-primary bg-primary text-on-primary" : "border-line bg-surface text-ink",
                    i === idx && "ring-2 ring-navy-900 ring-offset-2 ring-offset-paper dark:ring-highlight",
                  )}
                >
                  {i + 1}
                  {marked[x.id] ? <span className="absolute -right-1 -top-1 size-3 rounded-full bg-amber-500 ring-2 ring-paper" aria-hidden /> : null}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      {review ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-navy-950/60 p-4" role="dialog" aria-modal="true" aria-labelledby="entregar-titulo">
          <div className="w-full max-w-md rounded-3xl bg-surface p-6 shadow-2xl">
            <h2 id="entregar-titulo" className="font-display text-2xl font-bold text-navy-900">
              Entregar o simulado?
            </h2>
            <ul className="mt-4 space-y-1 text-ink">
              <li>
                <strong>{questions.length - blank.length}</strong> de {questions.length} respondidas
              </li>
              {blank.length ? <li className="text-red-700 dark:text-red-300">{blank.length} em branco: {blank.map((b) => questions.indexOf(b) + 1).join(", ")}</li> : null}
              {flagged.length ? <li className="text-amber-800 dark:text-amber-200">{flagged.length} marcadas para revisar: {flagged.map((b) => questions.indexOf(b) + 1).join(", ")}</li> : null}
            </ul>
            <p className="mt-3 text-sm text-ink-soft">Depois de entregar, não dá para mudar as respostas.</p>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row-reverse">
              <button type="button" onClick={finish} disabled={submitting} className="btn-press min-h-12 flex-1 rounded-xl bg-primary px-5 font-semibold text-on-primary disabled:opacity-60">
                {submitting ? "Entregando..." : "Entregar agora"}
              </button>
              <button type="button" onClick={() => setReview(false)} disabled={submitting} autoFocus className="min-h-12 flex-1 rounded-xl border border-line px-5 font-semibold">
                Voltar à prova
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
