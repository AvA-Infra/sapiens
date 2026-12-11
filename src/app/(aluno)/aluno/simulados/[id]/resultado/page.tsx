import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CheckCircle2, Clock3, Lock, MessageSquareText, Trophy, XCircle } from "lucide-react";
import { PageTitle, Stat } from "@/components/app/ui";
import { MathText } from "@/components/app/MathText";
import { fmtDateTime, getStudent } from "@/lib/pism/aluno";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Resultado do simulado" };

type Item = {
  questao_id: string;
  ordem: number;
  disciplina_id: string;
  tipo: "objetiva" | "discursiva";
  enunciado: string;
  alternativas: { id: string; texto: string }[];
  gabarito: string | null;
  resolucao: string | null;
  resolucao_video_url: string | null;
  resposta: string | null;
  foto_path: string | null;
  correta: boolean | null;
  pontos: number | null;
  pontos_max: number;
  comentario: string | null;
};
type Result = {
  tentativa: { id: string; status: string; nota: number | null; nota_max: number | null; enviado_em: string };
  itens: Item[];
  media: number | null;
  posicao: number;
  participantes: number;
  liberado: boolean;
  fecha_em: string;
  titulo: string;
  ranking: boolean;
};

const n = (v: number | null | undefined) => (v == null ? "—" : String(Math.round(Number(v) * 10) / 10).replace(".", ","));

export default async function ResultadoPage({ params }: PageProps<"/aluno/simulados/[id]/resultado">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { user } = await getStudent();
  const supabase = await createClient();
  const { data: t } = await supabase.from("simulado_tentativas").select("id, status").eq("simulado_id", id).eq("user_id", user.id).maybeSingle();
  if (!t) redirect(`/aluno/simulados/${id}`);
  if (t.status === "em_andamento") redirect(`/aluno/simulados/${id}/prova`);

  const [{ data: raw }, { data: disc }] = await Promise.all([
    supabase.rpc("pism_resultado_simulado", { p_tentativa: t.id }),
    supabase.from("disciplinas").select("id, nome, cor"),
  ]);
  const r = raw as Result | null;
  if (!r) notFound();
  const { data: ranking } = r.ranking ? await supabase.rpc("pism_ranking_simulado", { p_simulado: id }) : { data: null };
  const discMap = new Map((disc ?? []).map((d) => [d.id, d]));
  const fotos = r.itens.filter((i) => i.foto_path).map((i) => i.foto_path!);
  const signed = fotos.length ? ((await supabase.storage.from("pism-respostas").createSignedUrls(fotos, 3600)).data ?? []) : [];
  const fotoUrl = new Map(signed.map((s) => [s.path, s.signedUrl]));

  const pendentesDisc = r.itens.filter((i) => i.tipo === "discursiva" && i.pontos == null && (i.resposta || i.foto_path)).length;
  const pct = r.tentativa.nota != null && r.tentativa.nota_max ? Math.round((Number(r.tentativa.nota) / Number(r.tentativa.nota_max)) * 100) : null;

  // Acerto por disciplina (só depois de liberado).
  const porDisc = new Map<string, { pts: number; max: number }>();
  if (r.liberado)
    for (const i of r.itens) {
      const cur = porDisc.get(i.disciplina_id) ?? { pts: 0, max: 0 };
      cur.pts += Number(i.pontos ?? 0);
      cur.max += Number(i.pontos_max);
      porDisc.set(i.disciplina_id, cur);
    }

  return (
    <>
      <PageTitle back={{ href: "/aluno/simulados", label: "Simulados" }} title={r.titulo} lead={`Entregue ${fmtDateTime(r.tentativa.enviado_em)}`} />

      <section aria-label="Sua nota" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat tone="primary" value={`${n(r.tentativa.nota)}`} label={`de ${n(r.tentativa.nota_max)} pontos`} hint={pct != null ? `${pct}% de aproveitamento` : undefined} />
        <Stat value={r.participantes ? `${r.posicao}º` : "—"} label={`de ${r.participantes} na turma`} />
        <Stat value={n(r.media)} label="média da turma" />
        <Stat value={r.tentativa.status === "corrigido" ? "Final" : "Parcial"} label={pendentesDisc ? `${pendentesDisc} discursiva(s) em correção` : "nota"} />
      </section>

      {pendentesDisc ? (
        <p className="mt-4 flex items-center gap-2 rounded-2xl bg-tint p-4 text-navy-900">
          <Clock3 className="size-5 shrink-0 text-primary" aria-hidden /> As discursivas ainda estão com o professor. Sua nota sobe quando ele corrigir, e você recebe uma notificação.
        </p>
      ) : null}

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <section aria-labelledby="questoes">
          <h2 id="questoes" className="mb-3 font-display text-xl font-bold text-navy-900">
            Questão por questão
          </h2>
          {!r.liberado ? (
            <div className="flex items-start gap-3 rounded-2xl border border-dashed border-line-strong p-5">
              <Lock className="mt-0.5 size-5 shrink-0 text-ink-soft" aria-hidden />
              <p className="text-ink">
                O gabarito e a correção de cada questão saem quando o simulado fechar para toda a turma, em <strong>{fmtDateTime(r.fecha_em)}</strong>.
              </p>
            </div>
          ) : (
            <ol className="space-y-4">
              {r.itens.map((i, k) => {
                const d = discMap.get(i.disciplina_id);
                return (
                  <li key={i.questao_id} className="card p-5">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                      <span className="num rounded-md bg-navy-900 px-2 py-0.5 text-paper dark:bg-primary">{k + 1}</span>
                      {d ? <span style={{ color: d.cor }}>{d.nome}</span> : null}
                      <span className="ml-auto inline-flex items-center gap-1.5">
                        {i.correta === true ? (
                          <CheckCircle2 className="size-5 text-emerald-600" aria-label="Certa" />
                        ) : i.correta === false && i.tipo === "objetiva" ? (
                          <XCircle className="size-5 text-red-600" aria-label="Errada" />
                        ) : null}
                        <span className="num">
                          {n(i.pontos)} / {n(i.pontos_max)}
                        </span>
                      </span>
                    </div>
                    <MathText text={i.enunciado} className="mt-3 text-ink" />
                    {i.tipo === "objetiva" ? (
                      <ul className="mt-3 space-y-1.5">
                        {i.alternativas.map((a) => (
                          <li
                            key={a.id}
                            className={cn(
                              "flex gap-2 rounded-lg px-3 py-2 text-sm",
                              a.id === i.gabarito ? "bg-emerald-50 font-semibold text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100" : a.id === i.resposta ? "bg-red-50 text-red-900 dark:bg-red-950/40 dark:text-red-100" : "text-ink-soft",
                            )}
                          >
                            <span className="font-bold uppercase">{a.id})</span> <MathText text={a.texto} as="span" />
                            {a.id === i.resposta ? <span className="ml-auto text-xs font-bold">sua</span> : null}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="mt-3 space-y-2">
                        {i.resposta ? <p className="whitespace-pre-wrap rounded-lg bg-soft p-3 text-sm text-ink">{i.resposta}</p> : null}
                        {i.foto_path && fotoUrl.get(i.foto_path) ? (
                          // eslint-disable-next-line @next/next/no-img-element -- URL assinada do Storage
                          <img src={fotoUrl.get(i.foto_path) ?? undefined} alt="Foto da sua resolução" className="max-h-72 rounded-lg border border-line" />
                        ) : null}
                        {!i.resposta && !i.foto_path ? <p className="text-sm text-ink-soft">Em branco.</p> : null}
                      </div>
                    )}
                    {i.comentario ? (
                      <p className="mt-3 flex gap-2 rounded-lg bg-tint p-3 text-sm text-navy-900">
                        <MessageSquareText className="size-4 shrink-0 text-primary" aria-hidden /> {i.comentario}
                      </p>
                    ) : null}
                    {i.resolucao ? (
                      <details className="mt-3">
                        <summary className="cursor-pointer text-sm font-semibold text-brand">Ver resolução</summary>
                        <MathText text={i.resolucao} className="mt-2 rounded-lg bg-soft p-3 text-sm text-ink" />
                      </details>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        <aside className="space-y-8">
          {porDisc.size ? (
            <section aria-labelledby="por-disciplina">
              <h2 id="por-disciplina" className="mb-3 font-display text-xl font-bold text-navy-900">
                Por disciplina
              </h2>
              <ul className="space-y-3">
                {[...porDisc].map(([did, v]) => {
                  const d = discMap.get(did);
                  const p = v.max ? Math.round((v.pts / v.max) * 100) : 0;
                  return (
                    <li key={did}>
                      <div className="flex justify-between text-sm font-semibold">
                        <span>{d?.nome ?? "Outra"}</span>
                        <span className="num">{p}%</span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-line" aria-hidden>
                        <div className="h-full rounded-full" style={{ width: `${p}%`, background: d?.cor ?? "var(--primary)" }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}

          {ranking && (ranking as unknown[]).length ? (
            <section aria-labelledby="ranking">
              <h2 id="ranking" className="mb-3 flex items-center gap-2 font-display text-xl font-bold text-navy-900">
                <Trophy className="size-5 text-amber-500" aria-hidden /> Ranking da turma
              </h2>
              <ol className="divide-y divide-line rounded-2xl border border-line">
                {(ranking as { posicao: number; nome: string; nota: number; eu: boolean }[]).slice(0, 20).map((x, k) => (
                  <li key={k} className={cn("flex items-center gap-3 px-4 py-2.5", x.eu && "bg-tint font-bold")}>
                    <span className="num w-8 text-ink-soft">{x.posicao}º</span>
                    <span className="min-w-0 flex-1 truncate">{x.eu ? `${x.nome} (você)` : x.nome}</span>
                    <span className="num">{n(x.nota)}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-2 text-xs text-ink-soft">
                Aparece o primeiro nome ou o apelido. Mude o seu em{" "}
                <Link href="/aluno/perfil" className="underline">
                  Perfil
                </Link>
                .
              </p>
            </section>
          ) : null}
        </aside>
      </div>
    </>
  );
}
