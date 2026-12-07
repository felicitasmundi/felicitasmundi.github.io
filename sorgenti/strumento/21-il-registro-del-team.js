/* ═══ IL REGISTRO DEL TEAM · SQL 90 ═══
   Schema approvato da Gab il 20/10 alle 14:37 (cervello-felicitas/output/registro-del-team.html).
   20 ott 10:52, Gab: «Oggi dovrebbe essere il contesto dove tu segni gli appuntamenti e le cose che stanno succedendo oggi.»
   20 ott 13:40: «manca proprio questo registro unico del team […] E la banca dei compiti con lo Stato, quello è importantissimo.»
   20 ott 21:55: «tutto quello che abbiamo detto e che è scritto nel giornale della sera deve essere attivato adesso»
   Una tavola sola (registro): si scrive in Oggi, si muove nel banco dei compiti (Obiettivi), resta nel Cervello per voce.
   Senza l'SQL 90 queste parti non compaiono. */
var REG_TIPI=[["da_fare","da fare"],["chiamata","chiamata"],["incontro","incontro"],["fatto","fatto"],["decisione","decisione"],["idea","idea"]];
var REG_TIPO={richiesta:"prenotazione"};REG_TIPI.forEach(function(x){REG_TIPO[x[0]]=x[1];});

var REG_STATO={aperto:"aperto",preso:"preso",fatto:"fatto",annullato:"annullato"};
var REG_STATO_C={aperto:"s-in_coda",preso:"s-in_avanzamento",fatto:"s-sviluppato",annullato:"s-in_coda"};



var reg={guardo:"tutto",tipo:"da_fare",cerchi:null,cosaFa:null,manca:false};



function regTuttiRuoli(){var l=[];Object.keys(RUOLI).forEach(function(f){RUOLI[f].forEach(function(r){l.push([f,r[0],FUNZIONI[f]+" · "+r[1]]);});});return l;}
function regNomeRuolo(r){var x=regTuttiRuoli().filter(function(y){return y[1]===r;})[0];return x?x[2]:r;}

/* i tasti dello stato: chi può fare cosa lo decide il database; qui si mostrano solo quelli sensati */





/* Oggi: «Stai guardando», «Aggiungi un'informazione», le cose di oggi e quelle aperte per me o per il mio ruolo */


