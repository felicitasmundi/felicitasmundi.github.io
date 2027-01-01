/* ═══ RADIO IN INTEGRATOR · thread «Tecnico diretta» · 17/12/2026 ═══
   Gab 17/12: «usando integrator non devi piu andare in abitare per entrare nella tua diretta» · «aggiungi titolo / possibilità di cambiare ora»
   · «ruoli sono da mettere man mano che entrano persone in integrator».
   La card «Radio» apre un foglio del Gestionale: Vai in diretta adesso, Programma una diretta, le dirette in programma (Cambia, Entra ›),
   e per il nucleo chi può andare in diretta. Usa le funzioni di prima (vaiDirettaLega, mieDiretteLeggi, possoDiretta, dtErr) e la SQL 408
   (fm_cambia_diretta). Chi vede la card: come «Vai in diretta» (possoDiretta). */
function rdCard(){
  return '<button type="button" class="abx-cd larga" id="int-radio" style="--k:var(--fm-radio)"><span class="abx-su"><span class="int-ic">●</span><span class="abx-fr">›</span></span><b>Radio</b></button>';}
function rdQuando(d){return new Date(d.inizio_il).toLocaleString("it-IT",{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});}
function rdZ(n){return String(n).padStart(2,"0");}
function rdGiorno(d){return d.getFullYear()+"-"+rdZ(d.getMonth()+1)+"-"+rdZ(d.getDate());}
function rdOra(d){return rdZ(d.getHours())+":"+rdZ(d.getMinutes());}
/* il foglio che si apre sopra la Radio: «‹ Radio» torna indietro */
function rdFoglio(tit,dentro){var w=abxFoglio(tit,dentro,"radio"),t=$("#abx-torna");if(t){t.textContent="‹ Radio";t.onclick=intRadio;}return w;}

function intRadio(){
  if(!possoDiretta())return;
  abxFoglio("Radio",'<div class="rd">'+
    '<div id="ab-dir"><button type="button" class="vai-dir" id="vai-dir">Vai in diretta adesso</button></div>'+
    '<button type="button" class="rd-vuoto" id="rd-prog">Programma una diretta</button>'+
    '<p class="rd-sez">In programma</p><div id="rd-l"><p class="nota">Un momento…</p></div>'+
    '<p class="rd-sez">Registrazioni</p><div id="rd-reg"><p class="nota">Un momento…</p></div>'+
    (io.nucleo?'<p class="rd-sez">Chi può andare in diretta</p><div id="rd-perm"><p class="nota">Un momento…</p></div>':'')+
    '</div>',"radio");
  vaiDirettaLega();
  $("#rd-prog").onclick=rdProgramma;
  rdElenco();
  rdRegistrazioni();
  if(io.nucleo)rdPermessi();
}
/* 24/12 (notte 1 delle 13 notti), Gab: «ho tre file, te li mando li monti e inserisci tutto dentro?» → la registrazione di una puntata
   si carica da qui: le dirette per tutti degli ultimi 30 giorni già iniziate, con «Carica». Il file va nel deposito «dirette» (cartella
   del villaggio, come fa la sala) e sulla diretta con fm_diretta_registrazione (SQL 335), che AGGIUNGE il file. Solo «per tutti»:
   quella funzione toglie il team dalla diretta, quindi sulle dirette di team il tasto non c'è. */
function rdRegistrazioni(){
  var da=new Date(Date.now()-30*86400000).toISOString(),ora=new Date().toISOString();
  db.from("orme").select("id,titolo,inizio_il,persona_id,orma_madre_id,orma_file(nome)").eq("tipo","diretta").eq("visibilita","pubblico").is("squadra_id",null)
    .gte("inizio_il",da).lte("inizio_il",ora).or("persona_id.eq."+io.id+(io.nucleo?",visibilita.eq.pubblico":"")).order("inizio_il",{ascending:false}).limit(20)
    .then(function(r){var box=$("#rd-reg");if(!box)return;
      if(!r||r.error){box.innerHTML='<p class="nota">Non risponde, riprova tra poco.</p>';return;}
      var l=r.data||[];
      if(!l.length){box.innerHTML='<p class="nota">Nessuna diretta fatta.</p>';return;}
      box.innerHTML=l.map(function(d){var f=d.orma_file||[];
        return '<div class="rd-r"><div class="rd-t"><b>'+esc(d.titolo||"")+'</b><small>'+esc(rdQuando(d))+' · '+(f.length?esc(f.map(function(x){return x.nome;}).join(", ")):'senza registrazione')+'</small>'+
          '<p class="dt-e" data-rd-e="'+esc(d.id)+'" aria-live="polite"></p></div>'+
          '<button type="button" class="rd-l" data-rd-u="'+esc(d.id)+'">Carica</button></div>';}).join("")+
        '<input type="file" id="rd-file" accept="audio/*,.mp3,.m4a" tabindex="-1" aria-hidden="true" style="position:absolute;width:1px;height:1px;opacity:0;pointer-events:none">';
      var scelta=null,inp=$("#rd-file");
      box.querySelectorAll("[data-rd-u]").forEach(function(b){b.onclick=function(){scelta=l.filter(function(x){return x.id===b.getAttribute("data-rd-u");})[0];inp.value="";inp.click();};});
      inp.onchange=function(){var f=inp.files&&inp.files[0],d=scelta;if(!f||!d)return;rdCarica(d,f);};
    },function(){var box=$("#rd-reg");if(box)box.innerHTML='<p class="nota">Non risponde, riprova tra poco.</p>';});
}
/* quanti secondi dura il file: lo dice il lettore del navigatore; se non lo sa, niente durata */
function rdDurata(f){return new Promise(function(fine){try{var a=document.createElement("audio"),u=URL.createObjectURL(f),t=setTimeout(function(){fatto(null);},8000);
  function fatto(v){clearTimeout(t);try{URL.revokeObjectURL(u);}catch(e){}fine(v);}
  a.preload="metadata";a.onloadedmetadata=function(){fatto(isFinite(a.duration)&&a.duration>0?Math.round(a.duration):null);};a.onerror=function(){fatto(null);};a.src=u;}catch(e){fine(null);}});}
function rdCarica(d,f){
  var e=document.querySelector('[data-rd-e="'+d.id+'"]'),bb=document.querySelectorAll("[data-rd-u]");
  function dice(t){if(e)e.textContent=t;}
  function blocca(v){bb.forEach(function(b){b.disabled=v;});}
  if(!d.orma_madre_id){dice("Questa diretta non ha un villaggio: non si può caricare.");return;}
  var nome=String(f.name||"registrazione.mp3").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^A-Za-z0-9._-]+/g,"-").replace(/-+\./g,".").replace(/^-+|-+$/g,"").slice(-80)||"registrazione.mp3";
  /* il file caricato da qui è «la puntata»: il nome comincia sempre per «puntata-» (accordo col contenitore delle puntate nel Lunario) */
  if(!/^puntata-/i.test(nome))nome="puntata-"+nome;
  var dentro=d.orma_madre_id+"/"+nome;
  blocca(true);dice("Carico il file…");
  rdDurata(f).then(function(sec){
    return db.storage.from("dirette").upload(dentro,f,{contentType:f.type||"audio/mpeg",upsert:false}).then(function(r){
      if(r&&r.error&&!/already exists|duplicate/i.test(r.error.message||""))throw r.error;
      return db.rpc("fm_diretta_registrazione",{p_diretta:d.id,p_indirizzo:"dirette/"+dentro,p_dimensione:f.size,p_secondi:sec,p_visibilita:"pubblico"});
    });
  }).then(function(x){blocca(false);
    if(x&&x.error){dice(dtErr(x.error));return;}
    cache.dirette=null;rdRegistrazioni();
  },function(z){blocca(false);dice("Non caricata: "+((z&&z.message)||"riprova tra poco")+".");});
}
function rdElenco(){
  mieDiretteLeggi(30).then(function(l){var box=$("#rd-l");if(!box)return;
    if(!l){box.innerHTML='<p class="nota">Non risponde, riprova tra poco.</p>';return;}
    if(!l.length){box.innerHTML='<p class="nota">Nessuna diretta in programma.</p>';return;}
    var ora=Date.now();
    box.innerHTML=l.map(function(d){var on=new Date(d.inizio_il).getTime()<=ora,tm=!!d.squadra_id||d.visibilita!=="pubblico";
      return '<div class="rd-r"><div class="rd-t"><span class="rd-et'+(tm?' tm':'')+'">'+(tm?'team':'per tutti')+'</span><b>'+esc(d.titolo||"")+'</b>'+
        '<small>'+(on?'<span class="dt-on">● in onda</span>':esc(rdQuando(d)))+'</small></div>'+
        '<button type="button" class="rd-l" data-rd-c="'+esc(d.id)+'">Cambia</button>'+
        '<a class="rd-l" href="diretta.html?puntata='+encodeURIComponent(d.id)+'">Entra ›</a></div>';}).join("");
    box.querySelectorAll("[data-rd-c]").forEach(function(b){b.onclick=function(){var d=l.filter(function(x){return x.id===b.getAttribute("data-rd-c");})[0];if(d)rdCambia(d);};});
  });
}
function rdCampi(t,s,g,o){
  return '<label for="rd-tit">Titolo</label><input type="text" class="rd-in" id="rd-tit" maxlength="120" value="'+esc(t||"")+'">'+
    '<label for="rd-sot">Sottotitolo</label><input type="text" class="rd-in" id="rd-sot" maxlength="200" value="'+esc(s||"")+'">'+
    '<div class="rd-due"><div><label for="rd-g">Giorno</label><input type="date" class="rd-in" id="rd-g" value="'+esc(g)+'"></div>'+
    '<div><label for="rd-o">Ora</label><input type="time" class="rd-in" id="rd-o" value="'+esc(o)+'"></div></div>';}
/* giorno e ora scelti → data; null se mancano */
function rdMomento(){var g=$("#rd-g").value,o=$("#rd-o").value;if(!g||!o)return null;var d=new Date(g+"T"+o);return isNaN(d.getTime())?null:d;}

function rdProgramma(){
  /* oggi, alla prossima ora piena (come «Programma» nel team, 10/11) */
  var d=new Date(),gg=d.getDate();d.setMinutes(0,0,0);d.setHours(d.getHours()+1);if(d.getDate()!==gg){d.setDate(gg);d.setHours(23,59);}
  rdFoglio("Programma una diretta",'<div class="rd">'+
    '<p class="rd-sez">Per chi</p><div class="rd-scelte" role="radiogroup">'+
      '<label class="rd-sc"><input type="radio" name="rd-chi" value="tutti" checked><span>Per tutti<small>entra chiunque abbia il link, anche senza accesso</small></span></label>'+
      '<span id="rd-chi-team"></span></div>'+
    rdCampi("","",rdGiorno(d),rdOra(d))+
    '<button type="button" class="abx-oro rd-ok" id="rd-ok">Programma</button><p class="dt-e" id="rd-e" aria-live="polite"></p></div>');
  $("#rd-tit").focus();
  leggiTeam().then(function(l){var e=$("#rd-chi-team");if(!e||!l||!l.length)return;
    e.outerHTML='<label class="rd-sc"><input type="radio" name="rd-chi" value="team"><span>Per un team<small>entra solo chi è nel team</small></span></label>'+
      '<select class="rd-in" id="rd-team" aria-label="Team" hidden>'+l.map(function(t){return '<option value="'+esc(t.team_id)+'">'+esc(t.nome)+'</option>';}).join("")+'</select>';
    document.querySelectorAll('input[name="rd-chi"]').forEach(function(x){x.onchange=function(){$("#rd-team").hidden=rdChi()!=="team";};});
  });
  $("#rd-ok").onclick=function(){var s=this,e=$("#rd-e"),t=$("#rd-tit").value.trim(),q=rdMomento(),tm=rdChi()==="team"&&$("#rd-team")?$("#rd-team").value:null;
    if(!t){e.textContent="Scrivi il titolo.";return;}
    if(!q){e.textContent="Scegli giorno e ora.";return;}
    if(q.getTime()<Date.now()){e.textContent="Scegli un momento che deve ancora venire.";return;}
    s.disabled=true;e.textContent="";
    db.rpc("fm_attiva_diretta",{p_titolo:t,p_sottotitolo:$("#rd-sot").value.trim()||null,p_inizio:q.toISOString(),p_team:tm}).then(function(x){
      if(x&&x.error){s.disabled=false;e.textContent=dtErr(x.error);return;}
      cache.dirette=null;intRadio();},function(z){s.disabled=false;e.textContent=errore(z);});};
}
function rdChi(){var x=document.querySelector('input[name="rd-chi"]:checked');return x?x.value:"tutti";}

function rdCambia(d){
  var q=new Date(d.inizio_il);
  rdFoglio("Cambia la diretta",'<div class="rd">'+rdCampi(d.titolo,d.contenuto,rdGiorno(q),rdOra(q))+
    '<button type="button" class="abx-oro rd-ok" id="rd-ok">Salva</button>'+
    '<button type="button" class="rd-vuoto" id="rd-canc">Cancella la diretta</button><p class="dt-e" id="rd-e" aria-live="polite"></p></div>');
  $("#rd-ok").onclick=function(){var s=this,e=$("#rd-e"),t=$("#rd-tit").value.trim(),m=rdMomento();
    if(!t){e.textContent="Scrivi il titolo.";return;}
    if(!m){e.textContent="Scegli giorno e ora.";return;}
    s.disabled=true;e.textContent="";
    /* l'ora cambia solo se è stata cambiata: una diretta già iniziata resta com'è */
    var nuova=m.getTime()!==new Date(rdGiorno(q)+"T"+rdOra(q)).getTime();
    db.rpc("fm_cambia_diretta",{p_id:d.id,p_titolo:t,p_sottotitolo:$("#rd-sot").value.trim()||null,p_inizio:nuova?m.toISOString():null}).then(function(x){
      if(x&&x.error){s.disabled=false;e.textContent=dtErr(x.error);return;}
      if(x&&x.data===0){s.disabled=false;e.textContent="Questa diretta non si può cambiare.";return;}
      cache.dirette=null;intRadio();},function(z){s.disabled=false;e.textContent=errore(z);});};
  $("#rd-canc").onclick=function(){var s=this,e=$("#rd-e");if(!confirm("Cancellare la diretta?"))return;s.disabled=true;e.textContent="";
    db.rpc("fm_cancella_diretta",{p_id:d.id}).then(function(x){if(x&&x.error){s.disabled=false;e.textContent=dtErr(x.error);return;}
      cache.dirette=null;intRadio();},function(z){s.disabled=false;e.textContent=errore(z);});};
}

/* chi può andare in diretta: nucleo e ruoli sempre; gli altri li attiva il nucleo (SQL 335, come in Persone) */
function rdPermessi(){
  var box=$("#rd-perm");if(!box)return;
  Promise.all([
    db.rpc("fm_diretta_permessi").then(function(r){return r&&!r.error?(r.data||[]).map(function(x){return (x&&x.fm_diretta_permessi)||x;}):null;},function(){return null;}),
    tutteLePersone?Promise.resolve(tutteLePersone):leggiTutti(function(){return db.from("persone_pubbliche").select("id,nome").order("nome").order("id");}).then(function(r){tutteLePersone=(r&&!r.error&&r.data)||[];tutteLePersone.forEach(function(p){nomi[p.id]=p.nome||"";});return tutteLePersone;},function(){return [];})
  ]).then(function(v){var box=$("#rd-perm");if(!box)return;
    if(v[0]===null){box.innerHTML='<p class="nota">Non risponde, riprova tra poco.</p>';return;}
    var ha={};v[0].forEach(function(id){ha[id]=1;});
    var nome=function(id){return nomi[id]||((v[1]||[]).filter(function(p){return p.id===id;})[0]||{}).nome||"";};
    box.innerHTML='<p class="rd-nota">Nucleo e ruoli sempre; gli altri se li attivi tu.</p>'+
      v[0].map(function(id){return '<div class="rd-r"><div class="rd-t"><b>'+esc(nome(id))+'</b><small>Attivato.</small></div><button type="button" class="rd-l" data-rd-p="'+esc(id)+'" data-dai="0">Togli</button></div>';}).join("")+
      '<input type="search" class="rd-in" id="rd-cerca" autocomplete="off" placeholder="Cerca una persona" aria-label="Cerca una persona"><div id="rd-trova"></div>';
    function lega(c){c.querySelectorAll("[data-rd-p]").forEach(function(b){b.onclick=function(){b.disabled=true;
      db.rpc("fm_diretta_permesso",{p_persona:b.getAttribute("data-rd-p"),p_dai:b.getAttribute("data-dai")==="1"}).then(function(x){
        if(x&&(x.error||(x.data&&x.data!=="ok"))){b.disabled=false;b.insertAdjacentHTML("afterend",'<p class="dt-e">'+esc(x.error?dtErr(x.error):x.data)+'</p>');return;}
        rdPermessi();},function(){b.disabled=false;});};});}
    lega(box);
    var q=$("#rd-cerca");q.oninput=function(){var n=q.value.trim().toLowerCase(),t=$("#rd-trova");
      t.innerHTML=n?(v[1]||[]).filter(function(p){return !ha[p.id]&&String(p.nome||"").toLowerCase().indexOf(n)>=0;}).slice(0,8).map(function(p){
        return '<div class="rd-r"><div class="rd-t"><b>'+esc(p.nome||"")+'</b></div><button type="button" class="rd-l" data-rd-p="'+esc(p.id)+'" data-dai="1">Attiva</button></div>';}).join(""):"";
      lega(t);};
  });
}

document.head.insertAdjacentHTML("beforeend","<style>"+
":root{--fm-radio:#E5484D}"+
".rd{display:flex;flex-direction:column;gap:8px}"+
".rd #ab-dir .vai-dir,.rd #vai-dir{background:#E5484D;color:#fff;border-radius:99px;margin:0;box-shadow:0 10px 30px rgba(229,72,77,.4)}"+
".rd #ab-dir .dt-f{background:rgba(255,255,255,.05);border-color:rgba(229,72,77,.45)}.rd #ab-dir .dt-f .vai-dir{background:#E5484D;color:#fff}"+
".rd-vuoto{display:block;width:100%;min-height:52px;padding:0 16px;border-radius:99px;border:1px solid rgba(212,175,106,.5);background:none;color:#F5F0E6;font:600 18px 'DM Sans',system-ui,sans-serif;cursor:pointer}"+
".rd-sez{margin:14px 2px 0;font-size:14px;letter-spacing:.12em;text-transform:uppercase;color:rgba(245,240,230,.65)}"+
".rd-nota{margin:0 2px;font-size:15px;color:rgba(245,240,230,.72)}"+
".rd-r{display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1)}"+
".rd-t{flex:1;min-width:0;overflow-wrap:anywhere}.rd-t b{font-weight:600;font-size:17px}.rd-t small{display:block;margin-top:2px;font-size:14px;color:rgba(245,240,230,.7)}"+
".rd-et{display:inline-block;margin-right:6px;padding:2px 8px;border-radius:99px;font-size:12px;vertical-align:2px;background:rgba(141,191,94,.2);color:#8DBF5E}.rd-et.tm{background:rgba(111,168,214,.2);color:#6FA8D6}"+
".rd-l{flex:none;background:none;border:0;padding:8px 2px;color:#D4AF6A;font:600 16px 'DM Sans',system-ui,sans-serif;text-decoration:none;cursor:pointer;white-space:nowrap}.rd-l:disabled{opacity:.5}"+
".rd label{display:block;margin:6px 2px 0;font-size:15px;color:rgba(245,240,230,.7)}"+
".rd-in{width:100%;box-sizing:border-box;min-height:48px;padding:10px 12px;border-radius:12px;border:1px solid rgba(212,175,106,.35);background:#0e1838;color:#F5F0E6;font:17px 'DM Sans',system-ui,sans-serif;color-scheme:dark}"+
".rd-due{display:flex;gap:10px}.rd-due>div{flex:1;min-width:0}"+
".rd-scelte{display:flex;flex-direction:column;gap:6px}.rd-scelte #rd-team{margin-top:2px}"+
".rd .rd-sc{display:flex;gap:10px;align-items:flex-start;margin:0;padding:10px 12px;border-radius:12px;border:1px solid rgba(212,175,106,.3);color:#F5F0E6;font-size:17px;cursor:pointer}"+
".rd .rd-sc:has(input:checked){border-color:#D4AF6A;background:rgba(212,175,106,.12)}.rd-sc input{margin-top:4px;accent-color:#D4AF6A}.rd-sc small{display:block;font-size:14px;color:rgba(245,240,230,.65)}"+
".rd-ok{width:100%;margin-top:12px;border-radius:99px}"+
".rd-t .dt-e{margin:4px 0 0;font-size:15px;color:#E07A5F}.rd-t .dt-e:empty{display:none}"+
"@media(min-width:768px){.rd-r{padding:14px 18px}}"+
"</style>");
