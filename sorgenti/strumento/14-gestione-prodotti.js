/* GESTIONE PRODOTTI · SQL 282 (16/11/2026). Gab 11:22: «un contesto di passaggio da quando un produttore propone il prodotto,
   che permette ai responsabili di confermare e mettere su emporio/giornale/cervello» · 11:38 confermano nucleo e ruoli Logistica ·
   11:44 margine e processo di produzione · 11:45 il margine può essere aumentato · 11:50 libri 25, oggettistica 15 (le altre dalla R74). */
var PD_CAT=[["alimenti","Alimenti",5],["rimedi","Rimedi",8],["cosmesi","Cosmesi",10],["oggettistica","Oggettistica",15],["abbigliamento","Abbigliamento",10],
  ["arredo","Arredo",10],["oggetti sacri","Oggetti sacri",10],["libri e stampati","Libri e stampati",25],["strumenti di coscienza","Strumenti di coscienza",0],["digitale","Digitale",20]];
function pdMin(c){var x=PD_CAT.filter(function(k){return k[0]===c;})[0];return x?x[2]:0;}
/* 3/12 12:24, Gab: quadranti 5 · 10 · 15 · 20 · 25 · 30 al posto di − e +; sotto il minimo della categoria restano spenti */
var PD_MARG=[5,10,15,20,25,30];
function pdSu(m){for(var i=0;i<PD_MARG.length;i++)if(PD_MARG[i]>=m)return PD_MARG[i];return PD_MARG[PD_MARG.length-1];}
function pdQuadranti(sel,min){return PD_MARG.map(function(c){return '<button type="button" class="pd-q" data-marg="'+c+'" aria-pressed="'+(c===sel)+'"'+(c<min?' disabled':'')+'>'+c+'%</button>';}).join("");}
function pdNomeCat(c){var x=PD_CAT.filter(function(k){return k[0]===c;})[0];return x?x[1]:(c||"");}
var PD_LINK="https://app.felicitasmundi.com/communitas-aeterna-prova/strumento.html?prodotto=1";
function pdCondividi(b){
  var dopo=function(t){if(!b)return;var v=b.textContent;b.textContent=t;setTimeout(function(){b.textContent=v;},2500);};
  if(navigator.share){navigator.share({title:"Proponi il tuo prodotto",url:PD_LINK}).catch(function(){});return;}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(PD_LINK).then(function(){dopo("Link copiato");},function(){prompt("",PD_LINK);});return;}
  prompt("",PD_LINK);
}
function prodottoDaLink(){
  var q=null;try{q=new URLSearchParams(location.search).get("prodotto");}catch(e){}
  if(q!=="1")return;
  if(!io.id){location.replace("accesso.html?torna="+encodeURIComponent("strumento.html?prodotto=1"));return;}
  /* 3/12: se c'è già un altro foglio aperto, aspetta che si chiuda invece di saltare il modulo */
  var volte=0;(function(){function prova(){if(document.getElementById("tc-foglio")){if(++volte<120)setTimeout(prova,1000);return;}apriIngresso();}setTimeout(prova,700);})();
}
function contaProposte(){
  var ok=function(r){return (r&&!r.error&&r.data)||[];};
  Promise.all([db.rpc("fm_prodotti_proposte").then(ok,function(){return [];}),db.rpc("fm_ingressi_da_confermare").then(ok,function(){return [];})]).then(function(x){
    var n=x[0].length+x[1].length,t=$("#esp-conf-top");
    if(t){/* 3/12 19:45 Gab: «dovrebbe essere gigante, giallo, visibile» → quando c'è qualcosa da confermare, tasto grande in oro */
      t.innerHTML=n?'<button type="button" id="esp-conf-b" style="display:block;width:100%;box-sizing:border-box;min-height:72px;background:#D4AF6A;color:#0a1430;border:0;border-radius:18px;padding:16px 18px;margin:0 0 16px;font:inherit;font-size:22px;font-weight:700;cursor:pointer;box-shadow:0 6px 24px rgba(212,175,106,.35)">Da confermare · '+n+' ›</button>'
        :(io.nucleo?'<button type="button" id="esp-conf-b" style="display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;text-align:left;background:#1a2148;border:1px solid rgba(212,175,106,.6);border-radius:14px;padding:14px 16px;margin:0 0 14px;color:#F5F0E6;font:inherit;font-size:18px;cursor:pointer"><b style="font-weight:500;flex:1">Da confermare</b><span aria-hidden="true" style="color:#D4AF6A">›</span></button>':'');
      var tb=$("#esp-conf-b");if(tb)tb.onclick=function(){prodottiDaConfermare();};
      /* 4/12 Gab: «fa confusione tra le conferme di sviluppo e dei produttori.. non puoi mettermelo nello stesso quadrante»
         → le card del Cervello ancora da confermare (SQL 349: solo le delicate) in un riquadro a parte, non oro */
      if(io.nucleo){t.insertAdjacentHTML("beforeend",'<div id="esp-voci-top"></div>');
        db.from("cervello_proposte").select("id",{count:"exact",head:true}).eq("stato","in_attesa").is("squadra_id",null).then(function(r){
          var v=$("#esp-voci-top"),k=(r&&!r.error&&r.count)||0;if(!v||!k)return;
          v.innerHTML='<button type="button" id="esp-voci-b" style="display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;text-align:left;background:#1a2148;border:1px solid rgba(245,240,230,.25);border-radius:14px;padding:14px 16px;margin:0 0 14px;color:#F5F0E6;font:inherit;font-size:18px;cursor:pointer"><b style="font-weight:500;flex:1">Voci dell\'indice · '+k+'</b><span aria-hidden="true">›</span></button>';
          $("#esp-voci-b").onclick=function(){abxApri("voci");};});}}
    var b=$("[data-esp-conf]");if(!b)return;if(!n){b.style.display="none";return;}
    b.style.display="";var e=$("#esp-conf-n");if(e)e.innerHTML='<em class="esp-nl">'+n+'</em>';});
}
/* 11/12 Gab: «produttore miele deve inserire quantià miele, tipologia miele, confezioni […] varie tipologhie e vari costi» · scheda: «Tipologie dentro il prodotto»
   (SQL 389) → foto, nome, descrizione, categoria, processo e margine una volta; sotto, una riga per tipologia con confezione, prezzo e quantità.
   p.aggiunte: il prodotto è già nell'Emporio, si aggiungono (o si correggono) solo tipologie. */
var PD_TIP_MAX=12;
function pdTipo(t){return [t&&t.tipologia,t&&t.confezione].filter(Boolean).join(" · ");}
function pdRigaTipo(t,i,n){
  return '<div class="pd-tipo" data-tr="'+i+'">'+(n>1?'<button type="button" class="pd-tipo-x" data-tx="'+i+'" aria-label="Togli questa tipologia">×</button>':'')+
    '<div class="ag-due"><div><label for="pd-tt'+i+'">Tipologia</label><input type="text" id="pd-tt'+i+'" data-tt maxlength="120" value="'+esc(t.tipologia||"")+'"></div>'+
    '<div><label for="pd-tc'+i+'">Confezione</label><input type="text" id="pd-tc'+i+'" data-tc maxlength="120" value="'+esc(t.confezione||"")+'"></div></div>'+
    '<div class="ag-due"><div><label for="pd-tp'+i+'">Prezzo €</label><input type="number" id="pd-tp'+i+'" data-tp min="0" step="0.01" inputmode="decimal" value="'+(t.prezzo!=null?esc(String(t.prezzo)):'')+'"></div>'+
    '<div><label for="pd-tq'+i+'">Quantità</label><div class="ag-due"><input type="number" id="pd-tq'+i+'" data-tq min="0" step="1" inputmode="numeric" value="'+(t.quantita!=null?esc(String(t.quantita)):'')+'">'+
    '<select data-tu aria-label="Unità">'+["pz","kg","g","l","conf"].map(function(u){return '<option'+(t.unita===u?' selected':'')+'>'+u+'</option>';}).join("")+'</select></div></div></div></div>';
}
function formProdotto(p){
  p=p||{};var f=document.createElement("div");f.id="tc-foglio";document.body.appendChild(f);
  function chiudi(){f.remove();}
  var marg=p.margine!=null?+p.margine:pdMin(p.categoria||"alimenti"),foto=p.foto||"",blob=null,solo=!!p.aggiunte;
  var tipi=(p.tipologie&&p.tipologie.length?p.tipologie:(p.id?[{id:p.id,tipologia:p.tipologia,confezione:p.confezione,prezzo:p.prezzo,quantita:p.quantita,unita:p.unita}]:[{}]))
    .map(function(t){return {id:t.id||null,tipologia:t.tipologia||"",confezione:t.confezione||"",prezzo:t.prezzo,quantita:t.quantita,unita:t.unita||"pz"};});
  f.innerHTML='<div class="tc-velo" data-chiudi-f></div><div class="tc-foglio" role="dialog" aria-modal="true"><div class="tc-presa"></div>'+
    (solo?'<h2>'+esc(p.nome||"")+'</h2>'+(p.nota?'<p class="pd-nota">'+esc(p.nota)+'</p>':'')+'<div id="pd-tip"></div>'+
      '<button type="button" class="pd-tipo-piu" id="pd-tip-piu">+ Aggiungi tipologia</button>'+
      '<button type="button" class="tc-btn" id="pd-invia">Proponi</button><p class="tc-nota" id="pd-esito" aria-live="polite"></p></div>':
    '<h2>'+(p.id?'Correggi il prodotto':'Aggiungi un prodotto')+'</h2>'+(p.id?'':'<p><button type="button" class="pd-cond" id="pd-cond">Condividi ›</button></p>')+(p.nota?'<p class="pd-nota">'+esc(p.nota)+'</p>':'')+
    /* 4/12 Gab: «fotografie dei prodotti unicamente naturali», non «sfondo bianco stile Amazon» · «foto naturale, vai» */
    '<label>Foto</label>'+'<p style="margin:-2px 0 10px;font-size:18px;color:rgba(245,240,230,.8)">Fotografie dei prodotti unicamente naturali</p>'+'<div class="pd-foto" id="pd-foto">'+(foto?'<img src="'+esc(foto)+'" alt="">':'+ Aggiungi foto')+'</div><input type="file" id="pd-file" accept="image/*" hidden>'+
    '<label for="pd-nome">Nome</label><input type="text" id="pd-nome" maxlength="200" value="'+esc(p.nome||"")+'">'+
    '<label for="pd-desc">Descrizione</label><textarea class="pd-t" id="pd-desc" maxlength="4000">'+esc(p.descrizione||"")+'</textarea>'+
    '<label for="pd-cat">Categoria</label><select id="pd-cat">'+PD_CAT.map(function(k){return '<option value="'+k[0]+'"'+((p.categoria||"alimenti")===k[0]?' selected':'')+'>'+k[1]+'</option>';}).join("")+'</select>'+
    '<label for="pd-proc">Processo di produzione</label><textarea class="pd-t" id="pd-proc" maxlength="4000">'+esc(p.processo||"")+'</textarea>'+
    '<h3 class="pd-tip-t">Tipologie</h3><div id="pd-tip"></div><button type="button" class="pd-tipo-piu" id="pd-tip-piu">+ Aggiungi tipologia</button>'+
    /* 11/12 Gab: «Spedizione aggiunta e richiesta indirizzo» (SQL 391): la cifra la scrive il produttore, una per acquisto; nel pagamento c'è anche il ritiro */
    '<label for="pd-sped">Spedizione €</label><input type="number" id="pd-sped" min="0" max="500" step="0.01" inputmode="decimal" value="'+(p.spedizione!=null?esc(String(p.spedizione)):'')+'">'+
    '<label>Margine riconosciuto a Felicitas</label><div class="pd-quadranti" id="pd-m" role="group" aria-label="Margine riconosciuto a Felicitas"></div>'+
    '<label class="pd-dir"><input type="checkbox" id="pd-dir"><span>Dichiaro di avere il diritto di pubblicare questa immagine, comprese le persone che vi compaiono.</span></label>'+
    '<button type="button" class="tc-btn" id="pd-invia">Proponi</button><p class="tc-nota" id="pd-esito" aria-live="polite"></p></div>');
  f.querySelector("[data-chiudi-f]").onclick=chiudi;
  if($("#pd-cond"))$("#pd-cond").onclick=function(){pdCondividi(this);};
  function leggiTipi(){f.querySelectorAll("[data-tr]").forEach(function(r){var t=tipi[+r.getAttribute("data-tr")];if(!t)return;
    t.tipologia=r.querySelector("[data-tt]").value;t.confezione=r.querySelector("[data-tc]").value;t.prezzo=r.querySelector("[data-tp]").value;
    t.quantita=r.querySelector("[data-tq]").value;t.unita=r.querySelector("[data-tu]").value;});}
  function disegnaTipi(){var b=$("#pd-tip");b.innerHTML=tipi.map(function(t,i){return pdRigaTipo(t,i,tipi.length);}).join("");
    $("#pd-tip-piu").hidden=tipi.length>=PD_TIP_MAX;
    b.querySelectorAll("[data-tx]").forEach(function(x){x.onclick=function(){leggiTipi();tipi.splice(+x.getAttribute("data-tx"),1);disegnaTipi();};});}
  $("#pd-tip-piu").onclick=function(){leggiTipi();var u=tipi[tipi.length-1];tipi.push({id:null,tipologia:"",confezione:"",unita:(u&&u.unita)||"pz"});disegnaTipi();
    var r=f.querySelectorAll("[data-tt]");if(r.length)r[r.length-1].focus();};
  disegnaTipi();
  function inviaTipi(){
    leggiTipi();var e=$("#pd-esito");
    if((tipi.length>1||solo)&&tipi.some(function(t){return !t.tipologia.trim()&&!t.confezione.trim();})){e.textContent="Ogni tipologia ha bisogno di un nome o di una confezione.";return null;}
    if(tipi.some(function(t){return t.prezzo===""||t.prezzo==null;})){e.textContent="Manca: prezzo.";return null;}
    if(tipi.some(function(t){return t.quantita===""||t.quantita==null;})){e.textContent="Manca: quantità.";return null;}
    return tipi.map(function(t){return {id:t.id,tipologia:t.tipologia,confezione:t.confezione,prezzo:t.prezzo,quantita:t.quantita,unita:t.unita};});
  }
  if(solo){$("#pd-invia").onclick=function(){var b=this,e=$("#pd-esito"),tt=inviaTipi();if(!tt)return;
    b.disabled=true;e.textContent="Un momento…";
    db.rpc("fm_prodotto_proponi",{p:{id:p.id||null,gruppo:p.gruppo||null,tipologie:tt}}).then(function(r){b.disabled=false;
      if(r&&r.error){e.textContent=errore(r.error);return;}if(r.data!=="ok"){e.textContent=r.data;return;}
      chiudi();contaProposte();mieiProdotti();},function(x){b.disabled=false;e.textContent=errore(x);});};return;}
  function mostra(){var m=pdMin($("#pd-cat").value);marg=pdSu(Math.max(marg,m));$("#pd-m").innerHTML=pdQuadranti(marg,m);
    $("#pd-m").querySelectorAll("[data-marg]").forEach(function(b){b.onclick=function(){marg=+b.getAttribute("data-marg");mostra();};});}
  $("#pd-cat").onchange=function(){marg=pdMin(this.value);mostra();};mostra();
  $("#pd-foto").onclick=function(){$("#pd-file").click();};
  $("#pd-file").onchange=function(){var x=this.files&&this.files[0];if(!x)return;
    riduciFoto(x).then(function(b){blob=b;$("#pd-foto").innerHTML='<img src="'+URL.createObjectURL(b)+'" alt="">';});};
  $("#pd-invia").onclick=function(){var b=this,e=$("#pd-esito"),tt;
    if(!foto&&!blob){e.textContent="Manca: foto.";return;}
    if(!(tt=inviaTipi()))return;
    if($("#pd-sped").value===""){e.textContent="Manca: spedizione.";return;}
    if(!$("#pd-dir").checked){e.textContent="Manca: dichiarazione sulla foto.";return;}
    b.disabled=true;e.textContent="Un momento…";
    var su=blob?db.storage.from("vetrina").upload("proposte/"+io.id+"/"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+".jpg",blob,{contentType:blob.type||"image/jpeg",upsert:false}).then(function(u){
        if(u&&u.error)throw {msg:"La foto non è stata caricata. Riprova."};
        return db.storage.from("vetrina").getPublicUrl(u.data.path).data.publicUrl;}):Promise.resolve(foto);
    su.then(function(url){foto=url;blob=null;
      return db.rpc("fm_prodotto_proponi",{p:{id:p.id||null,nome:$("#pd-nome").value,descrizione:$("#pd-desc").value,foto:url,categoria:$("#pd-cat").value,
        processo:$("#pd-proc").value,margine:marg,diritti:$("#pd-dir").checked,tipologie:tt,spedizione:$("#pd-sped").value}});
    }).then(function(r){b.disabled=false;
      if(r&&r.error){e.textContent=errore(r.error);return;}
      if(r.data!=="ok"){e.textContent=r.data;return;}
      chiudi();contaProposte();mieiProdotti();
    },function(x){b.disabled=false;e.textContent=(x&&x.msg)||errore(x);});
  };
}
function prodottiDaConfermare(){
  var f=document.createElement("div");f.id="tc-foglio";document.body.appendChild(f);
  function chiudi(){f.remove();contaProposte();}
  f.innerHTML='<div class="tc-velo" data-chiudi-f></div><div class="tc-foglio" role="dialog" aria-modal="true"><div class="tc-presa"></div>'+
    '<h2>Da confermare</h2><div id="pd-rifai"></div><div id="in-riep"></div><div id="in-lista"></div><div id="pd-lista"><p>Un momento…</p></div></div>';
  f.querySelector("[data-chiudi-f]").onclick=chiudi;
  function disegna(){
    db.rpc("fm_prodotti_proposte").then(function(r){var box=$("#pd-lista");if(!box)return;
      if(!r||r.error){box.innerHTML='<p>'+esc(errore(r&&r.error))+'</p>';return;}
      var l=r.data||[];if(!l.length){box.innerHTML=$("#in-lista")&&$("#in-lista").children.length?'':'<p>Niente da confermare.</p>';return;}
      /* SQL 457: chi conferma li vede nella tabella dei prodotti, una riga ciascuno, al posto delle schede lunghe */
      if(tabella){box.innerHTML='<button type="button" class="tc-btn" id="pd-tab">Prodotti · '+l.length+' da confermare</button>';
        $("#pd-tab").onclick=function(){f.remove();TP.filtro="conf";prodottiTabella();};return;}
      box.innerHTML=l.map(function(p,i){
        return '<div class="tm-ric pd-c">'+(p.foto?'<img src="'+esc(/^https?:/.test(p.foto)?p.foto:"../communitas-aeterna/"+p.foto)+'" alt="" loading="lazy">':'')+'<b>'+esc(p.nome)+'</b>'+
          '<span class="m">'+esc(p.produttore)+(p.luogo?' · '+esc(p.luogo):'')+(p.il?' · '+esc(assQuando(p.il)):'')+(p.aggiunte?' · tipologie nuove di un prodotto già nell\'Emporio':'')+'</span>'+
          '<ul class="pd-tipi">'+(p.spedizione!=null?'<li><span>Spedizione</span><b>'+esc(String(p.spedizione))+' €</b></li>':'')+(p.tipologie||[p]).map(function(t){return '<li><span>'+esc(pdTipo(t)||p.nome)+'</span><b>'+esc(String(t.prezzo))+' € · '+esc(String(t.quantita))+' '+esc(t.unita||"")+'</b></li>';}).join("")+'</ul>'+
          '<p>'+esc(p.descrizione||"")+'</p><p class="m">'+esc(pdNomeCat(p.categoria))+' · margine a Felicitas '+esc(String(p.margine))+'%</p>'+
          '<p>'+esc(p.processo||"")+'</p>'+(p.nota?'<p class="pd-nota">'+esc(p.nota)+'</p>':'')+
          (p.conferma?'<label class="pd-sw">Nell\'Emporio<input type="checkbox" data-pd-e="'+i+'" checked></label>'+
            '<label class="pd-sw">In Coscienza, visibile a tutti<input type="checkbox" data-pd-c="'+i+'" checked></label>':'')+
          '<div class="pd-due">'+(p.conferma?'<button type="button" class="tc-btn" data-pd-ok="'+i+'">Conferma</button>':'')+
          (p.risponde?'<button type="button" class="tc-btn sec" data-pd-no="'+i+'">Da correggere</button>':'')+
          (p.mio&&p.nota?'<button type="button" class="tc-btn sec" data-pd-mio="'+i+'">Correggi</button>':'')+'</div>'+
          '<div data-pd-box="'+i+'"></div><p class="tc-nota" data-pd-es="'+i+'" aria-live="polite"></p></div>';}).join("");
      box.querySelectorAll("[data-pd-ok]").forEach(function(b){b.onclick=function(){var i=b.getAttribute("data-pd-ok"),p=l[i],es=box.querySelector('[data-pd-es="'+i+'"]');
        var em=box.querySelector('[data-pd-e="'+i+'"]').checked,ce=box.querySelector('[data-pd-c="'+i+'"]').checked;
        if(!em&&!ce){es.textContent="Scegli Emporio, Coscienza o tutti e due.";return;}
        b.disabled=true;es.textContent=em?"Creo il pagamento su Stripe…":"Un momento…";
        var fine=function(t){b.disabled=false;if(t)es.textContent=t;else disegna();};
        var cerv=function(){return ce?db.rpc("fm_prodotto_conferma",{p_id:p.id,p_emporio:false,p_cervello:true}).then(function(x){if(x&&x.error)return errore(x.error);return x.data==="ok"?"":x.data;}):Promise.resolve("");};
        /* SQL 389: ogni tipologia ha il suo link Stripe, una dopo l'altra; se una non passa ci si ferma e le altre restano qui */
        var ids=(p.tipologie||[p]).map(function(t){return t.id;}),k=b._k||0;
        var stripe=function(){if(k>=ids.length)return cerv();if(ids.length>1)es.textContent="Creo il pagamento su Stripe… "+(k+1)+" di "+ids.length;
          return db.functions.invoke("fm-prodotto-stripe",{body:{azione:"conferma",id:ids[k]}}).then(function(x){var d=x&&x.data;
            if(!d||!d.ok)return (d&&d.msg)||"Stripe non risponde. Riprova tra poco.";b._k=++k;return stripe();});};
        (em?stripe():cerv()).then(fine,function(){fine("Riprova tra poco.");});};});
      box.querySelectorAll("[data-pd-no]").forEach(function(b){b.onclick=function(){var i=b.getAttribute("data-pd-no"),p=l[i],c=box.querySelector('[data-pd-box="'+i+'"]');
        c.innerHTML='<textarea class="pd-t" maxlength="1000" aria-label="Cosa va corretto"></textarea><button type="button" class="tc-btn">Invia</button>';
        var t=c.querySelector("textarea"),bi=c.querySelector("button"),es=box.querySelector('[data-pd-es="'+i+'"]');t.focus();
        bi.onclick=function(){bi.disabled=true;db.rpc("fm_prodotto_correggi",{p_id:p.id,p_nota:t.value}).then(function(x){bi.disabled=false;
          if(x&&x.error){es.textContent=errore(x.error);return;}if(x.data!=="ok"){es.textContent=x.data;return;}disegna();},function(){bi.disabled=false;es.textContent="Riprova tra poco.";});};};});
      box.querySelectorAll("[data-pd-mio]").forEach(function(b){b.onclick=function(){var p=l[b.getAttribute("data-pd-mio")];f.remove();formProdotto(p);};});
    },function(){var box=$("#pd-lista");if(box)box.innerHTML='<p>Riprova tra poco.</p>';});
  }
  var tabella=false;
  ingressiDaConfermare();rifaiLink();
  if(tpPosso())db.rpc("fm_prodotti_tabella").then(function(r){tabella=!!(r&&!r.error);disegna();},function(){disegna();});else disegna();
  /* SQL 391: i prodotti già nell'Emporio hanno un link senza spedizione né indirizzo → «Rifai i link», uno dopo l'altro;
     quelli senza spedizione aspettano che il produttore la scriva in «I miei prodotti» */
  function rifaiLink(){
    db.rpc("fm_prodotti_da_rifare").then(function(r){var box=$("#pd-rifai");if(!box)return;var l=(r&&!r.error&&r.data)||[];
      if(!l.length){box.innerHTML="";return;}
      var pronti=l.filter(function(x){return x.spedizione!=null;});
      box.innerHTML='<div class="tm-ric"><b>Rifai i link · '+l.length+'</b><ul class="pd-tipi">'+l.map(function(x){
          return '<li><span>'+esc(x.nome)+'</span><b>'+(x.spedizione!=null?esc(String(x.spedizione))+' €':'manca la spedizione')+'</b></li>';}).join("")+'</ul>'+
        (pronti.length?'<button type="button" class="tc-btn" id="pd-rifai-b">Rifai i link</button>':'')+'<p class="tc-nota" id="pd-rifai-es" aria-live="polite"></p></div>';
      var b=$("#pd-rifai-b");if(!b)return;
      b.onclick=function(){var es=$("#pd-rifai-es"),k=0;b.disabled=true;
        (function uno(){if(k>=pronti.length){rifaiLink();return;}es.textContent="Rifaccio i link… "+(k+1)+" di "+pronti.length;
          db.functions.invoke("fm-prodotto-stripe",{body:{azione:"rifai",id:pronti[k].id}}).then(function(x){var d=x&&x.data;
            if(!d||!d.ok){b.disabled=false;es.textContent=(d&&d.msg)||"Stripe non risponde. Riprova tra poco.";return;}k++;uno();},
            function(){b.disabled=false;es.textContent="Riprova tra poco.";});})();};
    },function(){});
  }
}
var PROD_STATI={pubblico:"nell'Emporio",proposto:"da confermare",nel_team:"nel team",da_controllare:"da controllare",in_controllo:"in controllo",da_confermare:"da confermare",respinta:"respinta"};
function mieiProdotti(){
  var f=document.createElement("div");f.id="tc-foglio";document.body.appendChild(f);
  function chiudi(){f.remove();}
  f.innerHTML='<div class="tc-velo" data-chiudi-f></div><div class="tc-foglio" role="dialog" aria-modal="true"><div class="tc-presa"></div>'+
    '<h2>I miei prodotti</h2><div id="mp-lista"><p>Un momento…</p></div>'+
    '<button type="button" class="tc-btn" id="mp-nuovo">Aggiungi un prodotto</button><p class="tc-nota" id="mp-esito" aria-live="polite"></p></div>';
  f.querySelector("[data-chiudi-f]").onclick=chiudi;
  var fest=(team.lista||[]).filter(function(t){return t.nome==="Vicinati del Cibo"||t.nome==="Felicitas Festival";})[0];
  $("#mp-nuovo").onclick=function(){chiudi();formProdotto(null);};
  function disegna(){
    db.rpc("fm_miei_prodotti").then(function(r){var box=$("#mp-lista");if(!box)return;
      if(!r||r.error){box.innerHTML='<p>'+esc(errore(r&&r.error))+'</p>';return;}
      var l=r.data||[];
      if(!l.length){box.innerHTML='<p>Ancora nessun prodotto</p>';return;}
      /* SQL 389: le tipologie dello stesso prodotto in una card; «+ Aggiungi tipologia» le propone (passano da «Da confermare») */
      var gruppi=[],per={};
      l.forEach(function(p){if(p.tipo==="card"){gruppi.push({card:p});return;}var k=String(p.gruppo||p.id);
        if(!per[k]){per[k]={nome:p.nome,gruppo:k,tip:[]};gruppi.push(per[k]);}per[k].tip.push(p);});
      gruppi.forEach(function(g){if(g.tip)g.tip.sort(function(a,b){return String(a.quando).localeCompare(String(b.quando));});});
      box.innerHTML=gruppi.map(function(g){
        if(g.card)return '<div class="tm-ric"><b>'+esc(g.card.nome)+'</b><span class="m">'+esc(PROD_STATI[g.card.stato]||g.card.stato||"")+'</span></div>';
        return '<div class="tm-ric"><b>'+esc(g.nome)+'</b>'+g.tip.map(function(p){var st=esc(PROD_STATI[p.stato]||p.stato||"");
          return '<div class="mp-tipo">'+(pdTipo(p)?'<b>'+esc(pdTipo(p))+'</b>':'')+'<span class="m">'+st+(p.prezzo!=null?' · '+esc(String(p.prezzo))+' €':'')+'</span>'+
          '<div class="ag-due" style="margin-top:8px"><input type="number" min="0" step="1" inputmode="numeric" data-mp-q="'+esc(p.id)+'" value="'+(p.quantita!=null?esc(String(p.quantita)):'')+'" aria-label="Quantità">'+
          '<select data-mp-u="'+esc(p.id)+'" aria-label="Unità">'+["kg","g","l","pz","conf"].map(function(u){return '<option'+(p.unita===u?' selected':'')+'>'+u+'</option>';}).join("")+'</select></div>'+
          '<div class="tc-az" style="margin:8px 0 0"><button type="button" class="cerv" data-mp-salva="'+esc(p.id)+'">Salva</button>'+
          '</div></div>';}).join("")+
          '<div class="mp-tipo"><label>Spedizione €</label><div class="ag-due"><input type="number" min="0" max="500" step="0.01" inputmode="decimal" data-mp-sped="'+esc(g.gruppo)+'" value="'+(g.tip[0].spedizione!=null?esc(String(g.tip[0].spedizione)):'')+'" aria-label="Spedizione €">'+
          '<button type="button" class="cerv" data-mp-sped-ok="'+esc(g.gruppo)+'">Salva</button></div></div>'+
          (g.tip.length<PD_TIP_MAX?'<button type="button" class="pd-tipo-piu" data-mp-tipo="'+esc(g.gruppo)+'">+ Aggiungi tipologia</button>':'')+'</div>';}).join("");
      box.querySelectorAll("[data-mp-sped-ok]").forEach(function(b){b.onclick=function(){var k=b.getAttribute("data-mp-sped-ok"),g=per[k],
          v=box.querySelector('[data-mp-sped="'+k+'"]').value,e=$("#mp-esito");if(!g)return;
        if(v===""){e.textContent="Scrivi la spedizione.";return;}
        b.disabled=true;db.rpc("fm_mia_spedizione",{p_prodotto:g.tip[0].id,p_spedizione:+v}).then(function(x){b.disabled=false;
          e.textContent=x&&!x.error?(x.data==="ok"?"Salvato.":x.data):errore(x&&x.error);},function(){b.disabled=false;e.textContent="Riprova tra poco.";});};});
      box.querySelectorAll("[data-mp-tipo]").forEach(function(b){b.onclick=function(){var g=per[b.getAttribute("data-mp-tipo")];if(!g)return;
        chiudi();formProdotto({aggiunte:true,gruppo:g.gruppo,nome:g.nome});};});
      box.querySelectorAll("[data-mp-salva]").forEach(function(b){b.onclick=function(){var id=b.getAttribute("data-mp-salva"),
          q=box.querySelector('[data-mp-q="'+id+'"]'),u=box.querySelector('[data-mp-u="'+id+'"]'),e=$("#mp-esito");
        b.disabled=true;db.rpc("fm_mia_quantita",{p_prodotto:id,p_quantita:q.value===""?null:parseInt(q.value,10),p_unita:u.value}).then(function(x){b.disabled=false;
          e.textContent=x&&!x.error?(x.data==="ok"?"Salvato.":x.data):errore(x&&x.error);},function(){b.disabled=false;e.textContent="Riprova tra poco.";});};});
    },function(){var box=$("#mp-lista");if(box)box.innerHTML='<p>Riprova tra poco.</p>';});
  }
  disegna();
}
/* nuova chat · 8 nov, Gab: «quella lista è impensabile […] io preferirei che in tutti i casi si crea qualcosa creando un link che poi va all invitato»
   → niente elenco «Con chi»: due righe di presentazione, «Crea il link», lo si manda; chi lo apre entra e si trova in chat (SQL 223) */
function nuovaChat(){
  var box=$("#tm-chat");if(!box)return;
  var f=document.createElement("div");f.id="tc-foglio";document.body.appendChild(f);
  function chiudi(){f.remove();}
  f.innerHTML='<div class="tc-velo" data-chiudi-f></div><div class="tc-foglio" role="dialog" aria-modal="true"><div class="tc-presa"></div>'+
    '<h2>Nuova chat</h2><p>Scrivi due righe per presentarti e crea il link. Mandalo alla persona con cui vuoi parlare: quando lo apre, vi trovate in chat.</p>'+
    '<label for="nc-pres">Presentati in due righe</label><textarea id="nc-pres" maxlength="1000"></textarea>'+
    '<button type="button" class="tc-btn" id="nc-ok">Crea il link</button><div id="nc-link"></div><p class="tc-nota" id="nc-esito" aria-live="polite"></p></div>';
  f.querySelector("[data-chiudi-f]").onclick=chiudi;
  $("#nc-ok").onclick=function(){var b=this,e=$("#nc-esito"),t=$("#nc-pres").value.trim();
    if(!t){e.textContent="Scrivi due righe per presentarti.";return;}
    b.disabled=true;e.textContent="Un momento…";
    db.rpc("fm_chat_link",{p_presentazione:t}).then(function(r){
      if(!r||r.error||!r.data){b.disabled=false;e.textContent=errore(r&&r.error);return;}
      var u=new URL("strumento.html?chatlink="+encodeURIComponent(r.data),location.href).href;
      var msg=t+"\n"+u;
      e.textContent="Il link vale 7 giorni, per una persona.";b.hidden=true;
      $("#nc-link").innerHTML='<p style="word-break:break-all;font-size:14px;margin:10px 0">'+esc(u)+'</p>'+
        '<a class="tc-btn" style="display:flex;align-items:center;justify-content:center;box-sizing:border-box;text-decoration:none;margin-bottom:8px;padding-top:0;padding-bottom:0" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(msg)+'">Manda con WhatsApp</a>'+
        '<button type="button" class="tc-btn" id="nc-copia">Copia il link</button>';
      $("#nc-copia").onclick=function(){var c=this;function ok(){c.textContent="Copiato";}
        try{navigator.clipboard.writeText(u).then(ok,function(){prompt("Copia il link:",u);});}catch(x){prompt("Copia il link:",u);}};
    },function(x){b.disabled=false;e.textContent=errore(x);});};
}
function leggiTeam(){
  return db.rpc("fm_miei_team").then(function(r){if(!r||r.error||!r.data)return null;team.lista=r.data;return r.data;},function(){return null;});
}
function mieiTeam(){
  leggiTeam().then(function(l){
    var box=$("#tm-box");if(!box||vista!=="strumenti")return;
    if(!l){box.innerHTML="";var h=$(".tm-tit");if(h)h.remove();return;}
    leggiNomi(l.map(function(t){return t.ultimo_da;})).then(function(){
      if(!box.isConnected)return;
      /* 7/11 Gab: «la prima card, da sola, Praticantato» · «i team FELICITASMUNDI» · «i team specifici» (SQL 201) */
      function ulT(t){var chi=t.ultimo_da?(t.ultimo_da===io.id?"Tu":(nomi[t.ultimo_da]||"")):"";
        return t.ultimo_il?(chi?chi+": ":"")+(t.ultimo_testo||(t.ultimo_foto?"Foto":"")):"Ancora nessun messaggio";}
      function riga(t){
        var de=t.descrizione?'<span class="tm-de">'+esc(t.descrizione)+'</span>':(io.nucleo&&t.quadrante==="felicitasmundi"?'<span class="tm-scrivi" role="button" tabindex="0" data-tm-desc="'+esc(t.team_id)+'">Scrivi la descrizione</span>':'');
        return '<button type="button" class="tm-ch'+(t.base?' base':'')+'" data-team="'+esc(t.team_id)+'"><span class="tm-seg" aria-hidden="true">'+esc(iniziale(t.nome))+'</span>'+
          '<span class="tm-mezzo"><b>'+esc(t.nome)+(t.base&&!t.quadrante?'<span class="tm-base">per tutti</span>':'')+'</b>'+de+'<span class="tm-ul">'+esc(ulT(t))+'</span></span>'+
          '<span class="tm-dx">'+(t.ultimo_il?esc(quandoTm(t.ultimo_il)):'')+(t.non_letti?'<br><em aria-label="'+t.non_letti+' da leggere">'+t.non_letti+'</em>':'')+'</span></button>';}
      var qu=l.some(function(t){return !!t.quadrante;});
      if(!qu){box.innerHTML='<div class="tm-lista">'+l.map(riga).join("")+'</div>';}
      else{
        var pr=l.filter(function(t){return t.quadrante==="praticantato";}),fm=l.filter(function(t){return t.quadrante==="felicitasmundi";}),sp=l.filter(function(t){return t.quadrante!=="praticantato"&&t.quadrante!=="felicitasmundi";});
        box.innerHTML='<div class="tm-giro">'+pr.map(function(t){return '<button type="button" class="tm-pr" data-team="'+esc(t.team_id)+'"><b>'+esc(t.nome)+'</b>'+
            /* 16/11/2026, Gab: «in espandi non serve avere tutta la presentazione di cosa sia praticantato.. bastano 2 frasi» (frasi di praticantato.html) */
            '<span class="tm-def">Riconosci il tuo talento e trasformalo in un progetto che la comunità può accogliere.</span><span class="tm-def">Dal lunedì al venerdì, dalle 18 alle 19 oppure dalle 19 alle 20.</span>'+
            '<span class="tm-ul">'+esc(ulT(t))+(t.non_letti?' · <em aria-label="'+t.non_letti+' da leggere">'+t.non_letti+'</em>':'')+'</span><span class="tm-entra">Entra nel Praticantato ›</span></button>';}).join("")+
          fm.map(riga).join("")+sp.map(riga).join("")+'</div>';
      }
      box.querySelectorAll("[data-tm-desc]").forEach(function(d){function scrivi(e){e.stopPropagation();e.preventDefault();
        var id=d.getAttribute("data-tm-desc"),v=prompt("La descrizione del team, con le tue parole");if(v==null||!v.trim())return;
        db.rpc("fm_team_descrizione",{p_squadra:id,p_testo:v.trim()}).then(function(x){if(x&&x.error){alert(errore(x.error));return;}mieiTeam();},function(){});}
        d.onclick=scrivi;d.onkeydown=function(e){if(e.key==="Enter")scrivi(e);};});
      box.querySelectorAll("[data-team]").forEach(function(b){b.onclick=function(){team.id=b.getAttribute("data-team");vai("team");};});
    });
  });
}
/* le proposte «Metti nel Cervello» in attesa: le decide il nucleo o chi ha un ruolo nel team (fm_proposta_decidi, SQL 165).
   6/11/2026 · agente AI (SQL 156/165): se l'agente ha impaginato (agente_stato «pronta») si vedono le sue card e il capitolo proposto;
   «Pubblica» e «Scarta». Gab 4/11: «se uno condivide la foto di un testo, deve esserci scritto subito "contenuto su cervello"». */
function daApprovare(){
  var box=$("#tm-attesa");if(!box)return;
  var CAMPI="id,squadra_id,capitolo_id,capitolo_nuovo,testo,foto,autore_id,proposta_il";
  db.from("cervello_proposte").select(CAMPI+",agente_stato,agente_capitolo_id,agente_capitolo_nuovo,agente_card,agente_nota").eq("stato","in_attesa").not("squadra_id","is",null).order("proposta_il").limit(30).then(function(r){
    if(r&&r.error)return db.from("cervello_proposte").select(CAMPI).eq("stato","in_attesa").not("squadra_id","is",null).order("proposta_il").limit(30);return r;}).then(function(r){
    var l=(r&&!r.error&&r.data)||[];if(!l.length||!box.isConnected){box.innerHTML="";return;}
    var caps=l.map(function(p){return p.capitolo_id;}).concat(l.map(function(p){return p.agente_capitolo_id;})).filter(Boolean);
    Promise.all([
      caps.length?db.from("cervello_capitoli").select("id,titolo").in("id",caps).then(function(x){return (x&&!x.error&&x.data)||[];},function(){return [];}):Promise.resolve([]),
      fotoUrl(l.map(function(p){return p.foto;})),
      leggiNomi(l.map(function(p){return p.autore_id;}))
    ]).then(function(v){
      var tit={};v[0].forEach(function(x){tit[x.id]=x.titolo;});
      var nt={};(team.lista||[]).forEach(function(t){nt[t.team_id]=t.nome;});
      box.innerHTML='<p class="tm-et">Da mettere in Integrator</p><div class="tm-giro">'+l.map(function(p){
        var pronta=p.agente_stato==="pronta"&&Array.isArray(p.agente_card)&&p.agente_card.length,lavora=p.agente_stato==="da_fare"||p.agente_stato==="in_corso";
        var cap=pronta&&(p.agente_capitolo_id||p.agente_capitolo_nuovo)?(p.agente_capitolo_id?tit[p.agente_capitolo_id]:p.agente_capitolo_nuovo+" · capitolo nuovo"):(p.capitolo_id?tit[p.capitolo_id]:(p.capitolo_nuovo?p.capitolo_nuovo+" · capitolo nuovo":""));
        return '<div class="tm-prop"><span class="m">'+esc([nt[p.squadra_id],cap,nomi[p.autore_id]].filter(Boolean).join(" · "))+'</span>'+
          (pronta?p.agente_card.map(function(c){return '<div class="ag-card">'+(c&&c.titolo?'<b>'+esc(c.titolo)+'</b>':'')+'<p>'+esc((c&&c.testo)||"")+'</p></div>';}).join("")+'</div>':(p.testo?'<div class="tc-citato">'+esc(p.testo)+'</div>':''))+
          (p.foto&&team.url[p.foto]?'<img src="'+esc(team.url[p.foto])+'" alt="">':'')+
          (lavora?'<p class="ag-nota">L\'agente la sta lavorando.</p>':'')+
          ((p.agente_stato==="errore"||pronta)&&p.agente_nota?'<p class="ag-nota">'+esc(p.agente_nota)+'</p>':'')+
          '<div class="tc-az"><button type="button" class="cerv" data-decidi="'+esc(p.id)+'" data-si="1"'+(lavora?' disabled':'')+'>Pubblica</button><button type="button" data-decidi="'+esc(p.id)+'">Scarta</button></div></div>';}).join("")+'<p class="az-esito" id="tm-att-esito" aria-live="polite"></p>';
      box.querySelectorAll("[data-decidi]").forEach(function(b){b.onclick=function(){b.disabled=true;
        db.rpc("fm_proposta_decidi",{p_proposta:b.getAttribute("data-decidi"),p_si:b.hasAttribute("data-si")}).then(function(x){
          if(x&&!x.error&&x.data==="ok"){daApprovare();return;}b.disabled=false;$("#tm-att-esito").textContent=(x&&x.data)||errore(x&&x.error);},
          function(){b.disabled=false;});};});
    });
  },function(){});
}
