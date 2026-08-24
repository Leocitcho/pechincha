"use client";

import { useEffect, useState } from "react";
import { getDeals } from "@/lib/api";
import type { Deal } from "@/data/deals";

// ── ARMAZENAMENTO GLOBAL ÚNICO ───────────────────────────────
// TODOS os componentes (home, modal, detalhe, cupons) compartilham
// UMA única busca das ofertas. Antes, cada um buscava de novo os
// 24 mil produtos (trava o app). Agora busca 1 vez e reutiliza.
let cachedDeals: Deal[] | null = null;
let loadPromise: Promise<Deal[]> | null = null;
const listeners = new Set<(d: Deal[], loading: boolean) => void>();

function ensureLoaded() {
  if (cachedDeals !== null || loadPromise) return;
  loadPromise = getDeals()
    .then((d) => {
      cachedDeals = d;
      listeners.forEach((l) => l(d, false));
      return d;
    })
    .catch(() => {
      cachedDeals = [];
      listeners.forEach((l) => l([], false));
      return [] as Deal[];
    });
}

export function useDeals() {
  const [state, setState] = useState<{ deals: Deal[]; loading: boolean }>(() => ({
    deals: cachedDeals ?? [],
    loading: cachedDeals === null,
  }));

  useEffect(() => {
    const listener = (d: Deal[], loading: boolean) => {
      setState({ deals: d, loading });
    };
    listeners.add(listener);
    if (cachedDeals === null) {
      ensureLoaded();
    } else {
      setState({ deals: cachedDeals, loading: false });
    }
    return () => {
      listeners.delete(listener);
    };
  }, []);

  return state;
}
