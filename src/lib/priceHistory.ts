import type { Deal } from "@/data/deals";

export type PricePoint = { date: string; price: number };

/**
 * Gera um histórico de preço determinístico (últimos ~30 dias)
 * que termina exatamente no preço atual do produto.
 * Sem backend, usamos uma série simulada estável por produto —
 * quando o Supabase entrar, isso vira dado real do banco.
 */
export function priceHistory(deal: Deal): PricePoint[] {
  const points: PricePoint[] = [];
  const now = new Date();
  const seed = deal.id * 31 + Math.round(deal.originalPrice * 7);
  let prev = deal.originalPrice;

  for (let i = 30; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const t = seed + i * 17;
    // ruído suave determinístico (0..1)
    const raw = Math.sin(t * 12.9898) * 43758.5453;
    const noise = raw - Math.floor(raw);
    const walk = 1 + (noise - 0.45) * 0.035;
    prev = Math.max(
      deal.price * 0.92,
      Math.min(deal.originalPrice * 1.0, prev * walk),
    );
    const value = i === 0 ? deal.price : prev;
    points.push({
      date: d.toISOString().slice(0, 10),
      price: Math.round(value * 100) / 100,
    });
  }
  return points;
}

export type PriceAnalysis = {
  hist: PricePoint[];
  min: number;
  max: number;
  avg: number;
  isLowest: boolean;
  verdict: string;
  verdictEmoji: string;
};

/** Analisa o histórico: menor preço, momento de compra etc. */
export function analyzePrice(deal: Deal): PriceAnalysis {
  const hist = priceHistory(deal);
  const prices = hist.map((p) => p.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const avg = prices.reduce((a, b) => a + b, 0) / prices.length;

  let verdict: string;
  let verdictEmoji: string;
  if (deal.price <= min + 0.5) {
    verdict = "Menor preço do período";
    verdictEmoji = "🏆";
  } else if (deal.price <= avg) {
    verdict = "Bom momento para comprar";
    verdictEmoji = "👍";
  } else {
    verdict = "Aguardando cair mais";
    verdictEmoji = "⏳";
  }

  return {
    hist,
    min,
    max,
    avg,
    isLowest: deal.price <= min + 0.5,
    verdict,
    verdictEmoji,
  };
}
