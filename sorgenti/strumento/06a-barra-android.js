/* 14/12/2026, Gab: «aprendo app i tasti risultano più bassi della barra in basso … e non sempre» → «Subito sul sito».
   L'app Android (felicitas.apk, Android 15) disegna la pagina anche sotto la barra dei tre tasti, ma non sempre dice alla pagina
   quanto è alta (env(safe-area-inset-bottom) arriva 0). Dentro l'app, se la pagina arriva fino in fondo allo schermo e la barra
   risulta zero, si lascia sotto il menu lo spazio di una barra a tre tasti (48 px). Se poi l'app dà la misura vera, si usa quella.
   Fuori dall'app (Chrome, sito) non cambia niente. La correzione vera va nell'app quando si ricostruisce. */
(function(){
  var dentroApp=!!window.FelicitasApp||/FelicitasApp\//.test(navigator.userAgent||"");
  if(!dentroApp)return;
  var BARRA=48,st=document.createElement("style");
  st.textContent="html.fm-barra-giu .nav{padding-bottom:"+BARRA+"px!important}"+
    "html.fm-barra-giu .corpo{padding-bottom:"+(110+BARRA)+"px!important}"+
    "html.fm-barra-giu .tc-piede{bottom:"+(66+BARRA)+"px!important}"+
    "html.fm-barra-giu .fm-dir.fissa{bottom:"+(76+BARRA)+"px!important}";
  document.head.appendChild(st);
  var prova=document.createElement("div");
  prova.style.cssText="position:fixed;left:0;bottom:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-bottom:env(safe-area-inset-bottom,0px)";
  function guarda(){
    if(!prova.parentNode&&document.body)document.body.appendChild(prova);
    var inset=parseFloat(getComputedStyle(prova).paddingBottom)||0;
    var finoInFondo=(screen.height||0)-innerHeight<40; /* la pagina copre anche la zona della barra di sistema */
    document.documentElement.classList.toggle("fm-barra-giu",inset<1&&finoInFondo);
  }
  guarda();addEventListener("resize",guarda);addEventListener("orientationchange",function(){setTimeout(guarda,300);});
  document.addEventListener("DOMContentLoaded",guarda);setTimeout(guarda,1000);setTimeout(guarda,3000);
})();
