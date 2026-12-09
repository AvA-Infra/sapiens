import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MessageCircle } from "lucide-react";
import { waitlistLink } from "@/components/courses/CourseCard";
import { CheckoutApp } from "@/components/demo/checkout/CheckoutApp";
import { Button } from "@/components/ui/Button";
import { whatsappLink } from "@/config/site";
import { getCatalogCourse, isSoldOut } from "@/lib/catalog";
import { toCheckoutCourse } from "@/lib/demo/course";
import { isDemoMode } from "@/lib/demo/mode";

export const metadata: Metadata = { title: "Finalizar matrícula" };

function Notice({ title, text, href, cta }: { title: string; text: string; href: string; cta: string }) {
  return (
    <div className="container-site py-12">
      <div className="card mx-auto max-w-xl p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-navy-900">{title}</h1>
        <p className="mt-3 text-ink-soft">{text}</p>
        <Button href={href} className="mt-6">
          <MessageCircle className="size-4" aria-hidden /> {cta}
        </Button>
      </div>
    </div>
  );
}

async function Checkout({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = await getCatalogCourse(slug);
  if (!course) notFound();
  if (!isDemoMode) {
    return (
      <Notice
        title="Matrícula online em breve"
        text="Por enquanto, a matrícula é feita com a nossa equipe. Fale com a gente pelo WhatsApp."
        href={whatsappLink(`Olá! Quero me matricular no curso "${course.title}".`)}
        cta="Falar no WhatsApp"
      />
    );
  }
  if (isSoldOut(course)) {
    return (
      <Notice
        title="As vagas acabaram"
        text="As vagas deste curso acabaram. Entre na lista de espera e avisamos quando abrir uma nova turma."
        href={waitlistLink(course.title)}
        cta="Entrar na lista de espera"
      />
    );
  }
  return <CheckoutApp course={toCheckoutCourse(course)} />;
}

export default function CheckoutPage({ params }: PageProps<"/checkout/[slug]">) {
  return (
    <Suspense fallback={<p className="container-site py-16 text-ink-soft">Carregando...</p>}>
      <Checkout params={params as Promise<{ slug: string }>} />
    </Suspense>
  );
}
