"use client";

import Image from "next/image";
import Link from "next/link";
import { type FormEvent, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, KeyRound, MessageCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { brand } from "@/config/brand";
import { pismClasses, pismModulePages, pismModules } from "@/config/content";
import { whatsappLink } from "@/config/site";
import { cn } from "@/lib/utils";

/**
 * MATRÍCULA no layout do design original (etapas, cartões por curso e resumo ao lado), adaptada ao PISM:
 * não há pagamento no site. 1) módulo, 2) dados para a equipe, 3) a conversa abre no WhatsApp com a mensagem
 * pronta. Nada do que a pessoa digita é guardado no site: os dados vão só no texto da mensagem que ela mesma envia.
 */
type Step = 1 | 2 | 3;
const STEPS: { n: Step; label: string }[] = [
  { n: 1, label: "Módulo" },
  { n: 2, label: "Seus dados" },
  { n: 3, label: "Falar com a equipe" },
];

function Stepper({ step, onGo }: { step: Step; onGo: (s: Step) => void }) {
  return (
    <nav aria-label="Etapas da matrícula">
      <ol className="flex items-center gap-2 sm:gap-3">
        {STEPS.map((s, i) => {
          const done = s.n < step;
          const active = s.n === step;
          const dot = (
            <>
              <span
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-full border text-sm font-bold transition-colors duration-300",
                  active && "border-primary bg-primary text-on-primary",
                  done && !active && "border-primary text-primary",
                  !active && !done && "border-line-strong text-ink-soft",
                )}
              >
                {done ? <Check className="size-4" aria-hidden /> : s.n}
              </span>
              <span className={cn("text-sm font-semibold", active ? "text-ink" : "text-ink-soft", !active && "max-md:sr-only")}>
                {s.label}
                {done && <span className="sr-only"> (concluída)</span>}
              </span>
            </>
          );
          return (
            <li key={s.n} className="flex min-w-0 items-center gap-2 sm:gap-3" aria-current={active ? "step" : undefined}>
              {done ? (
                <button type="button" onClick={() => onGo(s.n)} className="-m-1 flex min-h-11 items-center gap-2 rounded-full p-1 hover:bg-surface-2">
                  {dot}
                </button>
              ) : (
                <span className="flex min-h-11 items-center gap-2">{dot}</span>
              )}
              {i < STEPS.length - 1 && (
                <span aria-hidden className={cn("h-px w-5 shrink-0 transition-colors sm:w-10", done ? "bg-primary" : "bg-line-strong")} />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function Summary({ idx }: { idx: number }) {
  const m = pismModules[idx];
  const turma = pismClasses[idx];
  const page = pismModulePages[idx];
  return (
    <aside aria-label="Resumo da matrícula" data-module={m.n} className="overflow-hidden rounded-3xl border border-line bg-surface/80">
      <div className="relative aspect-[16/8] overflow-hidden">
        <Image src={page.photo.src} alt="" fill sizes="(min-width: 1024px) 380px, 100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/30 to-transparent" />
      </div>
      <div className="relative -mt-10 p-6">
        <p className="flex items-center gap-2 text-sm font-semibold text-primary">
          <span aria-hidden className="size-2.5 rounded-full bg-primary" /> {m.year}
        </p>
        <p className="mt-1 font-display text-2xl font-bold text-ink">Turma {turma.name}</p>
        <dl className="mt-5 space-y-2.5 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-ink-soft">Peso no PISM</dt>
            <dd className="font-semibold text-ink">{m.weight}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 border-t border-line pt-3">
            <dt className="font-semibold text-ink">Valores</dt>
            <dd className="font-display text-xl font-bold text-ink">{turma.price ?? "Sob consulta"}</dd>
          </div>
        </dl>
        <ul className="mt-5 space-y-2 border-t border-line pt-5 text-sm text-ink-soft">
          {turma.highlights.map((h) => (
            <li key={h} className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden /> {h}
            </li>
          ))}
        </ul>
        <p className="mt-5 flex items-center gap-2 text-xs text-ink-soft">
          <ShieldCheck className="size-4 text-primary" aria-hidden /> Nada é pago pelo site. A equipe combina tudo com você.
        </p>
      </div>
    </aside>
  );
}

const inputCls =
  "mt-2 block min-h-12 w-full rounded-control border border-line-strong bg-paper px-4 text-ink placeholder:text-ink-soft/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30";

export function EnrollFlow({ initialModule }: { initialModule: number | null }) {
  const [idx, setIdx] = useState(initialModule && initialModule >= 1 && initialModule <= 3 ? initialModule - 1 : 0);
  const [step, setStep] = useState<Step>(1);
  const [nome, setNome] = useState("");
  const [responsavel, setResponsavel] = useState("");
  const [escola, setEscola] = useState("");
  const turma = pismClasses[idx];
  const top = useRef<HTMLDivElement>(null);

  // Troca de etapa: se o topo do formulário saiu da tela, volta até ele (abaixo do cabeçalho fixo).
  function go(s: Step) {
    setStep(s);
    const el = top.current;
    if (el && el.getBoundingClientRect().top < parseFloat(getComputedStyle(el).scrollMarginTop)) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
    }
  }

  const message = [
    `Olá! Quero me matricular na turma ${turma.name} do ${brand.name}.`,
    nome.trim() && `Aluno(a): ${nome.trim()}`,
    responsavel.trim() && `Responsável: ${responsavel.trim()}`,
    escola.trim() && `Escola: ${escola.trim()}`,
    "Pode me passar os valores e horários?",
  ]
    .filter(Boolean)
    .join("\n");

  function next(e: FormEvent) {
    e.preventDefault();
    go(3);
  }

  return (
    <div ref={top} className="mx-auto max-w-6xl scroll-mt-[var(--nav-h)] px-4 pb-24 pt-10 sm:px-6 sm:pt-12">
      <Stepper step={step} onGo={go} />

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_22rem] lg:items-start">
        <div>
          {step === 1 && (
            <div className="space-y-10">
              <div>
                <h1 className="text-title text-navy-900">Matrícula</h1>
                <p className="mt-3 max-w-xl text-lead text-ink-soft">Escolha a turma do módulo em que você está. A matrícula é fechada com a nossa equipe, pelo WhatsApp.</p>
              </div>
              <fieldset>
                <legend className="font-display text-xl font-bold text-ink">Qual módulo?</legend>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {pismModules.map((m, i) => {
                    const on = i === idx;
                    return (
                      <label
                        key={m.n}
                        data-module={m.n}
                        className={cn(
                          "btn-press relative flex min-h-24 cursor-pointer flex-col justify-between gap-3 rounded-2xl border p-4 transition-colors",
                          on ? "border-primary bg-[var(--course-deep)]/60" : "border-line hover:border-line-strong",
                        )}
                      >
                        <input type="radio" name="modulo" value={m.n} checked={on} onChange={() => setIdx(i)} className="peer sr-only" />
                        <span className="flex items-center justify-between">
                          <span className="flex items-center gap-2 font-semibold text-ink">
                            <span aria-hidden className="size-3 rounded-full bg-primary" /> {pismClasses[i].name}
                          </span>
                          <span
                            aria-hidden
                            className={cn("grid size-5 place-items-center rounded-full border", on ? "border-primary bg-primary text-on-primary" : "border-line-strong")}
                          >
                            {on && <Check className="size-3" />}
                          </span>
                        </span>
                        <span className="text-sm leading-snug text-ink-soft">
                          <span className="block">{m.year}</span>
                          <span className="num block font-semibold text-primary">peso {m.weight}</span>
                        </span>
                        <span aria-hidden className="pointer-events-none absolute inset-0 rounded-2xl peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary" />
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              <div className="lg:hidden">
                <Summary idx={idx} />
              </div>
              <Button onClick={() => go(2)} size="lg">
                Continuar <ArrowRight className="nudge size-5" aria-hidden />
              </Button>
            </div>
          )}

          {step === 2 && (
            <form onSubmit={next} className="max-w-xl space-y-6">
              <div>
                <h1 className="text-title text-navy-900">Seus dados</h1>
                <p className="mt-3 text-ink-soft">
                  Opcional: o que você preencher entra na mensagem para a equipe. O site não guarda nada.
                </p>
              </div>
              <label className="block font-semibold text-ink">
                Nome do aluno ou da aluna
                <input className={inputCls} value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="name" maxLength={80} />
              </label>
              <label className="block font-semibold text-ink">
                Nome do responsável <span className="font-normal text-ink-soft">(se for menor de idade)</span>
                <input className={inputCls} value={responsavel} onChange={(e) => setResponsavel(e.target.value)} maxLength={80} />
              </label>
              <label className="block font-semibold text-ink">
                Escola onde estuda
                <input className={inputCls} value={escola} onChange={(e) => setEscola(e.target.value)} maxLength={80} />
              </label>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button type="button" variant="ghost" size="lg" onClick={() => go(1)}>
                  <ArrowLeft className="size-5" aria-hidden /> Voltar
                </Button>
                <Button type="submit" size="lg">
                  Continuar <ArrowRight className="nudge size-5" aria-hidden />
                </Button>
              </div>
            </form>
          )}

          {step === 3 && (
            <div className="max-w-xl space-y-8">
              <div>
                <h1 className="text-title text-navy-900">Agora é com a equipe</h1>
                <p className="mt-3 text-lead text-ink-soft">
                  Abra o WhatsApp e envie a mensagem abaixo. A equipe passa valores e horários e fecha a matrícula com você.
                </p>
              </div>
              <pre className="whitespace-pre-wrap rounded-2xl border border-line bg-surface p-5 font-sans text-ink">{message}</pre>
              <div className="flex flex-wrap gap-3">
                <Button href={whatsappLink(message)} variant="whatsapp" size="lg">
                  <MessageCircle className="size-5" aria-hidden /> Abrir no WhatsApp
                </Button>
                <Button type="button" variant="ghost" size="lg" onClick={() => go(2)}>
                  <ArrowLeft className="size-5" aria-hidden /> Voltar
                </Button>
              </div>
              <ol className="grid gap-4 border-t border-line pt-8">
                {[
                  "A equipe confirma a matrícula pelo WhatsApp.",
                  "Você recebe um código de ativação de uso único.",
                  "Em Ativar acesso, você cria a sua senha e a plataforma abre na hora.",
                ].map((t, i) => (
                  <li key={t} className="flex gap-4">
                    <span className="num grid size-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-on-primary" aria-hidden>
                      {i + 1}
                    </span>
                    <span className="pt-1 text-ink">{t}</span>
                  </li>
                ))}
              </ol>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-ink-soft">
                <KeyRound className="size-5 text-primary" aria-hidden /> Já recebeu o código?
                <Link href="/ativar" className="link-underline font-semibold text-brand">
                  Ativar meu acesso
                </Link>
              </p>
            </div>
          )}
        </div>

        <div className={cn("lg:sticky lg:top-28", step === 1 && "max-lg:hidden")}>
          <Summary idx={idx} />
        </div>
      </div>
    </div>
  );
}
