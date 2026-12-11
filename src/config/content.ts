/**
 * Conteúdo editável do site. Tudo com [PREENCHER] precisa ser informado pela escola.
 * Não inventar nomes, resultados, fotos ou depoimentos.
 */

import { instagramApproved } from "./approved-data";

export type Teacher = {
  id: string;
  name: string;
  subject: string;
  bio: string;
  /** Caminho em /public (ex.: "/equipe/maria.jpg"). null = mostra iniciais. */
  photo: string | null;
};

export const teachers: Teacher[] = [
  { id: "prof-1", name: "[PREENCHER]", subject: "[PREENCHER matéria]", bio: "[PREENCHER mini bio]", photo: null },
  { id: "prof-2", name: "[PREENCHER]", subject: "[PREENCHER matéria]", bio: "[PREENCHER mini bio]", photo: null },
  { id: "prof-3", name: "[PREENCHER]", subject: "[PREENCHER matéria]", bio: "[PREENCHER mini bio]", photo: null },
];

export type Approved = {
  id: string;
  name: string;
  course: string;
  university: string;
  year: number | null;
  photo: string | null;
  quote: string | null;
  /** Publicação original no Instagram da escola (embed oficial). */
  instagram?: { id: string; type: "p" | "reel" };
};

/** Aprovados publicados no Instagram da escola (src/config/approved-data.ts). Adicione outros aqui. */
export const approved: Approved[] = instagramApproved.map((a) => ({
  id: a.id,
  name: a.name,
  course: a.course,
  university: a.university,
  year: a.year,
  photo: null,
  quote: null,
  instagram: { id: a.id, type: a.type },
}));

export type Testimonial = {
  id: string;
  author: string;
  role: string;
  text: string;
  /** Opcional: vídeo do depoimento (arquivo em /public ou URL .mp4) e a imagem de capa. */
  video?: string;
  poster?: string;
};

/** Só depoimentos reais e autorizados. */
export const testimonials: Testimonial[] = [
  // { id: "t1", author: "Nome", role: "Aluna, turma 2026", text: "..." },
];

export type CourseClass = {
  id: string;
  name: string;
  target: string;
  schedule: string;
  price: string;
};

export const classes: CourseClass[] = [
  { id: "turma-1", name: "[PREENCHER nome da turma]", target: "[PREENCHER público]", schedule: "[PREENCHER]", price: "[PREENCHER]" },
  { id: "turma-2", name: "[PREENCHER nome da turma]", target: "[PREENCHER público]", schedule: "[PREENCHER]", price: "[PREENCHER]" },
];

/** Foto do espaço. `blurDataURL` é opcional: sem ele, aparece um desfoque azul neutro enquanto carrega. */
export type Photo = { src: string; alt: string; blurDataURL?: string };

/** Fotos do espaço físico. Coloque os arquivos em /public/estrutura. */
export const spacePhotos: Photo[] = [];

export const isPlaceholder = (s: string) => s.includes("[PREENCHER");

/* =============================================================================================
   PISM: textos editáveis do site (home, /pism e calculadora).
   Regra: só o que a escola e o edital confirmam. O que ainda não foi confirmado fica [PREENCHER].
   O que já está aqui: 3 módulos (1º, 2º e 3º ano), pesos 2, 3 e 5, pontuação ponderada.
   A data da próxima prova e as notas máximas da calculadora ficam no painel do admin (Configurações).
============================================================================================= */

/** `color`: cor do módulo no design (a mesma de [data-module] no globals.css), usada na abertura animada. */
export type PismModule = { n: 1 | 2 | 3; name: string; year: string; weight: number; text: string; color: string };

export const pismModules: PismModule[] = [
  { n: 1, name: "Módulo I", year: "1º ano do ensino médio", weight: 2, text: "A primeira prova já entra na sua pontuação final. Começar bem aqui alivia os próximos anos.", color: "#0b7563" },
  { n: 2, name: "Módulo II", year: "2º ano do ensino médio", weight: 3, text: "O peso aumenta. É o ano de consolidar a base e corrigir o que ficou para trás no Módulo I.", color: "#1f4fbf" },
  { n: 3, name: "Módulo III", year: "3º ano do ensino médio", weight: 5, text: "O maior peso da conta. A reta final decide a vaga, por isso chegar com folga faz diferença.", color: "#b0412b" },
];

/**
 * Página de cada módulo (/modulo/1, /2, /3), no layout da página de curso do design original.
 * Só textos que já valem para o site (pesos, turma, plataforma); detalhes do edital ficam no guia do PISM.
 */
export type PismModulePage = {
  n: 1 | 2 | 3;
  title: string;
  lead: string;
  photo: { src: string; alt: string };
  second: { src: string; alt: string };
};

export const pismModulePages: PismModulePage[] = [
  {
    n: 1,
    title: "Comece o PISM com pontos na mão",
    lead: "O Módulo I é a primeira das três provas e já entra na sua pontuação final. A turma PISM I monta a base do 1º ano e treina você no formato da prova desde cedo.",
    photo: { src: "/fotos/livros.jpg", alt: "Livros enfileirados em pé, vistos pela borda das páginas" },
    second: { src: "/fotos/compasso.jpg", alt: "Mãos traçam circunferências com um compasso em um caderno" },
  },
  {
    n: 2,
    title: "O ano de consolidar a base",
    lead: "No Módulo II o peso sobe para 3. A turma PISM II cobre o conteúdo do 2º ano e revisa o que pesou no Módulo I, com um plano de estudos semanal.",
    photo: { src: "/fotos/quadro-matematica.jpg", alt: "Quadro-negro cheio de fórmulas e figuras de matemática escritas a giz" },
    second: { src: "/fotos/quadro-formulas.jpg", alt: "Mão escreve fórmulas de limite a giz em um quadro-negro" },
  },
  {
    n: 3,
    title: "A reta final que decide a vaga",
    lead: "O Módulo III tem peso 5, o maior da conta. A turma PISM III junta o conteúdo do 3º ano, simulados com correção de discursivas e aulas ao vivo de revisão.",
    photo: { src: "/fotos/redacao.jpg", alt: "Mão segura uma caneta vermelha e escreve num caderno quadriculado" },
    second: { src: "/fotos/estudo-noite.jpg", alt: "Estudante à noite, sob a luz de um abajur, fazendo anotações ao lado do notebook" },
  },
];

export const pismGuide = {
  intro:
    "O PISM (Programa de Ingresso Seletivo Misto) é a avaliação seriada da UFJF. Em vez de uma prova só no fim do ensino médio, você faz três: uma em cada ano. As três notas somam com pesos diferentes e formam a sua pontuação final.",
  earlyStart:
    "Como o Módulo I já conta pontos, quem começa no 1º ano chega ao Módulo III com uma parte da conta resolvida. Começar cedo não é luxo: é estratégia.",
  formula: "Pontuação final = (Módulo I × 2) + (Módulo II × 3) + (Módulo III × 5)",
  formulaNote:
    "Esta é a ponderação usada na nossa calculadora. Critérios de desempate, notas mínimas, cotas e a forma exata de cálculo de cada curso estão no edital oficial da UFJF, que é sempre a regra que vale.",
  // [PREENCHER] Datas do edital do PISM (inscrição, provas, resultado). Deixe vazio para esconder o calendário.
  calendar: [
    { label: "Inscrições", date: "[PREENCHER]" },
    { label: "Provas", date: "[PREENCHER]" },
    { label: "Resultado", date: "[PREENCHER]" },
  ] as { label: string; date: string }[],
  // [PREENCHER] Link do edital oficial na página da UFJF.
  editalUrl: "[PREENCHER]",
};

export type PismClass = {
  id: string;
  name: string;
  /** Para quem é a turma. */
  target: string;
  /** Destaques curtos. */
  highlights: string[];
  /** [PREENCHER] horários. */
  schedule: string;
  /** Valor como deve aparecer (ex.: "R$ 299/mês"). null = "Valores sob consulta". */
  price: string | null;
};

export const pismClasses: PismClass[] = [
  {
    id: "pism-1",
    name: "PISM I",
    target: "Para quem está no 1º ano do ensino médio",
    highlights: ["Base forte desde a primeira prova", "Conteúdo do Módulo I", "Simulados no formato PISM"],
    schedule: "[PREENCHER]",
    price: null,
  },
  {
    id: "pism-2",
    name: "PISM II",
    target: "Para quem está no 2º ano do ensino médio",
    highlights: ["Conteúdo do Módulo II", "Revisão do que pesou no Módulo I", "Plano de estudos semanal"],
    schedule: "[PREENCHER]",
    price: null,
  },
  {
    id: "pism-3",
    name: "PISM III",
    target: "Para quem está no 3º ano do ensino médio",
    highlights: ["Conteúdo do Módulo III, o de peso 5", "Simulados com correção de discursivas", "Aulas ao vivo de revisão"],
    schedule: "[PREENCHER]",
    price: null,
  },
  // [PREENCHER] Turma de revisão: descomente se houver.
  // { id: "revisao", name: "Revisão PISM", target: "Reta final antes da prova", highlights: ["..."], schedule: "[PREENCHER]", price: null },
];

/** O que o aluno tem por dentro da plataforma (vitrine da home). */
export const platformFeatures = [
  { id: "videoaulas", title: "Videoaulas", text: "Organizadas por módulo, disciplina e assunto. Continue de onde parou, em qualquer velocidade." },
  { id: "lives", title: "Aulas ao vivo", text: "Lives com os professores e, depois, a gravação vira aula na plataforma." },
  { id: "simulados", title: "Simulados no formato PISM", text: "Com cronômetro, discursivas corrigidas pelo professor e ranking da turma." },
  { id: "questoes", title: "Banco de questões", text: "Filtre por módulo, disciplina e assunto. Correção na hora e caderno de erros." },
  { id: "plano", title: "Plano de estudos", text: "Um plano semanal feito para a sua rotina, que se ajusta ao seu desempenho." },
  { id: "agenda", title: "Agenda", text: "Lives, simulados, plantões e os prazos do PISM num calendário só." },
] as const;
