import Link from "next/link";
import { ArrowRight, MessageCircle, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { whatsappLink } from "@/config/site";
import { FEW_SEATS, isSoldOut, kindLabel, seatsLeft, type CatalogCourse, type CourseKind } from "@/lib/catalog-shared";
import { cn } from "@/lib/cn";
import { effectivePrice, formatBRL, installmentLabel } from "@/lib/money";

/** Tipo do curso: rótulo discreto (texto + fio), não pílula colorida. */
export function KindBadge({ kind, className }: { kind: CourseKind; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-line-strong px-2.5 py-0.5 text-xs font-semibold text-navy-900",
        className,
      )}
    >
      {kindLabel[kind]}
    </span>
  );
}

/** Preço: à vista em destaque e o parcelado embaixo ("ou 12x de R$ X"); preço cheio riscado quando há promoção. */
export function PriceTag({ course, size = "md" }: { course: CatalogCourse; size?: "md" | "lg" }) {
  const price = effectivePrice(course);
  const n = course.max_installments;
  return (
    <div>
      {course.promo_price_cents !== null && (
        <p className="text-sm text-ink-soft">
          De <s>{formatBRL(course.price_cents)}</s> por
        </p>
      )}
      <p className={cn("font-display font-bold tracking-[-0.02em] text-navy-900", size === "lg" ? "text-4xl" : "text-2xl")}>
        {formatBRL(price)}
        <span className="ml-1.5 align-middle font-body text-sm font-medium tracking-normal text-ink-soft">à vista</span>
      </p>
      {n > 1 && <p className="text-sm text-ink-soft">ou {installmentLabel(price, n)}</p>}
    </div>
  );
}

export function SeatsNote({ course }: { course: CatalogCourse }) {
  const left = seatsLeft(course);
  if (left === null || left > FEW_SEATS || left === 0) return null;
  return (
    <p className="flex items-center gap-1.5 text-sm font-semibold text-navy-900">
      <Users className="size-4 text-brand" aria-hidden />
      {left === 1 ? "Última vaga" : `Restam ${left} vagas`}
    </p>
  );
}

export function waitlistLink(title: string) {
  return whatsappLink(`Olá! O curso "${title}" está esgotado. Quero entrar na lista de espera.`);
}

/** Cartão do curso (home, /cursos e loja da área do aluno). */
export function CourseCard({ course, owned = false }: { course: CatalogCourse; owned?: boolean }) {
  const soldOut = isSoldOut(course);
  return (
    <article className={cn("card flex h-full flex-col p-6 sm:p-7", course.featured && "border-primary")}>
      <div className="flex flex-wrap items-center gap-2">
        <KindBadge kind={course.kind} />
        {course.featured && <span className="text-eyebrow text-brand">Destaque</span>}
        {soldOut && <span className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-soft">Esgotado</span>}
      </div>
      <h3 className="mt-4 text-2xl font-bold text-navy-900">
        <Link href={`/cursos/${course.slug}`} className="hover:text-brand">
          {course.title}
        </Link>
      </h3>
      {course.audience && (
        <p className="mt-2 text-ink-soft">
          <span className="font-semibold text-ink">Para quem é:</span> {course.audience}
        </p>
      )}
      {course.short_description && <p className="mt-2 text-ink-soft">{course.short_description}</p>}

      <div className="mt-auto space-y-3 pt-6">
        <PriceTag course={course} />
        <SeatsNote course={course} />
        {owned ? (
          <Button href="/aluno" variant="secondary" className="w-full">
            Você já tem este curso
          </Button>
        ) : soldOut ? (
          <Button href={waitlistLink(course.title)} variant="secondary" className="w-full">
            <MessageCircle className="size-4" aria-hidden /> Entrar na lista de espera
          </Button>
        ) : (
          <Button href={`/checkout/${course.slug}`} className="group w-full">
            Quero este curso <ArrowRight className="nudge size-4" aria-hidden />
          </Button>
        )}
      </div>
    </article>
  );
}
