/* LE DUE ANIMAZIONI · 21 ott 11:32-11:36, Gab: «rendere questi video una costante della piattaforma […] che non si disperdano e restino visibili» · «ok per tutto, rendi operativa».
   I file in video/ li aggiorna il thread «Due animazioni per il Festival». 22 ott, Gab: niente «Guarda», partono da sole quando si vedono e crescono mentre si scorre (comune/fm-video.js). */
var VIDEO={cervello:["il-cervello-digitale","Integrator"],villaggi:["villaggi-e-vicinati","Villaggi e vicinati"]};
function videoHTML(k){var v=VIDEO[k];return '<div class="vid169 fm-vid"><iframe data-fm-video="video/'+v[0]+'.html" title="'+esc(v[1])+'" allow="fullscreen" allowfullscreen></iframe></div>';}
/* 21 ott 12:59 e 13:09, Gab: sotto il video del cervello «Attiva il cervello digitale evoluto della tua azienda» e «Organizza una conferenza nel tuo territorio» (SQL 103): arrivano al ruolo Eventi, con «dove». */
var NOME_R={attivazione_cervello:"Attivazione di Integrator",conferenza:"Conferenza nel tuo territorio"};

document.addEventListener("click",function(e){var b=e.target.closest("[data-ric]");if(!b)return;var cosa=b.getAttribute("data-ric");if(!NOME_R[cosa])return;
  var es=b.parentNode.nextElementSibling;function di(t){if(es&&es.classList.contains("ric-esito"))es.textContent=t||"";}
  if(!io.id){location.href="accesso.html?torna="+encodeURIComponent("strumento.html?v=cervello");return;}
  var d=prompt("Dove? Paese o città (si può lasciare vuoto)","");if(d===null)return;
  di("Un momento…");
  db.rpc("fm_prenota",{p_cosa:cosa,p_dove:d}).then(function(r){
    if(r&&r.error){di("Non è stato salvato. Si può riprovare.");return;}
    di(r&&r.data==="ok"?"Richiesta arrivata: "+NOME_R[cosa]+(d.trim()?" · "+d.trim():"")+".":(r&&r.data)||"");
  },function(){di("Non è stato salvato. Si può riprovare.");});});
/* la luna di oggi: ciclo sinodico medio */
function luna(){
  var f=(((Date.now()-Date.UTC(2000,0,6,18,14))/864e5)/29.530588853)%1;if(f<0)f+=1;
  var nome=f<.034||f>.966?"luna nuova":f<.466?"luna crescente":f<.534?"luna piena":"luna calante"; /* 19 ott 23:30, Gab: «metti solo luna piena nuova calante crescente» */
  var r=15,cos=Math.cos(2*Math.PI*f),rx=Math.abs(cos)*r,s1=f<.5?1:0,s2=cos>0?1-s1:s1 /* 21/12: crescente e gibbosa erano invertite */;
  var d="M20 "+(20-r)+" A "+r+" "+r+" 0 0 "+s1+" 20 "+(20+r)+" A "+rx.toFixed(2)+" "+r+" 0 0 "+s2+" 20 "+(20-r);
  return {nome:nome,svg:'<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15.5" fill="none" stroke="currentColor" stroke-opacity=".35"/><path d="'+d+'" fill="currentColor"/></svg>'};
}

/* ── i dati ── */
var cache={santo:null,lezioni:null,dirette:null,obiettivi:null,bisogni:null};
function santo(){
  if(cache.santo!==null||!db)return Promise.resolve(cache.santo);
  var d=new Date();
  return db.rpc("fm_santo",{p_mese:d.getMonth()+1,p_giorno:d.getDate()}).then(function(r){cache.santo=(r&&!r.error&&r.data)?String(r.data):"";return cache.santo;},function(){cache.santo="";return "";});
}
function lezioni(){
  if(cache.lezioni||!db)return Promise.resolve(cache.lezioni||[]);
  /* 19/12 · una sola lettura alla volta: il Giornale la chiedeva due volte nello stesso istante */
  if(lezioni.p)return lezioni.p;
  return lezioni.p=db.rpc("fm_lezioni_prossime",{p_giorni:15}).then(function(r){lezioni.p=null;cache.lezioni=(r&&!r.error&&r.data)||[];return cache.lezioni;},function(){lezioni.p=null;return [];});
}
/* 8/11 · dirette del team (SQL 221): fm_dirette_del_team, fm_attiva_diretta, fm_cancella_diretta. Senza le funzioni il riquadro non compare. */
var DT_CSS='#tc-dt:empty{display:none}#tc-dt{margin:10px 0 0;display:grid;gap:8px}'+
'.dt-r{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 14px;border-radius:14px;background:#1a2148;border:1px solid rgba(212,175,106,.45);color:#F5F0E6;font-size:17px}'+
'.dt-r .dt-t{flex:1 1 180px;min-width:0;overflow-wrap:anywhere}.dt-r small{display:block;opacity:.75;font-size:15px}.dt-on{color:#ff6b6b;font-weight:600}'+
'.dt-r a{color:#0a1430;background:#D4AF6A;border-radius:12px;padding:6px 12px;font-weight:600;text-decoration:none}'+
'.dt-b{justify-self:start;padding:8px 14px;border-radius:12px;border:1px solid rgba(212,175,106,.6);background:none;color:#D4AF6A;font:600 16px "DM Sans",system-ui,sans-serif;cursor:pointer}'+
'.dt-f{display:flex;flex-direction:column;gap:8px;padding:12px 14px;border-radius:14px;background:#1a2148;border:1px solid rgba(212,175,106,.45);color:#F5F0E6;font-size:17px}'+
'.dt-f input[type=text],.dt-f input[type=datetime-local]{font-size:17px;padding:10px 12px;border-radius:12px;border:1px solid rgba(212,175,106,.45);background:#122050;color:#F5F0E6}'+
'.dt-f fieldset{border:0;padding:0;margin:0;display:flex;gap:14px;flex-wrap:wrap}.dt-f .dt-e{margin:0;color:#E07A5F;font-size:15px}.dt-f .dt-e:empty{display:none}';
document.head.insertAdjacentHTML("beforeend","<style>"+DT_CSS+"</style>");
function diretteTeam(id){
  var box=$("#tc-dt");if(!box||!db)return;
  db.rpc("fm_dirette_del_team",{p_team:id}).then(function(r){
    var box=$("#tc-dt");if(!box||vista!=="team"||team.id!==id)return;
    if(!r||r.error){box.innerHTML="";return;}
    var l=r.data||[];
    box.innerHTML=(l.length?'<h3 class="dt-pa">Prossimo appuntamento</h3>':'')+l.map(function(d){var q=d.inizio_il?new Date(d.inizio_il).toLocaleString("it-IT",{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):"";
      return '<div class="dt-r"><span class="dt-t">'+(d.in_onda?'<span class="dt-on">● in onda</span> · ':'')+'<b>'+esc(d.titolo||"")+'</b>'+(d.sottotitolo?'<small>'+esc(d.sottotitolo)+'</small>':'')+(!d.in_onda&&q?'<small>'+esc(q)+'</small>':'')+'</span>'+
        '<a href="diretta.html?puntata='+encodeURIComponent(d.id)+'">Entra ›</a>'+((io.nucleo||(io.ruoli||[]).length)?'<button type="button" class="dt-b" data-dt-inv="'+esc(d.id)+'">Invita</button>':'')+(d.mia&&!d.in_onda?'<button type="button" class="dt-b" data-dt-canc="'+esc(d.id)+'">Cancella</button>':'')+'</div>';}).join("")+
      '<button type="button" class="dt-b" id="dt-attiva">Attiva diretta</button>';
    box.querySelectorAll("[data-dt-canc]").forEach(function(b){b.onclick=function(){if(!confirm("Cancellare la diretta?"))return;b.disabled=true;
      db.rpc("fm_cancella_diretta",{p_id:b.getAttribute("data-dt-canc")}).then(function(x){if(x&&x.error){b.disabled=false;$("#tc-err").textContent=dtErr(x.error);return;}cache.dirette=null;diretteTeam(id);},function(z){b.disabled=false;$("#tc-err").textContent=errore(z);});};});
    box.querySelectorAll("[data-dt-inv]").forEach(function(b){b.onclick=function(){var d=l.filter(function(x){return x.id===b.getAttribute("data-dt-inv");})[0];if(d)dtInvita(id,d,b);};});
    $("#dt-attiva").onclick=function(){diretteForm(id);};
  },function(){var box=$("#tc-dt");if(box)box.innerHTML="";});
}
function dtInvita(id,d,b){
  var vec=document.getElementById("dt-inv");if(vec){var era=vec.getAttribute("data-d");vec.remove();if(era===d.id)return;}
  var riga=b.closest(".dt-r"),w=document.createElement("div");w.className="dt-f";w.id="dt-inv";w.setAttribute("data-d",d.id);
  w.innerHTML='<p class="dt-e">Un momento…</p>';riga.insertAdjacentElement("afterend",w);b.disabled=true;
  var t=(team.lista||[]).filter(function(x){return x.team_id===id;})[0],nome=t?t.nome:"";
  var q=d.inizio_il?new Date(d.inizio_il).toLocaleString("it-IT",{weekday:"long",day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"}):"adesso";
  var ld=new URL("diretta.html?puntata="+encodeURIComponent(d.id),location.href).href;
  db.rpc("fm_link_team",{p_squadra:id,p_funzione:null,p_ruolo:null,p_karma:true}).then(function(r){b.disabled=false;
    var lt=(r&&!r.error&&r.data)?new URL("../communitas-aeterna/invito-ruolo.html?c="+encodeURIComponent(r.data)+"&d="+encodeURIComponent(d.id),location.href).href:"";
    var msg=(d.titolo||"")+(d.sottotitolo?"\n"+d.sottotitolo:"")+"\n"+q+" · diretta nel team "+nome+
      "\n\n"+(lt?"Entra nel team e nella diretta: "+lt:"Entra nella diretta: "+ld);
    w.innerHTML='<label for="dt-inv-t">Il messaggio</label><textarea id="dt-inv-t" rows="7" style="font:inherit;font-size:17px;width:100%;box-sizing:border-box;border-radius:10px;padding:10px;background:#0a1430;color:#F5F0E6;border:1px solid rgba(212,175,106,.35);resize:vertical"></textarea>'+
      '<div style="display:flex;gap:10px;flex-wrap:wrap">'+(navigator.share?'<button type="button" class="dt-b" id="dt-inv-c">Condividi</button>':'')+'<button type="button" class="dt-b" id="dt-inv-w">WhatsApp</button><button type="button" class="dt-b" id="dt-inv-k">Copia</button></div>'+
      (lt?'<p class="dt-e" style="color:#c9cbe3">Il link del team vale per chiunque lo riceva: entra come karma yoga.</p>':'<p class="dt-e">'+esc(r&&r.error?dtErr(r.error):"")+'</p>');
    var ta=$("#dt-inv-t");ta.value=msg;
    $("#dt-inv-w").onclick=function(){window.open("https://wa.me/?text="+encodeURIComponent(ta.value),"_blank","noopener");};
    var k=$("#dt-inv-k");k.onclick=function(){var v=ta.value;(navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(function(){k.textContent="Copiato";},function(){prompt("Copia il messaggio",v);});};
    var c=$("#dt-inv-c");if(c)c.onclick=function(){navigator.share({text:ta.value}).catch(function(){});};
  },function(z){b.disabled=false;w.innerHTML='<p class="dt-e">'+esc(errore(z))+'</p>';});
}
function dtErr(e){var m=String((e&&e.message)||"");return m&&!/PGRST|function|schema|JWT/i.test(m)?m:errore(e);}
function diretteForm(id){
  var b=$("#dt-attiva");if(!b)return;
  var f=document.createElement("div");f.className="dt-f";
  f.innerHTML='<label for="dt-tit">Titolo</label><input type="text" id="dt-tit" maxlength="140">'+
    '<label for="dt-sot">Sottotitolo</label><input type="text" id="dt-sot" maxlength="200">'+
    '<fieldset><label><input type="radio" name="dt-q" value="ora" checked> Adesso</label><label><input type="radio" name="dt-q" value="poi"> Programma</label></fieldset>'+
    '<input type="datetime-local" id="dt-quando" hidden aria-label="Data e ora">'+
    '<fieldset><label><input type="radio" name="dt-v" value="team" checked> Solo il team</label><label><input type="radio" name="dt-v" value="pubblica"> Pubblica</label></fieldset>'+
    '<div style="display:flex;gap:10px"><button type="button" class="dt-b" id="dt-ok">Attiva diretta</button><button type="button" class="dt-b" id="dt-no">Annulla</button></div><p class="dt-e" id="dt-e" aria-live="polite"></p>';
  b.replaceWith(f);$("#dt-tit").focus();
  f.querySelectorAll('input[name="dt-q"]').forEach(function(x){x.onchange=function(){var poi=f.querySelector('input[name="dt-q"]:checked').value==="poi",w=$("#dt-quando");w.hidden=!poi;
    /* 10/11 09:57, Gab: «fai in modo che in tutte le dirette se le programmo, mi dia di default il giorno d oggi e io da li poi posso cambiare la data» → oggi, alla prossima ora piena */
    if(poi&&!w.value){var d=new Date(),g=d.getDate();d.setMinutes(0,0,0);d.setHours(d.getHours()+1);if(d.getDate()!==g){d.setDate(g);d.setHours(23,59);}var z=function(n){return String(n).padStart(2,"0");};w.value=d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate())+"T"+z(d.getHours())+":"+z(d.getMinutes());}};});
  $("#dt-no").onclick=function(){diretteTeam(id);};
  $("#dt-ok").onclick=function(){var s=this,e=$("#dt-e"),t=$("#dt-tit").value.trim(),poi=f.querySelector('input[name="dt-q"]:checked').value==="poi",q=$("#dt-quando").value,pub=f.querySelector('input[name="dt-v"]:checked').value==="pubblica";
    if(!t){e.textContent="Scrivi il titolo.";return;}
    if(poi&&!q){e.textContent="Scegli data e ora.";return;}
    if(poi&&new Date(q).getTime()<Date.now()){e.textContent="Scegli un momento che deve ancora venire.";return;}
    s.disabled=true;e.textContent="";
    db.rpc("fm_attiva_diretta",{p_titolo:t,p_sottotitolo:$("#dt-sot").value.trim()||null,p_inizio:poi?new Date(q).toISOString():null,p_team:pub?null:id}).then(function(x){
      if(x&&x.error){s.disabled=false;e.textContent=dtErr(x.error);return;}
      cache.dirette=null;
      if(!poi&&x&&x.data){location.href="diretta.html?puntata="+encodeURIComponent(x.data);return;}
      diretteTeam(id);},function(z){s.disabled=false;e.textContent=errore(z);});};
}
/* 29/11/2026 18:26-18:29, Gab: «voglio un tasto stra visibile che dice "vai in diretta"» · «no su abitare / primo tasto» · «ovvio solo nucleo ruolo e karma yoga se è attivato» */
function possoDiretta(){return !!io.id&&(io.dirOk===true||(io.dirOk!==false&&(io.nucleo||(io.ruoli||[]).length>0)));}
function vaiDirettaHTML(){return possoDiretta()?'<div id="ab-dir"><button type="button" class="vai-dir" id="vai-dir">Vai in diretta</button></div><div id="ab-dir-l"></div>':'';}
/* 30/11 18:58, Gab: «non mi fa attivare la consolle finche non parte la diretta programmata.. mentre io potrei entrare sempre».
   Una diretta programmata compariva solo da un'ora prima (Praticantato) o dall'ora d'inizio (Giornale): chi l'ha creata non aveva una porta prima.
   Sotto «Vai in diretta»: le dirette di oggi in poi che ho creato (il nucleo vede anche quelle per tutti), con «Entra ›» sempre attivo. */
/* 17/12 · la stessa lettura serve alla Radio di Integrator (38e-radio.js): null se non risponde */
function mieDiretteLeggi(n){var da=new Date(Date.now()-3*3600*1000).toISOString();
  return db.from("orme").select("id,titolo,contenuto,inizio_il,persona_id,squadra_id,visibilita,finita_il,orma_file(nome)").eq("tipo","diretta").gte("inizio_il",da)
    .or("persona_id.eq."+io.id+(io.nucleo?",visibilita.eq.pubblico":"")).order("inizio_il",{ascending:true}).limit(n||6).then(function(r){
    if(!r||r.error)return null;
    return (r.data||[]).filter(function(d){return !(d.orma_file&&d.orma_file.length)&&!d.finita_il;});},function(){return null;});}
function mieDirette(){var box=$("#ab-dir-l");if(!box||!db||!io.id)return;
  mieDiretteLeggi(6).then(function(l){
    var box=$("#ab-dir-l");if(!box)return;l=l||[];
    if(!l.length){box.innerHTML="";return;}
    var ora=Date.now();
    box.innerHTML='<div id="tc-dt">'+l.map(function(d){var t=new Date(d.inizio_il).getTime(),on=t<=ora;
      var q=new Date(d.inizio_il).toLocaleString("it-IT",{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
      return '<div class="dt-r"><span class="dt-t">'+(on?'<span class="dt-on">● in onda</span> · ':'')+'<b>'+esc(d.titolo||"")+'</b>'+(!on?'<small>'+esc(q)+'</small>':'')+'</span>'+
        '<a href="diretta.html?puntata='+encodeURIComponent(d.id)+'">Entra ›</a></div>';}).join("")+'</div>';
  });}
function vaiDirettaLega(){mieDirette();var b=$("#vai-dir");if(!b)return;var tx=b.textContent;b.onclick=function(){var box=$("#ab-dir");
  box.innerHTML='<div class="dt-f"><label for="vd-tit">Titolo</label><input type="text" id="vd-tit" maxlength="120"><label for="vd-sot">Sottotitolo</label><input type="text" id="vd-sot" maxlength="200">'+
    /* 24/12 · Gab: «era una diretta interna che non doveva essere neanche pubblicata»: da qui nasceva sempre pubblica, senza chiederlo.
       Ora si sceglie per chi è, con «Solo il team» già scelto; chi sta in più team sceglie quale. */
    '<fieldset><label><input type="radio" name="vd-v" value="team"> Solo il team</label><label><input type="radio" name="vd-v" value="pubblica"> Pubblica</label></fieldset>'+
    '<select id="vd-team" aria-label="Team" hidden></select>'+
    '<button type="button" class="vai-dir" id="vd-ok">Vai in diretta</button><button type="button" class="dt-b" id="vd-no">Annulla</button><p class="dt-e" id="vd-e" aria-live="polite"></p></div>';
  $("#vd-tit").focus();
  var vdT=box.querySelector('input[name="vd-v"][value="team"]'),vdS=$("#vd-team"),vdOk=$("#vd-ok");vdT.disabled=true;vdOk.disabled=true;
  var vdVedi=function(){vdS.hidden=!(vdT.checked&&vdS.options.length>1);};
  box.querySelectorAll('input[name="vd-v"]').forEach(function(x){x.onchange=vdVedi;});
  db.rpc("fm_miei_team").then(function(r){return (r&&!r.error&&r.data)||[];},function(){return [];}).then(function(l){
    if(!vdS.isConnected)return;
    vdS.innerHTML=l.map(function(t){return '<option value="'+esc(t.team_id)+'">'+esc(t.nome||"Team")+'</option>';}).join("");
    if(l.length){vdT.disabled=false;vdT.checked=true;}
    vdOk.disabled=false;vdVedi();});
  $("#vd-no").onclick=function(){box.innerHTML='<button type="button" class="vai-dir" id="vai-dir"></button>';$("#vai-dir").textContent=tx;vaiDirettaLega();};
  $("#vd-ok").onclick=function(){var s=this,e=$("#vd-e"),t=$("#vd-tit").value.trim();if(!t){e.textContent="Scrivi il titolo.";return;}
    var per=box.querySelector('input[name="vd-v"]:checked');if(!per||(per.value==="team"&&!vdS.value)){e.textContent="Scegli: Solo il team o Pubblica.";return;}
    s.disabled=true;e.textContent="";
    db.rpc("fm_attiva_diretta",{p_titolo:t,p_sottotitolo:$("#vd-sot").value.trim()||null,p_inizio:null,p_team:per.value==="team"?vdS.value:null}).then(function(x){
      if(x&&x.error){s.disabled=false;e.textContent=dtErr(x.error);return;}
      cache.dirette=null;if(x&&x.data)location.href="diretta.html?puntata="+encodeURIComponent(x.data);},function(z){s.disabled=false;e.textContent=errore(z);});};};}
document.head.insertAdjacentHTML("beforeend","<style>.vai-dir{display:block;width:100%;box-sizing:border-box;margin:6px 0 14px;padding:18px 16px;border:0;border-radius:18px;background:#D4AF6A;color:#0a1430;font:700 21px \"DM Sans\",system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 24px rgba(0,0,0,.35)}.vai-dir:disabled{opacity:.6}#ab-dir .dt-f .vai-dir{margin:8px 0 0}</style>");
function dirette(){
  if(cache.dirette||!db)return Promise.resolve(cache.dirette||[]);
  if(dirette.p)return dirette.p;
  return dirette.p=db.rpc("fm_dirette_in_onda").then(function(r){dirette.p=null;cache.dirette=(r&&!r.error&&r.data)||[];return cache.dirette;},function(){dirette.p=null;return [];});
}
var CAMPI="id,titolo,contenuto,tipo,visibilita,momento,accaduto_il,inizio_il,persona_id,stadio,entro_il,orma_file(nome,indirizzo,tipo)";
function ormeDelGiorno(da,a){
  /* 19/12 · chi non è entrato non può leggere «orme» (il database risponde 401): la lettura toglieva solo posto all'articolo */
  if(!db||!io.id)return Promise.resolve([]);
  var A=new Date(da).toISOString(),B=new Date(a).toISOString();
  function q(col){return db.from("orme").select(CAMPI).in("tipo",TIPI_G).gte(col,A).lt(col,B).order(col).limit(200)
    .then(function(r){if(r&&!r.error)return r.data||[];
      /* senza gli allegati, se il legame non si legge */
      return db.from("orme").select(CAMPI.replace(/,orma_file\([^)]*\)/,"")).in("tipo",TIPI_G).gte(col,A).lt(col,B).order(col).limit(200)
        .then(function(x){return x&&!x.error?(x.data||[]):[];});},function(){return [];});}
  return Promise.all([q("momento"),q("inizio_il")]).then(function(v){
    var visti={},tutte=[];v[0].concat(v[1]).forEach(function(o){if(visti[o.id])return;visti[o.id]=1;tutte.push(o);});
    var ids=tutte.map(function(o){return o.id;});
    if(!ids.length)return tutte;
    return db.from("orme").select("id,link").in("id",ids).then(function(r){
      var m={};((r&&!r.error&&r.data)||[]).forEach(function(x){m[x.id]=x.link;});
      tutte.forEach(function(o){o.link=m[o.id]||null;});
      /* l'immagine in cima all'articolo (SQL 101 del thread Giornale); senza il 101 la lettura non riesce e l'articolo resta com'è */
      return db.from("orme").select("id,immagine_url,immagine_alt").in("id",ids).then(function(q){
        var im={};((q&&!q.error&&q.data)||[]).forEach(function(x){if(x.immagine_url)im[x.id]=x;});
        tutte.forEach(function(o){if(im[o.id]){o.immagine_url=im[o.id].immagine_url;o.immagine_alt=im[o.id].immagine_alt||"";}});return tutte;
      },function(){return tutte;});
    },function(){return tutte;});
  });
}
function firmaURL(files){
  var p=files.filter(function(f){return f&&f.indirizzo;}).map(function(f){return f.indirizzo;});
  if(!p.length||!db||!io.id)return Promise.resolve({});
  /* 29/11 · Gab: «io le due dirette audio continuo a non vederle su giornale»: le registrazioni stanno nel deposito «dirette» (indirizzo dirette/<villaggio>/<file>), non in «riservato» */
  var ri=p.filter(function(x){return x.indexOf("dirette/")!==0;}),di=p.filter(function(x){return x.indexOf("dirette/")===0;}).map(function(x){return x.slice(8);});
  function firma(dep,l,pre){if(!l.length)return Promise.resolve({});return db.storage.from(dep).createSignedUrls(l,3600).then(function(r){
    var m={};((r&&r.data)||[]).forEach(function(x){if(x&&x.signedUrl)m[pre+x.path]=x.signedUrl;});return m;},function(){return {};});}
  return Promise.all([firma("riservato",ri,""),firma("dirette",di,"dirette/")]).then(function(v){return Object.assign({},v[0],v[1]);});
}

/* ── chi è dentro ── */
function chiSono(){
  if(!db)return Promise.resolve();
  return db.auth.getSession().then(function(s){
    var u=s&&s.data&&s.data.session&&s.data.session.user;if(!u)return;
    io.id=u.id;io.mail=u.email||"";
    setTimeout(function(){ytChiedi(null);},4000); /* i video già inseriti senza titolo (SQL 98) */
    return Promise.all([
      db.from("persone").select("id,nome,grado,nucleo").eq("id",u.id).maybeSingle().then(function(r){if(r&&r.data){io.nome=r.data.nome||"";io.grado=r.data.grado||"ospite";io.nucleo=!!r.data.nucleo;nomi[io.id]=io.nome;}}).catch(function(){}),
      /* SQL 290 · 17/11/2026, Gab: «dobbiamo mettere obbligo di nome e cognome» · «Esatto» (anche «Di dove sei», alla prossima entrata) */
      db.from("persone").select("cognome,luogo").eq("id",u.id).maybeSingle().then(function(r){if(r&&!r.error){io.luogoC=true;io.cognome=(r.data&&r.data.cognome)||"";io.luogo=(r.data&&r.data.luogo)||"";}}).catch(function(){}),
      db.rpc("fm_coordina",{p_villaggio:VILLAGGIO}).then(function(r){io.coordina=!!(r&&!r.error&&r.data===true);}).catch(function(){}),
      db.rpc("fm_miei_ruoli").then(function(r){io.ruoli=(r&&!r.error&&r.data)||[];}).catch(function(){}),
      /* 29/11 · SQL 335: «Vai in diretta» per nucleo, ruolo e karma yoga attivato. Senza la 335: nucleo e ruolo. */
      db.rpc("fm_posso_andare_in_diretta").then(function(r){io.dirOk=(r&&!r.error)?r.data===true:null;}).catch(function(){io.dirOk=null;})
    ]);
  }).catch(function(){});
}
function testa(){
  /* 30/10/2026 19:45, Gab: «non posso avere la barra in alto con 7 pulsanti / è inguardabile» → in alto il logo e un solo cerchio;
     dentro il cerchio: i ruoli, Invita, Piani, I miei dati, Esci (thread «Rifare Azione per il nucleo e lo staff»). */
  var ru=[];
  if(io.id){
    if(io.nucleo)ru.push("Nucleo");
    io.ruoli.forEach(function(r){ru.push(nomeRuolo(r.funzione,r.ruolo));});
    if(!io.nucleo&&!io.ruoli.length)ru.push(io.grado==="ospite"?"Ospite":io.grado.replace("_"," "));
  }
  $("#testa").innerHTML=io.id?'':'<a class="mini oro" href="'+ENTRA+'">Entra</a>';
  $("#alto").innerHTML='<button type="button" class="io-cerchio" id="io-cerchio" aria-haspopup="true" aria-expanded="false" aria-label="Il tuo menu">'+esc(io.id?iniziale(io.nome):"✦")+'</button>'+
    '<div class="io-menu" id="io-menu" hidden>'+(ru.length?'<p class="io-ruoli">'+ru.map(esc).join(" · ")+'</p>':'')+
    /* 22/12 · Gab: «far vedere sempre la mail quando un account schiaccia sul tasto account» · solo a chi è dentro con quell'account */
    (io.id&&io.mail?'<p class="io-mail">'+esc(io.mail)+'</p>':'')+
    '<button type="button" data-invita="1">Invita</button><button type="button" data-piani="1">Piani</button>'+
    /* 22/12 · Gab: «per me va bene il menu account , ok lista desideri» · si apre nell'Emporio, accanto al carrello */
    '<button type="button" id="io-des">Lista desideri</button>'+
    (io.id?'<button type="button" data-alto="dati">I miei dati</button><button type="button" id="esci">Esci</button>':'<a href="'+ENTRA+'">Entra</a>')+'</div>';
  var cer=$("#io-cerchio"),men=$("#io-menu");
  function chiudiMenu(){men.hidden=true;cer.setAttribute("aria-expanded","false");}
  cer.onclick=function(ev){ev.stopPropagation();men.hidden=!men.hidden;cer.setAttribute("aria-expanded",men.hidden?"false":"true");};
  document.addEventListener("click",function(ev){if(!men.contains(ev.target))chiudiMenu();});
  $("#io-des").onclick=function(){chiudiMenu();apriDesideri();};
  document.querySelectorAll("[data-alto]").forEach(function(b){b.onclick=function(){chiudiMenu();vai(b.getAttribute("data-alto"));};});
  /* 23 ott 17:59, Gab: «aggiungi il tasto invita in alto» · come l'Invita del Festival: WhatsApp, Telegram, Mail, copia il link dell'app. Testo: le parole di Gab in Oggi. */
  var ib=document.querySelector("[data-invita]");if(ib)ib.onclick=function(){
    chiudiMenu();
    var v=$("#invita-scelta");if(v){v.remove();return;}
    var url=location.origin+location.pathname,msg="FelicitasMundi è una rete di villaggi diffusi. Il primo è la Sardegna.";
    document.querySelector("header.top").insertAdjacentHTML("afterend",'<div class="invita-scelta" id="invita-scelta">'+
      '<a class="alto-b" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(msg+"\n"+url)+'">WhatsApp</a>'+
      '<a class="alto-b" target="_blank" rel="noopener" href="https://t.me/share/url?url='+encodeURIComponent(url)+'&text='+encodeURIComponent(msg)+'">Telegram</a>'+
      '<a class="alto-b" href="mailto:?subject='+encodeURIComponent("FelicitasMundi")+'&body='+encodeURIComponent(msg+"\n"+url)+'">Mail</a>'+
      '<button class="alto-b" type="button" id="inv-copia">Copia il link</button></div>');
    $("#inv-copia").onclick=function(){var b=this;(navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(function(){b.textContent="Link copiato";},function(){prompt("Copia il link",url);});};
  };
  var pb=document.querySelector("[data-piani]");/* 25/10, Gab «su piani non c e nulla» → «vai»: il loghetto apre la pagina Piani (thread «Il cervello come gestionale») */if(pb)pb.onclick=function(){if(typeof pagApri==="function")pagApri("piani.html");else location.href="piani.html";};
  var e=$("#esci");if(e)e.onclick=function(){db.auth.signOut().then(function(){location.href="strumento.html";});};
  if(typeof intTasto==="function")intTasto();
  /* 18/12 · la striscia di oggi (diretta in onda, appuntamenti di oggi) sotto il marchio, in tutte e 5 le pagine */
  if(typeof strisciaOggi==="function")strisciaOggi();
}

/* ── disegno ── */
/* 27/11/2026, Gab: «sistema anche il problema del tasto per tornare indietro che mi fa uscire dall app» → ogni cambio di pagina
   lascia una traccia nella cronologia (history.pushState), così il tasto indietro del telefono (e del browser) torna alla pagina
   di prima; dalla prima pagina aperta esce come prima. L'app Android usa già canGoBack/goBack della pagina.
   20/12: i fogli aperti sopra la pagina sono passi anche loro (pezzo 07a-indietro.js): indietro chiude prima quelli. */
var fmIndietro=false;
window.addEventListener("popstate",function(e){if(typeof fmPasso!=="undefined"&&fmPasso.pop(e))return;var v=e.state&&e.state.fmv;if(!v)return;fmIndietro=true;try{vai(v);}finally{fmIndietro=false;}});
function vai(v){if(!fmIndietro&&!(typeof fmPasso!=="undefined"&&fmPasso.vai(v))&&v!==vista){try{if(!(history.state&&history.state.fmv))history.replaceState({fmv:vista},"",location.href);history.pushState({fmv:v},"",location.href);}catch(e){}}window.fmObTutti=false;window.fmCapDa=v==="coscienza"?"coscienza":"cervello";if(typeof spazioFerma==="function")spazioFerma();if(typeof cassaFerma==="function")cassaFerma();if(typeof teamFerma==="function")teamFerma();if(typeof abxChiudi==="function")abxChiudi();if(v!=="team"&&v!=="integrator")team.torna=null;vista=v;if(v!=="cerchio")cerchio=null;if(v==="giornale")giorno=0;disegna();window.scrollTo(0,0);}
/* 25/10, Gab: «coscienza non ha l'impostazione visiva su cui avevamo lavorato» → il menu Coscienza apre la pagina della Coscienza; il suo tasto porta al Cervello */
document.querySelectorAll("#nav button").forEach(function(b){b.onclick=function(){var v=b.getAttribute("data-v");vai(v==="cervello"?"coscienza":v);};});
/* 31/10, Gab: «coscienza è una pagina che esce fuori» → Coscienza si apre dentro l'app, con la barra in basso che resta */
/* 8/11, Gab: «quindi nell app schiaccio coscienza ed esce questo» → il Cervello come libro antico (indice SQL 160) */
/* 30/11/2026, Gab: «tornando su emporio, si cancella l'ultima modifica e torna in un posto diverso nel menu.. sembra che sia una pagina
   non settata con le altre» → «se confermi questo gap aggiustalo»: l'Emporio si apre dentro l'app, con la barra e il marchio dell'app.
   La cornice resta caricata quando si va altrove, così tornando su Emporio si ritrova dove si era, senza ricaricare. */
function empMisura(){var b=$("#emporio-box");if(!b||b.style.display==="none")return;var t=document.querySelector("header.top"),n=$("#nav");
  b.style.top=(t?Math.max(0,t.getBoundingClientRect().bottom):0)+"px";b.style.bottom=(n?n.offsetHeight:0)+"px";}
function apriDesideri(){var f=document.querySelector("#emporio-box .emp-in"),w=null;try{w=f&&f.contentWindow;}catch(e){}
  if(!(w&&w.FMDesideri&&w.document.querySelector("#corpo .testa")))window.fmListaDesideri=true;
  vai("emporio");if(!window.fmListaDesideri)w.FMCarrello.apri("desideri");}
function vEmporio(){
  var c=$("#corpo");c.innerHTML="";c.style.display="none";
  var b=$("#emporio-box");
  if(!b){b=document.createElement("div");b.id="emporio-box";var ex="";try{var pg=new URLSearchParams(location.search).get("pagato");if(pg)ex+="&pagato="+encodeURIComponent(pg);if(new URLSearchParams(location.search).get("lista")==="1")ex+="&lista=1";if(/^#[a-z-]+$/.test(location.hash))ex+=location.hash;}catch(e){}
    /* 12/12 «è già tutto app»: emporio.html aperto da solo porta qui (?v=emporio), col pagamento ricevuto e la famiglia della Stampa */
    b.innerHTML='<iframe class="emp-in" src="emporio.html?c=12271840'+ex+'" title="Emporio"></iframe>';document.body.appendChild(b);window.addEventListener("resize",empMisura);}
  b.style.display="";empMisura();
}
/* i link dell'app che portavano alla pagina emporio.html ora aprono l'Emporio dentro l'app */
document.addEventListener("click",function(ev){var a=ev.target.closest&&ev.target.closest('a[href^="emporio.html"]');if(!a||a.target==="_blank")return;ev.preventDefault();vai("emporio");});
function vCoscienza(){
  var c=$("#corpo");
  if(typeof libroCervello!=="function"||!db){c.innerHTML='<iframe class="cos-in" src="coscienza.html?in=app" title="Akasha"></iframe>';return;}
  /* 25/11 23:28, Gab: «dove è l motore di ricerca» → la casella Cerca in cima alla pagina che apre il tasto «Akasha» */
  /* 16/12/2026 · veste nuova del Cervello (anteprima approvata da Gab il 18/12): testa con Condividi, Cerca, indice sulle quattro parti */
  var CONDIVIDI_IC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6"/></svg>';
  c.innerHTML='<div class="cv-testa"><span class="cv-sopra"></span><button type="button" class="cv-cond" id="cv-cond">'+CONDIVIDI_IC+'Condividi</button></div>'+
    akaTitolo()+'<div class="cv-cerca aka-cerca">'+(typeof cercaHTML==="function"?cercaHTML():'')+'</div><div id="lc-box" class="aka-box"></div><div class="aka-riga">'+akaTasto("")+'</div>'+
    (typeof cpCard==="function"?'<div style="width:100%;max-width:680px;box-sizing:border-box;margin:0 auto 24px;padding:0 16px;text-align:left">'+cpCard("cervello")+'</div>':'');
  if(typeof cpLega==="function")cpLega(c);
  $("#cv-cond").onclick=function(){var u="https://app.felicitasmundi.com/pagine/coscienza.html",t="Akasha · FelicitasMundi";
    if(navigator.share){navigator.share({title:t,url:u}).catch(function(){});return;}
    window.open("https://wa.me/?text="+encodeURIComponent(t+" "+u),"_blank","noopener");};
  /* la mappa della Coscienza si apre come ogni pagina del sito, sopra la tabella, con «‹ Torna» (pagApri, 17a) */
  /* chi non è entrato non può usare fm_cervello_indice: l'indice si compone dalle voci «per tutti» (livello ospiti) e dalle card visibili a tutti */
  var PARTI_OSP={base_filosofica:[1,"Base filosofica"],tecnologia:[2,"Tecnologia"],comunita:[3,"Comunità"],logistica:[4,"Logistica"]};
  /* una voce aperta a tutti che sta fuori dalle quattro parti (le «categorie») si apre comunque a chi ne ha il link */
  function parteOsp(r){return PARTI_OSP[r.sezione]||(r.id===voce0?[9,"Categorie di ricerca"]:null);}
  function indiceOspite(){
    return Promise.all([db.from("cervello_capitoli").select("id,titolo,sezione,padre_id,ordine,livello,elemento,descrizione").not("livello","is",null).limit(2000),
      db.from("cervello_righe").select("capitolo_id").eq("visibile_a_tutti",true).limit(5000)]).then(function(x){
      var v=(x[0]&&!x[0].error&&x[0].data)||[],n={};((x[1]&&!x[1].error&&x[1].data)||[]).forEach(function(r){n[r.capitolo_id]=(n[r.capitolo_id]||0)+1;});
      var per={};v.forEach(function(r){per[r.id]=r;});
      function prof(r){var k=0;while(r&&r.padre_id&&per[r.padre_id]&&k<3){r=per[r.padre_id];k++;}return k;}
      function rad(r){var k=0;while(r&&r.padre_id&&per[r.padre_id]&&k<3){r=per[r.padre_id];k++;}return r;}
      return v.map(function(r){var s=rad(r).sezione,p=PARTI_OSP[s]||[9,"Categorie di ricerca"];
        return {id:r.id,titolo:r.titolo,sezione:s,sezione_nome:p[1],sezione_ordine:p[0],padre_id:per[r.padre_id]?r.padre_id:null,profondita:prof(r),ordine:r.ordine,
          livello:r.livello,elemento:r.elemento,descrizione:r.descrizione,card:n[r.id]||0,ultima:null};}).filter(function(r){return r.profondita<3&&parteOsp(r);});
    },function(){return [];});}
  function di(id){return AKA.voci.filter(function(v){return v.id===id;})[0]||{};}
  function righeCap(id){return db.from("cervello_righe").select("id,testo,scritta_il").eq("capitolo_id",id).order("scritta_il").then(function(q){
    if(!q||q.error)throw q&&q.error||new Error("rete"); /* senza rete si dice che non si legge, non che la voce è vuota */
    return (q.data||[]).map(function(g){return {id:g.id,titolo:String(g.testo||"").trim().split("\n")[0],scritta_il:g.scritta_il};});});}
  /* 11/12/2026 · Gab: «voglio poter mandare ai ragazzi la voce del pmo» → Condividi su ogni voce; il link apre il libro su quella voce
     e solo a chi può leggerla (l'indice dà a ognuno le sue voci); chi non è entrato passa dall'accesso e torna lì */
  /* 23/12/2026 · la pagina può disegnarsi due volte all'avvio (prima e dopo aver saputo chi è entrato): la voce chiesta dal link
     resta valida finché la persona non tocca lo schermo, così il secondo disegno la riapre invece di perderla */
  var voce0=window.fmVoceIniziale||null;
  if(voce0&&!window.fmVoceAscolta){window.fmVoceAscolta=1;
    var viaVoce=function(){window.fmVoceIniziale=null;window.fmVoceAscolta=0;document.removeEventListener("pointerdown",viaVoce,true);document.removeEventListener("keydown",viaVoce,true);};
    document.addEventListener("pointerdown",viaVoce,true);document.addEventListener("keydown",viaVoce,true);}
  var voceSu=voce0,voceSali=0;
  /* 2/1/2027 · Gab, indice approvato: in Akasha il SAPERE (cinque parti), il lavoro sta in Integrator. L'ordine viene dalla banca dati
     (akasha_indice, SQL 496): ogni posto indica una voce che c'è già, niente si sposta. Le voci non nominate seguono la loro voce madre;
     quelle di lavoro non si elencano, ma un link diretto le apre. Se la tavola non risponde resta l'indice per sezioni.
     Gab 2/1 («Non mi piace così fatta per gli ospiti», «Esatto»): l'indice si vede intero anche da ospite. Ogni posto ha uno stato calcolato dalla
     banca dati: si legge, è riservato (lucchetto), è in preparazione. Il terzo livello compare solo dove c'è da leggere. */
  function akaIndice(l,posti){
    if(!posti.length||!l.length)return l;
    var per={},di={},parti={},out=[],k=0;l.forEach(function(v){per[v.id]=v;});
    function num(p){return p.split(".").map(function(x){return ("00"+x).slice(-3);}).join(".");}
    posti.slice().sort(function(a,b){return num(a.posto)<num(b.posto)?-1:1;}).forEach(function(r){
      var q=r.posto.split("."),n=q[0],v=r.capitolo_id&&per[r.capitolo_id]&&!di[r.capitolo_id]?per[r.capitolo_id]:null,sopra=null;
      if(q.length===1)parti[n]={nome:r.titolo,apre:r.apre};
      else{if(!v&&!r.titolo)return;q.pop();if(q.length>1)sopra=(out.filter(function(x){return x.posto===q.join(".");})[0]||{}).id||null;}
      var o={};if(v)for(var c in v)o[c]=v[c];else{o.id="p-"+r.posto;o.card=0;o.senza=true;}
      if(r.titolo)o.titolo=r.titolo;o.posto=r.posto;o.parte=n;o.padre_id=sopra;o.profondita=q.length-1;o.ordine=++k;o.apre=r.apre;o.stato=r.stato;o.sempre=r.posto.split(".").length===2;
      o.collegate=(r.collegate||[]).map(function(i){return per[i];}).filter(function(x){return x&&+x.card>0;});
      if(o.apre==="termini")o.card=1;di[o.id]=o;out.push(o);});
    /* le altre: dietro alla voce madre, se è nell'indice; se no restano fuori dall'elenco */
    l.forEach(function(v){if(di[v.id])return;var o={},c;for(c in v)o[c]=v[c];o.ordine=1000+(+v.ordine||0);di[v.id]=o;out.push(o);});
    out.forEach(function(o){var r=o,g=0;while(r&&!r.parte&&g++<9)r=di[r.padre_id];var n=r&&r.parte;
      if(n){o.sezione="sapere-"+n;o.sezione_nome=(parti[n]||{}).nome||"";o.sezione_ordine=+n;o.apre_parte=(parti[n]||{}).apre;}
      else if(o.sezione!=="categorie"){o.sezione="lavoro";o.sezione_nome="Nel lavoro";o.sezione_ordine=8;o.fuori=true;}
      else o.sezione_ordine=9;});
    return out;}
  function akaPosti(){return db.rpc("fm_akasha_indice").then(function(r){return (r&&!r.error&&r.data)||[];},function(){return [];});}
  /* «Termini»: gli stessi del glossario, in ordine alfabetico */
  function akaTermini(){return gloCarica().then(function(){var l=(GLO.lista||[]).filter(function(t){return gloHa(t)&&t.confermato;});if(!l.length)throw new Error("rete");
    return l.sort(function(a,b){return a.termine.localeCompare(b.termine,"it");}).map(function(t){return {id:"glo-"+t.id,titolo:t.termine.charAt(0).toUpperCase()+t.termine.slice(1)};});});}
  window.fmLibro=libroCervello($("#lc-box"),{
    avviso:false,
    forma:"tabella",fuori:function(v){return !!v.fuori||/^Manuale\b/.test(v.titolo||"");},
    voceIniziale:voce0,
    voceMancante:function(){
      if(!io.id){location.href="accesso.html?torna="+encodeURIComponent("strumento.html?voce="+voce0);return;}
      function avviso(){var b=$("#lc-box");if(b&&!b.querySelector(".lc-non-apre"))b.insertAdjacentHTML("afterbegin",'<p class="nota lc-non-apre" style="text-align:center;margin:10px 0">Questa voce si apre a chi fa parte del gruppo che la cura.</p>');}
      /* 23/12/2026 · l'indice del libro arriva a tre livelli: una voce più in basso (la legge chi può) apre la voce sopra che la contiene */
      if(!voceSu||voceSali>=5){avviso();return;}
      voceSali++;db.from("cervello_capitoli").select("padre_id").eq("id",voceSu).limit(1).then(function(r){
        var p=r&&!r.error&&r.data&&r.data[0]&&r.data[0].padre_id;if(!p||!window.fmLibro){avviso();return;}voceSu=p;window.fmLibro.apriVoce(p);},avviso);},
    condividi:function(v){var u=window.fmLinkVoce(v.id),t=v.titolo||"Akasha";
      if(navigator.share){navigator.share({title:t,url:u}).catch(function(){});return;}
      window.open("https://wa.me/?text="+encodeURIComponent(t+" "+u),"_blank","noopener");}, /* 25/11: l'avviso dell'autunno è superato (indice e ricerca sono online) */
    indice:function(){var posti=akaPosti();return db.rpc("fm_cervello_indice").then(function(r){if(r&&!r.error&&Array.isArray(r.data))return r.data;return indiceOspite();}).then(function(l){return posti.then(function(p){return akaIndice(l||[],p);});}).then(function(l){AKA.voci=l||[];setTimeout(akaRitorno,0);return l;});},
    /* una voce riservata: chi può aprirla, e la strada per farlo */
    chiusa:function(v){var dentro=io.id&&(io.nucleo||(io.ruoli||[]).length||(io.grado||"ospite")!=="ospite");
      if(dentro)return '<p>Questa voce si apre a chi fa parte del gruppo che la cura.</p>';
      return '<p>Questa voce si legge entrando col Karma Yoga.</p><div class="lc-tpie">'+(io.id?'':'<a class="lc-cond" href="accesso.html?torna='+encodeURIComponent("strumento.html?v=coscienza")+'">Ho già l\u2019accesso</a>')+
        '<a class="lc-cond" href="strumento.html?v=assistenza&motivo=karma_yoga">Entra nel Karma Yoga</a></div>';},
    proponi:function(v){return v.senza?"":akaTasto(v.id).replace("cv-cond","lc-cond");},
    carte:function(id){if(id.indexOf("p-")===0)return di(id).apre==="termini"?akaTermini():Promise.resolve([]);return db.rpc("fm_capitolo_indice",{p_capitolo:id}).then(function(r){if(r&&!r.error&&Array.isArray(r.data))return r.data;return righeCap(id);},function(){return righeCap(id);});},
    extra:function(sz){return sz.apre_parte==="mappa"||/base filosofica/i.test(sz.sezione_nome||"")?'<div class="lc-mappa"><a class="lc-riga" data-mappa="1" href="coscienza.html?in=app" style="color:inherit;text-decoration:none"><span class="lc-tit">La mappa della Coscienza</span><span class="lc-punti"></span><span class="lc-freccia">›</span></a></div>':"";},
    collegamenti:function(v){var t=String(v.titolo||"").toLowerCase();return (v.apre==="lunario"?[{titolo:"Apri il Lunario",url:"strumento.html?v=giornale",vai:"giornale"}]:[]).concat((v.collegate||[]).map(function(x){return {titolo:x.titolo,url:"strumento.html?voce="+encodeURIComponent(x.id),voceId:x.id};}),(window.FM_INDICE_LINK||[]).filter(function(k){return k.voce&&t.indexOf(k.voce)>=0&&(!k.guida||io.nucleo||(io.ruoli||[]).length);}));},
    apri:function(k){if(k.vai){vai(k.vai);return;}if(k.voceId){window.fmLibro.apriVoce(k.voceId);return;}c.innerHTML='<div style="max-width:680px;margin:0 auto;padding:10px 16px 0"><button class="btn" id="lc-link-torna">‹ Indice</button></div><iframe class="cos-in" src="'+esc(k.url)+'" title="'+esc(k.titolo)+'"></iframe>';$("#lc-link-torna").onclick=vCoscienza;window.scrollTo(0,0);},
    versioni:function(w,id,ricarica){if(!io.id||!db||!w)return; /* 9/11 Gab «si»: «Versioni» anche nel libro (SQL 209) */
      w.innerHTML='<button type="button" class="corr-b" style="margin-top:14px">Versioni</button>';
      w.querySelector("button").onclick=function(){
        if(w.querySelector(".ver-l")){w.querySelector(".ver-l").remove();return;}
        w.insertAdjacentHTML("beforeend",'<div class="ver-l"><p class="nota">Un momento…</p></div>');var L=w.querySelector(".ver-l");
        db.rpc("fm_card_versioni",{p_riga:id}).then(function(q){
          if(!q||q.error){L.innerHTML='<p class="nota">Le versioni non si leggono adesso.</p>';return;}
          var l=q.data||[];
          L.innerHTML=l.length?l.map(function(v){return verRiga(v,"salvata_il",v.azione==="cancellata"?null:"id");}).join(""):'<p class="nota">Nessuna versione precedente.</p>';
          L.querySelectorAll("[data-ripristina]").forEach(function(b){b.onclick=function(){b.disabled=true;
            db.rpc("fm_card_ripristina",{p_versione:b.getAttribute("data-ripristina")}).then(function(r){
              if(r&&!r.error&&r.data==="ok"){ricarica();return;}
              b.disabled=false;b.insertAdjacentHTML("afterend",'<p class="corr-e">'+esc((r&&!r.error&&r.data)||errore(r&&r.error))+'</p>');},
              function(x){b.disabled=false;alert(errore(x));});};});
        },function(){L.innerHTML='<p class="nota">Le versioni non si leggono adesso.</p>';});};},
    collegate:function(el,testi,salta){if(typeof cvCollegate!=="function")return;salta.nomeVoce=testi[testi.length-1]||"";cvCollegate(el,testi,salta);},
    pagina:function(id){if(id.indexOf("glo-")===0){var tg=(GLO.lista||[]).filter(function(t){return "glo-"+t.id===id;})[0];return Promise.resolve({html:tg?'<div class="glo-dentro" data-glo="1">'+gloRisposta(tg,true)+'</div>':""});}
      var ai=false; /* 4/12 SQL 349: etichetta AI */
      var pa=db.rpc("fm_card_ai",{p_righe:[id]}).then(function(r){ai=!!(r&&!r.error&&(r.data||[]).length);},function(){});
      return Promise.all([db.from("cervello_righe").select("testo,file,foto").eq("id",id).maybeSingle().then(function(q){
      if(q&&q.error)return db.from("cervello_righe").select("testo").eq("id",id).maybeSingle();return q;}),pa]).then(function(x){var q=x[0],d=(q&&q.data)||{};
      /* 28/11: le foto delle pagine del libro (es. l'Avvento di Roberta) stanno in documenti/, separate da uno spazio */
      /* 29/11: e quelle che l'autore aggiunge da Abitare › I miei contenuti, in vetrina/autori/<autore>/ (SQL 331) */
      var fo=String(d.foto||"").split(/\s+/).map(function(u){return /\.jpg$/.test(u)?fmMediaUrl(u):"";}).filter(Boolean).map(function(u){return {tipo:"foto",url:u};});
      var pdf=/\.pdf$/.test(d.file||"")?fmMediaUrl(d.file):"";
      return {testo:d.testo||"",media:fo.concat(pdf?[{tipo:"pdf",url:pdf}]:[]),uscite:[],ai:ai};});}
  });
  if(typeof cercaLega==="function")cercaLega();
}
function legaVai(c){c.querySelectorAll("[data-vai]").forEach(function(b){b.onclick=function(){vai(b.getAttribute("data-vai"));};});}
function disegna(){
  document.querySelectorAll("#nav button,[data-alto]").forEach(function(b){var v=b.getAttribute("data-v")||b.getAttribute("data-alto");if(v===vista||((vista==="cerchio"||vista==="coscienza")&&v==="cervello")||((vista==="team"||vista==="cassa"||vista==="strumenti")&&v==="obiettivi")||(vista==="assistenza"&&v==="azione"))b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");});
  /* 31/10, Gab: «mentre vedo espandi blu le altrre pagine sono bianche» → tutte le pagine in blu cosmo, come Espandi */
  document.body.classList.add("notte");
  document.body.classList.add("cosmo-az");
  var eb=$("#emporio-box");if(eb&&vista!=="emporio")eb.style.display="none";if(vista!=="emporio")$("#corpo").style.display="";
  /* 7/12/2026 Gab «ok, togli quella parte»: tolte le pagine vecchie fuori dal menu (Oggi, Compra, vecchio Cervello a gruppi, Logistica); «cervello» porta a Coscienza */
  ({emporio:vEmporio,coscienza:vCoscienza,azione:vAzione,team:vTeam,cassa:vCassa,assistenza:vAssistenza,giornale:vGiornale,megafono:vMegafono,obiettivi:vObiettivi,cartelle:vCartelle,dati:vDati,cervello:vCoscienza,staff:vStaffPagina,createam:vCreaTeam,plancia:vPlancia,persone:vPersone,strumenti:vStrumenti,scarica:vScarica,integrator:vIntegrator,manuale:vManuale,bozza:vBozza}[vista]||vAzione)();
}

