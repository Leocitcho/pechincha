// Faixas de preço (filtros de valor) do Pechincha.
// Cada faixa tem MIN e MAX — ex.: "até R$4,99" mostra de 1,99 a 4,99
// (não repete os produtos que já estão na faixa de 1,99).
export type PriceRange = { label: string; min: number; max: number };

export const priceRanges: PriceRange[] = [
  { label: "até R$1,99", min: 0, max: 1.99 },
  { label: "até R$4,99", min: 1.99, max: 4.99 },
  { label: "até R$9,99", min: 4.99, max: 9.99 },
  { label: "até R$59,99", min: 9.99, max: 59.99 },
  { label: "até R$99,99", min: 59.99, max: 99.99 },
  { label: "até R$499", min: 99.99, max: 499 },
  { label: "até R$999,99", min: 499, max: 999.99 },
  { label: "até R$1.999,99", min: 999.99, max: 1999.99 },
  { label: "até R$2.999,99", min: 1999.99, max: 2999.99 },
  { label: "até R$4.999,99", min: 2999.99, max: 4999.99 },
  { label: "até R$9.999,99", min: 4999.99, max: 9999.99 },
];

// Faixas que aparecem como "prateleiras de achadinhos" no topo da home
// (menor em cima, ordem crescente) — inclui até 99,99
export const homePriceRanges: PriceRange[] = priceRanges.slice(0, 5);

export const homePriceTitles: Record<number, string> = {
  1.99: "Achadinhos até R$1,99",
  4.99: "Até R$4,99",
  9.99: "Até R$9,99",
  59.99: "Até R$59,99",
  99.99: "Até R$99,99",
};

/** true se o produto está dentro da faixa (min < preço <= max) */
export function inRange(price: number, r: PriceRange): boolean {
  return price > r.min && price <= r.max;
}
