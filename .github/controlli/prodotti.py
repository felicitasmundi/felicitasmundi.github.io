#!/usr/bin/env python3
"""Pagine dei prodotti dell'Emporio: una per prodotto, col suo indirizzo.

Scrive <cartella>/emporio/<nome>.html (e <id>.html): nome, descrizione e foto del prodotto per l'anteprima
quando il link si condivide (WhatsApp, Telegram...), e il rimando che apre subito l'app sulla scheda di quel prodotto.
I prodotti sono quelli che chiunque vede gia' nell'Emporio senza accesso (pubblici, in vendita, col prezzo).
Le tipologie dello stesso prodotto (stesso gruppo) portano alla stessa scheda.
Scrive anche emporio/elenco.json: impronta + indirizzo di ogni prodotto (lo usa «Condividi» della scheda).

Uso: python3 .github/controlli/prodotti.py <cartella del sito da pubblicare>
Variabili: FM_SUPABASE_URL, FM_SUPABASE_CHIAVE (la chiave pubblica che usa gia' l'app).
Se il database non risponde, non scrive nulla e non fa fallire.
"""
import hashlib, html, json, os, re, sys, urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from giornale import SITO, IMMAGINE_BASE, misura

E = lambda s: html.escape(str(s or ""), quote=True)
ID_OK = re.compile(r"^[0-9a-f-]{36}$")
NOME_OK = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")


def dal_database():
    url = os.environ.get("FM_SUPABASE_URL", "").rstrip("/")
    chiave = os.environ.get("FM_SUPABASE_CHIAVE", "")
    if not url or not chiave:
        return None
    try:
        req = urllib.request.Request(
            url + "/rest/v1/prodotti?select=id,nome,sottotitolo,autore,foto,scaffale,nome_url,gruppo_id,creato_il"
                  "&stato=eq.pubblico&si_compra=is.true&prezzo=not.is.null&order=creato_il.asc",
            headers={"apikey": chiave, "Authorization": "Bearer " + chiave})
        with urllib.request.urlopen(req, timeout=30) as r:
            d = json.load(r)
        return d if isinstance(d, list) else None
    except Exception:
        return None


def foto(p):
    f = str(p.get("foto") or "").strip()
    if not f:
        return IMMAGINE_BASE
    if re.match(r"^https://", f):
        return f
    if re.match(r"^https?:", f) or ".." in f:
        return IMMAGINE_BASE
    return SITO + "/communitas-aeterna/" + f.lstrip("/")


def tipo_immagine(img):
    i = img.lower().split("?")[0]
    return "image/png" if i.endswith(".png") else "image/webp" if i.endswith(".webp") else "image/jpeg"


def pagina(p, nome_pagina):
    titolo = str(p.get("nome") or "Prodotto").strip()
    descr = " · ".join(x for x in (str(p.get("sottotitolo") or "").strip(), str(p.get("autore") or "").strip(),
                                    "Emporio · FelicitasMundi") if x)
    img = foto(p)
    m = misura(img)
    indirizzo = f"{SITO}/emporio/{nome_pagina}.html"
    app = f"/communitas-aeterna-prova/strumento.html?v=emporio&scheda={p['id']}"
    return f"""<!doctype html>
<html lang="it"><head>
<meta charset="utf-8">
<script>location.replace("{app}");</script>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>{E(titolo)} · Emporio · FelicitasMundi</title>
<meta name="description" content="{E(descr)}">
<link rel="canonical" href="{indirizzo}">
<meta property="og:type" content="product">
<meta property="og:site_name" content="FelicitasMundi">
<meta property="og:locale" content="it_IT">
<meta property="og:title" content="{E(titolo)}">
<meta property="og:description" content="{E(descr)}">
<meta property="og:url" content="{indirizzo}">
<meta property="og:image" content="{E(img)}">
<meta property="og:image:secure_url" content="{E(img)}">
<meta property="og:image:type" content="{tipo_immagine(img)}">
{f'<meta property="og:image:width" content="{m[0]}">' + chr(10) + f'<meta property="og:image:height" content="{m[1]}">' if m else ""}
<meta property="og:image:alt" content="{E(titolo)}">
<meta name="twitter:image" content="{E(img)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/communitas-aeterna-prova/favicon-felicitas-48.png">
<style>html{{background:#0a1430;color:#F5F0E6;font:18px/1.45 system-ui,sans-serif}}body{{margin:0;padding:32px 20px;text-align:center}}a{{color:#D4AF6A}}</style>
</head><body>
<noscript><h1>{E(titolo)}</h1><p>{E(descr)}</p><p><a href="{app}">Apri nell'Emporio</a></p></noscript>
</body></html>
"""


def main():
    cartella = sys.argv[1] if len(sys.argv) > 1 else "_sito"
    righe = dal_database()
    if righe is None:
        print("Emporio: il database non risponde, nessuna pagina di prodotto")
        return
    gruppi, ordine = {}, []
    for p in righe:
        if not ID_OK.match(str((p or {}).get("id") or "")):
            continue
        k = str(p.get("gruppo_id") or p["id"])
        if k not in gruppi:
            gruppi[k] = {"capo": p, "ids": []}
            ordine.append(k)
        gruppi[k]["ids"].append(p["id"])
    os.makedirs(os.path.join(cartella, "emporio"), exist_ok=True)
    usati, pagine, n = set(), {}, 0
    for k in ordine:
        capo, ids = gruppi[k]["capo"], gruppi[k]["ids"]
        nome = str(capo.get("nome_url") or "").strip().lower()
        if not NOME_OK.match(nome) or len(nome) > 80 or nome in usati or ID_OK.match(nome):
            nome = capo["id"]
        usati.add(nome)
        for file in {nome, *ids}:
            with open(os.path.join(cartella, "emporio", file + ".html"), "w", encoding="utf-8") as f:
                f.write(pagina(capo, nome))
        for i in ids:
            pagine[i] = nome
        n += 1
    impronta = hashlib.sha256(json.dumps(
        [[k, gruppi[k]["capo"].get("nome"), gruppi[k]["capo"].get("sottotitolo"), gruppi[k]["capo"].get("autore"),
          gruppi[k]["capo"].get("foto"), pagine[gruppi[k]["capo"]["id"]], gruppi[k]["ids"]] for k in ordine],
        ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:16]
    with open(os.path.join(cartella, "emporio", "elenco.json"), "w", encoding="utf-8") as f:
        json.dump({"impronta": impronta, "pagine": pagine}, f, ensure_ascii=False)
    print(f"Emporio: {n} pagine di prodotto")


if __name__ == "__main__":
    main()
