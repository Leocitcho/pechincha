"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, Truck } from "lucide-react";
import { useFavorites } from "@/lib/favorites";
import { formatBRL } from "@/lib/format";
import { discountPercent, type Deal } from "@/data/deals";
import Countdown from "./Countdown";

export default function DealCard({ deal }: { deal: Deal }) {
  const { isFavorite, toggle } = useFavorites();
  const fav = isFavorite(deal.id);
  const off = discountPercent(deal);

  return (
    <motion.div layout>
      <Link
        href={`/oferta?id=${deal.id}`}
        className="block rounded-2xl border border-zinc-800 bg-zinc-900 p-3 shadow-sm transition-colors active:bg-zinc-800/70"
      >
        {/* Linha de cima: selos de urgência */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-brand-400/15 px-2 py-0.5 text-[11px] font-bold text-brand-400">
            -{off}%
          </span>
          {deal.badge && (
            <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[11px] font-semibold text-zinc-300">
              {deal.badge}
            </span>
          )}
          <Countdown expiresAt={deal.expiresAt} />
        </div>

        <div className="mt-2.5 flex items-center gap-3">
          {deal.image ? (
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-zinc-950">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={deal.image}
                alt={deal.title}
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <span className="absolute bottom-1 left-1 rounded-md bg-brand-400 px-1.5 py-0.5 text-[10px] font-extrabold text-zinc-950 shadow">
                -{off}%
              </span>
            </div>
          ) : (
            <div
              className={`relative flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl text-2xl ${deal.tile}`}
            >
              {deal.emoji}
              <span className="absolute -top-1 -left-1 rounded-full bg-emerald-500 px-1.5 py-0.5 text-[9px] font-bold text-white shadow-sm">
                -{off}%
              </span>
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-zinc-50">
              {deal.title}
            </p>
            <p className="truncate text-xs text-zinc-400">
              {deal.store} · {deal.category}
            </p>
            <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="text-base font-extrabold text-brand-400">
                {formatBRL(deal.price)}
              </span>
              <span className="text-xs text-zinc-500 line-through">
                {formatBRL(deal.originalPrice)}
              </span>
            </div>
          </div>

          <button
            type="button"
            aria-label={fav ? "Remover dos favoritos" : "Adicionar aos favoritos"}
            onClick={(e) => {
              e.preventDefault();
              toggle(deal.id);
            }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-zinc-600 transition-colors active:bg-zinc-800"
          >
            <Heart
              size={19}
              className={fav ? "fill-rose-500 text-rose-500" : "text-zinc-600"}
            />
          </button>
        </div>

        {/* Linha de baixo: estoque + entrega (como no site) */}
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-zinc-400">
          {typeof deal.units === "number" && (
            <span className="text-emerald-400">
              {deal.units === 1
                ? "só 1 un. neste preço"
                : deal.units <= 9
                  ? `só ${deal.units} un. neste preço`
                  : `${deal.units} un. neste preço`}
            </span>
          )}
          {deal.delivery && (
            <span className="inline-flex items-center gap-1">
              <Truck size={11} />
              {deal.delivery}
              {deal.shipping && (
                <span className={deal.shipping === "Grátis" ? "text-brand-400" : ""}>
                  · {deal.shipping}
                </span>
              )}
            </span>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
