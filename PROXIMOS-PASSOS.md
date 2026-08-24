# 🚀 PRÓXIMOS PASSOS — Do app pronto para o mercado

> O **Pechincha v12** está pronto (funciona no celular: produtos abrem,
> variedade de categorias, cupons, favoritos, comparação de preços).
> Agora é plugar na **nuvem** e **publicar nas lojas**.

---

## ✅ O que já está pronto (v12)

- Home com **variedade real** (25 categorias: bonequinho, viagem, pet,
  moda, beleza, casa... tudo misturado)
- **Clique no produto abre** (modal rápido, sem travar)
- Busca precisa, filtros combináveis, preço personalizado (de/até)
- **Comparador de preços** (mesmo produto em várias lojas)
- **Cupons** (só códigos para copiar)
- Favoritos, curtidas, "Em alta", "Para você" (rastreador de interesses)
- Conta com Google/Apple (pronto, falta ativar no Supabase)
- 24.345 ofertas carregadas no Supabase (feito!)

---

## ☁️ ETAPA 1 — CONECTAR A NUVEM (Supabase) — já 90% feito

### Feito:
- [x] Tabelas criadas (`products` + `clicks`)
- [x] Chaves no `.env.local`
- [x] 24.345 ofertas carregadas no banco

### Falta (5 min):
- [ ] **Ativar login Google/Apple**: Supabase → Authentication → Providers →
      habilite Google e Apple (cada um precisa do Client ID — no Google
      Cloud Console e Apple Developer)
- [ ] **Proteger o banco** antes de publicar: Supabase → Authentication →
      ativar e-mail/senha + trocar as políticas (RLS) para só logados
      escreverem (eu te ajudo quando chegar a hora)

> O app JÁ está buscando do Supabase (testou: as ofertas vêm da nuvem).

---

## 🛒 ETAPA 2 — AFILIADOS (monetizar)

- [ ] Cadastrar **Amazon Associados** (associados.amazon.com.br)
- [ ] Cadastrar **Shopee Afiliados** (shopee.com.br/afiliados)
- [ ] Cadastrar **Lomadee** (lomadee.com) — cobre 22 lojas
- [ ] (Opcional) Magalu, AliExpress, iHerb, Hotmart
- [ ] No painel `/admin`, colar os **links de afiliado** nos produtos
      (campo "Link de afiliado" + rede)
- ➡️ Guia completo: `GUIA-AFILIADOS.md` e `LISTAGEM-AFILIADOS.md`

---

## 📱 ETAPA 3 — PUBLICAR NA PLAY STORE (Android)

### Custa US$ 25 (pagamento único) — o único custo obrigatório

1. Crie uma conta de desenvolvedor: **play.google.com/console** → US$ 25
2. No projeto, gere o **AAB** (formato da loja):
   ```bash
   cd android && ./gradlew bundleRelease
   ```
   O arquivo sai em `android/app/build/outputs/bundle/release/app-release.aab`
3. No Play Console: **Criar app** → preencha nome (Pechincha), categoria,
   descrição, screenshots (imagens do app), ícone e as fotos
4. Envie o **AAB** → preencha a ficha (política de privacidade, etc.)
5. **Revisão do Google** (2–7 dias) → publicado! 🎉

> Detalhe: para o `bundleRelease`, você vai precisar criar uma **chave de
> assinatura** (o Android Studio te guia em Build → Generate Signed Bundle).

---

## 🍎 ETAPA 4 — PUBLICAR NA APP STORE (iPhone)

### Requisitos: macOS + Xcode + conta Apple Developer (US$ 99/ano)

1. **macOS + Xcode** (obrigatório — não dá pra fazer iOS no Windows)
2. Conta **Apple Developer** (developer.apple.com) — US$ 99/ano
3. No projeto: `npm run build` → `npx cap sync ios` → `npx cap open ios`
4. No Xcode: abra `ios/App/App.xcworkspace` → selecione o time de
   assinatura → **Product → Archive**
5. No **App Store Connect**: crie o app, preencha ficha, envie o archive
6. Revisão da Apple → publicado! 🎉

---

## 🌱 ETAPA 5 — CRESCIMENTO (o plano)

- [ ] Canal no Telegram + grupos WhatsApp (o público de ofertas está lá)
- [ ] Vídeos de "achadinhos" no TikTok/Reels (automação pronta em `scripts/`)
- [ ] Primeiros 100 usuários testando
- [ ] Acompanhar cliques no painel `/admin` e ajustar o catálogo
- ➡️ Plano completo: `PLANO-CRESCIMENTO.md` e `PENDENCIAS-PROJETO.md`

---

## 📦 Arquivos para você

| Arquivo | O que é |
|---|---|
| `Pechincha-v12.apk` | O app pronto (instala no Android) |
| `nextjs-capacitor-app.zip` | O projeto completo (código + tudo) |
| `CONECTAR-SUPABASE.md` | Passo a passo da nuvem |
| `GUIA-AFILIADOS.md` | Programas de comissão |
| `PLANO-CRESCIMENTO.md` | Estratégia sem capital |
| `PENDENCIAS-PROJETO.md` | Checklist de tudo que falta |

---

## 🎯 Resumo da ordem

1. **Hoje:** testar o v12 no celular (variedade + clique + cupons)
2. **Quando aprovar:** ativar login no Supabase + proteger banco
3. **Cadastrar afiliados** (Amazon, Shopee, Lomadee)
4. **Play Store** (US$ 25) — começa a monetizar
5. **App Store** (US$ 99/ano, precisa de Mac)
6. **Crescer** com Telegram + TikTok + automação

> Qualquer dúvida ao voltar, é só abrir este arquivo ou me chamar!
