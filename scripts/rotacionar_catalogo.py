#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ROTACAO DIARIA DO CATALOGO (sem dependencias - so urllib)
==========================================================
Mantem ~20 mil ofertas ativas "frescas":
  1) Marca como "esgotado" as ofertas ativas mais antigas (~3000)
  2) Reativa ofertas esgotadas com PRECOS NOVOS (variacao do dia)
  3) Confere o total ativo

Uso:
  python rotacionar_catalogo.py
  python rotacionar_catalogo.py --dry-run   (teste, nao altera nada)

Variaveis de ambiente (ou .env):
  NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY
"""
import json
import os
import sys
import time
import urllib.parse
import urllib.request

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def env(k, default=""):
    if os.environ.get(k):
        return os.environ[k]
    envfile = os.path.join(BASE, ".env.local")
    if not os.path.exists(envfile):
        envfile = os.path.join(BASE, ".env")
    if os.path.exists(envfile):
        for line in open(envfile, encoding="utf-8"):
            line = line.strip()
            if line.startswith(k + "="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    return default


def api(method, path, params=None, body=None):
    url = URL + path
    if params:
        url += "?" + urllib.parse.urlencode(params)
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("apikey", KEY)
    req.add_header("Authorization", "Bearer " + KEY)
    if body is not None:
        req.add_header("Content-Type", "application/json")
        req.add_header("Prefer", "return=minimal")
    with urllib.request.urlopen(req, timeout=60) as resp:
        raw = resp.read()
        return json.loads(raw) if raw else None


def contar_ativos():
    url = URL + "/rest/v1/products?select=id&status=eq.ativo&limit=1"
    req = urllib.request.Request(url)
    req.add_header("apikey", KEY)
    req.add_header("Authorization", "Bearer " + KEY)
    req.add_header("Prefer", "count=exact")
    with urllib.request.urlopen(req, timeout=60) as resp:
        cr = resp.headers.get("Content-Range", "")
    try:
        return int(cr.split("/")[1])
    except Exception:
        return None


def buscar_ids_ativos(limit=3000):
    ids = []
    from_ = 0
    while len(ids) < limit:
        n = min(1000, limit - len(ids))
        rows = api(
            "GET",
            "/rest/v1/products",
            {
                "select": "id",
                "status": "eq.ativo",
                "order": "created_at.asc",
                "offset": str(from_),
                "limit": str(n),
            },
        ) or []
        if not rows:
            break
        ids += [r["id"] for r in rows]
        from_ += len(rows)
        if len(rows) < n:
            break
    return ids


def buscar_esgotados(limit=3000):
    rows_all = []
    from_ = 0
    while len(rows_all) < limit:
        n = min(1000, limit - len(rows_all))
        rows = api(
            "GET",
            "/rest/v1/products",
            {
                "select": "id,original_price,price",
                "status": "eq.esgotado",
                "order": "updated_at.asc",
                "offset": str(from_),
                "limit": str(n),
            },
        ) or []
        if not rows:
            break
        rows_all += rows
        from_ += len(rows)
        if len(rows) < n:
            break
    return rows_all


def mulberry32(seed):
    a = seed & 0xFFFFFFFF

    def rnd():
        nonlocal a
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF
        t = a
        t = ((t ^ (t >> 15)) * (t | 1)) & 0xFFFFFFFF
        t = (t + ((t ^ (t >> 7)) * (t | 61))) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296

    return rnd


def main():
    global URL, KEY
    URL = env("NEXT_PUBLIC_SUPABASE_URL")
    KEY = env("NEXT_PUBLIC_SUPABASE_ANON_KEY")
    if not URL or not KEY:
        print("ERRO: configure NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY")
        sys.exit(1)

    DRY = "--dry-run" in sys.argv
    hoje = time.strftime("%Y-%m-%d")
    seed = int(hoje.replace("-", ""))
    rnd = mulberry32(seed)
    print(f"Rotacao do dia {hoje}" + (" (MODO TESTE)" if DRY else ""))

    ativos = contar_ativos()
    print(f"   Ativos agora: {ativos}")

    # 1) esgotar os ~3000 mais antigos
    antigos = buscar_ids_ativos(3000)
    if antigos:
        if not DRY:
            for i in range(0, len(antigos), 500):
                api(
                    "PATCH",
                    "/rest/v1/products",
                    {"id": "in.(" + ",".join(str(x) for x in antigos[i:i + 500]) + ")"},
                    {"status": "esgotado", "updated_at": "now()"},
                )
        print(f"   {'(teste) iria marcar' if DRY else 'marcou'} {len(antigos)} ofertas antigas como esgotadas")

    # 2) reativar esgotados com precos novos
    esgotados = buscar_esgotados(3000)
    if esgotados:
        atualizados = []
        for p in esgotados:
            fator = 0.92 + rnd() * 0.18
            price = round(float(p["price"] or 0) * fator, 2)
            orig = max(float(p["original_price"] or 0) or price, round(price * 1.15, 2))
            atualizados.append((p["id"], price, orig))
        if not DRY:
            for i in range(0, len(atualizados), 500):
                batch = atualizados[i:i + 500]
                for pid, price, orig in batch:
                    api(
                        "PATCH",
                        "/rest/v1/products",
                        {"id": "eq." + str(pid)},
                        {"price": price, "original_price": orig, "status": "ativo", "updated_at": "now()"},
                    )
        print(f"   {'(teste) iria reativar' if DRY else 'reativou'} {len(atualizados)} ofertas com precos novos")

    finais = contar_ativos()
    print(f"\nRotacao concluida. Ativos agora: {finais} (meta ~20 mil)")


if __name__ == "__main__":
    main()
