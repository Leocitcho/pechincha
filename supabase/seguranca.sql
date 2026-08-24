-- ============================================================
--  SEGURANÇA DO PECHINCHA — rodar no Supabase (SQL Editor)
--  ANTES de publicar na Play Store!
--  Substitui as políticas "abertas" por políticas seguras:
--   - Qualquer pessoa pode LER os produtos (app funciona)
--   - Só ADMIN logado pode ESCREVER (painel /admin protegido)
-- ============================================================

-- 1) Ativar o Supabase Auth (faça no painel: Authentication → Providers):
--    - Habilite "Email" (senha) e "Google" (e Apple se for iOS)
--    Depois de ativar, crie UMA conta de admin com o e-mail que você quiser.

-- 2) Remover as políticas abertas (se existirem)
drop policy if exists "public write products" on public.products;
drop policy if exists "public write clicks" on public.clicks;

-- 3) Produtos: leitura pública (todo mundo vê), escrita só logado
create policy "products read public" on public.products
  for select using (true);

create policy "products write authed" on public.products
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- 4) Cliques: inserção pública (para contar os cliques de afiliado),
--    leitura só logado (painel)
create policy "clicks insert public" on public.clicks
  for insert with check (true);

create policy "clicks read authed" on public.clicks
  for select using (auth.role() = 'authenticated');

-- 4b) Parceiros (influencers): qualquer um vê a lista de parceiros
--     ativos (aparece na aba Cupons), só admin escreve.
create policy "partners read public" on public.partners
  for select using (true);

create policy "partners write authed" on public.partners
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- 4c) Eventos de indicação: inserção pública (o app registra sozinho),
--     leitura só logado (painel mostra estatísticas).
create policy "partner_events insert public" on public.partner_events
  for insert with check (true);

create policy "partner_events read authed" on public.partner_events
  for select using (auth.role() = 'authenticated');

-- 4d) Configurações de afiliado (tags): leitura pública (o app precisa
--     montar os links), escrita só logado (painel).
create policy "affiliate_configs read public" on public.affiliate_configs
  for select using (true);

create policy "affiliate_configs write authed" on public.affiliate_configs
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- 5) (Opcional) Somente o admin (seu e-mail) pode escrever:
--    Troque 'seuemail@gmail.com' pelo seu e-mail.
--    Se preferir, mantenha como está (qualquer logado escreve) —
--    mas aí qualquer pessoa que criar conta pode mexer nos produtos.
create policy "products admin only" on public.products
  for all using (
    auth.role() = 'authenticated'
    and auth.jwt() ->> 'email' = 'seuemail@gmail.com'
  )
  with check (
    auth.role() = 'authenticated'
    and auth.jwt() ->> 'email' = 'seuemail@gmail.com'
  );

-- NOTA: se usar a policy "admin only" acima, EXCLUA a "products write authed"
-- do passo 3 (elas conflitam). Rode UMA das duas opções.

-- 6) Testar depois de rodar:
--    - O app continua lendo os produtos (sem login) ✅
--    - O painel /admin pede login e só seu e-mail consegue escrever ✅
