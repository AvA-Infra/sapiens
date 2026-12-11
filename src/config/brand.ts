/**
 * MARCA: um lugar só. Trocar aqui muda o site inteiro: títulos, metadados, Open Graph, schema.org,
 * nome do web app (PWA), logo, e-mails e as mensagens prontas de WhatsApp.
 *
 * As cores são as do design system (src/app/globals.css). Se mudar a paleta lá, mude `colors` aqui
 * também: elas são usadas onde o CSS não chega (ícone do app, imagem de compartilhamento, e-mails).
 */
export const brand = {
  /** Nome completo, como aparece em títulos e no Google. */
  name: "Aprovação PISM",
  /** Nome curto (ícone na tela inicial do celular: até ~12 letras). */
  shortName: "Aprovação PISM",
  /** Duas partes do logo tipográfico: a palavra de cima e a sigla em destaque. */
  logo: { top: "Aprovação", main: "PISM", tagline: "Preparatório para o PISM da UFJF" },
  /** Iniciais do símbolo compacto (navbar encolhida e ícone do app). */
  initials: "AP",
  slogan: "Sua vaga na UFJF começa no PISM.",
  description:
    "Preparatório para o PISM, o Programa de Ingresso Seletivo Misto da UFJF: turmas para os Módulos I, II e III, videoaulas, aulas ao vivo, simulados no formato PISM, banco de questões e plano de estudos.",
  /** Palavras-chave de SEO. A cidade vem de site.address.city (src/config/site.ts). */
  keywords: ["Aprovação PISM", "preparatório PISM", "cursinho PISM", "PISM UFJF", "PISM 1", "PISM 2", "PISM 3", "simulado PISM"],
  colors: {
    primary: "#1f4fbf",
    deep: "#0b2545",
    highlight: "#3e9be0",
    paper: "#ffffff",
    ink: "#0f1b2d",
  },
  /** Assinatura dos e-mails da plataforma. */
  emailFrom: "Aprovação PISM",
} as const;

/** Mensagens prontas de WhatsApp (o texto que já vem escrito quando a pessoa abre a conversa). */
export const whatsappMessages = {
  default: `Olá! Vim pelo site do ${brand.name} e quero saber mais sobre as turmas.`,
  turma: (turma: string) => `Olá! Quero me matricular na turma ${turma} do ${brand.name}. Pode me passar os valores e horários?`,
  calculadora: (total: string) =>
    `Olá! Usei a Calculadora PISM no site do ${brand.name} e minha estimativa deu ${total} pontos. Quero saber como a preparação pode me ajudar.`,
  renovar: (nome: string) => `Olá! Sou ${nome}, aluno(a) do ${brand.name}. Meu acesso venceu e quero renovar.`,
  vencendo: (nome: string) => `Olá! Sou ${nome}, aluno(a) do ${brand.name}. Meu acesso está para vencer e quero renovar.`,
  tokenInvalido: `Olá! Estou tentando ativar meu acesso ao ${brand.name}, mas o código não funcionou. Pode me ajudar?`,
  dispositivos: (nome: string) =>
    `Olá! Sou ${nome}, aluno(a) do ${brand.name}. Minha conta foi bloqueada por troca de aparelho. Pode liberar?`,
  ativacao: (nome: string, link: string, token: string) =>
    `Olá, ${nome}! Seu acesso à plataforma ${brand.name} está liberado. Entre em ${link}/ativar e use o código: ${token}`,
  reengajar: (nome: string) => `Oi, ${nome}! Sentimos sua falta na plataforma ${brand.name}. Bora retomar os estudos para o PISM? Qualquer dúvida, é só chamar.`,
  renovacao: (nome: string, data: string) =>
    `Oi, ${nome}! Seu acesso ao ${brand.name} vence em ${data}. Quer renovar para não perder nada? É só responder aqui.`,
} as const;
