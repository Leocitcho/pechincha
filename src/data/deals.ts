// Ponto de entrada único dos dados do radar.
// Mantém a API antiga (import { deals, categories, discountPercent } de "@/data/deals")
// agora com o catálogo gigante gerado em ./catalog.
export type { Deal } from "./types";
export { categories, categoryStyle, defaultTile } from "./categories";
export { deals, trending } from "./catalog";
export { STORES, storeByName } from "./stores";
export {
  COMMISSION,
  takeRate,
  estimatedCommission,
  hasCommission,
} from "./commission";

import type { Deal } from "./types";

export function discountPercent(deal: Deal): number {
  if (!deal.originalPrice || deal.originalPrice <= 0) return 0;
  return Math.round((1 - deal.price / deal.originalPrice) * 100);
}

export function savings(deal: Deal): number {
  return Math.max(0, deal.originalPrice - deal.price);
}
