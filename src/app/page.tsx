"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Radar,
  Search,
  TrendingUp,
  ChevronRight,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import {
  categories,
  trending,
  discountPercent,
  categoryStyle,
  type Deal,
} from "@/data/deals";
import { useDeals } from "@/lib/useDeals";
import { useLikes } from "@/lib/likes";
import { useFavorites } from "@/lib/favorites";
import DealMarquee from "@/components/DealMarquee";
import DealGrid from "@/components/DealGrid";
import PriceShelf from "@/components/PriceShelf";
import DealModal from "@/components/DealModal";
import RefBanner from "@/components/RefBanner";
import { recordSearch, topCategories } from "@/lib/tracker";
import { homePriceRanges, homePriceTitles } from "@/data/prices";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
};

const fade = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export default function HomePage() {
  const { deals, loading } = useDeals();
  const { totalLikes } = useLikes();
  const { favorites } = useFavorites();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [openDealId, setOpenDealId] = useState<number | null>(null);
  const [showMore, setShowMore] = useState<Record<string, boolean>>({});

  // um produto por grupo (melhor preço) — comparador no detalhe
  const uniq = (list: Deal[]) => list.filter((d) => !d.groupId || d.bestPrice);

  // VARIEDADE REAL: pega 1 produto de cada categoria, mas EMBARALHA
  // a ordem das categorias — assim NUNCA fica só eletrônico.
  // (bonequinho, viagem, pet, moda, beleza, casa...) misturados.
  // seed estável (por dia) — o embaralhamento não "pula" a cada clique
  const daySeed = Math.floor(Date.now() / 86400000);
  const rngSeed = (i: number) => {
    let a = (daySeed * 31 + i * 2654435761) >>> 0;
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // VARIEDADE PURA (sem comissão): pega 1 produto de cada categoria
  // — o de MENOR preço (parece um "achado bom"), embaralhando a ordem
  // das categorias para nunca ficar só eletrônico.
  const umPorCategoria = (list: Deal[], n: number): Deal[] => {
    const byCat = new Map<string, Deal[]>();
    for (const d of list) {
      const arr = byCat.get(d.category) ?? [];
      arr.push(d);
      byCat.set(d.category, arr);
    }
    const cats = [...byCat.keys()];
    // embaralha a ordem das categorias (Fisher-Yates com seed estável)
    for (let i = cats.length - 1; i > 0; i--) {
      const j = Math.floor(rngSeed(i + cats.length) * (i + 1));
      [cats[i], cats[j]] = [cats[j], cats[i]];
    }
    const out: Deal[] = [];
    for (const cat of cats) {
      if (out.length >= n) break;
      const arr = byCat.get(cat)!;
      // escolhe o de menor preço (achado) — sem preferência de comissão
      const best = arr.reduce((a, b) => (a.price <= b.price ? a : b));
      out.push(best);
    }
    return out;
  };

  // Destaques: 1 produto de CADA categoria (o de menor preço = "achado"),
  // embaralhado — variedade pura, nunca só eletrônico
  const destaqueDeals = useMemo(
    () =>
      umPorCategoria(uniq(deals), 12).slice(
        0,
        showMore["dest"] ? 30 : 10,
      ),
    [deals, showMore.dest],
  );

  // Em alta: 1 de cada categoria (menor preço), variedade pura
  const trendingDeals = useMemo(
    () =>
      umPorCategoria(uniq(deals), 12).slice(
        0,
        showMore["alta"] ? 30 : 10,
      ),
    [deals, showMore.alta],
  );

  // "PARA VOCÊ": favoritos + categorias de interesse (senão, variedade)
  const interestCats = topCategories(4);
  const favDeals = uniq(deals).filter((d) => favorites.includes(d.id));
  const interestDeals = interestCats.length
    ? uniq(deals).filter((d) => interestCats.includes(d.category))
    : [];
  const paraVoceDeals = useMemo(
    () =>
      (favDeals.length || interestDeals.length
        ? umPorCategoria(uniq([...favDeals, ...interestDeals]), 8)
        : umPorCategoria(uniq(deals), 10)
      ).slice(0, 10),
    [favDeals, interestDeals, deals],
  );

  // Mais buscados: termos variados (eletrônicos + moda + casa + pet + viagem)
  const popularTerms = [
    "iphone", "ps5", "air fryer", "tênis", "vestido", "viagem", "hotel",
    "cachorro", "perfume", "bolsa", "tênis nike", "smart tv", "relógio",
    "mala", "creme", "brinquedo",
  ];
  const maisBuscados = useMemo(
    () =>
      umPorCategoria(
        uniq(deals).filter((d) =>
          popularTerms.some((t) => d.title.toLowerCase().includes(t)),
        ),
        12,
      ).slice(0, showMore["busc"] ? 30 : 10),
    [deals, showMore.busc],
  );

  // Especiais: 1 de cada categoria entre os de maior valor (variado)
  const especiaisDeals = useMemo(
    () =>
      umPorCategoria(
        uniq(deals).filter((d) => d.price > 500),
        12,
      ).slice(0, showMore["esp"] ? 30 : 10),
    [deals, showMore.esp],
  );

  const stores = Array.from(new Set(deals.map((d) => d.store))).slice(0, 6);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    recordSearch(q);
    router.push(`/ofertas?q=${encodeURIComponent(q)}`);
  };

  const toggleVerMais = (sec: string) =>
    setShowMore((s) => ({ ...s, [sec]: !s[sec] }));

  const goTrending = (t: string) => {
    recordSearch(t);
    router.push(`/ofertas?q=${encodeURIComponent(t)}`);
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="pb-6">
      {/* Header compacto */}
      <motion.header
        variants={fade}
        className="flex items-center justify-between pt-4"
      >
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-400 text-zinc-950">
            <Radar size={18} strokeWidth={2.4} />
          </div>
          <div>
            <p className="text-base font-extrabold leading-none tracking-tight text-zinc-50">
              pechincha
            </p>
            <p className="text-[9px] font-semibold uppercase tracking-widest text-brand-400">
              O radar de preços ativo
            </p>
          </div>
        </div>
      </motion.header>

      {/* Banner de convite (veio pelo link de um parceiro) */}
      <RefBanner />

      {/* Título + busca compactos */}
      <motion.section variants={fade} className="mt-3">
        <h1 className="text-xl font-extrabold leading-tight text-zinc-50">
          Nunca mais pague o{" "}
          <span className="text-brand-400">preço cheio</span>.
        </h1>

        <form onSubmit={submit} className="mt-2.5">
          <div className="flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 focus-within:border-brand-400/60">
            <Search size={15} className="shrink-0 text-zinc-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar produto ou loja..."
              className="w-full bg-transparent text-sm text-zinc-100 outline-none placeholder:text-zinc-500"
            />
            <button
              type="submit"
              className="shrink-0 rounded-lg bg-brand-400 px-2.5 py-1 text-xs font-bold text-zinc-950 active:bg-brand-500"
            >
              Buscar
            </button>
          </div>
        </form>

        {/* Em alta (termos de busca populares) */}
        <div className="mt-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-zinc-500">
            <TrendingUp size={12} className="text-brand-400" /> Em alta:
          </span>
          {trending.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => goTrending(t)}
              className="shrink-0 rounded-full border border-zinc-800 bg-zinc-900 px-2.5 py-0.5 text-[11px] font-medium text-zinc-300 active:border-brand-400/50"
            >
              {t}
            </button>
          ))}
        </div>
      </motion.section>

      {/* Esteira: maiores descontos */}
      {!loading && <DealMarquee deals={deals} onOpen={setOpenDealId} />}

      {/* PARA VOCÊ: baseado no que a pessoa busca/clica */}
      {!loading && paraVoceDeals.length > 0 && (
        <motion.section variants={fade} className="mt-5">
          <SectionHeader title="🎯 Para você" href="/ofertas" />
          <p className="text-xs text-zinc-500">
            Seus favoritos e o que você costuma ver
          </p>
          <div className="mt-3">
            <DealGrid deals={paraVoceDeals} limit={10} onOpen={setOpenDealId} />
          </div>
        </motion.section>
      )}

      {/* DESTAQUES (6 produtos) */}
      <motion.section variants={fade} className="mt-5">
        <SectionHeader title="Destaques do radar" href="/ofertas" />
        {loading ? (
          <SkeletonGrid n={4} />
        ) : (
          <>
            <div className="mt-3">
              <DealGrid deals={destaqueDeals} limit={10} onOpen={setOpenDealId} />
          </div>
          <button
            type="button"
            onClick={() => toggleVerMais("dest")}
            className="mt-3 w-full rounded-2xl border border-zinc-800 bg-zinc-900 py-3 text-sm font-semibold text-brand-400 active:bg-zinc-800"
          >
            {showMore["dest"] ? "Mostrar menos" : "Ver mais ofertas"}
          </button>
          </>
        )}
      </motion.section>

      {/* EM ALTA (6 produtos) */}
      <motion.section variants={fade} className="mt-6">
        <SectionHeader title="🔥 Em alta" href="/ofertas" />
        {loading ? (
          <SkeletonGrid n={4} />
        ) : (
          <>
            <div className="mt-3">
              <DealGrid deals={trendingDeals} limit={10} onOpen={setOpenDealId} />
          </div>
          <button
            type="button"
            onClick={() => toggleVerMais("alta")}
            className="mt-3 w-full rounded-2xl border border-zinc-800 bg-zinc-900 py-3 text-sm font-semibold text-brand-400 active:bg-zinc-800"
          >
            {showMore["alta"] ? "Mostrar menos" : "Ver mais ofertas"}
          </button>
          </>
        )}
      </motion.section>

      {/* ACHADINHOS (prateleiras por faixa) */}
      {!loading &&
        homePriceRanges.map((r) => (
          <PriceShelf
            key={r.max}
            range={r}
            title={homePriceTitles[r.max] ?? `Até ${r.label}`}
            deals={deals}
            onOpen={setOpenDealId}
          />
        ))}

      {/* MAIS BUSCADOS (6 produtos) */}
      {!loading && maisBuscados.length > 0 && (
        <motion.section variants={fade} className="mt-6">
          <SectionHeader title="🔍 Mais buscados" href="/ofertas" />
          <div className="mt-3">
            <DealGrid deals={maisBuscados} limit={10} onOpen={setOpenDealId} />
              </div>
              <button
                type="button"
                onClick={() => toggleVerMais("busc")}
                className="mt-3 w-full rounded-2xl border border-zinc-800 bg-zinc-900 py-3 text-sm font-semibold text-brand-400 active:bg-zinc-800"
              >
                {showMore["busc"] ? "Mostrar menos" : "Ver mais ofertas"}
              </button>
            </motion.section>
      )}

      {/* ESPECIAIS (produtos de maior valor, no fim) */}
      <motion.section variants={fade} className="mt-6">
        <SectionHeader title="💎 Especiais" href="/ofertas" />
        <p className="text-xs text-zinc-500">
          Para quem busca o topo de linha com o melhor preço
        </p>
        {loading ? (
          <SkeletonGrid n={4} />
        ) : (
          <>
            <div className="mt-3">
              <DealGrid deals={especiaisDeals} limit={10} onOpen={setOpenDealId} />
          </div>
          <button
            type="button"
            onClick={() => toggleVerMais("esp")}
            className="mt-3 w-full rounded-2xl border border-zinc-800 bg-zinc-900 py-3 text-sm font-semibold text-brand-400 active:bg-zinc-800"
          >
            {showMore["esp"] ? "Mostrar menos" : "Ver mais ofertas"}
          </button>
          </>
        )}
      </motion.section>

      {/* Categorias (no final) */}
      <motion.section variants={fade} className="mt-8">
        <h2 className="text-sm font-bold uppercase tracking-wide text-zinc-300">
          Categorias
        </h2>
        <p className="text-xs text-zinc-500">Onde você quer economizar?</p>

        <div className="mt-3 grid grid-cols-3 gap-2">
          {categories.map((cat) => {
            const count = deals.filter((d) => d.category === cat.name).length;
            const style = categoryStyle(cat.name);
            return (
              <Link
                key={cat.name}
                href={`/ofertas?cat=${encodeURIComponent(cat.name)}`}
                className="flex flex-col items-center gap-1.5 rounded-2xl border border-zinc-800 bg-zinc-900 p-3 transition-transform active:scale-95"
              >
                {style.image ? (
                  <div className="h-9 w-9 overflow-hidden rounded-lg bg-zinc-950">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={style.image}
                      alt={cat.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-lg text-lg ${style.tile}`}
                  >
                    {cat.emoji}
                  </span>
                )}
                <span className="text-center text-[11px] font-semibold leading-tight text-zinc-200">
                  {cat.name}
                </span>
                <span className="text-[10px] text-zinc-500">
                  {loading ? "…" : `${count} produtos`}
                </span>
              </Link>
            );
          })}
        </div>
      </motion.section>



      {/* Nota de confiança */}
      <motion.section
        variants={fade}
        className="mt-6 flex items-start gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-3"
      >
        <ShieldCheck size={15} className="mt-0.5 shrink-0 text-brand-400" />
        <p className="text-[11px] leading-relaxed text-zinc-500">
          Estoque e prazo sinalizados no anúncio de loja. A disponibilidade pode
          mudar após o clique. <ArrowRight size={11} className="inline" />
        </p>
      </motion.section>
      {/* Modal de produto (abre sem navegar) */}
      {openDealId !== null && (
        <DealModal dealId={openDealId} onClose={() => setOpenDealId(null)} />
      )}
    </motion.div>
  );
}

function SectionHeader({ title, href }: { title: string; href: string }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-sm font-bold uppercase tracking-wide text-zinc-300">
        {title}
      </h2>
      <Link
        href={href}
        className="flex items-center text-xs font-semibold text-brand-400"
      >
        Ver todas <ChevronRight size={14} />
      </Link>
    </div>
  );
}

function SkeletonGrid({ n }: { n: number }) {
  return (
    <div className="mt-3 grid grid-cols-2 gap-2.5">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="h-40 animate-pulse rounded-2xl bg-zinc-900" />
      ))}
    </div>
  );
}
