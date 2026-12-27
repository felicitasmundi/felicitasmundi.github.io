/* ═══ GLOSSARIO · un solo elenco di termini per tutta la piattaforma · 27/12/2026 · SQL 460 ═══
   Gab 27/12: «un termine in un articolo porti alla sua spiegazione presa da un libro».
   Un elenco solo (integrator_indice › termini, letto con fm_glossario) al posto di tre: le parole del Lunario, l'Indice analitico
   e l'elenco a mano dell'anteprima. La definizione non si scrive: è la risposta del libro che sta già nel Cervello (una card).
   Se nessun libro del Cervello spiega il termine: una citazione breve da un'altra fonte (altri libri, Treccani, PubMed, enti ufficiali),
   salvata nel database con autore, fonte, collegamento, licenza e giorno di lettura. Mai Wikipedia, giornali, siti generici.
   Due parti:
   1. chi legge: i termini si toccano dove c'è un testo (articoli, voci, argomenti, schede) e aprono la risposta sotto il capoverso;
   2. chi lavora: Integrator › Gestionale › Indice › «Glossario», in tabella con lo stampo unico (tbDisegna, 38n).
   Per far toccare i termini in una pagina nuova basta mettere data-glo-testo sul contenitore del testo. */
var GLO={lista:null,card:{},libri:{},re:null,per:{},carico:null,aperta:null,cosa:null,gr:{},q:"",trovati:null};
var GLO_DOVE=".gz-t,#cl-righe p,.ar-testi p,.ar-desc,.io-corpo .abx-t,.pd-bio p,[data-glo-testo] p,p[data-glo-testo]";
function gloForme(t){return [t.termine].concat(t.varianti||[]).map(function(x){return String(x||"").trim();}).filter(Boolean);}
/* un termine si tocca se chi legge può aprire qualcosa: la risposta del libro (card che può leggere) oppure un link */
function gloHa(t){return !!((t.riga_id&&GLO.card[t.riga_id])||(t.citazione&&t.fonte_nome));}
function gloApre(t){return gloHa(t)||!!t.link;}
function gloCarica(){
  if(GLO.carico)return GLO.carico;
  if(!db){GLO.lista=[];return Promise.resolve();}
  var dati=function(r){return (r&&!r.error&&r.data)||[];},no=function(){return [];};
  GLO.carico=db.rpc("fm_glossario").then(function(r){GLO.senza=!!(r&&r.error);return dati(r);},function(){GLO.senza=true;return [];}).then(function(l){
    GLO.lista=l;var ids=l.map(function(t){return t.riga_id;}).filter(function(x,i,a){return x&&a.indexOf(x)===i;});
    if(!ids.length)return;
    return db.from("cervello_righe").select("id,testo,capitolo_id").in("id",ids).then(dati,no).then(function(c){
      c.forEach(function(x){GLO.card[x.id]=x;});
      var cap=c.map(function(x){return x.capitolo_id;}).filter(function(x,i,a){return x&&a.indexOf(x)===i;});
      if(!cap.length)return;
      return db.from("cervello_capitoli").select("id,titolo,descrizione").in("id",cap).then(dati,no).then(function(v){v.forEach(function(x){GLO.libri[x.id]=x;});});});
  }).then(function(){gloPrepara();gloSegna(document);},function(){GLO.lista=GLO.lista||[];});
  return GLO.carico;
}
function gloRicarica(){GLO.carico=null;GLO.lista=null;GLO.card={};GLO.libri={};return gloCarica();}
/* una sola ricerca per tutte le forme, le più lunghe per prime («oli essenziali» prima di «oli») */
function gloPrepara(){
  GLO.per={};var f=[];
  (GLO.lista||[]).forEach(function(t){if(!gloApre(t)||(!t.confermato&&!gloLavora()))return;gloForme(t).forEach(function(x){var k=x.toLowerCase();if(!GLO.per[k]){GLO.per[k]=t;f.push(x);}});});
  f.sort(function(a,b){return b.length-a.length;});
  GLO.re=f.length?new RegExp("(^|[^\\p{L}\\p{N}])("+f.map(function(x){return x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");}).join("|")+")(?![\\p{L}\\p{N}])","giu"):null;
}
function gloLavora(){return typeof intScrive==="function"&&intScrive();}
/* segna i termini nei testi: la prima volta che compaiono in ogni testo (articolo, voce, argomento) */
function gloSegna(radice){
  if(!GLO.re||!radice||!radice.querySelectorAll)return;
  var l=[];if(radice.matches&&radice.matches(GLO_DOVE))l.push(radice);radice.querySelectorAll(GLO_DOVE).forEach(function(e){l.push(e);});
  l.forEach(function(e){
    if(e.getAttribute("data-glo")==="1"||e.closest(".glo-box,.ar-mod,[contenteditable]"))return;e.setAttribute("data-glo","1");
    var amb=e.closest("[data-glo-ambito],article,#cl-righe,.ar-testi,.io-corpo")||e.parentNode||e;amb.gloUsate=amb.gloUsate||{};
    var w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT,null),nodi=[],n;
    while((n=w.nextNode())){if(!n.parentNode.closest("a,button,input,textarea,select,.glo-p"))nodi.push(n);}
    nodi.forEach(function(nodo){
      var s=nodo.nodeValue,fr=null,da=0,m;GLO.re.lastIndex=0;
      while((m=GLO.re.exec(s))){
        var t=GLO.per[m[2].toLowerCase()];if(!t||amb.gloUsate[t.id]){continue;}amb.gloUsate[t.id]=1;
        fr=fr||document.createDocumentFragment();var i=m.index+m[1].length;
        fr.appendChild(document.createTextNode(s.slice(da,i)));
        var b;if(gloHa(t)){b=document.createElement("button");b.type="button";b.className="glo-p";b.setAttribute("data-glo-t",t.id);b.setAttribute("aria-expanded","false");}
        else{b=document.createElement("a");b.className="glo-p glo-l";b.href=t.link;if(/^https?:/.test(t.link)){b.target="_blank";b.rel="noopener";}}
        b.textContent=m[2];fr.appendChild(b);da=i+m[2].length;}
      if(fr){fr.appendChild(document.createTextNode(s.slice(da)));nodo.parentNode.replaceChild(fr,nodo);}});});
}
/* la risposta: prima riga della card = la domanda, il resto = la risposta; sotto, il libro da cui viene */
function gloRisposta(t,tutta){
  var c=GLO.card[t.riga_id];if(!c)return gloCitazione(t);var pr=String(c.testo||"").split(/\n\s*\n/).map(function(x){return x.trim();}).filter(Boolean),dom=pr.shift()||t.termine,lb=GLO.libri[c.capitolo_id];
  var lungo=pr.join(" ").length>700&&!tutta;if(lungo){var tot=0;pr=pr.filter(function(x){tot+=x.length;return tot<=700||tot===x.length;});}
  return '<p class="glo-dom">'+esc(dom)+'</p>'+pr.map(function(x){return '<p class="glo-ris">'+esc(x)+'</p>';}).join("")+
    (lungo?'<button type="button" class="glo-b" data-glo-tutta="'+esc(t.id)+'">Leggi tutta la risposta</button>':'')+
    (lb?'<p class="glo-fonte">Dal libro <b>'+esc(lb.titolo)+'</b></p><a class="glo-b" href="strumento.html?voce='+encodeURIComponent(lb.id)+'">Apri il libro ›</a>':'');
}
/* la citazione da una fonte esterna: frase breve tra virgolette, poi chi l'ha scritta, dove, e il tasto per continuare a leggere lì */
function gloCitazione(t){
  if(!t.citazione||!t.fonte_nome)return "";var q=String(t.citazione).trim().replace(/^[«"“]+|[»"”]+$/g,""),d=t.fonte_letta_il?new Date(t.fonte_letta_il+"T12:00:00").toLocaleDateString("it-IT",{day:"numeric",month:"long",year:"numeric"}):"";
  return '<blockquote class="glo-ris glo-cit">«'+esc(q)+'»</blockquote><p class="glo-fonte">'+(GLO_TIPI[t.fonte_tipo]?GLO_TIPI[t.fonte_tipo][0]:"Fonte")+': <b>'+esc(t.fonte_nome)+'</b>'+(t.fonte_autore?', '+esc(t.fonte_autore):'')+(d?' · letta il '+esc(d):'')+'</p>'+
    (t.fonte_link?'<a class="glo-b" href="'+esc(t.fonte_link)+'" target="_blank" rel="noopener">Continua a leggere nella fonte ›</a>':'');
}
function gloChiudi(){var b=document.querySelector(".glo-box");if(b)b.remove();document.querySelectorAll('.glo-p[aria-expanded="true"]').forEach(function(x){x.setAttribute("aria-expanded","false");});}
function gloApri(btn){
  var t=(GLO.lista||[]).filter(function(x){return x.id===btn.getAttribute("data-glo-t");})[0],era=btn.getAttribute("aria-expanded")==="true";gloChiudi();if(!t||era)return;
  var blocco=btn.closest("p,li,blockquote")||btn,box=document.createElement("div");box.className="glo-box";box.setAttribute("role","note");box.setAttribute("data-glo","1");
  box.innerHTML='<div class="glo-testa"><b>'+esc(btn.textContent||t.termine)+'</b><button type="button" class="glo-x" aria-label="Chiudi">×</button></div><div class="glo-dentro">'+gloRisposta(t)+'</div>';
  blocco.insertAdjacentElement("afterend",box);btn.setAttribute("aria-expanded","true");
  box.querySelector(".glo-x").onclick=gloChiudi;
  var r=box.getBoundingClientRect();if(r.bottom>window.innerHeight)box.scrollIntoView({block:"nearest",behavior:"smooth"});
}
document.addEventListener("click",function(ev){
  var p=ev.target.closest&&ev.target.closest("button.glo-p");if(p){ev.preventDefault();ev.stopPropagation();gloApri(p);return;}
  var tu=ev.target.closest&&ev.target.closest("[data-glo-tutta]");
  if(tu){var t=(GLO.lista||[]).filter(function(x){return x.id===tu.getAttribute("data-glo-tutta");})[0],d=tu.closest(".glo-dentro");if(t&&d)d.innerHTML=gloRisposta(t,true);return;}
  var a=ev.target.closest&&ev.target.closest("[data-glo-apri]");if(a)gloTabella();
},true);
/* i testi arrivano dopo, a pezzi: ogni volta che la pagina cambia si guardano solo i pezzi nuovi */
(function(){var coda=null;
  var oss=new MutationObserver(function(ml){if(!GLO.re)return;if(coda)return;coda=setTimeout(function(){coda=null;gloSegna(document);},120);});
  var via=function(){oss.observe(document.body,{childList:true,subtree:true});
    /* prima il contenuto: il glossario si legge dopo che la pagina ha mostrato ciò che è stato chiesto */
    setTimeout(gloCarica,1500);};
  if(document.body)via();else document.addEventListener("DOMContentLoaded",via);
})();

/* ── la tabella del Glossario, per chi lavora ── */
/* la tessera compare solo se il glossario risponde (prima della SQL 460 non c'è) */
function gloCard(){if(typeof intPuo!=="function"||!intPuo())return '';
  gloCarica().then(function(){var e=$("#int-ge-glo");if(e&&!GLO.senza)e.outerHTML='<button type="button" class="abx-cd" data-glo-apri="1" style="--k:var(--fm-etere)"><span class="abx-su"><span class="abx-fr" aria-hidden="true">›</span></span><b>Glossario</b></button>';});
  return '<span id="int-ge-glo" hidden></span>';}
var GLO_TIPI={libro:["Libro","un libro"],enciclopedia:["Enciclopedia","un'enciclopedia"],studio:["Studio","uno studio"],ente:["Ente ufficiale","un ente ufficiale"],testimonianza:["Testimonianza","una testimonianza"]};
function gloStato(t){
  if(t.riga_id)return t.confermato?["Dal libro","ok","libro"]:["Da confermare","att","conf"];
  if(t.citazione&&t.fonte_nome)return t.confermato?[GLO_TIPI[t.fonte_tipo]?"Da "+GLO_TIPI[t.fonte_tipo][1]:"Da una fonte","ok","libro"]:["Da confermare","att","conf"];
  if(t.link)return ["Apre un link","ok","altri"];
  if(t.spiega)return ["Nota a mano","att","altri"];
  return ["Senza spiegazione","no","senza"];
}
function gloLibro(t){var c=GLO.card[t.riga_id],lb=c&&GLO.libri[c.capitolo_id];return lb?lb.titolo:(t.citazione&&t.fonte_nome?t.fonte_nome:"");}
function gloTabella(){
  abxFoglio("Glossario",'<div id="glo" class="arg glo-tab"><div class="io-cerca"><input type="search" class="int-cerca" id="glo-q" placeholder="Cerca un termine"></div>'+
    (gloLavora()?'<div class="glo-nuovo"><input type="text" id="glo-n" maxlength="160" placeholder="Termine nuovo" aria-label="Termine nuovo"><button type="button" class="tp-b" id="glo-n-ok">Aggiungi</button></div>':'')+
    '<p class="tp-es" id="glo-es" aria-live="polite"></p><div id="glo-t"><p class="nota">Un momento…</p></div></div>',"etere");
  GLO.aperta=null;GLO.cosa=null;GLO.q="";
  var q=$("#glo-q");q.oninput=function(){GLO.q=q.value.trim().toLowerCase();gloDisegna();};
  var n=$("#glo-n");if(n){var agg=function(){var v=n.value.trim();if(!v)return;gloEs("");
      db.from("integrator_indice").insert({tipo:"termini",termine:v,origine:"indice"}).then(function(r){
        if(r&&r.error){gloEs(r.error.code==="23505"?"C'è già.":errore(r.error));return;}n.value="";gloRicarica().then(gloDisegna);},function(e){gloEs(errore(e));});};
    $("#glo-n-ok").onclick=agg;n.onkeydown=function(ev){if(ev.key==="Enter"){ev.preventDefault();agg();}};}
  gloRicarica().then(gloDisegna);
}
function gloEs(t){var e=$("#glo-es");if(e)e.textContent=t||"";}
function gloDisegna(){
  var b=$("#glo-t");if(!b)return;
  var ord=[["conf","Da confermare"],["senza","Senza spiegazione"],["libro","Con la spiegazione"],["altri","Altri termini"]];
  var l=(GLO.lista||[]).filter(function(t){return !GLO.q||(gloForme(t).join(" ")+" "+gloLibro(t)).toLowerCase().indexOf(GLO.q)>=0;});
  tbDisegna(b,{colonne:[
      {t:"Termine",v:function(t){var s=gloStato(t),f=(t.varianti||[]).join(", ");return '<span class="ar-tx"><span class="ar-n">'+esc(t.termine)+'</span>'+(f?'<span class="ar-fr">anche: '+esc(f)+'</span>':'')+
        '<span class="ar-sotto"><span class="tp-st '+s[1]+'">'+s[0]+'</span></span></span>';}},
      {t:"Libro o fonte",x:1,v:function(t){return gloLibro(t)?esc(gloLibro(t)):'<span class="tp-v">—</span>';}}],
    gruppi:ord.map(function(g){return {k:g[0],nome:g[1],righe:l.filter(function(t){return gloStato(t)[2]===g[0];})};}),
    chiave:function(t){return t.id;},aperta:GLO.aperta,vuoto:GLO.q?"Nessun termine con queste parole":"Ancora nessun termine",
    gruppoAperto:function(k){return !!GLO.q||!!GLO.gr[k];},dentro:gloDentro,
    suGruppo:function(k){GLO.gr[k]=!GLO.gr[k];gloDisegna();},
    suRiga:function(k){GLO.aperta=GLO.aperta===k?null:k;GLO.cosa=null;GLO.trovati=null;gloDisegna();}});
  var t=GLO.aperta&&(GLO.lista||[]).filter(function(x){return x.id===GLO.aperta;})[0];if(t&&$("#glo .tp-sotto"))gloLega(t);
}
function gloDentro(t){
  var sc=gloLavora(),h='<div class="glo-dentro" data-glo="1">'+(gloHa(t)?gloRisposta(t,true):
    t.riga_id?'<p class="ar-desc">La risposta è in una card che qui non si può leggere.</p>':
    '<p class="ar-desc ar-manca">Nessun libro e nessuna fonte spiegano ancora questo termine.</p>')+
    (t.spiega?'<p class="glo-fonte">Nota: '+esc(t.spiega)+'</p>':'')+(t.link?'<p class="glo-fonte">Link: '+esc(t.link)+'</p>':'')+'</div>';
  if(!sc)return h;
  h+='<div class="tp-az">'+((t.riga_id||(t.citazione&&t.fonte_nome))&&!t.confermato?'<button type="button" class="tp-b" data-glo-fa="ok">Conferma</button>':'')+
    '<button type="button" class="tp-b sec" data-glo-fa="cerca" aria-expanded="'+(GLO.cosa==="cerca")+'">'+(t.riga_id?'Cambia la risposta':'Scegli la risposta')+'</button>'+
    '<button type="button" class="tp-b sec" data-glo-fa="fonte" aria-expanded="'+(GLO.cosa==="fonte")+'">'+(t.fonte_nome?'Cambia la fonte':'Cita una fonte')+'</button>'+
    '<button type="button" class="tp-b sec" data-glo-fa="mod" aria-expanded="'+(GLO.cosa==="mod")+'">Modifica</button>'+
    '<button type="button" class="tp-b sec" data-glo-fa="via" aria-expanded="'+(GLO.cosa==="via")+'">Togli</button></div>';
  if(GLO.cosa==="cerca")h+='<div class="ar-mod"><label>Cerca nei libri e nelle voci la risposta giusta<input type="search" id="glo-c" value="'+esc(GLO.cq||t.termine)+'"></label>'+
    '<div class="tp-az"><button type="button" class="tp-b" id="glo-c-ok">Cerca</button>'+(t.riga_id?'<button type="button" class="tp-b sec" data-glo-fa="stacca">Stacca la risposta</button>':'')+'</div>'+
    '<div id="glo-c-l">'+(GLO.trovati?(GLO.trovati.length?GLO.trovati.map(function(x){return '<button type="button" class="glo-tr" data-glo-riga="'+esc(x.riga_id)+'"><b>'+esc(x.voce)+'</b><span>'+esc(String(x.frammento||"").replace(/\n+/g," · "))+'</span></button>';}).join(""):'<p class="nota">Niente trovato.</p>'):'')+'</div></div>';
  if(GLO.cosa==="mod")h+='<div class="ar-mod"><label>Termine<input type="text" id="glo-m-t" maxlength="160" value="'+esc(t.termine)+'"></label>'+
    '<label>Altre forme della stessa parola, divise da una virgola<input type="text" id="glo-m-v" value="'+esc((t.varianti||[]).join(", "))+'"></label>'+
    (GLO.sin&&GLO.sin[t.id]?'<label>Sinonimi: altri modi di dire la stessa cosa, divisi da una virgola. Chi cerca uno trova anche l\'altro<input type="text" id="glo-m-s" value="'+esc(GLO.sin[t.id].join(", "))+'"></label>':'')+
    '<label>Link (solo se il termine apre una pagina)<input type="url" id="glo-m-l" maxlength="500" value="'+esc(t.link||"")+'"></label>'+
    '<div class="tp-az"><button type="button" class="tp-b" id="glo-m-ok">Salva</button><button type="button" class="tp-b sec" data-glo-fa="mod">Annulla</button></div></div>';
  if(GLO.cosa==="fonte")h+='<div class="ar-mod"><p class="ar-desc">Libri, Treccani, PubMed, università, enti ufficiali, riviste scientifiche. Una frase breve, copiata com\'è dalla fonte.</p>'+
    '<label>La frase citata<textarea id="glo-f-c" rows="4" maxlength="600">'+esc(t.citazione||"")+'</textarea></label>'+
    '<label>Che cos\'è<select id="glo-f-t">'+Object.keys(GLO_TIPI).map(function(k){return '<option value="'+k+'"'+((t.fonte_tipo||"libro")===k?' selected':'')+'>'+GLO_TIPI[k][0]+'</option>';}).join("")+'</select></label>'+
    '<label>Fonte (titolo del libro o nome dell\'opera)<input type="text" id="glo-f-n" maxlength="200" value="'+esc(t.fonte_nome||"")+'"></label>'+
    '<label>Autore<input type="text" id="glo-f-a" maxlength="200" value="'+esc(t.fonte_autore||"")+'"></label>'+
    '<label>Collegamento<input type="url" id="glo-f-l" maxlength="500" placeholder="https://" value="'+esc(t.fonte_link||"")+'"></label>'+
    '<label>Licenza (se il testo è libero, scrivi quale)<input type="text" id="glo-f-z" maxlength="200" value="'+esc(t.fonte_licenza||"")+'"></label>'+
    '<div class="tp-az"><button type="button" class="tp-b" id="glo-f-ok">Salva</button><button type="button" class="tp-b sec" data-glo-fa="fonte">Annulla</button>'+
    (t.fonte_nome?'<button type="button" class="tp-b sec" data-glo-fa="via-fonte">Togli la fonte</button>':'')+'</div></div>';
  if(GLO.cosa==="via")h+='<div class="ar-mod"><p class="ar-desc">Togliere «'+esc(t.termine)+'» dal glossario? La risposta nel libro resta dov\'è.</p>'+
    '<div class="tp-az"><button type="button" class="tp-b" id="glo-via-ok">Sì, togli</button><button type="button" class="tp-b sec" data-glo-fa="via">Annulla</button></div></div>';
  return h;
}
function gloLega(t){
  var b=$("#glo .tp-sotto");if(!b)return;
  var cambia=function(v,btn){if(btn)btn.disabled=true;gloEs("");
    return db.from("integrator_indice").update(v).eq("id",t.id).select("id").then(function(r){if(btn)btn.disabled=false;
      if(!r||r.error||!(r.data||[]).length){gloEs(r&&r.error?(r.error.code==="23505"?"C'è già un termine con questo nome.":errore(r.error)):"Non è stato salvato: riprova.");return;}
      GLO.cosa=null;GLO.trovati=null;return gloRicarica().then(gloDisegna);},function(e){if(btn)btn.disabled=false;gloEs(errore(e));});};
  b.querySelectorAll("[data-glo-fa]").forEach(function(x){x.onclick=function(){var k=x.getAttribute("data-glo-fa");
    if(k==="ok"){cambia({confermato:true},x);return;}
    if(k==="via-fonte"){cambia({citazione:null,fonte_nome:null,fonte_tipo:null,fonte_autore:null,fonte_link:null,fonte_letta_il:null,fonte_licenza:null,confermato:!!t.riga_id&&t.confermato},x);return;}
    if(k==="stacca"){cambia({riga_id:null,confermato:false,origine:"da spiegare"},x);return;}
    GLO.cosa=GLO.cosa===k?null:k;GLO.trovati=null;GLO.cq="";gloDisegna();
    /* SQL 466: i sinonimi stanno in una colonna a parte. Il campo compare solo se il database la dà. */
    if(GLO.cosa==="mod"&&!GLO.sinNo&&!(GLO.sin&&GLO.sin[t.id]))db.from("integrator_indice").select("sinonimi").eq("id",t.id).maybeSingle().then(function(r){
      if(!r||r.error||!r.data||!Array.isArray(r.data.sinonimi)){if(r&&r.error)GLO.sinNo=true;return;}
      GLO.sin=GLO.sin||{};GLO.sin[t.id]=r.data.sinonimi;
      if(GLO.cosa==="mod"&&$("#glo-m-t")&&!$("#glo-m-s")){var tv=$("#glo-m-t").value,vv=$("#glo-m-v").value,lv=$("#glo-m-l").value;gloDisegna();
        if($("#glo-m-t")){$("#glo-m-t").value=tv;$("#glo-m-v").value=vv;$("#glo-m-l").value=lv;}}},function(){GLO.sinNo=true;});var f=$("#glo-c")||$("#glo-m-t")||$("#glo-f-c");if(f&&GLO.cosa)f.focus();};});
  var c=$("#glo-c-ok");if(c){var cerca=function(){var v=$("#glo-c").value.trim();if(!v)return;GLO.cq=v;c.disabled=true;
      db.rpc("fm_cervello_cerca_parole",{p_testo:v,p_elemento:null,p_ambito:null,p_quanti:40}).then(function(r){
        GLO.trovati=((r&&!r.error&&r.data)||[]).filter(function(x){return x.riga_id;}).slice(0,12);gloDisegna();},function(){GLO.trovati=[];gloDisegna();});};
    c.onclick=cerca;$("#glo-c").onkeydown=function(ev){if(ev.key==="Enter"){ev.preventDefault();cerca();}};}
  b.querySelectorAll("[data-glo-riga]").forEach(function(x){x.onclick=function(){cambia({riga_id:x.getAttribute("data-glo-riga"),confermato:true,origine:"libri"},x);};});
  var m=$("#glo-m-ok");if(m)m.onclick=function(){var n=$("#glo-m-t").value.trim(),l=$("#glo-m-l").value.trim();if(!n){gloEs("Scrivi il termine.");return;}
    if(l&&!/^(https:\/\/|strumento\.html|\/)/.test(l)){gloEs("Il link deve cominciare con https://");return;}
    var lista=function(id){return $(id).value.split(",").map(function(s){return s.trim();}).filter(function(s,i,a){return s&&s.toLowerCase()!==n.toLowerCase()&&a.indexOf(s)===i;});};
    var v={termine:n,varianti:lista("#glo-m-v"),link:l||null};
    if($("#glo-m-s")){v.sinonimi=lista("#glo-m-s");if(GLO.sin)delete GLO.sin[t.id];}
    cambia(v,m);};
  var fo=$("#glo-f-ok");if(fo)fo.onclick=function(){var c=$("#glo-f-c").value.trim(),n=$("#glo-f-n").value.trim(),l=$("#glo-f-l").value.trim();
    if(!c||!n){gloEs("Servono la frase e il nome della fonte.");return;}
    if(l&&!/^https:\/\//.test(l)){gloEs("Il collegamento deve cominciare con https://");return;}
    if(/wikipedia\.org/i.test(l)||/wikipedia/i.test(n)){gloEs("Wikipedia non si usa come fonte.");return;}
    cambia({citazione:c,fonte_nome:n,fonte_tipo:$("#glo-f-t").value,fonte_autore:$("#glo-f-a").value.trim()||null,fonte_link:l||null,fonte_licenza:$("#glo-f-z").value.trim()||null,
      fonte_letta_il:(c===t.citazione&&t.fonte_letta_il)||new Date().toISOString().slice(0,10),origine:t.riga_id?t.origine:"fonte",confermato:true},fo);};
  var v=$("#glo-via-ok");if(v)v.onclick=function(){v.disabled=true;gloEs("");
    db.from("integrator_indice").delete().eq("id",t.id).select("id").then(function(r){v.disabled=false;
      if(!r||r.error||!(r.data||[]).length){gloEs(r&&r.error?errore(r.error):"Non è stato tolto: riprova.");return;}GLO.aperta=null;GLO.cosa=null;gloRicarica().then(gloDisegna);},function(e){v.disabled=false;gloEs(errore(e));});};
}
document.head.insertAdjacentHTML("beforeend","<style>"+
".glo-p{display:inline;font:inherit;color:inherit;background:none;border:0;padding:6px 0;margin:-6px 0;cursor:pointer;text-align:inherit;border-radius:0;text-decoration:underline dotted #D4AF6A;text-decoration-thickness:2px;text-underline-offset:5px}"+
"a.glo-p{font-weight:600}.glo-p[aria-expanded=true]{color:#f3dca6;text-decoration-style:solid}.glo-p:focus-visible{outline:2px solid #D4AF6A;outline-offset:3px}"+
".glo-box{margin:10px 0 16px;border:1px solid rgba(212,175,106,.55);border-radius:14px;background:#1a2148;padding:12px 14px;max-width:820px;text-align:left}"+
".glo-testa{display:flex;align-items:center;justify-content:space-between;gap:10px}.glo-testa b{font:600 22px/1.25 'Cormorant Garamond',Georgia,serif;color:#f3dca6}"+
".glo-x{flex:none;width:44px;height:44px;border-radius:99px;border:1px solid rgba(212,175,106,.45);background:transparent;color:#F5F0E6;font-size:24px;line-height:1;cursor:pointer}"+
".glo-dom{font-size:18px;font-weight:600;color:#D4AF6A;margin:6px 0}.glo-ris{font-size:19px;line-height:1.6;color:#F5F0E6;margin:0 0 10px;white-space:pre-wrap;overflow-wrap:anywhere}"+
".glo-cit{border-left:3px solid #D4AF6A;padding:2px 0 2px 12px;margin:8px 0 10px;font-style:italic}.glo-fonte{font-size:18px;color:rgba(245,240,230,.8);margin:8px 0}.glo-fonte b{color:#F5F0E6;font-weight:600}"+
".glo-b{display:inline-flex;align-items:center;min-height:44px;border:1px solid rgba(212,175,106,.5);border-radius:99px;padding:4px 16px;background:transparent;color:#f3dca6;font:500 18px 'DM Sans',system-ui,sans-serif;text-decoration:none;cursor:pointer;margin:0 8px 6px 0}"+
".glo-nuovo{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 12px}.glo-nuovo input{flex:1 1 220px;min-height:52px;border-radius:12px;border:1px solid rgba(212,175,106,.4);background:#141b3f;color:#F5F0E6;font:400 19px 'DM Sans',system-ui,sans-serif;padding:10px 12px;box-sizing:border-box}"+
".glo-tr{display:flex;flex-direction:column;gap:4px;width:100%;text-align:left;min-height:52px;border:0;border-top:1px solid rgba(212,175,106,.2);background:none;color:#F5F0E6;font:400 18px/1.45 'DM Sans',system-ui,sans-serif;padding:10px 0;cursor:pointer}.glo-tr b{color:#f3dca6;font-weight:600}"+
".glo-tab .glo-dentro{max-width:820px}"+
"</style>");
