/**
 * GERADOR DO PLANO DE ESTUDOS SEMANAL (regras, sem IA). Função pura: recebe o perfil do aluno e o
 * retrato da semana (aulas assistidas, acerto por disciplina, simulados abertos) e devolve as tarefas.
 * Para trocar as regras, mexa só aqui; quem chama (src/lib/plano/actions.ts) grava o resultado.
 *
 * Regras:
 *  1. Cada dia recebe blocos de 25 a 50 min até encher o tempo que o aluno disse ter naquele dia.
 *  2. A disciplina de cada bloco sai de um rodízio com pesos: base 1; +1 se o aluno marcou como
 *     dificuldade; +1 se o acerto nas questões dos últimos 30 dias está abaixo de 60% (com 5+ respostas);
 *     +0,5 se ele não estuda a disciplina há 14 dias.
 *  3. Dentro da disciplina, segue a ordem do conteúdo: próxima aula não assistida, depois questões do
 *     mesmo assunto. Sem aula pendente, vira bloco de questões do assunto com menor acerto.
 *  4. Simulado aberto na semana entra no dia com mais tempo livre (de preferência sábado ou domingo).
 *  5. Domingo (ou o último dia com tempo) termina com revisão do caderno de erros.
 */

export const DIAS = ["seg", "ter", "qua", "qui", "sex", "sab", "dom"] as const;
export type Dia = (typeof DIAS)[number];
export const DIA_LABEL: Record<Dia, string> = {
  seg: "Segunda",
  ter: "Terça",
  qua: "Quarta",
  qui: "Quinta",
  sex: "Sexta",
  sab: "Sábado",
  dom: "Domingo",
};

export type PlanInput = {
  /** Segunda-feira da semana (yyyy-mm-dd). */
  semana: string;
  /** Minutos livres por dia. */
  disponibilidade: Partial<Record<Dia, number>>;
  dificuldades: string[];
  disciplinas: { id: string; nome: string }[];
  /** Assuntos do módulo do aluno, já na ordem do curso. */
  assuntos: { id: string; disciplina_id: string; titulo: string; ordem: number }[];
  /** Aulas publicadas, na ordem; `vista` = concluída pelo aluno. */
  aulas: { id: string; assunto_id: string; titulo: string; duracao_seg: number | null; ordem: number; vista: boolean }[];
  /** Acerto por disciplina nos últimos 30 dias. */
  acerto: Record<string, { total: number; certas: number }>;
  /** Acerto por assunto (para escolher o mais fraco). */
  acertoAssunto: Record<string, { total: number; certas: number }>;
  /** Disciplinas estudadas nos últimos 14 dias. */
  recentes: string[];
  simulados: { id: string; titulo: string; duracao_min: number }[];
  /** Dias anteriores a este (já passados) não recebem tarefas novas. */
  hoje?: string;
};

export type PlanTask = {
  dia: string;
  tipo: "aula" | "questoes" | "revisao" | "simulado";
  titulo: string;
  minutos: number;
  ordem: number;
  disciplina_id: string | null;
  assunto_id: string | null;
  aula_id: string | null;
};

const addDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export function gerarPlano(input: PlanInput): PlanTask[] {
  const tasks: PlanTask[] = [];
  const dias = DIAS.map((k, i) => ({ k, date: addDays(input.semana, i), livre: Math.max(0, Math.min(600, input.disponibilidade[k] ?? 0)) })).filter(
    (d) => d.livre >= 20 && (!input.hoje || d.date >= input.hoje),
  );
  if (dias.length === 0 || input.disciplinas.length === 0) return tasks;

  // Pesos do rodízio (regra 2).
  const peso = new Map<string, number>();
  for (const d of input.disciplinas) {
    let w = 1;
    if (input.dificuldades.includes(d.id)) w += 1;
    const a = input.acerto[d.id];
    if (a && a.total >= 5 && a.certas / a.total < 0.6) w += 1;
    if (!input.recentes.includes(d.id)) w += 0.5;
    peso.set(d.id, w);
  }
  // Só disciplinas com conteúdo no módulo do aluno.
  const comConteudo = input.disciplinas.filter((d) => input.assuntos.some((s) => s.disciplina_id === d.id));
  const pool = comConteudo.length ? comConteudo : input.disciplinas;

  // Rodízio ponderado determinístico ("smooth weighted round robin"): estável entre execuções.
  const credito = new Map(pool.map((d) => [d.id, 0]));
  const proxima = () => {
    const total = pool.reduce((t, d) => t + (peso.get(d.id) ?? 1), 0);
    let best = pool[0];
    for (const d of pool) {
      credito.set(d.id, (credito.get(d.id) ?? 0) + (peso.get(d.id) ?? 1));
      if ((credito.get(d.id) ?? 0) > (credito.get(best.id) ?? 0)) best = d;
    }
    credito.set(best.id, (credito.get(best.id) ?? 0) - total);
    return best;
  };

  // Fila de aulas pendentes por disciplina (regra 3).
  const assuntoDe = new Map(input.assuntos.map((s) => [s.id, s]));
  const pendentes = new Map<string, PlanInput["aulas"]>();
  for (const s of [...input.assuntos].sort((a, b) => a.ordem - b.ordem)) {
    const fila = input.aulas.filter((a) => a.assunto_id === s.id && !a.vista).sort((a, b) => a.ordem - b.ordem);
    pendentes.set(s.disciplina_id, [...(pendentes.get(s.disciplina_id) ?? []), ...fila]);
  }
  const nomeDisc = new Map(input.disciplinas.map((d) => [d.id, d.nome]));
  const assuntoMaisFraco = (discId: string) => {
    const lista = input.assuntos.filter((s) => s.disciplina_id === discId);
    if (!lista.length) return null;
    return [...lista].sort((a, b) => taxa(input.acertoAssunto[a.id]) - taxa(input.acertoAssunto[b.id]))[0];
  };

  // Simulado (regra 4): reserva no dia com mais tempo, preferindo o fim de semana.
  const reservas = new Map<string, number>();
  const simDias = [...dias].sort((a, b) => fimDeSemana(b.k) - fimDeSemana(a.k) || b.livre - a.livre);
  input.simulados.slice(0, 2).forEach((s, i) => {
    const dia = simDias[i % simDias.length];
    if (!dia) return;
    const min = Math.min(dia.livre, s.duracao_min);
    tasks.push({ dia: dia.date, tipo: "simulado", titulo: `Simulado: ${s.titulo}`, minutos: min, ordem: 0, disciplina_id: null, assunto_id: null, aula_id: null });
    reservas.set(dia.date, (reservas.get(dia.date) ?? 0) + min);
  });

  const ultimo = dias[dias.length - 1];
  for (const dia of dias) {
    let livre = dia.livre - (reservas.get(dia.date) ?? 0);
    let ordem = 1;
    // Revisão do caderno de erros no último dia (regra 5).
    if (dia === ultimo && livre >= 40) {
      tasks.push({ dia: dia.date, tipo: "revisao", titulo: "Revisar o caderno de erros", minutos: 25, ordem: 99, disciplina_id: null, assunto_id: null, aula_id: null });
      livre -= 25;
    }
    let guard = 0;
    while (livre >= 20 && guard++ < 12) {
      const disc = proxima();
      const fila = pendentes.get(disc.id) ?? [];
      const aula = fila.shift();
      if (aula) {
        const min = clamp(Math.ceil((aula.duracao_seg ?? 1200) / 60) + 10, 20, 50);
        if (min > livre) {
          fila.unshift(aula);
          tasks.push(blocoQuestoes(dia.date, disc.id, assuntoDe.get(aula.assunto_id) ?? null, Math.min(livre, 30), ordem++, nomeDisc));
          break;
        }
        tasks.push({ dia: dia.date, tipo: "aula", titulo: aula.titulo, minutos: min, ordem: ordem++, disciplina_id: disc.id, assunto_id: aula.assunto_id, aula_id: aula.id });
        livre -= min;
        if (livre >= 20) {
          const q = Math.min(livre, 25);
          tasks.push(blocoQuestoes(dia.date, disc.id, assuntoDe.get(aula.assunto_id) ?? null, q, ordem++, nomeDisc));
          livre -= q;
        }
      } else {
        const q = Math.min(livre, 30);
        tasks.push(blocoQuestoes(dia.date, disc.id, assuntoMaisFraco(disc.id), q, ordem++, nomeDisc));
        livre -= q;
      }
    }
  }
  return tasks.sort((a, b) => a.dia.localeCompare(b.dia) || a.ordem - b.ordem);
}

function blocoQuestoes(
  dia: string,
  discId: string,
  assunto: { id: string; titulo: string } | null,
  minutos: number,
  ordem: number,
  nomes: Map<string, string>,
): PlanTask {
  return {
    dia,
    tipo: "questoes",
    titulo: `Questões de ${nomes.get(discId) ?? "revisão"}${assunto ? `: ${assunto.titulo}` : ""}`,
    minutos,
    ordem,
    disciplina_id: discId,
    assunto_id: assunto?.id ?? null,
    aula_id: null,
  };
}

const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
const taxa = (a?: { total: number; certas: number }) => (a && a.total > 0 ? a.certas / a.total : 0.5);
const fimDeSemana = (k: Dia) => (k === "sab" || k === "dom" ? 1 : 0);

/** Sequência de dias seguidos com estudo, terminando hoje ou ontem. */
export function streak(dias: Set<string>, hoje: string) {
  let n = 0;
  let d = dias.has(hoje) ? hoje : addDays(hoje, -1);
  while (dias.has(d)) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}
