// ── Rastreador de interesses do usuário ─────────────────────
// Registra o que a pessoa BUSCA e CLICA (produtos, categorias,
// lojas) no localStorage. O app usa isso para mostrar "Para você"
// no topo — os tipos de produto que a pessoa gosta.
//
// IMPORTANTE: este módulo é 100% funções puras (sem JSX) para
// não quebrar o SSR do Next.

type Tracker = {
  /** categorias com peso (quantas vezes interagiu) */
  categories: Record<string, number>;
  /** lojas com peso */
  stores: Record<string, number>;
  /** termos buscados (recentes primeiro) */
  searches: string[];
};

const KEY = "pechincha_interests";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function load(): Tracker {
  if (!isBrowser()) return { categories: {}, stores: {}, searches: [] };
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignora
  }
  return { categories: {}, stores: {}, searches: [] };
}

function save(t: Tracker) {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(t));
  } catch {
    // ignora
  }
}

export type TrackerDeal = {
  id: number;
  category: string;
  store: string;
};

export function recordDealInteraction(deal: TrackerDeal) {
  const t = load();
  t.categories[deal.category] = (t.categories[deal.category] ?? 0) + 1;
  t.stores[deal.store] = (t.stores[deal.store] ?? 0) + 1;
  save(t);
}

export function recordSearch(term: string) {
  const t = load();
  t.searches = [term, ...t.searches.filter((s) => s !== term)].slice(0, 12);
  save(t);
}

/** top categorias por interesse (para montar o "Para você") */
export function topCategories(limit = 4): string[] {
  if (!isBrowser()) return [];
  const t = load();
  return Object.entries(t.categories)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([c]) => c);
}

export function hasInterests(): boolean {
  if (!isBrowser()) return false;
  const t = load();
  return Object.keys(t.categories).length > 0 || t.searches.length > 0;
}
