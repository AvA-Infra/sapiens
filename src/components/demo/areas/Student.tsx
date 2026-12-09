"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CirclePlay, FileText, Lock, QrCode, Sparkles } from "lucide-react";
import { KindBadge } from "@/components/courses/CourseCard";
import { Button } from "@/components/ui/Button";
import { demoSignInAsDemo } from "@/lib/demo/account";
import { dateBR, dateTimeBR, methodLabel } from "@/lib/demo/format";
import { currentAccount, enrolledSlugs, firstName, ordersOf, useDemoState, type CheckoutCourse } from "@/lib/demo/store";
import { formatBRL, installmentLabel } from "@/lib/money";
import { Loading, PageTitle, StatusPill } from "./common";

function SignInPrompt() {
  const [busy, setBusy] = useState(false);
  return (
    <div className="card mx-auto max-w-xl p-6 text-center sm:p-8">
      <h1 className="text-2xl font-bold text-navy-900">Entre para ver sua área</h1>
      <p className="mt-2 text-ink-soft">Os cursos e pagamentos aparecem aqui depois do login.</p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Button
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await demoSignInAsDemo();
            setBusy(false);
          }}
        >
          <Sparkles className="size-4" aria-hidden /> Entrar com conta de demonstração
        </Button>
        <Button href="/cursos" variant="secondary">
          Ver cursos
        </Button>
      </div>
    </div>
  );
}

function useStudent() {
  const s = useDemoState();
  const user = currentAccount(s);
  return { ready: s !== null, s, user, orders: ordersOf(s, user?.id), owned: enrolledSlugs(s, user?.id) };
}

export function StudentHome({ courses }: { courses: CheckoutCourse[] }) {
  const { ready, user, orders, owned } = useStudent();
  if (!ready) return <Loading />;
  if (!user) return <SignInPrompt />;

  const mine = courses.filter((c) => owned.has(c.slug));
  const others = courses.filter((c) => !owned.has(c.slug));
  const pending = orders.filter((o) => o.status === "pendente");

  return (
    <>
      <PageTitle eyebrow="Área do aluno" title={`Olá, ${firstName(user.nome)}!`} intro="Seus cursos, aulas e materiais ficam aqui." />

      {pending.map((o) => (
        <div key={o.id} role="status" className="mb-6 flex flex-col gap-3 rounded-card border border-amber-300 bg-amber-50 p-4 text-amber-900 sm:flex-row sm:items-center sm:justify-between dark:border-amber-400/40 dark:bg-amber-950/40 dark:text-amber-200">
          <p className="flex items-start gap-2">
            <QrCode className="mt-0.5 size-5 shrink-0" aria-hidden />
            <span>
              <strong>{o.method === "pix" ? "Pix" : "Boleto"} aguardando pagamento</strong> para {o.course.title}. A matrícula é liberada assim que o pagamento cair.
            </span>
          </p>
          <Button href={`/checkout/${o.course.slug}?pedido=${o.id}`} size="sm" variant="secondary" className="shrink-0">
            Ver {o.method === "pix" ? "QR Code" : "boleto"}
          </Button>
        </div>
      ))}

      <section aria-labelledby="meus-cursos">
        <h2 id="meus-cursos" className="text-xl font-bold text-navy-900">Meus cursos</h2>
        {mine.length === 0 ? (
          <p className="mt-3 rounded-card border border-dashed border-line-strong p-6 text-ink-soft">
            Você ainda não tem cursos. Escolha um abaixo para começar.
          </p>
        ) : (
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {mine.map((c) => (
              <li key={c.slug} className="card flex flex-col p-6">
                <div className="flex items-center justify-between gap-3">
                  <KindBadge kind={c.kind} />
                  <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">Liberado</span>
                </div>
                <h3 className="mt-3 text-xl font-bold text-navy-900">{c.title}</h3>
                {c.accessMonths && <p className="mt-1 text-sm text-ink-soft">Acesso por {c.accessMonths} meses</p>}
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-soft" aria-hidden>
                  <div className="h-full w-[4%] rounded-full bg-primary" />
                </div>
                <p className="mt-1.5 text-xs text-ink-soft">Você está começando</p>
                <Button href={`/demo/aluno/curso/${c.slug}`} className="group mt-5 self-start">
                  Acessar curso <ArrowRight className="nudge size-4" aria-hidden />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {others.length > 0 && (
        <section aria-labelledby="outros" className="mt-12">
          <h2 id="outros" className="text-xl font-bold text-navy-900">Outros cursos</h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {others.map((c) => (
              <li key={c.slug} className="flex flex-col rounded-card border border-line bg-soft p-6">
                <div className="flex items-center justify-between gap-3">
                  <KindBadge kind={c.kind} />
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-ink-soft">
                    <Lock className="size-4" aria-hidden /> Bloqueado
                  </span>
                </div>
                <h3 className="mt-3 text-xl font-bold text-navy-900">{c.title}</h3>
                <p className="mt-1 text-sm text-ink-soft">
                  {formatBRL(c.priceCents)} à vista{c.maxInstallments > 1 ? ` ou ${installmentLabel(c.priceCents, c.maxInstallments)}` : ""}
                </p>
                <Button href={`/checkout/${c.slug}`} className="mt-5 self-start">
                  Comprar
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

export function StudentPayments() {
  const { ready, user, orders } = useStudent();
  if (!ready) return <Loading />;
  if (!user) return <SignInPrompt />;
  return (
    <>
      <PageTitle eyebrow="Área do aluno" title="Pagamentos" intro="Todos os seus pedidos, com status, forma de pagamento e valor." />
      {orders.length === 0 ? (
        <p className="rounded-card border border-dashed border-line-strong p-6 text-ink-soft">
          Nenhum pagamento ainda. <Link href="/cursos" className="font-semibold text-brand underline underline-offset-2">Ver cursos</Link>
        </p>
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => (
            <li key={o.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-navy-900">{o.course.title}</p>
                  <p className="mt-0.5 text-sm text-ink-soft">
                    Pedido {o.id} · {dateTimeBR(o.createdAt)}
                  </p>
                </div>
                <StatusPill status={o.status} />
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                <div>
                  <dt className="text-ink-soft">Forma</dt>
                  <dd className="font-semibold text-navy-900">{methodLabel[o.method]}</dd>
                </div>
                <div>
                  <dt className="text-ink-soft">Parcelas</dt>
                  <dd className="font-semibold text-navy-900">{o.method === "cartao" ? installmentLabel(o.totalCents, o.installments) : "À vista"}</dd>
                </div>
                <div>
                  <dt className="text-ink-soft">Valor</dt>
                  <dd className="font-semibold text-navy-900">{formatBRL(o.totalCents)}</dd>
                </div>
                <div>
                  <dt className="text-ink-soft">{o.status === "pago" ? "Pago em" : o.status === "pendente" ? "Vence em" : "Situação"}</dt>
                  <dd className="font-semibold text-navy-900">
                    {o.status === "pago" ? dateBR(o.paidAt) : o.status === "pendente" ? dateTimeBR(o.expiresAt) : o.status === "recusado" ? "Não cobrado" : "Expirou"}
                  </dd>
                </div>
              </dl>
              {o.status === "pendente" && (
                <Button href={`/checkout/${o.course.slug}?pedido=${o.id}`} size="sm" variant="secondary" className="mt-4">
                  Ver {o.method === "pix" ? "QR Code" : "boleto"}
                </Button>
              )}
              {(o.status === "recusado" || o.status === "expirado") && (
                <Button href={`/checkout/${o.course.slug}`} size="sm" variant="secondary" className="mt-4">
                  Comprar de novo
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function StudentCourse({ course }: { course: CheckoutCourse }) {
  const { ready, user, owned } = useStudent();
  if (!ready) return <Loading />;
  if (!user) return <SignInPrompt />;
  if (!owned.has(course.slug)) {
    return (
      <div className="card mx-auto max-w-xl p-6 text-center sm:p-8">
        <Lock className="mx-auto size-8 text-ink-soft" aria-hidden />
        <h1 className="mt-3 text-2xl font-bold text-navy-900">Curso bloqueado</h1>
        <p className="mt-2 text-ink-soft">{course.title} ainda não faz parte dos seus cursos.</p>
        <Button href={`/checkout/${course.slug}`} className="mt-6">
          Comprar este curso
        </Button>
      </div>
    );
  }
  const modules = [1, 2, 3];
  return (
    <>
      <Link href="/demo/aluno" className="text-sm font-semibold text-brand hover:text-navy-900">
        ← Meus cursos
      </Link>
      <div className="mt-3">
        <PageTitle title={course.title} intro={course.schedule ?? undefined} />
      </div>
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="grid aspect-video place-items-center rounded-card bg-navy-900 text-white">
            <div className="text-center">
              <CirclePlay className="mx-auto size-14 text-highlight" aria-hidden />
              <p className="mt-3 font-semibold">Aula 1 · [PREENCHER título da aula]</p>
              <p className="mt-1 text-sm text-white/70">O vídeo da aula aparece aqui</p>
            </div>
          </div>
        </div>
        <div className="lg:col-span-4">
          <h2 className="text-lg font-bold text-navy-900">Conteúdo do curso</h2>
          <ol className="mt-3 space-y-3">
            {modules.map((m) => (
              <li key={m} className="rounded-card border border-line p-4">
                <p className="font-semibold text-navy-900">Módulo {m} · [PREENCHER nome do módulo]</p>
                <ul className="mt-2 space-y-1.5 text-sm text-ink-soft">
                  <li className="flex items-center gap-2">
                    <CirclePlay className="size-4 text-brand" aria-hidden /> [PREENCHER aula]
                  </li>
                  <li className="flex items-center gap-2">
                    <FileText className="size-4 text-brand" aria-hidden /> [PREENCHER material em PDF]
                  </li>
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </>
  );
}
