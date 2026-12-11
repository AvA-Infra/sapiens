import type { Metadata } from "next";
import { Trash2 } from "lucide-react";
import { PageTitle } from "@/components/app/ui";
import { ActionButton } from "@/components/painel/forms";
import { deleteLive } from "@/lib/pism/prof-actions";
import { LiveForm, RecordingForm } from "@/components/painel/ContentForms";
import { requireStaff } from "@/lib/auth";
import { fmtDateTime, liveStatus } from "@/lib/pism/aluno";
import { assuntosDe, editableDisciplinas, staffTurmas, toLocalInput } from "@/lib/pism/painel";
import { zoomEnabled } from "@/lib/pism/zoom";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Lives" };

export default async function PainelLives() {
  const user = await requireStaff();
  const admin = createAdminClient();
  const isAdmin = user.role === "admin";
  const [turmas, disc, { data: allDisc }, profs] = await Promise.all([
    staffTurmas(user),
    editableDisciplinas(user),
    admin.from("disciplinas").select("id, nome").order("ordem"),
    isAdmin ? admin.from("profiles").select("id, nome").in("role", ["professor", "admin"]).order("nome") : Promise.resolve({ data: null }),
  ]);
  let q = admin.from("lives").select("*, live_turmas(turma_id)").order("inicio", { ascending: false }).limit(60);
  if (!isAdmin) q = q.or(`professor_id.eq.${user.id},criado_por.eq.${user.id}`);
  const [{ data: lives }, assuntos] = await Promise.all([q, assuntosDe(disc.map((d) => d.id))]);
  const now = Date.now();
  const futuras = (lives ?? []).filter((l) => liveStatus(l, now) !== "encerrada").reverse();
  const passadas = (lives ?? []).filter((l) => liveStatus(l, now) === "encerrada");
  const profOpts = profs.data?.map((p) => ({ id: p.id, nome: p.nome ?? "—" })) ?? null;
  const h2 = "mb-4 font-display text-xl font-bold text-navy-900";

  return (
    <>
      <PageTitle title="Lives" lead={zoomEnabled() ? "Zoom integrado: o aluno assiste dentro da plataforma." : "Sem credenciais do Zoom SDK: o aluno entra pelo link do Zoom (abre o app). Veja docs/PLANO-PISM.md."} />
      <section className="card mb-10 p-5 sm:p-7" aria-labelledby="nova">
        <h2 id="nova" className={h2}>Agendar live</h2>
        <LiveForm turmas={turmas} disciplinas={allDisc ?? []} profs={profOpts} v={{ professor_id: user.id }} />
      </section>

      <section aria-labelledby="prox" className="mb-10">
        <h2 id="prox" className={h2}>Próximas</h2>
        <ul className="space-y-3">
          {futuras.map((l) => (
            <li key={l.id}>
              <details className="card p-5">
                <summary className="cursor-pointer">
                  <span className="font-semibold text-ink">{l.titulo}</span>{" "}
                  <span className="text-sm text-ink-soft">
                    · {liveStatus(l, now) === "ao_vivo" ? <strong className="text-red-600">AO VIVO</strong> : fmtDateTime(l.inicio)} · {l.plataforma}
                  </span>
                </summary>
                <div className="mt-4 border-t border-line pt-4">
                  <LiveForm turmas={turmas} disciplinas={allDisc ?? []} profs={profOpts} v={{ ...l, inicio: toLocalInput(l.inicio), turmas: (l.live_turmas as { turma_id: string }[]).map((t) => t.turma_id) }} />
                  <div className="mt-4 border-t border-line pt-4">
                    <ActionButton action={deleteLive.bind(null, l.id)} confirm="Cancelar e apagar esta live? Ela some da agenda dos alunos." className="border-red-300 text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40">
                      <Trash2 className="size-4" aria-hidden /> Cancelar live
                    </ActionButton>
                  </div>
                </div>
              </details>
            </li>
          ))}
          {!futuras.length ? <li className="rounded-card bg-soft p-4 text-ink-soft">Nenhuma live marcada.</li> : null}
        </ul>
      </section>

      <section aria-labelledby="passadas">
        <h2 id="passadas" className={h2}>Encerradas: publicar gravação</h2>
        <ul className="space-y-3">
          {passadas.map((l) => (
            <li key={l.id} className="card p-5">
              <p className="font-semibold text-ink">
                {l.titulo} <span className="text-sm font-normal text-ink-soft">· {fmtDateTime(l.inicio)}</span>
              </p>
              {l.gravacao_url ? (
                <p className="mt-1 text-sm text-emerald-700">Gravação publicada em Aulas. Para trocar o vídeo, publique de novo.</p>
              ) : null}
              {assuntos.length ? (
                <div className="mt-3">
                  <RecordingForm liveId={l.id} assuntos={assuntos} />
                </div>
              ) : null}
            </li>
          ))}
          {!passadas.length ? <li className="rounded-card bg-soft p-4 text-ink-soft">Nenhuma live encerrada ainda.</li> : null}
        </ul>
      </section>
    </>
  );
}
