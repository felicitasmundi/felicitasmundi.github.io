/* BOZZE CON LINK DA MOSTRARE · SQL 438 · thread «Creare le bozze con link da mostrare» (21/12/2026, piano approvato da Gab).
   Un articolo si salva come bozza dall'ultimo passo di Pubblica: riceve un link segreto (bozza/?c=<codice>, che porta qui con ?bozza=<codice>).
   Chi apre il link vede l'articolo dentro l'app, com'è davvero, con la riga «Bozza» in alto; senza il link non si trova
   (la bozza resta «solo me»: fuori da Lunario, Cerca, Cervello, mail e Google).
   Poi si decide da qui, da Pubblica (tessera «Bozze») o da Integrator: Pubblica (ruolo e nucleo) o Proponi al team (karma yoga), Modifica, Scarta.
   Scartata: resta nel cestino 30 giorni e si può riprendere. */
var BZ={codice:null,dati:undefined,err:false,dopo:false,teams:null};
var BZ_SITO="https://app.felicitasmundi.com",BZ_NEXUS=BZ_SITO+"/communitas-aeterna-prova/anteprima-nexus.jpg";
function bzLink(c){return BZ_SITO+"/bozza/?c="+encodeURIComponent(c);}
function bzLeggi(){return db?db.rpc("fm_bozza_leggi",{p_codice:BZ.codice}).then(function(r){
    if(r&&r.error){BZ.err=true;return;}BZ.err=false;BZ.dati=(r&&r.data&&r.data[0])||null;},function(){BZ.err=true;}):Promise.resolve();}
/* prima il contenuto: con ?bozza= la pagina è la bozza, e si legge subito, senza aspettare di sapere chi è entrato */
(function(){try{var c=new URLSearchParams(location.search).get("bozza");if(!c||!/^[0-9a-f]{32}$/.test(c))return;
  BZ.codice=c;vista="bozza";
  bzLeggi().then(function(){if(vista==="bozza")vBozza(true);});}catch(e){}})();

function vBozza(primo){
  var c=$("#corpo");if(!c)return;
  /* dopo l'accesso si rilegge una volta, per i tasti di chi la può pubblicare o cambiare */
  if(!primo&&!BZ.dopo&&io.id){BZ.dopo=true;bzLeggi().then(function(){if(vista==="bozza")vBozza(true);});}
  if(BZ.dati===undefined){
    if(BZ.err){c.innerHTML='<div class="abx bz"><p class="pb-tenue">Non si riesce a leggere adesso.</p><button type="button" class="abx-oro" id="bz-riprova">Riprova</button></div>';
      $("#bz-riprova").onclick=function(){c.innerHTML='<div class="abx bz"><p class="pb-tenue">Un momento…</p></div>';bzLeggi().then(function(){vBozza(true);});};}
    else c.innerHTML='<div class="abx bz"><p class="pb-tenue">Un momento…</p></div>';
    return;}
  var o=BZ.dati;
  if(!o){c.innerHTML='<div class="abx bz"><div class="pb-fatto abx-v"><b>Questa bozza non c\'è più</b><small>Chi l\'ha scritta l\'ha tolta.</small></div>'+
      '<div class="pb-piede"><button type="button" class="abx-oro pb-avanti" id="bz-lun">Vai al Lunario</button></div></div>';
    $("#bz-lun").onclick=function(){vai("giornale");};return;}
  /* uscita: il link della bozza porta all'articolo vero */
  if(o.stato==="uscito"){location.replace("strumento.html?v=giornale&articolo="+encodeURIComponent(o.id));return;}
  apriA["gz"+o.id]=true;
  /* l'articolo come esce nel Lunario (stessa matrice); tipo «bozza» = niente tasti di visibilità e cancella del Lunario */
  var x={o:{id:o.id,titolo:o.titolo,contenuto:o.contenuto,tipo:"bozza",visibilita:o.visibilita,momento:o.momento,link:o.link,
    elemento:o.elemento,immagine_url:o.immagine_url||BZ_NEXUS,immagine_alt:o.immagine_alt,autore:o.autore,orma_madre_id:o.orma_madre_id,orma_file:[]}};
  var art=gzArticolo(x,{},true).replace(/<div class="gz-su">[\s\S]*?<\/div>/,'<div class="gz-su"><button type="button" class="gz-cta gz-cta-su" id="bz-cond">Condividi</button></div>');
  /* l'articolo sta fuori da .abx (che cambia colore e carattere dei tasti): esce uguale al Lunario */
  c.innerHTML='<div class="bz"><div class="abx"><p class="bz-riga" role="status"><b>Bozza</b><span>'+(o.stato==="proposta"?'proposta al team, non ancora pubblicata':'non ancora pubblicata')+'</span></p></div>'+
    '<div class="bz-art">'+art+'</div><div class="abx"><div id="bz-az"></div><p class="pb-msg" id="bz-msg" hidden></p></div></div>';
  $("#bz-cond").onclick=function(){bzCondividi(o.titolo,BZ.codice,this);};
  bzTasti($("#bz-az"),o,BZ.codice,function(fatto){
    if(fatto==="pubblica"){location.replace("strumento.html?v=giornale&articolo="+encodeURIComponent(o.id));return;}
    if(fatto==="scarta"){BZ.dati=null;vBozza(true);return;}
    bzLeggi().then(function(){vBozza(true);});},"#bz-msg");
}
function bzCondividi(tit,codice,b){var u=bzLink(codice);
  if(navigator.share){navigator.share({title:tit||"FelicitasMundi",url:u}).catch(function(){});return;}
  if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){if(b){b.textContent="Copiato";setTimeout(function(){b.textContent="Condividi";},1500);}},function(){});}
function bzCopia(codice,b){var u=bzLink(codice);
  if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){b.textContent="Link copiato";setTimeout(function(){b.textContent="Copia link";},1600);},function(){prompt("Link",u);});
  else prompt("Link",u);}

/* I tasti di una bozza, uguali qui, in Pubblica e in Integrator. poi(cosa) dopo che è andata. */
function bzTasti(box,o,codice,poi,msg){
  if(!box)return;
  var pub=o.posso_pubblicare,mod=o.posso_modificare,prop=o.mia&&!pub&&o.stato==="bozza";
  if(!pub&&!mod&&!prop){box.innerHTML="";return;}
  box.innerHTML='<div class="bz-tasti">'+
    (pub?'<button type="button" class="abx-oro" data-bz="pubblica">Pubblica</button>':prop?'<button type="button" class="abx-oro" data-bz="proponi">Proponi al team</button>':'')+
    (mod?'<button type="button" class="pb-dopo vuoto" data-bz="modifica">Modifica</button>':'')+
    '<button type="button" class="pb-dopo vuoto" data-bz="copia">Copia link</button>'+
    (mod?'<button type="button" class="pb-dopo vuoto bz-scarta" data-bz="scarta">Scarta</button>':'')+'</div><div class="bz-team" hidden></div>';
  function dici(t,err){if(typeof msg==="string")mostra(msg,t,err);else if(msg){msg.textContent=t;msg.hidden=!t;msg.classList.toggle("err",!!err);}}
  function fai(fn,arg,cosa){box.querySelectorAll("button").forEach(function(b){b.disabled=true;});dici("Un momento…");
    db.rpc(fn,arg).then(function(r){if(r&&r.error){box.querySelectorAll("button").forEach(function(b){b.disabled=false;});dici(errore(r.error),true);return;}
      dici("");cache.obiettivi=null;poi(cosa);},function(e){box.querySelectorAll("button").forEach(function(b){b.disabled=false;});dici(errore(e),true);});}
  box.querySelectorAll("[data-bz]").forEach(function(b){b.onclick=function(){var k=b.getAttribute("data-bz");
    if(k==="copia"){bzCopia(codice,b);return;}
    if(k==="modifica"){bzModifica(o,codice);return;}
    if(k==="pubblica"){fai("fm_bozza_pubblica",{p_id:o.id},"pubblica");return;}
    if(k==="scarta"){if(b.getAttribute("data-sicuro")){fai("fm_bozza_scarta",{p_id:o.id},"scarta");return;}
      b.setAttribute("data-sicuro","1");b.textContent="Tocca ancora per scartare";setTimeout(function(){if(b.isConnected){b.removeAttribute("data-sicuro");b.textContent="Scarta";}},4000);return;}
    if(k==="proponi"){var w=box.querySelector(".bz-team");bzTeam(w,o.team_id,function(t){fai("fm_bozza_proponi",{p_id:o.id,p_team:t},"proponi");});}
  };});
}
/* il team a cui proporre: quello già scelto, oppure si sceglie */
function bzTeam(w,gia,manda){
  function disegna(l){l=(l||[]).filter(function(t){return t&&t.team_id;});
    if(!l.length){w.hidden=false;w.innerHTML='<p class="pb-tenue">Non sei ancora in un team.</p>';return;}
    if(gia&&l.some(function(t){return t.team_id===gia;})){manda(gia);return;}
    if(l.length===1){manda(l[0].team_id);return;}
    w.hidden=false;w.innerHTML='<label class="pb-et" for="bz-tm">Team</label><select class="pb-campo pb-riga" id="bz-tm">'+l.map(function(t){return '<option value="'+esc(t.team_id)+'">'+esc(t.nome||"")+'</option>';}).join("")+'</select>'+
      '<div class="pb-piede"><button type="button" class="abx-oro pb-avanti" id="bz-tm-ok">Proponi</button></div>';
    w.querySelector("#bz-tm-ok").onclick=function(){manda(w.querySelector("#bz-tm").value);};
    try{w.scrollIntoView({block:"center",behavior:"smooth"});}catch(e){}}
  if(BZ.teams){disegna(BZ.teams);return;}
  db.rpc("fm_miei_team").then(function(r){BZ.teams=(r&&!r.error&&r.data)||[];disegna(BZ.teams);},function(){disegna([]);});
}
/* Modifica: la bozza torna nei passi di Pubblica, con tutto quello che aveva */
function bzModifica(o,codice){
  abxChiudi();pbAzzera();
  M.tipo="articolo";M.passo=1;M.tit=o.titolo||"";M.tx=o.contenuto||"";M.link=o.link||"";M.apriLink=!!o.link;
  M.fotoUrl=o.immagine_url||"";M.fotoVista=o.immagine_url||"";
  M.vis=(o.per_chi||o.visibilita)==="vicinato"?"vicinato":"pubblico";M.team=o.team_id||"";M.firma=o.autore||"";
  M.bozza={id:o.id,codice:codice};
  if(vista==="megafono"){vMegafono();window.scrollTo(0,0);}else vai("megafono");
}

/* Pubblica · ultimo passo: «Salva come bozza» c'è per gli articoli che escono nel Lunario (non per «Solo il team») */
function pbBozzaSi(){return M.tipo==="articolo"&&M.vis!=="team";}
/* salva la bozza; poi: "" = resta bozza, "pubblica" = esce, "proponi" = va al team */
function pbMandaBozza(poi){
  var bs=$("#pb-bz-salva"),av=$("#pb-av"),bt=[bs,av].filter(Boolean),testi=bt.map(function(b){return b.textContent;});
  bt.forEach(function(b){b.disabled=true;});(poi?av:bs).textContent="Un momento…";
  function sbaglio(e){bt.forEach(function(b,i){b.disabled=false;b.textContent=testi[i];});mostra("#pb-msg",(e&&e.message&&!/PGRST|schema/i.test(e.message))?e.message:errore(e),true);}
  var link=M.link||"",testo=M.tx;
  if(!link){var dentro=primoLink(testo);if(dentro){link=dentro;testo=testo.replace(dentro,"").replace(/[ \t]+/g," ").trim()||M.tx;}}
  var firma=pbGuido()&&M.firma&&M.firma.split(/\s+/).length>=2?M.firma.slice(0,80):null;
  var b=null;
  pbCaricaFoto().then(function(url){
    return db.rpc("fm_bozza_salva",{p_id:M.bozza?M.bozza.id:null,p_titolo:M.tit||"",p_testo:testo,p_link:link||null,p_immagine:url,
      p_vis:M.vis,p_team:M.team||null,p_autore:firma,p_voce:(M.voce&&M.voce.voce_id)||null});
  }).then(function(r){if(r&&r.error)throw r.error;b=r&&r.data&&r.data[0];if(!b||!b.id)throw {message:"Non è andato, riprova tra poco."};
    M.bozza={id:b.id,codice:b.codice};
    if(ytId(link)&&typeof ytChiedi==="function")ytChiedi(b.id);
    return pbCaricaAllegati(b.id);
  }).then(function(male){M.file=[];
    if(poi==="pubblica")return db.rpc("fm_bozza_pubblica",{p_id:b.id}).then(function(r){if(r&&r.error)throw r.error;M.fatto={id:b.id,proposta:false,male:male};});
    if(poi==="proponi")return db.rpc("fm_bozza_proponi",{p_id:b.id,p_team:M.team||null}).then(function(r){if(r&&r.error)throw r.error;M.fatto={id:b.id,proposta:true,male:male};});
    M.fatto={bozza:{id:b.id,codice:b.codice},male:male};
  }).then(function(){try{localStorage.removeItem(PB_BOZZA);}catch(e){}cache.obiettivi=null;vMegafono();window.scrollTo(0,0);}).catch(sbaglio);
}
function pbFattoBozza(c,f){
  var cod=f.bozza.codice;
  c.innerHTML='<div class="abx pb">'+pbTesta("Lunario","Bozza salvata",'<button type="button" class="abx-cond" id="pb-cond">Condividi</button>')+
    '<div class="pb-fatto abx-v"><span class="pb-seg" aria-hidden="true">✓</span><b>'+esc(M.tit||"")+'</b><small>La vede solo chi ha il link.'+
      (f.male?' '+(f.male===1?'Un allegato non è passato.':f.male+' allegati non sono passati.'):'')+'</small>'+
      '<span class="bz-url">'+esc(bzLink(cod))+'</span></div>'+
    '<div class="pb-piede"><button type="button" class="pb-dopo vuoto" id="pb-bz-copia">Copia link</button><button type="button" class="abx-oro pb-avanti" id="pb-bz-apri">Apri la bozza</button></div>'+
    '<div class="pb-piede"><button type="button" class="pb-dopo vuoto pb-avanti" id="pb-bz-tutte">Le bozze</button></div></div>';
  $("#pb-cond").onclick=function(){bzCondividi(M.tit,cod,this);};
  $("#pb-bz-copia").onclick=function(){bzCopia(cod,this);};
  $("#pb-bz-apri").onclick=function(){location.href="strumento.html?bozza="+cod;};
  $("#pb-bz-tutte").onclick=function(){pbAzzera();vMegafono();bzLista();};
}

/* Tessera «Bozze» (Pubblica) con il numero; dentro: l'elenco */
function bzTessera(sel){
  if(!db||!io.id)return;
  db.rpc("fm_bozze").then(function(r){var box=$(sel);if(!box||!r||r.error)return;
    var l=r.data||[],vive=l.filter(function(x){return !x.scartata_il;});if(!l.length){box.innerHTML="";return;}
    box.innerHTML='<div class="abx-op"><button type="button" class="abx-tile" id="bz-tess" style="--k:var(--fm-acqua)"><strong>'+vive.length+'</strong><b>Bozze</b></button></div>';
    $("#bz-tess").onclick=function(){bzLista(l);};},function(){});
}
function bzLista(l){
  var cc=abxFoglio("Bozze",'<p class="pb-tenue">Un momento…</p>',"acqua");
  function disegna(l){
    var vive=l.filter(function(x){return !x.scartata_il;}),via=l.filter(function(x){return x.scartata_il;});
    cc.innerHTML=(vive.length?'':'<p class="pb-tenue">Nessuna bozza. Si salva dall\'ultimo passo di Pubblica.</p>')+
      vive.map(function(x){var vis=x.per_chi==="vicinato"?"Solo vicinati":"Per tutti";
        return '<div class="pb-pr abx-v" data-bzl="'+esc(x.id)+'"><img class="pb-cop" src="'+esc(x.immagine_url||PB_NEXUS)+'" alt="">'+
          '<span class="pb-et">'+(x.stato==="proposta"?'Proposta al team · ':'')+vis+(x.team?' · '+esc(x.team):'')+'</span>'+
          '<b>'+esc(x.titolo||"")+'</b><p>'+esc(String(x.contenuto||"").slice(0,220))+'</p>'+
          '<a class="bz-apri" href="strumento.html?bozza='+esc(x.codice)+'">Apri la bozza ›</a><div class="bz-az"></div><p class="pb-msg" hidden></p></div>';}).join("")+
      (via.length?'<p class="abx-et bz-cest">Scartate · si tolgono dopo 30 giorni</p>'+via.map(function(x){
        return '<div class="pb-pr abx-v bz-via" data-bzv="'+esc(x.id)+'"><b>'+esc(x.titolo||"")+'</b><div class="pb-piede"><button type="button" class="pb-dopo vuoto" data-rip="1">Riprendi</button></div><p class="pb-msg" hidden></p></div>';}).join(""):'');
    cc.querySelectorAll("[data-bzl]").forEach(function(d){var x=l.filter(function(y){return y.id===d.getAttribute("data-bzl");})[0];
      bzTasti(d.querySelector(".bz-az"),x,x.codice,function(fatto){
        var m=d.querySelector(".pb-msg");
        if(fatto==="pubblica"){d.querySelector(".bz-az").innerHTML='<b class="pb-ok">Nel Lunario di oggi</b>';return;}
        if(fatto==="proponi"){d.querySelector(".bz-az").innerHTML='<b class="pb-ok">Proposta al team</b>';return;}
        if(fatto==="scarta"){d.querySelector(".bz-az").innerHTML='<b class="pb-ok">Scartata</b>';d.querySelector(".bz-apri").remove();}
        if(m)m.hidden=true;},d.querySelector(".pb-msg"));});
    cc.querySelectorAll("[data-bzv]").forEach(function(d){d.querySelector("[data-rip]").onclick=function(){var b=this;b.disabled=true;
      db.rpc("fm_bozza_ripristina",{p_id:d.getAttribute("data-bzv")}).then(function(r){if(r&&r.error){b.disabled=false;var m=d.querySelector(".pb-msg");m.textContent=errore(r.error);m.hidden=false;return;}
        carica();},function(){b.disabled=false;});};});
  }
  function carica(){db.rpc("fm_bozze").then(function(r){if(!r||r.error){cc.innerHTML='<p class="pb-tenue">Non si riesce a leggere adesso.</p>';return;}disegna(r.data||[]);},
    function(){cc.innerHTML='<p class="pb-tenue">Non si riesce a leggere adesso.</p>';});}
  if(l)disegna(l);else carica();
}
/* Integrator › Gestionale › Indice: le bozze, per nucleo e ruoli */
function geBozze(metti){
  if(!db||!intScrive())return;
  db.rpc("fm_bozze").then(function(r){
    if(vista!=="integrator"||!r||r.error)return;var l=r.data||[],n=l.filter(function(x){return !x.scartata_il;}).length;if(!l.length)return;
    metti("#int-ge-bz",'<button type="button" class="abx-cd int-pieno" id="int-bz" style="--k:var(--fm-acqua)"><span class="abx-su"><strong class="int-n">'+n+'</strong><span class="abx-fr">›</span></span><b>Bozze</b><small>Da mostrare</small></button>');
    var b=$("#int-bz");if(b)b.onclick=function(){bzLista();};
  },function(){});
}

document.head.insertAdjacentHTML("beforeend","<style>"+
".bz-riga{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0;padding:12px 16px;border-radius:18px;border:1px solid rgba(111,168,214,.55);background:linear-gradient(140deg,rgba(111,168,214,.16),rgba(255,255,255,.04))}"+
".bz-riga b{padding:3px 12px;border-radius:99px;background:#6FA8D6;color:#0a1430;font-size:15px;letter-spacing:.12em;text-transform:uppercase}"+
".bz-riga span{font-size:17px;color:#F5F0E6}"+
".bz{display:flex;flex-direction:column;gap:14px;max-width:640px;width:100%;margin:0 auto;box-sizing:border-box}.bz>.abx:empty{display:none}"+
".bz-art .gz-card{margin:0}.bz-art .gz-apri{display:none}"+
".bz-tasti{display:flex;flex-wrap:wrap;gap:10px}.bz-tasti>*{flex:1 1 140px;min-height:48px}"+
".bz-scarta{border-color:rgba(224,122,85,.6)!important;color:#ffcbb8!important}"+
".bz-team{display:flex;flex-direction:column;gap:8px;margin-top:10px}"+
".bz-url{display:block;max-width:100%;overflow-wrap:anywhere;font-size:15px;color:#9cc6ea}"+
".bz-apri{align-self:flex-start;color:#f3dca6;font-weight:600;font-size:16px;text-decoration:none;min-height:44px;display:inline-flex;align-items:center}"+
".bz-via{opacity:.75}.bz-via b{font-size:22px}.bz-cest{display:block;margin:22px 4px 14px}"+
".pb-salvabz{width:100%;margin-top:4px}"+
"</style>");
