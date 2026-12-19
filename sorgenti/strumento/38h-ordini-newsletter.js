/* ORDINI E NEWSLETTER NEL GESTIONALE · SQL 426, scelte 7 e 8 di Gab 19/12 00:11 «ok tutto»:
   «Ordini»: il nucleo vede tutti gli ordini dell'Emporio (anche chi ha comprato) e li segna spediti; il produttore vede solo le sue righe.
   «Newsletter»: solo il nucleo, solo i numeri e «Esporta» (un file da scaricare, niente elenco a schermo).
   Le tessere compaiono nel Gestionale di Integrator solo a chi ha qualcosa da vedere. */
var ORD={lista:[],filtro:"da"};
var ORD_STATO={pagato:"Pagato",spedito:"Spedito",annullato:"Annullato"};
function ordEuro(n){return (Number(n)||0).toLocaleString("it-IT",{minimumFractionDigits:2,maximumFractionDigits:2})+" €";}
function ordDaSpedire(o){return o.stato==="pagato";}
function geOrdiniNewsletter(metti){
  if(!db)return;
  db.rpc("fm_ordini_gestionale",{p_giorni:90}).then(function(r){
    if(vista!=="integrator"||!r||r.error)return;var l=r.data||[];
    if(!l.length&&!io.nucleo)return;
    ORD.lista=l;var n=l.filter(ordDaSpedire).length;
    metti("#int-ge-ord",'<button type="button" class="abx-cd'+(n?' int-pieno':'')+'" id="int-ord" style="--k:var(--fm-terra)"><span class="abx-su"><strong class="int-n">'+n+'</strong><span class="abx-fr">›</span></span><b>Ordini</b><small>Da spedire</small></button>');
    var b=$("#int-ord");if(b)b.onclick=ordApri;
  },function(){});
  if(io.nucleo)db.rpc("fm_newsletter_conta").then(function(r){
    if(vista!=="integrator"||!r||r.error||!r.data)return;var c=r.data;
    metti("#int-ge-nl",'<button type="button" class="abx-cd" id="int-nl" style="--k:var(--fm-acqua)"><span class="abx-su"><strong class="int-n">'+(Number(c.iscritti)||0)+'</strong><span class="abx-fr">›</span></span><b>Newsletter</b><small>Iscritti</small></button>');
    var b=$("#int-nl");if(b)b.onclick=function(){nlApri(c);};
  },function(){});
}
function ordApri(){
  abxFoglio("Ordini",'<div class="ord-filtri" role="tablist" aria-label="Quali ordini"><button type="button" role="tab" data-ord-f="da">Da spedire</button><button type="button" role="tab" data-ord-f="tutti">Tutti</button></div><div id="ord-l"></div>',"terra");
  document.querySelectorAll("[data-ord-f]").forEach(function(b){b.onclick=function(){ORD.filtro=b.getAttribute("data-ord-f");ordDisegna();};});
  ordDisegna();
}
function ordIndirizzo(x){
  if(!x)return "";if(typeof x==="string")return x;
  if(typeof x==="object"){var p=[x.line1,x.line2,[x.postal_code,x.city].filter(Boolean).join(" "),x.state,x.country].filter(Boolean);
    return p.length?p.join(", "):Object.keys(x).map(function(k){return x[k];}).filter(function(v){return typeof v==="string"&&v;}).join(", ");}
  return "";
}
function ordDisegna(){
  var e=$("#ord-l");if(!e)return;
  document.querySelectorAll("[data-ord-f]").forEach(function(b){b.setAttribute("aria-selected",String(b.getAttribute("data-ord-f")===ORD.filtro));});
  var l=ORD.filtro==="da"?ORD.lista.filter(ordDaSpedire):ORD.lista;
  if(!l.length){e.innerHTML='<p class="abx-t">'+(ORD.filtro==="da"?"Niente da spedire.":"Nessun ordine negli ultimi 90 giorni.")+'</p>';return;}
  e.innerHTML=l.map(function(o){
    var righe=(o.righe||[]).map(function(r){return '<li>'+esc(String(r.quantita||1))+' × '+esc(r.nome||"")+(r.prezzo!=null?' · '+ordEuro(r.prezzo):'')+'</li>';}).join("");
    var c=o.compratore||null,chi="";
    if(c)chi='<div class="ord-chi">'+[c.nome,c.mail,c.telefono,ordIndirizzo(c.indirizzo)].filter(Boolean).map(function(v){return '<span>'+esc(String(v))+'</span>';}).join("")+'</div>';
    return '<article class="ord-c'+(ordDaSpedire(o)?' ord-da':'')+'"><div class="ord-su"><b>N. '+esc(String(o.numero))+'</b><span>'+esc(quandoTm(o.creato_il))+'</span></div>'+
      '<p class="ord-st">'+esc(ORD_STATO[o.stato]||o.stato)+(o.consegna?' · '+(o.consegna==="ritiro"?"Ritiro":"Spedizione"):'')+(o.totale!=null?' · '+ordEuro(o.totale):'')+'</p>'+
      '<ul class="ord-r">'+righe+'</ul>'+chi+
      (io.nucleo&&o.stato==="pagato"?'<button type="button" class="abx-oro ord-sped" data-ord-sp="'+esc(o.id)+'">Segna spedito</button><p class="ord-err" aria-live="polite"></p>':'')+
    '</article>';}).join("");
  e.querySelectorAll("[data-ord-sp]").forEach(function(b){b.onclick=function(){
    var id=b.getAttribute("data-ord-sp"),err=b.nextElementSibling;b.disabled=true;
    db.rpc("fm_ordine_spedito",{p_ordine:id}).then(function(r){
      var t=r&&!r.error?r.data:"Non è andato, riprova tra poco.";
      if(t==="ok"){ORD.lista.forEach(function(o){if(o.id===id)o.stato="spedito";});ordDisegna();var n=$("#int-ord .int-n");if(n)n.textContent=ORD.lista.filter(ordDaSpedire).length;return;}
      b.disabled=false;if(err)err.textContent=t;
    },function(){b.disabled=false;if(err)err.textContent="Non è andato, riprova tra poco.";});};});
}
function nlApri(c){
  abxFoglio("Newsletter",'<div class="nl-n"><div><strong>'+(Number(c.iscritti)||0)+'</strong><span>Iscritti</span></div><div><strong>'+(Number(c.ultimi_30_giorni)||0)+'</strong><span>Ultimi 30 giorni</span></div><div><strong>'+(Number(c.disiscritti)||0)+'</strong><span>Disiscritti</span></div></div>'+
    '<div class="abx-tasti"><button type="button" class="abx-oro" id="nl-esp">Esporta</button></div><p class="ord-err" id="nl-err" aria-live="polite"></p>',"acqua");
  $("#nl-esp").onclick=function(){var b=this,err=$("#nl-err");b.disabled=true;
    db.rpc("fm_newsletter_esporta").then(function(r){b.disabled=false;
      if(!r||r.error){if(err)err.textContent="Non è andato, riprova tra poco.";return;}
      var q=function(v){v=String(v==null?"":v);return /[";\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;};
      var csv="nome;mail;iscritto il\n"+(r.data||[]).map(function(x){return [x.nome,x.mail,x.iscritto_il?giornoRoma(x.iscritto_il):""].map(q).join(";");}).join("\n");
      var a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));
      a.download="newsletter-"+new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Rome"})+".csv";document.body.appendChild(a);a.click();
      setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1000);
    },function(){b.disabled=false;if(err)err.textContent="Non è andato, riprova tra poco.";});};
}
document.head.insertAdjacentHTML("beforeend","<style>"+
".ord-filtri{display:flex;gap:8px;margin:0 0 12px}.ord-filtri button{min-height:44px;padding:0 18px;border-radius:99px;border:1px solid rgba(212,175,106,.45);background:rgba(255,255,255,.04);color:#f3dca6;font:inherit;font-size:16px;cursor:pointer}"+
".ord-filtri button[aria-selected=true]{background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430;border-color:transparent;font-weight:600}"+
".ord-c{border:1px solid rgba(255,255,255,.13);border-radius:20px;padding:14px;margin:0 0 10px;background:rgba(255,255,255,.05)}.ord-c.ord-da{border-color:rgba(212,175,106,.55)}"+
".ord-su{display:flex;justify-content:space-between;gap:8px;font-size:18px}.ord-su span{color:rgba(245,240,230,.7);font-size:16px}"+
".ord-st{margin:4px 0 8px;font-size:16px;color:#f3dca6}.ord-r{margin:0 0 8px;padding-left:20px;font-size:17px;line-height:1.45}"+
".ord-chi{display:flex;flex-direction:column;gap:2px;font-size:16px;color:rgba(245,240,230,.85);margin:0 0 10px;overflow-wrap:anywhere}"+
".ord-sped{width:100%}.ord-err{margin:6px 0 0;color:#E07A55;font-size:15px}"+
".nl-n{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.nl-n div{border:1px solid rgba(255,255,255,.13);border-radius:20px;padding:14px 8px;text-align:center;background:rgba(255,255,255,.05)}"+
".nl-n strong{display:block;font:600 34px/1 'Cormorant Garamond',serif;color:#6FA8D6}.nl-n span{font-size:15px;color:rgba(245,240,230,.8)}"+
"</style>");
