#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ROBO DE PRODUTOS REAIS (APIs oficiais de afiliado - LEGAL)
===========================================================
Puxa ofertas REAIS das lojas (com foto, preco e LINK DE AFILIADO
direto) e insere no banco do Pechincha. Roda todo dia na nuvem.

FONTES (por ordem de prioridade):
  1) LOMADEE API  -> ofertas reais de ~22 lojas, link afiliado pronto
     (app-token no painel da Lomadee; conta que voce ja tem)
  2) AMAZON PA-API -> produto real + link direto /dp/ASIN?tag=...
     (precisa de 3 vendas para liberar + credenciais AWS)
  3) AWIN feed     -> quando tiver a conta aprovada

IMPORTANTE: NAO faz scraping (raspar site e proibido e bane a conta).
So usa as APIs oficiais que cada programa oferece.

Uso:
  python importar_produtos_reais.py            # roda de verdade
  python importar_produtos_reais.py --dry-run  # teste, nao altera nada

Variaveis (no .env.local ou secrets do GitHub):
  NEXT_PUBLIC_SUPABASE_URL
  NEXT_PUBLIC_SUPABASE_ANON_KEY
  LOMADEE_APP_TOKEN        (opcional por enquanto)
  LOMADEE_SOURCE_ID        (opcional)
  AMAZON_ACCESS_KEY        (opcional)
  AMAZON_SECRET_KEY        (opcional)
  AMAZON_PARTNER_TAG       (opcional - ex.: 32320466-20)
  AWIN_API_KEY             (opcional)
"""
import hashlib
import hmac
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
    for name in (".env.local", ".env"):
        p = os.path.join(BASE, name)
        if os.path.exists(p):
            for line in open(p, encoding="utf-8"):
                line = line.strip()
                if line.startswith(k + "="):
                    return line.split("=", 1)[1].strip().strip('"').strip("'")
    return default


SUPA_URL = env("NEXT_PUBLIC_SUPABASE_URL").rstrip("/")
SUPA_KEY = env("NEXT_PUBLIC_SUPABASE_ANON_KEY")


# ---------------------------------------------------------------
# Supabase helpers
# ---------------------------------------------------------------
def supa(method, path, params=None, body=None):
    url = SUPA_URL + path
    if params:
        url += "?" + urllib.parse.urlencode(params)
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("apikey", SUPA_KEY)
    req.add_header("Authorization", "Bearer " + SUPA_KEY)
    if body is not None:
        req.add_header("Content-Type", "application/json")
        req.add_header("Prefer", "return=minimal")
    with urllib.request.urlopen(req, timeout=60) as resp:
        raw = resp.read()
        return json.loads(raw) if raw else None


def ja_existe(title, store):
    """Confere se ja temos esse produto (mesmo titulo + loja)."""
    try:
        rows = supa("GET", "/rest/v1/products", {
            "select": "id",
            "title": "eq." + title[:100],
            "store": "eq." + store,
            "limit": "1",
        }) or []
        return len(rows) > 0
    except Exception:
        return False


def inserir_produto(p):
    """Insere (ou nao, se ja existe) um produto real no banco."""
    if not p.get("title") or not p.get("store"):
        return 0
    if ja_existe(p["title"], p["store"]):
        return 0
    body = {
        "title": p["title"][:200],
        "store": p["store"],
        "category": p.get("category", "Geral"),
        "image": p.get("image"),
        "original_price": p.get("original_price") or p.get("price") or 0,
        "price": p.get("price") or 0,
        "affiliate_url": p.get("affiliate_url"),
        "network": p.get("network"),
        "status": "ativo",
        "featured": False,
        "sort_order": int(time.time() % 1000000),
        "coupon": p.get("coupon"),
    }
    try:
        supa("POST", "/rest/v1/products", None, body)
        return 1
    except Exception as e:
        print(f"      ! erro ao inserir: {e}")
        return 0


# ---------------------------------------------------------------
# FONTE 1: LOMADEE API (v3)
# ---------------------------------------------------------------
def importar_lomadee(dry):
    token = env("LOMADEE_APP_TOKEN")
    source = env("LOMADEE_SOURCE_ID") or ""
    if not token:
        print("   (Lomadee: sem LOMADEE_APP_TOKEN - pule)")
        return 0

    # keywords por categoria (busca ofertas reais desses termos)
    keywords = [
        "iphone", "samsung", "notebook", "smart tv", "fone bluetooth",
        "tênis", "vestido", "perfume", "creme", "suplemento",
        "brinquedo", "bebê", "cama", "sofá", "ferramentas",
        "óculos", "relógio", "mala", "pet", "livro", "games",
        "eletrodoméstico", "cozinha", "beleza", "viagem",
    ]
    total = 0
    for kw in keywords:
        url = f"https://api.lomadee.com/v3/{token}/offer/_search"
        params = {"sourceId": source, "keyword": kw, "page": 1, "size": 50}
        try:
            with urllib.request.urlopen(url + "?" + urllib.parse.urlencode(params), timeout=30) as r:
                data = json.loads(r.read().decode())
        except Exception as e:
            print(f"   Lomadee '{kw}': erro {e}")
            continue
        offers = (data.get("offerList") or []) if isinstance(data, dict) else (data or [])
        if not offers and isinstance(data, dict):
            offers = data.get("offers") or []
        for off in offers:
            title = off.get("name") or off.get("title") or ""
            link = off.get("link") or off.get("url") or ""
            if not title or not link:
                continue
            price = off.get("price") or 0
            old = off.get("oldPrice") or off.get("old_price") or 0
            store = (off.get("store") or {}).get("name") or off.get("storeName") or "Lomadee"
            thumb = off.get("thumbnail") or off.get("image") or ""
            cat = (off.get("categories") or [{}])[0].get("name") if isinstance(off.get("categories"), list) else (off.get("category") or "Geral")
            produto = {
                "title": title,
                "store": store,
                "category": cat,
                "image": thumb,
                "price": price,
                "original_price": old or price,
                "affiliate_url": link,  # link de afiliado PRONTO da Lomadee
                "network": "lomadee",
            }
            if dry:
                total += 1
            else:
                total += inserir_produto(produto)
    print(f"   Lomadee: {total} produtos {'(teste)' if dry else 'importados'}")
    return total


# ---------------------------------------------------------------
# FONTE 2: AMAZON PA-API 5.0 (Signature V4)
# ---------------------------------------------------------------
def sign(key, msg):
    return hmac.new(key, msg.encode("utf-8"), hashlib.sha256).digest()


def get_signature_key(key, date_stamp, region, service):
    k_date = sign(("AWS4" + key).encode("utf-8"), date_stamp)
    k_region = sign(k_date, region)
    k_service = sign(k_region, service)
    return sign(k_service, "aws4_request")


def paapi_search(keywords):
    access = env("AMAZON_ACCESS_KEY")
    secret = env("AMAZON_SECRET_KEY")
    tag = env("AMAZON_PARTNER_TAG")
    if not (access and secret and tag):
        return None
    service = "ProductAdvertisingAPI"
    host = "webservices.amazon.com.br"
    region = "us-east-1"
    endpoint = "https://webservices.amazon.com.br/paapi5/searchitems"
    now = time.gmtime()
    amz_date = time.strftime("%Y%m%dT%H%M%SZ", now)
    date_stamp = time.strftime("%Y%m%d", now)

    payload = json.dumps({
        "Keywords": keywords,
        "PartnerTag": tag,
        "PartnerType": "Associates",
        "Marketplace": "www.amazon.com.br",
        "ItemCount": 10,
        "SearchIndex": "All",
        "Resources": [
            "Images.Primary.Large",
            "ItemInfo.Title",
            "ItemInfo.Features",
            "Offers.Listings.Price",
        ],
    })

    query = {
        "AccessKey": access,
        "AssociateTag": tag,
        "ContentType": "application/json",
        "Operation": "SearchItems",
        "Service": service,
        "Timestamp": amz_date,
        "Version": "2013-08-01",
    }
    canonical_querystring = urllib.parse.urlencode(sorted(query.items()))
    canonical_headers = "content-type:application/json\nhost:" + host + "\nx-amz-date:" + amz_date + "\n"
    signed_headers = "content-type;host;x-amz-date"
    payload_hash = hashlib.sha256(payload.encode("utf-8")).hexdigest()
    canonical_request = "\n".join([
        "POST", "/paapi5/searchitems", canonical_querystring,
        canonical_headers, signed_headers, payload_hash,
    ])
    algorithm = "AWS4-HMAC-SHA256"
    credential_scope = f"{date_stamp}/{region}/{service}/aws4_request"
    string_to_sign = "\n".join([
        algorithm, amz_date, credential_scope,
        hashlib.sha256(canonical_request.encode("utf-8")).hexdigest(),
    ])
    signing_key = get_signature_key(secret, date_stamp, region, service)
    signature = hmac.new(signing_key, string_to_sign.encode("utf-8"), hashlib.sha256).hexdigest()
    authorization = (
        f"{algorithm} Credential={access}/{credential_scope}, "
        f"SignedHeaders={signed_headers}, Signature={signature}"
    )
    req = urllib.request.Request(endpoint, data=payload.encode("utf-8"), method="POST")
    req.add_header("Content-Type", "application/json")
    req.add_header("Host", host)
    req.add_header("X-Amz-Date", amz_date)
    req.add_header("Authorization", authorization)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode())


def importar_amazon(dry):
    tag = env("AMAZON_PARTNER_TAG")
    if not (env("AMAZON_ACCESS_KEY") and env("AMAZON_SECRET_KEY") and tag):
        print("   (Amazon: sem credenciais PA-API - pule. Precisa de 3 vendas para liberar)")
        return 0
    keywords = [
        "iphone", "samsung galaxy", "notebook", "smart tv", "fone bluetooth",
        "tênis", "perfume", "suplemento", "brinquedo", "cama",
        "ferramentas", "relógio", "mala de viagem", "livro", "games",
        "eletrodoméstico", "cozinha", "beleza",
    ]
    total = 0
    for kw in keywords:
        try:
            data = paapi_search(kw)
        except Exception as e:
            print(f"   Amazon '{kw}': erro {e}")
            continue
        items = (data or {}).get("SearchResult", {}).get("Items", [])
        for it in items:
            asin = it.get("ASIN") or ""
            title = (((it.get("ItemInfo") or {}).get("Title") or {}).get("DisplayValue")) or ""
            img = ((((it.get("Images") or {}).get("Primary") or {}).get("Large") or {}).get("URL")) or ""
            offers = it.get("Offers", {}).get("Listings", [])
            price = None
            if offers:
                price = ((offers[0].get("Price") or {}).get("Amount")) or None
            if not asin or not title:
                continue
            link = f"https://www.amazon.com.br/dp/{asin}?tag={tag}"
            produto = {
                "title": title,
                "store": "Amazon",
                "category": "Geral",
                "image": img,
                "price": price or 0,
                "original_price": price or 0,
                "affiliate_url": link,  # link DIRETO do produto com a tag
                "network": "amazon",
            }
            if dry:
                total += 1
            else:
                total += inserir_produto(produto)
    print(f"   Amazon: {total} produtos {'(teste)' if dry else 'importados'}")
    return total


# ---------------------------------------------------------------
# FONTE 3: AWIN feed (quando tiver chave)
# ---------------------------------------------------------------
def importar_awin(dry):
    key = env("AWIN_API_KEY")
    if not key:
        print("   (Awin: sem AWIN_API_KEY - pule)")
        return 0
    print("   Awin: chave presente, mas o feed CSV exige configuracao manual"
          " das contas - veja o guia PRODUTOS-REAIS-AUTOMATICO.md")
    return 0


def main():
    dry = "--dry-run" in sys.argv
    if not (SUPA_URL and SUPA_KEY):
        print("ERRO: configure NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY")
        sys.exit(1)
    print(f"ROBO DE PRODUTOS REAIS {'(MODO TESTE - nada sera inserido)' if dry else ''}")
    total = 0
    total += importar_lomadee(dry)
    total += importar_amazon(dry)
    total += importar_awin(dry)
    print(f"\nConcluido: {total} produtos reais {'(teste)' if dry else 'adicionados'}.")


if __name__ == "__main__":
    main()
