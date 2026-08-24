"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatBRL } from "@/lib/format";
import { discountPercent, type Deal } from "@/data/deals";
import type { PriceRange } from "@/data/prices";

/**
 * Prateleira de preço: produtos de UMA faixa (min < preço <= max) em
 * esteira horizontal. Mostra os produtos PERTO DO TETO da faixa.
 * No app (onOpen) os cards abrem o modal (zero navegação).
 */
export default function PriceShelf({
  range,
  title,
  deals,
  onOpen,
}: {
  range: PriceRange;
  title: string;
  deals: Deal[];
  onOpen?: (id: number) => void;
}) {
  const list = deals
    .filter((d) => d.price > range.min && d.price <= range.max)
    .sort((a, b) => b.price - a.price)
    .slice(0, 14);

  if (list.length === 0) return null;

  return (
    <section className="mt-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wide text-zinc-300">
          {title}
        </h2>
        <Link
          href={`/ofertas?max=${range.max}`}
          className="flex items-center text-xs font-semibold text-brand-400"
        >
          Ver todos <ChevronRight size={14} />
        </Link>
      </div>

      <div className="no-scrollbar -mx-4 mt-2.5 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-4 pb-1">
        {list.map((d) =>
          onOpen ? (
            <button
              key={`shelf-${d.id}`}
              type="button"
              onClick={() => onOpen(d.id)}
              className="w-32 shrink-0 snap-start overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 text-left transition-transform active:scale-[0.97]"
            >
              <ShelfCard d={d} />
            </button>
          ) : (
            <Link
              key={`shelf-${d.id}`}
              href={`/oferta?id=${d.id}`}
              className="w-32 shrink-0 snap-start overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 transition-transform active:scale-[0.97]"
            >
              <ShelfCard d={d} />
            </Link>
          ),
        )}
      </div>
    </section>
  );
}

function ShelfCard({ d }: { d: Deal }) {
  return (
    <>
      <div className="relative h-24 w-full overflow-hidden bg-zinc-950">
        {d.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={d.image}
            alt={d.title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            className={`flex h-full w-full items-center justify-center text-2xl ${d.tile}`}
          >
            {d.emoji}
          </div>
        )}
        <span className="absolute top-1.5 left-1.5 rounded-md bg-brand-400 px-1.5 py-0.5 text-[10px] font-extrabold text-zinc-950 shadow">
          -{discountPercent(d)}%
        </span>
      </div>
      <div className="p-2">
        <p className="line-clamp-2 text-[11px] font-semibold leading-tight text-zinc-100">
          {d.title}
        </p>
        <p className="mt-0.5 truncate text-[10px] text-zinc-500">{d.store}</p>
        <p className="mt-0.5 flex items-baseline gap-1">
          <span className="text-sm font-extrabold text-brand-400">
            {formatBRL(d.price)}
          </span>
          <span className="text-[10px] text-zinc-500 line-through">
            {formatBRL(d.originalPrice)}
          </span>
        </p>
      </div>
    </>
  );
}
