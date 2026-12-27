#!/usr/bin/env python3
"""Pagine delle puntate di «Radio Felicitas»: una per puntata, come in un podcast.

Scrive <cartella>/radio/<id>.html: titolo, descrizione e copertina per l'anteprima quando il link
si condivide (WhatsApp, Telegram...), e il rimando che apre subito l'app su quella puntata.
Le puntate sono quelle uscite col sito (elenco RF_SITO nel pezzo 28g-radio-felicitas.js), quelle
che il database da' a tutti (fm_radio_elenco, SQL 449 e 450) e tutte le dirette delle serie in programma (ELENCHI):
cosi' il link di una puntata esiste gia' prima che vada in onda, e fino ad allora dice quando.
La copertina e' quella del video della puntata se c'e' (radio/video/<id>-mail.jpg), altrimenti quella
della serie, altrimenti il Nexus.

Uso: python3 .github/controlli/radio.py <cartella del sito da pubblicare>
Variabili: FM_SUPABASE_URL, FM_SUPABASE_CHIAVE (la chiave pubblica che usa gia' l'app).
Se il database non risponde, escono le pagine delle puntate del sito e non fa fallire.
"""
import html, json, os, re, sys, urllib.request
from datetime import datetime
from zoneinfo import ZoneInfo

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from giornale import SITO, IMMAGINE_BASE, RADICE, MESI, misura

PEZZO = os.path.join(RADICE, "sorgenti", "strumento", "28g-radio-felicitas.js")
E = lambda s: html.escape(str(s or ""), quote=True)


def dal_pezzo(nome):
    with open(PEZZO, encoding="utf-8") as f:
        m = re.search(r"/\*%s\*/(.*?)/\*%s\*/" % (nome, nome), f.read(), re.S)
    return json.loads(m.group(1)) if m else []


# le serie in programma: la funzione che da' tutte le loro dirette (id, titolo, inizio_il)
ELENCHI = ["fm_dirette_13_notti"]


def dal_database(funzione="fm_radio_elenco", corpo=None):
    url = os.environ.get("FM_SUPABASE_URL", "").rstrip("/")
    chiave = os.environ.get("FM_SUPABASE_CHIAVE", "")
    if not url or not chiave:
        return []
    try:
        req = urllib.request.Request(url + "/rest/v1/rpc/" + funzione, data=json.dumps(corpo or {}).encode(), method="POST",
            headers={"apikey": chiave, "Authorization": "Bearer " + chiave, "Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=30) as r:
            d = json.load(r)
        return d if isinstance(d, list) else []
    except Exception:
        return []


def maiuscola(t):
    t = str(t or "").strip()
    return t[:1].upper() + t[1:]


# Il nome «Radio Felicitas» nei titoli e nelle anteprime dei link: spento insieme a RF_ACCESA del pezzo 28g.
RADIO_ACCESA = False


def pagina(p, copertine):
    pid = p["id"]
    pezzi = str(p.get("titolo") or "").split(" · ")
    serie = pezzi[0].strip() if len(pezzi) > 1 else ""
    puntata = maiuscola(" · ".join(pezzi[1:])) if serie else str(p.get("titolo") or "Puntata")
    titolo = (serie + " · " if serie else "") + puntata
    # la sala aggiunge la durata di ogni parte in coda al sottotitolo: qui non serve
    sotto = " · ".join(x for x in (y.strip() for y in str(p.get("sottotitolo") or "").split(" · ")) if x and not re.fullmatch(r"durata \d+:\d\d(:\d\d)?", x))
    giorno = ""
    try:
        d = datetime.fromisoformat(str(p.get("inizio_il")).replace("Z", "+00:00")).astimezone(ZoneInfo("Europe/Rome"))
        giorno = f"{d.day} {MESI[d.month - 1]} {d.year}"
    except Exception:
        pass
    # una puntata non ancora registrata dice quando va in onda
    ora = ""
    if not p.get("indirizzo"):
        try:
            ora = f"ore {d.hour}:{d.minute:02d}"
        except Exception:
            pass
    # la puntata gia' registrata dice anche quando va in onda la prossima della serie, finche' non e' passata
    prossima = ""
    try:
        q = datetime.fromisoformat(str(p.get("_prossima")).replace("Z", "+00:00")).astimezone(ZoneInfo("Europe/Rome"))
        if p.get("indirizzo") and q > datetime.now(ZoneInfo("Europe/Rome")):
            prossima = f"Prossima puntata: {q.day} {MESI[q.month - 1]}, ore {q.hour}:{q.minute:02d}"
    except Exception:
        pass
    descr = " · ".join(x for x in (sotto, giorno, ora, prossima, "Radio Felicitas" if RADIO_ACCESA else "") if x)
    img = IMMAGINE_BASE
    for regola, file in copertine:
        if re.search(regola, serie, re.I) and os.path.isfile(os.path.join(RADICE, "communitas-aeterna-prova", file)):
            img = f"{SITO}/communitas-aeterna-prova/{file}"
            break
    # la puntata che ha il video si condivide con la copertina del video (quella col segno del play)
    del_video = os.path.join("radio", "video", pid + "-mail.jpg")
    if (os.path.isfile(os.path.join(RADICE, "communitas-aeterna-prova", del_video))
            and os.path.isfile(os.path.join(RADICE, "communitas-aeterna-prova", "radio", "video", pid + ".mp4"))):
        img = f"{SITO}/communitas-aeterna-prova/radio/video/{pid}-mail.jpg"
    m = misura(img)
    indirizzo = f"{SITO}/radio/{pid}.html"
    app = f"/communitas-aeterna-prova/strumento.html?v=giornale&puntata={pid}"
    return f"""<!doctype html>
<html lang="it"><head>
<meta charset="utf-8">
<script>location.replace("{app}");</script>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>{E(titolo)} · {"Radio Felicitas" if RADIO_ACCESA else "FelicitasMundi"}</title>
<meta name="description" content="{E(descr)}">
<link rel="canonical" href="{indirizzo}">
<meta property="og:type" content="music.song">
<meta property="og:site_name" content="FelicitasMundi">
<meta property="og:locale" content="it_IT">
<meta property="og:title" content="{E(titolo)}">
<meta property="og:description" content="{E(descr)}">
<meta property="og:url" content="{indirizzo}">
<meta property="og:image" content="{E(img)}">
<meta property="og:image:secure_url" content="{E(img)}">
<meta property="og:image:type" content="{"image/png" if img.lower().endswith(".png") else "image/jpeg"}">
{f'<meta property="og:image:width" content="{m[0]}">' + chr(10) + f'<meta property="og:image:height" content="{m[1]}">' if m else ""}
<meta property="og:image:alt" content="{E(serie or ("Radio Felicitas" if RADIO_ACCESA else titolo))}">
<meta name="twitter:image" content="{E(img)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/communitas-aeterna-prova/favicon-felicitas-48.png">
<style>html{{background:#0a1430;color:#F5F0E6;font:18px/1.45 system-ui,sans-serif}}body{{margin:0;padding:32px 20px;text-align:center}}a{{color:#D4AF6A}}</style>
</head><body>
<noscript><h1>{E(titolo)}</h1><p>{E(descr)}</p><p><a href="{app}">Ascolta</a></p></noscript>
</body></html>
"""


def video(cartella):
    """L'elenco dei video delle puntate: uno per ogni coppia <id>.mp4 + <id>.jpg nella cartella radio/video
    dell'app. Mettere i due file nella cartella basta: l'app legge questo elenco e mostra il video sulla puntata."""
    d = os.path.join(cartella, "communitas-aeterna-prova", "radio", "video")
    if not os.path.isdir(d):
        return
    ids = sorted(f[:-4] for f in os.listdir(d)
                 if f.endswith(".mp4") and re.fullmatch(r"[0-9a-f-]{36}", f[:-4]) and os.path.exists(os.path.join(d, f[:-4] + ".jpg")))
    with open(os.path.join(cartella, "communitas-aeterna-prova", "radio", "video.json"), "w", encoding="utf-8") as f:
        json.dump(ids, f)
    print(f"Radio Felicitas: {len(ids)} video di puntata")


def main():
    cartella = sys.argv[1] if len(sys.argv) > 1 else "_sito"
    copertine = dal_pezzo("RF_COPERTINE")
    viste, puntate = set(), []
    for p in dal_pezzo("RF_SITO") + dal_database():
        pid = str((p or {}).get("id") or "")
        if re.fullmatch(r"[0-9a-f-]{36}", pid) and pid not in viste:
            viste.add(pid)
            puntate.append(p)
    for funzione in ELENCHI:
        for p in dal_database(funzione):
            pid = str((p or {}).get("id") or "")
            if re.fullmatch(r"[0-9a-f-]{36}", pid) and pid not in viste:
                viste.add(pid)
                scheda = dal_database("fm_radio_scheda", {"p_id": pid})
                puntate.append(scheda[0] if scheda and scheda[0].get("id") else p)
    # per ogni puntata di una serie, l'inizio di quella che viene dopo
    for funzione in ELENCHI:
        serie = sorted((x for x in dal_database(funzione) if (x or {}).get("inizio_il")), key=lambda x: str(x["inizio_il"]))
        dopo = {str(x.get("id")): y["inizio_il"] for x, y in zip(serie, serie[1:])}
        for p in puntate:
            if p["id"] in dopo:
                p["_prossima"] = dopo[p["id"]]
    os.makedirs(os.path.join(cartella, "radio"), exist_ok=True)
    for p in puntate:
        with open(os.path.join(cartella, "radio", p["id"] + ".html"), "w", encoding="utf-8") as f:
            f.write(pagina(p, copertine))
    print(f"Radio Felicitas: {len(puntate)} pagine di puntata")
    video(cartella)


if __name__ == "__main__":
    main()
