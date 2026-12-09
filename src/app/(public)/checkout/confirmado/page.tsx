import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { whatsappLink } from "@/config/site";
import { methodLabel } from "@/lib/checkout/labels";
import { readDemoOrder } from "@/lib/checkout/demo";
import { formatBRL } from "@/lib/money";

export const metadata: Metadata = { title: "Matrícula confirmada" };

type Sp = { curso?: string; metodo?: string; parcelas?: string };

async function Confirmed({ searchParams }: { searchParams: Promise<Sp> }) {
  const sp = await searchParams;
  const order = await readDemoOrder(sp.curso ?? "", sp);
  if (!order) notFound();
  const { course, method, installments, amount } = order;

  const steps = [
    { title: "Confira o seu e-mail", text: "Na versão final, o aluno recebe a confirmação da matrícula por e-mail." },
    { title: "Entre na área do aluno", text: "O curso aparece em \"Meus cursos\", com as aulas e os materiais liberados." },
    ...(course.schedule ? [{ title: "Anote os dias e horários", text: course.schedule }] : []),
    { title: "Ficou alguma dúvida?", text: "Fale com a gente pelo WhatsApp: a equipe ajuda com o acesso e a rotina de estudos." },
  ];

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-10">
      <div className="lg:col-span-7">
        <CheckCircle2 className="size-10 text-brand" aria-hidden />
        <h1 className="mt-4 text-title text-navy-900">Pagamento confirmado. Boas-vindas à Sapiens!</h1>
        <p className="mt-4 text-lead text-ink-soft">
          {course.title} · {formatBRL(amount)} · {methodLabel[method]}
          {method === "cartao" && installments > 1 ? ` em ${installments}x` : ""}
        </p>
        <p className="mt-3 text-sm text-ink-soft">Demonstração: nenhuma matrícula foi criada e nada foi cobrado.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href="/cursos" size="lg">
            Ver os cursos
          </Button>
          <Button href={whatsappLink(`Olá! Quero me matricular no curso "${course.title}".`)} variant="secondary" size="lg">
            <MessageCircle className="size-5" aria-hidden /> Falar com a escola
          </Button>
        </div>
      </div>
      <div className="lg:col-span-5">
        <h2 className="text-xl font-bold text-navy-900">Próximos passos</h2>
        <ol className="mt-5 divide-y divide-line border-y border-line">
          {steps.map((s, i) => (
            <li key={s.title} className="flex gap-4 py-5">
              <span className="num font-display text-2xl font-bold text-brand">{i + 1}</span>
              <span>
                <span className="block font-semibold text-navy-900">{s.title}</span>
                <span className="mt-1 block text-ink-soft">{s.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export default function ConfirmadoPage({ searchParams }: PageProps<"/checkout/confirmado">) {
  return (
    <Section compactTop>
      <Suspense fallback={<p className="py-16 text-ink-soft">Carregando...</p>}>
        <Confirmed searchParams={searchParams as Promise<Sp>} />
      </Suspense>
    </Section>
  );
}
