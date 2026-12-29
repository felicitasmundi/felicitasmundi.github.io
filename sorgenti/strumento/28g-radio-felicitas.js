/* Lunario · «Radio Felicitas»: sotto gli articoli, tutte le puntate registrate delle dirette per tutti, raccolte per serie.
   Legge fm_radio_elenco() (SQL 449), che risponde anche a chi non è entrato: una riga per puntata, con il file «puntata-…» da ascoltare.
   Una puntata nuova entra da sola quando la sua registrazione viene caricata. Si ascolta una puntata alla volta; il punto d'ascolto resta sul dispositivo. */
var RF_PRIMA=[/^13 notti sante/i]; /* le serie che stanno davanti alle altre, in quest'ordine */
var rfA=null,rfOra=null,rfFirme={},rfFirmeIl=0;
/* Le puntate che escono insieme al sito: il file sta nella cartella radio/ e si ascolta senza passare dal deposito.
   Se la stessa puntata arriva anche dall'elenco, vale questa. */
/* Interruttore del nome e della sezione «Radio Felicitas»: spento, la sezione in fondo al Lunario e il nome non compaiono;
   le puntate delle serie restano dove sono (riquadro della serie, pagina e link di ogni puntata, voce nel giorno).
   Per rimetterla: true qui e RADIO_ACCESA = True in .github/controlli/radio.py. */
var RF_ACCESA=false;
var RF_SITO=/*RF_SITO*/[
  {"id":"dee710c0-0b2e-4dc2-b6e1-dfc05007f151","titolo":"13 notti sante · notte 1","sottotitolo":"Il Matto · Capricorno","inizio_il":"2026-12-24T08:00:00+00:00","indirizzo":"radio/13-notti-sante-notte-1-2026-12-24.mp3"}
]/*RF_SITO*/;
/* la copertina di una serie, nella pagina della puntata e nell'anteprima del suo link (le altre: il Nexus) */
var RF_COPERTINE=/*RF_COPERTINE*/[["^13 notti sante","documenti/anteprima-66dd4af3-66f5-4f50-8e1c-fc553f16b200.jpg"]]/*RF_COPERTINE*/;
/* chi conduce una serie: il nome compare su ogni sua puntata */
var RF_CONDUCE=[["^13 notti sante","Monica Rav"]];
function rfConduce(serie){var c=RF_CONDUCE.filter(function(x){return new RegExp(x[0],"i").test(serie||"");})[0];return c?c[1]:"";}
function rfDa(p){return p.conduce?'<p class="rf-da">Condotta da '+esc(p.conduce)+'</p>':"";}
function rfCopertina(serie){var c=RF_COPERTINE.filter(function(x){return new RegExp(x[0],"i").test(serie||"");})[0];return c?c[1]:"anteprima-nexus.jpg";}
/* Ogni puntata ha il suo link, come in un podcast: radio/<id>.html porta l'anteprima con la copertina e apre l'app su quella puntata sola. */
var RF_DEEP=null;try{RF_DEEP=new URLSearchParams(location.search).get("puntata");if(!/^[0-9a-f-]{36}$/i.test(RF_DEEP||""))RF_DEEP=null;}catch(e){RF_DEEP=null;}
function rfLink(p){return "https://app.felicitasmundi.com/radio/"+p.id+".html";}
function rfCondividi(p,serie,b){
  var t=(serie?serie+" · ":"")+(p.sopra||p.nome)+(RF_ACCESA?" · Radio Felicitas":""),u=rfLink(p);
  if(navigator.share){navigator.share({title:t,url:u}).catch(function(){});return;}
  if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){b.textContent="Copiato";setTimeout(function(){b.textContent="Condividi";},1500);},function(){});
}
function rfElenco(){
  if(rfElenco.p&&Date.now()-rfElenco.il<3e5)return rfElenco.p;
  rfElenco.il=Date.now();
  var con=function(l){var ho={};RF_SITO.forEach(function(x){ho[x.id]=1;});return RF_SITO.concat(l.filter(function(x){return !ho[x.id];}));};
  var p=rfElenco.p=db.rpc("fm_radio_elenco").then(function(r){if(!r||r.error||!Array.isArray(r.data)){if(rfElenco.p===p)rfElenco.p=null;return con([]);}
    return con(r.data.filter(function(x){return x&&x.id&&x.indirizzo&&String(x.indirizzo).indexOf("dirette/")===0;}));},function(){if(rfElenco.p===p)rfElenco.p=null;return con([]);});
  return p;
}
/* Una puntata può essere in più parti (la sala ne apre una nuova quando si rientra o quando la parte è grande): si ascoltano in fila, come una cosa sola.
   La durata di una parte non ancora aperta si stima dal peso del file (mp3 a 128 kbps = 16.000 byte al secondo); quando si apre vale quella vera. */
function rfParti(x){
  var l=Array.isArray(x.parti)&&x.parti.length?x.parti:[{indirizzo:x.indirizzo,dimensione:x.dimensione}];
  return l.filter(function(y){return y&&y.indirizzo;}).map(function(y){return {indirizzo:String(y.indirizzo),sec:l.length>1&&y.dimensione>0?y.dimensione/8000:0};});
}
function rfMaiuscola(t){t=String(t||"").trim();return t.charAt(0).toUpperCase()+t.slice(1);}
/* «13 notti sante · notte 4» = serie «13 notti sante», puntata «Notte 4»; un titolo senza « · » è una puntata a sé */
function rfSerie(l){
  var per={},ord=[];
  l.forEach(function(x){var pz=String(x.titolo||"").split(" · "),ha=pz.length>1,k=ha?pz[0].trim():"";
    var sot=String(x.sottotitolo||"").split(" · ").map(function(s){return s.trim();}).filter(function(s){return s&&!/^durata \d+:\d\d(:\d\d)?$/.test(s);});
    var p={id:x.id,quando:x.inizio_il,indirizzo:x.indirizzo,parti:rfParti(x),sopra:ha?rfMaiuscola(pz.slice(1).join(" · ")):"",nome:sot[0]||(ha?rfMaiuscola(pz.slice(1).join(" · ")):String(x.titolo||"Puntata")),sotto:sot.slice(1).join(" · "),conduce:rfConduce(k)};
    if(p.nome===p.sopra)p.sopra="";
    if(!per[k]){per[k]={nome:k,puntate:[]};ord.push(per[k]);}per[k].puntate.push(p);});
  var t=function(p){return new Date(p.quando||0).getTime();};
  ord.forEach(function(s){s.puntate.sort(function(a,b){return s.nome?t(a)-t(b):t(b)-t(a);});s.ultima=Math.max.apply(null,s.puntate.map(t));
    s.posto=s.nome?RF_PRIMA.findIndex(function(r){return r.test(s.nome);}):-2;});
  return ord.sort(function(a,b){var pa=a.posto===-2?1e6:a.posto===-1?1e3:a.posto,pb=b.posto===-2?1e6:b.posto===-1?1e3:b.posto;return pa-pb||b.ultima-a.ultima;});
}
function rfTempo(s){s=Math.max(0,Math.floor(s||0));var h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+":"+(m<10?"0":""):"")+m+":"+(x<10?"0":"")+x;}
function rfPosti(){try{return JSON.parse(localStorage.getItem("fm_radio_punto")||"{}")||{};}catch(e){return {};}}
function rfSegna(id,t){try{var p=rfPosti();if(t==null)delete p[id];else p[id]=Math.floor(t);localStorage.setItem("fm_radio_punto",JSON.stringify(p));}catch(e){}}
/* gli indirizzi d'ascolto si chiedono in una volta sola, quando il riquadro sta per entrare nello schermo: così il tocco su «Ascolta» parte subito */
function rfFirma(l){
  var tutti=[];l.forEach(function(p){(p.parti||[{indirizzo:p.indirizzo}]).forEach(function(y){tutti.push(y.indirizzo);});});
  var dep=function(a){return String(a).indexOf("dirette/")===0;};
  if(Date.now()-rfFirmeIl>18e6){rfFirme={};rfFirmeIl=0;}
  tutti.forEach(function(a){if(!dep(a))rfFirme[a]=new URL(a,location.href).href;});
  var da=tutti.filter(dep).filter(function(a){return !rfFirme[a];});
  if(!da.length)return Promise.resolve(rfFirme);
  return db.storage.from("dirette").createSignedUrls(da.map(function(a){return a.slice(8);}),21600).then(function(r){
    ((r&&r.data)||[]).forEach(function(x){if(x&&x.signedUrl&&x.path)rfFirme["dirette/"+x.path]=x.signedUrl;});rfFirmeIl=rfFirmeIl||Date.now();return rfFirme;},function(){return rfFirme;});
}
/* il tempo della puntata intera: le parti prima di quella aperta, più il punto dentro la parte */
function rfPrima(i){var s=0;for(var k=0;k<i;k++)s+=rfOra.parti[k].sec||0;return s;}
function rfT(){return rfOra&&rfA?rfPrima(rfOra.i)+(rfA.currentTime||0):0;}
function rfTot(){if(!rfOra)return 0;var s=0,ok=true;rfOra.parti.forEach(function(y){if(y.sec>0)s+=y.sec;else ok=false;});return ok?s:0;}
function rfApri(i,da,suona){
  var a=rfAudio(),y=rfOra.parti[i],id=rfOra.id;rfOra.i=i;a.src=rfFirme[y.indirizzo];
  a.addEventListener("loadedmetadata",function(){if(!rfOra||rfOra.id!==id||rfOra.i!==i)return;if(isFinite(a.duration)&&a.duration>0){y.sec=a.duration;y.vera=true;if(da>0&&da<a.duration-1)a.currentTime=da;}rfDisegna();},{once:true});
  if(suona)a.play().catch(function(){});
}
/* la durata vera di ogni parte si legge dal file, appena la puntata parte: la barra non dipende da come è stata registrata.
   Fino a quel momento vale una stima dai byte. */
function rfMisura(){
  if(!rfOra||rfOra.parti.length<2)return;var id=rfOra.id;
  rfOra.parti.forEach(function(y,j){if(y.vera||y.misuro||j===rfOra.i||!rfFirme[y.indirizzo])return;y.misuro=true;
    var m=new Audio();m.preload="metadata";
    var fine=function(){y.misuro=false;m.removeAttribute("src");try{m.load();}catch(e){}};
    m.addEventListener("loadedmetadata",function(){if(isFinite(m.duration)&&m.duration>0){y.sec=m.duration;y.vera=true;if(rfOra&&rfOra.id===id)rfDisegna();}fine();},{once:true});
    m.addEventListener("error",fine,{once:true});m.src=rfFirme[y.indirizzo];});
}
function rfVai(T){
  if(!rfOra||!rfA)return;T=Math.max(0,T);
  var i=0,s=0;while(i<rfOra.parti.length-1&&(rfOra.parti[i].sec||0)>0&&T>=s+rfOra.parti[i].sec){s+=rfOra.parti[i].sec;i++;}
  if(i===rfOra.i){rfA.currentTime=Math.min(T-s,isFinite(rfA.duration)?rfA.duration:T-s);rfAvanza();return;}
  var suona=!rfA.paused,vai=function(){rfApri(i,T-s,suona);rfAvanza();};
  if(rfFirme[rfOra.parti[i].indirizzo])vai();else rfFirma([rfOra]).then(function(f){if(rfOra&&f[rfOra.parti[i].indirizzo])vai();});
}
function rfCarte(id){return [].slice.call(document.querySelectorAll('#corpo .rf-sl[data-rf="'+id+'"]'));}
function rfDisegna(){
  document.querySelectorAll("#corpo .rf-sl").forEach(function(c){var mia=rfOra&&c.getAttribute("data-rf")===rfOra.id,su=mia&&rfA&&!rfA.paused;
    c.classList.toggle("on",!!mia);c.classList.toggle("suona",!!su);
    var b=c.querySelector("button.rf-b");if(b){b.setAttribute("aria-pressed",su?"true":"false");b.querySelector("span").textContent=su?"Pausa":"Ascolta";}
    var r=c.querySelector(".rf-riga");if(r)r.hidden=!mia;});
  rfAvanza();
}
function rfAvanza(){
  if(!rfOra||!rfA)return;
  var d=rfTot(),t=rfT();
  rfCarte(rfOra.id).forEach(function(c){var g=c.querySelector(".rf-g"),o=c.querySelector(".rf-o");
    if(g&&!g.matches(":active")){g.max=d||1;g.value=Math.min(t,d||1);g.style.setProperty("--p",(d?t/d*100:0)+"%");}
    if(o)o.textContent=rfTempo(t)+(d?" / "+rfTempo(d):"");});
}
function rfErrore(id,si){rfCarte(id).forEach(function(c){var e=c.querySelector(".rf-err");if(e)e.hidden=!si;});}
/* i comandi d'ascolto di una puntata: gli stessi nel riquadro della radio e nella voce della puntata nella giornata */
var RF_PLAY='<svg class="rf-i1" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg><svg class="rf-i2" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" fill="currentColor"/></svg>';
/* Il video di una puntata: sta in radio/video come <id>.mp4 con la copertina <id>.jpg; l'elenco radio/video.json nasce da solo
   alla pubblicazione. Si chiede dopo che la puntata è in pagina; si vede la copertina, il video si scarica solo al tocco. */
function rfVideo(){
  if(rfVideo.p)return rfVideo.p;
  return rfVideo.p=fetch("radio/video.json",{cache:"no-cache"}).then(function(r){return r.ok?r.json():[];}).then(function(l){var v={};
    (Array.isArray(l)?l:[]).forEach(function(id){if(/^[0-9a-f-]{36}$/i.test(id))v[id]=1;});return v;},function(){rfVideo.p=null;return {};});
}
function rfVideoPosto(id){return '<div class="rf-vid" data-rf-video="'+esc(id)+'" hidden></div>';}
function rfVideoMetti(){
  var posti=[].slice.call(document.querySelectorAll(".rf-vid[data-rf-video]")).filter(function(c){return !c.firstChild;});if(!posti.length)return;
  rfVideo().then(function(v){posti.forEach(function(c){var id=c.getAttribute("data-rf-video");if(!v[id]||c.firstChild||!c.isConnected)return;
    var f="radio/video/"+id;
    /* la copertina è uno sfondo, senza immagine né tasto del sistema sotto il dito: da lì il dito fa scorrere le card e la pagina
       come da qualunque altro punto; solo un tocco fermo fa partire il video */
    c.innerHTML='<div class="rf-vb" role="button" tabindex="0" aria-label="Guarda il video" style="background-image:url('+f+'.jpg)"><span class="rf-vp" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span></div>';
    c.hidden=false;
    /* nel giro di una serie le slide senza video restano raccolte: titolo, giorno e ora vicini */
    var gi=c.closest(".g4-dir-giro");if(gi)gi.classList.add("rf-con-video");
    var via=function(){
      if(rfA&&!rfA.paused)rfA.pause();
      document.querySelectorAll("video.rf-vv").forEach(function(x){x.pause();});
      c.innerHTML='<video class="rf-vv" controls playsinline preload="auto" poster="'+f+'.jpg" src="'+f+'.mp4"></video>';
      var p=c.firstChild.play();if(p&&p.catch)p.catch(function(){});};
    c.firstChild.addEventListener("click",via);
    c.firstChild.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();via();}});});});
}
function rfComandi(p){
  return rfDa(p)+'<button type="button" class="rf-b" aria-pressed="false" aria-label="'+esc((p.sopra?p.sopra+" · ":"")+p.nome)+'">'+RF_PLAY+'<span>Ascolta</span></button>'+
    '<div class="rf-riga" hidden><input type="range" class="rf-g" min="0" max="1" step="1" value="0" aria-label="Punto d\'ascolto"><span class="rf-o">0:00</span></div>'+
    '<p class="rf-err" hidden>Non parte. Tocca di nuovo.</p>';
}
function rfLega(c,p,serie){
  c.querySelector(".rf-b").addEventListener("click",function(){rfTocca(p,serie);});
  var cd=c.querySelector(".rf-c");if(cd)cd.addEventListener("click",function(){rfCondividi(p,serie,cd);});
  var g=c.querySelector(".rf-g");
  g.addEventListener("input",function(){g.style.setProperty("--p",(g.max>0?g.value/g.max*100:0)+"%");});
  g.addEventListener("change",function(){if(rfOra&&rfOra.id===p.id&&rfA)rfVai(+g.value);});
}
function rfAudio(){
  if(rfA)return rfA;
  rfA=new Audio();rfA.preload="none";
  var ultimo=0;
  rfA.addEventListener("timeupdate",function(){
    if(vista!=="giornale"){rfA.pause();return;}
    rfAvanza();var T=rfT();if(rfOra&&Math.abs(T-ultimo)>5){ultimo=T;rfSegna(rfOra.id,T);}});
  ["play","pause","loadedmetadata","durationchange"].forEach(function(e){rfA.addEventListener(e,function(){if(e==="pause"&&rfOra&&!rfA.ended)rfSegna(rfOra.id,rfT());rfDisegna();});});
  /* finita una parte parte la successiva; finita l'ultima la puntata è ascoltata */
  rfA.addEventListener("ended",function(){if(!rfOra)return;
    if(rfOra.i<rfOra.parti.length-1){var n=rfOra.i+1;if(rfFirme[rfOra.parti[n].indirizzo])rfApri(n,0,true);else rfFirma([rfOra]).then(function(f){if(rfOra&&f[rfOra.parti[n].indirizzo])rfApri(n,0,true);});return;}
    rfSegna(rfOra.id,null);rfDisegna();});
  rfA.addEventListener("error",function(){if(!rfOra)return;var id=rfOra.id;delete rfFirme[rfOra.parti[rfOra.i].indirizzo];rfOra=null;rfDisegna();rfErrore(id,true);});
  return rfA;
}
function rfTocca(p,serie){
  var a=rfAudio();rfErrore(p.id,false);
  document.querySelectorAll("video.rf-vv").forEach(function(x){x.pause();});
  if(rfOra&&rfOra.id===p.id){if(a.paused)a.play().catch(function(){});else a.pause();return;}
  var pt=p.parti&&p.parti.length?p.parti:[{indirizzo:p.indirizzo,sec:0}];
  var parti=function(){
    if(rfOra&&!a.ended&&rfT()>5)rfSegna(rfOra.id,rfT());
    rfOra={id:p.id,parti:pt,i:0};
    /* si riprende dal punto lasciato: nella parte giusta, se la puntata ne ha più d'una */
    var da=rfPosti()[p.id]||0,i=0,s=0,tot=rfTot();
    if(da>5&&pt.length>1&&tot&&da<tot-10){while(i<pt.length-1&&da>=s+pt[i].sec){s+=pt[i].sec;i++;}}else if(!(da>5&&pt.length===1))da=0;
    if(rfFirme[pt[i].indirizzo])rfApri(i,da-s,true);else{i=0;rfApri(0,0,true);}
    rfMisura();
    rfDisegna();
    if("mediaSession" in navigator){try{
      navigator.mediaSession.metadata=new MediaMetadata({title:(p.sopra?p.sopra+" · ":"")+p.nome,artist:RF_ACCESA?"Radio Felicitas":"FelicitasMundi",album:serie||"FelicitasMundi",artwork:[{src:"casa/nexus.png",sizes:"256x256",type:"image/png"}]});
      navigator.mediaSession.setActionHandler("play",function(){a.play().catch(function(){});});
      navigator.mediaSession.setActionHandler("pause",function(){a.pause();});
      navigator.mediaSession.setActionHandler("seekbackward",function(){rfVai(rfT()-15);});
      navigator.mediaSession.setActionHandler("seekforward",function(){rfVai(rfT()+30);});
    }catch(e){}}
  };
  if(rfFirme[pt[0].indirizzo])return parti();
  rfFirma([p]).then(function(f){if(f[pt[0].indirizzo])parti();else rfErrore(p.id,true);});
}
/* prima il contenuto: l'elenco delle puntate si chiede solo quando il riquadro sta per entrare nello schermo, mai mentre si apre un articolo */
if(RF_DEEP){
  /* finché la puntata non è pronta la parte centrale resta vuota: niente Lunario prima della puntata (al massimo 10 s) */
  document.documentElement.classList.add("rf-attesa");
  var rfPronto=function(){document.documentElement.classList.remove("rf-attesa");};setTimeout(rfPronto,10000);
  document.addEventListener("click",function(ev){if(RF_DEEP&&ev.target.closest&&ev.target.closest("#nav button"))rfEsci();},true);
  (function(){
    var k,mo,passo=function(){
      var corpo=document.getElementById("corpo");if(!corpo)return;
      if(!RF_DEEP){corpo.classList.remove("rf-solo");clearInterval(k);if(mo)mo.disconnect();return;}
      /* per chi è entrato l'app parte su un'altra parte e passa al Lunario solo dopo aver letto chi è: si aspetta, senza perdere la puntata */
      if(typeof vista!=="undefined"&&vista!=="giornale"){corpo.classList.remove("rf-solo");return;}
      var B=document.getElementById("g4-radio");if(!B)return;
      corpo.classList.add("rf-solo");
      if(!B.querySelector(".rf-pag"))rfMostra();
    };
    k=setInterval(passo,250);
    try{mo=new MutationObserver(passo);var oss=function(){var c=document.getElementById("corpo");if(c)mo.observe(c,{childList:true});else setTimeout(oss,100);};oss();}catch(e){}
  })();
}
function g4Radio(){
  var B=$("#g4-radio");if(!B||!db)return;
  if(g4Radio.oss){g4Radio.oss.disconnect();g4Radio.oss=null;}
  if(RF_DEEP||!("IntersectionObserver" in window)){rfMostra();return;}
  g4Radio.oss=new IntersectionObserver(function(v){if(v.some(function(x){return x.isIntersecting;})){g4Radio.oss.disconnect();g4Radio.oss=null;rfMostra();}},{rootMargin:"900px 0px"});
  g4Radio.oss.observe(B);
}
function rfGiorno(t){var d=new Date(t);return isNaN(d)?"":d.toLocaleDateString("it-IT",{day:"numeric",month:"long",year:d.getFullYear()===new Date().getFullYear()?undefined:"numeric",timeZone:"Europe/Rome"});}
function rfTrova(l,id){var tr=null;rfSerie(l).forEach(function(s){s.puntate.forEach(function(p){if(p.id===id)tr={p:p,s:s};});});return tr;}
/* la pagina di una puntata sola: Condividi in alto, copertina intera, i comandi d'ascolto, e la strada per tutte le altre */
function rfPagina(x){
  var B=$("#g4-radio");if(!B||vista!=="giornale"||!RF_DEEP)return;
  var p=x.p,s=x.s,q=rfGiorno(p.quando),ha=!!(p.parti&&p.parti.length),quando=new Date(p.quando||0).getTime(),oggi=!ha&&quando-Date.now()<18e5&&Date.now()-quando<144e5,gia=B.querySelector('.rf-pag .rf-sl[data-rf="'+p.id+'"]');
  if(!gia){
    /* la puntata di una serie porta alla pagina della serie: lì stanno le altre puntate, la prossima diretta e la prenotazione */
    var se=typeof g4Serie==="function"&&s.nome?g4Serie(s.nome):null,va=se&&se.chiave?'<a class="rf-va" href="strumento.html?v=giornale&serie='+encodeURIComponent(se.chiave)+'">'+esc(s.nome)+' ›</a>':'';
    B.innerHTML='<div class="gz rf-gz"><section class="gz-lastra rf rf-pag" aria-label="'+esc(RF_ACCESA?"Radio Felicitas":(s.nome||p.nome))+'">'+(RF_ACCESA?'<div class="rf-su"><p class="gz-occ"><i></i>Radio Felicitas</p></div>':'')+
      '<article class="rf-sl" data-rf="'+esc(p.id)+'"><button type="button" class="abx-cond rf-c">Condividi</button>'+rfVideoPosto(p.id)+'<img class="rf-cop" src="'+esc(rfCopertina(s.nome))+'" alt="'+esc(s.nome||(RF_ACCESA?"Radio Felicitas":p.nome))+'">'+
      (s.nome?'<h3 class="rf-h">'+esc(s.nome)+'</h3>':'')+(p.sopra?'<p class="rf-k">'+esc(p.sopra)+'</p>':'')+'<h4 class="rf-n">'+esc(p.nome)+'</h4>'+(p.sotto?'<p class="rf-z">'+esc(p.sotto)+'</p>':'')+
      (q?'<p class="rf-q">'+esc(q)+(ha?'':' · ore '+esc(hhmm(p.quando)))+'</p>':'')+
      (ha?rfComandi(p):rfDa(p)+(oggi?'<a class="rf-b rf-entra" href="diretta.html?puntata='+encodeURIComponent(p.id)+'"><span>Entra in diretta ›</span></a>':''))+'</article>'+
      '<div class="rf-giu">'+va+(RF_ACCESA?'<button type="button" class="rf-tutte">Radio Felicitas ›</button>':'')+'</div></section></div>';
    if(ha)rfLega(B.querySelector(".rf-sl"),p,s.nome);else{var cd=B.querySelector(".rf-c");cd.addEventListener("click",function(){rfCondividi(p,s.nome,cd);});}
    var tu=B.querySelector(".rf-tutte");if(tu)tu.addEventListener("click",function(){rfEsci();vGiornale();});
    if(ha)rfFirma([p]);
  }
  rfDisegna();
  if(typeof rfPronto==="function")rfPronto();
  rfVideoMetti();
}
function rfEsci(){
  if(!RF_DEEP)return;RF_DEEP=null;var c=document.getElementById("corpo");if(c)c.classList.remove("rf-solo");if(typeof rfPronto==="function")rfPronto();
  try{history.replaceState(history.state,"",location.pathname+"?v=giornale");}catch(e){}scrollTo(0,0);
}
function rfMostra(){
  if(RF_DEEP){var qui=rfTrova(RF_SITO,RF_DEEP);if(qui){rfPagina(qui);return;}
    var cerco=RF_DEEP;rfElenco().then(function(l){if(RF_DEEP!==cerco)return;var tr=rfTrova(l,cerco);if(tr){rfPagina(tr);return;}
      /* la puntata non ha ancora la registrazione: la pagina dice quando va in onda */
      var no=function(){rfEsci();if(vista==="giornale")vGiornale();};
      db.rpc("fm_radio_scheda",{p_id:cerco}).then(function(r){if(RF_DEEP!==cerco)return;var d=r&&!r.error&&Array.isArray(r.data)?r.data[0]:null;
        if(!d||!d.id){no();return;}d.indirizzo="";d.parti=[];var y=rfTrova([d],cerco);if(y){y.p.parti=[];rfPagina(y);}else no();},no);});return;}
  rfElenco().then(function(l){
    var B=$("#g4-radio");if(vista!=="giornale"||!B)return;
    if(!l.length){B.innerHTML="";rfMostra.serie=[];return;}
    var serie=rfSerie(l),tutte=[],diChi={};
    if(!RF_ACCESA){/* sezione spenta: resta l'ascolto dalla voce del giorno */
      B.innerHTML="";serie.forEach(function(s){s.puntate.forEach(function(p){tutte.push(p);});});rfMostra.serie=serie;rfGiornata();rfDisegna();rfFirma(tutte);return;}
    var giorno=rfGiorno;
    B.innerHTML='<div class="gz rf-gz"><section class="gz-lastra rf" aria-label="Radio Felicitas"><p class="gz-occ"><i></i>Radio Felicitas</p>'+
      serie.map(function(s,n){
        return '<div class="rf-serie">'+(s.nome?'<h3 class="rf-h">'+esc(s.nome)+'</h3>':(serie.length>1?'<h3 class="rf-h">Altre puntate</h3>':''))+
          '<div class="rf-giro" tabindex="0">'+s.puntate.map(function(p){tutte.push(p);diChi[p.id]=s.nome;var q=giorno(p.quando);
            return '<article class="rf-sl" data-rf="'+esc(p.id)+'"><button type="button" class="abx-cond rf-c">Condividi</button>'+(p.sopra?'<p class="rf-k">'+esc(p.sopra)+'</p>':'')+'<h4 class="rf-n">'+esc(p.nome)+'</h4>'+(p.sotto?'<p class="rf-z">'+esc(p.sotto)+'</p>':'')+
              (q?'<p class="rf-q">'+esc(q)+'</p>':'')+
              rfComandi(p)+'</article>';}).join("")+'</div>'+
          (s.puntate.length>1?'<div class="rf-punti" aria-hidden="true">'+s.puntate.map(function(_,i){return '<i'+(i?'':' class="su"')+'></i>';}).join("")+'</div>':'')+'</div>';}).join("")+'</section></div>';
    B.querySelectorAll(".rf-serie").forEach(function(S){var gi=S.querySelector(".rf-giro"),pu=S.querySelectorAll(".rf-punti i");
      if(gi&&pu.length)gi.addEventListener("scroll",function(){var sl=gi.querySelector(".rf-sl");if(!sl)return;
        var n=Math.round(gi.scrollLeft/(sl.offsetWidth+12));pu.forEach(function(x,i){x.classList.toggle("su",i===n);});},{passive:true});});
    B.querySelectorAll(".rf-sl").forEach(function(c){var p=tutte.filter(function(x){return x.id===c.getAttribute("data-rf");})[0];if(p)rfLega(c,p,diChi[p.id]);});
    rfMostra.serie=serie;
    rfGiornata();
    rfDisegna();
    rfFirma(tutte);
  });
}
/* La giornata: la voce della puntata nel suo giorno si ascolta con gli stessi comandi, anche da chi non è entrato.
   Chi è entrato ha già la voce della diretta: al posto dei file della sala prende la puntata. Chi non è entrato la riceve qui. */
function rfGiornata(da,a){
  if(da!=null){rfGiornata.da=da;rfGiornata.a=a;}
  var gc=$("#g-corpo"),serie=rfMostra.serie;if(!gc||!serie||rfGiornata.da==null||vista!=="giornale")return;
  var nuove=[];
  serie.forEach(function(s){s.puntate.forEach(function(p){
    var t=new Date(p.quando||0).getTime(),v=gc.querySelector('[data-rf-voce="'+p.id+'"]');
    if(!v&&t>=rfGiornata.da&&t<rfGiornata.a){nuove.push({p:p,s:s,t:t});return;}
    if(!v||v.querySelector(".rf-sl"))return;
    var m=v.querySelector(".rf-media");if(!m)return;
    m.innerHTML='<div class="rf rf-voce"><div class="rf-sl" data-rf="'+esc(p.id)+'">'+rfComandi(p)+'</div></div>';rfLega(m.querySelector(".rf-sl"),p,s.nome);});});
  if(nuove.length){
    nuove.sort(function(x,y){return x.t-y.t;});
    var h=nuove.map(function(x){var p=x.p,tit=(x.s.nome?x.s.nome+" · ":"")+(p.sopra||p.nome).replace(/^./,function(c){return x.s.nome?c.toLowerCase():c;}),sot=p.sopra?p.nome+(p.sotto?" · "+p.sotto:""):"";
      return '<div class="onda" data-rf-voce="'+esc(p.id)+'"><b>Diretta · ore '+hhmm(p.quando)+'</b><p>'+esc(tit)+'</p>'+(sot?'<span>'+esc(sot)+'</span>':'')+
        '<div class="rf-media"><div class="rf rf-voce"><div class="rf-sl" data-rf="'+esc(p.id)+'">'+rfComandi(p)+'</div></div></div></div>';}).join("");
    var fine=gc.querySelector(".finito");
    if(fine)fine.insertAdjacentHTML("beforebegin",h);
    else gc.innerHTML=h+'<p class="finito">Hai visto tutto per '+(typeof giorno!=="undefined"&&giorno===0?"oggi":"questo giorno")+'.</p>';
    nuove.forEach(function(x){var c=gc.querySelector('[data-rf-voce="'+x.p.id+'"] .rf-sl');if(c)rfLega(c,x.p,x.s.nome);});
  }
  rfDisegna();
}
document.head.insertAdjacentHTML("beforeend","<style>"+
  "html.rf-attesa #corpo{visibility:hidden}#corpo.rf-solo>:not(#g4-radio){display:none!important}"+
  ".rf .rf-c{align-self:flex-end;margin:0 0 4px}.rf-voce .rf-c{display:none}"+
  ".rf-pag .rf-sl{display:flex;flex-direction:column;gap:6px;margin-top:10px}.rf-pag .rf-cop{display:block;width:100%;height:auto;border-radius:14px;margin:6px 0 12px}.rf-pag .rf-h{margin:0}"+
  ".rf-vid{align-self:center;position:relative;width:100%;max-width:250px;aspect-ratio:9/16;margin:2px auto 12px;border-radius:18px;overflow:hidden;background:#0a1430;box-shadow:0 10px 30px rgba(0,0,0,.35)}"+
  ".rf-vid[hidden]{display:none}.rf-vid,.rf-vid *{touch-action:pan-x pan-y}.rf-vid .rf-vb{display:block;width:100%;height:100%;background:#0a1430 center/cover no-repeat;cursor:pointer;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.rf-vid img,.rf-vid video{display:block;width:100%;height:100%;object-fit:cover}"+
  ".rf-vid .rf-vp{position:absolute;left:50%;top:80.5%;transform:translate(-50%,-50%);width:52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430;box-shadow:0 6px 20px rgba(0,0,0,.4)}"+
  ".rf-pag .rf-vid:not([hidden])+.rf-cop{display:none}.g4-dir .rf-vid{max-width:190px;margin:0 auto 8px}.g4-dir .rf-vid .rf-vp{width:40px;height:40px}.g4-dir .rf-vid .rf-vp svg{width:20px;height:20px}.g4-dir .g4-dir-giro.rf-con-video{align-items:flex-start}.g4-dir .rf-con-video .g4-dir-sl .g4-dir-q{margin-top:8px}"+
  ".rf .rf-da{margin:0 0 10px;font:400 18px/1.35 var(--sans);color:var(--inchiostro)}.rf .rf-entra{text-decoration:none}.rf .rf-giu{display:flex;flex-wrap:wrap;gap:12px;margin-top:22px}.rf .rf-va{display:inline-flex;align-items:center;min-height:48px;padding:0 22px;border-radius:99px;background:var(--oro,#D4AF6A);color:#0a1430;font:600 18px var(--sans);text-decoration:none}.rf .rf-tutte{min-height:48px;padding:0 22px;border-radius:99px;border:1px solid rgba(212,175,106,.5);background:transparent;color:var(--oro,#D4AF6A);font:600 18px var(--sans);cursor:pointer}"+
  ".rf-voce .rf-sl{display:block;margin-top:10px}.rf-voce .rf-sl .rf-b{margin-top:0}.onda .rf-voce span{display:inline}.onda .rf-voce .rf-b span{color:inherit!important;font-size:18px}.onda .rf-voce .rf-o{font-size:18px}"+
  ".rf-gz{padding-top:0}.rf .rf-serie+.rf-serie{margin-top:22px}"+
  ".rf .rf-h{margin:6px 0 12px;font:600 30px/1.1 'Cormorant Garamond',Georgia,serif;color:#f3dca6}"+
  ".rf .rf-giro{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -20px;padding:2px 20px 6px;scrollbar-width:none;-webkit-overflow-scrolling:touch}"+
  ".rf .rf-giro::-webkit-scrollbar{display:none}"+
  ".rf-giro .rf-sl{flex:0 0 88%;max-width:340px;scroll-snap-align:center;display:flex;flex-direction:column;gap:6px;padding:16px;border-radius:22px;"+
  "background:linear-gradient(160deg,rgba(255,255,255,.11),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.14);box-shadow:inset 0 1px 0 rgba(255,255,255,.09)}"+
  ".rf-giro .rf-sl.on{border-color:rgb(212,175,106);box-shadow:0 0 22px rgba(212,175,106,.35)}"+
  ".rf .rf-k{margin:0;font:600 12px/1.3 var(--sans);letter-spacing:.1em;text-transform:uppercase;color:rgb(212,175,106)}"+
  ".rf .rf-n{margin:0 0 4px;font:600 31px/1.05 'Cormorant Garamond',Georgia,serif;color:#f3dca6;overflow-wrap:anywhere}"+
  ".rf .rf-z{margin:-2px 0 6px;font:italic 500 21px/1.2 'Cormorant Garamond',Georgia,serif;color:var(--inchiostro);opacity:.9}"+
  ".rf .rf-sl .rf-q{margin:0 0 6px;font:400 18px/1.35 var(--sans);color:var(--inchiostro);opacity:.85}"+
  ".rf .rf-b{margin-top:auto;align-self:flex-start;display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:0 20px 0 14px;border:0;border-radius:99px;cursor:pointer;"+
  "background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430;font:600 18px var(--sans);box-shadow:0 8px 22px rgba(212,175,106,.3)}"+
  ".rf .rf-b svg{width:24px;height:24px;flex:none}.rf .rf-b .rf-i2,.rf .rf-sl.suona .rf-b .rf-i1{display:none}.rf .rf-sl.suona .rf-b .rf-i2{display:block}"+
  ".rf .rf-b:focus-visible,.rf .rf-g:focus-visible{outline:2px solid #f3dca6;outline-offset:3px}"+
  ".rf .rf-riga{display:flex;align-items:center;gap:10px;margin-top:8px}.rf .rf-riga[hidden]{display:none}"+
  ".rf .rf-g{flex:1;min-width:0;height:28px;margin:0;background:none;-webkit-appearance:none;appearance:none;cursor:pointer}"+
  ".rf .rf-g::-webkit-slider-runnable-track{height:6px;border-radius:6px;background:linear-gradient(90deg,#D4AF6A var(--p,0%),rgba(245,240,230,.25) var(--p,0%))}"+
  ".rf .rf-g::-moz-range-track{height:6px;border-radius:6px;background:rgba(245,240,230,.25)}.rf .rf-g::-moz-range-progress{height:6px;border-radius:6px;background:#D4AF6A}"+
  ".rf .rf-g::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;margin-top:-6px;border-radius:50%;background:#f3dca6;border:0;box-shadow:0 0 10px rgba(243,220,166,.6)}"+
  ".rf .rf-g::-moz-range-thumb{width:18px;height:18px;border-radius:50%;background:#f3dca6;border:0}"+
  ".rf .rf-o{flex:none;font:400 15px var(--sans);font-variant-numeric:tabular-nums;color:var(--inchiostro);opacity:.85;white-space:nowrap}"+
  ".rf .rf-err{margin:6px 0 0;font:400 16px/1.3 var(--sans);color:#f0b9a4}"+
  ".rf .rf-punti{display:flex;justify-content:center;gap:6px;margin-top:8px}"+
  ".rf .rf-punti i{width:6px;height:6px;border-radius:50%;background:rgba(245,240,230,.3);transition:background .2s,transform .2s}"+
  ".rf .rf-punti i.su{background:rgb(212,175,106);transform:scale(1.3)}"+
  "@media (min-width:700px){.rf-giro .rf-sl{flex-basis:300px}}"+
  "@media (min-width:1000px) and (hover:hover){.rf .rf-giro{flex-wrap:wrap;overflow:visible;margin:0;padding:2px 0 6px}.rf-giro .rf-sl{flex:1 1 240px;max-width:320px}.rf .rf-punti{display:none}}"+
  "</style>");
