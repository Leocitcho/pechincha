"use client";

import { BadgeCheck, TrendingDown, Store } from "lucide-react";
import { Browser } from "@capacitor/browser";
import { formatBRL } from "@/lib/format";
import { trackClick } from "@/lib/api";
import { useDeals } from "@/lib/useDeals";
import { findGroup } from "@/lib/priceCompare";

function isNativeApp(): boolean {
  return (
    typeof window !== "undefined" &&
    window.Capacitor?.isNativePlatform?.() === true
  );
}

async function openBuy(url: string, dealId: number) {
  trackClick(dealId);
  if (!isNativeApp()) return;
  try {
    await Browser.open({ url });
  } catch {
    try {
      window.open(url, "_system");
    } catch {
      window.location.href = url;
    }
  }
}

/**
 * Seção "Comparar preços": mostra TODAS as lojas que vendem o mesmo
 * produto (disputa de preços), destaca a mais barata e quanto dá
 * para economizar. O usuário compra na loja que quiser (nos ganhamos
 * comissão da loja escolhida).
 */
export default function PriceCompare({ groupId }: { groupId?: string }) {
  const { deals } = useDeals();
  const group = findGroup(deals, groupId);
  if (!group) return null;

  return (
    <section className="mt-6">
      <h2 className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-zinc-300">
        <BadgeCheck size={16} className="text-brand-400" />
        Comparar preços em {group.nLojas} lojas
      </h2>
      <p className="text-xs text-zinc-500">
        O mesmo produto, lojas diferentes — escolha a melhor
      </p>

      {/* economia total */}
      {group.savings > 0 && (
        <div className="mt-3 flex items-center gap-2 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs text-emerald-400">
          <TrendingDown size={15} className="shrink-0" />
          <span>
            <strong>Economize até {formatBRL(group.savings)}</strong> comprando
            na loja mais barata
          </span>
        </div>
      )}

      <div className="mt-3 space-y-2">
        {group.offers.map((offer) => {
          const d = offer.deal;
          const buyUrl = d.affiliateUrl ?? d.url;
          return (
            <div
              key={d.id}
              className={`rounded-2xl border p-3 ${
                offer.isBest
                  ? "border-brand-400/50 bg-brand-400/10"
                  : "border-zinc-800 bg-zinc-900"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    offer.isBest
                      ? "bg-brand-400 text-zinc-950"
                      : "bg-zinc-800 text-zinc-400"
                  }`}
                >
                  <Store size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-bold text-zinc-100">{d.store}</p>
                    {offer.isBest && (
                      <span className="rounded-full bg-brand-400 px-1.5 py-0.5 text-[9px] font-extrabold text-zinc-950">
                        MENOR PREÇO
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-500">
                    {d.network ? `via ${d.network}` : "loja parceira"}
                    {d.coupon ? ` · cupom ${d.coupon}` : ""}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p
                    className={`text-base font-extrabold ${
                      offer.isBest ? "text-brand-400" : "text-zinc-200"
                    }`}
                  >
                    {formatBRL(d.price)}
                  </p>
                  {offer.savingsVsMax > 0 && (
                    <p className="text-[10px] text-emerald-400">
                      -{formatBRL(offer.savingsVsMax)}
                    </p>
                  )}
                </div>
              </div>

              <a
                href={buyUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  if (isNativeApp()) e.preventDefault();
                  openBuy(buyUrl, d.id);
                }}
                className={`mt-2.5 block w-full rounded-xl py-2 text-center text-xs font-bold transition-colors ${
                  offer.isBest
                    ? "bg-brand-400 text-zinc-950 active:bg-brand-500"
                    : "border border-zinc-700 text-zinc-200 active:bg-zinc-800"
                }`}
              >
                Comprar na {d.store}
              </a>
            </div>
          );
        })}
      </div>
    </section>
  );
}
