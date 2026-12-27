/* ═══ LE MIE COSE · IL NOSTRO TAVOLO · Integrator › Gestionale, in cima · SQL 461 · 27/12/2026 ═══
   «Le mie cose»: in un posto solo quello che aspetta chi è entrato: le righe di Integrator col suo nome nella colonna «chi»,
   gli obiettivi presi, le proposte e i prodotti che aspettano una risposta, i team con messaggi nuovi. L'assistenza resta fuori.
   «Il nostro tavolo»: una riga per team (i suoi; il nucleo li vede tutti) con soli numeri, mai nomi di persone.
   Stesso stampo delle altre tabelle di Integrator (tbDisegna). Le due righe compaiono solo quando la 461 risponde.
   Niente si salva da qui: ogni riga porta al posto dove quella cosa si fa già. */
var MIE={cose:null,tavolo:null,senza:false,carico:null,gr:{},aperta:null,tgr:{miei:true},taperta:null};
var MIE_TIPI=[["riga","Righe per me"],["obiettivo","Obiettivi"],["proposta","Proposte che aspettano"],["prodotto","Prodotti che aspettano"],["chat","Messaggi nuovi"]];
function mieCarica(){
  if(MIE.carico)return MIE.carico;
  if(!db){MIE.senza=true;return Promise.resolve();}
  var leggi=function(n){return db.rpc(n).then(function(r){if(r&&r.error){MIE.senza=true;return [];}return (r&&r.data)||[];},function(){MIE.senza=true;return [];});};
  MIE.senza=false;
  MIE.carico=Promise.all([leggi("fm_mie_cose_tutte"),leggi("fm_tavolo")]).then(function(v){MIE.cose=v[0];MIE.tavolo=v[1];});
  return MIE.carico;
}
function mieRicarica(){MIE.carico=null;return mieCarica();}
/* le due righe in cima al Gestionale: il posto c'è subito, i numeri arrivano dopo */
function mieSu(){
  if(typeof intPuo!=="function"||!intPuo())return '';
  mieRicarica().then(mieRighe);
  return '<div class="ig-oggi mie-su" id="mie-su" hidden></div>';
}
function mieRighe(){
  var e=$("#mie-su");if(!e||MIE.senza)return;
  var n=(MIE.cose||[]).length,t=(MIE.tavolo||[]).length,ch=typeof intIc==="function"?intIc("chev"):"›";
  e.innerHTML='<button type="button" class="ig-og" data-mie="cose" style="--k:var(--fm-oro)"><b>'+n+'</b><span>Le mie cose</span><span class="ig-ch">'+ch+'</span></button>'+
    (t?'<button type="button" class="ig-og" data-mie="tavolo" style="--k:var(--fm-aria)"><b>'+t+'</b><span>'+(t===1?"Il nostro tavolo":"I nostri tavoli")+'</span><span class="ig-ch">'+ch+'</span></button>':'');
  e.hidden=false;
  e.querySelectorAll("[data-mie]").forEach(function(b){b.onclick=function(){if(b.getAttribute("data-mie")==="cose")mieCose();else mieTavolo();};});
}
function mieData(d){return d?(typeof dataBreve==="function"?dataBreve(d):String(d).slice(0,10)):"";}
function mieScaduta(d){return !!d&&String(d).slice(0,10)<new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Rome"});}

/* ── Le mie cose ── */
function mieCose(){
  abxFoglio("Le mie cose",'<div id="mie" class="arg mie-tab"><p class="tp-es" id="mie-es" aria-live="polite"></p><div id="mie-t"><p class="nota">Un momento…</p></div></div>',"oro");
  MIE.aperta=null;
  mieRicarica().then(function(){MIE_TIPI.forEach(function(g){if(MIE.gr[g[0]]===undefined)MIE.gr[g[0]]=true;});mieCoseDisegna();mieRighe();});
}
function mieChiave(x){return x.tipo+"|"+x.id;}
function mieCoseDisegna(){
  var b=$("#mie-t");if(!b)return;
  if(MIE.senza){b.innerHTML='<p class="nota">Questa parte si accende col prossimo aggiornamento.</p>';return;}
  var l=MIE.cose||[];
  tbDisegna(b,{colonne:[
      {t:"Cosa",v:function(x){var sc=mieScaduta(x.entro_il);
        return '<span class="ar-tx"><span class="ar-n">'+esc(x.titolo||"")+'</span>'+(x.dove?'<span class="ar-fr">'+esc(x.dove)+'</span>':'')+
          (x.tipo==="chat"?'<span class="ar-sotto"><span class="tp-st att">'+(+x.quanti)+(+x.quanti===1?' messaggio nuovo':' messaggi nuovi')+'</span></span>':
           x.entro_il?'<span class="ar-sotto"><span class="tp-st '+(sc?'no':'')+'">'+(sc?'scaduto il ':'entro il ')+esc(mieData(x.entro_il))+'</span></span>':'')+'</span>';}},
      {t:"Dove",x:1,v:function(x){return x.dove?esc(x.dove):'<span class="tp-v">—</span>';}}],
    gruppi:MIE_TIPI.map(function(g){return {k:g[0],nome:g[1],righe:l.filter(function(x){return x.tipo===g[0];})};}),
    chiave:mieChiave,aperta:MIE.aperta,vuoto:"Niente che ti aspetta, per ora",
    gruppoAperto:function(k){return MIE.gr[k]!==false;},dentro:mieCoseDentro,
    suGruppo:function(k){MIE.gr[k]=MIE.gr[k]===false;mieCoseDisegna();},
    suRiga:function(k){MIE.aperta=MIE.aperta===k?null:k;mieCoseDisegna();}});
  mieLega(b);
}
function mieCoseDentro(x){
  var t={riga:["Apri la riga","riga"],proposta:["Apri la proposta","riga"],obiettivo:["Apri gli obiettivi","ob"],prodotto:["Apri i miei prodotti","prod"],chat:["Apri la chat del team","team"]}[x.tipo]||["Apri","ob"];
  var cosa={riga:"Il tuo nome è nella colonna «chi» di questa riga.",proposta:"L'hai proposta tu: aspetta la risposta di chi segue la voce.",
    obiettivo:"L'hai presa tu.",prodotto:"Aspetta la conferma.",chat:""}[x.tipo]||"";
  return '<div class="ar-ap mie-ap">'+(cosa?'<p class="ar-desc">'+cosa+'</p>':'')+
    '<div class="tp-az"><button type="button" class="tp-b" data-mie-va="'+t[1]+'" data-mie-id="'+esc(x.tipo==="chat"?x.team_id:x.id)+'">'+t[0]+'</button></div></div>';
}
/* ogni tasto porta al posto dove quella cosa si fa già */
function mieLega(b){
  b.querySelectorAll("[data-mie-va]").forEach(function(x){x.onclick=function(ev){ev.stopPropagation();var k=x.getAttribute("data-mie-va"),id=x.getAttribute("data-mie-id");
    if(k==="riga"){abxChiudi();window.fmIntegratorRiga=id;vIntegrator();}
    else if(k==="team"){abxChiudi();team.id=id;team.tipo="team";vai("team");}
    else if(k==="voci"){abxChiudi();INT.mio=true;INT.spazio="si";try{localStorage.setItem("fm-int-spazio","si");}catch(e){}vIntegrator();}
    else abxApri(k,typeof settGuido==="function"&&settGuido());};});
}

/* ── Il nostro tavolo ── */
function mieTavolo(){
  abxFoglio((MIE.tavolo||[]).length===1?"Il nostro tavolo":"I nostri tavoli",'<div id="mie" class="arg mie-tab"><div id="mie-t"><p class="nota">Un momento…</p></div></div>',"aria");
  var l=MIE.tavolo||[];MIE.taperta=l.length===1?l[0].team_id:null;
  mieRicarica().then(function(){mieTavoloDisegna();mieRighe();});
}
function mieNum(n){return +n?String(+n):'<span class="tp-v">—</span>';}
function mieTavoloDisegna(){
  var b=$("#mie-t");if(!b)return;
  if(MIE.senza){b.innerHTML='<p class="nota">Questa parte si accende col prossimo aggiornamento.</p>';return;}
  var l=MIE.tavolo||[],miei=l.filter(function(t){return t.mio;}),altri=l.filter(function(t){return !t.mio;});
  tbDisegna(b,{colonne:[
      {t:"Team",v:function(t){return '<span class="ar-tx"><span class="ar-n">'+esc(t.nome)+'</span>'+
        (+t.messaggi?'<span class="ar-sotto"><span class="tp-st att">'+(+t.messaggi)+(+t.messaggi===1?' messaggio nuovo':' messaggi nuovi')+'</span></span>':'')+'</span>';}},
      {t:"Voci",x:1,cls:"tp-n",v:function(t){return mieNum(t.voci);}},
      {t:"Righe assegnate",x:1,cls:"tp-n",v:function(t){return mieNum(t.righe);}},
      {t:"Obiettivi",x:1,cls:"tp-n",v:function(t){return mieNum(t.obiettivi);}},
      {t:"Da fare",x:1,cls:"tp-n",v:function(t){return mieNum(t.da_fare);}}],
    gruppi:altri.length?[{k:"miei",nome:"I miei team",righe:miei},{k:"altri",nome:"Gli altri team",righe:altri}]:[{k:"miei",nome:miei.length===1?"Il mio team":"I miei team",righe:miei}],
    chiave:function(t){return t.team_id;},aperta:MIE.taperta,vuoto:"Ancora nessun team",
    gruppoAperto:function(k){return !!MIE.tgr[k];},dentro:mieTavoloDentro,
    suGruppo:function(k){MIE.tgr[k]=!MIE.tgr[k];mieTavoloDisegna();},
    suRiga:function(k){MIE.taperta=MIE.taperta===k?null:k;mieTavoloDisegna();}});
  mieLega(b);
}
function mieTavoloDentro(t){
  function q(n,uno,tanti){return '<span class="mie-q"><b>'+(+n||0)+'</b><span>'+((+n===1)?uno:tanti)+'</span></span>';}
  return '<div class="ar-ap mie-ap">'+
    (t.aggiornamento?'<div class="mie-agg"><span class="ar-et">Aggiornamento'+(t.aggiornato_il?' · '+esc(mieData(t.aggiornato_il)):'')+'</span><p class="ar-desc">'+esc(t.aggiornamento)+'</p></div>':'')+
    '<div class="mie-qq">'+q(t.voci,"voce","voci")+q(t.righe,"riga assegnata","righe assegnate")+q(t.obiettivi,"obiettivo aperto","obiettivi aperti")+
      q(t.da_fare,"cosa da fare","cose da fare")+q(t.messaggi,"messaggio nuovo","messaggi nuovi")+q(t.persone,"persona","persone")+'</div>'+
    '<div class="tp-az"><button type="button" class="tp-b" data-mie-va="team" data-mie-id="'+esc(t.team_id)+'">Chat del team</button>'+
      (t.mio?'<button type="button" class="tp-b sec" data-mie-va="voci" data-mie-id="'+esc(t.team_id)+'">Voci del mio gruppo</button>':'')+
      '<button type="button" class="tp-b sec" data-mie-va="ob" data-mie-id="'+esc(t.team_id)+'">Obiettivi</button></div></div>';
}
document.head.insertAdjacentHTML("beforeend","<style>"+
".mie-su{margin:14px 0 4px}"+
".mie-tab .tp-n{text-align:center;font-variant-numeric:lining-nums;font-size:20px}"+
".mie-ap .ar-desc{margin:0 0 12px}"+
".mie-agg{margin:0 0 14px;padding:12px 14px;border-radius:16px;border:1px solid rgba(245,240,230,.14);background:rgba(255,255,255,.04)}.mie-agg .ar-desc{margin:6px 0 0;white-space:pre-line}"+
".mie-qq{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:0 0 14px}"+
".mie-q{display:flex;flex-direction:column;gap:2px;padding:10px 12px;border-radius:14px;border:1px solid rgba(245,240,230,.14)}"+
".mie-q b{font:600 26px/1.1 'DM Sans',system-ui,sans-serif;font-variant-numeric:lining-nums;color:#D4AF6A}.mie-q span{font-size:18px;color:rgba(245,240,230,.85)}"+
".mie-ap .tp-az{display:flex;flex-wrap:wrap;gap:8px}"+
"</style>");
