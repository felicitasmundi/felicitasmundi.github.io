#!/usr/bin/env python3
"""Librerie dell'app (comune/lib/<nome>-<versione>.js): per ognuna guarda su npm se c'è una versione nuova
e chiede a OSV (banca dati pubblica delle falle note) se la versione in uso ne ha. Sicurezza punto 7, Gab 17/12 «procedi».
Esce con 1 se una versione in uso ha falle note: GitHub manda la mail «Run failed». Le versioni nuove senza falle si elencano e basta."""
import json, os, re, sys, urllib.request
NPM = {'supabase-js': '@supabase/supabase-js', 'livekit-client': 'livekit-client', 'jsqr': 'jsqr', 'lamejs': 'lamejs'}
CARTELLE = ['communitas-aeterna-prova/comune/lib', 'communitas-aeterna/comune/lib']
def chiedi(url, dati=None):
    r = urllib.request.Request(url, data=json.dumps(dati).encode() if dati else None, headers={'content-type': 'application/json'})
    with urllib.request.urlopen(r, timeout=20) as f:
        return json.load(f)
righe, falle = [], 0
viste = set()
for c in CARTELLE:
    if not os.path.isdir(c):
        continue
    for f in sorted(os.listdir(c)):
        m = re.match(r'(.+)-(\d+\.\d+\.\d+)\.js$', f)
        if not m or m.group(1) not in NPM or (m.group(1), m.group(2)) in viste:
            continue
        viste.add((m.group(1), m.group(2)))
        pac, ver = NPM[m.group(1)], m.group(2)
        try:
            ultima = chiedi('https://registry.npmjs.org/' + pac.replace('/', '%2f') + '/latest')['version']
        except Exception as e:
            ultima = '?'
        try:
            v = chiedi('https://api.osv.dev/v1/query', {'package': {'name': pac, 'ecosystem': 'npm'}, 'version': ver}).get('vulns', [])
        except Exception:
            v = None
        if v:
            falle += 1
        stato = 'FALLE NOTE: ' + ', '.join(x['id'] for x in v) if v else ('falle: non si sa (OSV non risponde)' if v is None else 'nessuna falla nota')
        righe.append('%s %s · ultima %s · %s' % (pac, ver, ultima, stato) + (' · DA AGGIORNARE' if ultima not in ('?', ver) else ''))
print('\n'.join(righe))
s = os.environ.get('GITHUB_STEP_SUMMARY')
if s:
    open(s, 'a').write('## Librerie dell\'app\n\n' + '\n'.join('- ' + r for r in righe) + '\n')
sys.exit(1 if falle else 0)
