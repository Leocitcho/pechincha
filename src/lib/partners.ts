// ── Parceiros / Influencers ──────────────────────────────────
// Sistema de divulgação por indicação:
//  - Cada parceiro tem um CÓDIGO (ex.: LEO) e um link de convite:
//    https://pechincha.app/?p=LEO   (ou no app: pechincha://?p=LEO)
//  - Quem abre o link fica "indicado por" aquele parceiro (gravado
//    no aparelho). Cada clique em produto registra um evento de
//    indicação — assim o parceiro prova quantas vendas gerou.
//  - O código do parceiro também vira cupom personalizado (ex.: LEO10).
//
// Este módulo é 100% funções puras (sem JSX) para não quebrar o SSR.

export type Partner = {
  id: number;
  nome: string;
  codigo: string;
  tipo: string; // influencer | parceiro
  cor?: string;
  emoji?: string;
  descricao?: string;
  cupom?: string;
  ativo: boolean;
};

export type PartnerEvent = {
  id: number;
  partner_id: number;
  tipo: "instalacao" | "clique" | "cupom";
  product_id?: number | null;
  criado_em?: string;
};

const REF_KEY = "pechincha_partner_ref"; // código do parceiro que indicou
const DONE_KEY = "pechincha_partner_events"; // eventos já registrados neste aparelho

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

/** Código do parceiro que indicou este aparelho ("" se veio direto) */
export function getReferrerCode(): string {
  if (!isBrowser()) return "";
  try {
    return localStorage.getItem(REF_KEY) ?? "";
  } catch {
    return "";
  }
}

/** Grava quem indicou (só a primeira vez — quem indicou primeiro fica) */
export function setReferrer(code: string): boolean {
  if (!isBrowser() || !code) return false;
  try {
    if (localStorage.getItem(REF_KEY)) return false; // já tem referência
    localStorage.setItem(REF_KEY, code.trim().toUpperCase());
    return true;
  } catch {
    return false;
  }
}

/**
 * Lê o parceiro vindo do link de convite (?p=CODIGO) e guarda.
 * Chame UMA vez ao abrir o app. Retorna o código se foi uma
 * nova indicação (para registrar o evento "instalacao").
 */
export function captureReferrerFromUrl(): string | null {
  if (!isBrowser()) return null;
  const params = new URLSearchParams(window.location.search);
  const code = params.get("p")?.trim().toUpperCase();
  if (!code) return null;
  return setReferrer(code) ? code : null;
}

/** Marca um evento como já registrado neste aparelho (evita duplicar) */
export function markEventDone(key: string): void {
  if (!isBrowser()) return;
  try {
    const list = JSON.parse(localStorage.getItem(DONE_KEY) ?? "[]");
    if (!list.includes(key)) list.push(key);
    localStorage.setItem(DONE_KEY, JSON.stringify(list.slice(-50)));
  } catch {
    // ignora
  }
}

export function isEventDone(key: string): boolean {
  if (!isBrowser()) return false;
  try {
    return JSON.parse(localStorage.getItem(DONE_KEY) ?? "[]").includes(key);
  } catch {
    return false;
  }
}
