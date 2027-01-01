#!/usr/bin/env python3
"""Pagine fisse delle voci del Cervello, come in un'enciclopedia.

Chiede al database solo quello che chiunque puo' gia' leggere senza accesso:
le voci di livello 'ospiti' (cervello_capitoli) e le pagine «visibili a tutti» (cervello_righe).
Scrive, dentro <cartella del sito>:
  voci/index.html                       elenco di tutte le voci, con Cerca
  voci/<voce>.html                      il link di ogni voce: titolo e copertina suoi per WhatsApp, e apre subito la voce nell'app
  voci/<voce>/copertina.jpg             la copertina, quando la foto della voce sta nel deposito «integrator»
  voci/<voce>/<pagina>.html             una pagina per pagina del Cervello
  voci/elenco.json                      impronta + indirizzi (li usa l'app per «Copia il link»)
  sitemap.xml                           l'elenco per i motori di ricerca
Se il database non risponde, non scrive nulla e non fa fallire.

Uso: python3 .github/controlli/voci.py <cartella del sito>
Variabili: FM_SUPABASE_URL, FM_SUPABASE_CHIAVE (la chiave pubblica che usa gia' l'app).
"""
import hashlib, html, io, json, os, re, sys, unicodedata, urllib.parse, urllib.request
from datetime import datetime
from zoneinfo import ZoneInfo

SITO = "https://app.felicitasmundi.com"
ICONA = SITO + "/communitas-aeterna-prova/icona-felicitas-512.png"
# 11/12 Gab: «mai senza copertina»: senza una foto della voce, la copertina del link e' il Nexus
NEXUS = SITO + "/communitas-aeterna-prova/anteprima-nexus.jpg"
APP = "/communitas-aeterna-prova/strumento.html"
SEZIONI = [("base_filosofica", "Base filosofica"), ("tecnologia", "Tecnologia"),
           ("comunita", "Comunità"), ("logistica", "Logistica"), ("categorie", "Categorie di ricerca")]
NOME_SEZ = dict(SEZIONI)
MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio",
        "agosto", "settembre", "ottobre", "novembre", "dicembre"]
ID_OK = re.compile(r"^[0-9a-fA-F-]{8,64}$")
E = html.escape


def leggi(percorso):
    url = os.environ.get("FM_SUPABASE_URL", "").rstrip("/")
    chiave = os.environ.get("FM_SUPABASE_CHIAVE", "")
    req = urllib.request.Request(url + "/rest/v1/" + percorso,
                                 headers={"apikey": chiave, "Authorization": "Bearer " + chiave})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def chiama(percorso, corpo):
    """Funzione del database o firma del deposito, da ospite. None se non risponde."""
    url = os.environ.get("FM_SUPABASE_URL", "").rstrip("/")
    chiave = os.environ.get("FM_SUPABASE_CHIAVE", "")
    req = urllib.request.Request(url + percorso, data=json.dumps(corpo).encode(), method="POST",
                                 headers={"apikey": chiave, "Authorization": "Bearer " + chiave, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.load(r)
    except Exception as e:
        print(f"{percorso}: {e}")
        return None


def lettura(id_voce):
    """La voce com'e' nella pagina di lettura dell'app (SQL 464): solo i testi aperti a tutti. (dati, pagine che ne fanno parte)"""
    d = chiama("/rest/v1/rpc/fm_voce_coscienza", {"p_capitolo": id_voce})
    testi = [t for t in (d or {}).get("testi") or [] if t.get("aperto")]
    if not testi:
        return None, set()
    nodi = chiama("/rest/v1/rpc/fm_voce_coscienza_nodi", {"p_capitolo": id_voce}) or []
    d["testi"] = sorted(testi, key=lambda t: t.get("posto") or 0)
    return d, {n.get("riga_id") for n in nodi}


def foto_voce(d):
    """La foto che fa da copertina: quella di testa della voce, altrimenti la prima nei testi. Indirizzo pubblico o percorso nel deposito."""
    media = {m.get("nome"): m.get("percorso") for m in d.get("media") or []}
    for t in d["testi"]:
        media.update({m.get("nome"): m.get("percorso") for m in t.get("media") or []})
    testa = (d.get("immagine") or "").strip()
    if testa:
        return foto_url(testa) or media.get(testa) or testa
    for t in d["testi"]:
        for nome in re.findall(r"!\[[^\]]*\]\(([^)]+)\)", t.get("testo") or ""):
            if foto_url(nome) or media.get(nome):
                return foto_url(nome) or media[nome]
    return None


def copertina(foto, dove):
    """Scrive la copertina del link da una foto del deposito: 1200x630, la foto intera al centro sul blu, mai ritagliata."""
    f = chiama("/storage/v1/object/sign/integrator", {"paths": [foto], "expiresIn": 300}) or [{}]
    firmato = f[0].get("signedURL") if isinstance(f, list) and f else None
    if not firmato:
        return False
    try:
        with urllib.request.urlopen(os.environ["FM_SUPABASE_URL"].rstrip("/") + "/storage/v1" + firmato, timeout=30) as r:
            b = r.read()
        from PIL import Image, ImageDraw, ImageOps
        im = ImageOps.exif_transpose(Image.open(io.BytesIO(b))).convert("RGB")
        k = min(1200 / im.width, 630 / im.height)
        im = im.resize((round(im.width * k), round(im.height * k)))
        fondo = Image.new("RGB", (1200, 630), "#122050")
        angoli = Image.new("L", im.size, 0)  # angoli tondi, come le foto nella pagina di lettura
        ImageDraw.Draw(angoli).rounded_rectangle((0, 0, im.width - 1, im.height - 1), 24, fill=255)
        fondo.paste(im, ((1200 - im.width) // 2, (630 - im.height) // 2), angoli)
        os.makedirs(os.path.dirname(dove), exist_ok=True)
        fondo.save(dove, quality=88)
        return True
    except Exception as e:
        print(f"Copertina non fatta ({e}): resta il Nexus.")
        return False


def corpo_lettura(testo):
    """Il testo del formato delle voci (voci-testo/LEGGIMI.md) in HTML semplice, per chi legge la pagina senza l'app (motori di ricerca)."""
    out = []
    testo = re.sub(r"(?m)^#{2,4}\s+(.+)$", r"\n\n### \1\n\n", testo or "")  # i titoletti stanno da soli, come nell'app
    for b in re.split(r"\n\s*\n", testo):
        b = b.strip()
        if not b or b.startswith("!["):
            continue
        if b.startswith("### "):
            out.append("<h3>" + E(b[4:]) + "</h3>")
            continue
        m = re.match(r'^\[video\]\((\S+)(?:\s+"([^"]*)")?\)$', b)
        if m:
            out.append(f'<p><a href="{E(m.group(1))}">{E(m.group(2) or "Video")}</a></p>')
            continue
        b = re.sub(r"\*(.+?)\*", r"<i>\1</i>", re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", E(b)))
        if b.startswith("- "):
            out.append("<ul>" + "".join(f"<li>{x[2:]}</li>" for x in b.split("\n") if x.startswith("- ")) + "</ul>")
        else:
            out.append("<p>" + re.sub(r"^&gt;\s?", "", b, flags=re.M).replace("\n", "<br>") + "</p>")
    return "\n".join(out)


def slug(t, n=70):
    t = unicodedata.normalize("NFD", (t or "").lower().replace("’", "-").replace("'", "-"))
    t = "".join(c for c in t if not unicodedata.combining(c))
    t = re.sub(r"[^a-z0-9]+", "-", t).strip("-")[:n].strip("-")
    return t or "pagina"


def unico(s, usati):
    k, i = s, 2
    while k in usati:
        k, i = f"{s}-{i}", i + 1
    usati.add(k)
    return k


def data_it(s):
    try:
        d = datetime.fromisoformat((s or "").replace("Z", "+00:00")).astimezone(ZoneInfo("Europe/Rome"))
    except ValueError:
        return ""
    return f"{d.day} {MESI[d.month - 1]} {d.year}"


def corto(t, n):
    t = re.sub(r"\s+", " ", t or "").strip()
    return t if len(t) <= n else t[: n - 1].rsplit(" ", 1)[0] + "…"


def foto_url(x):
    x = (x or "").strip()
    if x.startswith("https://"):
        return x
    if re.match(r"^documenti/[A-Za-z0-9._-]+$", x):
        return "/communitas-aeterna-prova/" + x
    # 29/11: foto e documenti aggiunti dall'autore (Abitare › I miei contenuti, SQL 331)
    if re.match(r"^autori/[0-9a-f-]{36}/[a-z0-9]+\.(jpg|pdf)$", x):
        return "https://gfnveesogkfvkrdudpfg.supabase.co/storage/v1/object/public/vetrina/" + x
    return None


def assoluto(u):
    return u if u.startswith("https://") else SITO + u


def js(x):
    return json.dumps(x, ensure_ascii=False).replace("<", "\\u003c").replace(">", "\\u003e")


def collega(t):
    return re.sub(r"(https?://[^\s<]+)", r'<a href="\1" rel="noopener" target="_blank">\1</a>', t)


def scomponi(r):
    righe = (r.get("testo") or "").split("\n")
    titolo = (righe.pop(0) if righe else "").strip() or "Pagina"
    par = [x.strip() for x in righe if x.strip()]
    firma = par.pop(0) if par and re.search(r"·\s*Autore:", par[0]) else ""
    foto = [u for u in (foto_url(f) for f in (r.get("foto") or "").split()) if u]
    file = foto_url(r.get("file")) if (r.get("file") or "").lower().endswith(".pdf") else None
    return titolo, firma, par, foto, file


def romano(n):
    out = ""
    for v, r in ((10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I")):
        while n >= v:
            out, n = out + r, n - v
    return out


def autore(firma):
    m = re.search(r"Autore:\s*(.+)$", firma or "")
    return m.group(1).strip() if m else ""


def corpo(par):
    out, lista = [], []
    def chiudi():
        if lista:
            out.append("<ul>" + "".join(f"<li>{collega(E(x))}</li>" for x in lista) + "</ul>")
            lista.clear()
    for x in par:
        m = re.match(r"^[-•·]\s+(.*)$", x)
        if m:
            lista.append(m.group(1))
        else:
            chiudi()
            out.append(f"<p>{collega(E(x))}</p>")
    chiudi()
    return "\n".join(out)


STILE = """:root{--fondo:#122050;--carta:#1a2148;--oro:#D4AF6A;--oro2:rgba(212,175,106,.35);--testo:#F5F0E6;--tenue:rgba(245,240,230,.72);
--libro:"Cormorant Garamond",Georgia,"Times New Roman",serif;--sans:"DM Sans",system-ui,-apple-system,sans-serif;color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;background:linear-gradient(#1d2f66,#122050 30%,#0a1430);background-color:var(--fondo);color:var(--testo);
font:21px/1.6 var(--libro);min-height:100vh}
main{max-width:720px;margin:0 auto;padding:24px 16px 64px}
a{color:var(--oro);word-break:break-word}
.marchio{display:inline-flex;align-items:center;gap:10px;color:var(--oro);text-decoration:none;font:600 18px var(--sans);letter-spacing:.04em}
.marchio img{width:34px;height:34px;border-radius:8px}
.su{display:flex;align-items:center;justify-content:space-between;gap:12px}.su .su-cond{padding:9px 18px;font-size:17px}
.via{font:16px/1.5 var(--sans);color:var(--oro);letter-spacing:.02em;margin:22px 0 0}
.via a{color:var(--oro);text-decoration:none}
h1{font-weight:500;font-size:clamp(36px,8vw,52px);line-height:1.1;margin:10px 0 6px;text-wrap:balance}
h2{font-weight:500;font-size:clamp(28px,6vw,38px);line-height:1.15;margin:6px 0 4px;text-wrap:balance}
h2 a{color:var(--testo);text-decoration:none}
h3{font-weight:600;font-size:24px;color:var(--oro);margin:24px 0 8px}
.sotto{font-style:italic;color:var(--tenue);margin:0 0 24px;font-size:22px}
.firma{font-style:italic;color:var(--tenue);margin:0 0 18px;font-size:21px}
.etichetta{font:600 14px var(--sans);color:var(--oro);letter-spacing:.1em;text-transform:uppercase;margin:0}
.carta{background:var(--carta);border:1px solid var(--oro2);border-radius:16px;padding:18px 20px;margin:16px 0 0}
.indice{margin:0 0 36px}
.indice ol{list-style:none;margin:6px 0 0;padding:0}
.indice a{display:flex;gap:14px;align-items:baseline;padding:11px 0;line-height:1.25;color:var(--testo);text-decoration:none;font-size:23px;border-top:1px solid rgba(212,175,106,.15)}
.indice li:first-child a{border-top:0}.indice a:hover{color:var(--oro)}
.indice .n{color:var(--oro);min-width:2em;flex:none;font-weight:600}
.cap{padding-top:30px;margin-top:30px;border-top:1px solid var(--oro2)}
.testo p{margin:0 0 14px}
.testo > p:first-child::first-letter{float:left;font-size:66px;line-height:.85;color:var(--oro);padding:6px 8px 0 0}
.foto{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin:18px 0 0}
.foto img{display:block;width:100%;border-radius:12px;border:1px solid var(--oro2)}
.qui{font:16px var(--sans);margin:14px 0 0}.qui a{text-decoration:none}
ul{padding-left:1.2em}
.tasti{display:flex;flex-wrap:wrap;gap:10px;margin-top:26px}
.tasto{font:600 17px var(--sans);border-radius:999px;padding:12px 20px;text-decoration:none;cursor:pointer;
background:transparent;color:var(--oro);border:1px solid var(--oro)}
.tasto.pieno{background:var(--oro);color:#0a1430;border-color:var(--oro)}
.tasto:disabled{opacity:.6}
.avviso{font:16px var(--sans);color:var(--oro);min-height:1.2em;margin:8px 0 0}
.passi{display:flex;justify-content:space-between;gap:12px;margin-top:26px;padding-top:18px;border-top:1px solid var(--oro2);font:17px/1.4 var(--sans)}
.passi a{text-decoration:none;max-width:48%}
.passi .dopo{text-align:right;margin-left:auto}
.elenco{list-style:none;padding:0;margin:0}
.elenco li{border-top:1px solid rgba(212,175,106,.2);padding:12px 0}
.elenco li:first-child{border-top:0}
.elenco a{text-decoration:none;font-size:23px}
.elenco small{display:block;color:var(--tenue);font:16px/1.45 var(--sans);margin-top:3px}
.parte{font:600 15px var(--sans);color:var(--oro);letter-spacing:.08em;text-transform:uppercase;margin:26px 0 6px}
.cerca{width:100%;font:18px var(--sans);padding:13px 16px;border-radius:12px;border:1px solid rgba(212,175,106,.5);background:#0a1430;color:var(--testo);margin:10px 0 4px}
.nulla{color:var(--tenue);font:17px var(--sans)}
@media print{body{background:#fff;color:#111;font-size:12pt}.su,.marchio,.via,.tasti,.passi,.avviso,.cerca,.qui{display:none!important}
.carta{border:0;background:none;padding:0;margin:0}h1,h2,h2 a,.indice a{color:#111}h3,.firma,.sotto,.etichetta,.indice .n,a{color:#6b5320}
.testo > p:first-child::first-letter{color:#6b5320}.cap{page-break-before:always;border:0}
.foto{display:block}.foto img{max-height:120mm;width:auto;max-width:100%;margin:6mm auto;page-break-inside:avoid;border:0}
@page{size:A5;margin:16mm}}"""


def testa(titolo, descr, indirizzo, immagine, tipo, extra="", app="", misura=False):
    # 12/12 Gab: «deve entrare diretto senza questi giri»: il link di una voce apre subito la voce nell'app, come gli articoli
    vai = f'<script>location.replace({js(app)});</script>\n' if app else ""
    lati = '\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">' if misura else ""
    return f"""<!doctype html>
<html lang="it"><head>
<meta charset="utf-8">
{vai}<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(titolo)} · FelicitasMundi</title>
<meta name="description" content="{E(descr)}">
<link rel="canonical" href="{indirizzo}">
<meta property="og:type" content="{tipo}">
<meta property="og:site_name" content="FelicitasMundi">
<meta property="og:locale" content="it_IT">
<meta property="og:title" content="{E(titolo)}">
<meta property="og:description" content="{E(descr)}">
<meta property="og:url" content="{indirizzo}">
<meta property="og:image" content="{E(immagine)}">
<meta property="og:image:alt" content="{E(titolo)}">{lati}
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/communitas-aeterna-prova/favicon-felicitas-48.png">
<link rel="stylesheet" href="/communitas-aeterna-prova/comune/caratteri.css">
<style>{STILE}</style>{extra}
</head><body><main>
<div class="su"><a class="marchio" href="/voci/"><img src="/communitas-aeterna-prova/icona-felicitas-192.png" alt="">FelicitasMundi</a>
<button class="tasto su-cond" type="button" data-fai="condividi">Condividi</button></div>
"""


def coda(dati):
    return f"""</main>
<script type="application/json" id="fm-dati">{js(dati)}</script>
<script src="/voci/voce.js?v=3" defer></script>
</body></html>
"""


def tasti_azione(pdf_etichetta):
    return f"""<div class="tasti">
<button class="tasto" type="button" data-fai="pdf">{pdf_etichetta}</button>
<button class="tasto" type="button" data-fai="stampa">Stampa</button>
<button class="tasto" type="button" data-fai="copia">Copia il link</button>
<button class="tasto" type="button" data-fai="condividi">Condividi</button>
</div>
<p class="avviso" aria-live="polite"></p>"""


def main():
    if len(sys.argv) != 2:
        sys.exit("Uso: voci.py <cartella del sito>")
    sito = sys.argv[1]
    if not os.environ.get("FM_SUPABASE_URL") or not os.environ.get("FM_SUPABASE_CHIAVE"):
        print("Manca l'indirizzo del database: nessuna pagina delle voci.")
        return
    try:
        capitoli = leggi("cervello_capitoli?select=id,titolo,sezione,padre_id,ordine,descrizione,parole_chiave&livello=eq.ospiti&order=ordine")
        righe = leggi("cervello_righe?select=id,capitolo_id,testo,foto,file,scritta_il,modificata_il&visibile_a_tutti=eq.true&order=scritta_il,id")
    except Exception as e:
        print(f"Il database non ha dato le voci ({e}): nessuna pagina delle voci.")
        return
    capitoli = [c for c in capitoli if isinstance(c, dict) and ID_OK.match(str(c.get("id", "")))]
    righe = [r for r in righe if isinstance(r, dict) and ID_OK.match(str(r.get("id", ""))) and r.get("testo")]
    cap = {c["id"]: c for c in capitoli}
    # le voci con la pagina di lettura (SQL 464): i loro testi sono una lettura sola, non pagine staccate
    letture, nella_lettura = {}, set()
    for k in {r["capitolo_id"] for r in righe if r["capitolo_id"] in cap}:
        d, nodi = lettura(k)
        if d:
            letture[k] = d
            nella_lettura |= nodi
    # "2": la forma di queste pagine; si alza quando cambia, cosi' il giro della mezz'ora le ripubblica
    impronta = hashlib.sha256(json.dumps(["2", capitoli, righe, letture], ensure_ascii=False, sort_keys=True).encode()).hexdigest()
    per_voce = {k: [] for k in letture}
    for r in righe:
        if r["capitolo_id"] in cap and r["id"] not in nella_lettura:
            per_voce.setdefault(r["capitolo_id"], []).append(r)
    ordine_sez = {k: i for i, (k, _) in enumerate(SEZIONI)}
    voci = sorted((cap[k] for k in per_voce), key=lambda c: (ordine_sez.get(c.get("sezione"), 99), c.get("ordine") or 0, c["titolo"] or ""))

    def via(c):
        out, x, giri = [], c, 0
        while x and giri < 5:
            out.insert(0, x)
            x, giri = cap.get(x.get("padre_id")), giri + 1
        return out

    cartella = os.path.join(sito, "voci")
    os.makedirs(cartella, exist_ok=True)
    usati_voci, mappa_righe, mappa_voci, sitemap, cerca = set(), {}, {}, [], []
    for c in voci:
        sv = unico(slug(c["titolo"]), usati_voci)
        c["_slug"], c["_url"] = sv, f"/voci/{sv}.html"
        mappa_voci[c["id"]] = c["_url"]
        usati = set()
        for r in per_voce[c["id"]]:
            r["_parti"] = scomponi(r)
            sp = unico(slug(r["_parti"][0]), usati)
            r["_url"] = f"/voci/{sv}/{sp}.html"
            mappa_righe[r["id"]] = r["_url"]

    for c in voci:
        pagine = per_voce[c["id"]]
        catena = via(c)
        sez = NOME_SEZ.get(c.get("sezione"), "")
        briciole = ['<a href="/voci/">Voci</a>'] + ([f'<a href="/voci/#{E(c.get("sezione") or "")}">{E(sez)}</a>'] if sez else []) + \
                   [(f'<a href="{x["_url"]}">{E(x["titolo"])}</a>' if x.get("_url") else E(x["titolo"] or "")) for x in catena]
        percorso = " › ".join([sez] + [x["titolo"] or "" for x in catena]) if sez else " › ".join(x["titolo"] or "" for x in catena)
        os.makedirs(os.path.join(cartella, c["_slug"]), exist_ok=True)
        for i, r in enumerate(pagine):
            titolo, firma, par, foto, file = r["_parti"]
            indirizzo = SITO + r["_url"]
            descr = corto(" ".join(par), 170) or corto(titolo, 170)
            img = assoluto(foto[0]) if foto else NEXUS
            ld = {"@context": "https://schema.org", "@type": "Article", "headline": titolo[:110], "inLanguage": "it",
                  "datePublished": r.get("scritta_il"), "dateModified": r.get("modificata_il") or r.get("scritta_il"),
                  "image": img, "mainEntityOfPage": indirizzo,
                  "publisher": {"@type": "Organization", "name": "FelicitasMundi", "logo": {"@type": "ImageObject", "url": ICONA}}}
            prima = pagine[i - 1] if i > 0 else None
            dopo = pagine[i + 1] if i + 1 < len(pagine) else None
            passi = ('<nav class="passi">' +
                     (f'<a href="{prima["_url"]}">‹ {E(prima["_parti"][0])}</a>' if prima else "") +
                     (f'<a class="dopo" href="{dopo["_url"]}">{E(dopo["_parti"][0])} ›</a>' if dopo else "") + "</nav>") if (prima or dopo) else ""
            figure = ('<div class="foto">' + "".join(f'<img src="{E(u)}" alt="">' for u in foto) + '</div>') if foto else ""
            doc_pdf = f'<p><a href="{E(file)}" target="_blank" rel="noopener">Apri il documento (PDF)</a></p>' if file else ""
            dati = {"url": indirizzo, "titolo": titolo, "doc": [{"via": percorso, "titolo": titolo, "firma": firma, "par": par, "foto": foto}]}
            pagina = testa(titolo, descr, indirizzo, img, "article",
                           f'\n<script type="application/ld+json">{js(ld)}</script>') + f"""<p class="via">{" › ".join(briciole)}</p>
<article>
<h1>{E(titolo)}</h1>
{f'<p class="firma">{E(firma)}</p>' if firma else ''}
<div class="testo">
{corpo(par)}
</div>
{figure}
{doc_pdf}
{tasti_azione("Scarica il PDF")}
</article>
{passi}
""" + coda(dati)
            with open(os.path.join(sito, r["_url"].lstrip("/")), "w", encoding="utf-8") as f:
                f.write(pagina)
            sitemap.append((indirizzo, (r.get("modificata_il") or r.get("scritta_il") or "")[:10]))
            cerca.append({"t": titolo, "v": c["titolo"], "u": r["_url"], "x": " ".join(par)})

        # pagina della voce
        indirizzo = SITO + c["_url"]
        foto0 = next((p["_parti"][3][0] for p in pagine if p["_parti"][3]), None)
        d = letture.get(c["id"])
        descr = corto(c.get("descrizione") or " · ".join(p["_parti"][0] for p in pagine), 170) or c["titolo"]
        immagine, misura = (assoluto(foto0), False) if foto0 else (NEXUS, True)
        if d:
            f = foto_voce(d)
            if f and foto_url(f):
                immagine, misura = assoluto(foto_url(f)), False
            elif f and copertina(f, os.path.join(cartella, c["_slug"], "copertina.jpg")):
                v = hashlib.sha256(f.encode()).hexdigest()[:8]  # foto cambiata = indirizzo nuovo, WhatsApp la rilegge
                immagine, misura = f'{SITO}/voci/{c["_slug"]}/copertina.jpg?v={v}', True
        app = APP + "?voce=" + c["id"]
        # 29/11 Gab: la voce si legge come un libro, indice e capitoli (come l'anteprima dell'Avvento).
        # Una pagina senza firma scritta lo stesso giorno della precedente ne e' il seguito: sta nello stesso capitolo.
        capitoli = []
        for p in pagine:
            t, fi, pa, fo, fl = p["_parti"]
            giorno = (p.get("scritta_il") or "")[:10]
            if capitoli and not fi and giorno and giorno == capitoli[-1]["giorno"]:
                capitoli[-1]["pezzi"].append(p)
            else:
                capitoli.append({"giorno": giorno, "pezzi": [p]})
        autori = {autore(p["_parti"][1]) for p in pagine if p["_parti"][1]}
        sotto = next(iter(autori)) if len(autori) == 1 else (c.get("descrizione") or "")
        indice = "\n".join(f'<li><a href="#cap-{i + 1}"><span class="n">{romano(i + 1)}</span>{E(k["pezzi"][0]["_parti"][0])}</a></li>'
                           for i, k in enumerate(capitoli))
        blocchi_cap = []
        for i, k in enumerate(capitoli):
            p0 = k["pezzi"][0]
            t, fi, pa, fo, fl = p0["_parti"]
            testo = corpo(pa)
            foto_cap = list(fo)
            for q in k["pezzi"][1:]:
                testo += f'\n<h3>{E(q["_parti"][0])}</h3>\n' + corpo(q["_parti"][2])
                foto_cap += q["_parti"][3]
            fig = ('<div class="foto">' + "".join(f'<img src="{E(u)}" alt="" loading="lazy">' for u in foto_cap) + '</div>') if foto_cap else ""
            doc_l = "".join(f'<p class="qui"><a href="{E(q["_parti"][4])}" target="_blank" rel="noopener">Apri il documento (PDF)</a></p>' for q in k["pezzi"] if q["_parti"][4])
            blocchi_cap.append(f"""<section class="cap" id="cap-{i + 1}">
<p class="etichetta">Capitolo {romano(i + 1)}</p>
<h2><a href="{p0["_url"]}">{E(t)}</a></h2>
{f'<p class="firma">{E(fi)}</p>' if fi else ''}
<div class="testo">
{testo}
</div>
{fig}{doc_l}
<p class="qui"><a href="{p0["_url"]}">Pagina di questo capitolo ›</a></p>
</section>""")
        letti = "\n".join((f'<h2>{E(t["titolo"])}</h2>\n' if t.get("titolo") else "") + corpo_lettura(t.get("testo")) for t in d["testi"]) if d else ""
        dati = {"url": indirizzo, "titolo": c["titolo"],
                "doc": [{"via": percorso, "titolo": p["_parti"][0], "firma": p["_parti"][1], "par": p["_parti"][2], "foto": p["_parti"][3]} for p in pagine]}
        pagina = testa(c["titolo"], descr, indirizzo, immagine, "article" if d else "website", app=app, misura=misura) + f"""<p class="via">{" › ".join(briciole[:-1] + [E(c["titolo"])])}</p>
<h1>{E(c["titolo"])}</h1>
{f'<p class="sotto">{E(sotto)}</p>' if sotto else ''}
{f'<div class="testo">{letti}</div>' if letti else ''}
{f'<nav class="carta indice"><p class="etichetta">Indice</p><ol>{chr(10)}{indice}{chr(10)}</ol></nav>' if indice else ''}
{chr(10).join(blocchi_cap)}
{tasti_azione("Scarica il PDF della voce") if pagine else ''}
""" + coda(dati)
        with open(os.path.join(sito, c["_url"].lstrip("/")), "w", encoding="utf-8") as f:
            f.write(pagina)
        sitemap.append((indirizzo, max([(p.get("modificata_il") or "")[:10] for p in pagine] + [(t.get("cambiato") or "")[:10] for t in (d or {}).get("testi", [])])))
        if d:
            cerca.append({"t": c["titolo"], "v": NOME_SEZ.get(c.get("sezione"), ""), "u": c["_url"], "x": re.sub(r"[*>\[\]!]|\(\S+\)", "", " ".join(t.get("testo") or "" for t in d["testi"]))})

    # indice di tutte le voci, per parte
    def conta(n):
        return f'<small>{n} {"pagina" if n == 1 else "pagine"}</small>' if n else ""

    blocchi = []
    for k, nome in SEZIONI:
        vv = [c for c in voci if c.get("sezione") == k]
        if not vv:
            continue
        righe_html = "\n".join(f'<li><a href="{c["_url"]}">{E(c["titolo"])}</a>{conta(len(per_voce[c["id"]]))}</li>' for c in vv)
        blocchi.append(f'<p class="parte" id="{k}">{E(nome)}</p>\n<ul class="elenco">\n{righe_html}\n</ul>')
    indirizzo = SITO + "/voci/"
    indice = testa("Le voci di Coscienza", "Le voci di Coscienza di FelicitasMundi, pagina per pagina.",
                   indirizzo, NEXUS, "website", misura=True) + f"""<section class="carta">
<h1>Le voci di Coscienza</h1>
<input class="cerca" id="fm-cerca" type="search" placeholder="Cerca una parola" aria-label="Cerca una parola" autocomplete="off">
<ul class="elenco" id="fm-trovati" hidden></ul>
<div id="fm-voci">
{chr(10).join(blocchi)}
</div>
</section>
""" + coda({"url": indirizzo, "titolo": "Le voci di Coscienza", "cerca": cerca})
    with open(os.path.join(cartella, "index.html"), "w", encoding="utf-8") as f:
        f.write(indice)
    sitemap.insert(0, (indirizzo, max([d for _, d in sitemap] or [""])))

    # raccolta di piu' pagine (dal libro dell'app, anche dall'apk): le pagine le mette insieme voce.js
    indirizzo = SITO + "/voci/raccolta.html"
    racc = testa("Raccolta", "Pagine scelte da Coscienza · FelicitasMundi.", indirizzo, NEXUS, "website",
                 '\n<meta name="robots" content="noindex">') + f"""<section class="carta">
<h1>Raccolta</h1>
<ul class="elenco" id="fm-raccolta"><li class="nulla">Un momento…</li></ul>
{tasti_azione("Scarica il PDF")}
</section>
""" + coda({"url": indirizzo, "titolo": "Raccolta", "doc": []})
    with open(os.path.join(cartella, "raccolta.html"), "w", encoding="utf-8") as f:
        f.write(racc)

    with open(os.path.join(sito, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')
        f.write(f"  <url><loc>{SITO}/</loc></url>\n")
        for u, d in sitemap:
            f.write(f"  <url><loc>{E(u)}</loc>" + (f"<lastmod>{d}</lastmod>" if d else "") + "</url>\n")
        f.write("</urlset>\n")

    with open(os.path.join(cartella, "elenco.json"), "w", encoding="utf-8") as f:
        json.dump({"impronta": impronta, "voci": mappa_voci, "righe": mappa_righe},
                  f, ensure_ascii=False, indent=0)
    print(f"Voci: {len(voci)} · pagine: {len(mappa_righe)}")


if __name__ == "__main__":
    main()
