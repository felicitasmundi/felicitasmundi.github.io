/* Giornale: riquadro «Dirette in programma» (fm_dirette_in_programma, SQL 408): una slide per diretta col nome della puntata, giorno e ora, «Entra ›» solo quando è in onda. */
/* 19/12 · Gab: «io vorrei che ci fosse il tasto per prenotare la partecipazione e il tasto per fare la donazione».
   10:31: «senza consapevole / preferirei un solo tasto di donazione e un solo tasto di prenota / una volta che uno schiaccia prenota non è necessario che specifichi a quale puntata».
   Sotto le slide, una volta sola: «Prenota» (il modulo nell'articolo, vale per tutta la serie) e «Donazione» (Stripe).
   24/12 · in cima il nome della serie, in grande, che apre il suo articolo; la diretta di oggi ha il tasto per entrare anche prima dell'orario;
   all'ora d'inizio il riquadro si ridisegna da solo. */
var G4_SERIE=[{titolo:/^13 notti sante/i,
  nome:"Le 13 notti sante",scritto:"66dd4af3-66f5-4f50-8e1c-fc553f16b200",parole:"Che cosa sono le 13 notti sante?",prenota:true,
  dona:"https://buy.stripe.com/aFadRa6IQ58ugF80EF5EY0A",
  elenco:"fm_dirette_13_notti",
  chiave:"13-notti-sante",link:"https://app.felicitasmundi.com/notti-sante/"}];
/* Un programma ha una pagina sola (pezzo 28h): ci portano il titolo nel Lunario, le puntate, il link unico (…/notti-sante/, il QR della locandina)
   e il link dell'articolo che lo presenta. Per un programma nuovo basta una voce qui sopra:
   titolo (come iniziano le sue dirette), nome, chiave, link; facoltativi scritto (l'articolo coi testi e le foto), parole (il titolo dei testi),
   prenota (il modulo #prenota sta nel contenuto in più dell'articolo), dona, elenco (la funzione che dà tutte le puntate). */
function g4Pag(s,h){return "strumento.html?v=giornale&serie="+encodeURIComponent(s.chiave)+(h||"");}
var G4_SOLA=null;try{G4_SOLA=(function(k){return G4_SERIE.filter(function(x){return x.chiave&&x.chiave===k;})[0]||null;})(new URLSearchParams(location.search).get("serie"));}catch(e){G4_SOLA=null;}
/* il link già condiviso dell'articolo di presentazione apre la pagina del programma, diretto */
if(!G4_SOLA&&GZ_DEEP)G4_SERIE.forEach(function(x){if(x.scritto!==GZ_DEEP)return;apriA["gz"+GZ_DEEP]=false;GZ_DEEP=null;gzPronto();G4_SOLA=x;
  try{history.replaceState(history.state,"",g4Pag(x,location.hash));}catch(e){}});
/* nel Lunario l'articolo di presentazione non si apre a parte: «Approfondisci» e «Prenotati» portano alla pagina del programma */
document.addEventListener("click",function(ev){var t=ev.target.closest&&ev.target.closest("[data-gz-apri],[data-gz-pren]");if(!t)return;
  var art=t.closest("article"),b=art&&art.querySelector("[data-gz-apri]"),id=b&&b.getAttribute("data-gz-apri"),s=G4_SERIE.filter(function(x){return x.scritto&&x.scritto===id;})[0];
  if(!s)return;ev.preventDefault();ev.stopPropagation();location.href=g4Pag(s,t.hasAttribute("data-gz-pren")?"#prenota":"");},true);
function g4Pronto(){document.documentElement.classList.remove("g4-attesa");}
function g4Esci(){
  if(!G4_SOLA)return;G4_SOLA=null;var c=document.getElementById("corpo");if(c)c.classList.remove("g4-sola");g4Pronto();
  try{history.replaceState(history.state,"",location.pathname+"?v=giornale");}catch(e){}
}
if(G4_SOLA){
  /* finché il riquadro non è pronto la parte centrale resta vuota: niente Lunario prima della serie (al massimo 10 s) */
  document.documentElement.classList.add("g4-attesa");setTimeout(g4Pronto,10000);
  document.addEventListener("click",function(ev){if(G4_SOLA&&ev.target.closest&&ev.target.closest("#nav button"))g4Esci();},true);
  (function(){
    var k,mo,passo=function(){
      var corpo=document.getElementById("corpo");if(!corpo)return;
      if(!G4_SOLA){corpo.classList.remove("g4-sola");clearInterval(k);if(mo)mo.disconnect();return;}
      if(typeof vista!=="undefined"&&vista!=="giornale"){corpo.classList.remove("g4-sola");return;}
      if(document.getElementById("g4-dir"))corpo.classList.add("g4-sola");
    };
    k=setInterval(passo,250);
    try{mo=new MutationObserver(passo);var oss=function(){var c=document.getElementById("corpo");if(c)mo.observe(c,{childList:true});else setTimeout(oss,100);};oss();}catch(e){}
  })();
}
/* Le puntate già andate in onda restano nel giro della loro serie, con l'ascolto sulla slide: alla fine la serie si sfoglia tutta.
   Subito quelle uscite col sito; poi, senza far aspettare la pagina, l'elenco della serie e le registrazioni di «Radio Felicitas». */
function g4Passate(questo){
  var base=(typeof RF_SITO!=="undefined"?RF_SITO:[]).filter(function(d){return g4Serie(d.titolo);});
  if(!g4Passate.l)g4Passate.l=base;
  if(g4Passate.p||typeof rfElenco!=="function")return g4Passate.l;
  var el=G4_SERIE.filter(function(s){return s.elenco;}).map(function(s){return db.rpc(s.elenco).then(function(r){return r&&!r.error&&Array.isArray(r.data)?r.data:[];},function(){return [];});});
  g4Passate.p=Promise.all([rfElenco()].concat(el)).then(function(w){
    var per={},tutte=[];
    w[0].concat([].concat.apply([],w.slice(1))).forEach(function(d){if(!d||!d.id||!d.inizio_il||!g4Serie(d.titolo))return;
      if(!per[d.id]){per[d.id]={id:d.id,titolo:d.titolo,sottotitolo:d.sottotitolo||"",inizio_il:d.inizio_il,indirizzo:d.indirizzo||"",parti:d.parti||null};tutte.push(per[d.id]);}
      else{if(!per[d.id].indirizzo&&d.indirizzo){per[d.id].indirizzo=d.indirizzo;per[d.id].parti=d.parti||null;}if(!per[d.id].sottotitolo&&d.sottotitolo)per[d.id].sottotitolo=d.sottotitolo;}});
    var prima=JSON.stringify(g4Passate.l);g4Passate.l=tutte;
    setTimeout(function(){g4Passate.p=null;},3e5);
    if(JSON.stringify(tutte)!==prima&&vista==="giornale"&&giorno===questo)g4Dirette(questo);
  },function(){g4Passate.p=null;});
  return g4Passate.l;
}
function g4Serie(t){return G4_SERIE.filter(function(x){return x.titolo.test(String(t||""));})[0]||null;}
function g4Dirette(questo){
  var B=$("#g4-dir");if(!B||!db)return;
  if(questo!==0){B.innerHTML="";B.hidden=true;return;}
  diretteProgramma().then(function(d){var r={data:d};
    var B=$("#g4-dir");
    if(vista!=="giornale"||giorno!==questo||!B)return;
    var l=(r&&!r.error&&Array.isArray(r.data))?r.data.filter(function(d){return d&&d.id&&d.inizio_il;}):[];
    if(G4_SOLA)l=l.filter(function(d){return g4Serie(d.titolo)===G4_SOLA;});
    var ora=Date.now(),oggi=new Date();oggi.setHours(0,0,0,0);
    var inL={};l.forEach(function(d){inL[d.id]=1;});
    var pas=g4Passate(questo).filter(function(d){return !inL[d.id]&&new Date(d.inizio_il).getTime()<=ora;}).sort(function(a,b){return new Date(a.inizio_il)-new Date(b.inizio_il);});
    if(G4_SOLA){
      clearTimeout(g4Dirette.t);var pv=l.map(function(d){return new Date(d.inizio_il).getTime();}).filter(function(t){return t>ora&&t-ora<864e5;}).sort(function(a,b){return a-b;})[0];
      if(pv)g4Dirette.t=setTimeout(function(){diretteProgramma.p=null;g4Dirette(questo);},pv-ora+1500);
      pgPagina(B,l,pas,G4_SOLA);g4Pronto();return;}
    if(!l.length&&!pas.length){B.innerHTML="";B.hidden=true;return;}
    var giornoSl=function(t){var d=new Date(t),g=new Date(d);g.setHours(0,0,0,0);var n=Math.round((g-oggi)/864e5);
      var x=n===0?"Oggi":n===1?"Domani":d.toLocaleDateString("it-IT",{weekday:"long",day:"numeric",month:"long",timeZone:"Europe/Rome"});return x.charAt(0).toUpperCase()+x.slice(1);};
    var oraSl=function(t){return new Date(t).toLocaleTimeString("it-IT",{hour:"numeric",minute:"2-digit",timeZone:"Europe/Rome"});};
    /* 18/12 · Gab: «vorrei delle slide col nome della puntata o dell argomento»: una slide per diretta, si scorre di lato.
       In grande il sottotitolo (l'argomento della puntata; per le 13 notti «Arcano · segno»: l'Arcano in grande, il segno sotto), sopra il titolo, sotto giorno e ora. */
    var conSe=l.concat(pas).filter(function(d){return g4Serie(d.titolo);}),se0=conSe.length?g4Serie(conSe[0].titolo):null,nomeSe=se0?String(conSe[0].titolo).split(" · ")[0]:"";
    var giroEra=B.querySelector(".g4-dir-ser"),eraX=giroEra?giroEra.scrollLeft:null,legare=[];
    var eOggi=function(t){var g=new Date(t);g.setHours(0,0,0,0);return g.getTime()===oggi.getTime();};
    clearTimeout(g4Dirette.t);
    var pross=l.map(function(d){return new Date(d.inizio_il).getTime();}).filter(function(t){return t>ora&&t-ora<864e5;}).sort(function(a,b){return a-b;})[0];
    if(pross)g4Dirette.t=setTimeout(function(){diretteProgramma.p=null;g4Dirette(questo);},pross-ora+1500);
    B.innerHTML='<section class="gz-lastra g4-dir" style="--el:'+GZ_EL.fuoco+'" aria-label="Dirette in programma"><p class="gz-occ"><i></i>Dirette in programma</p>'+
      (function(){var sl=function(d){var su=new Date(d.inizio_il).getTime()<=ora,sot=String(d.sottotitolo||"").trim();
        var pz=sot.split(" · "),nome=pz[0]||d.titolo||"Diretta",segno=pz.slice(1).join(" · "),sopra=sot?(d.titolo||""):"",og=su||eOggi(d.inizio_il);
        if(se0&&nomeSe&&sopra.indexOf(nomeSe+" · ")===0){sopra=sopra.slice(nomeSe.length+3);sopra=sopra.charAt(0).toUpperCase()+sopra.slice(1);}
        return '<article class="g4-dir-sl'+(su?' on':'')+'">'+
          (sopra?'<p class="g4-dir-k">'+esc(sopra)+'</p>':'')+'<h4 class="g4-dir-n">'+esc(nome)+'</h4>'+(segno?'<p class="g4-dir-z">'+esc(segno)+'</p>':'')+
          (su?'<p class="g4-dir-q"><span class="g4-dir-on">Diretta in onda</span></p>':'<p class="g4-dir-q">'+esc(giornoSl(d.inizio_il))+'<br><span>ore '+esc(oraSl(d.inizio_il))+'</span></p>')+
          (og?'<a class="g4-dir-e g4-dir-entra" href="diretta.html?puntata='+encodeURIComponent(d.id)+'">Entra in diretta ›</a>':'')+'</article>';};
        /* 24/12 · Gab: una diretta che «non c'entra nulla con le 13 notti» è finita «nei quadranti delle 13 notti»:
           sotto il nome della serie stanno solo le sue puntate, coi suoi tasti; le altre dirette per tutti hanno il loro giro, a parte, sopra. */
        /* una puntata già andata in onda: stessa slide, col giorno; se la registrazione c'è, Condividi in alto e l'ascolto sotto */
        var slP=function(d){var x=typeof rfTrova==="function"?rfTrova([d],d.id):null;if(!x)return "";var q=x.p,ha=!!d.indirizzo;if(ha)legare.push(x);
          return '<article class="g4-dir-sl g4-dir-fatta">'+(ha?'<button type="button" class="abx-cond g4-dir-cond" data-rf-cond="'+esc(d.id)+'">Condividi</button>':'')+(ha&&typeof rfVideoPosto==="function"?rfVideoPosto(d.id):'')+
            (q.sopra?'<p class="g4-dir-k">'+esc(q.sopra)+'</p>':'')+'<h4 class="g4-dir-n">'+esc(q.nome)+'</h4>'+(q.sotto?'<p class="g4-dir-z">'+esc(q.sotto)+'</p>':'')+
            '<p class="g4-dir-q">'+esc(giornoSl(d.inizio_il))+'</p>'+
            (ha?'<div class="rf rf-voce"><div class="rf-sl" data-rf="'+esc(d.id)+'">'+rfComandi(q)+'</div></div>':'')+'</article>';};
        var giro=function(x,prima){prima=prima||[];var n=prima.length+x.length;return n?'<div class="g4-dir-giro'+(prima.length?' g4-dir-ser':'')+'" tabindex="0">'+prima.map(slP).join("")+x.map(sl).join("")+'</div>'+
          (n>1?'<div class="g4-dir-punti" aria-hidden="true">'+prima.concat(x).map(function(_,i){return '<i'+(i?'':' class="su"')+'></i>';}).join("")+'</div>':''):'';};
        var ser=l.filter(function(d){return g4Serie(d.titolo);}),alt=l.filter(function(d){return !g4Serie(d.titolo);});
        return giro(alt)+
          (se0?'<a class="g4-dir-serie'+(alt.length?' g4-dir-dopo':'')+'" href="'+esc(g4Pag(se0))+'"><span>'+esc(nomeSe)+'</span><b aria-hidden="true">›</b></a>':'')+giro(ser,pas)+
          (se0&&(se0.prenota||se0.dona)?'<div class="g4-dir-tasti">'+(se0.prenota?'<a class="g4-dir-pr" href="'+esc(g4Pag(se0,"#prenota"))+'">Prenota</a>':'')+
            (se0.dona?'<a class="g4-dir-do" href="'+esc(se0.dona)+'" target="_blank" rel="noopener noreferrer">Donazione</a>':'')+'</div>':'');})()+'</section>';
    B.hidden=false;
    legare.forEach(function(x){var c=B.querySelector('.rf-sl[data-rf="'+x.p.id+'"]'),cd=B.querySelector('[data-rf-cond="'+x.p.id+'"]');
      if(c)rfLega(c,x.p,x.s.nome);if(cd)cd.addEventListener("click",function(){rfCondividi(x.p,x.s.nome,cd);});});
    if(legare.length){rfFirma(legare.map(function(x){return x.p;}));rfDisegna();}
    if(typeof rfVideoMetti==="function")rfVideoMetti();
    /* il giro della serie si apre sulla diretta di oggi o sulla prossima; se la persona l'ha già scorso resta dov'era */
    var gs=B.querySelector(".g4-dir-ser");
    if(gs){var pr=gs.querySelector(".g4-dir-sl:not(.g4-dir-fatta)")||gs.querySelector(".g4-dir-sl:last-child");
      if(eraX!=null)gs.scrollLeft=eraX;else if(pr)gs.scrollLeft+=pr.getBoundingClientRect().left-gs.getBoundingClientRect().left-(gs.clientWidth-pr.offsetWidth)/2;
      gs.dispatchEvent(new Event("scroll"));}
    B.querySelectorAll(".g4-dir-giro").forEach(function(gi){var pp=gi.nextElementSibling,pu=pp&&pp.classList.contains("g4-dir-punti")?pp.querySelectorAll("i"):[];
      if(pu.length)gi.addEventListener("scroll",function(){var sl=gi.querySelector(".g4-dir-sl");if(!sl)return;
        var n=Math.round(gi.scrollLeft/(sl.offsetWidth+12));pu.forEach(function(x,i){x.classList.toggle("su",i===n);});},{passive:true});});
  },function(){});
}
document.head.insertAdjacentHTML("beforeend","<style>"+
  ".g4-dir .g4-dir-giro{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -20px;padding:2px 20px 6px;scrollbar-width:none;-webkit-overflow-scrolling:touch}"+
  ".g4-dir .g4-dir-giro::-webkit-scrollbar{display:none}"+
  ".g4-dir .g4-dir-sl{flex:0 0 88%;max-width:340px;scroll-snap-align:center;display:flex;flex-direction:column;gap:6px;padding:16px;border-radius:22px;"+
  "background:linear-gradient(160deg,rgba(255,255,255,.11),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.14);box-shadow:inset 0 1px 0 rgba(255,255,255,.09)}"+
  ".g4-dir .g4-dir-sl.on{border-color:rgb(var(--el,212,175,106));box-shadow:0 0 22px rgba(var(--el,212,175,106),.35)}"+
  ".g4-dir .g4-dir-k{margin:0;font:600 12px/1.3 var(--sans);letter-spacing:.1em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:rgb(var(--el,212,175,106))}"+
  ".g4-dir .g4-dir-n{margin:0 0 4px;font:600 31px/1.05 'Cormorant Garamond',Georgia,serif;color:#f3dca6;overflow-wrap:anywhere}"+
  ".g4-dir .g4-dir-z{margin:-2px 0 6px;font:italic 500 21px/1.2 'Cormorant Garamond',Georgia,serif;color:var(--inchiostro);opacity:.9}"+
  ".g4-dir .g4-dir-sl .g4-dir-q{margin:auto 0 0;font:600 18px/1.35 var(--sans);color:var(--inchiostro)}.g4-dir .g4-dir-sl .g4-dir-q span{font-weight:400;opacity:.85}"+
  ".g4-dir .g4-dir-sl .g4-dir-e{margin-top:2px}"+
  ".g4-dir .g4-dir-cond{align-self:flex-end;margin:0 0 4px}.g4-dir .g4-dir-fatta .rf-voce .rf-sl{margin-top:8px}"+
  ".g4-dir .g4-dir-serie{display:flex;align-items:baseline;gap:10px;margin:0 0 12px;text-decoration:none;font:600 34px/1.05 'Cormorant Garamond',Georgia,serif;color:#f3dca6}"+
  ".g4-dir .g4-dir-serie.g4-dir-dopo{margin-top:22px}"+
  ".g4-dir .g4-dir-serie b{font:600 24px var(--sans);color:var(--oro)}"+
  ".g4-dir .g4-dir-sl .g4-dir-entra{display:flex;align-items:center;justify-content:center;min-height:46px;margin-top:8px;padding:0 12px;border-radius:14px;background:rgb(var(--el,212,175,106));color:#0a1430;text-decoration:none;white-space:nowrap}"+
  ".g4-dir .g4-dir-punti{display:flex;justify-content:center;gap:6px;margin-top:8px}"+
  ".g4-dir .g4-dir-punti i{width:6px;height:6px;border-radius:50%;background:rgba(245,240,230,.3);transition:background .2s,transform .2s}"+
  ".g4-dir .g4-dir-punti i.su{background:rgb(var(--el,212,175,106));transform:scale(1.3)}"+
  ".g4-dir .g4-dir-tasti{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}"+
  ".g4-dir .g4-dir-tasti a{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 10px;border-radius:14px;font:600 16px var(--sans);text-decoration:none;text-align:center;white-space:nowrap}"+
  ".g4-dir .g4-dir-pr{background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430}"+
  ".g4-dir .g4-dir-do{border:1px solid rgba(212,175,106,.6);color:#f3dca6;background:rgba(255,255,255,.04)}"+
  "@media (min-width:700px){.g4-dir .g4-dir-sl{flex-basis:300px}}"+
  "html.g4-attesa #corpo{visibility:hidden}#corpo.g4-sola>:not(.gz){display:none!important}#corpo.g4-sola>.gz>:not(#g4-dir){display:none!important}"+
  "</style>");
/* 19/12 · il Giornale e la striscia di oggi chiedevano le dirette in programma nello stesso istante: una lettura sola, valida 2 s */
function diretteProgramma(){
  if(diretteProgramma.p)return diretteProgramma.p;
  var p=diretteProgramma.p=db.rpc("fm_dirette_in_programma").then(function(r){var ok=r&&!r.error&&Array.isArray(r.data);diretteProgramma.err=!ok;return ok?r.data:[];},function(){diretteProgramma.err=true;return [];});
  p.then(function(){setTimeout(function(){if(diretteProgramma.p===p)diretteProgramma.p=null;},2000);});
  return p;
}
