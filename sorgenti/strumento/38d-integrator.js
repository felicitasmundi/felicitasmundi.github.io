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
  d.innerHTML='<div class="abx-bento" id="int-ge">'+(possoDiretta()?rdCard():'')+'<span id="int-ge-ric" hidden></span>'+
    abxCard("team","aria","team","Team e chat",false,true)+
    '<button type="button" class="abx-cd" data-int="agenda" style="--k:var(--fm-acqua)"><span class="abx-su"><span class="int-ic">◷</span><span class="abx-fr">›</span></span><b>Agenda</b></button>'+
    abxCard("ob","etere","ob","Obiettivi",false)+
    '<span id="int-ge-conf" hidden></span>'+
    abxCard("libro","oro","libro","Libro contabile",false,true)+abxCard("ct","acqua","ct","Contatti",false)+
    '<span id="int-ge-prod" hidden></span><span id="int-ge-cassa" hidden></span><span id="int-ge-voci" hidden></span><span id="int-ge-iscr" hidden></span><span id="int-ge-div" hidden></span><span id="int-ge-ord" hidden></span><span id="int-ge-nl" hidden></span>'+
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
  geOrdiniNewsletter(metti);geDiventa(metti); /* SQL 425: proposte «Fai diventare…» del karma yoga, a nucleo e ruoli */ /* SQL 426: Ordini (nucleo e produttori) e Newsletter (nucleo) */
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

/* ── SISTEMA INFORMATIVO: l'albero a righe (integrator_nodi, SQL 405) ──
   18/12 Gab: «io non capisco perchè le card / io avevo chiesto un modello simile ad outline» · «conta che io voglio anche i media» → «ok».
   Come PRG-23A (OmniOutliner): una sola pagina a righe; ogni riga ha sigla, segno del tipo, titolo, media; ▸ apre e chiude;
   si apre un ramo intero o tutto; la card si legge e si modifica nella sua riga; i media si vedono dentro la riga; in fondo le Teche.
   I media nuovi vanno nello spazio file privato «integrator» (SQL 416): li vede chi vede la riga. */
function intSistema(){
  var d=$("#int-dentro");if(!d)return;
  if(INT.nodi&&!INT.errore){intDisegna();return;}
  d.innerHTML='<p class="nota">Un momento…</p>';
  intCarica().then(intDisegna);
}
function intCarica(){
  INT.errore="";
  if(!INT.aperti){INT.aperti={};INT.letti={};try{(JSON.parse(sessionStorage.getItem("fm-int-aperti")||"[]")).forEach(function(k){INT.aperti[k]=1;});}catch(e){}}
  var media=db.from("integrator_media").select("id,nodo_id,percorso,nome,tipo,creato_il").order("creato_il").limit(5000).then(function(r){
    INT.media={};((r&&!r.error&&r.data)||[]).forEach(function(m){(INT.media[m.nodo_id]=INT.media[m.nodo_id]||[]).push(m);});},function(){INT.media={};});
  return db.from("integrator_nodi").select("id,padre_id,ordine,tipo,sezione,capitolo_id,riga_id,titolo,testo,nota,link,allegato,chi_id,livello,stato,creato_da").order("ordine").limit(20000).then(function(r){
    if(!r||r.error){INT.errore=(r&&r.error&&(r.error.code==="42P01"||r.error.code==="PGRST205"))?"pronto":"rete";INT.nodi=null;return;}
    INT.nodi={};INT.figli={};
    r.data.forEach(function(n){INT.nodi[n.id]=n;(INT.figli[n.padre_id||""]=INT.figli[n.padre_id||""]||[]).push(n);});
    Object.keys(INT.figli).forEach(function(k){INT.figli[k].sort(function(a,b){return a.ordine-b.ordine;});});
    var ids=r.data.filter(function(n){return n.capitolo_id;}).map(function(n){return n.capitolo_id;});
    var pezzi=[];for(var i=0;i<ids.length;i+=150)pezzi.push(ids.slice(i,i+150));
    return Promise.all(pezzi.map(function(p){return db.from("cervello_capitoli").select("id,titolo,descrizione,livello").in("id",p).then(function(x){
      ((x&&x.data)||[]).forEach(function(v){INT.capi[v.id]=v;});});}).concat([media]));
  },function(){INT.errore="rete";});
}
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
  if(INT.errore){d.innerHTML='<p class="abx-t">'+(INT.errore==="pronto"?'Il sistema informativo è in preparazione.':'Non risponde, riprova tra poco.')+'</p>'+
    (INT.errore==="rete"?'<button type="button" class="abx-vuoto" id="int-riprova">Riprova</button>':'');var b=$("#int-riprova");if(b)b.onclick=function(){INT.nodi=null;intSistema();};return;}
  var su=window.scrollY;
  if(!$("#int-ol")){
    d.innerHTML='<input type="search" class="int-cerca" id="int-cerca" placeholder="Cerca" value="'+esc(INT.cerca)+'">'+
      '<div class="io-cmd"><button type="button" id="int-tutto">Apri tutto</button><button type="button" id="int-chiudi">Chiudi tutto</button><button type="button" id="int-vuote" aria-pressed="false">Vuote</button><button type="button" data-idx-apri="1">Indice analitico</button></div>'+
      '<div id="int-risu"></div><div class="io" id="int-ol" role="tree"></div>';
    var q=$("#int-cerca");q.oninput=function(){INT.cerca=q.value;intRisultati();};
    $("#int-tutto").onclick=function(){INT.qui=null;intApriTutto();};
    $("#int-chiudi").onclick=function(){INT.aperti={};INT.letti={};INT.modifica=null;INT.qui=null;intSalvaAperti();intDisegna();};
    $("#int-vuote").onclick=function(){INT.vuote=!INT.vuote;intRisultati();};}
  colNomi(); /* SQL 425: i nomi della colonna «chi» */
  var h=intFigli("").map(function(p){return intRiga(p,0);}).join("")+intTeche()+intCestino();
  $("#int-ol").innerHTML=h;intLegaOl($("#int-ol"));intFirma($("#int-ol"));
  intRisultati();
  window.scrollTo(0,su);
  var manca=Object.keys(INT.aperti).filter(function(k){var n=INT.nodi[k];return n&&n.tipo==="voce"&&intFigli(k).some(function(x){return x.riga_id&&!INT.card[x.riga_id];});});
  if(manca.length&&!INT.carico){INT.carico=1;Promise.all(manca.map(function(k){return intCaricaCard(INT.nodi[k]);})).then(function(){INT.carico=0;if(vista==="integrator"&&INT.spazio==="si")intDisegna();});}
}
function intRiga(n,lv){
  var fig=intFigli(n.id),aperta=!!INT.aperti[n.id],card=n.tipo!=="parte"&&n.tipo!=="voce",letta=card&&!!INT.letti[n.id];
  var mk={parte:"✪",voce:"●",card:"❖",nota:"✎"}[n.tipo]||"❖",ml=card?intMedia(n):(INT.media[n.id]||[]).map(function(m){return {tipo:m.tipo,nome:m.nome,priv:m.percorso,id:m.id};});
  var apribile=!card&&(fig.length||n.tipo==="voce"),k=n.tipo==="voce"?intConta(n.id):0;
  var h='<div class="io-r io-'+n.tipo+(aperta||letta?' io-aperta':'')+'"'+(intScrive()&&n.tipo!=="parte"?' draggable="true"':'')+' role="treeitem" aria-level="'+(lv+1)+'"'+(apribile||card?' aria-expanded="'+(aperta||letta)+'"':'')+' data-r="'+n.id+'" style="--d:'+lv+';--k:var(--fm-'+intEl(n)+')">'+
    '<button type="button" class="io-tri" data-tri="'+n.id+'" aria-label="'+(aperta||letta?'Chiudi':'Apri')+'"'+(apribile||card?'':' disabled')+'>'+(apribile||card?'▸':'')+'</button>'+
    '<span class="io-sg int-pc">'+esc(intSigla(n))+'</span><span class="io-mk" aria-hidden="true">'+mk+'</span>'+
    '<button type="button" class="io-t" data-tri="'+n.id+'">'+esc(intTitolo(n))+(n.stato==="proposta"?' <em>Proposta</em>':'')+'</button>'+
    '<span class="io-m">'+intSegni(ml)+(k?'<span class="io-n">'+k+'</span>':(n.tipo==="voce"?'<span class="io-vuota">vuota</span>':''))+'</span>'+intColonne(n)+'</div>';
  if(card&&letta)h+=intCorpo(n,lv+1,ml);
  if(!card&&aperta){
    var v=n.tipo==="voce"?(INT.capi[n.capitolo_id]||{}):{};
    if(v.descrizione)h+='<p class="io-nota" style="--d:'+(lv+1)+'">'+esc(v.descrizione)+'</p>';
    if(n.tipo==="voce"){var ct=intColTel(n);if(ct)h+='<div class="io-corpo io-corpo-col" style="--d:'+(lv+1)+'">'+ct+'</div>';}
    if(n.tipo==="voce"&&n.capitolo_id)h+='<div class="io-dove" data-dove="'+esc(n.capitolo_id)+'" style="--d:'+(lv+1)+'">'+intDove(n)+'</div>';
    if(ml.length)h+='<div class="io-corpo" style="--d:'+(lv+1)+'">'+intMediaHTML(ml)+intTogliMedia(ml)+'</div>';
    var mancano=fig.some(function(x){return x.riga_id&&!INT.card[x.riga_id];});
    if(mancano)h+='<p class="io-nota" style="--d:'+(lv+1)+'">Un momento…</p>';
    else h+=fig.map(function(x){return intRiga(x,lv+1);}).join("");
    if(INT.qui===n.id)h+='<div class="io-az" style="--d:'+(lv+1)+'">'+(fig.some(function(x){return x.tipo==="voce";})?'<button type="button" data-ramo="'+n.id+'">Apri il ramo</button>':'')+
      (n.tipo==="voce"?'<button type="button" data-nuova="'+n.id+'">'+(intScrive()?'+ Card':'+ Proponi una card')+'</button><button type="button" data-nota="'+n.id+'">+ Nota</button>'+intDiventaTasto(n)+intColTasto(n):'')+
      (intScrive()?'<button type="button" data-voce="'+n.id+'">+ Voce</button>':'')+
      (intScrive()&&n.tipo!=="parte"?'<button type="button" data-media="'+n.id+'">+ Media</button>'+intSposta(n):'')+
      (io.nucleo&&n.tipo==="voce"?'<button type="button" data-cestino="'+n.id+'">Cestino</button>':'')+'</div>';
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
  return '<span class="io-dove-t">Si legge in</span>'+
    '<a class="io-dove-b" href="strumento.html?voce='+encodeURIComponent(cid)+'">Cervello ›</a>'+
    pag.map(function(k){return '<button type="button" class="io-dove-b" data-dove-pag="'+esc(k.url)+'" data-dove-tit="'+esc(k.titolo)+'">'+esc(k.titolo)+' ›</button>';}).join("")+
    art.map(function(o){return '<a class="io-dove-b io-dove-g" href="strumento.html?v=giornale&amp;articolo='+encodeURIComponent(o.id)+'">Giornale · '+esc(o.titolo||"articolo")+' ›</a>';}).join("");}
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
    '<div class="io-az io-az0">'+intDiventaTasto(n)+intColTasto(n)+(scrive&&n.riga_id?'<button type="button" data-mod="'+n.id+'">Modifica</button><button type="button" data-versioni="'+n.id+'">Versioni</button>':'')+
      (scrive?'<button type="button" data-media="'+n.id+'">+ Media</button>':'')+
      (n.stato==="proposta"&&scrive?'<button type="button" data-conf="'+n.id+'">Conferma</button>':'')+
      (scrive?intSposta(n):'')+
      (scrive||(mia&&n.stato==="proposta")?'<button type="button" data-cestino="'+n.id+'">Cestino</button>':'')+'</div></div>';
}
function intTogliMedia(ml){if(!intScrive())return "";var p=ml.filter(function(m){return m.priv;});if(!p.length)return "";
  return '<div class="io-az io-az0">'+p.map(function(m){return '<button type="button" data-togli-media="'+m.id+'">Togli '+esc(m.nome||m.tipo)+'</button>';}).join("")+'</div>';}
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
function intMetti(n,b){if(!n)return;
  var inp=document.createElement("input");inp.type="file";inp.accept="image/*,video/mp4,video/quicktime,audio/*,application/pdf";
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
        if(q&&q.error)throw q.error;var id=q.data&&q.data[0]&&q.data[0].id;
        return db.storage.from("integrator").upload(perc,x,{contentType:t,upsert:false}).then(function(u){
          if(u&&u.error){return db.from("integrator_media").delete().eq("id",id).then(function(){throw u.error;});}});});
    }).then(function(){if(n.tipo!=="parte"&&n.tipo!=="voce")INT.letti[n.id]=1;else INT.aperti[n.id]=1;intRicarica();},
      function(e){b.disabled=false;b.textContent=era;alert(errore(e));});};
  inp.click();
}
function intTogliUno(id,b){if(!confirm("Togliere questo media?"))return;b.disabled=true;
  var m=null;Object.keys(INT.media).forEach(function(k){INT.media[k].forEach(function(x){if(x.id===id)m=x;});});if(!m)return;
  db.storage.from("integrator").remove([m.percorso]).then(function(){return db.from("integrator_media").delete().eq("id",id);}).then(function(x){
    if(x&&x.error){b.disabled=false;alert(errore(x.error));return;}intRicarica();},function(e){b.disabled=false;alert(errore(e));});}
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
    '<button type="button" class="io-tri" data-tri="teca" aria-label="'+(ap?'Chiudi':'Apri')+'">▸</button><span class="io-sg int-pc">TC</span><span class="io-mk" aria-hidden="true">◈</span>'+
    '<button type="button" class="io-t" data-tri="teca">Teche</button><span class="io-m"></span></div>';
  if(!ap)return h;
  var g={video:[],audio:[],foto:[],pdf:[]};
  Object.keys(INT.nodi).forEach(function(k){var n=INT.nodi[k];if(intNelCestino(n))return;
    var l=(n.tipo==="parte"||n.tipo==="voce")?(INT.media[n.id]||[]).map(function(m){return {tipo:m.tipo};}):intMedia(n);
    l.forEach(function(m){if(g[m.tipo])g[m.tipo].push(n);});});
  [["video","Video"],["audio","Audio"],["foto","Immagini"],["pdf","Documenti"]].forEach(function(t){
    var id="teca-"+t[0],a=!!INT.aperti[id],l=g[t[0]].filter(function(n,i,x){return x.indexOf(n)===i;});
    h+='<div class="io-r io-voce'+(a?' io-aperta':'')+'" role="treeitem" aria-level="2" aria-expanded="'+a+'" style="--d:1;--k:var(--fm-oro)"><button type="button" class="io-tri" data-tri="'+id+'" aria-label="Apri">▸</button>'+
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
function intRimetti(id,b){INT.dopo=id;intRpc("fm_integrator_rimetti",{p_nodo:id},b);}
function intLeggiCestino(){return db.rpc("fm_integrator_cestino_elenco").then(function(x){INT.cestino=(x&&!x.error&&x.data)||[];},function(){INT.cestino=[];});}
/* il Cestino in fondo, dopo le Teche (nucleo e ruoli) */
function intCestino(){if(!intScrive())return "";
  var ap=!!INT.aperti.cestino,l=INT.cestino,h='<div class="io-r io-parte'+(ap?' io-aperta':'')+'" role="treeitem" aria-level="1" aria-expanded="'+ap+'" style="--d:0;--k:var(--fm-fuoco)">'+
    '<button type="button" class="io-tri" data-tri="cestino" aria-label="'+(ap?'Chiudi':'Apri')+'">▸</button><span class="io-sg int-pc">CS</span><span class="io-mk" aria-hidden="true">⌫</span>'+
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
function intMostra(id){var n=INT.nodi[id];if(!n)return;var x=INT.nodi[n.padre_id];while(x){INT.aperti[x.id]=1;x=x.padre_id?INT.nodi[x.padre_id]:null;}
  if(n.tipo==="parte"||n.tipo==="voce"){INT.aperti[n.id]=1;INT.qui=n.id;}else INT.letti[n.id]=1;intSalvaAperti();INT.cerca="";var q=$("#int-cerca");if(q)q.value="";
  var p=n.tipo==="voce"?n:INT.nodi[n.padre_id];
  (p&&p.tipo==="voce"?intCaricaCard(p):Promise.resolve()).then(function(){intDisegna();var r=document.querySelector('[data-r="'+id+'"]');
    if(r){r.scrollIntoView({block:"center"});r.classList.add("io-qui");setTimeout(function(){r.classList.remove("io-qui");},1600);}});}
function intRisultati(){
  var e=$("#int-risu"),ol=$("#int-ol");if(!e)return;var q=INT.cerca.trim().toLowerCase();
  var bv=$("#int-vuote");if(bv)bv.setAttribute("aria-pressed",String(!!INT.vuote));
  if(INT.vuote&&q.length<2){if(ol)ol.hidden=true;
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
  var ids=(INT.figli[v.id]||[]).filter(function(n){return n.riga_id&&!INT.card[n.riga_id];}).map(function(n){return n.riga_id;});
  if(!ids.length)return Promise.resolve();
  return db.from("cervello_righe").select("id,capitolo_id,testo,foto,file,file_nome,modificata_il").in("id",ids).then(function(r){((r&&r.data)||[]).forEach(function(x){INT.card[x.id]=x;});},function(){});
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
".int-ic{font-size:26px;color:var(--k);text-shadow:0 0 10px var(--k)}.int-n{font:600 30px/1 'Cormorant Garamond',serif;color:var(--k)}"+
".abx-cd.int-pieno{background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430!important}.abx-cd.int-pieno .int-n,.abx-cd.int-pieno .abx-fr{color:#0a1430}.abx-cd.int-pieno small{color:rgba(10,20,48,.78)}"+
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
".io-dove{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:2px 12px 10px calc(60px + var(--d,0)*16px)}.io-dove-t{font-size:14px;color:rgba(245,240,230,.6);width:100%}"+
".io-dove-b{display:inline-flex;align-items:center;min-height:36px;padding:0 14px;border-radius:99px;border:1px solid rgba(212,175,106,.45);background:rgba(255,255,255,.04);color:#f3dca6!important;font:inherit;font-size:15px;text-decoration:none;cursor:pointer;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.io-dove-g{border-color:rgba(201,161,90,.6)}"+
".io-corpo{margin:2px 12px 10px calc(44px + var(--d,0)*16px);padding:12px 14px;border-radius:16px;background:rgba(5,11,31,.45);border:1px solid rgba(255,255,255,.1)}"+
".io-corpo .abx-t{margin:0 0 10px}.io-corpo .video{margin:8px 0}.io-au,.io-vi{display:block;width:100%;margin:8px 0;border-radius:12px}"+
".io-az{display:flex;flex-wrap:wrap;gap:8px;padding:4px 12px 10px calc(44px + var(--d,0)*16px)}.io-az0{padding:8px 0 0}"+
".io-az button,.io-cmd button{min-height:38px;padding:0 14px;border-radius:99px;border:1px solid rgba(212,175,106,.5);background:rgba(255,255,255,.04);color:#f3dca6!important;font-size:15px;cursor:pointer}"+
".io-az button.io-oro{background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430!important;border:0;font-weight:600}"+
".io-cmd{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.io-cmd button[aria-pressed=true]{background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430!important;border:0}"+
".io-vuota{font-size:13px;padding:2px 8px;border-radius:99px;border:1px dashed rgba(245,240,230,.4);color:rgba(245,240,230,.75)}"+
".io-rim{min-height:34px;padding:0 12px;border-radius:99px;border:1px solid rgba(212,175,106,.6);background:rgba(255,255,255,.05);color:#f3dca6;font-size:14px;cursor:pointer}"+
".io-tc{display:flex;flex-direction:column;gap:2px;min-width:0}.io-tc small{font-size:13px;color:rgba(245,240,230,.65)}"+
".io-r.io-via{opacity:.45}.io-r.io-sopra{outline:2px solid #D4AF6A;outline-offset:-2px;border-radius:12px}"+
".int-ta1{min-height:48px}.int-ver{padding:14px;margin-bottom:10px}.int-ver b{font-size:18px}.int-dove{margin-bottom:6px}"+
"@media(max-width:899px){.io-r{padding-left:calc(2px + var(--d,0)*12px)}.io-nota{padding-left:calc(40px + var(--d,0)*12px)}.io-corpo{margin-left:calc(10px + var(--d,0)*10px);margin-right:8px}.io-az{padding-left:calc(34px + var(--d,0)*12px)}.io-dove{padding-left:calc(40px + var(--d,0)*12px)}.io-sg.int-pc{display:none!important}}"+
"@media(min-width:900px){.abx.int{max-width:980px}}"+
"</style>");
