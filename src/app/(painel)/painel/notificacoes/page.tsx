import type { Metadata } from "next";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { EmptyState, PageTitle } from "@/components/app/ui";
import { requireStaff } from "@/lib/auth";
import { fmtDateTime } from "@/lib/pism/aluno";
import { markAllRead } from "@/lib/pism/perfil-actions";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Notificações" };

export default async function NotificacoesPage() {
  const user = await requireStaff();
  const supabase = await createClient();
  const { data } = await supabase.from("notificacoes").select("id, titulo, corpo, link, lida_em, criado_em").eq("user_id", user.id).order("criado_em", { ascending: false }).limit(60);
  const unread = (data ?? []).filter((n) => !n.lida_em).length;
  return (
    <>
      <PageTitle
        title="Notificações"
        lead={unread ? `${unread} ${unread === 1 ? "nova" : "novas"}` : "Tudo lido."}
        actions={
          unread ? (
            <form action={markAllRead}>
              <button type="submit" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-4 font-semibold hover:bg-tint">
                <CheckCheck className="size-4" aria-hidden /> Marcar todas como lidas
              </button>
            </form>
          ) : null
        }
      />
      {data?.length ? (
        <ul className="max-w-3xl divide-y divide-line rounded-card border border-line">
          {data.map((n) => {
            const body = (
              <>
                <span className={cn("mt-2 size-2 shrink-0 rounded-full", n.lida_em ? "bg-transparent" : "bg-primary")} aria-label={n.lida_em ? undefined : "Nova"} />
                <span className="min-w-0 flex-1">
                  <span className={cn("block text-ink", !n.lida_em && "font-semibold")}>{n.titulo}</span>
                  {n.corpo ? <span className="block text-sm text-ink-soft">{n.corpo}</span> : null}
                  <span className="text-xs text-ink-soft">{fmtDateTime(n.criado_em)}</span>
                </span>
              </>
            );
            return (
              <li key={n.id}>
                {n.link ? (
                  <Link href={n.link} className="flex gap-3 px-4 py-3 hover:bg-tint">
                    {body}
                  </Link>
                ) : (
                  <div className="flex gap-3 px-4 py-3">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState icon={Bell} title="Nenhuma notificação" text="Dúvidas novas dos alunos e simulados para corrigir aparecem aqui." />
      )}
    </>
  );
}
