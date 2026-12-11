import type { Metadata } from "next";
import { ListChecks } from "lucide-react";
import { MathText } from "@/components/app/MathText";
import { EmptyState, PageTitle } from "@/components/app/ui";
import { GradeForm } from "@/components/painel/ContentForms";
import { requireStaff } from "@/lib/auth";
import { fmtDateTime } from "@/lib/pism/aluno";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Correções" };

type Item = {
  tentativa_id: string;
  questao_id: string;
  resposta: string | null;
  foto_path: string | null;
  pontos: number | null;
  comentario: string | null;
  simulado_tentativas: { enviado_em: string; simulado_id: string; is_demo: boolean; simulados: { titulo: string }; profiles: { nome: string } | null };
  questoes: { enunciado: string; resolucao: string | null; disciplina_id: string; tipo: string };
};

/** Fila de discursivas: as mais antigas primeiro. Professor vê as das disciplinas dele. */
export default async function CorrecoesPage() {
  const user = await requireStaff();
  const admin = createAdminClient();
  const { data } = await admin
    .from("simulado_respostas")
    .select("tentativa_id, questao_id, resposta, foto_path, pontos, comentario, simulado_tentativas!inner(enviado_em, simulado_id, status, is_demo, simulados(titulo), profiles(nome)), questoes!inner(enunciado, resolucao, disciplina_id, tipo)")
    .is("pontos", null)
    .eq("simulado_tentativas.status", "enviado")
    .eq("questoes.tipo", "discursiva")
    .limit(40);
  let itens = ((data ?? []) as unknown as Item[]).sort((a, b) => a.simulado_tentativas.enviado_em.localeCompare(b.simulado_tentativas.enviado_em));
  if (user.role !== "admin") {
    const { data: pd } = await admin.from("professor_disciplinas").select("disciplina_id").eq("professor_id", user.id);
    const ok = new Set((pd ?? []).map((p) => p.disciplina_id));
    itens = itens.filter((i) => ok.has(i.questoes.disciplina_id));
  }
  const pts = new Map<string, number>();
  if (itens.length) {
    const { data: sq } = await admin.from("simulado_questoes").select("simulado_id, questao_id, pontos").in("questao_id", [...new Set(itens.map((i) => i.questao_id))]);
    for (const r of sq ?? []) pts.set(`${r.simulado_id}:${r.questao_id}`, Number(r.pontos));
  }
  const fotos = new Map<string, string>();
  const paths = itens.map((i) => i.foto_path).filter(Boolean) as string[];
  if (paths.length) {
    const { data: signed } = await admin.storage.from("pism-respostas").createSignedUrls(paths, 3600);
    for (const s of signed ?? []) if (s.path && s.signedUrl) fotos.set(s.path, s.signedUrl);
  }

  return (
    <>
      <PageTitle title="Correções" lead="Discursivas dos simulados, das mais antigas para as mais novas. O aluno é avisado quando a prova inteira fica corrigida." />
      {itens.length ? (
        <ol className="space-y-6">
          {itens.map((i) => (
            <li key={`${i.tentativa_id}-${i.questao_id}`} className="card p-5 sm:p-6">
              <p className="text-sm font-semibold text-ink-soft">
                {i.simulado_tentativas.simulados.titulo} · {i.simulado_tentativas.profiles?.nome ?? "Aluno"} · enviado {fmtDateTime(i.simulado_tentativas.enviado_em)}
              </p>
              <details className="mt-2">
                <summary className="cursor-pointer text-sm font-semibold text-brand">Ver enunciado e resolução esperada</summary>
                <MathText text={i.questoes.enunciado} className="mt-2 text-ink" />
                {i.questoes.resolucao ? <MathText text={i.questoes.resolucao} className="mt-3 rounded-xl bg-soft p-3 text-sm text-ink" /> : null}
              </details>
              <div className="mt-4 rounded-xl border border-line p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Resposta do aluno</p>
                {i.resposta ? <p className="mt-1 whitespace-pre-wrap text-ink">{i.resposta}</p> : null}
                {i.foto_path && fotos.get(i.foto_path) ? (
                  <a href={fotos.get(i.foto_path)} target="_blank" rel="noopener noreferrer" className="mt-2 block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={fotos.get(i.foto_path)} alt="Foto da resposta do aluno" className="max-h-[32rem] rounded-lg border border-line" />
                  </a>
                ) : null}
                {!i.resposta && !i.foto_path ? <p className="mt-1 text-ink-soft">Em branco.</p> : null}
              </div>
              <div className="mt-4">
                <GradeForm tentativa={i.tentativa_id} questao={i.questao_id} max={pts.get(`${i.simulado_tentativas.simulado_id}:${i.questao_id}`) ?? 1} pontos={i.pontos} comentario={i.comentario} />
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <EmptyState icon={ListChecks} title="Nada para corrigir" text="Quando um aluno enviar um simulado com discursivas, elas aparecem aqui." />
      )}
    </>
  );
}
