# ☁️ CONECTAR O SUPABASE — OFERTAS REAIS NO APP (passo a passo)

> Com o Supabase, os produtos passam a morar **na nuvem**. Você muda
> produto/preço/marca esgotado **pelo celular** e o app mostra na hora —
> **sem gerar APK de novo**. É o que destrava o negócio.

**Tempo total: ~25 min (1 vez só).** Depois, é só usar.

---

## PASSO 1 — Criar a conta e o projeto (celular ou PC, ~5 min)

1. Acesse **https://supabase.com** → **Start your project** → crie a conta
   (pode usar o e-mail/Google)
2. Clique em **New project**
3. Preencha:
   - **Name:** `pechincha`
   - **Database Password:** qualquer uma (ex.: `pechincha123` — anote!)
   - **Region:** `South America (São Paulo)` ← importante pra ficar rápido
4. Clique em **Create new project** → espere ~2 min criar
5. Anote a **senha** (vai precisar depois)

---

## PASSO 2 — Criar as tabelas (o "banco" do app, ~3 min)

1. No painel do Supabase, menu lateral esquerdo: **SQL Editor**
2. Clique em **New query** (ou **+**)
3. **Copie TODO o conteúdo** do arquivo `supabase/schema.sql` do projeto
   (ele está na pasta do projeto — abra com o bloco de notas)
4. Cole no editor → clique em **Run** (botão roxo)
5. Deve aparecer "Success. No rows returned" ✅ (cria as tabelas
   `products` e `clicks`)

---

## PASSO 3 — Pegar as chaves de conexão (~2 min)

1. No Supabase, menu lateral esquerdo: **Settings** (⚙️) → **API**
2. Copie:
   - **Project URL** (ex.: `https://xxxxx.supabase.co`)
   - **anon public key** (a chave longa que começa com `eyJ...`)
3. Guarde os dois — são as "chaves" que o app usa pra falar com o banco

---

## PASSO 4 — Colocar as chaves no projeto (~3 min)

1. No computador, na pasta do projeto, **copie o arquivo `.env.example`**
   e renomeie a cópia para **`.env.local`** (ou crie um novo)
2. Abra o `.env.local` e preencha:

```env
NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon-aqui
NEXT_PUBLIC_ADMIN_PASSWORD=troque-essa-senha
```

3. Salve.

---

## PASSO 5 — Carregar o catálogo (o "seed", ~5 min)

No terminal, dentro da pasta do projeto:

```bash
npm install
npm run seed
```

- Isso envia as **~24 mil ofertas** (com o comparador de preços e a
  categoria Viagem) pro banco
- No final deve aparecer `✅ Catálogo carregado!`

---

## PASSO 6 — Ver funcionando (~2 min)

1. Rode o app: `npm run dev` (ou gere o APK)
2. O app agora **busca as ofertas da nuvem** (se o Supabase estiver
   configurado, ele usa os dados do banco)
3. Para **mudar produtos pelo celular**: abra o painel em
   **`http://localhost:3000/admin`** (ou no APK, o endereço `/admin`)
   → senha que você definiu no `.env.local`

---

## ✅ COMO TESTAR SE FUNCIONOU

1. Abra o app → os produtos aparecem (agora vêm da nuvem)
2. Acesse o painel `/admin` → mude o preço de um produto →
   **salve** → volte ao app → **o preço mudou na hora** 🎉
   (sem gerar APK de novo!)

---

## 🧠 Como funciona por baixo

| Antes (sem Supabase) | Depois (com Supabase) |
|---|---|
| Produtos fixos dentro do APK | Produtos na nuvem, atualizados |
| Toda mudança = APK novo | Mudança pelo painel = na hora |
| Comparador com dados simulados | Comparador com dados que VOCÊ controla |
| Afiliado só nos dados de exemplo | Você cadastra a loja + link real no painel |

---

## ⚠️ IMPORTANTE (segurança — leia!)

O `schema.sql` atual deixa o banco **aberto** (qualquer um pode ler/escrever)
— é proposital pra fase de testes, mas **NÃO publique o app assim**. Antes
de publicar na Play Store:
1. Ative o **Supabase Auth** (login por e-mail)
2. Troque as políticas (RLS) para só usuários logados escreverem
3. (Posso te ajudar nisso quando chegar a hora)

---

## ❓ Se der erro

| Erro | Causa / Solução |
|---|---|
| `❌ Defina NEXT_PUBLIC_SUPABASE_URL...` | O `.env.local` não está com as chaves. Repita o Passo 4 |
| `❌ Não consegui acessar a tabela 'products'` | Você não rodou o SQL do Passo 2. Rode de novo |
| `Erro no lote` | Geralmente chave errada ou tabela sem as colunas novas. Confira se colou o schema.sql ATUALIZADO |
| App continua mostrando dados antigos | Feche e abra o app (ou force parada) — ele busca a nuvem ao abrir |
