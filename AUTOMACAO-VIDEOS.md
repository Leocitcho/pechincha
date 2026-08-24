# 🎬 AUTOMAÇÃO DE VÍDEOS + POSTAGEM (sem gastar nada)

> Você trabalha CLT, não tem tempo nem verba. Esta automação faz o trabalho
> de um "time de conteúdo" por você: **gera vídeos todos os dias** e
> **posta sozinha no Telegram**. 100% grátis.

---

## Como funciona (o fluxo inteiro)

```
Catálogo (10 mil produtos)
      │
      ▼
[1] FÁBRICA DE VÍDEOS ──► vídeos/ (formato TikTok/Reels/Shorts)
      │   gerar_videos.py        9:16 · 8s · sem música (sem direito autoral)
      ▼
[2] POSTADOR ──► Canal no Telegram (seu público já está lá)
      │   postar_telegram.py     legenda + link + #hashtags
      ▼
[3] AGENDADOR ──► roda 1x por dia, sozinho, no seu PC
      │   agendar.bat / .sh      08:00 e 18:00 (gera 3 vídeos + posta)
      ▼
   Vídeos também ficam na pasta p/ você postar no TikTok/Reels
   quando quiser (ou usar o app de postagem agendada)
```

---

## 🛠️ PARTE 1 — Instalar (uma única vez, ~15 min)

### 1.1 No seu PC, dentro da pasta do projeto

```bash
npm install        # já tem? pode pular
```

### 1.2 Python + ffmpeg (necessários p/ criar vídeo)

**Windows:**
1. Instale o **Python**: https://www.python.org → marque **"Add Python to PATH"**
2. Instale o **ffmpeg**:
   - Baixe em https://www.gyan.dev/ffmpeg/builds/ (release "full")
   - Extraia para `C:\ffmpeg`
   - Windows + R → `sysdm.cpl` → Avançado → Variáveis de Ambiente →
     em "Path" adicione `C:\ffmpeg\bin`
   - Teste: abra o Prompt e digite `ffmpeg -version`

**Mac:**
```bash
brew install ffmpeg python3      # ou baixe do python.org
```

### 1.3 Criar o bot do Telegram (gratuito, 2 min)

1. No Telegram, fale com **@BotFather**
2. Envie `/newbot` → dê um nome (ex.: Pechincha) → dê um usuário (ex.:
   `pechincha_bot`) → ele te dá o **TOKEN** (ex.: `123456:ABC-DEF...`)
3. Crie o **canal**: Telegram → Nova mensagem → Novo canal → nome
   "Pechincha — Ofertas" → público → anote o **@usuario** (ex.: `@pechincha`)
4. Adicione o **bot como administrador** do canal (canal → ⋮ → Administradores)

### 1.4 Configurar o .env

Na raiz do projeto, edite (ou crie) o arquivo **`.env`**:

```env
TELEGRAM_BOT_TOKEN=123456:ABC-DEF...          # token do BotFather
TELEGRAM_CHANNEL=@pechincha                   # seu canal
```

---

## 🧪 PARTE 2 — Testar (2 min)

```bash
# 1) gerar 3 vídeos de achadinhos (mais baratos do catálogo)
python scripts/gerar_videos.py --qtd 3 --modo achadinho

# 2) postar o mais recente no Telegram
python scripts/postar_telegram.py --ultimo
```

Se aparecer "✅ Postado!", abra seu canal e veja o vídeo no ar. 🎉

---

## 🤖 PARTE 3 — Agendar (roda sozinho todo dia)

**Windows** — clique 2x em:
```
scripts\agendar.bat
```
Isso cria a tarefa "Pechincha-GerarVideos" (todo dia às 08:00 e 18:00).

Para conferir/mudar horários: Iniciar → `taskschd.msc` → procurar "Pechincha".

**Mac/Linux:**
```bash
bash scripts/agendar.sh        # agenda 08:00 e 18:00 no crontab
```

> ⚠️ O PC precisa estar **ligado** na hora agendada (é o "robô" do seu
> negócio rodando). Se preferir não depender do PC, veja a opção GitHub
> Actions no final.

---

## 🎬 Personalizar os vídeos (arquivo: scripts/gerar_videos.py)

| O que | Onde mudar |
| --- | --- |
| Texto "ACHADINHO DO DIA" | linha `d.text((W//2, 210), ...)` |
| Quantos vídeos por dia | no `rodar_diario.bat`: `--qtd 3` |
| Tipo de produto | `--modo achadinho` (baratos) · `--modo desconto` (maior %) · `--modo categoria --categoria "Pet"` |
| Cores | constantes `GREEN`, `BG`, `TEXT` no topo |
| Legenda do Telegram | função `caption_for` no `postar_telegram.py` |

---

## 📱 E o TikTok / Instagram / YouTube?

**Honestidade:** não existe postagem automática GRATUITA e oficial nessas
plataformas para contas comuns (as APIs oficiais exigem aprovação). As opções:

1. **Semi-automático (recomendado p/ começar):** os vídeos já ficam prontos
   na pasta `videos/` — na hora do almoço ou à noite, você abre o app,
   anexa o vídeo e posta em 30 segundos (o app já sugere a música).
   **Custo: ~1 min/dia.**
2. **Postagem agendada grátis:** apps como *Creator Studio* (Facebook/IG),
   *Meta Business Suite* (agenda Reels no IG/Facebook) e o *YouTube Studio*
   (agenda Shorts) — você agenda uma semana de vídeos em 10 min, 1x por
   semana.
3. **Total (via GitHub Actions):** para Telegram funciona 100% (veja abaixo).
   Para TikTok/IG só com API oficial aprovada (exige conta de negócio +
   análise, demora).

> **Estratégia realista:** Telegram 100% automático (todo dia) + TikTok/Reels
> semanal agendado em 10 min (os vídeos já saem prontos da fábrica).

---

## ☁️ NUVEM: rodar 100% sozinho (sem depender do PC) — GitHub Actions

> **Objetivo:** depois da configuração inicial (1x), o GitHub gera e posta
> os vídeos **todo dia às 06:00 e 18:00** na nuvem. Seu computador pode
> ficar desligado — e você baixa os vídeos prontos **pelo celular**.

### Passo 1 — Preparar o pacote (no notebook, 1x)
1. Clique 2x em **`PREPARAR-GITHUB.bat`**
2. Ele cria a pasta **`PARA-SUBIR-GITHUB`** com só o que é preciso
   (catálogo, fotos, scripts e o workflow) — sem peso desnecessário

### Passo 2 — Criar o repositório e subir (1x, ~15 min no notebook)
1. Crie uma conta grátis em **https://github.com** (se não tiver)
2. Clique em **+ → New repository** → nome: `pechincha` → **Private**
   (privado = seu código não fica público) → Create
3. Na página do repositório, clique em **"uploading an existing file"**
4. Arraste **o conteúdo** da pasta `PARA-SUBIR-GITHUB` (todos os arquivos
   e pastas — catalog.json, scripts/, public/, .github/) para a área de
   upload → **Commit changes**

> Pelo celular também dá (GitHub no navegador/celular → Add file → Upload
> files), mas com 30 arquivos o notebook é muito mais rápido. Faça 1x.

### Passo 3 — Configurar o bot do Telegram (no celular, 5 min)
1. No Telegram, fale com **@BotFather** → `/newbot` → nome + usuário →
   copie o **token**
2. Crie o **canal** (novo canal público, ex.: `@pechincha_ofertas`) e
   adicione o **bot como administrador**
3. No GitHub: aba **Settings → Secrets and variables → Actions →
   New repository secret**:
   - `TELEGRAM_BOT_TOKEN` = o token do bot
   - `TELEGRAM_CHANNEL` = o @ do canal (ex.: `@pechincha_ofertas`)

### Passo 4 — Ativar e testar (1x)
1. No GitHub, aba **Actions** → você já deve ver o workflow
   "Pechincha Diario" (pode aparecer como "All workflows")
2. Clique em **"Run workflow"** (botão) → espera 1–2 min
3. Abra seu canal do Telegram → **o vídeo aparece postado sozinho** 🎉

### Passo 5 — Baixar os vídeos no celular (todo dia)
Os vídeos gerados ficam como **artefatos** (disponíveis 7 dias):
1. No GitHub (navegador do celular): aba **Actions** → clique no run mais
   recente → em **Artifacts** clique em **`videos-do-dia`** → baixa o ZIP
   com os 3 vídeos
2. Descompacte e poste no TikTok/Reels/Shorts (escolha a música lá)

### Resumo do dia a dia (depois de configurado)
| Horário | O que acontece sozinho |
|---|---|
| 06:00 e 18:00 | Nuvem gera 3 vídeos + posta no Telegram |
| Quando quiser | Você baixa os vídeos do dia no celular e posta no TikTok/Reels |
| Seu notebook | Pode ficar desligado 🎉 |

### Se quiser ajustar horários/estilo
Edite o arquivo `.github/workflows/diario.yml` no GitHub (ícone lápis):
- **Horários:** linha `cron: "0 9 * * *"` → `0 9` = 06:00 SP, `0 21` = 18:00 SP
- **Estilo:** no `gerar_agora.py`, mude `--estilo tiktok` para `duo`, `lista`
  ou `foco`; ajuste `--min 15 --max 90` para a faixa que preferir

---

## ✅ Checklist

- [ ] Python instalado (com PATH)
- [ ] ffmpeg instalado (`ffmpeg -version` funciona)
- [ ] Bot criado no @BotFather (token no .env)
- [ ] Canal criado + bot como admin (canal no .env)
- [ ] `python scripts/gerar_videos.py --qtd 3` gera vídeos
- [ ] `python scripts/postar_telegram.py --ultimo` posta
- [ ] `scripts\agendar.bat` (Windows) rodado 1x
- [ ] Vídeos sendo gerados/postados sozinhos todo dia 🎉
