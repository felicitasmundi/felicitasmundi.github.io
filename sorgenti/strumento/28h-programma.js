/* La pagina di un programma con le dirette (format in mappa-pagine, sezione P): una sola per programma, uguale per tutti.
   In ordine: Condividi, copertina e chi conduce, la prossima diretta con Prenota e Donazione, le puntate uscite, quelle in arrivo, testi e foto.
   Tutto viene dalle dirette e dalle registrazioni: qui non c'è scritto nessun titolo né orario di un programma. */
function pgRoma(n){var r="";[[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]].forEach(function(x){while(n>=x[0]){r+=x[1];n-=x[0];}});return r;}
function pgNum(d){var m=String(d.titolo||"").match(/(\d{1,2})\s*$/);return m&&+m[1]?pgRoma(+m[1]):"";}
function pgPagina(B,l,pas,S){
  var nomeS=String(((l[0]||pas[0]||{}).titolo)||"").split(" · ")[0]||S.nome;
  if(!B.querySelector(".pg")){
    var da=rfConduce(nomeS);
    B.innerHTML='<div class="pg"><div class="pg-su"><button type="button" class="abx-cond pg-cond">Condividi</button></div>'+
      '<section class="pg-vetro pg-capo"><img class="pg-cop" src="'+esc(rfCopertina(nomeS))+'" alt="'+esc(S.nome)+'"><div class="pg-capo-t"><h2 class="pg-h">'+esc(S.nome)+'</h2>'+(da?'<p class="pg-da">Condotta da '+esc(da)+'</p>':'')+
      '<div class="pg-pross"></div></div></section>'+(S.prenota?'<div class="pg-pren" hidden></div>':'')+
      '<section class="pg-fatte" aria-label="Puntate da ascoltare"></section><section class="pg-arrivo" aria-label="Prossime puntate"></section><section class="pg-parti"></section></div>';
    var cs=B.querySelector(".pg-cond");
    cs.addEventListener("click",function(){if(navigator.share){navigator.share({title:S.nome,url:S.link}).catch(function(){});return;}
      if(navigator.clipboard)navigator.clipboard.writeText(S.link).then(function(){cs.textContent="Copiato";setTimeout(function(){cs.textContent="Condividi";},1500);},function(){});});
    pgParti(B,S);
    if(S.prenota&&location.hash==="#prenota")pgPrenota(B,S);
  }
  B.hidden=false;
  /* stessa situazione di prima: niente da ridisegnare, l'ascolto e ciò che è aperto restano come sono */
  var firma=new Date().toDateString()+JSON.stringify([l,pas,l.map(function(d){return new Date(d.inizio_il).getTime()<=Date.now();})]);
  if(B._pg===firma&&B.querySelector(".pg-pross").firstChild)return;B._pg=firma;
  var ora=Date.now(),oggi=new Date();oggi.setHours(0,0,0,0);
  var gg=function(t,corto){var g=new Date(t);g.setHours(0,0,0,0);var n=Math.round((g-oggi)/864e5);if(n===0)return "Oggi";if(n===1)return "Domani";
    var x=new Date(t).toLocaleDateString("it-IT",corto?{day:"numeric",month:"long",timeZone:"Europe/Rome"}:{weekday:"short",day:"numeric",month:"long",timeZone:"Europe/Rome"});return x.charAt(0).toUpperCase()+x.slice(1);};
  var hh=function(t){return "ore "+new Date(t).toLocaleTimeString("it-IT",{hour:"numeric",minute:"2-digit",timeZone:"Europe/Rome"});};
  var link=function(id){return "strumento.html?v=giornale&puntata="+encodeURIComponent(id);};
  l=l.slice().sort(function(a,b){return new Date(a.inizio_il)-new Date(b.inizio_il);});
  var P=function(d){return rfTrova([d],d.id).p;};
  /* la prossima diretta, o quella in onda */
  var d=l[0],h="";
  if(d){var q=P(d),su=new Date(d.inizio_il).getTime()<=ora,og=su||gg(d.inizio_il)==="Oggi";
    h='<div class="pg-box'+(su?' on':'')+'"><p class="pg-k">'+(q.sopra?esc(q.sopra)+' · ':'')+(su?'Diretta in onda':esc(gg(d.inizio_il)+' · '+hh(d.inizio_il)))+'</p><h3 class="pg-n">'+esc(q.nome)+'</h3>'+(q.sotto?'<p class="pg-z">'+esc(q.sotto)+'</p>':'')+
      (og?'<a class="pg-cta pg-entra" href="diretta.html?puntata='+encodeURIComponent(d.id)+'">Entra in diretta ›</a>':'');}
  else h='<div class="pg-box'+(S.dona||(diretteProgramma.err&&S.prenota)?'':' pg-vuoto')+'">';
  h+='<div class="pg-tasti">'+((d||diretteProgramma.err)&&S.prenota?'<button type="button" class="pg-cta'+(og?' vuoto':'')+' pg-pr" aria-expanded="false">Prenota</button>':'')+(S.dona?'<a class="pg-cta vuoto" href="'+esc(S.dona)+'" target="_blank" rel="noopener noreferrer">Donazione</a>':'')+'</div></div>';
  B.querySelector(".pg-pross").innerHTML=h;
  var pr=B.querySelector(".pg-pr"),pn=B.querySelector(".pg-pren");
  if(pr){pr.setAttribute("aria-expanded",pn.hidden?"false":"true");pr.addEventListener("click",function(){if(pn.hidden)pgPrenota(B,S);else{pn.hidden=true;pr.setAttribute("aria-expanded","false");}});}
  /* le puntate uscite: la copertina apre la puntata, «Ascolta» suona qui */
  var legare=[];
  B.querySelector(".pg-fatte").innerHTML=pas.map(function(d){var x=rfTrova([d],d.id),q=x.p,ha=!!d.indirizzo;if(ha)legare.push(x);
    return '<article class="pg-no rf"><a class="pg-ap" href="'+esc(link(d.id))+'"><span class="pg-im" data-pg-im="'+esc(d.id)+'"><b>'+esc(pgNum(d))+'</b></span>'+
      (q.sopra?'<span class="pg-k">'+esc(q.sopra)+'</span>':'')+'<strong class="pg-n">'+esc(q.nome)+'</strong>'+(q.sotto?'<em class="pg-z">'+esc(q.sotto)+'</em>':'')+'<span class="pg-q">'+esc(gg(d.inizio_il,true))+'</span></a>'+
      (ha?'<div class="rf-sl" data-rf="'+esc(d.id)+'">'+rfComandi(Object.assign({},q,{conduce:""}))+'</div>':'')+'</article>';}).join("");
  B.querySelector(".pg-arrivo").innerHTML=l.map(function(d){var q=P(d),n=pgNum(d);
    return '<a class="pg-riga" href="'+esc(link(d.id))+'">'+(n?'<b>'+n+'</b>':'')+'<span>'+(q.sopra?'<span class="pg-k">'+esc(q.sopra)+'</span>':'')+'<strong class="pg-n">'+esc(q.nome)+'</strong>'+(q.sotto?' <em class="pg-z">'+esc(q.sotto)+'</em>':'')+
      '<span class="pg-q">'+esc(gg(d.inizio_il))+' · <i>'+esc(hh(d.inizio_il))+'</i></span></span></a>';}).join("");
  legare.forEach(function(x){var c=B.querySelector('.rf-sl[data-rf="'+x.p.id+'"]');if(c)rfLega(c,x.p,x.s.nome);});
  if(legare.length){rfFirma(legare.map(function(x){return x.p;}));rfDisegna();}
  rfVideo().then(function(v){B.querySelectorAll("[data-pg-im]").forEach(function(c){var id=c.getAttribute("data-pg-im");if(v[id]&&!c.querySelector("img"))c.innerHTML='<img src="radio/video/'+id+'.jpg" alt="" loading="lazy" decoding="async">';});});
}
/* il contenuto in più dell'articolo di presentazione (modulo Prenota, foto, percorsi): si legge una volta, dopo le puntate */
function pgExtra(S){
  if(!S.scritto)return Promise.resolve("");if(GZ_EXTRA[S.scritto]!==undefined)return Promise.resolve(GZ_EXTRA[S.scritto]);
  return fetch("/giornale/extra/"+S.scritto+".html",{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(h){h=/^\s*<!doctype|<html/i.test(h||"")?"":(h||"");GZ_EXTRA[S.scritto]=h;return h;}).catch(function(){return "";});
}
/* una parte sola del contenuto in più, col suo stile: da «data-parte» fino al prossimo «data-parte» */
function pgPezzo(h,scegli){var t=document.createElement("template");t.innerHTML=h;var st="",tr="";
  t.content.querySelectorAll("style").forEach(function(x){st+=x.outerHTML;});scegli(t.content).forEach(function(x){tr+=x.outerHTML;});return gzExtraNodo(st+tr);}
function pgPrenota(B,S){
  var c=B.querySelector(".pg-pren"),b=B.querySelector(".pg-pr");if(!c)return;c.hidden=false;if(b)b.setAttribute("aria-expanded","true");
  var fermo=false;["touchstart","wheel","keydown","mousedown"].forEach(function(e){addEventListener(e,function(){fermo=true;},{once:true,passive:true});});
  var va=function(dolce){c.scrollIntoView({behavior:dolce?"smooth":"auto",block:"start"});};
  if(c.firstChild){va(true);return;}
  pgExtra(S).then(function(h){if(!h||c.firstChild)return;
    var n=pgPezzo(h,function(t){var s=t.querySelector("#prenota");if(!s)return [];var x=s.nextElementSibling;return x&&x.tagName==="SCRIPT"?[s,x]:[s];});
    if(!n.querySelector("#prenota")){c.hidden=true;return;}
    c.appendChild(n);va(true);
    /* arrivando dal link l'app può ancora ridisegnare e scorrere: finché la persona non tocca si resta sul modulo */
    if(location.hash==="#prenota"){var k=0,i=setInterval(function(){if(fermo||++k>12||!c.isConnected){clearInterval(i);return;}var y=c.getBoundingClientRect().top;if(y<-20||y>200)va(false);},300);}
  });
}
/* testi e foto: card chiuse, si aprono lì dove sono */
function pgParti(B,S){
  var X=B.querySelector(".pg-parti");if(!X||!S.scritto)return;
  var card=function(tit,img,riempi){
    var w=document.createElement("div");w.className="pg-parte";
    w.innerHTML='<button type="button" class="pg-vetro" aria-expanded="false">'+(img?'<img src="'+esc(img)+'" alt="" loading="lazy">':'')+'<span>'+esc(tit)+'</span><b aria-hidden="true">›</b></button><div class="pg-dentro pg-vetro" hidden></div>';
    var b=w.firstChild,c=w.lastChild;
    b.addEventListener("click",function(){var apri=c.hidden;c.hidden=!apri;b.setAttribute("aria-expanded",apri?"true":"false");w.classList.toggle("aperta",apri);
      if(apri&&!c.firstChild)riempi(c);if(apri)b.scrollIntoView({behavior:"smooth",block:"start"});});
    X.appendChild(w);};
  if(S.parole)card(S.parole,"",function(c){c.innerHTML='<p class="pg-q">…</p>';
    pgScritto(S.scritto).then(function(o){if(!o){c.innerHTML="";c.hidden=true;c.previousSibling.setAttribute("aria-expanded","false");c.parentNode.classList.remove("aperta");return;}
      var u={};c.innerHTML=String(o.contenuto||"").split(/\n\s*\n/).map(function(p){return p.trim();}).filter(Boolean).map(function(p){return '<p class="gz-t">'+gzParole(esc(p),u)+'</p>';}).join("");});});
  pgExtra(S).then(function(h){if(!h||!X.isConnected)return;
    var t=document.createElement("template");t.innerHTML=h;var pz=[].slice.call(t.content.querySelectorAll("[data-parte]")).map(function(e){var g=[e],n=e.nextElementSibling;while(n&&!n.hasAttribute("data-parte")){g.push(n);n=n.nextElementSibling;}
      var im=null;if(g.length===2)im=g[1].querySelector("img");return {t:e.getAttribute("data-parte"),g:g,im:im?im.getAttribute("src"):""};});
    pz.filter(function(p){return !p.im;}).concat(pz.filter(function(p){return p.im;})).forEach(function(p){
      card(p.t,p.im,function(c){c.appendChild(pgPezzo(h,function(){/* il titolo sta già sulla card */return p.g.filter(function(e){return e.textContent.trim()!==p.t;});}));});});});
}
function pgScritto(id){
  var trova=function(l){return (l||[]).filter(function(o){return o&&o.id===id&&o.visibilita==="pubblico";})[0]||null;};
  return Promise.all([db.rpc("fm_giornale_in_evidenza").then(function(r){return trova(r&&!r.error?r.data:[]);},function(){return null;}),gzLeggiParole()]).then(function(v){return v[0]||gzCercaPassato(id).then(trova);});
}
document.head.insertAdjacentHTML("beforeend","<style>"+
  "#corpo.g4-sola>.gz{padding:0}@media (min-width:1100px){#corpo.g4-sola{max-width:1120px}}.pg-fatte .pg-n{letter-spacing:-.02em}.pg{display:flex;flex-direction:column;gap:16px;color:var(--inchiostro);font:400 18px/1.45 var(--sans)}.pg p,.pg h2,.pg h3{margin:0}.pg-su{display:flex;justify-content:flex-end;margin-top:10px}"+
  ".pg-vetro{background:linear-gradient(160deg,rgba(255,255,255,.11),rgba(255,255,255,.055));border:1px solid rgba(255,255,255,.13);border-radius:24px;box-shadow:inset 0 1px 0 rgba(255,255,255,.09)}"+
  ".pg-capo{display:grid;gap:16px;padding:16px}.pg-cop{display:block;width:100%;height:auto;border-radius:15px}"+
  ".pg .pg-h{font:600 clamp(40px,10vw,56px)/1 'Cormorant Garamond',Georgia,serif;color:#f3dca6}.pg .pg-da{margin-top:6px}"+
  ".pg-box{margin-top:16px;padding:16px;border-radius:20px;border:1px solid rgba(212,175,106,.6);background:rgba(212,175,106,.1)}.pg-box.on{border-color:#E07A55;background:rgba(224,122,85,.16)}.pg-box.on .pg-k{color:#ffb79c}.pg-box.pg-vuoto{display:none}"+
  ".pg .pg-k{display:block;font:600 18px/1.3 var(--sans);color:#D4AF6A}.pg .pg-n{display:block;font:600 24px/1.1 'Cormorant Garamond',Georgia,serif;color:var(--inchiostro);overflow-wrap:break-word;hyphens:auto}.pg-box .pg-n{font-size:34px}"+
  ".pg .pg-z{font:italic 500 20px/1.2 'Cormorant Garamond',Georgia,serif;color:#f3dca6}.pg .pg-q{display:block;font:400 18px/1.35 var(--sans);color:rgba(245,240,230,.75)}.pg-q i{font-style:normal;white-space:nowrap}"+
  ".pg-tasti{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}.pg-cta{flex:1 1 120px;display:flex;align-items:center;justify-content:center;min-height:50px;padding:0 14px;border:0;border-radius:16px;background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430;font:600 18px var(--sans);text-decoration:none;cursor:pointer}"+
  ".pg-cta.vuoto{background:rgba(255,255,255,.05);color:#f3dca6;border:1px solid rgba(212,175,106,.55)}.pg-entra{margin-top:14px}.pg-cta:focus-visible,.pg-ap:focus-visible,.pg-riga:focus-visible,.pg-parte>button:focus-visible{outline:2px solid #f3dca6;outline-offset:3px}"+
  ".pg-pren{scroll-margin-top:84px}.pg-pren .gz-extra{margin:0}"+
  ".pg-fatte{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.pg-no{display:flex;flex-direction:column;padding:10px 10px 12px;border-radius:20px;background:linear-gradient(160deg,rgba(255,255,255,.11),rgba(255,255,255,.055));border:1px solid rgba(255,255,255,.13)}"+
  ".pg-ap{flex:1;display:flex;flex-direction:column;gap:3px;color:inherit;text-decoration:none}.pg-im{display:grid;place-items:center;aspect-ratio:9/16;margin-bottom:7px;border-radius:13px;overflow:hidden;background:radial-gradient(circle at 50% 40%,rgba(176,138,224,.35),transparent 70%),#122050}.pg-im img{display:block;width:100%;height:100%}.pg-im b{font:500 52px 'Cormorant Garamond',Georgia,serif;color:#f3dca6}"+
  ".pg-no .rf-sl{margin-top:10px}.pg-no .rf-b{margin:0;width:100%;justify-content:center;padding:0 12px 0 8px;box-shadow:none}.pg-no .rf-riga{flex-wrap:wrap;gap:2px}.pg-no .rf-g{flex:1 1 100%}"+
  ".pg-arrivo{display:grid;gap:10px}.pg-fatte:empty,.pg-arrivo:empty,.pg-parti:empty{display:none}.pg-riga{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:18px;background:linear-gradient(160deg,rgba(255,255,255,.11),rgba(255,255,255,.055));border:1px solid rgba(255,255,255,.13);color:inherit;text-decoration:none}"+
  ".pg-riga>b{flex:0 0 56px;height:56px;display:grid;place-items:center;border-radius:14px;background:radial-gradient(circle at 50% 40%,rgba(176,138,224,.35),transparent 70%),#122050;font:500 27px 'Cormorant Garamond',Georgia,serif;color:#f3dca6}.pg-riga>span{min-width:0}.pg-riga .pg-n{display:inline}.pg-riga .pg-z{margin-left:6px}"+
  ".pg-parti{display:grid;gap:12px}.pg-parte{min-width:0}.pg-parte>button{width:100%;height:100%;min-height:84px;display:flex;align-items:center;gap:14px;padding:16px 18px;text-align:left;cursor:pointer;color:var(--inchiostro);scroll-margin-top:84px}.pg-parte>button span{flex:1;font:600 26px/1.1 'Cormorant Garamond',Georgia,serif}.pg-parte>button b{font:600 26px var(--sans);color:#D4AF6A;transition:transform .2s}.pg-parte.aperta>button b{transform:rotate(90deg)}.pg-parte>button img{width:66px;height:66px;object-fit:contain}"+
  ".pg-dentro{margin-top:10px;padding:18px}.pg-dentro[hidden],.pg-pren[hidden]{display:none}.gz .pg .pg-dentro p.gz-t{margin:0;font-family:var(--sans)}.gz .pg .pg-dentro p.gz-t+p.gz-t{margin-top:14px}.pg-dentro .gz-extra{margin:0}.pg-parte.aperta>button{height:auto}"+
  "@container (min-width:560px){.pg-capo{grid-template-columns:1.15fr 1fr;align-items:center;padding:24px;gap:22px}.pg-fatte{grid-template-columns:repeat(3,minmax(0,1fr))}.pg-arrivo{grid-template-columns:repeat(2,minmax(0,1fr))}.pg-parti{grid-template-columns:repeat(3,minmax(0,1fr))}.pg-parte.aperta{grid-column:1/-1}.pg-pren{max-width:620px}.pg-dentro .gz-extra .giro>*{flex-basis:44%}}"+
  "@container (min-width:1000px){.pg-fatte{grid-template-columns:repeat(6,minmax(0,1fr))}.pg-arrivo{grid-template-columns:repeat(3,minmax(0,1fr))}}"+
  "</style>");
