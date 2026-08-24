# 🚀 COMO LIGAR OS VÍDEOS NO TELEGRAM (no automático)

> Isso aqui ativa a "fábrica de vídeos na nuvem": **todo dia às 6h e 18h**
> (horário de SP) o sistema gera 3 vídeos novos de achadinhos e posta
> **sozinho no seu canal do Telegram**. Seu PC pode ficar desligado.
>
> ⏱️ Tempo total: **~20 minutos, uma vez só**. Depois é automático para sempre.
> 📱 Dá pra fazer tudo pelo celular (navegador), mas é mais fácil no PC.

---

## ANTES DE COMEÇAR — confira o que você já tem

| Item | Onde acha | Status |
|---|---|---|
| Bot do Telegram criado | @BotFather no Telegram | ✅ você já criou |
| **Token do bot** | Conversa com o @BotFather → `/token` (ou mensagem de criação) | ⚠️ separe ele aí |
| Canal do Telegram | seu canal (ex.: @pechincha_ofertas) | ✅ você já criou |
| Bot **admin** do canal | canal → Gerenciar → Administradores → adicionar o bot | ⚠️ confirme que está |

> 💡 **Não sabe o token?** Abra o Telegram, procure o **BotFather**, envie
> `/token`, escolha o bot do Pechincha e copie o código que ele mandar
> (parece `123456789:ABCdef...`). Guarde num bloco de notas.
>
> 💡 **Bot admin do canal?** Abra seu canal → toque no nome → (⋮) →
> **Gerenciar canal** → **Administradores** → **Adicionar administrador** →
> escolha o bot → ative "Postar mensagens" → salvar.

---

## PASSO 1 — Baixar a pasta pronta (feito por mim) ✅

Eu já preparei e testei o pacote inteiro. Baixe o arquivo:

> **`PARA-SUBIR-GITHUB.zip`** (está na pasta do projeto)

Descompacte no seu computador (botão direito → Extrair tudo). Vai aparecer
uma pasta chamada **`PARA-SUBIR-GITHUB`** com tudo dentro (scripts, fotos,
configuração). **Não precisa mexer em nada dentro dela.**

---

## PASSO 2 — Criar conta no GitHub (grátis) [1x, ~5 min]

1. Abra **github.com** no navegador (PC ou celular)
2. Toque em **Sign up**
3. Preencha: e-mail, senha, usuário (ex.: `leona-pechincha`)
4. Confirme o e-mail que chegar

---

## PASSO 3 — Criar o "depósito" do projeto (repositório) [~2 min]

1. Com a conta aberta, toque no **+** (canto superior direito) → **New repository**
2. **Repository name**: digite `pechincha`
3. Marque **Private** (⚫ privado — importante, seus arquivos ficam só seus)
4. **NÃO marque** "Add a README file"
5. Toque em **Create repository**

Vai abrir uma página com umas instruções de código — **pode ignorar**.
Deixe essa página aberta.

---

## PASSO 4 — Subir a pasta para o GitHub [~3 min]

1. Na página do repositório, toque em **"uploading an existing file"**
   (ou em **Add file → Upload files**)
2. **Abra a pasta `PARA-SUBIR-GITHUB`** que você descompactou no Passo 1
3. Selecione **todos os arquivos/pastas dentro dela** e arraste para a área
   de upload do navegador (ou toque em "choose your files")
4. Na caixa de texto de baixo, escreva qualquer coisa (ex.: `primeira versao`)
5. Toque no botão verde **Commit changes**

> ⚠️ Suba o **conteúdo de dentro** da pasta (as pastinhas `scripts`,
> `public`, `.github` e os arquivos `catalog.json`, `requirements.txt`) —
> **não** a pasta `PARA-SUBIR-GITHUB` inteira como uma pasta só.
> Depois de subir, a página deve mostrar essas pastas listadas.

---

## PASSO 5 — Ligar o bot ao sistema (2 segredinhos) [~3 min]

1. No repositório, entre em **Settings** (⚙️, aba de cima)
2. No menu lateral, procure **Secrets and variables** → **Actions**
   (ou: **Security → Secrets and variables → Actions**)
3. Toque em **New repository secret** — vai criar 2 segredos:

**Primeiro secret:**
- **Name**: `TELEGRAM_BOT_TOKEN`
- **Secret**: cole o **token do bot** (aquele `123456789:ABC...`)
- Toque em **Add secret**

**Segundo secret:**
- Toque de novo em **New repository secret**
- **Name**: `TELEGRAM_CHANNEL`
- **Secret**: o **@ do seu canal** (ex.: `@pechincha_ofertas`)
- Toque em **Add secret**

---

## PASSO 6 — Testar (vai postar 3 vídeos AGORA) [~2 min]

1. No repositório, toque na aba **Actions** (de cima)
2. No menu da esquerda, toque em **"Pechincha Diario"**
3. Toque no botão cinza **Run workflow** → no menu que abrir, toque em
   **Run workflow** de novo (verde)
4. Espere o círculo ficar **verde** (✓) — leva uns 2–3 minutos
5. **Abra seu canal do Telegram** → os 3 vídeos estão lá! 🎉

> Se ficar **vermelho**, toque no run vermelho → abra o passo que falhou →
> me mande um print que eu resolvo na hora.

---

## PASSO 7 — Pronto, agora é automático! 🎉

A partir de agora, **todo dia às 06:00 e 18:00** (horário de SP) o sistema
gera 3 vídeos novos e posta sozinho no canal. Você não precisa fazer nada.

**Para baixar os vídeos no celular e postar no TikTok/Reels:**
1. Abra o GitHub → repositório `pechincha` → aba **Actions**
2. Toque no run mais recente (verde) → desça até **Artifacts**
3. Toque em **videos-do-dia** → baixa um zip com os 3 vídeos
4. Poste no TikTok com uma música 😉

---

## ❓ Problemas comuns

**"Não acho a aba Actions"** → ela só aparece depois que você subiu os
arquivos (Passo 4). Se não aparecer, suba a pasta de novo.

**"Run workflow" aparece apagado** → o sistema precisa dos arquivos
`.github/workflows/diario.yml` na pasta subida. Confira no Passo 4 se a
pasta `.github` (com `workflows` dentro) está lá.

**Vídeo não postou** → confira o token (Passo 5) e se o bot é admin do
canal (parte "ANTES DE COMEÇAR").

**Quer mais ou menos vídeos por dia?** → me avisa que eu ajusto o horário
e a quantidade (mudo 2 linhas e te mando o arquivo novo).

---

## 📌 Resumo do que é de quem

| Quem | O quê |
|---|---|
| **Eu** ✅ | Pacote pronto e testado (`PARA-SUBIR-GITHUB.zip`), scripts, guia |
| **Você** | Criar conta GitHub + subir a pasta + colar o token (Passos 2–6) |
| **A nuvem** 🌩️ | Gerar vídeos e postar no Telegram todo dia, de graça, pra sempre |
