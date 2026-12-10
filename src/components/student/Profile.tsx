"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { getPlan, money } from "@/lib/school/catalog";
import { signOutDemo } from "@/lib/school/store";
import { courses } from "@/config/courses";
import { Button } from "@/components/ui/Button";
import { useStudent } from "./useStudent";

const date = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("pt-BR") : "–");

export function Profile() {
  const router = useRouter();
  const { user, data, enrollment, course } = useStudent();
  if (!user || !course || !enrollment) return null;
  const plan = getPlan(course, enrollment.plan);
  const nameOf = (id: string) => courses.find((c) => c.id === id)?.name ?? id;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8 lg:py-12">
      <h1 className="font-display text-4xl font-bold text-ink sm:text-5xl">Perfil</h1>

      <section aria-labelledby="dados" className="mt-8 rounded-3xl border border-line bg-surface/60 p-6 sm:p-8">
        <div className="flex items-center gap-5">
          <span aria-hidden className="grid size-16 shrink-0 place-items-center rounded-full bg-course font-display text-2xl font-bold text-on-course">
            {user.nome
              .split(/\s+/)
              .filter(Boolean)
              .slice(0, 2)
              .map((p) => p[0])
              .join("")
              .toUpperCase()}
          </span>
          <div className="min-w-0">
            <h2 id="dados" className="font-display text-2xl font-bold text-ink">
              {user.nome}
            </h2>
            <p className="truncate text-ink-soft">{user.email}</p>
          </div>
        </div>
        <dl className="mt-6 grid gap-4 border-t border-line pt-6 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-ink-soft">Aluno desde</dt>
            <dd className="mt-0.5 font-semibold text-ink">{date(user.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-ink-soft">Senha</dt>
            <dd className="mt-0.5 font-semibold text-ink">
              •••••••• <Link href="/esqueci-senha" className="ml-2 font-semibold text-course underline underline-offset-4">Trocar</Link>
            </dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="plano" className={`mt-6 overflow-hidden rounded-3xl border border-course/40 p-6 sm:p-8 tex-${course.id}`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 id="plano" className="text-sm font-semibold text-course">
              Plano atual
            </h2>
            <p className="mt-1 font-display text-3xl font-bold text-ink">
              {course.name} · {plan.name}
            </p>
            <p className="mt-1 text-ink-soft">{money(plan.monthlyCents)} por mês</p>
          </div>
          <span className="rounded-full bg-course px-3 py-1 text-sm font-bold text-on-course">{enrollment.status === "ativa" ? "Ativo" : "Pendente"}</span>
        </div>
        <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-ink-soft">Início</dt>
            <dd className="mt-0.5 font-semibold text-ink">{date(enrollment.activatedAt)}</dd>
          </div>
          <div>
            <dt className="text-ink-soft">{plan.months === 1 ? "Próxima cobrança" : "Acesso até"}</dt>
            <dd className="mt-0.5 font-semibold text-ink">{date(enrollment.expiresAt)}</dd>
          </div>
          <div>
            <dt className="text-ink-soft">Inclui</dt>
            <dd className="mt-0.5 font-semibold text-ink">{plan.includes.join(", ")}</dd>
          </div>
        </dl>
        <Button href={`/matricula?curso=${course.id}&plano=anual`} variant="secondary" className="mt-6">
          Mudar de plano
        </Button>
      </section>

      <section aria-labelledby="pagamentos" className="mt-6 rounded-3xl border border-line bg-surface/60 p-6 sm:p-8">
        <h2 id="pagamentos" className="font-display text-xl font-bold text-ink">
          Histórico de pagamentos
        </h2>
        {data.payments.length === 0 ? (
          <p className="mt-4 text-ink-soft">Nenhum pagamento registrado ainda.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <caption className="sr-only">Pagamentos (simulados)</caption>
              <thead>
                <tr className="text-ink-soft">
                  <th scope="col" className="pb-2 font-semibold">Data</th>
                  <th scope="col" className="pb-2 font-semibold">Descrição</th>
                  <th scope="col" className="pb-2 font-semibold">Forma</th>
                  <th scope="col" className="pb-2 text-right font-semibold">Valor</th>
                  <th scope="col" className="pb-2 text-right font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.payments.map((p) => (
                  <tr key={p.id} className="border-t border-line">
                    <td className="py-3 pr-4 text-ink">{date(p.at)}</td>
                    <td className="py-3 pr-4 text-ink">
                      {nameOf(p.course)} · {p.plan[0].toUpperCase() + p.plan.slice(1)}
                    </td>
                    <td className="py-3 pr-4 text-ink-soft">{p.method === "pix" ? "Pix" : `${p.cardLabel} · ${p.installments}x`}</td>
                    <td className="py-3 pr-4 text-right font-semibold text-ink">{money(p.amountCents)}</td>
                    <td className="py-3 text-right">
                      <span className="rounded-full bg-course-deep px-2.5 py-1 text-xs font-semibold text-course">{p.status === "pago" ? "Pago" : "Recusado"}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-4 text-xs text-ink-soft">Pagamentos simulados da demonstração. Nada foi cobrado.</p>
      </section>

      <Button
        type="button"
        variant="ghost"
        className="mt-8"
        onClick={() => {
          signOutDemo();
          router.push("/");
        }}
      >
        <LogOut className="size-4" aria-hidden /> Sair da conta
      </Button>
    </div>
  );
}
