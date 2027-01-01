/* ═══ PUBBLICA · Articolo e Dono · scambio, un passo alla volta · thread «Rifare la pagina dove si scrive un articolo» (12/12/2026) ═══
   Prende il posto del vecchio Megafono (tessere Dono, Articolo, Festa, Obiettivo, Diretta, Lezione e modulo lungo).
   Festa, Obiettivo e Diretta hanno i loro tasti in Abitare; la Lezione non si usa più (Praticantato a calendario).
   Chi pubblica: ruolo e nucleo pubblicano; karma yoga propone al team (SQL 395, conferma chi ha un ruolo nel team).
   Per chi è: Per tutti · Solo vicinati · Solo il team (Solo il team = messaggio nella chat del team).
   Copertina intera (senza foto il Nexus), firma nome e cognome, voce del Cervello con la proposta dell'AI quando c'è. */
var M={tipo:"",passo:1,foto:null,fotoVista:"",fotoUrl:"",bozza:null,tit:"",tx:"",link:"",apriLink:false,file:[],rec:null,vis:"pubblico",team:"",firma:"",voce:null,voci:null,msg:"",fatto:null,teams:null,proposte:null};
var PB_BOZZA="fm-pubblica-bozza",PB_CERV=null;
/* il passo Cervello c'è solo quando la funzione del Cervello è online (thread Cervello) */
function pbSondaCervello(){if(PB_CERV!==null)return;PB_CERV=true;
  db.rpc("fm_cervello_proponi_voce",{p_titolo:"",p_testo:"",p_quanti:1}).then(function(r){if(!r||r.error){PB_CERV=false;if(vista==="megafono"&&M.tipo==="articolo"&&!M.fatto)vMegafono();}},function(){PB_CERV=false;});}
var PB_NEXUS="anteprima-nexus.jpg";
var PB_VIS=[["pubblico","Per tutti","anche chi non è entrato"],["vicinato","Solo vicinati","chi è in un vicinato"],["team","Solo il team","nella chat del team"]];
var PB_IC={
  art:'<path d="M5 4h11l3 3v13H5z"/><path d="M8 9h8M8 13h8M8 17h5"/>',
  dono:'<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13"/><path d="M12 7c-2-4-6-4-6-1s4 1 6 1c2 0 6 2 6-1s-4-3-6 1"/>',
  foto:'<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="12" cy="12" r="3.4"/><path d="M8 5l1.5-2h5L16 5"/>',
  video:'<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/>',
  voc:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
  doc:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>',
  cerca:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'};
function pbIc(k,el){return '<svg class="pb-ic" viewBox="0 0 24 24" aria-hidden="true"'+(el?' style="--k:var(--fm-'+el+')"':'')+'>'+PB_IC[k]+'</svg>';}
function pbGuido(){return !!(io.nucleo||(io.ruoli||[]).length);}
function pbPuo(){return pbGuido()||(io.grado&&io.grado!=="ospite");}
function pbSalva(){try{localStorage.setItem(PB_BOZZA,JSON.stringify({tipo:M.tipo,tit:M.tit,tx:M.tx,link:M.link,vis:M.vis,team:M.team}));}catch(e){}}
function pbLeggiBozza(){try{var b=JSON.parse(localStorage.getItem(PB_BOZZA)||"null");if(b&&b.tipo&&(b.tit||b.tx)){["tipo","tit","tx","link","vis","team"].forEach(function(k){if(b[k])M[k]=b[k];});M.passo=1;}}catch(e){}}
function pbAzzera(){if(M.fotoVista)try{URL.revokeObjectURL(M.fotoVista);}catch(e){}
  M.tipo="";M.passo=1;M.foto=null;M.fotoVista="";M.fotoUrl="";M.bozza=null;M.tit="";M.tx="";M.link="";M.apriLink=false;M.file=[];M.vis="pubblico";M.voce=null;M.voci=null;M.msg="";M.fatto=null;
  try{localStorage.removeItem(PB_BOZZA);}catch(e){}}
function pbPassi(){
  if(M.tipo==="karma_yoga")return ["dono","chi"];
  var p=["foto","parole"];if(PB_CERV!==false&&M.voci!==false)p.push("cervello");p.push("chi","anteprima");return p;}
function pbTesta(sopra,tit,destra){return '<div class="abx-testa"><div><span class="abx-sopra">'+esc(sopra)+'</span><h1>'+esc(tit)+'</h1></div>'+(destra||'')+'</div>';}

function pbCondividi(){var b0=$("#pb-cond");if(!b0)return;b0.onclick=function(){var u="https://app.felicitasmundi.com/communitas-aeterna-prova/strumento.html?v=megafono";
    if(navigator.share){navigator.share({title:"Pubblica · FelicitasMundi",url:u}).catch(function(){});return;}
    if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){var b=$("#pb-cond");if(b){b.textContent="Copiato";setTimeout(function(){if($("#pb-cond"))$("#pb-cond").textContent="Condividi";},1500);}});};}
function vMegafono(){
  var c=$("#corpo");
  if(M.tipo==="articolo"&&!M.tit&&!M.tx&&M.passo===1&&!M.foto)pbLeggiBozza();
  if(M.tipo&&M.tipo!=="articolo"&&M.tipo!=="karma_yoga")M.tipo="";
  if(!io.id){c.innerHTML='<div class="abx pb">'+pbTesta("Abitare","Pubblica",'<button type="button" class="abx-cond" id="pb-cond">Condividi</button>')+'<div class="pb-porta abx-v chiusa" style="--k:var(--fm-oro)"><b>Si pubblica da dentro</b><small>Si entra col codice che arriva per mail.</small><a class="abx-oro pb-entra" href="'+ENTRA+'">Entra</a></div></div>';pbCondividi();return;}
  if(!M.tipo||!pbPuo()){pbPorte(c);return;}
  if(M.tipo==="articolo")pbSondaCervello();
  if(M.fatto){pbFatto(c);return;}
  var passi=pbPassi();if(M.passo>passi.length)M.passo=passi.length;if(M.passo<1)M.passo=1;
  var qui=passi[M.passo-1],tot=passi.length;
  var tit=M.tipo==="karma_yoga"?"Dono · scambio":"Nuovo articolo";
  var nomi={foto:["Copertina","La foto"],parole:["Parole","Titolo e testo"],cervello:["Coscienza","Dove si ritrova"],chi:["Chi lo legge","Per chi è"],anteprima:["Anteprima","Così esce"],dono:["Cosa offri","Foto e descrizione"]};
  var h='<div class="abx pb">'+pbTesta("Lunario",tit,'<button type="button" class="pb-chiudi" id="pb-chiudi">Chiudi</button>')+
    '<div class="pb-passi" aria-hidden="true">'+passi.map(function(x,i){return '<i'+(i<M.passo?' class="f"':'')+'></i>';}).join("")+'</div>'+
    '<p class="pb-quale">'+M.passo+' di '+tot+' · '+esc(nomi[qui][0])+'</p><h2 class="pb-dom">'+esc(nomi[qui][1])+'</h2>'+
    '<div id="pb-corpo"></div><p class="pb-msg" id="pb-msg" role="status" aria-live="polite"'+(M.msg?'':' hidden')+'>'+esc(M.msg)+'</p>'+
    (M.passo===tot&&pbBozzaSi()?'<button type="button" class="pb-dopo vuoto pb-salvabz" id="pb-bz-salva">'+(M.bozza?'Salva la bozza':'Salva come bozza')+'</button>':'')+
    '<div class="pb-piede">'+(M.passo>1?'<button type="button" class="pb-dopo vuoto" id="pb-ind">Indietro</button>':'')+'<button type="button" class="abx-oro pb-avanti" id="pb-av">'+
      (M.passo<tot?'Avanti':(pbGuido()&&M.vis!=="team"?'Pubblica':M.vis==="team"?'Manda al team':'Proponi al team'))+'</button></div></div>';
  c.innerHTML=h;
  $("#pb-chiudi").onclick=function(){if(M.rec)return;if(M.bozza)pbAzzera();else pbSalva();M.tipo="";M.msg="";vai("obiettivi");};
  var ind=$("#pb-ind");if(ind)ind.onclick=function(){if(M.rec)return;pbLeggi();M.msg="";M.passo--;vMegafono();window.scrollTo(0,0);};
  $("#pb-av").onclick=function(){if(M.rec)return;pbLeggi();var e=pbControlla(qui);if(e){M.msg=e;mostra("#pb-msg",e,true);return;}
    M.msg="";pbSalva();if(M.passo<tot){M.passo++;vMegafono();window.scrollTo(0,0);}else if(M.bozza&&M.vis!=="team")pbMandaBozza(pbGuido()?"pubblica":"proponi");else pbManda();};
  var bs=$("#pb-bz-salva");if(bs)bs.onclick=function(){if(M.rec)return;pbLeggi();var e=pbControlla(qui);if(e){M.msg=e;mostra("#pb-msg",e,true);return;}M.msg="";pbSalva();pbMandaBozza("");};
  ({foto:pbFoto,parole:pbParole,cervello:pbCervello,chi:pbChi,anteprima:pbAnteprima,dono:pbDono})[qui]($("#pb-corpo"));
}

/* Porta d'ingresso: Articolo · Dono · scambio, e le proposte da confermare */
function pbPorte(c){
  var puo=pbPuo();
  c.innerHTML='<div class="abx pb">'+pbTesta("Abitare","Pubblica",'<button type="button" class="abx-cond" id="pb-cond">Condividi</button>')+
    '<p class="pb-frase">In questo spazio il nostro dare diventa un\'offerta all\'Esistenza.</p>'+
    '<div id="pb-prop"></div><div id="pb-bz"></div>'+
    '<div class="pb-porte">'+
      '<button type="button" class="pb-porta abx-v'+(puo?'':' chiusa')+'" data-pb="articolo" style="--k:var(--fm-aria)">'+pbIc("art")+'<b>Articolo</b>'+(puo?'':'<small>Si apre col Karma Yoga.</small>')+'</button>'+
      '<button type="button" class="pb-porta abx-v'+(puo?'':' chiusa')+'" data-pb="karma_yoga" style="--k:var(--fm-terra)">'+pbIc("dono")+'<b>Dono · scambio</b>'+(puo?'':'<small>Si apre col Karma Yoga.</small>')+'</button>'+
    '</div></div>';
  pbCondividi();
  c.querySelectorAll("[data-pb]").forEach(function(b){b.onclick=function(){if(!puo)return;var t=b.getAttribute("data-pb");
    if(M.tipo!==t){pbAzzera();M.tipo=t;}M.passo=1;M.msg="";vMegafono();window.scrollTo(0,0);};});
  if(puo){pbProposte();if(typeof bzTessera==="function")bzTessera("#pb-bz");}
}
function pbProposte(){
  db.rpc("fm_proposte").then(function(r){var box=$("#pb-prop");if(!box||!r||r.error||!r.data||!r.data.length)return;
    M.proposte=r.data;var da=r.data.filter(function(x){return x.posso&&!x.mia;}),mie=r.data.filter(function(x){return x.mia;});
    box.innerHTML='<div class="abx-op">'+(da.length?'<button type="button" class="abx-tile pieno" id="pb-p-da"><strong>'+da.length+'</strong><b>Da confermare</b></button>':'')+
      (mie.length?'<button type="button" class="abx-tile" id="pb-p-mie" style="--k:var(--fm-terra)"><strong>'+mie.length+'</strong><b>In attesa</b></button>':'')+'</div>';
    var a=$("#pb-p-da");if(a)a.onclick=function(){pbListaProposte(da,true);};
    var b=$("#pb-p-mie");if(b)b.onclick=function(){pbListaProposte(mie,false);};
  },function(){});
}
function pbListaProposte(l,posso){
  var cc=abxFoglio(posso?"Da confermare":"In attesa","","oro");
  cc.innerHTML=l.map(function(x){var vis=x.per_chi==="vicinato"?"Solo vicinati":"Per tutti";
    return '<div class="pb-pr abx-v" data-pr="'+esc(x.id)+'"><img class="pb-cop" src="'+esc(x.immagine_url||PB_NEXUS)+'" alt="">'+
      '<span class="pb-et">'+(x.tipo==="karma_yoga"?"Dono · scambio":"Articolo")+' · '+esc(x.team||"")+' · '+vis+'</span>'+
      (x.titolo?'<b>'+esc(x.titolo)+'</b>':'')+'<p>'+esc(String(x.testo||"").slice(0,280))+'</p>'+
      '<div class="pb-piede">'+(posso?'<button type="button" class="pb-dopo vuoto" data-no="1">Non ora</button><button type="button" class="abx-oro" data-si="1">Pubblica</button>':'<button type="button" class="pb-dopo vuoto" data-no="1">Ritira</button>')+'</div>'+
      '<p class="pb-msg" hidden></p></div>';}).join("");
  cc.querySelectorAll("[data-pr]").forEach(function(d){var id=d.getAttribute("data-pr"),m=d.querySelector(".pb-msg");
    function fai(fn,ok){d.querySelectorAll("button").forEach(function(b){b.disabled=true;});
      db.rpc(fn,{p_orma:id}).then(function(r){if(r&&r.error){d.querySelectorAll("button").forEach(function(b){b.disabled=false;});m.textContent=errore(r.error);m.hidden=false;return;}
        d.querySelector(".pb-piede").innerHTML='<b class="pb-ok">'+ok+'</b>';cache.obiettivi=null;},function(e){d.querySelectorAll("button").forEach(function(b){b.disabled=false;});m.textContent=errore(e);m.hidden=false;});}
    var si=d.querySelector("[data-si]");if(si)si.onclick=function(){fai("fm_conferma_proposta","Nel Lunario di oggi");};
    d.querySelector("[data-no]").onclick=function(){fai("fm_proposta_non_ora",posso?"Torna a chi l'ha scritta":"Ritirata");};});
}

/* Legge i campi del passo prima di cambiare */
function pbLeggi(){var t=$("#pb-tit");if(t)M.tit=t.value.trim();var x=$("#pb-tx");if(x)M.tx=x.value.trim();var l=$("#pb-link");if(l)M.link=l.value.trim();
  var f=$("#pb-firma");if(f)M.firma=f.value.trim();var s=$("#pb-team");if(s)M.team=s.value;}
function pbControlla(qui){
  if(qui==="parole"){if(!M.tit)return "Manca il titolo.";if(!M.tx)return "Manca il testo.";}
  if(qui==="dono"&&!M.tx)return "Manca la descrizione.";
  if((qui==="parole"||qui==="dono")&&M.link&&!/^https:\/\/\S+$/.test(M.link))return "Il link deve cominciare con https://";
  if(qui==="chi"){if((M.vis==="team"||!pbGuido())&&!M.team)return "Scegli il team.";
    if(pbGuido()&&M.vis!=="team"&&M.tipo==="articolo"&&M.firma&&M.firma.split(/\s+/).length<2)return "La firma va con nome e cognome.";}
  return "";}

/* Passo · copertina */
function pbFoto(b){
  b.innerHTML='<label class="pb-foto'+(M.fotoVista?' piena':'')+'" for="pb-f">'+(M.fotoVista?'<img src="'+esc(M.fotoVista)+'" alt="Copertina scelta"><span class="pb-cambia">Cambia foto</span>':pbIc("foto")+'<span>Aggiungi una foto</span>')+'</label>'+
    '<input class="pb-nascosto" type="file" id="pb-f" accept="image/*">'+
    (M.fotoVista?'<button type="button" class="pb-dopo vuoto pb-togli" id="pb-ft">Togli la foto</button>':'<div class="pb-def abx-v"><img src="'+PB_NEXUS+'" alt=""><span>Senza foto esce il Nexus.</span></div>');
  $("#pb-f").onchange=function(e){var f=e.target.files&&e.target.files[0];if(!f)return;
    if(!/^image\//.test(f.type||"")){mostra("#pb-msg","Qui va una foto.",true);return;}
    if(M.fotoVista)try{URL.revokeObjectURL(M.fotoVista);}catch(x){}
    M.foto=f;M.fotoVista=URL.createObjectURL(f);M.fotoUrl="";vMegafono();};
  var t=$("#pb-ft");if(t)t.onclick=function(){if(M.fotoVista)try{URL.revokeObjectURL(M.fotoVista);}catch(x){}M.foto=null;M.fotoVista="";M.fotoUrl="";vMegafono();};
}
/* Passo · parole (e allegati) */
function pbAggiunte(){
  return '<div class="pb-agg"><button type="button" id="pb-a-l" style="--k:var(--fm-fuoco)">'+pbIc("video")+'Video o link</button>'+
    '<button type="button" id="pb-a-v" style="--k:var(--fm-acqua)">'+pbIc("voc")+(M.rec?'Ferma':'Vocale')+'</button>'+
    '<label for="pb-a-d" style="--k:var(--fm-terra)">'+pbIc("doc")+'Documento</label></div>'+
    '<input class="pb-nascosto" type="file" id="pb-a-d" accept="audio/*,.m4a,.mp3,.ogg,.wav,.pdf,.doc,.docx,.odt,.txt,.rtf,.xls,.xlsx,.ods,.ppt,.pptx,.odp" multiple>'+
    '<div id="pb-link-w"'+(M.apriLink||M.link?'':' hidden')+'><input class="pb-campo pb-riga" type="url" id="pb-link" inputmode="url" autocomplete="off" placeholder="https://" value="'+esc(M.link)+'"></div>'+
    '<div class="pb-allegati" id="pb-all"></div>';}
function pbLegaAggiunte(){
  $("#pb-a-l").onclick=function(){pbLeggi();M.apriLink=true;$("#pb-link-w").hidden=false;$("#pb-link").focus();};
  $("#pb-a-v").onclick=function(){pbLeggi();pbRegistra();};
  $("#pb-a-d").onchange=function(e){[].forEach.call(e.target.files,function(f){if(M.file.length<10)M.file.push(f);});e.target.value="";pbAllegati();};
  pbAllegati();}
function pbParole(b){
  b.innerHTML='<input class="pb-campo pb-titolo" type="text" id="pb-tit" maxlength="120" autocomplete="off" placeholder="Titolo" value="'+esc(M.tit)+'">'+
    '<textarea class="pb-campo pb-testo" id="pb-tx" placeholder="Testo">'+esc(M.tx)+'</textarea>'+pbAggiunte();
  pbLegaAggiunte();
  ["pb-tit","pb-tx"].forEach(function(id){$("#"+id).addEventListener("input",function(){pbLeggi();pbSalva();});});
  if(!M.tit)$("#pb-tit").focus();
}
function pbDono(b){
  b.innerHTML='<label class="pb-foto pb-foto-b'+(M.fotoVista?' piena':'')+'" for="pb-f">'+(M.fotoVista?'<img src="'+esc(M.fotoVista)+'" alt="Foto scelta"><span class="pb-cambia">Cambia foto</span>':pbIc("foto")+'<span>Aggiungi foto</span>')+'</label>'+
    '<input class="pb-nascosto" type="file" id="pb-f" accept="image/*">'+
    '<textarea class="pb-campo pb-testo pb-testo-b" id="pb-tx" placeholder="Descrizione">'+esc(M.tx)+'</textarea>'+pbAggiunte();
  $("#pb-f").onchange=function(e){var f=e.target.files&&e.target.files[0];if(!f)return;pbLeggi();
    if(M.fotoVista)try{URL.revokeObjectURL(M.fotoVista);}catch(x){}M.foto=f;M.fotoVista=URL.createObjectURL(f);M.fotoUrl="";vMegafono();};
  pbLegaAggiunte();
  $("#pb-tx").addEventListener("input",function(){pbLeggi();pbSalva();});
}
function pbAllegati(){var el=$("#pb-all");if(!el)return;
  el.innerHTML=M.file.map(function(f,i){return '<span>'+esc(f.name||"vocale")+'<button type="button" data-via="'+i+'" aria-label="Togli">×</button></span>';}).join("");
  el.querySelectorAll("[data-via]").forEach(function(b){b.onclick=function(){M.file.splice(+b.getAttribute("data-via"),1);pbAllegati();};});}
function pbRegistra(){
  if(M.rec){M.rec.stop();return;}
  if(!navigator.mediaDevices||!window.MediaRecorder){M.msg="Il microfono qui non si apre: si può scegliere un file audio.";vMegafono();return;}
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){
    var pezzi=[];M.rec=new MediaRecorder(s);
    M.rec.ondataavailable=function(e){if(e.data.size)pezzi.push(e.data);};
    M.rec.onstop=function(){var tipo=(M.rec.mimeType||"audio/webm").split(";")[0],est=/mp4/.test(tipo)?"m4a":/ogg/.test(tipo)?"ogg":"webm";
      var d=new Date(),n="vocale-"+d.getFullYear()+String(d.getMonth()+1).padStart(2,"0")+String(d.getDate()).padStart(2,"0")+"-"+String(d.getHours()).padStart(2,"0")+String(d.getMinutes()).padStart(2,"0")+"."+est;
      try{M.file.push(new File(pezzi,n,{type:tipo}));}catch(e){var bl=new Blob(pezzi,{type:tipo});bl.name=n;M.file.push(bl);}
      s.getTracks().forEach(function(x){x.stop();});M.rec=null;M.msg="";vMegafono();};
    M.rec.start();M.msg="";vMegafono();
  }).catch(function(){M.rec=null;M.msg="Il microfono qui non si apre: si può scegliere un file audio.";vMegafono();});
}
/* Passo · voce del Cervello (proposta dell'AI; il passo c'è quando la funzione del Cervello è online) */
function pbCervello(b){
  if(M.voci===null){b.innerHTML='<p class="pb-tenue">Un momento…</p>';
    db.rpc("fm_cervello_proponi_voce",{p_titolo:M.tit,p_testo:M.tx,p_quanti:3}).then(function(r){
      if(!r||r.error||!r.data){M.voci=false;vMegafono();return;}
      M.voci=r.data;if(!M.voce&&M.voci.length)M.voce=M.voci[0];vMegafono();},function(){M.voci=false;vMegafono();});return;}
  var l=M.voci||[];
  b.innerHTML=l.map(function(v,i){var on=M.voce&&M.voce.voce_id===v.voce_id;
    return '<button type="button" class="pb-scelta'+(on?' on':'')+(i===0?' pb-ai':'')+'" data-v="'+i+'">'+(i===0?'<span class="pb-aitag">AI</span>':'')+'<span class="t"><b>'+esc(v.voce||"")+'</b><small>'+esc(v.sezione||"")+'</small></span><span class="o" aria-hidden="true"></span></button>';}).join("")+
    '<div class="pb-cerca abx-v">'+pbIc("cerca")+'<input type="search" id="pb-cv" placeholder="Cambia voce" autocomplete="off"></div><div id="pb-cv-l"></div>';
  b.querySelectorAll("[data-v]").forEach(function(x){x.onclick=function(){M.voce=l[+x.getAttribute("data-v")];vMegafono();};});
  var tm=null;$("#pb-cv").oninput=function(){var q=this.value.trim();clearTimeout(tm);if(q.length<2){$("#pb-cv-l").innerHTML="";return;}
    tm=setTimeout(function(){db.rpc("fm_cervello_proponi_voce",{p_titolo:q,p_testo:"",p_quanti:6}).then(function(r){var L=$("#pb-cv-l");if(!L||!r||r.error)return;
      L.innerHTML=(r.data||[]).map(function(v,i){return '<button type="button" class="pb-scelta" data-c="'+i+'"><span class="t"><b>'+esc(v.voce||"")+'</b><small>'+esc(v.sezione||"")+'</small></span><span class="o" aria-hidden="true"></span></button>';}).join("");
      L.querySelectorAll("[data-c]").forEach(function(x){x.onclick=function(){var v=r.data[+x.getAttribute("data-c")];M.voci=[M.voci[0]].concat([v]).filter(Boolean);M.voce=v;vMegafono();};});});},300);};
}
/* Passo · per chi è, team, firma */
function pbChi(b){
  var g=pbGuido();
  if(!M.firma)M.firma=[io.nome,io.cognome].filter(Boolean).join(" ").trim();
  b.innerHTML=PB_VIS.map(function(v){return '<button type="button" class="pb-scelta'+(M.vis===v[0]?' on':'')+'" data-vis="'+v[0]+'"><span class="t"><b>'+v[1]+'</b><small>'+v[2]+'</small></span><span class="o" aria-hidden="true"></span></button>';}).join("")+
    '<div id="pb-team-w"></div>'+
    (g&&M.vis!=="team"&&M.tipo==="articolo"?'<label class="pb-firma abx-v"><i aria-hidden="true"></i><span class="t"><small>Firma</small><input type="text" id="pb-firma" maxlength="80" autocomplete="off" value="'+esc(M.firma)+'"></span></label>':'')+
    (!g&&M.vis!=="team"?'<p class="pb-tenue">Lo conferma chi ha un ruolo nel team.</p>':'');
  b.querySelectorAll("[data-vis]").forEach(function(x){x.onclick=function(){pbLeggi();M.vis=x.getAttribute("data-vis");vMegafono();};});
  if(M.vis==="team"||!g)pbTeamScelta();
}
function pbTeamScelta(){
  var w=$("#pb-team-w");if(!w)return;
  function disegna(l){l=(l||[]).filter(function(t){return t&&t.team_id;});
    if(!l.length){w.innerHTML='<p class="pb-tenue">Non sei ancora in un team.</p>';return;}
    if(!M.team||!l.some(function(t){return t.team_id===M.team;}))M.team=l[0].team_id;
    w.innerHTML='<label class="pb-et" for="pb-team">Team</label><select class="pb-campo pb-riga" id="pb-team">'+l.map(function(t){return '<option value="'+esc(t.team_id)+'"'+(t.team_id===M.team?' selected':'')+'>'+esc(t.nome||"")+'</option>';}).join("")+'</select>';
    $("#pb-team").onchange=function(){M.team=this.value;pbSalva();};}
  if(M.teams){disegna(M.teams);return;}
  w.innerHTML='<p class="pb-tenue">Un momento…</p>';
  db.rpc("fm_miei_team").then(function(r){M.teams=(r&&!r.error&&r.data)||[];disegna(M.teams);},function(){disegna([]);});
}
/* Passo · anteprima (matrice dell'articolo) */
function pbAnteprima(b){
  var y=ytId(M.link);
  b.innerHTML='<div class="pb-art abx-v"><img class="pb-cop" src="'+esc(M.fotoVista||PB_NEXUS)+'" alt="">'+
    (M.voce&&M.voce.voce?'<span class="pb-voce">'+esc(M.voce.voce)+'</span>':'')+
    '<h3>'+esc(M.tit)+'</h3>'+(pbGuido()&&M.vis!=="team"&&M.firma?'<div class="pb-chi"><i aria-hidden="true"></i>'+esc(M.firma)+'</div>':'')+
    '<p>'+esc(M.tx).replace(/\n/g,"<br>")+'</p>'+
    (M.link?'<span class="pb-tasto">'+(y?'Guarda il video':'Apri il link')+'</span>':'')+
    (M.file.length?'<small class="pb-tenue">'+M.file.length+(M.file.length===1?' allegato':' allegati')+'</small>':'')+'</div>'+
    '<p class="pb-tenue">'+({pubblico:"Per tutti",vicinato:"Solo vicinati",team:"Solo il team"})[M.vis]+'</p>';
}

/* Foto: rimpicciolita a 1600 px, jpeg, nello spazio pubblico (cartella della persona) */
function pbCaricaFoto(){
  if(!M.foto)return Promise.resolve(M.fotoUrl||null);
  return new Promise(function(ok){var im=new Image();im.onload=function(){var s=Math.min(1,1600/Math.max(im.width,im.height)),cv=document.createElement("canvas");
      cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height);
      cv.toBlob(function(bl){ok(bl||M.foto);},"image/jpeg",0.86);};im.onerror=function(){ok(M.foto);};im.src=M.fotoVista;})
  .then(function(bl){var p=io.id+"/articoli/"+Date.now()+".jpg";
    return db.storage.from("pubblico").upload(p,bl,{contentType:"image/jpeg",upsert:false}).then(function(u){
      if(u&&u.error)throw {message:"La foto non è passata, riprova."};return db.storage.from("pubblico").getPublicUrl(p).data.publicUrl;});});
}
function pbCaricaAllegati(id){
  var male=0;return M.file.reduce(function(fila,f){return fila.then(function(){
    var nome=String(f.name||"file").replace(/[^\w.\-]+/g,"_").slice(-80);if(f.size>25*1024*1024){male++;return;}
    return db.storage.from("riservato").upload(id+"/"+nome,f,{contentType:f.type||undefined}).then(function(u){if(u&&u.error){male++;return;}
      return db.from("orma_file").insert({orma_id:id,nome:nome,indirizzo:id+"/"+nome,dimensione:f.size,chi_lo_ha_messo:io.id,da_conversazione:false}).then(function(q){if(q&&q.error)male++;});});
  }).catch(function(){male++;});},Promise.resolve()).then(function(){return male;});
}
function pbLega(id){
  if(!M.voce||!M.voce.voce_id||!id)return Promise.resolve();
  return db.rpc("fm_cervello_lega",{p_tipo:"articolo",p_contenuto:id,p_voce:M.voce.voce_id}).then(function(){},function(){});
}
function pbManda(){
  var b=$("#pb-av");b.disabled=true;b.textContent="Un momento…";
  function sbaglio(e){b.disabled=false;b.textContent=pbGuido()&&M.vis!=="team"?"Pubblica":M.vis==="team"?"Manda al team":"Proponi al team";mostra("#pb-msg",(e&&e.message&&!/PGRST|schema/i.test(e.message))?e.message:errore(e),true);}
  var link=M.link||"",testo=M.tx;
  if(!link){var dentro=primoLink(testo);if(dentro){link=dentro;testo=testo.replace(dentro,"").replace(/[ \t]+/g," ").trim()||M.tx;}}
  /* Solo il team: messaggio nella chat del team */
  if(M.vis==="team"){
    var msg=[M.tit,testo,link].filter(Boolean).join("\n").slice(0,2000);
    db.from("gruppo_messaggi").insert({cerchio_id:M.team,testo:msg,scritto_da:io.id}).then(function(r){if(r&&r.error)return sbaglio(r.error);
      M.fatto={team:true};try{localStorage.removeItem(PB_BOZZA);}catch(e){}vMegafono();window.scrollTo(0,0);},sbaglio);return;}
  pbCaricaFoto().then(function(url){
    if(!pbGuido()){
      return db.rpc("fm_proponi",{p_tipo:M.tipo,p_team:M.team,p_titolo:M.tit||"",p_testo:testo,p_link:link||null,p_immagine:url,p_vis:M.vis}).then(function(r){
        if(r&&r.error)throw r.error;return {id:r.data,proposta:true};});}
    var riga={persona_id:io.id,contenuto:testo,tipo:M.tipo,visibilita:M.vis,accaduto_il:oggiISO()};
    if(M.tit)riga.titolo=M.tit.slice(0,120);if(link)riga.link=link;
    if(url){riga.immagine_url=url;riga.diritti_dichiarati_il=new Date().toISOString();riga.diritti_versione="pubblica-12-12";}
    if(M.tipo==="articolo"&&M.firma&&M.firma.split(/\s+/).length>=2)riga.autore=M.firma.slice(0,80);
    return db.from("orme").insert(riga).select("id").single().then(function(r){if(r&&r.error)throw r.error;return {id:r.data.id,proposta:false};});
  }).then(function(x){
    if(ytId(link)&&typeof ytChiedi==="function")ytChiedi(x.id);
    return Promise.all([pbCaricaAllegati(x.id),pbLega(x.id)]).then(function(v){
      M.fatto={id:x.id,proposta:x.proposta,male:v[0]};try{localStorage.removeItem(PB_BOZZA);}catch(e){}cache.obiettivi=null;vMegafono();window.scrollTo(0,0);});
  }).catch(sbaglio);
}
/* Uscito */
function pbFatto(c){
  var f=M.fatto,art=M.tipo==="articolo";
  if(f.bozza){pbFattoBozza(c,f);return;}
  var u=f.id?"https://app.felicitasmundi.com/communitas-aeterna-prova/strumento.html?v=giornale&articolo="+encodeURIComponent(f.id):"";
  var tit=f.team?"Nel team":f.proposta?"Proposto":"Uscito";
  var sotto=f.team?"È nella chat del team.":f.proposta?"Lo conferma chi ha un ruolo nel team.":"Nel Lunario di oggi · "+(M.vis==="vicinato"?"Solo vicinati":"Per tutti")+".";
  c.innerHTML='<div class="abx pb">'+pbTesta("Lunario",tit,(u&&!f.proposta&&M.vis==="pubblico")?'<button type="button" class="abx-cond" id="pb-cond">Condividi</button>':'')+
    '<div class="pb-fatto abx-v"><span class="pb-seg" aria-hidden="true">✓</span><b>'+esc(M.tit||String(M.tx).slice(0,60))+'</b><small>'+esc(sotto)+(f.male?' '+(f.male===1?'Un allegato non è passato.':f.male+' allegati non sono passati.'):'')+'</small></div>'+
    '<div class="pb-piede">'+(u&&!f.proposta?'<button type="button" class="pb-dopo vuoto" id="pb-apri">Apri</button>':'')+'<button type="button" class="abx-oro pb-avanti" id="pb-ancora">'+(art?'Scrivi un altro':'Pubblica ancora')+'</button></div></div>';
  var cd=$("#pb-cond");if(cd)cd.onclick=function(){if(navigator.share){navigator.share({title:M.tit||"FelicitasMundi",url:u}).catch(function(){});return;}
    if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){cd.textContent="Copiato";});};
  var ap=$("#pb-apri");if(ap)ap.onclick=function(){location.href=u;};
  $("#pb-ancora").onclick=function(){var t=M.tipo;pbAzzera();M.tipo=t;vMegafono();window.scrollTo(0,0);};
}

document.head.insertAdjacentHTML("beforeend","<style>"+
".pb .abx-testa h1{font-size:44px}"+
".pb-frase{margin:-4px 4px 0;font:italic 500 20px/1.3 'Cormorant Garamond',Georgia,serif;color:rgba(245,240,230,.72)}"+
".pb-porte{display:grid;grid-template-columns:1fr;gap:14px}@media(min-width:700px){.pb-porte{grid-template-columns:1fr 1fr}.pb-porta{min-height:240px!important}}"+
".pb-porta{position:relative;overflow:hidden;min-height:170px;padding:22px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;text-align:left;width:100%}"+
".pb-porta::before{content:'';position:absolute;width:170px;height:170px;border-radius:50%;right:-60px;top:-70px;background:var(--k);filter:blur(46px);opacity:.42;pointer-events:none}"+
".pb-porta b{position:relative;font:600 38px/1 'Cormorant Garamond',serif}.pb-porta small{position:relative;font-size:16px;color:rgba(245,240,230,.72)}"+
".pb-porta.chiusa{opacity:.6;filter:saturate(.45)}.pb-entra{display:inline-flex;align-items:center;align-self:flex-start;text-decoration:none}"+
".pb-ic{position:relative;width:46px;height:46px;stroke:var(--k);fill:none;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 8px color-mix(in srgb,var(--k) 70%,transparent))}"+
".pb-chiudi,.pb-dopo{flex:none;min-height:44px;padding:0 18px;border-radius:16px;border:1px solid rgba(212,175,106,.5);background:rgba(255,255,255,.055);color:#f3dca6;font:inherit;font-weight:600;font-size:16px;cursor:pointer}"+
".pb-passi{display:flex;gap:6px;margin:2px 4px 0}.pb-passi i{flex:1;height:5px;border-radius:5px;background:rgba(255,255,255,.12)}.pb-passi i.f{background:#D4AF6A;box-shadow:0 0 10px rgba(212,175,106,.6)}"+
".pb-quale{margin:0 4px;font-size:14px;letter-spacing:.16em;text-transform:uppercase;color:#D4AF6A}"+
".pb-dom{margin:-6px 4px 0;font:600 34px/1.05 'Cormorant Garamond',serif;color:#F5F0E6}"+
"#pb-corpo{display:flex;flex-direction:column;gap:12px}"+
".pb-foto{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;min-height:260px;border:1.5px dashed rgba(212,175,106,.55);border-radius:26px;background:radial-gradient(80% 70% at 50% 30%,rgba(212,175,106,.12),transparent 70%),rgba(255,255,255,.05);color:#f3dca6;font-size:20px;font-weight:500;cursor:pointer;--k:#D4AF6A;overflow:hidden}"+
".pb-foto-b{min-height:200px}.pb-foto.piena{border-style:solid;min-height:0;padding:8px;background:#0b1433}"+
".pb-foto.piena img{display:block;max-width:100%;max-height:420px;width:auto;height:auto;border-radius:18px}"+
".pb-cambia{font-size:16px;padding:4px 0 2px}.pb-togli{align-self:flex-start}"+
".pb-nascosto{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}"+
".pb-def{display:flex;align-items:center;gap:14px;padding:12px 14px}.pb-def img{flex:none;width:96px;height:auto;border-radius:12px;display:block}.pb-def span{font-size:17px;color:rgba(245,240,230,.72)}"+
".pb-campo{width:100%;box-sizing:border-box;padding:16px 18px;border-radius:20px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.13);color:#F5F0E6;font:inherit;font-size:19px}"+
".pb-campo:focus{outline:none;border-color:rgba(212,175,106,.7);box-shadow:0 0 0 3px rgba(212,175,106,.15)}"+
".pb-campo::placeholder{color:rgba(245,240,230,.5)}"+
".pb-titolo{font:600 30px/1.1 'Cormorant Garamond',serif}.pb-testo{min-height:220px;resize:vertical;line-height:1.5}.pb-testo-b{min-height:150px}.pb-riga{font-size:18px;padding:13px 16px}"+
"select.pb-campo{appearance:auto}"+
".pb-agg{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}"+
".pb-agg>*{display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px 6px;border-radius:20px;background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.13);color:#F5F0E6;font:inherit;font-size:16px;text-align:center;cursor:pointer}"+
".pb-agg .pb-ic{width:28px;height:28px}"+
".pb-allegati{display:flex;flex-wrap:wrap;gap:8px}.pb-allegati span{display:inline-flex;align-items:center;gap:6px;padding:6px 6px 6px 12px;border-radius:99px;background:rgba(255,255,255,.07);font-size:15px}"+
".pb-allegati button{width:28px;height:28px;border-radius:50%;border:0;background:rgba(255,255,255,.1);color:#F5F0E6;font-size:16px;cursor:pointer}"+
".pb-scelta{position:relative;display:flex;align-items:center;gap:14px;width:100%;padding:16px 18px;border-radius:20px;background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.13);color:#F5F0E6;font:inherit;text-align:left;cursor:pointer}"+
".pb-scelta .t{flex:1;display:flex;flex-direction:column;gap:2px}.pb-scelta b{font:600 24px/1.1 'Cormorant Garamond',serif}.pb-scelta small{font-size:15px;color:rgba(245,240,230,.72)}"+
".pb-scelta .o{flex:none;width:26px;height:26px;border-radius:50%;border:2px solid rgba(255,255,255,.2)}"+
".pb-scelta.on{border-color:rgba(212,175,106,.7);background:linear-gradient(140deg,rgba(212,175,106,.16),rgba(255,255,255,.04))}.pb-scelta.on .o{border-color:#D4AF6A;background:radial-gradient(circle,#D4AF6A 45%,transparent 50%)}"+
".pb-ai{flex-wrap:wrap}.pb-aitag{position:absolute;top:10px;right:56px;padding:2px 10px;border-radius:99px;background:rgba(176,138,224,.2);border:1px solid rgba(176,138,224,.6);color:#d9c6f5;font-size:13px;letter-spacing:.12em}"+
".pb-cerca{display:flex;align-items:center;gap:12px;padding:6px 18px;--k:#D4AF6A}.pb-cerca .pb-ic{width:22px;height:22px}.pb-cerca input{flex:1;min-height:44px;background:none;border:0;color:#F5F0E6;font:inherit;font-size:18px;outline:none}"+
".pb-et{display:block;margin:4px 4px 6px;font-size:14px;letter-spacing:.16em;text-transform:uppercase;color:#D4AF6A}"+
".pb-firma{display:flex;align-items:center;gap:12px;padding:12px 16px}.pb-firma i{flex:none;width:40px;height:40px;border-radius:50%;background:conic-gradient(from 200deg,#E07A55,#D4AF6A,#B08AE0,#E07A55)}"+
".pb-firma .t{flex:1;display:flex;flex-direction:column}.pb-firma small{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#D4AF6A}"+
".pb-firma input{background:none;border:0;color:#F5F0E6;font:inherit;font-size:18px;padding:4px 0;outline:none;width:100%}"+
".pb-tenue{margin:0 4px;font-size:17px;color:rgba(245,240,230,.72)}"+
".pb-art{display:flex;flex-direction:column;gap:12px;padding:14px}.pb-cop{display:block;max-width:100%;max-height:340px;width:auto;height:auto;margin:0 auto;border-radius:18px}"+
".pb-art h3{margin:0;font:600 32px/1.05 'Cormorant Garamond',serif}.pb-art p{margin:0;font-size:18px;line-height:1.5;color:rgba(245,240,230,.85)}"+
".pb-voce{align-self:flex-start;padding:4px 12px;border-radius:99px;border:1px solid rgba(212,175,106,.5);color:#f3dca6;font-size:14px}"+
".pb-chi{display:flex;align-items:center;gap:10px;font-size:16px;color:#f3dca6}.pb-chi i{width:32px;height:32px;border-radius:50%;background:conic-gradient(from 200deg,#E07A55,#D4AF6A,#B08AE0,#E07A55)}"+
".pb-tasto{align-self:flex-start;display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:16px;border:1px solid rgba(212,175,106,.5);color:#f3dca6;font-weight:600;font-size:16px}"+
".pb-piede{display:flex;gap:10px;margin-top:4px}.pb-avanti{flex:1}"+
".pb-msg{margin:0 4px;font-size:17px;color:#f3dca6}.pb-msg.err{color:#ffb4a0}"+
".pb-fatto{display:flex;flex-direction:column;align-items:center;gap:10px;padding:26px 18px;text-align:center}"+
".pb-seg{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#f3dca6,#D4AF6A);box-shadow:0 0 30px rgba(212,175,106,.6);color:#0a1430;font-size:34px;font-weight:700}"+
".pb-fatto b{font:600 30px/1.05 'Cormorant Garamond',serif}.pb-fatto small{font-size:17px;color:rgba(245,240,230,.72)}"+
".pb-pr{display:flex;flex-direction:column;gap:10px;padding:14px;margin:0 0 12px}.pb-pr b{font:600 26px/1.1 'Cormorant Garamond',serif}.pb-pr p{margin:0;font-size:17px;color:rgba(245,240,230,.85)}"+
".pb-ok{color:#f3dca6;font-weight:600}"+
"</style>");
