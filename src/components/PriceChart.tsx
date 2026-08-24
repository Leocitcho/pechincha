"use client";

import type { PricePoint } from "@/lib/priceHistory";

/** Mini gráfico de linha do histórico de preço (SVG, sem libs) */
export default function PriceChart({ points }: { points: PricePoint[] }) {
  const W = 300;
  const H = 90;
  const prices = points.map((p) => p.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;

  const coords = points.map((p, i) => {
    const x = (i / (points.length - 1)) * W;
    const y = H - 6 - ((p.price - min) / range) * (H - 12);
    return [x, y] as const;
  });

  const path = coords.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

  // área sob a linha
  const area = `${path} L${W},${H} L0,${H} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-24 w-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a3e635" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#a3e635" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#areaFill)" />
      <path d={path} fill="none" stroke="#a3e635" strokeWidth="2" strokeLinejoin="round" />
      {/* ponto atual */}
      <circle
        cx={coords[coords.length - 1][0]}
        cy={coords[coords.length - 1][1]}
        r="3.5"
        fill="#a3e635"
        stroke="#09090b"
        strokeWidth="1.5"
      />
    </svg>
  );
}
