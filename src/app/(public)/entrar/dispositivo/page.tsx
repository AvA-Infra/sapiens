import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { MonitorSmartphone } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/Button";
import { whatsappMessages } from "@/config/brand";
import { whatsappLink } from "@/config/site";
import { cancelDeviceSwitch, confirmDeviceSwitch } from "@/lib/auth-actions";
import { getCurrentUser } from "@/lib/auth";
import { timeAgo } from "@/lib/pism/device";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Conta aberta em outro aparelho", robots: { index: false } };

async function Conflict() {
  const user = await getCurrentUser();
  if (!user) redirect("/entrar");
  const supabase = await createClient();
  const { data } = await supabase.rpc("pism_sessao_concorrente");
  const other = data as { dispositivo: string | null; ultimo_acesso_em: string | null } | null;
  if (!other) redirect("/aluno");
  const { data: cfg } = await supabase.from("pism_config").select("limite_trocas_semana").eq("id", 1).maybeSingle();

  return (
    <div className="grid gap-6">
      <div className="card flex items-start gap-4 p-5">
        <MonitorSmartphone className="mt-0.5 size-7 shrink-0 text-primary" aria-hidden />
        <p className="text-ink">
          <strong className="block text-navy-900">{other.dispositivo ?? "Outro aparelho"}</strong>
          <span className="text-ink-soft">Último uso {timeAgo(other.ultimo_acesso_em)}</span>
        </p>
      </div>
      <p className="text-ink-soft">
        Cada conta funciona em um aparelho por vez. Se continuar aqui, o outro aparelho sai da conta. Você pode trocar de aparelho até{" "}
        <strong className="text-ink">{cfg?.limite_trocas_semana ?? 3} vezes por semana</strong>.
      </p>
      <form action={confirmDeviceSwitch}>
        <Button type="submit" size="lg" className="w-full">
          Continuar neste aparelho
        </Button>
      </form>
      <form action={cancelDeviceSwitch}>
        <Button type="submit" size="lg" variant="secondary" className="w-full">
          Cancelar
        </Button>
      </form>
      <p className="text-sm text-ink-soft">
        Não reconhece esse aparelho?{" "}
        <a href={whatsappLink(whatsappMessages.dispositivos(user.nome))} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline underline-offset-2">
          Avise a escola
        </a>{" "}
        e troque a sua senha.
      </p>
    </div>
  );
}

export default function DispositivoPage() {
  return (
    <AuthShell title="Sua conta está aberta em outro aparelho">
      <Suspense fallback={<div className="skeleton h-72" aria-label="Carregando" />}>
        <Conflict />
      </Suspense>
    </AuthShell>
  );
}
