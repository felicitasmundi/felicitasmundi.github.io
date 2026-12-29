/* «FAI DIVENTARE…» · SQL 425, scelta 1 di Gab 19/12 00:11 «ok tutto».
   18/12 18:17 Gab: una voce deve poter «diventare» articolo del Giornale o prodotto dell'Emporio.
   Nucleo e ruoli lo fanno subito: l'articolo nasce bozza (lo vede solo chi lo fa), il prodotto nasce «Da confermare».
   Chi è entrato e non è ospite (karma yoga) lo propone; la proposta arriva nel Gestionale a nucleo e ruoli. */
var DIV={prop:[]};
function intDiventaTasto(n){return n&&n.tipo!=="parte"&&intPuo()?'<button type="button" data-diventa="'+n.id+'">Fai diventare…</button>':"";}
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-diventa]");if(!b)return;
  var n=INT.nodi&&INT.nodi[b.getAttribute("data-diventa")];if(n)divApri(n);});
function divApri(n){
  var scrive=intScrive();
  var c=abxFoglio("Fai diventare…",'<p class="abx-t div-tit">'+esc(intTitolo(n))+'</p>'+
    '<div class="div-scelte"><button type="button" class="abx-cd div-sc" data-div-c="articolo" style="--k:var(--fm-acqua)"><b>Articolo del Lunario</b><small>'+(scrive?"Nasce bozza":"Lo propone")+'</small></button>'+
    '<button type="button" class="abx-cd div-sc" data-div-c="prodotto" style="--k:var(--fm-terra)"><b>Prodotto dell\'Emporio</b><small>'+(scrive?"Da confermare":"Lo propone")+'</small></button></div>'+
    '<p class="div-esito" id="div-esito" aria-live="polite"></p>',"oro");
  c.querySelectorAll("[data-div-c]").forEach(function(b){b.onclick=function(){var cosa=b.getAttribute("data-div-c"),es=$("#div-esito");
    c.querySelectorAll("[data-div-c]").forEach(function(x){x.disabled=true;});es.textContent="Un momento…";
    db.rpc("fm_integrator_diventa",{p_nodo:n.id,p_cosa:cosa}).then(function(r){
      var t=r&&!r.error?r.data:(r&&r.error?errore(r.error):"Non è andato, riprova tra poco.");
      if(t==="proposta"){es.innerHTML='Proposta mandata.';return;}
      if(t!=="ok"){es.textContent=t;c.querySelectorAll("[data-div-c]").forEach(function(x){x.disabled=false;});return;}
      if(cosa==="prodotto"){es.innerHTML='Fatto: il prodotto è in «Da confermare».';return;}
      es.textContent="Fatto: l'articolo è in bozza.";
      /* SQL 438: la bozza ha il suo link da mostrare (prima portava al Lunario, dove la bozza non si vede) */
      db.from("integrator_diventa").select("orma_id").eq("nodo_id",n.id).eq("cosa","articolo").eq("stato","fatto").order("fatto_il",{ascending:false}).limit(1).then(function(q){
        var o=q&&!q.error&&q.data&&q.data[0]&&q.data[0].orma_id;if(!o||!$("#div-esito"))return;
        return db.rpc("fm_bozze").then(function(r){var x=(r&&!r.error&&r.data||[]).filter(function(y){return y.id===o;})[0];if(!x||!$("#div-esito"))return;
          $("#div-esito").innerHTML='Fatto: l\'articolo è in bozza. <a class="div-link" href="strumento.html?bozza='+encodeURIComponent(x.codice)+'">Apri la bozza ›</a>';});});
    },function(e){es.textContent=errore(e);c.querySelectorAll("[data-div-c]").forEach(function(x){x.disabled=false;});});};});
}
/* nel Gestionale, a nucleo e ruoli: le proposte del karma yoga da confermare */
function geDiventa(metti){
  if(!db||!intScrive())return;
  db.from("integrator_diventa").select("id,nodo_id,cosa,creato_da,creato_il").eq("stato","proposta").order("creato_il",{ascending:false}).limit(50).then(function(r){
    if(vista!=="integrator"||!r||r.error)return;DIV.prop=r.data||[];if(!DIV.prop.length)return;
    metti("#int-ge-div",'<button type="button" class="abx-cd int-pieno" id="int-div" style="--k:var(--fm-oro)"><span class="abx-su"><strong class="int-n">'+DIV.prop.length+'</strong><span class="abx-fr">›</span></span><b>Fai diventare</b><small>Proposte</small></button>');
    var b=$("#int-div");if(b)b.onclick=divProposte;
  },function(){});
}
function divProposte(){
  var c=abxFoglio("Fai diventare",'<div id="div-l"><p class="nota">Un momento…</p></div>',"oro");
  var pronti=INT.nodi&&!INT.errore?Promise.resolve():intCarica();
  Promise.all([pronti,leggiNomi(DIV.prop.map(function(p){return p.creato_da;}))]).then(function(){
    var nodiCard=DIV.prop.map(function(p){return INT.nodi&&INT.nodi[p.nodo_id];}).filter(function(n){return n&&n.riga_id&&!INT.card[n.riga_id];});
    var padri={};nodiCard.forEach(function(n){var v=INT.nodi[n.padre_id];if(v)padri[v.id]=v;});
    return Promise.all(Object.keys(padri).map(function(k){return intCaricaCard(padri[k]);}));
  }).then(divDisegna,divDisegna);
}
function divDisegna(){
  var e=$("#div-l");if(!e)return;
  if(!DIV.prop.length){e.innerHTML='<p class="abx-t">Niente da confermare.</p>';return;}
  e.innerHTML=DIV.prop.map(function(p,i){var n=INT.nodi&&INT.nodi[p.nodo_id];
    return '<article class="ord-c"><div class="ord-su"><b>'+(p.cosa==="articolo"?"Articolo":"Prodotto")+'</b><span>'+esc(quandoTm(p.creato_il))+'</span></div>'+
      '<p class="abx-t">'+esc(n?intTitolo(n):"Riga del sistema informativo")+'</p>'+(nomi[p.creato_da]?'<p class="ord-st">'+esc(nomi[p.creato_da])+'</p>':'')+
      '<div class="abx-tasti"><button type="button" class="abx-oro" data-div-si="'+i+'">Conferma</button><button type="button" class="abx-vuoto" data-div-no="'+i+'">Togli</button></div><p class="ord-err" aria-live="polite"></p></article>';}).join("");
  e.querySelectorAll("[data-div-si],[data-div-no]").forEach(function(b){b.onclick=function(){
    var si=b.hasAttribute("data-div-si"),p=DIV.prop[+b.getAttribute(si?"data-div-si":"data-div-no")],err=b.parentNode.nextElementSibling;
    b.parentNode.querySelectorAll("button").forEach(function(x){x.disabled=true;});
    db.rpc("fm_integrator_diventa_conferma",{p_id:p.id,p_si:si}).then(function(r){
      var t=r&&!r.error?r.data:(r&&r.error?errore(r.error):"Non è andato, riprova tra poco.");
      if(t==="ok"){DIV.prop=DIV.prop.filter(function(x){return x.id!==p.id;});divDisegna();var k=$("#int-div .int-n");if(k)k.textContent=DIV.prop.length;return;}
      b.parentNode.querySelectorAll("button").forEach(function(x){x.disabled=false;});if(err)err.textContent=t;
    },function(e){b.parentNode.querySelectorAll("button").forEach(function(x){x.disabled=false;});if(err)err.textContent=errore(e);});};});
}
document.head.insertAdjacentHTML("beforeend","<style>"+
".div-tit{font-weight:600}.div-scelte{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;margin:4px 0 10px}"+
".div-sc{cursor:pointer;color:#F5F0E6;font:inherit}.div-sc b{font:600 24px/1.1 'Cormorant Garamond',serif}.div-sc small{font-size:15px;color:rgba(245,240,230,.75)}.div-sc:disabled{opacity:.55}"+
".div-esito{margin:6px 2px 0;font-size:17px;color:#f3dca6}.div-link{color:#f3dca6;font-weight:600}"+
"@media(max-width:420px){.div-scelte{grid-template-columns:1fr}}"+
"</style>");
