-- ============================================
-- PECHINCHA - PASSO 2: permissoes das tabelas
-- Rodar DEPOIS do PASSO 1 (mesma pagina do SQL Editor)
-- ============================================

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

-- ============================================
-- FIM DO PASSO 2
-- Deve aparecer: Success. No rows returned
-- ============================================
