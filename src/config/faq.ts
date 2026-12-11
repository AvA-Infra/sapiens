import { brand } from "./brand";

/**
 * Perguntas frequentes (foco no PISM). Aparecem na home, em /duvidas, em /pism e (as respondidas) no Google,
 * como dados estruturados.
 *
 * Regra: só responda com o que a escola confirma. Para perguntas ainda sem resposta oficial,
 * deixe `answer: null`: o site mostra a pergunta e encaminha para o WhatsApp,
 * e a pergunta fica FORA dos dados estruturados do Google.
 */
export type Faq = { id: string; question: string; answer: string | null };

export const faqs: Faq[] = [
  {
    id: "o-que-e-pism",
    question: "O que é o PISM?",
    answer:
      "É o Programa de Ingresso Seletivo Misto da UFJF: uma avaliação seriada em três módulos. O Módulo I é feito no 1º ano do ensino médio, o Módulo II no 2º e o Módulo III no 3º. A nota de cada módulo entra na pontuação final com pesos 2, 3 e 5. As regras completas estão no edital oficial da UFJF.",
  },
  {
    id: "quando-comecar",
    question: "Quando devo começar a me preparar?",
    answer:
      "Quanto antes, melhor: como o PISM soma as três provas, uma boa nota no Módulo I já conta para a sua pontuação final. Temos turmas para cada módulo.",
  },
  {
    id: "turmas",
    question: "Quais turmas vocês têm?",
    answer: "Turmas para o PISM I (1º ano), PISM II (2º ano) e PISM III (3º ano). Fale com a gente no WhatsApp para saber horários e valores.",
  },
  {
    id: "como-matricular",
    question: "Como faço a matrícula?",
    answer:
      "A matrícula é feita pelo WhatsApp, com a nossa equipe. Depois de confirmada, você recebe um código de ativação para criar sua conta na plataforma.",
  },
  {
    id: "como-acessar",
    question: "Como acesso a plataforma depois de matriculado?",
    answer: `Você recebe pelo WhatsApp um código no formato PISM-XXXX-XXXX. Entre em "Ativar acesso", digite o código e crie seu e-mail e senha. A plataforma ${brand.name} funciona no navegador do celular e do computador, e pode ser instalada na tela inicial.`,
  },
  {
    id: "o-que-tem",
    question: "O que tem na plataforma?",
    answer:
      "Videoaulas organizadas por módulo e disciplina, aulas ao vivo, banco de questões com resolução comentada, simulados no formato PISM, plano de estudos semanal, agenda e acompanhamento do seu desempenho.",
  },
  {
    id: "dispositivos",
    question: "Posso usar em mais de um aparelho?",
    answer:
      "Você pode entrar no celular ou no computador, mas a conta fica ativa em um aparelho por vez. Ao entrar em outro, o anterior é desconectado. Isso protege o seu acesso.",
  },
  {
    id: "valores",
    question: "Quanto custa?",
    answer: null,
  },
  {
    id: "presencial",
    question: "As aulas são presenciais ou online?",
    answer: null,
  },
];

export const answeredFaqs = faqs.filter((f): f is Faq & { answer: string } => f.answer !== null);
