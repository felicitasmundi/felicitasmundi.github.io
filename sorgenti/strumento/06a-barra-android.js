/* 14/12/2026, Gab: «aprendo app i tasti risultano più bassi della barra in basso … e non sempre» → «Subito sul sito»;
   poi «l app mostra maggiore larghezza rispetto la finestra … la prima o ultima parola del menu risulta tagliata» e
   «taglia anche titolo felicitas».
   Causa: con il testo del telefono ingrandito (impostazioni di Android) le parole del menu e il titolo FelicitasMundi
   non stavano nello schermo, allargavano la pagina e il telefono la rimpiccioliva; in più l'app Android (felicitas.apk,
   Android 15) disegna la pagina sotto la barra dei tre tasti senza dire sempre quanto è alta.
   Rimedi, qui sotto: 1) la pagina non va mai più larga dello schermo; 2) menu e titolo si rimpiccioliscono quanto basta
   per stare interi; 3) dentro l'app, se la barra risulta zero, il menu lascia 48 px sotto. La correzione vera della
   barra va nell'app quando si ricostruisce. */
(function(){
  var st=document.createElement("style");
  st.textContent="html,body{overflow-x:hidden;max-width:100%}"+
    ".nav{grid-template-columns:repeat(5,minmax(0,1fr))!important}.nav button{min-width:0!important;overflow:hidden;white-space:nowrap}"+
    ".gz-nome{white-space:nowrap;max-width:100%;overflow:hidden}.gz-riga{flex-wrap:wrap;gap:2px 12px}";
  document.head.appendChild(st);

  /* rimpicciolisce le scritte di un gruppo di elementi, tutte uguali, finché ognuna sta nella sua larghezza */
  function stringi(els,margine){
    els=[].slice.call(els);if(!els.length)return;
    els.forEach(function(x){x.style.removeProperty("font-size");});
    var M=margine||0,f=1;els.forEach(function(x){var l=x.clientWidth-2*M;if(x.clientWidth>0&&x.scrollWidth>l+1)f=Math.min(f,(l-2)/x.scrollWidth);});
    if(f>=1)return;
    var px=parseFloat(getComputedStyle(els[0]).fontSize)||15;
    for(var i=0;i<6;i++){
      px=Math.max(8,Math.floor(px*f*10)/10);
      els.forEach(function(x){x.style.setProperty("font-size",px+"px","important");});
      f=1;els.forEach(function(x){var l=x.clientWidth-2*M;if(x.scrollWidth>l+1)f=Math.min(f,(l-2)/x.scrollWidth);});
      if(f>=1||px<=8)break;
    }
  }
  function adatta(){
    stringi(document.querySelectorAll("#nav button"),6);
    document.querySelectorAll(".gz-nome").forEach(function(t){stringi([t]);});
  }

  /* barra dei tre tasti, solo dentro l'app */
  var dentroApp=!!window.FelicitasApp||/FelicitasApp\//.test(navigator.userAgent||"");
  var BARRA=48,prova=null;
  if(dentroApp){
    var sb=document.createElement("style");
    sb.textContent="html.fm-barra-giu .nav{padding-bottom:"+BARRA+"px!important}"+
      "html.fm-barra-giu .corpo{padding-bottom:"+(110+BARRA)+"px!important}"+
      "html.fm-barra-giu .tc-piede{bottom:"+(66+BARRA)+"px!important}"+
      "html.fm-barra-giu .fm-dir.fissa{bottom:"+(76+BARRA)+"px!important}";
    document.head.appendChild(sb);
    prova=document.createElement("div");
    prova.style.cssText="position:fixed;left:0;bottom:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-bottom:env(safe-area-inset-bottom,0px)";
  }
  function barra(){
    if(!prova)return;
    if(!prova.parentNode&&document.body)document.body.appendChild(prova);
    var inset=parseFloat(getComputedStyle(prova).paddingBottom)||0;
    /* la pagina copre tutto lo schermo, zona della barra compresa: si confrontano le proporzioni, che non cambiano col rimpicciolire */
    var sw=screen.width||1,sh=screen.height||1,finoInFondo=(sh/sw)-(innerHeight/innerWidth)<0.08;
    document.documentElement.classList.toggle("fm-barra-giu",inset<1&&finoInFondo);
  }
  function tutto(){adatta();barra();}
  addEventListener("resize",tutto);addEventListener("orientationchange",function(){setTimeout(tutto,300);});
  document.addEventListener("DOMContentLoaded",tutto);
  document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("#nav button"))setTimeout(adatta,600);},true);
  [300,1000,2500,5000].forEach(function(t){setTimeout(tutto,t);});
})();
