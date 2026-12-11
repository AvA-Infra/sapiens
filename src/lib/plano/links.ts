/** Para onde cada tarefa leva. */
export function taskHref(t: { tipo: string; aula_id: string | null; assunto_id: string | null; disciplina_id: string | null }) {
  if (t.tipo === "aula" && t.aula_id) return `/aluno/aulas/${t.aula_id}`;
  if (t.tipo === "questoes") return `/aluno/questoes?${t.assunto_id ? `assunto=${t.assunto_id}` : t.disciplina_id ? `disciplina=${t.disciplina_id}` : ""}`;
  if (t.tipo === "revisao") return "/aluno/questoes/caderno";
  if (t.tipo === "simulado") return "/aluno/simulados";
  return null;
}

