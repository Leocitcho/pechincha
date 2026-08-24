"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Tag,
  Store,
  BadgePercent,
  Truck,
  PackageSearch,
  ShieldCheck,
  BellRing,
  TrendingDown,
} from "lucide-react";
import { discountPercent, savings } from "@/data/deals";
import { formatBRL } from "@/lib/format";
import { useDeals } from "@/lib/useDeals";
import { analyzePrice } from "@/lib/priceHistory";
import FavoriteButton from "@/components/FavoriteButton";
import StoreButton from "@/components/StoreButton";
import CopyButton from "@/components/CopyButton";
import Countdown from "@/components/Countdown";
import PriceChart from "@/components/PriceChart";
import PriceCompare from "@/components/PriceCompare";

const ALERTS_KEY = "pechincha_price_alerts";

/**
 * Conteúdo completo do produto (foto, preço, histórico, estoque, cupom,
 * ações, comparador e relacionados). Usado tanto na página /oferta
 * (web) quanto no modal do app — sem depender de navegação de rota.
 */
export default function DealDetail({
  dealId,
  onSelect,
}: {
  dealId: number;
  /** abre outro produto (usado pelas "relacionadas" dentro do modal) */
  onSelect?: (id: number) => void;
}) {
  const { deals, loading } = useDeals();
  const deal = deals.find((d) => d.id === dealId);

  // ── alerta de queda de preço ──
  const [alertActive, setAlertActive] = useState(false);
  const [priceDropped, setPriceDropped] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(ALERTS_KEY);
      const alerts = raw ? JSON.parse(raw) : {};
      if (alerts[dealId]) {
        setAlertActive(true);
        if (deal?.price !== undefined && deal.price < alerts[dealId].savedPrice)
          setPriceDropped(true);
      }
    } catch {
      // ignora
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dealId]);

  if (loading) {
    return (
      <div className="pb-4 pt-4">
        <div className="h-10 w-10 animate-pulse rounded-full bg-zinc-800" />
        <div className="mt-5 h-72 animate-pulse rounded-3xl bg-zinc-900" />
      </div>
    );
  }

  if (!deal) {
    return (
      <div className="pb-4 pt-4">
        <p className="mt-8 rounded-2xl border border-dashed border-zinc-700 p-6 text-center text-sm text-zinc-400">
          Oferta não encontrada (pode ter sido esgotada 😕)
        </p>
      </div>
    );
  }

  const off = discountPercent(deal);
  const saved = savings(deal);
  const buyUrl = deal.affiliateUrl ?? deal.url;
  const analysis = analyzePrice(deal);
  // RECOMENDAÇÕES COM LOOP INFINITO:
  // 1º TODOS os produtos da MESMA categoria (similares)
  // 2º quando acabar, continua com produtos ALEATÓRIOS de outras categorias
  const sameCat = useMemo(
    () =>
      deals
        .filter(
          (d) => d.id !== deal.id && d.category === deal.category,
        )
        .filter((d) => !d.groupId || d.bestPrice),
    [deals, deal],
  );
  const others = useMemo(
    () =>
      deals
        .filter((d) => d.id !== deal.id && d.category !== deal.category)
        .filter((d) => !d.groupId || d.bestPrice)
        .sort(() => Math.random() - 0.5),
    [deals, deal],
  );
  // junta: mesma categoria primeiro, depois aleatórios (sem repetir)
  const relatedAll = useMemo(
    () => [...sameCat, ...others].filter((d, i, arr) => arr.indexOf(d) === i),
    [sameCat, others],
  );

  // loop infinito: mostra 8 por vez, carrega mais ao rolar (sentinela)
  const [relVisible, setRelVisible] = useState(8);
  const relSentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setRelVisible(8); // reseta ao trocar de produto
  }, [dealId]);
  useEffect(() => {
    const el = relSentinelRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting)
          setRelVisible((v) => Math.min(v + 8, relatedAll.length));
      },
      { rootMargin: "200px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [relVisible, relatedAll.length, dealId]);

  const related = relatedAll.slice(0, relVisible);

  const toggleAlert = () => {
    try {
      const raw = localStorage.getItem(ALERTS_KEY);
      const alerts = raw ? JSON.parse(raw) : {};
      if (alerts[dealId]) {
        delete alerts[dealId];
        setAlertActive(false);
        setPriceDropped(false);
      } else {
        alerts[dealId] = { savedPrice: deal.price, date: new Date().toISOString() };
        setAlertActive(true);
      }
      localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));
    } catch {
      // ignora
    }
  };

  return (
    <div className="pb-4">
      {/* Foto do produto */}
      {deal.image ? (
        <div className="relative overflow-hidden rounded-3xl bg-zinc-950">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={deal.image}
            alt={deal.title}
            className="aspect-[4/3] w-full object-cover"
          />
          <div className="absolute top-3 right-3 flex flex-col items-end gap-1.5">
            <span className="rounded-full bg-brand-400 px-3 py-1.5 text-sm font-extrabold text-zinc-950 shadow-lg">
              -{off}%
            </span>
            <Countdown expiresAt={deal.expiresAt} />
          </div>
        </div>
      ) : (
        <div className="flex items-start justify-between gap-3">
          <div
            className={`flex h-20 w-20 items-center justify-center rounded-3xl text-4xl ${deal.tile}`}
          >
            {deal.emoji}
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <span className="rounded-full bg-brand-400 px-3 py-1.5 text-sm font-extrabold text-zinc-950">
              -{off}%
            </span>
            <Countdown expiresAt={deal.expiresAt} />
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 rounded-full bg-zinc-800 px-2.5 py-1 text-[11px] font-semibold text-zinc-300">
          <Tag size={11} />
          {deal.category}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-zinc-800 px-2.5 py-1 text-[11px] font-semibold text-zinc-300">
          <Store size={11} />
          {deal.store}
        </span>
        {deal.badge && (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-400">
            <BadgePercent size={11} />
            {deal.badge}
          </span>
        )}
      </div>

      <h1 className="mt-3 text-xl font-bold text-zinc-50">{deal.title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-zinc-400">
        {deal.description}
      </p>

      {/* Preços */}
      <div className="mt-5 rounded-2xl bg-zinc-950/60 p-4">
        <p className="text-xs text-zinc-500 line-through">
          {formatBRL(deal.originalPrice)}
        </p>
        <div className="mt-1 flex items-end justify-between gap-3">
          <p className="text-3xl font-extrabold text-brand-400">
            {formatBRL(deal.price)}
          </p>
          <p className="text-right text-xs leading-snug text-emerald-400">
            Você economiza
            <br />
            <strong>{formatBRL(saved)} ({off}%)</strong>
          </p>
        </div>
      </div>

      {/* Histórico de preço */}
      <div className="mt-4 rounded-2xl bg-zinc-950/40 p-3.5">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
            Histórico de preço (30 dias)
          </p>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
              analysis.isLowest
                ? "bg-emerald-500/15 text-emerald-400"
                : "bg-zinc-800 text-zinc-300"
            }`}
          >
            {analysis.verdictEmoji} {analysis.verdict}
          </span>
        </div>
        <div className="mt-2">
          <PriceChart points={analysis.hist} />
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-400">
          <span>
            Mín: <strong className="text-emerald-400">{formatBRL(analysis.min)}</strong>
          </span>
          <span>
            Média: <strong className="text-zinc-200">{formatBRL(analysis.avg)}</strong>
          </span>
          <span>
            Máx: <strong className="text-zinc-300">{formatBRL(analysis.max)}</strong>
          </span>
        </div>
      </div>

      {/* Alerta de queda de preço */}
      <button
        type="button"
        onClick={toggleAlert}
        className={`mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border py-2.5 text-xs font-semibold transition-colors ${
          alertActive
            ? "border-brand-400/50 bg-brand-400/10 text-brand-400"
            : "border-zinc-700 bg-zinc-950/40 text-zinc-300 active:bg-zinc-900"
        }`}
      >
        {priceDropped ? (
          <>
            <TrendingDown size={14} className="text-emerald-400" />
            <span className="text-emerald-400">
              O preço caiu! Você está vendo o menor valor 🎉
            </span>
          </>
        ) : alertActive ? (
          <>
            <BellRing size={14} />
            Alerta ativo — avisaremos se o preço cair
          </>
        ) : (
          <>
            <BellRing size={14} />
            Me avise quando o preço cair
          </>
        )}
      </button>

      {/* Estoque + entrega */}
      <div className="mt-3 space-y-2 rounded-2xl bg-zinc-950/40 p-3.5 text-xs text-zinc-400">
        {typeof deal.units === "number" && (
          <p className="flex items-center gap-2">
            <PackageSearch size={14} className="text-emerald-400" />
            <span className="font-semibold text-emerald-400">
              {deal.units === 1
                ? "Só 1 unidade restante neste preço"
                : deal.units <= 9
                  ? `Só ${deal.units} unidades restantes neste preço`
                  : `${deal.units} unidades neste preço`}
            </span>
          </p>
        )}
        {deal.delivery && (
          <p className="flex items-center gap-2">
            <Truck size={14} className="text-zinc-500" />
            {deal.delivery} dias
            {deal.shipping && (
              <span
                className={
                  deal.shipping === "Grátis"
                    ? "font-semibold text-brand-400"
                    : ""
                }
              >
                · {deal.shipping}
              </span>
            )}
          </p>
        )}
        <p className="flex items-center gap-2 text-[11px] text-zinc-600">
          <ShieldCheck size={13} />
          Estoque e prazo informados pela loja. Podem mudar após o clique.
        </p>
      </div>

      {/* Cupom */}
      {deal.coupon && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border-2 border-dashed border-brand-400/40 bg-brand-400/10 p-3">
          <div>
            <p className="text-[11px] font-medium text-zinc-400">
              Use o cupom no checkout
            </p>
            <p className="font-mono text-sm font-bold tracking-wider text-brand-400">
              {deal.coupon}
            </p>
          </div>
          <CopyButton code={deal.coupon} />
        </div>
      )}

      {/* Ações */}
      <div className="mt-5 space-y-2.5">
        <StoreButton productId={deal.id} url={buyUrl} network={deal.network} />
        <FavoriteButton id={deal.id} />
      </div>

      {/* Disputa de preços */}
      <PriceCompare groupId={deal.groupId} />

      {/* Recomendações: mesma área + outras, loop infinito */}
      {related.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-1 text-sm font-bold uppercase tracking-wide text-zinc-300">
            {relVisible <= sameCat.length
              ? `Similares — ${deal.category}`
              : "Continue explorando"}
          </h2>
          <p className="mb-3 text-xs text-zinc-500">
            Continue olhando produtos da mesma área
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {related.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => onSelect?.(r.id)}
                className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 text-left transition-transform active:scale-[0.98]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-950">
                  {r.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={r.image}
                      alt={r.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div
                      className={`flex h-full w-full items-center justify-center text-3xl ${r.tile}`}
                    >
                      {r.emoji}
                    </div>
                  )}
                  <span className="absolute top-1.5 left-1.5 rounded bg-brand-400 px-1 py-0.5 text-[10px] font-extrabold text-zinc-950">
                    -{discountPercent(r)}%
                  </span>
                </div>
                <div className="p-2">
                  <p className="line-clamp-2 text-[11px] font-semibold leading-snug text-zinc-100">
                    {r.title}
                  </p>
                  <p className="mt-0.5 truncate text-[10px] text-zinc-500">
                    {r.store}
                  </p>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-sm font-extrabold text-brand-400">
                      {formatBRL(r.price)}
                    </span>
                    <span className="text-[10px] text-zinc-500 line-through">
                      {formatBRL(r.originalPrice)}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
          {relVisible < relatedAll.length && (
            <div ref={relSentinelRef} className="mt-3 flex justify-center py-2">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-400/30 border-t-brand-400" />
            </div>
          )}
        </section>
      )}
    </div>
  );
}
