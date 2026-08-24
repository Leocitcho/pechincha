"use client";

import { useEffect, useState } from "react";
import { X, Heart } from "lucide-react";
import { getPartners, trackPartnerEvent } from "@/lib/api";
import {
  captureReferrerFromUrl,
  getReferrerCode,
  markEventDone,
  isEventDone,
  type Partner,
} from "@/lib/partners";

/**
 * Banner de convite: mostra quando a pessoa chegou pelo link de um
 * parceiro (influencer). Também captura o código ?p=CODIGO da URL e
 * registra o evento "instalacao" (uma vez por aparelho).
 */
export default function RefBanner() {
  const [partner, setPartner] = useState<Partner | null>(null);
  const [hidden, setHidden] = useState(false);
  const [show, setShow] = useState(false);

  useEffect(() => {
    // 1) se veio por ?p=CODIGO, guarda quem indicou (só a 1ª vez)
    const newRef = captureReferrerFromUrl();

    // 2) busca o parceiro pelo código gravado
    const code = getReferrerCode();
    if (!code) return;
    getPartners()
      .then((list) => {
        const found =
          list.find((p) => p.codigo.toUpperCase() === code.toUpperCase()) ??
          null;
        setPartner(found);
        setShow(Boolean(found));
      })
      .catch(() => setShow(false));

    // 3) registra a instalação indicada (1x por aparelho)
    if (newRef && !isEventDone(`inst-${newRef}`)) {
      trackPartnerEvent("instalacao").then(() =>
        markEventDone(`inst-${newRef}`),
      );
    }
  }, []);

  if (!show || hidden || !partner) return null;

  return (
    <div
      className="mt-3 flex items-center gap-2.5 rounded-2xl border p-2.5"
      style={{
        borderColor: partner.cor ? `${partner.cor}66` : undefined,
        background: partner.cor
          ? `linear-gradient(135deg, ${partner.cor}1f, transparent)`
          : undefined,
      }}
    >
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg"
        style={{
          background: partner.cor ? `${partner.cor}22` : undefined,
          border: partner.cor ? `1px solid ${partner.cor}44` : undefined,
        }}
      >
        {partner.emoji ?? "🫶"}
      </div>
      <p className="min-w-0 flex-1 text-[11px] leading-snug text-zinc-300">
        Você chegou pelo convite da{" "}
        <span className="font-bold" style={{ color: partner.cor ?? "#a3e635" }}>
          {partner.nome.split(" ")[0]}
        </span>
        {partner.cupom ? (
          <>
            {" "}
            — use o cupom{" "}
            <span className="font-mono font-bold tracking-wider text-zinc-50">
              {partner.cupom}
            </span>{" "}
            na loja e economize! 🎉
          </>
        ) : (
          <> — bem-vindo(a) ao Pechincha! 🎉</>
        )}
      </p>
      <button
        type="button"
        onClick={() => setHidden(true)}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-zinc-500 active:bg-zinc-800"
        aria-label="Fechar"
      >
        <X size={14} />
      </button>
    </div>
  );
}
