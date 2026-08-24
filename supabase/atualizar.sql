-- ============================================================
--  PECHINCHA — ATUALIZAÇÃO DO BANCO (rodar UMA vez)
--  Adiciona as tabelas novas ao banco que já tem os produtos:
--   • partners          → parceiros/influencers (cupom + convite)
--   • partner_events    → rastreio de indicações
--   • affiliate_configs → linkador automático de afiliados
--  Como usar: Supabase → SQL Editor → colar → Run
-- ============================================================

-- 1) PARCEIROS (influencers)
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

-- 2) EVENTOS DE INDICAÇÃO
create table if not exists public.partner_events (
  id bigint generated always as identity primary key,
  partner_id bigint references public.partners(id) on delete cascade,
  tipo text not null default 'clique',
  product_id bigint references public.products(id) on delete set null,
  criado_em timestamptz not null default now()
);

create index if not exists partner_events_partner_idx on public.partner_events (partner_id);
create index if not exists partner_events_tipo_idx on public.partner_events (tipo);

-- 3) LINKADOR AUTOMÁTICO DE AFILIADOS (tags por loja)
create table if not exists public.affiliate_configs (
  id bigint generated always as identity primary key,
  rede text not null unique,
  link_exemplo text,
  parametros jsonb not null default '{}',
  ativo boolean not null default true,
  atualizado_em timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Políticas (fase atual: aberta, igual ao resto do banco)
-- ------------------------------------------------------------
alter table public.partners enable row level security;
alter table public.partner_events enable row level security;
alter table public.affiliate_configs enable row level security;

drop policy if exists "public read partners" on public.partners;
drop policy if exists "public write partners" on public.partners;
create policy "public read partners" on public.partners
  for select using (true);
create policy "public write partners" on public.partners
  for all using (true) with check (true);

drop policy if exists "public read partner_events" on public.partner_events;
drop policy if exists "public write partner_events" on public.partner_events;
create policy "public read partner_events" on public.partner_events
  for select using (true);
create policy "public write partner_events" on public.partner_events
  for insert with check (true);

drop policy if exists "public read affiliate_configs" on public.affiliate_configs;
drop policy if exists "public write affiliate_configs" on public.affiliate_configs;
create policy "public read affiliate_configs" on public.affiliate_configs
  for select using (true);
create policy "public write affiliate_configs" on public.affiliate_configs
  for all using (true) with check (true);

-- ------------------------------------------------------------
-- Pronto! Agora no app:
--  • Painel → Parceiros: cadastre a influencer
--  • Painel → Afiliados: cole SEU link de afiliado de cada loja
--    (o app monta o link de todos os produtos sozinho)
-- ------------------------------------------------------------
