/* ═══ TABELLA · stampo unico di Integrator · 27/12/2026 ═══
   Uno stampo solo per ogni elenco di Integrator: le colonne si dichiarano per tipo, le righe stanno in gruppi che si aprono,
   la riga toccata si apre sotto. Stesse classi tp-* della tabella dei prodotti (14b), da cui nasce.
   tbDisegna(box,c): c.colonne=[{t:titolo,v:function(riga)→html,x:solo da computer,cls:classe}], la prima è il nome della riga;
   c.gruppi=[{k,nome,righe}], c.chiave(riga), c.aperta, c.gruppoAperto(k), c.dentro(riga)→html, c.suRiga(k), c.suGruppo(k), c.vuoto. */
function tbDisegna(box,c){
  var n=c.colonne.length,h='<div class="tp-tab tb"><table><thead><tr>'+c.colonne.map(function(k){return '<th'+(k.x?' class="x"':'')+'>'+esc(k.t)+'</th>';}).join("")+'</tr></thead><tbody>',tot=0;
  c.gruppi.forEach(function(g){if(!g.righe.length&&!c.gruppiVuoti)return;tot+=g.righe.length;var ap=c.gruppoAperto(g.k);
    h+='<tr class="tp-gr"><th colspan="'+n+'"><button type="button" data-tb-g="'+esc(g.k)+'" aria-expanded="'+ap+'"><span class="tp-fr">'+(ap?'⌄':'›')+'</span>'+esc(g.nome)+' <small>'+g.righe.length+'</small></button></th></tr>';
    if(!ap)return;
    g.righe.forEach(function(r){var k=c.chiave(r),a=c.aperta===k;
      h+='<tr class="tp-r'+(a?' ap':'')+'" data-tb-r="'+esc(k)+'" tabindex="0" role="button" aria-expanded="'+a+'">'+c.colonne.map(function(col,i){
        var cl=[col.x?"x":"",col.cls||""].join(" ").trim();return i?'<td'+(cl?' class="'+cl+'"':'')+'>'+col.v(r)+'</td>':'<th scope="row">'+col.v(r)+'</th>';}).join("")+'</tr>';
      if(a)h+='<tr class="tp-sotto"><td colspan="'+n+'">'+c.dentro(r)+'</td></tr>';});});
  box.innerHTML=tot||c.gruppiVuoti?h+'</tbody></table></div>':'<p class="nota tb-vuoto">'+esc(c.vuoto||"Niente da mostrare")+'</p>';
  box.querySelectorAll("[data-tb-g]").forEach(function(x){x.onclick=function(){c.suGruppo(x.getAttribute("data-tb-g"));};});
  box.querySelectorAll("[data-tb-r]").forEach(function(x){var apri=function(){c.suRiga(x.getAttribute("data-tb-r"));};
    x.onclick=apri;x.onkeydown=function(ev){if(ev.target===x&&(ev.key==="Enter"||ev.key===" ")){ev.preventDefault();apri();}};});
}
/* la bozza resta nel telefono finché il salvataggio non è riuscito: se cade la rete non si perde niente */
function tbBozza(k,v){try{if(v===undefined)return localStorage.getItem("fm-bozza-"+k)||"";if(v===null||v==="")localStorage.removeItem("fm-bozza-"+k);else localStorage.setItem("fm-bozza-"+k,v);}catch(e){}return "";}

/* ═══ ARGOMENTI · Integrator › Sistema informativo in tabella · SQL 458 ═══
   Una riga per argomento (le voci dell'indice), divise per parte e chiuse all'apertura. Nella riga: foto, nome, come comincia, stato, legami.
   Toccando si apre: descrizione, «Legato a» (sopra, dentro, articoli, prodotti, puntate), i testi uno alla volta, e per chi scrive
   «Aggiungi testo», «Modifica», «Sposta», «Versioni». Salva con le funzioni di Integrator che ci sono già (voce, card, sposta) e con la 458
   (nome e descrizione con la versione di prima). L'indice a righe di prima resta dietro «Indice a righe». */
var ARG={dati:null,per:null,aperta:null,cosa:null,gr:{},q:"",testo:null,leg:{},senza:false};
function argVista(){try{return localStorage.getItem("fm-int-vista")==="righe"?"righe":"tab";}catch(e){return "tab";}}
function argCarica(){
  /* i dettagli di ogni riga arrivano dopo l'elenco (1/1/2027). Se non rispondono, i testi si contano dall'albero */
  var per=ARG.per=INT.nodi;
  return intEntro(db.rpc("fm_argomenti_tabella"),30000).then(function(r){if(!r||r.error)throw (r&&r.error)||{};if(ARG.per!==per)return;var m={};
    (r.data||[]).forEach(function(x){m[x.nodo_id]=x;});ARG.dati=m;ARG.senza=false;argAggiorna();}).then(null,function(){if(ARG.per!==per)return;ARG.dati=null;ARG.senza=true;
      return intTesti().then(argAggiorna);});
}
/* riserva: solo quante card ha ogni voce */
function intTesti(){var mio=INT.nodi;return intPagine("integrator_nodi","id,padre_id",["id"],function(q){return q.eq("tipo","card").eq("stato","attivo");}).then(function(l){if(INT.nodi!==mio)return;
  var c={};l.forEach(function(x){c[x.padre_id]=(c[x.padre_id]||0)+1;});ARG.dati={};Object.keys(mio).forEach(function(k){if(mio[k].tipo==="voce")ARG.dati[k]={testi:c[k]||0};});},function(){});}
function argAggiorna(){if(vista==="integrator"&&INT.spazio==="si"&&$("#arg")&&INT.nodi&&(!ARG.cosa||ARG.cosa==="nuovo")&&!ARG.lega){argFiltro();argTab();}}
function argD(n){return (ARG.dati||{})[n.id]||{};}
function argVoci(p,lv,o){intFigli(p.id).forEach(function(n){if(n.tipo!=="voce")return;if(INT.mio&&!intMio(n))return;o.push({n:n,lv:lv});argVoci(n,lv+1,o);});return o;}
function argInizio(n){var t=String(argD(n).inizio||""),pr=intParagrafi(t),s=pr.length>1?pr.slice(1).join(" "):(pr[0]||"");
  s=s.replace(/https?:\/\/\S+/g,"").replace(/\s+/g," ").trim();var m=s.match(/^.{40,220}?[.!?](?=\s|$)/);
  return m?m[0]:(s.length>200?s.slice(0,200).replace(/\s\S*$/,"")+"…":s);}
function argTesti(n){var d=argD(n);return d.testi!=null?d.testi:intFigli(n.id).filter(function(x){return x.tipo==="card";}).length;}
function argStato(n){var d=argD(n),t=argTesti(n);if(!ARG.dati)return ["",""];if(!t)return ["Manca il testo","no"];if(ARG.senza)return [t+(t===1?" testo":" testi"),"ok"];
  return d.foto?["Testo e foto","ok"]:["Mancano le foto","att"];}
function argChi(n){var l=intVisLiv(n);if(l==="ruolo"||l==="nucleo")return ["Privata","no"];
  if(!ARG.dati&&l==="ospiti")return ["",""];
  if(l==="ospiti"&&(ARG.senza||argD(n).aperti>0))return ["Per tutti","ok"];return ["Solo iscritti","att"];}
function argTeam(n){if(!INT.gruppi)return "";var g=intGruppo(n);return g?INT.gruppi[g].nome:"Senza team";}
/* ogni team modifica le sue voci (SQL 458): il nucleo tutto, un ruolo le voci dei suoi team e quelle senza team; gli altri propongono */
function argPosso(n){if(!intScrive())return false;if(io.nucleo)return true;if(!INT.gruppi)return false;var g=intGruppo(n);return !g||!!INT.gruppi[g].mio;}
function argV(s){return s==null||s===""?'<span class="tp-v">—</span>':esc(String(s));}
function argTrova(x){var q=ARG.q;if(!q)return true;var n=x.n;return (intTitolo(n)+" "+(argD(n).inizio||"")+" "+((INT.capi[n.capitolo_id]||{}).descrizione||"")).toLowerCase().indexOf(q)>=0;}
function argNome(x){var n=x.n,u=fmMediaUrl(argD(n).immagine),fr=argInizio(n),l=argD(n).legami||0,st=argStato(n);
  return '<span class="ar-riga" style="--d:'+(ARG.q?0:x.lv)+'">'+(u?'<img class="ar-im" src="'+esc(u)+'" alt="" loading="lazy">':'')+
    '<span class="ar-tx"><span class="ar-n">'+esc(intTitolo(n))+'</span>'+(fr?'<span class="ar-fr">'+esc(fr)+'</span>':'')+
    '<span class="ar-sotto">'+(st[0]?'<span class="tp-st '+st[1]+'">'+st[0]+'</span>':'')+(l?'<span class="ar-l">'+l+(l===1?' legame':' legami')+'</span>':'')+'</span></span></span>';}
function argDisegna(){
  var d=$("#int-dentro");if(!d||INT.spazio!=="si")return;
  if(INT.errore){d.innerHTML='<p class="abx-t">'+(INT.errore==="pronto"?'Il sistema informativo è in preparazione.':'Non risponde, riprova tra poco.')+'</p>'+
    (INT.errore==="rete"?'<button type="button" class="abx-vuoto" id="int-riprova">Riprova</button>':'');var b=$("#int-riprova");if(b)b.onclick=function(){INT.nodi=null;intSistema();};return;}
  if(!$("#arg")){
    d.innerHTML='<div id="arg" class="arg"><div class="io-cerca"><input type="search" class="int-cerca" id="arg-q" placeholder="Cerca un argomento" value="'+esc(ARG.q)+'"></div>'+
      '<div class="ar-su"><div class="io-filtro" id="arg-filtro"></div><div class="ar-az">'+(intScrive()?'<button type="button" class="tp-b" id="arg-nuovo">+ Aggiungi argomento</button>':'')+
      '<button type="button" class="tp-b sec" id="arg-righe">Indice a righe</button></div></div><div id="arg-nuovo-qui"></div><div id="arg-tab"></div></div>';
    var q=$("#arg-q");q.oninput=function(){ARG.q=q.value.trim().toLowerCase();argTab();};
    $("#arg-righe").onclick=function(){try{localStorage.setItem("fm-int-vista","righe");}catch(e){}d.innerHTML="";intDisegna();};
    var nu=$("#arg-nuovo");if(nu)nu.onclick=function(){ARG.cosa=ARG.cosa==="nuovo"?null:"nuovo";argNuovo();};}
  argFiltro();argNuovo();argTab();
  if(ARG.per!==INT.nodi)argCarica();
}
function argFiltro(){
  var fl=$("#arg-filtro");if(fl){if(!intHoGruppo()){INT.mio=false;fl.innerHTML="";}
    else{fl.innerHTML='<button type="button" class="io-mio'+(INT.mio?' io-on':'')+'" id="arg-mio" aria-pressed="'+!!INT.mio+'">'+intIc("persone")+'Il mio gruppo</button>';
      $("#arg-mio").onclick=function(){INT.mio=!INT.mio;argDisegna();};}}
}
function argTab(){
  var b=$("#arg-tab");if(!b)return;var su=window.scrollY;
  var gruppi=intFigli("").filter(function(p){return p.tipo==="parte";}).map(function(p){return {k:p.id,nome:intTitolo(p),righe:argVoci(p,0,[]).filter(argTrova)};});
  tbDisegna(b,{colonne:[{t:"Argomento",v:argNome},{t:"Team",x:1,v:function(x){return argV(argTeam(x.n));}},
      {t:"Chi lo vede",x:1,v:function(x){var c=argChi(x.n);return c[0]?'<span class="tp-st '+c[1]+'">'+c[0]+'</span>':argV("");}},
      {t:"Testi",x:1,cls:"n",v:function(x){return argV(ARG.dati?argTesti(x.n)||"":"");}}],
    gruppi:gruppi,chiave:function(x){return x.n.id;},aperta:ARG.aperta,vuoto:ARG.q?"Nessun argomento con queste parole":"Ancora nessun argomento",
    gruppoAperto:function(k){return !!ARG.q||!!ARG.gr[k];},dentro:function(x){return argDentro(x.n);},
    suGruppo:function(k){ARG.gr[k]=!ARG.gr[k];argTab();},
    suRiga:function(k){argApri(ARG.aperta===k?null:k);}});
  /* la riga appena aperta va in cima allo schermo; negli altri ridisegni la pagina resta dov'era */
  var ra=ARG.scorri&&$("#arg .tp-r.ap");ARG.scorri=false;
  window.scrollTo({top:ra?Math.max(0,ra.getBoundingClientRect().top+window.scrollY-8):su,behavior:"instant"});
  var n=ARG.aperta&&INT.nodi[ARG.aperta];if(n&&$("#arg .tp-sotto"))argLega(n);
}
/* apre una riga: prima i suoi testi e i suoi legami, poi la disegna */
function argApri(id,testo){
  ARG.aperta=id;ARG.cosa=null;ARG.testo=testo||null;var n=id&&INT.nodi[id];
  if(!n){argTab();return;}
  for(var x=n;x;x=x.padre_id?INT.nodi[x.padre_id]:null)if(x.tipo==="parte")ARG.gr[x.id]=true;
  ARG.scorri=true;argTab();
  /* i legami si rileggono a ogni apertura: possono essere cambiati da un'altra pagina */
  delete ARG.leg[n.capitolo_id];intVoce(n).then(function(){if(ARG.aperta===id&&INT.nodi&&INT.nodi[id]===n)argAggiorna();});argLegami(n);
}
function argVai(id){var n=INT.nodi[id];if(!n)return;ARG.q="";var q=$("#arg-q");if(q)q.value="";argApri(id);}
/* «Legato a»: dove sta nell'indice (sopra e dentro) e i contenuti legati alla voce: articoli, prodotti, puntate */
function argLegami(n){var cid=n.capitolo_id;if(!cid||ARG.leg[cid])return;var L=ARG.leg[cid]={art:[],pro:[],pun:[],ok:false};
  var dati=function(r){return (r&&!r.error&&r.data)||[];},no=function(){return [];};
  Promise.all([db.from("cervello_legami").select("tipo,contenuto_id").eq("voce_id",cid).then(dati,no),
    db.from("orme").select("id,titolo,momento").eq("capitolo_id",cid).eq("tipo","articolo").order("momento",{ascending:false}).limit(30).then(dati,no),
    db.from("cervello_righe").select("prodotto_id").eq("capitolo_id",cid).not("prodotto_id","is",null).then(dati,no),
    db.from("giornale_video").select("id,link_titolo,messo_il").eq("capitolo_id",cid).order("messo_il",{ascending:false}).limit(30).then(dati,no)]).then(function(v){
    var ids=function(t){return v[0].filter(function(x){return x.tipo===t;}).map(function(x){return x.contenuto_id;});};
    var a=ids("articolo").filter(function(i){return !v[1].some(function(o){return o.id===i;});}),p=ids("prodotto").concat(v[2].map(function(x){return x.prodotto_id;})),u=ids("diretta").filter(function(i){return !v[3].some(function(o){return o.id===i;});});
    p=p.filter(function(x,i){return p.indexOf(x)===i;});
    return Promise.all([a.length?db.from("orme").select("id,titolo,momento").in("id",a).then(dati,no):[],
      p.length?db.from("prodotti").select("id,nome").in("id",p).then(dati,no):[],
      u.length?db.from("giornale_video").select("id,link_titolo,messo_il").in("id",u).then(dati,no):[]]).then(function(w){
      /* «scelto»: il legame sta nella tabella dei legami, quindi dalla riga si può togliere */
      var sc=function(t){return function(o){o.scelto=v[0].some(function(x){return x.tipo===t&&x.contenuto_id===o.id;});return o;};};
      L.art=v[1].concat(w[0]).map(sc("articolo"));L.pro=w[1].map(sc("prodotto"));L.pun=v[3].concat(w[2]).map(sc("diretta"));L.ok=true;});
  }).then(function(){if(ARG.aperta===n.id){var e=$("#arg-leg");if(e)e.outerHTML=argLegato(n);argLegaLeg();}},function(){L.ok=true;});}
function argLegato(n){var L=ARG.leg[n.capitolo_id]||{},su=n.padre_id&&INT.nodi[n.padre_id],giu=intFigli(n.id).filter(function(x){return x.tipo==="voce";});
  var voce=function(x){return '<button type="button" class="ar-lk" data-arg-vai="'+x.id+'">'+esc(intTitolo(x))+' ›</button>';};
  var gr=function(t,h){return h?'<div class="ar-lg"><span>'+t+'</span><div>'+h+'</div></div>':'';},puo=argPosso(n);
  var togli=function(t,o){return puo&&o.scelto?'<button type="button" class="ar-x" data-arg-slega="'+t+'|'+o.id+'" aria-label="Togli il legame con '+esc(o.titolo||o.nome||o.link_titolo||"")+'">×</button>':'';};
  var h=gr("Sopra",su&&su.tipo==="voce"?voce(su):su?'<span class="ar-lk ar-f">'+esc(intTitolo(su))+'</span>':'')+gr("Dentro",giu.map(voce).join(""))+
    gr("Articoli",(L.art||[]).map(function(o){return '<span class="ar-ll"><a class="ar-lk" href="strumento.html?v=giornale&amp;articolo='+encodeURIComponent(o.id)+'">'+esc(o.titolo||"Articolo")+' ›</a>'+togli("articolo",o)+'</span>';}).join(""))+
    gr("Prodotti",(L.pro||[]).map(function(o){return '<span class="ar-ll"><span class="ar-lk ar-f">'+esc(o.nome)+'</span>'+togli("prodotto",o)+'</span>';}).join(""))+
    gr("Puntate",(L.pun||[]).map(function(o){return '<span class="ar-ll"><span class="ar-lk ar-f">'+esc(o.link_titolo||"Puntata")+'</span>'+togli("diretta",o)+'</span>';}).join(""));
  return '<div class="ar-leg" id="arg-leg"><p class="ar-et">Legato a</p>'+h+(L.ok?'':'<p class="nota">Un momento…</p>')+
    '<div class="tp-az"><a class="ar-lk" href="strumento.html?voce='+encodeURIComponent(n.capitolo_id)+'">Come si legge in Coscienza ›</a>'+
    (puo&&L.ok?'<button type="button" class="tp-b sec" id="arg-lega" aria-expanded="'+(ARG.lega===n.id)+'">+ Lega</button>':'')+'</div>'+
    (puo&&ARG.lega===n.id?'<div class="ar-mod" id="arg-lega-qui"><div class="tp-chips">'+[["articolo","Articolo"],["prodotto","Prodotto"],["diretta","Puntata"]].map(function(k){
        return '<button type="button" class="tp-chip'+(ARG.legaTipo===k[0]?' on':'')+'" data-arg-lt="'+k[0]+'" aria-pressed="'+(ARG.legaTipo===k[0])+'">'+k[1]+'</button>';}).join("")+'</div>'+
      '<label>Cerca per titolo<input type="search" id="arg-lega-q" value="'+esc(ARG.legaQ||"")+'"></label><div id="arg-lega-r"></div></div>':'')+
    '<p class="tp-es" id="arg-leg-es" aria-live="polite"></p></div>';}
/* legare dalla riga (SQL 459): si cerca un articolo, un prodotto o una puntata tra quelli pubblici e si tocca; «×» toglie un legame scelto */
function argLegaCerca(n){var b=$("#arg-lega-r"),q=String(ARG.legaQ||"").trim(),t=ARG.legaTipo||"articolo";if(!b)return;
  if(q.length<2){b.innerHTML='<p class="ar-desc">Scrivi almeno due lettere del titolo.</p>';return;}
  var like="%"+q.replace(/[%_,()]/g," ")+"%",giro=ARG.legaGiro=(ARG.legaGiro||0)+1,p;
  if(t==="articolo")p=db.from("orme").select("id,titolo,momento").eq("tipo","articolo").eq("visibilita","pubblico").ilike("titolo",like).order("momento",{ascending:false}).limit(12);
  else if(t==="prodotto")p=db.from("prodotti").select("id,nome").eq("stato","pubblico").ilike("nome",like).order("nome").limit(12);
  else p=db.from("giornale_video").select("id,link_titolo,messo_il").ilike("link_titolo",like).order("messo_il",{ascending:false}).limit(12);
  b.innerHTML='<p class="nota">Un momento…</p>';
  p.then(function(r){if(giro!==ARG.legaGiro||!$("#arg-lega-r"))return;var l=(r&&!r.error&&r.data)||[],L=ARG.leg[n.capitolo_id]||{},gia=(t==="articolo"?L.art:t==="prodotto"?L.pro:L.pun)||[];
    l=l.filter(function(o){return !gia.some(function(g){return g.id===o.id;});});
    b.innerHTML=l.length?l.map(function(o){return '<button type="button" class="ar-lk" data-arg-lega="'+o.id+'">'+esc(o.titolo||o.nome||o.link_titolo||"Senza titolo")+
      (o.momento||o.messo_il?' · '+esc(new Date(o.momento||o.messo_il).toLocaleDateString("it-IT")):'')+'</button>';}).join(""):'<p class="ar-desc">Niente con queste parole.</p>';
    b.querySelectorAll("[data-arg-lega]").forEach(function(x){x.onclick=function(){x.disabled=true;argLegaFai(n,t,x.getAttribute("data-arg-lega"),false);};});},
    function(){if($("#arg-lega-r"))b.innerHTML='<p class="nota">Riprova tra poco.</p>';});}
function argLegaFai(n,t,id,togli){var es=function(x){var e=$("#arg-leg-es");if(e)e.textContent=x||"";};es(togli?"Tolgo…":"Lego…");
  db.rpc("fm_argomento_lega",{p_nodo:n.id,p_tipo:t,p_contenuto:id,p_togli:!!togli}).then(function(x){if(x&&x.error)throw x.error;if(x.data!=="ok")throw {message:x.data};
    delete ARG.leg[n.capitolo_id];var d=argD(n);if(d.legami!=null)d.legami=Math.max(0,d.legami+(togli?-1:1));argTab();argLegami(n);}).then(null,
    function(e){es(argManca(e)||errore(e));document.querySelectorAll("#arg-lega-r [disabled]").forEach(function(b){b.disabled=false;});});}
function argLegaLeg(){document.querySelectorAll("#arg [data-arg-vai]").forEach(function(b){b.onclick=function(){argVai(b.getAttribute("data-arg-vai"));};});
  var n=ARG.aperta&&INT.nodi[ARG.aperta],lb=$("#arg-lega");if(!n)return;
  if(lb)lb.onclick=function(){ARG.lega=ARG.lega===n.id?null:n.id;ARG.legaTipo=ARG.legaTipo||"articolo";var e=$("#arg-leg");if(e)e.outerHTML=argLegato(n);argLegaLeg();var q=$("#arg-lega-q");if(q)q.focus();};
  document.querySelectorAll("#arg [data-arg-lt]").forEach(function(b){b.onclick=function(){ARG.legaTipo=b.getAttribute("data-arg-lt");var e=$("#arg-leg");if(e)e.outerHTML=argLegato(n);argLegaLeg();};});
  var q=$("#arg-lega-q");if(q){var tm=null;q.oninput=function(){ARG.legaQ=q.value;clearTimeout(tm);tm=setTimeout(function(){argLegaCerca(n);},300);};argLegaCerca(n);}
  document.querySelectorAll("#arg [data-arg-slega]").forEach(function(b){b.onclick=function(){var k=b.getAttribute("data-arg-slega").split("|");
    if(!confirm("Il legame si toglie. Il contenuto resta dov'è."))return;b.disabled=true;argLegaFai(n,k[0],k[1],true);};});}
function argDentro(n){
  var v=INT.capi[n.capitolo_id]||{},scrive=argPosso(n),c=argChi(n),fig=intFigli(n.id).filter(function(x){return x.tipo!=="voce";});
  var h='<div class="tp-tel"><p><span>Team</span>'+argV(argTeam(n))+'</p><p><span>Chi lo vede</span>'+argV(c[0])+'</p></div>'+
    (v.descrizione?'<p class="ar-desc">'+esc(v.descrizione)+'</p>':'')+
    '<div class="tp-az">'+(scrive?'<button type="button" class="tp-b" data-arg="testo" aria-expanded="'+(ARG.cosa==="testo")+'">+ Aggiungi testo</button>'+
      '<button type="button" class="tp-b sec" data-arg="mod" aria-expanded="'+(ARG.cosa==="mod")+'">Modifica</button><button type="button" class="tp-b sec" data-arg="sposta">Sposta</button>'+
      '<button type="button" class="tp-b sec" data-arg="ver" aria-expanded="'+(ARG.cosa==="ver")+'">Versioni</button>':
      '<button type="button" class="tp-b" data-arg="testo" aria-expanded="'+(ARG.cosa==="testo")+'">+ Proponi un testo</button>')+'</div>';
  if(ARG.cosa==="testo")h+=argModulo("testo-"+n.id,scrive?"Il testo: la prima riga è il titolo":"La proposta: la prima riga è il titolo","",scrive?"Salva":"Manda la proposta");
  if(ARG.cosa==="mod")h+='<div class="ar-mod"><label>Nome<input type="text" id="arg-nome" maxlength="200" value="'+esc(v.titolo||"")+'"></label>'+
    '<label>Descrizione<textarea id="arg-desc" maxlength="600" rows="3">'+esc(v.descrizione||"")+'</textarea></label>'+
    '<div class="tp-az"><button type="button" class="tp-b" id="arg-salva-mod">Salva</button><button type="button" class="tp-b sec" data-arg="mod">Annulla</button></div></div>';
  if(ARG.cosa==="ver")h+='<div class="ar-ver" id="arg-ver"><p class="nota">Un momento…</p></div>';
  h+='<p class="tp-es" id="arg-es" aria-live="polite"></p>'+argLegato(n);
  if(n._giu===-1)return h+intNonRisponde(n);
  if(n._giu!==1)return h+'<p class="nota">Un momento…</p>';
  if(!fig.length)return h+'<p class="ar-desc ar-manca">Qui manca ancora il testo.</p>';
  var ap=ARG.testo||fig[0].id;
  return h+'<div class="ar-testi">'+fig.map(function(x){var a=x.id===ap,r=x.riga_id?INT.card[x.riga_id]:null,pr=intParagrafi(r?r.testo:((x.titolo||"")+"\n\n"+(x.testo||""))),tit=pr.shift()||"Testo",ml=intMedia(x);
    var t='<button type="button" class="ar-tt" data-arg-t="'+x.id+'" aria-expanded="'+a+'"><span class="tp-fr">'+(a?'⌄':'›')+'</span><span>'+esc(tit)+(x.stato==="proposta"?' <em>Proposta</em>':'')+'</span></button>';
    if(!a)return '<article>'+t+'</article>';
    if(ARG.cosa==="card-"+x.id)return '<article class="qui">'+t+argModulo("card-"+x.id,"Il testo: la prima riga è il titolo",r?r.testo:"","Salva")+'</article>';
    return '<article class="qui">'+t+pr.map(function(p){return '<p>'+intTestoP(p)+'</p>';}).join("")+intMediaHTML(ml)+
      (r?'<p class="ar-q">cambiato il '+esc(new Date(r.modificata_il).toLocaleDateString("it-IT"))+'</p>':'')+
      (scrive&&x.stato==="proposta"?'<p class="ar-desc">'+(v.livello==="ospiti"?"Confermando, il testo si legge anche da ospite.":"Confermando, il testo entra nella voce.")+'</p><div class="tp-az"><button type="button" class="tp-b" data-arg-conf="'+x.id+'">Conferma</button><button type="button" class="tp-b sec" data-arg-nonora="'+x.id+'">Non ora</button></div>':'')+
      (scrive?'<div class="tp-az">'+(x.riga_id?'<button type="button" class="tp-b sec" data-arg-mod="'+x.id+'">Modifica il testo</button>':'')+
        '<button type="button" class="tp-b sec" data-arg-scatta="'+x.id+'">Scatta una foto</button><button type="button" class="tp-b sec" data-arg-file="'+x.id+'">Foto e file</button>'+
        (x.riga_id?'<button type="button" class="tp-b sec" data-arg-ver="'+x.id+'">Versioni</button>':'')+'</div>'+
        ((INT.media[x.id]||[]).length?'<div class="tp-az ar-tm">'+INT.media[x.id].map(function(m){return '<button type="button" class="tp-b sec" data-arg-togli="'+m.id+'|'+x.id+'">Togli '+esc(m.nome||m.tipo)+'</button>';}).join("")+'</div>':''):'')+'</article>';}).join("")+'</div>';
}
function argModulo(k,et,testo,salva){var bz=tbBozza(k);
  return '<div class="ar-mod" data-arg-modulo="'+esc(k)+'"><label>'+esc(et)+'<textarea id="arg-ta" rows="9" maxlength="4000">'+esc(bz||testo||"")+'</textarea></label>'+
    (bz&&bz!==testo?'<p class="ar-bz">Bozza ritrovata: è quella che stavi scrivendo.</p>':'')+
    '<div class="tp-az"><button type="button" class="tp-b" id="arg-salva">'+esc(salva)+'</button><button type="button" class="tp-b sec" id="arg-annulla">Annulla</button></div></div>';}
function argEs(t){var e=$("#arg-es");if(e)e.textContent=t||"";}
function argDopo(id,testo){ARG.cosa=null;ARG.testo=testo||ARG.testo;delete ARG.leg[(INT.nodi[id]||{}).capitolo_id];
  INT.card={};intElenco().then(function(){var n=INT.nodi&&INT.nodi[id];return n?intVoce(n):null;}).then(function(){if(INT.nodi&&INT.nodi[id]){ARG.aperta=id;if(ARG.testo==="ultimo"){var f=intFigli(id).filter(function(x){return x.tipo!=="voce";});ARG.testo=f.length?f[f.length-1].id:null;}}argDisegna();if(INT.nodi&&INT.nodi[id])argLegami(INT.nodi[id]);});}
function argLega(n){
  var b=$("#arg"),scrive=argPosso(n);if(!b)return;intFirma(b);argLegaLeg();
  b.querySelectorAll("[data-arg]").forEach(function(x){x.onclick=function(){var k=x.getAttribute("data-arg");
    if(k==="sposta"){INT.dopo=null;intSpostaIn(n);return;}
    ARG.cosa=ARG.cosa===k?null:k;argTab();var a=$("#arg-ta")||$("#arg-nome");if(a&&ARG.cosa)a.focus();};});
  b.querySelectorAll("[data-arg-t]").forEach(function(x){x.onclick=function(){var k=x.getAttribute("data-arg-t"),ap=ARG.testo||(intFigli(n.id).filter(function(y){return y.tipo!=="voce";})[0]||{}).id;
    ARG.testo=ap===k?"-":k;ARG.cosa=null;argTab();};});
  b.querySelectorAll("[data-arg-mod]").forEach(function(x){x.onclick=function(){ARG.cosa="card-"+x.getAttribute("data-arg-mod");argTab();var a=$("#arg-ta");if(a)a.focus();};});
  ["scatta","file"].forEach(function(q){b.querySelectorAll("[data-arg-"+q+"]").forEach(function(x){x.onclick=function(){var id=x.getAttribute("data-arg-"+q);intMetti(INT.nodi[id],x,q==="scatta",function(){argDopo(n.id,id);});};});});
  b.querySelectorAll("[data-arg-togli]").forEach(function(x){x.onclick=function(){var k=x.getAttribute("data-arg-togli").split("|");intTogliUno(k[0],x,function(){argDopo(n.id,k[1]);});};});
  b.querySelectorAll("[data-arg-ver]").forEach(function(x){x.onclick=function(){intVersioni(INT.nodi[x.getAttribute("data-arg-ver")]);};});
  /* 1/1/2027 · la proposta si conferma anche dalla tabella: prima il tasto c'era solo in «Indice a righe» (SQL 495) */
  [["conf","fm_integrator_conferma"],["nonora","fm_integrator_cestino"]].forEach(function(q){b.querySelectorAll("[data-arg-"+q[0]+"]").forEach(function(x){x.onclick=function(){
    if(q[0]==="nonora"&&!confirm("Il testo va nel cestino di Integrator, da dove si rimette. Chi l'ha scritto riceve l'avviso."))return;
    x.disabled=true;argEs("Un momento…");db.rpc(q[1],{p_nodo:x.getAttribute("data-arg-"+q[0])}).then(function(r){if(r&&r.error)throw r.error;if(r.data!=="ok")throw {message:r.data};argDopo(n.id,"ultimo");}).then(null,
      function(e){x.disabled=false;argEs(errore(e));});};});});
  var ta=$("#arg-ta"),mo=b.querySelector("[data-arg-modulo]"),k=mo&&mo.getAttribute("data-arg-modulo");
  if(ta&&k){ta.oninput=function(){tbBozza(k,ta.value);};
    $("#arg-annulla").onclick=function(){if(tbBozza(k)&&!confirm("La bozza si cancella."))return;tbBozza(k,null);ARG.cosa=null;argTab();};
    $("#arg-salva").onclick=function(){var t=ta.value.trim(),s=$("#arg-salva");if(!t){argEs("Scrivi il testo.");return;}
      s.disabled=true;argEs("Salvo…");var card=k.indexOf("card-")===0?INT.nodi[k.slice(5)]:null,p;
      if(card||scrive)p=db.rpc("fm_integrator_card",{p_nodo:(card||n).id,p_testo:t}).then(function(x){if(x&&x.error)throw x.error;if(x.data!=="ok")throw {message:x.data};});
      else{var rr=t.split("\n"),tit=rr.shift().trim();
        p=db.from("integrator_nodi").insert({padre_id:n.id,tipo:"card",titolo:tit.slice(0,300),testo:rr.join("\n").trim()||null,creato_da:io.id,stato:"proposta",livello:"ruolo",
          ordine:((INT.figli[n.id]||[]).reduce(function(z,y){return Math.max(z,y.ordine);},-1)+1)}).then(function(x){if(x&&x.error)throw x.error;});}
      p.then(function(){tbBozza(k,null);argDopo(n.id,card?card.id:"ultimo");},function(e){s.disabled=false;
        argEs((navigator.onLine===false?"Sei senza rete. ":"Non salvato: "+errore(e)+" ")+"La bozza resta qui: riprova.");});};}
  var sm=$("#arg-salva-mod");if(sm)sm.onclick=function(){var no=$("#arg-nome").value,de=$("#arg-desc").value;sm.disabled=true;argEs("Salvo…");
    db.rpc("fm_argomento_modifica",{p_nodo:n.id,p_titolo:no,p_descrizione:de}).then(function(x){if(x&&x.error)throw x.error;if(x.data!=="ok")throw {message:x.data};argDopo(n.id);}).then(null,
      function(e){sm.disabled=false;argEs(argManca(e)||"Non salvato: "+errore(e));});};
  var ve=$("#arg-ver");if(ve)db.rpc("fm_argomento_versioni",{p_nodo:n.id}).then(function(x){if(!$("#arg-ver"))return;if(x&&x.error){ve.innerHTML='<p class="nota">'+esc(argManca(x.error)||errore(x.error))+'</p>';return;}
    var l=x.data||[];if(!l.length){ve.innerHTML='<p class="ar-desc">Nome e descrizione non sono mai stati cambiati. Le versioni di un testo si aprono dal testo.</p>';return;}
    ve.innerHTML=l.map(function(q){return '<div class="ar-v1"><p class="ar-q">'+esc(new Date(q.il).toLocaleString("it-IT",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}))+'</p><b>'+esc(q.titolo||"")+'</b>'+
      (q.descrizione?'<p class="ar-desc">'+esc(q.descrizione)+'</p>':'')+'<button type="button" class="tp-b sec" data-arg-rim="'+q.id+'">Rimetti questa</button></div>';}).join("");
    ve.querySelectorAll("[data-arg-rim]").forEach(function(r){r.onclick=function(){r.disabled=true;db.rpc("fm_argomento_rimetti",{p_versione:r.getAttribute("data-arg-rim")}).then(function(y){
      if(y&&y.error)throw y.error;if(y.data!=="ok")throw {message:y.data};argDopo(n.id);}).then(null,function(e){r.disabled=false;argEs(errore(e));});};});},function(){ve.innerHTML='<p class="nota">Riprova tra poco.</p>';});
}
function argManca(e){return e&&(e.code==="PGRST202"||e.code==="42883")?"Questa parte si accende col prossimo aggiornamento della banca dati.":"";}
/* «+ Aggiungi argomento»: nome e dove va; nasce vuoto e si apre subito, pronto per il primo testo */
function argNuovo(){
  var q=$("#arg-nuovo-qui");if(!q)return;if(ARG.cosa!=="nuovo"||!intScrive()){q.innerHTML="";return;}
  var dove=[];intFigli("").filter(function(p){return p.tipo==="parte";}).forEach(function(p){dove.push({n:p,lv:0});argVoci(p,1,dove);});dove=dove.filter(function(x){return argPosso(x.n);});
  if(!dove.length){q.innerHTML='<p class="ar-desc">Qui aggiunge il team che segue la voce: nelle voci dei tuoi team trovi «+ Aggiungi testo».</p>';return;}
  var qui=ARG.aperta&&INT.nodi[ARG.aperta]?ARG.aperta:(dove[0]||{n:{}}).n.id,bz=tbBozza("arg-nuovo");
  q.innerHTML='<div class="ar-mod ar-nuovo"><label>Nome dell\'argomento<input type="text" id="arg-n-nome" maxlength="200" value="'+esc(bz)+'"></label>'+
    '<label>Dove va<select id="arg-n-dove">'+dove.map(function(x){return '<option value="'+x.n.id+'"'+(x.n.id===qui?' selected':'')+'>'+new Array(x.lv+1).join("— ")+esc(intTitolo(x.n))+'</option>';}).join("")+'</select></label>'+
    '<div class="tp-az"><button type="button" class="tp-b" id="arg-n-salva">Aggiungi</button><button type="button" class="tp-b sec" id="arg-n-no">Annulla</button></div><p class="tp-es" id="arg-n-es" aria-live="polite"></p></div>';
  var no=$("#arg-n-nome"),s=$("#arg-n-salva"),es=function(t){$("#arg-n-es").textContent=t;};no.oninput=function(){tbBozza("arg-nuovo",no.value);};no.focus();
  $("#arg-n-no").onclick=function(){tbBozza("arg-nuovo",null);ARG.cosa=null;argNuovo();};
  s.onclick=function(){var t=no.value.trim();if(!t){es("Scrivi il nome.");return;}s.disabled=true;es("Salvo…");
    db.rpc("fm_integrator_voce",{p_padre:$("#arg-n-dove").value,p_titolo:t}).then(function(x){if(x&&x.error)throw x.error;if(String(x.data).indexOf("ok")!==0)throw {message:x.data};
      tbBozza("arg-nuovo",null);ARG.q="";var c=$("#arg-q");if(c)c.value="";var id=String(x.data).slice(3);
      intElenco().then(function(){ARG.cosa=null;argDisegna();if(INT.nodi&&INT.nodi[id])argApri(id);});}).then(null,
      function(e){s.disabled=false;es((navigator.onLine===false?"Sei senza rete. ":"Non salvato: "+errore(e)+" ")+"Il nome resta qui: riprova.");});};
}
