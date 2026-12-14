/* ═══ ESPANDI A CARD · thread «Ridisegnare Abitare a card» · 14/12/2026 ═══
   Divisione dei cinque tasti decisa da Gab il 14/12: ESPANDI = come posso evolvere. Qui stanno le richieste da seguire (per chi opera),
   l'Assistenza comunitaria integrata (spirituale e terapeutica), i Ponti per l'autosufficienza e i team; le sei porte restano in una riga
   piccola sotto il titolo (scelta sulla scheda). Stesso stile di Abitare (38b-abitare-card.js): ogni card apre un foglio. */
function vEspandiCard(){
  var c=$("#corpo");abxChiudi();
  c.innerHTML='<div class="abx exx">'+
    '<div class="abx-testa"><div><span class="abx-sopra">Espandi il modo in cui vivi</span><h1>ESPANDI</h1></div>'+
      '<button type="button" class="abx-cond" id="exx-cond">Condividi</button></div>'+
    '<div class="exx-porte" role="list">'+EP_ORD.map(function(p){
      return '<button type="button" role="listitem" data-exp="'+p+'"><svg viewBox="0 0 40 40" aria-hidden="true">'+EP_ICO[p]+'</svg><span>'+EP_NOME[p]+'</span></button>';}).join("")+'</div>'+
    '<div id="exx-op"></div>'+
    '<div class="abx-v exx-bl" style="--k:var(--fm-fuoco)"><h2>Assistenza comunitaria integrata</h2><p class="exx-tenue">spirituale e terapeutica</p>'+
      '<div class="exx-righe">'+
        '<button type="button" class="exx-r" id="exx-prat" style="--k:var(--fm-etere)"><i></i><b>Praticantato Antaḥkaraṇa</b><span aria-hidden="true">›</span></button>'+
        (io.id?'<button type="button" class="exx-r" id="exx-mie" style="--k:var(--fm-fuoco)"><i></i><b>Le mie richieste</b><span aria-hidden="true">›</span></button>':'')+
        '<button type="button" class="exx-r" id="exx-perc" style="--k:var(--fm-acqua)"><i></i><b>Percorsi</b><span aria-hidden="true">›</span></button>'+
      '</div></div>'+
    '<button type="button" class="abx-v exx-bl exx-ponti" id="exx-ponti" style="--k:var(--fm-oro)"><span class="exx-h"><b>Ponti per l\'autosufficienza</b><span aria-hidden="true">›</span></span>'+
      '<span class="abx-p15">'+ABX_PONTI.map(function(n,i){return '<span style="--k:var(--fm-'+ABX_PONTI_EL[i]+')"><i>'+(i+1)+'</i>'+esc(n)+'</span>';}).join("")+'</span></button>'+
    (io.id?'<div class="abx-v exx-bl" id="exx-team" style="--k:var(--fm-aria)"><h2>Team</h2><div class="exx-righe" id="exx-tm"><p class="nota">Un momento…</p></div></div>'+
      '<div class="abx-az"><button type="button" id="exx-pub"><i aria-hidden="true">✎</i>Pubblica</button></div>':'')+
    scTasto("exx-scarica")+
    '</div>';
  $("#exx-cond").onclick=function(){var u="https://app.felicitasmundi.com/communitas-aeterna-prova/strumento.html?v=azione";
    if(navigator.share){navigator.share({title:"ESPANDI · FelicitasMundi",url:u}).catch(function(){});return;}
    if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){var b=$("#exx-cond");if(b){b.textContent="Copiato";setTimeout(function(){if($("#exx-cond"))$("#exx-cond").textContent="Condividi";},1500);}});};
  c.querySelectorAll("[data-exp]").forEach(function(b){b.onclick=function(){exxPorta(b.getAttribute("data-exp"));};});
  $("#exx-prat").onclick=function(){pagApri("praticantato.html");};
  $("#exx-perc").onclick=function(){vai("assistenza");};
  if($("#exx-mie"))$("#exx-mie").onclick=function(){abxFoglio("Le mie richieste",'<div id="ass-mie"><p class="nota">Un momento…</p></div>',"fuoco");assMie();};
  $("#exx-ponti").onclick=function(){abxApri("ponti");};
  if($("#exx-pub"))$("#exx-pub").onclick=function(){M.tipo="";M.fatto=null;M.msg="";vai("megafono");};
  epCarica();
  if(io.id){exxOperativo();exxTeam();}
  /* di ritorno dall'accesso: la porta e la riga toccate da ospite si riaprono */
  var q=null;try{q=new URLSearchParams(location.search);}catch(er){}
  var qp=q&&q.get("porta"),qr=q&&+q.get("riga");
  if(qp&&EP_NOME[qp]){exxPorta(qp);if(qr&&io.id)epVai(qp,qr);
    try{history.replaceState(history.state,"",location.pathname+"?v=azione");}catch(er){}}
}
/* ogni porta si apre in un foglio, con le righe del suo livello (espandi_righe, SQL 361) */
function exxPorta(p){
  abxFoglio(EP_NOME[p],'<div id="ep-det" class="exx-det"></div>',"oro");
  ep.porta=null;epPorta(p);
}
/* per chi opera: le richieste da seguire (prima in cima ad Abitare) */
function exxOperativo(){
  var c=$("#exx-op");if(!c||!db)return;
  Promise.all([db.rpc("fm_team_mutuo_aiuto"),leggiTeam()]).then(function(v){var tid=v[0]&&!v[0].error&&v[0].data,l=v[1]||[];
    if(!tid||!(io.nucleo||l.some(function(t){return t.team_id===tid;})))return;
    return db.rpc("fm_assistenza_coda").then(function(r){var e=$("#exx-op");if(!e||vista!=="azione")return;var q=(r&&!r.error&&r.data)||[];
      var nu=q.filter(function(x){return !x.seguita_da&&!x.letta;}).length,pr=q.filter(function(x){return !!x.seguita_da;}).length;
      e.innerHTML='<p class="abx-et" style="--k:var(--fm-fuoco)">Per chi opera</p><div class="abx-op"><button type="button" class="abx-tile larga'+(nu?' pieno':'')+'" id="exx-ric" style="--k:var(--fm-fuoco)">'+
        '<strong>'+nu+' · '+pr+'</strong><span><b>Le richieste da seguire</b><small>Nuove · In carico</small></span></button></div>';
      $("#exx-ric").onclick=function(){team.id=tid;team.tipo="team";vai("team");};});}).catch(function(){});
}
/* i team: col Karma Yoga si entra, prima si vede il lucchetto */
function exxTeam(){
  var guido=settGuido();
  Promise.all([leggiTeam().catch(function(){return [];}),
    guido?Promise.resolve(true):db.rpc("fm_karma_mio").then(function(r){return r&&!r.error&&r.data==="puoi";},function(){return false;})]).then(function(v){
    var e=$("#exx-tm");if(!e||vista!=="azione")return;var l=v[0]||[],puoi=v[1];
    if(!puoi){e.innerHTML='<p class="abx-t">Si apre col Karma Yoga.</p><div class="abx-tasti"><button type="button" class="abx-oro" id="exx-karma">Karma Yoga ›</button></div>';
      $("#exx-karma").onclick=function(){if(typeof comeFunzionaPrat==="function")comeFunzionaPrat();};return;}
    if(!l.length){e.innerHTML='<p class="abx-t">Nessun team, per ora.</p>';return;}
    var EL=["fuoco","terra","acqua","etere","aria","oro"];
    e.innerHTML=l.map(function(t,i){return '<button type="button" class="exx-r" data-team="'+esc(t.team_id)+'" style="--k:var(--fm-'+EL[i%EL.length]+')"><i></i><b>'+esc(t.nome)+'</b>'+
      (t.non_letti?'<em aria-label="'+t.non_letti+' da leggere">'+t.non_letti+'</em>':'<span aria-hidden="true">›</span>')+'</button>';}).join("");
    e.querySelectorAll("[data-team]").forEach(function(b){b.onclick=function(){team.id=b.getAttribute("data-team");team.tipo="team";vai("team");};});});
}
document.head.insertAdjacentHTML("beforeend","<style>"+
".exx-porte{display:flex;flex-wrap:wrap;gap:8px;margin:-2px 0 0}"+
".exx-porte button{display:flex;align-items:center;gap:6px;min-height:40px;padding:4px 12px 4px 8px;border-radius:99px;border:1px solid rgba(212,175,106,.35);background:rgba(255,255,255,.05);font-size:15px;white-space:nowrap;color:#F5F0E6}"+
".exx-porte svg{width:24px;height:24px;flex:none;fill:none;stroke:#D4AF6A;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}"+
".exx-bl{position:relative;overflow:hidden;padding:16px;text-align:left;width:100%;box-sizing:border-box}"+
".exx-bl::before{content:'';position:absolute;width:170px;height:170px;border-radius:50%;right:-60px;top:-70px;background:var(--k);filter:blur(46px);opacity:.32;pointer-events:none}"+
".exx-bl h2,.exx-h b{position:relative;margin:0;font:600 25px/1.1 'Cormorant Garamond',serif;color:#f3dca6}"+
".exx-h{position:relative;display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px}.exx-h>span{color:var(--k);font-size:20px}"+
".exx-tenue{position:relative;margin:2px 0 10px;font-size:16px;color:rgba(245,240,230,.72)}"+
".exx-righe{position:relative;display:grid;gap:8px;margin-top:8px}"+
".exx-r{display:flex;align-items:center;gap:12px;width:100%;min-height:52px;padding:10px 14px;border-radius:16px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.05);text-align:left;font-size:18px}"+
".exx-r i{flex:none;width:12px;height:12px;border-radius:50%;background:var(--k);box-shadow:0 0 10px var(--k)}"+
".exx-r b{flex:1;font-weight:500}.exx-r span{color:#D4AF6A;font-size:20px}"+
".exx-r em{font-style:normal;min-width:26px;height:26px;border-radius:13px;display:grid;place-items:center;background:#E07A55;color:#0a1430;font-weight:700;font-size:14px}"+
".exx-ponti .abx-p15{position:relative}"+
".exx .abx-tile.larga{width:220px}.exx .abx-tile span b{display:block}"+
".exx .abx-az{justify-content:center}.exx .abx-az button{flex:none;min-width:96px}"+
".exx-det .ep-box{background:none;border:0;padding:0;margin:0}.exx-det .ep-box h2{display:none}"+
".exx-det .ep-r{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1)}"+
"</style>");
