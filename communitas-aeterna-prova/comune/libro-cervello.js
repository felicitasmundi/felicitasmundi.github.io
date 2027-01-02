/* Il Cervello come libro antico · indice a glossario.
   8/11/2026, Gab: «meglio un indice stile libro antico, che apre le voci come se fossero un vecchio glossario, che mostra le pagine che possono includere anche testi e media»
   · «il cervello è il contesto da cui partono i contenuti che poi vanno all emporio o giornale o ovunque sia settato» · «blu cosmo ccon oro».
   Uso: libroCervello(contenitore, fonte)
     fonte.indice()        → Promise di righe fm_cervello_indice (id, titolo, sezione, sezione_nome, sezione_ordine, padre_id, profondita, ordine, elemento, descrizione, card, ultima)
     fonte.carte(capId)    → Promise di righe fm_capitolo_indice (id, titolo, scritta_il, modificata_il, chi)
     fonte.pagina(cardId)  → Promise di {testo, media:[{tipo:'foto'|'video'|'audio', url, didascalia}], uscite:[{dove, url}]}
     fonte.vai(url)        → facoltativo, apre un'uscita (Lunario, Emporio…) */
(function(){
var COL={terra:"#C9A15A",acqua:"#6FA8D6",fuoco:"#E07A55",aria:"#8DBF5E",etere:"#B08AE0"};
/* Gab 8/11 21:30: «da definire nella parte iniziale che il nostro lavoro è prevalentemente quello di guidare lo sviluppo del cervello digitale evoluto, realizzato con l'intento in comune di partecipare a FelicitasMundi» (sue parole, nomi con le maiuscole delle sue regole) */
/* 8/11 22:01 Gab sceglie la frase 1 tra le sue, «ma non tuo cervello» (tolto «tuo») */
var APERTURA='<p class="lc-apre">Integrator è connesso alla realtà di FelicitasMundi. È comunitario, funziona come internet, ma dentro il mondo di FelicitasMundi. È connesso alle realtà coinvolte e le informazioni si parlano tra loro.</p>';
/* 8/11 21:52-21:57 Gab: «manca un tasto per indicare che l indice sarà visibile pubblicamente, nel corso dell autunno.. per ora sono visibili solo alcune pagine» · «lo si fa vedere solo con accesso» */
var AVVISO='<p class="lc-avviso">L\'indice sarà visibile pubblicamente nel corso dell\'autunno. Per ora sono visibili solo alcune pagine.</p>';
var ROMANI=["","I","II","III","IV","V","VI","VII","VIII","IX","X"];
function esc(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function nuovo(r){return r.ultima&&(Date.now()-new Date(r.ultima).getTime())<7*864e5;}
function yt(u){var m=/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/.exec(u||"");return m?m[1]:null;}

var fissiP=null;
window.fmIndirizziFissi=function(){if(!fissiP)fissiP=fetch("/voci/elenco.json",{cache:"no-cache"}).then(function(r){return r.ok?r.json():{};}).catch(function(){return {};});return fissiP;};
var indirizziFissi=window.fmIndirizziFissi;
/* 28/12/2026 · il link che si manda di una voce: la sua pagina in /voci/ (titolo e copertina suoi, apre subito la voce nell'app);
   una voce non aperta a tutti non ha pagina: il link porta all'app, che la apre solo a chi può leggerla */
var fissi=null;
window.fmLinkVoce=function(id){var A="https://app.felicitasmundi.com",u=fissi&&fissi.voci&&fissi.voci[id];
  return u?A+u:A+"/communitas-aeterna-prova/strumento.html?voce="+encodeURIComponent(id);};
window.fmLinkVoce.prepara=function(){indirizziFissi().then(function(m){fissi=m;});};
window.libroCervello=function(box,fonte){
  box.classList.add("lc");window.fmLinkVoce.prepara();
  box.innerHTML='<div class="lc-indice"><p class="lc-vuoto">Un momento…</p></div><div class="lc-pagina" hidden></div>';
  var ind=box.querySelector(".lc-indice"),pag=box.querySelector(".lc-pagina");
  var righe=[],figli={},cacheCarte={},pienoDi={};
  /* 28/11/2026, Gab: «ogni contenuto bisogna renderlo anche scaricabile.. stampare e scegliere piu voci da mettere in un unico contenuto da stampare o scaricare» */
  var racc=[];
  box.insertAdjacentHTML("beforeend",'<div class="lc-racc" hidden><span class="lc-racc-n"></span><button type="button" class="mini oro" data-racc="pdf">Scarica il PDF</button><button type="button" class="mini" data-racc="stampa">Stampa</button><button type="button" class="mini" data-racc="svuota">Svuota</button></div>');
  var barra=box.querySelector(".lc-racc");
  barra.querySelectorAll("[data-racc]").forEach(function(b){b.onclick=function(){var m=b.getAttribute("data-racc");
    if(m==="svuota"){racc=[];box.querySelectorAll("[data-sp]").forEach(function(x){x.checked=false;});segnaRacc();return;}
    esporta(racc.slice(),m,b);};});
  function segnaRacc(){barra.hidden=!racc.length;barra.querySelector(".lc-racc-n").textContent="Raccolta · "+racc.length+(racc.length===1?" pagina":" pagine");
    box.querySelectorAll("[data-sp]").forEach(function(x){var i=-1;racc.forEach(function(r,j){if(r.id===x.getAttribute("data-sp"))i=j;});x.checked=i>=0;
      var n=x.parentNode.querySelector(".lc-sp-n");if(n)n.textContent=i>=0?String(i+1):"";});}

  /* 28/12/2026 · lettura nuova di una voce (pezzo 29b dell'app, voce presa dalla banca dati con fm_voce_coscienza).
     Una voce che ha i testi col segno si apre nella pagina di lettura; le altre nel libro, come prima.
     Se il pezzo non c'è o la banca dati non risponde, tutto resta com'era. */
  var saltaLettura=0;
  function lettura(id){var L=window.fmVoceLettura;if(!L||!id||/^p-/.test(id))return Promise.resolve(null);
    try{return L.leggi(id).then(function(d){return d||null;},function(){return null;});}catch(e){return Promise.resolve(null);}}
  function apreLettura(id,d){window.fmVoceLettura.apri(d,{via:via(id),apriVoce:vaiVoce});}
  if(fonte.voceIniziale&&window.fmVoceLettura&&window.fmVoceLettura.attesa){try{window.fmVoceLettura.attesa(fonte.voceIniziale);}catch(e){}}
  fonte.indice().then(function(r){righe=(r||[]).slice().sort(function(a,b){return a.ordine-b.ordine;});
    righe.forEach(function(x){var p=x.padre_id||"_"+x.sezione;(figli[p]=figli[p]||[]).push(x);});pienoDi={};righe.forEach(function(x){if(+x.card>0||coll(x).length){var r=x;while(r){pienoDi[r.id]=1;var pid=r.padre_id;r=pid?righe.filter(function(y){return y.id===pid;})[0]:null;}}});disegnaIndice();if(fonte.voceIniziale)apriVoce(fonte.voceIniziale);},
    function(){ind.innerHTML='<p class="lc-vuoto">L\'indice non si legge adesso.</p>';});
  /* 11/12/2026 · Gab: «voglio poter mandare ai ragazzi la voce del pmo» → il link di una voce apre il libro su quella voce.
     L'indice dà solo le voci che chi apre può leggere: se la voce non c'è, la decide fonte.voceMancante (accesso o avviso). */
  function apriVoce(id,libro){
    if(!libro&&window.fmVoceLettura){lettura(id).then(function(d){if(d)apreLettura(id,d);else apriVoce(id,true);});return;}
    var r=righe.filter(function(x){return x.id===id;})[0];
    if(!r){if(fonte.voceMancante)fonte.voceMancante();return;}
    if(fonte.forma==="tabella"){chiesta=id;gruppi=gruppi||{};gruppi[r.sezione]=1;disegnaIndice();var z=ind.querySelector('.lc-voce[data-voce="'+id+'"]');
      if(z){z.querySelector(".lc-riga").click();setTimeout(function(){z.scrollIntoView({block:"start",behavior:"smooth"});},60);}return;}
    if(fonte.forma==="parti"&&parteAperta!==r.sezione){parteAperta=r.sezione;disegnaIndice();}
    var cat=[];while(r){cat.unshift(r.id);var pid=r.padre_id;r=pid?righe.filter(function(y){return y.id===pid;})[0]:null;}
    var d=null;cat.forEach(function(vid){var e=ind.querySelector('.lc-voce[data-voce="'+vid+'"]');if(!e)return;d=e;var b=d.querySelector(".lc-riga");
      if(b&&!b.disabled&&b.getAttribute("aria-expanded")!=="true"){saltaLettura=1;try{b.click();}finally{saltaLettura=0;}}});
    if(d)setTimeout(function(){d.scrollIntoView({block:"start",behavior:"smooth"});},60);
  }

  var parteAperta=null,gruppi=null;
  function disegnaIndice(){
    var sez=[],vis={};righe.forEach(function(r){if(!vis[r.sezione]){vis[r.sezione]=1;sez.push(r);}});
    sez.sort(function(a,b){return a.sezione_ordine-b.sezione_ordine;});
    /* 16/12/2026: forma «a parti» della veste nuova (ingresso sulle quattro parti, poi le voci della parte, poi la voce) */
    if(fonte.forma==="tabella"){disegnaTabella(sez);return;}
    if(fonte.forma==="parti"){disegnaParti(sez);return;}
    ind.innerHTML='<header class="lc-front"><p class="lc-orn">❦</p><h1>Akasha</h1>'+APERTURA+(fonte.avviso?AVVISO:'')+'<p class="lc-sotto">Indice</p><div class="lc-filetto"></div></header>'+
      sez.map(function(s){
        return '<section class="lc-parte"><h2><span class="lc-num">'+ROMANI[s.sezione_ordine]+'</span>'+esc(s.sezione_nome)+'</h2>'+
          (figli["_"+s.sezione]||[]).filter(function(v){return !v.padre_id;}).map(voceH).join("")+(fonte.extra?(fonte.extra(s)||""):"")+'</section>';
      }).join("")+'<p class="lc-orn lc-fine">❦</p>';
    legaVoci(ind);
  }
  /* 1/1/2027 · Gab: «io ho chiesto delle tabelle» · «molto meglio» · «Si» sulla prova: Akasha è la stessa tabella del Sistema informativo di Integrator,
     per chi legge: una riga per argomento, i testi si aprono nella riga. Gli argomenti senza testi non compaiono. */
  /* fonte.fuori(v): argomenti che non si elencano (Gab 1/1/2027 sul Manuale: «mi sembra una cosa che non c entra»). Il link diretto li apre lo stesso. */
  var chiesta=null;
  function inT(v){if(!pienoDi[v.id])return !!v.sempre;if(!fonte.fuori||!fonte.fuori(v))return true;
    var c=chiesta;while(c){if(c===v.id)return true;c=(righe.filter(function(y){return y.id===c;})[0]||{}).padre_id;}return false;}
  function disegnaTabella(sez){
    sez=sez.filter(function(s){return (figli["_"+s.sezione]||[]).some(inT)||(fonte.extra&&fonte.extra(s));});
    if(!sez.length){ind.innerHTML='<p class="lc-vuoto">L\'indice non si legge adesso.</p>';return;}
    gruppi=gruppi||{};if(!Object.keys(gruppi).length)gruppi[sez[0].sezione]=1;
    function righeT(k,n){return (figli[k]||[]).filter(inT).map(function(v){
      /* nell'indice ma senza testi da leggere: riservata (lucchetto, si tocca e dice chi la apre) o in preparazione (ferma) */
      if(!pienoDi[v.id]&&v.stato!=="riservata")return '<div class="lc-voce lc-tf0"><span class="lc-tit" style="--d:'+n+'">'+esc(v.titolo)+'</span><span class="lc-tn">in preparazione</span></div>'+righeT(v.id,n+1);
      if(!pienoDi[v.id])return '<div class="lc-voce lc-piena lc-tv lc-tchiusa" data-voce="'+esc(v.id)+'"><button type="button" class="lc-riga" aria-expanded="false"><span class="lc-tit" style="--d:'+n+'">'+esc(v.titolo)+'</span><span class="lc-tn"><svg viewBox="0 0 24 24" role="img" aria-label="riservata"><path d="M6 11h12v9H6zM8.5 11V7.5a3.5 3.5 0 017 0V11"/></svg></span></button><div class="lc-dentro" hidden>'+(fonte.chiusa?fonte.chiusa(v):"")+'</div></div>'+righeT(v.id,n+1);
      return '<div class="lc-voce lc-piena lc-tv" data-voce="'+esc(v.id)+'"><button type="button" class="lc-riga" aria-expanded="false"><span class="lc-tit" style="--d:'+n+'">'+esc(v.titolo)+(nuovo(v)?'<i class="lc-nuovo" title="novità"></i>':'')+'</span><span class="lc-tn">'+(v.senza?"":+v.card||"")+'</span></button><div class="lc-dentro" hidden></div></div>'+righeT(v.id,n+1);}).join("");}
    ind.innerHTML='<div class="lc-tab"><div class="lc-tcapo"><span>Argomento</span><span>Testi</span></div>'+sez.map(function(s){var a=!!gruppi[s.sezione];
      return '<section><h2><button type="button" class="lc-tg" data-tg="'+esc(s.sezione)+'" aria-expanded="'+a+'"><span class="lc-tf" aria-hidden="true">›</span>'+esc(s.sezione_nome)+'</button></h2><div'+(a?'':' hidden')+'>'+righeT("_"+s.sezione,0)+(fonte.extra?(fonte.extra(s)||""):"")+'</div></section>';}).join("")+'</div>';
    ind.querySelectorAll("[data-tg]").forEach(function(b){b.onclick=function(){var k=b.getAttribute("data-tg"),a=!gruppi[k];if(a)gruppi[k]=1;else gruppi[k]=0;b.setAttribute("aria-expanded",a);b.parentNode.nextSibling.hidden=!a;};});
    ind.querySelectorAll(".lc-tv").forEach(function(d){var b=d.querySelector(".lc-riga"),w=d.querySelector(".lc-dentro");
      b.onclick=function(){var a=b.getAttribute("aria-expanded")!=="true",y=b.getBoundingClientRect().top;
        ind.querySelectorAll('.lc-tv>.lc-riga[aria-expanded="true"]').forEach(function(x){x.setAttribute("aria-expanded","false");x.nextSibling.hidden=true;});
        b.setAttribute("aria-expanded",a);w.hidden=!a;if(a&&!w._pieno&&!d.classList.contains("lc-tchiusa")){w._pieno=1;riempiT(d.getAttribute("data-voce"),w);}
        /* si chiude la riga aperta prima: quella toccata resta dov'era sullo schermo */
        window.scrollBy(0,b.getBoundingClientRect().top-y);};});
  }
  function riempiT(id,w){
    var v=righe.filter(function(r){return r.id===id;})[0]||{};
    w.innerHTML='<div class="lc-tlista"><p class="lc-vuoto">Un momento…</p></div>'+collH(v)+'<div class="lc-tpie"></div>';
    var lista=w.querySelector(".lc-tlista"),pie=w.querySelector(".lc-tpie");
    w.querySelectorAll("[data-link]").forEach(function(a){a.onclick=function(ev){var k=coll(v)[+a.getAttribute("data-link")];if(!k||!fonte.apri)return;ev.preventDefault();fonte.apri(k);};});
    Promise.all([lettura(id),carte(id).then(null,function(){return null;})]).then(function(x){
      var d=x[0],L=window.fmVoceLettura,pz=d&&L.parti?L.parti(d):null,l=pz&&pz.length?pz:x[1];if(!(pz&&pz.length))pz=null;
      if(!l){lista.innerHTML='<p class="lc-vuoto">I testi non si leggono adesso.</p>';w._pieno=0;delete cacheCarte[id];return;}
      lista.innerHTML=(v.descrizione?'<p class="lc-desc">'+esc(v.descrizione)+'</p>':'')+l.map(function(k,i){var t=k.titolo||v.titolo||"";
        return '<div class="lc-tt"'+(i>7&&l.length>9?' hidden':'')+'>'+(pz||v.senza?'':'<label class="lc-sp" title="Metti nella raccolta"><input type="checkbox" data-sp="'+esc(k.id)+'" data-i="'+i+'" aria-label="Metti nella raccolta: '+esc(t)+'"><span class="lc-sp-n"></span></label>')+
          '<button type="button" class="lc-tb" data-i="'+i+'" aria-expanded="false"><span class="lc-tf" aria-hidden="true">›</span><span>'+esc(t)+'</span></button><div class="lc-tx" hidden></div></div>';}).join("")+
        (l.length>9?'<button type="button" class="lc-cond lc-ttutti">Mostra tutti, '+l.length+'</button>':'');
      if(!l.length&&!coll(v).length)lista.innerHTML+='<p class="lc-vuoto">I testi sono nelle voci qui sotto.</p>';
      var tu=lista.querySelector(".lc-ttutti");if(tu)tu.onclick=function(){lista.querySelectorAll(".lc-tt[hidden]").forEach(function(q){q.hidden=false;});tu.remove();};
      pie.innerHTML=(fonte.condividi&&!v.senza?'<button type="button" class="lc-cond" data-tcond="1">Condividi</button>':'')+(pz?'<button type="button" class="lc-cond" data-tint="1">Leggi a pagina intera</button>':l.length&&!v.senza?'<button type="button" class="lc-cond" data-tpdf="1">Scegli per il PDF</button>':'')+(fonte.proponi?fonte.proponi(v):'');
      var c=pie.querySelector("[data-tcond]");if(c)c.onclick=function(){fonte.condividi(v,c);};
      c=pie.querySelector("[data-tint]");if(c)c.onclick=function(){apreLettura(id,d);};
      var sb=pie.querySelector("[data-tpdf]");if(sb)sb.onclick=function(){var on=!lista.classList.contains("lc-scegli");lista.classList.toggle("lc-scegli",on);sb.textContent=on?"Fatto":"Scegli per il PDF";if(on&&tu&&tu.isConnected)tu.click();};
      lista.querySelectorAll("[data-sp]").forEach(function(q){q.onchange=function(){var cid=q.getAttribute("data-sp");racc=racc.filter(function(r){return r.id!==cid;});if(q.checked)racc.push({id:cid,capId:id,titolo:l[+q.getAttribute("data-i")].titolo});segnaRacc();};});segnaRacc();
      lista.querySelectorAll(".lc-tb").forEach(function(b){b.onclick=function(){var i=+b.getAttribute("data-i"),t=b.nextSibling,a=b.getAttribute("aria-expanded")!=="true";b.setAttribute("aria-expanded",a);t.hidden=!a;if(a&&!t._pieno){t._pieno=1;testoT(t,i);}};});
      function testoT(t,i){
        if(pz){t.innerHTML=pz[i].html;L.foto(t);return;}
        t.innerHTML='<p class="lc-vuoto">Un momento…</p>';
        fonte.pagina(l[i].id).then(function(p){p=p||{};if(p.html){t.innerHTML=p.html;return;}var r=String(p.testo||"").split("\n");r.shift();
          t.innerHTML=(p.ai?'<p class="lc-tai">AI</p>':'')+r.join("\n").split(/\n+/).filter(Boolean).map(function(q){return '<p>'+esc(q)+'</p>';}).join("")+(p.media||[]).map(mediaH).join("")+'<button type="button" class="lc-cond">Apri la pagina</button>';
          t.lastChild.onclick=function(){apriPagina(id,i);};},function(){t._pieno=0;t.innerHTML='<p class="lc-vuoto">Il testo non si legge adesso.</p>';});}
    });
  }
  function disegnaParti(sez){
    var s=parteAperta&&sez.filter(function(x){return x.sezione===parteAperta;})[0];
    if(s){
      ind.innerHTML='<div class="lc-ptesta"><button type="button" class="lc-ptorna">‹ Akasha</button></div>'+
        '<p class="lc-psopra">Indice</p><h2 class="lc-ph"><span class="lc-pnum">'+(ROMANI[s.sezione_ordine]||"")+'</span>'+esc(s.sezione_nome)+'</h2>'+
        '<div class="lc-pvoci">'+(figli["_"+s.sezione]||[]).filter(function(v){return !v.padre_id;}).map(voceH).join("")+(fonte.extra?(fonte.extra(s)||""):"")+'</div>';
      ind.querySelector(".lc-ptorna").onclick=function(){parteAperta=null;disegnaIndice();su();};
      legaVoci(ind);return;
    }
    var recenti=righe.filter(function(r){return r.ultima&&+r.card>0;}).sort(function(a,b){return new Date(b.ultima)-new Date(a.ultima);}).slice(0,3);
    ind.innerHTML='<p class="lc-et">Indice</p><div class="lc-parti">'+sez.map(function(x){
        return '<button type="button" class="lc-p" data-parte="'+esc(x.sezione)+'"><em>'+(ROMANI[x.sezione_ordine]||"")+'</em><b>'+esc(x.sezione_nome)+'</b></button>';}).join("")+'</div>'+
      (recenti.length?'<p class="lc-et">Appena entrati</p>'+recenti.map(function(r){var p=righe.filter(function(y){return y.id===r.padre_id;})[0];
        return '<button type="button" class="lc-recente" data-recente="'+esc(r.id)+'"><span class="lc-rtipo">Voce</span><b>'+esc(r.titolo)+'</b><small>'+esc((ROMANI[r.sezione_ordine]||"")+" "+(r.sezione_nome||"")+(p?" › "+p.titolo:""))+'</small><span class="lc-freccia">›</span></button>';}).join(""):"");
    ind.querySelectorAll("[data-parte]").forEach(function(b){b.onclick=function(){parteAperta=b.getAttribute("data-parte");disegnaIndice();su();};});
    ind.querySelectorAll("[data-recente]").forEach(function(b){b.onclick=function(){apriVoce(b.getAttribute("data-recente"));};});
  }
  function su(){try{var t=box.getBoundingClientRect().top+window.pageYOffset-70;if(window.pageYOffset>t)window.scrollTo(0,Math.max(0,t));}catch(e){}}
  /* 8/11 Gab: «rendi riconoscibili le pagine con contenuti all interno»: voce piena = ha card (o le ha una sua sottovoce); vuota = sbiadita, senza freccia, non si apre */
  function voceH(v){
    var el=COL[v.elemento],pieno=!!pienoDi[v.id];
    return '<div class="lc-voce'+(v.profondita?' lc-sotto-v':'')+(pieno?' lc-piena':' lc-vuota')+'" data-voce="'+esc(v.id)+'">'+
      '<button class="lc-riga" aria-expanded="false"'+(pieno?'':' disabled')+'><span class="lc-tit">'+(el?'<i class="lc-el" style="background:'+el+'"></i>':'')+esc(v.titolo)+
      (nuovo(v)?'<i class="lc-nuovo" title="novità"></i>':'')+'</span><span class="lc-punti"></span><span class="lc-freccia">'+(pieno?'›':'')+'</span></button>'+
      '<div class="lc-dentro" hidden></div></div>';
  }
  function legaVoci(c){
    c.querySelectorAll(".lc-voce").forEach(function(d){if(d._legata)return;d._legata=1;
      var b=d.querySelector(".lc-riga"),dentro=d.querySelector(".lc-dentro");
      if(b.disabled)return;
      function apriChiudi(){var aperta=b.getAttribute("aria-expanded")==="true";
        b.setAttribute("aria-expanded",aperta?"false":"true");dentro.hidden=aperta;
        if(!aperta&&!dentro._pieno){dentro._pieno=1;riempi(d.getAttribute("data-voce"),dentro);}}
      b.onclick=function(){var id=d.getAttribute("data-voce");
        if(saltaLettura||!window.fmVoceLettura||b.getAttribute("aria-expanded")==="true"){apriChiudi();return;}
        if(d._chiede)return;d._chiede=1;carte(id);/* intanto le pagine del libro si caricano: se la lettura nuova non c'è, la voce si apre senza aspettare due volte */
        lettura(id).then(function(x){d._chiede=0;if(x)apreLettura(id,x);else apriChiudi();});};});
  }
  function riempi(id,dentro){
    var v=righe.filter(function(r){return r.id===id;})[0]||{},sub=figli[id]||[];
    /* 11/12/2026 · Gab: «è obbligatorio il tasto condividi in alto, in ogni pagina e articolo» → Condividi in cima a ogni voce aperta */
    dentro.innerHTML='<div class="lc-cond-r">'+(fonte.condividi?'<button type="button" class="lc-cond"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6"/></svg>Condividi</button>':'')+(fonte.proponi?fonte.proponi(v):'')+'</div>'+(v.descrizione?'<p class="lc-desc">'+esc(v.descrizione)+'</p>':'')+collH(v)+sub.map(voceH).join("")+'<div class="lc-carte"><p class="lc-vuoto">Un momento…</p></div>'+(fonte.collegate?'<div class="lc-coll" hidden></div>':'');
    legaVoci(dentro);
    var cl=dentro.querySelector(".lc-coll");if(cl&&cl.parentNode===dentro&&v.titolo)collegate(cl,[v.titolo],{voce:id});
    var cb=dentro.querySelector(".lc-cond");if(cb&&cb.parentNode.parentNode===dentro)cb.onclick=function(){fonte.condividi(v,cb);};
    dentro.querySelectorAll("[data-link]").forEach(function(a){a.onclick=function(ev){var k=coll(v)[+a.getAttribute("data-link")];if(!k||!fonte.apri)return;ev.preventDefault();fonte.apri(k);};});
    var box=dentro.querySelector(".lc-carte");
    carte(id).then(function(l){
      if(!l.length){box.innerHTML=sub.length?'':'';return;}
      box.innerHTML='<ol class="lc-gloss">'+l.map(function(k,i){
        var t=k.titolo||"";
        return '<li><label class="lc-sp" title="Metti nella raccolta"><input type="checkbox" data-sp="'+esc(k.id)+'" data-i="'+i+'" aria-label="Metti nella raccolta: '+esc(t)+'"><span class="lc-sp-n"></span></label><button data-carta="'+esc(k.id)+'" data-cap="'+esc(id)+'" data-i="'+i+'"><span class="lc-ct">'+esc(t)+'</span><span class="lc-cf" aria-hidden="true">›</span></button></li>';}).join("")+'</ol><div class="lc-pdf-r"><button type="button" class="lc-scegli-b">Scegli per il PDF</button></div>';
      /* 20/12: la scelta per il PDF (raccolta del 28/11) si apre col tasto, le caselle non stanno sempre in vista */
      var sb=box.querySelector(".lc-pdf-r .lc-scegli-b");if(sb){sb.onclick=function(){var on=!box.classList.contains("lc-scegli");box.classList.toggle("lc-scegli",on);sb.textContent=on?"Fatto":"Scegli per il PDF";sb.classList.toggle("lc-on",on);};}
      box.querySelectorAll("[data-carta]").forEach(function(b){b.onclick=function(){apriPagina(id,+b.getAttribute("data-i"));};});
      box.querySelectorAll("[data-sp]").forEach(function(x){x.onchange=function(){var cid=x.getAttribute("data-sp");
        racc=racc.filter(function(r){return r.id!==cid;});if(x.checked){var k=l[+x.getAttribute("data-i")];racc.push({id:cid,capId:id,titolo:k.titolo});}segnaRacc();};});
      segnaRacc();
    },function(){box.innerHTML='<p class="lc-vuoto">Le pagine non si leggono adesso.</p>';});
  }
  /* 9/11 Gab: «qualunque link faccio creare … vanno sempre messi nell indice… riconoscendone la voce adeguata» → fonte.collegamenti(voce) dà le pagine della voce */
  function coll(v){return (fonte.collegamenti&&fonte.collegamenti(v))||[];}
  function collH(v){return coll(v).map(function(k,i){return '<div class="lc-mappa"><a class="lc-riga" data-link="'+i+'" href="'+esc(k.url)+'" style="color:inherit;text-decoration:none"><span class="lc-tit">'+esc(k.titolo)+'</span><span class="lc-punti"></span><span class="lc-freccia">›</span></a></div>';}).join("");}
  function carte(id){if(!cacheCarte[id])cacheCarte[id]=fonte.carte(id).then(function(l){return l||[];},function(e){delete cacheCarte[id];throw e;});return cacheCarte[id];}
  function via(id){var out=[],r=righe.filter(function(x){return x.id===id;})[0];if(!r)return out;out.unshift(r.titolo);
    while(r&&r.padre_id){r=righe.filter(function(x){return x.id===r.padre_id;})[0];if(r)out.unshift(r.titolo);}
    var s=righe.filter(function(x){return x.id===id;})[0];if(s)out.unshift(s.sezione_nome);return out;}

  var sy=0;
  function apriPagina(capId,i){
    carte(capId).then(function(l){var k=l[i];if(!k)return;
      sy=sy||window.scrollY;ind.hidden=true;pag.hidden=false;window.scrollTo(0,0);
      pag.innerHTML='<p class="lc-vuoto">Un momento…</p>';
      fonte.pagina(k.id).then(function(p){p=p||{};
        var righeT=String(p.testo||"").split("\n"),tit=righeT.shift()||k.titolo,corpo=righeT.join("\n").trim();
        var par=corpo.split(/\n+/).filter(Boolean);
        /* 28/11: la riga «data · Autore: …» sotto il titolo, piccola, senza capolettera */
        var firma=par.length&&/·\s*Autore:/.test(par[0])&&par[0].length<120?par.shift():"";
        pag.innerHTML='<button class="lc-torna">‹ Indice</button>'+
          '<p class="lc-via">'+esc(via(capId).join(" › "))+'</p>'+
          '<h1 class="lc-ptit">'+esc(tit)+'</h1>'+(firma?'<p class="lc-firma">'+esc(firma)+'</p>':'')+(p.ai?'<p style="margin:6px 0 0"><span class="fm-ai" title="Scritta con l\'intelligenza artificiale" style="display:inline-block;font-size:18px;letter-spacing:.08em;border:1px solid rgba(212,175,106,.6);color:#D4AF6A;border-radius:8px;padding:0 8px;margin:0 0 10px">AI</span></p>':'')+'<div class="lc-filetto"></div>'+
          '<div class="lc-testo">'+(function(){var usate={};return par.map(function(x,j){return '<p'+(j===0?' class="lc-capo"':'')+'>'+parole(esc(x),capId,usate)+'</p>';}).join("");})()+'</div>'+
          ((p.media||[]).map(mediaH).join(""))+
          '<div class="lc-azioni"><button type="button" class="mini oro" data-esp="pdf">Scarica il PDF</button><button type="button" class="mini" data-esp="stampa">Stampa</button></div>'+
          (fonte.versioni?'<div class="lc-ver"></div>':'')+
          ((p.uscite||[]).length?'<div class="lc-uscite"><p class="lc-et">Dove è uscita</p>'+p.uscite.map(function(u,j){return '<button class="lc-usc" data-u="'+j+'">'+esc(u.dove)+' ›</button>';}).join("")+'</div>':'')+
          (fonte.collegate?'<div class="lc-coll" hidden></div>':'')+'<div class="lc-domanda" hidden></div>'+
          '<nav class="lc-sfoglia">'+(i>0?'<button data-s="'+(i-1)+'">‹ pagina prima</button>':'<span></span>')+
          '<span class="lc-orn">❦</span>'+(i<l.length-1?'<button data-s="'+(i+1)+'">pagina dopo ›</button>':'<span></span>')+'</nav>';
        pag.querySelector(".lc-torna").onclick=chiudiPagina;
        pag.querySelectorAll(".lc-par").forEach(function(b){b.onclick=function(ev){ev.stopPropagation();anteprima(b);};});
        var cl=pag.querySelector(".lc-coll"),vc=righe.filter(function(r){return r.id===capId;})[0];if(cl)collegate(cl,[tit,vc&&vc.titolo],{voce:capId,carta:k.id,titolo:tit});
        pag.querySelectorAll("[data-esp]").forEach(function(b){b.onclick=function(){esporta([{id:k.id,capId:capId,titolo:k.titolo,p:p}],b.getAttribute("data-esp"),b);};});
        /* 28/11 Gab: ogni pagina visibile a tutti ha il suo indirizzo fisso (/voci/…), come un'enciclopedia */
        indirizziFissi().then(function(m){var u=m.righe&&m.righe[k.id],az=pag.querySelector(".lc-azioni");if(!u||!az||!document.body.contains(az))return;
          var b=document.createElement("button");b.type="button";b.className="mini";b.textContent="Copia il link";
          b.onclick=function(){copiaLink("https://app.felicitasmundi.com"+u,b);};az.appendChild(b);});
        /* 9/11 Gab «si»: il tasto «Versioni» anche nelle pagine del libro */
        if(fonte.versioni)fonte.versioni(pag.querySelector(".lc-ver"),k.id,function(){delete cacheCarte[capId];apriPagina(capId,i);});
        pag.querySelectorAll("[data-s]").forEach(function(b){b.onclick=function(){apriPagina(capId,+b.getAttribute("data-s"));};});
        pag.querySelectorAll("[data-u]").forEach(function(b){b.onclick=function(){var u=p.uscite[+b.getAttribute("data-u")];if(fonte.vai)fonte.vai(u.url);else location.href=u.url;};});
      },function(){pag.innerHTML='<button class="lc-torna">‹ Indice</button><p class="lc-vuoto">La pagina non si legge adesso.</p>';pag.querySelector(".lc-torna").onclick=chiudiPagina;});
    });
  }
  /* 23/12/2026 · enciclopedia. Nel testo di una pagina, le parole che sono il nome di un'altra voce dell'indice si toccano:
     si apre un riquadro con il nome, dove sta e le prime righe, senza lasciare la pagina. Ogni voce una volta sola per pagina.
     I nomi di una parola sola valgono solo scritti con la maiuscola, così «servizi» o «ricerca» nel discorso restano testo. */
  var parRe=null,parPer={};
  function parolePronte(){if(parRe!==null)return;parPer={};var nomi=[];
    righe.forEach(function(r){var t=String(r.titolo||"").trim();if(t.length<5)return;var c=esc(t),k=c.toLowerCase();if(parPer[k])return;parPer[k]={id:r.id,uno:!/\s/.test(t),come:c};nomi.push(c);});
    nomi.sort(function(a,b){return b.length-a.length;});
    try{parRe=nomi.length?new RegExp("(^|[^\\p{L}\\p{N}])("+nomi.map(function(n){return n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");}).join("|")+")(?![\\p{L}\\p{N}])","giu"):false;}catch(e){parRe=false;}}
  function parole(h,capId,usate){parolePronte();if(!parRe)return h;
    return h.replace(parRe,function(tutto,prima,nome){var o=parPer[nome.toLowerCase()];
      if(!o||o.id===capId||usate[o.id]||(o.uno&&nome!==o.come))return tutto;usate[o.id]=1;
      return prima+'<button type="button" class="lc-par" data-par="'+esc(o.id)+'">'+nome+'</button>';});}
  function chiudiAnteprima(){var a=box.querySelector(".lc-ant");if(a)a.remove();pag.style.minHeight="";document.removeEventListener("click",fuoriAnteprima,true);document.removeEventListener("keydown",tastoAnteprima,true);}
  function fuoriAnteprima(ev){var a=box.querySelector(".lc-ant");if(a&&!a.contains(ev.target))chiudiAnteprima();}
  function tastoAnteprima(ev){if(ev.key==="Escape")chiudiAnteprima();}
  function anteprima(b){var id=b.getAttribute("data-par"),gia=box.querySelector(".lc-ant");var stessa=gia&&gia.getAttribute("data-di")===id;chiudiAnteprima();if(stessa)return;
    var v=righe.filter(function(r){return r.id===id;})[0];if(!v)return;
    var a=document.createElement("div");a.className="lc-ant";a.setAttribute("role","dialog");a.setAttribute("aria-label",v.titolo);a.setAttribute("data-di",id);
    var dove=via(id);dove.pop();
    a.innerHTML='<div class="lc-ant-im" hidden></div><div class="lc-ant-c">'+(dove.length?'<p class="lc-ant-via">'+esc(dove.join(" › "))+'</p>':'')+'<b class="lc-ant-t">'+esc(v.titolo)+'</b>'+
      '<p class="lc-ant-x">'+(v.descrizione?esc(v.descrizione):'')+'</p><button type="button" class="lc-ant-apri">Apri la voce ›</button></div>';
    pag.appendChild(a);
    /* sotto la parola toccata, dentro i bordi della pagina */
    var rp=pag.getBoundingClientRect(),rb=b.getBoundingClientRect(),l=Math.min(Math.max(rb.left-rp.left-20,0),Math.max(rp.width-a.offsetWidth,0));
    a.style.left=l+"px";a.style.top=(rb.bottom-rp.top+8)+"px";
    /* la pagina si allunga quanto serve, così il riquadro non finisce sotto il menu in basso */
    function inVista(){try{pag.style.minHeight=(a.offsetTop+a.offsetHeight+16)+"px";var r=a.getBoundingClientRect(),giu=r.bottom-(window.innerHeight-120);if(giu>0)window.scrollBy({top:Math.min(giu,Math.max(r.top-90,0)),behavior:"smooth"});}catch(e){}}setTimeout(inVista,80);
    a.querySelector(".lc-ant-apri").onclick=function(){chiudiAnteprima();vaiVoce(id);};
    setTimeout(function(){document.addEventListener("click",fuoriAnteprima,true);document.addEventListener("keydown",tastoAnteprima,true);},0);
    /* le prime righe e la foto vengono dalla prima pagina della voce, quando la voce non ha una sua descrizione */
    var tx=a.querySelector(".lc-ant-x"),im=a.querySelector(".lc-ant-im");
    carte(id).then(function(l){if(!document.body.contains(a))return;
      if(!l.length){if(!v.descrizione){var sub=(figli[id]||[]).map(function(x){return x.titolo;});if(sub.length)tx.textContent=sub.slice(0,6).join(" · ");else tx.hidden=true;inVista();}return;}
      leggiPag({id:l[0].id}).then(function(p){if(!document.body.contains(a)||!p)return;
        if(!v.descrizione){var r=String(p.testo||"").split("\n");r.shift();var t=r.join(" ").replace(/\s+/g," ").trim();if(t.length>190)t=t.slice(0,190).replace(/\s+\S*$/,"")+"…";if(t)tx.textContent=t;else tx.hidden=true;inVista();}
        var f=(p.media||[]).filter(function(m){return m.tipo==="foto"&&m.url;})[0];
        if(f){var g=new Image();g.alt="";g.onload=function(){if(document.body.contains(a)){im.appendChild(g);im.hidden=false;inVista();}};g.src=f.url;}
      },function(){if(!v.descrizione)tx.hidden=true;});
    },function(){if(!v.descrizione)tx.hidden=true;});
  }
  function vaiVoce(id){if(!pag.hidden)chiudiPagina();if(fonte.forma==="parti"||fonte.forma==="tabella"){apriVoce(id);return;}var d=box.querySelector('[data-voce="'+id+'"] > .lc-riga');if(d&&d.getAttribute("aria-expanded")!=="true")d.click();}
  /* «Voci collegate»: gli altri contenuti della piattaforma che parlano della stessa cosa (li trova e li disegna la pagina che ospita il libro) */
  function collegate(el,testi,salta){if(!fonte.collegate)return;try{fonte.collegate(el,testi.filter(Boolean),salta||{});}catch(e){}}
  function mediaH(m){
    var d=m.didascalia?'<figcaption>'+esc(m.didascalia)+'</figcaption>':'';
    if(m.tipo==="foto")return '<figure class="lc-media">'+(m.url?'<img src="'+esc(m.url)+'" alt="'+esc(m.didascalia||"")+'" loading="lazy">':'<div class="lc-segna">[ foto ]</div>')+d+'</figure>';
    if(m.tipo==="video"){var id=yt(m.url);return '<figure class="lc-media">'+(id?'<div class="lc-video"><iframe src="https://www.youtube-nocookie.com/embed/'+id+'" allowfullscreen loading="lazy" title="video"></iframe></div>':'<div class="lc-segna">[ video ]</div>')+d+'</figure>';}
    if(m.tipo==="pdf")return '<p class="lc-media"><a class="mini oro" href="'+esc(m.url)+'" target="_blank" rel="noopener">Apri il PDF</a></p>'; /* 25/11: SINTOS col PDF anche nel libro */
    if(m.tipo==="audio")return '<figure class="lc-media">'+(m.url?'<audio controls preload="none" src="'+esc(m.url)+'"></audio>':'<div class="lc-segna lc-segna-b">[ audio ]</div>')+d+'</figure>';
    return '';
  }
  /* Scarica il PDF (A5, pronto anche per la tipografia) e Stampa, per una pagina o per la raccolta */
  var cachePag={};
  function leggiPag(it){if(it.p)return Promise.resolve(it.p);if(!cachePag[it.id])cachePag[it.id]=fonte.pagina(it.id);return cachePag[it.id];}
  function pezzi(it,p){var r=String((p&&p.testo)||"").split("\n"),tit=(r.shift()||it.titolo||"").trim();
    return {via:via(it.capId).join(" › "),titolo:tit,par:r.join("\n").split(/\n+/).map(function(x){return x.trim();}).filter(Boolean),
      foto:((p&&p.media)||[]).filter(function(m){return m.tipo==="foto"&&m.url;}).map(function(m){return m.url;})};}
  function nomeFile(t){return (String(t||"cervello").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60)||"cervello")+".pdf";}
  /* 28/11 Gab: nell'apk Stampa e Scarica il PDF non facevano nulla (l'apk non stampa e non scarica):
     si aprono le pagine fisse (/voci/) nel browser del telefono, passando da github.io che l'apk manda fuori */
  function esportaApk(items,modo,btn){indirizziFissi().then(function(m){
      var ids=items.map(function(it){return it.id;}),ok=ids.filter(function(i){return m.righe&&m.righe[i];});
      if(ok.length<ids.length){if(btn)btn.insertAdjacentHTML("afterend",'<span class="lc-esp-e">Dall\u2019app si stampano solo le pagine visibili a tutti. Per questa apri FelicitasMundi dal browser.</span>');return;}
      var u=ok.length===1?m.righe[ok[0]]+"?fai="+modo:"/voci/raccolta.html?r="+ok.join(",")+"&fai="+modo;
      location.href="https://felicitasmundi.github.io"+u;});}
  function esporta(items,modo,btn){if(!items.length)return;if(window.FelicitasApp)return esportaApk(items,modo,btn);var lab=btn?btn.textContent:"";if(btn){btn.disabled=true;btn.textContent="Un momento…";}
    function fine(err){if(btn){btn.disabled=false;btn.textContent=lab;}if(err&&btn)btn.insertAdjacentHTML("afterend",'<span class="lc-esp-e">Non riesco adesso. Riprova.</span>');}
    Promise.all(items.map(function(it){return leggiPag(it).then(function(p){return pezzi(it,p);});})).then(function(doc){
      return (modo==="stampa"?stampa(doc):pdf(doc)).then(function(){fine();});}).catch(function(){fine(1);});}
  function titoloRacc(doc){var v={};doc.forEach(function(d){v[d.via]=1;});var k=Object.keys(v);return k.length===1?k[0].split(" › ").pop():"Raccolta";}
  function caricaJsPDF(){if(window.jspdf)return Promise.resolve(window.jspdf);
    return new Promise(function(ok,no){var s=document.createElement("script");s.src="comune/jspdf.umd.min.js?v=251";s.onload=function(){window.jspdf?ok(window.jspdf):no();};s.onerror=no;document.head.appendChild(s);});}
  function immagine(url){return new Promise(function(ok){var im=new Image();im.crossOrigin="anonymous";im.onload=function(){try{var c=document.createElement("canvas"),k=Math.min(1,1400/Math.max(im.naturalWidth,im.naturalHeight));
      c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);ok({d:c.toDataURL("image/jpeg",.85),w:c.width,h:c.height});}catch(e){ok(null);}};
    im.onerror=function(){ok(null);};im.src=url;});}
  function pdf(doc){return caricaJsPDF().then(function(J){
    return Promise.all(doc.map(function(d){return Promise.all(d.foto.map(immagine));})).then(function(imgs){
      var P=new J.jsPDF({unit:"mm",format:"a5"}),W=148,H=210,M=16,L=W-2*M,y=M,prima=true;
      function nuova(){if(!prima)P.addPage();prima=false;y=M;}
      function spazio(h){if(y+h>H-M-6){P.addPage();y=M;}}
      function righe(t,font,stile,size,lh,col){P.setFont(font,stile);P.setFontSize(size);P.setTextColor.apply(P,col||[20,20,20]);
        P.splitTextToSize(t,L).forEach(function(r){spazio(lh);P.text(r,M,y+lh*.75);y+=lh;});}
      if(doc.length>1){nuova();y=60;righe(titoloRacc(doc),"times","bold",22,10);y+=6;righe("Indice","times","italic",13,7,[120,95,40]);y+=2;
        doc.forEach(function(d,i){righe((i+1)+".  "+d.titolo,"times","normal",12,6.2);});}
      doc.forEach(function(d,i){nuova();
        if(d.via)righe(d.via,"times","italic",10,5,[120,95,40]);y+=2;
        righe(d.titolo,"times","bold",18,8.5);y+=4;
        d.par.forEach(function(x){righe(x,"times","normal",11.5,5.6);y+=2.4;});
        (imgs[i]||[]).forEach(function(im){if(!im)return;var w=L,h=im.h*w/im.w;if(h>120){h=120;w=im.w*h/im.h;}y+=3;spazio(h);P.addImage(im.d,"JPEG",M+(L-w)/2,y,w,h);y+=h+3;});});
      var n=P.getNumberOfPages();for(var k=1;k<=n;k++){P.setPage(k);P.setFont("times","normal");P.setFontSize(9);P.setTextColor(120,120,120);P.text(String(k),W/2,H-8,{align:"center"});}
      P.save(nomeFile(doc.length>1?titoloRacc(doc):doc[0].titolo));});});}
  function stampa(doc){return new Promise(function(ok){
    var old=document.getElementById("lc-stampa");if(old)old.remove();
    var s=document.createElement("div");s.id="lc-stampa";
    s.innerHTML=(doc.length>1?'<section class="lcs-cop"><h1>'+esc(titoloRacc(doc))+'</h1><p class="lcs-et">Indice</p><ol>'+doc.map(function(d){return '<li>'+esc(d.titolo)+'</li>';}).join("")+'</ol></section>':'')+
      doc.map(function(d){return '<article class="lcs-pag">'+(d.via?'<p class="lcs-via">'+esc(d.via)+'</p>':'')+'<h1>'+esc(d.titolo)+'</h1>'+d.par.map(function(x){return '<p>'+esc(x)+'</p>';}).join("")+
        d.foto.map(function(u){return '<img src="'+esc(u)+'" alt="">';}).join("")+'</article>';}).join("");
    document.body.appendChild(s);document.body.classList.add("lc-stampa-su");
    var imgs=[].slice.call(s.querySelectorAll("img"));
    Promise.all(imgs.map(function(im){return im.complete?1:new Promise(function(r){im.onload=im.onerror=r;});})).then(function(){
      var via=function(){document.body.classList.remove("lc-stampa-su");s.remove();window.removeEventListener("afterprint",via);};
      window.addEventListener("afterprint",via);setTimeout(function(){try{window.print();}catch(e){}ok();setTimeout(via,60000);},50);});});}
  function copiaLink(u,b){var ok=function(){var l=b.textContent;b.textContent="Link copiato";setTimeout(function(){b.textContent=l;},2000);};
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(u).then(ok,function(){prompt("Link",u);});}else{prompt("Link",u);}}
  function chiudiPagina(){chiudiAnteprima();pag.hidden=true;ind.hidden=false;window.scrollTo(0,sy);sy=0;}
  return {apriPagina:apriPagina,apriVoce:vaiVoce,
    /* la voce c'è e si può aprire (ha pagine, sue o di una sottovoce) */
    haVoce:function(id){return !!pienoDi[id];},
    /* apre una pagina sapendo la voce e la pagina (lo usa «Fai una domanda»); se la pagina non c'è, apre la voce */
    apriCarta:function(cap,rid){carte(cap).then(function(l){var i=-1;l.forEach(function(k,j){if(k.id===rid)i=j;});if(i>=0)apriPagina(cap,i);else vaiVoce(cap);},function(){vaiVoce(cap);});},
    /* la ricerca nuova (SQL 396) dà il nome della voce: qui si ritrova la voce dal nome */
    idDaTitolo:function(t){t=String(t||"").trim().toLowerCase();var r=righe.filter(function(x){return String(x.titolo||"").trim().toLowerCase()===t;})[0];return r?r.id:null;}};
};
})();
