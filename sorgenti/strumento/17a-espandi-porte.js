/* ESPANDI A SEI PORTE · 5/12/2026 (thread «Strutturare l'Assistenza comunitaria integrata», SQL 361).
   Gab 5/12: «espandi in italiano significa portare qualcosa verso la propria espansione / quindi legato alla coscienza, alla conoscenza,
   all educazione, all alimentazione, alla salute» · «espandi il modo in cui vivi» · ordine «coscienza, educazione, alimentazione, salute,
   conoscenza . edizione» · «meglio usare dei simboli e rendere veramente semplice» · l'ospite vede tutto e cosa troverà, chiede l'accesso al primo tocco.
   Le righe vengono da espandi_righe (SQL 361, le cambia il nucleo); se la tabella non risponde valgono quelle scritte qui. */
var EP_ORD=["coscienza","educazione","alimentazione","salute","conoscenza","edizione"];
var EP_NOME={coscienza:"Coscienza",educazione:"Educazione",alimentazione:"Alimentazione",salute:"Salute",conoscenza:"Conoscenza",edizione:"Edizione"};
var EP_ICO={
 coscienza:'<circle cx="20" cy="20" r="15"/><circle cx="20" cy="20" r="8"/><circle cx="20" cy="20" r="1.5"/>',
 educazione:'<path d="M20 34V18"/><path d="M20 22c-7 0-10-5-10-10 6 0 10 4 10 10z"/><path d="M20 18c0-6 4-10 10-10 0 5-3 10-10 10z"/><path d="M12 34h16"/>',
 alimentazione:'<path d="M20 35V10"/><path d="M20 15c-4-1-6-4-6-7 4 1 6 4 6 7z"/><path d="M20 15c4-1 6-4 6-7-4 1-6 4-6 7z"/><path d="M20 23c-4-1-6-4-6-7 4 1 6 4 6 7z"/><path d="M20 23c4-1 6-4 6-7-4 1-6 4-6 7z"/>',
 salute:'<path d="M20 33s-12-7-12-16a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 9-12 16-12 16z"/>',
 conoscenza:'<path d="M20 12c-4-3-9-3-13-2v20c4-1 9-1 13 2 4-3 9-3 13-2V10c-4-1-9-1-13 2z"/><path d="M20 12v20"/>',
 edizione:'<rect x="15" y="7" width="10" height="16" rx="5"/><path d="M10 19a10 10 0 0 0 20 0"/><path d="M20 29v5"/><path d="M15 34h10"/>'};
var EP_LIV={ospite:0,karma_yoga:1,ruolo:2,nucleo:3};
/* righe di riserva (uguali alla SQL 361): [ordine, etichetta, testo, livello minimo, serve] */
var EP_RISERVA={
 coscienza:[[1,"Leggi","Cos'è il Praticantato Antaḥkaraṇa e i contenuti gratuiti","ospite"],[2,"Chiedi","Assistenza spirituale e dell'oltre vita","ospite"],[3,"Partecipa","Prenota un'ora di Praticantato, oppure mettiti al servizio col Karma Yoga","ospite"],[4,"Offri","Proponi un percorso","ospite"],[5,"Opera","La voce «per chi opera» · le richieste da prendere in carico, in Abitare","ruolo","serve un ruolo"],[6,"Vedi","Quante richieste, quante chiuse, in numeri","nucleo","solo nucleo"]],
 educazione:[[1,"Leggi","I 15 Ponti per l'autosufficienza e le loro nozioni","ospite"],[2,"Partecipa","Workshop di coscienza e tecnologia e formazioni","ospite"],[3,"Chiedi","Aiuto sui Ponti del tuo vicinato","ospite"],[4,"Offri","Proponi una formazione","ospite"],[5,"Opera","Lo specchio dei Ponti del vicinato · le richieste, in Abitare","ruolo","serve un ruolo"],[6,"Vedi","I Ponti di tutti i vicinati, in numeri","nucleo","solo nucleo"]],
 alimentazione:[[1,"Leggi","I Vicinati del Cibo e i prodotti dell'Emporio","ospite"],[2,"Partecipa","Ordina e componi il paniere","ospite"],[3,"Attiva","Un punto di ritiro o un vicinato","ospite"],[4,"Offri","Proponi un prodotto","ospite"],[5,"Opera","I prodotti del team dei vicinati, in Abitare","ruolo","serve un ruolo"],[6,"Vedi","Da confermare: prodotti nuovi, in Abitare","nucleo","solo nucleo"]],
 salute:[[1,"Leggi","Cos'è l'Assistenza comunitaria integrata","ospite"],[2,"Chiedi","Ascolto e assistenza terapeutica","ospite"],[3,"Partecipa","Trattamenti e rimedi naturali","ospite"],[4,"Offri","Proponi trattamenti o rimedi","ospite"],[5,"Opera","Le richieste del tuo vicinato, primo e secondo livello, in Abitare","ruolo","serve un ruolo"],[6,"Vedi","Esiti in numeri, mai nomi","nucleo","solo nucleo"]],
 conoscenza:[[1,"Leggi","Il Cervello, versione «per tutti», e il Giornale","ospite"],[2,"Cerca","La ricerca per parole nel Cervello","ospite"],[3,"Salva","Il tuo spazio privato nel Cervello","ospite"],[4,"Offri","Proponi una ricerca","ospite"],[5,"Opera","La versione «per chi opera» e le voci del tuo team da modificare, in Abitare","ruolo","serve un ruolo"],[6,"Vedi","Voci da confermare, in Abitare","nucleo","solo nucleo"]],
 edizione:[[1,"Leggi","Stampa e libri · le puntate radio registrate","ospite"],[2,"Partecipa","Ordina una stampa col kit","ospite"],[3,"Ascolta","Le dirette in onda","ospite"],[4,"Offri","Proponi puntate radio","ospite"],[5,"Opera","Vai in diretta dal tuo team, in Abitare","ruolo","serve un ruolo"],[6,"Vedi","Edizione e programmazione","nucleo","solo nucleo"]]};
/* dove porta ogni riga: v = vista dell'app · h = pagina · m = richiesta d'assistenza con la voce · niente = richiesta d'assistenza col tema scritto */
var EP_VA={
 coscienza:{1:{h:"praticantato.html"},3:{h:"praticantato.html"}},
 /* 6/12/2026 Gab «aggiustare espandi»: i due «Leggi» portano a un testo, non alla richiesta.
    Educazione › Leggi: il riquadro dei Ponti in cima ad Abitare. Salute › Leggi: la riga della vecchia home (accoglienza, fino al 6/12). */
 educazione:{1:{v:"obiettivi"},2:{m:"coscienza_tecnologia"}},
 alimentazione:{1:{v:"emporio"},2:{v:"emporio"},3:{h:"attiva-un-vicinato.html#serve"},4:{m:"produttore"}},
 salute:{1:{t:"Assistenza comunitaria integrata: spiritualità, assistenza terapeutica, dialogo, scambio e dono."},4:{m:"operatore"}},
 conoscenza:{1:{v:"cervello"},2:{v:"cervello"},3:{v:"cervello"}},
 edizione:{1:{v:"emporio"},2:{v:"emporio"},3:{v:"giornale"},4:{m:"interviste"}}};
var ep={porta:null,righe:null,carico:false};
function epLivello(){if(!io.id)return 0;if(io.nucleo)return 3;if((io.ruoli||[]).length)return 2;return 1;}
function epRighe(p){var r=ep.righe&&ep.righe[p];if(r&&r.length)return r;
  return EP_RISERVA[p].map(function(x){return {ordine:x[0],etichetta:x[1],testo:x[2],livello_minimo:x[3],serve:x[4]||null,link:null};});}
function epCarica(){if(ep.carico||!db)return;ep.carico=true;
  db.from("espandi_righe").select("porta,ordine,etichetta,testo,livello_minimo,serve,link").order("ordine").then(function(r){
    if(!r||r.error||!r.data||!r.data.length)return;var m={};r.data.forEach(function(x){(m[x.porta]=m[x.porta]||[]).push(x);});ep.righe=m;
    if(vista==="azione"&&ep.porta)epPorta(ep.porta,true);},function(){});}
function epHTML(){
  return '<p class="ep-frase">Espandi il modo in cui vivi</p><div class="ep-porte" role="list">'+EP_ORD.map(function(p){
    return '<button type="button" class="ep-p" role="listitem" data-ep="'+p+'" aria-expanded="false"><svg viewBox="0 0 40 40" aria-hidden="true">'+EP_ICO[p]+'</svg><span>'+EP_NOME[p]+'</span></button>';}).join("")+
    '</div><div id="ep-det" aria-live="polite"></div>';}
function epPorta(p,resta){
  var d=$("#ep-det");if(!d)return;
  if(ep.porta===p&&!resta){ep.porta=null;d.innerHTML="";}else ep.porta=p;
  document.querySelectorAll(".ep-p").forEach(function(b){var on=b.getAttribute("data-ep")===ep.porta;b.setAttribute("aria-expanded",on);b.classList.toggle("on",on);});
  if(!ep.porta)return;
  var liv=epLivello();
  d.innerHTML='<div class="ep-box"><h2>'+EP_NOME[p]+'</h2>'+(p==="salute"?'<p class="ep-avv">Solo con operatori abilitati.</p>':'')+
    /* Gab 5/12 22:39 «perchè mi mostri i quadranti che non dovrei vedere?»: ogni livello vede solo le sue righe */
    epRighe(p).filter(function(x){return liv>=(EP_LIV[x.livello_minimo]||0);}).map(function(x){var ch=false;
      return '<button type="button" class="ep-r'+(ch?' chiusa':'')+'" data-epr="'+x.ordine+'"'+(ch?' disabled':'')+'><b>'+esc(x.etichetta)+'</b><span>'+esc(x.testo)+(ch&&x.serve?' <em>· '+esc(x.serve)+'</em>':'')+'</span>'+(ch?'':'<i aria-hidden="true">›</i>')+'</button>';}).join("")+
    '<div id="ep-chiedi"></div></div>';
  d.querySelectorAll("[data-epr]:not([disabled])").forEach(function(b){b.onclick=function(){epVai(p,+b.getAttribute("data-epr"));};});
}
function epVai(p,n){
  var x=epRighe(p).filter(function(r){return +r.ordine===n;})[0];if(!x)return;
  if((EP_LIV[x.livello_minimo]||0)>=2){vai("obiettivi");return;}
  var a=(x.link?{h:x.link}:(EP_VA[p]||{})[n])||{};
  if(a.v){vai(a.v);return;}
  if(a.h){pagApri(a.h);return;}
  if(a.t){$("#ep-chiedi").innerHTML='<p class="ep-leggi">'+esc(a.t)+'</p>';return;}
  if(!io.id){location.href="accesso.html?torna="+encodeURIComponent("strumento.html?v=azione&porta="+p+"&riga="+n);return;}
  var e=$("#ep-chiedi"),tema=EP_NOME[p]+" · "+x.etichetta;
  e.innerHTML='<label class="az-l" for="ep-t">'+esc(tema)+': scrivi di cosa hai bisogno</label><textarea id="ep-t" maxlength="1900" style="min-height:120px"></textarea>'+
    '<p style="margin-top:12px"><button class="btn pieno" type="button" id="ep-invia">Invia all’Assistenza comunitaria integrata</button></p><p class="az-esito" id="ep-esito" aria-live="polite"></p>';
  try{$("#ep-t").focus();}catch(er){}
  $("#ep-invia").onclick=function(){var b=this,s=$("#ep-esito"),t=$("#ep-t").value.trim();if(!t){s.textContent="Scrivi il messaggio.";return;}
    b.disabled=true;s.textContent="Un momento…";
    db.rpc("fm_assistenza_scrivi",{p_testo:"["+tema+"] "+t,p_motivo:a.m||null}).then(function(r){b.disabled=false;
      if(r&&!r.error&&r.data==="ok"){s.textContent="Inviata. Quando ti rispondiamo arriva una notifica.";$("#ep-t").value="";if(typeof assMie==="function")assMie();return;}
      s.textContent=(r&&r.data&&!r.error)?r.data:"Non è partita. Si può riprovare.";},function(){b.disabled=false;s.textContent="Non è partita. Si può riprovare.";});};
}
function vEspandiPorte(){
  vAssistenza(true);
  var h=document.querySelector("#corpo .esp-tit");if(!h)return;
  h.textContent="ESPANDI";
  /* 5/12 Gab 22:47 «abbiamo detto che queste le spostavamo» (deciso 20:16: Espandi = offerta, lavoro del team e approvazioni in Abitare):
     tolti da qui diretta, Da confermare, Voci dell'indice, richieste da seguire e Le mie richieste → abitareOperativo() */
  ["#ab-dir","#ab-dir-l","#esp-conf-top","#ass-op","#ass-mie","#corpo .ass-h"].forEach(function(q){var e=document.querySelector(q);if(e)e.remove();});
  h.insertAdjacentHTML("afterend",epHTML());
  document.querySelectorAll(".ep-p").forEach(function(b){b.onclick=function(){epPorta(b.getAttribute("data-ep"));};});
  epCarica();
  /* Gab 5/12 22:36 «perchè ancora c e scritto la parte del di cosa hai bisogno?»: le scelte stanno nelle porte. L'elenco resta solo
     quando si arriva con la voce già scelta (?motivo= da home, Piani, Praticantato), per scrivere la richiesta. */
  if(!ass.motivo){var at=$("#ass-testa");if(at)at.innerHTML="";var tu0=$("#ass-coda");if(tu0)tu0.innerHTML="";}
  /* di ritorno dall'accesso: la porta e la riga toccate da ospite si riaprono */
  var q=null;try{q=new URLSearchParams(location.search);}catch(er){}
  var qp=q&&q.get("porta"),qr=q&&+q.get("riga");
  if(qp&&EP_NOME[qp]){ep.porta=null;epPorta(qp);if(qr&&io.id)epVai(qp,qr);
    try{history.replaceState(history.state,"",location.pathname+"?v=azione");}catch(er){}}
  else if(ep.porta){var p=ep.porta;ep.porta=null;epPorta(p);}
}
document.head.insertAdjacentHTML("beforeend","<style>.ep-leggi{margin:14px 0 0;font-size:19px;line-height:1.5;color:#F5F0E6;border-left:3px solid #D4AF6A;padding-left:14px}.ep-frase{font-size:19px;color:#D4AF6A;margin:-8px 0 16px}.ep-porte{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:0 0 14px}@media(min-width:720px){.ep-porte{grid-template-columns:repeat(6,minmax(0,1fr))}}@media(max-width:420px){.ep-p{font-size:15px;padding:12px 2px}}.ep-p{display:flex;flex-direction:column;align-items:center;gap:8px;background:#1a2148;border:1px solid rgba(212,175,106,.35);border-radius:18px;padding:14px 6px;color:#F5F0E6;font:inherit;font-size:17px;cursor:pointer;min-height:96px}.ep-p svg{width:44px;height:44px;fill:none;stroke:#D4AF6A;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.ep-p.on{border-color:#D4AF6A;background:#232c5c}.ep-p:focus-visible,.ep-r:focus-visible{outline:2px solid #D4AF6A;outline-offset:2px}.ep-box{background:#1a2148;border:1px solid rgba(212,175,106,.5);border-radius:18px;padding:14px;margin:0 0 22px;display:grid;gap:8px}.ep-box h2{font-family:Georgia,serif;font-weight:500;font-size:24px;margin:2px 4px 4px;color:#F5F0E6}.ep-avv{margin:0 4px;font-size:16px;color:#E07A55}.ep-r{display:grid;grid-template-columns:96px 1fr auto;align-items:center;gap:10px;text-align:left;background:#232c5c;border:0;border-radius:14px;padding:13px 14px;color:#F5F0E6;font:inherit;font-size:18px;cursor:pointer}.ep-r b{color:#D4AF6A;font-weight:600;font-size:16px;letter-spacing:.04em;text-transform:uppercase}.ep-r span{line-height:1.35}.ep-r i{font-style:normal;color:#D4AF6A}.ep-r.chiusa{opacity:.45;cursor:default}.ep-r em{font-style:normal;font-size:15px;color:#c9c3d6}@media(max-width:420px){.ep-r{grid-template-columns:1fr auto}.ep-r b{grid-column:1/-1}}</style>");

/* 5/12 Gab 22:47 «quando schiaccio praticantato entro dentro una pagina esterna, sparisce il menu dei 5 simboli, e non posso tornare indietro»
   → le pagine del sito si aprono dentro l'app, tra la testata e il menu, con «‹ Torna». Come l'Emporio (07-le-due-animazioni.js). */
var PAG_FUORI=/^(strumento|accesso|index|emporio|accoglienza)\.html/; /* 6/12: accoglienza porta all'app (niente più landing) */
function pagMisura(){var b=$("#pag-box");if(!b||b.hidden)return;var t=document.querySelector("header.top"),n=$("#nav");
  b.style.top=(t?Math.max(0,t.getBoundingClientRect().bottom):0)+"px";b.style.bottom=(n?n.offsetHeight:0)+"px";}
function pagChiudi(){var b=$("#pag-box");if(b&&!b.hidden){b.hidden=true;b.querySelector("iframe").src="about:blank";}}
function pagApri(url){
  var b=$("#pag-box");
  if(!b){b=document.createElement("div");b.id="pag-box";b.hidden=true;
    b.innerHTML='<div class="pag-bar"><button type="button" class="mini" id="pag-torna">‹ Torna</button></div><iframe class="pag-in" title="Pagina"></iframe>';
    document.body.appendChild(b);window.addEventListener("resize",pagMisura);$("#pag-torna").onclick=pagChiudi;
    var f=b.querySelector("iframe");
    f.addEventListener("load",function(){try{var d=f.contentDocument;if(!d||d.__fm)return;d.__fm=true;
      /* dentro la pagina: i link verso l'app, l'accesso o fuori dal sito si aprono al posto dell'app, non dentro la cornice */
      d.addEventListener("click",function(ev){var a=ev.target.closest&&ev.target.closest("a[href]");if(!a)return;var h=a.getAttribute("href")||"";
        if(h.charAt(0)==="#")return;var u;try{u=new URL(h,f.contentWindow.location.href);}catch(e){return;}
        var nome=u.pathname.split("/").pop();
        if(u.origin!==location.origin){ev.preventDefault();window.open(u.href,"_blank","noopener");return;}
        if(nome==="accoglienza.html"||nome===""){ev.preventDefault();pagChiudi();vai("azione");return;}
        if(nome==="strumento.html"){ev.preventDefault();var v=u.searchParams.get("v");pagChiudi();if(v&&v!==vista)vai(v);return;}
        if(PAG_FUORI.test(nome)){ev.preventDefault();location.href=u.href;}},true);}catch(e){}});}
  b.hidden=false;b.querySelector("iframe").src=url;pagMisura();
}
/* ogni link dell'app verso un'altra pagina del sito si apre dentro l'app; restano fuori accesso, l'app stessa, l'Emporio (ha la sua vista) e i siti esterni */
document.addEventListener("click",function(ev){var a=ev.target.closest&&ev.target.closest("a[href]");if(!a||a.target==="_blank"||ev.ctrlKey||ev.metaKey)return;
  if(a.closest("#pag-box"))return;var h=a.getAttribute("href")||"";
  if(!/^[a-z0-9-]+\.html([?#].*)?$/i.test(h)||PAG_FUORI.test(h))return;ev.preventDefault();pagApri(h);});
/* toccando il menu la pagina aperta si chiude */
document.addEventListener("click",function(ev){if(ev.target.closest&&ev.target.closest("#nav button"))pagChiudi();},true);
document.head.insertAdjacentHTML("beforeend","<style>#pag-box{position:fixed;left:0;right:0;top:0;bottom:0;z-index:6;background:#0a1430;display:flex;flex-direction:column}#pag-box[hidden]{display:none}#pag-box .pag-bar{padding:8px 12px;background:#0f1638;border-bottom:1px solid rgba(212,175,106,.3)}#pag-box .pag-in{flex:1;width:100%;border:0;display:block}</style>");

/* in cima ad Abitare: per tutte le fasi il riquadro dei Ponti (Gab 6/12 11:39 «crea un quadrante visibile per ogni fase, in cui è spiegato
   su che intento stiamo lavorando» · 12:13 «va bene la bozza»); per chi è dentro quello che prima stava in cima a ESPANDI */
var AB_PONTI=["Abitare diventa il posto dove essere accompagnati verso l'autosufficienza, vicinato per vicinato.",
  "Quindici Ponti: dal cibo all'acqua, dall'energia alla salute, dall'abitazione alle relazioni tra comunità.",
  "Per ogni Ponte arriveranno nozioni di base e formazioni, e potrai chiedere aiuto a chi ci lavora.",
  "Ogni vicinato vedrà a che punto è, come in uno specchio, e cosa gli serve.",
  "Stiamo preparando i contenuti: presto li trovi qui."];
function abPontiHTML(){return '<div class="ab-ponti"><p class="ab-ponti-et">Stiamo costruendo</p><h2>I Ponti per l\'autosufficienza</h2>'+AB_PONTI.map(function(t){return '<p>'+esc(t)+'</p>';}).join("")+'</div>';}
function abitareOperativo(){
  var c=$("#ab-op");if(!c)return;
  if(!io.id){c.innerHTML=abPontiHTML();return;}
  c.innerHTML=abPontiHTML()+vaiDirettaHTML()+'<div id="esp-conf-top"></div><div id="ab-ass-op"></div>'+
    '<button type="button" class="st-g" id="ab-mie" style="margin:0 0 14px"><b>Le mie richieste</b><span aria-hidden="true">›</span></button>';
  vaiDirettaLega();contaProposte();
  $("#ab-mie").onclick=function(){vai("assistenza");setTimeout(function(){var m=$("#ass-mie");if(m)m.scrollIntoView({block:"start"});},400);};
  if(db)Promise.all([db.rpc("fm_team_mutuo_aiuto"),leggiTeam()]).then(function(v){var tid=v[0]&&!v[0].error&&v[0].data,l=v[1]||[];
    if(!tid||!(io.nucleo||l.some(function(t){return t.team_id===tid;})))return;
    return db.rpc("fm_assistenza_coda").then(function(r){var e=$("#ab-ass-op");if(!e||vista!=="obiettivi")return;var q=(r&&!r.error&&r.data)||[];
      var nu=q.filter(function(x){return !x.seguita_da&&!x.letta;}).length,pr=q.filter(function(x){return !!x.seguita_da;}).length;
      e.innerHTML='<button type="button" class="ass-gia" id="ab-ass-b" style="margin:0 0 14px"><b>Le richieste da seguire</b> Nuove · '+nu+' · In carico · '+pr+' ›</button>';
      $("#ab-ass-b").onclick=function(){team.id=tid;team.tipo="team";vai("team");};});}).catch(function(){});
}
document.head.insertAdjacentHTML("beforeend","<style>.ab-ponti{background:#1a2148;border:1px solid rgba(212,175,106,.55);border-radius:18px;padding:16px 18px;margin:6px 0 16px}.ab-ponti-et{margin:0;font-size:15px;letter-spacing:.12em;text-transform:uppercase;color:#D4AF6A}.ab-ponti h2{font-family:Georgia,serif;font-weight:500;font-size:24px;margin:4px 0 10px;color:#F5F0E6}.ab-ponti p:not(.ab-ponti-et){margin:0 0 8px;font-size:18px;line-height:1.45;color:#F5F0E6}</style>");
