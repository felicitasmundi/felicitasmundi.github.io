/* ═══ STRISCIA DI OGGI NELL'INTESTAZIONE · 18/12/2026 ═══
   Gab 18/12: «fai in modo che se c'è una diretta in corso, o un appunttaento in giornata, l info esca in una striscia nell header, in tutte e 5 le pagine».
   Una riga sotto il marchio, uguale in Giornale, Abitare, Espandi, Emporio e Coscienza; se oggi non c'è niente non compare.
   Fonti: fm_dirette_in_programma (SQL 408, anche per chi non è entrato) e, per chi è entrato, fm_agenda (SQL 190): incontri dei suoi team,
   dirette, lezioni, eventi di oggi; le scadenze restano fuori. Si carica dopo la pagina (regola «prima il contenuto») e si rilegge ogni minuto.
   24/12: la parola «Diretta» c'è sempre, prima e durante, e la diretta di oggi porta in sala anche prima dell'orario.
   Tocco: diretta di oggi → la sala; il resto → l'Agenda (chi è entrato) o il Giornale con «Dirette in programma» (ospite). */
var so={timer:null,giro:0,primo:null};
function soOggi(){return new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Rome"});}
function soGiornoDi(t){return new Date(t).toLocaleDateString("sv-SE",{timeZone:"Europe/Rome"});}
function soDentro(){try{var x=JSON.parse(localStorage.getItem("fm_diretta")||"null");return x&&x.puntata?String(x.puntata):"";}catch(e){return "";}}
function soMisura(){if(typeof empMisura==="function")empMisura();if(typeof pagMisura==="function")pagMisura();}
function soBox(){
  var b=$("#so-str");if(b)return b;
  var t=document.querySelector("header.top");if(!t)return null;
  t.insertAdjacentHTML("beforeend",'<button type="button" class="so-str" id="so-str" aria-live="polite" hidden></button>');
  b=$("#so-str");
  b.addEventListener("transitionend",soMisura);
  b.onclick=function(){var p=so.primo;if(!p)return;
    if(p.fonte==="diretta"&&p.id){if(soDentro()===p.id)return;location.href="diretta-bozza.html?puntata="+encodeURIComponent(p.id);return;}
    if(io.id&&typeof intAgenda==="function"){intAgenda(false);return;}
    vai("giornale");};
  return b;
}
function soMostra(l){
  var b=soBox();if(!b)return;
  if(!l.length){so.primo=null;b.classList.remove("su");b.hidden=true;b.innerHTML="";soMisura();return;}
  var p=so.primo=l[0],dentro=p.onda&&soDentro()===p.id,f=AG_FONTE[p.fonte]||["","#D4AF6A"];
  var dir=p.fonte==="diretta",q=p.onda?(dentro?"Sei in diretta":"Diretta in onda"):((dir?"Diretta oggi":"Oggi")+(p.inizio_il?" "+hhmm(p.inizio_il):""));
  b.style.setProperty("--so",p.onda?"#E07A55":f[1]);
  b.innerHTML='<i class="so-p'+(p.onda?' vivo':'')+'"></i><span class="so-q">'+esc(q)+'</span><span class="so-t">'+esc(p.titolo||(p.fonte==="diretta"?"Diretta":"Appuntamento"))+'</span>'+
    (l.length>1?'<span class="so-piu">+'+(l.length-1)+'</span>':'')+(dentro?'':'<span class="so-va">'+(dir?'Entra':'')+' ›</span>');
  b.setAttribute("aria-label",q+": "+(p.titolo||"")+(l.length===2?", e un altro oggi":l.length>2?", e altri "+(l.length-1)+" oggi":""));
  if(b.hidden){b.hidden=false;requestAnimationFrame(function(){requestAnimationFrame(function(){b.classList.add("su");});});}
  soMisura();
}
function soLeggi(){
  if(!db)return;var g=++so.giro;
  var dir=diretteProgramma();
  var ag=io.id?db.rpc("fm_agenda",{p_giorni:1}).then(function(r){return r&&!r.error&&Array.isArray(r.data)?r.data:[];},function(){return [];}):Promise.resolve([]);
  Promise.all([dir,ag]).then(function(v){
    if(g!==so.giro)return;
    var ora=Date.now(),oggi=soOggi(),visti={},l=[];
    v[0].forEach(function(d){if(!d||!d.id||!d.inizio_il)return;var t=new Date(d.inizio_il).getTime(),su=t<=ora;
      if(!su&&soGiornoDi(d.inizio_il)!==oggi)return;
      visti[d.id]=1;l.push({id:String(d.id),fonte:"diretta",titolo:d.titolo,inizio_il:d.inizio_il,onda:su,t:t});});
    v[1].forEach(function(x){if(!x||x.fonte==="scadenza"||(x.giorno&&x.giorno!==oggi))return;
      if(x.fonte==="diretta"&&visti[x.id])return;
      var t=x.inizio_il?new Date(x.inizio_il).getTime():null;
      if(t&&soGiornoDi(x.inizio_il)!==oggi)return;
      if(t&&t<ora-60*60*1000)return; /* passato da più di un'ora: non è più «oggi» per la striscia */
      l.push({id:String(x.id||""),fonte:x.fonte,titolo:x.titolo,inizio_il:x.inizio_il,onda:false,t:t==null?ora+864e5:t});});
    l.sort(function(a,b){return (b.onda?1:0)-(a.onda?1:0)||a.t-b.t;});
    soMostra(l);
  });
}
function strisciaOggi(){
  soBox();
  if(!so.timer){so.timer=setInterval(function(){if(!document.hidden)soLeggi();},60000);
    document.addEventListener("visibilitychange",function(){if(!document.hidden)soLeggi();});}
  setTimeout(soLeggi,0);
}
document.head.insertAdjacentHTML("beforeend","<style>"+
  "header.top{flex-wrap:wrap}"+
  ".so-str{order:9;flex:1 0 100%;display:flex;align-items:center;gap:10px;min-height:0;max-height:0;opacity:0;overflow:hidden;margin:0;padding:0 14px;border:1px solid transparent;border-radius:18px;"+
  "background:linear-gradient(160deg,rgba(255,255,255,.11),rgba(255,255,255,.055));color:#F5F0E6;font:inherit;font-size:18px;line-height:1.25;text-align:left;cursor:pointer;"+
  "transition:max-height .35s ease,opacity .35s ease,margin .35s ease,padding .35s ease,border-color .35s ease;-webkit-tap-highlight-color:transparent}"+
  ".so-str.su{max-height:64px;opacity:1;margin:8px 0 0;padding:10px 14px;border-color:rgba(255,255,255,.13);box-shadow:inset 0 1px 0 rgba(255,255,255,.09)}"+
  ".so-str[hidden]{display:none}"+
  ".so-p{flex:none;width:10px;height:10px;border-radius:50%;background:var(--so);box-shadow:0 0 10px var(--so)}"+
  ".so-p.vivo{animation:soBatte 1.4s ease-in-out infinite}"+
  "@keyframes soBatte{50%{opacity:.35;box-shadow:0 0 2px var(--so)}}"+
  "@media (prefers-reduced-motion:reduce){.so-p.vivo{animation:none}.so-str{transition:none}}"+
  ".so-q{flex:none;color:var(--so);font-weight:600;white-space:nowrap}"+
  ".so-t{flex:1 1 auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
  ".so-piu{flex:none;padding:2px 9px;border-radius:99px;border:1px solid rgba(255,255,255,.18);font-size:16px;color:rgba(245,240,230,.8)}"+
  "@media (max-width:560px){.so-str{display:grid;grid-template-columns:auto 1fr auto;column-gap:10px;row-gap:2px}.so-str.su{max-height:88px}.so-t{grid-column:2/-1;grid-row:2}.so-piu{grid-column:3;grid-row:2}.so-t:has(+.so-piu){grid-column:2}}"+
  ".so-va{flex:none;color:#D4AF6A;font-weight:600;white-space:nowrap}"+
  "</style>");
