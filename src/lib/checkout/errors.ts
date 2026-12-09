/** Erros do checkout com mensagem pronta para o aluno (o detalhe técnico fica só no log). */
export const checkoutMessages = {
  CURSO_INDISPONIVEL: "Este curso não está à venda no momento.",
  ESGOTADO: "As vagas deste curso acabaram. Entre na lista de espera pelo WhatsApp.",
  CURSO_SEM_PRECO: "Este curso ainda não tem preço definido. Fale com a gente pelo WhatsApp.",
  TERMOS_OBRIGATORIOS: "Para continuar, aceite os termos de uso e o contrato.",
  JA_MATRICULADO: "Você já tem acesso a este curso. Ele está na sua área do aluno.",
  PARCELAS_INVALIDAS: "Escolha um número de parcelas válido.",
  CUPOM_INVALIDO: "Cupom inválido ou fora da validade.",
  CUPOM_ESGOTADO: "Este cupom já atingiu o limite de usos.",
  GATEWAY_INDISPONIVEL: "Não conseguimos falar com o sistema de pagamento agora. Tente de novo em instantes.",
  GATEWAY_DIFERENTE: "Este pedido foi pago por outro sistema de pagamento: faça o reembolso direto nele.",
  PAGAMENTOS_INATIVOS: "A compra online ainda não está ativa. Fale com a gente pelo WhatsApp.",
  PEDIDO_NAO_ENCONTRADO: "Pedido não encontrado.",
  REEMBOLSO_INDISPONIVEL: "Só pedidos pagos podem ser reembolsados.",
  ERRO_INTERNO: "Algo deu errado do nosso lado. Tente de novo em instantes.",
} as const;

export type CheckoutCode = keyof typeof checkoutMessages;

export class CheckoutError extends Error {
  constructor(
    public code: CheckoutCode,
    public detail?: string,
  ) {
    super(checkoutMessages[code]);
  }
}
