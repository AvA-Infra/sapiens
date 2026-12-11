"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, Check, Clock, CreditCard, Loader2, Lock, QrCode, ShieldCheck } from "lucide-react";
import { courseLabel, courses, type Course, type CourseId, type Plan } from "@/config/courses";
import { cn } from "@/lib/cn";
import { firstName } from "@/lib/demo/store";
import { DEMO_ACCOUNT, demoSignIn, demoSignInAsDemo, demoSignUp } from "@/lib/demo/account";
import { installmentLabel } from "@/lib/money";
import { getCourse, getSellablePlan, money, planSaving, sellablePlans } from "@/lib/school/catalog";
import { chooseCourse } from "@/lib/school/choice";
import { chargeNow, checkout, maxInstallments, type PixCharge } from "@/lib/school/payments";
import { signOutDemo, syncAccessCookie, useSchool, type Enrollment, type Payment } from "@/lib/school/store";
import { CardForm, cardErrors, emptyCard, type CardData } from "@/components/demo/checkout/CardForm";
import { ConsultPrices } from "@/components/course/bits";
import { PixQr } from "@/components/demo/PixQr";
import { CopyField, Field } from "@/components/demo/ui";
import { Button } from "@/components/ui/Button";

type Step = 1 | 2 | 3 | 4;
const STEPS: { n: Step; label: string }[] = [
  { n: 1, label: "Curso e plano" },
  { n: 2, label: "Sua conta" },
  { n: 3, label: "Pagamento" },
  { n: 4, label: "Pronto" },
];

/* ---------------------------------------------------------------------------------------------- */

function Stepper({ step, onGo }: { step: Step; onGo: (s: Step) => void }) {
  return (
    <nav aria-label="Etapas da matrícula">
      <ol className="flex items-center gap-2 sm:gap-3">
        {STEPS.map((s, i) => {
          const done = s.n < step;
          const active = s.n === step;
          const canGo = done && step < 4;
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
              {canGo ? (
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

/* ---------------------------------------------------------------------------------------------- */

function Summary({ course, plan, compact }: { course: Course; plan: Plan; compact?: boolean }) {
  const saving = planSaving(course, plan);
  const now = chargeNow(plan);
  return (
    <aside aria-label="Resumo da matrícula" className="overflow-hidden rounded-3xl border border-line bg-surface/80">
      {!compact && (
        <div className="relative aspect-[16/8] overflow-hidden">
          <Image src={course.images.hero} alt="" fill sizes="(min-width: 1024px) 380px, 100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/30 to-transparent" />
        </div>
      )}
      <div className={cn("p-6", !compact && "-mt-10 relative")}>
        <p className="flex items-center gap-2 text-sm font-semibold text-course">
          <span aria-hidden className="size-2.5 rounded-full bg-course" /> {courseLabel(course)}
        </p>
        <p className="mt-1 font-display text-2xl font-bold text-ink">Plano {plan.name}</p>
        <dl className="mt-5 space-y-2.5 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-ink-soft">Mensalidade</dt>
            <dd className="font-semibold text-ink">{money(plan.monthlyCents)}/mês</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink-soft">Duração</dt>
            <dd className="font-semibold text-ink">{plan.months === 1 ? "Renova todo mês" : `${plan.months} meses`}</dd>
          </div>
          {saving > 0 && (
            <div className="flex justify-between gap-4">
              <dt className="text-ink-soft">Economia sobre o mensal</dt>
              <dd className="font-semibold text-course">{money(saving)}</dd>
            </div>
          )}
          <div className="flex items-baseline justify-between gap-4 border-t border-line pt-3">
            <dt className="font-semibold text-ink">{plan.months === 1 ? "Cobrado hoje" : "Total do plano"}</dt>
            <dd className="font-display text-2xl font-bold text-ink">{money(now)}</dd>
          </div>
          {plan.months > 1 && (
            <p className="text-right text-ink-soft">ou {installmentLabel(now, plan.months)} sem juros no cartão</p>
          )}
        </dl>
        {!compact && (
          <ul className="mt-5 space-y-2 border-t border-line pt-5 text-sm text-ink-soft">
            {plan.includes.map((i) => (
              <li key={i} className="flex gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-course" aria-hidden /> {i}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-5 flex items-center gap-2 text-xs text-ink-soft">
          <ShieldCheck className="size-4 text-course" aria-hidden /> 7 dias para desistir com reembolso integral.
        </p>
      </div>
    </aside>
  );
}

/* ------------------------------------- Etapa 1: curso e plano ------------------------------------ */

function StepPlan({
  course,
  plan,
  onCourse,
  onPlan,
  onNext,
}: {
  course: Course;
  /** null: curso sem preço real (sob consulta), sem planos nem botão de continuar. */
  plan: Plan | null;
  onCourse: (id: CourseId) => void;
  onPlan: (id: Plan["id"]) => void;
  onNext: () => void;
}) {
  return (
    <div className="space-y-10">
      <fieldset>
        <legend className="font-display text-xl font-bold text-ink">Qual curso?</legend>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {courses.map((c) => {
            const on = c.id === course.id;
            return (
              <label
                key={c.id}
                data-course={c.id}
                className={cn(
                  "btn-press relative flex min-h-24 cursor-pointer flex-col justify-between gap-3 rounded-2xl border p-4 transition-colors",
                  on ? "border-course bg-course-deep/60" : "border-line hover:border-line-strong",
                )}
              >
                <input type="radio" name="curso" value={c.id} checked={on} onChange={() => onCourse(c.id)} className="sr-only peer" />
                <span className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-semibold text-ink">
                    <span aria-hidden className="size-3 rounded-full bg-course" /> {courseLabel(c)}
                  </span>
                  <span
                    aria-hidden
                    className={cn("grid size-5 place-items-center rounded-full border", on ? "border-course bg-course text-on-course" : "border-line-strong")}
                  >
                    {on && <Check className="size-3" />}
                  </span>
                </span>
                <span className="text-sm leading-snug text-ink-soft">
                  {c.brandPending ? <span className="block font-semibold">Nome a definir</span> : null}
                  {c.promise}
                </span>
                <span aria-hidden className="pointer-events-none absolute inset-0 rounded-2xl peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-course" />
              </label>
            );
          })}
        </div>
      </fieldset>

      {plan ? (
      <>
      <fieldset>
        <legend className="font-display text-xl font-bold text-ink">Qual plano?</legend>
        <div className="mt-4 space-y-3">
          {sellablePlans(course).map((p) => {
            const on = p.id === plan.id;
            const saving = planSaving(course, p);
            return (
              <label
                key={p.id}
                className={cn(
                  "btn-press relative flex cursor-pointer items-center gap-4 rounded-2xl border p-4 transition-colors sm:p-5",
                  on ? "border-course bg-course-deep/50" : "border-line hover:border-line-strong",
                )}
              >
                <input type="radio" name="plano" value={p.id} checked={on} onChange={() => onPlan(p.id)} className="peer sr-only" />
                <span
                  aria-hidden
                  className={cn("grid size-6 shrink-0 place-items-center rounded-full border-2", on ? "border-course" : "border-line-strong")}
                >
                  <span className={cn("size-2.5 rounded-full bg-course transition-transform", on ? "scale-100" : "scale-0")} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-semibold text-ink">{p.name}</span>
                    {p.recommended && (
                      <span className="rounded-full bg-course px-2.5 py-0.5 text-xs font-bold text-on-course">Mais escolhido</span>
                    )}
                  </span>
                  <span className="mt-0.5 block text-sm text-ink-soft">
                    {p.pitch}
                    {saving > 0 && <span className="text-course"> Economia de {money(saving)}.</span>}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block font-display text-xl font-bold text-ink sm:text-2xl">{money(p.monthlyCents)}</span>
                  <span className="block text-xs text-ink-soft">por mês</span>
                </span>
                <span aria-hidden className="pointer-events-none absolute inset-0 rounded-2xl peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-course" />
              </label>
            );
          })}
        </div>
      </fieldset>

      <Button type="button" size="lg" onClick={onNext} className="w-full sm:w-auto">
        Continuar com {course.name} {plan.name.toLowerCase()}
      </Button>
      </>
      ) : (
        <ConsultPrices course={course} />
      )}
    </div>
  );
}

/* ---------------------------------------- Etapa 2: conta ---------------------------------------- */

function StepAccount({ onDone }: { onDone: () => void }) {
  const { ready, user } = useSchool();
  const [mode, setMode] = useState<"novo" | "entrar">("novo");
  const [form, setForm] = useState({ nome: "", email: "", senha: "" });
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const errs = {
    nome: mode === "novo" && form.nome.trim().split(/\s+/).length < 2 ? "Digite nome e sobrenome." : null,
    email: !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim()) ? "Digite um e-mail válido." : null,
    senha: form.senha.length < 8 ? "A senha precisa de pelo menos 8 caracteres." : null,
  };
  const valid = !errs.nome && !errs.email && !errs.senha;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSent(true);
    setError(null);
    if (!valid) return;
    setBusy(true);
    try {
      if (mode === "novo") await demoSignUp({ nome: form.nome, email: form.email, phone: "", password: form.senha });
      else await demoSignIn(form.email, form.senha);
      syncAccessCookie();
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível continuar.");
    } finally {
      setBusy(false);
    }
  }

  async function useDemo() {
    setBusy(true);
    await demoSignInAsDemo();
    syncAccessCookie();
    setBusy(false);
    onDone();
  }

  if (!ready) return <div className="skeleton h-80" aria-label="Carregando" />;

  if (user) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface/60 p-5">
          <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-course font-display text-lg font-bold text-on-course">
            {firstName(user.nome).slice(0, 1)}
          </span>
          <div className="min-w-0">
            <p className="font-semibold text-ink">Você está como {firstName(user.nome)}</p>
            <p className="truncate text-sm text-ink-soft">{user.email}</p>
          </div>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button type="button" size="lg" onClick={onDone}>
            Continuar para o pagamento
          </Button>
          <Button type="button" variant="ghost" size="lg" onClick={() => signOutDemo()}>
            Não sou eu
          </Button>
        </div>
      </div>
    );
  }

  const show = (k: keyof typeof errs) => (sent ? errs[k] : null);

  return (
    <div className="space-y-6">
      <div role="tablist" aria-label="Tipo de acesso" className="inline-flex rounded-full border border-line p-1">
        {(
          [
            ["novo", "Criar conta"],
            ["entrar", "Já tenho conta"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={mode === id}
            onClick={() => {
              setMode(id);
              setError(null);
            }}
            className={cn(
              "btn h-10 rounded-[12px] px-5 text-sm font-semibold transition-colors",
              mode === id ? "bg-course text-on-course" : "text-ink-soft hover:text-ink",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={submit} noValidate className="space-y-5">
        {mode === "novo" && (
          <Field
            label="Nome completo"
            autoComplete="name"
            value={form.nome}
            onChange={(e) => setForm({ ...form, nome: e.target.value })}
            error={show("nome")}
          />
        )}
        <Field
          label="E-mail"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          error={show("email")}
          hint={mode === "novo" ? "É por ele que você entra na área do aluno." : undefined}
        />
        <Field
          label="Senha"
          type="password"
          autoComplete={mode === "novo" ? "new-password" : "current-password"}
          value={form.senha}
          onChange={(e) => setForm({ ...form, senha: e.target.value })}
          error={show("senha")}
          hint={mode === "novo" ? "Pelo menos 8 caracteres." : undefined}
        />
        {mode === "entrar" && (
          <p className="text-sm">
            <Link href="/esqueci-senha" className="font-semibold text-course underline underline-offset-4">
              Esqueci minha senha
            </Link>
          </p>
        )}
        {error && (
          <p role="alert" className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-700 dark:text-red-200">
            {error}
          </p>
        )}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button type="submit" size="lg" disabled={busy}>
            {busy && <Loader2 className="size-5 animate-spin" aria-hidden />}
            {mode === "novo" ? "Criar conta e continuar" : "Entrar e continuar"}
          </Button>
          <Button type="button" variant="ghost" size="lg" onClick={useDemo} disabled={busy}>
            Usar a conta de demonstração
          </Button>
        </div>
        <p className="text-xs text-ink-soft">
          Demonstração: a conta fica só neste navegador. A conta pronta é {DEMO_ACCOUNT.email}, senha {DEMO_ACCOUNT.password}. Ao
          continuar você aceita os{" "}
          <Link href="/termos" className="underline underline-offset-2">
            termos
          </Link>{" "}
          e a{" "}
          <Link href="/privacidade" className="underline underline-offset-2">
            política de privacidade
          </Link>
          .
        </p>
      </form>
    </div>
  );
}

/* -------------------------------------- Etapa 3: pagamento -------------------------------------- */

function Countdown({ until }: { until: string }) {
  const [left, setLeft] = useState(() => Math.max(0, new Date(until).getTime() - Date.now()));
  useEffect(() => {
    const t = setInterval(() => setLeft(Math.max(0, new Date(until).getTime() - Date.now())), 1000);
    return () => clearInterval(t);
  }, [until]);
  const m = Math.floor(left / 60000);
  const s = Math.floor((left % 60000) / 1000);
  return (
    <span className="font-mono tabular-nums">
      {String(m).padStart(2, "0")}:{String(s).padStart(2, "0")}
    </span>
  );
}

function StepPayment({
  course,
  plan,
  onPaid,
}: {
  course: Course;
  plan: Plan;
  onPaid: (p: Payment, e: Enrollment) => void;
}) {
  const { user } = useSchool();
  const [method, setMethod] = useState<"pix" | "cartao">("pix");
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [pix, setPix] = useState<PixCharge | null>(null);
  const [card, setCard] = useState<CardData>(emptyCard);
  const [installments, setInstallments] = useState(maxInstallments(plan));
  const [showErrors, setShowErrors] = useState(false);
  const [busy, setBusy] = useState<null | "pix" | "confirmando" | "cartao">(null);
  const [error, setError] = useState<string | null>(null);
  const amount = chargeNow(plan);

  // Cria a matrícula pendente assim que a pessoa chega aqui (o proxy passa a mandá-la para os planos até pagar).
  useEffect(() => {
    if (!user) return;
    let live = true;
    checkout.iniciar(user.id, course, plan).then((e) => live && setEnrollment(e));
    return () => {
      live = false;
    };
  }, [user, course, plan]);

  async function makePix() {
    if (!enrollment) return;
    setBusy("pix");
    setPix(await checkout.gerarPix(enrollment, amount));
    setBusy(null);
  }

  async function confirmPix() {
    if (!user || !enrollment) return;
    setBusy("confirmando");
    const r = await checkout.confirmarPix(user.id, enrollment, plan, amount);
    setBusy(null);
    if (r.ok) onPaid(r.payment, r.enrollment);
    else setError(r.reason);
  }

  async function payCard(e: FormEvent) {
    e.preventDefault();
    setShowErrors(true);
    setError(null);
    if (!user || !enrollment) return;
    if (Object.values(cardErrors(card)).some(Boolean)) return;
    setBusy("cartao");
    const r = await checkout.pagarCartao(user.id, enrollment, plan, { number: card.number, installments, amountCents: amount });
    setBusy(null);
    if (r.ok) onPaid(r.payment, r.enrollment);
    else setError(r.reason);
  }

  const tabs: { id: "pix" | "cartao"; label: string; icon: typeof QrCode; note: string }[] = [
    { id: "pix", label: "Pix", icon: QrCode, note: "Liberação na hora" },
    { id: "cartao", label: "Cartão de crédito", icon: CreditCard, note: plan.months > 1 ? `Até ${plan.months}x sem juros` : "Cobrança mensal" },
  ];

  return (
    <div className="space-y-8">
      <div role="radiogroup" aria-label="Forma de pagamento" className="grid gap-3 sm:grid-cols-2">
        {tabs.map((t) => {
          const on = method === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => {
                setMethod(t.id);
                setError(null);
              }}
              className={cn(
                "btn-press flex min-h-16 items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors",
                on ? "border-course bg-course-deep/50" : "border-line hover:border-line-strong",
              )}
            >
              <t.icon className={cn("size-6 shrink-0", on ? "text-course" : "text-ink-soft")} aria-hidden />
              <span>
                <span className="block font-semibold text-ink">{t.label}</span>
                <span className="block text-sm text-ink-soft">{t.note}</span>
              </span>
            </button>
          );
        })}
      </div>

      {method === "pix" ? (
        <div className="rounded-3xl border border-line bg-surface/60 p-5 sm:p-7">
          {!pix ? (
            busy === "pix" ? (
              <div className="grid gap-6 sm:grid-cols-[13rem_1fr]" aria-label="Gerando o Pix">
                <div className="skeleton aspect-square" />
                <div className="space-y-3">
                  <div className="skeleton h-6 w-2/3" />
                  <div className="skeleton h-4 w-full" />
                  <div className="skeleton h-12 w-full" />
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <p className="text-ink-soft">
                  Gere o código e pague no app do seu banco. A matrícula é liberada assim que o Pix cai, em segundos.
                </p>
                <Button type="button" size="lg" onClick={makePix} disabled={!enrollment}>
                  Gerar Pix de {money(amount)}
                </Button>
              </div>
            )
          ) : (
            <div className="grid gap-7 sm:grid-cols-[13rem_1fr]">
              <div className="mx-auto w-full max-w-[15rem] self-start rounded-2xl bg-white p-3 sm:max-w-none">
                <PixQr code={pix.code} className="h-auto w-full" />
              </div>
              <div className="min-w-0 space-y-5">
                <div>
                  <p className="font-display text-2xl font-bold text-ink">{money(pix.amountCents)}</p>
                  <p className="mt-1 flex items-center gap-2 text-sm text-ink-soft">
                    <Clock className="size-4" aria-hidden /> Expira em <Countdown until={pix.expiresAt} />
                  </p>
                </div>
                <ol className="space-y-1.5 text-sm text-ink-soft">
                  <li>1. Abra o app do banco e escolha pagar com Pix.</li>
                  <li>2. Aponte a câmera para o QR ou cole o código.</li>
                  <li>3. Confirme. A tela muda sozinha quando o pagamento cair.</li>
                </ol>
                <CopyField label="Pix copia e cola" value={pix.code} />
                <Button type="button" size="lg" onClick={confirmPix} disabled={busy === "confirmando"} className="w-full sm:w-auto">
                  {busy === "confirmando" ? (
                    <>
                      <Loader2 className="size-5 animate-spin" aria-hidden /> Confirmando o pagamento…
                    </>
                  ) : (
                    "Já paguei"
                  )}
                </Button>
                <p className="text-xs text-ink-soft">Demonstração: o QR não cobra nada. “Já paguei” simula a confirmação do banco.</p>
              </div>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={payCard} noValidate className="rounded-3xl border border-line bg-surface/60 p-5 sm:p-7">
          <CardForm
            card={card}
            onChange={setCard}
            installments={installments}
            onInstallments={setInstallments}
            totalCents={amount}
            maxInstallments={maxInstallments(plan)}
            showErrors={showErrors}
          />
          <Button type="submit" size="lg" disabled={busy === "cartao" || !enrollment} className="mt-7 w-full">
            {busy === "cartao" ? (
              <>
                <Loader2 className="size-5 animate-spin" aria-hidden /> Processando com o banco…
              </>
            ) : (
              <>
                <Lock className="size-4" aria-hidden /> Pagar {installments > 1 ? installmentLabel(amount, installments) : money(amount)}
              </>
            )}
          </Button>
        </form>
      )}

      {error && (
        <p role="alert" className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-700 dark:text-red-200">
          {error}
        </p>
      )}
    </div>
  );
}

/* --------------------------------------- Etapa 4: pronto ---------------------------------------- */

function Burst() {
  const bits = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => {
        const a = (i / 26) * Math.PI * 2;
        const d = 90 + ((i * 37) % 70);
        return {
          x: `${Math.cos(a) * d}px`,
          y: `${Math.sin(a) * d + 40}px`,
          r: `${(i * 53) % 360}deg`,
          c: ["var(--course)", "var(--ink)", "var(--course-hover)"][i % 3],
          delay: `${(i % 5) * 30}ms`,
        };
      }),
    [],
  );
  return (
    <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 motion-reduce:hidden">
      {bits.map((b, i) => (
        <span
          key={i}
          className="confetti-bit"
          style={{ background: b.c, animationDelay: b.delay, ["--x" as string]: b.x, ["--y" as string]: b.y, ["--r" as string]: b.r }}
        />
      ))}
    </span>
  );
}

function StepDone({ course, plan, payment, enrollment }: { course: Course; plan: Plan; payment: Payment; enrollment: Enrollment }) {
  const router = useRouter();
  const [left, setLeft] = useState(8);
  const [stay, setStay] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => heading.current?.focus(), []);
  useEffect(() => {
    if (stay) return;
    if (left <= 0) {
      router.push("/aluno");
      return;
    }
    const t = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [left, stay, router]);

  const valid = enrollment.expiresAt ?? new Date(new Date(payment.at).getTime() + plan.months * 30 * 864e5).toISOString();

  return (
    <div className="text-center">
      <div className="relative mx-auto grid size-28 place-items-center">
        <Burst />
        <span className="success-badge grid size-28 place-items-center rounded-full bg-course text-on-course">
          <svg viewBox="0 0 24 24" className="size-14" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path className="success-check" d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
      </div>
      <h2 ref={heading} tabIndex={-1} className="mt-8 font-display text-3xl font-bold text-ink outline-none sm:text-4xl">
        Matrícula confirmada
      </h2>
      <p className="mx-auto mt-3 max-w-md text-lg text-ink-soft">
        Boas-vindas ao {courseLabel(course)}. Suas {course.subjects.length} matérias já estão liberadas na área do aluno.
      </p>

      <dl className="mx-auto mt-8 grid max-w-lg gap-px overflow-hidden rounded-2xl border border-line bg-line text-left text-sm sm:grid-cols-2">
        {[
          ["Plano", `${plan.name} · ${money(plan.monthlyCents)}/mês`],
          ["Acesso até", new Date(valid).toLocaleDateString("pt-BR")],
          ["Pagamento", payment.method === "pix" ? "Pix" : `${payment.cardLabel} · ${payment.installments}x`],
          ["Valor", money(payment.amountCents)],
        ].map(([k, v]) => (
          <div key={k} className="bg-surface px-4 py-3">
            <dt className="text-ink-soft">{k}</dt>
            <dd className="mt-0.5 font-semibold text-ink">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-9 flex flex-col items-center gap-3">
        <Button href="/aluno" size="lg">
          Ir para a área do aluno
        </Button>
        <p className="text-sm text-ink-soft" aria-live="polite">
          {stay ? (
            "Tudo certo, fique à vontade."
          ) : (
            <>
              Levando você em {left}s.{" "}
              <button type="button" onClick={() => setStay(true)} className="font-semibold text-course underline underline-offset-4">
                Ficar aqui
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------- Fluxo ---------------------------------------------- */

const titles: Record<Step, { h: string; p: string }> = {
  1: { h: "Monte a sua matrícula", p: "Escolha o curso e o plano. Dá para trocar de plano depois, pela área do aluno." },
  2: { h: "Crie o seu acesso", p: "Nome, e-mail e senha. É com eles que você entra para assistir às aulas." },
  3: { h: "Pagamento", p: "Pix libera na hora. No cartão, os planos longos parcelam sem juros." },
  4: { h: "", p: "" },
};

export function EnrollFlow({ initialCourse, initialPlan }: { initialCourse: string | null; initialPlan: string | null }) {
  const { ready, user } = useSchool();
  const [courseId, setCourseId] = useState<CourseId>(() => getCourse(initialCourse)?.id ?? "biomedicas");
  const course = getCourse(courseId)!;
  const [planId, setPlanId] = useState<Plan["id"]>(() => getSellablePlan(course, initialPlan)?.id ?? "semestral");
  // null: o curso está sob consulta (preços de exemplo). A matrícula fica na etapa 1, com o WhatsApp.
  const plan = getSellablePlan(course, planId);
  const [step, setStep] = useState<Step>(1);
  const [paid, setPaid] = useState<{ payment: Payment; enrollment: Enrollment } | null>(null);
  const top = useRef<HTMLDivElement>(null);

  // O curso que veio no link passa a ser o escolhido (menu e cor de fundo acompanham).
  useEffect(() => {
    chooseCourse(courseId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function go(s: Step) {
    setStep(s);
    requestAnimationFrame(() => {
      top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      top.current?.focus({ preventScroll: true });
    });
  }

  function pickCourse(id: CourseId) {
    setCourseId(id);
    chooseCourse(id);
    const c = getCourse(id)!;
    setPlanId(getSellablePlan(c, planId)?.id ?? planId);
  }

  const t = titles[step];
  let body: ReactNode;
  if (step === 1 || !plan) body = <StepPlan course={course} plan={plan} onCourse={pickCourse} onPlan={setPlanId} onNext={() => go(ready && user ? 3 : 2)} />;
  else if (step === 2 || (step === 3 && ready && !user)) body = <StepAccount onDone={() => go(3)} />;
  else if (step === 3)
    body = (
      <StepPayment
        course={course}
        plan={plan}
        onPaid={(payment, enrollment) => {
          setPaid({ payment, enrollment });
          go(4);
        }}
      />
    );
  else body = paid && <StepDone course={course} plan={plan} payment={paid.payment} enrollment={paid.enrollment} />;

  return (
    <div data-course={course.id} className={cn("relative min-h-[calc(100svh-var(--nav-h))]", `tex-${course.id}`)}>
      <div className="mx-auto max-w-6xl px-4 pb-24 pt-8 sm:px-6 lg:pt-12">
        <div ref={top} tabIndex={-1} className="scroll-mt-[calc(var(--nav-h)+1rem)] outline-none">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Stepper step={step} onGo={go} />
            {step < 4 && (
              <Link href={`/${course.id}#planos`} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink-soft hover:text-ink">
                <ArrowLeft className="size-4" aria-hidden /> Voltar ao curso
              </Link>
            )}
          </div>
        </div>

        {step === 4 ? (
          <div key="pronto" className="reveal-in mx-auto mt-14 max-w-2xl">
            {body}
          </div>
        ) : (
          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_22rem] lg:gap-14">
            <div key={step} className="reveal-in min-w-0">
              <h1 className="font-display text-4xl font-bold leading-tight text-ink sm:text-5xl">{t.h}</h1>
              <p className="mt-3 max-w-xl text-lg text-ink-soft">{t.p}</p>
              <div className="mt-9">{body}</div>
            </div>
            <div className="lg:sticky lg:top-[calc(var(--nav-h)+2rem)] lg:self-start">
              {plan && <Summary course={course} plan={plan} compact={step === 3} />}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
