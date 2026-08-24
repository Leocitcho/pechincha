"use client";

import Link from "next/link";
import { Heart, ThumbsUp, Truck, Ticket } from "lucide-react";
import { formatBRL } from "@/lib/format";
import { discountPercent, type Deal } from "@/data/deals";
import { useFavorites } from "@/lib/favorites";
import { useLikes } from "@/lib/likes";

/**
 * Grade de produtos (2 por linha) com engajamento e selos.
 * Se `onOpen` existe (app), o card é um <button> que abre o modal
 * (zero navegação de rota = nunca quebra no WebView).
 * Sem `onOpen` (web), é um <Link> normal.
 */
export default function DealGrid({
  deals,
  limit = 20,
  onOpen,
}: {
  deals: Deal[];
  limit?: number;
  onOpen?: (id: number) => void;
}) {
  const { isFavorite, toggle } = useFavorites();
  const { isLiked, toggle: toggleLike, totalLikes } = useLikes();
  const list = deals.slice(0, limit);
  if (list.length === 0) return null;

  const lojasPorGrupo = new Map<string, number>();
  for (const d of list) {
    if (d.groupId)
      lojasPorGrupo.set(d.groupId, (lojasPorGrupo.get(d.groupId) ?? 0) + 1);
  }

  return (
    <div className="grid grid-cols-2 gap-2.5">
      {list.map((d) => {
        const off = discountPercent(d);
        const fav = isFavorite(d.id);
        const liked = isLiked(d.id);
        const likes = totalLikes(d.id);
        const freeShip = d.shipping === "Grátis";
        const nLojas = d.groupId ? lojasPorGrupo.get(d.groupId) ?? 0 : 0;

        return (
          <div
            key={`grid-${d.id}`}
            className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 transition-transform active:scale-[0.98]"
          >
            {onOpen ? (
              <button
                type="button"
                onClick={() => onOpen(d.id)}
                className="block w-full text-left"
              >
                <CardContent d={d} off={off} freeShip={freeShip} nLojas={nLojas} />
              </button>
            ) : (
              <Link href={`/oferta?id=${d.id}`} className="block">
                <CardContent d={d} off={off} freeShip={freeShip} nLojas={nLojas} />
              </Link>
            )}

            {/* ações: curtir + favoritar */}
            <div className="flex items-center justify-between border-t border-zinc-800/70 px-2.5 py-1.5">
              <button
                type="button"
                onClick={() => toggleLike(d.id)}
                className={`flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold transition-colors ${
                  liked
                    ? "bg-brand-400/15 text-brand-400"
                    : "text-zinc-500 active:bg-zinc-800"
                }`}
              >
                <ThumbsUp size={13} className={liked ? "fill-brand-400" : ""} />
                {likes >= 1000 ? `${(likes / 1000).toFixed(1)}k` : likes}
              </button>
              <button
                type="button"
                aria-label={fav ? "Remover dos desejos" : "Adicionar aos desejos"}
                onClick={() => toggle(d.id)}
                className="flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold text-zinc-500 transition-colors active:bg-zinc-800"
              >
                <Heart size={13} className={fav ? "fill-rose-500 text-rose-500" : ""} />
                {fav ? "Desejo" : "Desejar"}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function CardContent({
  d,
  off,
  freeShip,
  nLojas,
}: {
  d: Deal;
  off: number;
  freeShip: boolean;
  nLojas: number;
}) {
  return (
    <>
      {/* foto */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-950">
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
            className={`flex h-full w-full items-center justify-center text-4xl ${d.tile}`}
          >
            {d.emoji}
          </div>
        )}
        <span className="absolute top-2 left-2 rounded-md bg-brand-400 px-1.5 py-0.5 text-[11px] font-extrabold text-zinc-950 shadow">
          -{off}%
        </span>
        {nLojas >= 2 && (
          <span className="absolute bottom-2 left-2 inline-flex items-center gap-0.5 rounded-md bg-zinc-950/85 px-1.5 py-0.5 text-[9px] font-extrabold text-brand-400 shadow backdrop-blur">
            🆚 {nLojas} lojas
          </span>
        )}
      </div>

      {/* texto */}
      <div className="p-2.5">
        <p className="line-clamp-2 min-h-[2.4em] text-xs font-semibold leading-snug text-zinc-100">
          {d.title}
        </p>
        <p className="mt-1 truncate text-[10px] text-zinc-500">
          {d.store} · {d.category}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-1">
          {freeShip && (
            <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold text-emerald-400">
              <Truck size={9} /> Frete grátis
            </span>
          )}
          {d.coupon && (
            <span className="inline-flex items-center gap-0.5 rounded bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-400">
              <Ticket size={9} /> {d.coupon}
            </span>
          )}
        </div>
        <div className="mt-1.5 flex items-baseline gap-1.5">
          <span className="text-sm font-extrabold text-brand-400">
            {formatBRL(d.price)}
          </span>
          <span className="text-[10px] text-zinc-500 line-through">
            {formatBRL(d.originalPrice)}
          </span>
        </div>
        {nLojas >= 2 ? (
          <p className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-brand-400/10 px-1.5 py-0.5 text-[10px] font-extrabold text-brand-400">
            🆚 Comparar em {nLojas} lojas
          </p>
        ) : (
          d.delivery && (
            <p className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-zinc-800 px-1.5 py-0.5 text-[10px] font-bold text-zinc-400">
              🚚 {d.delivery}
              {d.shipping ? ` · ${d.shipping}` : ""}
            </p>
          )
        )}
      </div>
    </>
  );
}
