/**
 * Modo de DEMONSTRAÇÃO do checkout (NEXT_PUBLIC_CHECKOUT_MODE=demo, o padrão enquanto não houver gateway real).
 * Nele, a vitrine usa os cursos de exemplo, o pagamento é simulado por lib/payments/mock.ts e o estado
 * (conta, pedidos, matrículas) fica só no navegador. Nada é cobrado nem enviado para fora.
 */
export const isDemoMode = (process.env.NEXT_PUBLIC_CHECKOUT_MODE ?? "demo") === "demo";
