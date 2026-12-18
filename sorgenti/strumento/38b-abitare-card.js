/* ═══ ABITARE A CARD · thread «Ridisegnare Abitare a card» ═══
   8/12/2026 Gab: «a me questa pagina fa cagare» · «chat e strumenti poi mi riapre le stesse cose» · «abitare - ok» all'anteprima ·
   «Nuova chat» → «toglilo» · 10/12 «abitare che include ponti» · 11/12 lucchetto per l'ospite su Team e chat, Contatti, Contenuti, Obiettivi
   («Tutte e quattro»). Stile della matrice abitare-card/stile-piattaforma: cielo, vetro, una parola per card; ogni card apre un foglio.
   Le parti di prima restano le stesse (settMie, settPersone, abContatti, mcCarica, agLeggi, vaiDiretta…): cambia solo come si vedono. */
var ABX_PONTI=["Gover­nance","Abitazione","Acqua","Cibo","Energia","Salute","Cultura","Lavoro","Economia","Trasporto","Comuni­cazione","Spiritualità","Diverti­mento","Resilienza","Rete"];
var ABX_PONTI_EL=["etere","terra","acqua","terra","fuoco","fuoco","etere","aria","oro","acqua","aria","etere","fuoco","aria","acqua"];
var ABX_IC={
  ric:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  team:'<circle cx="8" cy="9" r="3"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M2.5 19c.8-3.2 3-5 5.5-5s4.7 1.8 5.5 5M14 14.6c2.6-.6 5.6.7 6.5 4.4"/>',
  ct:'<rect x="5" y="3" width="14" height="18" rx="2.5"/><circle cx="12" cy="10" r="2.6"/><path d="M8 17c.7-2 2.2-3 4-3s3.3 1 4 3"/>',
  mc:'<path d="M5 4h10l4 4v12H5z"/><path d="M15 4v4h4M8 12h8M8 15.5h6"/>',
  ob:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  prod:'<path d="M4 8l8-4 8 4v9l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v9"/>',
  libro:'<path d="M4 5.5C6.5 4 9.5 4 12 5.5v14c-2.5-1.5-5.5-1.5-8 0z"/><path d="M20 5.5C17.5 4 14.5 4 12 5.5v14c2.5-1.5 5.5-1.5 8 0z"/><path d="M14.5 9.5h3M14.5 12.5h3"/>'};
function abxIc(k){return '<svg class="abx-ic" viewBox="0 0 24 24" aria-hidden="true">'+ABX_IC[k]+'</svg>';}
function abxCard(id,el,ic,tit,chiusa,larga){
  return '<button type="button" class="abx-cd'+(larga?' larga':'')+(chiusa?' chiusa':'')+'" data-abx="'+id+'" style="--k:var(--fm-'+el+')">'+
    '<span class="abx-su">'+abxIc(ic)+'<span class="abx-fr" aria-hidden="true">'+(chiusa?'🔒':'›')+'</span></span><b>'+esc(tit)+'</b>'+
    (chiusa?'<small>Si apre col Karma Yoga.</small>':'')+'</button>';}
function abxFoglio(tit,dentro,el){
  var f=$("#abx-foglio");if(f)f.remove();
  f=document.createElement("div");f.id="abx-foglio";f.setAttribute("role","dialog");f.setAttribute("aria-label",tit);
  f.innerHTML='<div class="abx-fo-in" style="--k:var(--fm-'+(el||"oro")+')"><div class="abx-fo-su"><button type="button" class="abx-torna" id="abx-torna">‹ '+(vista==="azione"?"ESPANDI":vista==="integrator"?"Integrator":"Abitare")+'</button></div><h2>'+esc(tit)+'</h2><div class="abx-fo-c">'+dentro+'</div></div>';
  document.body.appendChild(f);document.body.classList.add("abx-aperto");
  $("#abx-torna").onclick=abxChiudi;
  f.addEventListener("click",function(ev){if(ev.target===f)abxChiudi();});
  return f.querySelector(".abx-fo-c");}
function abxChiudi(){var f=$("#abx-foglio");if(f)f.remove();document.body.classList.remove("abx-aperto");}
document.addEventListener("keydown",function(ev){if(ev.key==="Escape"&&$("#abx-foglio"))abxChiudi();});
document.addEventListener("click",function(ev){if(ev.target.closest&&ev.target.closest("#nav button"))abxChiudi();},true);
function abxCondividi(){var u="https://app.felicitasmundi.com/communitas-aeterna-prova/strumento.html?v=obiettivi";
  if(navigator.share){navigator.share({title:"Abitare · FelicitasMundi",url:u}).catch(function(){});return;}
  if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){var b=$("#abx-cond");if(b){b.textContent="Copiato";setTimeout(function(){if($("#abx-cond"))$("#abx-cond").textContent="Condividi";},1500);}});}

function vObiettivi(){
  if(!io.id||window.fmObTutti){vObiettiviTutti();return;}
  var c=$("#corpo"),guido=settGuido(),fmt={timeZone:"Europe/Rome"},oggi=new Date().toLocaleDateString("sv-SE",fmt);
  var d0=new Date(oggi+"T12:00"),lun=new Date(d0);lun.setDate(d0.getDate()-((d0.getDay()+6)%7));var dom=new Date(lun);dom.setDate(lun.getDate()+6);
  var domS=dom.toLocaleDateString("sv-SE"),gm={day:"numeric",month:"long"},GG=["lun","mar","mer","gio","ven","sab","dom"],giorni=[];
  for(var i=0;i<7;i++){var g=new Date(lun);g.setDate(lun.getDate()+i);giorni.push(g.toLocaleDateString("sv-SE"));}
  c.innerHTML='<div class="abx">'+
    '<div class="abx-testa"><div><span class="abx-sopra">Settimana dal '+esc(lun.toLocaleDateString("it-IT",gm))+' al '+esc(dom.toLocaleDateString("it-IT",gm))+'</span><h1>Abitare</h1></div>'+
      '<button type="button" class="abx-cond" id="abx-cond">Condividi</button></div>'+
    '<div id="abx-op"></div>'+
    '<button type="button" class="abx-ag abx-v" data-abx="ob"><span class="abx-ag-t"><b>Agenda</b><span aria-hidden="true">›</span></span><span class="abx-gg">'+
      giorni.map(function(d,k){return '<span'+(d===oggi?' class="oggi"':'')+' data-g="'+d+'">'+GG[k]+'<b>'+(+d.slice(8))+'</b><u></u></span>';}).join("")+'</span></button>'+
    '<button type="button" class="abx-v exx-bl exx-ponti" data-abx="ponti" style="--k:var(--fm-oro)"><span class="exx-h"><b>Ponti per l\'autosufficienza</b><span aria-hidden="true">›</span></span>'+
      '<span class="abx-p15">'+ABX_PONTI.map(function(n,i){return '<span style="--k:var(--fm-'+ABX_PONTI_EL[i]+')"><i>'+(i+1)+'</i>'+esc(n)+'</span>';}).join("")+'</span></button>'+
    (typeof intPuo==="function"&&intPuo()?'<div class="abx-bento" id="abx-bento"><button type="button" class="abx-cd larga" id="abx-int" style="--k:var(--fm-oro)"><span class="abx-su"><span class="int-ic">▤</span><span class="abx-fr">›</span></span><b>Integrator</b><small>Sistema informativo e gestionale</small></button></div>':'')+
    '</div>';
  legaVai(c);
  $("#abx-cond").onclick=abxCondividi;
  /* 16/12 Gab: «abitare diventa sempre piu un area dedicata all autosufficienza» · «in abitare può esserci l agenda generica da guardare
     per sapere cosa c e in giro» · «ponti rimane su abitare». Libro contabile, Contatti, Contenuti, Obiettivi, I miei prodotti, Cassa,
     Da confermare, Voci dell'indice, Persone e le azioni sono in Integrator (38d-integrator.js). */
  var ib=$("#abx-int");if(ib)ib.onclick=function(){vai("integrator");};
  abxOperativo(guido);
  /* i puntini della settimana: gli incontri in agenda */
  agLeggi().then(function(l){if(vista!=="obiettivi")return;(l||[]).forEach(function(x){abxPunto(x.giorno,"acqua");});},function(){});
  c.querySelectorAll("[data-abx]").forEach(function(b){b.onclick=function(){var k=b.getAttribute("data-abx");if(k==="ob"){intAgenda(false);return;}abxApri(k,guido);};});
}
function abxPunto(g,el){var u=document.querySelector('.abx-gg [data-g="'+g+'"] u');if(!u||u.children.length>=3)return;u.insertAdjacentHTML("beforeend",'<i style="--k:var(--fm-'+el+')"></i>');}
function abxBento(guido,puoi){
  var b=$("#abx-bento");if(!b)return;var chiusa=puoi===false;
  /* 14/12 Gab: «i miei prodotti è abitare»; Richieste e Team passano a ESPANDI («come posso evolvere») */
  b.innerHTML='<span id="abx-prod" hidden></span>'+abxCard("libro","oro","libro","Libro contabile",chiusa,true)+abxCard("ct","acqua","ct","Contatti",chiusa)+
    abxCard("mc","terra","mc","Contenuti",chiusa)+abxCard("ob","etere","ob","Obiettivi",chiusa,true);
  if(io.id)leggiTeam().then(function(l){var e=$("#abx-prod");if(!e||!(io.nucleo||(l||[]).some(function(t){return t.nome==="Vicinati del Cibo"||t.nome==="Felicitas Festival";})))return;
    e.outerHTML=abxCard("prod","terra","prod","I miei prodotti",false,true);var x=b.querySelector('[data-abx="prod"]');if(x)x.onclick=function(){mieiProdotti();};},function(){});
  b.dataset.chiusa=chiusa?"1":"";
  b.querySelectorAll("[data-abx]").forEach(function(x){x.onclick=function(){abxApri(x.getAttribute("data-abx"),guido);};});
}
function abxApri(k,guido){
  var chiusa=$("#abx-bento")&&$("#abx-bento").dataset.chiusa==="1";
  if(k==="prod"){mieiProdotti();return;}
  if(k==="cassa"){vai("cassa");return;}
  if(k==="voci"){abxFoglio("Voci dell'indice",'<section id="esp-voci-s"><div id="esp-voci"><p class="nota">Un momento…</p></div></section>'+
      '<h3 class="abx-sotto">Da mettere nel Cervello</h3><div id="tm-attesa"></div>',"etere");vociIndice();daApprovare();return;}
  if(k==="iscr"){abxFoglio("Iscritti Felicitas Festival",'<section id="esp-iscr-s"><div id="esp-iscr"><p class="nota">Un momento…</p></div><div id="esp-iscr-l"></div></section>',"fuoco");iscritti();return;}
  if(chiusa&&/^(team|ct|mc|ob|libro)$/.test(k)){
    var tt={team:"Team e chat",ct:"Contatti",mc:"Contenuti",ob:"Obiettivi",libro:"Libro contabile"}[k];
    var w=abxFoglio(tt,'<p class="abx-t">Si apre col Karma Yoga.</p><button type="button" class="abx-oro" id="abx-karma">Karma Yoga ›</button>');
    $("#abx-karma").onclick=function(){abxChiudi();if(typeof comeFunzionaPrat==="function")comeFunzionaPrat();};return;}
  if(k==="ponti"){abxFoglio("Ponti per l'autosufficienza",AB_PONTI.map(function(t){return '<p class="abx-t">'+esc(t)+'</p>';}).join("")+
      '<div class="abx-p15 grande">'+ABX_PONTI.map(function(n,i){return '<span style="--k:var(--fm-'+ABX_PONTI_EL[i]+')"><i>'+(i+1)+'</i>'+esc(n)+'</span>';}).join("")+'</div>',"oro");return;}
  if(k==="ob"){var w=abxFoglio("Obiettivi",'<div id="sett-mie"><p class="nota">Un momento…</p></div><div id="sett-app"></div>'+
      '<div class="abx-tasti"><button type="button" class="abx-oro" id="sett-fissa">Fissa un incontro</button>'+(guido?'<button type="button" class="abx-oro" id="sett-crea">Crea un obiettivo</button>':'')+'<button type="button" class="abx-vuoto" id="sett-tutti">Storico ›</button></div>',"etere");
    var oggi=new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Rome"}),d0=new Date(oggi+"T12:00"),dom=new Date(d0);dom.setDate(d0.getDate()+(7-((d0.getDay()+6)%7))-1);var domS=dom.toLocaleDateString("sv-SE");
    $("#sett-fissa").onclick=function(){abxChiudi();agFissa(null,vObiettivi);};
    $("#sett-tutti").onclick=function(){abxChiudi();settApriTutti(false);};
    if(guido)$("#sett-crea").onclick=function(){abxChiudi();settApriTutti(true);};
    agLeggi().then(function(l){var e=$("#sett-app");if(!e||!l)return;var q=l.filter(function(x){return x.giorno>=oggi&&x.giorno<=domS;});
      e.innerHTML=q.length?'<p class="et" style="margin:12px 0 6px">Incontri della settimana</p>'+agElenco(q):'';agLegaAnnulla(e,vObiettivi);});
    settMie().then(function(l){var e=$("#sett-mie");if(!e)return;l=l.filter(function(x){return !x.entro_il||String(x.entro_il).slice(0,10)<=domS;});
      l.sort(function(a,b){return (settScaduta(b)?1:0)-(settScaduta(a)?1:0);});settLista(e,l,false);});
    return;}
  if(k==="team"){abxFoglio("Team e chat",'<div id="sett-tm"><p class="nota">Un momento…</p></div>',"aria");
    leggiTeam().then(function(l){var e=$("#sett-tm");if(!e)return;
      if(!l||!l.length){e.innerHTML='<p class="nota">Nessun team, per ora.</p>';return;}
      e.innerHTML='<div class="tm-lista">'+l.map(function(t){
        return '<button type="button" class="tm-ch" data-team="'+esc(t.team_id)+'"><span class="tm-seg" aria-hidden="true">'+esc(iniziale(t.nome))+'</span><span class="tm-mezzo"><b>'+esc(t.nome)+'</b></span>'+
          '<span class="tm-dx">'+(t.non_letti?'<em aria-label="'+t.non_letti+' da leggere">'+t.non_letti+'</em>':'')+'</span></button>';}).join("")+'</div>';
      e.querySelectorAll("[data-team]").forEach(function(b){b.onclick=function(){abxChiudi();team.id=b.getAttribute("data-team");team.tipo="team";vai("team");};});});
    return;}
  if(k==="ct"){abxFoglio("Contatti",'<div id="ab-ct"><p class="nota">Un momento…</p></div>',"acqua");
    if(typeof abContatti==="function")abContatti();
    var n=0,t=setInterval(function(){var d=document.querySelector("#ab-ct details");if(d){d.open=true;d.classList.add("abx-dentro");clearInterval(t);}if(++n>40)clearInterval(t);},150);
    return;}
  if(k==="mc"){abxFoglio("Contenuti",'<div class="ab-p"><div id="ab-mc-l"></div></div><p class="nota" id="abx-mc-v">Niente qui, per ora.</p>',"terra");
    var b=$("#ab-mc-l");mcCarica(b);
    new MutationObserver(function(){var v=$("#abx-mc-v");if(v&&b.innerHTML.trim())v.remove();}).observe(b,{childList:true});
    return;}
  if(k==="libro"){if(typeof abxLibro==="function")abxLibro();return;}
  if(k==="dir"){abxFoglio("Vai in diretta",vaiDirettaHTML(),"fuoco");vaiDirettaLega();return;}
  if(k==="pers"){abxFoglio("Persone",'<div id="sett-pers"><p class="nota">Un momento…</p></div>'+
      '<div class="abx-tasti">'+(io.nucleo?'<button type="button" class="abx-oro" data-vai="persone">Persone</button>':'')+'<button type="button" class="abx-oro" data-vai="staff">Aggiungi una persona</button>'+
      (io.nucleo?'<button type="button" class="abx-vuoto" data-vai="createam">Crea un team</button><button type="button" class="abx-vuoto" data-vai="plancia">Chi vede cosa</button>':'')+'</div>',"aria");
    var f=$("#abx-foglio");f.querySelectorAll("[data-vai]").forEach(function(x){x.onclick=function(){abxChiudi();vai(x.getAttribute("data-vai"));};});
    settPersone().then(function(v){var e=$("#sett-pers");if(!e)return;
      e.innerHTML=v.l.length?v.l.map(function(x){return settRiga(x,v.conta);}).join(""):'<div class="card"><span class="m">Niente qui.</span></div>';});
    return;}
}
/* la fascia in cima per chi ha un ruolo o è nel nucleo: prima stava a righe sopra le card (abitareOperativo) */
function abxOperativo(guido){
  var c=$("#abx-op");if(!c||!io.id)return;
  var T=[];
  T.push('<span id="abx-t-conf"></span><span id="abx-t-voci"></span><span id="abx-t-iscr"></span><span id="abx-t-cassa"></span>');
  /* 16/12: le altre tessere sono nel Gestionale di Integrator. 17/12 Gab: «usando integrator non devi piu andare in abitare per entrare
     nella tua diretta» → «Vai in diretta» è nella Radio di Integrator (38e-radio.js): qui non resta niente. */
  c.innerHTML='';return;
  c.innerHTML='<p class="abx-et" style="--k:var(--fm-'+(io.nucleo?'etere':'fuoco')+')">'+(io.nucleo?'Nucleo':'Per chi opera')+'</p><div class="abx-op" id="abx-op-in">'+T.join("")+'</div>';
  function lega(){c.querySelectorAll("[data-abx-t]").forEach(function(b){b.onclick=function(){abxApri(b.getAttribute("data-abx-t"),guido);};});}
  lega();
  return;
  function metti(id,html){var e=$(id);if(!e){var w=$("#abx-op-in");if(!w)return;w.insertAdjacentHTML("beforeend",html);return;}e.outerHTML=html;}
  /* le richieste da seguire stanno in ESPANDI dal 14/12 (17b-espandi-card.js) */
  if(io.nucleo||(io.ruoli||[]).some(function(r){return r.ruolo==="eventi";})){abxFasciaSu();
    metti("#abx-t-iscr",'<button type="button" class="abx-tile" data-abx-t="iscr" style="--k:var(--fm-fuoco)"><strong>›</strong><b>Iscritti Felicitas Festival</b></button>');lega();}
  if(io.coordina||(io.ruoli||[]).some(function(r){return r.funzione==="logistica";})){abxFasciaSu();
    metti("#abx-t-cassa",'<button type="button" class="abx-tile" data-abx-t="cassa" style="--k:var(--fm-oro)"><strong>›</strong><b>Cassa</b></button>');lega();}
  /* da confermare: prodotti e iscrizioni (come contaProposte) */
  var ok=function(r){return (r&&!r.error&&r.data)||[];};
  Promise.all([db.rpc("fm_prodotti_proposte").then(ok,function(){return [];}),db.rpc("fm_ingressi_da_confermare").then(ok,function(){return [];})]).then(function(x){
    if(vista!=="obiettivi")return;var n=x[0].length+x[1].length;if(!n&&!io.nucleo)return;
    abxFasciaSu();
    metti("#abx-t-conf",'<button type="button" class="abx-tile'+(n?' pieno':'')+'" id="abx-t-conf-b" style="--k:var(--fm-oro)"><strong>'+n+'</strong><b>Da confermare</b></button>');
    var b=$("#abx-t-conf-b");if(b)b.onclick=function(){prodottiDaConfermare();};});
  if(io.nucleo)db.from("cervello_proposte").select("id",{count:"exact",head:true}).eq("stato","in_attesa").is("squadra_id",null).then(function(r){
    var k=(r&&!r.error&&r.count)||0;if(!k||vista!=="obiettivi")return;
    metti("#abx-t-voci",'<button type="button" class="abx-tile" id="abx-t-voci-b" style="--k:var(--fm-etere)"><strong>'+k+'</strong><b>Voci dell\'indice</b></button>');
    var b=$("#abx-t-voci-b");if(b)b.onclick=function(){abxApri("voci",settGuido());};},function(){});
}
function abxFasciaSu(){var c=$("#abx-op");if(!c||c.querySelector(".abx-et"))return;
  c.insertAdjacentHTML("afterbegin",'<p class="abx-et" style="--k:var(--fm-fuoco)">Per chi opera</p>');}

document.head.insertAdjacentHTML("beforeend","<style>"+
":root{--fm-etere:#B08AE0;--fm-acqua:#6FA8D6;--fm-terra:#C9A15A;--fm-fuoco:#E07A55;--fm-aria:#8DBF5E;--fm-oro:#D4AF6A}"+
".abx{display:flex;flex-direction:column;gap:14px;max-width:640px;min-width:0;width:100%;box-sizing:border-box;margin:0 auto;color:#F5F0E6;font-family:'DM Sans',system-ui,sans-serif}"+
".abx button{font:inherit;color:inherit;cursor:pointer}"+
".abx-testa{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}"+
".abx-sopra{display:block;font:italic 500 19px/1.2 'Cormorant Garamond',Georgia,serif;color:#f3dca6}"+
".abx h1{margin:2px 0 0;font:600 46px/1 'Cormorant Garamond',Georgia,serif;background:linear-gradient(90deg,#F5F0E6,#f3dca6);-webkit-background-clip:text;background-clip:text;color:transparent}"+
".abx-cond{flex:none;min-height:44px;padding:0 18px;border-radius:99px;border:0;background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430!important;font-weight:600!important;font-size:16px!important;box-shadow:0 8px 22px rgba(212,175,106,.35)}"+
".abx-v,.abx-cd,#abx-foglio .abx-fo-in{background:linear-gradient(160deg,rgba(255,255,255,.11),rgba(255,255,255,.055));border:1px solid rgba(255,255,255,.13);border-radius:26px;box-shadow:0 24px 50px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.09)}"+
".abx-et{margin:2px 4px -6px;font-size:13px;letter-spacing:.16em;text-transform:uppercase;color:var(--k)}"+
".abx>*{min-width:0}#abx-op{min-width:0;max-width:100%}.abx-op{display:flex;gap:10px;overflow-x:auto;margin:0 -16px;padding:2px 16px 12px;scrollbar-width:none}.abx-op::-webkit-scrollbar{display:none}"+
".abx-tile{flex:none;width:136px;min-height:100px;padding:13px;border-radius:22px;display:flex;flex-direction:column;justify-content:space-between;gap:6px;text-align:left;background:linear-gradient(160deg,rgba(255,255,255,.13),rgba(255,255,255,.04));border:1px solid color-mix(in srgb,var(--k,#D4AF6A) 60%,transparent);box-shadow:0 0 26px color-mix(in srgb,var(--k,#D4AF6A) 26%,transparent)}"+
".abx-tile.larga{width:182px}.abx-tile b{font:600 20px/1.08 'Cormorant Garamond',serif}.abx-tile small{display:block;font-size:14px;color:rgba(245,240,230,.72)}"+
".abx-tile strong{font:600 32px/1 'Cormorant Garamond',serif;color:var(--k);text-shadow:0 0 16px var(--k)}"+
".abx-tile.pieno{background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430!important}.abx-tile.pieno strong{color:#0a1430;text-shadow:none}.abx-tile.pieno small{color:rgba(10,20,48,.78)}"+
".abx-tile.live{background:radial-gradient(120% 100% at 20% 0%,#ff9a6b,#d8483f 55%,#8f2639);border:0;box-shadow:0 12px 34px rgba(224,90,70,.55)}"+
".abx-tile.live strong i{display:block;width:12px;height:12px;border-radius:50%;background:#fff;box-shadow:0 0 0 6px rgba(255,255,255,.22),0 0 0 12px rgba(255,255,255,.08)}"+
".abx-ag{display:flex;flex-direction:column;gap:10px;padding:14px;text-align:left;width:100%}"+
".abx-ag-t{display:flex;justify-content:space-between;align-items:baseline}.abx-ag-t b{font:600 24px/1.1 'Cormorant Garamond',serif;color:#f3dca6}.abx-ag-t span{color:#D4AF6A;font-size:20px}"+
".abx-gg{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;text-align:center}"+
".abx-gg>span{padding:6px 0;border-radius:14px;font-size:11px;letter-spacing:.06em;color:rgba(245,240,230,.72);text-transform:uppercase}"+
".abx-gg>span b{display:block;font:600 22px/1.1 'Cormorant Garamond',serif;color:#F5F0E6;text-transform:none}"+
".abx-gg>span.oggi{background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430;box-shadow:0 0 18px rgba(212,175,106,.55)}.abx-gg>span.oggi b{color:#0a1430}"+
".abx-gg u{display:flex;gap:3px;justify-content:center;min-height:5px;margin-top:3px;text-decoration:none}.abx-gg u i{width:5px;height:5px;border-radius:50%;background:var(--k);box-shadow:0 0 6px var(--k)}"+
".abx-p15{display:grid;grid-template-columns:repeat(5,1fr);gap:12px 4px;text-align:center}"+
".abx-p15>span{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:10.5px;line-height:1.1;color:rgba(245,240,230,.72);hyphens:manual}"+
".abx-p15 i{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font:600 15px 'Cormorant Garamond',serif;font-style:normal;color:#0a1430;background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--k) 60%,#fff),var(--k) 55%,color-mix(in srgb,var(--k) 40%,#0a1430));box-shadow:0 0 16px color-mix(in srgb,var(--k) 70%,transparent)}"+
".abx-p15.grande>span{font-size:14px}.abx-p15.grande i{width:48px;height:48px}"+
".abx-bento{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}"+
".abx-cd{position:relative;overflow:hidden;min-height:110px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:8px;text-align:left}"+
".abx-cd::before{content:'';position:absolute;width:150px;height:150px;border-radius:50%;right:-55px;top:-65px;background:var(--k);filter:blur(42px);opacity:.4;pointer-events:none}"+
".abx-cd.larga{grid-column:span 2;min-height:84px}"+
".abx-cd b{position:relative;font:600 25px/1.05 'Cormorant Garamond',serif}.abx-cd small{position:relative;font-size:14px;color:rgba(245,240,230,.72)}"+
".abx-su{position:relative;display:flex;justify-content:space-between;align-items:center}.abx-fr{color:var(--k);font-size:18px}"+
".abx-ic{width:32px;height:32px;stroke:var(--k);fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 8px color-mix(in srgb,var(--k) 70%,transparent))}"+
".abx-cd.chiusa{opacity:.6;filter:saturate(.45)}"+
".abx-az{display:flex;justify-content:space-around;gap:8px;text-align:center}"+
".abx-az button{flex:1;display:flex;flex-direction:column;align-items:center;gap:7px;background:none;border:0;font-size:14px;line-height:1.15;color:rgba(245,240,230,.75)}"+
".abx-az i{display:grid;place-items:center;width:58px;height:58px;border-radius:50%;font-style:normal;font-size:23px;color:#f3dca6;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.16),rgba(255,255,255,.04));border:1px solid rgba(212,175,106,.35);box-shadow:0 0 20px rgba(212,175,106,.15)}"+

"#abx-foglio{position:fixed;top:0;left:0;right:0;bottom:0;z-index:9;background:rgba(5,11,31,.72);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);display:flex;flex-direction:column;align-items:center;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding-top:8vh;box-sizing:border-box}"+
"#abx-foglio .abx-fo-in{width:100%;max-width:640px;margin-top:auto;flex:none;box-sizing:border-box;border-radius:28px 28px 0 0;padding:16px 18px calc(24px + env(safe-area-inset-bottom,0px));background:linear-gradient(180deg,#1a2148,#0f1a40);border-color:color-mix(in srgb,var(--k) 45%,transparent);color:#F5F0E6;font-family:'DM Sans',system-ui,sans-serif}"+
"#abx-foglio h2{margin:8px 0 12px;font:600 32px/1.05 'Cormorant Garamond',serif;color:var(--k)}"+
".abx-torna{background:none;border:0;color:#f3dca6;font:inherit;font-size:17px;cursor:pointer;padding:6px 0}"+
".ge-pag{margin-bottom:12px}.ge-testa .abx-torna{display:block;margin:0 0 4px}.ge-testa h1{font-size:40px;line-height:1.05}"+
".abx-t{font-size:18px;line-height:1.45;margin:0 0 10px}"+
".abx-oro{min-height:48px;padding:0 22px;border-radius:16px;border:0;background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430;font:inherit;font-weight:600;font-size:17px;cursor:pointer}"+
"#abx-foglio .abx-dentro>summary{display:none}#abx-foglio .abx-dentro{border:0;background:none;margin:0}#abx-foglio .abx-dentro .st-in{padding:0}"+
"body.abx-aperto{overflow:hidden}"+
".abx-tasti{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}.abx-vuoto{min-height:48px;padding:0 20px;border-radius:16px;border:1px solid rgba(212,175,106,.5);background:rgba(255,255,255,.05);color:#f3dca6;font:inherit;font-weight:600;font-size:17px;cursor:pointer}"+
".abx-sotto{margin:18px 0 8px;font:600 22px/1.1 'Cormorant Garamond',serif;color:#f3dca6}"+
"</style>");
