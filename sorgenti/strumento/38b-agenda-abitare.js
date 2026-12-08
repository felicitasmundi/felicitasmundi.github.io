/* AGENDA DI ABITARE E CALENDARIO DEGLI OPERATORI · 8/12/2026 (SQL 372).
   Gab 8/12: «il calendario deve essere operativo per tutti gli operatori e team» · «l agenda pubblica su abitare deve essere visibile anche
   agli ospiti.. e deve avere piu livelli di visibilit» · le ore libere le apre chi ha un ruolo («esatto») · stile: «molto piu bella l agenda cosi».
   6/12: seduta 80 € l'ora uguale per tutti, 25% a FelicitasMundi; 8/12 13:39 «ok per ora impostiamo pagamento mensile».
   In cima ad Abitare, per tutti (anche l'ospite): la settimana coi giorni e le attività del proprio livello (fm_agenda_abitare).
   «Prenota una seduta»: operatori con orari aperti → giorno → orario libero → prenota (serve l'accesso). Chi ha un ruolo: «Orari liberi».
   Prenotazioni: le mie e, per chi opera, quelle ricevute. Il pagamento parte quando c'è il link Stripe (AGX_STRIPE). */
var AGX_STRIPE="";
var AGX_COL={incontro:"#8DBF5E",lezione:"#B08AE0",evento:"#C9A15A",diretta:"#E07A55"};
var AGX_LIV={ospite:"Per tutti",karma_yoga:"Karma yoga",ruolo:"Ruolo",nucleo:"Nucleo",team:"Team"};
var AGX_G=["Lun","Mar","Mer","Gio","Ven","Sab","Dom"],AGX_GL=["Lunedì","Martedì","Mercoledì","Giovedì","Venerdì","Sabato","Domenica"];
var agx={lun:null,g:0,dati:[],op:null,gs:null,lib:[]};
function agxD(d){return d.toLocaleDateString("sv-SE",{timeZone:"Europe/Rome"});}
function agxOra(t){return new Date(t).toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit",timeZone:"Europe/Rome"});}
function agxLunedi(){var o=new Date(agxD(new Date())+"T12:00");o.setDate(o.getDate()-((o.getDay()+6)%7));return o;}
function abAgenda(){
  var c=$("#corpo");if(!c||vista!=="obiettivi")return;
  var box=$("#ab-ag");if(!box){box=document.createElement("div");box.id="ab-ag";var h=c.querySelector(":scope > h3");if(h&&h.nextSibling)c.insertBefore(box,h.nextSibling);else c.insertBefore(box,c.firstChild);}
  if(!agx.lun){agx.lun=agxLunedi();agx.g=(new Date(agxD(new Date())+"T12:00").getDay()+6)%7;}
  box.innerHTML='<section class="agx" aria-label="Agenda della settimana"><div class="agx-h"><button type="button" class="agx-t" id="agx-pr" aria-label="Settimana prima">‹</button>'+
    '<b id="agx-tit"></b><button type="button" class="agx-t" id="agx-nx" aria-label="Settimana dopo">›</button></div>'+
    '<div class="agx-gi" id="agx-gi"></div><div class="agx-l" id="agx-l"><p class="agx-n">Un momento…</p></div>'+
    '<div class="agx-az"><button type="button" class="agx-b oro" id="agx-pren">Prenota una seduta</button>'+
    (io.id?'<button type="button" class="agx-b" id="agx-mie">Prenotazioni</button>':'')+
    (io.id&&(io.nucleo||(io.ruoli&&io.ruoli.length))?'<button type="button" class="agx-b" id="agx-ore">Orari liberi</button>':'')+'</div>'+
    '<div id="agx-pan"></div></section>';
  $("#agx-pr").onclick=function(){agx.lun.setDate(agx.lun.getDate()-7);agx.g=0;agxCarica();};
  $("#agx-nx").onclick=function(){agx.lun.setDate(agx.lun.getDate()+7);agx.g=0;agxCarica();};
  $("#agx-pren").onclick=agxOperatori;
  if($("#agx-mie"))$("#agx-mie").onclick=agxPrenotazioni;
  if($("#agx-ore"))$("#agx-ore").onclick=agxOrari;
  agxCarica();
}
function agxCarica(){
  var dom=new Date(agx.lun);dom.setDate(dom.getDate()+6);var gm={day:"numeric",month:"long"};
  $("#agx-tit").textContent=agx.lun.toLocaleDateString("it-IT",{day:"numeric"})+" – "+dom.toLocaleDateString("it-IT",gm);
  if(!db){agxDisegna();return;}
  db.rpc("fm_agenda_abitare",{p_dal:agxD(agx.lun),p_giorni:7}).then(function(r){agx.dati=(r&&!r.error&&r.data)||[];agxDisegna();},function(){agx.dati=[];agxDisegna();});
}
function agxDisegna(){
  var gi=$("#agx-gi"),l=$("#agx-l");if(!gi||!l)return;var oggi=agxD(new Date()),h="";
  for(var i=0;i<7;i++){var d=new Date(agx.lun);d.setDate(d.getDate()+i);var ds=agxD(d);
    var pt=agx.dati.filter(function(x){return x.giorno===ds;}).slice(0,3).map(function(x){return '<span style="--k:'+(AGX_COL[x.fonte]||"#D4AF6A")+'"></span>';}).join("");
    h+='<button type="button" data-g="'+i+'" aria-pressed="'+(i===agx.g)+'"'+(ds===oggi?' class="oggi"':'')+'>'+AGX_G[i]+'<b>'+d.getDate()+'</b><i>'+pt+'</i></button>';}
  gi.innerHTML=h;
  gi.querySelectorAll("[data-g]").forEach(function(b){b.onclick=function(){agx.g=+b.getAttribute("data-g");agxDisegna();};});
  var d0=new Date(agx.lun);d0.setDate(d0.getDate()+agx.g);var ds0=agxD(d0);
  var q=agx.dati.filter(function(x){return x.giorno===ds0;});
  l.innerHTML='<p class="agx-gt">'+AGX_GL[agx.g]+' '+d0.getDate()+'</p>'+(q.length?q.map(function(x,n){
    var lk=x.fonte==="diretta"?"diretta-bozza.html?puntata="+encodeURIComponent(x.id):(x.link&&/^https:/.test(x.link)?x.link:"");
    return '<div class="agx-ev" style="--k:'+(AGX_COL[x.fonte]||"#D4AF6A")+';--n:'+n+'"><time>'+esc(x.inizio_il?agxOra(x.inizio_il):"")+'</time><div><b>'+esc(x.titolo||"")+'</b>'+
      '<small>'+esc([x.luogo,AGX_LIV[x.livello]||""].filter(Boolean).join(" · "))+'</small>'+
      (lk?'<a href="'+esc(lk)+'"'+(/^https:/.test(lk)?' target="_blank" rel="noopener noreferrer"':'')+'>'+(x.fonte==="diretta"?"Entra ›":"Apri ›")+'</a>':'')+'</div></div>';}).join("")
    :'<p class="agx-n">Giornata libera.</p>');
}
function agxPan(tit,dentro){var p=$("#agx-pan");if(!p)return null;p.innerHTML='<div class="agx-p"><div class="agx-ph"><b>'+tit+'</b><button type="button" class="agx-t" id="agx-x" aria-label="Chiudi">✕</button></div>'+dentro+'</div>';
  $("#agx-x").onclick=function(){p.innerHTML="";};p.scrollIntoView({behavior:"smooth",block:"nearest"});return p;}
function agxOperatori(){
  var p=agxPan("Prenota una seduta",'<p class="agx-n">Un momento…</p><div id="agx-ops"></div><div id="agx-cal"></div>');if(!p||!db)return;
  db.rpc("fm_operatori_prenotabili").then(function(r){var l=(r&&!r.error&&r.data)||[],w=$("#agx-ops");if(!w)return;p.querySelector(".agx-n").remove();
    w.innerHTML=l.length?'<div class="agx-ops">'+l.map(function(o,i){var s=(o.servizi||[]).join(" · ")||"Seduta";
      return '<button type="button" class="agx-op" data-op="'+esc(o.operatore_id)+'"><span class="agx-av">'+esc((o.nome||s).charAt(0).toUpperCase())+'</span><span><b>'+esc(io.id&&o.nome?o.nome:s)+'</b><small>'+esc(io.id&&o.nome?s:"Un'ora · 80 €")+'</small></span></button>';}).join("")+'</div>'
      :'<p class="agx-n">Per ora nessun operatore ha aperto i suoi orari.</p>';
    w.querySelectorAll("[data-op]").forEach(function(b){b.onclick=function(){w.querySelectorAll("[data-op]").forEach(function(x){x.setAttribute("aria-pressed",x===b);});agx.op=b.getAttribute("data-op");agxMese();};});
  },function(){var w=$("#agx-ops");if(w)w.innerHTML='<p class="agx-n">Non si è aperto. Si può riprovare.</p>';});
}
function agxMese(){
  var w=$("#agx-cal");if(!w)return;w.innerHTML='<p class="agx-n">Un momento…</p>';
  db.rpc("fm_orari_liberi",{p_operatore:agx.op,p_dal:agxD(new Date()),p_giorni:35}).then(function(r){agx.lib=(r&&!r.error&&r.data)||[];
    var gg={};agx.lib.forEach(function(x){gg[x.giorno]=1;});var oggi=new Date(agxD(new Date())+"T12:00"),pr=null,h='<div class="agx-mese">'+AGX_G.map(function(g){return '<em>'+g.charAt(0)+'</em>';}).join("");
    var s=new Date(oggi);s.setDate(s.getDate()-((s.getDay()+6)%7));
    for(var i=0;i<35;i++){var d=new Date(s);d.setDate(s.getDate()+i);var ds=agxD(d),ok=!!gg[ds];if(ok&&!pr)pr=ds;
      h+='<button type="button" data-d="'+ds+'"'+(ok?' class="lib"':' disabled')+' aria-pressed="false" aria-label="'+esc(d.toLocaleDateString("it-IT",{weekday:"long",day:"numeric",month:"long"}))+'">'+d.getDate()+'</button>';}
    w.innerHTML=agx.lib.length?h+'</div><div class="agx-slot" id="agx-slot"></div><div class="agx-paga"><b>80 €</b><button type="button" class="agx-b oro" id="agx-ok" disabled>'+(AGX_STRIPE?"Prenota e paga":"Prenota")+'</button></div><p class="agx-n" id="agx-es" aria-live="polite"></p>'
      :'<p class="agx-n">Nessun orario libero nelle prossime settimane.</p>';
    w.querySelectorAll(".agx-mese [data-d]").forEach(function(b){b.onclick=function(){agxGiornoSc(b.getAttribute("data-d"));};});
    if(pr)agxGiornoSc(pr);
    if($("#agx-ok"))$("#agx-ok").onclick=agxPrenota;
  },function(){w.innerHTML='<p class="agx-n">Non si è aperto. Si può riprovare.</p>';});
}
function agxGiornoSc(ds){agx.gs=null;var w=$("#agx-cal");if(!w)return;
  w.querySelectorAll(".agx-mese [data-d]").forEach(function(b){b.setAttribute("aria-pressed",b.getAttribute("data-d")===ds);});
  var s=$("#agx-slot");s.innerHTML=agx.lib.filter(function(x){return x.giorno===ds;}).map(function(x){return '<button type="button" data-t="'+esc(x.inizio_il)+'" aria-pressed="false">'+esc(agxOra(x.inizio_il))+'</button>';}).join("");
  s.querySelectorAll("[data-t]").forEach(function(b){b.onclick=function(){s.querySelectorAll("[data-t]").forEach(function(x){x.setAttribute("aria-pressed",x===b);});agx.gs=b.getAttribute("data-t");$("#agx-ok").disabled=false;};});
  $("#agx-ok").disabled=true;}
function agxPrenota(){
  if(!io.id){location.href="accesso.html?torna="+encodeURIComponent("strumento.html?v=obiettivi");return;}
  var b=$("#agx-ok"),e=$("#agx-es");if(!agx.gs)return;b.disabled=true;e.textContent="";
  db.rpc("fm_servizio_prenota",{p_operatore:agx.op,p_inizio:agx.gs}).then(function(r){
    if(r&&r.error){b.disabled=false;e.textContent=/libero/.test(r.error.message||"")?"Questo orario è appena stato preso. Scegline un altro.":"Non è andata. Si può riprovare.";return;}
    if(AGX_STRIPE){location.href=AGX_STRIPE+"?client_reference_id="+encodeURIComponent(r.data);return;}
    e.textContent="Prenotata. La trovi in «Prenotazioni».";agxCarica();setTimeout(agxMese,600);
  },function(){b.disabled=false;e.textContent="Non è andata. Si può riprovare.";});
}
function agxPrenotazioni(){
  var p=agxPan("Prenotazioni",'<div id="agx-pm"><p class="agx-n">Un momento…</p></div><div id="agx-pr2"></div>');if(!p)return;
  var st={da_pagare:"Da pagare",pagata:"Pagata",annullata:"Annullata"};
  function riga(x,chi){var fut=new Date(x.inizio_il)>new Date();return '<div class="agx-r"><div><b>'+esc(new Date(x.inizio_il).toLocaleDateString("it-IT",{weekday:"long",day:"numeric",month:"long",timeZone:"Europe/Rome"}))+' · '+esc(agxOra(x.inizio_il))+'</b><small>'+esc([chi,x.servizio].filter(Boolean).join(" · "))+'</small></div><span class="agx-st">'+esc(st[x.stato]||x.stato)+'</span>'+
    (fut&&x.stato!=="annullata"?'<button type="button" class="agx-b" data-ann="'+esc(x.id)+'">Annulla</button>':'')+'</div>';}
  Promise.all([db.rpc("fm_prenotazioni_mie"),db.rpc("fm_prenotazioni_ricevute")]).then(function(v){
    var m=(v[0]&&!v[0].error&&v[0].data)||[],ric=(v[1]&&!v[1].error&&v[1].data)||[];
    $("#agx-pm").innerHTML=m.length?m.map(function(x){return riga(x,x.operatore);}).join(""):'<p class="agx-n">Nessuna seduta prenotata.</p>';
    $("#agx-pr2").innerHTML=ric.length?'<p class="agx-gt">Ricevute</p>'+ric.map(function(x){return riga(x,x.chi);}).join(""):"";
    p.querySelectorAll("[data-ann]").forEach(function(b){b.onclick=function(){b.disabled=true;db.rpc("fm_servizio_annulla",{p_prenotazione:b.getAttribute("data-ann")}).then(function(){agxPrenotazioni();agxCarica();});};});
  },function(){$("#agx-pm").innerHTML='<p class="agx-n">Non si è aperto. Si può riprovare.</p>';});
}
function agxOrari(){
  var p=agxPan("Orari liberi",'<p class="agx-n">Segna quando sei disponibile ogni settimana: chi prenota vede solo questi orari.</p><div id="agx-om"></div>'+
    '<div class="agx-f"><label for="agx-gg">Giorno</label><select id="agx-gg">'+AGX_GL.map(function(g,i){return '<option value="'+(i+1)+'">'+g+'</option>';}).join("")+'</select>'+
    '<label for="agx-da">Dalle</label><input id="agx-da" type="time" value="10:00" step="1800"><label for="agx-a">Alle</label><input id="agx-a" type="time" value="13:00" step="1800">'+
    '<label for="agx-du">Ogni seduta</label><select id="agx-du"><option value="60">Un\'ora</option><option value="90">Un\'ora e mezza</option><option value="45">45 minuti</option><option value="30">30 minuti</option></select></div>'+
    '<div class="agx-paga"><span></span><button type="button" class="agx-b oro" id="agx-osv">Aggiungi</button></div><p class="agx-n" id="agx-oe" aria-live="polite"></p>');if(!p)return;
  function lista(){db.rpc("fm_orari_miei").then(function(r){var l=(r&&!r.error&&r.data)||[],w=$("#agx-om");if(!w)return;
    w.innerHTML=l.length?l.map(function(x){return '<div class="agx-r"><div><b>'+AGX_GL[x.giorno_settimana-1]+'</b><small>'+esc(String(x.dalle).slice(0,5))+' – '+esc(String(x.alle).slice(0,5))+' · sedute da '+x.durata_min+' minuti</small></div><button type="button" class="agx-b" data-tog="'+esc(x.id)+'">Togli</button></div>';}).join(""):'';
    w.querySelectorAll("[data-tog]").forEach(function(b){b.onclick=function(){b.disabled=true;db.rpc("fm_orari_togli",{p_orario:b.getAttribute("data-tog")}).then(lista);};});});}
  $("#agx-osv").onclick=function(){var e=$("#agx-oe"),da=$("#agx-da").value,a=$("#agx-a").value;
    if(!da||!a||a<=da){e.textContent="L'ora di fine va dopo quella d'inizio.";return;}
    this.disabled=true;var b=this;
    db.rpc("fm_orari_salva",{p_giorno:+$("#agx-gg").value,p_dalle:da,p_alle:a,p_durata:+$("#agx-du").value}).then(function(r){b.disabled=false;
      e.textContent=r&&r.error?"Non è salvato. Si può riprovare.":"Aggiunto.";lista();},function(){b.disabled=false;e.textContent="Non è salvato. Si può riprovare.";});};
  lista();
}
document.head.insertAdjacentHTML("beforeend","<style>"+
".agx{position:relative;margin:14px 0 18px;padding:16px;border-radius:24px;background:linear-gradient(160deg,rgba(255,255,255,.09),rgba(255,255,255,.04)),radial-gradient(120% 80% at 90% -20%,rgba(176,138,224,.28),transparent 60%),#121c48;border:1px solid rgba(255,255,255,.13);box-shadow:0 22px 44px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.08);color:#F5F0E6;overflow:hidden;font-family:'DM Sans',system-ui,sans-serif}"+
".agx::before{content:'';position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(1px 1px at 20px 30px,#fff,transparent),radial-gradient(1px 1px at 120px 80px,rgba(255,255,255,.7),transparent),radial-gradient(1.5px 1.5px at 210px 150px,#f3dca6,transparent);background-size:260px 200px;opacity:.35}"+
".agx>*{position:relative}.agx-h{display:flex;align-items:center;justify-content:space-between;gap:8px}.agx-h b{font:600 24px/1.1 'Cormorant Garamond',serif;color:#f3dca6}"+
".agx-t{width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.06);color:#F5F0E6;font-size:20px;cursor:pointer;flex:none}"+
".agx-gi{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin:12px 0}"+
".agx-gi button{border:0;background:transparent;border-radius:14px;min-height:62px;padding:6px 0;color:rgba(245,240,230,.7);font:500 12px 'DM Sans',sans-serif;text-transform:uppercase;cursor:pointer}"+
".agx-gi button b{display:block;font:600 24px/1.1 'Cormorant Garamond',serif;color:#F5F0E6;text-transform:none}.agx-gi button.oggi b{color:#f3dca6}"+
".agx-gi button i{display:flex;justify-content:center;gap:2px;height:6px;margin-top:3px}.agx-gi button i span{width:5px;height:5px;border-radius:50%;background:var(--k);box-shadow:0 0 6px var(--k)}"+
".agx-gi button[aria-pressed=true]{background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430;box-shadow:0 0 18px rgba(212,175,106,.5)}.agx-gi button[aria-pressed=true] b{color:#0a1430}"+
".agx-gt{font:600 22px 'Cormorant Garamond',serif;margin:6px 0 8px;color:#F5F0E6}.agx-n{font-size:18px;color:rgba(245,240,230,.75);margin:6px 0}"+
".agx-l{display:flex;flex-direction:column;gap:8px}"+
".agx-ev{display:grid;grid-template-columns:58px minmax(0,1fr);gap:10px;align-items:center;padding:12px;border-radius:16px;background:linear-gradient(160deg,color-mix(in srgb,var(--k) 34%,transparent),color-mix(in srgb,var(--k) 10%,transparent));border:1px solid color-mix(in srgb,var(--k) 50%,transparent);animation:agxS .45s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--n)*50ms)}"+
".agx-ev time{font:600 22px 'Cormorant Garamond',serif}.agx-ev b{display:block;font-size:18px;line-height:1.25}.agx-ev small{display:block;font-size:16px;color:rgba(245,240,230,.75)}.agx-ev a{color:#f3dca6;font-size:17px}"+
"@keyframes agxS{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}"+
".agx-az{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.agx-b{min-height:46px;padding:0 16px;border-radius:14px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.07);color:#F5F0E6;font:500 17px 'DM Sans',sans-serif;cursor:pointer}"+
".agx-b.oro{border:0;background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430;font-weight:600;box-shadow:0 8px 24px rgba(212,175,106,.3)}.agx-b:disabled{opacity:.4;cursor:default;box-shadow:none}"+
".agx-p{margin-top:14px;padding:14px;border-radius:20px;background:rgba(5,11,31,.45);border:1px solid rgba(255,255,255,.12);display:flex;flex-direction:column;gap:10px}.agx-ph{display:flex;justify-content:space-between;align-items:center}.agx-ph b{font:600 24px 'Cormorant Garamond',serif;color:#f3dca6}"+
".agx-ops{display:flex;flex-direction:column;gap:8px}.agx-op{display:flex;gap:12px;align-items:center;text-align:left;padding:10px;border-radius:16px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:#F5F0E6;cursor:pointer;font:inherit}"+
".agx-op[aria-pressed=true]{border-color:#D4AF6A;background:rgba(212,175,106,.15)}.agx-op b{display:block;font-size:18px}.agx-op small{font-size:16px;color:rgba(245,240,230,.72)}"+
".agx-av{width:46px;height:46px;flex:none;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 35% 30%,#f3dca6,#E07A55);color:#0a1430;font:600 22px 'Cormorant Garamond',serif}"+
".agx-mese{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;text-align:center;margin-top:6px}.agx-mese em{font-style:normal;font-size:13px;color:rgba(245,240,230,.65)}"+
".agx-mese button{min-height:42px;border-radius:12px;border:1px solid transparent;background:transparent;color:rgba(245,240,230,.3);font:500 16px 'DM Sans',sans-serif}"+
".agx-mese button.lib{color:#F5F0E6;background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.1);cursor:pointer}.agx-mese button[aria-pressed=true]{background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430;font-weight:600}"+
".agx-slot{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:8px}.agx-slot button{min-height:46px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#F5F0E6;font:500 17px 'DM Sans',sans-serif;cursor:pointer}"+
".agx-slot button[aria-pressed=true]{border-color:#D4AF6A;background:rgba(212,175,106,.2)}.agx-paga{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:8px}.agx-paga b{font:600 30px 'Cormorant Garamond',serif}"+
".agx-r{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08)}.agx-r>div{flex:1 1 180px}.agx-r b{display:block;font-size:18px}.agx-r small{font-size:16px;color:rgba(245,240,230,.72)}"+
".agx-st{font-size:14px;border:1px solid #D4AF6A;color:#f3dca6;border-radius:99px;padding:2px 10px}"+
".agx-f{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px 10px;align-items:center}.agx-f label{font-size:17px}.agx-f select,.agx-f input{min-height:46px;border-radius:12px;border:1px solid rgba(212,175,106,.4);background:#0a1430;color:#F5F0E6;font:400 17px 'DM Sans',sans-serif;padding:0 10px}"+
".agx button:focus-visible,.agx a:focus-visible,.agx select:focus-visible,.agx input:focus-visible{outline:2px solid #D4AF6A;outline-offset:2px}"+
"@media(prefers-reduced-motion:reduce){.agx-ev{animation:none}}</style>");
