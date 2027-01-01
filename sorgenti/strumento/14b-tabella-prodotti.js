/* ═══ TABELLA DEI PRODOTTI · Integrator › Gestionale › Emporio · SQL 457 · 26/12/2026 ═══
   Una riga per prodotto, divise per categoria: prodotto, zona, produttore, dettagli, prezzo, costo, % Felicitas, magazzino, stato.
   Toccando la riga si apre: «Biografia» (lavorazione e storia del produttore), «Modifica» (Spedito da, Spedizione €, Costo €),
   «Conferma» e «Da correggere» per quelli in entrata. La vedono il nucleo e i ruoli Logistica (fm_prodotti_tabella);
   il costo sta in una tavola chiusa e non esce mai nelle pagine pubbliche. A telefono la riga mostra nome, zona, prezzo, % e stato. */
var TP={l:null,filtro:"tutti",aperta:null,chiusi:{},cosa:null};
function tpPosso(){return !!(io.nucleo||(io.ruoli||[]).some(function(r){return r.funzione==="logistica"&&(r.ruolo==="produttori"||r.ruolo==="emporio");}));}
function tpE(n){return Number(n).toFixed(2).replace(".",",")+" €";}
function tpV(s){return s==null||s===""?'<span class="tp-v">—</span>':esc(String(s));}
function tpStato(p){return p.da_confermare?["Da confermare","att"]:p.prezzo==null?["Senza prezzo","no"]:p.spedizione==null?["Manca la spedizione","no"]:["In vendita","ok"];}
function tpDett(p){var t=p.tipologie||[];
  if(t.length>1)return t.length+" tipologie";
  var q=[p.quantita,p.unita].filter(function(x){return x!=null&&x!=="";}).join(" ");
  return [pdTipo(t[0]||p),q].filter(Boolean).join(" · ")||p.editore||p.autore||"";}
function tpPrezzo(p){var t=(p.tipologie||[]).map(function(x){return x.prezzo;}).filter(function(x){return x!=null;});
  if(!t.length)return p.prezzo==null?"":tpE(p.prezzo);
  var m=Math.min.apply(null,t),M=Math.max.apply(null,t);return (m!==M?"da ":"")+tpE(m);}
function prodottiTabella(){
  var c=abxFoglio("Prodotti",'<div id="tp"><p class="nota">Un momento…</p></div>',"oro"),f=$("#abx-foglio");if(f)f.classList.add("tp-largo");
  TP.aperta=null;TP.cosa=null;tpCarica();
}
function tpCarica(){
  return db.rpc("fm_prodotti_tabella").then(function(r){var b=$("#tp");if(!b)return;
    if(!r||r.error){b.innerHTML='<p class="nota">'+esc(errore(r&&r.error))+'</p>';return;}
    TP.l=r.data||[];tpDisegna();},function(){var b=$("#tp");if(b)b.innerHTML='<p class="nota">Riprova tra poco.</p>';});
}
function tpDisegna(){
  var b=$("#tp");if(!b)return;var l=TP.l||[];
  if(!l.length){b.innerHTML='<p class="nota">Ancora nessun prodotto</p>';return;}
  var cat=[],per={};l.forEach(function(p){var k=String(p.categoria||"").toLowerCase();if(!per[k]){per[k]=[];cat.push(k);}per[k].push(p);});
  var nConf=l.filter(function(p){return p.da_confermare;}).length;
  if(TP.filtro!=="tutti"&&TP.filtro!=="conf"&&!per[TP.filtro])TP.filtro="tutti";
  var nome=function(k){return pdNomeCat(k)||"Senza categoria";};
  var chip=function(k,t){return '<button type="button" class="tp-chip'+(TP.filtro===k?' on':'')+'" data-tp-f="'+esc(k)+'" aria-pressed="'+(TP.filtro===k)+'">'+esc(t)+'</button>';};
  var h='<div class="tp-chips">'+chip("tutti","Tutti "+l.length)+cat.map(function(k){return chip(k,nome(k)+" "+per[k].length);}).join("")+(nConf?chip("conf","Da confermare "+nConf):'')+'</div>'+
    '<div class="tp-tab"><table><thead><tr><th>Prodotto</th><th>Zona</th><th>Produttore</th><th>Dettagli</th><th>Prezzo</th><th>Costo</th><th>% Felicitas</th><th>Magazzino</th><th>Stato</th></tr></thead><tbody>';
  cat.forEach(function(k){
    if(TP.filtro!=="tutti"&&TP.filtro!=="conf"&&TP.filtro!==k)return;
    var rr=per[k].filter(function(p){return TP.filtro!=="conf"||p.da_confermare;});if(!rr.length)return;
    var ch=!!TP.chiusi[k];
    h+='<tr class="tp-gr"><th colspan="9"><button type="button" data-tp-g="'+esc(k)+'" aria-expanded="'+(!ch)+'"><span class="tp-fr">'+(ch?'›':'⌄')+'</span>'+esc(nome(k))+' <small>'+rr.length+'</small></button></th></tr>';
    if(ch)return;
    rr.forEach(function(p){var st=tpStato(p),ap=TP.aperta===p.gruppo;
      h+='<tr class="tp-r'+(ap?' ap':'')+'" data-tp-r="'+esc(p.gruppo)+'" tabindex="0" role="button" aria-expanded="'+ap+'"><th scope="row">'+esc(p.nome)+'</th>'+
        '<td class="tz">'+tpV(p.zona)+'</td><td class="x">'+tpV(p.produttore)+'</td><td class="x det">'+tpV(tpDett(p))+'</td>'+
        '<td class="n">'+tpV(tpPrezzo(p))+'</td><td class="n x">'+tpV(p.costo==null?"":tpE(p.costo))+'</td><td class="n oro">'+tpV(p.margine==null?"":p.margine+"%")+'</td>'+
        '<td class="x">'+tpV(p.spedito_da)+'</td><td><span class="tp-st '+st[1]+'">'+st[0]+'</span></td></tr>';
      if(ap)h+='<tr class="tp-sotto"><td colspan="9">'+tpDentro(p)+'</td></tr>';});
  });
  b.innerHTML=h+'</tbody></table></div>';
  b.querySelectorAll("[data-tp-f]").forEach(function(x){x.onclick=function(){TP.filtro=x.getAttribute("data-tp-f");TP.aperta=null;TP.cosa=null;tpDisegna();};});
  b.querySelectorAll("[data-tp-g]").forEach(function(x){x.onclick=function(){var k=x.getAttribute("data-tp-g");TP.chiusi[k]=!TP.chiusi[k];tpDisegna();};});
  b.querySelectorAll("[data-tp-r]").forEach(function(x){var apri=function(){var g=x.getAttribute("data-tp-r");TP.aperta=TP.aperta===g?null:g;TP.cosa=null;tpDisegna();
      var r=$("#tp .tp-r.ap");if(r&&r.scrollIntoView)r.scrollIntoView({block:"nearest"});};
    x.onclick=apri;x.onkeydown=function(ev){if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();apri();}};});
  var p=l.filter(function(q){return q.gruppo===TP.aperta;})[0];if(p)tpLega(b,p);
}
function tpDentro(p){
  var t=p.tipologie||[];
  var h='<div class="tp-tel"><p><span>Produttore</span>'+tpV(p.produttore)+'</p><p><span>Dettagli</span>'+tpV(tpDett(p))+'</p><p><span>Costo</span>'+tpV(p.costo==null?"":tpE(p.costo))+'</p><p><span>Magazzino</span>'+tpV(p.spedito_da)+'</p></div>'+
    (t.length>1?'<ul class="pd-tipi">'+t.map(function(x){return '<li><span>'+esc(pdTipo(x)||p.nome)+'</span><b>'+(x.prezzo==null?'—':esc(tpE(x.prezzo)))+(x.quantita!=null?' · '+esc(String(x.quantita))+' '+esc(x.unita||""):'')+'</b></li>';}).join("")+'</ul>':'')+
    '<p class="tp-sp"><span>Spedizione</span>'+tpV(p.spedizione==null?"":tpE(p.spedizione))+'</p>'+
    '<p class="tp-sp" id="tp-arg" hidden></p>'+
    (p.nota?'<p class="pd-nota">'+esc(p.nota)+'</p>':'')+(p.corretto?'<p class="tp-corr">'+esc(p.corretto)+'</p>':'')+
    '<div class="tp-az"><button type="button" class="tp-b sec" data-tp="bio" aria-expanded="'+(TP.cosa==="bio")+'">Biografia</button><button type="button" class="tp-b sec" data-tp="mod" aria-expanded="'+(TP.cosa==="mod")+'">Modifica</button>'+
      (p.da_confermare?'<button type="button" class="tp-b" data-tp="ok">Conferma</button>'+(p.risponde?'<button type="button" class="tp-b sec" data-tp="no" aria-expanded="'+(TP.cosa==="no")+'">Da correggere</button>':''):'')+'</div>';
  if(TP.cosa==="bio")h+='<div class="tp-bio"><p><span>Lavorazione</span>'+tpV(p.lavorazione)+'</p><p><span>Storia del produttore</span>'+tpV(p.storia)+'</p></div>';
  if(TP.cosa==="mod")h+='<div class="tp-mod"><label>Spedito da<input type="text" id="tp-da" maxlength="60" value="'+esc(p.spedito_da||"")+'"></label>'+
    '<label>Spedizione €<input type="text" id="tp-sped" inputmode="decimal" placeholder="0,00" value="'+(p.spedizione==null?"":esc(String(p.spedizione).replace(".",",")))+'"></label>'+
    '<label>Costo €<input type="text" id="tp-costo" inputmode="decimal" placeholder="0,00" value="'+(p.costo==null?"":esc(String(p.costo).replace(".",",")))+'"></label>'+
    '<button type="button" class="tp-b" id="tp-salva">Salva</button></div>';
  if(TP.cosa==="ok")h+='<div class="tp-conf"><label class="tp-sw">Nell\'Emporio<input type="checkbox" id="tp-em" checked></label><label class="tp-sw">In Coscienza, visibile a tutti<input type="checkbox" id="tp-ce" checked></label>'+
    '<button type="button" class="tp-b" id="tp-ok">Conferma</button></div>';
  if(TP.cosa==="no")h+='<div class="tp-conf"><textarea id="tp-nota" maxlength="1000" aria-label="Cosa va corretto"></textarea><button type="button" class="tp-b" id="tp-invia">Invia</button></div>';
  return h+'<p class="tp-es" id="tp-es" aria-live="polite"></p>';
}
function tpLega(b,p){
  var es=function(t){var e=$("#tp-es");if(e)e.textContent=t||"";};
  tpArgomento(p);
  b.querySelectorAll("[data-tp]").forEach(function(x){x.onclick=function(){var k=x.getAttribute("data-tp");TP.cosa=TP.cosa===k?null:k;tpDisegna();
    var a=$("#tp-nota")||$("#tp-da");if(a&&(k==="no"||k==="mod")&&TP.cosa)a.focus();};});
  var s=$("#tp-salva");if(s)s.onclick=function(){
    var da=$("#tp-da").value,sp=$("#tp-sped").value.trim(),co=$("#tp-costo").value.trim(),v={spedito_da:da,costo:co};
    if(sp!=="")v.spedizione=sp;else if(p.spedizione!=null){es("La spedizione già scritta non si toglie: scrivi 0 se è inclusa.");return;}
    s.disabled=true;es("Un momento…");
    db.rpc("fm_prodotto_gestione",{p_id:p.id,p:v}).then(function(r){s.disabled=false;
      if(r&&r.error){es(errore(r.error));return;}if(r.data!=="ok"){es(r.data);return;}
      TP.cosa=null;tpCarica();},function(){s.disabled=false;es("Riprova tra poco.");});};
  var o=$("#tp-ok");if(o)o.onclick=function(){
    var em=$("#tp-em").checked,ce=$("#tp-ce").checked;
    if(!em&&!ce){es("Scegli Emporio, Coscienza o tutti e due.");return;}
    o.disabled=true;es(em?"Creo il pagamento su Stripe…":"Un momento…");
    var fine=function(t){o.disabled=false;if(t)es(t);else{TP.cosa=null;tpCarica();contaProposte();}};
    var cerv=function(){return ce?db.rpc("fm_prodotto_conferma",{p_id:p.id,p_emporio:false,p_cervello:true}).then(function(x){if(x&&x.error)return errore(x.error);return x.data==="ok"?"":x.data;}):Promise.resolve("");};
    /* ogni tipologia in entrata ha il suo pagamento su Stripe, una dopo l'altra; se una non passa ci si ferma */
    var ids=(p.tipologie||[]).filter(function(t){return t.da_confermare;}).map(function(t){return t.id;}),k=o._k||0;if(!ids.length)ids=[p.id];
    var stripe=function(){if(k>=ids.length)return cerv();if(ids.length>1)es("Creo il pagamento su Stripe… "+(k+1)+" di "+ids.length);
      return db.functions.invoke("fm-prodotto-stripe",{body:{azione:"conferma",id:ids[k]}}).then(function(x){var d=x&&x.data;
        if(!d||!d.ok)return (d&&d.msg)||"Stripe non risponde. Riprova tra poco.";o._k=++k;return stripe();});};
    (em?stripe():cerv()).then(fine,function(){fine("Riprova tra poco.");});};
  var i=$("#tp-invia");if(i)i.onclick=function(){i.disabled=true;
    db.rpc("fm_prodotto_correggi",{p_id:p.id,p_nota:$("#tp-nota").value}).then(function(x){i.disabled=false;
      if(x&&x.error){es(errore(x.error));return;}if(x.data!=="ok"){es(x.data);return;}TP.cosa=null;tpCarica();},function(){i.disabled=false;es("Riprova tra poco.");});};
}
/* 27/12/2026 · «Legato a» nell'altro senso: dal prodotto all'argomento del Sistema informativo dove sta (tabella dei legami e pagina nata dal prodotto) */
function tpArgomento(p){
  var ids=[p.id].concat((p.tipologie||[]).map(function(t){return t.id;})).filter(Boolean),dati=function(r){return (r&&!r.error&&r.data)||[];},no=function(){return [];};
  if(!ids.length)return;
  Promise.all([db.from("cervello_legami").select("voce_id").eq("tipo","prodotto").in("contenuto_id",ids).then(dati,no),
    db.from("cervello_righe").select("capitolo_id").in("prodotto_id",ids).then(dati,no)]).then(function(v){
    var c=v[0].map(function(x){return x.voce_id;}).concat(v[1].map(function(x){return x.capitolo_id;}));c=c.filter(function(x,i){return x&&c.indexOf(x)===i;});
    if(!c.length)return;
    return Promise.all([db.from("cervello_capitoli").select("id,titolo").in("id",c).then(dati,no),db.from("integrator_nodi").select("id,capitolo_id").in("capitolo_id",c).then(dati,no)]).then(function(w){
      var e=$("#tp-arg");if(!e||TP.aperta!==p.gruppo||!w[0].length)return;
      e.innerHTML='<span>Argomento</span>'+w[0].map(function(k){var n=w[1].filter(function(x){return x.capitolo_id===k.id;})[0];
        return n?'<button type="button" class="ar-lk" data-tp-arg="'+n.id+'">'+esc(k.titolo)+' ›</button>':esc(k.titolo);}).join(" ");e.hidden=false;
      e.querySelectorAll("[data-tp-arg]").forEach(function(b){b.onclick=function(){try{localStorage.setItem("fm-int-vista","tab");}catch(er){}
        /* il foglio che si chiude fa un passo indietro nella cronologia (07a) e il browser rimette la pagina dov'era: si va all'argomento dopo quel passo */
        var k=b.getAttribute("data-tp-arg"),fatto=false,va=function(){if(fatto)return;fatto=true;window.removeEventListener("popstate",va);
          setTimeout(function(){window.fmIntegratorRiga=k;vIntegrator();},0);};
        window.addEventListener("popstate",va);setTimeout(va,500);abxChiudi();};});});},function(){});
}
