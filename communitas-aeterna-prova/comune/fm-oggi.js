/* Striscia della diretta di oggi nelle pagine aperte da sole (Piani, Praticantato, Coscienza, Cervello) · 24/12/2026.
   Nell'app la striscia è nell'intestazione (sorgenti/strumento/38g-striscia-oggi.js); qui la stessa riga, in cima alla pagina:
   «Diretta oggi 9:00» prima, «Diretta in onda» durante, il tocco porta in sala. Se oggi non c'è una diretta non compare.
   Dentro l'app (pagina aperta nel riquadro) non fa nulla: lì c'è già quella dell'intestazione.
   Si carica dopo la pagina e si rilegge ogni minuto. Fonte: fm_dirette_in_programma (SQL 408, aperta a tutti). */
(function(){
  if(window.fmOggi)return;window.fmOggi=1;
  try{if(window.top!==window.self)return;}catch(e){return;}
  if(!window.fetch)return;
  var cs=document.currentScript,sala="diretta-bozza.html";
  try{sala=new URL("../diretta-bozza.html",cs.src).href;}catch(e){}
  var U="https://gfnveesogkfvkrdudpfg.supabase.co/rest/v1/rpc/fm_dirette_in_programma",K="sb_publishable_4_kJlYwWuqsahMBw7Um2mg_lsYH9ogU";
  var box=null,giro=0;
  function giornoDi(t){return new Date(t).toLocaleDateString("sv-SE",{timeZone:"Europe/Rome"});}
  function ora(t){return new Date(t).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit",timeZone:"Europe/Rome"});}
  function dentro(){try{var x=JSON.parse(localStorage.getItem("fm_diretta")||"null");return x&&x.puntata?String(x.puntata):"";}catch(e){return "";}}
  function monta(){
    if(box)return box;
    var st=document.createElement("style");
    st.textContent=".fo-str{position:sticky;top:0;z-index:60;display:none;align-items:center;gap:10px;box-sizing:border-box;width:100%;margin:0;"+
      "padding:calc(10px + env(safe-area-inset-top,0px)) max(16px,env(safe-area-inset-right,0px)) 10px max(16px,env(safe-area-inset-left,0px));"+
      "border:0;border-bottom:1px solid rgba(255,255,255,.14);background:#16224f;color:#F5F0E6;font:400 18px/1.25 'DM Sans',system-ui,-apple-system,'Segoe UI',sans-serif;"+
      "text-align:left;text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent}"+
      ".fo-str.fo-su{display:flex}"+
      ".fo-str:focus-visible{outline:2px solid #D4AF6A;outline-offset:-3px}"+
      ".fo-p{flex:none;width:10px;height:10px;border-radius:50%;background:#E07A55;box-shadow:0 0 10px #E07A55}"+
      ".fo-p.vivo{animation:foBatte 1.4s ease-in-out infinite}"+
      "@keyframes foBatte{50%{opacity:.35;box-shadow:0 0 2px #E07A55}}"+
      "@media (prefers-reduced-motion:reduce){.fo-p.vivo{animation:none}}"+
      ".fo-q{flex:none;color:#E07A55;font-weight:600;white-space:nowrap}"+
      ".fo-t{flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
      ".fo-va{flex:none;color:#D4AF6A;font-weight:600;white-space:nowrap}"+
      "@media (max-width:560px){.fo-str.fo-su{display:grid;grid-template-columns:auto 1fr auto;column-gap:10px;row-gap:2px}.fo-t{grid-column:2/-1;grid-row:2}}"+
      "@media print{.fo-str{display:none!important}}";
    document.head.appendChild(st);
    box=document.createElement("a");box.className="fo-str";box.id="fo-str";box.setAttribute("aria-live","polite");
    document.body.insertBefore(box,document.body.firstChild);
    return box;
  }
  function span(c,t){var s=document.createElement("span");s.className=c;s.textContent=t;return s;}
  function mostra(p){
    if(!p){if(box){box.classList.remove("fo-su");box.textContent="";}return;}
    var b=monta(),qui=p.onda&&dentro()===p.id,q=p.onda?(qui?"Sei in diretta":"Diretta in onda"):"Diretta oggi "+ora(p.inizio_il);
    b.textContent="";
    var i=document.createElement("i");i.className="fo-p"+(p.onda?" vivo":"");b.appendChild(i);
    b.appendChild(span("fo-q",q));b.appendChild(span("fo-t",p.titolo||""));
    if(!qui)b.appendChild(span("fo-va","Entra ›"));
    b.href=sala+"?puntata="+encodeURIComponent(p.id);
    b.setAttribute("aria-label",q+(p.titolo?": "+p.titolo:""));
    b.classList.add("fo-su");
  }
  function leggi(){
    var g=++giro;
    fetch(U,{method:"POST",headers:{apikey:K,Authorization:"Bearer "+K,"Content-Type":"application/json"},body:"{}"})
      .then(function(r){return r.ok?r.json():[];}).then(function(d){
        if(g!==giro)return;
        var adesso=Date.now(),oggi=giornoDi(adesso),l=[];
        (Array.isArray(d)?d:[]).forEach(function(x){if(!x||!x.id||!x.inizio_il)return;var t=new Date(x.inizio_il).getTime(),su=t<=adesso;
          if(!su&&giornoDi(x.inizio_il)!==oggi)return;
          l.push({id:String(x.id),titolo:x.titolo,inizio_il:x.inizio_il,onda:su,t:t});});
        l.sort(function(a,b){return (b.onda?1:0)-(a.onda?1:0)||a.t-b.t;});
        mostra(l[0]||null);
      }).catch(function(){});
  }
  function via(){
    setTimeout(leggi,0);
    setInterval(function(){if(!document.hidden)leggi();},60000);
    document.addEventListener("visibilitychange",function(){if(!document.hidden)leggi();});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",via);else via();
})();
