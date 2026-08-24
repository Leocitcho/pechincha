# 🚀 PUBLICAR O APP — Passo a passo final

> O app está **funcionando** (24.345 produtos, variedade, clique abre,
> cupons). Agora falta publicar. Este guia é o caminho completo,
> mastigado, para colocar o Pechincha na **Play Store** (e depois App Store).

---

## ✅ O que JÁ está pronto (não precisa repetir)

- [x] App funcionando (v15): produtos abrem, 25 categorias, cupons, comparador
- [x] Supabase conectado (24.345 ofertas na nuvem)
- [x] Nome "Pechincha" + ícone do radar
- [x] Código de login Google/Apple pronto (`auth.tsx`)
- [x] Painel `/admin` para gerenciar produtos

---

## 🎯 ANTES de publicar (2 ajustes importantes no projeto)

### 1. Trocar o identificador do app (applicationId)
Hoje está `com.meuapp.app` — precisa ser único seu (ex.: `com.pechincha.app`).
Edite `android/app/build.gradle` → `applicationId` e `capacitor.config.ts` → `appId`.

### 2. (Recomendado) Aumentar a versão
`android/app/build.gradle` → `versionCode 1` / `versionName "1.0"` está ok
para o primeiro lançamento.

---

## 📱 ETAPA 1 — PLAY STORE (Android) — custo US$ 25 (pagamento único)

### Passo 1: Criar a conta de desenvolvedor
1. Acesse **https://play.google.com/console**
2. Clique em **"Ir para o Play Console"** → aceite os termos
3. Pague **US$ 25** (taxa única de registro) — cartão internacional
4. Preencha seus dados (nome, contato)

### Passo 2: Gerar o app assinado (AAB) — o arquivo da loja
No seu PC, dentro da pasta `android/`:

```
gradlew bundleRelease
```

**MAS** a primeira vez você precisa criar a **chave de assinatura**:
1. Abra o projeto no **Android Studio**
2. Menu: **Build → Generate Signed Bundle / APK**
3. Escolha **Android App Bundle** → **Next**
4. **Create new...** → preencha (senha + nome) → OK
5. Selecione o keystore criado → **Next** → **Finish**
6. O arquivo sai em:
   `android/app/build/outputs/bundle/release/app-release.aab`

> ⚠️ **GUARDE o arquivo .jks e a senha!** Sem ele você não consegue
> atualizar o app no futuro (perder = perder o app).

### Passo 3: Criar o app no Play Console
1. No Play Console: **Criar app** → preencha:
   - Nome: **Pechincha**
   - Categoria: **Compras**
   - Idioma: Português (Brasil)
2. Aba **Versão de produção** → **Criar versão** → envie o **.aab**
3. Preencha a **Ficha da loja**:
   - **Descrição curta**: "Ofertas e descontos de vários sites em um só lugar"
   - **Descrição completa**: capriche com palavras-chave (promoção, desconto,
     cupom, menor preço, black friday...)
   - **Screenshots**: 2+ prints do app (use o celular)
   - **Ícone**: o ícone do radar (tem no projeto)
   - **Imagem de destaque**: 1024x500
4. Aba **Política de privacidade**: precisa de uma URL (pode ser um
   Google Docs público simples dizendo que o app não coleta dados)
5. **Declarações** (classificação de conteúdo): responder o questionário
   (Compras, sem violência)
6. **Revisão do Google** (2–7 dias úteis) → quando aprovar, **o app está no
   ar na Play Store!** 🎉

---

## 🍎 ETAPA 2 — APP STORE (iPhone) — custo US$ 99/ano

### Requisitos (obrigatórios)
- **Mac** (não dá para gerar iOS no Windows)
- **Xcode** (gratuito na App Store do Mac)
- **Conta Apple Developer** (US$ 99/ano)

### Passos
1. Crie a conta em **https://developer.apple.com** (US$ 99/ano)
2. No Mac, no projeto:
   ```
   npm run build
   npx cap sync ios
   npx cap open ios
   ```
3. No Xcode: abra `ios/App/App.xcworkspace` → selecione o **time de
   assinatura** (Signing & Capabilities)
4. Ajuste o **Bundle ID** (mesmo do Android, ex.: `com.pechincha.app`)
5. **Product → Archive** → aparece o arquivo
6. Em **App Store Connect**: crie o app (nome, descrição, screenshots,
   preço grátis) → envie o archive
7. Revisão da Apple (1–7 dias) → publicado! 🎉

---

## 🔒 ETAPA 3 — SEGURANÇA (ANTES de publicar, não pule!)

O banco Supabase está **aberto** (qualquer um pode escrever) — era de
propósito pra testar. **NÃO pode ir para produção assim.**

1. Supabase → **Authentication** → **Providers** → ative **Email** e
   **Google** (e **Apple** se for iOS)
2. Crie uma conta de admin (login por e-mail)
3. Troque as **políticas (RLS)** do `supabase/schema.sql`:
   - `products`: leitura pública, escrita **só logado** (admin)
   - `clicks`: inserção pública (para contar cliques), leitura só admin
4. Teste: o `/admin` pede login, e o app continua lendo normal

> Eu te ajudo a escrever as políticas corretas quando chegar nessa parte.

---

## 💰 ETAPA 4 — AFILIADOS (depois de publicado)

- [ ] Amazon Associados (associados.amazon.com.br)
- [ ] Shopee Afiliados (shopee.com.br/afiliados)
- [ ] Lomadee (lomadee.com) — cobre 22 lojas
- [ ] No painel `/admin`, colar os links de afiliado nos produtos
- ➡️ Guia: `GUIA-AFILIADOS.md`

---

## 📋 CHECKLIST FINAL (o que fazer e em que ordem)

1. [ ] Trocar `applicationId` para `com.pechincha.app`
2. [ ] Criar conta Play Console (US$ 25)
3. [ ] Gerar chave de assinatura + AAB (Android Studio)
4. [ ] **Proteger o Supabase** (Auth + RLS) — importante!
5. [ ] Subir AAB + ficha na Play Store → revisão
6. [ ] Depois: App Store (Mac + US$ 99/ano)
7. [ ] Cadastrar afiliados e colar links no painel

---

## 🆘 Dúvidas comuns

| Dúvida | Resposta |
|---|---|
| "Play Store é de graça?" | Não: US$ 25 únicos (cartão internacional) |
| "Preciso de Mac?" | Só para iPhone (App Store). Android não precisa |
| "O que é AAB?" | O arquivo do app para a loja (como um "APK da loja") |
| "Perdi o .jks?" | Recuperação é quase impossível — guarde bem! |
| "Quanto tempo demora?" | Revisão do Google: 2–7 dias. Apple: 1–7 dias |

---

## 🎯 Resumo

**Agora (você pode fazer hoje):**
1. Trocar o `applicationId` (eu te passo o comando/arquivo)
2. Criar a conta do Play Console (US$ 25)
3. Gerar a chave + AAB no Android Studio

**Eu ajudo quando você voltar:**
- Proteger o Supabase (Auth + RLS)
- Qualquer erro na revisão da loja
- Preencher descrição/screenshots ideais
