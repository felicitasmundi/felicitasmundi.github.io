# Collaudo dei percorsi

Gira da solo, nessuno deve lanciarlo:

- **prima di ogni uscita** (dentro «Pubblica il sito»): prova la versione che sta per uscire. Se un percorso si rompe, il sito NON si pubblica e arriva la mail «Run failed»;
- **su ogni pull request**: stessa prova. Prima di chiedere «pubblica» a Gab, il collaudo della PR deve essere verde;
- **ogni 2 ore** sulla versione online (si rompe anche senza uscite: database, Stripe, articoli nuovi).

Cosa prova: quattro viste (ospite vero; karma yoga, ruolo e nucleo **simulati**, con avvio lento di 1,5 s), tre larghezze (telefono 390, tablet 820, computer 1366). I 5 tasti; l'articolo aperto da link e poi il tasto Giornale; le pagine di `pagine.txt`; i tasti Acquista dell'Emporio (ogni pagamento deve chiedere indirizzo e spedizione).

Ferma l'uscita: errori di programma, letture rifiutate dal database (400), un tasto coperto o una parte che si apre vuota, il menu senza 5 tasti, un articolo da link che non si apre da solo o resta aperto nel Giornale, immagini ritagliate nel Giornale e negli articoli, un Acquista senza spedizione. Sulle pagine segnate «rifatta» in `pagine.txt` fermano anche copertina del link, Condividi in alto, 5 tasti e immagini intere; sulle altre sono avvisi.

Non scrive mai nel database (le scritture si bloccano dentro la prova) e non paga nulla.

Le foto dell'archivio (Supabase) si scaricano **una volta sola**: la prima volta la foto vera finisce nella cartella `.foto`, che GitHub conserva tra un collaudo e l'altro; dopo, il browser riceve quella copia e i controlli sulle immagini restano gli stessi. Una copia vale un giorno: una foto tolta o rotta nell'archivio si vede entro un giorno. In fondo all'esito c'è la riga «Archivio delle foto» con quante sono arrivate dalla copia e quante sono state scaricate. Dal container: `FM_FOTO=<cartella>` per tenere la copia dove vuoi. (26/12: prima ogni giro le riscaricava da capo e il traffico di Supabase è andato a 54 GB su 5.)

## Quando tocca a un thread

- **Hai rifatto una pagina nella veste nuova?** Aggiungi `rifatta` accanto alla sua riga in `pagine.txt` (o aggiungi la riga).
- **Hai sistemato un problema già noto?** Togli la sua riga da `noti.txt`, così torna a fermare le uscite.
- **Un problema vero che non puoi sistemare subito?** Mai aggiungerlo a `noti.txt` per far passare un'uscita senza dirlo a Gab.
- Schermate di ogni giro: nella pagina del lavoro su GitHub, allegati «schermate-<vista>».

Provarlo dal container: `cd .github/collaudo && npm install && CHROME=<chrome> node collaudo.mjs --vista ospite [--sito <cartella del sito>]`.
