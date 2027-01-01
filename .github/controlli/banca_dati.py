"""Le letture dal database per chi prepara le pagine del sito (giornale.py, radio.py, voci.py).

Se il database non risponde si riprova; se continua a non rispondere il programma si ferma con errore.
Cosi' la pubblicazione non parte e online resta il sito di prima, con tutte le sue pagine.
Variabili: FM_SUPABASE_URL, FM_SUPABASE_CHIAVE (la chiave pubblica che usa gia' l'app).
"""
import json, os, sys, time, urllib.error, urllib.request

ATTESE = (3, 15)  # secondi prima del secondo e del terzo tentativo


def fermati(perche):
    sys.exit(f"::error::{perche} La pubblicazione si ferma: online resta il sito di prima.")


def chiedi(percorso, corpo=None, serve=True):
    """La risposta del database. serve=False: un rifiuto (4xx) di questa lettura non ferma il sito, torna None."""
    url = os.environ.get("FM_SUPABASE_URL", "").rstrip("/")
    chiave = os.environ.get("FM_SUPABASE_CHIAVE", "")
    if not url or not chiave:
        fermati("Manca l'indirizzo o la chiave pubblica del database.")
    nome = percorso.split("?")[0]
    for attesa in ATTESE + (None,):
        req = urllib.request.Request(
            url + percorso, data=json.dumps(corpo).encode() if corpo is not None else None,
            headers={"apikey": chiave, "Authorization": "Bearer " + chiave, "Content-Type": "application/json"},
            method="POST" if corpo is not None else "GET")
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code < 500 and e.code not in (408, 429):
                if serve:
                    fermati(f"Il database ha rifiutato {nome} ({e.code}).")
                print(f"::warning::{nome}: il database risponde {e.code}, la pagina esce senza questa parte.")
                return None
            errore = e
        except (OSError, ValueError) as e:  # rete, tempo scaduto, risposta a meta'
            errore = e
        if attesa is None:
            fermati(f"Il database non risponde a {nome} ({errore}).")
        print(f"{nome}: {errore}. Riprovo fra {attesa} secondi.")
        time.sleep(attesa)
