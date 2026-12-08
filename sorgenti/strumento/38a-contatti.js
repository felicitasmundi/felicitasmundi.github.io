/* CONTATTI · 8/12/2026 (SQL 370). Gab 8:48 «io potessi registrare contatti, mail, associarli a degli argomenti» · 9:55 «I contatti sono personali»
   · 9:15 da karma yoga in su · 10:16 «Ok va bene» alla riga chiusa per l'ospite. Riga in Abitare: Nome, Mail, Argomenti (le sei porte), Salva;
   «Cerca un contatto» al posto dell'elenco (mai elenchi aperti). Ognuno vede solo i suoi: lo garantisce la regola della tabella.
   La rubrica c'era già (tabella contatti, proprietario_id, creato_il): SQL 370 aggiunge mail, argomenti e la soglia del karma yoga. */
var CT_PORTE=[["coscienza","Coscienza"],["educazione","Educazione"],["alimentazione","Alimentazione"],["salute","Salute"],["conoscenza","Conoscenza"],["edizione","Edizione"]];
function ctNomePorta(k){var x=CT_PORTE.filter(function(p){return p[0]===k;})[0];return x?x[1]:k;}
function abContatti(){
  var box=$("#ab-ct");if(!box||!io.id||!db)return;
  db.rpc("fm_karma_mio").then(function(r){return r&&!r.error&&r.data==="puoi";},function(){return false;}).then(function(puoi){
    if(!$("#ab-ct")||vista!=="obiettivi")return;
    if(!puoi){
      box.innerHTML='<details class="st-r ab-p ct-chiusa"><summary><b>🔒 Contatti</b><span aria-hidden="true">›</span></summary><div class="st-in">'+
        '<p class="ct-t">Si apre col Karma Yoga.</p><div class="fine"><button type="button" class="mini oro" id="ct-karma">Karma Yoga ›</button></div></div></details>';
      $("#ct-karma").onclick=function(){if(typeof comeFunzionaPrat==="function")comeFunzionaPrat();};
      return;
    }
    box.innerHTML='<details class="st-r ab-p" id="ab-ct-r"><summary><b>Contatti</b><span aria-hidden="true">›</span></summary><div class="st-in ct">'+
      '<label class="ct-l" for="ct-nome">Nome</label><input id="ct-nome" maxlength="120" autocomplete="off">'+
      '<label class="ct-l" for="ct-mail">Mail</label><input id="ct-mail" type="email" inputmode="email" maxlength="200" autocomplete="off">'+
      '<p class="ct-l">Argomenti</p><div class="ct-chips">'+CT_PORTE.map(function(p){return '<button type="button" class="ct-chip" aria-pressed="false" data-ct="'+p[0]+'">'+p[1]+'</button>';}).join("")+'</div>'+
      '<div class="fine"><button type="button" class="mini oro ct-big" id="ct-salva">Salva</button></div><p class="ct-esito" id="ct-esito" aria-live="polite"></p>'+
      '<hr class="ct-sep"><label class="ct-l" for="ct-cerca">Cerca un contatto</label><input id="ct-cerca" type="search" maxlength="80" autocomplete="off">'+
      '<div id="ct-ris"></div></div></details>';
    box.querySelectorAll("[data-ct]").forEach(function(b){b.onclick=function(){b.setAttribute("aria-pressed",b.getAttribute("aria-pressed")==="true"?"false":"true");};});
    $("#ct-salva").onclick=function(){
      var n=$("#ct-nome").value.trim(),m=$("#ct-mail").value.trim(),e=$("#ct-esito"),b=this;
      var ar=[].map.call(box.querySelectorAll('[data-ct][aria-pressed="true"]'),function(x){return x.getAttribute("data-ct");});
      if(!n){e.textContent="Scrivi il nome.";return;}
      if(m&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)){e.textContent="La mail non sembra giusta.";return;}
      b.disabled=true;e.textContent="";
      db.from("contatti").insert({proprietario_id:io.id,nome:n,mail:m||null,argomenti:ar}).then(function(r){b.disabled=false;
        if(r&&r.error){e.textContent=r.error.code==="23505"?"C'è già un contatto con questo nome.":"Non è salvato. Si può riprovare.";return;}
        e.textContent="Salvato.";$("#ct-nome").value="";$("#ct-mail").value="";
        box.querySelectorAll("[data-ct]").forEach(function(x){x.setAttribute("aria-pressed","false");});},
        function(){b.disabled=false;e.textContent="Non è salvato. Si può riprovare.";});
    };
    var tim=null;
    $("#ct-cerca").oninput=function(){var q=this.value.trim();clearTimeout(tim);tim=setTimeout(function(){ctCerca(q);},300);};
  });
}
function ctCerca(q){
  var w=$("#ct-ris");if(!w)return;
  if(q.length<2){w.innerHTML="";return;}
  var ql=q.toLowerCase(),porta=CT_PORTE.filter(function(p){return p[1].toLowerCase()===ql||p[0]===ql;})[0];
  var s=q.replace(/[%_,()\\*]/g," ").trim();
  var rq=db.from("contatti").select("id,nome,mail,argomenti,creato_il").order("creato_il",{ascending:false}).limit(20);
  rq=porta?rq.contains("argomenti",[porta[0]]):rq.or("nome.ilike.*"+s+"*,mail.ilike.*"+s+"*");
  rq.then(function(r){if(!$("#ct-ris"))return;var l=(r&&!r.error&&r.data)||[];
    w.innerHTML=l.length?l.map(function(x){
      return '<div class="ct-ris"><b>'+esc(x.nome)+'</b>'+(x.mail?' · <a href="mailto:'+esc(x.mail)+'">'+esc(x.mail)+'</a>':'')+
        '<small>'+esc((x.argomenti||[]).map(ctNomePorta).join(" · "))+((x.argomenti||[]).length?' · ':'')+esc(new Date(x.creato_il).toLocaleDateString("it-IT",{day:"numeric",month:"long"}))+'</small></div>';}).join("")
      :'<p class="ct-t">Nessun contatto trovato.</p>';},function(){w.innerHTML='<p class="ct-t">Non si è aperto. Si può riprovare.</p>';});
}
document.head.insertAdjacentHTML("beforeend","<style>.ct-l{display:block;font-size:18px;color:#F5F0E6;margin:10px 0 6px}.ct input{width:100%;box-sizing:border-box;background:#0a1430;color:#F5F0E6;border:1px solid rgba(212,175,106,.4);border-radius:12px;padding:12px;font:400 18px 'DM Sans',system-ui,sans-serif;flex:none}.ct-chips{display:flex;flex-wrap:wrap;gap:8px}.ct-chip{font:500 17px 'DM Sans',sans-serif;border:1px solid rgba(212,175,106,.5);background:#0a1430;color:#F5F0E6;border-radius:99px;padding:8px 14px;cursor:pointer}.ct-chip[aria-pressed=true]{background:#D4AF6A;color:#0a1430;border-color:#D4AF6A}.ct-big{font-size:18px!important;padding:10px 24px!important;margin-top:12px;background:#D4AF6A!important;color:#0a1430!important;border-color:#D4AF6A!important}.ct-esito,.ct-t{font-size:18px;color:#D4AF6A;margin:10px 0 0}.ct-sep{border:0;border-top:1px solid rgba(212,175,106,.25);margin:18px 0 4px}.ct-ris{background:#0a1430;border:1px solid rgba(212,175,106,.3);border-radius:12px;padding:12px;margin-top:10px;font-size:18px;color:#F5F0E6;overflow-wrap:anywhere}.ct-ris a{color:#D4AF6A}.ct-ris small{display:block;color:#A8A49B;font-size:16px;margin-top:2px}#ab-ct .st-r{margin-top:10px}</style>");
