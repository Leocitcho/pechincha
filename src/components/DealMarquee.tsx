"use client";

import Link from "next/link";
import { formatBRL } from "@/lib/format";
import { discountPercent, type Deal } from "@/data/deals";

/**
 * Esteira rolante no topo: maiores descontos, desliza sozinha.
 * No app (onOpen) os cards são <button> que abrem o modal —
 * zero navegação de rota (nunca quebra no WebView).
 */
export default function DealMarquee({
  deals,
  onOpen,
}: {
  deals: Deal[];
  onOpen?: (id: number) => void;
}) {
  const sample = [...deals]
    .sort((a, b) => discountPercent(b) - discountPercent(a))
    .slice(0, 14);
  if (sample.length === 0) return null;
  const loop = [...sample, ...sample];

  return (
    <div className="relative -mx-4 mt-5 overflow-hidden px-4">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-linear-to-r from-zinc-950 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-linear-to-l from-zinc-950 to-transparent" />

      <div className="marquee-track gap-3">
        {loop.map((deal, i) =>
          onOpen ? (
            <button
              key={`${deal.id}-${i}`}
              type="button"
              onClick={() => onOpen(deal.id)}
              className="w-36 shrink-0 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 text-left transition-transform active:scale-[0.97]"
            >
              <MarqueeCard deal={deal} />
            </button>
          ) : (
            <Link
              key={`${deal.id}-${i}`}
              href={`/oferta?id=${deal.id}`}
              className="w-36 shrink-0 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 transition-transform active:scale-[0.97]"
            >
              <MarqueeCard deal={deal} />
            </Link>
          ),
        )}
      </div>
    </div>
  );
}

function MarqueeCard({ deal }: { deal: Deal }) {
  return (
    <>
      <div className="relative h-28 w-full overflow-hidden bg-zinc-950">
        {deal.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={deal.image}
            alt={deal.title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            className={`flex h-full w-full items-center justify-center text-3xl ${deal.tile}`}
          >
            {deal.emoji}
          </div>
        )}
        <span className="absolute top-1.5 left-1.5 rounded-md bg-brand-400 px-1.5 py-0.5 text-[10px] font-extrabold text-zinc-950 shadow">
          -{discountPercent(deal)}%
        </span>
      </div>
      <div className="p-2">
        <p className="truncate text-xs font-semibold text-zinc-100">{deal.title}</p>
        <p className="truncate text-[10px] text-zinc-500">{deal.store}</p>
        <p className="mt-0.5 flex items-baseline gap-1">
          <span className="text-sm font-extrabold text-brand-400">
            {formatBRL(deal.price)}
          </span>
          <span className="text-[10px] text-zinc-500 line-through">
            {formatBRL(deal.originalPrice)}
          </span>
        </p>
      </div>
    </>
  );
}
