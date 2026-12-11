import type { ReactNode } from "react";
import { CalendarDays, CheckCircle2, Clock, PlayCircle, Radio, Target } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { cn } from "@/lib/cn";

/**
 * Vitrine da plataforma: as telas do aluno num notebook e num celular, desenhadas com os mesmos tokens e
 * componentes visuais da área do aluno (src/app/(plataforma)/aluno). Dados de exemplo, sem nomes reais.
 * Decorativo para leitores de tela: o texto da seção ao lado descreve o que há na plataforma.
 */
function Laptop({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full">
      <div className="rounded-t-[18px] border-[10px] border-b-0 border-navy-950 bg-navy-950 shadow-pop">
        <div className="aspect-[16/10] overflow-hidden rounded-t-[8px] bg-paper">{children}</div>
      </div>
      <div className="mx-[-4%] h-3 rounded-b-[14px] bg-line-strong" />
    </div>
  );
}

function Phone({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("w-[44%] max-w-[15rem] rounded-[2.1rem] border-[9px] border-navy-950 bg-navy-950 shadow-pop", className)}>
      <div className="relative aspect-[9/19] overflow-hidden rounded-[1.5rem] bg-paper">
        <div className="absolute left-1/2 top-1.5 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-navy-950" />
        {children}
      </div>
    </div>
  );
}

function Bar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn("h-1.5 overflow-hidden rounded-full bg-surface-2", className)}>
      <div className="h-full rounded-full bg-primary" style={{ width: `${value}%` }} />
    </div>
  );
}

/** Miniatura do "Início" do aluno, no desktop. */
function DesktopScreen() {
  return (
    <div className="flex h-full text-[0.55rem] leading-tight sm:text-[0.62rem]">
      <aside className="hidden w-[22%] flex-col gap-1 bg-surface p-2.5 sm:flex">
        <div className="mb-2 flex items-center gap-1.5">
          <LogoMark className="size-5" />
          <span className="font-display font-bold text-navy-900">PISM</span>
        </div>
        {["Início", "Videoaulas", "Ao vivo", "Questões", "Simulados", "Plano", "Agenda"].map((l, i) => (
          <span key={l} className={cn("rounded-md px-2 py-1 font-semibold", i === 0 ? "bg-tint text-brand" : "text-ink-soft")}>
            {l}
          </span>
        ))}
      </aside>
      <div className="flex-1 space-y-2 p-3">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-ink-soft">Bom dia,</p>
            <p className="font-display text-[1.1em] font-bold text-navy-900 sm:text-[1.35em]">Vamos para o PISM II</p>
          </div>
          <div className="flex gap-1">
            {["128", "06", "42"].map((n, i) => (
              <span key={i} className="num rounded-md bg-surface px-1.5 py-1 text-center font-display font-bold text-navy-900 shadow-card">
                {n}
              </span>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-primary p-2 text-on-primary">
          <Radio className="size-3.5" aria-hidden />
          <span className="flex-1 font-semibold">AO VIVO: Revisão de Funções, com a turma PISM II</span>
          <span className="rounded bg-on-primary px-1.5 py-0.5 font-bold text-primary">Entrar</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="col-span-2 rounded-lg bg-surface p-2 shadow-card">
            <p className="font-semibold text-navy-900">Tarefas de hoje</p>
            {["Assistir: Equações do 2º grau", "10 questões de Citologia", "Revisar: Brasil Colônia"].map((t, i) => (
              <p key={t} className="mt-1.5 flex items-center gap-1.5 text-ink">
                <CheckCircle2 className={cn("size-3", i === 0 ? "text-primary" : "text-line-strong")} aria-hidden /> {t}
              </p>
            ))}
          </div>
          <div className="rounded-lg bg-surface p-2 shadow-card">
            <p className="font-semibold text-navy-900">Simulados</p>
            <div className="mt-2 flex h-10 items-end gap-1">
              {[45, 58, 52, 71, 78].map((h, i) => (
                <span key={i} className={cn("flex-1 rounded-sm", i === 4 ? "bg-primary" : "bg-highlight-soft")} style={{ height: `${h}%` }} />
              ))}
            </div>
            <p className="num mt-1 text-ink-soft">78% no último</p>
          </div>
        </div>
        <div className="rounded-lg bg-surface p-2 shadow-card">
          <p className="font-semibold text-navy-900">Seu progresso nas videoaulas</p>
          {[
            ["Matemática", 64],
            ["Biologia", 48],
            ["História", 32],
          ].map(([d, v]) => (
            <div key={d} className="mt-1.5 grid grid-cols-[5.5em_1fr_2.5em] items-center gap-2">
              <span className="text-ink">{d}</span>
              <Bar value={Number(v)} />
              <span className="num text-right text-ink-soft">{v}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Miniatura de uma questão no celular, com a correção na hora. */
function PhoneScreen() {
  return (
    <div className="flex h-full flex-col p-3 pt-7 text-[0.58rem] leading-snug">
      <p className="font-semibold text-ink-soft">Banco de questões · Matemática</p>
      <p className="mt-2 font-semibold text-navy-900">Qual é o valor de x na equação 2x + 6 = 0?</p>
      <ul className="mt-3 space-y-1.5">
        {[
          ["a", "x = 3", false],
          ["b", "x = −3", true],
          ["c", "x = 6", false],
          ["d", "x = −6", false],
        ].map(([id, t, ok]) => (
          <li
            key={String(id)}
            className={cn(
              "flex items-center gap-2 rounded-lg border px-2 py-1.5",
              ok ? "border-primary bg-tint font-semibold text-brand" : "border-line text-ink",
            )}
          >
            <span className={cn("grid size-4 place-items-center rounded-full border text-[0.5rem] font-bold", ok ? "border-primary bg-primary text-on-primary" : "border-line-strong")}>
              {String(id).toUpperCase()}
            </span>
            {String(t)}
          </li>
        ))}
      </ul>
      <div className="mt-3 rounded-lg bg-tint p-2 text-brand">
        <p className="flex items-center gap-1 font-bold">
          <CheckCircle2 className="size-3" aria-hidden /> Resposta certa!
        </p>
        <p className="mt-1 text-ink">2x = −6, então x = −3.</p>
      </div>
      <nav className="mt-auto grid grid-cols-5 gap-1 border-t border-line pt-2 text-center text-[0.48rem] font-semibold text-ink-soft">
        {[
          [Target, "Início"],
          [PlayCircle, "Aulas"],
          [Clock, "Questões"],
          [CalendarDays, "Agenda"],
          [Radio, "Ao vivo"],
        ].map(([Icon, l], i) => {
          const I = Icon as typeof Target;
          return (
            <span key={String(l)} className={cn("flex flex-col items-center gap-0.5", i === 2 && "text-brand")}>
              <I className="size-3" aria-hidden /> {String(l)}
            </span>
          );
        })}
      </nav>
    </div>
  );
}

/** Miniatura de uma videoaula no desktop (player, lista de aulas e anotações). */
function LessonScreen() {
  return (
    <div className="flex h-full text-[0.55rem] leading-tight sm:text-[0.62rem]">
      <div className="flex-1 space-y-2 p-3">
        <p className="text-ink-soft">Videoaulas · Matemática · Módulo II</p>
        <div className="grid aspect-video place-items-center rounded-lg bg-navy-950 text-white">
          <PlayCircle className="size-8" aria-hidden />
        </div>
        <div className="flex items-center justify-between">
          <p className="font-display text-[1.1em] font-bold text-navy-900 sm:text-[1.3em]">Funções do 2º grau</p>
          <span className="rounded-md bg-tint px-1.5 py-0.5 font-semibold text-brand">1,5x</span>
        </div>
        <Bar value={62} />
        <p className="num text-ink-soft">Você parou em 14:05 de 22:40</p>
      </div>
      <aside className="hidden w-[34%] space-y-1.5 border-l border-line bg-surface p-2.5 sm:block">
        <p className="font-semibold text-navy-900">Próximas aulas</p>
        {["Funções do 1º grau", "Funções do 2º grau", "Inequações", "Exponencial", "Logaritmo"].map((t, i) => (
          <p key={t} className={cn("flex items-center gap-1.5 rounded-md px-1.5 py-1", i === 1 ? "bg-tint font-semibold text-brand" : "text-ink")}>
            <CheckCircle2 className={cn("size-3", i === 0 ? "text-primary" : "text-line-strong")} aria-hidden /> {t}
          </p>
        ))}
        <p className="pt-1 font-semibold text-navy-900">Anotações</p>
        <p className="rounded-md border border-line p-1.5 text-ink-soft">Δ = b² − 4ac: revisar antes do simulado.</p>
      </aside>
    </div>
  );
}

/** Miniatura da agenda no celular. */
function AgendaScreen() {
  const items = [
    { d: "SEG 14", t: "Live: Revisão de Química", h: "19h", on: true },
    { d: "QUA 16", t: "Simulado PISM II", h: "14h", on: false },
    { d: "SEX 18", t: "Plantão de dúvidas", h: "18h", on: false },
    { d: "SÁB 19", t: "Prazo: redação", h: "23h59", on: false },
  ];
  return (
    <div className="flex h-full flex-col p-3 pt-7 text-[0.58rem] leading-snug">
      <p className="font-display text-[1.25em] font-bold text-navy-900">Agenda</p>
      <p className="text-ink-soft">Esta semana</p>
      <ul className="mt-3 space-y-1.5">
        {items.map((i) => (
          <li key={i.t} className={cn("flex items-center gap-2 rounded-lg border px-2 py-1.5", i.on ? "border-primary bg-tint" : "border-line")}>
            <span className="num w-9 shrink-0 text-[0.5rem] font-bold text-brand">{i.d}</span>
            <span className="flex-1 font-semibold text-navy-900">{i.t}</span>
            <span className="num text-ink-soft">{i.h}</span>
          </li>
        ))}
      </ul>
      <nav className="mt-auto grid grid-cols-5 gap-1 border-t border-line pt-2 text-center text-[0.48rem] font-semibold text-ink-soft">
        {[
          [Target, "Início"],
          [PlayCircle, "Aulas"],
          [Clock, "Questões"],
          [CalendarDays, "Agenda"],
          [Radio, "Ao vivo"],
        ].map(([Icon, l], i) => {
          const I = Icon as typeof Target;
          return (
            <span key={String(l)} className={cn("flex flex-col items-center gap-0.5", i === 3 && "text-brand")}>
              <I className="size-3" aria-hidden /> {String(l)}
            </span>
          );
        })}
      </nav>
    </div>
  );
}

/**
 * `variant`: "inicio" (painel do aluno + questão no celular, no hero) ou "aula" (videoaula + agenda, na seção
 * da plataforma), para as duas vitrines da home não repetirem a mesma imagem.
 */
export function PlatformShowcase({ className, variant = "inicio" }: { className?: string; variant?: "inicio" | "aula" }) {
  return (
    <div aria-hidden className={cn("relative pb-10 pr-[6%]", className)}>
      <Laptop>{variant === "aula" ? <LessonScreen /> : <DesktopScreen />}</Laptop>
      <Phone className="absolute -bottom-2 right-0">{variant === "aula" ? <AgendaScreen /> : <PhoneScreen />}</Phone>
    </div>
  );
}
