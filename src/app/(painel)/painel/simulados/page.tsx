import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardCheck, Plus } from "lucide-react";
import { EmptyState, ExampleTag, PageTitle } from "@/components/app/ui";
import { Button } from "@/components/ui/Button";
import { requireStaff } from "@/lib/auth";
import { fmtDateTime } from "@/lib/pism/aluno";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Simulados" };

export default async function PainelSimulados() {
  await requireStaff();
  const supabase = await createClient();
  const { data: sims } = await supabase.from("simulados").select("id, titulo, modulo, abre_em, fecha_em, publicado, is_demo, simulado_tentativas(count)").order("abre_em", { ascending: false }).limit(100);
  const now = new Date().toISOString();
  return (
    <>
      <PageTitle title="Simulados" actions={<Button href="/painel/simulados/novo"><Plus className="size-5" aria-hidden /> Novo simulado</Button>} />
      {sims?.length ? (
        <ul className="card divide-y divide-line">
          {sims.map((s) => {
            const st = !s.publicado ? "rascunho" : now < s.abre_em ? "agendado" : now < s.fecha_em ? "aberto" : "encerrado";
            const n = (s.simulado_tentativas as unknown as { count: number }[])[0]?.count ?? 0;
            return (
              <li key={s.id}>
                <Link href={`/painel/simulados/${s.id}`} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 hover:bg-soft">
                  <span>
                    <span className="font-semibold text-ink">{s.titulo}</span> {s.is_demo ? <ExampleTag /> : null}
                    <span className="block text-sm text-ink-soft">
                      Módulo {s.modulo} · {fmtDateTime(s.abre_em)} → {fmtDateTime(s.fecha_em)} · {n} tentativa(s)
                    </span>
                  </span>
                  <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${st === "aberto" ? "bg-emerald-100 text-emerald-900" : st === "agendado" ? "bg-tint text-brand" : "bg-line text-ink"}`}>{st}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState icon={ClipboardCheck} title="Nenhum simulado" text="Monte o primeiro com questões do banco ou exclusivas." />
      )}
    </>
  );
}
