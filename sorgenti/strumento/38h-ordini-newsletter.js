/* ORDINI E NEWSLETTER NEL GESTIONALE · SQL 426, scelte 7 e 8 di Gab 19/12 00:11 «ok tutto»:
   «Ordini»: il nucleo vede tutti gli ordini dell'Emporio (anche chi ha comprato) e li segna spediti; il produttore vede solo le sue righe.
   «Newsletter»: solo il nucleo, solo i numeri e «Esporta» (un file da scaricare, niente elenco a schermo).
   Le tessere compaiono nel Gestionale di Integrator solo a chi ha qualcosa da vedere. */
var ORD={lista:[],aperta:null,gr:{da:true}};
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
/* 27/12/2026: gli ordini sullo stampo unico della tabella (38n). Una riga per ordine, in gruppi per stato: «Da spedire» aperto, gli altri chiusi.
   Chi ha comprato si vede solo dentro la riga aperta, e solo a chi lo vedeva già (lo decide il server: fm_ordini_gestionale). */
function ordApri(){
  abxFoglio("Ordini",'<div id="ord-l"></div>',"terra");var f=$("#abx-foglio");if(f)f.classList.add("tp-largo");
  ORD.aperta=null;ORD.gr={da:true};ordDisegna();
}
function ordIndirizzo(x){
  if(!x)return "";if(typeof x==="string")return x;
  if(typeof x==="object"){var p=[x.line1,x.line2,[x.postal_code,x.city].filter(Boolean).join(" "),x.state,x.country].filter(Boolean);
    return p.length?p.join(", "):Object.keys(x).map(function(k){return x[k];}).filter(function(v){return typeof v==="string"&&v;}).join(", ");}
  return "";
}
function ordCosa(o){return (o.righe||[]).map(function(r){return String(r.quantita||1)+" × "+(r.nome||"");}).join(" · ");}
function ordConsegna(o){return o.consegna?(o.consegna==="ritiro"?"Ritiro":"Spedizione"):"";}
function ordDentro(o){
  var c=o.compratore||null,chi=c?[c.nome,c.mail,c.telefono,ordIndirizzo(c.indirizzo)].filter(Boolean):[];
  return '<div class="tp-tel"><p><span>Quando</span>'+esc(quandoTm(o.creato_il))+'</p><p><span>Totale</span>'+(o.totale!=null?ordEuro(o.totale):'<span class="tp-v">—</span>')+'</p></div>'+
    '<ul class="ord-r">'+(o.righe||[]).map(function(r){return '<li>'+esc(String(r.quantita||1))+' × '+esc(r.nome||"")+(r.prezzo!=null?' · '+ordEuro(r.prezzo):'')+'</li>';}).join("")+'</ul>'+
    (ordConsegna(o)?'<p class="tp-sp"><span>Consegna</span>'+ordConsegna(o)+'</p>':'')+
    (chi.length?'<p class="tp-sp"><span>Chi ha comprato</span>'+chi.map(function(v){return esc(String(v));}).join("\n")+'</p>':'')+
    (io.nucleo&&o.stato==="pagato"?'<div class="tp-az"><button type="button" class="tp-b" data-ord-sp="'+esc(o.id)+'">Segna spedito</button></div>':'')+
    '<p class="tp-es" id="ord-es" aria-live="polite"></p>';
}
function ordDisegna(){
  var e=$("#ord-l");if(!e)return;var su=(e.closest(".abx-fo-in")||{}).scrollTop||0;
  var per={},ordine=["pagato","spedito","annullato"];ORD.lista.forEach(function(o){var k=o.stato||"";if(ordine.indexOf(k)<0)ordine.push(k);(per[k]=per[k]||[]).push(o);});
  var nomi={pagato:"Da spedire",spedito:"Spediti",annullato:"Annullati"};
  tbDisegna(e,{colonne:[{t:"Ordine",v:function(o){return '<div class="ar-tx"><span class="ar-n">N. '+esc(String(o.numero))+'</span><span class="ar-fr">'+esc(ordCosa(o))+'</span></div>';}},
      {t:"Quando",x:1,v:function(o){return esc(quandoTm(o.creato_il));}},{t:"Consegna",x:1,v:function(o){return ordConsegna(o)||'<span class="tp-v">—</span>';}},
      {t:"Totale",x:1,cls:"n",v:function(o){return o.totale!=null?ordEuro(o.totale):'<span class="tp-v">—</span>';}}],
    gruppi:ordine.map(function(k){return {k:k==="pagato"?"da":k,nome:nomi[k]||ORD_STATO[k]||k,righe:per[k]||[]};}),gruppiVuoti:false,
    chiave:function(o){return String(o.id);},aperta:ORD.aperta,vuoto:"Nessun ordine negli ultimi 90 giorni",
    gruppoAperto:function(k){return !!ORD.gr[k];},dentro:ordDentro,
    suGruppo:function(k){ORD.gr[k]=!ORD.gr[k];ordDisegna();},suRiga:function(k){ORD.aperta=ORD.aperta===k?null:k;ordDisegna();}});
  var fo=e.closest(".abx-fo-in");if(fo)fo.scrollTop=su;
  e.querySelectorAll("[data-ord-sp]").forEach(function(b){b.onclick=function(){
    var id=b.getAttribute("data-ord-sp"),err=$("#ord-es");b.disabled=true;
    db.rpc("fm_ordine_spedito",{p_ordine:id}).then(function(r){
      var t=r&&!r.error?r.data:"Non è andato, riprova tra poco.";
      if(t==="ok"){ORD.lista.forEach(function(o){if(o.id===id)o.stato="spedito";});ORD.gr.spedito=true;ordDisegna();var n=$("#int-ord .int-n");if(n)n.textContent=ORD.lista.filter(ordDaSpedire).length;return;}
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
".ord-st{margin:4px 0 8px;font-size:16px;color:#f3dca6}.ord-r{margin:8px 0;padding-left:22px;font-size:19px;line-height:1.5;color:#F5F0E6}"+
".ord-err{margin:6px 0 0;color:#E07A55;font-size:15px}"+
".nl-n{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.nl-n div{border:1px solid rgba(255,255,255,.13);border-radius:20px;padding:14px 8px;text-align:center;background:rgba(255,255,255,.05)}"+
".nl-n strong{display:block;font:600 34px/1 'Cormorant Garamond',serif;color:#6FA8D6}.nl-n span{font-size:15px;color:rgba(245,240,230,.8)}"+
"</style>");
