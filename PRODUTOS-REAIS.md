# 🛍️ PRODUTOS REAIS — o plano para o app "fechar" com as lojas

> **O que você notou está certo e é o problema mais importante agora.**
> Os 24 mil produtos atuais são "sintéticos" (gerados por mim para o app
> nunca ficar vazio). Eles têm título, preço e loja plausíveis, mas **não
> são ofertas reais** — por isso a busca da loja não acha o mesmo produto,
> a imagem é genérica da categoria e o clique abre no navegador (não no
> app da loja).

## 🎯 A solução (a mesma que Promobit/Pelando usam)

O app precisa de **produtos REAIS**: com link direto do produto na loja,
foto real e preço real. Quando um produto é real:

- ✅ Clique leva **direto ao produto exato** (não busca)
- ✅ Abre no **app da loja** (se instalado — sua conta salva)
- ✅ Imagem é a **foto real** do produto
- ✅ Preço confere com o da loja
- ✅ Comissão garantida (link com sua tag)

## 🪄 O que EU já fiz no app (v20)

1. **Rotação diária automática**: todo dia o sistema marca ~3 mil ofertas
   antigas como "esgotadas" e reativa outras com preços novos — mantém em
   torno de **20 mil ativas** sempre frescas. (script pronto + agendado na
   nuvem; você só precisa adicionar 2 secrets no GitHub — veja abaixo)
2. **Home prioriza produtos reais**: quando um produto é cadastrado com
   foto real (URL) e/ou marcado "Destacar na home" no painel, ele aparece
   **primeiro** em cada categoria.
3. **Cupons de membro**: removi os cupons genéricos do catálogo. Agora é
   área de membro: 3 cupons personalizados por dia, limitados (1 uso),
   + cupons das parceiras.

## 👉 O que falta (a parte que só você faz — e é simples)

Cadastrar os produtos REAIS no painel. Não precisa ser 20 mil de uma vez:
**comece com 20–50 produtos que vendem bem** (os "achadinhos" e "em alta").
Conforme cadastra, eles vão subindo na home automaticamente.

### Como cadastrar produto real (painel → Produtos → + Adicionar)
1. **Título**: nome exato (ex.: "iPhone 15 128GB Preto")
2. **Loja**: Amazon ou Shopee (ou outra)
3. **Foto**: cole a URL da imagem REAL do produto na loja
   (no site da loja: botão direito na foto → copiar endereço da imagem)
4. **Preços**: o preço real que está na loja
5. **Rede**: amazon / shopee (sua tag é aplicada sozinha — linkador)
6. **Link de afiliado**: cole o link real do produto (o da loja com ?tag=...)
   — se deixar vazio, o app monta com sua tag automaticamente
7. **Destacar na home**: marque se quiser prioridade máxima
8. **Salvar** ✅

> 💡 **Como pegar o link real do produto (Amazon):** entre na Amazon com
> sua conta de associado logada → procure o produto → na barra SiteStripe
> (em cima) clique "Obter link" → copie. Ele já vem com ?tag=32320466-20.
>
> 💡 **Shopee:** no painel de afiliados, procure o produto → "Copiar link".

### Dica de ouro: comece pequeno
20 produtos reais na home já mudam 100% a percepção. Depois 50, depois 100.
Aos poucos os sintéticos vão ficando para trás (e a rotação diária vai
"esgotando" os sintéticos antigos, dando espaço aos reais).

## ⚙️ Secrets novos no GitHub (para a rotação diária funcionar na nuvem)

Quando subir o pacote (GUIA-GITHUB-TELEGRAM.md), adicione **2 secrets**:
- `NEXT_PUBLIC_SUPABASE_URL` = https://ltquawcftyhuxsdanipt.supabase.co
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` = (a anon key do seu Supabase)

Aí todo dia, além dos vídeos, a nuvem roda a rotação do catálogo sozinha.

---

## ❓ Perguntas rápidas

**"E os 24 mil sintéticos, removo?"**
Não precisa. Eles preenchem o app enquanto você cadastra os reais. A rotação
diária vai substituindo aos poucos. (Se quiser, depois a gente desativa os
sintéticos de vez.)

**"Produto real abre no app da loja?"**
Sim — link de produto real (tipo /dp/ASIN na Amazon) abre o app da loja se
instalado. Só links de BUSCA que abrem no navegador.

**"Posso te mandar os links e você cadastra?"**
Pode! Me manda os links dos produtos (pode ser o link do site da loja, sem
tag — eu monto com a sua) que eu cadastro no banco pra você. Só o que eu
não consigo é a FOTO real — mas dá pra usar a busca de imagem ou você
colar a URL da foto quando puder.
