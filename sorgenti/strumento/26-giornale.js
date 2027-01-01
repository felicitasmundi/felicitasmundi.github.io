/* ═══ GIORNALE · modello 4 ═══
   Gab 20 ott 01:42 sul modello 4: «bello». 01:48: «ok anteprima si è giusto».
   Gab 20 ott 10:32: il Settimanale del 20/10 è «troppo approssimativo», «non lo devo far leggere a nessuno» → nessun testo del Settimanale qui.
   Testi fissi solo da fonti già approvate: pagina del Festival, SQL 77 (le voci, audio 20/10 01:31), SQL 84-85 (le tre funzioni), Cervello (i prezzi).
   Gli articoli del giorno si leggono dal database: i pubblici in tessere grandi, gli altri in «Solo per i villaggi».
   Bolli del palinsesto e «dall'ultima volta» dall'SQL 77 (fm_giornale_entro, fm_giornale_voci_mosse); senza, le voci sono tutte uguali. */
var FEST_ID="bfff97a1-3431-4939-b15e-304f14087509";
var VOCI_G4=[["pratiche_risveglio","Pratiche di risveglio",1],["bambini","Contenuti per bambini",2],["sapere_mondo","Sapere del mondo",5],["storie","Storie",3],["musica","Bella musica",4],["maestrie","Le maestrie",3],["insegnamenti","Insegnamenti",5],["creativita","Creatività",1],["notte","Programmi della notte",4],["tecnologia","Tecnologia",5],["economia","Economia",3]];
var DATE_G4=[["2026-10-25","25 ottobre","L'incontro dei vicinati · Baratili · dalle 11"],["2026-11-21","21 novembre","Felicitas Festival · Baratili San Pietro · dalle 10:00"]]; /* dalla pagina del Festival */
var g4Entro;
/* l'animazione fissata in cima è anche un articolo «per tutti»: il suo link apre l'articolo, nell'elenco non si ripete */
var G4_ANIM_ID="cae61d5f-16ed-4932-bd4b-0aedfc1d5d96";
function g4Testa(g){
  var fest=Date.now()<new Date("2026-11-22T00:00:00").getTime(),L=luna();
  var giorni=Math.max(0,Math.ceil((new Date("2026-11-21T00:00:00").getTime()-new Date().setHours(0,0,0,0))/864e5));
  var ico=function(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" aria-hidden="true">'+d+'</svg>';};
  var s1=function(x){return ' g4-sale';};
  var gG=g.getDate(),gS=g.toLocaleDateString("it-IT",{weekday:"long"}),gM=g.toLocaleDateString("it-IT",{month:"long"});
  var sc=typeof scTasto==="function"?scTasto("gz-scarica"):"";
  /* 20/12 Gab: «e lì in quel design che va aggiunto il tasto app» → «Scarica l'app» sale nella testata, accanto a Condividi (prima era sotto l'animazione) */
  /* 19/12 · regola dell'11/12: «Condividi» in alto anche nel Giornale (prima c'era solo sotto l'animazione e dentro gli articoli) */
  var testa='<section class="gzB-cielo"><div class="gzB-su lunB-su"><span class="gzB-su-t">'+sc+'<button type="button" class="abx-cond" id="gz-cond">Condividi</button></span></div>'+lunTitolo()+'<div class="gzB-giorno"><span class="gzB-num">'+gG+'</span><span class="gzB-mese">'+esc(gS)+'<br>'+esc(gM)+'<small>Edizione delle 9</small></span><span class="gzB-luna" title="'+esc(L.nome)+'">'+L.svg+'</span></div>'+lunStriscia()+'<p class="gzB-righe" id="g4-cielo" hidden></p></section>'+
    '<div id="g4-onda" style="margin-top:16px"></div>';
  return '<div class="gz">'+testa+'<p class="gz-quanti" id="gz-quanti" hidden></p>'+
      '<div id="g4-dir" hidden></div><div id="g4-art"></div><div id="g4-cerv" hidden></div><div id="g4-arg" hidden></div><div id="g4-oggi" style="margin-top:22px"></div><div class="gz-doppio"></div></div>'+
    '<div class="g4-apre"><p class="grande" id="g4-mosse" hidden></p></div>'+
    '<div id="g4-radio"></div>'+
    (fest?'<div class="g4-t g4-prog'+s1()+'"><a href="/felicitas-festival-21-novembre-baratili/?c=10182300"><img src="casa/festival-trame-banda.jpg" alt="Felicitas Festival, TRAME, la forza di essere connessi, 21 novembre 2026, Baratili San Pietro"></a><div class="in">'+
      '<div class="g4-occ">In evidenza</div><h2>Felicitas Festival</h2>'+
      '<p>TRAME · la forza di essere connessi<br>Sabato 21 novembre 2026 · dalle 10:00<br>Centro Sociale + Centro polifunzionale, ex Cantina Madau · Baratili San Pietro (OR)</p>'+
      '<div class="g4-num"><div><b>'+giorni+'</b><small>giorni</small></div><div id="g4-fatti" hidden><b></b><small>compiti fatti</small></div><div id="g4-servono" hidden><b></b><small>cose che servono</small></div></div>'+
      '<div class="g4-serve" id="g4-serve" hidden><div class="g4-occ">Cosa serve</div></div>'+
      '<a class="g4-tasto" href="/felicitas-festival-21-novembre-baratili/?c=10182300">Il programma</a></div></div>':'')+
    '<div id="g4-palb" hidden><div class="g4-sale" style="padding:6px 6px 0"><div class="g4-occ">Il palinsesto</div></div>'+
    '<div class="g4-pal" id="g4-pal">'+VOCI_G4.map(function(v){return '<div class="g4-p g4-c'+v[2]+' g4-sale" data-voce="'+v[0]+'"><h4>'+esc(v[1])+'</h4></div>';}).join("")+'</div><div id="g4-pal-lista"></div></div>'+
    '<div class="g4-t g4-sale"><div class="in" id="g4-date"><div class="g4-occ">Le date</div>'+g4Date([])+'</div></div>'+
    '<div id="g4-vil"></div>';
}
function g4Date(lez){
  var oggi=new Date();oggi.setHours(0,0,0,0);var r=[];
  lez.forEach(function(l){var t=new Date(l.inizio_il);if(t<Date.now()-36e5)return;var d=new Date(t);d.setHours(0,0,0,0);
    r.push({t:t.getTime(),b:(d.getTime()===oggi.getTime()?"oggi":t.toLocaleDateString("it-IT",{day:"numeric",month:"long"}))+", "+hhmm(l.inizio_il),s:l.titolo+(l.luogo?" · "+l.luogo:"")});});
  DATE_G4.forEach(function(x){var t=new Date(x[0]+"T00:00:00").getTime();if(t>=oggi.getTime())r.push({t:t,b:x[1],s:x[2]});});
  r.sort(function(p,q){return p.t-q.t;});
  return r.slice(0,8).map(function(x){return '<div class="g4-d"><b>'+esc(x.b)+'</b><span>'+esc(x.s)+'</span></div>';}).join("");
}
function g4Sale(){
  var el=[].slice.call(document.querySelectorAll("#corpo .g4-sale:not(.visto)"));
  if(!("IntersectionObserver" in window)){el.forEach(function(e){e.classList.add("visto");});return;}
  var o=new IntersectionObserver(function(v){v.forEach(function(x){if(x.isIntersecting){x.target.classList.add("visto");o.unobserve(x.target);}});},{rootMargin:"0px 0px -8% 0px"});
  el.forEach(function(e){o.observe(e);});
}
/* un articolo = una lastra di vetro del colore del suo elemento (SQL 163, orme.elemento; vuoto o prima del 163 = oro), come la mail delle 9 */
var GZ_EL={terra:"201,161,90",acqua:"111,168,214",fuoco:"224,122,85",aria:"141,191,94",etere:"176,138,224"};
/* 1/1/2027 · il link ad Akasha resta dentro l'app, nella stessa finestra, e il tasto dice dove porta */
var GZ_AKA=/^https:\/\/app\.felicitasmundi\.com\/pagine\/coscienza\.html/;
function gzArticolo(x,firme,apre){
  var o=x.o,link=o.link||primoLink(o.contenuto),testo=String(o.contenuto||"");if(!o.link&&link)testo=testo.replace(link,"").trim();
  /* 11/12 · link Stripe dal vivo = tasto «Donazione consapevole» accanto a Condividi (13 notti sante) */
  var dono=/^https:\/\/buy\.stripe\.com\/[A-Za-z0-9]+$/.test(link||"")?link:"";if(dono)link="";
  /* 11/12 · Gab: il link nudo non va bene → un link che non è un video diventa un tasto accanto a Condividi */
  var tLink=link&&/^https:\/\//.test(link)&&!ytId(link)?link:"";if(tLink)link="";
  var par=testo.split(/\n\s*\n/).map(function(p){return p.trim();}).filter(Boolean);
  if(par.length<2)par=testo.split(/\n/).map(function(p){return p.trim();}).filter(Boolean);
  var el=GZ_EL[o.elemento]?o.elemento:"";
  /* 11/12 · stile della piattaforma (esempio 04-articolo): etichette a pastiglia, titolo in Cormorant, autore col cerchio, capolettera, tasti dorati.
     Gab 11/12: «questa modalità di design deve essere sviluppata in ogni contenuto, anche in quelli passati» */
  var occ=(el?'<span class="gz-tg gz-tg-el">'+esc(el.charAt(0).toUpperCase()+el.slice(1))+'</span>':'')+(o.orma_madre_id===FEST_ID?'<span class="gz-tg">Felicitas Festival</span>':'')+lunTg(o)+'<span class="gz-tg">'+(o.visibilita==="pubblico"?"🌐 Per tutti":"🏡 Solo per i vicinati")+'</span>';
  var imm=o.immagine_url&&/^(https:\/\/|giornale\/img\/)[^\s"'<>]+$/.test(o.immagine_url)?'<img class="gz-img" src="'+esc(o.immagine_url)+'" alt="'+esc(o.immagine_alt||"")+'" decoding="async">':'';
  var usate={};var t=par.map(function(p){return '<p class="gz-t">'+gzParole(esc(p).replace(/«([^«»]{1,800})»/g,"<strong>«$1»</strong>"),usate)+'</p>';}).join("");
  /* 3/12 · Gab: «quando apro nn ho il tasto in alto per condividere / Va inserito in ogni apertura di ogni articolo» → «Condividi» in alto su ogni card, chiusa o aperta (3/12 17:16 «Condividi lo voglio come tasto in alto») */
  /* 30/11 · Gab: «ogni articolo non deve essere completo.. ma deve avere una foto, titolo e descrizione di 3/5 righe e poi approfondisci» */
  var aperto=!!apriA["gz"+o.id];if(!imm)imm='<div class="gz-img gz-img-vuota" aria-hidden="true"></div>';
  return '<article class="gz-lastra gz-card gz-nuovo'+(x.ev?' gz-ev':'')+(aperto?' aperta':'')+'"'+(el?' style="--el:'+GZ_EL[el]+'"':'')+'>'+'<div class="gz-su">'+(dono?'<a class="gz-cta gz-cta-su vuoto" href="'+esc(dono)+'" target="_blank" rel="noopener">Donazione consapevole</a>':'')+(GZ_PRENOTA[o.id]?'<a class="gz-cta gz-cta-su gz-pren" href="#prenota" data-gz-pren>Prenotati alle dirette</a>':'')+gzCondividiB(o)+'</div>'+imm+'<p class="gz-tags">'+occ+'</p>'+(o.titolo?(apre?'<h2>':'<h3>')+esc(o.titolo)+(apre?'</h2>':'</h3>'):'')+(o.autore?'<p class="gz-aut"><i></i>'+esc(o.autore)+'</p>':'')+
    '<div class="gz-corpo">'+t+'</div><div class="gz-piu">'+linkHTML(link)+mediaHTML(o,firme)+apriCerv(o)+(o.autore?'<div class="gz-altri" data-gz-altri="'+esc(o.id)+'" data-gz-aut="'+esc(o.autore)+'"></div>':'')+'</div>'+
    /* 11/12 · Condividi solo in alto (gz-su) */
    '<div class="gz-tasti">'+(tLink?'<a class="gz-cta vuoto" href="'+esc(tLink)+'"'+(GZ_AKA.test(tLink)?'':' target="_blank" rel="noopener"')+'>'+(GZ_AKA.test(tLink)?"Apri Akasha ›":/fliphtml5\.com\/gqdh\//.test(tLink)?"Leggi su prospettive ›":"Apri il link ›")+'</a>':'')+'<button type="button" class="gz-cta vuoto gz-apri" data-gz-apri="'+esc(o.id)+'">'+(aperto?'Chiudi':'Approfondisci')+'</button></div> '+visHTML(o)+'</article>';
}
/* 14/11 · «Condividi» solo sugli articoli per tutti: la pagina giornale/<id>.html (SQL 260, si rigenera ogni mezz'ora) */
/* 11/12 · Gab: «è obbligatorio il tasto condividi in alto, in ogni pagina e articolo di tutta la piattaforma / a seconda poi del grado di visibilità»:
   per tutti = la pagina pubblica; riservato = il link porta nel Giornale dell'app, che lo apre solo a chi può vederlo */
function gzCondividiB(o){return o&&o.id?'<button type="button" class="gz-cta gz-cta-su" data-gz-cond="'+esc(o.id)+'" data-gz-cond-t="'+esc(o.titolo||"")+'" data-gz-cond-v="'+esc(o.visibilita||"")+'">Condividi</button>':'';}
function gzCondividi(id,tit,vis){var u=vis&&vis!=="pubblico"?"https://app.felicitasmundi.com/communitas-aeterna-prova/strumento.html?v=giornale":"https://app.felicitasmundi.com/giornale/"+encodeURIComponent(id)+".html";
  if(navigator.share){navigator.share({title:tit||"FelicitasMundi",url:u}).catch(function(){});return;}
  window.open("https://wa.me/?text="+encodeURIComponent((tit?tit+" ":"")+u),"_blank","noopener");}
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("#gz-cond");if(!b)return;
  var u="https://app.felicitasmundi.com/pagine/giornale.html";
  if(navigator.share){navigator.share({title:"Lunario · FelicitasMundi",url:u}).catch(function(){});return;}
  if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){b.textContent="Copiato";setTimeout(function(){b.textContent="Condividi";},1500);},function(){});});
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-gz-cond]");if(!b)return;gzCondividi(b.getAttribute("data-gz-cond"),b.getAttribute("data-gz-cond-t"),b.getAttribute("data-gz-cond-v"));});
/* elemento e Festival si leggono a parte: se lo SQL 163 non c'è ancora, restano oro */
/* 6/12/2026 · matrice degli articoli (SQL 367). Gab 15:43 «non ci sono parole chiave in grassetto, cioè parole culturali, che danno enfasi,
   che specificano aspetti ed argomenti fondamentali o che mettano in risalto modelli di vita coerente con felicitas»;
   15:44 «poi non ci sono gli articoli precedenti dell autore»; 15:51 «per ora glossario non possiamo avercelo».
   Le parole vengono da giornale_parole: in grassetto la prima volta che compaiono in un articolo, col link alla voce del Cervello se c'è. */
var GZ_PAROLE=null;
function gzParole(h,usate){
  if(!GZ_PAROLE||!GZ_PAROLE.length)return h;
  GZ_PAROLE.forEach(function(w){var k=w.parola.toLowerCase();if(usate[k])return;
    var re=new RegExp("(^|[^\\p{L}\\p{N}>«])("+w.parola.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")(?![\\p{L}\\p{N}])","iu");
    h=h.replace(re,function(m,a,b){usate[k]=1;return a+(w.link?'<a class="gz-par" href="'+esc(w.link)+'" target="_blank" rel="noopener">'+b+'</a>':'<strong class="gz-par">'+b+'</strong>');});});
  return h;
}
function gzLeggiParole(){
  /* 27/12/2026 · SQL 460: le parole del Lunario stanno nel glossario unico (38o), che le segna in ogni testo; questo elenco resta per quando il glossario non risponde */
  if(typeof gloCarica==="function"){GZ_PAROLE=GZ_PAROLE||[];return gloCarica().then(function(){if(GLO.lista&&GLO.lista.length)return;GZ_PAROLE=null;return gzLeggiParoleVecchie();});}
  return gzLeggiParoleVecchie();
}
function gzLeggiParoleVecchie(){
  if(GZ_PAROLE||!db)return Promise.resolve();
  return db.from("giornale_parole").select("parola,link").then(function(r){
    GZ_PAROLE=(r&&!r.error&&r.data||[]).filter(function(w){return w&&w.parola;}).sort(function(a,b){return b.parola.length-a.parola.length;});
  },function(){GZ_PAROLE=[];});
}
function gzAltri(box){
  if(!box||box.dataset.letto||!db)return;box.dataset.letto="1";
  db.rpc("fm_giornale_stesso_autore",{p_autore:box.getAttribute("data-gz-aut"),p_escludi:box.getAttribute("data-gz-altri")}).then(function(r){
    var l=(r&&!r.error&&Array.isArray(r.data))?r.data:[];if(!l.length)return;
    box.innerHTML='<p class="gz-altri-t">Altri articoli di '+esc(box.getAttribute("data-gz-aut"))+'</p>'+l.map(function(a){
      var d=a.momento?new Date(a.momento).toLocaleDateString("it-IT",{day:"numeric",month:"long"}):"";
      var dentro='<b>'+esc(a.titolo||"")+'</b>'+(d?'<span>'+esc(d)+'</span>':'');
      return a.visibilita==="pubblico"?'<a class="gz-altro" href="https://app.felicitasmundi.com/giornale/'+encodeURIComponent(a.id)+'.html">'+dentro+'</a>':'<div class="gz-altro">'+dentro+'</div>';}).join("");
  },function(){});
}
function gzDettagli(tutti,firme){
  var ids=tutti.map(function(x){return x.o.id;});if(!db||!ids.length||tutti.gzLetti)return;tutti.gzLetti=1;
  Promise.all([gzLeggiParole(),db.rpc("fm_giornale_autori",{p_ids:ids}).then(function(r){return r&&!r.error&&Array.isArray(r.data)?r.data:[];},function(){return [];})]).then(function(v){
    var m={};v[1].forEach(function(z){m[z.id]=z.autore;});
    tutti.forEach(function(x){if(m[x.o.id])x.o.autore=m[x.o.id];});
    if(vista==="giornale"&&$("#g4-art")&&((GZ_PAROLE&&GZ_PAROLE.length)||v[1].length)){gzMetti(tutti,firme);g4Lavora();}
  });
  db.from("orme").select("id,elemento,orma_madre_id").in("id",ids).then(function(r){
    if(r&&!r.error)return r.data||[];
    return db.from("orme").select("id,orma_madre_id").in("id",ids).then(function(x){return x&&!x.error?(x.data||[]):[];});
  }).then(function(d){var m={};(d||[]).forEach(function(z){m[z.id]=z;});var cambia=0;
    tutti.forEach(function(x){var z=m[x.o.id];if(z){if(z.elemento&&!x.o.elemento){x.o.elemento=z.elemento;cambia=1;}if(z.orma_madre_id&&!x.o.orma_madre_id){x.o.orma_madre_id=z.orma_madre_id;cambia=1;}}});
    if(cambia&&vista==="giornale"){gzMetti(tutti,firme);g4Lavora();}
  },function(){});
}
/* 11/12 · il contenuto in più di un articolo (foto, percorso, modulo di prenotazione) sta in /giornale/extra/<id>.html,
   scritto dal generatore delle pagine; qui entra nell'articolo aperto, con lo stile chiuso dentro .gz-extra */
var GZ_EXTRA={};
/* 23/12 · articoli col modulo di prenotazione: il tasto «Prenotati alle dirette» sta in alto anche ad articolo chiuso */
var GZ_PRENOTA={"66dd4af3-66f5-4f50-8e1c-fc553f16b200":1};
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-gz-pren]");if(!b)return;ev.preventDefault();
  var art=b.closest("article");if(!art)return;if(!art.classList.contains("aperta")){var ap=art.querySelector("[data-gz-apri]");if(ap)ap.click();}
  var n=0,va=function(){var p=art.querySelector("#prenota");if(p){p.scrollIntoView({behavior:"smooth",block:"start"});return;}if(++n<50)setTimeout(va,100);};va();});
/* il contenuto in più pronto da mettere in pagina: stile chiuso dentro .gz-extra, script che partono quando entra */
function gzExtraNodo(h){
  var d=document.createElement("div");d.className="gz-extra";d.innerHTML=h;
  d.querySelectorAll("style").forEach(function(st){st.textContent=st.textContent.replace(/(^|\})\s*([^{}@]+)\{/g,function(m,a,sel){return a+sel.split(",").map(function(x){return ".gz-extra "+x.trim();}).join(",")+"{";});});
  d.querySelectorAll("script").forEach(function(sc){var n=document.createElement("script");n.textContent=sc.textContent;sc.parentNode.replaceChild(n,sc);});
  return d;
}
function gzExtra(art,id){
  if(!art||!/^[0-9a-f-]{36}$/i.test(id||"")||art.querySelector(".gz-extra"))return;
  var metti=function(h){
    if(!h||!art.isConnected||art.querySelector(".gz-extra"))return;
    var d=gzExtraNodo(h);
    var piu=art.querySelector(".gz-piu");if(!piu)return;piu.insertBefore(d,piu.firstChild);
    if(d.querySelector("#prenota")){var tt=art.querySelector(".gz-su");if(tt&&!tt.querySelector(".gz-pren")){var a=document.createElement("a");a.className="gz-cta gz-cta-su gz-pren";a.href="#prenota";a.setAttribute("data-gz-pren","");a.textContent="Prenotati alle dirette";
      tt.insertBefore(a,tt.firstChild);}}
    var pz=d.querySelector("[data-gz-poster]"),cim=art.querySelector("img.gz-img");
    if(pz&&cim&&!cim.getAttribute("data-poster")){cim.setAttribute("data-poster","1");cim.style.cursor="zoom-in";cim.onclick=function(){gzPoster(pz.getAttribute("href"),cim.alt);};}
  };
  if(GZ_EXTRA[id]!==undefined){metti(GZ_EXTRA[id]);return;}
  fetch("/giornale/extra/"+id+".html",{cache:"no-cache"}).then(function(r){return r.ok?r.text():"";},function(){return "";})
    .then(function(h){h=/^\s*<!doctype|<html/i.test(h||"")?"":(h||"");GZ_EXTRA[id]=h;metti(h);});
}
/* poster completo a tutto schermo, toccando la copertina dell'articolo aperto */
function gzPoster(src,alt){if(!/^\/communitas-aeterna-prova\/documenti\/[\w.-]+\.jpg$/.test(src||""))return;
  var o=document.createElement("div");o.className="gz-poster";o.setAttribute("role","dialog");o.setAttribute("aria-label",alt||"Poster");
  o.innerHTML='<button type="button" class="gz-poster-x">Chiudi</button><img src="'+esc(src)+'" alt="'+esc(alt||"")+'">';
  o.onclick=function(){o.remove();};document.body.appendChild(o);}
function gzMetti(tutti,firme){
  var A=$("#g4-art");if(!A)return;
  tutti=tutti.filter(function(x){return !(x&&x.o&&x.o.id===G4_ANIM_ID&&GZ_DEEP!==G4_ANIM_ID);});
  A.innerHTML=tutti.map(function(x,i){return gzArticolo(x,firme,i===0||(GZ_DEEP&&x.o.id===GZ_DEEP));}).join("");
  A.querySelectorAll("[data-gz-apri]").forEach(function(b){b.onclick=function(){var k="gz"+b.getAttribute("data-gz-apri"),art=b.closest("article");apriA[k]=!apriA[k];art.classList.toggle("aperta",apriA[k]);b.textContent=apriA[k]?"Chiudi":"Approfondisci";if(apriA[k]){gzAltri(art.querySelector("[data-gz-altri]"));gzExtra(art,b.getAttribute("data-gz-apri"));}};});
  A.querySelectorAll(".gz-card.aperta [data-gz-altri]").forEach(gzAltri);
  A.querySelectorAll(".gz-card.aperta [data-gz-apri]").forEach(function(b){gzExtra(b.closest("article"),b.getAttribute("data-gz-apri"));});
  g4Alterna();
  A.querySelectorAll("[data-art]").forEach(function(b){b.onclick=function(){apriA[b.getAttribute("data-art")]=!apriA[b.getAttribute("data-art")];vGiornale();};});legaVis(A);
}
var g4TeamLetti=0;
function g4Articoli(arti,firme){
  var pub=arti.filter(function(x){return x.o.visibilita==="pubblico";}),dentro=arti.filter(function(x){return x.o.visibilita!=="pubblico";});
  var tutti=pub.concat(io.id?dentro:[]),A=$("#g4-art"),Q=$("#gz-quanti");
  /* 11/12 · prima gli articoli fissati in cima, nel loro ordine (SQL 381), poi gli altri come prima */
  tutti=tutti.map(function(x,i){return [x,i];}).sort(function(p,q){return (p[0].ev||1000)-(q[0].ev||1000)||p[1]-q[1];}).map(function(z){return z[0];});
  if(Q){Q.textContent=tutti.length===1?"1 articolo in questo numero":tutti.length+" articoli in questo numero";Q.hidden=!tutti.length;}
  gzMetti(tutti,firme);gzDettagli(tutti,firme);
  if(io.id&&db&&!team.lista&&!g4TeamLetti&&tutti.some(function(x){return x.o.squadra_id;})){g4TeamLetti=1;leggiTeam().then(function(l){if(l&&vista==="giornale"){gzMetti(tutti,firme);g4Lavora();}});}
  var V=$("#g4-vil");if(V)V.innerHTML="";
  [A,V].forEach(function(c){if(!c)return;
    c.querySelectorAll("[data-art]").forEach(function(b){b.onclick=function(){apriA[b.getAttribute("data-art")]=!apriA[b.getAttribute("data-art")];vGiornale();};});legaVis(c);});
  g4Sale();  g4Lavora();
}

/* riga del cielo sotto la data del Giornale: santo e date dell'Agenda Cosmica da fm_giornale_cielo_del_giorno (SQL 385);
   la fase della luna, se quel giorno non ha una data di luna nella tabella, si calcola qui (mese sinodico dalla luna nuova del 6/1/2000) */
function g4Fase(d){
  var eta=((d.getTime()-Date.UTC(2000,0,6,18,14))/864e5)%29.530588853;if(eta<0)eta+=29.530588853;
  return eta<1.2||eta>28.3?"Luna nuova":Math.abs(eta-14.77)<1.2?"Luna piena":eta<14.77?"Luna crescente":"Luna calante";
}
function g4Cielo(){
  var B=$("#g4-cielo");if(!B||!db)return;
  var metti=function(righe){
    var B=$("#g4-cielo");if(!B)return;
    if(!righe.some(function(x){return x.tipo==="luna";})){var g=new Date();g.setHours(12,0,0,0);righe.unshift({tipo:"luna",nome:g4Fase(g)});}
    var ora=function(m){return m?new Date(m).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit",timeZone:"Europe/Rome"}):"";};
    var fino=function(f){return f?new Date(f+"T12:00:00").toLocaleDateString("it-IT",{day:"numeric",month:"long"}):"";};
    B.innerHTML=righe.map(function(x){
      var t=x.tipo==="luna"?"☾ ":x.tipo==="santo"?"":"✦ ";
      var p=[esc(x.nome)];if(x.momento)p.push("ore "+ora(x.momento));if(x.fine)p.push("fino al "+fino(x.fine));
      return '<span class="gz-c-'+esc(x.tipo)+'">'+t+p.join(" · ")+'</span>';}).join("");
    B.hidden=false;
  };
  db.rpc("fm_giornale_cielo_del_giorno",{}).then(function(r){metti(r&&!r.error&&Array.isArray(r.data)?r.data.slice():[]);},function(){metti([]);});
}
