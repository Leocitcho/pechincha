# 🖥️ PASSO A PASSO — SUBIR TUDO NO SEU PC

> Guia completo e mastigado para rodar o Pechincha no seu computador,
> gerar o APK, os vídeos e a automação. Siga **na ordem**.

---

## ⚠️ ANTES DE TUDO: baixe o ZIP NOVO e apague a pasta antiga

1. Baixe o **`nextjs-capacitor-app.zip`** (o mais recente)
2. **Apague a pasta antiga** que você tinha (a `nextjs-capacitor-app (1)` ou
   outra) — ela está desatualizada e causa confusão
3. Extraia o ZIP novo (botão direito → **Extrair tudo**) numa pasta fácil,
   ex.: `C:\Users\Leona\Desktop\pechincha`
4. Entre na pasta e confirme que você vê os arquivos que começam com
   **INSTALAR-**, **RODAR-**, **GERAR-** (são os atalhos)

---

## 🟢 PARTE 1 — RODAR O APP NO NAVEGADOR (ver o site funcionando)

### Passo 1: Instalar o Node.js (OBRIGATÓRIO, só 1 vez)
1. Acesse **https://nodejs.org**
2. Clique no botão verde **"LTS"** (é a versão recomendada)
3. Instale clicando sempre em **Avançar/Next** (não mude nada)
4. **Feche o navegador**

### Passo 2: Instalar o projeto (1 vez)
1. Clique 2x em **`INSTALAR-APP.bat`**
2. Ele verifica o Node e instala as dependências (demora alguns minutos)
3. No final aparece "INSTALADO COM SUCESSO!"

> 💡 Se o `INSTALAR-APP.bat` disser que falta Node, é porque você pulou o
> Passo 1 — instale o Node e rode de novo.

### Passo 3: Rodar o app
1. Clique 2x em **`RODAR-APP.bat`**
2. Espera uns segundos → abre **http://localhost:3000** no navegador
3. 🎉 O Pechincha aparece! (a mesma versão do APK)
4. Para fechar: na janela preta, pressione **Ctrl + C**

---

## 🟡 PARTE 2 — GERAR O APK NO SEU PC (Android)

> Alternativa ao APK que eu mando: você mesmo gera, atualizado, quando quiser.
> Requisito: [Android Studio](https://developer.android.com/studio) instalado.

1. Clique 2x em **`GERAR-APK.bat`**
2. Ele roda: `npm run build` → `npx cap sync android` → abre o **Android Studio**
3. No Android Studio: **Run ▶** (emulador/celular) **ou**
   **Build → Build APK(s)** para gerar o arquivo
4. O APK sai em: `android\app\build\outputs\apk\debug\app-debug.apk`

> Se o Android Studio não estiver instalado, o `npx cap open android` avisa.
> Instale o Android Studio (gratuito) e tente de novo.

---

## 🔵 PARTE 3 — VÍDEOS DE ACHADINHOS (fábrica automática)

> Para gerar vídeos de produto no formato TikTok/Reels.

1. Clique 2x em **`INSTALAR-1X.bat`** (1 vez só — baixa o Python local + libs)
2. Clique 2x em **`GERAR-VIDEOS.bat`** (toda vez que quiser)
   → gera 3 vídeos na pasta **`videos\`**
3. (Opcional) Clique 2x em **`AGENDAR-ROTINA.bat`** → gera todo dia às
   08:00 e 18:00 sozinho (PC ligado)

> Guia completo: `AUTOMACAO-VIDEOS.md`

---

## 🟣 PARTE 4 — SUBIR PRO GITHUB (automação na nuvem)

> Depois disso, o computador pode até ficar desligado: a nuvem gera e
> posta os vídeos no Telegram todo dia.

1. Clique 2x em **`PREPARAR-GITHUB.bat`** → cria a pasta `PARA-SUBIR-GITHUB`
2. Crie uma conta grátis em **github.com** → repositório **privado**
3. Suba o conteúdo da pasta `PARA-SUBIR-GITHUB` (arrastar e soltar)
4. No GitHub: **Settings → Secrets → Actions** → crie os 2 secrets:
   - `TELEGRAM_BOT_TOKEN` (token do seu bot)
   - `TELEGRAM_CHANNEL` (ex.: `@pechincha`)
5. Aba **Actions** → "Pechincha Diario" → **Run workflow** → o 1º vídeo
   posta sozinho no seu canal 🎉

> Guia completo: `AUTOMACAO-VIDEOS.md` (seção Nuvem)

---

## 🧪 SE ALGO DER ERRADO

1. Clique 2x em **`DIAGNOSTICO.bat`**
2. Ele testa tudo sozinho e mostra o que falta na tela
3. **Mande um print dessa janela** pra mim que eu resolvo na hora

---

## 📋 CHECKLIST FINAL

- [ ] Baixei o ZIP novo e apaguei a pasta antiga
- [ ] Instalei o Node.js (LTS)
- [ ] `INSTALAR-APP.bat` rodou com sucesso
- [ ] `RODAR-APP.bat` abriu o app em http://localhost:3000
- [ ] (Opcional) `GERAR-APK.bat` + Android Studio → APK gerado
- [ ] (Opcional) `INSTALAR-1X.bat` + `GERAR-VIDEOS.bat` → vídeos prontos
- [ ] (Opcional) `PREPARAR-GITHUB.bat` + GitHub → automação na nuvem
