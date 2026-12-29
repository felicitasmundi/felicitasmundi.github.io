/* ═══ SCARICA L'APP · thread «Far scaricare l'app da Giornale ed ESPANDI» · 14/12/2026 ═══
   L'app di FelicitasMundi si scarica dal Giornale (tasto piccolo nella testata) e da ESPANDI (card in fondo).
   La pagina è una vista dell'app (?v=scarica): menu dei 5 tasti e Condividi in alto, come ogni pagina.
   Android: l'APK. iPhone: Safari › Aggiungi alla schermata Home. Computer: installa dal browser, sul desktop.
   Chi è già dentro l'app (APK o icona sullo schermo) non vede i tasti; la pagina, se la apre, gli dice che l'app c'è già
   e, dentro l'APK, gli lascia scaricare la versione nuova. */
var SC_APK="felicitas.apk?v=20261229",SC_VER="2026.12.29";
/* finestrella «Aggiorna l'app» (43c): false la spegne per tutti, per esempio se la versione nuova ha un guasto */
var SC_AVVISA=true;
/* da dentro l'app il file si prende da qui, così lo apre il navigatore del telefono (pagina «Scarica l'app» e finestrella 43c) */
var SC_APP_LINK="https://raw.githubusercontent.com/felicitasmundi/felicitasmundi.github.io/main/communitas-aeterna-prova/"+SC_APK;
var scInvito=null;
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();scInvito=e;});
window.addEventListener("appinstalled",function(){scInvito=null;if(vista==="scarica")vScarica();});
function scApk(){return !!window.FelicitasApp||/FelicitasApp\//.test(navigator.userAgent||"");}
function scSchermo(){return (window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone===true;}
/* dentro l'app installata il tasto «Scarica l'app» non serve */
function scDentroApp(){return scApk()||scSchermo();}
function scDispositivo(){var ua=navigator.userAgent||"";
  if(/iPhone|iPad|iPod/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1))return "iphone";
  if(/Android/i.test(ua))return "android";
  return "computer";}
function scTasto(cls){return scDentroApp()?"":'<button type="button" class="'+cls+'" data-vai="scarica">Scarica l\'app</button>';}
function vScarica(){
  var c=$("#corpo");if(typeof abxChiudi==="function")abxChiudi();
  var d=scDispositivo(),ua=navigator.userAgent||"",corpo="";
  var passi=function(l){return '<ol class="sc-passi">'+l.map(function(x){return "<li>"+x+"</li>";}).join("")+"</ol>";};
  if(scApk()){
    corpo='<div class="abx-v sc-bl" style="--k:var(--fm-aria)"><h2>L\'app è sul tuo schermo.</h2>'+
      '<p class="abx-t">Versione nuova: '+SC_VER+'</p>'+
      '<div class="abx-tasti"><a class="abx-oro sc-a" href="'+SC_APP_LINK+'">Scarica</a></div></div>';
  }else if(scSchermo()){
    corpo='<div class="abx-v sc-bl" style="--k:var(--fm-aria)"><h2>L\'app è sul tuo schermo.</h2></div>';
  }else if(d==="android"){
    corpo='<div class="abx-v sc-bl" style="--k:var(--fm-aria)"><h2>Android</h2><p class="sc-ver">Versione '+SC_VER+'</p>'+
      '<div class="abx-tasti"><a class="abx-oro sc-a" id="sc-apk" href="'+SC_APK+'" download="felicitas.apk">Scarica</a></div>'+
      '<p class="sc-nota">L\'app si installa da qui, fuori dal Play Store: per questo il telefono chiede conferma due volte. È la procedura normale per ogni app scaricata da un sito.</p>'+
      passi(["Tocca «Scarica». Il browser avvisa che il file potrebbe essere dannoso: tocca «Scarica comunque».",
        "Apri il file dalla tendina delle notifiche o dalla cartella Download.",
        "Android chiede se consentire l'installazione da questa origine: consenti.",
        "Tocca «Installa»: l'icona compare fra le tue app."])+'</div>';
  }else if(d==="iphone"){
    var safari=!/CriOS|FxiOS|EdgiOS|GSA\//.test(ua);
    corpo='<div class="abx-v sc-bl" style="--k:var(--fm-acqua)"><h2>iPhone</h2>'+
      (safari?passi(["Tocca <b>Condividi</b>: il quadrato con la freccia verso l'alto, in basso al centro.",
          "Scorri e tocca <b>«Aggiungi alla schermata Home»</b>, poi <b>«Aggiungi»</b>.",
          "L'icona compare fra le tue app."])
        :passi(["Apri questa pagina con <b>Safari</b>: solo Safari mette l'app sullo schermo dell'iPhone.",
          "Poi tocca <b>Condividi</b> e <b>«Aggiungi alla schermata Home»</b>."]))+'</div>';
  }else{
    var mac=/Macintosh/.test(ua),ff=/Firefox\//.test(ua),sf=mac&&/Safari\//.test(ua)&&!/Chrome\/|Chromium\/|Edg\//.test(ua);
    corpo='<div class="abx-v sc-bl" style="--k:var(--fm-etere)"><h2>Computer</h2>'+
      '<div class="abx-tasti" id="sc-inst"'+(scInvito?'':' hidden')+'><button type="button" class="abx-oro" id="sc-installa">Metti l\'app sul desktop</button></div>'+
      '<div id="sc-guida">'+(ff?passi(["Firefox non mette le app sul desktop: apri questa pagina con <b>Chrome</b>, <b>Edge</b> o <b>Safari</b>."])
        :sf?passi(["Dal menu <b>File</b> in alto scegli <b>«Aggiungi al Dock»</b>.","Tocca <b>«Aggiungi»</b>: l'icona compare nel Dock."])
        :passi(["Nella barra dell'indirizzo tocca l'icona <b>Installa</b>, a destra.","Oppure dal menu del browser scegli <b>Installa</b>."]))+'</div></div>';
  }
  c.innerHTML='<div class="abx sc">'+
    '<div class="abx-testa"><div><span class="abx-sopra">FelicitasMundi</span><h1>Scarica l\'app</h1></div>'+
      '<button type="button" class="abx-cond" id="sc-cond">Condividi</button></div>'+
    '<img class="sc-nx" src="icona-felicitas-512.png?v=1102" alt="" width="512" height="512">'+corpo+'</div>';
  $("#sc-cond").onclick=function(){var u="https://app.felicitasmundi.com/communitas-aeterna-prova/strumento.html?v=scarica";
    if(navigator.share){navigator.share({title:"Scarica l'app · FelicitasMundi",url:u}).catch(function(){});return;}
    if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){var b=$("#sc-cond");if(b){b.textContent="Copiato";setTimeout(function(){if($("#sc-cond"))$("#sc-cond").textContent="Condividi";},1500);}});};
  var bi=$("#sc-installa");if(bi)bi.onclick=function(){if(!scInvito)return;var e=scInvito;scInvito=null;e.prompt();
    e.userChoice.then(function(r){if(r&&r.outcome==="accepted"){var g=$("#sc-inst");if(g)g.innerHTML='<p class="abx-t">L\'app è sul tuo schermo.</p>';}},function(){});};
  /* da Brave su Android lo scaricamento parte in Chrome (1/10, Gab: «ok passaggio automatico a chrome») */
  var ap=$("#sc-apk");if(ap&&navigator.brave&&navigator.brave.isBrave)ap.addEventListener("click",function(ev){var u=new URL(ap.getAttribute("href"),location.href);ev.preventDefault();
    location.href="intent://"+u.host+u.pathname+u.search+"#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url="+encodeURIComponent(u.href)+";end";});
}
/* il tasto, nel Giornale e in ESPANDI, porta qui */
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-vai='scarica']");if(!b)return;ev.preventDefault();vai("scarica");});
document.head.insertAdjacentHTML("beforeend","<style>"+
".sc .sc-nx{display:block;width:132px;height:auto;margin:6px auto 0;border-radius:22%;filter:drop-shadow(0 0 22px rgba(212,175,106,.4))}"+
".sc-bl{position:relative;overflow:hidden;padding:18px}"+
".sc-bl::before{content:'';position:absolute;width:170px;height:170px;border-radius:50%;right:-60px;top:-70px;background:var(--k);filter:blur(46px);opacity:.32;pointer-events:none}"+
".sc-bl h2{position:relative;margin:0 0 6px;font:600 28px/1.1 'Cormorant Garamond',serif;color:#f3dca6}"+
".sc-ver{position:relative;margin:0;font-size:16px;color:rgba(245,240,230,.72)}"+
".sc .abx-tasti{position:relative}.sc-a{display:inline-flex;align-items:center;text-decoration:none}"+
".sc-nota{position:relative;margin:14px 0 0;font-size:17px;line-height:1.45;color:rgba(245,240,230,.85)}"+
".sc-passi{position:relative;margin:14px 0 0;padding-left:24px;display:grid;gap:8px}.sc-passi li{font-size:18px;line-height:1.45}.sc-passi b{color:#f3dca6}"+
".gz-scarica{flex:none;min-height:30px;padding:0 12px;border-radius:99px;border:1px solid rgba(212,175,106,.6);background:rgba(212,175,106,.1);color:#f3dca6;font:600 13px/1 'DM Sans',system-ui,sans-serif;cursor:pointer;white-space:nowrap}"+
".abx .exx-scarica{color:#f3dca6}.exx-scarica{display:block;width:100%;min-height:52px;border-radius:16px;border:1px solid rgba(212,175,106,.5);background:rgba(255,255,255,.05);color:#f3dca6;font:600 18px 'DM Sans',system-ui,sans-serif;cursor:pointer}"+
"</style>");
