-- ============================================
-- PECHINCHA - PASSO 1: criar as 3 tabelas novas
-- Colar no SQL Editor e rodar. Depois rode o PASSO 2.
-- ============================================

create table if not exists public.partners (
  id bigint generated always as identity primary key,
  nome text not null,
  codigo text not null unique,
  tipo text not null default 'influencer',
  cor text,
  emoji text,
  descricao text,
  cupom text,
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);

create table if not exists public.partner_events (
  id bigint generated always as identity primary key,
  partner_id bigint references public.partners(id) on delete cascade,
  tipo text not null default 'clique',
  product_id bigint references public.products(id) on delete set null,
  criado_em timestamptz not null default now()
);

create index if not exists partner_events_partner_idx on public.partner_events (partner_id);
create index if not exists partner_events_tipo_idx on public.partner_events (tipo);

create table if not exists public.affiliate_configs (
  id bigint generated always as identity primary key,
  rede text not null unique,
  link_exemplo text,
  parametros jsonb not null default '{}',
  ativo boolean not null default true,
  atualizado_em timestamptz not null default now()
);

-- ============================================
-- FIM DO PASSO 1
-- Deve aparecer: Success. No rows returned
-- ============================================
