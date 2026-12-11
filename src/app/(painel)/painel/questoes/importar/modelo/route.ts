const MODELO = [
  "disciplina;modulo;dificuldade;tipo;origem;origem_detalhe;assunto;enunciado;a;b;c;d;e;gabarito;resolucao",
  'Matemática;1;2;objetiva;autoral;;Funções;"Se $f(x) = 2x + 3$, quanto vale $f(4)$?";8;11;14;5;7;b;"$f(4) = 2 \\cdot 4 + 3 = 11$."',
  'Biologia;1;1;discursiva;autoral;;Citologia;"Explique a diferença entre célula procariota e eucariota.";;;;;;;"A eucariota tem núcleo delimitado por membrana."',
].join("\r\n");

export function GET() {
  return new Response(`﻿${MODELO}`, {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="modelo-questoes.csv"' },
  });
}
