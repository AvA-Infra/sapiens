import type { Metadata } from "next";
import { LogOut, MonitorSmartphone, ShieldCheck } from "lucide-react";
import { PasswordForm, ProfileForm } from "@/components/aluno/ProfileForms";
import { PageTitle } from "@/components/app/ui";
import { whatsappMessages } from "@/config/brand";
import { whatsappLink } from "@/config/site";
import { signOut } from "@/lib/auth-actions";
import { fmtDate, fmtDateTime, getStudent } from "@/lib/pism/aluno";
import { timeAgo } from "@/lib/pism/device";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Perfil" };

export default async function PerfilPage() {
  const { user, turma, vencimento } = await getStudent();
  const supabase = await createClient();
  const [{ data: claims }, { data: sessoes }, { data: cfg }] = await Promise.all([
    supabase.auth.getClaims(),
    supabase.from("sessoes").select("id, dispositivo, ip_aprox, criado_em, ultimo_acesso_em, encerrado_em, motivo_encerramento, troca").eq("user_id", user.id).order("criado_em", { ascending: false }).limit(8),
    supabase.from("pism_config").select("limite_trocas_semana").eq("id", 1).maybeSingle(),
  ]);
  const atual = claims?.claims?.session_id as string | undefined;
  const semana = Date.now() - 7 * 86_400_000;
  const trocas = (sessoes ?? []).filter((s) => s.troca && new Date(s.criado_em).getTime() > semana).length;
  const h2 = "font-display text-xl font-bold text-navy-900";

  return (
    <>
      <PageTitle title="Perfil" />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card space-y-3 p-5 sm:p-6" aria-labelledby="dados">
          <h2 id="dados" className={h2}>
            Seus dados
          </h2>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-ink">
            <dt className="text-ink-soft">Nome</dt>
            <dd className="font-semibold">{user.nome}</dd>
            <dt className="text-ink-soft">E-mail</dt>
            <dd className="break-all font-semibold">{user.email}</dd>
            <dt className="text-ink-soft">Turma</dt>
            <dd className="font-semibold">{turma?.nome ?? "—"}</dd>
            <dt className="text-ink-soft">Acesso até</dt>
            <dd className="font-semibold">{vencimento ? fmtDate(`${vencimento}T12:00:00-03:00`, { day: "2-digit", month: "long", year: "numeric" }) : "—"}</dd>
          </dl>
          <p className="text-sm text-ink-soft">
            Nome ou e-mail errado?{" "}
            <a href={whatsappLink(whatsappMessages.default)} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline">
              Fale com a escola
            </a>
            .
          </p>
          <div className="border-t border-line pt-4">
            <ProfileForm apelido={user.apelido ?? ""} whatsapp={user.whatsapp ?? ""} />
          </div>
        </section>

        <div className="space-y-6">
          <section className="card p-5 sm:p-6" aria-labelledby="aparelhos">
            <h2 id="aparelhos" className={`${h2} flex items-center gap-2`}>
              <MonitorSmartphone className="size-5 text-primary" aria-hidden /> Aparelhos
            </h2>
            <p className="mt-1 text-sm text-ink-soft">
              A conta funciona em um aparelho por vez. Trocas nesta semana: <strong className="text-ink">{trocas} de {cfg?.limite_trocas_semana ?? 3}</strong>.
            </p>
            <ul className="mt-4 divide-y divide-line">
              {(sessoes ?? []).map((s) => (
                <li key={s.id} className="flex items-start justify-between gap-3 py-2.5 text-sm">
                  <span>
                    <span className="block font-semibold text-ink">
                      {s.dispositivo}
                      {s.id === atual ? <span className="ml-2 rounded-md bg-emerald-100 px-1.5 py-0.5 text-xs text-emerald-900">Este aparelho</span> : null}
                    </span>
                    <span className="text-ink-soft">
                      Entrou {fmtDateTime(s.criado_em)}
                      {s.encerrado_em ? ` · saiu (${s.motivo_encerramento ?? "encerrada"})` : ` · ativo ${timeAgo(s.ultimo_acesso_em)}`}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-ink-soft">
              Não reconhece algum aparelho? Troque a senha abaixo e{" "}
              <a href={whatsappLink(whatsappMessages.dispositivos(user.nome))} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline">
                avise a escola
              </a>
              .
            </p>
          </section>

          <section className="card p-5 sm:p-6" aria-labelledby="senha">
            <h2 id="senha" className={`${h2} flex items-center gap-2`}>
              <ShieldCheck className="size-5 text-primary" aria-hidden /> Senha
            </h2>
            <div className="mt-4">
              <PasswordForm />
            </div>
          </section>

          <section className="card p-5 sm:p-6" aria-labelledby="privacidade">
            <h2 id="privacidade" className={h2}>
              Seus dados e a LGPD
            </h2>
            <p className="mt-2 text-sm text-ink-soft">
              Você pode pedir uma cópia, a correção ou a exclusão dos seus dados a qualquer momento. Veja a{" "}
              <a href="/privacidade" className="font-semibold text-brand underline">
                política de privacidade
              </a>
              .
            </p>
            <form action={signOut} className="mt-4">
              <button type="submit" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-4 font-semibold hover:bg-tint">
                <LogOut className="size-4" aria-hidden /> Sair da conta
              </button>
            </form>
          </section>
        </div>
      </div>
    </>
  );
}
