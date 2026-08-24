#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
═══════════════════════════════════════════════════════════════
  PECHINCHA — POSTADOR AUTOMÁTICO (TELEGRAM)
═══════════════════════════════════════════════════════════════
Publica os vídeos gerados pela fábrica no seu canal do Telegram,
com legenda + link de afiliado. 100% grátis e sem limites.

COMO CONFIGURAR (uma vez):
  1. Crie um bot: fale com @BotFather no Telegram → /newbot → copie o token
  2. Crie o canal: Telegram → Novo Canal → público → copie o @usuario
  3. Adicione o bot como ADMIN do canal
  4. Defina as variáveis abaixo (ou no .env):

     TELEGRAM_BOT_TOKEN=123456:ABC...
     TELEGRAM_CHANNEL=@pechincha_ofertas

  5. Teste:  python3 postar_telegram.py --video videos/1_exemplo.mp4
             python3 postar_telegram.py --ultimo        (postar o vídeo mais recente)

USO NO DIA A DIA (agendado):
  python3 postar_telegram.py --pasta videos --nao-repetir
  → posta TODOS os vídeos da pasta que ainda não foram postados (controle em .postados.txt)
═══════════════════════════════════════════════════════════════
"""
import argparse
import json
import os
import urllib.request
import urllib.parse

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENV = os.path.join(BASE, ".env")
LOG = os.path.join(BASE, "videos", ".postados.txt")

# ── variáveis (podem vir do .env ou de variáveis de ambiente) ──
def env(k, default=""):
    if os.environ.get(k):
        return os.environ[k]
    if os.path.exists(ENV):
        for line in open(ENV, encoding="utf-8"):
            line = line.strip()
            if line.startswith(k + "="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    return default


def send_video(token, channel, video_path, caption):
    url = f"https://api.telegram.org/bot{token}/sendVideo"
    boundary = "----PechinchaBoundary7MA4YWxkTrZu0gW"
    with open(video_path, "rb") as f:
        video_data = f.read()
    fields = [("chat_id", channel), ("caption", caption)]

    body = b""
    for k, v in fields:
        body += f"--{boundary}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n".encode()
    body += (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="video"; filename="{os.path.basename(video_path)}"\r\n'
        f"Content-Type: video/mp4\r\n\r\n"
    ).encode()
    body += video_data + b"\r\n"
    body += f"--{boundary}--\r\n".encode()

    req = urllib.request.Request(
        url, data=body,
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        return json.loads(resp.read().decode())


def caption_for(video_path):
    """Legenda padrão com emojis e chamada pro app."""
    name = os.path.basename(video_path).replace(".mp4", "")
    try:
        prod_id = int(name.split("_")[0])
    except ValueError:
        prod_id = ""
    lines = [
        "🛍️ ACHADINHO DO DIA!",
        "",
        f"👀 {name.replace('_', ' ')}",
        "",
        "💸 Preço imbatível — confere no vídeo!",
        "",
        "📲 Baixe o Pechincha e não pague mais preço cheio:",
        "🔗 link na bio / canal",
        "",
        "#achadinhos #promoção #descontos #pechincha",
    ]
    return "\n".join(lines)


def already_posted(path):
    if not os.path.exists(LOG):
        return False
    return os.path.abspath(path) in open(LOG, encoding="utf-8").read().splitlines()


def mark_posted(path):
    os.makedirs(os.path.dirname(LOG), exist_ok=True)
    with open(LOG, "a", encoding="utf-8") as f:
        f.write(os.path.abspath(path) + "\n")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", default=None, help="caminho de UM vídeo")
    ap.add_argument("--pasta", default=None, help="postar todos os vídeos da pasta (não repete)")
    ap.add_argument("--ultimo", action="store_true", help="posta o vídeo mais recente da pasta")
    args = ap.parse_args()

    token = env("TELEGRAM_BOT_TOKEN")
    channel = env("TELEGRAM_CHANNEL")
    if not token or not channel:
        print("❌ Configure TELEGRAM_BOT_TOKEN e TELEGRAM_CHANNEL no .env")
        sys_exit(1)
        return

    pasta = args.pasta or os.path.join(BASE, "videos")
    if args.video:
        files = [args.video]
    elif args.ultimo:
        mp4s = sorted(
            [os.path.join(pasta, f) for f in os.listdir(pasta) if f.endswith(".mp4")],
            key=os.path.getmtime,
        )
        files = mp4s[-1:] if mp4s else []
    else:
        mp4s = [os.path.join(pasta, f) for f in os.listdir(pasta) if f.endswith(".mp4")]
        files = [f for f in mp4s if not already_posted(f)]

    if not files:
        print("ℹ️ Nada para postar.")
        return

    for v in files:
        print(f"📤 Postando {os.path.basename(v)}...")
        try:
            r = send_video(token, channel, v, caption_for(v))
            if r.get("ok"):
                print("   ✅ Postado!")
                mark_posted(v)
            else:
                print("   ❌ Erro da API:", r)
        except Exception as e:
            print("   ❌ Falha:", e)


def sys_exit(code):
    import sys
    sys.exit(code)


if __name__ == "__main__":
    main()
