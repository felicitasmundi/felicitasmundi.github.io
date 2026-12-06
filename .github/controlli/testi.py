#!/usr/bin/env python3
"""Controllo dei testi prima e dopo ogni uscita (6/12/2026, thread «Controllare i testi prima di ogni uscita").

Nato dal caso dell'articolo d'Avvento uscito con «Roberta» come prima parola (la riga della data e del nome
era finita dentro il testo). Il controllo GUARDA e SEGNALA: non corregge mai le parole di chi scrive.

Due modi:

  python3 testi.py sql <file.sql> [altri.sql] [--gab <testo-mandato-da-gab.txt>]
      PRIMA dell'uscita. Lo lancia la prova del collaudo (collaudo-sql/prova.sh) su ogni SQL.
      Legge i testi dentro la SQL e si ferma (uscita 1) se trova errori.
      Con --gab confronta il testo della SQL con quello che Gab ha mandato e mostra ogni differenza.
      Se Gab ha visto e approvato le segnalazioni, la SQL porta la riga:  -- controllo-testi: visto da Gab GG/MM

  python3 testi.py online [--stato <file>] [--sito <cartella>]
      DOPO l'uscita. Lo lancia GitHub ogni mezz'ora (workflow «Controllo testi»).
      Legge il Giornale come un ospite (chiave pubblica, solo articoli pubblici, nessun nome di persona),
      controlla testi, link, pagine «Condividi» e articoli in cima. Esce con 1 solo se trova un problema NUOVO:
      così GitHub manda a Gab una mail («Run failed») una volta sola per problema.

Regole e parole buone: testi-regole.json accanto a questo file.
"""
import difflib, json, os, re, shutil, subprocess, sys, urllib.error, urllib.request
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

QUI = os.path.dirname(os.path.abspath(__file__))
SITO = "https://app.felicitasmundi.com"
DB = os.environ.get("FM_SUPABASE_URL", "https://gfnveesogkfvkrdudpfg.supabase.co").rstrip("/")
ROMA = ZoneInfo("Europe/Rome")
MESI = "gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre"
MONTHS = "january|february|march|april|may|june|july|august|september|october|november|december"


def regole():
    with open(os.path.join(QUI, "testi-regole.json"), encoding="utf-8") as f:
        r = json.load(f)
    r["buone"] = {p.lower() for p in r.get("parole_buone", [])}
    r["buone_doppie"] = {p.lower() for p in r.get("doppie_buone", [])}
    return r


# ─────────────────────────── controlli sul testo ───────────────────────────

def segnala(lista, livello, n, riga, msg):
    lista.append({"livello": livello, "riga": n, "testo": riga.strip()[:140], "msg": msg})


def sembra_firma_o_data(riga):
    r = riga.strip()
    if not r or len(r) > 60 or re.search(r"[.!?:;]$", r):
        return False
    if re.search(rf"\b({MESI}|{MONTHS})\b", r, re.I) and re.search(r"\d", r):
        return True
    if re.match(r"^\d{1,2}[/.-]\d{1,2}([/.-]\d{2,4})?\b", r):
        return True
    if "·" in r or r.lower().startswith(("di ", "a cura di ", "by ")):
        return True
    parole = r.split()
    return 1 <= len(parole) <= 3 and all(p[:1].isupper() for p in parole)


def controlla_testo(testo, R, titolo=""):
    """Ritorna l'elenco delle segnalazioni. livello 'errore' = si ferma; 'guarda' = da mostrare a Gab."""
    out = []
    righe = testo.split("\n")
    # 1. prima riga che sembra una firma, un nome o una data (il caso «Roberta»)
    piene = [(i + 1, r) for i, r in enumerate(righe) if r.strip()]
    data_inglese = re.compile(rf"\b({MESI}|{MONTHS})\s+\d{{1,2}},\s*\d{{4}}", re.I)
    for k, (n, r) in enumerate(piene[:3]):
        if (k == 0 and sembra_firma_o_data(r)) or data_inglese.search(r):
            segnala(out, "errore", n, r, "In testa al testo c'è una riga che sembra una firma, un nome o una data: va tolta o messa in fondo")
            break
    # 2. parole e scritture vietate (memoria del progetto)
    for v in R["vietate"]:
        for n, r in enumerate(righe, 1):
            if re.search(v["cerca"], re.sub(r"https?://\S+", "", r), 0 if v.get("maiuscole") else re.I):
                segnala(out, v.get("livello", "errore"), n, r, v["msg"])
    # 3. segnaposti e testi di prova
    for n, r in enumerate(righe, 1):
        if re.search(r"\[\s*\]|\[\s*\.\.\.\s*\]|\b(TODO|XXX|lorem ipsum)\b|\[DA [A-Z]", r):
            segnala(out, "errore", n, r, "Segnaposto rimasto nel testo")
    # 4. firma del fondatore: al massimo una
    firme = len(re.findall(r"Gabriele Dettori\s*·\s*fondatore", testo))
    if firme > 1:
        segnala(out, "errore", 0, "", f"La firma «Gabriele Dettori · fondatore FelicitasMundi» compare {firme} volte (massimo una)")
    # 5. link Stripe di prova
    for n, r in enumerate(righe, 1):
        if re.search(r"buy\.stripe\.com/test_|checkout\.stripe\.com/c/pay/cs_test_", r):
            segnala(out, "errore", n, r, "Link Stripe DI PROVA: chi paga non paga davvero")
    # 6. refusi di tastiera (non tocca le parole: le mostra)
    for n, r in enumerate(righe, 1):
        senza_link = re.sub(r"https?://\S+", "", r)
        m = re.search(r"\b(\w{2,})\s+\1\b", senza_link, re.I)
        if m and m.group(1).lower() not in R["buone_doppie"]:
            segnala(out, "errore", n, r, f"Parola ripetuta: «{m.group(0)}»")
        if re.search(r"\S  +\S", senza_link):
            segnala(out, "guarda", n, r, "Due spazi di fila")
        if re.search(r"\w\s+[,;.!?](\s|$)", senza_link) and not re.search(r"\.\.\.", senza_link):
            segnala(out, "guarda", n, r, "Spazio prima della punteggiatura")
        if re.search(r"[a-zà-ù][,;][A-Za-zÀ-ù]", senza_link):
            segnala(out, "guarda", n, r, "Manca lo spazio dopo la virgola")
    for a, b, nome in (("«", "»", "virgolette « »"), ("(", ")", "parentesi"), ("“", "”", "virgolette “ ”")):
        if testo.count(a) != testo.count(b):
            segnala(out, "guarda", 0, "", f"Le {nome} non sono chiuse")
    # 7. parole minuscole che né il dizionario italiano né quello inglese conoscono: si mostrano, non fermano
    sc = parole_sconosciute(righe, R)
    if sc:
        elenco = [f"{w} (forse «{prob}»)" if prob else w for w, n, r, prob in sorted(sc, key=lambda x: x[3] is None)]
        segnala(out, "guarda", 0, "", "Parole che il dizionario non conosce: " + ", ".join(elenco[:25]))
    return out


def lev1(a, b):
    if a == b or abs(len(a) - len(b)) > 1:
        return False
    if len(a) == len(b):
        d = [i for i in range(len(a)) if a[i] != b[i]]
        return len(d) == 1 or (len(d) == 2 and d[1] == d[0] + 1 and a[d[0]] == b[d[1]] and a[d[1]] == b[d[0]])
    if len(a) > len(b):
        a, b = b, a
    return any(b[:i] + b[i + 1:] == a for i in range(len(b)))


def hunspell(parole, dizionario):
    p = subprocess.run(["hunspell", "-i", "utf-8", "-d", dizionario, "-a"],
                       input="".join("^" + w + "\n" for w in parole), capture_output=True, text=True)
    out = {}
    for linea in p.stdout.splitlines():
        if linea[:1] in ("&", "#") and len(linea.split()) > 1:
            pezzi = linea.split(":", 1)
            out[linea.split()[1]] = [x.strip() for x in pezzi[1].split(",")] if len(pezzi) > 1 else []
    return out


def parole_sconosciute(righe, R):
    """Solo parole minuscole (i nomi propri non si controllano). Una parola va bene se la conosce l'italiano o l'inglese."""
    if not shutil.which("hunspell"):
        return []
    trovate = {}
    for n, r in enumerate(righe, 1):
        r2 = re.sub(r"https?://\S+|\S+@\S+", " ", r)
        for w in re.findall(r"[A-Za-zÀ-ÿĀ-ž\u1E00-\u1EFF’']+", r2):
            w = re.sub(r"^[A-Za-zà-ù]{1,5}[’']", "", w).strip("’'")  # dell’avvento → avvento
            if len(w) < 3 or not w[:1].islower() or w.lower() in R["buone"]:
                continue
            trovate.setdefault(w, (n, r))
    if not trovate:
        return []
    it = hunspell(trovate, "it_IT")
    en = hunspell(list(it), "en_US") if it and os.path.exists("/usr/share/hunspell/en_US.dic") else dict(it)
    out = []
    for w, sug in it.items():
        if w not in en:
            continue
        n, r = trovate.get(w, (0, ""))
        prob = next((x for x in sug if " " not in x and lev1(w.lower(), x.lower())), None)
        out.append((w, n, r, prob))
    return out


# ─────────────────────────── modo «sql» (prima) ───────────────────────────

DOLLARO = re.compile(r"\$([A-Za-z_]\w*)?\$")
NON_TESTO = {"do", "fn", "f", "body", "funzione", "function", "sql", "plpgsql", "corpo", "q"}


def estrai_da_sql(sql):
    """Testi tra $tag$...$tag$ (non i corpi delle funzioni) e stringhe 'tra apici' lunghe con frasi."""
    testi = []

    def scava(s):
        i = 0
        while True:
            m = DOLLARO.search(s, i)
            if not m:
                return
            tag = m.group(0)
            fine = s.find(tag, m.end())
            if fine < 0:
                return
            dentro = s[m.end():fine]
            nome = (m.group(1) or "").lower()
            if nome in NON_TESTO or DOLLARO.search(dentro) or re.search(r"(?im)^\s*(begin|declare|select|update|insert|return)\b", dentro):
                scava(dentro)
            elif len(dentro.strip()) >= 30:
                testi.append(dentro)
            i = fine + len(tag)

    senza_commenti = re.sub(r"(?m)--[^\n]*$", "", sql)
    scava(senza_commenti)
    for m in re.finditer(r"E?'((?:[^']|'')*)'", re.sub(r"\$([A-Za-z_]\w*)?\$.*?\$\1\$", "", senza_commenti, flags=re.S)):
        t = m.group(1).replace("''", "'")
        if len(t) >= 80 and len(t.split()) >= 10:
            testi.append(t.replace("\\n", "\n") if m.group(0).startswith("E") else t)
    return testi


def norm(t):
    t = t.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')
    return re.sub(r"\s+", " ", t).strip()


def confronta(gab, sql_testo):
    a, b = norm(gab).split(" "), norm(sql_testo).split(" ")
    diff = []
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op == "equal":
            continue
        prima, dopo = " ".join(a[i1:i2]), " ".join(b[j1:j2])
        ctx = " ".join(a[max(0, i1 - 4):i1])
        diff.append(f"…{ctx} [Gab: «{prima}»] → [SQL: «{dopo}»]")
    return diff


def modo_sql(file_sql, file_gab):
    R = regole()
    esito = 0
    for f in file_sql:
        sql = open(f, encoding="utf-8").read()
        visto = re.search(r"--\s*controllo-testi:\s*visto da Gab", sql, re.I)
        testi = estrai_da_sql(sql)
        print(f"── Controllo testi: {os.path.basename(f)} ({len(testi)} testi)")
        errori = 0
        for k, t in enumerate(testi, 1):
            for s in controlla_testo(t, R):
                errori += s["livello"] == "errore"
                dove = f"testo {k}, riga {s['riga']}" if s["riga"] else f"testo {k}"
                print(f"  {'ERRORE' if s['livello'] == 'errore' else 'guarda'} · {dove}: {s['msg']}" + (f"\n      «{s['testo']}»" if s["testo"] else ""))
        if file_gab:
            gab = open(file_gab, encoding="utf-8").read()
            vicino = max(testi, key=lambda t: difflib.SequenceMatcher(None, norm(gab), norm(t)).ratio(), default="")
            d = confronta(gab, vicino)
            print(f"  Confronto col testo di Gab: {len(d)} differenze" + (" (da mostrare a Gab)" if d else ""))
            for x in d:
                print("   ", x)
        if errori and visto:
            print(f"  {errori} errori, ma la SQL porta «controllo-testi: visto da Gab»: passa.")
        elif errori:
            print(f"  TESTI FERMI: {errori} errori. Correggi i refusi di tastiera, o mostra l'elenco a Gab e, col suo ok, aggiungi la riga «-- controllo-testi: visto da Gab GG/MM».")
            esito = 1
        else:
            print("  Testi: nessun errore.")
    return esito


# ─────────────────────────── modo «online» (dopo) ───────────────────────────

def chiave_pubblica(sito):
    p = os.path.join(sito, "communitas-aeterna-prova/comune/fm-statistiche.js")
    m = re.search(r"sb_publishable_[A-Za-z0-9_-]+", open(p, encoding="utf-8").read())
    return m.group(0)


def rpc(nome, corpo, chiave):
    req = urllib.request.Request(f"{DB}/rest/v1/rpc/{nome}", data=json.dumps(corpo).encode(), method="POST",
                                 headers={"apikey": chiave, "Authorization": "Bearer " + chiave, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def stato_http(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (controllo testi FelicitasMundi)"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.status
    except urllib.error.HTTPError as e:
        return e.code
    except Exception:
        return None


def modo_online(file_stato, sito):
    R = regole()
    chiave = chiave_pubblica(sito)
    adesso = datetime.now(timezone.utc)
    oggi = adesso.astimezone(ROMA).date()
    problemi = {}  # chiave unica → testo per Gab

    def p(k, msg):
        problemi[k] = msg

    try:
        articoli = rpc("fm_giornale_articoli_pubblici", {"p_limite": 80}, chiave)
    except Exception as e:
        print(f"::warning::Il database non ha dato gli articoli ({e})")
        articoli = []
    recenti = [a for a in articoli if a.get("momento") and
               adesso - datetime.fromisoformat(a["momento"].replace("Z", "+00:00")) < timedelta(days=3)]
    print(f"Articoli pubblici: {len(articoli)}, degli ultimi 3 giorni: {len(recenti)}")
    for a in recenti:
        tit = (a.get("titolo") or "").strip() or "(senza titolo)"
        quando = datetime.fromisoformat(a["momento"].replace("Z", "+00:00"))
        for s in controlla_testo(a.get("contenuto") or "", R, tit):
            if s["livello"] == "errore":
                p(f"{a['id']}|{s['msg']}|{s['testo']}", f"«{tit}»: {s['msg']}" + (f" — «{s['testo']}»" if s["testo"] else ""))
        # dalla SQL 367 la firma sta nella colonna «autore», fuori dal testo
        if "autore" in a and not (a.get("autore") or "").strip():
            p(f"{a['id']}|autore", f"«{tit}»: manca l'autore")
        # la pagina del tasto «Condividi» esiste? (si rigenera ogni mezz'ora: si guarda dopo 45 minuti)
        if adesso - quando > timedelta(minutes=45):
            c = stato_http(f"{SITO}/giornale/{a['id']}.html")
            if c != 200:
                p(f"{a['id']}|condividi", f"«{tit}»: il link «Condividi» non si apre ({c}) — {SITO}/giornale/{a['id']}.html")
        # link dentro l'articolo
        links = set(re.findall(r"https?://[^\s<>\"»)]+", (a.get("contenuto") or "") + " " + (a.get("link") or "")))
        for u in sorted(links):
            u = u.rstrip(".,;:")
            c = stato_http(u)
            if c in (404, 410) or (c and c >= 500):
                p(f"{a['id']}|link|{u}", f"«{tit}»: link che non si apre ({c}) — {u}")
    # articoli in cima al Giornale
    try:
        cima = rpc("fm_giornale_in_evidenza", {}, chiave)
    except Exception as e:
        print(f"::warning::Il database non ha detto cosa c'è in cima ({e})")
        cima = []
    if len(cima) > 1:
        p("cima|troppi|" + ",".join(sorted(x["id"] for x in cima)),
          "In cima al Giornale ci sono " + str(len(cima)) + " articoli insieme: " + ", ".join("«" + (x.get("titolo") or "") + "»" for x in cima))
    for x in cima:
        al = x.get("al")
        if al and datetime.fromisoformat(al).date() < oggi:
            p(f"cima|scaduto|{x['id']}", f"«{x.get('titolo')}» è ancora in cima al Giornale ma doveva restarci fino al {al}")
    # link Stripe di prova nelle pagine del sito
    for radice, _, files in os.walk(sito):
        if "/.git" in radice or "/.github" in radice:
            continue
        for nf in files:
            if nf.endswith((".html", ".js")):
                pf = os.path.join(radice, nf)
                try:
                    t = open(pf, encoding="utf-8", errors="ignore").read()
                except OSError:
                    continue
                if re.search(r"buy\.stripe\.com/test_", t):
                    rel = os.path.relpath(pf, sito)
                    p(f"stripe|{rel}", f"Link Stripe DI PROVA nella pagina {rel}")
    # già segnalati?
    vecchi = set()
    if file_stato and os.path.exists(file_stato):
        vecchi = set(json.load(open(file_stato, encoding="utf-8")))
    nuovi = {k: v for k, v in problemi.items() if k not in vecchi}
    if file_stato:
        os.makedirs(os.path.dirname(os.path.abspath(file_stato)), exist_ok=True)
        json.dump(sorted(problemi), open(file_stato, "w", encoding="utf-8"))
    righe = ["## Controllo testi del Giornale", ""]
    if nuovi:
        righe += ["**Da guardare (nuovi):**", ""] + [f"- {v}" for v in nuovi.values()] + [""]
    gia = [v for k, v in problemi.items() if k not in nuovi]
    if gia:
        righe += ["Già segnalati prima, ancora aperti:", ""] + [f"- {v}" for v in gia] + [""]
    if not problemi:
        righe.append("Tutto a posto.")
    testo = "\n".join(righe)
    print(testo)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8").write(testo + "\n")
    for v in nuovi.values():
        print(f"::error::{v}")
    return 1 if nuovi else 0


def main():
    a = sys.argv[1:]
    if not a or a[0] not in ("sql", "online"):
        sys.exit(__doc__)
    def opz(nome):
        if nome in a:
            i = a.index(nome)
            v = a[i + 1]
            del a[i:i + 2]
            return v
        return None
    if a[0] == "sql":
        gab = opz("--gab")
        sys.exit(modo_sql(a[1:], gab))
    stato = opz("--stato")
    sito = opz("--sito") or os.path.abspath(os.path.join(QUI, "..", ".."))
    sys.exit(modo_online(stato, sito))


if __name__ == "__main__":
    main()
