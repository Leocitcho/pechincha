# Pechincha — Next.js + Capacitor

**Pechincha — O radar de preços ativo.** App de **ofertas e descontos de
vários sites em um só lugar**: o preço normal ao lado do menor preço real.
Um clique e o usuário compra direto na loja (via link de afiliado).

Site **Next.js** transformado em **app nativo Android/iOS** com **Capacitor**,
com **reposição diária de produtos**, **catálogo com centenas de itens** em
**24 categorias** e **links de afiliado** para ganhar comissão nas vendas.

## O catálogo

- **10.000+ produtos** gerados a partir de templates reais por categoria
  (`src/data/catalog.ts` + `src/data/mass.ts`) — dá pra adicionar/editar
  quantos quiser no painel.
- **Distribuição por faixa de preço** (cada filtro "até R$X" mostra 1.000+):
  até R$1,99 (523) · até R$4,99 (1.655) · até R$9,99 (2.623) · até R$59,99
  (7.780) · até R$99,99 (8.537) · até R$499 (9.718) · até R$999,99 (9.996) ·
  até R$1.999,99 (10.222) · até R$2.999,99 (10.306) · até R$4.999,99 (10.379)
  · até R$9.999,99 (10.422).
- **Como escalar**: o gerador em massa (`src/data/mass.ts`) combina templates
  × cores/tamanhos/capacidade × embalagens — para chegar a **10 mil por
  categoria** no futuro, basta ampliar os templates (ou popular via
  Supabase + API, o caminho certo para catálogos gigantes).
- **24 categorias** (Celulares, Informática, Áudio, Games, TV & Vídeo,
  Eletrodomésticos, Casa & Cozinha, Móveis, Vestuário, Calçados, Beleza,
  Saúde, Esportes, Pet, Brinquedos, Bebês, Ferramentas, Automotivo, Livros,
  Mercado, Jardim, Viagem, Relógios, Ótica).
- **~50 lojas** com rede de afiliados: grandes (Amazon, Shopee, Mercado
  Livre, Magalu, Americanas, Casas Bahia, Kabum, Netshoes, Centauro, Dafiti,
  Renner, C&A...) e **alternativas com bom preço** (AliExpress, Shein, Temu,
  Pichau, Terabyte, MadeiraMadeira, Tok&Stok, Westwing, Beleza na Web, Petz,
  iHerb, Hotmart...).
- Veja o **GUIA-AFILIADOS.md** para os programas de comissão e onde cadastrar.

## Stack

| Camada | Tecnologia |
| --- | --- |
| Framework web | Next.js 16 (App Router) + React 19 |
| Estilo | Tailwind CSS 4 |
| Banco na nuvem | Supabase (PostgreSQL) — gratuito |
| Afiliação | Links de afiliado por produto + contador de cliques |
| App nativo | Capacitor 8 (Android + iOS) |

## Como funciona

1. `npm run build` gera o site **100% estático** em `out/` e o Capacitor
   embala em app Android/iOS (`capacitor.config.ts` → `webDir: "out"`).
2. **Os produtos ficam num banco na nuvem (Supabase).** O app busca os
   produtos ao abrir — por isso, quando você muda um produto no painel,
   **o app mostra na hora, sem gerar APK de novo**.
3. **Painel de reposição (`/admin`):** você adiciona, edita, marca como
   "esgotado" ou exclui produtos — a reposição diária vira rotina simples.
4. **Afiliação:** cada produto tem um link de afiliado (Amazon, Shopee,
   Magalu, Mercado Livre, Hotmart...). O botão "Comprar" abre esse link e o
   app conta os cliques de cada produto (seus futuros "vouchers" de comissão).

> Sem as chaves do Supabase configuradas, o app mostra os produtos de
> exemplo locais — ele nunca quebra, só não atualiza.

## 1️⃣ Configurar o banco na nuvem (Supabase) — 5 minutos

1. Crie uma conta grátis em **https://supabase.com** e um **New project**
   (qualquer nome/região, senha pode ser qualquer uma).
2. Aguarde o projeto criar (uns 2 min). No menu **SQL Editor**, cole o
   conteúdo de **`supabase/schema.sql`** e clique em **Run**.
3. No menu **Settings → API**, copie o **Project URL** e a **anon key**.
4. Na pasta do projeto, copie `.env.example` para **`.env.local`** e
   preencha:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon-publica
   NEXT_PUBLIC_ADMIN_PASSWORD=troque-essa-senha
   ```
5. **Carregue o catálogo de ~400 produtos no banco** (uma vez):
   ```bash
   npm run seed
   ```
6. Gere o app de novo para embutir as chaves:
   ```bash
   npm run build
   npx cap sync android
   ```
   (no navegador, basta `npm run dev`)

> 💡 Sem rodar o `npm run seed`, o app continua mostrando os ~400 produtos
> de exemplo locais (fallback). Com o seed, eles passam a vir da nuvem e
> você gerencia tudo no `/admin`.

## 2️⃣ Reposição diária — o painel `/admin`

Depois da configuração, acesse o painel:

- No navegador (modo dev): **http://localhost:3000/admin**
- No app: endereço **/admin** (senha definida em `NEXT_PUBLIC_ADMIN_PASSWORD`)

No painel você pode:

- ➕ **Adicionar produto** (título, loja, categoria, preços, cupom, rede e
  link de afiliado, destaque)
- ✏️ **Editar** (corrigir preço, trocar link...)
- 📦 **Marcar esgotado** → o produto some do app na hora (é a reposição:
  esgotou, remove; entra outro no lugar)
- 🔄 **Reativar** ou 🗑️ **Excluir**
- 👆 **Ver os cliques** de cada produto (comissão potencial)

> 💡 O app "puxa" os produtos a cada abertura — a reposição aparece no
> mesmo dia, sem publicar versão nova.

## 3️⃣ Afiliação (ganhar comissão)

- Cada produto tem um **link de afiliado** (campo no painel) e uma **rede**:
  `amazon`, `shopee`, `magalu`, `mercadolivre`, `americanas`, `netshoes`,
  `centauro`, `hotmart`, `lomadee`...
- O botão **"Comprar na loja"** abre o link de afiliado no navegador do
  sistema (via `@capacitor/browser`). A loja identifica a origem e credita a
  comissão na sua conta da rede.
- Cada clique é registrado na tabela `clicks` e somado no painel.
- Para cada rede, crie sua conta de afiliado e pegue seu link com sua tag
  (ex.: Amazon Associados → seu link termina em `?tag=seulogin-20`).

> ⚠️ Regras: nunca coloque link de afiliado em busca/URLs que você controla
> de forma enganosa e siga os termos de cada programa. Para começar, os
> principais no Brasil: Amazon Associados, Shopee Afiliados, Parceiro
> Magalu e Hotmart.

## Rodando no navegador (modo site)

```bash
npm install
npm run dev
```

Abra http://localhost:3000 (e http://localhost:3000/admin para o painel).

## Gerando o app Android (APK)

Requisitos: [Android Studio](https://developer.android.com/studio) (com SDK).

```bash
# 1. Build do site (gera out/)
npm run build

# 2. Sincroniza o site para dentro do projeto Android
npx cap sync android

# 3. Abre o Android Studio
npx cap open android
```

No Android Studio: **Run ▶** para emulador/celular, ou
**Build → Build App Bundle(s)/APK(s) → Build APK(s)** para gerar o arquivo
em `android/app/build/outputs/apk/debug/app-debug.apk`.

### Publicando na Play Store (AAB)

```bash
cd android && ./gradlew bundleRelease
```
O arquivo sai em `android/app/build/outputs/bundle/release/app-release.aab`
(requer chave de assinatura — veja o Play Console).

## Gerando o app iOS

Requisitos: **macOS** + Xcode.

```bash
npm run build
npx cap sync ios
npx cap open ios
```

## Personalizando

| O quê | Onde |
| --- | --- |
| Nome do app no celular | `capacitor.config.ts` → `appName` (Pechincha) |
| Identificador (ex.: `com.suaempresa.app`) | `capacitor.config.ts` → `appId` |
| Ícone e splash screen | `android/app/src/main/res/` (gerar em [capawesome.io](https://capawesome.io/studio/)) |
| Cores do app (verde-radar sobre preto) | `src/app/globals.css` → `--color-brand-*` |
| Categorias | `src/data/categories.ts` |
| Lojas monitoradas (com afiliados) | `src/data/stores.ts` |
| Catálogo gerado (centenas) | `src/data/catalog.ts` (templates por categoria) |
| Buscas em alta ("Sem alta") | `src/data/catalog.ts` → `trending` |
| **Fotos dos produtos** | `public/products/` (foto padrão por categoria) + campo "Foto do produto (URL)" no `/admin` p/ foto real |
| **Produtos na nuvem** | **Painel `/admin`** (após `npm run seed`) |
| Guia de comissões | `GUIA-AFILIADOS.md` |
| Senha do painel | `.env.local` → `NEXT_PUBLIC_ADMIN_PASSWORD` |

## Banco de dados

- Nuvem: Supabase (`supabase/schema.sql` — tabelas `products` e `clicks`)
- Local (opcional): PostgreSQL + Drizzle (`src/db/schema.ts`)

## Estrutura de pastas

```
├── src/
│   ├── app/
│   │   ├── page.tsx            # Início
│   │   ├── ofertas/            # lista + detalhe
│   │   ├── admin/              # painel de reposição
│   │   └── config/             # configurações
│   ├── components/             # TabBar, DealCard, StoreButton...
│   ├── lib/
│   │   ├── supabase.ts         # conexão com a nuvem
│   │   ├── api.ts              # busca produtos, cliques, CRUD
│   │   └── useDeals.ts         # hook de carregamento
│   ├── data/deals.ts           # ofertas de exemplo (fallback)
│   └── db/schema.ts            # schema Drizzle (Postgres local)
├── supabase/schema.sql         # SQL do banco na nuvem
├── android/ · ios/             # projetos nativos (gerados)
├── out/                        # build estático (gerado)
└── capacitor.config.ts         # configuração do app nativo
```
