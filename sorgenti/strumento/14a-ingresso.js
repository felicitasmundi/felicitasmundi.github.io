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
    box.innerHTML=l.map(function(x,i){return '<div class="tm-ric pd-c"><b>'+esc(x.nome_voce)+(x.titolo?' · '+esc(x.titolo):'')+'</b><span class="m">'+esc(st[x.stato]||x.stato)+'</span>'+
      (x.nota?'<p class="pd-nota">'+esc(x.nota)+'</p>':'')+'<button type="button" class="tc-btn sec" data-in-m="'+i+'">Correggi</button>'+'</div>';}).join("");
    box.querySelectorAll("[data-in-m]").forEach(function(b){b.onclick=function(){chiudi();formIngresso(l[b.getAttribute("data-in-m")]);};});
  },function(){});
}
function formIngresso(p){
  p=p||{};var v=p.voce,f=document.createElement("div");f.id="tc-foglio";document.body.appendChild(f);
  /* 8/12 Gab: più cose per voce, «tutta una serie di foto», «anche inserire degli audio» (SQL 371) */
  var fotoL=String(p.foto||"").split(/\s+/).filter(Boolean).map(function(u){return {url:u};}),audio=p.audio?{url:p.audio}:null;function chiudi(){f.remove();}
  var campo=function(id,et,val){return '<label for="'+id+'">'+et+'</label><textarea class="pd-t" id="'+id+'" maxlength="4000">'+esc(val||"")+'</textarea>';};
  f.innerHTML='<div class="tc-velo" data-chiudi-f></div><div class="tc-foglio" role="dialog" aria-modal="true"><div class="tc-presa"></div>'+
    '<p class="m">Cassette 2027</p><h2>'+esc(inNomeVoce(v))+'</h2>'+(p.nota?'<p class="pd-nota">'+esc(p.nota)+'</p>':'')+
    '<label for="in-tit">Nome</label><input type="text" id="in-tit" maxlength="200" value="'+esc(p.titolo||"")+'">'+
    (p.id?'':'<div class="pd-due"><button type="button" class="tc-btn sec" id="in-pdf-b">Carica un PDF</button><button type="button" class="tc-btn sec" id="in-txt-b">Incolla il testo</button></div>'+
      '<input type="file" id="in-pdf" accept="application/pdf" hidden><div id="in-txt-box"></div><p class="tc-nota" id="in-ai" aria-live="polite"></p>')+
    '<label>Foto</label>'+(v==="produttore"?'<p style="margin:-2px 0 10px;font-size:18px;color:rgba(245,240,230,.8)">Fotografie dei prodotti unicamente naturali</p>':'')+'<div id="in-foto-l" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:8px"></div><div class="pd-foto" id="in-foto">+ Aggiungi foto</div><input type="file" id="in-file" accept="image/*" multiple hidden>'+
    '<label>Audio</label><div id="in-audio-l"></div><div class="pd-foto" id="in-audio">+ Aggiungi un audio</div><input type="file" id="in-audio-f" accept="audio/*" hidden>'+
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
  function disegnaFoto(){var l=$("#in-foto-l");if(!l)return;
    l.innerHTML=fotoL.map(function(x,i){return '<div style="position:relative"><img src="'+esc(x.url||URL.createObjectURL(x.blob))+'" alt="" style="display:block;width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px">'+
      '<button type="button" data-in-via="'+i+'" aria-label="Togli" style="position:absolute;top:4px;right:4px;width:32px;height:32px;border-radius:16px;border:0;background:rgba(10,20,48,.8);color:#F5F0E6;font-size:18px;cursor:pointer">×</button></div>';}).join("");
    l.querySelectorAll("[data-in-via]").forEach(function(b){b.onclick=function(){fotoL.splice(+b.getAttribute("data-in-via"),1);disegnaFoto();};});
    $("#in-foto").style.display=fotoL.length>=6?"none":"";}
  disegnaFoto();
  $("#in-foto").onclick=function(){$("#in-file").click();};
  $("#in-file").onchange=function(){var xs=[].slice.call(this.files||[]).slice(0,6-fotoL.length);this.value="";
    xs.reduce(function(pr,x){return pr.then(function(){return riduciFoto(x).then(function(b){fotoL.push({blob:b});});});},Promise.resolve()).then(disegnaFoto);};
  function disegnaAudio(){var l=$("#in-audio-l");if(!l)return;
    l.innerHTML=audio?'<audio controls preload="none" src="'+esc(audio.url||URL.createObjectURL(audio.file))+'" style="width:100%"></audio><button type="button" class="tc-btn sec" id="in-audio-via">Togli</button>':'';
    if(audio)$("#in-audio-via").onclick=function(){audio=null;disegnaAudio();};
    $("#in-audio").style.display=audio?"none":"";}
  disegnaAudio();
  $("#in-audio").onclick=function(){$("#in-audio-f").click();};
  $("#in-audio-f").onchange=function(){var x=this.files&&this.files[0];this.value="";if(!x)return;
    if(x.size>20*1024*1024){$("#in-esito").textContent="L'audio è troppo grande (massimo 20 MB).";return;}
    audio={file:x};disegnaAudio();};
  var val=function(id){var e=$("#"+id);return e?e.value:"";};
  $("#in-invia").onclick=function(){var b=this,e=$("#in-esito"),fotoPersa=false;b.disabled=true;e.textContent="Un momento…";
    var nome=function(est){return io.id+"/"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+"."+est;};
    /* 3/12: se una foto non si carica, l'iscrizione parte lo stesso senza quella foto (la foto non deve bloccare) */
    var su=Promise.all(fotoL.map(function(x){if(x.url)return Promise.resolve(x);
      return db.storage.from("vetrina").upload("ingressi/"+nome("jpg"),x.blob,{contentType:x.blob.type||"image/jpeg",upsert:false}).then(function(u){
        if(u&&u.error){fotoPersa=true;return null;}x.url=db.storage.from("vetrina").getPublicUrl(u.data.path).data.publicUrl;delete x.blob;return x;},function(){fotoPersa=true;return null;});}));
    var est=function(x){var e=String(x.name||"").split(".").pop().toLowerCase().replace(/[^a-z0-9]/g,"");return e&&e.length<=4?e:"m4a";};
    var sa=audio&&audio.file?db.storage.from("pubblico").upload(io.id+"/ingressi-"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+"."+est(audio.file),audio.file,{contentType:audio.file.type||"audio/mpeg",upsert:false}).then(function(u){
        if(u&&u.error){fotoPersa=true;return null;}audio={url:db.storage.from("pubblico").getPublicUrl(u.data.path).data.publicUrl};return audio.url;},function(){fotoPersa=true;return null;}):Promise.resolve(audio&&audio.url||null);
    Promise.all([su,sa]).then(function(x){fotoL=x[0].filter(Boolean);
      return db.rpc("fm_ingresso_invia",{p:{id:p.id||null,voce:v,titolo:val("in-tit"),descrizione:val("in-desc"),storia:val("in-storia"),lavorazione:val("in-lav"),
        dove:val("in-dove"),abilitazione:val("in-abil"),foto:fotoL.map(function(q){return q.url;}).join(" "),audio:x[1],consenso:$("#in-cons").checked}});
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
  /* 27/12/2026: gli ingressi da confermare sullo stampo unico della tabella (38n): una riga per ingresso, il resto dentro la riga aperta */
  db.rpc("fm_ingressi_da_confermare").then(function(r){if(!r||r.error){box.innerHTML="";return;}var l=r.data||[];if(!l.length){box.innerHTML="";return;}
    var st=ingressiDaConfermare.st=ingressiDaConfermare.st||{aperta:null,chiuso:false,no:null};
    var dentro=function(x){
      return '<div class="tp-tel"><p><span>Luogo</span>'+(x.luogo?esc(x.luogo):'<span class="tp-v">—</span>')+'</p><p><span>Quando</span>'+(x.il?esc(assQuando(x.il)):'<span class="tp-v">—</span>')+'</p></div>'+
        (x.foto?'<img class="in-ft" src="'+esc(x.foto)+'" alt="" loading="lazy">':'')+(x.dove?'<p class="tp-sp"><span>Dove</span>'+esc(x.dove)+'</p>':'')+
        [x.descrizione,x.storia,x.lavorazione].filter(Boolean).map(function(t){return '<p class="ar-desc">'+esc(t)+'</p>';}).join("")+
        (x.abilitazione?'<p class="tp-sp"><span>Abilitazione</span>'+esc(x.abilitazione)+'</p>':'')+
        (x.audio&&/^https:/.test(x.audio)?'<audio controls preload="none" src="'+esc(x.audio)+'" style="width:100%"></audio>':'')+
        '<div class="tp-az"><button type="button" class="tp-b" id="in-ok">Conferma</button><button type="button" class="tp-b sec" id="in-no" aria-expanded="'+(st.no===x.id)+'">Da correggere</button></div>'+
        (st.no===x.id?'<div class="tp-conf"><textarea id="in-nota" maxlength="1000" aria-label="Cosa va corretto">'+esc(tbBozza("in-"+x.id))+'</textarea><button type="button" class="tp-b" id="in-invia">Invia</button></div>':'')+
        '<p class="tp-es" id="in-es" aria-live="polite"></p>';};
    var disegna=function(){
      tbDisegna(box,{colonne:[{t:"Ingresso",v:function(x){return '<div class="ar-tx"><span class="ar-n">'+esc(x.voce||"")+'</span><span class="ar-fr">'+esc(x.chi||"")+'</span></div>';}},
          {t:"Luogo",x:1,v:function(x){return x.luogo?esc(x.luogo):'<span class="tp-v">—</span>';}},{t:"Quando",x:1,v:function(x){return x.il?esc(assQuando(x.il)):'<span class="tp-v">—</span>';}}],
        gruppi:[{k:"c",nome:"Cassette 2027",righe:l}],chiave:function(x){return String(x.id);},aperta:st.aperta,
        gruppoAperto:function(){return !st.chiuso;},dentro:dentro,
        suGruppo:function(){st.chiuso=!st.chiuso;disegna();},suRiga:function(k){st.aperta=st.aperta===k?null:k;st.no=null;disegna();}});
      var x=l.filter(function(q){return String(q.id)===st.aperta;})[0],es=$("#in-es");if(!x||!$("#in-ok"))return;
      var manda=function(b,ok,nota){b.disabled=true;es.textContent="Un momento…";
        db.rpc("fm_ingresso_conferma",{p_id:x.id,p_ok:ok,p_nota:nota}).then(function(q){b.disabled=false;
          if(q&&q.error){es.textContent=errore(q.error);return;}if(q.data!=="ok"){es.textContent=q.data;return;}
          tbBozza("in-"+x.id,null);st.aperta=null;st.no=null;ingressiDaConfermare();contaProposte();},
          function(){b.disabled=false;es.textContent=(navigator.onLine===false?"Sei senza rete. ":"")+"Riprova tra poco.";});};
      $("#in-ok").onclick=function(){manda(this,true,null);};
      $("#in-no").onclick=function(){st.no=st.no===x.id?null:x.id;disegna();var t=$("#in-nota");if(t)t.focus();};
      var t=$("#in-nota");if(t){t.oninput=function(){tbBozza("in-"+x.id,t.value);};$("#in-invia").onclick=function(){manda(this,false,t.value);};}};
    disegna();
  },function(){box.innerHTML="";});
}
