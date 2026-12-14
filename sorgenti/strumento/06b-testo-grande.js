/* 14/12/2026 Card che si adattano alla grandezza del testo (Android «Dimensione carattere», WebView, Chrome) e alla larghezza.
   Come le app ufficiali: le parole non si spezzano e non toccano il bordo; se la parola più lunga non sta, la griglia
   passa a meno colonne (attributo data-col, regole nel foglio di stile). Si rifà quando la pagina cambia o cambia misura. */
(function(){
  /* Nell'app Android (versione 2026.12.14 in poi) la WebView non ingrandisce più da sola i testi: l'app dice qui la
     grandezza scelta nel telefono (FelicitasApp.scalaTesto) e la si applica al contenuto, non alla barra dei 5 tasti,
     alla barra in alto e alla testata del Giornale. Le app più vecchie non hanno scalaTesto: lì non cambia nulla. */
  try{var sc=window.FelicitasApp&&typeof FelicitasApp.scalaTesto==="function"?+FelicitasApp.scalaTesto():1;
    if(sc>0.5&&sc<4&&Math.abs(sc-1)>0.01){document.documentElement.style.setProperty("--fm-scala",String(sc));document.documentElement.classList.add("fm-scala");}}catch(e){}
  function adatta(){
    document.querySelectorAll(".ep-porte").forEach(function(g){
      g.removeAttribute("data-col");g.style.removeProperty("--col");
      var n=getComputedStyle(g).gridTemplateColumns.split(" ").filter(Boolean).length; /* colonne previste dal disegno */
      [6,3,2,1].filter(function(k){return k<n;}).some(function(k){
        var stretta=[].some.call(g.querySelectorAll(".ep-p"),function(c){
          var t=c.querySelector("span");if(!t||!c.clientWidth)return false;
          /* misure tutte sullo schermo (con lo zoom del contenuto, se c'è) */
          var q=c.getBoundingClientRect(),z=q.width/c.clientWidth,cs=getComputedStyle(c);
          var dentro=q.width-(parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight)+parseFloat(cs.borderLeftWidth)+parseFloat(cs.borderRightWidth))*z;
          var r=document.createRange();r.selectNodeContents(t);
          return r.getBoundingClientRect().width>dentro+0.5; /* la parola deve stare dentro il margine interno della card */
        });
        if(!stretta)return true; /* ci sta: si resta così */
        g.setAttribute("data-col","");g.style.setProperty("--col",String(k));return false;
      });
    });
  }
  var attesa=0;function presto(){if(attesa)return;attesa=requestAnimationFrame(function(){attesa=0;adatta();});}
  function parti(){
    adatta();
    new MutationObserver(function(l){for(var i=0;i<l.length;i++)if(l[i].addedNodes.length){presto();return;}})
      .observe(document.body,{childList:true,subtree:true});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",parti);else parti();
  addEventListener("resize",presto);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(presto);
})();
