/* ═══ LO SPAZIO DEL GRUPPO · SQL 92 ═══
   20 ott 12:27, Gab: «Per me un gruppo può avere un area diretta dove può usare la chat / Quindi quella diventa la situazione di utilizzo dello strumento»
   12:31: «nulla toglie al registro di essere proprio il contesto diretta e chat» · 14:34: il nome «La facciamo scegliere al gruppo in base alla tematica».
   23:45: «si» a costruirlo adesso. La chat resta chat: un messaggio diventa riga del registro solo quando qualcuno lo segna.
   La diretta resta del thread delle dirette (diretta-bozza.html, comune/fm-diretta.js): qui c'è solo il passaggio verso la diretta in onda.
   Senza l'SQL 92 lo spazio non compare. */
var spazio={sub:null,timer:null,id:null};
function spazioFerma(){
  try{if(spazio.sub&&db.removeChannel)db.removeChannel(spazio.sub);}catch(e){}
  if(spazio.timer)clearInterval(spazio.timer);
  spazio.sub=null;spazio.timer=null;spazio.id=null;
}


