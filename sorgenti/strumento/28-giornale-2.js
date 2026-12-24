/* GIORNALE: l'edizione del giorno, a tre fasce, che finisce */
var FASCE=[["Mattina",0,13],["Pomeriggio",13,19],["Sera",19,24]];
var apriF={},apriA={};
/* 11/12 · link condiviso di un articolo (giornale/<id>.html → ?v=giornale&articolo=<id>): si apre l'articolo da solo, in alto,
   dentro l'app col menu; il tasto Giornale del menu riporta all'edizione intera. Con #prenota si va al modulo delle prenotazioni. */
var GZ_DEEP=null;try{GZ_DEEP=new URLSearchParams(location.search).get("articolo");if(!/^[0-9a-f-]{36}$/i.test(GZ_DEEP||""))GZ_DEEP=null;}catch(e){GZ_DEEP=null;}
if(GZ_DEEP){apriA["gz"+GZ_DEEP]=true;
  /* finché l'articolo non è pronto la parte centrale resta vuota: niente Giornale né altre parti prima dell'articolo (al massimo 10 s) */
  document.documentElement.classList.add("gz-attesa");
  var gzPronto=function(){document.documentElement.classList.remove("gz-attesa");};setTimeout(gzPronto,10000);
  document.addEventListener("click",function(ev){if(GZ_DEEP&&ev.target.closest&&ev.target.closest("#nav button")){apriA["gz"+GZ_DEEP]=false;document.querySelectorAll(".gz-solo-art").forEach(function(x){x.classList.remove("gz-solo-art","aperta");var bb=x.querySelector("[data-gz-apri]");if(bb)bb.textContent="Approfondisci";});GZ_DEEP=null;gzPronto();var c=document.getElementById("corpo");if(c)c.classList.remove("gz-solo");
    try{history.replaceState(history.state,"",location.pathname+"?v=giornale");}catch(e){}scrollTo(0,0);}},true);
  (function(){
  var toccato=false,fino=Date.now()+6000;
  ["touchstart","wheel","keydown","mousedown"].forEach(function(e){addEventListener(e,function(){toccato=true;},{once:true,passive:true});});
  var k,mo,passo=function(){
    var corpo=document.getElementById("corpo");if(!corpo)return;
    /* per chi è entrato l'app parte su un'altra parte e passa al Giornale solo dopo aver letto chi è: si aspetta, senza perdere l'articolo */
    if(!GZ_DEEP){corpo.classList.remove("gz-solo");gzPronto();clearInterval(k);if(mo)mo.disconnect();return;}
    if(typeof vista!=="undefined"&&vista!=="giornale"){corpo.classList.remove("gz-solo");return;}
    var b=document.querySelector('[data-gz-apri="'+GZ_DEEP+'"]'),art=b&&b.closest("article");
    /* 20/12: un articolo di un giorno passato non è tra quelli che il Giornale di oggi ridisegna: si rimette appena sparisce */
    if(!art&&typeof gzSoloMetti==="function"){gzSoloMetti();b=document.querySelector('[data-gz-apri="'+GZ_DEEP+'"]');art=b&&b.closest("article");}
    if(!art)return;
    corpo.classList.add("gz-solo");art.classList.add("gz-solo-art");
    if(!art.classList.contains("aperta"))b.click();
    gzPronto();
    /* per i primi secondi (finché la persona non tocca) l'app può ancora ridisegnare e scorrere: si rimette la posizione */
    if(!toccato&&Date.now()<fino){var pr=location.hash==="#prenota"?document.getElementById("prenota"):null;
      if(pr){var y=pr.getBoundingClientRect().top;if(y<0||y>160)pr.scrollIntoView({block:"start"});}
      else if(location.hash!=="#prenota"&&scrollY>0)scrollTo(0,0);}
  };
  k=setInterval(passo,250);
  /* se il Giornale si ridisegna mentre l'articolo è aperto, si rimette subito l'articolo da solo (senza un attimo vuoto) */
  try{mo=new MutationObserver(passo);var oss=function(){var c=document.getElementById("corpo");if(c)mo.observe(c,{childList:true,subtree:true});else setTimeout(oss,100);};oss();}catch(e){}
  })();}
/* l'articolo aperto da link, appena letto, si rimette anche se il Giornale si ridisegna prima di avere tutto */
function gzSoloMetti(){var x=vGiornale.solo,A=$("#g4-art");
  /* 20/12: si guarda se c'è proprio quell'articolo (un articolo di un giorno passato non è tra quelli di oggi che il Giornale ridisegna) */
  if(!x||!GZ_DEEP||x.o.id!==GZ_DEEP||vista!=="giornale"||giorno!==0||!A||A.querySelector('[data-gz-apri="'+GZ_DEEP+'"]'))return;gzMetti([x],{});}
/* 20/12 · il link di un articolo uscito in un giorno passato (es. l'animazione del 19/12 aperta il 20) apriva il Giornale di oggi:
   l'articolo si cerca nei giorni intorno alla sua uscita. La pagina giornale/<id>.html passa il giorno (?quando=AAAA-MM-GG);
   senza, si chiede prima quando è uscito (fm_giornale_articoli_pubblici, solo articoli per tutti) */
/* fm_giornale_articoli risponde un giorno alla volta: si chiedono il giorno di uscita e i due vicini (fusi orari), insieme */
function gzGiorniIntorno(q){var p=String(q).split("-");if(!db||p.length!==3)return Promise.resolve([]);
  return Promise.all([-1,0,1].map(function(k){var d=new Date(+p[0],+p[1]-1,+p[2]+k),e=new Date(+p[0],+p[1]-1,+p[2]+k+1);
    return db.rpc("fm_giornale_articoli",{p_da:d.toISOString(),p_a:e.toISOString()}).then(function(r){return r&&!r.error&&Array.isArray(r.data)?r.data:[];},function(){return [];});}))
    .then(function(v){return [].concat.apply([],v);});}
function gzCercaPassato(id){if(!db)return Promise.resolve([]);
  return db.rpc("fm_giornale_articoli_pubblici",{p_limite:500}).then(function(r){var x=r&&!r.error&&Array.isArray(r.data)?r.data.filter(function(a){return a&&a.id===id;})[0]:null;
    return x&&x.momento?gzGiorniIntorno(new Date(x.momento).toLocaleDateString("sv-SE",{timeZone:"Europe/Rome"})):[];},function(){return [];});}
function vGiornale(){
  var c=$("#corpo"),g=new Date();g.setHours(0,0,0,0);g.setDate(g.getDate()+giorno);
  var da=g.getTime(),a=da+864e5;
  var nome=giorno===0?"Oggi":giorno===-1?"Ieri":giorno===1?"Domani":"";
  var data=g.toLocaleDateString("it-IT",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
  /* 25/11 · Gab: «questi due quadranti potrebbero essere molto piu piccoli, un remind va piu che bene» */
  /* 30/11 · Gab: «nulla deve essere visibile prima del titolo del giornale» · i promemoria vanno in fondo al foglio */
  c.innerHTML=g4Testa(g)+'<div id="g4-fissi"><a class="gr" href="praticantato.html"><span class="et">Praticantato</span><span class="tx">Dal lunedì al venerdì, dalle 18 alle 19 oppure dalle 19 alle 20&nbsp;&gt;</span></a><a class="gr-s" href="strumento.html?v=assistenza&amp;motivo=karma_yoga">Oppure mettiti al servizio col Karma Yoga&nbsp;&gt;</a><a class="gr" href="attiva-un-vicinato.html#serve"><span class="et">Attiva un vicinato</span><span class="tx">Aderisci col vicinato in cui vivi&nbsp;&gt;</span></a></div>'+'<p class="g4-occ" style="margin:8px 6px 0">La giornata</p><div class="foglio-g"><div class="testata"><h4>LUNARIO FELICITAS</h4><p>'+(nome?esc(nome)+" · ":"")+esc(data)+'</p></div><div id="g-corpo"><p class="nota" style="padding:14px 0;text-align:center">Un momento…</p></div></div>'+
    (io.id?'':'<div class="chiuso">Il nexus apre la piazza: qui si legge quello che è per tutti. Le notizie dei vicinati si aprono dopo l\'ingresso nel vicinato.</div>')+
    (typeof cpCard==="function"?cpCard("giornale"):"")+
    '<div class="giro"><button class="btn" data-giorno="-1">← Giorno prima</button>'+(giorno!==0?'<button class="mini" data-giorno="0">Oggi</button>':'')+'<button class="btn" data-giorno="1" '+(giorno>=14?"disabled":"")+'>Giorno dopo →</button></div>'+
    '<div class="g4-vid" style="margin-top:18px">'+videoHTML("villaggi")+'</div>';
  if(typeof cpLega==="function")cpLega(c);
  c.querySelectorAll("[data-giorno]").forEach(function(b){b.onclick=function(){var n=+b.getAttribute("data-giorno");giorno=n===0?0:giorno+n;vGiornale();window.scrollTo(0,0);};});
  var questo=giorno;
  var artRpc=db?db.rpc("fm_giornale_articoli",{p_da:new Date(da).toISOString(),p_a:new Date(a).toISOString()}).then(function(r){return r&&!r.error&&Array.isArray(r.data)?r.data:null;},function(){return null;}):Promise.resolve(null);
  /* 1/12/2026, Gab: «perchè nel giormale non c e piu l avvento?deve rimanere fino a domenica» → gli articoli in evidenza (SQL 340)
     restano nel Giornale di oggi fino al giorno scelto, anche dopo il giorno in cui sono usciti */
  var evRpc=(db&&giorno===0)?db.rpc("fm_giornale_in_evidenza").then(function(r){return r&&!r.error&&Array.isArray(r.data)?r.data:[];},function(){return [];}):Promise.resolve([]);
  /* 18/12 · prima il contenuto (Gab 14/12 8:12, «Ok per i punti» 8:26): l'articolo aperto da link esce appena arrivano
     le due letture degli articoli, l'autore e il contenuto in più, senza aspettare le altre parti del Giornale che restano nascoste dietro */
  if(GZ_DEEP&&giorno===0&&!vGiornale.primo){vGiornale.primo=1;var idp=GZ_DEEP;
    /* 19/12 · con tante persone insieme il database mette in fila le letture: le altre parti del Giornale partono
       solo quando l'articolo è arrivato (al massimo dopo 4 s), così l'articolo non fa la fila dietro di loro */
    var arrivato;vGiornale.attesa=new Promise(function(ok){arrivato=ok;setTimeout(ok,4000);});
    var exP=GZ_EXTRA[idp]!==undefined?Promise.resolve():fetch("/giornale/extra/"+idp+".html",{cache:"no-cache"}).then(function(r){return r.ok?r.text():"";},function(){return "";}).then(function(h){if(GZ_EXTRA[idp]===undefined)GZ_EXTRA[idp]=/^\s*<!doctype|<html/i.test(h||"")?"":(h||"");});
    var qn=null;try{qn=new URLSearchParams(location.search).get("quando");if(!/^\d{4}-\d{2}-\d{2}$/.test(qn||""))qn=null;}catch(e){qn=null;}
    var passato=qn?gzGiorniIntorno(qn):Promise.resolve([]);
    var trova=function(l){return (l||[]).filter(function(o){return o&&o.id===idp&&o.tipo==="articolo";})[0];};
    Promise.all([evRpc,artRpc,gzLeggiParole(),exP,db?db.rpc("fm_giornale_autori",{p_ids:[idp]}).then(function(r){return r&&!r.error&&Array.isArray(r.data)?r.data:[];},function(){return [];}):[],passato]).then(function(v){
      if(GZ_DEEP!==idp)return;
      var o=trova((v[0]||[]).concat(v[1]||[],v[5]||[]));
      return o||qn?[v,o]:gzCercaPassato(idp).then(function(l){return [v,trova(l)];});
    }).then(function(w){
      if(!w||GZ_DEEP!==idp)return;var v=w[0],o=w[1];
      var ev=(v[0]||[]).map(function(o,i){return o.id===idp?(o.ordine||50+i):0;}).filter(Boolean)[0];
      /* articolo che non c'è (o non è per tutti): si mostra subito il Giornale invece di lasciare il centro vuoto */
      if(!o||(o.visibilita!=="pubblico"&&!io.id)){if(typeof gzPronto==="function")gzPronto();return;}
      (v[4]||[]).forEach(function(z){if(z.id===idp&&z.autore)o.autore=z.autore;});o.orma_file=o.orma_file||[];
      vGiornale.solo={o:o,t:new Date(o.inizio_il||o.momento).getTime(),ev:ev};gzSoloMetti();
    }).then(function(){requestAnimationFrame(function(){arrivato();});},function(){arrivato();});}
  gzSoloMetti();
  (vGiornale.attesa||Promise.resolve()).then(function(){if(vista!=="giornale"||giorno!==questo||!document.body.contains(c.firstChild))return;
  Promise.all([ormeDelGiorno(da,a),lezioni(),artRpc,dirette(),evRpc]).then(function(v){
    if(vista!=="giornale"||giorno!==questo)return;
    var voci=v[0].map(function(o){return {o:o,t:new Date(o.inizio_il||o.momento).getTime()};}).filter(function(x){return x.t>=da&&x.t<a;});
    v[1].forEach(function(l){var t=new Date(l.inizio_il).getTime();if(t>=da&&t<a)voci.push({l:l,t:t});});
    var arti=voci.filter(function(x){return x.o&&x.o.tipo==="articolo";});voci=voci.filter(function(x){return !(x.o&&x.o.tipo==="articolo");});
    if(v[2])arti=v[2].filter(function(o){return o.tipo==="articolo";}).map(function(o){o.orma_file=o.orma_file||[];return {o:o,t:new Date(o.inizio_il||o.momento).getTime()};}).filter(function(x){return x.t>=da&&x.t<a;});
    /* 11/12 · Gab: «in alto l'intervista … poi subito dopo il discorso dell'avvento, poi le 13 notti e dopo i vari articoli» (SQL 381: ordine in cima) */
    (v[4]||[]).forEach(function(o,i){if(o.tipo!=="articolo")return;var gia=arti.filter(function(x){return x.o&&x.o.id===o.id;})[0];
      if(gia){gia.ev=o.ordine||50+i;return;}o.orma_file=o.orma_file||[];arti.push({o:o,t:new Date(o.inizio_il||o.momento).getTime(),ev:o.ordine||50+i});});
    arti.sort(function(p,q){return p.t-q.t;});
    var files=[];voci.concat(arti).forEach(function(x){if(x.o)(x.o.orma_file||[]).forEach(function(f){if(/image|audio/.test(f.tipo||"")||/\.(jpe?g|png|webp|gif|heic|m4a|mp3|ogg|webm|wav|aac)$/i.test(f.nome||""))files.push(f);});});
    return Promise.all([leggiNomi(voci.concat(arti).filter(function(x){return x.o;}).map(function(x){return x.o.persona_id;})),firmaURL(files)]).then(function(w){
      if(vista!=="giornale"||giorno!==questo)return;
      var firme=w[1];
      g4Articoli(arti,firme);
      var sez=FASCE.map(function(F){
        var vv=voci.filter(function(x){var h=new Date(x.t).getHours();return h>=F[1]&&h<F[2];})
          .sort(function(p,q){return ((q.o&&q.o.tipo==="articolo")?1:0)-((p.o&&p.o.tipo==="articolo")?1:0)||p.t-q.t;});
        if(!vv.length)return "";
        var k=da+F[0],tutto=apriF[k],vis=tutto?vv:vv.slice(0,4);
        var art=vis.filter(function(x){return x.o&&x.o.tipo==="articolo";}),onda=vis.filter(function(x){return x.l||(x.o&&x.o.tipo==="diretta");}),brevi=vis.filter(function(x){return x.o&&x.o.tipo!=="articolo"&&x.o.tipo!=="diretta";});
        return '<div class="sez"><b>'+F[0]+'</b><span>'+(vv.length===1?"1 voce":vv.length+" voci")+'</span></div>'+
          art.map(function(x){return voce(x,firme);}).join("")+onda.map(function(x){return voce(x,firme);}).join("")+
          (brevi.length?'<div class="brevi">'+brevi.map(function(x){return voce(x,firme);}).join("")+'</div>':"")+
          (vv.length>4?'<button class="leggi" data-apri="'+k+'">'+(tutto?"Mostra meno":"Vedi tutte ("+vv.length+")")+'</button>':"");
      }).join("");
      var gc=$("#g-corpo");
      gc.innerHTML=sez?sez+'<p class="finito">Hai visto tutto per '+(giorno===0?"oggi":"questo giorno")+'.</p>':
        '<p class="nota" style="padding:14px 0;text-align:center">'+(giorno>0?"Ancora niente in programma per questo giorno.":"Questo giorno non ha ancora niente.")+'</p>';
      if(typeof rfGiornata==="function")rfGiornata(da,a);
      gc.querySelectorAll("[data-apri]").forEach(function(b){b.onclick=function(){apriF[b.getAttribute("data-apri")]=!apriF[b.getAttribute("data-apri")];vGiornale();};});
      gc.querySelectorAll("[data-art]").forEach(function(b){b.onclick=function(){apriA[b.getAttribute("data-art")]=!apriA[b.getAttribute("data-art")];vGiornale();};});
      legaVis(gc);
    });
  });
  g4Riempi(da,a,questo);
  g4VideoOggi();g4Cielo();g4Cervello(da,a,questo);g4Dirette(questo);g4Argomenti();g4Emporio(da,questo);g4Radio();
  });
}
function mediaHTML(o,firme){
  return (o.orma_file||[]).map(function(f){var u=firme[f.indirizzo];if(!u)return "";
    if(/image/.test(f.tipo||"")||/\.(jpe?g|png|webp|gif|heic)$/i.test(f.nome||""))return '<img class="foto" src="'+esc(u)+'" alt="'+esc(f.nome||"foto")+'" loading="lazy">';
    return '<audio controls preload="none" src="'+esc(u)+'"></audio>';}).join("");
}
function visGio(o){return o.tipo==="articolo"||o.tipo==="diretta";}
function visTeam(o){return !!o.squadra_id&&visGio(o)&&(team.lista||[]).some(function(t){return t.team_id===o.squadra_id;});}
function visPuo(o){return !!io.id&&(o.persona_id===io.id||(io.nucleo&&visGio(o))||visTeam(o));}
function visCanc(o){return visPuo(o)&&visGio(o)?'<button type="button" class="mini" data-canc="'+esc(o.id)+'" style="margin-top:8px">Cancella</button>':'';}
function apriCerv(o){return io.id&&o.da_riga&&o.capitolo_id&&o.tipo==="articolo"?'<a class="g4-cerv" href="strumento.html?v=cervello&cap='+encodeURIComponent(o.capitolo_id)+'">Apri nel Cervello ›</a>':'';}
function visHTML(o){
  if(!visPuo(o))return o.visibilita&&o.visibilita!=="pubblico"?'<span class="etv">'+esc(VIS[o.visibilita]||o.visibilita)+'</span>':"";
  return '<span class="vis" style="margin-top:4px">'+["solo_me","vicinato","pubblico"].map(function(v){return '<button data-vis="'+esc(o.id)+'|'+v+'|'+esc(o.tipo||"")+'" aria-pressed="'+(o.visibilita===v)+'">'+VIS[v]+'</button>';}).join("")+'</span>'+visCanc(o);
}
function legaVis(c){c.querySelectorAll("[data-vis]").forEach(function(b){b.onclick=function(){var p=b.getAttribute("data-vis").split("|");b.disabled=true;
  function diretto(){return db.from("orme").update({visibilita:p[1]}).eq("id",p[0]);}
  /* articoli e dirette: SQL 211 (l'update diretto non cambia nulla per chi non è l'autore); senza la funzione, come prima */
  var q=(p[2]==="articolo"||p[2]==="diretta")?db.rpc("fm_giornale_visibilita",{p_articolo:p[0],p_vis:p[1]}).then(function(r){
    if(r&&r.error&&(r.error.code==="PGRST202"||/fm_giornale_visibilita/.test(r.error.message||"")))return diretto();return r;}):diretto();
  q.then(function(r){if(r&&r.error){alert(errore(r.error));b.disabled=false;return;}cache.obiettivi=null;disegna();},function(x){b.disabled=false;alert(errore(x));});};});
  c.querySelectorAll("[data-canc]").forEach(function(b){b.onclick=function(){if(!confirm("Cancellare? Non si torna indietro."))return;b.disabled=true;
    db.rpc("fm_giornale_elimina",{p_id:b.getAttribute("data-canc")}).then(function(r){if(r&&r.error){alert(errore(r.error));b.disabled=false;return;}disegna();},function(x){b.disabled=false;alert(errore(x));});};});}
function direttaInOnda(id){var ora=Date.now();return (cache.dirette||[]).some(function(d){return d.id===id&&(!d.inizio_il||new Date(d.inizio_il).getTime()<=ora);});}
function voce(x,firme){
  if(x.l){var l=x.l;return '<div class="onda"><b>Lezione · ore '+hhmm(l.inizio_il)+'</b><p>'+esc(l.titolo)+'</p>'+(l.sottotitolo?'<span>'+esc(l.sottotitolo)+'</span>':'')+(l.luogo?'<span>'+esc(l.luogo)+'</span>':'')+(l.link?linkHTML(l.link):'')+'</div>';}
  var o=x.o,chi=nomi[o.persona_id]||"",link=o.link||primoLink(o.contenuto),testo=String(o.contenuto||"");
  if(!o.link&&link)testo=testo.replace(link,"").trim();
  var firma=hhmm(x.t)+" · "+esc(TIPO_NOME[o.tipo]||o.tipo)+(chi?" · "+esc(chi):"");
  if(o.tipo==="diretta"&&direttaInOnda(o.id))return '<a class="onda" href="diretta-bozza.html?puntata='+encodeURIComponent(o.id)+'"><b>Diretta · ore '+hhmm(x.t)+'</b><p>'+esc(o.titolo||testo)+'</p>'+(o.titolo&&testo?'<span>'+esc(testo)+'</span>':'')+'<span>entra ›</span></a>';
  /* 14/11 Gab: «rimane la diretta non la stanza dove si è fatta la diretta» → finita: titolo, testo e registrazione, senza la sala */
  if(o.tipo==="diretta")return '<div class="onda" data-rf-voce="'+esc(o.id)+'"><b>Diretta · ore '+hhmm(x.t)+'</b><p>'+esc(o.titolo||testo)+'</p>'+(o.titolo&&testo?'<span>'+esc(testo)+'</span>':'')+'<div class="rf-media">'+mediaHTML(o,firme)+'</div>'+visHTML(o)+'</div>';
  if(o.tipo==="articolo"){var lungo=testo.length>320,tutto=apriA[o.id];
    var imm=o.immagine_url&&/^(https:\/\/|giornale\/img\/)[^\s"'<>]+$/.test(o.immagine_url)?'<img class="art-img" src="'+esc(o.immagine_url)+'" alt="'+esc(o.immagine_alt||"")+'" decoding="async">':'';
    return '<article class="art">'+imm+(o.titolo?'<h5>'+esc(o.titolo)+'</h5>':'')+'<p class="firma">'+firma+'</p>'+linkHTML(link)+mediaHTML(o,firme)+
      (testo?'<p class="testo">'+esc(lungo&&!tutto?testo.slice(0,320)+"…":testo)+'</p>':'')+(lungo?'<button class="leggi" data-art="'+esc(o.id)+'">'+(tutto?"Chiudi":"Leggi tutto")+'</button>':'')+apriCerv(o)+visHTML(o)+'</article>';}
  return '<div class="breve">'+(o.titolo?'<p><b>'+esc(o.titolo)+'</b></p>':'')+linkHTML(link)+mediaHTML(o,firme)+(testo?'<p>'+esc(testo)+'</p>':'')+'<span>'+firma+'</span>'+visHTML(o)+'</div>';
}

