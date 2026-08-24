"use client";

import { useEffect, useMemo, useState } from "react";
import { Ticket, Check, Copy, Heart, Share2 } from "lucide-react";
import { useDeals } from "@/lib/useDeals";
import { formatBRL } from "@/lib/format";
import { discountPercent } from "@/data/deals";
import { getPartners, type Partner } from "@/lib/api";

/**
 * Área de Cupons: SOMENTE códigos de cupom para copiar
 * (estilo Promobit). Sem grade de produtos — foco no cupom.
 * No topo: os parceiros/influencers com o cupom personalizado deles.
 */
export default function CuponsPage() {
  const { deals, loading } = useDeals();
  const [copied, setCopied] = useState<string | null>(null);
  const [partners, setPartners] = useState<Partner[]>([]);

  useEffect(() => {
    getPartners().then(setPartners).catch(() => setPartners([]));
  }, []);

  // cupons únicos (melhor preço por grupo), mais descontos primeiro
  const cupons = useMemo(
    () =>
      [...deals]
        .filter((d) => d.coupon)
        .filter((d) => !d.groupId || d.bestPrice)
        .sort((a, b) => discountPercent(b) - discountPercent(a))
        .slice(0, 40),
    [deals],
  );

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const el = document.createElement("textarea");
      el.value = code;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    setCopied(code);
    setTimeout(() => setCopied(null), 2000);
  };

  const sharePartner = async (p: Partner) => {
    const url = `${window.location.origin}/?p=${p.codigo}`;
    const text = `Baixe o Pechincha e use o cupom ${p.cupom ?? p.codigo} para economizar! 🛒 ${url}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Pechincha", text });
      } else {
        await copy(url);
      }
    } catch {
      // usuário cancelou o compartilhar
    }
  };

  return (
    <div className="pb-4">
      <header className="pt-4">
        <h1 className="flex items-center gap-2 text-xl font-extrabold text-zinc-50">
          <Ticket size={18} className="text-brand-400" /> Cupons
        </h1>
        <p className="text-xs text-zinc-500">
          {loading
            ? "buscando cupons..."
            : `${cupons.length} cupons ativos para copiar`}
        </p>
      </header>

      {/* Parceiras / Influencers */}
      {partners.length > 0 && (
        <section className="mt-4">
          <h2 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
            <Heart size={12} className="text-rose-400" /> Parceiras do Pechincha
          </h2>
          <div className="mt-2 space-y-2">
            {partners.map((p) => (
              <div
                key={`partner-${p.id}`}
                className="rounded-2xl border p-3"
                style={{
                  borderColor: p.cor ? `${p.cor}66` : undefined,
                  background: p.cor
                    ? `linear-gradient(135deg, ${p.cor}1a, transparent)`
                    : undefined,
                }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl"
                    style={{
                      background: p.cor ? `${p.cor}22` : undefined,
                      border: p.cor ? `1px solid ${p.cor}55` : undefined,
                    }}
                  >
                    {p.emoji ?? "🤝"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-zinc-50">
                      {p.nome}
                    </p>
                    {p.descricao && (
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-zinc-400">
                        {p.descricao}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => sharePartner(p)}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-zinc-700 text-zinc-400 active:bg-zinc-800"
                    aria-label="Compartilhar convite"
                  >
                    <Share2 size={14} />
                  </button>
                </div>

                {p.cupom && (
                  <div className="mt-2.5 flex items-center justify-between rounded-xl border border-dashed px-3 py-2"
                    style={{
                      borderColor: p.cor ? `${p.cor}88` : undefined,
                      background: p.cor ? `${p.cor}14` : undefined,
                    }}
                  >
                    <span className="text-[11px] text-zinc-400">
                      Cupom exclusivo da {p.nome.split(" ")[0]}:
                    </span>
                    <button
                      type="button"
                      onClick={() => copy(p.cupom!)}
                      className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-extrabold tracking-wider transition-colors ${
                        copied === p.cupom
                          ? "bg-emerald-500 text-white"
                          : "text-zinc-950"
                      }`}
                      style={
                        copied === p.cupom ? undefined : { background: p.cor ?? "#a3e635" }
                      }
                    >
                      {copied === p.cupom ? (
                        <>
                          <Check size={12} /> COPIADO!
                        </>
                      ) : (
                        <>
                          <Copy size={12} /> {p.cupom}
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
          <p className="mt-2 text-center text-[10px] text-zinc-600">
            💡 Compartilhe o link de convite de quem te indicou: os cupons
            exclusivos ficam aqui.
          </p>
        </section>
      )}

      {/* Cupons do catálogo */}
      <h2 className="mt-5 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
        Cupons do catálogo
      </h2>

      {loading ? (
        <div className="mt-4 space-y-2.5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-2xl bg-zinc-900" />
          ))}
        </div>
      ) : cupons.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-zinc-700 p-8 text-center text-sm text-zinc-500">
          Nenhum cupom ativo no momento 🎟️
        </p>
      ) : (
        <div className="mt-2 space-y-2">
          {cupons.map((d) => (
            <div
              key={`cp-${d.id}`}
              className="flex items-center gap-3 rounded-2xl border border-dashed border-brand-400/40 bg-brand-400/5 p-3"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-xs font-semibold text-zinc-100">
                    {d.store}
                  </p>
                  <span className="rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold text-emerald-400">
                    -{discountPercent(d)}%
                  </span>
                </div>
                <p className="truncate text-[10px] text-zinc-500">
                  {d.title} · {formatBRL(d.price)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="font-mono text-base font-bold tracking-wider text-brand-400">
                  {d.coupon}
                </span>
                <button
                  type="button"
                  onClick={() => copy(d.coupon!)}
                  className={`flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                    copied === d.coupon
                      ? "bg-emerald-500 text-white"
                      : "bg-brand-400 text-zinc-950 active:bg-brand-500"
                  }`}
                >
                  {copied === d.coupon ? (
                    <>
                      <Check size={14} /> Copiado!
                    </>
                  ) : (
                    <>
                      <Copy size={14} /> Copiar
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
