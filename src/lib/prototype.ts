/**
 * Modo PROTÓTIPO da venda online (padrão enquanto CHECKOUT_MODE não for "real").
 * Nele, a vitrine usa os cursos de exemplo (lib/catalog-fixture) e o checkout é só demonstração:
 * não cria pedido, não fala com gateway e não cobra nada. A versão completa (pedidos, Mercado Pago,
 * webhooks, painéis) está na branch "checkout" e precisa da migração 0003 no Supabase.
 */
export const isPrototype = process.env.CHECKOUT_MODE !== "real";
