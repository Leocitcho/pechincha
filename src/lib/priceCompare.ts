import type { Deal } from "@/data/deals";
import { estimatedCommission } from "@/data/commission";

export type Offer = {
  deal: Deal;
  /** economia comparando com a mais cara do grupo */
  savingsVsMax: number;
  isBest: boolean;
  commission: number;
};

export type PriceGroup = {
  groupId: string;
  title: string;
  category: string;
  image?: string;
  offers: Offer[];
  best: Offer; // mais barata
  max: Offer; // mais cara
  savings: number; // melhor vs pior
  nLojas: number;
};

/** Agrupa as ofertas do mesmo produto (groupId) e monta a disputa de preço */
export function buildPriceGroups(deals: Deal[]): PriceGroup[] {
  const map = new Map<string, Deal[]>();
  for (const d of deals) {
    if (!d.groupId) continue;
    const arr = map.get(d.groupId) ?? [];
    arr.push(d);
    map.set(d.groupId, arr);
  }

  const groups: PriceGroup[] = [];
  for (const [groupId, arr] of map) {
    if (arr.length < 2) continue; // só compara se houver 2+ lojas
    const offers: Offer[] = arr
      .map((deal) => ({
        deal,
        isBest: false,
        savingsVsMax: 0,
        commission: estimatedCommission(deal.price, deal.network),
      }))
      .sort((a, b) => a.deal.price - b.deal.price);

    const maxPrice = offers[offers.length - 1].deal.price;
    offers.forEach((o) => {
      o.savingsVsMax = Math.round((maxPrice - o.deal.price) * 100) / 100;
      o.isBest = o === offers[0];
    });

    const best = offers[0];
    const max = offers[offers.length - 1];
    groups.push({
      groupId,
      title: best.deal.title,
      category: best.deal.category,
      image: best.deal.image,
      offers,
      best,
      max,
      savings: Math.round((max.deal.price - best.deal.price) * 100) / 100,
      nLojas: offers.length,
    });
  }
  return groups;
}

// cache simples: evita recalcular os grupos a cada render (24k+ produtos)
let cacheDeals: Deal[] | null = null;
let cacheGroups: PriceGroup[] | null = null;

/** Encontra o grupo de um produto (com cache p/ performance) */
export function findGroup(deals: Deal[], groupId?: string): PriceGroup | null {
  if (!groupId) return null;
  if (cacheDeals !== deals) {
    cacheDeals = deals;
    cacheGroups = buildPriceGroups(deals);
  }
  return cacheGroups!.find((g) => g.groupId === groupId) ?? null;
}
