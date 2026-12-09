import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MessageCircle } from "lucide-react";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { KindBadge, waitlistLink } from "@/components/courses/CourseCard";
import { Button } from "@/components/ui/Button";
import { Breadcrumb, Section } from "@/components/ui/Section";
import { getCatalogCourse, isSoldOut } from "@/lib/catalog";
import { checkoutMessages } from "@/lib/checkout/errors";
import { effectivePrice, formatBRL } from "@/lib/money";
import { termsVersion } from "../actions";

export const metadata: Metadata = { title: "Finalizar matrícula" };

async function Checkout({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ recusado?: string }>;
}) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const course = await getCatalogCourse(slug);
  if (!course) notFound();
  const here = `/checkout/${course.slug}`;
  const price = effectivePrice(course);

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Cursos", href: "/cursos" },
          { label: course.title, href: `/cursos/${course.slug}` },
          { label: "Finalizar matrícula", href: here },
        ]}
      />
      <div className="mb-8 mt-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
        <div>
          <KindBadge kind={course.kind} />
          <h1 className="mt-3 text-title text-navy-900">{course.title}</h1>
        </div>
        <p className="text-ink-soft">{formatBRL(price)}</p>
      </div>
      {isSoldOut(course) ? (
        <div className="card max-w-2xl p-6 sm:p-8">
          <h2 className="text-2xl font-bold text-navy-900">As vagas acabaram</h2>
          <p className="mt-3 text-ink-soft">{checkoutMessages.ESGOTADO}</p>
          <div className="mt-6">
            <Button href={waitlistLink(course.title)}>
              <MessageCircle className="size-4" aria-hidden /> Entrar na lista de espera
            </Button>
          </div>
        </div>
      ) : (
        <CheckoutForm
          course={{
            id: course.id,
            slug: course.slug,
            title: course.title,
            priceCents: price,
            listCents: course.promo_price_cents !== null ? course.price_cents : null,
            maxInstallments: course.max_installments,
          }}
          defaults={{ phone: null, cpf: null }}
          termsVersion={await termsVersion()}
          gateway="gateway de pagamento"
          initialError={sp.recusado ? "Pagamento recusado (simulação). Escolha outra forma de pagamento e tente de novo." : undefined}
        />
      )}
    </>
  );
}

export default function CheckoutPage({ params, searchParams }: PageProps<"/checkout/[slug]">) {
  return (
    <Section compactTop>
      <Suspense fallback={<p className="py-16 text-ink-soft">Carregando...</p>}>
        <Checkout params={params as Promise<{ slug: string }>} searchParams={searchParams as Promise<{ recusado?: string }>} />
      </Suspense>
    </Section>
  );
}
