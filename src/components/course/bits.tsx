import Link from "next/link";
import type { CSSProperties } from "react";
import { Check, ChevronDown, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { Course, CourseId, Faq } from "@/config/courses";
import { whatsappLink } from "@/config/site";
import { cn } from "@/lib/cn";
import { consultMessage, enrollHref, money, planSaving, planTotal, sellablePlans } from "@/lib/school/catalog";

/** No lugar dos planos, enquanto os preços do curso são de exemplo: valores e matrícula pelo WhatsApp. */
export function ConsultPrices({ course, id }: { course: Course; id?: string }) {
  return (
    <div id={id} className="flex flex-col gap-6 rounded-3xl bg-surface p-7 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <p className="font-display text-3xl font-bold text-navy-900 sm:text-4xl">Valores sob consulta</p>
        <p className="mt-3 max-w-xl text-ink-soft">
          Fale com a equipe no WhatsApp para saber os valores e as formas de pagamento do curso de {course.name}.
        </p>
      </div>
      <Button href={whatsappLink(consultMessage(course))} variant="whatsapp" size="lg" className="shrink-0">
        <MessageCircle className="size-5" aria-hidden /> Falar no WhatsApp
      </Button>
    </div>
  );
}

/** Iniciais do nome (até duas letras). */
export const initials = (name: string) =>
  name
    .replace(/\[.*?\]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("") || "?";

/**
 * Retrato tipográfico: as iniciais sobre a textura do curso (células, grade ou linhas de papel).
 * Usado enquanto a escola não manda fotos reais de professores e aprovados. Nunca um rosto de banco de imagem.
 */
export function Monogram({ name, course, className }: { name: string; course: CourseId; className?: string }) {
  return (
    <span
      data-course={course}
      aria-hidden
      className={cn(
        `tex-${course} relative grid aspect-square place-items-center overflow-hidden rounded-2xl bg-[var(--course-deep)] font-display font-bold text-primary`,
        className,
      )}
    >
      <span className="relative">{initials(name)}</span>
    </span>
  );
}

/** Perguntas frequentes em <details>: abre sem JavaScript, funciona no teclado e no leitor de tela. */
export function FaqAccordion({ items }: { items: Faq[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((f) => (
        <details key={f.q} className="group">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-lg font-bold text-navy-900 marker:hidden hover:text-primary sm:text-xl [&::-webkit-details-marker]:hidden">
            {f.q}
            <ChevronDown className="size-5 shrink-0 text-primary transition-transform duration-300 group-open:rotate-180" aria-hidden />
          </summary>
          <p className="max-w-3xl pb-6 text-ink-soft">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

/**
 * Tabela de planos: o recomendado em destaque (fundo na cor do curso), os outros em superfície escura.
 * Cada botão já leva para a matrícula com o curso e o plano escolhidos.
 */
export function PlansTable({ course, id }: { course: Course; id?: string }) {
  const plans = sellablePlans(course);
  if (plans.length === 0) return <ConsultPrices course={course} id={id} />;
  return (
    <div id={id} className={cn("grid items-stretch gap-4", plans.length === 3 ? "lg:grid-cols-3" : plans.length === 2 && "lg:grid-cols-2")}>
      {plans.map((p, i) => {
        const featured = Boolean(p.recommended);
        const saving = planSaving(course, p);
        return (
          <article
            key={p.id}
            data-reveal
            style={{ "--i": i } as CSSProperties}
            className={cn(
              "relative flex flex-col rounded-3xl p-7 sm:p-8",
              featured ? "bg-primary text-on-primary lg:-my-4 lg:py-12" : "bg-surface text-ink",
            )}
          >
            <div className="flex items-baseline justify-between gap-4">
              <h3 className={cn("font-display text-2xl font-bold", featured ? "text-on-primary" : "text-navy-900")}>{p.name}</h3>
              {featured && <p className="rounded-full bg-on-primary px-3 py-1 text-sm font-bold text-primary">Recomendado</p>}
            </div>
            <p className={cn("mt-2", featured ? "text-on-primary/80" : "text-ink-soft")}>{p.pitch}</p>
            <p className="mt-8 flex items-baseline gap-1">
              <span className={cn("num font-display text-5xl font-bold tracking-[-0.03em]", featured ? "text-on-primary" : "text-navy-900")}>
                {money(p.monthlyCents).replace(/,\d\d$/, "")}
              </span>
              <span className={cn("num font-display text-2xl font-bold", featured ? "text-on-primary" : "text-navy-900")}>
                ,{money(p.monthlyCents).slice(-2)}
              </span>
              <span className={featured ? "text-on-primary/80" : "text-ink-soft"}>/mês</span>
            </p>
            <p className={cn("num mt-2 text-sm", featured ? "text-on-primary/80" : "text-ink-soft")}>
              {p.months === 1 ? "Cobrança mensal, cancele quando quiser" : `${money(planTotal(p))} em ${p.months} meses`}
              {saving > 0 ? ` · economia de ${money(saving)}` : ""}
            </p>
            <ul className="mt-8 grid gap-3">
              {p.includes.map((inc) => (
                <li key={inc} className="flex gap-3">
                  <Check className={cn("mt-0.5 size-5 shrink-0", featured ? "text-on-primary" : "text-primary")} aria-hidden />
                  <span>{inc}</span>
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-10">
            <Link
              href={enrollHref(course, p.id)}
              className={cn(
                "btn-press flex min-h-14 items-center justify-center rounded-full px-6 font-semibold",
                featured
                  ? "bg-on-primary text-primary hover:bg-deep"
                  : "border border-line-strong text-navy-900 hover:border-primary hover:text-primary",
              )}
            >
              Assinar o {p.name.toLowerCase()}
            </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
