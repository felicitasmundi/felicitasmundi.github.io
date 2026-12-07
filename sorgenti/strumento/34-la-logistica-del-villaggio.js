/* ═══ LA LOGISTICA DEL VILLAGGIO ═══
   20 ott 12:16, Gab: «io non posso vendere fuori qualcosa che non faccio dentro […] cosa stiamo proponendo fuori lo dobbiamo avere dentro, al massimo del livello» · 12:21 «Ok».
   20 ott 07:11, Gab: il Cervello è il gestionale: «chi c'è, chi sta facendo cosa, quanti sono i prodotti in uscita, quanti sono i prodotti in entrata, chi è stato pagato».
   Solo SQL già lanciati: 74 (merce_lotti, logistica_compiti, fm_compito_*, fm_giacenze, fm_rendiconto) e 75 (fm_luoghi_del_villaggio).
   Chi vede cosa lo decidono le regole del 74: ognuno i compiti del suo ruolo, chi coordina tutto; il rendiconto a chi coordina, all'Emporio e ai Produttori. */




function lgNum(n){n=+n||0;return (Math.round(n*1000)/1000).toLocaleString("it-IT");}
function lgEuro(n){return (+n||0).toLocaleString("it-IT",{style:"currency",currency:"EUR"});}

