/* ═══ ESPANDI A RIGHE DI SLIDE · thread «Rifare ESPANDI a slide per argomento» · 19/12/2026 ═══
   Gab 18/12: «vorrei che fosse una riga con piu slide per ogni argomento» (Praticantato con animazioni 3D, cofanetto e prodotti extra,
   assistenza spirituale con un corso per slide, Assistenza comunitaria integrata con operatori, servizi e costi; 18/12 23:35 «anche
   mettiti al servizio ha le sue slide»). 19/12 «esatto i costi si vedono»: i costi sono quelli della pagina Piani (piani.html).
   19/12 «ok sviluppa». 22/12 Gab: «il dispositivo acqua kangen va inserito nei cofanetti (sia emporio che espandi)». Testi: parole di Gab; i corsi USCI e gli operatori si leggono dal Cervello (voci «Testi e centri spirituali di
   riferimento» e «Operatori»): ciò che Gab aggiunge lì compare da solo. Tasto «Manuale» in fondo per tutti: apre la pagina del manuale (20/12). */
var EXR_IC={
 cal:'<rect x="12" y="16" width="36" height="30" rx="6"/><path d="M12 25h36M21 11v8M39 11v8"/>',
 loto:'<path d="M30 46c-10 0-18-6-20-14 6 0 12 2 16 6-2-8 0-16 4-22 4 6 6 14 4 22 4-4 10-6 16-6-2 8-10 14-20 14z"/>',
 cuore:'<path d="M30 46c-11-7-17-14-17-21a8.5 8.5 0 0 1 17-3 8.5 8.5 0 0 1 17 3c0 7-6 14-17 21z"/>',
 scatola:'<path d="M12 24l18-9 18 9v18l-18 9-18-9z M12 24l18 9 18-9 M30 33v18"/>',
 goccia:'<path d="M30 12c8 11 13 18 13 25a13 13 0 0 1-26 0c0-7 5-14 13-25z"/>',
 libro:'<path d="M30 18c-5-4-12-5-18-4v28c6-1 13 0 18 4 5-4 12-5 18-4V14c-6-1-13 0-18 4zM30 18v28"/>',
 germoglio:'<path d="M30 48V28 M30 30c-8 0-12-5-12-12 8 0 12 5 12 12z M30 28c6 0 10-4 10-10-6 0-10 4-10 10z"/>',
 stella:'<path d="M30 12l4.5 12.5L48 26l-10.5 8 4 13L30 39.5 18.5 47l4-13L12 26l13.5-1.5z"/>',
 cerchio:'<circle cx="30" cy="30" r="18"/><circle cx="30" cy="30" r="6"/>',
 mani:'<path d="M8 40c6-1 10-5 16-5h10a3 3 0 0 1 0 6H24 M34 41l12-6a3 3 0 0 1 3 5L34 50H8"/>',
 casa:'<path d="M12 30l18-15 18 15v18H12z M25 48V36h10v12"/>'};
var EXR_3D={
 ascolto:'<div class="exr-pi"><i class="exr-sf"></i><i class="exr-ond"></i><i class="exr-ond o2"></i><i class="exr-ond o3"></i></div>',
 centro:'<div class="exr-gi"><i class="exr-an g1"></i><i class="exr-an g2"></i><i class="exr-an g3"></i><i class="exr-nu"></i></div>',
 testi:'<div class="exr-lb"><i class="exr-cop"></i><i class="exr-pg"></i><i class="exr-pg p2"></i><i class="exr-pg p3"></i><i class="exr-cop dx"></i></div>',
 insieme:'<div class="exr-or"><i class="exr-sch"></i><i class="exr-nu"></i>'+[0,1,2,3,4,5].map(function(i){return '<span class="exr-ox" style="--d:'+(-i*2)+'s"><span class="exr-oy"><i class="exr-pe"></i></span></span>';}).join("")+'</div>'};
/* 22/12 Gab: la frase dell'USCI è la sua, parola per parola; dei corsi «per adesso lascia solo il corso Power Series»; «da gennaio» */
/* 23/12 Gab: «Questi sono i nomi da mettere in assistenza spirituale su espandi»: Bhaktya Labhya das, Devaki Rupa DD, Akarsini Radhika DD (nomi spirituali, dell'USCI) */
var EXR_USCI=[["L'USCI","Comunità Hare Krishna","L’USCI, sostiene la Comunità Hare Krishna in Italia, proponendo percorsi di spiritualità e Bhakti Yoga, online e in presenza",""],
 ["Da gennaio","Power Series","Il punto di partenza ideale. Serie di incontri dedicati ad accrescere la consapevolezza delle forze (power) che ci circondano, con l'obiettivo di imparare ad utilizzarle per favorire la nostra crescita personale.","Gratuito","Argomenti trattati: la natura, le abitudini, l’associazione, la meditazione, la mente, la conoscenza, la fede, la pazienza, la preghiera, il prasada.","usci_power_series"]];
/* 21/12 00:10 · Gab: «Togli la visibilità del costo praticantato da espandi / Domani definiamo bene i costi».
   Sospeso solo il costo del Praticantato in ESPANDI: per rimetterlo basta true (Piani e pagina Praticantato non cambiano). */
var EXR_PRAT_COSTO=false;
function exrRighe(usci,oper){
  var pren=function(){pagApri("praticantato.html?prenota=1");},emp=function(){vai("emporio");},ass=function(){vai("assistenza");};
  return [
  {el:"etere",su:"Inizia",t:"Praticantato Antaḥkaraṇa",so:"Cosa accade in un'ora",s:[
   {d:"ascolto",n:"1",t:"L'ascolto"},
   {d:"centro",n:"2",t:"L'accompagnamento nella focalizzazione, nella centratura"},
   {d:"testi",n:"3",t:"La proposta di testi introspettivi e sacri"},
   {d:"insieme",n:"4",t:"La possibilità di fare le pratiche o assieme o online"},
   {i:"cal",n:EXR_PRAT_COSTO?"Costo":"Quando",t:"Una lezione di un'ora",x:"Dal lunedì al venerdì, dalle 18 alle 19 oppure dalle 19 alle 20 · Da soli o in gruppo",c:EXR_PRAT_COSTO?"20 €":"",b:"Prenota una lezione",f:pren}]},
  {el:"terra",su:"Produzioni evolutive",t:"Il cofanetto degli strumenti di coscienza",so:"e i prodotti extra",s:[
   {i:"scatola",n:"Cofanetto",t:"Cofanetto degli strumenti di coscienza",x:"Con il dispositivo acqua Kangen",b:"Emporio",f:emp},
   {i:"goccia",n:"Prodotto extra",t:"Miele",b:"Emporio",f:emp},
   {i:"goccia",n:"Nel cofanetto",t:"Acqua ionizzata Kangen",x:"Il dispositivo acqua Kangen",b:"Emporio",f:emp},
   {i:"stella",n:"Prodotto extra",t:"Candele e bracciali con cristalli",b:"Emporio",f:emp},
   {i:"libro",n:"Prodotto extra",t:"Libri evolutivi",b:"Emporio",f:emp},
   {i:"goccia",n:"Prodotto extra",t:"Argento colloidale",b:"Emporio",f:emp},
   {i:"germoglio",n:"Prodotto extra",t:"Kit per iniziare col micro green",x:"Semi e terra",b:"Emporio",f:emp}]},
  {el:"acqua",su:"Assistenza spirituale",t:"Con l'USCI",so:"Bhaktya Labhya das · Devaki Rupa DD · Akarsini Radhika DD",s:usci},
  {el:"fuoco",su:"Assistenza comunitaria integrata",t:"Percorsi e trattamenti",so:"Con gli operatori provenienti dai Vicinati Felicitas",s:[
   {i:"cuore",n:"Per cominciare",t:"Primo ascolto",x:"20-30 minuti, con un Felicitatore",c:"Gratis",b:"Chiedi",f:ass},
   {i:"mani",n:"Seduta",t:"Una seduta di un'ora",x:"Uguale per tutti gli operatori, dal vivo o al telefono · Percorsi a pacchetto dopo la prima seduta",c:"80 €",b:"Chiedi",f:ass},
   {i:"stella",n:"Percorso",t:"Le 13 notti sante",x:"Esperienza mensile in Romagna",chi:"Monica Rav",b:"Scopri",f:function(){pagApri("../notti-sante/");}},
   {i:"cerchio",n:"Trattamento",t:"Mappa natale astrologica",chi:"Laura Torri",b:"Chiedi",f:ass}].concat(oper)},
  {el:"aria",su:"Mettiti al servizio",t:"Karma Yoga",so:"Il tuo servizio alla comunità",s:[
   {i:"mani",n:"Cos'è",t:"Karma Yoga",x:"L'azione disinteressata, messa a disposizione per la comunità, attività che ripulisce dalle azioni del passato, ponendoti in un senso di servizio."},
   {i:"casa",n:"Ricevi",t:"Ospitalità",x:"In comunità spirituali, rurali e contadine"},
   {i:"stella",n:"Ricevi",t:"Formazione",x:"Percorso del praticantato compreso"},
   {i:"germoglio",n:"Dai",t:"Servizio",x:"Con il gestionale e nei Vicinati del Cibo"},
   {i:"cuore",n:"Inizia",t:"Dai il tuo tempo alla comunità",x:"Ricevi ospitalità, formazione e una rete di persone.",b:"Mettiti al servizio col Karma Yoga",f:function(){if(typeof comeFunzionaPrat==="function")comeFunzionaPrat();}}]}];
}
function exrSlide(s,ri,si){
  var vis=s.d?'<div class="exr-sc">'+EXR_3D[s.d]+'</div>':'<div class="exr-ico"><svg viewBox="0 0 60 60" aria-hidden="true">'+EXR_IC[s.i||"stella"]+'</svg></div>';
  return '<article class="exr-sl'+(s.d?' tre':'')+(s.lungo?' apre':'')+'" data-r="'+ri+'" data-s="'+si+'">'+vis+'<div class="exr-tx"><small>'+esc(s.n||"")+'</small><b>'+esc(s.t)+'</b>'+
    (s.x?'<p>'+esc(s.x)+'</p>':'')+(s.chi?'<span class="exr-chi">'+esc(s.chi)+'</span>':'')+
    ((s.c||s.b||s.lungo)?'<div class="exr-pie">'+(s.c?'<span class="exr-co">'+esc(s.c)+'</span>':'')+
      (s.b?'<button type="button" class="exr-tb">'+esc(s.b)+'</button>':s.lungo?'<button type="button" class="exr-tb">Leggi</button>':'')+'</div>':'')+'</div></article>';
}
/* dal Cervello: le card di una voce (prima riga = titolo) */
function exrVoce(titolo){
  return db.from("cervello_capitoli").select("id").eq("titolo",titolo).limit(1).then(function(q){
    var v=q&&!q.error&&q.data&&q.data[0];if(!v)return [];
    return db.from("cervello_righe").select("testo,scritta_il").eq("capitolo_id",v.id).order("scritta_il").then(function(r){
      return (r&&!r.error&&r.data||[]).map(function(g){var t=String(g.testo||"").trim(),k=t.indexOf("\n");
        return {t:(k<0?t:t.slice(0,k)).trim(),x:(k<0?"":t.slice(k+1)).trim()};}).filter(function(g){return g.t;});});
  }).catch(function(){return [];});
}
var exrDati=null;
function vEspandiRighe(){
  var c=$("#corpo");abxChiudi();
  var usci=EXR_USCI.map(function(u,i){var o={i:i?"germoglio":"loto",n:u[0],t:u[1],x:u[2],c:u[3]};if(u[4]){o.lungo=u[2]+"\n\n"+u[4];o.b="Argomenti";}if(u[5]){o.corso=u[5];o.b="Prenota";o.f=function(){exrPrenota(o);};}return o;});
  var oggi=new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Rome"}),ciclo=oggi>="2026-12-09"&&oggi<"2027-01-07";
  var R=exrRighe(usci,[]),lv=exrLiv();exrDati=R;
  c.innerHTML='<div class="abx exx exr">'+
    '<div class="abx-testa"><div><span class="abx-sopra">Espandi il modo in cui vivi</span><h1>KARMA YOGA</h1></div>'+
      '<button type="button" class="abx-cond" id="exx-cond">Condividi</button></div>'+
    (ciclo?'<div class="exr-ci"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="26" fill="#f3dca6" opacity=".18"/><path d="M48 16a26 26 0 1 0 0 48a20 20 0 0 1 0-48z" fill="#f3dca6"/></svg><div><small>Ciclo lunare di adesso</small><h2>Solstizio d\'inverno</h2><p>dal 9 dicembre al 7 gennaio</p></div></div>':'')+
    exrPasso(lv)+
    (lv>=2?    (io.id?'<div class="abx-v exx-bl" style="--k:var(--fm-fuoco)"><div class="exx-righe"><button type="button" class="exx-r" id="exx-mie" style="--k:var(--fm-fuoco)"><i></i><b>Le mie richieste</b><span aria-hidden="true">›</span></button></div></div>'+
      '<div class="abx-v exx-bl" id="exx-team" style="--k:var(--fm-aria)"><h2>Team</h2><div class="exx-righe" id="exx-tm"><p class="nota">Un momento…</p></div></div>'+
      '<div class="abx-az"><button type="button" id="exx-pub"><i aria-hidden="true">✎</i>Pubblica</button></div>':'')+'<p class="exr-vt">La vetrina</p>':'')+
    '<div id="exr-righe" class="'+(lv>=2?'exr-pic':'')+'">'+exrHtml(R)+'</div>'+
    (lv<2?    (io.id?'<div class="abx-v exx-bl" style="--k:var(--fm-fuoco)"><div class="exx-righe"><button type="button" class="exx-r" id="exx-mie" style="--k:var(--fm-fuoco)"><i></i><b>Le mie richieste</b><span aria-hidden="true">›</span></button></div></div>'+
      '<div class="abx-v exx-bl" id="exx-team" style="--k:var(--fm-aria)"><h2>Team</h2><div class="exx-righe" id="exx-tm"><p class="nota">Un momento…</p></div></div>'+
      '<div class="abx-az"><button type="button" id="exx-pub"><i aria-hidden="true">✎</i>Pubblica</button></div>':''):'')+
    exrDopo(lv)+
    '<div class="exr-sot"><small>Come si cammina</small><p>Un ciclo lunare, da una Luna Nuova all\'altra, è un passo. Il ciclo è lo stesso per tutta la comunità: chi arriva entra in quello di adesso.</p></div>'+
    '<div class="exr-fondo"><button type="button" class="exr-man" id="exr-man" hidden>Manuale ›</button>'+scTasto("exx-scarica")+'</div>'+
    '</div>';
  exrLega();exrPassoLega(lv);
  $("#exx-cond").onclick=function(){var u="https://app.felicitasmundi.com/pagine/espandi.html";
    if(navigator.share){navigator.share({title:"ESPANDI · FelicitasMundi",url:u}).catch(function(){});return;}
    if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){var b=$("#exx-cond");if(b){b.textContent="Copiato";setTimeout(function(){if($("#exx-cond"))$("#exx-cond").textContent="Condividi";},1500);}});};
  if($("#exx-mie"))$("#exx-mie").onclick=function(){abxFoglio("Le mie richieste",'<div id="ass-mie"><p class="nota">Un momento…</p></div>',"fuoco");assMie();};
  if($("#exx-pub"))$("#exx-pub").onclick=function(){M.tipo="";M.fatto=null;M.msg="";vai("megafono");};
  if(io.id)exxTeam();
  /* prima il contenuto: il Cervello arriva dopo e sostituisce solo le slide che cambiano */
  if(db)Promise.all([Promise.resolve([]),exrVoce("Operatori")]).then(function(v){
    if(vista!=="azione"||!$("#exr-righe"))return;
    var u=[],o=v[1];
    var usci2=u.length?u.map(function(g,i){var pp=g.x.split(/\n\n+/),corpo=(pp[0]&&pp[0].length<40&&pp[1])?pp[1]:pp[0];
      var nome=g.t.replace(/^.*USCI:\s*/,"").replace(/^Cos'è l'USCI e come sono gli incontri$/,"Come sono gli incontri");
      return {i:["loto","cal","libro","germoglio","loto","cerchio","stella"][i%7],n:/^Cos/.test(g.t)?"L'USCI":/percorsi dell/i.test(g.t)?"I percorsi":"Corso",t:nome,x:corpo,c:/^Cos|percorsi dell/i.test(g.t)?"Gratuiti":"Gratuito",chi:"USCI · ISKCON Italia",lungo:g.x};}):usci;
    var op=o.map(function(g){var p=g.x.split(/\n+/);return {i:"cuore",n:"Operatore",t:g.t,x:p[0]||"",lungo:g.x.length>(p[0]||"").length?g.x:"",b:"Chiedi",f:function(){vai("assistenza");}};});
    if(!u.length&&!op.length)return;
    var R2=exrRighe(usci2,op);exrDati=R2;$("#exr-righe").innerHTML=exrHtml(R2);exrLega();});
  /* 20/12: il manuale d'uso è pubblico e ha la sua pagina (38l-manuale.js): il tasto lo vedono tutti */
  if($("#exr-man")){$("#exr-man").hidden=false;$("#exr-man").onclick=function(){vai("manuale");};}
  var q=null;try{q=new URLSearchParams(location.search);}catch(er){}
  var qp=q&&q.get("porta"),qr=q&&+q.get("riga");
  if(qp&&EP_NOME[qp]){exxPorta(qp);if(qr&&io.id)epVai(qp,qr);try{history.replaceState(history.state,"",location.pathname+"?v=azione");}catch(er){}}
}
/* ═══ ESPANDI PER LIVELLO · thread «Provare l'esperienza per tipo di utente» · 20/12/2026 ═══
   Gab 20/12 17:55: «il modo in cui io vedo oggi espandi è piu adatto a chi entra come ospite che per me che sono nel nucleo»;
   18:05 «il tuo prossimo passo karma yoga è il cofanetto»; 18:08 «per il resto ok pubblica» (sulla prova a quattro viste).
   Ospite: il prossimo passo è il Praticantato, in fondo «Il passo dopo · Col Karma Yoga». Karma Yoga: il prossimo passo è il cofanetto.
   Ruolo e nucleo: in cima «Oggi» con ciò che aspetta (gli stessi numeri del Gestionale di Integrator, dove si lavora: 18/12 Gab
   «sposta richieste da seguire su gesionale»), poi i propri strumenti e sotto la vetrina più piccola. Prima il contenuto: i numeri arrivano dopo. */
function exrLiv(){if(!io.id)return 0;if(io.nucleo)return 3;if((io.ruoli||[]).length||io.coordina)return 2;return io.grado&&io.grado!=="ospite"?1:0;}
function exrPasso(lv){
  if(lv>=2)return '<div class="exr-pa" style="--k:var(--fm-oro)"><small>Oggi</small><div id="exr-og"><p class="exr-og0">Un momento…</p></div>'+
    '<button type="button" class="exr-pb" id="exr-pa-b">Apri il Gestionale</button></div>';
  var k=lv===1?["terra","Il tuo prossimo passo","Cofanetto degli strumenti di coscienza","","Emporio"]:
    ["etere","Il tuo prossimo passo","Una lezione di un'ora","Dal lunedì al venerdì, dalle 18 alle 19 oppure dalle 19 alle 20 · Da soli o in gruppo","Prenota una lezione"];
  return '<div class="exr-pa" style="--k:var(--fm-'+k[0]+')"><small>'+k[1]+'</small><b>'+esc(k[2])+'</b>'+(k[3]?'<p>'+esc(k[3])+'</p>':'')+
    '<button type="button" class="exr-pb" id="exr-pa-b">'+esc(k[4])+'</button></div>';
}
function exrDopo(lv){
  var d=lv===0?["aria","Col Karma Yoga",["Ospitalità · In comunità spirituali, rurali e contadine","Formazione · Percorso del praticantato compreso","Servizio · Con il gestionale e nei Vicinati del Cibo","Proponi un prodotto nell'Emporio"],"Il Karma Yoga lo attiva il nucleo, a chi dà un aiuto reale."]:
    lv===1?["fuoco","Con un ruolo",["Pubblichi senza aspettare la conferma","Confermi le proposte del tuo team","Scrivi nel Cervello","Vai in diretta"],"I ruoli li conferma Gab."]:null;
  if(!d)return "";
  return '<div class="exr-do" style="--k:var(--fm-'+d[0]+')"><small>Il passo dopo</small><h2>'+esc(d[1])+'</h2>'+
    d[2].map(function(x){return '<p class="exr-dl"><i></i>'+esc(x)+'</p>';}).join("")+'<p class="exr-dn">'+esc(d[3])+'</p></div>';
}
function exrPassoLega(lv){
  var b=$("#exr-pa-b");if(!b)return;
  if(lv===0){b.onclick=function(){pagApri("praticantato.html?prenota=1");};return;}
  if(lv===1){b.onclick=function(){vai("emporio");};return;}
  b.onclick=function(){INT.spazio="ge";INT.area=null;try{localStorage.setItem("fm-int-spazio","ge");}catch(e){}vai("integrator");};
  if(!db)return;
  var ok=function(r){return (r&&!r.error&&r.data)||[];},no=function(){return [];},righe=[];
  var p=[Promise.all([db.rpc("fm_prodotti_proposte").then(ok,no),db.rpc("fm_ingressi_da_confermare").then(ok,no)]).then(function(x){var n=x[0].length+x[1].length;if(n)righe.push([n,n===1?"da confermare":"da confermare"]);}),
    Promise.all([db.rpc("fm_team_mutuo_aiuto"),leggiTeam()]).then(function(v){var tid=v[0]&&!v[0].error&&v[0].data,l=v[1]||[];
      if(!tid||!(io.nucleo||l.some(function(t){return t.team_id===tid;})))return;
      return db.rpc("fm_assistenza_coda").then(function(r){var n=ok(r).filter(function(x){return !x.seguita_da&&!x.letta;}).length;if(n)righe.unshift([n,n===1?"richiesta da seguire":"richieste da seguire"]);});}).catch(function(){})];
  if(lv===3)p.push(db.from("cervello_proposte").select("id",{count:"exact",head:true}).eq("stato","in_attesa").is("squadra_id",null).then(function(r){var n=(r&&!r.error&&r.count)||0;if(n)righe.push([n,n===1?"voce dell'indice da guardare":"voci dell'indice da guardare"]);},function(){}));
  Promise.all(p).then(function(){var o=$("#exr-og");if(!o||vista!=="azione")return;
    o.innerHTML=righe.length?righe.map(function(x){return '<p class="exr-og1"><b>'+x[0]+'</b>'+esc(x[1])+'</p>';}).join(""):'<p class="exr-og0">Niente in attesa.</p>';});
}
function exrHtml(R){
  return R.map(function(r,ri){return '<section class="exr-rg" style="--k:var(--fm-'+r.el+')"><div class="exr-rt"><small>'+esc(r.su)+'</small><h2>'+esc(r.t)+'</h2><p>'+esc(r.so)+'</p></div>'+
    '<div class="exr-car" tabindex="0" aria-label="'+esc(r.t)+'">'+r.s.map(function(s,si){return exrSlide(s,ri,si);}).join("")+'</div>'+
    '<div class="exr-pt">'+r.s.map(function(s,j){return '<button type="button" aria-label="'+(j+1)+'"'+(j?'':' class="on"')+'></button>';}).join("")+'</div></section>';}).join("");
}
/* 22/12 Gab: «la prenotazione manda una mail alla responsabile che collegherò appena si registra» (SQL 442: fm_prenota_corso; finché non è collegata la mail va a Gab) */
function exrPrenota(s){
  abxFoglio(s.t,'<p class="exr-lungo">'+esc(s.lungo||s.x||"").replace(/\n/g,"<br>")+'</p><div class="exr-pre" id="exr-pre">'+
    (io.id?'<button type="button" class="abx-oro" id="exr-pren">Prenota</button><p class="exr-pn">Il tuo nome e i tuoi contatti arrivano alla responsabile del corso.</p>':
      '<a class="abx-oro" href="'+ENTRA+'">Entra per prenotare</a>')+'</div>',"acqua");
  if(!io.id||!db)return;
  var B=$("#exr-pren"),F=function(t){var d=$("#exr-pre");if(d)d.innerHTML='<p class="exr-ok">'+esc(t)+'</p>';};
  db.rpc("fm_mio_corso",{p_corso:s.corso}).then(function(r){if(r&&!r.error&&r.data===true)F("Prenotazione già mandata");}).catch(function(){});
  B.onclick=function(){B.disabled=true;
    db.rpc("fm_prenota_corso",{p_corso:s.corso}).then(function(r){var v=r&&!r.error&&r.data;
      if(v==="ok")F("Prenotazione mandata");else if(v==="gia")F("Prenotazione già mandata");
      else{B.disabled=false;var n=$("#exr-pre .exr-pn");if(n)n.textContent="Prenotazione non riuscita. Riprova tra poco.";}
    }).catch(function(){B.disabled=false;});};
}
function exrLega(){
  document.querySelectorAll(".exr-rg").forEach(function(r){var C=r.querySelector(".exr-car"),P=[].slice.call(r.querySelectorAll(".exr-pt button"));
    var W=function(){var s=C.querySelector(".exr-sl");return s?s.offsetWidth+12:1;};
    C.addEventListener("scroll",function(){var i=C.scrollLeft+C.clientWidth>=C.scrollWidth-4?P.length-1:Math.min(P.length-1,Math.round(C.scrollLeft/W()));
      P.forEach(function(p,j){p.classList.toggle("on",j===i);});},{passive:true});
    P.forEach(function(p,j){p.onclick=function(){C.scrollTo({left:j*W(),behavior:"smooth"});};});
    C.addEventListener("keydown",function(ev){if(ev.key==="ArrowRight")C.scrollBy({left:W(),behavior:"smooth"});if(ev.key==="ArrowLeft")C.scrollBy({left:-W(),behavior:"smooth"});});});
  document.querySelectorAll(".exr-sl .exr-tb").forEach(function(b){b.onclick=function(ev){ev.stopPropagation();var a=b.closest(".exr-sl"),s=exrDati[+a.dataset.r].s[+a.dataset.s];
    if(s.f){s.f();return;}if(s.lungo)abxFoglio(s.t,'<p class="exr-lungo">'+esc(s.lungo).replace(/\n/g,"<br>")+'</p>',exrDati[+a.dataset.r].el);};});
}
document.head.insertAdjacentHTML("beforeend","<style>"+
".exr h1{font:600 46px/1 'Cormorant Garamond',serif}"+
".exr-ci{display:flex;align-items:center;gap:14px;border-radius:26px;border:1px solid rgba(212,175,106,.45);padding:16px 18px;background:radial-gradient(110% 90% at 100% 0%,rgba(176,138,224,.4),transparent 70%),linear-gradient(170deg,rgba(255,255,255,.10),rgba(10,20,48,.85))}"+
".exr-ci svg{width:54px;height:54px;flex:none}.exr-ci small,.exr-rt small,.exr-tx small,.exr-sot small{display:block;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#f3dca6}"+
".exr-ci h2{font:600 30px/1.05 'Cormorant Garamond',serif;margin:2px 0 0;color:#F5F0E6}.exr-ci p{margin:2px 0 0;color:rgba(245,240,230,.72);font-size:16px}"+
".exr-rg{margin-top:18px}.exr-rt small{color:var(--k)}.exr-rt h2{font:600 30px/1.05 'Cormorant Garamond',serif;margin:2px 0 0;color:#F5F0E6}.exr-rt p{margin:2px 0 8px;color:rgba(245,240,230,.72);font-size:16px}"+
".exr-car{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin:0 -16px;padding:4px 16px 8px;scroll-padding:0 16px;outline:0}.exr-car::-webkit-scrollbar{display:none}"+
".exr-sl{position:relative;flex:0 0 80%;max-width:360px;min-height:340px;scroll-snap-align:start;border-radius:28px;border:1px solid rgba(255,255,255,.13);overflow:hidden;display:flex;flex-direction:column;color:#F5F0E6;"+
"background:radial-gradient(120% 60% at 80% 0%,color-mix(in srgb,var(--k) 75%,transparent),transparent 72%),linear-gradient(170deg,rgba(255,255,255,.10),rgba(10,20,48,.92));box-shadow:0 20px 44px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.12)}"+
".exr{container-type:inline-size}@container (min-width:700px){.exr-sl{flex-basis:44%}}@container (min-width:1100px){.exr-sl{flex-basis:31%}}"+
".exr-ico{height:110px;display:grid;place-items:center}.exr-ico svg{width:62px;height:62px;fill:none;stroke:#fff;stroke-width:2.2;stroke-linejoin:round;stroke-linecap:round;filter:drop-shadow(0 0 12px var(--k))}"+
".exr-tx{padding:4px 20px 18px;display:flex;flex-direction:column;flex:1}.exr-tx b{font:600 28px/1.08 'Cormorant Garamond',serif;margin:2px 0 6px}"+
".exr-tx p{margin:0;font-size:17px;line-height:1.45;display:-webkit-box;-webkit-line-clamp:7;-webkit-box-orient:vertical;overflow:hidden}.exr-chi{margin-top:10px;font-size:16px;color:#f3dca6}"+
".exr-pie{margin-top:auto;padding-top:14px;display:flex;flex-wrap:wrap;align-items:center;gap:10px}.exr-co{white-space:nowrap;font:600 26px 'Cormorant Garamond',serif;color:#f3dca6}"+
".exr .exr-tb{margin-left:auto;flex:0 1 auto;max-width:100%;min-height:44px;padding:0 16px;border-radius:99px;border:0;background:linear-gradient(#f3dca6,#D4AF6A);color:#0a1430;font-weight:600;font-size:16px}"+
".exr-pt{display:flex;justify-content:center;gap:4px}.exr-pt button{width:20px;height:24px;border:0;background:none;padding:0;display:grid;place-items:center}"+
".exr-pt button::after{content:'';width:8px;height:8px;border-radius:99px;background:rgba(245,240,230,.3);transition:.3s}.exr-pt button.on{width:30px}.exr-pt button.on::after{width:22px;background:var(--k)}"+
".exr-sot{margin-top:18px;border-radius:22px;border:1px solid rgba(255,255,255,.13);background:rgba(255,255,255,.055);padding:16px 18px}.exr-sot p{margin:4px 0 0;font-size:17px}"+
".exr-fondo{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:16px}.exr-man{min-height:48px;padding:0 22px;border-radius:16px;border:1px solid rgba(212,175,106,.5);background:rgba(255,255,255,.055);color:#f3dca6;font-size:17px}"+
".exr-lungo{font-size:18px;line-height:1.55}"+
".exr-pre{margin-top:22px;display:flex;flex-direction:column;align-items:flex-start;gap:10px}.exr-pre .abx-oro{display:inline-flex;align-items:center;text-decoration:none}.exr-pn{font-size:16px;opacity:.8;margin:0}.exr-ok{font-size:19px;color:#f3dca6;margin:0}"+
".exr-sc{height:160px;display:grid;place-items:center;perspective:600px}.exr-sc i{position:absolute;display:block}"+
".exr-pi,.exr-gi,.exr-lb,.exr-or{position:relative;width:120px;height:120px;transform-style:preserve-3d}"+
".exr-sf{inset:35px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,var(--k) 45%,#1a2148);box-shadow:0 0 30px var(--k)}"+
".exr-ond{inset:0;border-radius:50%;border:2px solid var(--k);transform:rotateX(68deg) scale(.3);opacity:0;animation:exrOnd 3.6s ease-out infinite}.exr-ond.o2{animation-delay:1.2s}.exr-ond.o3{animation-delay:2.4s}"+
"@keyframes exrOnd{0%{transform:rotateX(68deg) scale(.3);opacity:.9}100%{transform:rotateX(68deg) scale(1.5);opacity:0}}"+
".exr-gi{animation:exrGir 14s linear infinite}.exr-an{inset:0;border-radius:50%;border:2px solid var(--k);box-shadow:0 0 12px var(--k)}"+
".exr-an.g1{animation:exrA1 6s ease-in-out infinite}.exr-an.g2{inset:12px;animation:exrA2 6s ease-in-out infinite}.exr-an.g3{inset:24px;animation:exrA3 6s ease-in-out infinite}"+
".exr-gi .exr-nu{inset:52px;border-radius:50%;background:#fff;box-shadow:0 0 22px #fff,0 0 40px var(--k);animation:exrBat 6s ease-in-out infinite}"+
"@keyframes exrGir{to{transform:rotateY(360deg)}}@keyframes exrA1{0%,100%{transform:rotateX(70deg)}50%{transform:rotateX(0)}}@keyframes exrA2{0%,100%{transform:rotateY(70deg)}50%{transform:rotateY(0)}}"+
"@keyframes exrA3{0%,100%{transform:rotateX(-60deg) rotateY(40deg)}50%{transform:none}}@keyframes exrBat{0%,100%{transform:scale(.6);opacity:.6}50%{transform:scale(1.2);opacity:1}}"+
".exr-lb{width:150px;height:96px;transform:rotateX(50deg) rotateZ(-8deg)}"+
".exr-cop{left:0;top:0;width:75px;height:96px;border-radius:6px 0 0 6px;background:linear-gradient(90deg,#3a2a14,var(--k));box-shadow:0 10px 24px rgba(0,0,0,.5)}.exr-cop.dx{left:75px;border-radius:0 6px 6px 0;background:linear-gradient(90deg,var(--k),#3a2a14)}"+
".exr-pg{left:75px;top:4px;width:70px;height:88px;border-radius:0 4px 4px 0;background:linear-gradient(90deg,#d9cfb8,#f5f0e6);transform-origin:0 50%;animation:exrPag 4.5s ease-in-out infinite}"+
".exr-pg::after{content:'';position:absolute;left:10px;right:10px;top:16px;height:40px;background:repeating-linear-gradient(#0000 0 6px,rgba(26,33,72,.25) 6px 7px)}.exr-pg.p2{animation-delay:1.5s}.exr-pg.p3{animation-delay:3s}"+
"@keyframes exrPag{0%,15%{transform:rotateY(0)}55%,100%{transform:rotateY(-178deg)}}"+
".exr-or{width:160px}.exr-or .exr-nu{left:68px;top:48px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 0 22px #fff,0 0 40px var(--k);animation:exrBat 6s ease-in-out infinite}"+
".exr-ox{position:absolute;left:72px;top:52px;animation:exrOx 6s ease-in-out infinite alternate;animation-delay:var(--d)}.exr-oy{display:block;animation:exrOy 6s ease-in-out infinite alternate;animation-delay:calc(var(--d) - 3s)}"+
".exr-pe{position:relative!important;width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,var(--k));box-shadow:0 0 12px var(--k)}"+
"@keyframes exrOx{from{transform:translateX(-66px)}to{transform:translateX(66px)}}@keyframes exrOy{from{transform:translateY(-22px) scale(.7);opacity:.6}to{transform:translateY(22px) scale(1.25);opacity:1}}"+
".exr-sch{left:58px;top:-6px;width:44px;height:30px;border-radius:5px;border:2px solid #f3dca6;background:rgba(111,168,214,.25);box-shadow:0 0 14px #f3dca6;animation:exrBat 6s ease-in-out infinite}"+
".exr-pa,.exr-do{position:relative;overflow:hidden;margin-top:16px;border-radius:26px;border:1px solid color-mix(in srgb,var(--k) 55%,transparent);padding:20px;display:flex;flex-direction:column;gap:8px;background:linear-gradient(160deg,rgba(255,255,255,.11),rgba(255,255,255,.04));box-shadow:0 24px 50px rgba(0,0,0,.35)}"+
".exr-pa::before{content:'';position:absolute;width:220px;height:220px;border-radius:50%;right:-70px;top:-90px;background:var(--k);filter:blur(50px);opacity:.45;pointer-events:none}"+
".exr-pa small,.exr-do small{position:relative;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:var(--k)}.exr-pa b{position:relative;font:600 32px/1.05 'Cormorant Garamond',serif}"+
".exr-pa p{position:relative;margin:0;color:rgba(245,240,230,.72);font-size:17px}.exr .exr-pb{position:relative;align-self:flex-start;min-height:50px;padding:0 22px;border-radius:16px;border:0;background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430;font-weight:600;font-size:17px}"+
".exr-og1{display:flex;align-items:baseline;gap:10px;font-size:18px;color:#F5F0E6!important}.exr-og1 b{font:600 34px/1 'Cormorant Garamond',serif;color:var(--k)}"+
".exr-do{border-style:dashed}.exr-do h2{font:600 28px/1.1 'Cormorant Garamond',serif;margin:0;color:#F5F0E6}.exr-dl{display:flex;gap:10px;align-items:baseline;margin:0;font-size:17px}"+
".exr-dl i{flex:none;width:9px;height:9px;border-radius:50%;background:var(--k);box-shadow:0 0 10px var(--k);transform:translateY(-2px)}.exr-dn{margin:4px 0 0;color:rgba(245,240,230,.72);font-size:16px}"+
".exr-vt{margin:22px 4px -6px;font-size:13px;letter-spacing:.16em;text-transform:uppercase;color:#f3dca6}"+
".exr-pic .exr-sl{flex-basis:56%;max-width:250px;min-height:230px}.exr-pic .exr-ico{height:74px}.exr-pic .exr-sc{height:110px;transform:scale(.75)}.exr-pic .exr-tx b{font-size:22px}.exr-pic .exr-tx p{-webkit-line-clamp:3}"+
"@container (min-width:700px){.exr-pic .exr-sl{flex-basis:30%}}@container (min-width:1100px){.exr-pic .exr-sl{flex-basis:22%}}"+
"@media(prefers-reduced-motion:reduce){.exr-sc *{animation:none!important}}"+
"</style>");
