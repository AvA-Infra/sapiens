import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { ExamRunner, type ExamQuestion } from "@/components/aluno/ExamRunner";
import { requireRole } from "@/lib/auth";
import { renderMath } from "@/lib/math";
import { questionImageSrc } from "@/lib/pism/storage";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Simulado em andamento", robots: { index: false } };

type Row = {
  questao_id: string;
  ordem: number;
  pontos: number;
  tipo: "objetiva" | "discursiva";
  enunciado: string;
  imagem_url: string | null;
  alternativas: { id: string; texto: string }[];
  disciplina_id: string;
  resposta: string | null;
  foto_path: string | null;
  marcada: boolean;
  tempo_seg: number;
};

async function Exam({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const user = await requireRole(["aluno"]);
  const supabase = await createClient();
  const [{ data: t }, { data: s }] = await Promise.all([
    supabase.from("simulado_tentativas").select("id, status, prazo_em").eq("simulado_id", id).eq("user_id", user.id).maybeSingle(),
    supabase.from("simulados").select("titulo").eq("id", id).maybeSingle(),
  ]);
  if (!s) notFound();
  if (!t) redirect(`/aluno/simulados/${id}`);
  if (t.status !== "em_andamento") redirect(`/aluno/simulados/${id}/resultado`);
  // Prazo passou (fechou a aba e voltou depois): entrega o que foi salvo.
  if (new Date(t.prazo_em).getTime() + 2 * 60_000 < Date.now()) {
    await supabase.rpc("pism_enviar_simulado", { p_tentativa: t.id });
    redirect(`/aluno/simulados/${id}/resultado`);
  }

  const [{ data: rows }, { data: disc }] = await Promise.all([
    supabase.rpc("pism_questoes_tentativa", { p_tentativa: t.id }),
    supabase.from("disciplinas").select("id, nome, cor"),
  ]);
  const discMap = new Map((disc ?? []).map((d) => [d.id, d]));
  const list = (rows ?? []) as Row[];
  const fotos = list.filter((r) => r.foto_path).map((r) => r.foto_path!);
  const signed = fotos.length ? (await supabase.storage.from("pism-respostas").createSignedUrls(fotos, 3600)).data ?? [] : [];
  const urlOf = new Map(signed.map((x) => [x.path, x.signedUrl]));

  const questions: ExamQuestion[] = list.map((r) => ({
    id: r.questao_id,
    ordem: r.ordem,
    pontos: Number(r.pontos),
    tipo: r.tipo,
    enunciadoHtml: renderMath(r.enunciado),
    imagemUrl: questionImageSrc(r.questao_id, r.imagem_url),
    alternativas: (r.alternativas ?? []).map((a) => ({ id: a.id, html: renderMath(a.texto) })),
    disciplina: discMap.get(r.disciplina_id) ?? null,
    resposta: r.resposta,
    fotoPath: r.foto_path,
    fotoUrl: r.foto_path ? (urlOf.get(r.foto_path) ?? null) : null,
    marcada: r.marcada,
    tempo: r.tempo_seg,
  }));

  return <ExamRunner tentativa={t.id} simulado={id} userId={user.id} titulo={s.titulo} prazo={t.prazo_em} questions={questions} />;
}

/** Modo prova: tela cheia, sem o menu da plataforma, para o aluno se concentrar. */
export default function ProvaPage({ params }: PageProps<"/aluno/simulados/[id]/prova">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl space-y-4 p-6"><div className="skeleton h-12" /><div className="skeleton h-96" /></div>}>
      <Exam params={params as Promise<{ id: string }>} />
    </Suspense>
  );
}
