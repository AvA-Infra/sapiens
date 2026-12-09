"use client";

import { useEffect, useRef, useState } from "react";
import { DEMO_ACCOUNT } from "@/lib/demo/account";
import { formatDate } from "@/lib/demo/format";
import { currentAccount, ordersOf, useDemoState, type CheckoutCourse, type DemoAccount, type DemoState, type PayMethod } from "@/lib/demo/store";
import { formatCpf } from "@/lib/br";
import { cotar, gateway, GatewayError, type Cotacao } from "@/lib/payments/mock";
import { BuyingAs, StepAccount } from "./StepAccount";
import { StepBuyer, emptyBuyer, type BuyerData } from "./StepBuyer";
import { StepPayment, type PayRequest } from "./StepPayment";
import { StepResult } from "./StepResult";
import { STEPS, Stepper, type Step } from "./Stepper";
import { SummaryAside, SummaryMobile } from "./Summary";

const titles: Record<Step, string> = { 1: "Entre ou crie sua conta", 2: "Seus dados", 3: "Pagamento", 4: "Confirmação" };
const intros: Partial<Record<Step, string>> = {
  1: "Sua conta é onde ficam o curso, as aulas e os pagamentos.",
  2: "Usamos estes dados para emitir a matrícula e o recibo.",
  3: "Escolha como prefere pagar.",
};

function setUrlOrder(id: string | null) {
  try {
    const url = new URL(window.location.href);
    if (id) url.searchParams.set("pedido", id);
    else url.searchParams.delete("pedido");
    window.history.replaceState(window.history.state, "", url);
  } catch {
    /* sem History API: só não guarda o pedido na URL */
  }
}

function urlOrderId(): string | null {
  try {
    return new URLSearchParams(window.location.search).get("pedido");
  } catch {
    return null;
  }
}

function prefillBuyer(state: DemoState | null, user: DemoAccount | null): BuyerData {
  const b = emptyBuyer();
  if (!user) return b;
  const last = ordersOf(state, user.id)[0];
  if (last) return { ...b, cpf: formatCpf(last.buyer.cpf), birth: last.buyer.birth };
  if (user.email === DEMO_ACCOUNT.email) return { ...b, cpf: formatCpf(DEMO_ACCOUNT.cpf), birth: formatDate(DEMO_ACCOUNT.birth) };
  return b;
}

/** Checkout de DEMONSTRAÇÃO em 4 etapas. Todo o pagamento passa por `gateway` (lib/payments/mock). */
export function CheckoutApp({ course }: { course: CheckoutCourse }) {
  const state = useDemoState();
  const user = currentAccount(state);
  const ready = state !== null;

  // `null`/`undefined` = ainda não escolhido pela pessoa: o valor é deduzido do estado da demo.
  const [stepState, setStep] = useState<Step | null>(null);
  const [reachedState, setReached] = useState<Step>(1);
  const [buyerState, setBuyer] = useState<BuyerData | null>(null);
  const [quote, setQuote] = useState<Cotacao>(() => cotar(course, null));
  const [method, setMethod] = useState<PayMethod>("pix");
  const [installments, setInstallments] = useState(1);
  const [orderIdState, setOrderId] = useState<string | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // Pedido: o criado agora ou, ao abrir a página, o da URL (?pedido=), se for deste curso e desta conta.
  const orderId = orderIdState === undefined ? (ready ? urlOrderId() : null) : orderIdState;
  const order = orderId
    ? (state?.orders.find((o) => o.id === orderId && o.course.slug === course.slug && o.userId === state.sessionId) ?? null)
    : null;

  // Etapa: sem conta (e sem pedido) é sempre a 1; logado, começa na 2; com pedido, na 4.
  const autoStep: Step = order ? 4 : user ? 2 : 1;
  const step: Step = !user && !order ? 1 : (stepState ?? autoStep);
  const reached: Step = !user && !order ? 1 : (Math.max(reachedState, step) as Step);

  // Dados do comprador: retoma da última compra (ou da conta de demonstração) até a pessoa editar.
  const buyer: BuyerData = buyerState ?? prefillBuyer(state, user);

  function goTo(s: Step) {
    moved.current = true;
    setStep(s);
    setReached((r) => (s > r ? s : r));
    setError(null);
  }

  // Leva o foco para o título a cada etapa (leitores de tela e teclado) e sobe a página.
  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [step]);

  async function pay(req: PayRequest) {
    if (!user) return goTo(1);
    setBusy(true);
    setError(null);
    try {
      const o = await gateway.criarPedido({
        userId: user.id,
        buyer: { nome: user.nome, email: user.email, phone: user.phone, cpf: buyer.cpf.replace(/\D/g, ""), birth: buyer.birth },
        payer: buyer.otherPayer ? { ...buyer.payer, cpf: buyer.payer.cpf.replace(/\D/g, "") } : null,
        address: req.address,
        course,
        method: req.method,
        installments: req.installments,
        coupon: quote.coupon,
        cardNumber: req.cardNumber,
      });
      setOrderId(o.id);
      setUrlOrder(o.id);
      goTo(4);
    } catch (e) {
      setError(e instanceof GatewayError ? e.message : "Não foi possível falar com o sistema de pagamento. Tente de novo.");
    } finally {
      setBusy(false);
    }
  }

  function retry() {
    setOrderId(null);
    setUrlOrder(null);
    goTo(3);
  }

  function payWithPix() {
    setMethod("pix");
    void pay({ method: "pix", installments: 1, address: null });
  }

  const summaryQuote: Cotacao = order
    ? { listCents: order.listCents, discountCents: order.discountCents, totalCents: order.totalCents, coupon: order.coupon }
    : quote;
  const summaryMethod = order ? order.method : step >= 3 ? method : null;
  const summaryInstallments = order ? order.installments : installments;
  const locked = Boolean(order);

  return (
    <div className="container-site py-6 sm:py-10">
      <div className="mb-6 sm:mb-8">
        <Stepper current={step} reached={reached} locked={locked} onGo={goTo} />
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
        <div className="space-y-5 lg:col-span-7">
          <SummaryMobile course={course} quote={summaryQuote} method={summaryMethod} installments={summaryInstallments} />

          <section aria-labelledby="etapa-titulo" className="card p-5 sm:p-8">
            <p className="text-eyebrow text-ink-soft">
              Etapa {step} de {STEPS.length}
            </p>
            <h1
              id="etapa-titulo"
              ref={heading}
              tabIndex={-1}
              className={step === 4 ? "sr-only" : "mt-2 text-2xl font-bold text-navy-900 outline-none sm:text-3xl"}
            >
              {titles[step]}
            </h1>
            {intros[step] && step !== 4 && <p className="mt-2 text-ink-soft">{intros[step]}</p>}
            {user && (step === 2 || step === 3) && (
              <div className="mt-3">
                <BuyingAs user={user} />
              </div>
            )}

            <div className={step === 4 ? "mt-4" : "mt-6 sm:mt-8"}>
              {!ready ? (
                <div aria-hidden className="space-y-4">
                  <div className="h-12 animate-pulse rounded-control bg-soft" />
                  <div className="h-12 animate-pulse rounded-control bg-soft" />
                  <div className="h-12 w-1/2 animate-pulse rounded-full bg-soft" />
                </div>
              ) : step === 1 ? (
                <StepAccount user={user} onDone={() => goTo(2)} />
              ) : step === 2 ? (
                <StepBuyer value={buyer} onChange={setBuyer} onDone={() => goTo(3)} />
              ) : step === 3 ? (
                <StepPayment
                  course={course}
                  quote={quote}
                  onQuote={setQuote}
                  method={method}
                  onMethod={(m) => {
                    setMethod(m);
                    setError(null);
                  }}
                  installments={installments}
                  onInstallments={setInstallments}
                  busy={busy}
                  error={error}
                  onPay={pay}
                />
              ) : order ? (
                <StepResult order={order} email={user?.email ?? order.buyer.email} onRetry={retry} onPix={payWithPix} busy={busy} />
              ) : (
                <p className="text-ink-soft">Pedido não encontrado.</p>
              )}
            </div>
          </section>
        </div>

        <div className="lg:col-span-5">
          <SummaryAside course={course} quote={summaryQuote} method={summaryMethod} installments={summaryInstallments} />
        </div>
      </div>
    </div>
  );
}
