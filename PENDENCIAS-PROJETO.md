# 📋 PENDÊNCIAS DO PROJETO PECHINCHA — checklist para riscar

> Este é o "mapa do que falta". Vá marcando [x] conforme conclui.
> Cada item aponta onde está o passo a passo completo (guia/arquivo).

---

## 🎯 PLANO "FINALIZAR ESTE MÊS" (o essencial, na ordem)

> Você tem pouco tempo por dia — então o foco é só o que destrava dinheiro
> e publicação. O resto pode esperar.

1. **Terminar cadastros de afiliado** → guia `AFILIAR-AGORA.md` (Amazon ✅
   em andamento, depois Shopee e Awin — esses 3 já cobrem quase tudo)
2. **Quando aprovar, colar os links no `MEUS-LINKS-AFILIADOS.txt`** e mandar
   pra mim → eu aplico tudo no banco automaticamente (script pronto,
   testado). Você não mexe em mais nada.
3. **Rodar `supabase/atualizar.sql`** no Supabase (2 min — cria as tabelas
   de parceiros + tags de afiliado). Sem isso, a aba Afiliados não salva.
4. **Publicar na Play Store**: pagar US$ 25 + subir `Pechincha-PlayStore.aab`
   (ficha pronta em `FICHA-PLAY-STORE.md`, guia em `PUBLICAR-APP.md`)
5. **Ligar os vídeos no Telegram** → guia `GUIA-GITHUB-TELEGRAM.md` (~20 min)

> ⏱️ Total de "trabalho seu": ~1h–1h30 espalhadas. Todo o resto eu faço.

## ✅ O que JÁ está feito (não precisa repetir)

- [x] App Pechincha funcionando (Next.js + Capacitor) — **v16**
- [x] Catálogo com **24.345 produtos** em **25 categorias** (na nuvem Supabase)
- [x] Supabase conectado com os produtos reais no banco
- [x] Comparador de preços (mesmo produto em várias lojas, menor preço destacado)
- [x] Busca precisa + filtros combináveis (categoria, loja, preço min/máx, frete grátis)
- [x] Scroll infinito, favoritos, curtidas, "Em alta", "Para você", achadinhos 1,99–99,99
- [x] Cupons (só códigos para copiar, sem grade de produtos)
- [x] Painel `/admin` (produtos: adicionar, editar, esgotar, ver cliques)
- [x] **Sistema de Parceiros/Influencers** (novo!): cupom exclusivo, link de convite
      `?p=CODIGO`, rastreamento de indicações, aba "Parceiras" nos Cupons,
      gestão no painel (aba Parceiros)
- [x] **Linkador automático de afiliados** (novo!): você cola SEU link de
      afiliado UMA vez por loja (painel → Afiliados) e o app monta o link de
      TODOS os produtos daquela loja sozinho — os 24 mil existentes e os
      novos que entrarem. Nada de preencher produto por produto.
- [x] Login Google/Apple no código (falta só ativar no painel do Supabase)
- [x] APK de teste: **`Pechincha-v17.apk`** (sistema de parceiros + linkador)
- [x] **AAB assinado para a Play Store: `Pechincha-PlayStore.aab`** (idem,
      mesma chave de assinatura — pode atualizar sem perder nada)
- [x] Chave de assinatura guardada: `Pechincha-chave-assinatura.keystore`
      (senha: `pechincha123`, alias: `pechincha`) — **guarde em local seguro!**
- [x] Fábrica de vídeos (4 estilos) + postador Telegram + agendador (scripts prontos)
- [x] Bot e canal do Telegram criados

---

## 🔴 FASE 1 — O que só VOCÊ consegue fazer (eu não consigo por você)

### A. Cadastro nos programas de afiliados [celular/PC, ~1h]
> É o que destrava o dinheiro: sem afiliado, o app mostra o link normal da loja.
- [ ] **Amazon Associados** — associados.amazon.com.br (mais fácil de aprovar)
- [ ] **Shopee Afiliados** — shopee.com.br/afiliados
- [ ] **Lomadee** — lomadee.com (1 cadastro, cobre ~22 lojas do app)
- [ ] (Opcional) Magalu, Mercado Livre, AliExpress, iHerb
- ➡️ Lista completa: `LISTAGEM-AFILIADOS.md` · Guia: `GUIA-AFILIADOS.md`

### B. Publicar na Play Store [notebook 1x + celular, ~1h]
- [ ] Pagar **US$ 25** (pagamento único) na conta de desenvolvedor Google
      → play.google.com/console
- [ ] Criar o app → subir o arquivo **`Pechincha-PlayStore.aab`**
- [ ] Preencher a ficha (nome, descrição, screenshots, ícone, categorias)
      → modelo pronto em `FICHA-PLAY-STORE.md`
- [ ] Enviar para revisão (leva alguns dias)
- ➡️ Passo a passo completo: `PUBLICAR-APP.md`

### C. Segurança do banco (rodar ANTES de publicar) [celular/PC, ~10 min]
- [ ] No Supabase → **SQL Editor** → colar o conteúdo de `supabase/seguranca.sql` → Run
- [ ] No Supabase → **Authentication → Providers** → ativar **Email** e **Google**
      (e Apple se for publicar no iPhone)
- [ ] Criar a conta de admin com seu e-mail (login no app → Config)
- [ ] Trocar a senha do painel: no `.env.local` mudar
      `NEXT_PUBLIC_ADMIN_PASSWORD=troque-essa-senha` para uma senha sua

---

## 🟠 FASE 2 — Colocar o dinheiro para funcionar

### D. Links de afiliado nos produtos [celular, rotina ~30 min/dia]
- [ ] Abrir o painel `/admin` no celular (senha que você definiu)
- [ ] Nos produtos que vão bombar (os "achadinhos" e "em alta"):
      colar o **link de afiliado** + rede (ex.: amazon, shopee)
- [ ] Acompanhar os **cliques** no painel (o app já conta)
- [ ] (Novo) **Parceiros**: cadastrar a influencer na aba Parceiros do painel
      → ela ganha link de convite + cupom exclusivo automáticos

### E. Influencers e divulgação [celular, rotina]
- [ ] Cadastrar a influencer parceira no painel (nome, código, cupom, cor)
- [ ] Ela divulga o link de convite dela (ex.: `?p=LEO`) nos stories/vídeos
- [ ] Acompanhar as indicações dela no painel (cliques/eventos por parceira)
- [ ] Combinar com ela a comissão/recompensa por indicação

---

## 🟡 FASE 3 — Automação de vídeos no Telegram (scripts prontos e TESTADOS, falta ativar)

> ✅ **Eu já testei a fábrica de vídeos**: gerou 3 vídeos reais (estão na
> pasta `videos/` e 1 deles na raiz) e o postador fala certinho com a API
> do Telegram. O pacote está pronto: **`PARA-SUBIR-GITHUB.zip`**.
> ➡️ Siga o guia **`GUIA-GITHUB-TELEGRAM.md`** (passo a passo bem simples).

### F. Subir o projeto para a nuvem (GitHub) [notebook/celular, ~10 min]
- [ ] Baixar e descompactar **`PARA-SUBIR-GITHUB.zip`**
- [ ] Criar conta grátis em github.com → repositório **privado** `pechincha`
- [ ] Subir o conteúdo da pasta `PARA-SUBIR-GITHUB` (arrastar/soltar)
- ➡️ Guia: `GUIA-GITHUB-TELEGRAM.md` → Passos 1 a 4

### G. Ligar o bot do Telegram ao GitHub [celular, ~5 min]
- [ ] GitHub → **Settings → Secrets and variables → Actions**
- [ ] Secret **`TELEGRAM_BOT_TOKEN`** = token do @BotFather
- [ ] Secret **`TELEGRAM_CHANNEL`** = @ do canal (ex.: `@pechincha_ofertas`)
- ➡️ Guia: `GUIA-GITHUB-TELEGRAM.md` → Passo 5

### H. Testar e ativar a rotina [celular, ~5 min]
- [ ] Aba **Actions** → "Pechincha Diario" → **Run workflow** → deve ficar verde
- [ ] Vídeos postados sozinhos no canal 🎉 (todo dia às 06:00 e 18:00)
- [ ] Baixar os vídeos pelo celular (Actions → run → Artifacts → videos-do-dia)
      e postar no TikTok/Reels
- ➡️ Guia: `GUIA-GITHUB-TELEGRAM.md` → Passos 6 e 7

---

## 🔵 FASE 4 — Crescimento (atrair usuários)

- [ ] Postar 3 primeiros vídeos de achadinho no TikTok (até R$1,99 / 4,99 / 9,99)
- [ ] Postar no canal do Telegram diariamente (a automação faz isso)
- [ ] Convidar os primeiros 100 membros pro canal/grupo
- [ ] Estudar 10 vídeos virais de achadinhos (lista em `FONTES-ACHADINHOS.md`)
- [ ] Criar os 3 primeiros posts do Instagram (perfil do Pechincha)

---

## 🟣 FASE 5 — Financeiro e futuro

- [ ] Montar planilha de **KPIs** (downloads, cliques, vendas, comissão)
- [ ] Meta inicial: **40–55 vendas/dia** ≈ R$ 5–6 mil/mês de comissão
- [ ] Com R$ 1–2 mil/mês de comissão: reinvestir 30–50% em anúncios
- [ ] **Cashback** (futuro): começar nas lojas de comissão alta (Shopee/Hotmart)
- ➡️ Estratégia: `PLANO-CRESCIMENTO.md` e `GUIA-AFILIADOS.md`

---

## 📌 O que EU (assistente) ainda posso fazer por você

- [x] **ROBÔ DE PRODUTOS REAIS** (novo!): `importar_produtos_reais.py` puxa
      ofertas reais via APIs oficiais (Lomadee/Amazon/Awin) com link de
      afiliado direto — agendado na nuvem. Só falta você colar as chaves
      (guia: `PRODUTOS-REAIS-AUTOMATICO.md`). ⏳ pendente: suas chaves
- [ ] Atualizar o app com novos pedidos (é só pedir — o código está salvo)
- [ ] Gerar o AAB novo sempre que mudar o código (já sei o caminho certo agora)
- [ ] Melhorar a automação de vídeos (novos estilos, mais vídeos por dia)
- [ ] Criar página pública de status/estatísticas do app (opcional)
- [ ] **Cruzeiros, transfers e CVC** na categoria Viagem (mais comparação)
- [ ] Ajudar a montar o contrato/regra de comissão para os influencers

---

## 🎯 A ordem que eu recomendo (próximos 7 dias)

1. **Hoje/tarde:** Passo A — cadastre na **Amazon** e **Shopee** (mais fáceis)
2. **Amanhã:** Passo B — pagar os US$ 25 e subir o `Pechincha-PlayStore.aab`
3. **Amanhã:** Passo C — rodar `seguranca.sql` + ativar Google/Apple no Supabase
4. **Esta semana:** Passo D — colar os primeiros links de afiliado no painel
5. **Esta semana:** Passo F/G/H — subir GitHub + ligar a automação de vídeos
6. **Todo dia:** 1 vídeo no TikTok + convidar pessoas pro canal
