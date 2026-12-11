import "server-only";
import type { QuestionView } from "@/components/aluno/QuestionCard";
import { renderMath } from "@/lib/math";
import { questionImageSrc } from "@/lib/pism/storage";
import type { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

/** Colunas que o aluno PODE ler (o gabarito e a resolução não têm permissão de leitura: só via função). */
export const QUESTION_FIELDS =
  "id, disciplina_id, assunto_id, modulo, dificuldade, tipo, origem, origem_detalhe, enunciado, imagem_url, alternativas, is_exemplo, disciplinas(nome, cor), assuntos(titulo)";

export type QuestionRow = {
  id: string;
  disciplina_id: string;
  assunto_id: string | null;
  modulo: number;
  dificuldade: number;
  tipo: "objetiva" | "discursiva";
  origem: "pism" | "autoral" | "outra";
  origem_detalhe: string | null;
  enunciado: string;
  imagem_url: string | null;
  alternativas: { id: string; texto: string }[];
  is_exemplo: boolean;
  disciplinas: { nome: string; cor: string } | null;
  assuntos: { titulo: string } | null;
};

const ORIGEM = { pism: "PISM", autoral: "Autoral", outra: "Outros vestibulares" } as const;

export function toView(q: QuestionRow, opts: { favorita?: boolean; ultima?: QuestionView["ultima"]; numero?: number } = {}): QuestionView {
  return {
    id: q.id,
    numero: opts.numero,
    enunciadoHtml: renderMath(q.enunciado),
    imagemUrl: questionImageSrc(q.id, q.imagem_url),
    tipo: q.tipo,
    alternativas: (q.alternativas ?? []).map((a) => ({ id: a.id, html: renderMath(a.texto) })),
    disciplina: q.disciplinas,
    assunto: q.assuntos?.titulo ?? null,
    origem: q.origem_detalhe ? `${ORIGEM[q.origem]} · ${q.origem_detalhe}` : ORIGEM[q.origem],
    dificuldade: q.dificuldade,
    exemplo: q.is_exemplo,
    favorita: Boolean(opts.favorita),
    ultima: opts.ultima ?? null,
  };
}

/** Última resposta do aluno em cada questão + favoritas. */
export async function loadAnswerState(supabase: Supabase, userId: string) {
  const [resp, favs] = await Promise.all([
    supabase.from("questao_respostas").select("questao_id, resposta, correta, criado_em").eq("user_id", userId).order("criado_em", { ascending: false }).limit(5000),
    supabase.from("questao_favoritas").select("questao_id").eq("user_id", userId),
  ]);
  const ultima = new Map<string, { resposta: string; correta: boolean | null }>();
  for (const r of resp.data ?? []) if (!ultima.has(r.questao_id)) ultima.set(r.questao_id, { resposta: r.resposta, correta: r.correta });
  return { ultima, favoritas: new Set((favs.data ?? []).map((f) => f.questao_id)), respostas: resp.data ?? [] };
}
