#!/usr/bin/env python3
"""Pagine degli articoli pubblici del Giornale.

Chiede al database solo gli articoli 'pubblico' (funzione fm_giornale_articoli_pubblici, SQL 260)
e scrive una pagina per articolo in <cartella>/giornale/<id>.html, con titolo e immagine
per l'anteprima quando il link si condivide (WhatsApp, Telegram, Facebook...).
Niente nomi di persone: la funzione non li dà.

Uso: python3 .github/controlli/giornale.py <cartella del sito da pubblicare>
Variabili: FM_SUPABASE_URL, FM_SUPABASE_CHIAVE (la chiave pubblica che usa gia' l'app).
Se il database non risponde o la funzione non c'e' ancora, non scrive nulla e non fa fallire.
"""
import hashlib, html, json, os, re, sys, urllib.request
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

SITO = "https://app.felicitasmundi.com"
# 11/12 · Gab: «mai senza copertina» · «non possono uscire articoli che su whatapp non aprono almeno una foto caricata dentro, o una di default (il nexus)»
IMMAGINE_BASE = SITO + "/communitas-aeterna-prova/anteprima-nexus.jpg"
RADICE = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))


def misura(url):
    """Larghezza e altezza di un'immagine del sito (jpg o png nel repo), per l'anteprima di WhatsApp; None se non si sa."""
    if not url.startswith(SITO + "/"):
        return None
    p = os.path.join(RADICE, url[len(SITO) + 1:].split("?")[0])
    try:
        with open(p, "rb") as f:
            b = f.read(512 * 1024)
    except OSError:
        return None
    if b[:8] == b"\x89PNG\r\n\x1a\n":
        return int.from_bytes(b[16:20], "big"), int.from_bytes(b[20:24], "big")
    i = 2
    while b[:2] == b"\xff\xd8" and i + 9 < len(b):
        if b[i] != 0xFF:
            return None
        m, n = b[i + 1], int.from_bytes(b[i + 2:i + 4], "big")
        if m in (0xC0, 0xC1, 0xC2):
            return int.from_bytes(b[i + 7:i + 9], "big"), int.from_bytes(b[i + 5:i + 7], "big")
        i += 2 + n
    return None
ENTRA = "/communitas-aeterna-prova/accesso.html?torna=strumento.html%3Fv%3Dgiornale"
MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio",
        "agosto", "settembre", "ottobre", "novembre", "dicembre"]
ID_OK = re.compile(r"^[0-9a-fA-F-]{8,64}$")
# colori degli elementi (stile della piattaforma)
EL_COL = {"terra": "#C9A15A", "acqua": "#6FA8D6", "fuoco": "#E07A55", "aria": "#8DBF5E", "etere": "#B08AE0"}
EL_NOME = {"terra": "Terra", "acqua": "Acqua", "fuoco": "Fuoco", "aria": "Aria", "etere": "Etere"}


def leggi_articoli():
    url = os.environ.get("FM_SUPABASE_URL", "").rstrip("/")
    chiave = os.environ.get("FM_SUPABASE_CHIAVE", "")
    if not url or not chiave:
        print("Manca l'indirizzo del database: nessuna pagina articolo.")
        return None
    req = urllib.request.Request(
        url + "/rest/v1/rpc/fm_giornale_articoli_pubblici",
        data=json.dumps({"p_limite": 500}).encode(),
        headers={"apikey": chiave, "Authorization": "Bearer " + chiave,
                 "Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            dati = json.load(r)
    except Exception as e:
        print(f"Il database non ha dato gli articoli ({e}): nessuna pagina articolo.")
        return None
    return [a for a in dati if isinstance(a, dict) and ID_OK.match(str(a.get("id", "")))]


def chiedi(percorso, corpo=None):
    """Lettura in più (parole chiave, autori: SQL 367). Se non c'è ancora, la pagina esce come prima."""
    url = os.environ.get("FM_SUPABASE_URL", "").rstrip("/")
    chiave = os.environ.get("FM_SUPABASE_CHIAVE", "")
    try:
        req = urllib.request.Request(url + "/rest/v1/" + percorso,
            data=json.dumps(corpo).encode() if corpo is not None else None,
            headers={"apikey": chiave, "Authorization": "Bearer " + chiave, "Content-Type": "application/json"},
            method="POST" if corpo is not None else "GET")
        with urllib.request.urlopen(req, timeout=30) as r:
            d = json.load(r)
        return d if isinstance(d, list) else []
    except Exception:
        return []


# 6/12/2026 · matrice degli articoli (SQL 367): parole chiave in grassetto, autore, altri articoli dell'autore
PAROLE = []


def grassetto(b, usate):
    for w in PAROLE:
        k = w["parola"].lower()
        if k in usate:
            continue
        rx = re.compile(r"(^|[^\w>«/.=\"-])(" + re.escape(html.escape(w["parola"])) + r")(?!\w)", re.I | re.U)
        def metti(m):
            usate.add(k)
            l = w.get("link") or ""
            if l.startswith("https://app.felicitasmundi.com/"):
                return f'{m.group(1)}<a class="par" href="{html.escape(l)}">{m.group(2)}</a>'
            return f"{m.group(1)}<strong>{m.group(2)}</strong>"
        b = rx.sub(metti, b, count=1)
    return b


def youtube_id(link):
    m = re.search(r"(?:youtu\.be/|youtube\.com/(?:watch\?(?:.*&)?v=|embed/|shorts/|live/))([A-Za-z0-9_-]{11})", link or "")
    return m.group(1) if m else None


def data_it(s):
    if not s:
        return ""
    try:
        d = datetime.fromisoformat(s.replace("Z", "+00:00")).astimezone(ZoneInfo("Europe/Rome"))
    except ValueError:
        return ""
    return f"{d.day} {MESI[d.month - 1]} {d.year}"


def corto(t, n):
    t = re.sub(r"\s+", " ", t or "").strip()
    return t if len(t) <= n else t[: n - 1].rsplit(" ", 1)[0] + "…"


def paragrafi(t):
    e = lambda x: html.escape(x)
    blocchi = [b.strip() for b in re.split(r"\n\s*\n", t or "") if b.strip()]
    out, usate = [], set()
    for n, b in enumerate(blocchi):
        # stile della piattaforma (04-articolo): una frase breve da sola, in mezzo al testo, diventa citazione
        citazione = 0 < n < len(blocchi) - 1 and len(b) <= 110 and "\n" not in b and "http" not in b \
            and re.search(r"[.!?…»]$", b) and len(re.findall(r"[.!?…](\s|$)", b)) <= 1
        b = e(b).replace("\n", "<br>")
        b = re.sub(r"(https?://[^\s<]+)", r'<a href="\1" rel="noopener" target="_blank">\1</a>', b)
        b = grassetto(b, usate)
        out.append(f'<p class="citazione">{b}</p>' if citazione else f"<p>{b}</p>")
    return "\n".join(out)


def etichetta_link(link):
    """Testo del tasto del link: «Leggi su prospettive» per la rivista, altrimenti «Apri il link»."""
    if "fliphtml5.com/gqdh/" in link:
        return "Leggi su prospettive ›"
    if link.startswith("https://app.felicitasmundi.com/pagine/coscienza.html"):
        return "Apri Akasha ›"
    return "Apri il link ›"


def js(x):
    return json.dumps(x).replace("<", "\\u003c").replace(">", "\\u003e")


def altri_html(a, tutti):
    # 11/12 · Gab, sulla pagina pubblica: «io non ho mai autorizzato di far vedere cosi»: niente elenco di altri articoli
    return ""
    aut = (a.get("autore") or "").strip()
    if not aut:
        return ""
    l = [x for x in tutti if x is not a and (x.get("autore") or "").strip() == aut]
    l.sort(key=lambda x: x.get("momento") or "", reverse=True)
    if not l:
        return ""
    E = html.escape
    righe = "".join(f'<a class="altro" href="/giornale/{E(x["id"])}.html"><b>{E((x.get("titolo") or "").strip())}</b>'
                    f'<span>{E(data_it(x.get("momento")))}</span></a>' for x in l[:6])
    return f'<div class="altri"><p class="altri-t">Altri articoli di {E(aut)}</p>{righe}</div>'


def pagina(a, tutti=()):
    aid = a["id"]
    # 20/12 · il giorno di uscita va all'app, che così trova anche gli articoli dei giorni passati (?quando=AAAA-MM-GG)
    try:
        giorno_uscita = datetime.fromisoformat(str(a.get("momento"))).astimezone(ZoneInfo("Europe/Rome")).strftime("%Y-%m-%d")
    except Exception:
        giorno_uscita = ""
    quando = "&quando=" + giorno_uscita if re.match(r"^\d{4}-\d{2}-\d{2}$", giorno_uscita) else ""
    link = (a.get("link") or "").strip()
    yt = youtube_id(link) or youtube_id(a.get("contenuto"))
    testo = a.get("contenuto") or ""
    titolo = (a.get("titolo") or "").strip() or corto(testo, 70) or "FelicitasMundi"
    descr = corto(testo, 180) if testo.strip() else "FelicitasMundi"
    # 12/12 · descrizione dell'anteprima del link fatta apposta, se c'è: giornale-extra/<id>.anteprima.txt (il testo dell'articolo non cambia)
    descr_f = os.path.join(os.path.dirname(os.path.abspath(__file__)), "giornale-extra", aid + ".anteprima.txt")
    if re.fullmatch(r"[0-9a-f-]{36}", aid) and os.path.isfile(descr_f):
        with open(descr_f, encoding="utf-8") as f:
            descr = f.read().strip() or descr
    img = (a.get("immagine_url") or "").strip()
    if not img.startswith("https://"):
        img = f"https://i.ytimg.com/vi/{yt}/hqdefault.jpg" if yt else IMMAGINE_BASE
    alt = (a.get("immagine_alt") or "").strip() or titolo
    # 11/12 · anteprima del link fatta apposta (1200x630), se c'è: documenti/anteprima-<id>.jpg; la foto in pagina resta la copertina
    anteprima_f = os.path.join(RADICE, "communitas-aeterna-prova", "documenti", f"anteprima-{aid}.jpg")
    img_link = f"{SITO}/communitas-aeterna-prova/documenti/anteprima-{aid}.jpg" if re.fullmatch(r"[0-9a-f-]{36}", aid) and os.path.isfile(anteprima_f) else img
    indirizzo = f"{SITO}/giornale/{aid}.html"
    E = html.escape
    foto_art = (a.get("immagine_url") or "").strip().startswith("https://")
    # 6/12 Gab: «hai tolto la foto della rosa canina.. c e solo come copertina» · «il link che mette come consiglio rendilo visibile sotto l articolo»
    # foto dell'articolo in alto; il video in alto se non c'è foto, altrimenti sotto il testo
    foto = f'<div class="cop"><img src="{E(img)}" alt="{E(alt)}"></div>' if foto_art else ""
    el = (a.get("elemento") or "").strip().lower()
    el = el if el in EL_COL else ""
    k1, k2 = (EL_COL[el], "#B08AE0" if el != "etere" else "#6FA8D6") if el else ("#B08AE0", "#6FA8D6")
    iframe = (f'<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/{yt}" title="{E(titolo)}" '
              f'allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" loading="lazy"></iframe></div>') if yt else ""
    video = foto if foto_art else iframe
    sotto = iframe if foto_art else ""
    # 11/12 · link Stripe dal vivo = tasto «Donazione consapevole» (13 notti sante, Gab 10/12 «tasto donazione consapevole da inserire»)
    dono = link if re.match(r"^https://buy\.stripe\.com/[A-Za-z0-9]+$", link) else ""
    # 11/12 · Gab: il link nudo non va bene → il link dell'articolo è un tasto
    altro = ""
    # 11/12 · Gab «Bello pubblica»: contenuto in più di un articolo (foto, card) da giornale-extra/<id>.html, se c'è
    extra_f = os.path.join(os.path.dirname(os.path.abspath(__file__)), "giornale-extra", aid + ".html")
    if re.fullmatch(r"[0-9a-f-]{36}", aid) and os.path.isfile(extra_f):
        with open(extra_f, encoding="utf-8") as f:
            altro = f.read()
    # 11/12 · Gab: «non ha senso che fai il collegamento con prospettiva / è la che deve leggersi l articolo»: niente tasto verso la rivista
    tasto_link = f'<a class="tasto entra" href="{E(link)}" rel="noopener" target="_blank">{E(etichetta_link(link))}</a>' if link and not youtube_id(link) and not dono and "fliphtml5.com" not in link else ""
    tasto_dono = f'<a class="tasto entra" href="{E(dono)}" rel="noopener" target="_blank">Donazione consapevole</a>' if dono else ""
    # 11/12 · Gab: «manca il tasto per prenotarsi alla diretta» · «dovrebbe essere di fianco a donazione» (modulo in giornale-extra, SQL 384)
    tasto_pren = '<a class="tasto condividi" href="#prenota">Prenotati alle dirette</a>' if 'id="prenota"' in altro else ""
    return f"""<!doctype html>
<html lang="it"><head>
<meta charset="utf-8">
<script>location.replace("/communitas-aeterna-prova/strumento.html?v=giornale&articolo={aid}{quando}"+(location.hash==="#prenota"?"#prenota":""));</script>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>{E(titolo)} · FelicitasMundi</title>
<meta name="description" content="{E(descr)}">
<link rel="canonical" href="{indirizzo}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="FelicitasMundi">
<meta property="og:locale" content="it_IT">
<meta property="og:title" content="{E(titolo)}">
<meta property="og:description" content="{E(descr)}">
<meta property="og:url" content="{indirizzo}">
<meta property="og:image" content="{E(img_link)}">
<meta property="og:image:secure_url" content="{E(img_link)}">
<meta property="og:image:type" content="{"image/png" if img_link.lower().split("?")[0].endswith(".png") else "image/jpeg"}">
{(lambda m: f'<meta property="og:image:width" content="{m[0]}">\n<meta property="og:image:height" content="{m[1]}">' if m else "")(misura(img_link))}
<meta property="og:image:alt" content="{E(alt)}">
<meta name="twitter:image" content="{E(img_link)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/communitas-aeterna-prova/favicon-felicitas-48.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=DM+Sans:wght@400;500;600&display=swap">
<style>
/* 11/12/2026 · stile della piattaforma (abitare-card/stile-piattaforma, esempio 04-articolo): cielo, vetro, luci. */
:root{{color-scheme:dark;--c0:#050b1f;--c1:#1d2f66;--c2:#122050;--oro:#D4AF6A;--oro2:#f3dca6;--testo:#F5F0E6;--tenue:rgba(245,240,230,.72);--vetro:rgba(255,255,255,.055);--vetro2:rgba(255,255,255,.11);--bordo:rgba(255,255,255,.13);--fine:rgba(245,240,230,.08);--k1:{k1};--k2:{k2}}}
*{{box-sizing:border-box;min-width:0}}
html{{background:radial-gradient(150% 60% at 50% -8%,var(--c1),var(--c2) 45%,var(--c0) 92%) no-repeat,var(--c0);background-color:var(--c0)}}
body{{margin:0;color:var(--testo);font:18px/1.45 "DM Sans",system-ui,-apple-system,sans-serif;position:relative;overflow-x:clip;min-height:100vh}}
.cielo{{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:0}}
.stelle{{position:absolute;inset:0;background-image:radial-gradient(1px 1px at 20px 30px,#fff,transparent),radial-gradient(1px 1px at 120px 80px,rgba(255,255,255,.8),transparent),radial-gradient(1.6px 1.6px at 200px 160px,#f3dca6,transparent),radial-gradient(1px 1px at 60px 210px,rgba(255,255,255,.6),transparent),radial-gradient(1px 1px at 260px 40px,rgba(255,255,255,.7),transparent),radial-gradient(1.4px 1.4px at 330px 230px,#fff,transparent);background-size:360px 280px;opacity:.6}}
.aurora{{position:absolute;border-radius:50%;filter:blur(70px)}}
.a1{{background:var(--k1);width:420px;height:420px;top:-220px;right:-160px;opacity:.36}}
.a2{{background:var(--k2);width:460px;height:460px;top:560px;left:-300px;opacity:.16}}
.a3{{background:var(--oro);width:260px;height:260px;top:320px;right:-130px;opacity:.10}}
main{{position:relative;z-index:1;max-width:720px;margin:0 auto;padding:22px 18px 48px;display:flex;flex-direction:column;gap:16px}}
.su{{display:flex;align-items:center;justify-content:space-between;gap:12px}}
.marchio{{display:flex;align-items:center;gap:10px;color:var(--oro2);text-decoration:none;font:600 22px "Cormorant Garamond",Georgia,serif;letter-spacing:.02em}}
.marchio img{{width:34px;height:34px;border-radius:9px}}
.cop{{border-radius:26px;overflow:hidden;border:1px solid var(--bordo);background:#0d1636;box-shadow:0 24px 50px rgba(0,0,0,.35)}}
.cop img{{display:block;width:100%;height:auto}}
.video{{position:relative;padding-top:56.25%;border-radius:26px;overflow:hidden;background:#000;border:1px solid var(--bordo)}}
.video iframe{{position:absolute;inset:0;width:100%;height:100%;border:0}}
.tag{{display:flex;flex-wrap:wrap;gap:8px;font-size:14px}}
.tag span{{padding:4px 12px;border-radius:99px;border:1px solid var(--bordo);color:var(--tenue)}}
.tag span.el{{border-color:color-mix(in srgb,var(--k1) 60%,transparent);color:var(--k1)}}
h1{{margin:0;font:600 clamp(36px,9vw,48px)/1.04 "Cormorant Garamond",Georgia,serif;color:var(--testo)}}
.chi{{display:flex;align-items:center;gap:10px;font-size:17px;color:var(--oro2);margin:0}}
.chi i{{flex:none;width:36px;height:36px;border-radius:50%;background:conic-gradient(from 200deg,#E07A55,var(--oro),#B08AE0,#E07A55)}}
.data{{margin:-6px 0 0;font-size:15px;color:var(--tenue)}}
.testo p{{margin:0 0 14px;font-size:19px;line-height:1.6;overflow-wrap:anywhere}}
.testo p:first-child::first-letter{{float:left;font:600 64px/.85 "Cormorant Garamond",Georgia,serif;color:var(--oro2);padding:6px 8px 0 0}}
.testo p.citazione{{margin:6px 0 20px;padding:16px 18px;border-left:3px solid var(--oro);font:italic 500 25px/1.25 "Cormorant Garamond",Georgia,serif;color:var(--oro2);background:linear-gradient(90deg,rgba(212,175,106,.12),transparent);border-radius:0 18px 18px 0}}
a{{color:var(--oro2);word-break:break-word}}
a.par{{color:inherit;font-weight:700;text-decoration:underline;text-decoration-color:rgba(212,175,106,.6);text-underline-offset:3px}}
.link{{margin:0;font-size:17px}}
.tasti{{display:flex;flex-wrap:wrap;gap:10px}}
.tasto{{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:0 22px;border-radius:16px;font:600 17px "DM Sans",system-ui,sans-serif;text-decoration:none;border:0;cursor:pointer}}
.condividi{{background:linear-gradient(135deg,var(--oro2),var(--oro));color:#0a1430;box-shadow:0 10px 26px rgba(212,175,106,.35)}}
.entra{{background:var(--vetro);color:var(--oro2);border:1px solid rgba(212,175,106,.5)}}
.su-cond{{min-height:42px;padding:0 18px;font-size:16px}}
.altri{{background:linear-gradient(160deg,var(--vetro2),var(--vetro));border:1px solid var(--bordo);border-radius:26px;padding:16px;box-shadow:0 24px 50px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.09);display:flex;flex-direction:column;gap:8px}}
.altri-t{{margin:0 4px 2px;font-size:13px;letter-spacing:.16em;text-transform:uppercase;color:var(--oro)}}
.altro{{display:flex;flex-direction:column;gap:2px;padding:12px 14px;border-radius:18px;background:rgba(255,255,255,.05);border:1px solid var(--fine);color:var(--testo);text-decoration:none;font-size:17px}}
.altro span{{font-size:14px;color:var(--tenue)}}
</style>
</head><body><div class="cielo" aria-hidden="true"><div class="stelle"></div><div class="aurora a1"></div><div class="aurora a2"></div><div class="aurora a3"></div></div>
<main>
<div class="su"><a class="marchio" href="/communitas-aeterna-prova/accoglienza.html"><img src="/communitas-aeterna-prova/icona-felicitas-192.png" alt="">FelicitasMundi</a>
<button class="tasto condividi su-cond" type="button" data-condividi>Condividi</button></div>
<article style="display:flex;flex-direction:column;gap:16px">
{video}
{f'<div class="tasti">{tasto_pren}{tasto_dono}</div>' if (dono or tasto_pren) else ""}
<div class="tag">{f'<span class="el">{E(EL_NOME[el])}</span>' if el else ""}<span>🌐 Per tutti</span></div>
<h1>{E(titolo)}</h1>
{f'<p class="chi"><i></i>{E(a["autore"].strip())}</p>' if (a.get("autore") or "").strip() else ""}
<p class="data">{E(data_it(a.get("momento")))}</p>
<div class="testo">
{paragrafi(testo)}
</div>
{sotto}
{altro}
<div class="tasti">
{tasto_pren}
{tasto_dono}
{tasto_link}
</div>
{altri_html(a, tutti)}
</article>
</main>
<script>
/* chi apre il link entra subito nell'app, sull'articolo (rimando in testa alla pagina); la pagina resta per l'anteprima dei link e per chi non ha JavaScript */
/* Condividi in alto */
document.querySelectorAll("[data-condividi]").forEach(function(b){{b.onclick=function(){{
  var d={{title:{js(titolo)},url:{js(indirizzo)}}};
  if(navigator.share){{navigator.share(d).catch(function(){{}});return;}}
  location.href="https://wa.me/?text="+encodeURIComponent(d.title+" "+d.url);
}};}});
</script>
</body></html>
"""


def main():
    if len(sys.argv) != 2:
        sys.exit("Uso: giornale.py <cartella del sito>")
    cartella = os.path.join(sys.argv[1], "giornale")
    articoli = leggi_articoli()
    if articoli is None:
        return
    os.makedirs(cartella, exist_ok=True)
    global PAROLE
    PAROLE = sorted([w for w in chiedi("giornale_parole?select=parola,link") if isinstance(w, dict) and w.get("parola")],
                    key=lambda w: -len(w["parola"]))
    autori = {str(x.get("id")): x.get("autore") for x in chiedi("rpc/fm_giornale_autori", {"p_ids": [a["id"] for a in articoli]}) if isinstance(x, dict)}
    for a in articoli:
        if autori.get(a["id"]):
            a["autore"] = autori[a["id"]]
    try:
        ids = ",".join(a["id"] for a in articoli)
        elementi = {str(x.get("id")): x.get("elemento") for x in chiedi(f"orme?select=id,elemento&id=in.({ids})") if isinstance(x, dict)}
    except Exception:
        elementi = {}
    for a in articoli:
        if elementi.get(a["id"]):
            a["elemento"] = elementi[a["id"]]
    for a in articoli:
        with open(os.path.join(cartella, a["id"] + ".html"), "w", encoding="utf-8") as f:
            f.write(pagina(a, articoli))
    # 11/12 · «è già tutto app»: il contenuto in più (giornale-extra/<id>.html) lo legge anche l'app, da giornale/extra/<id>.html
    cart_extra = os.path.join(cartella, "extra")
    os.makedirs(cart_extra, exist_ok=True)
    cart_src = os.path.join(os.path.dirname(os.path.abspath(__file__)), "giornale-extra")
    pubblici = {a["id"] for a in articoli}
    for nome in (os.listdir(cart_src) if os.path.isdir(cart_src) else []):
        if nome.endswith(".html") and nome[:-5] in pubblici:
            with open(os.path.join(cart_src, nome), encoding="utf-8") as f, open(os.path.join(cart_extra, nome), "w", encoding="utf-8") as g:
                g.write(f.read())
    # impronta: cambia solo se cambia un articolo pubblico (serve a non ripubblicare per niente)
    dati = json.dumps(sorted(articoli, key=lambda x: x["id"]), ensure_ascii=False, sort_keys=True)
    with open(os.path.join(cartella, "elenco.json"), "w", encoding="utf-8") as f:
        json.dump({"impronta": hashlib.sha256(dati.encode()).hexdigest(),
                   "articoli": sorted(a["id"] for a in articoli)}, f, indent=0)
    print(f"Pagine articolo scritte: {len(articoli)}")


if __name__ == "__main__":
    main()
