/* ═══ INTEGRATOR FM · thread «Creare il pannello a righe del Cervello» · 16/12/2026 ═══
   Gab 16/12: «INTEGRATOR FM, che è il sistema informativo» · «avrebbe senso che integrator fosse un doppio spazio per i due sistemi?» →
   due spazi su una banca dati: Sistema informativo (l'albero a righe, SQL 405: integrator_nodi richiama voci e card del Cervello)
   e Gestionale dei team (le parti che stavano in Abitare: «libro contabile, contatti i miei prodotti e cassa entrano nel gestionale»).
   Ingresso: icona in alto accanto al cerchio dell'account, solo per chi è dentro (nucleo, ruoli, operatori, karma yoga) («perfetto»).
   «Vai in diretta» resta in Abitare fino al 5/1 (13 notti sante con link già in giro): si sposta qui dopo.
   17/12 Gab: «usando integrator non devi piu andare in abitare per entrare nella tua diretta» → la card «Radio» (38e-radio.js). */
var INT_PARTI={base_filosofica:["BF","etere"],tecnologia:["TE","aria"],comunita:["CO","terra"],logistica:["LO","acqua"],categorie:["CA","fuoco"]};
var INT={spazio:null,nodi:null,capi:{},card:{},media:{},aperti:null,letti:{},modifica:null,qui:null,cerca:"",errore:""};
function intPuo(){return !!io.id&&(io.nucleo||(io.ruoli||[]).length>0||(!!io.grado&&io.grado!=="ospite"));}
function intScrive(){return !!io.id&&(io.nucleo||(io.ruoli||[]).length>0);}
/* icone a tratto della veste nuova (19/12) */
var INT_IC={lucchetto:'<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',occhio:'<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.8"/>',persone:'<circle cx="9" cy="8" r="3.2"/><circle cx="16.5" cy="9" r="2.6"/><path d="M3 19c.6-3.4 3-5 6-5s5.4 1.6 6 5M14.5 14.2c2.8-.4 5.6 1 6.3 4.8"/>',
 voce:'<path d="M4 18.5V9.5a8 8 0 0 1 16 0v9"/><path d="M8 18.5v-6a4 4 0 0 1 8 0v6"/><circle cx="12" cy="12.6" r="1"/>',
 emporio:'<path d="M4 8h16l-1.3 11.2a2 2 0 0 1-2 1.8H7.3a2 2 0 0 1-2-1.8z"/><path d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8"/>',
 indice:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5M8 8h8M8 12h6"/>',
 piu:'<path d="M12 5v14M5 12h14"/>',altro:'<circle cx="5.5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18.5" cy="12" r="1.4"/>',
 matita:'<path d="M4 20l4.2-1 10.6-10.6a2 2 0 0 0-3.2-3.2L5 15.8z"/>',stella:'<path d="M12 3l2.4 5.6L20 9.3l-4.4 3.9 1.3 6L12 16.1 7.1 19.2l1.3-6L4 9.3l5.6-.7z"/>',
 graffetta:'<path d="M20 11.5l-7.8 7.8a5 5 0 0 1-7.1-7.1L13 4.3a3.4 3.4 0 0 1 4.8 4.8l-7.7 7.7a1.7 1.7 0 0 1-2.4-2.4l7-7"/>',
 foto:'<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/>',
 sposta:'<path d="M4 7h12M12 3l4 4-4 4M20 17H8M12 13l-4 4 4 4"/>',su:'<path d="M12 19V5M6 11l6-6 6 6"/>',giu:'<path d="M12 5v14M6 13l6 6 6-6"/>',
 orologio:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',cestino:'<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/>',
 radio:'<circle cx="12" cy="12" r="2.2"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"/>',
 agenda:'<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',busta:'<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/>',
 pacco:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',euro:'<path d="M17.5 6.5A7 7 0 1 0 17.5 17.5M4 10.5h9M4 13.5h9"/>',
 libro:'<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13"/>',
 bersaglio:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
 spunta:'<circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.7 2.7L16.2 9.5"/>',rubrica:'<rect x="5" y="3" width="14" height="18" rx="2.5"/><circle cx="12" cy="10" r="2.6"/><path d="M8 17c.6-2 2.2-3 4-3s3.4 1 4 3"/>',
 nota:'<path d="M5 4h10l4 4v12H5z"/><path d="M9 12h6M9 16h4"/>',ramo:'<path d="M6 4v16M6 8h6M6 14h6M12 8h6M12 14h6"/>',
 apri:'<path d="M5 9l7 7 7-7"/>',chiudi:'<path d="M5 15l7-7 7 7"/>',vuota:'<rect x="4" y="4" width="16" height="16" rx="3" stroke-dasharray="3 3"/>',
 chev:'<path d="M9 5l7 7-7 7"/>'};
function intIc(n){return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+(INT_IC[n]||INT_IC.indice)+'</svg>';}
function intIcona(){return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4" width="17" height="16" rx="3"/><path d="M8 9h8M8 12.5h8M8 16h5"/><path d="M12 4v16" opacity=".35"/></svg>';}
/* l'icona in alto, accanto al cerchio dell'account */
function intTasto(){
  var a=$("#alto");if(!a||$("#int-tasto"))return;
  if(!intPuo())return;
  a.insertAdjacentHTML("afterbegin",'<button type="button" class="int-tasto" id="int-tasto" data-alto="integrator" aria-label="Integrator" title="Integrator">'+intIcona()+'</button>');
  $("#int-tasto").onclick=function(){vai("integrator");};
}

function vIntegrator(){
  var c=$("#corpo");abxChiudi();
  if(!intPuo()){c.innerHTML='<div class="abx"><h1>Integrator</h1><p class="abx-t">Si apre a chi lavora nella comunità: nucleo, ruoli, operatori e karma yoga.</p></div>';return;}
  if(!INT.spazio){try{INT.spazio=localStorage.getItem("fm-int-spazio")||"si";}catch(e){INT.spazio="si";}}
  /* 23/12/2026 · da un'altra pagina: window.fmIntegratorRiga=<id della riga>;vai("integrator") apre il Sistema informativo su quella riga */
  /* 28/12/2026 · un link condiviso (?v=integrator&riga=<id>) apre quella riga, una volta sola */
  if(!INT.daLink){INT.daLink=1;try{var rl=new URLSearchParams(location.search).get("riga");if(rl&&/^[0-9a-f-]{36}$/.test(rl)&&!window.fmIntegratorRiga)window.fmIntegratorRiga=rl;}catch(e){}}
  if(window.fmIntegratorRiga)INT.spazio="si";
  if(INT.spazio==="co"&&!io.nucleo)INT.spazio="si";
  INT.area=null;
  c.innerHTML='<div class="abx int">'+
    '<div class="abx-testa"><div><span class="abx-sopra">Sistema informativo e gestionale</span><h1>Integrator</h1></div>'+
      '<button type="button" class="abx-cond" id="int-cond">Condividi</button></div>'+
    '<div class="int-spazi'+(io.nucleo?' quattro':' tre')+'" role="tablist">'+
      '<button type="button" role="tab" data-spazio="si" aria-selected="'+(INT.spazio==="si")+'">Sistema informativo</button>'+
      '<button type="button" role="tab" data-spazio="ge" aria-selected="'+(INT.spazio==="ge")+'">Gestionale</button>'+
      '<button type="button" role="tab" data-spazio="fi" aria-selected="'+(INT.spazio==="fi")+'">File</button>'+
      (io.nucleo?'<button type="button" role="tab" data-spazio="co" aria-selected="'+(INT.spazio==="co")+'">Controllo</button>':'')+'</div>'+
    '<div id="int-dentro"></div></div>';
  $("#int-cond").onclick=function(){var u="https://app.felicitasmundi.com/communitas-aeterna-prova/strumento.html?v=integrator";
    if(navigator.share){navigator.share({title:"Integrator · FelicitasMundi",url:u}).catch(function(){});return;}
    if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){var b=$("#int-cond");if(b){b.textContent="Copiato";setTimeout(function(){if($("#int-cond"))$("#int-cond").textContent="Condividi";},1500);}});};
  c.querySelectorAll("[data-spazio]").forEach(function(b){b.onclick=function(){INT.spazio=b.getAttribute("data-spazio");INT.area=null;try{localStorage.setItem("fm-int-spazio",INT.spazio);}catch(e){}
    c.querySelectorAll("[data-spazio]").forEach(function(x){x.setAttribute("aria-selected",String(x===b));});intSpazio();};});
  intSpazio();
}
function intSpazio(){if(INT.spazio==="fi"&&typeof intFile==="function")intFile();else if(INT.spazio==="ge")intGestionale();else if(INT.spazio==="co"&&io.nucleo)intControllo();else intSistema();}

/* ── GESTIONALE · veste nuova 19/12 (Gab sull'anteprima https://claude.ai/artifact/FivT6BRBDPctP9KgQVvYQ5: «perfetto… pubblica»;
   prima: «troppi tasti», «non viene voglia di schiacciare»): in alto «Oggi», solo ciò che aspetta, col numero; sotto quattro aree;
   un'area si apre in righe (icona, nome, a cosa serve, numero solo se c'è qualcosa); i gesti rapidi stanno nel «+».
   Le tessere arrivano come prima (abxCard, metti, 38h, 38i): igRiga le rifà in riga, igOggi ne ricava «Oggi». ── */
var IG_AREE=[["persone","aria","Persone","Team, richieste, contatti","persone"],["comunicare","fuoco","Comunicare","Radio, agenda, newsletter","voce"],
  ["emporio","terra","Emporio","Prodotti, ordini, conti","emporio"],["indice","etere","Indice","Voci e obiettivi","indice"]];
var IG_RIGHE={"int-ric":["busta","Nuove e in carico"],team:["persone","Le chat dei gruppi"],pers:["persone","Chi ha un ruolo"],ct:["rubrica","La rubrica"],
  iscr:["stella","Chi viene al Festival"],"int-radio":["radio","Dirette e lezioni"],agenda:["agenda","Incontri e appuntamenti"],"int-nl":["busta","Iscritti"],
  "int-conf":["spunta","Prodotti e persone nuove"],"int-tab":["emporio","Tutti, in tabella"],"int-ord":["pacco","Da spedire e spediti"],prod:["emporio","Quelli in vendita"],cassa:["euro","Incassi"],
  libro:["libro","Entrate e uscite"],voci:["indice","Proposte per Integrator"],"int-div":["stella","Proposte del karma yoga"],"int-bz":["matita","Da mostrare e pubblicare"],ob:["bersaglio","Gli obiettivi dei team"]};
var IG_OGGI=[["int-ric","richiesta da seguire","richieste da seguire"],["int-conf","da confermare","da confermare"],["int-ord","ordine da spedire","ordini da spedire"],
  ["int-div","proposta «Fai diventare»","proposte «Fai diventare»"],["int-bz","bozza da decidere","bozze da decidere"],["voci","voce dell'indice da guardare","voci dell'indice da guardare"]];
function intGestionale(){
  var d=$("#int-dentro");if(!d)return;var guido=settGuido();
  var lista={
    persone:'<span id="int-ge-ric" hidden></span>'+abxCard("team","aria","team","Team e chat",false)+(guido?abxCard("pers","aria","team","Persone e ruoli",false):'')+
      abxCard("ct","acqua","ct","Contatti",false)+'<span id="int-ge-iscr" hidden></span>',
    comunicare:(possoDiretta()?rdCard():'')+'<button type="button" class="abx-cd" data-int="agenda"><b>Agenda</b></button><span id="int-ge-nl" hidden></span>',
    emporio:'<span id="int-ge-tab" hidden></span><span id="int-ge-conf" hidden></span><span id="int-ge-ord" hidden></span><span id="int-ge-prod" hidden></span><span id="int-ge-cassa" hidden></span>'+abxCard("libro","oro","libro","Libro contabile",false),
    indice:'<span id="int-ge-voci" hidden></span><span id="int-ge-div" hidden></span><span id="int-ge-bz" hidden></span>'+abxCard("ob","etere","ob","Obiettivi",false)+(typeof gloCard==="function"?gloCard():'')};
  d.innerHTML='<div class="ig">'+
    '<div class="ig-home"'+(INT.area?' hidden':'')+'>'+(typeof mieSu==="function"?mieSu():'')+'<div class="ig-testa"><h2 class="ig-sez">Oggi</h2><button type="button" class="ig-piu" id="int-piu" aria-label="Gesti rapidi">'+intIc("piu")+'</button></div>'+
      '<div class="ig-oggi" id="ig-oggi"><p class="ig-vuoto">Niente in attesa.</p></div>'+
      '<h2 class="ig-sez">Aree</h2><div class="ig-aree">'+IG_AREE.map(function(a){
        return '<button type="button" class="ig-ar" data-ig-area="'+a[0]+'" style="--k:var(--fm-'+a[1]+')"><span class="ig-ai">'+intIc(a[4])+'</span><b>'+a[2]+'</b><small>'+a[3]+'</small><em class="ig-bd" hidden></em></button>';}).join("")+'</div></div>'+
    IG_AREE.map(function(a){return '<div class="ig-area" data-ig-dentro="'+a[0]+'" style="--k:var(--fm-'+a[1]+')"'+(INT.area===a[0]?'':' hidden')+'>'+
      '<button type="button" class="ig-torna" data-ig-torna="1">‹ Aree</button><h2 class="ig-tit"><span class="ig-ai">'+intIc(a[4])+'</span>'+a[2]+'</h2><div class="ig-lista">'+lista[a[0]]+'</div></div>';}).join("")+'</div>';
  function lega(){d.querySelectorAll("[data-abx]").forEach(function(x){x.onclick=function(){abxApri(x.getAttribute("data-abx"),guido);};});
    d.querySelectorAll("[data-int]").forEach(function(x){x.onclick=function(){intAgenda(true);};});
    var r=$("#int-radio");if(r)r.onclick=intRadio;}
  /* se nel frattempo la pagina è stata ridisegnata, le tessere vanno in quella di adesso */
  function metti(id,html){var e=$(id);if(e){d=$("#int-dentro")||d;e.outerHTML=html;lega();igSistema(d);}}
  lega();igSistema(d);
  d.querySelectorAll("[data-ig-area]").forEach(function(b){b.onclick=function(){INT.area=b.getAttribute("data-ig-area");igMostra(d);};});
  d.querySelectorAll("[data-ig-torna]").forEach(function(b){b.onclick=function(){INT.area=null;igMostra(d);};});
  $("#int-piu").onclick=function(){
    var c=abxFoglio("Gesti rapidi",'<div class="int-menu">'+
      '<button type="button" data-ig-gesto="fissa"><span class="ri">'+intIc("agenda")+'</span><span class="rt"><b>Fissa un incontro</b><small>Nell\'agenda</small></span></button>'+
      '<button type="button" data-ig-gesto="pub"><span class="ri">'+intIc("matita")+'</span><span class="rt"><b>Pubblica</b></span></button>'+
      (guido?'<button type="button" data-ig-gesto="crea"><span class="ri">'+intIc("bersaglio")+'</span><span class="rt"><b>Crea un obiettivo</b><small>Per un team</small></span></button>':'')+'</div>',"oro");
    c.querySelectorAll("[data-ig-gesto]").forEach(function(b){b.onclick=function(){var g=b.getAttribute("data-ig-gesto");abxChiudi();
      if(g==="fissa")agFissa(null,vIntegrator);else if(g==="pub"){M.tipo="";M.fatto=null;M.msg="";vai("megafono");}else settApriTutti(true);};});};
  leggiTeam().then(function(l){if(io.nucleo||(l||[]).some(function(t){return t.nome==="Vicinati del Cibo"||t.nome==="Felicitas Festival";}))
    metti("#int-ge-prod",abxCard("prod","terra","prod","I miei prodotti",false));},function(){});
  if(io.coordina||(io.ruoli||[]).some(function(r){return r.funzione==="logistica";}))
    metti("#int-ge-cassa",'<button type="button" class="abx-cd" data-abx="cassa" style="--k:var(--fm-oro)"><span class="abx-su"><span class="int-ic">€</span><span class="abx-fr">›</span></span><b>Cassa</b></button>');
  if(io.nucleo||(io.ruoli||[]).some(function(r){return r.ruolo==="eventi";}))
    metti("#int-ge-iscr",'<button type="button" class="abx-cd" data-abx="iscr" style="--k:var(--fm-fuoco)"><span class="abx-su"><span class="int-ic">✦</span><span class="abx-fr">›</span></span><b>Iscritti Festival</b></button>');
  geOrdiniNewsletter(metti);geDiventa(metti);geBozze(metti); /* SQL 438: bozze con link */ /* SQL 425: proposte «Fai diventare…» del karma yoga, a nucleo e ruoli */ /* SQL 426: Ordini (nucleo e produttori) e Newsletter (nucleo) */
  var ok=function(r){return (r&&!r.error&&r.data)||[];};
  /* le richieste da seguire (prima in ESPANDI): team dell'Assistenza comunitaria integrata e nucleo; aprono la coda del team.
     18/12 Gab: «sposta richieste da seguire su gesionale» */
  Promise.all([db.rpc("fm_team_mutuo_aiuto"),leggiTeam()]).then(function(v){var tid=v[0]&&!v[0].error&&v[0].data,l=v[1]||[];
    if(!tid||!(io.nucleo||l.some(function(t){return t.team_id===tid;})))return;
    return db.rpc("fm_assistenza_coda").then(function(r){if(vista!=="integrator")return;var q=ok(r);
      var nu=q.filter(function(x){return !x.seguita_da&&!x.letta;}).length,pr=q.filter(function(x){return !!x.seguita_da;}).length;
      metti("#int-ge-ric",'<button type="button" class="abx-cd larga'+(nu?' int-pieno':'')+'" id="int-ric" style="--k:var(--fm-fuoco)"><span class="abx-su"><strong class="int-n">'+nu+' · '+pr+'</strong><span class="abx-fr">›</span></span><b>Le richieste da seguire</b><small>Nuove · In carico</small></button>');
      var b=$("#int-ric");if(b)b.onclick=function(){team.id=tid;team.tipo="team";team.torna="integrator";vai("team");};});}).catch(function(){});
  if(guido)Promise.all([db.rpc("fm_prodotti_proposte").then(ok,function(){return [];}),db.rpc("fm_ingressi_da_confermare").then(ok,function(){return [];})]).then(function(x){
    var n=x[0].length+x[1].length;if(vista!=="integrator")return;
    metti("#int-ge-conf",'<button type="button" class="abx-cd larga'+(n?' int-pieno':'')+'" id="int-conf" style="--k:var(--fm-oro)"><span class="abx-su"><strong class="int-n">'+n+'</strong><span class="abx-fr">›</span></span><b>Da confermare</b></button>');
    var b=$("#int-conf");if(b)b.onclick=function(){prodottiDaConfermare();};});
  /* SQL 457: la tabella dei prodotti, per il nucleo e i ruoli Logistica; finché la funzione non c'è la riga non compare */
  if(tpPosso())db.rpc("fm_prodotti_tabella").then(function(r){if(!r||r.error||vista!=="integrator")return;
    metti("#int-ge-tab",'<button type="button" class="abx-cd larga" id="int-tab" style="--k:var(--fm-terra)"><span class="abx-su"><span class="abx-fr">›</span></span><b>Prodotti</b></button>');
    var b=$("#int-tab");if(b)b.onclick=function(){prodottiTabella();};},function(){});
  if(io.nucleo)db.from("cervello_proposte").select("id",{count:"exact",head:true}).eq("stato","in_attesa").is("squadra_id",null).then(function(r){
    var k=(r&&!r.error&&r.count)||0;if(vista!=="integrator")return;
    metti("#int-ge-voci",'<button type="button" class="abx-cd" data-abx="voci" style="--k:var(--fm-etere)"><span class="abx-su"><strong class="int-n">'+k+'</strong><span class="abx-fr">›</span></span><b>Voci dell\'indice</b></button>');},function(){});
}
function igMostra(d){d.querySelector(".ig-home").hidden=!!INT.area;
  d.querySelectorAll("[data-ig-dentro]").forEach(function(x){x.hidden=x.getAttribute("data-ig-dentro")!==INT.area;});window.scrollTo(0,0);}
/* una tessera diventa riga: icona, nome, a cosa serve, il numero solo se c'è qualcosa che aspetta */
function igRiga(el){
  var k=el.id||el.getAttribute("data-abx")||(el.hasAttribute("data-int")?"agenda":""),info=IG_RIGHE[k]||["indice",""];
  var b=el.querySelector("b"),t=b?b.textContent:"",ne=el.querySelector(".int-n"),nn=ne?String(ne.textContent).split("·").map(function(x){return parseInt(x,10)||0;}):[0];
  var n=nn[0],desc=info[1];
  if(k==="int-ric"&&nn[1])desc=nn[1]+" in carico";
  if(k==="int-nl"){desc=n+(n===1?" iscritto":" iscritti");n=0;}
  el.className="ig-r";el.setAttribute("data-ig",k);el.setAttribute("data-ig-n",String(n));el.removeAttribute("style");
  el.innerHTML='<span class="ri">'+intIc(info[0])+'</span><span class="rt"><b>'+esc(t)+'</b>'+(desc?'<small>'+esc(desc)+'</small>':'')+'</span>'+
    (n>0?'<em class="ig-n">'+n+'</em>':'')+'<span class="ig-ch">'+intIc("chev")+'</span>';}
function igSistema(d){
  d.querySelectorAll(".ig-lista .abx-cd").forEach(igRiga);
  var o=d.querySelector("#ig-oggi");if(!o)return;
  var h=IG_OGGI.map(function(x){var el=d.querySelector('[data-ig="'+x[0]+'"]'),n=el?Number(el.getAttribute("data-ig-n"))||0:0;if(!n)return "";
    var ar=el.closest("[data-ig-dentro]"),k=ar?ar.getAttribute("style"):"";
    return '<button type="button" class="ig-og" data-ig-va="'+x[0]+'" style="'+esc(k)+'"><b>'+n+'</b><span>'+esc(n===1?x[1]:x[2])+'</span><span class="ig-ch">'+intIc("chev")+'</span></button>';}).join("");
  o.innerHTML=h||'<p class="ig-vuoto">Niente in attesa.</p>';
  o.querySelectorAll("[data-ig-va]").forEach(function(b){b.onclick=function(){var el=d.querySelector('[data-ig="'+b.getAttribute("data-ig-va")+'"]');if(el)el.click();};});
  d.querySelectorAll("[data-ig-area]").forEach(function(b){var t=0;d.querySelectorAll('[data-ig-dentro="'+b.getAttribute("data-ig-area")+'"] [data-ig-n]').forEach(function(x){t+=Number(x.getAttribute("data-ig-n"))||0;});
    var e=b.querySelector(".ig-bd");e.hidden=!t;e.textContent=t||"";});
}
/* l'agenda: nel Gestionale con «Fissa un incontro», in Abitare da guardare per sapere cosa c'è in giro */
function intAgenda(conFissa){
  var w=abxFoglio("Agenda",'<div id="int-ag"><p class="nota">Un momento…</p></div>'+(conFissa?'<div class="abx-tasti"><button type="button" class="abx-oro" id="int-ag-fissa">Fissa un incontro</button></div>':''),"acqua");
  if(conFissa)$("#int-ag-fissa").onclick=function(){abxChiudi();agFissa(null,function(){vai(vista);});};
  agLeggi().then(function(l){var e=$("#int-ag");if(!e)return;if(!l){e.innerHTML='<p class="nota">L\'agenda non risponde, riprova tra poco.</p>';return;}
    e.innerHTML=agElenco(l);if(conFissa)agLegaAnnulla(e,function(){intAgenda(true);});else e.querySelectorAll("[data-ag-annulla]").forEach(function(b){b.remove();});});
}

/* ── SISTEMA INFORMATIVO: l'albero a righe (integrator_nodi, SQL 405) ──
   18/12 Gab: «io non capisco perchè le card / io avevo chiesto un modello simile ad outline» · «conta che io voglio anche i media» → «ok».
   Come PRG-23A (OmniOutliner): una sola pagina a righe; ogni riga ha sigla, segno del tipo, titolo, media; ▸ apre e chiude;
   si apre un ramo intero o tutto; la card si legge e si modifica nella sua riga; i media si vedono dentro la riga; in fondo le Teche.
   I media nuovi vanno nello spazio file privato «integrator» (SQL 416): li vede chi vede la riga. */
function intSistema(){
  var d=$("#int-dentro");if(!d)return;
  function poi(){var k=window.fmIntegratorRiga;window.fmIntegratorRiga=null;intDisegna();if(!k||!INT.nodi)return;
    if(INT.nodi[k])intMostra(k);else intTrova(k).then(function(ok){if(ok&&vista==="integrator"&&INT.spazio==="si")intMostra(k);});}
  if(INT.nodi&&!INT.errore){poi();return;}
  d.innerHTML='<p class="nota">Un momento…</p>';
  intElenco().then(poi);
}
/* ── LETTURE · 1/1/2027 · Gab: «è gia la terza volta che quando entro su integrator (informativo) mi dice un momento e ci vogliono minuti»
   Prima la pagina leggeva in fila tutto l'albero, i nomi, i media e la tabella intera, e disegnava solo alla fine. Ora, «prima il contenuto»:
   intElenco() legge solo parti e voci coi nomi e basta per disegnare; intVoce(v) legge i testi e i file della voce che si apre;
   intCarica() legge anche tutto il resto e serve solo a «Indice a righe» e «Fai diventare». Ogni lettura ha un tempo massimo. */
var INT_COL="id,padre_id,ordine,tipo,sezione,capitolo_id,riga_id,titolo,testo,nota,link,allegato,chi_id,livello,stato,creato_da";
function intEntro(q,ms){var t,c=typeof AbortController==="function"&&q&&q.abortSignal?new AbortController():null;if(c)q=q.abortSignal(c.signal);
  var fine=new Promise(function(_,no){t=setTimeout(function(){no({code:"TEMPO",message:"Non risponde, riprova tra poco."});if(c)c.abort();},ms||15000);});
  return Promise.race([Promise.resolve(q),fine]).then(function(r){clearTimeout(t);return r;},function(e){clearTimeout(t);throw e;});}
/* la banca dati dà al massimo 1000 righe per volta: si legge a pagine finché finisce (23/12/2026) */
function intPagine(tab,col,ord,filtro){var tutte=[];
  function pagina(da){var q=db.from(tab).select(col);if(filtro)q=filtro(q);ord.forEach(function(o){q=q.order(o);});
    return intEntro(q.range(da,da+999)).then(function(r){if(!r||r.error)throw (r&&r.error)||{};tutte=tutte.concat(r.data||[]);
      return (r.data||[]).length===1000&&da<60000?pagina(da+1000):tutte;});}
  return pagina(0);}
function intOrdina(l){return l.sort(function(a,b){return a.ordine-b.ordine;});}
function intRamo(n){return n.tipo==="parte"||n.tipo==="voce";}
function intCapi(ids){var p=[];for(var i=0;i<ids.length;i+=150)p.push(ids.slice(i,i+150));
  return Promise.all(p.map(function(x){return intEntro(db.from("cervello_capitoli").select("id,titolo,descrizione,livello,gruppo_id").in("id",x)).then(function(r){
    if(!r||r.error)throw (r&&r.error)||{};(r.data||[]).forEach(function(v){INT.capi[v.id]=v;});});}));}
function intElenco(){
  INT.errore="";var giro=INT.giro=(INT.giro||0)+1;
  if(!INT.aperti){INT.aperti={};INT.letti={};try{(JSON.parse(sessionStorage.getItem("fm-int-aperti")||"[]")).forEach(function(k){INT.aperti[k]=1;});}catch(e){}}
  /* i team non fanno aspettare l'elenco: quando arrivano la pagina si aggiorna */
  intEntro(db.rpc("fm_integrator_gruppi")).then(function(r){if(!r||r.error)throw (r&&r.error)||{};var g=r.data||{},m={};
    (g.gruppi||[]).forEach(function(x){m[x.id]=x;});INT.gruppi=m;INT.sezG=g.sezioni||{};intArrivato();}).then(null,function(){});
  var p=INT.elenco=Promise.all([intPagine("integrator_nodi",INT_COL,["ordine","id"],function(q){return q.in("tipo",["parte","voce"]);}),
    intPagine("cervello_capitoli","id,titolo,descrizione,livello,gruppo_id",["id"],function(q){return q.not("livello","is",null);})]).then(function(x){
      x[1].forEach(function(v){INT.capi[v.id]=v;});
      /* le parti ci sono sempre: un elenco vuoto vuol dire che la lettura è arrivata senza l'accesso */
      if(!x[0].length)throw {code:"VUOTO"};
      var ids=x[0].filter(function(n){return n.capitolo_id&&!INT.capi[n.capitolo_id];}).map(function(n){return n.capitolo_id;});
      return intCapi(ids).then(function(){return x[0];});
    }).then(function(l){if(giro!==INT.giro)return INT.elenco;
      var nodi={},figli={};l.forEach(function(n){nodi[n.id]=n;(figli[n.padre_id||""]=figli[n.padre_id||""]||[]).push(n);});
      Object.keys(figli).forEach(function(k){intOrdina(figli[k]);});
      INT.nodi=nodi;INT.figli=figli;INT.media={};INT.pieno=false;INT.medTutti=false;
    },function(e){if(giro!==INT.giro)return INT.elenco;INT.errore=e&&(e.code==="42P01"||e.code==="PGRST205")?"pronto":"rete";INT.nodi=null;});
  return p;
}
/* un pezzo arrivato dopo: si aggiorna la vista aperta, senza togliere da sotto le mani ciò che si sta scrivendo */
function intArrivato(){if(vista!=="integrator"||!INT.nodi)return;
  if(INT.spazio==="si"){if(argVista()==="tab")argAggiorna();else if($("#int-ol")&&!INT.modifica)intDisegna();}
  else if(INT.spazio==="fi"&&$("#fil"))filTab();}
/* tutto l'albero, anche le card e i media di ogni voce */
function intCarica(){return intElenco().then(intResto);}
function intResto(){if(INT.errore||!INT.nodi||INT.pieno)return Promise.resolve();var mio=INT.nodi;INT.restoNo=false;
  return Promise.all([intPagine("integrator_nodi",INT_COL,["ordine","id"],function(q){return q.not("tipo","in","(parte,voce)");}),intMediaTutti()]).then(function(x){
    if(INT.nodi!==mio)return intResto();
    Object.keys(INT.figli).forEach(function(k){INT.figli[k]=INT.figli[k].filter(intRamo);});
    x[0].forEach(function(n){if(intRamo(n))return;INT.nodi[n.id]=n;(INT.figli[n.padre_id||""]=INT.figli[n.padre_id||""]||[]).push(n);});
    Object.keys(INT.figli).forEach(function(k){intOrdina(INT.figli[k]);});INT.pieno=true;
  },function(){if(INT.nodi!==mio)return intResto();INT.restoNo=true;});}
function intPieno(){if(INT.corso)return INT.corso;
  var p=INT.corso=(INT.nodi&&!INT.errore?intResto():intCarica()).then(function(){if(INT.corso===p)INT.corso=null;});return p;}
/* tutti i file caricati nelle righe, con le sole righe che li tengono */
function intMediaTutti(){if(INT.medTutti)return Promise.resolve();var mio=INT.nodi;
  return intPagine("integrator_media","id,nodo_id,percorso,nome,tipo,creato_il",["creato_il","id"]).then(function(l){if(INT.nodi!==mio)return;
    var m={};l.forEach(function(x){(m[x.nodo_id]=m[x.nodo_id]||[]).push(x);});
    return intNodi(Object.keys(m)).then(function(){if(INT.nodi===mio){INT.media=m;INT.medTutti=true;}});});}
/* righe per id, con quelle di sopra fino alla voce */
function intNodi(ids){ids=ids.filter(function(k,i){return k&&!INT.nodi[k]&&ids.indexOf(k)===i;});if(!ids.length)return Promise.resolve();var mio=INT.nodi,p=[],su=[];
  for(var i=0;i<ids.length;i+=150)p.push(ids.slice(i,i+150));
  return Promise.all(p.map(function(x){return intEntro(db.from("integrator_nodi").select(INT_COL).in("id",x)).then(function(r){if(!r||r.error)throw (r&&r.error)||{};
    (r.data||[]).forEach(function(n){mio[n.id]=n;su.push(n.padre_id);});});})).then(function(){return INT.nodi===mio&&su.length?intNodi(su):null;});}
function intTrova(id){return intNodi([id]).then(function(){return !!INT.nodi[id];},function(){return false;});}
/* la voce che si apre: le sue righe, i testi e i file. v._giu: 1 letta, -1 non ha risposto */
function intVoce(v){if(!v)return Promise.resolve();
  return intEntro(db.from("integrator_nodi").select(INT_COL).eq("padre_id",v.id).order("ordine").order("id").limit(1000)).then(function(r){if(!r||r.error)throw (r&&r.error)||{};
    if(INT.nodi[v.id]!==v)return;var giu=(r.data||[]).filter(function(n){return !intRamo(n);});
    giu.forEach(function(n){INT.nodi[n.id]=n;});INT.figli[v.id]=intOrdina((INT.figli[v.id]||[]).filter(intRamo).concat(giu));
    var ids=[v.id].concat(giu.map(function(n){return n.id;})),p=[intCaricaCard(v)];
    if(!INT.medTutti)for(var i=0;i<ids.length;i+=150)(function(x){p.push(intEntro(db.from("integrator_media").select("id,nodo_id,percorso,nome,tipo,creato_il").in("nodo_id",x).order("creato_il")).then(function(q){
      if(!q||q.error)throw (q&&q.error)||{};x.forEach(function(k){INT.media[k]=[];});(q.data||[]).forEach(function(m){INT.media[m.nodo_id].push(m);});}));})(ids.slice(i,i+150));
    return Promise.all(p).then(function(){v._giu=giu.some(function(n){return n.riga_id&&n.stato!=="cestino"&&!INT.card[n.riga_id];})?-1:1;});
  }).then(null,function(){v._giu=-1;});}
/* «Riprova» dentro una voce, nelle due viste */
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-int-rileggi]"),n=b&&INT.nodi&&INT.nodi[b.getAttribute("data-int-rileggi")];if(!n)return;
  n._giu=0;INT.restoNo=false;if(argVista()==="tab")argApri(n.id,ARG.testo);else intDisegna();});
function intNonRisponde(n){return '<p class="nota">Non risponde, riprova tra poco.</p><button type="button" class="abx-vuoto" data-int-rileggi="'+n.id+'">Riprova</button>';}
function intTitolo(n){
  if(n.tipo==="voce")return (INT.capi[n.capitolo_id]||{}).titolo||"Voce";
  if(n.tipo==="card"&&n.riga_id){var r=INT.card[n.riga_id];if(r)return String(r.testo).split("\n")[0];return n.titolo||"Card";}
  return n.titolo||String(n.testo||"").split("\n")[0]||(n.tipo==="nota"?"Nota":"");
}
function intSigla(n){
  var parte=n,cat=[];while(parte&&parte.padre_id){var fr=INT.figli[parte.padre_id]||[];
    var v=fr.filter(function(x){return x.tipo==="voce";}),k=fr.filter(function(x){return x.tipo!=="voce";});
    cat.unshift(parte.tipo==="voce"?String(v.indexOf(parte)+1):String.fromCharCode(65+Math.min(25,k.indexOf(parte))));parte=INT.nodi[parte.padre_id];}
  var p=parte&&INT_PARTI[parte.sezione]?INT_PARTI[parte.sezione][0]:(parte?String(parte.titolo||"").slice(0,2).toUpperCase():"");
  var s="";cat.forEach(function(x,i){s+=(/[A-Z]/.test(x)?"":(i&&!/[A-Z]/.test(cat[i-1])?".":""))+x;});
  return p+(s?" "+s:"");
}
function intEl(n){var x=n;while(x&&x.padre_id)x=INT.nodi[x.padre_id];return (INT_PARTI[x&&x.sezione]||["","oro"])[1];}
function intFigli(id){return (INT.figli[id]||[]).filter(function(x){return x.stato!=="cestino";});}
function intConta(id){var n=0;intFigli(id).forEach(function(x){if(x.tipo==="voce")n+=intConta(x.id);else n++;});return n;}
/* il team che segue la riga (SQL 431/444): la voce ha il suo, se no eredita quello di sopra; la parte quello della sezione */
function intGruppo(n){var g=null;while(n&&!g){if(n.tipo==="parte")g=(INT.sezG||{})[n.sezione]||null;else if(n.tipo==="voce")g=(INT.capi[n.capitolo_id]||{}).gruppo_id||null;
  n=n.padre_id?INT.nodi[n.padre_id]:null;}return g&&(INT.gruppi||{})[g]?g:null;}
function intChip(n){if(n.tipo!=="voce"&&n.tipo!=="parte")return "";var g=intGruppo(n);if(!g)return "";
  var su=n.padre_id?intGruppo(INT.nodi[n.padre_id]):null;if(g===su)return "";
  return '<span class="io-g'+(INT.gruppi[g].mio?' io-g-mio':'')+'">'+esc(INT.gruppi[g].nome)+'</span>';}
function intHoGruppo(){return Object.keys(INT.gruppi||{}).some(function(k){return INT.gruppi[k].mio;});}
/* «Il mio gruppo»: restano le parti e le voci dove c'è un ramo di un mio team */
function intMio(n){if(n.tipo!=="voce"&&n.tipo!=="parte")return true;var g=intGruppo(n);if(g&&INT.gruppi[g].mio)return true;
  return intFigli(n.id).some(function(x){return (x.tipo==="voce")&&intMio(x);});}
function intSalvaAperti(){try{sessionStorage.setItem("fm-int-aperti",JSON.stringify(Object.keys(INT.aperti)));}catch(e){}}

/* i media di una riga: quelli caricati qui (SQL 416), le foto e il PDF della card, i link a video, audio, immagini e PDF nel testo */
var INT_MSEGNO={foto:"◫",video:"▶",audio:"♪",pdf:"PDF"};
function intMedia(n){
  var l=[];(INT.media[n.id]||[]).forEach(function(m){l.push({tipo:m.tipo,nome:m.nome,priv:m.percorso,id:m.id});});
  var r=n.riga_id?INT.card[n.riga_id]:null,testo=r?r.testo:(n.testo||"")+" "+(n.link||"");
  if(r){String(r.foto||"").split(/\s+/).forEach(function(u){var x=fmMediaUrl(u);if(x)l.push({tipo:"foto",url:x});});
    var pdf=fmMediaUrl(r.file);if(pdf)l.push({tipo:"pdf",url:pdf,nome:r.file_nome||"Documento"});}
  (String(testo).match(/https?:\/\/[^\s<>"]+/g)||[]).forEach(function(u){u=u.replace(/[.,;:)»]+$/,"");var y=ytId(u),q=u.split(/[?#]/)[0].toLowerCase();
    if(y)l.push({tipo:"video",yt:y,url:u});else if(/\.(mp3|m4a|wav|ogg|aac)$/.test(q))l.push({tipo:"audio",url:u});
    else if(/\.(mp4|mov|webm)$/.test(q))l.push({tipo:"video",url:u});else if(/\.(jpe?g|png|webp|gif)$/.test(q))l.push({tipo:"foto",url:u});
    else if(/\.pdf$/.test(q))l.push({tipo:"pdf",url:u,nome:decodeURIComponent(q.split("/").pop())});});
  return l;
}
function intSegni(l){var t={};l.forEach(function(m){t[m.tipo]=1;});
  return ["foto","video","audio","pdf"].filter(function(k){return t[k];}).map(function(k){return '<i class="io-ms" title="'+k+'">'+INT_MSEGNO[k]+'</i>';}).join("");}
function intMediaHTML(l){return l.map(function(m,i){
  var s=m.priv?' data-priv="'+esc(m.priv)+'"':'';
  if(m.tipo==="video"&&m.yt)return ytTasto(m.yt);
  if(m.tipo==="foto")return '<img class="int-foto" alt=""'+(m.priv?s+' src="data:,"':' src="'+esc(m.url)+'"')+' loading="lazy">';
  if(m.tipo==="audio")return '<audio class="io-au" controls preload="none"'+(m.priv?s:' src="'+esc(m.url)+'"')+'></audio>';
  if(m.tipo==="video")return '<video class="io-vi" controls preload="metadata" playsinline'+(m.priv?s:' src="'+esc(m.url)+'"')+'></video>';
  return '<a class="int-link" target="_blank" rel="noopener noreferrer"'+(m.priv?s+' href="#"':' href="'+esc(m.url)+'"')+'>'+esc(m.nome||"PDF")+' ›</a>';}).join("");}
/* i file privati si aprono con un indirizzo firmato che vale un'ora */
function intFirma(box){
  var el=[].slice.call(box.querySelectorAll("[data-priv]")).filter(function(x){return !x.getAttribute("data-ok");});if(!el.length)return;
  var p=el.map(function(x){return x.getAttribute("data-priv");});
  db.storage.from("integrator").createSignedUrls(p,3600).then(function(r){var m={};((r&&r.data)||[]).forEach(function(x){if(x&&x.signedUrl)m[x.path]=x.signedUrl;});
    el.forEach(function(x){var u=m[x.getAttribute("data-priv")];if(!u)return;x.setAttribute("data-ok","1");if(x.tagName==="A")x.href=u;else x.src=u;});},function(){});
}

/* la pagina: Cerca, i comandi per tutto, poi le righe */
function intDisegna(){
  var d=$("#int-dentro");if(!d||INT.spazio!=="si")return;
  /* 27/12/2026 · il Sistema informativo si apre in tabella (38n); l'indice a righe resta dietro «Indice a righe» */
  if(typeof argDisegna==="function"&&argVista()==="tab"){argDisegna();return;}
  if(INT.errore){d.innerHTML='<p class="abx-t">'+(INT.errore==="pronto"?'Il sistema informativo è in preparazione.':'Non risponde, riprova tra poco.')+'</p>'+
    (INT.errore==="rete"?'<button type="button" class="abx-vuoto" id="int-riprova">Riprova</button>':'');var b=$("#int-riprova");if(b)b.onclick=function(){INT.nodi=null;intSistema();};return;}
  var su=window.scrollY;
  if(!INT.pieno&&!INT.restoNo)intPieno().then(function(){if(vista==="integrator"&&INT.spazio==="si"&&argVista()!=="tab"&&!INT.modifica)intDisegna();});
  if(!$("#int-ol")){
    /* 19/12 veste nuova: Cerca e un solo «···»; «Apri tutto», «Chiudi tutto», le voci vuote e l'indice analitico stanno lì dentro */
    d.innerHTML='<div class="io-cerca"><input type="search" class="int-cerca" id="int-cerca" placeholder="Cerca nell\'indice" value="'+esc(INT.cerca)+'">'+
      '<button type="button" class="io-altro" id="int-altro" aria-label="Altro">'+intIc("altro")+'</button></div>'+
      '<div class="io-filtro" id="int-filtro"></div><button type="button" class="tp-b sec ar-torna" id="int-tab">Tabella</button><h2 class="io-h" id="int-h">Indice</h2><div id="int-risu"></div><div class="io" id="int-ol" role="tree"></div>';
    var q=$("#int-cerca");q.oninput=function(){INT.cerca=q.value;intRisultati();};
    $("#int-tab").onclick=function(){try{localStorage.setItem("fm-int-vista","tab");}catch(e){}d.innerHTML="";intDisegna();};
    $("#int-altro").onclick=function(){
      var c=intMenu("Indice",'<button type="button" data-m="tutto">Apri tutto</button><button type="button" data-m="chiudi">Chiudi tutto</button>'+
        '<button type="button" data-m="vuote">'+(INT.vuote?'Tutte le voci':'Voci vuote')+'</button><button type="button" data-idx-apri="1">Indice analitico</button>',"oro");
      c.querySelectorAll("[data-m]").forEach(function(b){b.onclick=function(){var m=b.getAttribute("data-m");
        if(m==="tutto"){INT.qui=null;intApriTutto();}else if(m==="chiudi"){INT.aperti={};INT.letti={};INT.modifica=null;INT.qui=null;intSalvaAperti();intDisegna();}
        else{INT.vuote=!INT.vuote;intRisultati();}};});};}
  colNomi(); /* SQL 425: i nomi della colonna «chi» */
  var fl=$("#int-filtro");if(fl){if(!intHoGruppo()){INT.mio=false;fl.innerHTML="";}
    else{fl.innerHTML='<button type="button" class="io-mio'+(INT.mio?' io-on':'')+'" id="int-mio" aria-pressed="'+!!INT.mio+'">'+intIc("persone")+'Il mio gruppo</button>';
      $("#int-mio").onclick=function(){INT.mio=!INT.mio;intDisegna();};}}
  var h=intFigli("").map(function(p){return intRiga(p,0);}).join("")+intTeche()+intCestino();
  $("#int-ol").innerHTML=h;intLegaOl($("#int-ol"));intFirma($("#int-ol"));
  intRisultati();
  window.scrollTo(0,su);
  var manca=Object.keys(INT.aperti).filter(function(k){var n=INT.nodi[k];return n&&n.tipo==="voce"&&n._giu!==-1&&intFigli(k).some(function(x){return x.riga_id&&!INT.card[x.riga_id];});});
  if(manca.length&&!INT.carico){INT.carico=1;Promise.all(manca.map(function(k){return intCaricaCard(INT.nodi[k]);})).then(function(){INT.carico=0;if(vista==="integrator"&&INT.spazio==="si")intDisegna();});}
}
function intRiga(n,lv){
  if(INT.mio&&!intMio(n))return "";
  var fig=intFigli(n.id),aperta=!!INT.aperti[n.id],card=n.tipo!=="parte"&&n.tipo!=="voce",letta=card&&!!INT.letti[n.id];
  var mk={parte:"",voce:"",card:"❖",nota:"✎"}[n.tipo]||"❖",ml=card?intMedia(n):(INT.media[n.id]||[]).map(function(m){return {tipo:m.tipo,nome:m.nome,priv:m.percorso,id:m.id};});
  var apribile=!card&&(fig.length||n.tipo==="voce"),k=n.tipo==="voce"&&INT.pieno?intConta(n.id):0,nv=n.tipo==="parte"?fig.filter(function(x){return x.tipo==="voce";}).length:0;
  var h='<div class="io-r io-'+n.tipo+(aperta||letta?' io-aperta':'')+'"'+(intScrive()&&n.tipo!=="parte"?' draggable="true"':'')+' role="treeitem" aria-level="'+(lv+1)+'"'+(apribile||card?' aria-expanded="'+(aperta||letta)+'"':'')+' data-r="'+n.id+'" style="--d:'+lv+';--k:var(--fm-'+intEl(n)+')">'+
    '<button type="button" class="io-tri" data-tri="'+n.id+'" aria-label="'+(aperta||letta?'Chiudi':'Apri')+'"'+(apribile||card?'':' disabled')+'>'+(apribile||card?intIc("chev"):'')+'</button>'+
    '<span class="io-sg int-pc">'+esc(intSigla(n))+'</span>'+(n.tipo==="parte"?'<span class="io-bar" aria-hidden="true"></span>':mk?'<span class="io-mk" aria-hidden="true">'+mk+'</span>':'')+
    '<button type="button" class="io-t" data-tri="'+n.id+'">'+esc(intTitolo(n))+(n.stato==="proposta"?' <em>Proposta</em>':'')+'</button>'+
    '<span class="io-m">'+intChip(n)+intSegni(ml)+(nv?'<span class="io-n">'+nv+(nv===1?' voce':' voci')+'</span>':k?'<span class="io-n">'+k+'</span>':(n.tipo==="voce"&&INT.pieno?'<span class="io-vuota">vuota</span>':''))+'</span>'+intColonne(n)+'</div>';
  if(card&&letta)h+=intCorpo(n,lv+1,ml);
  if(!card&&aperta){
    var v=n.tipo==="voce"?(INT.capi[n.capitolo_id]||{}):{};
    if(v.descrizione)h+='<p class="io-nota" style="--d:'+(lv+1)+'">'+esc(v.descrizione)+'</p>';
    if(n.tipo==="voce"){var ct=intColTel(n);if(ct)h+='<div class="io-corpo io-corpo-col" style="--d:'+(lv+1)+'">'+ct+'</div>';}
    if(n.tipo==="voce"&&n.capitolo_id)h+='<div class="io-dove" data-dove="'+esc(n.capitolo_id)+'" style="--d:'+(lv+1)+'">'+intDove(n)+'</div>';
    if(ml.length)h+='<div class="io-corpo" style="--d:'+(lv+1)+'">'+intMediaHTML(ml)+intTogliMedia(ml)+'</div>';
    var mancano=fig.some(function(x){return x.riga_id&&!INT.card[x.riga_id];});
    if(n._giu===-1||(n.tipo==="voce"&&INT.restoNo))h+='<div class="io-corpo" style="--d:'+(lv+1)+'">'+intNonRisponde(n)+'</div>';
    else if(mancano||(n.tipo==="voce"&&!INT.pieno))h+='<p class="io-nota" style="--d:'+(lv+1)+'">Un momento…</p>';
    else h+=fig.map(function(x){return intRiga(x,lv+1);}).join("");
    /* 19/12 veste nuova: un tasto principale, il resto nel «···» con una riga che dice a cosa serve */
    if(INT.qui===n.id){var pri=n.tipo==="voce"?'<button type="button" class="io-oro" data-nuova="'+n.id+'">'+(intScrive()?'+ Card':'+ Proponi una card')+'</button>':
        intScrive()?'<button type="button" class="io-oro" data-voce="'+n.id+'">+ Voce</button>':'';
      h+='<div class="io-az" style="--d:'+(lv+1)+'">'+pri+(intAltroVoce(n)?'<button type="button" class="io-altro" data-altro="'+n.id+'" aria-label="Altro">'+intIc("altro")+'</button>':'')+'</div>';}
    if(INT.modifica&&INT.modifica.padre===n.id)h+=intModulo(lv+1);
  }
  return h;
}
/* la card aperta nella sua riga: testo intero, media, chi scrive la cambia qui */
/* 18/12 elenco Integrator, «Tasti dalla voce al Giornale e alle pagine»: dalla voce aperta si va dove si legge.
   Cervello (la voce), le pagine dell'indice dei link (FM_INDICE_LINK, guida solo per nucleo e ruoli), gli articoli del Giornale nati dalla voce (orme.capitolo_id). */
function intDovePag(n){var t=String((INT.capi[n.capitolo_id]||{}).titolo||n.titolo||"").toLowerCase();
  return (window.FM_INDICE_LINK||[]).filter(function(k){return k.voce&&t.indexOf(k.voce)>=0&&(!k.guida||io.nucleo||(io.ruoli||[]).length);});}
function intDove(n){var cid=n.capitolo_id;INT.dove=INT.dove||{};
  if(!(cid in INT.dove)){INT.dove[cid]=null;
    db.from("orme").select("id,titolo,momento").eq("capitolo_id",cid).eq("tipo","articolo").order("momento",{ascending:false}).limit(6)
      .then(function(r){INT.dove[cid]=(r&&!r.error&&r.data)||[];},function(){INT.dove[cid]=[];})
      .then(function(){document.querySelectorAll('[data-dove="'+cid+'"]').forEach(function(e){e.innerHTML=intDove(n);});});}
  var art=INT.dove[cid]||[],pag=intDovePag(n);
  var liv=intVisLiv(n),priv=liv==="ruolo"||liv==="nucleo";
  return (priv?'<span class="io-dove-t io-dove-p">'+intIc("lucchetto")+'Privata</span>':'')+'<span class="io-dove-t">Si legge in</span>'+
    '<a class="io-dove-b" href="strumento.html?voce='+encodeURIComponent(cid)+'">Coscienza ›</a>'+
    pag.map(function(k){return '<button type="button" class="io-dove-b" data-dove-pag="'+esc(k.url)+'" data-dove-tit="'+esc(k.titolo)+'">'+esc(k.titolo)+' ›</button>';}).join("")+
    art.map(function(o){return '<a class="io-dove-b io-dove-g" href="strumento.html?v=giornale&amp;articolo='+encodeURIComponent(o.id)+'">Lunario · '+esc(o.titolo||"articolo")+' ›</a>';}).join("");}
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-dove-pag]");if(!b)return;
  var c=$("#corpo");if(!c)return;
  c.innerHTML='<div style="max-width:680px;margin:0 auto;padding:10px 16px 0"><button type="button" class="abx-torna" id="io-dove-torna">‹ Integrator</button></div><iframe class="cos-in" src="'+esc(b.getAttribute("data-dove-pag"))+'" title="'+esc(b.getAttribute("data-dove-tit"))+'"></iframe>';
  $("#io-dove-torna").onclick=function(){vIntegrator();};window.scrollTo(0,0);});
function intCorpo(n,lv,ml){
  if(INT.modifica&&INT.modifica.id===n.id)return intModulo(lv);
  var r=n.riga_id?INT.card[n.riga_id]:null;
  if(n.riga_id&&!r)return '<p class="io-nota" style="--d:'+lv+'">Un momento…</p>';
  var pr=intParagrafi(r?r.testo:((n.titolo||"")+"\n\n"+(n.testo||"")));pr.shift();
  var scrive=intScrive(),mia=n.creato_da&&n.creato_da===io.id;
  return '<div class="io-corpo" style="--d:'+lv+'">'+intColTel(n)+pr.map(function(x){return '<p class="abx-t">'+intTestoP(x)+'</p>';}).join("")+intMediaHTML(ml)+intTogliMedia(ml)+
    (r?'<p class="int-quando">'+esc(intSigla(n))+' · cambiata il '+esc(new Date(r.modificata_il).toLocaleDateString("it-IT"))+'</p>':'')+
    '<div class="io-az io-az0">'+(n.stato==="proposta"&&scrive?'<button type="button" class="io-oro" data-conf="'+n.id+'">Conferma</button>':'')+
      (scrive&&n.riga_id?'<button type="button" class="io-oro io-mod" data-mod="'+n.id+'">'+intIc("matita")+'Modifica</button>':'')+
      (intAltroCard(n)?'<button type="button" class="io-altro" data-altro="'+n.id+'" aria-label="Altro">'+intIc("altro")+'</button>':'')+'</div></div>';
}
function intTogliMedia(ml){if(!intScrive())return "";var p=ml.filter(function(m){return m.priv;});if(!p.length)return "";
  return '<div class="io-az io-az0">'+p.map(function(m){return '<button type="button" data-togli-media="'+m.id+'">Togli '+esc(m.nome||m.tipo)+'</button>';}).join("")+'</div>';}
/* il «···»: ciò che non è il tasto principale, in un foglio */
function intAltroCard(n){var scrive=intScrive(),mia=n.creato_da&&n.creato_da===io.id;
  return intDiventaTasto(n)+intColTasto(n)+(scrive&&n.riga_id?'<button type="button" data-versioni="'+n.id+'">Versioni</button>':'')+
    (scrive?'<button type="button" data-media="'+n.id+'">Foto e video</button>'+intSposta(n):'')+
    (scrive||(mia&&n.stato==="proposta")?'<button type="button" data-cestino="'+n.id+'">Cestino</button>':'');}
function intAltroVoce(n){var v=n.tipo==="voce",scrive=intScrive();
  return (intFigli(n.id).some(function(x){return x.tipo==="voce";})?'<button type="button" data-ramo="'+n.id+'">Apri il ramo</button>':'')+
    (v?'<button type="button" data-nota="'+n.id+'">Nota</button>'+intDiventaTasto(n)+intColTasto(n):'')+
    (scrive&&v?'<button type="button" data-voce="'+n.id+'">Voce dentro</button>':'')+
    (scrive&&n.tipo!=="parte"?'<button type="button" data-media="'+n.id+'">Foto e video</button>'+intSposta(n):'')+
    (scrive&&v?intVisTasto(n):'')+
    (io.nucleo&&v?'<button type="button" data-cestino="'+n.id+'">Cestino</button>':'');}
var INT_MENU=[["data-diventa","stella","Fai diventare","Articolo del Lunario o prodotto"],["data-col-mod","graffetta","Chi · link · allegato","Chi la segue e i file"],
  ["data-versioni","orologio","Versioni","Torna a com'era prima"],["data-media","foto","Foto e video","Anche audio e PDF"],["data-su","su","Più su","Tra le righe vicine"],
  ["data-giu","giu","Più giù","Tra le righe vicine"],["data-sposta","sposta","Sposta","In un'altra voce"],["data-privata","lucchetto","Rendi privata","La vedono solo nucleo e ruoli"],["data-pubblica","occhio","Rendi pubblica","La vedono tutti, anche gli ospiti"],["data-cestino","cestino","Cestino","Si può rimettere"],
  ["data-ramo","ramo","Apri il ramo","Tutto quello che c'è sotto"],["data-nota","nota","Nota","Per chi lavora"],["data-voce","indice","Voce dentro","Una voce in questa"],
  ["data-idx-apri","libro","Indice analitico","Termini, enti, persone, media, sigle"],["tutto","apri","Apri tutto",""],["chiudi","chiudi","Chiudi tutto",""],["vuote","vuota","",""]];
/* il foglio con le righe: icona, nome, a cosa serve; toccando una riga il foglio si chiude e parte l'azione */
function intMenu(tit,html,el){
  var c=abxFoglio(tit,'<div class="int-menu">'+html+'</div>',el);
  c.querySelectorAll(".int-menu button").forEach(function(b){var m=null;
    INT_MENU.forEach(function(x){if(!m&&(b.hasAttribute(x[0])||b.getAttribute("data-m")===x[0]))m=x;});if(!m)return;
    b.innerHTML='<span class="ri">'+intIc(m[1])+'</span><span class="rt"><b>'+esc(m[2]||b.textContent)+'</b>'+(m[3]?'<small>'+esc(m[3])+'</small>':'')+'</span>';});
  c.addEventListener("click",function(ev){if(ev.target.closest&&ev.target.closest(".int-menu button"))abxChiudi();},true);
  return c;}
/* scrivere nella riga: nuova card, nota, modifica */
function intModulo(lv){var m=INT.modifica,scrive=intScrive();
  var et={card:scrive?"La card: la prima riga è il titolo":"La proposta: la prima riga è il titolo",nota:"La nota",modifica:"Il testo della card: la prima riga è il titolo",voce:"Il titolo della voce nuova"}[m.tipo];
  return '<div class="io-corpo io-modulo" id="int-form" style="--d:'+lv+'"><label class="int-et" for="int-ta">'+esc(et)+'</label>'+
    (m.tipo==="voce"?'<input type="text" id="int-ta" class="int-ta int-ta1" maxlength="200" value="">':'<textarea id="int-ta" class="int-ta" rows="'+(m.tipo==="nota"?4:9)+'" maxlength="4000">'+esc(m.testo||"")+'</textarea>')+
    '<div class="io-az io-az0"><button type="button" class="io-oro" id="int-salva">'+(m.tipo==="card"&&!scrive?"Manda la proposta":"Salva")+'</button><button type="button" id="int-annulla">Annulla</button><span class="nota" id="int-esito"></span></div></div>';}
function intLegaOl(o){
  o.querySelectorAll("[data-tri]").forEach(function(b){b.onclick=function(){var id=b.getAttribute("data-tri"),n=INT.nodi[id];if(!n&&id.indexOf("teca")!==0&&id!=="cestino")return;
    var card=n&&n.tipo!=="parte"&&n.tipo!=="voce",S=card?INT.letti:INT.aperti;
    if(S[id]){delete S[id];if(INT.qui===id)INT.qui=null;}else{S[id]=1;if(!card)INT.qui=id;}if(!card)intSalvaAperti();
    if(id==="teca"&&INT.aperti.teca)intCaricaTutte().then(intDisegna);
    if(card&&n.riga_id&&!INT.card[n.riga_id])intCaricaCard(INT.nodi[n.padre_id]).then(intDisegna);
    intDisegna();};});
  o.querySelectorAll("[data-altro]").forEach(function(b){b.onclick=function(){var n=INT.nodi[b.getAttribute("data-altro")];if(!n)return;
    var card=n.tipo!=="parte"&&n.tipo!=="voce";var tt=intTitolo(n);intLegaOl(intMenu(tt.length>44?tt.slice(0,42).replace(/\s+\S*$/,"")+"…":tt,card?intAltroCard(n):intAltroVoce(n),intEl(n)));};});
  o.querySelectorAll("[data-ramo]").forEach(function(b){b.onclick=function(){var id=b.getAttribute("data-ramo");
    (function giu(k){INT.aperti[k]=1;intFigli(k).forEach(function(x){if(x.tipo==="voce"||x.tipo==="parte")giu(x.id);});})(id);intSalvaAperti();intDisegna();};});
  o.querySelectorAll("[data-nuova]").forEach(function(b){b.onclick=function(){INT.modifica={tipo:"card",padre:b.getAttribute("data-nuova")};intDisegna();intFuoco();};});
  o.querySelectorAll("[data-nota]").forEach(function(b){b.onclick=function(){INT.modifica={tipo:"nota",padre:b.getAttribute("data-nota")};intDisegna();intFuoco();};});
  o.querySelectorAll("[data-mod]").forEach(function(b){b.onclick=function(){var n=INT.nodi[b.getAttribute("data-mod")];INT.modifica={tipo:"modifica",id:n.id,testo:(INT.card[n.riga_id]||{}).testo||""};intDisegna();intFuoco();};});
  o.querySelectorAll("[data-media]").forEach(function(b){b.onclick=function(){intMetti(INT.nodi[b.getAttribute("data-media")],b);};});
  o.querySelectorAll("[data-togli-media]").forEach(function(b){b.onclick=function(){intTogliUno(b.getAttribute("data-togli-media"),b);};});
  o.querySelectorAll("[data-conf]").forEach(function(b){b.onclick=function(){b.disabled=true;db.rpc("fm_integrator_conferma",{p_nodo:b.getAttribute("data-conf")}).then(function(x){
    if(x&&!x.error&&x.data==="ok")intRicarica();else{b.disabled=false;alert(x&&x.error?errore(x.error):x.data);}},function(e){b.disabled=false;alert(errore(e));});};});
  o.querySelectorAll("[data-voce]").forEach(function(b){b.onclick=function(){INT.modifica={tipo:"voce",padre:b.getAttribute("data-voce")};intDisegna();intFuoco();};});
  o.querySelectorAll("[data-cestino]").forEach(function(b){b.onclick=function(){intAlCestino(b.getAttribute("data-cestino"),b);};});
  o.querySelectorAll("[data-privata],[data-pubblica]").forEach(function(b){b.onclick=function(){var pr=b.hasAttribute("data-privata");intVis(INT.nodi[b.getAttribute(pr?"data-privata":"data-pubblica")],pr,b);};});
  o.querySelectorAll("[data-rimetti]").forEach(function(b){b.onclick=function(){intRimetti(b.getAttribute("data-rimetti"),b);};});
  o.querySelectorAll("[data-versioni]").forEach(function(b){b.onclick=function(){intVersioni(INT.nodi[b.getAttribute("data-versioni")]);};});
  o.querySelectorAll("[data-sposta]").forEach(function(b){b.onclick=function(){intSpostaIn(INT.nodi[b.getAttribute("data-sposta")]);};});
  o.querySelectorAll("[data-su],[data-giu]").forEach(function(b){b.onclick=function(){var su=b.hasAttribute("data-su");intSu(INT.nodi[b.getAttribute(su?"data-su":"data-giu")],su,b);};});
  intTrascina(o);
  o.querySelectorAll("[data-vai]").forEach(function(b){b.onclick=function(){intMostra(b.getAttribute("data-vai"));};});
  var s=$("#int-salva");if(s)s.onclick=intSalva;
  var a=$("#int-annulla");if(a)a.onclick=function(){INT.modifica=null;intDisegna();};
}
function intFuoco(){var t=$("#int-ta");if(t){t.focus();t.scrollIntoView({block:"center"});}}
function intSalva(){
  var m=INT.modifica,ta=$("#int-ta"),es=$("#int-esito"),b=$("#int-salva"),t=ta.value.trim(),scrive=intScrive();if(!t){es.textContent="Scrivi il testo.";return;}
  b.disabled=true;es.textContent="Salvo…";var p,n=m.id?INT.nodi[m.id]:INT.nodi[m.padre];
  if(m.tipo==="voce"){p=db.rpc("fm_integrator_voce",{p_padre:n.id,p_titolo:t}).then(function(x){if(x&&x.error)throw x.error;
      if(String(x.data).indexOf("ok")!==0)throw {message:x.data};INT.dopo=String(x.data).slice(3);});
    p.then(function(){INT.modifica=null;INT.aperti[n.id]=1;intRicarica();},function(e){b.disabled=false;es.textContent=errore(e);});return;}
  if(m.tipo==="modifica"||(m.tipo==="card"&&scrive))p=db.rpc("fm_integrator_card",{p_nodo:n.id,p_testo:t}).then(function(x){if(x&&x.error)throw x.error;if(x.data!=="ok")throw {message:x.data};});
  else{var righe=t.split("\n"),tit=righe.shift().trim(),corpo=righe.join("\n").trim();
    p=db.from("integrator_nodi").insert({padre_id:n.id,tipo:m.tipo==="nota"?"nota":"card",titolo:tit.slice(0,300),testo:corpo||null,creato_da:io.id,
      stato:(m.tipo==="card"||!scrive)?"proposta":"attivo",livello:"ruolo",
      ordine:((INT.figli[n.id]||[]).reduce(function(z,x){return Math.max(z,x.ordine);},-1)+1)}).then(function(x){if(x&&x.error)throw x.error;});}
  p.then(function(){if(m.tipo==="modifica")delete INT.card[n.riga_id];INT.modifica=null;intRicarica();},function(e){b.disabled=false;es.textContent=errore(e);});
}
/* + Media: prima la riga del media, poi il file nello spazio privato; se il file non entra, la riga si toglie */
/* scatto: apre subito la fotocamera del telefono; dopo: cosa fare a file entrato (la tabella ridisegna la sua riga) */
function intMetti(n,b,scatto,dopo){if(!n)return;
  var inp=document.createElement("input");inp.type="file";inp.accept=scatto?"image/*":"image/*,video/mp4,video/quicktime,audio/*,application/pdf";if(scatto)inp.setAttribute("capture","environment");
  inp.onchange=function(){var f=inp.files&&inp.files[0];if(!f)return;
    var ty=f.type||"",tipo=/^image\//.test(ty)?"foto":/^video\//.test(ty)?"video":/^audio\//.test(ty)?"audio":(/pdf/.test(ty)||/\.pdf$/i.test(f.name||""))?"pdf":"";
    if(!tipo){alert("Si mettono foto, video, audio o PDF.");return;}
    if(f.size>50*1024*1024){alert("Il file è troppo grande: al massimo 50 MB.");return;}
    var era=b.textContent;b.disabled=true;b.textContent="Carico…";
    (tipo==="foto"?riduciFoto(f):Promise.resolve(f)).then(function(x){
      var t=x.type||ty,est={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","video/mp4":"mp4","video/quicktime":"mov","audio/mpeg":"mp3","audio/mp4":"m4a","audio/x-m4a":"m4a","audio/wav":"wav","audio/ogg":"ogg","application/pdf":"pdf"}[t];
      if(!est)throw {message:"Questo tipo di file non entra: prova JPG, PNG, MP4, MP3, M4A o PDF."};
      var perc=n.id+"/"+Date.now().toString(36)+Math.random().toString(36).slice(2,6)+"."+est;
      return db.from("integrator_media").insert({nodo_id:n.id,percorso:perc,nome:String(f.name||tipo).slice(0,200),tipo:tipo,peso:x.size,creato_da:io.id}).select("id").then(function(q){
        if(q&&q.error)throw (q.error.code==="42501"?{message:"Questa voce la modifica il suo team."}:q.error);var id=q.data&&q.data[0]&&q.data[0].id;
        return db.storage.from("integrator").upload(perc,x,{contentType:t,upsert:false}).then(function(u){
          if(u&&u.error){return db.from("integrator_media").delete().eq("id",id).then(function(){throw u.error;});}});});
    }).then(function(){if(dopo){dopo();return;}if(n.tipo!=="parte"&&n.tipo!=="voce")INT.letti[n.id]=1;else INT.aperti[n.id]=1;intRicarica();},
      function(e){b.disabled=false;b.textContent=era;alert(errore(e));});};
  inp.click();
}
function intTogliUno(id,b,dopo){if(!confirm("Togliere questo media?"))return;b.disabled=true;
  var m=null;Object.keys(INT.media).forEach(function(k){INT.media[k].forEach(function(x){if(x.id===id)m=x;});});if(!m)return;
  /* SQL 463: fuori dal proprio team il server non toglie niente e non dà errore: lo si dice */
  db.storage.from("integrator").remove([m.percorso]).then(function(){return db.from("integrator_media").delete().eq("id",id).select("id");}).then(function(x){
    if(x&&x.error){b.disabled=false;alert(errore(x.error));return;}
    if(x&&x.data&&!x.data.length){b.disabled=false;alert("Questa voce la modifica il suo team.");return;}if(dopo)dopo();else intRicarica();},function(e){b.disabled=false;alert(errore(e));});}
function intApriTutto(){
  Object.keys(INT.nodi).forEach(function(k){var n=INT.nodi[k];if(n.tipo==="parte"||n.tipo==="voce")INT.aperti[k]=1;});intSalvaAperti();
  intDisegna();intCaricaTutte().then(intDisegna);}
function intCaricaTutte(){var v=Object.keys(INT.nodi).map(function(k){return INT.nodi[k];}).filter(function(n){return n.tipo==="voce";});
  var ids=[];v.forEach(function(n){intFigli(n.id).forEach(function(x){if(x.riga_id&&!INT.card[x.riga_id])ids.push(x.riga_id);});});
  var pz=[];for(var i=0;i<ids.length;i+=150)pz.push(ids.slice(i,i+150));
  return Promise.all(pz.map(function(p){return db.from("cervello_righe").select("id,capitolo_id,testo,foto,file,file_nome,modificata_il").in("id",p).then(function(r){((r&&r.data)||[]).forEach(function(x){INT.card[x.id]=x;});},function(){});}));}
/* le Teche in fondo, come in PRG-23A: tutti i media per tipo; toccare una riga porta alla sua card */
function intTeche(){
  var ap=!!INT.aperti.teca,h='<div class="io-r io-parte'+(ap?' io-aperta':'')+'" role="treeitem" aria-level="1" aria-expanded="'+ap+'" style="--d:0;--k:var(--fm-oro)">'+
    '<button type="button" class="io-tri" data-tri="teca" aria-label="'+(ap?'Chiudi':'Apri')+'">'+intIc("chev")+'</button><span class="io-sg int-pc">TC</span><span class="io-mk" aria-hidden="true">◈</span>'+
    '<button type="button" class="io-t" data-tri="teca">Teche</button><span class="io-m"></span></div>';
  if(!ap)return h;
  var g={video:[],audio:[],foto:[],pdf:[]};
  Object.keys(INT.nodi).forEach(function(k){var n=INT.nodi[k];if(intNelCestino(n))return;
    var l=(n.tipo==="parte"||n.tipo==="voce")?(INT.media[n.id]||[]).map(function(m){return {tipo:m.tipo};}):intMedia(n);
    l.forEach(function(m){if(g[m.tipo])g[m.tipo].push(n);});});
  [["video","Video"],["audio","Audio"],["foto","Immagini"],["pdf","Documenti"]].forEach(function(t){
    var id="teca-"+t[0],a=!!INT.aperti[id],l=g[t[0]].filter(function(n,i,x){return x.indexOf(n)===i;});
    h+='<div class="io-r io-voce'+(a?' io-aperta':'')+'" role="treeitem" aria-level="2" aria-expanded="'+a+'" style="--d:1;--k:var(--fm-oro)"><button type="button" class="io-tri" data-tri="'+id+'" aria-label="Apri">'+intIc("chev")+'</button>'+
      '<span class="io-sg int-pc"></span><span class="io-mk" aria-hidden="true">'+INT_MSEGNO[t[0]]+'</span><button type="button" class="io-t" data-tri="'+id+'">'+t[1]+'</button><span class="io-m"><span class="io-n">'+l.length+'</span></span></div>';
    if(a)h+=l.map(function(n){return '<div class="io-r io-card" role="treeitem" aria-level="3" style="--d:2;--k:var(--fm-'+intEl(n)+')"><span class="io-tri"></span><span class="io-sg int-pc">'+esc(intSigla(n))+'</span><span class="io-mk" aria-hidden="true">❖</span>'+
      '<button type="button" class="io-t" data-vai="'+n.id+'">'+esc(intTitolo(n))+'</button><span class="io-m"></span></div>';}).join("")||'<p class="io-nota" style="--d:2">Ancora niente.</p>';});
  return h;
}
/* ── CESTINO, SPOSTA, VERSIONI (SQL 422) ──
   18/12 Gab «ok»: nuova voce, spostare e riordinare, cestino e «rimetti la versione di prima».
   Niente si cancella: nel cestino la riga resta intera e sparisce da Integrator e dalle pagine; si rimette dal Cestino in fondo. */
function intNelCestino(n){var x=n;while(x){if(x.stato==="cestino")return true;x=x.padre_id?INT.nodi[x.padre_id]:null;}return false;}
function intSposta(n){var L=intFigli(n.padre_id||""),i=L.indexOf(n);
  return (i>0?'<button type="button" data-su="'+n.id+'" aria-label="Su">↑</button>':'')+(i>=0&&i<L.length-1?'<button type="button" data-giu="'+n.id+'" aria-label="Giù">↓</button>':'')+
    '<button type="button" data-sposta="'+n.id+'">Sposta in…</button>';}
function intRpc(f,a,b,poi){if(b)b.disabled=true;
  return db.rpc(f,a).then(function(x){if(x&&x.error)throw x.error;if(String(x.data).indexOf("ok")!==0)throw {message:x.data};if(poi)poi(x.data);intRicarica();},
    function(e){if(b)b.disabled=false;alert(errore(e));});}
/* ↑ ↓: il posto tra le righe sorelle (contano anche quelle nel cestino, come nella banca dati) */
function intSu(n,su,b){if(!n)return;var T=(INT.figli[n.padre_id||""]||[]),V=intFigli(n.padre_id||""),i=V.indexOf(n),alt=V[su?i-1:i+1];if(!alt)return;
  var j=T.indexOf(alt);INT.dopo=n.id;intRpc("fm_integrator_sposta",{p_nodo:n.id,p_padre:n.padre_id,p_posizione:j},b);}
/* chi può stare sotto chi: voce sotto parte o voce, card sotto voce, nota sotto voce o card */
function intPuoSotto(n,t){if(!t||t.id===n.id||intNelCestino(t))return false;
  for(var x=t;x;x=x.padre_id?INT.nodi[x.padre_id]:null)if(x.id===n.id)return false;
  if(n.tipo==="voce")return t.tipo==="parte"||t.tipo==="voce";if(n.tipo==="card")return t.tipo==="voce";return t.tipo==="voce"||t.tipo==="card";}
function intSpostaIn(n){if(!n)return;
  var L=Object.keys(INT.nodi).map(function(k){return INT.nodi[k];}).filter(function(t){return t.id!==n.padre_id&&intPuoSotto(n,t);})
    .sort(function(a,b){return intSigla(a).localeCompare(intSigla(b),"it",{numeric:true});});
  var riga=function(t){return '<button type="button" class="co-r co-cl int-dove" data-dove="'+t.id+'" style="--k:var(--fm-'+intEl(t)+')"><span class="io-mk" aria-hidden="true">'+(t.tipo==="parte"?"✪":t.tipo==="voce"?"●":"❖")+'</span><span class="co-tx"><b>'+esc(intTitolo(t))+'</b><span>'+esc(intSigla(t))+'</span></span><span class="abx-fr">›</span></button>';};
  abxFoglio("Sposta in…",'<p class="abx-t">«'+esc(intTitolo(n))+'» va in fondo alla riga che tocchi.</p><input type="search" class="int-cerca" id="int-dove-q" placeholder="Cerca"><div id="int-dove">'+L.slice(0,80).map(riga).join("")+'</div>',intEl(n));
  var lega=function(){document.querySelectorAll("[data-dove]").forEach(function(b){b.onclick=function(){var t=b.getAttribute("data-dove");abxChiudi();INT.aperti[t]=1;INT.dopo=n.id;
    intRpc("fm_integrator_sposta",{p_nodo:n.id,p_padre:t,p_posizione:9999});};});};lega();
  var q=$("#int-dove-q");q.oninput=function(){var v=q.value.trim().toLowerCase();
    $("#int-dove").innerHTML=L.filter(function(t){return !v||intTitolo(t).toLowerCase().indexOf(v)>=0;}).slice(0,80).map(riga).join("")||'<p class="nota">Nessuna riga.</p>';lega();};}
/* da computer: trascini una riga su una voce (o una parte) e va in fondo lì dentro */
function intTrascina(o){if(!intScrive()||!window.matchMedia||!matchMedia("(pointer:fine)").matches)return;
  o.querySelectorAll('[draggable="true"]').forEach(function(r){
    r.ondragstart=function(e){INT.trascino=r.getAttribute("data-r");e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",INT.trascino);}catch(er){}r.classList.add("io-via");};
    r.ondragend=function(){r.classList.remove("io-via");INT.trascino=null;o.querySelectorAll(".io-sopra").forEach(function(x){x.classList.remove("io-sopra");});};});
  o.querySelectorAll(".io-r[data-r]").forEach(function(r){var t=INT.nodi[r.getAttribute("data-r")];
    r.ondragover=function(e){var n=INT.trascino&&INT.nodi[INT.trascino];if(n&&t&&intPuoSotto(n,t)&&t.id!==n.padre_id){e.preventDefault();r.classList.add("io-sopra");}};
    r.ondragleave=function(){r.classList.remove("io-sopra");};
    r.ondrop=function(e){e.preventDefault();r.classList.remove("io-sopra");var n=INT.nodi[INT.trascino];if(!n||!intPuoSotto(n,t))return;
      INT.aperti[t.id]=1;INT.dopo=n.id;intRpc("fm_integrator_sposta",{p_nodo:n.id,p_padre:t.id,p_posizione:9999});};});}
function intAlCestino(id,b){var n=INT.nodi[id];if(!n)return;
  if(!confirm(n.tipo==="voce"?"La voce va nel cestino con tutto quello che c'è dentro. Sparisce dalle pagine; si rimette dal Cestino in fondo.":"Va nel cestino: sparisce dalle pagine, si rimette dal Cestino in fondo."))return;
  delete INT.letti[id];if(INT.qui===id)INT.qui=null;intRpc("fm_integrator_cestino",{p_nodo:id},b);}
/* pubblico / privato (SQL 437): privata = solo nucleo e ruoli; le voci dentro diventano private con lei */
function intVisLiv(n){return (INT.capi[n.capitolo_id]||{}).livello||n.livello;}
function intVisTasto(n){var l=intVisLiv(n);
  return l==="ospiti"?'<button type="button" data-privata="'+n.id+'">Rendi privata</button>':l==="ruolo"?'<button type="button" data-pubblica="'+n.id+'">Rendi pubblica</button>':'';}
function intVis(n,pr,b){if(!n||!n.capitolo_id)return;
  if(!confirm(pr?"La voce e le voci dentro le vedono solo nucleo e ruoli. Spariscono dalle pagine pubbliche.":"La voce la vedono tutti, anche gli ospiti. Le voci dentro restano come sono."))return;
  intRpc("fm_voce_pubblico_privato",{p_capitolo:n.capitolo_id,p_privato:pr},b);}
function intRimetti(id,b){INT.dopo=id;intRpc("fm_integrator_rimetti",{p_nodo:id},b);}
function intLeggiCestino(){return db.rpc("fm_integrator_cestino_elenco").then(function(x){INT.cestino=(x&&!x.error&&x.data)||[];},function(){INT.cestino=[];});}
/* il Cestino in fondo, dopo le Teche (nucleo e ruoli) */
function intCestino(){if(!intScrive())return "";
  var ap=!!INT.aperti.cestino,l=INT.cestino,h='<div class="io-r io-parte'+(ap?' io-aperta':'')+'" role="treeitem" aria-level="1" aria-expanded="'+ap+'" style="--d:0;--k:var(--fm-fuoco)">'+
    '<button type="button" class="io-tri" data-tri="cestino" aria-label="'+(ap?'Chiudi':'Apri')+'">'+intIc("chev")+'</button><span class="io-sg int-pc">CS</span><span class="io-mk" aria-hidden="true">⌫</span>'+
    '<button type="button" class="io-t" data-tri="cestino">Cestino</button><span class="io-m">'+(l&&l.length?'<span class="io-n">'+l.length+'</span>':'')+'</span></div>';
  if(!ap)return h;
  if(!l){intLeggiCestino().then(function(){if(vista==="integrator"&&INT.spazio==="si")intDisegna();});return h+'<p class="io-nota" style="--d:1">Un momento…</p>';}
  if(!l.length)return h+'<p class="io-nota" style="--d:1">Il cestino è vuoto.</p>';
  return h+l.map(function(c){return '<div class="io-r io-card" role="treeitem" aria-level="2" style="--d:1;--k:var(--fm-fuoco)"><span class="io-tri"></span><span class="io-sg int-pc"></span><span class="io-mk" aria-hidden="true">'+(c.tipo==="voce"?"●":c.tipo==="nota"?"✎":"❖")+'</span>'+
    '<span class="io-t io-tc"><b>'+esc(c.titolo||"Riga")+'</b><small>'+esc((c.sopra?c.sopra+" · ":"")+(c.il?new Date(c.il).toLocaleDateString("it-IT"):""))+'</small></span>'+
    '<span class="io-m"><button type="button" class="io-rim" data-rimetti="'+c.nodo_id+'">Rimetti</button></span></div>';}).join("");}
/* le versioni di una card: il testo di prima, con la data; «Rimetti questa» */
function intVersioni(n){if(!n)return;
  abxFoglio("Versioni",'<div id="int-ver"><p class="nota">Un momento…</p></div>',intEl(n));
  db.rpc("fm_integrator_versioni",{p_nodo:n.id}).then(function(x){var e=$("#int-ver");if(!e)return;var l=(x&&!x.error&&x.data)||[];
    if(!l.length){e.innerHTML='<p class="abx-t">Nessuna versione di prima: la card non è mai stata cambiata.</p>';return;}
    e.innerHTML=l.map(function(v,i){var p=intParagrafi(v.testo);return '<div class="abx-v int-ver"><p class="int-quando">'+esc(new Date(v.il).toLocaleString("it-IT",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}))+'</p>'+
      '<b>'+esc(p[0]||"")+'</b>'+(p[1]?'<p class="abx-t">'+esc(p.slice(1).join(" ").slice(0,280))+(p.slice(1).join(" ").length>280?'…':'')+'</p>':'')+
      '<div class="abx-tasti"><button type="button" class="abx-oro" data-ver="'+v.id+'">Rimetti questa</button></div></div>';}).join("");
    e.querySelectorAll("[data-ver]").forEach(function(b){b.onclick=function(){b.disabled=true;db.rpc("fm_integrator_rimetti_versione",{p_versione:b.getAttribute("data-ver")}).then(function(x){
      if(x&&x.error)throw x.error;if(x.data!=="ok")throw {message:x.data};abxChiudi();delete INT.card[n.riga_id];INT.letti[n.id]=1;INT.dopo=n.id;intRicarica();},function(er){b.disabled=false;alert(errore(er));});};});},
    function(){var e=$("#int-ver");if(e)e.innerHTML='<p class="nota">Non risponde, riprova tra poco.</p>';});}
/* porta a una riga: apre i rami sopra, la apre e ci scende */
function intMostra(id){var n=INT.nodi[id];if(!n)return;
  if(typeof argDisegna==="function"&&argVista()==="tab"&&INT.spazio==="si"&&n.tipo!=="parte"){var av=n;while(av&&av.tipo!=="voce")av=av.padre_id?INT.nodi[av.padre_id]:null;
    if(av){argDisegna();argApri(av.id,av===n?null:n.id);return;}}
  var x=INT.nodi[n.padre_id];while(x){INT.aperti[x.id]=1;x=x.padre_id?INT.nodi[x.padre_id]:null;}
  if(n.tipo==="parte"||n.tipo==="voce"){INT.aperti[n.id]=1;INT.qui=n.id;}else INT.letti[n.id]=1;intSalvaAperti();INT.cerca="";var q=$("#int-cerca");if(q)q.value="";
  var p=n.tipo==="voce"?n:INT.nodi[n.padre_id];
  (p&&p.tipo==="voce"?intCaricaCard(p):Promise.resolve()).then(function(){intDisegna();var r=document.querySelector('[data-r="'+id+'"]');
    if(r){r.scrollIntoView({block:"center"});r.classList.add("io-qui");setTimeout(function(){r.classList.remove("io-qui");},1600);}});}
function intRisultati(){
  var e=$("#int-risu"),ol=$("#int-ol");if(!e)return;var q=INT.cerca.trim().toLowerCase();
  var hh=$("#int-h");if(hh)hh.textContent=INT.vuote&&q.length<2?"Voci vuote":q.length>=2?"Risultati":"Indice";
  if(INT.vuote&&q.length<2){if(ol)ol.hidden=true;if(!INT.pieno){e.innerHTML='<p class="nota">'+(INT.restoNo?'Non risponde, riprova tra poco.':'Un momento…')+'</p>';return;}
    var vv=Object.keys(INT.nodi).map(function(k){return INT.nodi[k];}).filter(function(n){return n.tipo==="voce"&&!intNelCestino(n)&&!intConta(n.id);})
      .sort(function(a,b){return intSigla(a).localeCompare(intSigla(b),"it",{numeric:true});});
    e.innerHTML='<p class="int-quando">'+vv.length+(vv.length===1?' voce vuota':' voci vuote')+'</p>'+(vv.length?'<div class="io">'+vv.map(function(n){return '<div class="io-r io-voce" style="--d:0;--k:var(--fm-'+intEl(n)+')"><span class="io-tri"></span><span class="io-sg int-pc">'+esc(intSigla(n))+'</span><span class="io-mk" aria-hidden="true">●</span>'+
      '<button type="button" class="io-t" data-vai-nodo="'+n.id+'">'+esc(intTitolo(n))+'</button><span class="io-m"><span class="io-vuota">vuota</span></span></div>';}).join("")+'</div>':'');
    e.querySelectorAll("[data-vai-nodo]").forEach(function(b){b.onclick=function(){INT.vuote=false;intMostra(b.getAttribute("data-vai-nodo"));};});return;}
  if(q.length<2){e.innerHTML="";if(ol)ol.hidden=false;return;}
  if(ol)ol.hidden=true;
  var l=Object.keys(INT.nodi).map(function(k){return INT.nodi[k];}).filter(function(n){return n.tipo!=="parte"&&!intNelCestino(n)&&intTitolo(n).toLowerCase().indexOf(q)>=0;})
    .sort(function(a,b){return (a.tipo==="voce"?0:1)-(b.tipo==="voce"?0:1);}).slice(0,60);
  e.innerHTML=l.length?'<div class="io">'+l.map(function(n){return '<div class="io-r io-'+n.tipo+'" style="--d:0;--k:var(--fm-'+intEl(n)+')"><span class="io-tri"></span><span class="io-sg int-pc">'+esc(intSigla(n))+'</span><span class="io-mk" aria-hidden="true">'+(n.tipo==="voce"?"●":"❖")+'</span>'+
    '<button type="button" class="io-t" data-vai-nodo="'+n.id+'">'+esc(intTitolo(n))+'</button><span class="io-m"></span></div>';}).join("")+'</div>':'<p class="nota">Nessuna riga con queste parole.</p>';
  e.querySelectorAll("[data-vai-nodo]").forEach(function(b){b.onclick=function(){intMostra(b.getAttribute("data-vai-nodo"));};});
}
/* le card di una voce si leggono quando la voce si apre (prima il contenuto, poi il resto) */
function intCaricaCard(v){
  if(!v)return Promise.resolve();
  var ids=intFigli(v.id).filter(function(n){return n.riga_id&&!INT.card[n.riga_id];}).map(function(n){return n.riga_id;});
  if(!ids.length)return Promise.resolve();
  var pz=[];for(var i=0;i<ids.length;i+=150)pz.push(ids.slice(i,i+150));
  return Promise.all(pz.map(function(x){return intEntro(db.from("cervello_righe").select("id,capitolo_id,testo,foto,file,file_nome,modificata_il").in("id",x)).then(function(r){((r&&r.data)||[]).forEach(function(c){INT.card[c.id]=c;});},function(){});}))
    .then(function(){if(ids.some(function(k){return !INT.card[k];}))v._giu=-1;});
}
/* i link dentro un tasto, mai nudi (regola 11/12) */
function intTestoP(x){return esc(x).replace(/https?:\/\/[^\s<]+/g,function(u){var v=u.replace(/[.,;:)»]+$/,""),resto=u.slice(v.length);
  var d=v.replace(/^https?:\/\/(www\.)?/,"").split("/")[0];return '<a class="int-link" href="'+v+'" target="_blank" rel="noopener noreferrer">'+esc(d)+' ›</a>'+resto;});}
function intParagrafi(t){return String(t||"").split(/\n\s*\n/).map(function(x){return x.trim();}).filter(Boolean);}
/* da fuori (link a una voce): porta alla sua riga */
function intApri(n){if(n)intMostra(n.id);}
function intRicarica(){INT.nodi=null;INT.card={};INT.cestino=null;intCarica().then(function(){
  return Promise.all(Object.keys(INT.aperti).map(function(k){var n=INT.nodi&&INT.nodi[k];return n&&n.tipo==="voce"?intCaricaCard(n):null;}));}).then(function(){
  if(INT.aperti.cestino&&intScrive())return intLeggiCestino();}).then(function(){
  var d=INT.dopo;INT.dopo=null;if(d&&INT.nodi&&INT.nodi[d])intMostra(d);else intDisegna();});}

document.head.insertAdjacentHTML("beforeend","<style>"+
".int-tasto{width:44px;height:44px;border-radius:50%;border:1.5px solid rgba(212,175,106,.55);background:rgba(26,33,72,.85);display:grid;place-items:center;cursor:pointer;margin-right:8px;padding:0}"+
".int-tasto svg{width:22px;height:22px;stroke:#D4AF6A;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}"+
".int-tasto[aria-current]{background:linear-gradient(135deg,#f3dca6,#D4AF6A)}.int-tasto[aria-current] svg{stroke:#0a1430}"+
".int-spazi{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:5px;border-radius:99px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12)}"+
".int-spazi button{min-height:46px;border-radius:99px;border:0;background:none;font-size:17px!important;font-weight:600;color:rgba(245,240,230,.75)!important}"+
".int-spazi button[aria-selected=true]{background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430!important;box-shadow:0 6px 18px rgba(212,175,106,.35)}"+
/* veste nuova 19/12: icone a tratto, Oggi, aree, righe, il foglio «···» */
".int-ic{font-size:26px;color:var(--k);text-shadow:0 0 10px var(--k)}"+
"svg.ic{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:none}"+
".ig-testa{display:flex;align-items:center;justify-content:space-between;margin-top:14px}.ig-sez{margin:14px 0 8px;font:600 28px/1.1 'Cormorant Garamond',serif;color:#F5F0E6}.ig-testa .ig-sez{margin:0}"+
".ig-piu{width:46px;height:46px;border-radius:50%;border:0;display:grid;place-items:center;background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430!important;box-shadow:0 8px 20px rgba(0,0,0,.35);cursor:pointer;padding:0}"+
".ig-oggi{display:flex;flex-direction:column;gap:8px;margin-top:10px}.ig-vuoto{margin:0;padding:14px 16px;border-radius:20px;border:1px dashed rgba(245,240,230,.25);color:rgba(245,240,230,.7);font-size:17px}"+
".ig-og{display:flex;align-items:center;gap:14px;width:100%;padding:11px 14px 11px 16px;border-radius:20px;cursor:pointer;text-align:left;color:#F5F0E6!important;font:inherit;font-size:18px;"+
  "background:linear-gradient(100deg,color-mix(in srgb,var(--k) 26%,transparent),rgba(255,255,255,.04));border:1px solid color-mix(in srgb,var(--k) 45%,transparent)}"+
".ig-og b{font:600 28px/1 'DM Sans',system-ui,sans-serif;font-variant-numeric:lining-nums;color:var(--k);min-width:26px;text-align:center}.ig-og span:not(.ig-ch){flex:1}"+
".ig-ch{color:rgba(245,240,230,.45)}.ig-ch svg.ic{width:18px;height:18px}"+
".ig-aree{display:grid;grid-template-columns:1fr 1fr;gap:12px}"+
".ig-ar{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:6px;min-height:132px;padding:16px;border-radius:24px;text-align:left;cursor:pointer;color:#F5F0E6!important;font:inherit;"+
  "background:linear-gradient(160deg,color-mix(in srgb,var(--k) 22%,rgba(255,255,255,.06)),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.13)}"+
".ig-ai{display:grid;place-items:center;width:52px;height:52px;border-radius:17px;color:var(--k);background:color-mix(in srgb,var(--k) 16%,transparent)}.ig-ai svg.ic{width:28px;height:28px}"+
".ig-ar .ig-ai{margin-bottom:auto}.ig-ar b{font:600 24px/1.05 'Cormorant Garamond',serif;overflow-wrap:normal;word-break:normal;hyphens:none}.ig-ar small{font-size:14px;line-height:1.3;color:rgba(245,240,230,.72)}"+
".ig-bd{position:absolute;top:14px;right:14px;min-width:26px;padding:2px 8px;border-radius:99px;background:#D4AF6A;color:#0a1430;font:600 15px/1.3 'DM Sans',sans-serif;font-style:normal;text-align:center}"+
".ig-torna{border:0;background:none;color:#f3dca6!important;font-size:17px;padding:14px 0 0;cursor:pointer}"+
".ig-tit{display:flex;align-items:center;gap:12px;margin:8px 0 12px;font:600 40px/1.05 'Cormorant Garamond',serif}.ig-tit .ig-ai{background:none;width:auto}"+
".ig-lista,.int-menu{display:flex;flex-direction:column;border-radius:24px;overflow:hidden;border:1px solid rgba(255,255,255,.13);background:linear-gradient(160deg,rgba(255,255,255,.08),rgba(255,255,255,.035))}"+
".int-menu{border:0;background:none;border-radius:0}"+
".ig-r,.int-menu button{display:flex;align-items:center;gap:14px;width:100%;padding:14px 16px;border:0;border-bottom:1px solid rgba(245,240,230,.08);background:none;text-align:left;cursor:pointer;color:#F5F0E6!important;font:inherit}"+
".ig-r:last-child,.int-menu button:last-child{border-bottom:0}.int-menu button{padding:12px 4px}"+
".ig-r .ri,.int-menu .ri{flex:none;display:grid;place-items:center;width:42px;height:42px;border-radius:14px;color:var(--k,#D4AF6A);background:color-mix(in srgb,var(--k,#D4AF6A) 16%,transparent)}"+
".ig-r .ri svg.ic,.int-menu .ri svg.ic{width:22px;height:22px}"+
".ig-r .rt,.int-menu .rt{flex:1;display:flex;flex-direction:column;min-width:0}.ig-r .rt b,.int-menu .rt b{font-size:19px;font-weight:600}.ig-r .rt small,.int-menu .rt small{font-size:15px;color:rgba(245,240,230,.7)}"+
".ig-n{font-style:normal;font:600 15px/1.3 'DM Sans',sans-serif;color:#0a1430;background:#D4AF6A;border-radius:99px;padding:2px 10px}"+
".int-menu [data-cestino] .ri{--k:var(--fm-fuoco)}.int-menu [data-diventa] .ri{--k:var(--fm-oro)}.int-menu [data-col-mod] .ri{--k:var(--fm-acqua)}.int-menu [data-media] .ri{--k:var(--fm-aria)}"+
".io-cerca{display:flex;gap:10px;align-items:center}.io-altro{flex:none;width:50px;height:50px;border-radius:50%;border:1px solid rgba(255,255,255,.18)!important;background:rgba(255,255,255,.08)!important;display:grid;place-items:center;color:#F5F0E6!important;padding:0!important;cursor:pointer}"+
".io-az .io-altro{width:42px;height:42px;min-height:42px}"+
".io-h{margin:16px 0 0;font:600 28px/1.1 'Cormorant Garamond',serif}"+
".io-mod{display:inline-flex;align-items:center;gap:8px}.io-mod svg.ic{width:18px;height:18px;stroke-width:2}"+
".io-bar{flex:none;width:10px;height:34px;margin-top:4px;border-radius:5px;background:var(--k)}"+
".io-tri svg.ic{width:18px;height:18px}"+
".int-cerca{width:100%;box-sizing:border-box;min-height:50px;padding:0 18px;border-radius:99px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:#F5F0E6;font:inherit;font-size:18px}"+
".int-link{display:inline-flex;align-items:center;min-height:36px;padding:0 14px;margin:2px 0;border-radius:99px;border:1px solid rgba(212,175,106,.55);color:#f3dca6;text-decoration:none;font-size:16px;overflow-wrap:anywhere}.int-foto{display:block;width:100%;height:auto;border-radius:16px;margin:8px 0}"+
".int-quando{font-size:14px;color:rgba(245,240,230,.6);margin:10px 0 0}"+
".int-et{display:block;margin:16px 0 6px;font-size:15px;color:#f3dca6}"+
".int-ta{width:100%;box-sizing:border-box;padding:14px;border-radius:16px;border:1px solid rgba(255,255,255,.2);background:rgba(5,11,31,.55);color:#F5F0E6;font:inherit;font-size:18px;line-height:1.45}"+
".io{display:flex;flex-direction:column;border-radius:22px;border:1px solid rgba(255,255,255,.13);background:linear-gradient(160deg,rgba(255,255,255,.08),rgba(255,255,255,.035));padding:6px 0;margin-top:12px}"+
".io-r{display:flex;align-items:flex-start;gap:6px;padding:4px 12px 4px calc(6px + var(--d,0)*16px);border-top:1px solid rgba(245,240,230,.06);transition:background .4s}"+
".io>.io-r:first-child{border-top:0}.io-r.io-qui{background:rgba(212,175,106,.18)}"+
".io-tri{flex:none;width:32px;height:36px;border:0;background:none;color:var(--k,#D4AF6A)!important;font-size:15px;cursor:pointer;padding:0;transition:transform .15s}"+
".io-tri:disabled{cursor:default}.io-aperta>.io-tri{transform:rotate(90deg)}"+
".io-sg{flex:none;min-width:58px;padding-top:10px;font:600 13px/1.2 'DM Sans',system-ui,sans-serif;letter-spacing:.06em;color:var(--k,#D4AF6A);white-space:nowrap}"+
".io-mk{flex:none;width:22px;padding-top:9px;text-align:center;font-size:14px;color:var(--k,#D4AF6A)}.io-parte .io-mk{font-size:16px}"+
".io-t{flex:1;min-width:0;min-height:36px;padding:7px 0;border:0;background:none;text-align:left;color:#F5F0E6!important;font-size:17px;line-height:1.3;cursor:pointer;overflow-wrap:anywhere}"+
".io-parte>.io-t{font:600 24px/1.15 'Cormorant Garamond',serif}.io-voce>.io-t{font-weight:600;font-size:18px}.io-card>.io-t,.io-nota>.io-t{color:rgba(245,240,230,.88)!important}"+
".io-t em{font-style:normal;font-size:11px;letter-spacing:.08em;text-transform:uppercase;padding:2px 7px;border-radius:99px;background:rgba(212,175,106,.18);color:#f3dca6;vertical-align:middle}"+
".io-m{flex:none;display:flex;align-items:center;gap:6px;padding-top:9px}.io-ms{font-style:normal;font-size:12px;color:#f3dca6;opacity:.85}.io-n{font-size:14px;color:rgba(245,240,230,.55)}"+
".io-nota{margin:0;padding:2px 14px 8px calc(60px + var(--d,0)*16px);font-size:15px;color:rgba(245,240,230,.65)}"+
".io-dove{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:2px 12px 10px calc(60px + var(--d,0)*16px)}.io-dove-t{font-size:14px;color:rgba(245,240,230,.6);width:100%}.io-g{font-size:13px;line-height:1;padding:5px 9px;border-radius:999px;border:1px solid rgba(212,175,106,.35);color:rgba(245,240,230,.75);white-space:nowrap;max-width:46vw;overflow:hidden;text-overflow:ellipsis}.io-g-mio{color:#D4AF6A;border-color:#D4AF6A}.io-filtro{display:flex;margin:4px 0 2px}.io-filtro:empty{display:none}.io-mio{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border-radius:999px;border:1px solid rgba(212,175,106,.45);background:transparent;color:#F5F0E6;font:inherit;font-size:16px;cursor:pointer}.io-mio svg.ic{width:20px;height:20px}.io-mio.io-on{background:#D4AF6A;color:#0a1430;border-color:#D4AF6A}.io-dove-p{display:flex;align-items:center;gap:6px;color:#D4AF6A}.io-dove-p .ic{width:16px;height:16px;flex:none}"+
".io-dove-b{display:inline-flex;align-items:center;min-height:36px;padding:0 14px;border-radius:99px;border:1px solid rgba(212,175,106,.45);background:rgba(255,255,255,.04);color:#f3dca6!important;font:inherit;font-size:15px;text-decoration:none;cursor:pointer;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.io-dove-g{border-color:rgba(201,161,90,.6)}"+
".io-corpo{margin:2px 12px 10px calc(44px + var(--d,0)*16px);padding:12px 14px;border-radius:16px;background:rgba(5,11,31,.45);border:1px solid rgba(255,255,255,.1)}"+
".io-corpo .abx-t{margin:0 0 10px}.io-corpo .video{margin:8px 0}.io-au,.io-vi{display:block;width:100%;margin:8px 0;border-radius:12px}"+
".io-az{display:flex;flex-wrap:wrap;gap:8px;padding:4px 12px 10px calc(44px + var(--d,0)*16px)}.io-az0{padding:8px 0 0}"+
".io-az button{min-height:38px;padding:0 14px;border-radius:99px;border:1px solid rgba(212,175,106,.5);background:rgba(255,255,255,.04);color:#f3dca6!important;font-size:15px;cursor:pointer}"+
".io-az button.io-oro{background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430!important;border:0;font-weight:600}"+
".io-vuota{font-size:13px;padding:2px 8px;border-radius:99px;border:1px dashed rgba(245,240,230,.4);color:rgba(245,240,230,.75)}"+
".io-rim{min-height:34px;padding:0 12px;border-radius:99px;border:1px solid rgba(212,175,106,.6);background:rgba(255,255,255,.05);color:#f3dca6;font-size:14px;cursor:pointer}"+
".io-tc{display:flex;flex-direction:column;gap:2px;min-width:0}.io-tc small{font-size:13px;color:rgba(245,240,230,.65)}"+
".io-r.io-via{opacity:.45}.io-r.io-sopra{outline:2px solid #D4AF6A;outline-offset:-2px;border-radius:12px}"+
".int-ta1{min-height:48px}.int-ver{padding:14px;margin-bottom:10px}.int-ver b{font-size:18px}.int-dove{margin-bottom:6px}"+
"@media(max-width:899px){.io-r{padding-left:calc(2px + var(--d,0)*12px)}.io-nota{padding-left:calc(40px + var(--d,0)*12px)}.io-corpo{margin-left:calc(10px + var(--d,0)*10px);margin-right:8px}.io-az{padding-left:calc(34px + var(--d,0)*12px)}.io-dove{padding-left:calc(40px + var(--d,0)*12px)}.io-sg.int-pc{display:none!important}}"+
"@media(min-width:900px){.abx.int{max-width:980px}}"+
"</style>");
