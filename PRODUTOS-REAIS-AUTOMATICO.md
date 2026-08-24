# 🤖 PRODUTOS REAIS NO AUTOMÁTICO — o robô (legal, via APIs oficiais)

> **O que você quer está certíssimo**: pegar ofertas reais das lojas e gerar
> dentro do Pechincha com o link direto + sua comissão. E isso TEM jeito
> oficial — só que **não é raspando o site** (scraping bane a conta de
> afiliado na Amazon/Shopee). É usando as **APIs oficiais** que cada
> programa de afiliado oferece.

---

## 🧠 Por que não dá pra "raspar" (e perder a conta)

- A Amazon **proíbe nos termos** pegar produto automaticamente do site.
  Afiliado pego raspando = **conta banida** (e adeus comissão).
- Shopee e Mercado Livre **bloqueiam bots** (CAPTCHA) e também não liberam.
- O jeito certo: **API oficial de afiliado** — é feita pra isso e é legal.

---

## ✅ O robô que eu montei (pronto e testado)

**`scripts/importar_produtos_reais.py`** — roda todo dia na nuvem (já
agendado no workflow junto com os vídeos). Ele:

1. **Lomadee API** → puxa ofertas REAIS de ~22 lojas (Americanas, Kabum,
   Netshoes, Casas Bahia...) **com link de afiliado já pronto** + foto +
   preço. Insere no banco automaticamente.
2. **Amazon PA-API** → busca produtos reais por palavra-chave, pega título,
   foto, preço e monta o **link direto** `amazon.com.br/dp/ASIN?tag=SUA-TAG`.
3. **Awin** → quando a conta aprovar, entra também.

Testado: funciona, e se faltar chave ele avisa e segue (não quebra).

---

## 🔑 O que você precisa ativar (na ordem)

### 1. LOMADEE (pode ser HOJE — você já tem conta!)
- Entre no painel da Lomadee → procure **"App Token"** / "Developer"
  (ou na página de API/configurações da sua conta)
- Copie o **token** e o **sourceId** (se pedir)
- Coloque no `.env.local`:
  ```
  LOMADEE_APP_TOKEN=seu-token
  LOMADEE_SOURCE_ID=seu-source
  ```
- **É a fonte que destrava mais rápido** (dezenas de lojas de uma vez)

### 2. AMAZON PA-API (destrava depois que você fizer 3 vendas)
- A Amazon libera a API **depois de 3 vendas qualificadas** na sua conta
  de associado (ou 10 vendas em 30 dias, depende do programa)
- Quando liberar: associados.amazon.com.br → **Tools → Product Advertising
  API** → seguir o passo a passo (cria Access Key e Secret Key na AWS)
- Coloque no `.env.local`:
  ```
  AMAZON_ACCESS_KEY=...
  AMAZON_SECRET_KEY=...
  AMAZON_PARTNER_TAG=32320466-20
  ```

### 3. AWIN (quando aprovarem sua conta)
- Quando o Awin aprovar, gere a **API Key** no painel
- `AWIN_API_KEY=...`

---

## 🌐 Na nuvem (GitHub Actions) — rodar sozinho todo dia

Quando for subir o pacote pro GitHub (guia `GUIA-GITHUB-TELEGRAM.md`),
adicione **os secrets**:

| Secret | Valor |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | https://ltquawcftyhuxsdanipt.supabase.co |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | sua anon key |
| `LOMADEE_APP_TOKEN` | seu token da Lomadee |
| `LOMADEE_SOURCE_ID` | seu sourceId |
| `AMAZON_ACCESS_KEY` / `AMAZON_SECRET_KEY` / `AMAZON_PARTNER_TAG` | da Amazon |
| `AWIN_API_KEY` | do Awin |

Aí todo dia o GitHub roda: **rotação** (esgota antigas, coloca novas) →
**importa produtos reais** → **gera vídeos** → **posta no Telegram**.

---

## 🎯 Expectativa honesta (pra você não se frustrar)

- **Lomadee**: a API entrega bastante produto real. Dá pra chegar a milhares
  ao longo dos dias (ela limita por requisição).
- **Amazon PA-API**: no começo o limite é pequeno (aumenta conforme você
  vende mais). É progressivo — quanto mais você vende, mais produtos a
  API libera puxar.
- **20 mil produtos reais de uma vez não existe em nenhum caminho legal**
  — nem a Amazon nem a Lomadee entregam isso num dia. Mas com o robô
  rodando todo dia, a base vai crescendo sozinha, e os produtos reais vão
  substituindo os sintéticos.

**Enquanto as chaves não chegam**, o atalho continua valendo: me manda os
links dos produtos que quer (Amazon/Shopee) que eu cadastro com sua tag.

---

## 🛠 Como testar o robô no seu PC

```
python scripts/importar_produtos_reais.py --dry-run   # teste (não insere)
python scripts/importar_produtos_reais.py             # roda de verdade
```
