# 🤝 LISTAGEM DE EMPRESAS DO APP — ONDE SE AFILIAR

> ⚠️ **REGRA DE NEGÓCIO (aplicada no app):** o catálogo **só exibe lojas que
> têm programa de afiliados** (que pagam comissão). Nada de fazer marketing
> de graça. **As 29 lojas abaixo são as que estão NO APP** — as demais
> (Samsung, Xiaomi, Motorola, Carrefour, Pão de Açúcar, Assaí, Pichau,
> Terabyte, Westwing, Etna, Le Biscuit, Pernambucanas, Época, PetLove,
> Cobasi, Ri Happy, PB Kids, Decathlon, Polishop) foram **removidas do
> catálogo** por não terem programa de afiliados.

> O app também **prioriza os produtos pelo retorno em R$** (preço × taxa da
> rede): entre duas lojas, aparece primeiro a que rende mais comissão —
> mesmo que o preço seja maior. Ex.: iPhone a R$ 8.000 na Kabum (1,5% = R$
> 120) vs. R$ 9.000 na Shopee (3% = R$ 270) → o app prioriza o da Shopee.

---

## 🥇 GRUPO 1 — Programas de afiliados DIRETOS (cadastro na própria loja)

| # | Loja no app | Rede (campo no painel) | Programa | Onde cadastrar |
|---|---|---|---|---|
| 1 | **Amazon** | `amazon` | Amazon Associados | associados.amazon.com.br |
| 2 | **Shopee** | `shopee` | Shopee Afiliados | shopee.com.br/afiliados |
| 3 | **Mercado Livre** | `mercadolivre` | Mercado Livre Afiliados | mercadolivre.com.br/afiliados |
| 4 | **Magazine Luiza** | `magalu` | Parceiro Magalu | magazineluiza.com.br/parceiro |
| 5 | **AliExpress** | `aliexpress` | AliExpress Affiliates | pt.aliexpress.com/afiliados |
| 6 | **Shein** | `shein` | Shein Partner (Programa de Parceria) | app do programa da Shein |
| 7 | **iHerb** | `iherb` | iHerb Affiliate Program | iherb.com/affiliates |

> ⚠️ Temu, Hotmart, Kiwify e Udemy estavam na lista de lojas, mas **não
> geraram produtos no catálogo** (os templates não as usam). Ficam como
> opção futura — se quiser, adicionamos produtos digitais (Hotmart) depois.

---

## ✈️ GRUPO 2.5 — VIAGEM (novo! ticket alto + comissão)

> Viagem tem ticket alto (hotel R$500–2.000, pacote R$2.000–9.000), então
> mesmo com % baixo a comissão em R$ é boa. E seguro viagem paga 30%!

| Loja no app | Rede (campo no painel) | Programa | Comissão | Onde cadastrar |
|---|---|---|---|---|
| **Decolar** | `decolar` | Decolar.com | **2,5%** (cookie 30 dias) | Awin |
| **Booking** | `booking` | Booking.com | **~4%** | Awin |
| **Localiza** | `localiza` | Localiza | **6%** | Awin |
| **Azul Viagens** | `azul` | Azul | **3%** | Awin |
| **GetYourGuide** | `getyourguide` | Passeios/atividades | **3,5–8%** | Actionpay |
| **Seguros Promo** | `segurspromo` | Seguro viagem | **30%** 🤑 | Parceiros Promo |

> 💡 Exemplo: reserva de hotel de R$2.000 pela Booking (4%) = **R$80**.
> Seguro viagem de R$150 (30%) = **R$45**. Vale muito a pena divulgar.

---

## 🥈 GRUPO 2 — Via LOMADEE (1 único cadastro cobre as demais)

A **Lomadee** (lomadee.com) é um agregador: você cadastra UMA vez e pega
links de afiliado de todas estas lojas que estão no app:

| # | Loja no app | Rede (campo no painel) | Nota |
|---|---|---|---|
| 8 | **Americanas** | `lomadee` | |
| 9 | **Casas Bahia** | `lomadee` | |
| 10 | **Kabum** | `lomadee` | ótima para informática |
| 11 | **Ponto** | `lomadee` | (Ponto Frio) |
| 12 | **Netshoes** | `lomadee` | esportes/calçados |
| 13 | **Centauro** | `lomadee` | esportes |
| 14 | **Dafiti** | `lomadee` | moda/calçados |
| 15 | **Zattini** | `lomadee` | calçados |
| 16 | **Renner** | `lomadee` | moda |
| 17 | **Riachuelo** | `lomadee` | moda |
| 18 | **C&A** | `lomadee` | moda |
| 19 | **MadeiraMadeira** | `lomadee` | móveis |
| 20 | **Mobly** | `lomadee` | móveis |
| 21 | **Tok&Stok** | `lomadee` | móveis/deco |
| 22 | **Marisa** | `lomadee` | moda |
| 23 | **Hering** | `lomadee` | moda |
| 24 | **Schutz** | `lomadee` | calçados |
| 25 | **Arezzo** | `lomadee` | calçados |
| 26 | **Beleza na Web** | `lomadee` | beleza |
| 27 | **Sephora** | `lomadee` | beleza |
| 28 | **Petz** | `lomadee` | pet |
| 29 | **Kanui** | `lomadee` | esportes/estilo |

> ⭐ **Ordem recomendada de cadastro:** 1º Amazon, 2º Shopee, 3º Lomadee.
> Com esses 3 você cobre **todas as 29 lojas do app**.

---

## 🚫 Lojas REMOVIDAS do catálogo (sem programa de afiliados)

Samsung, Xiaomi, Motorola (lojas oficiais de fabricante), Carrefour,
Pão de Açúcar, Assaí, Pichau, Terabyte, Westwing, Etna, Le Biscuit,
Pernambucanas, Época Cosméticos, PetLove, Cobasi, Ri Happy, PB Kids,
Decathlon, Polishop.

> Se alguma delas abrir programa de afiliados no futuro (ou entrar na
> Lomadee), é só re-adicionar em `src/data/stores.ts` + nos pools de
> `src/data/catalog.ts` — o app já está pronto para isso.

---

## 💰 Como o app decide o que mostrar primeiro (retorno)

O app calcula **retorno = preço × taxa da rede** (taxas em
`src/data/commission.ts`) e usa como critério:
- **Ordenação padrão da aba Ofertas** ("Maior comissão 💰")
- **Destaques e "Ofertas rolando agora"** na home
- **"Um pedacinho de cada universo"** (melhor retorno por categoria)

> As taxas em `commission.ts` são **estimativas** (ex.: shopee 15%, lomadee
> 8%, amazon 4%...). Ajuste para as taxas REAIS que cada programa te pagar
> — assim o ranking fica fiel ao seu bolso.

---

## 📝 Como ligar o afiliado ao app (lembrete)

No painel `/admin` de cada produto:
- **Rede de afiliados:** `amazon`, `shopee`, `magalu`, `mercadolivre`,
  `lomadee`, `aliexpress`, `shein`, `iherb` (códigos da tabela acima)
- **Link de afiliado:** cole o link com a SUA tag (ex.: Amazon
  `?tag=seulogin-20`)
- O botão "Comprar via [rede]" passa a abrir seu link e o app conta o clique
