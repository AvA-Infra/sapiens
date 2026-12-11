"use client";

import { useState, useTransition } from "react";
import { Bookmark, BookmarkCheck, CheckCircle2, PlayCircle, RotateCcw, XCircle } from "lucide-react";
import { answerQuestion, toggleFavorite, type AnswerResult } from "@/lib/pism/questao-actions";
import { cn } from "@/lib/cn";

export type QuestionView = {
  id: string;
  numero?: number;
  enunciadoHtml: string;
  imagemUrl: string | null;
  tipo: "objetiva" | "discursiva";
  alternativas: { id: string; html: string }[];
  disciplina: { nome: string; cor: string } | null;
  assunto: string | null;
  origem: string;
  dificuldade: number;
  exemplo: boolean;
  favorita: boolean;
  ultima?: { resposta: string; correta: boolean | null } | null;
};

const DIF = ["", "Fácil", "Média", "Difícil"];

/**
 * Uma questão do banco: escolhe a alternativa, responde e vê na hora se acertou, o gabarito e a resolução
 * (que só chegam do servidor depois da resposta). Discursiva: escreve, envia e compara com a resolução.
 */
export function QuestionCard({ q }: { q: QuestionView }) {
  const [choice, setChoice] = useState<string>("");
  const [text, setText] = useState("");
  const [result, setResult] = useState<Extract<AnswerResult, { ok: true }> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fav, setFav] = useState(q.favorita);
  const [pending, start] = useTransition();
  const name = `q-${q.id}`;

  const submit = () =>
    start(async () => {
      setError(null);
      const r = await answerQuestion(q.id, q.tipo === "objetiva" ? choice : text);
      if (r.ok) setResult(r);
      else setError(r.error);
    });

  const retry = () => {
    setResult(null);
    setChoice("");
    setText("");
  };

  return (
    <article className="card p-5 sm:p-6" aria-labelledby={`${name}-t`}>
      <header className="flex flex-wrap items-center gap-2 text-xs font-semibold">
        {q.numero ? <span className="num rounded-md bg-navy-900 px-2 py-0.5 text-paper dark:bg-primary">{q.numero}</span> : null}
        {q.disciplina ? (
          <span className="rounded-full px-2.5 py-0.5" style={{ background: `${q.disciplina.cor}1f`, color: q.disciplina.cor }}>
            {q.disciplina.nome}
          </span>
        ) : null}
        {q.assunto ? <span className="text-ink-soft">{q.assunto}</span> : null}
        <span className="text-ink-soft">· {DIF[q.dificuldade]}</span>
        <span className="rounded-md bg-soft px-1.5 py-0.5 text-ink-soft">{q.origem}</span>
        {q.exemplo ? <span className="rounded-md bg-amber-100 px-1.5 py-0.5 uppercase text-amber-900 dark:bg-amber-900/50 dark:text-amber-100">Exemplo</span> : null}
        <button
          type="button"
          onClick={() =>
            start(async () => {
              setFav(!fav);
              await toggleFavorite(q.id, !fav);
            })
          }
          aria-pressed={fav}
          className="ml-auto grid size-9 place-items-center rounded-lg text-ink-soft hover:bg-tint hover:text-primary"
          aria-label={fav ? "Tirar dos favoritos" : "Salvar nos favoritos"}
        >
          {fav ? <BookmarkCheck className="size-5 text-primary" aria-hidden /> : <Bookmark className="size-5" aria-hidden />}
        </button>
      </header>

      <div id={`${name}-t`} className="math-text mt-3 text-[1.05rem] leading-relaxed text-ink" dangerouslySetInnerHTML={{ __html: q.enunciadoHtml }} />
      {q.imagemUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- imagens de questões vêm de qualquer origem cadastrada pelo professor
        <img src={q.imagemUrl} alt="Figura da questão" className="mt-4 max-h-80 rounded-xl border border-line" loading="lazy" />
      ) : null}

      {q.tipo === "objetiva" ? (
        <fieldset className="mt-5" disabled={Boolean(result) || pending}>
          <legend className="sr-only">Alternativas</legend>
          <ul className="space-y-2">
            {q.alternativas.map((a) => {
              const isCorrect = result && result.gabarito?.toLowerCase() === a.id.toLowerCase();
              const isWrongPick = result && choice === a.id && !isCorrect;
              return (
                <li key={a.id}>
                  <label
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors",
                      !result && choice === a.id && "border-primary bg-tint",
                      !result && choice !== a.id && "border-line hover:border-line-strong",
                      isCorrect && "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40",
                      isWrongPick && "border-red-400 bg-red-50 dark:bg-red-950/40",
                      result && !isCorrect && !isWrongPick && "border-line opacity-70",
                    )}
                  >
                    <input type="radio" name={name} value={a.id} checked={choice === a.id} onChange={() => setChoice(a.id)} className="sr-only" />
                    <span
                      className={cn(
                        "grid size-7 shrink-0 place-items-center rounded-full border-2 text-sm font-bold uppercase",
                        choice === a.id ? "border-primary bg-primary text-on-primary" : "border-line-strong text-ink-soft",
                        isCorrect && "border-emerald-600 bg-emerald-600 text-white",
                        isWrongPick && "border-red-500 bg-red-500 text-white",
                      )}
                    >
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
        <div className="mt-5">
          <label htmlFor={`${name}-txt`} className="text-sm font-semibold text-navy-900">
            Sua resposta
          </label>
          <textarea id={`${name}-txt`} rows={5} value={text} onChange={(e) => setText(e.target.value)} disabled={Boolean(result)} maxLength={5000} className="input mt-1.5 resize-y" />
        </div>
      )}

      {error ? (
        <p role="alert" className="mt-3 text-sm font-medium text-red-700 dark:text-red-300">
          {error}
        </p>
      ) : null}

      {!result ? (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={submit}
            disabled={pending || (q.tipo === "objetiva" ? !choice : text.trim().length < 2)}
            className="btn-press inline-flex min-h-11 items-center rounded-xl bg-primary px-5 font-semibold text-on-primary disabled:opacity-50"
          >
            {pending ? "Corrigindo..." : "Responder"}
          </button>
          {q.ultima ? (
            <span className="text-sm text-ink-soft">
              Última vez: {q.ultima.correta == null ? "respondida" : q.ultima.correta ? "acertou" : "errou"}
            </span>
          ) : null}
        </div>
      ) : (
        <div className="mt-5 space-y-3" aria-live="polite">
          {result.correta === true ? (
            <p className="flex items-center gap-2 font-display text-lg font-bold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="size-6" aria-hidden /> Acertou!
            </p>
          ) : result.correta === false ? (
            <p className="flex items-center gap-2 font-display text-lg font-bold text-red-700 dark:text-red-300">
              <XCircle className="size-6" aria-hidden /> Não foi dessa vez. Resposta certa: {result.gabarito?.toUpperCase()}
            </p>
          ) : (
            <p className="font-display text-lg font-bold text-navy-900">Resposta enviada. Compare com a resolução:</p>
          )}
          {result.resolucaoHtml ? (
            <div className="rounded-xl bg-soft p-4">
              <p className="text-sm font-bold uppercase tracking-[0.1em] text-ink-soft">Resolução</p>
              <div className="math-text mt-2 text-ink" dangerouslySetInnerHTML={{ __html: result.resolucaoHtml }} />
            </div>
          ) : null}
          <div className="flex flex-wrap gap-2">
            {result.videoUrl ? (
              <a href={result.videoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-line px-3 font-semibold text-brand hover:bg-tint">
                <PlayCircle className="size-5" aria-hidden /> Resolução em vídeo
              </a>
            ) : null}
            <button type="button" onClick={retry} className="inline-flex min-h-10 items-center gap-2 rounded-xl px-3 font-semibold text-ink-soft hover:bg-tint hover:text-ink">
              <RotateCcw className="size-4" aria-hidden /> Tentar de novo
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
