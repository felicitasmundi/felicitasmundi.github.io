/* ═══ INDIETRO PASSO PER PASSO · thread «Collaudare ogni funzione prima di uscire» · 20/12/2026 ═══
   Gab 20/12 13:14: «se col telefono tu per esempio apri una slide e leggi uno dei quadranti di abitare, poi torni indietro, col tasto
   torna indietro, lui non esce fuori dalla slide, torna proprio a giornale… basterebbe schiacciare il tasto torna indietro e torna alla
   sequenza precedente, non indietro in tutto il sito.» · 13:28 «Vai».
   Come nelle app ufficiali: ogni cosa che si apre sopra la pagina (foglio, finestra, pagina del sito dentro l'app, poster) diventa un passo
   nella cronologia; il tasto indietro del telefono (e del browser) chiude prima quella, poi torna alla pagina di prima, poi esce.
   Vale per tutte le pagine in un posto solo: un osservatore vede i fogli che si aprono, così anche quelli nuovi entrano da soli
   se usano uno dei modi qui sotto. Chi salta dentro la stessa pagina (i quadratini dei Ponti) segna il passo con fmPasso.segna(). */
var FM_STRATI=[
  /* [trova gli aperti, chiudi] */
  [function(){return $("#abx-foglio");},function(){abxChiudi();}],
  [function(){var b=$("#pag-box");return b&&!b.hidden?b:null;},function(){pagChiudi();}],
  [function(){return $("#cs-foglio");},function(){cassaFerma();}],
  [function(){return $("#cmp-f");},function(el){var b=$("#cmp-chiudi");if(b)b.click();else el.remove();}],
  [function(){return $("#fp-velo");},function(el){var b=el.querySelector("#fp-chiudi");if(b)b.click();else el.remove();}],
  [function(){return [].slice.call(document.querySelectorAll('[id="tc-foglio"]')).filter(function(f){return f.querySelector(":scope>.tc-foglio");});},
   function(el){var b=el.querySelector(":scope>[data-chiudi-f]");if(b)b.click();else el.remove();}],
  [function(){return [].slice.call(document.querySelectorAll(".ag-foglio-w"));},function(el){var b=el.querySelector("[data-ag-chiudi]");if(b)b.click();else el.remove();}],
  [function(){return [].slice.call(document.querySelectorAll(".gz-poster"));},function(el){el.remove();}]
];
var fmPasso=(function(){
  var S=[],salta=0,inGiro=false;
  function aperti(){var o=[];FM_STRATI.forEach(function(k,i){var r=null;try{r=k[0]();}catch(e){}
    (Array.isArray(r)?r:r?[r]:[]).forEach(function(el){o.push({el:el,k:i});});});return o;}
  function spingi(p){S.push(p);try{history.pushState({fmv:vista,fmp:S.length},"",location.href);}catch(e){}}
  function torna(n){if(n<1)return;salta++;try{history.go(-n);}catch(e){salta--;}}
  /* chiude il passo in cima (dal tasto indietro): il foglio si chiude, il passo fuori dalla pagina rimette la posizione */
  function chiudiCima(){var p=S.pop();if(!p)return;inGiro=true;
    try{if(p.torna)p.torna();else if(p.el.isConnected||p.k===1)FM_STRATI[p.k][1](p.el);}catch(e){}finally{inGiro=false;}
    rimetti();}
  /* sotto c'era un foglio messo da parte da quello nuovo: torna com'era */
  function rimetti(){var p=S[S.length-1];if(!p||!p.via)return;p.via=false;
    if(!p.el.isConnected&&p.k===0){document.body.appendChild(p.el);document.body.classList.add("abx-aperto");}}
  function guarda(){if(inGiro)return;
    var A=aperti(),nuovi=A.filter(function(a){return !S.some(function(p){return p.el===a.el;});}),
        chiusi=S.filter(function(p){return !p.torna&&!p.via&&!A.some(function(a){return a.el===p.el;});});
    if(!nuovi.length&&!chiusi.length)return;
    if(nuovi.length){
      /* un foglio rifatto con lo stesso titolo è lo stesso passo, non uno nuovo */
      chiusi.forEach(function(p){var n=nuovi.filter(function(a){return a.k===p.k&&a.el.getAttribute("aria-label")&&a.el.getAttribute("aria-label")===p.el.getAttribute("aria-label");})[0];
        if(n){p.el=n.el;nuovi.splice(nuovi.indexOf(n),1);}else p.via=true;});
      nuovi.forEach(function(a){spingi({el:a.el,k:a.k});});return;}
    /* chiuso dal suo tasto: il passo va via anche dalla cronologia */
    var n=0;while(S.length&&chiusi.indexOf(S[S.length-1])>=0){S.pop();n++;}
    S=S.filter(function(p){return chiusi.indexOf(p)<0;});
    rimetti();torna(n);}
  function avvia(){if(!document.body)return;new MutationObserver(guarda).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});}
  if(document.body)avvia();else document.addEventListener("DOMContentLoaded",avvia);
  return {
    /* il tasto indietro: true se ha chiuso un passo (la pagina resta quella) */
    pop:function(e){if(salta>0){salta--;return true;}
      var d=(e.state&&e.state.fmp)||0;
      if(d>S.length){try{history.go(S.length-d);}catch(x){}return true;}  /* passo di un foglio già chiuso: si salta */
      if(S.length>d){while(S.length>d)chiudiCima();return !e.state||!e.state.fmv||e.state.fmv===vista;}
      return false;},
    /* cambio di pagina con fogli aperti: la nuova pagina prende il posto del passo, i fogli si chiudono */
    vai:function(v){if(!S.length)return false;var n=S.length;
      S.slice().reverse().forEach(function(p){if(p.torna)return;inGiro=true;try{if(p.el.isConnected||p.k===1)FM_STRATI[p.k][1](p.el);}catch(e){}finally{inGiro=false;}});
      S=[];
      if(v===vista)torna(n);else try{history.replaceState({fmv:v},"",location.href);}catch(e){}
      return true;},
    /* salto dentro la stessa pagina: indietro rimette com'era */
    segna:function(torna){spingi({torna:torna});},
    quanti:function(){return S.length;}
  };
})();
window.fmPasso=fmPasso; /* il collaudo conta i passi */
