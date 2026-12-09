import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Barcode, CreditCard, QrCode } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { methodLabel } from "@/lib/checkout/labels";
import { demoQuery, readDemoOrder } from "@/lib/checkout/demo";
import { formatBRL, installmentLabel } from "@/lib/money";

export const metadata: Metadata = { title: "Pagamento" };

type Sp = { metodo?: string; parcelas?: string };

/**
 * Tela de pagamento SIMULADA do protótipo. Na versão real, aqui o aluno vai para o ambiente do gateway
 * (Mercado Pago) e volta pela página de retorno; a matrícula só é liberada quando o pagamento é confirmado.
 */
async function Payment({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Sp> }) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const order = await readDemoOrder(slug, sp);
  if (!order) notFound();
  const { course, method, installments, amount } = order;
  const q = demoQuery(order);

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <h1 className="text-title text-navy-900">
          {method === "pix" ? "Pague com Pix" : method === "boleto" ? "Seu boleto" : "Pagamento com cartão"}
        </h1>
        <p className="mt-3 text-lead text-ink-soft">
          {course.title} · {method === "cartao" ? installmentLabel(amount, installments) : formatBRL(amount)} ·{" "}
          {methodLabel[method]}
        </p>

        <div className="card mt-8 p-6 sm:p-8">
          {method === "pix" && (
            <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
              <div
                aria-hidden
                className="grid size-40 shrink-0 place-items-center rounded-card border-2 border-dashed border-line-strong text-ink-soft"
              >
                <QrCode className="size-16" />
              </div>
              <p className="text-ink-soft">
                Na versão final, o QR Code e o código &quot;copia e cola&quot; do Pix aparecem aqui. O pagamento é confirmado em
                instantes e o acesso é liberado na hora.
              </p>
            </div>
          )}
          {method === "boleto" && (
            <div className="flex items-start gap-4">
              <Barcode className="size-10 shrink-0 text-ink-soft" aria-hidden />
              <p className="text-ink-soft">
                Na versão final, a linha digitável e o PDF do boleto aparecem aqui. O boleto compensa em até 3 dias úteis e o
                acesso é liberado quando o banco confirmar o pagamento.
              </p>
            </div>
          )}
          {method === "cartao" && (
            <div className="flex items-start gap-4">
              <CreditCard className="size-10 shrink-0 text-ink-soft" aria-hidden />
              <p className="text-ink-soft">
                Na versão final, o aluno digita o cartão no ambiente seguro do gateway de pagamento: os dados do cartão não
                passam pelo site da Sapiens.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-5">
        <div className="card p-6 sm:p-7">
          <p className="text-lg font-bold text-navy-900">Simular o resultado</p>
          <p className="mt-2 text-sm text-ink-soft">Escolha o que acontece com o pagamento para ver as próximas telas.</p>
          <div className="mt-5 grid gap-3">
            <Button href={`/checkout/confirmado?curso=${course.slug}&${q}`} size="lg" className="w-full">
              Simular pagamento aprovado
            </Button>
            <Button href={`/checkout/${course.slug}?recusado=1`} variant="secondary" className="w-full">
              Simular pagamento recusado
            </Button>
          </div>
          <Link href={`/cursos/${course.slug}`} className="mt-5 inline-block text-sm font-semibold text-brand underline underline-offset-2">
            Voltar para o curso
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PagamentoPage({ params, searchParams }: PageProps<"/checkout/pagamento/[slug]">) {
  return (
    <Section compactTop>
      <Suspense fallback={<p className="py-16 text-ink-soft">Carregando...</p>}>
        <Payment params={params as Promise<{ slug: string }>} searchParams={searchParams as Promise<Sp>} />
      </Suspense>
    </Section>
  );
}
