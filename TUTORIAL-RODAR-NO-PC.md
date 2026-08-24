# 🖥️ Como rodar o app no seu PC — passo a passo

Tutorial completo para rodar o **Central de Ofertas** (Next.js + Capacitor)
no seu computador: primeiro como site no navegador, depois como app Android (APK).

---

## ✅ O que você vai precisar

| Item | Onde baixar | Para que serve |
| --- | --- | --- |
| **Node.js LTS (22 ou 24)** | https://nodejs.org | Rodar o projeto (obrigatório) |
| **Android Studio** | https://developer.android.com/studio | Gerar o APK (só pro passo 5) |
| **O projeto** | `nextjs-capacitor-app.zip` | O código do app |

> ⚠️ **Importante:** o Node tem que ser **versão 22 ou 24** (LTS).
> A versão 20 dá erro no Capacitor (`NodeJS >=22.0.0 is required`).

---

## Passo 1 — Extrair o projeto

1. Baixe o arquivo **`nextjs-capacitor-app.zip`**
2. Extraia em uma pasta sua (ex.: `Documentos`)
   - **Windows:** botão direito no ZIP → **Extrair tudo**
   - **Mac:** duplo clique no ZIP
3. Você vai ter uma pasta chamada **`nextjs-capacitor-app`**

---

## Passo 2 — Instalar o Node.js (se ainda não tiver)

1. Acesse https://nodejs.org
2. Baixe a versão **LTS** (botão verde grande)
3. Instale (sempre **Avançar/Next**, sem mudar nada)
4. **Reinicie o terminal** (fechar e abrir de novo) para valer

Confira se instalou certo — abra o terminal e digite:

```bash
node -v
```

Tem que aparecer algo como `v22.x.x` ou `v24.x.x` (não pode ser `v20.x.x`).

---

## Passo 3 — Instalar as dependências

1. Abra o **terminal** (Windows: PowerShell ou Prompt de Comando; Mac: Terminal)
2. Entre na pasta do projeto:

```bash
cd caminho/ate/nextjs-capacitor-app
```

> Dica Windows: no Explorador de Arquivos, digite `cmd` na barra de endereço
> da pasta do projeto e dê Enter — o terminal já abre lá dentro.

3. Instale as dependências:

```bash
npm install
```

> ⏳ Isso demora alguns minutos na primeira vez. No final tem que aparecer
> algo como `added 4xx packages`.

---

## Passo 4 — Rodar como site no navegador (teste rápido)

```bash
npm run dev
```

Abra o navegador e acesse: **http://localhost:3000**

Você deve ver o app funcionando (Início, Ofertas, Config).
Para parar: pressione **Ctrl + C** no terminal.

---

## Passo 5 — Gerar o APK (o app Android)

### 5.1 Instalar o Android Studio

1. Baixe e instale o **Android Studio**: https://developer.android.com/studio
2. Na primeira abertura, deixe instalar o **SDK** (basta clicar em Next).
   Isso baixa vários GB — pode demorar. É normal.

### 5.2 Gerar a versão final do site

No terminal, dentro da pasta do projeto:

```bash
npm run build
```

> Cria a pasta `out/` com o site "empacotado" que vira o app.

### 5.3 Copiar o site para o projeto Android

```bash
npx cap sync android
```

### 5.4 Abrir o Android Studio

```bash
npx cap open android
```

O Android Studio abre com o projeto. **Espere a sincronização do Gradle
terminar** (barra de progresso lá embaixo; a 1ª vez baixa o Gradle e demora).

### 5.5 Rodar no celular (emulador ou aparelho real)

**Opção A — Emulador (mais fácil):**
1. Clique no ícone de **Device Manager** (na barra lateral direita)
2. Crie um dispositivo (ex.: **Pixel 7**) e clique no ▶ para iniciar
3. No Android Studio, clique no botão **Run ▶** (ícone de play verde na barra superior)

**Opção B — Celular real via USB:**
1. No celular: ative **Opções do desenvolvedor** → **Depuração USB**
   (Toque 7x no "Número da versão" em Configurações → Sobre)
2. Conecte o celular no PC e aceite a permissão que aparece
3. Clique em **Run ▶** no Android Studio

### 5.6 Gerar o arquivo APK (pra instalar em qualquer celular)

No Android Studio, no menu superior:

**Build → Build App Bundle(s)/APK(s) → Build APK(s)**

Quando terminar, aparece um aviso. O arquivo está em:

```
android\app\build\outputs\apk\debug\app-debug.apk
```

Envie esse arquivo pro seu celular (WhatsApp, Drive, cabo...) e toque nele
para instalar (pode pedir permissão de "instalar de fontes desconhecidas").

---

## Passo 6 — (Opcional) App iPhone/iOS

Só funciona em **macOS** com **Xcode** instalado:

```bash
npm run build
npx cap sync ios
npx cap open ios
```

---

## 🆘 Problemas comuns

| Sintoma | Causa | Solução |
| --- | --- | --- |
| `'node' não é reconhecido...` | Node não instalado / terminal não reiniciado | Reinstale o Node e reinicie o terminal |
| `NodeJS >=22.0.0 is required` | Node versão 20 | Instale o Node LTS mais novo (22 ou 24) |
| `Port 3000 is already in use` | Outro programa na porta 3000 | Use outra porta: `npm run dev -- -p 3001` |
| Tela em branco / site não atualiza | Cache do navegador | **Ctrl + Shift + R** (recarregar sem cache) ou fechar e reabrir a aba |
| `npm install` muito lento | Primeira execução | É normal; espere terminar |
| Android Studio demora pra abrir o app | Baixando Gradle/dependências na 1ª vez | É normal; espere a barra de progresso terminar |
| `Failed to find Build Tools` | SDK incompleto | Android Studio → **SDK Manager** → instale a versão sugerida |

---

## 🧪 Teste rápido — está tudo certo?

- [ ] `node -v` mostra v22 ou v24
- [ ] `npm install` terminou sem erros
- [ ] `npm run dev` → http://localhost:3000 abre o app
- [ ] `npm run build` criou a pasta `out/`
- [ ] Android Studio → **Run ▶** mostrou o app no emulador

Dúvidas? Me chama que a gente resolve! 🚀
