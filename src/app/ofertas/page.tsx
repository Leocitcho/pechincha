"use client";

import Link from "next/link";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Heart,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { categories, discountPercent } from "@/data/deals";
import { priceRanges, inRange, type PriceRange } from "@/data/prices";
import { segments, segmentById } from "@/data/segments";
import { useDeals } from "@/lib/useDeals";
import { useFavorites } from "@/lib/favorites";
import DealGrid from "@/components/DealGrid";
import DealModal from "@/components/DealModal";
import { recordSearch } from "@/lib/tracker";

type SortKey = "discount" | "price" | "recent";

const sortOptions: { key: SortKey; label: string }[] = [
  { key: "discount", label: "Maior desconto" },
  { key: "price", label: "Menor preço" },
  { key: "recent", label: "Mais recentes" },
];

const PAGE = 30;

// ── busca precisa ────────────────────────────────────────────
function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function tokensOf(q: string): string[] {
  return normalize(q).split(/\s+/).filter(Boolean);
}

/** cada palavra do termo precisa existir (busca "e" = mais exata) */
function matchesQuery(deal: { title: string; store: string; category: string }, q: string): boolean {
  const tokens = tokensOf(q);
  if (tokens.length === 0) return true;
  const hay = normalize(`${deal.title} ${deal.store} ${deal.category}`);
  return tokens.every((t) => {
    // números: casa com o número inteiro (evita "50" achar "500")
    if (/^\d+$/.test(t)) {
      return new RegExp(`(^|\\D)${t}(\\D|$)`).test(hay);
    }
    return hay.includes(t);
  });
}

/** relevância: título que começa/contém o termo inteiro vem primeiro */
function searchScore(deal: { title: string }, q: string): number {
  const t = normalize(deal.title);
  const phrase = normalize(q);
  const tokens = tokensOf(q);
  let score = 0;
  if (t === phrase) score += 100;
  else if (t.startsWith(phrase)) score += 60;
  else if (t.includes(phrase)) score += 40;
  score += tokens.filter((tok) => t.includes(tok)).length * 10;
  return score;
}

function OfertasContent() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("cat") ?? "Todos";
  const initialQ = searchParams.get("q") ?? "";
  const initialStore = searchParams.get("store") ?? "Todas";
  const initialMax = Number(searchParams.get("max")) || null;
  const initialSeg = searchParams.get("seg") ?? "";
  const initialSegObj = segmentById(initialSeg);

  const { deals, loading } = useDeals();
  const { favorites } = useFavorites();

  const [query, setQuery] = useState(initialQ);
  // categorias selecionadas (multi-seleção — combina quantas quiser)
  const [cats, setCats] = useState<string[]>(
    initialSegObj?.cats?.length ? initialSegObj.cats : initialCat !== "Todos" ? [initialCat] : [],
  );
  // lojas selecionadas (multi-seleção)
  const [selectedStores, setSelectedStores] = useState<string[]>(
    initialStore !== "Todas" ? [initialStore] : [],
  );
  // faixa personalizada (valores digitados pelo usuário)
  const [minPrice, setMinPrice] = useState<number | null>(null);
  const [maxPrice, setMaxPrice] = useState<number | null>(initialMax);
  // faixa pré-definida (min+max — ex.: 1,99 a 4,99)
  const [selectedRange, setSelectedRange] = useState<PriceRange | null>(null);
  const [freeShip, setFreeShip] = useState(false);
  const [fastShip, setFastShip] = useState(false);
  const [sort, setSort] = useState<SortKey>("discount");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [visible, setVisible] = useState(PAGE);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [openDealId, setOpenDealId] = useState<number | null>(null);

  const storeCount = new Set(deals.map((d) => d.store)).size;
  const stores = useMemo(
    () => Array.from(new Set(deals.map((d) => d.store))).sort(),
    [deals],
  );

  // contagem de filtros ativos (para o selinho no botão Filtros)
  const activeCount =
    cats.length +
    selectedStores.length +
    (selectedRange !== null ? 1 : 0) +
    (maxPrice !== null ? 1 : 0) +
    (minPrice !== null ? 1 : 0) +
    (freeShip ? 1 : 0) +
    (fastShip ? 1 : 0) +
    (onlyFavorites ? 1 : 0) +
    (query.trim() !== "" ? 1 : 0);

  const filtered = useMemo(() => {
    const q = query.trim();
    const list = deals.filter((deal) => {
      const mq = q === "" || matchesQuery(deal, q);
      const mc = cats.length === 0 || cats.includes(deal.category);
      const ms = selectedStores.length === 0 || selectedStores.includes(deal.store);
      const mp =
        (selectedRange === null || inRange(deal.price, selectedRange)) &&
        (minPrice === null || deal.price >= minPrice) &&
        (maxPrice === null || deal.price <= maxPrice);
      const mf = !freeShip || deal.shipping === "Grátis";
      const mfast = !fastShip || (deal.delivery ?? "").includes("Nacional");
      return mq && mc && ms && mp && mf && mfast;
    });

    return [...list].sort((a, b) => {
      // com busca, relevância primeiro; depois o critério escolhido
      if (q !== "") {
        const rel = searchScore(b, q) - searchScore(a, q);
        if (rel !== 0) return rel;
      }
      if (sort === "discount") return discountPercent(b) - discountPercent(a);
      if (sort === "price") return a.price - b.price;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  }, [deals, query, cats, selectedStores, selectedRange, minPrice, maxPrice, freeShip, fastShip, sort]);

  // um card por PRODUTO (não por loja): mostra o melhor preço do grupo,
  // com o badge "🆚 X lojas" — a disputa completa fica no detalhe
  const uniqueFiltered = useMemo(
    () => filtered.filter((d) => !d.groupId || d.bestPrice),
    [filtered],
  );

  // rastreia o termo buscado (com debounce)
  useEffect(() => {
    const q = query.trim();
    if (q.length >= 2) {
      const t = setTimeout(() => recordSearch(q), 600);
      return () => clearTimeout(t);
    }
  }, [query]);

  // volta ao início quando os filtros mudam
  useEffect(() => {
    setVisible(PAGE);
  }, [query, cats, selectedStores, selectedRange, minPrice, maxPrice, freeShip, fastShip, sort, onlyFavorites]);

  // scroll infinito
  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) setVisible((v) => v + PAGE);
      },
      { rootMargin: "300px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [filtered.length, visible]);

  const clearFilters = () => {
    setCats([]);
    setSelectedStores([]);
    setSelectedRange(null);
    setMaxPrice(null);
    setMinPrice(null);
    setFreeShip(false);
    setFastShip(false);
    setSort("discount");
    setOnlyFavorites(false);
    setQuery("");
  };

  const chipCls = (active: boolean) =>
    `shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
      active
        ? "bg-brand-400 text-zinc-950"
        : "border border-zinc-800 bg-zinc-900 text-zinc-400"
    }`;

  const activeChipCls =
    "inline-flex items-center gap-1 rounded-full bg-brand-400/15 px-2.5 py-1 text-[11px] font-semibold text-brand-400";

  // toggle multi-seleção (adiciona/remove)
  const toggleCat = (c: string) =>
    setCats((prev) => prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]);
  const toggleStore = (s: string) =>
    setSelectedStores((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);

  return (
    <div className="pb-4">
      <header className="flex items-center justify-between pt-4">
        <div>
          <h1 className="text-xl font-extrabold text-zinc-50">Ofertas</h1>
          <p className="text-xs text-zinc-500">
            {loading
              ? "varrendo os preços..."
              : `${uniqueFiltered.length} produtos comparados`}
          </p>
        </div>
      </header>

      {/* Busca + botões */}
      <div className="mt-4 flex gap-2">
        <label className="flex flex-1 items-center gap-2 rounded-2xl border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 focus-within:border-brand-400/60">
          <Search size={17} className="shrink-0 text-zinc-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar produto ou loja..."
            className="w-full bg-transparent text-sm text-zinc-100 outline-none placeholder:text-zinc-500"
          />
        </label>

        {/* Botão FILTROS */}
        <button
          type="button"
          onClick={() => setFiltersOpen((v) => !v)}
          className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition-colors ${
            filtersOpen || activeCount > 0
              ? "border-brand-400/50 bg-brand-400/15 text-brand-400"
              : "border-zinc-700 bg-zinc-900 text-zinc-400"
          }`}
          aria-label="Filtros"
        >
          <SlidersHorizontal size={18} />
          {activeCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-400 px-1 text-[10px] font-extrabold text-zinc-950">
              {activeCount}
            </span>
          )}
        </button>

        <button
          type="button"
          aria-label="Somente favoritas"
          onClick={() => setOnlyFavorites((v) => !v)}
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition-colors ${
            onlyFavorites
              ? "border-rose-500/40 bg-rose-500/15 text-rose-400"
              : "border-zinc-700 bg-zinc-900 text-zinc-500"
          }`}
        >
          <Heart size={18} className={onlyFavorites ? "fill-rose-400" : ""} />
        </button>
      </div>

      {/* PAINEL DE FILTROS (tudo em um lugar) */}
      {filtersOpen && (
        <div className="mt-3 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-zinc-100">Filtros</h2>
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-zinc-500 active:text-zinc-300"
            >
              Limpar tudo
            </button>
          </div>

          {/* Segmento: atalho que marca as categorias do tema */}
          <p className="mt-4 mb-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
            Segmento (marca as categorias do tema)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {segments.map((s) => {
              const active = s.cats.length > 0 && s.cats.every((c) => cats.includes(c));
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    // clicou de novo = desmarca; senão marca as categorias do tema
                    setCats(active ? [] : s.cats);
                  }}
                  className={chipCls(active)}
                >
                  {s.emoji} {s.name}
                </button>
              );
            })}
          </div>

          {/* Categoria (multi-seleção — toque para marcar/desmarcar) */}
          <p className="mt-4 mb-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
            Categoria
          </p>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => toggleCat(c.name)}
                className={chipCls(cats.includes(c.name))}
              >
                {c.name}
              </button>
            ))}
          </div>

          {/* Opções de envio */}
          <p className="mt-4 mb-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
            Envio
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setFreeShip((v) => !v)}
              className={chipCls(freeShip)}
            >
              🚚 Frete grátis
            </button>
            <button
              type="button"
              onClick={() => setFastShip((v) => !v)}
              className={chipCls(fastShip)}
            >
              ⚡ Entrega rápida (nacional)
            </button>
          </div>

          {/* Preço */}
          <p className="mt-4 mb-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
            Preço
          </p>

          {/* faixa personalizada (digitar valores — aceita vírgula) */}
          <div className="mb-3 flex items-center gap-2">
            <div className="flex flex-1 items-center rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 focus-within:border-brand-400/60">
              <span className="text-xs text-zinc-500">R$</span>
              <input
                type="text"
                inputMode="decimal"
                placeholder="de (ex.: 500)"
                value={minPrice ?? ""}
                onChange={(e) => {
                  const v = e.target.value.replace(",", ".").replace(/[^\d.]/g, "");
                  setMinPrice(v === "" ? null : Number(v));
                }}
                className="w-full bg-transparent px-1 text-sm text-zinc-100 outline-none placeholder:text-zinc-600"
              />
            </div>
            <span className="text-xs text-zinc-600">até</span>
            <div className="flex flex-1 items-center rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 focus-within:border-brand-400/60">
              <span className="text-xs text-zinc-500">R$</span>
              <input
                type="text"
                inputMode="decimal"
                placeholder="até (ex.: 5000)"
                value={maxPrice ?? ""}
                onChange={(e) => {
                  const v = e.target.value.replace(",", ".").replace(/[^\d.]/g, "");
                  setMaxPrice(v === "" ? null : Number(v));
                }}
                className="w-full bg-transparent px-1 text-sm text-zinc-100 outline-none placeholder:text-zinc-600"
              />
            </div>
          </div>

          {/* atalhos rápidos */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setMaxPrice(null);
                setMinPrice(null);
              }}
              className={chipCls(maxPrice === null && minPrice === null)}
            >
              Todos os preços
            </button>
            {priceRanges.map((r) => (
              <button
                key={r.max}
                type="button"
                onClick={() => {
                  setSelectedRange(selectedRange?.max === r.max ? null : r);
                  setMaxPrice(null);
                  setMinPrice(null);
                }}
                className={chipCls(selectedRange?.max === r.max)}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* Loja (multi-seleção) */}
          <p className="mt-4 mb-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
            Loja
          </p>
          <div className="flex flex-wrap gap-1.5">
            {stores.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => toggleStore(s)}
                className={chipCls(selectedStores.includes(s))}
              >
                {s}
              </button>
            ))}
          </div>

          {/* Ordenar */}
          <p className="mt-4 mb-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
            Ordenar por
          </p>
          <div className="flex flex-wrap gap-1.5">
            {sortOptions.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setSort(opt.key)}
                className={chipCls(sort === opt.key)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setFiltersOpen(false)}
            className="mt-5 w-full rounded-2xl bg-brand-400 py-3 text-sm font-bold text-zinc-950 active:bg-brand-500"
          >
            Ver {uniqueFiltered.length} produtos
          </button>
        </div>
      )}

      {/* chips dos filtros ativos (removíveis) */}
      {activeCount > 0 && !filtersOpen && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {query.trim() !== "" && (
            <button type="button" onClick={() => setQuery("")} className={activeChipCls}>
              “{query.trim()}” <X size={12} />
            </button>
          )}
          {cats.map((c) => (
            <button key={c} type="button" onClick={() => toggleCat(c)} className={activeChipCls}>
              {c} <X size={12} />
            </button>
          ))}
          {selectedStores.map((s) => (
            <button key={s} type="button" onClick={() => toggleStore(s)} className={activeChipCls}>
              {s} <X size={12} />
            </button>
          ))}
          {selectedRange !== null && (
            <button
              type="button"
              onClick={() => setSelectedRange(null)}
              className={activeChipCls}
            >
              {selectedRange.label} <X size={12} />
            </button>
          )}
          {(minPrice !== null || maxPrice !== null) && (
            <button
              type="button"
              onClick={() => {
                setMinPrice(null);
                setMaxPrice(null);
              }}
              className={activeChipCls}
            >
              {minPrice !== null && maxPrice !== null
                ? `R$ ${minPrice} a R$ ${maxPrice}`
                : minPrice !== null
                  ? `a partir de R$ ${minPrice}`
                  : `até R$ ${maxPrice}`}
              <X size={12} />
            </button>
          )}
          {onlyFavorites && (
            <button type="button" onClick={() => setOnlyFavorites(false)} className={activeChipCls}>
              Favoritas <X size={12} />
            </button>
          )}
        </div>
      )}

      {/* Grade de resultados */}
      <div className="mt-4">
        {loading ? (
          <div className="grid grid-cols-2 gap-2.5">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-40 animate-pulse rounded-2xl bg-zinc-900" />
            ))}
          </div>
        ) : uniqueFiltered.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-zinc-700 p-8 text-center">
            <p className="text-3xl">🛰️</p>
            <p className="mt-2 text-sm text-zinc-400">
              Nada no radar para &quot;{query}&quot;.
            </p>
            <p className="text-xs text-zinc-600">
              Tente outra busca ou limpe os filtros.
            </p>
          </div>
        ) : (
          <>
            <DealGrid
              deals={
                onlyFavorites
                  ? uniqueFiltered.filter((d) => favorites.includes(d.id))
                  : uniqueFiltered
              }
              limit={visible}
              onOpen={setOpenDealId}
            />
            {uniqueFiltered.length > visible && (
              <div ref={sentinelRef} className="mt-3 flex justify-center py-3">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-400/30 border-t-brand-400" />
              </div>
            )}
          </>
        )}
      </div>
      {/* Modal de produto (abre sem navegar) */}
      {openDealId !== null && (
        <DealModal dealId={openDealId} onClose={() => setOpenDealId(null)} />
      )}
    </div>
  );
}

export default function OfertasPage() {
  return (
    <Suspense
      fallback={
        <div className="pb-4">
          <header className="pt-4">
            <h1 className="text-xl font-extrabold text-zinc-50">Ofertas</h1>
          </header>
        </div>
      }
    >
      <OfertasContent />
    </Suspense>
  );
}
