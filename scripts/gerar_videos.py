#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
═══════════════════════════════════════════════════════════════
  PECHINCHA — FÁBRICA AUTOMÁTICA DE VÍDEOS DE ACHADINHOS
═══════════════════════════════════════════════════════════════
Gera vídeos verticais (9:16, 720x1280) prontos para TikTok,
Reels e Shorts, usando os produtos do catálogo do app.

Modos:
  python3 gerar_videos.py --qtd 5 --modo achadinho   (mais baratos)
  python3 gerar_videos.py --qtd 5 --modo desconto    (maior % OFF)
  python3 gerar_videos.py --qtd 5 --modo aleatorio
  python3 gerar_videos.py --qtd 5 --modo categoria --categoria "Pet"

Saída: pasta videos/ (na raiz do projeto), um .mp4 por produto.

Sem música, sem texto falado = sem problema de direito autoral.
O usuário coloca a música no TikTok/Reels na hora de postar.
═══════════════════════════════════════════════════════════════
"""
import argparse
import os
import random
import subprocess
import sys
from PIL import Image, ImageDraw, ImageFont

# ── caminhos ──────────────────────────────────────────────────
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # raiz do projeto
OUT_DIR = os.path.join(BASE, "videos")
PROD_DIR = os.path.join(BASE, "public", "products")

W, H = 720, 1280  # 9:16 vertical
FPS = 30

# ── cores do app (dark + verde radar) ─────────────────────────
BG = (10, 11, 12)
CARD = (24, 25, 28)
GREEN = (163, 230, 53)      # brand-400
GREEN_DARK = (132, 204, 22)
TEXT = (244, 244, 245)
MUTED = (130, 132, 140)
RED = (244, 63, 94)
STRIKE = (110, 112, 120)

# ── fontes (DejaVu é padrão no Linux; Windows tem Arial) ─────
def font(size, bold=True):
    for p in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def brl(v: float) -> str:
    return f"R$ {v:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def load_product_image(prod) -> Image.Image:
    """Carrega a foto do produto (categoria) e corta para 720x720."""
    img_path = None
    if prod.get("image"):
        cand = os.path.join(BASE, "public", prod["image"].lstrip("/"))
        if os.path.exists(cand):
            img_path = cand
    if not img_path:
        for f in os.listdir(PROD_DIR):
            if f.endswith(".jpg"):
                img_path = os.path.join(PROD_DIR, f)
                break
    im = Image.open(img_path).convert("RGB")
    # center crop quadrado
    s = min(im.size)
    l = (im.width - s) // 2
    t = (im.height - s) // 2
    im = im.crop((l, t, l + s, t + s)).resize((720, 720), Image.LANCZOS)
    return im


def rounded_mask(size, radius):
    m = Image.new("L", size, 0)
    d = ImageDraw.Draw(m)
    d.rounded_rectangle((0, 0, size[0], size[1]), radius=radius, fill=255)
    return m


def draw_frame(prod, price, orig, off, stage: int) -> Image.Image:
    """Desenha um frame 720x1280. stage: 0=intro, 1=preço, 2=CTA."""
    im = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(im)

    # fundo: gradiente sutil verde no topo
    for y in range(0, 240):
        k = 1 - y / 240
        c = (int(BG[0] + (20 - BG[0]) * k), int(BG[1] + (30 - BG[1]) * k), int(BG[2] + (10 - BG[2]) * k))
        d.line([(0, y), (W, y)], fill=c)

    # ── bloco do produto (imagem quadrada) ──
    img = load_product_image(prod)
    img = img.resize((560, 560), Image.LANCZOS)
    im.paste(img, ((W - 560) // 2, 300), rounded_mask((560, 560), 40))

    # ── selo % OFF ──
    d.rounded_rectangle((W - 210, 250, W - 90, 310), radius=18, fill=GREEN)
    d.text((W - 150, 254), f"-{off}%", font=font(40), fill=(10, 11, 12), anchor="mm")

    # ── texto do produto (varia conforme o estágio) ──
    y0 = 920

    if stage == 0:
        # CTA intro
        d.text((W // 2, 210), "🛍️ ACHADINHO DO DIA", font=font(46), fill=GREEN, anchor="mm")
        d.text((W // 2, y0), prod["title"][:34], font=font(40), fill=TEXT, anchor="mm")
        d.text((W // 2, y0 + 70), f"na {prod['store']}", font=font(30), fill=MUTED, anchor="mm")

    elif stage == 1:
        d.text((W // 2, y0 - 30), prod["title"][:34], font=font(36), fill=TEXT, anchor="mm")
        d.text((W // 2, y0 + 60), f"De {brl(orig)}", font=font(34), fill=STRIKE, anchor="mm")
        d.text((W // 2, y0 + 150), brl(price), font=font(96), fill=GREEN, anchor="mm")
        d.text((W // 2, y0 + 230), f"Você economiza {brl(round(orig - price, 2))}", font=font(28), fill=TEXT, anchor="mm")

    else:  # stage 2 = CTA final
        d.text((W // 2, y0 - 20), f"Só {brl(price)}", font=font(72), fill=GREEN, anchor="mm")
        d.rounded_rectangle((W // 2 - 260, y0 + 90, W // 2 + 260, y0 + 180), radius=45, fill=GREEN)
        d.text((W // 2, y0 + 135), "🔗 LINK NA BIO", font=font(40), fill=(10, 11, 12), anchor="mm")
        d.text((W // 2, y0 + 240), "Baixe o app Pechincha", font=font(30), fill=TEXT, anchor="mm")
        d.text((W // 2, y0 + 290), "O radar de preços ativo 📡", font=font(26), fill=MUTED, anchor="mm")

    # ── logo / rodapé ──
    d.rounded_rectangle((30, H - 110, 300, H - 46), radius=32, fill=CARD)
    d.text((70, H - 76), "pechincha", font=font(36), fill=GREEN, anchor="lm")

    return im


def render_video(prod, price, orig, off, out_path):
    """Gera 3 frames e monta o vídeo com efeito de zoom suave."""
    frames = []
    for stage in range(3):
        frames.append(draw_frame(prod, price, orig, off, stage))

    # frames intermediários (transições suaves): cada stage vira ~2s
    tmp = os.path.join(OUT_DIR, "_frames")
    os.makedirs(tmp, exist_ok=True)
    seq = []
    for i, f in enumerate(frames):
        seq += [f] * (FPS * 2)  # 2 segundos por frame
    # pausa maior no frame de preço (1)
    seq = seq[: FPS * 2] + [frames[1]] * (FPS * 2) + seq[FPS * 2:]

    for idx, f in enumerate(seq):
        f.save(os.path.join(tmp, f"f{idx:05d}.png"))

    cmd = [
        "ffmpeg", "-y", "-framerate", str(FPS),
        "-i", os.path.join(tmp, "f%05d.png"),
        "-vf", "scale=720:1280,format=yuv420p",
        "-c:v", "libx264", "-preset", "medium", "-crf", "23",
        "-movflags", "+faststart", out_path,
    ]
    subprocess.run(cmd, capture_output=True)

    for f in os.listdir(tmp):
        os.remove(os.path.join(tmp, f))
    os.rmdir(tmp)


# ── acesso ao catálogo via arquivo gerado ─────────────────────
def load_catalog() -> list:
    """Lê o catálogo do catalog.json (gerado com npx tsx scripts/export_catalog.ts).
    Se o JSON não existir, tenta exportar via tsx (precisa de Node)."""
    import json
    json_path = os.path.join(BASE, "catalog.json")
    if os.path.exists(json_path):
        with open(json_path, encoding="utf-8") as f:
            return json.load(f)

    # fallback: exporta via tsx (requer Node instalado)
    here = os.path.dirname(os.path.abspath(__file__))
    wrapper = os.path.join(here, "export_catalog.ts")
    try:
        out = subprocess.run(["npx", "tsx", wrapper], capture_output=True, text=True, cwd=BASE)
        if out.returncode == 0:
            # lê o JSON que o wrapper escreve
            if os.path.exists(json_path):
                with open(json_path, encoding="utf-8") as f:
                    return json.load(f)
    except Exception:
        pass
    return []


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--qtd", type=int, default=5)
    ap.add_argument("--modo", default="achadinho", choices=["achadinho", "desconto", "aleatorio", "categoria"])
    ap.add_argument("--categoria", default=None)
    ap.add_argument("--seed", type=int, default=None)
    args = ap.parse_args()

    os.makedirs(OUT_DIR, exist_ok=True)
    print("📦 Carregando catálogo...")
    catalog = load_catalog()
    print(f"   {len(catalog)} produtos encontrados")

    if args.seed is not None:
        random.seed(args.seed)

    prods = list(catalog)
    if args.modo == "achadinho":
        prods.sort(key=lambda p: p["price"])
    elif args.modo == "desconto":
        prods.sort(key=lambda p: (p["originalPrice"] - p["price"]) / max(p["originalPrice"], 1), reverse=True)
    elif args.modo == "categoria" and args.categoria:
        prods = [p for p in prods if p["category"].lower() == args.categoria.lower()]
        random.shuffle(prods)

    if args.modo in ("achadinho", "desconto"):
        prods = prods[: args.qtd]
    else:
        random.shuffle(prods)
        prods = prods[: args.qtd]

    for p in prods:
        orig = float(p["originalPrice"])
        price = float(p["price"])
        off = round((1 - price / orig) * 100) if orig else 0
        safe = "".join(c for c in p["title"] if c.isalnum() or c in " -_")[:40].strip().replace(" ", "_")
        out = os.path.join(OUT_DIR, f"{p['id']}_{safe}.mp4")
        print(f"🎬 {p['title']} → {brl(price)} (-{off}%)")
        render_video(p, price, orig, off, out)
        print(f"   ✓ {os.path.basename(out)} ({os.path.getsize(out)//1024} KB)")

    print(f"\n✅ {len(prods)} vídeos gerados em {OUT_DIR}")


if __name__ == "__main__":
    main()
