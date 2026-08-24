// ─────────────────────────────────────────────────────────────
//  COMISSÕES POR REDE DE AFILIADOS (% ) — VALORES ATUAIS
//  Pesquisa de mercado (2025–2026), fontes em COMPARATIVO-COMISSOES.md.
//  Usado para calcular o "retorno" de cada produto (preço × taxa)
//  e priorizá-lo no app: o que rende mais aparece primeiro.
//
//  ⚠️ Estas são MÉDIAS realistas por rede. A taxa real varia por
//  categoria e muda com frequência — confirme no seu painel de
//  cada programa e ajuste aqui quando souber a sua.
// ─────────────────────────────────────────────────────────────
export const COMMISSION: Record<string, number> = {
  // ── programas diretos ─────────────────────────────────────
  amazon: 8,          // 7%–13% (eletrônicos 8%, moda/pet 11%, beleza/saúde 13%)
  shopee: 12,         // 4%–20% (itens < R$80 pagam 20%; média ponderada ~12%)
  mercadolivre: 6,    // 2%–16% (eletrônicos 1-3%, beleza 7-16%; média ~6%)
  magalu: 6,          // 2%–12% (smartphone 2-4%, moda 8-12%; média ~6%)
  aliexpress: 6,      // 3%–9% (casa/moda/acessórios 8%, eletrônicos 3-5%; média ~6%)
  shein: 8,           // até 20% novos / ~2% existentes (média ponderada ~8%)
  iherb: 5,           // 5% fixo (sem mínimo de saque)
  hotmart: 50,        // 20%–80% (o produtor define; média ~50% em digitais)
  kiwify: 50,         // 20%–80% (digitais)
  udemy: 25,          // 10%–30% (digitais/cursos)
  temu: 15,           // 10%–30% + bônus (média ~15%)
  // ── Viagem (ticket alto — vale a comissão mesmo em %) ─────
  decolar: 2.5,       // Decolar via Awin (2,5%, cookie 30 dias)
  booking: 4,         // Booking.com via Awin (~4%)
  localiza: 6,        // Localiza via Awin (6%)
  azul: 3,            // Azul Viagens via Awin (3%)
  getyourguide: 5,    // GetYourGuide via Actionpay (3,5–8%)
  segurspromo: 30,    // Seguros Promo — seguro viagem (30%!)
  // ── via Lomadee (agregador) ────────────────────────────────
  lomadee: 6,         // 1%–15% (média ~5-8%; varia por loja/produto)
};

/** Taxa de uma rede (0 se não houver rede = sem comissão) */
export function takeRate(network?: string): number {
  if (!network) return 0;
  return COMMISSION[network] ?? 0;
}

/** Comissão estimada em R$ de um produto (preço × taxa) */
export function estimatedCommission(price: number, network?: string): number {
  return price * (takeRate(network) / 100);
}

/** true se a loja/rede gera comissão (existe no app) */
export function hasCommission(network?: string): boolean {
  return takeRate(network) > 0;
}
