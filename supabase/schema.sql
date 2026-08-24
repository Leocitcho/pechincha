-- ============================================================
--  Central de Ofertas — schema do Supabase (PostgreSQL)
--  Como usar: Supabase -> SQL Editor -> colar aqui -> Run
-- ============================================================

-- Produtos (ofertas)
create table if not exists public.products (
  id bigint generated always as identity primary key,
  title text not null,
  store text not null default 'Loja',
  category text default 'Geral',
  emoji text,
  tile text,
  image text,               -- foto do produto (URL ou caminho /products/x.jpg)
  original_price numeric,
  price numeric not null default 0,
  coupon text,
  affiliate_url text,          -- link de afiliado (comissao)
  network text,                -- amazon, shopee, magalu, mercadolivre, hotmart...
  badge text,
  description text,
  status text not null default 'ativo',  -- ativo | esgotado | rascunho
  featured boolean not null default false,
  sort_order int not null default 0,
  -- urgência (formato Pechincha)
  units int,                 -- unidades restantes neste preço
  delivery text,             -- prazo ex.: "Internacional - 12 a 20"
  shipping text,             -- frete ex.: "Grátis" ou "R$ 56"
  expires_at timestamptz,    -- fim da oferta (contagem regressiva)
  group_id text,             -- comparador: agrupa mesmo produto em várias lojas
  best_price boolean not null default false,  -- true se é a mais barata do grupo
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Cliques nos links de afiliado (contador de comissao)
create table if not exists public.clicks (
  id bigint generated always as identity primary key,
  product_id bigint references public.products(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists clicks_product_idx on public.clicks (product_id);

-- ------------------------------------------------------------
-- PARCEIROS / INFLUENCERS (divulgação com cupom próprio)
-- ------------------------------------------------------------

-- Parceiros: divulgadores que indicam o app e ganham por indicação.
-- O codigo vira o "link de convite": https://app/?p=CODIGO
create table if not exists public.partners (
  id bigint generated always as identity primary key,
  nome text not null,                    -- ex.: "Leona (a Pechincheira)"
  codigo text not null unique,           -- ex.: LEO — usado no link ?p=LEO
  tipo text not null default 'influencer', -- influencer | parceiro
  cor text,                              -- cor de destaque (hex, ex.: #f472b6)
  emoji text,                            -- emoji do avatar (ex.: 🦸‍♀️)
  descricao text,                        -- o que ela oferece (cupom, desconto)
  cupom text,                            -- cupom personalizado (ex.: LEO10)
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);

-- Eventos de indicação: toda ação feita por quem chegou pelo link
-- do parceiro (instalação, clique em produto, uso de cupom).
create table if not exists public.partner_events (
  id bigint generated always as identity primary key,
  partner_id bigint references public.partners(id) on delete cascade,
  tipo text not null default 'clique',  -- instalacao | clique | cupom
  product_id bigint references public.products(id) on delete set null,
  criado_em timestamptz not null default now()
);

create index if not exists partner_events_partner_idx on public.partner_events (partner_id);
create index if not exists partner_events_tipo_idx on public.partner_events (tipo);

-- ------------------------------------------------------------
-- LINKADOR AUTOMÁTICO DE AFILIADOS
-- O dono cola UM link de afiliado de exemplo por rede (ex.: link da
-- Amazon com ?tag=seulogin-20). O app extrai a tag e monta o link de
-- TODOS os produtos daquela rede automaticamente.
-- ------------------------------------------------------------
create table if not exists public.affiliate_configs (
  id bigint generated always as identity primary key,
  rede text not null unique,        -- amazon, shopee, lomadee, magalu...
  link_exemplo text,                -- link de afiliado de exemplo colado pelo dono
  parametros jsonb not null default '{}',  -- tag extraída (ex.: {"tag": "seulogin-20"})
  ativo boolean not null default true,
  atualizado_em timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Segurança (FASE INICIAL):
-- Regras permissivas para o painel simples funcionar sem login.
-- IMPORTANTE: antes de publicar de verdade, troque por
-- autenticação (Supabase Auth) e policies restritas.
-- ------------------------------------------------------------
alter table public.products enable row level security;
alter table public.clicks enable row level security;
alter table public.partners enable row level security;
alter table public.partner_events enable row level security;
alter table public.affiliate_configs enable row level security;

drop policy if exists "public read products" on public.products;
drop policy if exists "public write products" on public.products;
drop policy if exists "public read clicks" on public.clicks;
drop policy if exists "public write clicks" on public.clicks;

create policy "public read products" on public.products
  for select using (true);

create policy "public write products" on public.products
  for all using (true) with check (true);

create policy "public read clicks" on public.clicks
  for select using (true);

create policy "public write clicks" on public.clicks
  for insert with check (true);

drop policy if exists "public read partners" on public.partners;
drop policy if exists "public write partners" on public.partners;
drop policy if exists "public read partner_events" on public.partner_events;
drop policy if exists "public write partner_events" on public.partner_events;

create policy "public read partners" on public.partners
  for select using (true);

create policy "public write partners" on public.partners
  for all using (true) with check (true);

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
