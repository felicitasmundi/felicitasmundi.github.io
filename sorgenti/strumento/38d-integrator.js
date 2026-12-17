/* ═══ INTEGRATOR FM · thread «Creare il pannello a righe del Cervello» · 16/12/2026 ═══
   Gab 16/12: «INTEGRATOR FM, che è il sistema informativo» · «avrebbe senso che integrator fosse un doppio spazio per i due sistemi?» →
   due spazi su una banca dati: Sistema informativo (l'albero a righe, SQL 405: integrator_nodi richiama voci e card del Cervello)
   e Gestionale dei team (le parti che stavano in Abitare: «libro contabile, contatti i miei prodotti e cassa entrano nel gestionale»).
   Ingresso: icona in alto accanto al cerchio dell'account, solo per chi è dentro (nucleo, ruoli, operatori, karma yoga) («perfetto»).
   «Vai in diretta» resta in Abitare fino al 5/1 (13 notti sante con link già in giro): si sposta qui dopo.
   17/12 Gab: «usando integrator non devi piu andare in abitare per entrare nella tua diretta» → la card «Radio» (38e-radio.js). */
var INT_PARTI={base_filosofica:["BF","etere"],tecnologia:["TE","aria"],comunita:["CO","terra"],logistica:["LO","acqua"],categorie:["CA","fuoco"]};
var INT={spazio:null,nodi:null,capi:{},card:{},pila:[],cerca:"",errore:""};
function intPuo(){return !!io.id&&(io.nucleo||(io.ruoli||[]).length>0||(!!io.grado&&io.grado!=="ospite"));}
function intScrive(){return !!io.id&&(io.nucleo||(io.ruoli||[]).length>0);}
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
  if(INT.spazio==="co"&&!io.nucleo)INT.spazio="si";
  c.innerHTML='<div class="abx int">'+
    '<div class="abx-testa"><div><span class="abx-sopra">Sistema informativo e gestionale</span><h1>Integrator</h1></div>'+
      '<button type="button" class="abx-cond" id="int-cond">Condividi</button></div>'+
    '<div class="int-spazi'+(io.nucleo?' tre':'')+'" role="tablist">'+
      '<button type="button" role="tab" data-spazio="si" aria-selected="'+(INT.spazio==="si")+'">Sistema informativo</button>'+
      '<button type="button" role="tab" data-spazio="ge" aria-selected="'+(INT.spazio==="ge")+'">Gestionale</button>'+
      (io.nucleo?'<button type="button" role="tab" data-spazio="co" aria-selected="'+(INT.spazio==="co")+'">Controllo</button>':'')+'</div>'+
    '<div id="int-dentro"></div></div>';
  $("#int-cond").onclick=function(){var u="https://app.felicitasmundi.com/communitas-aeterna-prova/strumento.html?v=integrator";
    if(navigator.share){navigator.share({title:"Integrator · FelicitasMundi",url:u}).catch(function(){});return;}
    if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){var b=$("#int-cond");if(b){b.textContent="Copiato";setTimeout(function(){if($("#int-cond"))$("#int-cond").textContent="Condividi";},1500);}});};
  c.querySelectorAll("[data-spazio]").forEach(function(b){b.onclick=function(){INT.spazio=b.getAttribute("data-spazio");try{localStorage.setItem("fm-int-spazio",INT.spazio);}catch(e){}
    c.querySelectorAll("[data-spazio]").forEach(function(x){x.setAttribute("aria-selected",String(x===b));});intSpazio();};});
  intSpazio();
}
function intSpazio(){if(INT.spazio==="ge")intGestionale();else if(INT.spazio==="co"&&io.nucleo)intControllo();else intSistema();}

/* ── GESTIONALE: le parti operative, con le stesse funzioni di prima (abxApri) ── */
function intGestionale(){
  var d=$("#int-dentro");if(!d)return;var guido=settGuido();
  d.innerHTML='<div class="abx-bento" id="int-ge">'+(possoDiretta()?rdCard():'')+
    abxCard("team","aria","team","Team e chat",false,true)+
    '<button type="button" class="abx-cd" data-int="agenda" style="--k:var(--fm-acqua)"><span class="abx-su"><span class="int-ic">◷</span><span class="abx-fr">›</span></span><b>Agenda</b></button>'+
    abxCard("ob","etere","ob","Obiettivi",false)+
    '<span id="int-ge-conf" hidden></span>'+
    abxCard("libro","oro","libro","Libro contabile",false,true)+abxCard("ct","acqua","ct","Contatti",false)+
    '<span id="int-ge-prod" hidden></span><span id="int-ge-cassa" hidden></span><span id="int-ge-voci" hidden></span><span id="int-ge-iscr" hidden></span>'+
    (guido?abxCard("pers","aria","team","Persone e ruoli",false,true):'')+
    '</div>'+
    '<div class="abx-az"><button type="button" id="int-fissa"><i aria-hidden="true">◷</i>Fissa un incontro</button><button type="button" id="int-pub"><i aria-hidden="true">✎</i>Pubblica</button>'+
      (guido?'<button type="button" id="int-crea"><i aria-hidden="true">✦</i>Crea un obiettivo</button>':'')+'</div>';
  function lega(){d.querySelectorAll("[data-abx]").forEach(function(x){x.onclick=function(){abxApri(x.getAttribute("data-abx"),guido);};});
    d.querySelectorAll("[data-int]").forEach(function(x){x.onclick=function(){intAgenda(true);};});
    var r=$("#int-radio");if(r)r.onclick=intRadio;}
  function metti(id,html){var e=$(id);if(e){e.outerHTML=html;lega();}}
  lega();
  $("#int-fissa").onclick=function(){agFissa(null,vIntegrator);};
  $("#int-pub").onclick=function(){M.tipo="";M.fatto=null;M.msg="";vai("megafono");};
  if(guido)$("#int-crea").onclick=function(){settApriTutti(true);};
  leggiTeam().then(function(l){if(io.nucleo||(l||[]).some(function(t){return t.nome==="Vicinati del Cibo"||t.nome==="Felicitas Festival";}))
    metti("#int-ge-prod",abxCard("prod","terra","prod","I miei prodotti",false));},function(){});
  if(io.coordina||(io.ruoli||[]).some(function(r){return r.funzione==="logistica";}))
    metti("#int-ge-cassa",'<button type="button" class="abx-cd" data-abx="cassa" style="--k:var(--fm-oro)"><span class="abx-su"><span class="int-ic">€</span><span class="abx-fr">›</span></span><b>Cassa</b></button>');
  if(io.nucleo||(io.ruoli||[]).some(function(r){return r.ruolo==="eventi";}))
    metti("#int-ge-iscr",'<button type="button" class="abx-cd" data-abx="iscr" style="--k:var(--fm-fuoco)"><span class="abx-su"><span class="int-ic">✦</span><span class="abx-fr">›</span></span><b>Iscritti Festival</b></button>');
  var ok=function(r){return (r&&!r.error&&r.data)||[];};
  if(guido)Promise.all([db.rpc("fm_prodotti_proposte").then(ok,function(){return [];}),db.rpc("fm_ingressi_da_confermare").then(ok,function(){return [];})]).then(function(x){
    var n=x[0].length+x[1].length;if(vista!=="integrator")return;
    metti("#int-ge-conf",'<button type="button" class="abx-cd larga'+(n?' int-pieno':'')+'" id="int-conf" style="--k:var(--fm-oro)"><span class="abx-su"><strong class="int-n">'+n+'</strong><span class="abx-fr">›</span></span><b>Da confermare</b></button>');
    var b=$("#int-conf");if(b)b.onclick=function(){prodottiDaConfermare();};});
  if(io.nucleo)db.from("cervello_proposte").select("id",{count:"exact",head:true}).eq("stato","in_attesa").is("squadra_id",null).then(function(r){
    var k=(r&&!r.error&&r.count)||0;if(vista!=="integrator")return;
    metti("#int-ge-voci",'<button type="button" class="abx-cd" data-abx="voci" style="--k:var(--fm-etere)"><span class="abx-su"><strong class="int-n">'+k+'</strong><span class="abx-fr">›</span></span><b>Voci dell\'indice</b></button>');},function(){});
}
/* l'agenda: nel Gestionale con «Fissa un incontro», in Abitare da guardare per sapere cosa c'è in giro */
function intAgenda(conFissa){
  var w=abxFoglio("Agenda",'<div id="int-ag"><p class="nota">Un momento…</p></div>'+(conFissa?'<div class="abx-tasti"><button type="button" class="abx-oro" id="int-ag-fissa">Fissa un incontro</button></div>':''),"acqua");
  if(conFissa)$("#int-ag-fissa").onclick=function(){abxChiudi();agFissa(null,function(){vai(vista);});};
  agLeggi().then(function(l){var e=$("#int-ag");if(!e)return;if(!l){e.innerHTML='<p class="nota">L\'agenda non risponde, riprova tra poco.</p>';return;}
    e.innerHTML=agElenco(l);if(conFissa)agLegaAnnulla(e,function(){intAgenda(true);});else e.querySelectorAll("[data-ag-annulla]").forEach(function(b){b.remove();});});
}

/* ── SISTEMA INFORMATIVO: l'albero a righe (integrator_nodi, SQL 405) ── */
function intSistema(){
  var d=$("#int-dentro");if(!d)return;
  if(INT.nodi&&!INT.errore){intDisegna();return;}
  d.innerHTML='<p class="nota">Un momento…</p>';
  intCarica().then(intDisegna);
}
function intCarica(){
  INT.errore="";
  return db.from("integrator_nodi").select("id,padre_id,ordine,tipo,sezione,capitolo_id,riga_id,titolo,testo,nota,link,livello,stato,creato_da").order("ordine").limit(20000).then(function(r){
    if(!r||r.error){INT.errore=(r&&r.error&&(r.error.code==="42P01"||r.error.code==="PGRST205"))?"pronto":"rete";INT.nodi=null;return;}
    INT.nodi={};INT.figli={};
    r.data.forEach(function(n){INT.nodi[n.id]=n;(INT.figli[n.padre_id||""]=INT.figli[n.padre_id||""]||[]).push(n);});
    Object.keys(INT.figli).forEach(function(k){INT.figli[k].sort(function(a,b){return a.ordine-b.ordine;});});
    var ids=r.data.filter(function(n){return n.capitolo_id;}).map(function(n){return n.capitolo_id;});
    var pezzi=[];for(var i=0;i<ids.length;i+=150)pezzi.push(ids.slice(i,i+150));
    return Promise.all(pezzi.map(function(p){return db.from("cervello_capitoli").select("id,titolo,descrizione,livello").in("id",p).then(function(x){
      ((x&&x.data)||[]).forEach(function(v){INT.capi[v.id]=v;});});}));
  },function(){INT.errore="rete";});
}
function intTitolo(n){
  if(n.tipo==="voce")return (INT.capi[n.capitolo_id]||{}).titolo||"Voce";
  if(n.tipo==="card"){var r=INT.card[n.riga_id];if(r)return String(r.testo).split("\n")[0];return n.titolo||"Card";}
  return n.titolo||n.testo||"";
}
function intSigla(n){
  var parte=n,cat=[];while(parte&&parte.padre_id){var fr=INT.figli[parte.padre_id]||[];
    var v=fr.filter(function(x){return x.tipo==="voce";}),k=fr.filter(function(x){return x.tipo!=="voce";});
    cat.unshift(parte.tipo==="voce"?String(v.indexOf(parte)+1):String.fromCharCode(65+Math.min(25,k.indexOf(parte))));parte=INT.nodi[parte.padre_id];}
  var p=parte&&INT_PARTI[parte.sezione]?INT_PARTI[parte.sezione][0]:(parte?String(parte.titolo||"").slice(0,2).toUpperCase():"");
  var s="";cat.forEach(function(x,i){s+=(/[A-Z]/.test(x)?"":(i&&!/[A-Z]/.test(cat[i-1])?".":""))+x;});
  return p+(s?" "+s:"");
}
/* 17/12 Gab dal telefono: «non è molto comprensibile la parte del sistema informativo» · «non capisco il senso di integrator
   nel momento in cui se vado a cercare una voce del informativo, poi mi rimanda al cervello per leggerlo» → «si» a scendere come
   nelle Note: parti → voce → card, e la card si legge e si modifica qui. Le sigle restano solo sul computer. */
function intTop(){return INT.pila.length?INT.nodi[INT.pila[INT.pila.length-1]]:null;}
function intConta(id){var n=0;(INT.figli[id]||[]).forEach(function(x){if(x.stato==="cestino")return;if(x.tipo==="voce")n+=intConta(x.id);else n++;});return n;}
function intEl(n){var x=n;while(x&&x.padre_id)x=INT.nodi[x.padre_id];return (INT_PARTI[x&&x.sezione]||["","oro"])[1];}
function intDisegna(){
  var d=$("#int-dentro");if(!d||INT.spazio!=="si")return;
  if(INT.errore){d.innerHTML='<p class="abx-t">'+(INT.errore==="pronto"?'Il sistema informativo è in preparazione.':'Non risponde, riprova tra poco.')+'</p>'+
    (INT.errore==="rete"?'<button type="button" class="abx-vuoto" id="int-riprova">Riprova</button>':'');var b=$("#int-riprova");if(b)b.onclick=function(){INT.nodi=null;intSistema();};return;}
  INT.pila=INT.pila.filter(function(id){return INT.nodi[id];});
  var t=intTop();
  if(!t){var parti=INT.figli[""]||[];
    d.innerHTML='<input type="search" class="int-cerca" id="int-cerca" placeholder="Cerca" value="'+esc(INT.cerca)+'">'+
      '<div id="int-risu"></div><div class="int-parti" id="int-parti">'+parti.map(function(p){var el=(INT_PARTI[p.sezione]||["","oro"])[1];
      var nv=(INT.figli[p.id]||[]).filter(function(x){return x.tipo==="voce";}).length;
      return '<button type="button" class="abx-cd" data-scendi="'+p.id+'" data-parte="'+p.id+'" style="--k:var(--fm-'+el+')"><span class="abx-su"><span class="int-sg int-pc">'+esc(intSigla(p))+'</span><span class="abx-fr">›</span></span><b>'+esc(p.titolo||"")+'</b><small>'+nv+(nv===1?' voce':' voci')+'</small></button>';}).join("")+'</div>';
    intLega(d);var q=$("#int-cerca");q.oninput=function(){INT.cerca=q.value;intRisultati();};if(INT.cerca)intRisultati();
    return;}
  var el=intEl(t),prec=INT.pila.length>1?INT.nodi[INT.pila[INT.pila.length-2]]:null;
  var tit=t.tipo==="parte"?(t.titolo||""):intTitolo(t),v=t.tipo==="voce"?(INT.capi[t.capitolo_id]||{}):{};
  var fig=(INT.figli[t.id]||[]).filter(function(x){return x.stato!=="cestino";});
  var voci=fig.filter(function(x){return x.tipo==="voce";}),altre=fig.filter(function(x){return x.tipo!=="voce";});
  var mancano=altre.some(function(x){return x.riga_id&&!INT.card[x.riga_id];});
  var h='<div class="int-ramo" style="--k:var(--fm-'+el+')"><button type="button" class="abx-torna" id="int-su">‹ '+esc(prec?(prec.tipo==="parte"?prec.titolo:intTitolo(prec)):"Parti")+'</button>'+
    '<h2><span class="int-sg int-pc">'+esc(intSigla(t))+'</span> '+esc(tit)+'</h2>'+(v.descrizione?'<p class="int-desc">'+esc(v.descrizione)+'</p>':'');
  if(voci.length)h+=(t.tipo==="voce"?'<span class="int-et">Dentro</span>':'')+'<div class="int-lista">'+voci.map(intRigaVoce).join("")+'</div>';
  if(t.tipo==="voce"){
    h+='<span class="int-et">Card · '+altre.length+'</span>'+(altre.length?'<div class="int-lista" id="int-card">'+(mancano?'<p class="nota int-pad">Un momento…</p>':altre.map(intRigaCard).join(""))+'</div>':'<div class="int-lista"><p class="nota int-pad">Ancora nessuna card.</p></div>')+
      '<div class="abx-tasti"><button type="button" class="abx-oro" id="int-nuova">'+(intScrive()?'+ Nuova card':'+ Proponi una card')+'</button><button type="button" class="abx-vuoto" id="int-nota">+ Nota</button></div>';}
  else if(!voci.length)h+='<p class="nota">Questa parte è vuota.</p>';
  d.innerHTML=h+'</div>';
  $("#int-su").onclick=function(){INT.pila.pop();intDisegna();window.scrollTo(0,0);};
  intLega(d);
  d.querySelectorAll("[data-tocca]").forEach(function(b){b.onclick=function(){intApri(INT.nodi[b.getAttribute("data-tocca")]);};});
  if(t.tipo==="voce"){
    $("#int-nuova").onclick=function(){abxFoglio(intScrive()?"Nuova card":"Proponi una card",'<div id="int-form"></div>',el);intForm("card",t);};
    $("#int-nota").onclick=function(){abxFoglio("Nota",'<div id="int-form"></div>',el);intForm("nota",t);};
    if(mancano)intCaricaCard(t).then(function(){if(intTop()===t)intDisegna();});}
}
function intLega(d){d.querySelectorAll("[data-scendi]").forEach(function(b){b.onclick=function(){INT.pila.push(b.getAttribute("data-scendi"));INT.cerca="";intDisegna();window.scrollTo(0,0);};});}
function intRigaVoce(n){var k=intConta(n.id);
  return '<button type="button" class="int-el" data-scendi="'+n.id+'"><span class="int-sg int-pc">'+esc(intSigla(n))+'</span><span class="int-tx2"><b>'+esc(intTitolo(n))+'</b></span>'+
    '<span class="int-num">'+(k||"")+'</span><span class="abx-fr" aria-hidden="true">›</span></button>';}
function intRigaCard(n){var r=n.riga_id?INT.card[n.riga_id]:null,testo=r?r.testo:((n.titolo||"")+"\n\n"+(n.testo||""));
  var pr=intParagrafi(testo),t1=pr.shift()||(n.tipo==="nota"?"Nota":"Card");
  return '<button type="button" class="int-el" data-tocca="'+n.id+'"><span class="int-sg int-pc">'+esc(intSigla(n))+'</span><span class="int-tx2"><b>'+esc(t1)+'</b>'+
    (pr.length?'<span>'+esc(pr.join(" "))+'</span>':'')+'</span>'+(n.stato==="proposta"?'<em>Proposta</em>':n.tipo==="nota"?'<em>Nota</em>':'')+'<span class="abx-fr" aria-hidden="true">›</span></button>';}
function intRisultati(){
  var e=$("#int-risu"),pp=$("#int-parti");if(!e)return;var q=INT.cerca.trim().toLowerCase();
  if(q.length<2){e.innerHTML="";if(pp)pp.hidden=false;return;}
  if(pp)pp.hidden=true;
  var l=Object.keys(INT.nodi).map(function(k){return INT.nodi[k];}).filter(function(n){return n.tipo==="voce"&&intTitolo(n).toLowerCase().indexOf(q)>=0;}).slice(0,40);
  e.innerHTML=l.length?'<div class="int-lista">'+l.map(function(n){return '<button type="button" class="int-el" data-vai-nodo="'+n.id+'"><span class="int-sg int-pc">'+esc(intSigla(n))+'</span><span class="int-tx2"><b>'+esc(intTitolo(n))+'</b></span><span class="abx-fr" aria-hidden="true">›</span></button>';}).join("")+'</div>':'<p class="nota">Nessuna voce con queste parole.</p>';
  e.querySelectorAll("[data-vai-nodo]").forEach(function(b){b.onclick=function(){var x=INT.nodi[b.getAttribute("data-vai-nodo")],p=[];
    while(x){p.unshift(x.id);x=x.padre_id?INT.nodi[x.padre_id]:null;}INT.pila=p;INT.cerca="";intDisegna();window.scrollTo(0,0);};});
}
/* le card di una voce si leggono quando la voce si apre (prima il contenuto, poi il resto) */
function intCaricaCard(v){
  var ids=(INT.figli[v.id]||[]).filter(function(n){return n.riga_id&&!INT.card[n.riga_id];}).map(function(n){return n.riga_id;});
  if(!ids.length)return Promise.resolve();
  return db.from("cervello_righe").select("id,capitolo_id,testo,foto,file,file_nome,modificata_il").in("id",ids).then(function(r){((r&&r.data)||[]).forEach(function(x){INT.card[x.id]=x;});},function(){});
}
/* i link dentro un tasto, mai nudi (regola 11/12) */
function intTestoP(x){return esc(x).replace(/https?:\/\/[^\s<]+/g,function(u){var v=u.replace(/[.,;:)»]+$/,""),resto=u.slice(v.length);
  var d=v.replace(/^https?:\/\/(www\.)?/,"").split("/")[0];return '<a class="int-link" href="'+v+'" target="_blank" rel="noopener noreferrer">'+esc(d)+' ›</a>'+resto;});}
function intParagrafi(t){return String(t||"").split(/\n\s*\n/).map(function(x){return x.trim();}).filter(Boolean);}
/* toccare una riga apre il suo foglio: testo intero, poi i tasti per chi scrive */
function intApri(n){
  if(!n)return;var scrive=intScrive(),el=(INT_PARTI[(function(x){while(x&&x.padre_id)x=INT.nodi[x.padre_id];return x&&x.sezione;})(n)]||["","oro"])[1];
  if(n.tipo==="voce"){var p=[],x=n;while(x){p.unshift(x.id);x=x.padre_id?INT.nodi[x.padre_id]:null;}INT.pila=p;intDisegna();return;}
  if(n.tipo==="card"&&n.riga_id){
    var r=INT.card[n.riga_id];if(!r){intCaricaCard(INT.nodi[n.padre_id]).then(function(){intApri(n);});return;}
    var pr=intParagrafi(r.testo),tit=pr.shift()||"";
    var foto=String(r.foto||"").split(/\s+/).filter(function(x){return /^https:/.test(x);});
    abxFoglio(tit,pr.map(function(x){return '<p class="abx-t">'+intTestoP(x)+'</p>';}).join("")+
      foto.map(function(u){return '<img class="int-foto" src="'+esc(u)+'" alt="" loading="lazy">';}).join("")+
      '<p class="int-quando">'+esc(intSigla(n))+' · cambiata il '+esc(new Date(r.modificata_il).toLocaleDateString("it-IT"))+'</p>'+
      (scrive?'<div class="abx-tasti"><button type="button" class="abx-oro" id="int-mod">Modifica</button></div><div id="int-form"></div>':''),el);
    if(scrive)$("#int-mod").onclick=function(){intForm("modifica",n,r.testo);};
    return;}
  /* righe proprie dell'albero: note, proposte, titoli */
  abxFoglio(n.tipo==="nota"?"Nota":n.stato==="proposta"?"Proposta":"Riga",(n.titolo?'<p class="abx-t"><b>'+esc(n.titolo)+'</b></p>':'')+intParagrafi(n.testo).map(function(x){return '<p class="abx-t">'+esc(x)+'</p>';}).join("")+
    '<div class="abx-tasti">'+(n.stato==="proposta"&&scrive?'<button type="button" class="abx-oro" id="int-conf-p">Conferma</button>':'')+
    ((scrive||n.creato_da===io.id)?'<button type="button" class="abx-vuoto" id="int-togli">Togli</button>':'')+'</div>',el);
  var cb=$("#int-conf-p");if(cb)cb.onclick=function(){cb.disabled=true;db.rpc("fm_integrator_conferma",{p_nodo:n.id}).then(function(x){
    if(x&&!x.error&&x.data==="ok"){abxChiudi();intRicarica();}else{cb.disabled=false;alert(x&&x.error?errore(x.error):x.data);}},function(e){cb.disabled=false;alert(errore(e));});};
  var tb=$("#int-togli");if(tb)tb.onclick=function(){if(!confirm("Togliere questa riga? Resta nelle versioni."))return;tb.disabled=true;
    db.from("integrator_nodi").delete().eq("id",n.id).then(function(x){if(x&&x.error){tb.disabled=false;alert(errore(x.error));return;}abxChiudi();intRicarica();});};
}
function intForm(tipo,n,testo){
  var f=$("#int-form");if(!f)return;var scrive=intScrive();
  var etichetta={card:scrive?"La card: la prima riga è il titolo":"La proposta: la prima riga è il titolo",nota:"La nota",modifica:"Il testo della card: la prima riga è il titolo"}[tipo];
  f.innerHTML='<label class="int-et" for="int-ta">'+esc(etichetta)+'</label><textarea id="int-ta" class="int-ta" rows="'+(tipo==="nota"?4:9)+'" maxlength="4000">'+esc(testo||"")+'</textarea>'+
    '<div class="abx-tasti"><button type="button" class="abx-oro" id="int-salva">'+(tipo==="card"&&!scrive?"Manda la proposta":"Salva")+'</button><span class="nota" id="int-esito"></span></div>';
  var ta=$("#int-ta");ta.focus();
  $("#int-salva").onclick=function(){var t=ta.value.trim(),b=this,es=$("#int-esito");if(!t){es.textContent="Scrivi il testo.";return;}
    b.disabled=true;es.textContent="Salvo…";var p;
    if(tipo==="modifica"||(tipo==="card"&&scrive))p=db.rpc("fm_integrator_card",{p_nodo:n.id,p_testo:t}).then(function(x){if(x&&x.error)throw x.error;if(x.data!=="ok")throw {message:x.data};});
    else{var righe=t.split("\n"),tit=righe.shift().trim(),corpo=righe.join("\n").trim();
      p=db.from("integrator_nodi").insert({padre_id:n.id,tipo:tipo==="nota"?"nota":"card",titolo:tit.slice(0,300),testo:corpo||null,creato_da:io.id,
        stato:(tipo==="card"||!scrive)?"proposta":"attivo",livello:"ruolo",
        ordine:((INT.figli[n.id]||[]).reduce(function(m,x){return Math.max(m,x.ordine);},-1)+1)}).then(function(x){if(x&&x.error)throw x.error;});}
    p.then(function(){if(tipo==="modifica")delete INT.card[n.riga_id];abxChiudi();intRicarica();},function(e){b.disabled=false;es.textContent=errore(e);});};
}
function intRicarica(){INT.nodi=null;INT.card={};intCarica().then(function(){var t=intTop();return t&&t.tipo==="voce"?intCaricaCard(t):null;}).then(intDisegna);}

document.head.insertAdjacentHTML("beforeend","<style>"+
".int-tasto{width:44px;height:44px;border-radius:50%;border:1.5px solid rgba(212,175,106,.55);background:rgba(26,33,72,.85);display:grid;place-items:center;cursor:pointer;margin-right:8px;padding:0}"+
".int-tasto svg{width:22px;height:22px;stroke:#D4AF6A;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}"+
".int-tasto[aria-current]{background:linear-gradient(135deg,#f3dca6,#D4AF6A)}.int-tasto[aria-current] svg{stroke:#0a1430}"+
".int-spazi{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:5px;border-radius:99px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12)}"+
".int-spazi button{min-height:46px;border-radius:99px;border:0;background:none;font-size:17px!important;font-weight:600;color:rgba(245,240,230,.75)!important}"+
".int-spazi button[aria-selected=true]{background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430!important;box-shadow:0 6px 18px rgba(212,175,106,.35)}"+
".int-ic{font-size:26px;color:var(--k);text-shadow:0 0 10px var(--k)}.int-n{font:600 30px/1 'Cormorant Garamond',serif;color:var(--k)}"+
".abx-cd.int-pieno{background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430!important}.abx-cd.int-pieno .int-n,.abx-cd.int-pieno .abx-fr{color:#0a1430}"+
".int-cerca{width:100%;box-sizing:border-box;min-height:50px;padding:0 18px;border-radius:99px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:#F5F0E6;font:inherit;font-size:18px}"+
".int-parti{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}"+
".int-sg{font:600 13px/1 'DM Sans',system-ui,sans-serif;letter-spacing:.08em;color:var(--k,#D4AF6A);white-space:nowrap}"+
".int-ramo h2{margin:6px 0 12px;font:600 34px/1.05 'Cormorant Garamond',serif;color:#F5F0E6}.int-ramo h2 .int-sg{font-size:16px;vertical-align:middle}"+
".int-link{display:inline-flex;align-items:center;min-height:36px;padding:0 14px;margin:2px 0;border-radius:99px;border:1px solid rgba(212,175,106,.55);color:#f3dca6;text-decoration:none;font-size:16px;overflow-wrap:anywhere}.int-foto{display:block;width:100%;height:auto;border-radius:16px;margin:8px 0}"+
".int-quando{font-size:14px;color:rgba(245,240,230,.6);margin:10px 0 0}"+
".int-et{display:block;margin:16px 0 6px;font-size:15px;color:#f3dca6}"+
".int-ta{width:100%;box-sizing:border-box;padding:14px;border-radius:16px;border:1px solid rgba(255,255,255,.2);background:rgba(5,11,31,.55);color:#F5F0E6;font:inherit;font-size:18px;line-height:1.45}"+
".int-lista{display:flex;flex-direction:column;border-radius:22px;overflow:hidden;border:1px solid rgba(255,255,255,.13);background:linear-gradient(160deg,rgba(255,255,255,.1),rgba(255,255,255,.05))}"+
".int-el{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;padding:14px 16px;border:0;border-bottom:1px solid rgba(245,240,230,.08);background:none;text-align:left;color:#F5F0E6!important;cursor:pointer}"+
".int-el:last-child{border-bottom:0}.int-el:hover{background:rgba(255,255,255,.05)}"+
".int-tx2{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.int-tx2 b{font-weight:600;font-size:18px;line-height:1.25;overflow-wrap:anywhere}"+
".int-tx2 span{font-size:15px;color:rgba(245,240,230,.7);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}"+
".int-num{flex:none;font-size:15px;color:rgba(245,240,230,.6)}.int-el .abx-fr{flex:none;color:rgba(245,240,230,.5)}"+
".int-el em{flex:none;font-style:normal;font-size:12px;letter-spacing:.08em;text-transform:uppercase;padding:3px 8px;border-radius:99px;background:rgba(212,175,106,.18);color:#f3dca6}"+
".int-desc{margin:-4px 0 12px;color:rgba(245,240,230,.72);font-size:16px}.int-pad{padding:14px 16px;margin:0}.int-ramo .abx-tasti{margin-top:14px}"+
".int-ramo .int-et{margin:18px 4px 8px;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:var(--k,#D4AF6A)}"+
".int-pc{display:none}"+
"@media(min-width:900px){.int-parti{grid-template-columns:repeat(3,minmax(0,1fr))}.abx.int{max-width:820px}.int-pc{display:inline}.int-el .int-pc{min-width:52px}}"+
"</style>");
