"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Clock, Download, MessageCircle, QrCode, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { whatsappLink } from "@/config/site";
import { dateBR, methodLabel } from "@/lib/demo/format";
import type { DemoOrder } from "@/lib/demo/store";
import { formatBRL, installmentLabel } from "@/lib/money";
import { gateway } from "@/lib/payments/mock";
import { PixQr } from "../PixQr";
import { CopyField, Spinner } from "../ui";

function OrderFacts({ order }: { order: DemoOrder }) {
  const rows: [string, string][] = [
    ["Pedido", order.id],
    ["Curso", order.course.title],
    [
      "Pagamento",
      `${methodLabel[order.method]}${order.method === "cartao" && order.installments > 1 ? ` · ${installmentLabel(order.totalCents, order.installments)}` : ""}`,
    ],
    ["Total", formatBRL(order.totalCents)],
    ...(order.coupon ? ([["Cupom", `${order.coupon} (− ${formatBRL(order.discountCents)})`]] as [string, string][]) : []),
    ...(order.payer ? ([["Responsável financeiro", order.payer.nome]] as [string, string][]) : []),
  ];
  return (
    <dl className="divide-y divide-line rounded-card border border-line">
      {rows.map(([k, v]) => (
        <div key={k} className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-4 py-3 text-sm">
          <dt className="text-ink-soft">{k}</dt>
          <dd className="text-right font-semibold text-navy-900">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Relógio regressivo até `expiresAt`; quando zera, consulta o gateway (que marca como expirado). */
function Countdown({ order }: { order: DemoOrder }) {
  const [left, setLeft] = useState(() => (order.expiresAt ? new Date(order.expiresAt).getTime() - Date.now() : 0));
  useEffect(() => {
    if (!order.expiresAt) return;
    const end = new Date(order.expiresAt).getTime();
    const id = setInterval(() => {
      const ms = end - Date.now();
      setLeft(ms);
      if (ms <= 0) {
        clearInterval(id);
        gateway.consultarStatus(order.id).catch(() => {});
      }
    }, 1000);
    return () => clearInterval(id);
  }, [order.expiresAt, order.id]);
  const s = Math.max(0, Math.floor(left / 1000));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return (
    <span className="font-mono font-bold text-navy-900" role="timer" aria-label={`Expira em ${mm} minutos e ${ss} segundos`}>
      {mm}:{ss}
    </span>
  );
}

function Pending({ order }: { order: DemoOrder }) {
  // Consulta o status de tempos em tempos, como faria com o gateway real
  // (a tela também muda na hora quando o painel de simulação aprova).
  useEffect(() => {
    const id = setInterval(() => {
      gateway.consultarStatus(order.id).catch(() => {});
    }, 3000);
    return () => clearInterval(id);
  }, [order.id]);

  const isPix = order.method === "pix";
  const [boletoNote, setBoletoNote] = useState(false);
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-navy-900 sm:text-3xl">{isPix ? "Pague com Pix para liberar sua matrícula" : "Seu boleto foi gerado"}</h2>
        <p className="mt-2 text-ink-soft">
          {isPix
            ? "Abra o app do seu banco, escolha pagar com Pix e escaneie o QR Code ou use o código copia e cola."
            : `Pague até ${dateBR(order.expiresAt)} no app do banco, internet banking ou lotérica. A compensação leva até 3 dias úteis.`}
        </p>
      </div>

      <div className="flex items-center gap-3 rounded-card border border-amber-300 bg-amber-50 px-4 py-3 text-amber-900 dark:border-amber-400/40 dark:bg-amber-950/40 dark:text-amber-200" role="status">
        <Spinner className="text-amber-700 dark:text-amber-300" />
        <span className="font-semibold">Aguardando pagamento…</span>
        {isPix && (
          <span className="ml-auto flex items-center gap-1.5 text-sm">
            <Clock className="size-4" aria-hidden /> <Countdown order={order} />
          </span>
        )}
      </div>

      {isPix && order.pixCode && (
        <div className="grid items-center gap-6 sm:grid-cols-[13rem_1fr]">
          <div className="mx-auto rounded-card border border-line bg-white p-3 shadow-card">
            <PixQr code={order.pixCode} className="size-44 sm:size-48" />
          </div>
          <div className="space-y-3">
            <CopyField label="Pix copia e cola" value={order.pixCode} />
            <p className="text-sm text-ink-soft">Valor: <strong className="text-navy-900">{formatBRL(order.totalCents)}</strong> · recebedor SAPIENS Biomédicas</p>
          </div>
        </div>
      )}

      {!isPix && order.boletoLine && (
        <div className="space-y-4">
          <CopyField label="Linha digitável" value={order.boletoLine} />
          <Button variant="secondary" onClick={() => setBoletoNote(true)}>
            <Download className="size-4" aria-hidden /> Baixar boleto (PDF)
          </Button>
          {boletoNote && (
            <p role="status" className="text-sm text-ink-soft">
              Na demonstração o PDF não é gerado. Na versão final, ele vem do gateway de pagamento.
            </p>
          )}
        </div>
      )}

      <p className="text-sm text-ink-soft">
        A matrícula é liberada automaticamente assim que o pagamento for confirmado. Você pode fechar esta página: o pedido fica em
        “Pagamentos”, na área do aluno.
      </p>
      <OrderFacts order={order} />
    </div>
  );
}

function Paid({ order, email }: { order: DemoOrder; email: string }) {
  const online = order.course.kind === "online";
  const steps = [
    { title: "Confira seu e-mail", text: `Enviamos os detalhes da matrícula e o recibo para ${email}.` },
    online
      ? { title: "Comece agora", text: "As aulas e os materiais já estão liberados na área do aluno." }
      : { title: "Sua primeira aula", text: order.course.schedule ?? "[PREENCHER data e horário da primeira aula]" },
    { title: "Entre no grupo da turma", text: "A equipe chama você no WhatsApp com as boas-vindas e o grupo da turma." },
  ];
  return (
    <div className="space-y-8">
      <div className="text-center sm:text-left">
        <span className="success-badge mx-auto grid size-16 place-items-center rounded-full bg-primary text-on-primary sm:mx-0">
          <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path className="success-check" d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <h2 className="mt-5 text-3xl font-bold text-navy-900 sm:text-4xl">Matrícula confirmada!</h2>
        <p className="mt-2 text-lead text-ink-soft">Boas-vindas à Sapiens. Pedido {order.id}.</p>
      </div>
      <OrderFacts order={order} />
      <div>
        <h3 className="text-lg font-bold text-navy-900">Próximos passos</h3>
        <ol className="mt-3 divide-y divide-line border-y border-line">
          {steps.map((s, i) => (
            <li key={s.title} className="flex gap-4 py-4">
              <span className="num font-display text-xl font-bold text-brand">{i + 1}</span>
              <span>
                <span className="block font-semibold text-navy-900">{s.title}</span>
                <span className="mt-0.5 block text-ink-soft">{s.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button href="/demo/aluno" size="lg">
          Ir para a área do aluno
        </Button>
        <Button href={whatsappLink(`Olá! Acabei de me matricular no curso "${order.course.title}" (pedido ${order.id}).`)} variant="secondary" size="lg">
          <MessageCircle className="size-5" aria-hidden /> Falar no WhatsApp
        </Button>
      </div>
    </div>
  );
}

function Failed({ order, onRetry, onPix, busy }: { order: DemoOrder; onRetry: () => void; onPix: () => void; busy: boolean }) {
  const expired = order.status === "expirado";
  return (
    <div className="space-y-6">
      <div className="flex gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300">
          {expired ? <Clock className="size-6" aria-hidden /> : <AlertCircle className="size-6" aria-hidden />}
        </span>
        <div>
          <h2 className="text-2xl font-bold text-navy-900 sm:text-3xl">{expired ? `O ${order.method === "pix" ? "Pix" : "boleto"} expirou` : "Pagamento não aprovado"}</h2>
          <p className="mt-2 text-ink-soft" role="alert">
            {expired
              ? "O prazo para pagar terminou e nada foi cobrado. Gere um novo pagamento para garantir sua vaga."
              : `${order.declineReason ?? "Pagamento não autorizado pelo banco."} Nenhum valor foi cobrado. Confira os dados do cartão, tente outro cartão ou pague com Pix.`}
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        {expired && order.method === "pix" ? (
          <Button size="lg" onClick={onPix} disabled={busy}>
            {busy ? <Spinner /> : <RefreshCw className="size-5" aria-hidden />} Gerar novo Pix
          </Button>
        ) : (
          <>
            <Button size="lg" onClick={onRetry}>
              <RefreshCw className="size-5" aria-hidden /> Tentar novamente
            </Button>
            <Button size="lg" variant="secondary" onClick={onPix} disabled={busy}>
              {busy ? <Spinner /> : <QrCode className="size-5" aria-hidden />} Pagar com Pix
            </Button>
          </>
        )}
      </div>
      <OrderFacts order={order} />
    </div>
  );
}

/** Etapa 4: o que aconteceu com o pagamento. Lê o pedido "ao vivo": muda sozinha quando o status muda. */
export function StepResult({
  order,
  email,
  onRetry,
  onPix,
  busy,
}: {
  order: DemoOrder;
  email: string;
  onRetry: () => void;
  onPix: () => void;
  busy: boolean;
}) {
  if (order.status === "pago") return <Paid order={order} email={email} />;
  if (order.status === "pendente") return <Pending order={order} />;
  return <Failed order={order} onRetry={onRetry} onPix={onPix} busy={busy} />;
}
