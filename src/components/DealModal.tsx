"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import DealDetail from "@/components/DealDetail";
import { useDeals } from "@/lib/useDeals";
import { recordDealInteraction } from "@/lib/tracker";

/**
 * Modal de produto: abre o detalhe POR CIMA da página atual,
 * sem navegar de rota. No WebView do app isso SEMPRE funciona
 * (não depende de roteamento estático nem de recarga).
 *
 * Gerencia internamente o id atual (para as "relacionadas"
 * trocarem de produto sem fechar o modal).
 */
export default function DealModal({
  dealId,
  onClose,
}: {
  dealId: number;
  onClose: () => void;
}) {
  const [currentId, setCurrentId] = useState(dealId);

  const { deals } = useDeals();

  useEffect(() => {
    setCurrentId(dealId);
    const d = deals.find((x) => x.id === dealId);
    if (d) recordDealInteraction(d); // rastreia o interesse
  }, [dealId, deals]);

  // trava o scroll do fundo enquanto o modal está aberto
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-zinc-950">
      {/* barra superior com fechar */}
      <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-950/95 px-4 py-3 pt-safe">
        <span className="text-sm font-bold text-zinc-100">Detalhes da oferta</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-900 text-zinc-300 active:bg-zinc-800"
        >
          <X size={18} />
        </button>
      </div>

      {/* conteúdo rolável */}
      <div className="modal-scroll flex-1 overflow-y-auto px-4 pb-24">
        <DealDetail
          dealId={currentId}
          onSelect={(id) => {
            setCurrentId(id);
            // volta o scroll pro topo ao trocar de produto
            const scroller = document.querySelector(".modal-scroll");
            if (scroller) scroller.scrollTop = 0;
          }}
        />
      </div>
    </div>
  );
}
