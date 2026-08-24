#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
═══════════════════════════════════════════════════════════════
  PECHINCHA — FÁBRICA DE VÍDEOS (MÚLTIPLOS ESTILOS)
═══════════════════════════════════════════════════════════════
Gera vídeos verticais (9:16) em 4 estilos diferentes, para você
escolher o que combina com o seu público:

  --estilo tiktok   → texto de "pessoa" no topo + foto (orgânico)
  --estilo duo      → "De R$X 😱" → "Por R$Y 😍" (transição dramática)
  --estilo lista    → 3 achadinhos em grade (compilação)
  --estilo foco     → zoom suave na foto, texto minimalista

  --min / --max     → faixa de preço (ex.: 15 a 90 = produtos que
                      despertam mais interesse que R$0,99)

Exemplos:
  python3 gerar_videos_estilos.py --estilo tiktok --min 15 --max 90
  python3 gerar_videos_estilos.py --estilo lista --qtd 3 --min 10 --max 200
═══════════════════════════════════════════════════════════════
"""
import argparse
import math
import os
import random
import subprocess
from PIL import Image, ImageDraw, ImageFont

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(BASE, "videos")
PROD_DIR = os.path.join(BASE, "public", "products")

W, H = 720, 1280
FPS = 24
DUR = 6  # segundos

# paleta
BG = (12, 13, 15)
CARD = (26, 28, 32)
GREEN = (163, 230, 53)
TEXT = (244, 244, 245)
MUTED = (150, 152, 160)
RED = (244, 63, 94)
STRIKE = (110, 112, 120)
CREAM = (245, 241, 232)   # fundo "orgânico" claro
INK = (30, 30, 34)        # texto sobre fundo claro


def font(size, bold=True):
    cands = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ]
    for p in cands:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def brl(v):
    return f"R$ {v:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def brl_curto(v):
    """R$ 59,90 / R$ 60 / R$ 1.299"""
    if v >= 1000:
        return f"R$ {v:,.0f}".replace(",", ".")
    s = f"{v:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")
    if s.endswith(",00"):
        return s[:-3]
    return s


def load_image(prod):
    """Foto da categoria do produto (720x720 quadrada)."""
    cand = None
    img = prod.get("image")
    if img:
        p = os.path.join(BASE, "public", img.lstrip("/"))
        if os.path.exists(p):
            cand = p
    if not cand:
        for f in os.listdir(PROD_DIR):
            if f.endswith(".jpg"):
                cand = os.path.join(PROD_DIR, f)
                break
    im = Image.open(cand).convert("RGB")
    s = min(im.size)
    l = (im.width - s) // 2
    t = (im.height - s) // 2
    return im.crop((l, t, l + s, t + s)).resize((720, 720), Image.LANCZOS)


def rounded_mask(size, radius):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, size[0], size[1]), radius=radius, fill=255)
    return m


def paste_round(base, img, pos, size, radius):
    im = img.resize(size, Image.LANCZOS)
    base.paste(im, pos, rounded_mask(size, radius))


def gradiente(img, top, bottom, y0=0, y1=H):
    d = ImageDraw.Draw(img)
    for y in range(y0, y1):
        k = (y - y0) / max(1, y1 - y0)
        c = tuple(int(top[i] + (bottom[i] - top[i]) * k) for i in range(3))
        d.line([(0, y), (W, y)], fill=c)


# ── ESTILOS ───────────────────────────────────────────────────

def frame_tiktok(prod, price, orig, off, stage):
    """Texto de 'pessoa' no topo, foto, CTA suave. Fundo claro orgânico."""
    im = Image.new("RGB", (W, H), CREAM)
    gradiente(im, (255, 252, 244), (238, 232, 218))
    d = ImageDraw.Draw(im)

    # foto com moldura branca estilo "mostrando achado"
    img = load_image(prod)
    paste_round(im, img, (70, 300), (580, 580), 36)
    d.rounded_rectangle((64, 294, 656, 886), radius=40, outline=(255, 255, 255), width=6)

    if stage == 0:
        d.text((W // 2, 120), "ACHEI ISSO POR", font=font(44), fill=INK, anchor="mm")
        d.text((W // 2, 185), f"MENOS DE {brl_curto(price * 1.6)}", font=font(52), fill=(200, 60, 50), anchor="mm")
        d.text((W // 2, 980), prod["title"][:38], font=font(34), fill=INK, anchor="mm")
        d.text((W // 2, 1040), f"achei na {prod['store']}", font=font(26), fill=MUTED, anchor="mm")
    elif stage == 1:
        d.text((W // 2, 110), prod["title"][:38], font=font(34), fill=INK, anchor="mm")
        d.text((W // 2, 990), f"De {brl_curto(orig)}", font=font(36), fill=(160, 160, 165), anchor="mm")
        d.text((W // 2, 1060), brl_curto(price), font=font(96), fill=GREEN_DARK(), anchor="mm")
    else:
        d.text((W // 2, 110), "vale a pena? 👀", font=font(40), fill=INK, anchor="mm")
        d.text((W // 2, 990), f"{brl_curto(price)} · -{off}%", font=font(48), fill=GREEN_DARK(), anchor="mm")
        d.text((W // 2, 1080), "me fala nos comentários 👇", font=font(28), fill=MUTED, anchor="mm")

    # marca pequena
    d.text((60, H - 70), "pechincha", font=font(30), fill=(170, 120, 60), anchor="lm")
    return im


def frame_duo(prod, price, orig, off, stage):
    """'De R$X 😱' → 'Por R$Y 😍'. Sem foto no início = menos propaganda."""
    im = Image.new("RGB", (W, H), BG)
    gradiente(im, (18, 20, 24), (10, 11, 13))
    d = ImageDraw.Draw(im)

    if stage == 0:
        d.text((W // 2, 320), "De", font=font(44), fill=MUTED, anchor="mm")
        d.text((W // 2, 430), brl_curto(orig), font=font(130), fill=(255, 120, 120), anchor="mm")
        d.line([(W // 2 - 260, 500), (W // 2 + 260, 500)], fill=(255, 120, 120), width=8)
        d.text((W // 2, 620), "😱", font=font(90), fill=(255, 255, 255), anchor="mm")
        d.text((W // 2, 900), prod["title"][:36], font=font(32), fill=TEXT, anchor="mm")
    elif stage == 1:
        d.text((W // 2, 320), "Por apenas", font=font(44), fill=TEXT, anchor="mm")
        d.text((W // 2, 430), brl_curto(price), font=font(150), fill=GREEN, anchor="mm")
        d.text((W // 2, 620), "😍", font=font(90), fill=(255, 255, 255), anchor="mm")
        d.rounded_rectangle((W // 2 - 200, 800, W // 2 + 200, 880), radius=40, fill=GREEN)
        d.text((W // 2, 840), f"-{off}% OFF", font=font(36), fill=(10, 11, 12), anchor="mm")
    else:
        img = load_image(prod)
        paste_round(im, img, (70, 220), (580, 580), 36)
        d.text((W // 2, 900), prod["title"][:36], font=font(30), fill=TEXT, anchor="mm")
        d.text((W // 2, 980), f"De {brl_curto(orig)} por {brl_curto(price)}", font=font(38), fill=GREEN, anchor="mm")
        d.text((W // 2, 1080), "🔗 link na bio", font=font(28), fill=MUTED, anchor="mm")
    d.text((60, H - 70), "pechincha", font=font(30), fill=(60, 62, 68), anchor="lm")
    return im


def frame_lista(prods, stage):
    """3 achadinhos em grade (compilação)."""
    im = Image.new("RGB", (W, H), (16, 17, 20))
    gradiente(im, (22, 25, 20), (12, 13, 15))
    d = ImageDraw.Draw(im)
    d.text((W // 2, 90), "3 achadinhos de hoje", font=font(44), fill=TEXT, anchor="mm")
    d.text((W // 2, 150), "qual você quer? 👇", font=font(26), fill=MUTED, anchor="mm")

    labels = ["1", "2", "3"]
    for i, p in enumerate(prods):
        x = 40 + i * 225
        img = load_image(p)
        paste_round(im, img, (x, 240), (200, 200), 24)
        d.ellipse((x + 8, 248, x + 56, 296), fill=GREEN)
        d.text((x + 32, 272), labels[i], font=font(30), fill=(10, 11, 12), anchor="mm")
        title = p["title"][:20]
        d.text((x + 100, 470), title, font=font(24), fill=TEXT, anchor="mm")
        d.text((x + 100, 520), brl_curto(p["price"]), font=font(32), fill=GREEN, anchor="mm")

    if stage == 2:
        d.rounded_rectangle((W // 2 - 230, 980, W // 2 + 230, 1060), radius=40, fill=GREEN)
        d.text((W // 2, 1020), "comenta 'quero' 💬", font=font(32), fill=(10, 11, 12), anchor="mm")
        d.text((W // 2, 1120), "mais achados no app Pechincha", font=font(26), fill=MUTED, anchor="mm")
    else:
        d.text((W // 2, 1020), "👉 vê os 3 no app", font=font(30), fill=MUTED, anchor="mm")
    return im


def frame_foco(prod, price, orig, off, stage):
    """Zoom suave na foto, texto minimalista (premium/conteúdo)."""
    im = Image.new("RGB", (W, H), BG)
    gradiente(im, (16, 18, 22), (8, 9, 11))
    d = ImageDraw.Draw(im)

    img = load_image(prod)
    if stage == 2:
        paste_round(im, img, (40, 160), (640, 640), 44)
    else:
        paste_round(im, img, (60, 220), (600, 600), 44)

    if stage == 0:
        d.text((W // 2, 920), prod["title"][:38], font=font(36), fill=TEXT, anchor="mm")
        d.text((W // 2, 990), prod["category"], font=font(26), fill=MUTED, anchor="mm")
    elif stage == 1:
        d.text((W // 2, 920), "hoje está", font=font(30), fill=MUTED, anchor="mm")
        d.text((W // 2, 1010), brl_curto(price), font=font(110), fill=GREEN, anchor="mm")
        d.text((W // 2, 1100), f"antes {brl_curto(orig)} · -{off}%", font=font(26), fill=STRIKE, anchor="mm")
    else:
        d.text((W // 2, 880), "economia de verdade", font=font(34), fill=TEXT, anchor="mm")
        d.text((W // 2, 960), f"{brl_curto(round(orig - price, 2))} a menos", font=font(40), fill=GREEN, anchor="mm")
        d.text((W // 2, 1080), "pechincha · radar de preços 📡", font=font(26), fill=MUTED, anchor="mm")
    return im


def GREEN_DARK():
    return (132, 204, 22)


# ── render ────────────────────────────────────────────────────

def render(estilo, prod_or_prods, out_path):
    n = len(prod_or_prods) if estilo == "lista" else 1
    frames = []
    if estilo == "lista":
        prods = prod_or_prods
        for stage in range(3):
            frames.append(frame_lista(prods, stage))
    else:
        p = prod_or_prods
        orig = float(p["originalPrice"])
        price = float(p["price"])
        off = round((1 - price / orig) * 100) if orig else 0
        for stage in range(3):
            fn = {"tiktok": frame_tiktok, "duo": frame_duo, "foco": frame_foco}[estilo]
            frames.append(fn(p, price, orig, off, stage))

    # monta a sequência (intro, preço, CTA) e grava o MP4
    seq = []
    durs = [int(FPS * 1.5), int(FPS * 2.5), int(FPS * 2.0)]
    for i, f in enumerate(frames):
        seq += [f] * durs[i]

    ok = write_mp4(seq, out_path)
    if not ok:
        raise RuntimeError("Falha ao gerar vídeo (imageio e ffmpeg)")


def write_mp4(frames, out_path):
    """Grava os frames como MP4. Usa imageio (já vem com ffmpeg embutido)."""
    # 1) tenta imageio (sem depender de ffmpeg instalado)
    try:
        import imageio
        import numpy as np
        arrs = [np.asarray(f.convert("RGB")) for f in frames]
        imageio.mimsave(out_path, arrs, fps=FPS, codec="libx264",
                        quality=7, macro_block_size=None, pixelformat="yuv420p")
        return True
    except Exception as e:
        print("   (imageio indisponível, tentando ffmpeg do sistema: %s)" % str(e)[:60])
    # 2) fallback: ffmpeg via subprocess
    try:
        tmp = os.path.join(OUT_DIR, "_tmp")
        os.makedirs(tmp, exist_ok=True)
        for idx, f in enumerate(frames):
            f.save(os.path.join(tmp, f"f{idx:05d}.png"))
        cmd = [
            "ffmpeg", "-y", "-framerate", str(FPS), "-i", os.path.join(tmp, "f%05d.png"),
            "-vf", "scale=720:1280,format=yuv420p", "-c:v", "libx264",
            "-preset", "fast", "-crf", "25", "-movflags", "+faststart", out_path,
        ]
        r = subprocess.run(cmd, capture_output=True)
        for f in os.listdir(tmp):
            os.remove(os.path.join(tmp, f))
        os.rmdir(tmp)
        return r.returncode == 0
    except Exception as e:
        print("   (ffmpeg também falhou: %s)" % str(e)[:60])
        return False


def load_catalog():
    import json
    json_path = os.path.join(BASE, "catalog.json")
    if os.path.exists(json_path):
        with open(json_path, encoding="utf-8") as f:
            return json.load(f)
    # fallback: exporta via tsx (requer Node)
    here = os.path.dirname(os.path.abspath(__file__))
    wrapper = os.path.join(here, "export_catalog.ts")
    try:
        out = subprocess.run(["npx", "tsx", wrapper], capture_output=True, text=True, cwd=BASE)
        if out.returncode == 0 and os.path.exists(json_path):
            with open(json_path, encoding="utf-8") as f:
                return json.load(f)
    except Exception:
        pass
    return []


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--estilo", default="tiktok", choices=["tiktok", "duo", "lista", "foco"])
    ap.add_argument("--qtd", type=int, default=1)
    ap.add_argument("--min", type=float, default=15)
    ap.add_argument("--max", type=float, default=90)
    ap.add_argument("--categoria", default=None)
    ap.add_argument("--seed", type=int, default=None)
    args = ap.parse_args()

    os.makedirs(OUT_DIR, exist_ok=True)
    print("📦 Carregando catálogo...")
    catalog = load_catalog()
    print(f"   {len(catalog)} produtos")

    prods = [p for p in catalog if args.min <= p["price"] <= args.max]
    if args.categoria:
        prods = [p for p in prods if p["category"].lower() == args.categoria.lower()]
    if not prods:
        print(f"❌ Nenhum produto na faixa R${args.min}–{args.max}. Ajuste --min/--max.")
        return
    random.seed(args.seed)
    random.shuffle(prods)

    if args.estilo == "lista":
        # uma compilação com 3 produtos
        p = prods[:3]
        safe = "compilacao_3_achadinhos"
        out = os.path.join(OUT_DIR, f"{safe}.mp4")
        print(f"🎬 [lista] {p[0]['title'][:22]} | {p[1]['title'][:22]} | {p[2]['title'][:22]}")
        render("lista", p, out)
        print(f"   ✓ {os.path.basename(out)}")
    else:
        for i in range(min(args.qtd, len(prods))):
            p = prods[i]
            safe = "".join(c for c in p["title"] if c.isalnum() or c in " -_")[:38].strip().replace(" ", "_")
            out = os.path.join(OUT_DIR, f"{args.estilo}_{p['id']}_{safe}.mp4")
            print(f"🎬 [{args.estilo}] {p['title'][:36]} → {brl_curto(p['price'])}")
            render(args.estilo, p, out)
            print(f"   ✓ {os.path.basename(out)}")

    print(f"\n✅ Vídeos em {OUT_DIR}")


if __name__ == "__main__":
    main()
