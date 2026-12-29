/* VERSIONE NUOVA · 19/12/2026, Gab: «si» a «un controllo leggero che la ricarica da sola, come fanno le app ufficiali»
   (ESPANDI nuovo era online ma l'app già aperta mostrava ancora il vecchio).
   Come le app ufficiali: l'app chiede ogni tanto un file piccolissimo (versione-app.json, scritto da «Pubblica il sito»)
   e, se è uscita una versione nuova, si ricarica da sola nel primo momento in cui non disturba:
   · quando si tocca un tasto del menu, apre la versione nuova di quella pagina;
   · quando si torna nell'app dopo almeno 5 minuti fuori, riapre la stessa pagina.
   Mai mentre si scrive, si ascolta una diretta o un audio/video, si usa il microfono o la fotocamera, o è aperta una finestra.
   Nessuna scritta: la persona vede solo la pagina nuova. In locale e sui rami (segnaposto non sostituito) non fa nulla. */
(function(){
  var MIA="__FM_VERSIONE_APP__";
  var flussi=[];
  /* microfono e fotocamera accesi (sala, megafono, cassa): finché una traccia è viva non si ricarica */
  try{var md=navigator.mediaDevices;if(md&&md.getUserMedia){var gum=md.getUserMedia.bind(md);
    md.getUserMedia=function(c){return gum(c).then(function(s){flussi.push(s);return s;});};}}catch(e){}
  window.fmTranquillo=function(){return sicuro();}; /* la stessa regola vale per la finestrella dell'app da aggiornare (43c) */
  if(!/^[0-9a-f]{12,64}$/.test(MIA)||!window.fetch)return;
  var VISTE=/^(obiettivi|giornale|megafono|cartelle|dati|coscienza|azione|compra|assistenza|staff|persone|strumenti|emporio|scarica|integrator)$/;
  var nuova=null, ultimo=0, nascostaDa=0;
  function controlla(poi){
    var ora=Date.now();if(!poi&&ora-ultimo<30000)return;ultimo=ora;
    fetch("versione-app.json?t="+ora,{cache:"no-store"}).then(function(r){return r.ok?r.json():null;}).then(function(j){
      var v=j&&typeof j.v==="string"?j.v:"";
      if(/^[0-9a-f]{12,64}$/.test(v)&&v!==MIA){
        /* già ricaricata per questa versione e ancora vecchia (cache della rete): non si insiste in questa sessione */
        try{if(sessionStorage.getItem("fm_versione_tentata")===v)return;}catch(e){}
        nuova=v;}
      if(poi)poi();
    }).catch(function(){});
  }
  function scritto(){
    var l=document.querySelectorAll("input,textarea,[contenteditable=''],[contenteditable='true']");
    for(var i=0;i<l.length;i++){var x=l[i];
      if(x.isContentEditable){if((x.textContent||"").trim())return true;continue;}
      if(x.disabled||x.readOnly)continue;
      var t=(x.type||"").toLowerCase();
      if(/^(hidden|checkbox|radio|button|submit|reset|range|color|image)$/.test(t))continue;
      if(t==="file"){if(x.files&&x.files.length)return true;continue;}
      if((x.value||"").trim())return true;}
    return false;
  }
  function sicuro(){
    try{if(localStorage.getItem("fm_diretta"))return false;}catch(e){}
    if(document.body&&document.body.classList.contains("con-diretta"))return false;
    var m=document.querySelectorAll("audio,video");
    for(var i=0;i<m.length;i++)if(!m[i].paused&&!m[i].ended)return false;
    for(var k=0;k<flussi.length;k++){var tr=flussi[k].getTracks();for(var j=0;j<tr.length;j++)if(tr[j].readyState==="live")return false;}
    if(document.querySelector('iframe[src*="youtube"],#pag-box:not([hidden]),dialog[open],[aria-modal="true"]'))return false;
    if(scritto())return false;
    return true;
  }
  function ricarica(v){
    if(!nuova||!VISTE.test(v||""))return false;
    try{sessionStorage.setItem("fm_versione_tentata",nuova);}catch(e){}
    nuova=null;
    /* prima si rinfrescano la pagina e i suoi file nella memoria del telefono, poi si riapre: arriva la versione nuova */
    var u=[location.pathname];
    document.querySelectorAll("script[src],link[rel=stylesheet][href]").forEach(function(s){
      try{var a=new URL(s.getAttribute("src")||s.getAttribute("href"),location.href);if(a.origin===location.origin)u.push(a.pathname+a.search);}catch(e){}});
    var vai2=function(){location.replace(location.pathname+"?v="+v);};
    Promise.race([
      Promise.all(u.map(function(x){return fetch(x,{cache:"reload"}).catch(function(){});})),
      new Promise(function(ok){setTimeout(ok,4000);})
    ]).then(vai2,vai2);
    return true;
  }
  /* tasto del menu: si apre la pagina scelta nella versione nuova */
  document.addEventListener("click",function(ev){
    var b=ev.target&&ev.target.closest&&ev.target.closest("#nav button");
    if(!b)return;
    if(!nuova){controlla();return;}
    if(!sicuro())return;
    var v=b.getAttribute("data-v");if(v==="cervello")v="coscienza";
    if(ricarica(v)){ev.preventDefault();ev.stopImmediatePropagation();}
  },true);
  /* ritorno nell'app: si controlla subito; dopo almeno 5 minuti fuori, se è uscita una versione nuova, si riapre la stessa pagina */
  document.addEventListener("visibilitychange",function(){
    if(document.visibilityState==="hidden"){nascostaDa=Date.now();return;}
    var fuori=nascostaDa&&Date.now()-nascostaDa>=300000;nascostaDa=0;
    if(!fuori){controlla();return;}
    controlla(function(){
      if(nuova&&document.visibilityState==="visible"&&sicuro()&&typeof vista==="string")ricarica(vista==="cerchio"?"coscienza":vista);});
  });
  window.addEventListener("online",controlla);
  setTimeout(controlla,15000);
  setInterval(function(){if(document.visibilityState==="visible")controlla();},300000);
})();
