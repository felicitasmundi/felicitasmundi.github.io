/* 14/12/2026 Card che si adattano alla grandezza del testo (Android «Dimensione carattere», WebView, Chrome) e alla larghezza.
   Come le app ufficiali: le parole non si spezzano e non toccano il bordo; se la parola più lunga non sta, la griglia
   passa a meno colonne (attributo data-col, regole nel foglio di stile). Si rifà quando la pagina cambia o cambia misura. */
(function(){
  function adatta(){
    document.querySelectorAll(".ep-porte").forEach(function(g){
      g.removeAttribute("data-col");g.style.removeProperty("--col");
      var n=getComputedStyle(g).gridTemplateColumns.split(" ").filter(Boolean).length; /* colonne previste dal disegno */
      [6,3,2,1].filter(function(k){return k<n;}).some(function(k){
        var stretta=[].some.call(g.querySelectorAll(".ep-p"),function(c){
          var t=c.querySelector("span");if(!t||!c.clientWidth)return false;
          var cs=getComputedStyle(c),dentro=c.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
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
