#!/usr/bin/env python3
"""I cinque simboli del menu, disegnati sui 13 cerchi (29/12/2026, Gab: «a me piace coi cerchi tutti», «pubblica»).
Un posto solo per il disegno: qui. Lo script lo scrive in tutte le pagine che hanno il menu.
Uso, dalla cartella principale:
  python3 strumenti/simboli_menu.py
  python3 .github/controlli/pezzi.py assembla
  python3 strumenti/genera_festival_intervista.py .
Solidi visti lungo un asse di simmetria a tre: Lunario ottaedro (aria), Abitare cubo (terra),
Espandi tetraedro (fuoco), Emporio icosaedro (acqua), Coscienza dodecaedro (etere)."""
import os, re, sys

CERCHI = "M9.66 12a2.34 2.34 0 1 0 4.68 0a2.34 2.34 0 1 0 -4.68 0M9.66 7.32a2.34 2.34 0 1 0 4.68 0a2.34 2.34 0 1 0 -4.68 0M13.71 9.66a2.34 2.34 0 1 0 4.68 0a2.34 2.34 0 1 0 -4.68 0M13.71 14.34a2.34 2.34 0 1 0 4.68 0a2.34 2.34 0 1 0 -4.68 0M9.66 16.68a2.34 2.34 0 1 0 4.68 0a2.34 2.34 0 1 0 -4.68 0M5.61 14.34a2.34 2.34 0 1 0 4.68 0a2.34 2.34 0 1 0 -4.68 0M5.61 9.66a2.34 2.34 0 1 0 4.68 0a2.34 2.34 0 1 0 -4.68 0M9.66 2.64a2.34 2.34 0 1 0 4.68 0a2.34 2.34 0 1 0 -4.68 0M17.77 7.32a2.34 2.34 0 1 0 4.68 0a2.34 2.34 0 1 0 -4.68 0M17.77 16.68a2.34 2.34 0 1 0 4.68 0a2.34 2.34 0 1 0 -4.68 0M9.66 21.36a2.34 2.34 0 1 0 4.68 0a2.34 2.34 0 1 0 -4.68 0M1.55 16.68a2.34 2.34 0 1 0 4.68 0a2.34 2.34 0 1 0 -4.68 0M1.55 7.32a2.34 2.34 0 1 0 4.68 0a2.34 2.34 0 1 0 -4.68 0"
# nome del tasto: (bordo, linee interne)
SOLIDI = {
    "Lunario": ("M12 2.64L20.11 7.32M20.11 7.32L20.11 16.68M20.11 16.68L12 21.36M12 21.36L3.89 16.68M3.89 16.68L3.89 7.32M3.89 7.32L12 2.64",
        "M12 2.64L20.11 16.68M20.11 16.68L3.89 16.68M3.89 16.68L12 2.64"),
    "Abitare": ("M12 2.64L20.11 7.32M20.11 7.32L20.11 16.68M20.11 16.68L12 21.36M12 21.36L3.89 16.68M3.89 16.68L3.89 7.32M3.89 7.32L12 2.64",
        "M12 12L20.11 7.32M12 12L12 21.36M12 12L3.89 7.32"),
    "Espandi": ("M12 2.64L20.11 16.68M20.11 16.68L3.89 16.68M3.89 16.68L12 2.64",
        "M12 12L12 2.64M12 12L20.11 16.68M12 12L3.89 16.68"),
    "Emporio": ("M3.89 16.68L3.89 7.32M3.89 16.68L12 21.36M20.11 16.68L20.11 7.32M20.11 16.68L12 21.36M12 2.64L20.11 7.32M12 2.64L3.89 7.32",
        "M17.01 9.11L12 17.78M6.99 9.11L12 17.78M6.99 9.11L17.01 9.11M20.11 7.32L17.01 9.11M3.89 7.32L6.99 9.11M12 21.36L12 17.78M3.89 16.68L12 17.78M3.89 16.68L6.99 9.11M20.11 16.68L12 17.78M20.11 16.68L17.01 9.11M12 2.64L17.01 9.11M12 2.64L6.99 9.11"),
    "Coscienza": ("M6.27 19.4L8.46 20.66M6.27 19.4L2.73 13.26M21.27 13.26L21.27 10.74M21.27 13.26L17.73 19.4M8.46 3.34L6.27 4.6M8.46 3.34L15.54 3.34M17.73 4.6L21.27 10.74M17.73 4.6L15.54 3.34M2.73 10.74L6.27 4.6M2.73 10.74L2.73 13.26M15.54 20.66L8.46 20.66M15.54 20.66L17.73 19.4",
        "M12 5.38L12 12M12 5.38L6.27 4.6M6.27 15.31L12 12M6.27 15.31L8.46 20.66M17.73 15.31L12 12M17.73 15.31L21.27 10.74M17.73 4.6L12 5.38M2.73 10.74L6.27 15.31M15.54 20.66L17.73 15.31"),
}
PAGINE = ["sorgenti/strumento/05-pagina.html", "communitas-aeterna-prova/emporio.html",
          "communitas-aeterna-prova/diretta.html", "communitas-aeterna-prova/comune/fm-riga.js"]


def svg(nome):
    bordo, dentro = SOLIDI[nome]
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" '
            'stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">'
            '<path class="cerchi" stroke-width=".5" opacity=".6" d="%s"/><path stroke-width="1.3" d="%s"/>'
            '<path stroke-width="1" d="%s"/></svg>' % (CERCHI, bordo, dentro))


for pagina in PAGINE:
    testo = open(pagina, encoding="utf-8").read()
    fatti = 0
    for nome in SOLIDI:
        testo, n = re.subn(r"<svg(?:(?!<svg|</svg>).)*</svg>(</(?:span|i)>%s</(?:a|button)>)" % nome,
                           lambda m: svg(nome) + m.group(1), testo, flags=re.S)
        fatti += n
    if not fatti:
        sys.exit("nessun simbolo trovato in " + pagina)
    open(pagina, "w", encoding="utf-8").write(testo)
    print(pagina, fatti)
