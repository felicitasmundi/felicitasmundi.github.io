/* AGGIORNAMENTI DEL TEAM · SQL 426, scelta 4 di Gab 19/12 00:11 «ok tutto»:
   lo mandano i ruoli del team (responsabile o capofila) e il nucleo; avvisa tutto il team; «Letto da» lo vede solo chi l'ha mandato.
   Sta in cima allo spazio del team, sopra la chat. Senza la SQL 426 non compare niente. */
var AGG={team:null,lista:[],letti:{},guido:false,scrivo:false};
function aggTeam(id){
  var box=$("#tc-agg");if(!box||!db)return;
  AGG.team=id;
  Promise.all([
    db.from("team_aggiornamenti").select("id,testo,creato_da,creato_il").eq("squadra_id",id).order("creato_il",{ascending:false}).limit(5)
      .then(function(r){return r&&!r.error?(r.data||[]):null;},function(){return null;}),
    db.rpc("fm_guida_il_team",{p_squadra:id}).then(function(r){return !!(r&&!r.error&&r.data===true);},function(){return false;})
  ]).then(function(v){
    if(vista!=="team"||team.id!==id||v[0]===null)return;
    AGG.lista=v[0];AGG.guido=v[1];
    var ids=AGG.lista.map(function(a){return a.id;});
    var letti=ids.length?db.from("team_aggiornamenti_letti").select("aggiornamento_id,persona_id").in("aggiornamento_id",ids)
      .then(function(r){return (r&&!r.error&&r.data)||[];},function(){return [];}):Promise.resolve([]);
    return Promise.all([letti,leggiNomi(AGG.lista.map(function(a){return a.creato_da;}))]).then(function(w){
      if(vista!=="team"||team.id!==id)return;
      AGG.letti={};w[0].forEach(function(x){(AGG.letti[x.aggiornamento_id]=AGG.letti[x.aggiornamento_id]||[]).push(x.persona_id);});
      aggDisegna();
    });
  });
}
function aggDisegna(){
  var box=$("#tc-agg");if(!box)return;
  if(!AGG.lista.length&&!AGG.guido){box.innerHTML="";return;}
  box.innerHTML='<div class="agg">'+
    (AGG.guido?(AGG.scrivo?'<div class="agg-scrivi"><textarea id="agg-testo" maxlength="2000" rows="3" aria-label="Aggiornamento"></textarea>'+
        '<div class="agg-az"><button type="button" class="agg-oro" id="agg-manda">Manda al team</button><button type="button" class="agg-vuoto" id="agg-annulla">Annulla</button></div><p class="agg-err" id="agg-err" aria-live="polite"></p></div>'
      :'<button type="button" class="agg-oro agg-largo" id="agg-apri">Scrivi un aggiornamento</button>'):'')+
    (AGG.lista.length?'<p class="agg-et">Aggiornamenti</p>'+AGG.lista.map(function(a){
      var l=AGG.letti[a.id]||[],mio=a.creato_da===io.id,letto=l.indexOf(io.id)>=0;
      return '<div class="agg-cd"><div class="agg-su"><b>'+esc(nomi[a.creato_da]||"")+'</b><span>'+esc(quandoTm(a.creato_il))+'</span><em>Aggiornamento</em></div>'+
        '<p class="agg-t">'+esc(a.testo)+'</p>'+
        (mio?'<p class="agg-letto">Letto da '+Math.max(0,l.filter(function(p){return p!==io.id;}).length)+'</p>'
          :(letto?'':'<button type="button" class="agg-vuoto" data-agg-letto="'+esc(a.id)+'">Ho letto</button>'))+'</div>';
    }).join(""):'')+'</div>';
  var ap=$("#agg-apri");if(ap)ap.onclick=function(){AGG.scrivo=true;aggDisegna();var t=$("#agg-testo");if(t)t.focus();};
  var an=$("#agg-annulla");if(an)an.onclick=function(){AGG.scrivo=false;aggDisegna();};
  var m=$("#agg-manda");if(m)m.onclick=function(){var t=$("#agg-testo"),x=String(t.value||"").trim(),e=$("#agg-err");
    if(!x){e.textContent="Scrivi l'aggiornamento.";t.focus();return;}
    m.disabled=true;e.textContent="";
    db.rpc("fm_team_aggiorna",{p_squadra:AGG.team,p_testo:x}).then(function(r){m.disabled=false;
      if(r&&r.error){e.textContent=errore(r.error);return;}if(r.data!=="ok"){e.textContent=r.data;return;}
      AGG.scrivo=false;aggTeam(AGG.team);},function(x2){m.disabled=false;e.textContent=errore(x2);});};
  box.querySelectorAll("[data-agg-letto]").forEach(function(b){b.onclick=function(){b.disabled=true;
    db.rpc("fm_team_aggiornamento_letto",{p_aggiornamento:b.getAttribute("data-agg-letto")}).then(function(){aggTeam(AGG.team);},function(){b.disabled=false;});};});
}
document.head.insertAdjacentHTML("beforeend","<style>"+
"#tc-agg:empty{display:none}.agg{display:flex;flex-direction:column;gap:10px;margin:8px 0 12px}"+
".agg-et{margin:6px 2px 0;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#D4AF6A}"+
".agg-cd{background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.02));border:1px solid rgba(212,175,106,.28);border-radius:20px;padding:14px 16px;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}"+
".agg-su{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 10px;font-size:15px;color:rgba(245,240,230,.7)}.agg-su b{color:#f3dca6}"+
".agg-su em{margin-left:auto;font-style:normal;font-size:12px;letter-spacing:.12em;text-transform:uppercase;border:1px solid rgba(212,175,106,.55);border-radius:99px;padding:3px 10px;color:#f3dca6}"+
".agg-t{margin:8px 0 6px;font-size:18px;line-height:1.45;color:#F5F0E6;white-space:pre-wrap;overflow-wrap:anywhere}"+
".agg-letto{margin:0;font-size:15px;color:rgba(245,240,230,.65)}"+
".agg-oro,.agg-vuoto{min-height:44px;padding:0 18px;border-radius:99px;font:inherit;font-size:16px;cursor:pointer}"+
".agg-oro{border:0;background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430;font-weight:600}.agg-largo{width:100%;min-height:52px;font-size:17px}"+
".agg-vuoto{border:1px solid rgba(212,175,106,.5);background:rgba(255,255,255,.04);color:#f3dca6}"+
".agg-scrivi textarea{width:100%;box-sizing:border-box;min-height:96px;border-radius:16px;border:1px solid rgba(212,175,106,.4);background:rgba(10,20,48,.6);color:#F5F0E6;font:inherit;font-size:17px;padding:12px}"+
".agg-az{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.agg-err{margin:6px 0 0;color:#E07A55;font-size:15px}"+
"</style>");
