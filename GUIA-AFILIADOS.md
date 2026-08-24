# 💰 Guia de Afiliados — onde cadastrar e quanto ganhar

O Pechincha ganha dinheiro quando o usuário **toca em "Comprar"** e o app abre
o **link de afiliado** da loja. A loja identifica que a venda veio do seu app
e paga uma **comissão** na sua conta do programa.

> ⚠️ Comissões variam sempre — confirme a taxa vigente no site de cada
> programa antes de planejar as contas. As faixas abaixo são orientativas.

---

## 1) Programas próprios (cadastro direto na loja) — os mais importantes

| Loja | Programa | Cadastro | Comissão (orientativa) | Tipo |
| --- | --- | --- | --- | --- |
| **Amazon** | Amazon Associados | associados.amazon.com.br | ~2–4% eletrônicos, até ~10% moda | Conhecida |
| **Shopee** | Shopee Afiliados | shopee.com.br/afiliados | até ~15–20% por categoria | Conhecida |
| **Mercado Livre** | Mercado Livre Afiliados | mercadolivre.com.br/afiliados | por categoria (ex.: eletrônicos ~2–5%) | Conhecida |
| **Magazine Luiza** | Parceiro Magalu | magazineluiza.com.br/parceiro | por categoria | Conhecida |
| **AliExpress** | AliExpress Affiliates | pt.aliexpress.com/afiliados | até ~8–10% | Alternativa |
| **Shein** | Shein Partner (via App/cadastro) | br.shein.com | até ~20% (varia) | Alternativa |
| **iHerb** | iHerb Affiliate | iherb.com/affiliates | ~4–8% | Alternativa |
| **Hotmart** | Hotmart Affiliates | hotmart.com/afiliados | você define (até ~80% em digitais) | Alternativa |
| **Kiwify** | Kiwify Affiliates | kiwify.com.br | você define | Alternativa |
| **Udemy** | Udemy Affiliate | udemy.com/affiliate | ~10–30% | Alternativa |
| **Temu** | Temu Affiliate (verificar disponibilidade BR) | temu.com | varia | Alternativa |

## 2) Lomadee — 1 cadastro, dezenas de lojas

A **Lomadee** (lomadee.com) é um **agregador de afiliados**: um único
cadastro dá acesso a muitas lojas de uma vez. Ideal para começar.

Lojas disponíveis via Lomadee (comissão varia por loja/categoria):
Americanas, Casas Bahia, Submarino, Shoptime, **Netshoes**, **Zattini**,
**Dafiti**, **Centauro**, **MadeiraMadeira**, **Mobly**, **Tok&Stok**,
**Renner**, **C&A**, **Marisa**, **Hering**, **Schutz**, **Arezzo**,
**Beleza na Web**, **Sephora**, **Kanui**, **Tricae**, **Petz** e muitas outras.

## 3) Lojas alternativas (menos conhecidas, bom preço) — diferencial do app

São as que trazem **preço bom e menos concorrência de afiliado**:

| Loja | Por que usar | Afiliado |
| --- | --- | --- |
| **AliExpress** | Importados com preço muito menor | Programa próprio |
| **Shein** | Moda barata, comissão alta | Programa próprio |
| **Temu** | Preços agressivos | Programa próprio (verificar) |
| **Pichau / Terabyte** | Hardware/computadores com preços imbatíveis | Verificar programa próprio ou via parceiro |
| **MadeiraMadeira / Mobly** | Móveis com ótima conversão | Lomadee |
| **Tok&Stok / Westwing** | Decoração premium | Lomadee / próprio |
| **Beleza na Web / Época** | Cosméticos com recompra alta | Lomadee / próprio |
| **Petz / PetLove / Cobasi** | Pet sempre compra (recorrência) | Lomadee / próprio |
| **iHerb** | Suplementos e saudáveis | Programa próprio |
| **Hotmart / Kiwify / Udemy** | Produtos digitais, comissão altíssima | Programa próprio |

## 4) Como ligar o afiliado ao app (passo a passo)

1. Cadastre-se nos programas das lojas que você quer (comece com **2 ou 3**:
   Amazon, Shopee e Lomadee cobrem a maior parte do catálogo).
2. Em cada programa, pegue o **link de afiliado** de um produto
   (ex.: na Amazon termina com `?tag=seulogin-20`).
3. No painel do Pechincha (`/admin`), ao adicionar/editar um produto:
   - **Rede de afiliados**: `amazon`, `shopee`, `mercadolivre`, `lomadee`,
     `aliexpress`, `hotmart`...
   - **Link de afiliado**: cole o link completo com a sua tag.
4. O botão **"Comprar via [rede]"** passa a abrir o **seu link** e o app
   **conta o clique** (tabela `clicks` + contador no painel).

## 5) Dicas de tráfego e conversão

- **Reposição diária**: esgotou/abaixou → troca no painel. App "vivo" traz
  usuário de volta todo dia (e cada volta = chance de compra).
- **Priorize categorias de recompra**: Pet, Beleza, Mercado e Moda geram
  compras recorrentes.
- **Alternativas com preço bom** (AliExpress, Shein, Temu) atraem quem
  procura barato — mas sinalize o prazo de entrega (o app já mostra
  "Internacional - 12 a 20").
- **Sempre siga as regras de cada programa**: nada de incentivar cliques
  falsos, e os links de afiliado devem estar em contexto real de oferta.

## 6) Checklist para começar

- [ ] Conta no **Supabase** + `npm run seed` (catálogo de ~400 produtos)
- [ ] Cadastro **Amazon Associados**
- [ ] Cadastro **Shopee Afiliados**
- [ ] Cadastro **Lomadee** (abre muitas lojas de uma vez)
- [ ] Preencher links de afiliado dos produtos mais vendidos no `/admin`
- [ ] Publicar APK e acompanhar os **cliques** no painel
