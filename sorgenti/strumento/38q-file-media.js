/* ── INTEGRATOR · scheda «File» · 28/12/2026 ──
   Gab 28/12 (chat progetto): «Stessa cosa per file e media condivisione su integrator» · «Integrator dovrebbe essere il sistema che opera
   sul database nn una cosa staccata». Una schermata sola per ritrovare tutti i file che la persona può vedere:
   · «Nelle voci»: foto, video, audio e PDF caricati dalle righe (tavola integrator_media, deposito «integrator»): si aprono, si condivide la riga, si tolgono;
   · «Archivio»: foto e PDF del deposito privato «archivio-storia» (tavola archivio_foto, SQL 452): li leggono solo nucleo e ruoli, sola lettura;
   · «Puntate»: le puntate pubblicate nel Lunario (fm_radio_elenco), sola lettura: si apre la pagina della puntata. La sala e il suo deposito non si toccano.
   Si carica sempre dentro una voce (intMetti, deposito «integrator»). «Condividi» manda il link alla riga dentro l'app (?v=integrator&riga=…):
   il file lo apre solo chi può vedere la riga. Nessuna SQL nuova: ogni lettura passa dalle regole che ci sono già. */
var FIL={att:{},no:false,q:"",tipo:"",aperta:null,gr:{voci:true},arch:null,pun:null,firme:{}};
var FIL_TIPI=[["","Tutti"],["foto","Foto"],["video","Video"],["audio","Audio"],["pdf","PDF"]];
function filVoce(n){while(n&&n.tipo!=="voce"&&n.tipo!=="parte")n=n.padre_id?INT.nodi[n.padre_id]:null;return n||null;}
function filGiorno(t){if(!t)return "";var d=new Date(t);return isNaN(d)?"":d.toLocaleDateString("it-IT",{day:"numeric",month:"short",year:"numeric",timeZone:"Europe/Rome"}).replace(".","");}
function filRighe(){
  var voci=[],perNome={};
  Object.keys(INT.nodi||{}).forEach(function(k){var n=INT.nodi[k];if(n.tipo==="voce"&&n.stato!=="cestino")perNome[intTitolo(n).trim().toLowerCase()]=n.id;});
  Object.keys(INT.media||{}).forEach(function(k){var n=INT.nodi[k];if(!n||n.stato==="cestino")return;var v=filVoce(n);
    INT.media[k].forEach(function(m){voci.push({k:"m"+m.id,gr:"voci",tipo:m.tipo,nome:m.nome||INT_MSEGNO[m.tipo]||"File",dove:v?intTitolo(v):"",quando:m.creato_il,nodo:n.id,voce:v,m:m});});});
  var arch=(FIL.arch||[]).map(function(a){var t=a.tipo==="application/pdf"?"pdf":"foto",f=String(a.percorso).split("/").pop();
    return {k:"a"+a.id,gr:"arch",tipo:t,nome:a.didascalia||a.card||f,dove:a.voce||"",quando:a.creata_il,anno:a.anno,a:a,nodo:a.voce?perNome[String(a.voce).trim().toLowerCase()]:null};});
  var pun=[];(FIL.pun||[]).forEach(function(s){s.puntate.forEach(function(p){pun.push({k:"p"+p.id,gr:"pun",tipo:"audio",nome:(p.sopra?p.sopra+" · ":"")+p.nome,dove:s.nome||"Puntata",quando:p.quando,p:p,serie:s.nome});});});
  var t=function(x){return new Date(x.quando||0).getTime()||0;},ord=function(l){return l.sort(function(a,b){return t(b)-t(a);});};
  return {voci:ord(voci),arch:ord(arch),pun:ord(pun)};
}
function filTrova(x){if(FIL.tipo&&x.tipo!==FIL.tipo)return false;if(!FIL.q)return true;return (x.nome+" "+x.dove+" "+(x.anno||"")).toLowerCase().indexOf(FIL.q)>=0;}
function filCarica(){
  var no=function(){return [];};
  /* l'archivio c'è solo dopo la SQL 452 e solo per nucleo e ruoli: se non risponde, il gruppo non compare */
  /* ogni gruppo arriva per conto suo e non fa aspettare gli altri (1/1/2027) */
  var a=intScrive()?intEntro(db.from("archivio_foto").select("id,percorso,tipo,didascalia,anno,voce,card,creata_il").order("creata_il",{ascending:false}).range(0,999))
    .then(function(r){return (r&&!r.error&&r.data)||[];},no):Promise.resolve([]);
  var p=typeof rfElenco==="function"?rfElenco().then(function(l){return rfSerie(l);},no):Promise.resolve([]);
  if(FIL.arch===null&&!FIL.att.arch){FIL.att.arch=1;a.then(function(l){FIL.arch=l;FIL.att.arch=0;filArrivato();});}
  if(FIL.pun===null&&!FIL.att.pun){FIL.att.pun=1;intEntro(p).then(null,no).then(function(l){FIL.pun=l;FIL.att.pun=0;filArrivato();});}
  if(!INT.medTutti&&FIL.att.med!==INT.nodi){var mio=FIL.att.med=INT.nodi;FIL.no=false;intMediaTutti().then(null,function(){if(INT.nodi===mio)FIL.no=true;}).then(function(){if(FIL.att.med===mio)FIL.att.med=0;filArrivato();});}
}
function filArrivato(){if(vista==="integrator"&&INT.spazio==="fi"&&$("#fil"))filTab();}
function intFile(){
  var d=$("#int-dentro");if(!d)return;
  if(!INT.nodi||INT.errore){d.innerHTML='<p class="nota">Un momento…</p>';
    intElenco().then(function(){if(vista!=="integrator"||INT.spazio!=="fi")return;d=$("#int-dentro");
      if(INT.errore){d.innerHTML='<p class="abx-t">Non risponde, riprova tra poco.</p><button type="button" class="abx-vuoto" id="fil-riprova">Riprova</button>';$("#fil-riprova").onclick=intFile;return;}
      intFile();});return;}
  var voci=Object.keys(INT.nodi).map(function(k){return INT.nodi[k];}).filter(function(n){return n.tipo==="voce"&&n.stato!=="cestino"&&argPosso(n);})
    .sort(function(a,b){return intTitolo(a).localeCompare(intTitolo(b),"it");});
  d.innerHTML='<div id="fil" class="arg fil"><div class="io-cerca"><input type="search" class="int-cerca" id="fil-q" placeholder="Cerca un file" value="'+esc(FIL.q)+'"></div>'+
    '<div class="fil-tipi" role="group" aria-label="Tipo di file">'+FIL_TIPI.map(function(t){return '<button type="button" data-fil-tipo="'+t[0]+'" aria-pressed="'+(FIL.tipo===t[0])+'">'+t[1]+'</button>';}).join("")+'</div>'+
    (voci.length?'<div class="fil-car"><label for="fil-voce">Carica in</label><select id="fil-voce">'+voci.map(function(n){return '<option value="'+n.id+'">'+esc(intTitolo(n))+'</option>';}).join("")+
      '</select><button type="button" class="tp-b" id="fil-metti">+ Carica un file</button></div>':'')+
    '<div id="fil-tab"></div></div>';
  var q=$("#fil-q");q.oninput=function(){FIL.q=q.value.trim().toLowerCase();filTab();};
  d.querySelectorAll("[data-fil-tipo]").forEach(function(b){b.onclick=function(){FIL.tipo=b.getAttribute("data-fil-tipo");
    d.querySelectorAll("[data-fil-tipo]").forEach(function(x){x.setAttribute("aria-pressed",String(x===b));});filTab();};});
  var me=$("#fil-metti");if(me){var sv=$("#fil-voce");try{var u=sessionStorage.getItem("fm-fil-voce");if(u&&INT.nodi[u])sv.value=u;}catch(e){}
    me.onclick=function(){var n=INT.nodi[sv.value];if(!n)return;try{sessionStorage.setItem("fm-fil-voce",n.id);}catch(e){}
      intMetti(n,me,false,function(){FIL.gr.voci=true;filRifai();});};}
  filCarica();filTab();
}
/* dopo un carico o un file tolto: si rilegge l'albero coi media e si ridisegna la scheda */
function filRifai(){INT.card={};intElenco().then(function(){if(vista==="integrator"&&INT.spazio==="fi")intFile();});}
function filTab(){
  var b=$("#fil-tab");if(!b)return;var su=window.scrollY,R=filRighe();
  var gruppi=[{k:"voci",nome:"Nelle voci",righe:R.voci.filter(filTrova)}];
  if(R.arch.length)gruppi.push({k:"arch",nome:"Archivio",righe:R.arch.filter(filTrova)});
  if(R.pun.length)gruppi.push({k:"pun",nome:"Puntate",righe:R.pun.filter(filTrova)});
  var per={};gruppi.forEach(function(g){g.righe.forEach(function(x){per[x.k]=x;});});
  tbDisegna(b,{colonne:[{t:"File",v:function(x){return '<span class="fil-n"><i class="io-ms" aria-hidden="true">'+INT_MSEGNO[x.tipo]+'</i><span>'+esc(x.nome)+(x.dove?'<small>'+esc(x.dove)+'</small>':'')+'</span></span>';}},
      {t:"Tipo",x:1,v:function(x){return esc({foto:"Foto",video:"Video",audio:"Audio",pdf:"PDF"}[x.tipo]);}},
      {t:"Quando",x:1,v:function(x){return esc(x.anno&&x.gr==="arch"?String(x.anno):filGiorno(x.quando));}}],
    gruppi:gruppi,chiave:function(x){return x.k;},aperta:FIL.aperta,
    vuoto:FIL.att.arch||FIL.att.pun||FIL.att.med?"Un momento…":FIL.q||FIL.tipo?"Nessun file con questa ricerca":"Ancora nessun file",
    gruppoAperto:function(k){return !!FIL.q||!!FIL.gr[k];},dentro:filDentro,
    suGruppo:function(k){FIL.gr[k]=!FIL.gr[k];filTab();},
    suRiga:function(k){FIL.aperta=FIL.aperta===k?null:k;filTab();}});
  if(FIL.no){b.insertAdjacentHTML("afterbegin",'<p class="nota">I file nelle voci non rispondono, riprova tra poco.</p><button type="button" class="abx-vuoto" id="fil-riprova">Riprova</button>');$("#fil-riprova").onclick=function(){FIL.no=false;filCarica();filTab();};}
  window.scrollTo({top:su,behavior:"instant"});
  var x=FIL.aperta&&per[FIL.aperta],so=$("#fil .tp-sotto");if(!x||!so)return;
  if(x.gr==="voci")intFirma(so);else if(x.gr==="arch")filFirmaArch(so);
  so.querySelectorAll("[data-fil-riga]").forEach(function(t){t.onclick=function(){window.fmIntegratorRiga=t.getAttribute("data-fil-riga");INT.spazio="si";
    try{localStorage.setItem("fm-int-spazio","si");}catch(e){}vIntegrator();};});
  var c=so.querySelector("[data-fil-cond]");if(c)c.onclick=function(){filCondividi(x,c);};
  var tg=so.querySelector("[data-fil-togli]");if(tg)tg.onclick=function(){intTogliUno(x.m.id,tg,function(){FIL.aperta=null;filRifai();});};
}
function filDentro(x){
  var h='<div class="fil-dentro">';
  if(x.gr==="voci")h+=intMediaHTML([{tipo:x.tipo,nome:x.nome,priv:x.m.percorso,id:x.m.id}]);
  else if(x.gr==="arch")h+=x.tipo==="foto"?'<img class="int-foto" alt="" src="data:," data-arch="'+esc(x.a.percorso)+'" loading="lazy">':
    '<a class="int-link" target="_blank" rel="noopener noreferrer" href="#" data-arch="'+esc(x.a.percorso)+'">'+esc(x.nome)+' ›</a>';
  if(x.gr==="arch"&&x.a.didascalia)h+='<p class="abx-t">'+esc(x.a.didascalia)+'</p>';
  h+='<p class="nota fil-chi">'+(x.gr==="voci"?esc(x.voce?argChi(x.voce)[0]+" · la vede chi vede la voce":"")
    :x.gr==="arch"?"Archivio privato · lo leggono nucleo e ruoli":"Puntata pubblicata nel Lunario")+'</p><div class="ar-az">';
  if(x.gr==="pun")h+='<a class="tp-b" href="'+esc(rfLink(x.p))+'">Apri la puntata</a>';
  if(x.nodo)h+='<button type="button" class="tp-b" data-fil-riga="'+esc(x.nodo)+'">'+(x.gr==="arch"?"Apri la voce":"Apri la riga")+'</button>';
  if(x.gr!=="arch")h+='<button type="button" class="tp-b sec" data-fil-cond>Condividi</button>';
  if(x.gr==="voci"&&x.voce&&argPosso(x.voce))h+='<button type="button" class="tp-b sec" data-fil-togli>Togli</button>';
  return h+'</div></div>';
}
function filLink(nodo){return "https://app.felicitasmundi.com/communitas-aeterna-prova/strumento.html?v=integrator&riga="+encodeURIComponent(nodo);}
function filCondividi(x,b){
  if(x.gr==="pun"){rfCondividi(x.p,x.serie,b);return;}
  var u=filLink(x.nodo),t=x.nome+(x.dove?" · "+x.dove:"");
  if(navigator.share){navigator.share({title:t,url:u}).catch(function(){});return;}
  if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){b.textContent="Copiato";setTimeout(function(){b.textContent="Condividi";},1500);},function(){});
}
function filFirmaArch(box){
  var el=[].slice.call(box.querySelectorAll("[data-arch]"));if(!el.length)return;
  var metti=function(){el.forEach(function(e){var u=FIL.firme[e.getAttribute("data-arch")];if(!u)return;if(e.tagName==="A")e.href=u;else e.src=u;});};
  var da=el.map(function(e){return e.getAttribute("data-arch");}).filter(function(p){return !FIL.firme[p];});
  if(!da.length){metti();return;}
  db.storage.from("archivio-storia").createSignedUrls(da,3600).then(function(r){((r&&r.data)||[]).forEach(function(y){if(y&&y.signedUrl&&y.path)FIL.firme[y.path]=y.signedUrl;});metti();},function(){});
}
document.head.insertAdjacentHTML("beforeend","<style>"+
".fil-tipi{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}"+
".fil-tipi button{min-height:44px;padding:0 16px;border-radius:99px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#F5F0E6!important;font-size:18px!important}"+
".fil-tipi button[aria-pressed=true]{background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430!important;border-color:transparent;font-weight:600}"+
".fil-car{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:0 0 14px}"+
".fil-car label{font-size:18px;color:rgba(245,240,230,.8)}"+
".fil-car select{flex:1 1 180px;min-width:0;min-height:46px;padding:0 12px;border-radius:14px;border:1px solid rgba(255,255,255,.18);background:#1a2148;color:#F5F0E6;font-size:18px}"+
".fil-n{display:flex;align-items:flex-start;gap:10px;min-width:0}.fil-n>span{min-width:0;overflow-wrap:anywhere}"+
".fil-n .io-ms{font-size:18px;font-style:normal;flex:none;min-width:1.6em;color:#D4AF6A}"+
".fil-n small{display:block;font-size:18px;font-weight:400;color:rgba(245,240,230,.7);margin-top:2px}"+
".fil-dentro{display:grid;gap:12px}.fil-dentro .int-foto{max-width:100%;height:auto;border-radius:14px}.fil-dentro audio,.fil-dentro video{width:100%}"+
".fil-dentro a.tp-b{display:inline-flex;align-items:center;text-decoration:none}"+
".int-spazi.quattro{grid-template-columns:1fr 1fr;border-radius:28px}"+
"</style>");
