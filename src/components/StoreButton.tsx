"use client";

import { ExternalLink } from "lucide-react";
import { Browser } from "@capacitor/browser";
import { trackClick } from "@/lib/api";

type Props = {
  productId: number;
  url: string;
  network?: string;
};

function isNativeApp(): boolean {
  return (
    typeof window !== "undefined" &&
    window.Capacitor?.isNativePlatform?.() === true
  );
}

/**
 * Botão "Comprar na loja".
 * Em nativo: usa @capacitor/browser (Browser.open) que abre numa
 * Custom Tab do sistema (mantém o app aberto e volta fácil).
 * Fallback: window.open(url, "_system").
 * Em web: abre em nova aba.
 */
export default function StoreButton({ productId, url, network }: Props) {
  const label = network ? `Comprar via ${network}` : "Comprar na loja";

  const handleClick = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    trackClick(productId);
    if (!isNativeApp()) return; // web: deixa o href agir

    e.preventDefault();
    try {
      await Browser.open({ url });
    } catch {
      try {
        window.open(url, "_system");
      } catch {
        // último recurso: navegador do sistema
        window.location.href = url;
      }
    }
  };

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-400 px-4 py-3.5 text-sm font-bold text-zinc-950 transition-colors active:bg-brand-500"
    >
      <ExternalLink size={16} />
      {label}
    </a>
  );
}
