/* MODULO D'INGRESSO · CASSETTE 2027 · SQL 344 (3/12/2026). Gab 2/12 17:12: si sceglie una voce e si inseriscono «la descrizione,
   la storia dietro il proprio percorso e dietro ciò che produce, quindi i processi di lavorazione». 17:58 voci divise per ambiente.
   3/12 10:19 «si stanno iscrivendo produttori, operatori terapeutici, magazzini e punti di ritiro» «ed insegnanti». Stesso link del modulo produttori (?prodotto=1). */
var IN_AMB=[["vicinato","Vicinato","#C9A15A",[["produttore","Produttore"],["magazzini","Magazzini"],["punti_di_ritiro","Punti di ritiro"]]],
  /* 4/12 Gab: «devi inserirti per ciò che porti» · «Percorsi va da scuola a assistenza» · «E togli voce operatore» (SQL 350) */
  ["assistenza","Assistenza comunitaria integrata","#E07A55",[["trattamenti","Trattamenti"],["percorsi","Percorsi"]]],
  ["scuola","Scuola","#B08AE0",[["formazioni_e_laboratori","Formazioni e laboratori"],["insegnante","Insegnante"]]]];
function inNomeVoce(v){var n=v==="operatore_terapeutico"?"Operatore terapeutico":v; /* chi si era già iscritto così */IN_AMB.forEach(function(a){a[3].forEach(function(x){if(x[0]===v)n=x[1];});});return n;}
function apriIngresso(){
  var f=document.createElement("div");f.id="tc-foglio";document.body.appendChild(f);
  function chiudi(){f.remove();}
  f.innerHTML='<div class="tc-velo" data-chiudi-f></div><div class="tc-foglio" role="dialog" aria-modal="true"><div class="tc-presa"></div>'+
    '<h2>Cassette 2027</h2>'+IN_AMB.map(function(a){return '<div class="in-amb" style="--c:'+a[2]+'"><b>'+esc(a[1])+'</b>'+
      a[3].map(function(v){return '<button type="button" class="in-v" data-in-v="'+v[0]+'">'+esc(v[1])+'</button>';}).join("")+'</div>';}).join("")+
    '<div id="in-miei"></div></div>';
  f.querySelector("[data-chiudi-f]").onclick=chiudi;
  f.querySelectorAll("[data-in-v]").forEach(function(b){b.onclick=function(){chiudi();formIngresso({voce:b.getAttribute("data-in-v")});};});
  db.rpc("fm_miei_ingressi").then(function(r){var box=f.querySelector("#in-miei");if(!box||!r||r.error)return;var l=r.data||[];if(!l.length)return;
    var st={proposto:"Ricevuta",confermato:"Confermata",da_correggere:"Da correggere"};
    box.innerHTML=l.map(function(x,i){return '<div class="tm-ric pd-c"><b>'+esc(x.nome_voce)+'</b><span class="m">'+esc(st[x.stato]||x.stato)+'</span>'+
      (x.nota?'<p class="pd-nota">'+esc(x.nota)+'</p>':'')+(x.stato!=="confermato"?'<button type="button" class="tc-btn sec" data-in-m="'+i+'">Correggi</button>':'')+'</div>';}).join("");
    box.querySelectorAll("[data-in-m]").forEach(function(b){b.onclick=function(){chiudi();formIngresso(l[b.getAttribute("data-in-m")]);};});
  },function(){});
}
function formIngresso(p){
  p=p||{};var v=p.voce,f=document.createElement("div");f.id="tc-foglio";document.body.appendChild(f);
  var foto=p.foto||null,blob=null;function chiudi(){f.remove();}
  var campo=function(id,et,val){return '<label for="'+id+'">'+et+'</label><textarea class="pd-t" id="'+id+'" maxlength="4000">'+esc(val||"")+'</textarea>';};
  f.innerHTML='<div class="tc-velo" data-chiudi-f></div><div class="tc-foglio" role="dialog" aria-modal="true"><div class="tc-presa"></div>'+
    '<p class="m">Cassette 2027</p><h2>'+esc(inNomeVoce(v))+'</h2>'+(p.nota?'<p class="pd-nota">'+esc(p.nota)+'</p>':'')+
    (p.id?'':'<div class="pd-due"><button type="button" class="tc-btn sec" id="in-pdf-b">Carica un PDF</button><button type="button" class="tc-btn sec" id="in-txt-b">Incolla il testo</button></div>'+
      '<input type="file" id="in-pdf" accept="application/pdf" hidden><div id="in-txt-box"></div><p class="tc-nota" id="in-ai" aria-live="polite"></p>')+
    '<label>Foto</label>'+(v==="produttore"?'<p style="margin:-2px 0 10px;font-size:18px;color:rgba(245,240,230,.8)">Fotografie dei prodotti unicamente naturali</p>':'')+'<div class="pd-foto" id="in-foto">'+(foto?'<img src="'+esc(foto)+'" alt="">':'+ Aggiungi foto')+'</div><input type="file" id="in-file" accept="image/*" hidden>'+
    (v==="magazzini"||v==="punti_di_ritiro"?'<label for="in-dove">Dove si trova</label><input type="text" id="in-dove" maxlength="300" value="'+esc(p.dove||"")+'">':'')+
    campo("in-desc","Descrizione",p.descrizione)+campo("in-storia","La storia del tuo percorso",p.storia)+
    (v==="produttore"?campo("in-lav","Processi di lavorazione",p.lavorazione):'')+
    (v==="produttore"?'<label>Margine che riconosci a Felicitas sui tuoi prodotti</label><div class="pd-quadranti" id="in-marg" role="group" aria-label="Margine che riconosci a Felicitas"></div>':'')+
    (v==="operatore_terapeutico"?campo("in-abil","Abilitazione",p.abilitazione):'')+
    '<label class="pd-dir"><input type="checkbox" id="in-cons"'+(p.consenso?' checked':'')+'><span>Sì, mostra il mio nome di battesimo e le mie foto dentro FelicitasMundi.</span></label>'+
    '<button type="button" class="tc-btn" id="in-invia">Invia</button><p class="tc-nota" id="in-esito" aria-live="polite"></p></div>';
  f.querySelector("[data-chiudi-f]").onclick=chiudi;
  var trovati=[],inMarg=null;
  function quadranti(){var q=$("#in-marg");if(!q)return;q.innerHTML=pdQuadranti(inMarg,0);
    q.querySelectorAll("[data-marg]").forEach(function(b){b.onclick=function(){inMarg=+b.getAttribute("data-marg");quadranti();};});}
  quadranti();
  function leggi(corpo){var e=$("#in-ai");e.textContent="Sto leggendo…";
    db.functions.invoke("fm-ingresso-leggi",{body:Object.assign({voce:v},corpo)}).then(function(x){var d=x&&x.data;
      if(!d||!d.ok){e.textContent=(d&&d.msg)||"La lettura non risponde. Scrivi nei campi.";return;}
      var c=d.campi||{},metti=function(id,t){var el=$("#"+id);if(el&&t)el.value=t;};
      metti("in-desc",c.descrizione);metti("in-storia",c.storia);metti("in-lav",c.lavorazione);metti("in-dove",c.dove);metti("in-abil",c.abilitazione);
      trovati=(c.prodotti||[]).filter(function(q){return q&&q.nome;});
      e.textContent=(c.nota||"")+" Controlla e correggi prima di inviare.";
    },function(){e.textContent="La lettura non risponde. Scrivi nei campi.";});}
  if($("#in-pdf-b")){$("#in-pdf-b").onclick=function(){$("#in-pdf").click();};
    $("#in-pdf").onchange=function(){var x=this.files&&this.files[0];if(!x)return;
      if(x.size>10*1024*1024){$("#in-ai").textContent="Il PDF è troppo grande (massimo 10 MB).";return;}
      var r=new FileReader();r.onload=function(){leggi({pdf:String(r.result)});};r.readAsDataURL(x);};
    $("#in-txt-b").onclick=function(){var b=$("#in-txt-box");b.innerHTML='<textarea class="pd-t" id="in-txt" maxlength="60000" aria-label="Il tuo testo"></textarea><button type="button" class="tc-btn" id="in-txt-ok">Leggi</button>';
      $("#in-txt").focus();$("#in-txt-ok").onclick=function(){leggi({testo:$("#in-txt").value});};};}
  $("#in-foto").onclick=function(){$("#in-file").click();};
  $("#in-file").onchange=function(){var x=this.files&&this.files[0];if(!x)return;
    riduciFoto(x).then(function(b){blob=b;$("#in-foto").innerHTML='<img src="'+URL.createObjectURL(b)+'" alt="">';});};
  var val=function(id){var e=$("#"+id);return e?e.value:"";};
  $("#in-invia").onclick=function(){var b=this,e=$("#in-esito"),fotoPersa=false;b.disabled=true;e.textContent="Un momento…";
    var su=blob?db.storage.from("vetrina").upload("ingressi/"+io.id+"/"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+".jpg",blob,{contentType:blob.type||"image/jpeg",upsert:false}).then(function(u){
        /* 3/12: se la foto non si carica, l'iscrizione parte lo stesso senza foto (la foto non deve bloccare) */
        if(u&&u.error){fotoPersa=true;return foto||null;}
        return db.storage.from("vetrina").getPublicUrl(u.data.path).data.publicUrl;},function(){fotoPersa=true;return foto||null;}):Promise.resolve(foto);
    su.then(function(url){foto=url;blob=null;
      return db.rpc("fm_ingresso_invia",{p:{id:p.id||null,voce:v,descrizione:val("in-desc"),storia:val("in-storia"),lavorazione:val("in-lav"),
        dove:val("in-dove"),abilitazione:val("in-abil"),foto:url,consenso:$("#in-cons").checked}});
    }).then(function(r){b.disabled=false;
      if(r&&r.error){e.textContent=errore(r.error);return;}
      if(r.data!=="ok"){e.textContent=r.data;return;}
      if(v==="produttore"){var lav=val("in-lav");f.querySelector(".tc-foglio").innerHTML='<div class="tc-presa"></div><h2>Ricevuta</h2>'+
          trovati.map(function(q,i){return '<button type="button" class="tc-btn sec" data-in-t="'+i+'">Aggiungi: '+esc(q.nome)+'</button>';}).join("")+
          '<button type="button" class="tc-btn" id="in-prod">Aggiungi un prodotto</button>';
        f.querySelectorAll("[data-in-t]").forEach(function(b){b.onclick=function(){var q=trovati[b.getAttribute("data-in-t")];chiudi();
          formProdotto({nome:q.nome,descrizione:q.descrizione,prezzo:(parseFloat(String(q.prezzo).replace(",","."))||null),quantita:(parseInt(q.quantita,10)||null),processo:lav,margine:inMarg});};});
        $("#in-prod").onclick=function(){chiudi();formProdotto(inMarg!=null?{margine:inMarg,processo:lav}:null);};return;}
      chiudi();apriIngresso();
    },function(x){b.disabled=false;e.textContent=(x&&x.msg)||"Riprova tra poco.";});};
}
function ingressiDaConfermare(){
  var box=$("#in-lista");if(!box)return;
  db.rpc("fm_produttori_riepilogo").then(function(r){var t=$("#in-riep");if(!t||!r||r.error||!r.data)return;var d=r.data;
    t.innerHTML='<button type="button" class="tc-btn sec" id="in-riep-b">Produttori: '+esc(String(d.totale))+' ›</button>';
    $("#in-riep-b").onclick=function(){t.innerHTML=(d.produttori||[]).map(function(x){return '<div class="tm-ric pd-c"><b>'+esc(x.chi||"")+'</b>'+
      (x.luogo?'<span class="m">'+esc(x.luogo)+'</span>':'')+'<p>'+esc(x.descrizione||"")+'</p>'+
      ((x.prodotti||[]).length?'<p class="m">'+x.prodotti.map(esc).join(" · ")+'</p>':'')+'</div>';}).join("")||'<p>Ancora nessuno.</p>';};
  },function(){});
  db.rpc("fm_ingressi_da_confermare").then(function(r){if(!r||r.error){box.innerHTML="";return;}var l=r.data||[];if(!l.length){box.innerHTML="";return;}
    box.innerHTML='<p class="m">Cassette 2027</p>'+l.map(function(x,i){
      return '<div class="tm-ric pd-c">'+(x.foto?'<img src="'+esc(x.foto)+'" alt="" loading="lazy">':'')+'<b>'+esc(x.voce)+'</b>'+
        '<span class="m">'+esc(x.chi||"")+(x.luogo?' · '+esc(x.luogo):'')+(x.il?' · '+esc(assQuando(x.il)):'')+'</span>'+
        (x.dove?'<p class="m">'+esc(x.dove)+'</p>':'')+'<p>'+esc(x.descrizione||"")+'</p><p>'+esc(x.storia||"")+'</p>'+
        (x.lavorazione?'<p>'+esc(x.lavorazione)+'</p>':'')+(x.abilitazione?'<p class="m">'+esc(x.abilitazione)+'</p>':'')+
        '<div class="pd-due"><button type="button" class="tc-btn" data-in-ok="'+i+'">Conferma</button><button type="button" class="tc-btn sec" data-in-no="'+i+'">Da correggere</button></div>'+
        '<div data-in-box="'+i+'"></div><p class="tc-nota" data-in-es="'+i+'" aria-live="polite"></p></div>';}).join("");
    box.querySelectorAll("[data-in-ok]").forEach(function(b){b.onclick=function(){var i=b.getAttribute("data-in-ok"),es=box.querySelector('[data-in-es="'+i+'"]');
      b.disabled=true;es.textContent="Un momento…";
      db.rpc("fm_ingresso_conferma",{p_id:l[i].id,p_ok:true,p_nota:null}).then(function(x){b.disabled=false;
        if(x&&x.error){es.textContent=errore(x.error);return;}if(x.data!=="ok"){es.textContent=x.data;return;}ingressiDaConfermare();contaProposte();},
        function(){b.disabled=false;es.textContent="Riprova tra poco.";});};});
    box.querySelectorAll("[data-in-no]").forEach(function(b){b.onclick=function(){var i=b.getAttribute("data-in-no"),c=box.querySelector('[data-in-box="'+i+'"]');
      c.innerHTML='<textarea class="pd-t" maxlength="1000" aria-label="Cosa va corretto"></textarea><button type="button" class="tc-btn">Invia</button>';
      var t=c.querySelector("textarea"),bi=c.querySelector("button"),es=box.querySelector('[data-in-es="'+i+'"]');t.focus();
      bi.onclick=function(){bi.disabled=true;db.rpc("fm_ingresso_conferma",{p_id:l[i].id,p_ok:false,p_nota:t.value}).then(function(x){bi.disabled=false;
        if(x&&x.error){es.textContent=errore(x.error);return;}if(x.data!=="ok"){es.textContent=x.data;return;}ingressiDaConfermare();contaProposte();},
        function(){bi.disabled=false;es.textContent="Riprova tra poco.";});};};});
  },function(){box.innerHTML="";});
}
