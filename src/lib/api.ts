import { supabase, hasCloud } from "./supabase";
import { deals as localDeals, categoryStyle, type Deal } from "@/data/deals";
import { getReferrerCode } from "./partners";

// ---------------------------------------------------------------------------
// Camada de dados: se o Supabase estiver configurado, busca na nuvem;
// caso contrário, usa os dados de exemplo locais (o app nunca quebra).
// ---------------------------------------------------------------------------

export type DealStatus = "ativo" | "esgotado" | "rascunho";

export type AdminProduct = {
  id?: number;
  title: string;
  store: string;
  category: string;
  image?: string;
  original_price: number;
  price: number;
  coupon?: string;
  affiliate_url?: string;
  network?: string;
  badge?: string;
  description?: string;
  status: DealStatus;
  featured: boolean;
  sort_order: number;
  clicks: number;
  units?: number;
  delivery?: string;
  shipping?: string;
  expires_at?: string;
  group_id?: string;
  best_price?: boolean;
};

const defaultTile =
  "bg-brand-100 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400";

function mapRow(r: Record<string, unknown>): Deal {
  const category = (r.category as string) ?? "Geral";
  const style = categoryStyle(category);
  return {
    id: r.id as number,
    title: (r.title as string) ?? "Produto",
    store: (r.store as string) ?? "Loja",
    category,
    emoji: (r.emoji as string) ?? style.emoji,
    tile: (r.tile as string) ?? style.tile,
    image: (r.image as string) || style.image,
    originalPrice: Number(r.original_price ?? 0),
    price: Number(r.price ?? 0),
    coupon: (r.coupon as string) || undefined,
    url: (r.affiliate_url as string) ?? (r.url as string) ?? "#",
    affiliateUrl: (r.affiliate_url as string) || undefined,
    network: (r.network as string) || undefined,
    badge: (r.badge as string) || undefined,
    description: (r.description as string) ?? "",
    date: r.created_at
      ? new Date(r.created_at as string).toISOString().slice(0, 10)
      : new Date().toISOString().slice(0, 10),
    featured: Boolean(r.featured),
    units: r.units != null ? Number(r.units) : undefined,
    delivery: (r.delivery as string) || undefined,
    shipping: (r.shipping as string) || undefined,
    expiresAt: (r.expires_at as string) || undefined,
    groupId: (r.group_id as string) || undefined,
    bestPrice: Boolean(r.best_price),
  };
}

/** Busca as ofertas ativas (nuvem) ou os dados de exemplo (local) */
export async function getDeals(): Promise<Deal[]> {
  if (hasCloud() && supabase) {
    // Busca TODAS as linhas em lotes de 1000 (o Supabase limita a 1000
    // por requisição — sem paginação, só viriam os primeiros produtos,
    // o que fazia o resto das categorias ficar vazio).
    const all: Record<string, unknown>[] = [];
    const PAGE = 1000;
    let from = 0;
    for (;;) {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("status", "ativo")
        .order("sort_order", { ascending: true })
        .range(from, from + PAGE - 1);
      if (error || !data || data.length === 0) break;
      all.push(...data);
      if (data.length < PAGE) break;
      from += PAGE;
    }
    if (all.length === 0) return localDeals; // nuvem vazia → demo
    return all.map(mapRow);
  }
  return localDeals;
}

/** Registra um clique no link de afiliado de um produto */
export async function trackClick(productId: number): Promise<void> {
  if (!hasCloud() || !supabase) return;
  try {
    await supabase.from("clicks").insert({ product_id: productId });
    // se a pessoa veio pelo link de um parceiro, conta a indicação
    await trackPartnerEvent("clique", productId);
  } catch {
    // falha de registro não deve impedir o usuário de ir à loja
  }
}

// ---------------------------------------------------------------------------
// Parceiros / Influencers (indicação + cupom personalizado)
// ---------------------------------------------------------------------------

export type Partner = {
  id: number;
  nome: string;
  codigo: string;
  tipo: string;
  cor?: string;
  emoji?: string;
  descricao?: string;
  cupom?: string;
  ativo: boolean;
};

export type PartnerEvent = {
  id: number;
  partner_id: number;
  tipo: string;
  product_id?: number | null;
  criado_em?: string;
};

/** Lista de parceiros ATIVOS (aparecem na aba Cupons) */
export async function getPartners(): Promise<Partner[]> {
  if (!hasCloud() || !supabase) return [];
  const { data, error } = await supabase
    .from("partners")
    .select("*")
    .eq("ativo", true)
    .order("nome");
  if (error || !data) return [];
  return (data as unknown as Partner[]).map((p) => ({
    ...p,
    codigo: (p.codigo ?? "").toUpperCase(),
  }));
}

/**
 * Registra um evento de indicação (instalacao / clique / cupom).
 * Só registra quando há um parceiro de referência no aparelho.
 */
export async function trackPartnerEvent(
  tipo: "instalacao" | "clique" | "cupom",
  productId?: number,
): Promise<void> {
  if (!hasCloud() || !supabase) return;
  const code = getReferrerCode();
  if (!code) return;
  try {
    // procura o parceiro pelo código (cache simples em memória)
    const partners = await getPartners();
    const partner = partners.find(
      (p) => p.codigo.toUpperCase() === code.toUpperCase(),
    );
    if (!partner) return;
    await supabase.from("partner_events").insert({
      partner_id: partner.id,
      tipo,
      product_id: productId ?? null,
    });
  } catch {
    // falha de registro não deve atrapalhar o app
  }
}

// -- admin: CRUD de parceiros ----------------------------------------------

export async function adminGetPartners(): Promise<
  (Partner & { eventos: number; cliques: number })[]
> {
  if (!hasCloud() || !supabase) return [];
  const { data, error } = await supabase
    .from("partners")
    .select("*")
    .order("nome");
  const { data: events } = await supabase
    .from("partner_events")
    .select("partner_id, tipo");
  const ev = (events ?? []) as unknown as PartnerEvent[];
  return (data ?? []).map((p) => {
    const partner = p as unknown as Partner;
    const mine = ev.filter((e) => e.partner_id === partner.id);
    return {
      ...partner,
      eventos: mine.length,
      cliques: mine.filter((e) => e.tipo === "clique").length,
    };
  });
}

export async function adminSavePartner(p: Partial<Partner>): Promise<boolean> {
  if (!hasCloud() || !supabase) return false;
  const row = {
    nome: p.nome?.trim(),
    codigo: (p.codigo ?? "").trim().toUpperCase(),
    tipo: p.tipo ?? "influencer",
    cor: p.cor || null,
    emoji: p.emoji || null,
    descricao: p.descricao || null,
    cupom: p.cupom || null,
    ativo: p.ativo ?? true,
  };
  if (p.id) {
    const { error } = await supabase.from("partners").update(row).eq("id", p.id);
    return !error;
  }
  const { error } = await supabase.from("partners").insert(row);
  return !error;
}

export async function adminDeletePartner(id: number): Promise<boolean> {
  if (!hasCloud() || !supabase) return false;
  const { error } = await supabase.from("partners").delete().eq("id", id);
  return !error;
}

/** Contagem de cliques por produto */
export async function getClicks(): Promise<Record<number, number>> {
  if (!hasCloud() || !supabase) return {};
  const { data } = await supabase.from("clicks").select("product_id");
  const counts: Record<number, number> = {};
  (data ?? []).forEach((c) => {
    const pid = (c as { product_id: number }).product_id;
    counts[pid] = (counts[pid] ?? 0) + 1;
  });
  return counts;
}

// ---------------------------------------------------------------------------
// Painel de reposição (admin) — CRUD dos produtos
// ---------------------------------------------------------------------------

export async function adminFetchAll(): Promise<AdminProduct[]> {
  if (!hasCloud() || !supabase) return [];
  const { data } = await supabase
    .from("products")
    .select("*")
    .order("sort_order", { ascending: true });
  const clicks = await getClicks();
  return (data ?? []).map((r) => {
    const row = r as Record<string, unknown>;
    return {
      id: row.id as number,
      title: (row.title as string) ?? "",
      store: (row.store as string) ?? "",
      category: (row.category as string) ?? "Geral",
      image: (row.image as string) || undefined,
      original_price: Number(row.original_price ?? 0),
      price: Number(row.price ?? 0),
      coupon: (row.coupon as string) || undefined,
      affiliate_url: (row.affiliate_url as string) || undefined,
      network: (row.network as string) || undefined,
      badge: (row.badge as string) || undefined,
      description: (row.description as string) || undefined,
      status: (row.status as DealStatus) ?? "ativo",
      featured: Boolean(row.featured),
      sort_order: Number(row.sort_order ?? 0),
      clicks: clicks[row.id as number] ?? 0,
      units: row.units != null ? Number(row.units) : undefined,
      delivery: (row.delivery as string) || undefined,
      shipping: (row.shipping as string) || undefined,
      expires_at: (row.expires_at as string) || undefined,
      group_id: (row.group_id as string) || undefined,
      best_price: Boolean(row.best_price),
    };
  });
}

export async function adminSave(p: AdminProduct): Promise<boolean> {
  if (!hasCloud() || !supabase) return false;
  const row = {
    title: p.title,
    store: p.store,
    category: p.category,
    image: p.image || null,
    original_price: p.original_price,
    price: p.price,
    coupon: p.coupon || null,
    affiliate_url: p.affiliate_url || null,
    network: p.network || null,
    badge: p.badge || null,
    description: p.description || null,
    status: p.status,
    featured: p.featured,
    sort_order: p.sort_order,
    units: p.units ?? null,
    delivery: p.delivery || null,
    shipping: p.shipping || null,
    expires_at: p.expires_at || null,
    group_id: p.group_id || null,
    best_price: p.best_price ?? false,
  };
  if (p.id) {
    const { error } = await supabase
      .from("products")
      .update(row)
      .eq("id", p.id);
    return !error;
  }
  const { error } = await supabase.from("products").insert(row);
  return !error;
}

export async function adminDelete(id: number): Promise<boolean> {
  if (!hasCloud() || !supabase) return false;
  const { error } = await supabase.from("products").delete().eq("id", id);
  return !error;
}

export async function adminSetStatus(
  id: number,
  status: DealStatus,
): Promise<boolean> {
  if (!hasCloud() || !supabase) return false;
  const { error } = await supabase.from("products").update({ status }).eq("id", id);
  return !error;
}
