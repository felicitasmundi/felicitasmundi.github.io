/* CERVELLO · il libro Felicitas e i cerchi
   19 ott 17:59, Gab: «Vorrei rendere così operativi i cerchi dei vicinati oggi coinvolti, in modo da dare ruoli tra logistica comunità e tecnologia».
   Schema da «Attiva il tuo cervello» (sezione 8): in cima il libro, sotto i cerchi; toccando un cerchio si entra.
   Dati: SQL 79 (fm_cerchi, fm_cerchio_persone, ruoli.vicinato_id). Senza il 79 si vede solo il libro. */
var cerchio=null,cerchiCache=null;
/* 1 nov, Gab: «non è un discorso di team ma di ruoli, questo non lo leggono gli ospiti gli altri si» · «è un nome di un capitolo nel cervello».
   Capitoli del Cervello con livello «non_ospiti» (SQL 142): li legge chi è entrato e non è ospite; solo lettura. Senza lo SQL 142 non compare nulla. */


/* 6/11/2026 · Gab: «possiamo però avere un tasto da mettere nel cervello per indicare le cose che sono state inserite e che potrebbero necessitare di una correzione, di un editing» · «Corregge va al team di riferimento, come obiettivo». SQL 181 fm_cervello_da_correggere */
function corrTasto(g){
  if(!g||!g.id||!io.id||!(io.nucleo||io.grado!=="ospite")||!("da_correggere" in g))return '';
  return '<div class="corr" data-corr-box="'+esc(g.id)+'">'+(g.da_correggere?'<span class="corr-si">Segnalata da correggere · è tra gli obiettivi del team</span>':'<button type="button" class="corr-b" data-corr="'+esc(g.id)+'">Da correggere</button>')+'</div>';
}
function corrLega(box){
  box.querySelectorAll("[data-corr]").forEach(function(b){b.onclick=function(){
    var id=b.getAttribute("data-corr"),w=box.querySelector('[data-corr-box="'+id+'"]');
    w.innerHTML='<label class="corr-l">Cosa va corretto? (se vuoi)</label><input type="text" maxlength="300" class="corr-t"><div class="corr-az"><button type="button" class="corr-b pieno">Segnala</button><button type="button" class="corr-b">Annulla</button></div><p class="corr-e" aria-live="polite"></p>';
    var t=w.querySelector("input"),bs=w.querySelectorAll("button"),e=w.querySelector(".corr-e");t.focus();
    bs[1].onclick=function(){w.innerHTML='<button type="button" class="corr-b" data-corr="'+esc(id)+'">Da correggere</button>';corrLega(box);};
    bs[0].onclick=function(){bs[0].disabled=true;e.textContent="Un momento…";
      db.rpc("fm_cervello_da_correggere",{p_riga:id,p_motivo:t.value.trim()||null}).then(function(r){
        if(r&&!r.error&&r.data==="ok"){w.innerHTML='<span class="corr-si">Segnalata da correggere · è tra gli obiettivi del team</span>';return;}
        bs[0].disabled=false;e.textContent=(r&&r.data)||errore(r&&r.error);},function(x){bs[0].disabled=false;e.textContent=errore(x);});};
  };});
}
/* 7/11/2026 · storico versioni delle card (SQL 209): fm_card_versioni, fm_card_ripristina, fm_card_cancellate. Senza le funzioni il tasto non c'è. */
var VER_AZ={modifica:"Modificata",cancellata:"Cancellata",ripristino:"Ripristinata"};
function verQuando(t){return new Date(t).toLocaleString("it-IT",{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"});}
function verRiga(v,idk,tasto){
  return '<div class="ver-v"><small>'+esc(VER_AZ[v.azione]||v.azione||"")+' · '+esc(verQuando(v[idk]))+(v.chi_nome?' · '+esc(v.chi_nome):'')+'</small>'+
    '<p>'+esc(v.testo||"").replace(/\n/g,"<br>")+'</p>'+(tasto?'<button type="button" class="corr-b" data-ripristina="'+esc(v[tasto])+'">Ripristina</button>':'')+'</div>';
}
function verRipristina(w,k,daTeam){
  w.querySelectorAll("[data-ripristina]").forEach(function(b){b.onclick=function(){b.disabled=true;
    db.rpc("fm_card_ripristina",{p_versione:b.getAttribute("data-ripristina")}).then(function(r){
      if(r&&!r.error&&r.data==="ok"){leggiCapLivello(k,daTeam);return;}
      b.disabled=false;b.insertAdjacentHTML("afterend",'<p class="corr-e">'+esc((r&&!r.error&&r.data)||errore(r&&r.error))+'</p>');},
      function(x){b.disabled=false;alert(errore(x));});};});
}
function verLega(box,k,daTeam){
  if(!io.id||!db)return;
  db.rpc("fm_card_cancellate",{p_capitolo:k.id}).then(function(r){
    if(!r||r.error||!$("#cl-righe"))return;
    box.querySelectorAll("[data-ver-box]").forEach(function(w){var id=w.getAttribute("data-ver-box");
      w.innerHTML='<button type="button" class="corr-b" data-ver="'+esc(id)+'" style="margin-top:10px">Versioni</button>';
      w.querySelector("[data-ver]").onclick=function(){
        if(w.querySelector(".ver-l")){w.querySelector(".ver-l").remove();return;}
        w.insertAdjacentHTML("beforeend",'<div class="ver-l"><p class="nota">Un momento…</p></div>');var L=w.querySelector(".ver-l");
        db.rpc("fm_card_versioni",{p_riga:id}).then(function(q){
          var l=(q&&!q.error&&q.data)||[];
          L.innerHTML=l.length?l.map(function(v){return verRiga(v,"salvata_il",v.azione==="cancellata"?null:"id");}).join(""):'<p class="nota">Nessuna versione precedente.</p>';
          verRipristina(L,k,daTeam);},function(){L.innerHTML='<p class="nota">Le versioni non si leggono adesso.</p>';});};});
    var c=r.data||[];if(!c.length)return;
    box.insertAdjacentHTML("beforeend",'<section class="card ver-canc" style="padding:18px;border-radius:18px"><h2 style="font-family:var(--display);font-weight:600;font-size:21px;color:var(--oro);margin:0 0 8px">Card cancellate</h2>'+
      c.map(function(v){v.azione=v.azione||"cancellata";return verRiga(v,"cancellata_il","versione_id");}).join("")+'</section>');
    verRipristina(box.querySelector(".ver-canc"),k,daTeam);
  },function(){});
}
function leggiCapLivello(k,daTeam){
  var c=$("#corpo");window.scrollTo(0,0);
  var lk=new URL("strumento.html?v=cervello&cap="+encodeURIComponent(k.id),location.href).href;
  c.innerHTML='<div style="margin-bottom:4px;display:flex;gap:10px;flex-wrap:wrap"><button class="btn" id="ce-indietro">'+(daTeam?'← Torna al team':'← Torna al Cervello')+'</button><button class="btn pieno" id="cl-invia">Invia</button></div><p class="nota" id="cl-fatto" hidden>Link copiato.</p>'+
    '<p class="et">Cervello</p><h1 style="font-family:var(--display);font-weight:400;font-size:28px;letter-spacing:.05em;margin:4px 2px 12px">'+esc(k.titolo)+'</h1>'+
    '<div id="cl-righe" style="display:flex;flex-direction:column;gap:12px"><p class="nota">Un momento…</p></div>';
  $("#ce-indietro").onclick=function(){vai(daTeam?"team":(window.fmCapDa||"cervello"));};
  /* 1 nov, Gab: il link da mandare a chi è nel team; lo apre solo chi può leggere il capitolo */
  $("#cl-invia").onclick=function(){
    if(navigator.share){navigator.share({title:k.titolo,url:lk}).catch(function(){});return;}
    (navigator.clipboard?navigator.clipboard.writeText(lk):Promise.reject()).then(function(){$("#cl-fatto").hidden=false;},function(){prompt("Copia il link",lk);});};
  db.from("cervello_righe").select("id,testo,scritta_il,da_correggere,file,file_nome").eq("capitolo_id",k.id).order("scritta_il").then(function(q){
    if(q&&q.error)return db.from("cervello_righe").select("id,testo,scritta_il").eq("capitolo_id",k.id).order("scritta_il");return q;}).then(function(q){
    var box=$("#cl-righe");if(!box)return;
    if(!q||q.error){box.innerHTML='<p class="nota">Il capitolo non si legge adesso.</p>';return;}
    box.innerHTML=(q.data||[]).map(function(g){
      var p=String(g.testo||"").split(/\n\s*\n/),h=p.shift();
      return '<section class="card" style="padding:18px;border-color:var(--oro);border-radius:18px">'+
        '<h2 style="font-family:var(--display);font-weight:600;font-size:21px;color:var(--oro);margin:0 0 8px">'+esc(h)+'</h2>'+
        p.map(function(x){return '<p style="margin:0 0 10px;font-size:18px;line-height:1.55">'+esc(x).replace(/\n/g,"<br>")+'</p>';}).join("")+
        /* 25/11/2026, Gab: «e mettere dentro proprio il pdf» · solo documenti del sito (cartella documenti/) */
        (g.file&&/^documenti\/[a-z0-9-]+\.pdf$/.test(g.file)?'<div class="fine"><a class="mini oro" href="'+esc(g.file)+'" target="_blank" rel="noopener">Apri il PDF</a></div>':'')+corrTasto(g)+'<div data-ver-box="'+esc(g.id)+'"></div></section>';}).join("");
    corrLega(box);verLega(box,k,daTeam);
    /* 4/12 SQL 349: le card scritte dall'AI (ponte e sera) portano l'etichetta (privacy SQL 229) */
    var ids=(q.data||[]).map(function(g){return g.id;});
    if(ids.length)db.rpc("fm_card_ai",{p_righe:ids}).then(function(r){((r&&!r.error&&r.data)||[]).forEach(function(id){
      var w=box.querySelector('[data-ver-box="'+String(id).replace(/[^0-9a-f-]/g,"")+'"]'),h=w&&w.closest("section")&&w.closest("section").querySelector("h2");
      if(h&&!(h.nextElementSibling&&h.nextElementSibling.classList.contains("fm-ai")))h.insertAdjacentHTML("afterend",'<span class="fm-ai" title="Scritta con l\'intelligenza artificiale" style="display:inline-block;font-size:18px;letter-spacing:.08em;border:1px solid rgba(212,175,106,.6);color:#D4AF6A;border-radius:8px;padding:0 8px;margin:0 0 10px">AI</span>');});},function(){});
  },function(){var box=$("#cl-righe");if(box)box.innerHTML='<p class="nota">Il capitolo non si legge adesso.</p>';});
}

/* 25/11/2026 · Gab: «ok partiamo dalle parole» · «chi non è entrato vede le cose pubbliche» ·
   «quello degli elementi è il primo strato di suddivisione / poi abbiamo gli ambiti».
   Ricerca per parole nel Cervello (SQL 315, fm_cervello_cerca_parole): ognuno trova solo ciò che può leggere.
   Elementi con i nomi delle stanze (regola 19 ott 16:14) e il simbolo del menu; ambiti = i sei della home. */
var CERCA_EL=[["terra","obiettivi"],["acqua","emporio"],["fuoco","azione"],["aria","giornale"],["etere","cervello"]];
var cercaStato={el:null,amb:null,cat:null,testo:""};/* elementi nascosti dal 28/11: el resta sempre null */
/* 28/11/2026, Gab: «no non credo siano questi gli ambiti … per ora mettiamo la voce categorie di ricerca» →
   al posto dei sei ambiti, le voci della parte «Categorie di ricerca» del Cervello (SQL 328, p_categoria) */
var cercaCat=null;
function cercaCategorie(){if(cercaCat)return Promise.resolve(cercaCat);if(!db)return Promise.resolve([]);
  /* 28/11 12:22, Gab: «così sembra ci siano solo le cose di riti e celebrazioni / manca tutto il lavorato» → Tutto · le parti del Cervello · le categorie */
  var sez=db.from("cervello_sezioni").select("codice,nome,ordine").order("ordine").then(function(q){return (q&&!q.error&&q.data)||[];},function(){return [];});
  var cat=db.from("cervello_capitoli").select("id,titolo,ordine").eq("sezione","categorie").is("padre_id",null).not("livello","is",null).order("ordine").then(function(q){return (q&&!q.error&&q.data)||[];},function(){return [];});
  return Promise.all([sez,cat]).then(function(r){
    cercaCat=[{k:"",t:"Tutto"}].concat(r[0].filter(function(x){return x.codice!=="categorie";}).map(function(x){return {k:"s:"+x.codice,t:x.nome};}),r[1].map(function(x){return {k:"c:"+x.id,t:x.titolo};}));
    return cercaCat;});}
function cercaHTML(){
  function ico(v){var b=document.querySelector('nav [data-v="'+v+'"] .ic');return b?b.innerHTML:"";}
  return '<div class="ce-cerca"><form id="cc-f" role="search"><label for="cc-q" class="cc-lab">Cerca nel Cervello</label>'+
    '<div class="cc-riga"><input type="search" id="cc-q" placeholder="Una parola o una domanda" autocomplete="off" value="'+esc(cercaStato.testo)+'"><button class="btn pieno" type="submit">Cerca</button></div></form>'+
    /* 28/11 12:19, Gab: «non so se ha senso mettere sia i 5 elementi e le categorie di ricerca / mi crea confusione» → restano solo le categorie */
    '<div class="cc-filtri" id="cc-el" hidden>'+CERCA_EL.map(function(e){var n=(ELEMENTI.filter(function(x){return x[0]===e[0];})[0]||[e[0],e[0]])[1];
      return '<button type="button" class="cc-ch" data-el="'+e[0]+'" aria-pressed="'+(cercaStato.el===e[0])+'"><span class="cc-ic" aria-hidden="true">'+ico(e[1])+'</span>'+esc(n)+'</button>';}).join("")+'</div>'+
    '<div class="cc-filtri" id="cc-cat" hidden></div>'+
    '<div id="cc-esito" aria-live="polite"></div></div>';
}
function cercaLega(){
  var f=$("#cc-f");if(!f)return;
  f.onsubmit=function(e){e.preventDefault();cercaStato.testo=$("#cc-q").value.trim();cercaVai();};
  $("#cc-el").querySelectorAll("[data-el]").forEach(function(b){b.onclick=function(){var v=b.getAttribute("data-el");
    cercaStato.el=cercaStato.el===v?null:v;
    $("#cc-el").querySelectorAll("[data-el]").forEach(function(x){x.setAttribute("aria-pressed",String(x.getAttribute("data-el")===cercaStato.el));});
    if(cercaStato.testo)cercaVai();};});
  /* 18/12/2026 · Gab: «perchè in categorie di ricerca c e solo riti e celebrazioni» → la fila delle categorie non c'è più:
     i risultati escono in ordine dei cinque elementi (SQL 396) e l'indice mostra le quattro parti */
  if(window.fmLibro)return;
  cercaCategorie().then(function(l){var w=$("#cc-cat");if(!w||l.length<2)return;var sel=cercaStato.cat||"";
    w.innerHTML='<span class="cc-cat-et">Categorie di ricerca</span>'+l.map(function(c){return '<button type="button" class="cc-ch" data-cat="'+esc(c.k)+'" aria-pressed="'+(sel===c.k)+'">'+esc(c.t)+'</button>';}).join("");
    w.hidden=false;
    w.querySelectorAll("[data-cat]").forEach(function(b){b.onclick=function(){cercaStato.cat=b.getAttribute("data-cat")||null;var sel=cercaStato.cat||"";
      w.querySelectorAll("[data-cat]").forEach(function(x){x.setAttribute("aria-pressed",String(x.getAttribute("data-cat")===sel));});
      if(cercaStato.testo)cercaVai();};});});
  if(cercaStato.testo)cercaVai();
}
/* 18/12/2026 · ricerca allargata (SQL 396, Gab «si» 15/12): Terra Vicinati · Acqua Emporio · Fuoco Espandi · Aria Giornale · Etere Scuola */
var CV_EL={terra:["#C9A15A","Terra","Vicinati","dove"],acqua:["#6FA8D6","Acqua","Emporio","prodotti"],fuoco:["#E07A55","Fuoco","Espandi","assistenza, operatori"],
  aria:["#8DBF5E","Aria","Lunario","articoli, dirette"],etere:["#B08AE0","Etere","Scuola","conoscenze, libri"]};
var CV_TIPO={vicinato:"Vicinato",prodotto:"Prodotto",servizio:"Servizio",articolo:"Articolo",diretta:"Diretta",voce:"Voce",card:"Voce"};
function cvPulito(t){t=String(t||"").replace(/[«»]/g,"").replace(/\s+/g," ").trim();return t.length>120?t.slice(0,118)+"…":t;}
function cercaElementi(e,t){
  e.innerHTML='<p class="nota">Un momento…</p>';
  db.rpc("fm_cervello_cerca_elementi",{p_testo:t,p_quanti:6}).then(function(r){
    if(!document.body.contains(e)||t!==cercaStato.testo)return;
    if(!r||r.error||!Array.isArray(r.data)){e.innerHTML='<p class="nota">La ricerca non risponde adesso.</p>';return;}
    if(!r.data.length){e.innerHTML='<p class="nota">Niente trovato con queste parole.</p>';return;}
    cvDisegna(e,r.data,"");
  },function(){if(document.body.contains(e))e.innerHTML='<p class="nota">La ricerca non risponde adesso.</p>';});
}
/* 23/12/2026 · enciclopedia: «Voci collegate» in fondo a ogni voce e a ogni pagina del Cervello. Sono gli stessi risultati del Cerca
   (stesse forme, stesso ordine dei cinque elementi) chiesti con il nome della voce; la voce stessa e le sue pagine restano fuori. */
function cvCollegate(e,testi,salta){
  var mia=String(salta.nomeVoce||"").trim().toLowerCase();
  (function prova(i){if(i>=testi.length)return;
    db.rpc("fm_cervello_cerca_elementi",{p_testo:testi[i],p_quanti:4}).then(function(r){
      if(!document.body.contains(e))return;
      var d=(r&&!r.error&&Array.isArray(r.data)?r.data:[]).filter(function(x){
        if(salta.cerca&&x.tipo==="card")return false;
        if(x.tipo==="voce")return x.id!==salta.voce&&String(x.titolo||"").trim().toLowerCase()!==mia;
        /* le schede del Manuale nominano ogni funzione e ogni fase: tra le voci collegate farebbero solo rumore (nel Cerca restano) */
        if(x.tipo==="card")return String(x.titolo||"").trim().toLowerCase()!==mia&&!/^Manuale ·/.test(String(x.titolo||""));
        return true;});
      if(!d.length){prova(i+1);return;}
      cvDisegna(e,d,'<h2 class="cv-coll-t">Voci collegate</h2>');e.hidden=false;
    },function(){});})(0);
}
function cvDisegna(e,dati,testa){
    var r={data:dati},h=testa||"",azioni=[],copertine=[],foto=[];
    function act(o){azioni.push(o);return azioni.length-1;}
    function evid(t){return esc(String(t||"").replace(/\s+/g," ").trim()).replace(/\s+([,.;:!?])/g,"$1").replace(/«/g,"<mark>").replace(/»/g,"</mark>");}
    ["terra","acqua","fuoco","aria","etere"].forEach(function(k){var qui=r.data.filter(function(x){return x.elemento===k;});if(!qui.length)return;var el=CV_EL[k];
      h+='<div class="cv-el" style="--k:'+el[0]+'"><i></i><b>'+el[2]+'</b></div>';
      if(k==="aria"){h+='<div class="cv-fila">';
        qui.forEach(function(x){var n=act({tipo:x.tipo,id:x.id});if(x.tipo==="articolo")copertine.push(x.id);
          h+='<button type="button" class="cv-gz" data-cv="'+n+'"><span class="cv-im"><img alt="" src="anteprima-nexus.jpg" data-cop="'+(x.tipo==="articolo"?esc(x.id):"")+'"></span><b>'+esc(x.titolo)+'</b>'+(x.sotto?'<small>'+esc(cvPulito(x.sotto))+'</small>':'')+'</button>';});
        h+='</div>';}
      else if(k==="acqua"){h+='<div class="cv-em">';
        qui.forEach(function(x){var n=act({tipo:x.tipo,id:x.id});if(x.tipo==="prodotto")foto.push(x.id);
          h+='<button type="button" class="cv-pr" data-cv="'+n+'"><span class="cv-im" data-foto="'+esc(x.id)+'"></span><b>'+esc(x.titolo)+'</b>'+(x.sotto?'<small>'+esc(cvPulito(x.sotto))+'</small>':'')+'</button>';});
        h+='</div>';}
      else if(k==="etere"){var voci=[],per={};qui.forEach(function(x){if(!per[x.titolo]){per[x.titolo]={titolo:x.titolo,id:x.tipo==="voce"?x.id:null,fr:[]};voci.push(per[x.titolo]);}
          if(x.tipo==="card"&&per[x.titolo].fr.length<3)per[x.titolo].fr.push(x.sotto);else if(x.tipo==="voce"&&!per[x.titolo].id)per[x.titolo].id=x.id;});
        voci.forEach(function(v){var n=act({voce:v.id,titolo:v.titolo});
          h+='<button type="button" class="cv-sc" data-cv="'+n+'"><span class="cv-vt"><b>'+esc(v.titolo)+'</b><span>Apri ›</span></span>'+v.fr.map(function(f){return '<q>… '+evid(f)+' …</q>';}).join("")+'</button>';});}
      else{h+='<div class="cv-righe">';
        qui.forEach(function(x){var n=act({tipo:x.tipo,id:x.id});
          h+='<button type="button" class="cv-ri" style="--k:'+el[0]+'" data-cv="'+n+'"><i>'+(k==="terra"?"⌂":"✦")+'</i><span><b>'+esc(x.titolo)+'</b>'+(x.sotto?'<small>'+esc(cvPulito(x.sotto))+'</small>':'')+'</span></button>';});
        h+='</div>';}
    });
    e.innerHTML=h;
    copertine.forEach(function(id){fetch("../giornale/"+encodeURIComponent(id)+".html").then(function(x){return x.ok?x.text():"";}).then(function(tx){
      var m=/og:image"\s+content="([^"]+)"/.exec(tx||"");if(!m)return;var im=e.querySelector('img[data-cop="'+id+'"]');if(im)im.src=m[1].replace(/&amp;/g,"&");}).catch(function(){});});
    if(foto.length)db.from("prodotti").select("id,foto").in("id",foto).then(function(q){(q&&q.data||[]).forEach(function(p){var c=e.querySelector('[data-foto="'+p.id+'"]');
      if(c&&p.foto&&/^https:/.test(p.foto)){var im=new Image();im.alt="";im.src=p.foto;c.appendChild(im);c.classList.add("cv-ok");}});},function(){});
    e.querySelectorAll("[data-cv]").forEach(function(b){b.onclick=function(){var a=azioni[+b.getAttribute("data-cv")];if(!a)return;
      if(a.titolo!==undefined){var id=a.voce||(window.fmLibro&&window.fmLibro.idDaTitolo&&window.fmLibro.idDaTitolo(a.titolo));
        if(id&&window.fmLibro){window.fmLibro.apriVoce(id);return;}
        b.insertAdjacentHTML("afterend",'<p class="nota">Questa voce si apre a chi è entrato.</p>');return;}
      if(a.tipo==="articolo"){location.href="strumento.html?v=giornale&articolo="+encodeURIComponent(a.id);return;}
      if(a.tipo==="diretta"){vai("giornale");return;}
      if(a.tipo==="prodotto"){vai("emporio");return;}
      if(a.tipo==="servizio"){vai("espandi");return;}
      vai("abitare");};});
}
function cercaVai(){
  var e=$("#cc-esito");if(!e)return;var t=cercaStato.testo;
  /* 23/12/2026 · una domanda la prende il motore che sta nel telefono (pezzo 29a), una o due parole restano la ricerca di sempre */
  if(t.length>=2&&db&&window.fmLibro&&vista==="coscienza"&&typeof domandaVai==="function"&&dmEDomanda(t)){domandaVai(e,t);return;}
  if(t.length>=2&&db&&window.fmLibro&&vista==="coscienza"){cercaElementi(e,t);return;}
  if(t.length<2){e.innerHTML='<p class="nota">Scrivi almeno due lettere.</p>';return;}
  if(!db){e.innerHTML='<p class="nota">La ricerca non risponde adesso.</p>';return;}
  e.innerHTML='<p class="nota">Un momento…</p>';
  db.rpc("fm_cervello_cerca_parole",/^c:/.test(cercaStato.cat||"")?{p_testo:t,p_elemento:cercaStato.el,p_ambito:null,p_quanti:40,p_categoria:cercaStato.cat.slice(2)}:{p_testo:t,p_elemento:cercaStato.el,p_ambito:null,p_quanti:/^s:/.test(cercaStato.cat||"")?100:40}).then(function(r){
    if(!document.body.contains(e)||t!==cercaStato.testo)return;
    if(!r||r.error){e.innerHTML='<p class="nota">La ricerca non risponde adesso.</p>';return;}
    var ord=[],per={},solo=/^s:/.test(cercaStato.cat||"")?cercaStato.cat.slice(2):null;
    (r.data||[]).filter(function(x){return !solo||x.sezione===solo;}).forEach(function(x){if(!per[x.voce_id]){per[x.voce_id]={id:x.voce_id,titolo:x.voce,fr:[]};ord.push(per[x.voce_id]);}
      if(x.riga_id&&x.frammento&&per[x.voce_id].fr.length<2)per[x.voce_id].fr.push(x.frammento);});
    if(!ord.length){e.innerHTML='<p class="nota">Nessuna voce trovata.</p>';return;}
    e.innerHTML=ord.map(function(v){return '<div class="cc-ris"><button type="button" class="cc-voce" data-cc-voce="'+esc(v.id)+'"><b>'+esc(v.titolo)+'</b>'+
      v.fr.map(function(f){return '<span>'+esc(f).replace(/\n+/g," · ")+'</span>';}).join("")+'</button></div>';}).join("");
    e.querySelectorAll("[data-cc-voce]").forEach(function(b){b.onclick=function(){var v=per[b.getAttribute("data-cc-voce")];leggiCapLivello({id:v.id,titolo:v.titolo});};});
    /* 28/11 Gab «come la treccani»: il link diretto alla pagina fissa della voce, quando è visibile a tutti */
    if(window.fmIndirizziFissi)window.fmIndirizziFissi().then(function(m){if(!document.body.contains(e))return;
      e.querySelectorAll("[data-cc-voce]").forEach(function(b){var u=m.voci&&m.voci[b.getAttribute("data-cc-voce")];if(!u)return;
        b.insertAdjacentHTML("afterend",'<a class="cc-link" href="'+esc(u)+'" target="_blank" rel="noopener">Link diretto ›</a>');});});
  },function(){if(document.body.contains(e))e.innerHTML='<p class="nota">La ricerca non risponde adesso.</p>';});
}

/* in fondo a ogni cerchio, il ritorno ben visibile (Gab 20:16: «non c e il bottone per tornare indietro») */

