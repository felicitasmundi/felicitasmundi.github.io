/* AKASHA · «Proponi un testo» · 1/1/2027
   Gab: invitare «operatori, centri di ricerca, praticanti, a poter inserire in maniera circolare, in maniera aperta, informazioni
   di conoscenza» · «vai con tutti e tre» (il tasto dentro Akasha: chi è col Karma Yoga propone, un ruolo conferma).
   La strada è quella di Integrator (38n): una riga «proposta» in integrator_nodi sotto la voce, confermata con fm_integrator_conferma
   dal team della voce (SQL 495, che manda anche gli avvisi). Qui c'è solo il modulo; niente seconda coda. */
var AKA={voci:[]};
function akaTasto(id){return '<button type="button" class="cv-cond aka-prop" data-aka-proponi="'+esc(id||"")+'">Proponi un testo</button>';}
function akaPuo(){return !!io.id&&(io.nucleo||(io.ruoli||[]).length>0||(io.grado||"ospite")!=="ospite");}
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-aka-proponi]");if(b){ev.preventDefault();akaProponi(b.getAttribute("data-aka-proponi"));}});
function akaBozza(v){if(v===undefined){try{return JSON.parse(tbBozza("akasha")||"{}")||{};}catch(e){return {};}}
  tbBozza("akasha",v&&(v.t||v.x)?JSON.stringify(v):null);}
/* le voci che chi guarda può leggere, nelle loro parti; quella da cui si parte è già scelta, anche quando sta più in basso dell'indice */
function akaScelte(qui){
  var per={},h="",c=false;AKA.voci.forEach(function(v){(per[v.padre_id||"_"+v.sezione]=per[v.padre_id||"_"+v.sezione]||[]).push(v);});
  function giu(k,n){return (per[k]||[]).map(function(v){if(v.id===qui)c=true;
    if(v.senza)return giu(v.id,n); /* un posto dell'indice senza voce: si passa alle sue voci */
    return '<option value="'+esc(v.id)+'"'+(v.id===qui?' selected':'')+'>'+Array(n+1).join("\u2003")+esc(v.titolo)+'</option>'+giu(v.id,n+1);}).join("");}
  var vis={};AKA.voci.slice().sort(function(a,b){return a.sezione_ordine-b.sezione_ordine;}).forEach(function(v){if(vis[v.sezione])return;vis[v.sezione]=1;
    var d=giu("_"+v.sezione,0);if(d)h+='<optgroup label="'+esc(v.sezione_nome||"")+'">'+d+'</optgroup>';});
  var vl=VL.dati;if(qui&&!c&&vl&&vl.id===qui)h='<option value="'+esc(qui)+'" selected>'+esc(vl.nome||"")+'</option>'+h;
  return '<option value="">Scegli la voce</option>'+h;}
function akaProponi(qui){
  if(!akaPuo()){
    var w=abxFoglio("Proponi un testo",'<p class="abx-t">Per proporre un testo si entra col Karma Yoga.</p><div class="tp-az">'+
      (io.id?'':'<button type="button" class="tp-b" id="aka-entra">Ho già l\u2019accesso</button>')+
      '<button type="button" class="tp-b'+(io.id?'':' sec')+'" id="aka-ky">Entra nel Karma Yoga</button></div>',"etere");
    var e=w.querySelector("#aka-entra");if(e)e.onclick=function(){location.href="accesso.html?torna="+encodeURIComponent("strumento.html?v=coscienza&proponi="+(qui||"si"));};
    w.querySelector("#aka-ky").onclick=function(){location.href="strumento.html?v=assistenza&motivo=karma_yoga";};
    return;}
  var bz=akaBozza(),c=abxFoglio("Proponi un testo",'<div class="ar-mod aka-mod"><label>Voce<select id="aka-v">'+akaScelte(qui||bz.v)+'</select></label>'+
    '<label>Titolo<input type="text" id="aka-t" maxlength="200" autocomplete="off" value="'+esc(bz.t||"")+'"></label>'+
    '<label>Testo<textarea id="aka-x" rows="9" maxlength="3700">'+esc(bz.x||"")+'</textarea></label>'+
    '<p class="aka-chi" id="aka-chi"></p><div class="tp-az"><button type="button" class="tp-b" id="aka-manda">Manda il testo</button></div>'+
    '<p class="tp-es" id="aka-es" aria-live="polite"></p></div>',"etere"),q=function(s){return c.querySelector(s);},nodo=null,posso=false,giro=0,mio=null;
  try{mio=crypto.randomUUID();}catch(e){}  /* lo stesso testo mandato due volte (rete che cade dopo l'invio) resta uno solo */
  function salva(){akaBozza({v:q("#aka-v").value,t:q("#aka-t").value,x:q("#aka-x").value});}
  /* la voce scelta: la sua riga in Integrator e chi la conferma, detto prima di mandare */
  function voce(){var id=q("#aka-v").value,g=++giro;nodo=null;posso=false;q("#aka-chi").textContent="";if(!id)return Promise.resolve();
    return intEntro(db.from("integrator_nodi").select("id").eq("capitolo_id",id).maybeSingle()).then(function(r){if(r&&r.error)throw r.error;var n=r&&r.data&&r.data.id;if(!n)throw {message:"Questa voce non riceve testi."};
      return intEntro(db.rpc("fm_argomento_posso",{p_nodo:n})).then(function(p){if(g!==giro)return;nodo=n;posso=!!(p&&!p.error&&p.data===true);
        var v=AKA.voci.filter(function(x){return x.id===id;})[0]||VL.dati||{};
        q("#aka-chi").textContent=!posso?"Lo legge e lo conferma chi segue la voce.":v.livello==="ospiti"?"Segui tu questa voce: il testo si legge subito, anche da ospite.":"Segui tu questa voce: il testo entra subito.";});});}
  var carico=voce().then(null,function(){});
  q("#aka-v").onchange=function(){salva();carico=voce().then(null,function(){});};
  q("#aka-t").oninput=q("#aka-x").oninput=salva;
  q("#aka-manda").onclick=function(){var b=this,es=q("#aka-es"),t=q("#aka-t").value.trim(),x=q("#aka-x").value.trim(),s=q("#aka-v"),nome=(s.options[s.selectedIndex]||{}).text||"";
    if(!s.value){es.textContent="Scegli la voce.";s.focus();return;}
    if(!t){es.textContent="Scrivi il titolo.";q("#aka-t").focus();return;}
    if(!x){es.textContent="Scrivi il testo.";q("#aka-x").focus();return;}
    b.disabled=true;es.textContent="Un momento…";
    carico.then(function(){return nodo?null:voce();}).then(function(){
      var riga={padre_id:nodo,tipo:"card",titolo:t,testo:x,creato_da:io.id,stato:"proposta",livello:"ruolo",ordine:9999};if(mio)riga.id=mio;
      return intEntro(db.from("integrator_nodi").insert(riga).select("id").single());}).then(function(r){
      if(!r||(r.error&&!(mio&&r.error.code==="23505")))throw (r&&r.error)||{};akaBozza(null);
      return posso?intEntro(db.rpc("fm_integrator_conferma",{p_nodo:mio||r.data.id})).then(function(k){return !!(k&&!k.error&&k.data==="ok");},function(){return false;}):false;}).then(function(dentro){
      INT.nodi=null;VL.cache={};
      c.innerHTML='<p class="abx-t">'+(dentro?'Il testo è nella voce «'+esc(nome.trim())+'».':'Il testo è arrivato a chi segue la voce «'+esc(nome.trim())+'». La risposta arriva nella campanella.')+'</p><div class="tp-az"><button type="button" class="tp-b" id="aka-fine">Chiudi</button></div>';
      q("#aka-fine").onclick=function(){abxChiudi();if(dentro&&vista==="coscienza"&&!$("#vl"))vCoscienza();};
    }).then(null,function(e){b.disabled=false;es.textContent=(navigator.onLine===false||/fetch|network|risponde/i.test((e&&e.message)||"")?"Non è partito, la rete non risponde. ":"Non è partito. "+errore(e)+" ")+"Il testo resta qui.";});};
}
/* chi torna dall'accesso ritrova il modulo aperto (?v=coscienza&proponi=<voce>), una volta sola */
function akaRitorno(){if(AKA.tornato)return;var p=null;try{p=new URLSearchParams(location.search).get("proponi");}catch(e){}
  if(!p||!/^(si|[0-9a-f-]{36})$/.test(p))return;AKA.tornato=1;akaProponi(p==="si"?"":p);}
