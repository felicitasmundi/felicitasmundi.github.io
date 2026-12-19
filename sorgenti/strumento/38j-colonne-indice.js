/* COLONNE E INDICE ANALITICO DEL SISTEMA INFORMATIVO · SQL 425, scelte 2 e 3 di Gab 19/12 00:11 «ok tutto».
   2 · chi, link e allegato su ogni riga: in colonna da computer, dentro la riga aperta da telefono; li cambiano nucleo e ruoli (fm_integrator_colonne).
   3 · indice analitico (Termini, Enti, Persone, Media, Sigle) come nei manuali (OmniOutliner, 16/12): «Persone» lo vedono solo nucleo e ruoli. */
var COL={persone:null},IDX={tipo:"termini",lista:null};
var IDX_TIPI=[["termini","Termini"],["enti","Enti"],["persone","Persone"],["media","Media"],["sigle","Sigle"]];
function colLink(u){return /^https:\/\//.test(u||"")?u:"";}
function colAll(a){return String(a||"");}
/* da computer: tre colonne in fondo alla riga */
function intColonne(n){if(n.tipo==="parte")return "";
  var chi=n.chi_id?(nomi[n.chi_id]||""):"",l=colLink(n.link),a=colAll(n.allegato);
  return '<span class="io-cols"><span class="io-col io-col-chi">'+esc(chi)+'</span>'+
    '<span class="io-col io-col-l">'+(l?'<a href="'+esc(l)+'" target="_blank" rel="noopener" aria-label="Link">↗</a>':'')+'</span>'+
    '<span class="io-col io-col-a">'+(a?(colLink(a)?'<a href="'+esc(a)+'" target="_blank" rel="noopener" title="'+esc(a)+'">⎘</a>':'<span title="'+esc(a)+'">⎘</span>'):'')+'</span></span>';}
/* da telefono, e nel modulo: dentro la riga aperta */
function intColTel(n){if(n.tipo==="parte")return "";
  if(INT.colmod===n.id)return colModulo(n);
  var chi=n.chi_id?(nomi[n.chi_id]||""):"",l=colLink(n.link),a=colAll(n.allegato);
  if(!chi&&!l&&!a)return "";
  return '<div class="io-coltel">'+(chi?'<span><b>Chi</b> '+esc(chi)+'</span>':'')+
    (l?'<span><b>Link</b> <a href="'+esc(l)+'" target="_blank" rel="noopener">'+esc(l.replace(/^https:\/\//,"").slice(0,40))+' ↗</a></span>':'')+
    (a?'<span><b>Allegato</b> '+(colLink(a)?'<a href="'+esc(a)+'" target="_blank" rel="noopener">'+esc(a.replace(/^https:\/\//,"").slice(0,40))+' ↗</a>':esc(a))+'</span>':'')+
'</div>';}
function intColTasto(n){return n&&n.tipo!=="parte"&&intScrive()?'<button type="button" data-col-mod="'+n.id+'">Chi · link · allegato</button>':"";}
function colModulo(n){var P=COL.persone;
  return '<div class="io-colform" id="col-form"><label class="int-et" for="col-chi">Chi</label>'+
    (P?'<select id="col-chi" class="int-ta int-ta1"><option value="">Nessuno</option>'+P.map(function(p){return '<option value="'+esc(p.persona_id)+'"'+(p.persona_id===n.chi_id?' selected':'')+'>'+esc(p.nome||"")+'</option>';}).join("")+'</select>':'<p class="nota">Un momento…</p>')+
    '<label class="int-et" for="col-l">Link</label><input type="url" id="col-l" class="int-ta int-ta1" maxlength="1000" placeholder="https://" value="'+esc(n.link||"")+'">'+
    '<label class="int-et" for="col-a">Allegato</label><input type="text" id="col-a" class="int-ta int-ta1" maxlength="1000" value="'+esc(n.allegato||"")+'">'+
    '<div class="io-az io-az0"><button type="button" class="io-oro" data-col-salva="'+n.id+'">Salva</button><button type="button" data-col-annulla="1">Annulla</button><span class="nota" id="col-esito" aria-live="polite"></span></div></div>';}
function colNomi(){var ids=Object.keys(INT.nodi||{}).map(function(k){return INT.nodi[k].chi_id;}).filter(Boolean);
  var prima=ids.filter(function(x){return !(x in nomi);}).length;
  if(!prima)return;leggiNomi(ids).then(function(){if(vista==="integrator"&&INT.spazio==="si"&&$("#int-ol"))intDisegna();});}
document.addEventListener("click",function(ev){var t=ev.target.closest&&ev.target.closest("[data-col-mod],[data-col-salva],[data-col-annulla],[data-idx-apri]");if(!t)return;
  if(t.hasAttribute("data-idx-apri")){idxApri();return;}
  if(t.hasAttribute("data-col-annulla")){INT.colmod=null;intDisegna();return;}
  if(t.hasAttribute("data-col-mod")){INT.colmod=t.getAttribute("data-col-mod");intDisegna();
    if(!COL.persone)db.rpc("fm_persone_lavoro").then(function(r){COL.persone=((r&&!r.error&&r.data)||[]).slice().sort(function(a,b){return String(a.nome||"").localeCompare(String(b.nome||""),"it");});
      if(INT.colmod)intDisegna();},function(){COL.persone=[];if(INT.colmod)intDisegna();});
    return;}
  var id=t.getAttribute("data-col-salva"),n=INT.nodi[id],es=$("#col-esito");if(!n)return;
  var chi=$("#col-chi")?$("#col-chi").value||null:n.chi_id||null,l=$("#col-l").value.trim(),a=$("#col-a").value.trim();
  if(l&&!/^https:\/\//.test(l)){es.textContent="Il link deve cominciare con https://";return;}
  t.disabled=true;es.textContent="Salvo…";
  db.rpc("fm_integrator_colonne",{p_nodo:id,p_chi:chi,p_link:l||null,p_allegato:a||null}).then(function(r){
    var x=r&&!r.error?r.data:(r&&r.error?errore(r.error):"Non è andato, riprova tra poco.");
    if(x!=="ok"){t.disabled=false;es.textContent=x;return;}
    n.chi_id=chi;n.link=l||null;n.allegato=a||null;INT.colmod=null;
    if(chi&&!(chi in nomi)){var p=(COL.persone||[]).filter(function(y){return y.persona_id===chi;})[0];if(p)nomi[chi]=p.nome||"";}
    intDisegna();},function(e){t.disabled=false;es.textContent=errore(e);});});

/* l'indice analitico, in un foglio che si apre dalla barra del Sistema informativo */
function idxApri(){
  if(IDX.tipo==="persone"&&!intScrive())IDX.tipo="termini";
  var tipi=IDX_TIPI.filter(function(t){return t[0]!=="persone"||intScrive();});
  var c=abxFoglio("Indice analitico",'<div class="ord-filtri idx-tab" role="tablist" aria-label="Indice analitico">'+tipi.map(function(t){return '<button type="button" role="tab" data-idx-t="'+t[0]+'">'+t[1]+'</button>';}).join("")+'</div>'+
    '<div id="idx-l"><p class="nota">Un momento…</p></div>'+(intScrive()?'<div id="idx-nuovo"></div>':''),"etere");
  c.querySelectorAll("[data-idx-t]").forEach(function(b){b.onclick=function(){IDX.tipo=b.getAttribute("data-idx-t");idxDisegna();};});
  db.from("integrator_indice").select("id,tipo,termine,spiega,nodo_id").order("termine").limit(3000).then(function(r){
    IDX.lista=r&&!r.error?(r.data||[]):null;IDX.errore=!r||!!r.error;idxDisegna();},function(){IDX.lista=null;IDX.errore=true;idxDisegna();});
}
function idxDisegna(){
  var e=$("#idx-l");if(!e)return;
  document.querySelectorAll("[data-idx-t]").forEach(function(b){b.setAttribute("aria-selected",String(b.getAttribute("data-idx-t")===IDX.tipo));});
  if(IDX.errore){e.innerHTML='<p class="abx-t">Non risponde, riprova tra poco.</p>';return;}
  var l=(IDX.lista||[]).filter(function(x){return x.tipo===IDX.tipo;}).sort(function(a,b){return a.termine.localeCompare(b.termine,"it",{sensitivity:"base"});});
  var ini="";
  e.innerHTML=l.length?l.map(function(x){var n=x.nodo_id&&INT.nodi&&INT.nodi[x.nodo_id],L=x.termine.charAt(0).toUpperCase(),h="";
    if(L!==ini){ini=L;h+='<p class="idx-let">'+esc(L)+'</p>';}
    return h+'<div class="idx-r"><b>'+esc(x.termine)+'</b>'+(x.spiega?'<span>'+esc(x.spiega)+'</span>':'')+
      '<span class="idx-az">'+(n?'<button type="button" class="co-link" data-idx-vai="'+esc(x.nodo_id)+'">'+esc(intSigla(n)+" · "+intTitolo(n))+' ›</button>':'')+
      (intScrive()?'<button type="button" class="co-link idx-togli" data-idx-togli="'+esc(x.id)+'">Togli</button>':'')+'</span></div>';}).join(""):'<p class="abx-t">Ancora niente.</p>';
  e.querySelectorAll("[data-idx-vai]").forEach(function(b){b.onclick=function(){abxChiudi();intMostra(b.getAttribute("data-idx-vai"));};});
  e.querySelectorAll("[data-idx-togli]").forEach(function(b){b.onclick=function(){var id=b.getAttribute("data-idx-togli");b.disabled=true;
    db.from("integrator_indice").delete().eq("id",id).then(function(r){if(r&&r.error){b.disabled=false;b.textContent="Riprova";return;}
      IDX.lista=IDX.lista.filter(function(x){return x.id!==id;});idxDisegna();},function(){b.disabled=false;b.textContent="Riprova";});};});
  var f=$("#idx-nuovo");if(!f)return;
  var qui=INT.qui&&INT.nodi&&INT.nodi[INT.qui];
  f.innerHTML='<h3 class="abx-sotto">Aggiungi a '+esc((IDX_TIPI.filter(function(t){return t[0]===IDX.tipo;})[0]||["",""])[1])+'</h3>'+
    '<label class="int-et" for="idx-ter">Termine</label><input type="text" id="idx-ter" class="int-ta int-ta1" maxlength="160">'+
    '<label class="int-et" for="idx-sp">Spiegazione</label><textarea id="idx-sp" class="int-ta" rows="3" maxlength="600"></textarea>'+
    (qui?'<label class="idx-lega"><input type="checkbox" id="idx-qui" checked> Collega a '+esc(intSigla(qui)+" · "+intTitolo(qui))+'</label>':'')+
    '<div class="abx-tasti"><button type="button" class="abx-oro" id="idx-salva">Aggiungi</button></div><p class="ord-err" id="idx-err" aria-live="polite"></p>';
  $("#idx-salva").onclick=function(){var t=$("#idx-ter").value.trim(),s=$("#idx-sp").value.trim(),err=$("#idx-err"),b=this;
    if(!t){err.textContent="Scrivi il termine.";return;}
    b.disabled=true;err.textContent="";
    db.from("integrator_indice").insert({tipo:IDX.tipo,termine:t,spiega:s||null,nodo_id:qui&&$("#idx-qui")&&$("#idx-qui").checked?qui.id:null}).select("id,tipo,termine,spiega,nodo_id").then(function(r){
      b.disabled=false;if(!r||r.error){err.textContent=r&&r.error&&r.error.code==="23505"?"C'è già.":errore(r&&r.error);return;}
      IDX.lista=(IDX.lista||[]).concat(r.data||[]);idxDisegna();},function(e){b.disabled=false;err.textContent=errore(e);});};
}
document.head.insertAdjacentHTML("beforeend","<style>"+
".io-cols{display:none}"+
"@media(min-width:900px){.io-cols{flex:none;display:grid;grid-template-columns:120px 26px 26px;gap:6px;align-items:center;padding-top:8px;font-size:14px;color:rgba(245,240,230,.7)}"+
".io-col{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.io-col a,.io-col span{color:#f3dca6;text-decoration:none}}"+
".io-coltel{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin:6px 0 8px;font-size:16px;color:rgba(245,240,230,.85)}.io-coltel b{font-weight:600;color:#f3dca6;margin-right:4px}.io-coltel a{color:#f3dca6;overflow-wrap:anywhere}"+
".io-colb{min-height:36px;padding:0 12px;border-radius:99px;border:1px solid rgba(212,175,106,.45);background:rgba(255,255,255,.04);color:#f3dca6;font:inherit;font-size:15px;cursor:pointer}"+
".io-colform{margin:6px 0 10px}"+
".idx-tab{flex-wrap:wrap}.idx-let{margin:14px 2px 4px;font:600 22px/1 'Cormorant Garamond',serif;color:#B08AE0}"+
".idx-r{display:flex;flex-direction:column;gap:3px;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.05);margin:0 0 6px;font-size:17px}.idx-r span{font-size:16px;color:rgba(245,240,230,.8)}"+
".idx-az{display:flex;flex-wrap:wrap;gap:12px}.idx-togli{color:rgba(245,240,230,.6)!important}.idx-lega{display:flex;gap:8px;align-items:center;margin:8px 0;font-size:16px}"+
"@media(min-width:900px){.io-coltel{display:none}}"+
"</style>");
