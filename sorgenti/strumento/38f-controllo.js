/* ═══ CONTROLLO · terzo spazio di Integrator, solo nucleo · thread «Creare il pannello a righe del Cervello» · 17/12/2026 ═══
   Gab 17/12: «il gestionale e il sistema informativo dovrebbero essere proprio il sistema di controllo dell app, del database e del repositori»
   · «sarebbe l ideale avere in integrator quel pannello che … permette di vedere l avanzamento di tutti questi lavori giornalieri» · «vai con la sala».
   Cosa legge: dal vivo da GitHub (pubblico, senza chiavi) ultime uscite, PR aperte, controlli e collaudo dell'ultima uscita;
   dalla banca dati (SQL 414, solo nucleo) fm_lavori, fm_sql_registro, fm_stato.
   Cosa comanda: «Segna lanciata» su una SQL consegnata; «Pubblica» apre la PR su GitHub (Merge lì): la sala vede da sola chi l'ha unita.
   SQL, permessi, chiavi e codice restano in Supabase e GitHub: da qui si aprono con un tasto. */
var CO={gh:"https://api.github.com/repos/felicitasmundi/felicitasmundi.github.io",supa:"https://supabase.com/dashboard/project/gfnveesogkfvkrdudpfg",dati:null};
function coQuando(d){if(!d)return "";var t=new Date(d),o=new Date();
  var ora=t.toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"});
  if(t.toDateString()===o.toDateString())return "oggi "+ora;
  var ie=new Date(o);ie.setDate(o.getDate()-1);if(t.toDateString()===ie.toDateString())return "ieri "+ora;
  return t.toLocaleDateString("it-IT",{day:"numeric",month:"short"})+" "+ora;}
function coLuce(s){return '<span class="co-luce co-'+s+'" aria-hidden="true"></span>';}
/* GitHub senza chiave risponde a 60 richieste l'ora: le risposte restano 3 minuti nella sessione, «Aggiorna» le rilegge */
function coGh(p,nuovo){var k="fm-co-gh"+p;
  if(!nuovo){try{var c=JSON.parse(sessionStorage.getItem(k)||"null");if(c&&Date.now()-c.il<18e4)return Promise.resolve(c.v);}catch(e){}}
  return intEntro(fetch(CO.gh+p,{headers:{accept:"application/vnd.github+json"}}),12000).then(function(r){if(!r.ok)throw new Error("GitHub "+r.status);return r.json();})
    .then(function(v){try{sessionStorage.setItem(k,JSON.stringify({il:Date.now(),v:v}));}catch(e){}return v;});}
function coTitolo(m){return String(m||"").split("\n")[0].replace(/\s*\(#\d+\)\s*$/,"");}
var CO_IC={app:'<path d="M6 3.5h12v17H6z"/><path d="M10 17.5h4"/>',db:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
  codice:'<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12"/>',sic:'<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',
  priv:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><path d="M12 15v2"/>'};

function intControllo(nuovo){nuovo=nuovo===true;
  var d=$("#int-dentro");if(!d)return;
  if(!io.nucleo){d.innerHTML='<p class="abx-t">Il controllo si apre al nucleo.</p>';return;}
  d.innerHTML='<div id="co"><p class="nota">Un momento…</p></div>';
  var ok=function(r){return (r&&!r.error&&r.data)||[];},no=function(){return null;};
  /* 1/1/2027 · la banca dati e GitHub sono due letture separate: la pagina si disegna con la prima che arriva, GitHub non fa aspettare */
  var giro=CO.giro=(CO.giro||0)+1,mio=function(){return giro===CO.giro&&vista==="integrator"&&INT.spazio==="co";};
  var gh=Promise.all([
    coGh("/commits?sha=main&per_page=6",nuovo).catch(no),
    coGh("/pulls?state=open&per_page=40",nuovo).catch(no),
    coGh("/commits/main/check-runs?per_page=50",nuovo).catch(no),
    coGh("/actions/runs?branch=main&per_page=6",nuovo).catch(no)]);
  Promise.all([
    intEntro(db.from("fm_lavori").select("*").order("aggiornato_il",{ascending:false})).then(ok,function(){return [];}),
    intEntro(db.from("fm_sql_registro").select("*").order("numero",{ascending:false}).limit(40)).then(ok,function(){return [];}),
    intEntro(db.from("fm_stato").select("*")).then(ok,function(){return [];}),
    intEntro(coSviluppo()).catch(no),
    /* SQL 427: i guasti che le funzioni hanno segnalato e il nucleo non ha ancora visto */
    intEntro(db.from("fm_guasti").select("id,dove,testo,volte,primo_il,ultimo_il").is("visto_il",null).order("ultimo_il",{ascending:false}).limit(30)).then(ok,function(){return [];})
  ]).then(function(x){if(!mio())return;
    CO.dati={commit:null,pr:null,check:null,run:null,attende:true,lavori:x[0],sql:x[1],stato:x[2],svil:x[3],segnalati:x[4]||[],il:new Date()};coDisegna();
    return gh.then(function(g){if(!mio())return;CO.dati.commit=g[0];CO.dati.pr=g[1];CO.dati.check=g[2];CO.dati.run=g[3];CO.dati.attende=false;coDisegna();});});
}

/* SVILUPPO: le card della voce «Sviluppo» del Cervello (analisi e aggiornamenti), le più nuove in cima.
   18/12 Gab: «su integrator ci fosse un posto dove di volta in volta si vedono proprio quei contenuti di aggiornamento e sviluppo» · «vai sviluppo» */
function coSviluppo(){
  return db.from("cervello_capitoli").select("id").ilike("titolo","sviluppo").not("livello","is",null).limit(1).then(function(r){
    var v=r&&!r.error&&r.data&&r.data[0];if(!v)return null;
    return db.from("cervello_righe").select("id,testo,scritta_il").eq("capitolo_id",v.id).order("scritta_il",{ascending:false}).limit(8).then(function(q){
      return {voce:v.id,card:(q&&!q.error&&q.data)||[]};});}).catch(function(){return null;});}
function coSvTitolo(t){var p=String(t||"").split("\n");return {t:p[0].replace(/^\*+|\*+$/g,"").trim(),resto:p.slice(1).join("\n").trim()};}
function coSvApri(c){var x=coSvTitolo(c.testo);
  abxFoglio(x.t,'<p class="co-agg">'+esc(coQuando(c.scritta_il))+'</p>'+intParagrafi(x.resto).map(function(q){return '<p class="abx-t co-sv-p">'+intTestoP(q)+'</p>';}).join("")+
    '<div class="abx-tasti"><button type="button" class="abx-oro" id="co-sv-voce">Apri la voce</button></div>',"terra");
  $("#co-sv-voce").onclick=function(){abxChiudi();coSvVoce();};}
/* porta alla voce Sviluppo nel Sistema informativo */
function coSvVoce(){var id=CO.dati&&CO.dati.svil&&CO.dati.svil.voce;
  INT.spazio="si";try{localStorage.setItem("fm-int-spazio","si");}catch(e){}vIntegrator();
  var cerca=function(){var n=null;Object.keys(INT.nodi||{}).forEach(function(k){if(INT.nodi[k].capitolo_id===id)n=INT.nodi[k];});if(n)intMostra(n.id);};
  if(INT.nodi&&!INT.errore)cerca();else setTimeout(function t(){if(INT.nodi)cerca();else if(vista==="integrator")setTimeout(t,300);},300);}

function coParti(){var D=CO.dati,p={};
  // APP: ultime uscite, pubblicazione, collaudo dell'ultima uscita
  var app=[],sApp="ok";
  if(D.commit){D.commit.slice(0,3).forEach(function(c,i){app.push({t:i?"Uscita prima":"Ultima uscita",d:coTitolo(c.commit.message)+" · "+coQuando(c.commit.committer.date),s:"ok",u:c.html_url});});}
  else{app.push({t:"GitHub",d:D.attende?"Un momento…":"Non risponde adesso: riprova tra poco",s:"attenzione"});sApp="attenzione";}
  var pub=(D.run&&D.run.workflow_runs||[]).filter(function(r){return r.name==="Pubblica il sito";})[0];
  if(pub){var sp=pub.status!=="completed"?"attenzione":pub.conclusion==="success"?"ok":"guasto";
    app.push({t:"Pubblicazione",d:(pub.status!=="completed"?"In corso":pub.conclusion==="success"?"Riuscita":"Non riuscita")+" · "+coQuando(pub.created_at),s:sp,u:pub.html_url});
    if(sp==="guasto")sApp="guasto";else if(sp==="attenzione"&&sApp==="ok")sApp="attenzione";}
  (D.check&&D.check.check_runs||[]).filter(function(c){return /^collauda/.test(c.name);}).forEach(function(c){
    var liv=(c.name.match(/\((.*)\)/)||[])[1]||c.name;liv=liv.replace("karma_yoga","karma yoga");
    var s=c.status!=="completed"?"attenzione":c.conclusion==="success"?"ok":"guasto";
    app.push({t:"Collaudo · "+liv,d:s==="ok"?"Verde":s==="guasto"?"Rosso: apri per il dettaglio":"In corso",s:s,u:c.html_url});
    if(s==="guasto")sApp="guasto";});
  p.app={t:"App",k:"oro",s:sApp,ri:sApp==="guasto"?"C'è un guasto":D.commit?"Uscita "+coQuando(D.commit[0].commit.committer.date):(D.attende?"Un momento…":"GitHub non risponde"),righe:app,fuori:["GitHub",CO.gh.replace("api.github.com/repos","github.com")+"/actions"]};
  // BANCA DATI: SQL e backup
  var db_=[],sDb="ok",bk=D.stato.filter(function(s){return s.chiave==="backup";})[0];
  if(bk){db_.push({t:"Ultimo backup",d:bk.valore+" · scritto "+coQuando(bk.il),s:bk.esito});if(bk.esito!=="ok")sDb=bk.esito;}
  else{db_.push({t:"Ultimo backup",d:"Il Mac non l'ha ancora scritto",s:"attenzione"});sDb="attenzione";}
  var lan=D.sql.filter(function(q){return q.stato==="lanciata";}),att=D.sql.filter(function(q){return q.stato==="consegnata"||q.stato==="assegnata";});
  db_.push({t:"SQL lanciate",d:lan.slice(0,6).map(function(q){return q.numero;}).join(" · ")||"Nessuna",s:"ok"});
  db_.push({t:"SQL in attesa",d:att.map(function(q){return q.numero;}).join(" · ")||"Nessuna",s:att.length?"attenzione":"ok"});
  D.sql.filter(function(q){return q.stato==="ferma";}).forEach(function(q){db_.push({t:"SQL "+q.numero+" ferma",d:q.titolo,s:"spento"});});
  p.db={t:"Banca dati",k:"acqua",s:sDb,ri:att.length?att.length+" SQL in attesa":"Nessuna SQL in attesa",righe:db_,fuori:["Supabase",CO.supa]};
  // CODICE: PR aperte
  var pr=D.pr||[],tre=Date.now()-3*864e5,vive=pr.filter(function(r){return new Date(r.updated_at)>tre;}),ferme=pr.filter(function(r){return new Date(r.updated_at)<=tre;});
  var cod=vive.map(function(r){return {t:"PR "+r.number,d:r.title,s:"attenzione",u:r.html_url};});
  if(ferme.length)cod.push({t:"Ferme da giorni",d:ferme.map(function(r){return r.number;}).join(" · "),s:"spento"});
  if(D.commit)cod.unshift({t:"Ramo principale",d:"main · "+D.commit[0].sha.slice(0,7),s:"ok"});
  p.codice={t:"Codice",k:"etere",s:vive.length?"attenzione":"ok",ri:D.pr?vive.length+" in attesa":(D.attende?"Un momento…":"GitHub non risponde"),righe:cod,fuori:["GitHub",CO.gh.replace("api.github.com/repos","github.com")+"/pulls"]};
  // SICUREZZA: gli 8 punti scritti in fm_stato (sic1…sic8)
  var sic=D.stato.filter(function(s){return /^sic\d$/.test(s.chiave);}).sort(function(a,b){return a.chiave<b.chiave?-1:1;});
  var aPosto=sic.filter(function(s){return s.esito==="ok";}).length;
  p.sic={t:"Sicurezza",k:"fuoco",s:sic.some(function(s){return s.esito==="guasto";})?"guasto":aPosto===sic.length?"ok":"attenzione",ri:sic.length?aPosto+" di "+sic.length+" a posto":"Punti da scrivere",
    righe:sic.map(function(s){return {t:s.chiave.slice(3)+" · "+s.valore.split(" · ")[0],d:s.valore.split(" · ").slice(1).join(" · "),s:s.esito};}),fuori:["Supabase",CO.supa]};
  // PRIVACY: gli 8 punti scritti in fm_stato (pri1…pri8, SQL 419; Gab 18/12 17:47 «ok» al gruppo accanto alla Sicurezza)
  var pri=D.stato.filter(function(s){return /^pri\d$/.test(s.chiave);}).sort(function(a,b){return a.chiave<b.chiave?-1:1;});
  var priOk=pri.filter(function(s){return s.esito==="ok";}).length;
  p.priv={t:"Privacy",k:"aria",s:pri.some(function(s){return s.esito==="guasto";})?"guasto":priOk===pri.length?"ok":"attenzione",ri:pri.length?priOk+" di "+pri.length+" a posto":"Punti da scrivere",
    righe:pri.map(function(s){return {t:s.chiave.slice(3)+" · "+s.valore.split(" · ")[0],d:s.valore.split(" · ").slice(1).join(" · "),s:s.esito};}),fuori:["Supabase",CO.supa]};
  return p;}

function coAspetta(){var D=CO.dati,a=[];
  D.sql.filter(function(q){return q.stato==="consegnata";}).forEach(function(q){a.push({t:"SQL "+q.numero,d:q.titolo+(q.atteso?" · deve uscire «"+q.atteso+"»":""),cmd:"Lanciata",sql:q.numero});});
  (D.pr||[]).filter(function(r){return new Date(r.updated_at)>Date.now()-3*864e5;}).forEach(function(r){a.push({t:r.title.replace(/\s*\((aspetta|anteprima)[^)]*\)\s*$/i,""),d:"PR "+r.number,cmd:"Pubblica",u:r.html_url});});
  D.lavori.filter(function(l){return l.stato==="aspetta_te"&&l.aspetta;}).forEach(function(l){a.push({t:l.titolo,d:l.aspetta});});
  return a;}

function coDisegna(){
  var d=$("#co");if(!d||!CO.dati)return;var P=coParti(),A=coAspetta(),D=CO.dati;
  var guasti=[];Object.keys(P).forEach(function(k){P[k].righe.forEach(function(r){if(r.s==="guasto")guasti.push({p:k,r:r});});});
  var nomi={in_corso:"In corso",aspetta_te:"Aspetta te",pronto:"Pronto",fatto:"Fatto",fermo:"Fermo"},luce={in_corso:"ok",aspetta_te:"attenzione",pronto:"ok",fatto:"spento",fermo:"spento"};
  d.innerHTML='<p class="co-agg">Aggiornato '+coQuando(D.il)+' · <button type="button" class="co-link" id="co-ricarica">Aggiorna</button></p>'+
    '<div class="co-tes">'+Object.keys(P).map(function(k){var p=P[k];
      return '<button type="button" class="abx-cd co-t" data-co="'+k+'" style="--k:var(--fm-'+p.k+')"><span class="abx-su"><svg class="abx-ic" viewBox="0 0 24 24" aria-hidden="true">'+CO_IC[k]+'</svg><span class="abx-fr">›</span></span><b>'+esc(p.t)+'</b><small>'+coLuce(p.s)+esc(p.ri)+'</small></button>';}).join("")+'</div>'+
    '<div class="co-due">'+
    '<section class="abx-v co-bl"><h2>Aspetta te <span class="co-n">'+A.length+'</span></h2>'+(A.length?A.map(function(x,i){
      return '<div class="co-r">'+coLuce("attenzione")+'<span class="co-tx"><b>'+esc(x.t)+'</b><span>'+esc(x.d)+'</span></span>'+
        (x.cmd?'<button type="button" class="co-az'+(x.cmd==="Pubblica"?" pieno":"")+'" data-co-a="'+i+'">'+x.cmd+'</button>':'')+'</div>';}).join(""):'<p class="co-vuoto">Niente: tutto fatto.</p>')+'</section>'+
    (D.svil?'<section class="abx-v co-bl co-sv"><h2>Sviluppo <span class="co-n">'+D.svil.card.length+'</span></h2>'+(D.svil.card.length?D.svil.card.map(function(c,i){var x=coSvTitolo(c.testo);
      return '<button type="button" class="co-r co-cl" data-co-sv="'+i+'">'+coLuce("ok")+'<span class="co-tx"><b>'+esc(x.t)+'</b><span>'+esc(coQuando(c.scritta_il))+'</span></span><span class="abx-fr">›</span></button>';}).join(""):'<p class="co-vuoto">Ancora niente.</p>')+'</section>':'')+
    '<section class="abx-v co-bl"><h2>Lavori di oggi <span class="co-n">'+D.lavori.filter(function(l){return l.stato!=="fatto";}).length+'</span></h2>'+
      (D.lavori.length?D.lavori.map(function(l,i){var piu=!!(l.dove||l.prima||l.dopo),dentro=coLuce(luce[l.stato])+'<span class="co-tx"><b>'+esc(l.titolo)+'</b><span>'+esc(nomi[l.stato]+(l.cosa?" · "+l.cosa:"")+" · "+coQuando(l.aggiornato_il))+'</span>'+(l.dove?'<span class="co-dove">'+esc(l.dove)+'</span>':'')+'</span>';
        return piu?'<button type="button" class="co-r co-cl" data-co-l="'+i+'">'+dentro+'<span class="abx-fr">›</span></button>':'<div class="co-r">'+dentro+'</div>';}).join(""):'<p class="co-vuoto">Nessun lavoro scritto oggi.</p>')+'</section>'+
    (guasti.length||D.segnalati.length?'<section class="abx-v co-bl"><h2>Guasti <span class="co-n">'+(guasti.length+D.segnalati.length)+'</span></h2>'+D.segnalati.map(function(g,i){
        return '<div class="co-r">'+coLuce("guasto")+'<span class="co-tx"><b>'+esc(g.dove)+'</b><span>'+esc(g.testo)+'</span><span>'+esc((g.volte>1?g.volte+" volte · ":"")+coQuando(g.ultimo_il))+'</span></span><button type="button" class="co-az" data-co-g="'+i+'">Visto</button></div>';}).join("")+
      guasti.map(function(g){return '<button type="button" class="co-r co-cl" data-co="'+g.p+'">'+coLuce("guasto")+'<span class="co-tx"><b>'+esc(P[g.p].t+" · "+g.r.t)+'</b><span>'+esc(g.r.d)+'</span></span><span class="abx-fr">›</span></button>';}).join("")+'</section>':'')+
    '</div>';
  $("#co-ricarica").onclick=function(){intControllo(true);};
  d.querySelectorAll("[data-co]").forEach(function(b){b.onclick=function(){coParte(P[b.getAttribute("data-co")]);};});
  d.querySelectorAll("[data-co-l]").forEach(function(b){b.onclick=function(){coLavoro(D.lavori[+b.getAttribute("data-co-l")]);};});
  d.querySelectorAll("[data-co-g]").forEach(function(b){b.onclick=function(){var g=D.segnalati[+b.getAttribute("data-co-g")];b.disabled=true;
    db.rpc("fm_guasto_visto",{p_id:g.id}).then(function(r){if(r&&!r.error&&r.data==="ok"){D.segnalati=D.segnalati.filter(function(x){return x.id!==g.id;});coDisegna();return;}
      b.disabled=false;b.textContent="Riprova";},function(){b.disabled=false;b.textContent="Riprova";});};});
  d.querySelectorAll("[data-co-sv]").forEach(function(b){b.onclick=function(){coSvApri(D.svil.card[+b.getAttribute("data-co-sv")]);};});
  d.querySelectorAll("[data-co-a]").forEach(function(b){b.onclick=function(){var x=A[+b.getAttribute("data-co-a")];
    if(x.u){window.open(x.u,"_blank","noopener");return;}
    if(x.sql){b.disabled=true;db.from("fm_sql_registro").update({stato:"lanciata"}).eq("numero",x.sql).select("numero").then(function(r){
      if(r.error||!r.data||!r.data.length){b.disabled=false;b.textContent="Riprova";return;}intControllo();});}};});
}
/* un lavoro di oggi: cosa è cambiato, dove si vede, com'era prima, com'è dopo (SQL 427) */
function coLavoro(l){if(!l)return;
  var riga=function(t,v){return v?'<div class="co-pd"><p class="et">'+t+'</p><p class="abx-t">'+esc(v)+'</p></div>':'';};
  abxFoglio(l.titolo,riga("Cosa",l.cosa)+riga("Dove si vede",l.dove)+riga("Prima",l.prima)+riga("Dopo",l.dopo),"oro");}
function coParte(p){if(!p)return;
  var w=abxFoglio(p.t,p.righe.map(function(r){var dentro=coLuce(r.s)+'<span class="co-tx"><b>'+esc(r.t)+'</b><span>'+esc(r.d)+'</span></span>';
      return r.u?'<a class="co-r co-cl" href="'+esc(r.u)+'" target="_blank" rel="noopener">'+dentro+'<span class="abx-fr">›</span></a>':'<div class="co-r">'+dentro+'</div>';}).join("")+
    (p.fuori?'<div class="abx-tasti"><a class="abx-oro co-fuori" href="'+esc(p.fuori[1])+'" target="_blank" rel="noopener">Apri '+esc(p.fuori[0])+'</a></div>':''),p.k);}

document.head.insertAdjacentHTML("beforeend","<style>"+
".co-dove{color:#f3dca6!important}.co-pd{margin:0 0 6px}.co-pd .et{margin:0 0 4px;font-size:15px;letter-spacing:.06em;text-transform:uppercase;color:#f3dca6}"+
".co-agg{margin:2px 4px 12px;font-size:14px;color:rgba(245,240,230,.65)}.co-link{border:0;background:none;color:#f3dca6;font:inherit;font-size:14px;text-decoration:underline;padding:0;cursor:pointer}"+
".co-tes{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;margin-bottom:14px}.co-t small{display:flex;align-items:center;gap:7px}"+
".co-due{display:grid;gap:14px}.co-bl{padding:18px 14px;display:flex;flex-direction:column;gap:9px}"+
".co-bl h2{display:flex;align-items:center;gap:10px;margin:0 2px 4px;font:600 26px/1.1 'Cormorant Garamond',serif}"+
".co-n{margin-left:auto;font:600 15px 'DM Sans',sans-serif;color:#0a1430;background:#D4AF6A;border-radius:99px;padding:3px 11px}"+
".co-r{display:flex;align-items:center;gap:12px;padding:12px 13px;border-radius:18px;background:rgba(255,255,255,.05);border:1px solid rgba(245,240,230,.08);color:#F5F0E6;text-decoration:none;text-align:left;width:100%;box-sizing:border-box;font:inherit}"+
".co-cl{cursor:pointer}.co-tx{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0}.co-tx b{font-weight:600;font-size:17px;line-height:1.25}.co-tx span{font-size:15px;color:rgba(245,240,230,.72);overflow-wrap:anywhere}"+
".co-luce{flex:none;display:inline-block;width:10px;height:10px;border-radius:50%}.co-ok{background:#8DBF5E;box-shadow:0 0 10px #8DBF5E}.co-attenzione{background:#D4AF6A;box-shadow:0 0 10px #D4AF6A}"+
".co-guasto{background:#E07A55;box-shadow:0 0 12px #E07A55}.co-spento{background:rgba(245,240,230,.35)}"+
".co-az{flex:none;min-height:40px;padding:0 14px;border-radius:12px;border:1px solid rgba(212,175,106,.5);background:rgba(255,255,255,.06);color:#f3dca6!important;font-weight:600;font-size:15px!important;cursor:pointer}"+
".co-az.pieno{background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430!important;border:0}"+
".co-vuoto{margin:0;color:rgba(245,240,230,.65)}.co-fuori{text-decoration:none;display:inline-flex;align-items:center;justify-content:center}"+
".int-spazi.tre{grid-template-columns:1fr 1fr 1fr}.int-spazi.tre button{font-size:15px!important;padding:0 6px}"+
"@media(min-width:760px){.co-tes{grid-template-columns:repeat(5,minmax(0,1fr))}.co-due{grid-template-columns:1fr 1fr}}"+
"</style>");
