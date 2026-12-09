/** Rótulos de pedido e pagamento para as telas (aluno e painel). */
export const orderStatusLabel: Record<string, string> = {
  pendente: "Aguardando pagamento",
  pago: "Pago",
  recusado: "Recusado",
  expirado: "Expirado",
  reembolsado: "Reembolsado",
  cancelado: "Cancelado",
};

export const methodLabel: Record<string, string> = { pix: "Pix", cartao: "Cartão", boleto: "Boleto" };

/** Cor do selo de status (tokens do design system). */
export const orderStatusTone: Record<string, string> = {
  pendente: "border-highlight/60 text-navy-900",
  pago: "border-primary bg-primary text-on-primary",
  recusado: "border-red-300 text-red-800 dark:text-red-200",
  expirado: "border-line-strong text-ink-soft",
  reembolsado: "border-line-strong text-ink-soft",
  cancelado: "border-line-strong text-ink-soft",
};

export const dateTime = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleString("pt-BR", {
        timeZone: "America/Sao_Paulo",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

export const shortId = (id: string) => id.slice(0, 8).toUpperCase();
