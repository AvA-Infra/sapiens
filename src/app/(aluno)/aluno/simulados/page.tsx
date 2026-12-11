import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardCheck } from "lucide-react";
import { EmptyState, ExampleTag, PageTitle } from "@/components/app/ui";
import { pismModules } from "@/config/content";
import { fmtDateTime, getStudent } from "@/lib/pism/aluno";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Simulados" };

const fmtNota = (n: number | null, max: number | null) => (n == null ? "—" : `${String(Math.round(n * 10) / 10).replace(".", ",")}${max ? ` / ${String(max).replace(".", ",")}` : ""}`);

type Kind = "aberto" | "proximo" | "historico";
type Simulado = { id: string; titulo: string; modulo: number; duracao_min: number; abre_em: string; fecha_em: string; is_demo: boolean | null };
type Tentativa = { status: string; nota: number | null; nota_max: number | null };

function Card({ s, kind, t }: { s: Simulado; kind: Kind; t: Tentativa | undefined }) {
  return (
    <li>
      <Link href={t && t.status !== "em_andamento" ? `/aluno/simulados/${s.id}/resultado` : `/aluno/simulados/${s.id}`} className="card flex h-full flex-col gap-2 p-5 hover:border-primary">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="rounded-md bg-tint px-2 py-0.5 text-brand">{pismModules.find((m) => m.n === s.modulo)?.name}</span>
          {s.is_demo ? <ExampleTag /> : null}
          {t?.status === "em_andamento" ? <span className="rounded-md bg-amber-100 px-2 py-0.5 text-amber-900">Em andamento</span> : null}
          {t?.status === "enviado" ? <span className="rounded-md bg-soft px-2 py-0.5 text-ink-soft">Aguardando correção</span> : null}
          {t?.status === "corrigido" ? <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-emerald-900">Corrigido</span> : null}
        </div>
        <p className="font-display text-lg font-bold text-navy-900">{s.titulo}</p>
        <p className="text-sm text-ink-soft">
          {kind === "proximo" ? `Abre ${fmtDateTime(s.abre_em)}` : kind === "aberto" ? `Fecha ${fmtDateTime(s.fecha_em)}` : `Fechou ${fmtDateTime(s.fecha_em)}`} · {s.duracao_min} min
        </p>
        {t && t.status !== "em_andamento" ? (
          <p className="mt-auto pt-2 font-display text-2xl font-bold text-primary">
            {fmtNota(t.nota, t.nota_max)} <span className="text-sm font-semibold text-ink-soft">pontos</span>
          </p>
        ) : kind === "historico" ? (
          <p className="mt-auto pt-2 text-sm font-semibold text-ink-soft">Você não fez este simulado.</p>
        ) : null}
      </Link>
    </li>
  );
}

function Section({ title, items, kind, tent }: { title: string; items: Simulado[]; kind: Kind; tent: Map<string, Tentativa> }) {
  if (!items.length) return null;
  return (
    <section aria-label={title} className="mb-10">
      <h2 className="mb-3 font-display text-xl font-bold text-navy-900">{title}</h2>
      <ul className={cn("grid gap-3", "sm:grid-cols-2 xl:grid-cols-3")}>
        {items.map((s) => (
          <Card key={s.id} s={s} kind={kind} t={tent.get(s.id)} />
        ))}
      </ul>
    </section>
  );
}


export default async function SimuladosPage() {
  const { user } = await getStudent();
  const supabase = await createClient();
  const [{ data: sims }, { data: tents }] = await Promise.all([
    supabase.from("simulados").select("id, titulo, descricao, modulo, duracao_min, abre_em, fecha_em, is_demo").eq("publicado", true).order("abre_em", { ascending: false }),
    supabase.from("simulado_tentativas").select("simulado_id, status, nota, nota_max, enviado_em").eq("user_id", user.id),
  ]);
  const tent = new Map((tents ?? []).map((t) => [t.simulado_id, t]));
  const now = Date.now();
  const lista = sims ?? [];
  const abertos = lista.filter((s) => new Date(s.abre_em).getTime() <= now && new Date(s.fecha_em).getTime() > now && !["enviado", "corrigido"].includes(tent.get(s.id)?.status ?? ""));
  const proximos = lista.filter((s) => new Date(s.abre_em).getTime() > now).reverse();
  const historico = lista.filter((s) => !abertos.includes(s) && !proximos.includes(s));

  return (
    <>
      <PageTitle title="Simulados" lead="No formato do PISM, com tempo de prova. As objetivas são corrigidas na hora; as discursivas, pelo professor." />
      {lista.length === 0 ? (
        <EmptyState icon={ClipboardCheck} title="Nenhum simulado ainda" text="Quando a escola publicar um simulado para a sua turma, ele aparece aqui." />
      ) : (
        <>
          <Section title="Abertos agora" items={abertos} kind="aberto" tent={tent} />
          <Section title="Próximos" items={proximos} kind="proximo" tent={tent} />
          <Section title="Histórico" items={historico} kind="historico" tent={tent} />
        </>
      )}
    </>
  );
}
