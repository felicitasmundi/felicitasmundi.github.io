/* LIBRO CONTABILE · 12/12/2026 (SQL 397), thread «Organizzare il libro dei conti unico».
   Gab 8/12: gestione spese e ricavi dal karma yoga in su, «un unico libro contabile dove poi le voci sono coordinate tra i vari team».
   12/12 card «Tutto il team»: le voci di un team le vede tutto il team; le scrivono Contabilità e nucleo. 18:48 «ok».
   Il libro è la tabella spese (c'era già): voci personali (le vede solo chi le scrive) e voci dei team.
   Le voci non si cambiano e non si cancellano: «Correggi» scrive la voce contraria.
   Per il nucleo il filtro «FelicitasMundi» mostra le entrate che arrivano da sole (Stripe, Cassa al banco), senza mail né nomi. */
var LB={chi:"mie",mese:null,team:[],scrivo:{},righe:[]};
function lbMese(d){var x=d||new Date();return new Date(x.getFullYear(),x.getMonth(),1);}
function lbISO(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function lbEuro(n){var v=Math.abs(Number(n)||0);return v.toLocaleString("it-IT",{minimumFractionDigits:v%1?2:0,maximumFractionDigits:2})+" €";}
function abxLibro(){
  var w=abxFoglio("Libro contabile",'<div id="lb"><p class="nota">Un momento…</p></div>',"oro");
  LB.mese=LB.mese||lbMese();
  leggiTeam().then(function(l){LB.team=l||[];
    return Promise.all(LB.team.map(function(t){return db.rpc("fm_libro_scrivo",{p_squadra:t.team_id}).then(function(r){LB.scrivo[t.team_id]=!!(r&&!r.error&&r.data);},function(){});}));
  }).then(lbMostra,lbMostra);
}
function lbChips(){
  var c=[["mie","Mie"]];LB.team.forEach(function(t){c.push([t.team_id,t.nome]);});
  if(io.nucleo)c.push(["felicitas","FelicitasMundi"]);
  return '<div class="lb-chips">'+c.map(function(x){return '<button type="button" class="lb-chip" aria-pressed="'+(LB.chi===x[0])+'" data-lb-chi="'+esc(x[0])+'">'+esc(x[1])+'</button>';}).join("")+'</div>';
}
function lbMostra(){
  var b=$("#lb");if(!b)return;
  var nm=LB.mese.toLocaleDateString("it-IT",{month:"long",year:"numeric"});
  var posso=LB.chi==="mie"||LB.scrivo[LB.chi]===true;
  b.innerHTML=lbChips()+
    '<div class="lb-mese"><button type="button" class="lb-fr" id="lb-prima" aria-label="Mese prima">‹</button><b>'+esc(nm)+'</b><button type="button" class="lb-fr" id="lb-dopo" aria-label="Mese dopo">›</button></div>'+
    '<div class="lb-saldo"><div><small>Entrate</small><b class="lb-piu" id="lb-su">…</b></div><div><small>Uscite</small><b class="lb-meno" id="lb-giu">…</b></div>'+
    '<div class="lb-tot"><small>Restano</small><b id="lb-resta">…</b></div></div>'+
    (posso?'<button type="button" class="abx-oro lb-largo" id="lb-nuova">+ Aggiungi una voce</button>':'')+
    '<div id="lb-voci"></div>'+
    '<button type="button" class="lb-vuoto lb-largo" id="lb-csv">Scarica per il commercialista</button>';
  b.querySelectorAll("[data-lb-chi]").forEach(function(x){x.onclick=function(){LB.chi=x.getAttribute("data-lb-chi");lbMostra();};});
  $("#lb-prima").onclick=function(){LB.mese=new Date(LB.mese.getFullYear(),LB.mese.getMonth()-1,1);lbMostra();};
  $("#lb-dopo").onclick=function(){LB.mese=new Date(LB.mese.getFullYear(),LB.mese.getMonth()+1,1);lbMostra();};
  if($("#lb-nuova"))$("#lb-nuova").onclick=lbNuova;
  $("#lb-csv").onclick=lbCSV;
  lbLeggi().then(lbVoci,function(){var v=$("#lb-voci");if(v)v.innerHTML='<p class="lb-t">Non si è aperto. Si può riprovare.</p>';});
}
function lbLeggi(){
  var dal=lbISO(LB.mese),al=lbISO(new Date(LB.mese.getFullYear(),LB.mese.getMonth()+1,1));
  if(LB.chi==="felicitas")return db.rpc("fm_libro_felicitas",{p_mese:dal}).then(function(r){if(r&&r.error)throw r.error;
    return (r.data||[]).map(function(x){return {giorno:x.giorno,descrizione:x.cosa,importo:x.importo,verso:x.verso,fonte:x.fonte};});});
  var q=db.from("spese").select("id,descrizione,importo,verso,giorno,ricevuta,corregge_id,squadra_id,ricorrente").gte("giorno",dal).lt("giorno",al)
    .order("giorno",{ascending:false}).order("creata_il",{ascending:false}).limit(300);
  q=LB.chi==="mie"?q.is("squadra_id",null):q.eq("squadra_id",LB.chi);
  return q.then(function(r){if(r&&r.error)throw r.error;return r.data||[];});
}
function lbVoci(l){
  LB.righe=l;var v=$("#lb-voci");if(!v)return;
  var su=0,giu=0;l.forEach(function(x){var n=Number(x.importo)||0;if(x.verso==="entrata")su+=n;else giu+=n;});
  $("#lb-su").textContent=lbEuro(su);$("#lb-giu").textContent=lbEuro(giu);$("#lb-resta").textContent=(su-giu<0?"− ":"")+lbEuro(su-giu);
  if(!l.length){v.innerHTML='<p class="lb-t">Nessuna voce in questo mese.</p>';return;}
  var corrette={};l.forEach(function(x){if(x.corregge_id)corrette[x.corregge_id]=1;});
  var puoCorr=LB.chi==="mie"||LB.scrivo[LB.chi]===true;
  var F={stripe:["Stripe","acqua"],cassa:["Cassa al banco","terra"]};
  v.innerHTML=l.map(function(x){
    var f=x.fonte?F[x.fonte]:(x.corregge_id?["Correzione","fuoco"]:["A mano","etere"]);
    var g=new Date(x.giorno+"T12:00").toLocaleDateString("it-IT",{day:"numeric",month:"long"});
    var az=[];if(x.ricevuta)az.push('<button type="button" class="lb-az" data-lb-ric="'+esc(x.ricevuta)+'">Ricevuta</button>');
    if(!x.fonte&&!x.corregge_id&&!corrette[x.id]&&puoCorr)az.push('<button type="button" class="lb-az" data-lb-corr="'+esc(x.id)+'">Correggi</button>');
    return '<div class="lb-voce'+(corrette[x.id]?' lb-corretta':'')+'"><div class="lb-tx"><span>'+esc(x.descrizione)+'</span><small>'+esc(g)+(x.ricorrente?' · ogni mese':'')+'</small>'+
      '<span class="lb-badge" style="--k:var(--fm-'+f[1]+')">'+esc(f[0])+'</span>'+(az.length?'<span class="lb-azioni">'+az.join("")+'</span>':'')+'</div>'+
      '<b class="'+(x.verso==="entrata"?'lb-piu':'lb-meno')+'">'+(x.verso==="entrata"?'+ ':'− ')+lbEuro(x.importo)+'</b></div>';}).join("");
  v.querySelectorAll("[data-lb-ric]").forEach(function(b){b.onclick=function(){
    db.storage.from("riservato").createSignedUrl(b.getAttribute("data-lb-ric"),600).then(function(r){if(r&&r.data&&r.data.signedUrl)window.open(r.data.signedUrl,"_blank","noopener");});};});
  v.querySelectorAll("[data-lb-corr]").forEach(function(b){b.onclick=function(){
    if(b.dataset.sicuro!=="1"){b.dataset.sicuro="1";b.textContent="Tocca ancora: scrive la voce contraria";return;}
    b.disabled=true;var o=LB.righe.filter(function(x){return x.id===b.getAttribute("data-lb-corr");})[0];
    db.from("spese").insert({persona_id:io.id,descrizione:o.descrizione,importo:o.importo,verso:o.verso,squadra_id:o.squadra_id||null,corregge_id:o.id}).then(function(r){
      if(r&&r.error){b.disabled=false;b.textContent="Non è andata. Riprova";return;}lbMostra();},function(){b.disabled=false;});};});
}
function lbNuova(){
  var b=$("#lb");if(!b)return;var verso="uscita",blob=null;
  var chi=LB.chi==="mie"?null:LB.chi;
  var miei=LB.team.filter(function(t){return LB.scrivo[t.team_id]===true;});
  b.innerHTML='<div class="lb-mod">'+
    '<div class="lb-chips"><button type="button" class="lb-chip" aria-pressed="true" data-lb-v="uscita">Uscita</button><button type="button" class="lb-chip" aria-pressed="false" data-lb-v="entrata">Entrata</button></div>'+
    '<label class="lb-l" for="lb-imp">Quanto (€)</label><input id="lb-imp" inputmode="decimal" autocomplete="off" maxlength="12">'+
    '<label class="lb-l" for="lb-cosa">Cosa</label><input id="lb-cosa" maxlength="200" autocomplete="off">'+
    '<label class="lb-l" for="lb-giorno">Giorno</label><input id="lb-giorno" type="date" value="'+lbISO(new Date())+'">'+
    (miei.length?'<p class="lb-l">Di chi</p><div class="lb-chips"><button type="button" class="lb-chip" aria-pressed="'+(!chi)+'" data-lb-di="">Mia</button>'+
      miei.map(function(t){return '<button type="button" class="lb-chip" aria-pressed="'+(chi===t.team_id)+'" data-lb-di="'+esc(t.team_id)+'">'+esc(t.nome)+'</button>';}).join("")+'</div>':'')+
    '<label class="lb-ric-l"><input type="checkbox" id="lb-ogni"> Torna ogni mese</label>'+
    '<button type="button" class="lb-foto" id="lb-foto">Foto della ricevuta</button><input type="file" id="lb-file" accept="image/*" hidden>'+
    '<button type="button" class="abx-oro lb-largo" id="lb-salva">Salva</button><button type="button" class="lb-vuoto lb-largo" id="lb-annulla">Annulla</button>'+
    '<p class="lb-t" id="lb-esito" aria-live="polite"></p></div>';
  b.querySelectorAll("[data-lb-v]").forEach(function(x){x.onclick=function(){verso=x.getAttribute("data-lb-v");
    b.querySelectorAll("[data-lb-v]").forEach(function(y){y.setAttribute("aria-pressed",String(y===x));});};});
  b.querySelectorAll("[data-lb-di]").forEach(function(x){x.onclick=function(){chi=x.getAttribute("data-lb-di")||null;
    b.querySelectorAll("[data-lb-di]").forEach(function(y){y.setAttribute("aria-pressed",String(y===x));});};});
  $("#lb-foto").onclick=function(){$("#lb-file").click();};
  $("#lb-file").onchange=function(){var f=this.files&&this.files[0];if(!f)return;
    riduciFoto(f).then(function(x){blob=x;$("#lb-foto").innerHTML='<img src="'+URL.createObjectURL(x)+'" alt="Ricevuta">';});};
  $("#lb-annulla").onclick=lbMostra;
  $("#lb-salva").onclick=function(){
    var e=$("#lb-esito"),bt=this,imp=Number(String($("#lb-imp").value).replace(/\s/g,"").replace(/\.(?=\d{3}(\D|$))/g,"").replace(",",".")),cosa=$("#lb-cosa").value.trim(),g=$("#lb-giorno").value;
    if(!(imp>0)){e.textContent="Manca: quanto.";return;}
    if(!cosa){e.textContent="Manca: cosa.";return;}
    if(!g){e.textContent="Manca: giorno.";return;}
    bt.disabled=true;e.textContent="Un momento…";
    var su=blob?db.storage.from("riservato").upload("libro/"+io.id+"/"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+".jpg",blob,{contentType:blob.type||"image/jpeg",upsert:false}).then(function(u){
      if(u&&u.error)throw {msg:"La foto non è stata caricata. Riprova."};return u.data.path;}):Promise.resolve(null);
    su.then(function(path){
      return db.from("spese").insert({persona_id:io.id,descrizione:cosa,importo:Math.round(imp*100)/100,verso:verso,giorno:g,squadra_id:chi,ricevuta:path,ricorrente:$("#lb-ogni").checked});
    }).then(function(r){bt.disabled=false;if(r&&r.error){e.textContent="Non è salvata. Si può riprovare.";return;}
      LB.chi=chi||"mie";LB.mese=lbMese(new Date(g+"T12:00"));lbMostra();},
      function(x){bt.disabled=false;e.textContent=(x&&x.msg)||"Non è salvata. Si può riprovare.";});
  };
}
function lbCSV(){
  var l=LB.righe||[],nome=LB.chi==="mie"?"mie":LB.chi==="felicitas"?"felicitasmundi":((LB.team.filter(function(t){return t.team_id===LB.chi;})[0]||{}).nome||"team");
  var q=function(s){s=String(s==null?"":s);return /[;"\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;};
  var righe=[["Giorno","Cosa","Entrata","Uscita","Da dove","Ricevuta"].join(";")].concat(l.map(function(x){
    var n=(Number(x.importo)||0).toFixed(2).replace(".",",");
    return [x.giorno,q(x.descrizione),x.verso==="entrata"?n:"",x.verso==="entrata"?"":n,x.fonte==="stripe"?"Stripe":x.fonte==="cassa"?"Cassa":x.corregge_id?"Correzione":"A mano",x.ricevuta?"sì":""].join(";");}));
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["﻿"+righe.join("\n")],{type:"text/csv;charset=utf-8"}));
  a.download="libro-"+nome.toLowerCase().replace(/[^a-z0-9]+/g,"-")+"-"+lbISO(LB.mese).slice(0,7)+".csv";document.body.appendChild(a);a.click();a.remove();
}
document.head.insertAdjacentHTML("beforeend","<style>"+
"#lb{display:flex;flex-direction:column;gap:12px}"+
".lb-chips{display:flex;flex-wrap:wrap;gap:8px}"+
".lb-chip{padding:9px 15px;border-radius:99px;border:1px solid rgba(255,255,255,.13);background:rgba(255,255,255,.055);color:#F5F0E6;font:500 16px 'DM Sans',system-ui,sans-serif;cursor:pointer}"+
".lb-chip[aria-pressed=true]{background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430;border-color:transparent;font-weight:600;box-shadow:0 0 18px rgba(212,175,106,.45)}"+
".lb-mese{display:flex;align-items:center;justify-content:space-between}.lb-mese b{font:600 22px 'Cormorant Garamond',serif;color:#f3dca6;text-transform:capitalize}"+
".lb-fr{width:44px;height:44px;border-radius:50%;border:1px solid rgba(212,175,106,.4);background:none;color:#D4AF6A;font-size:22px;cursor:pointer}"+
".lb-saldo{display:grid;grid-template-columns:1fr 1fr;gap:10px}"+
".lb-saldo>div{padding:12px;border-radius:18px;background:rgba(255,255,255,.05);border:1px solid rgba(245,240,230,.08)}"+
".lb-saldo small{display:block;font-size:14px;color:rgba(245,240,230,.72)}.lb-saldo b{font:600 28px/1.1 'Cormorant Garamond',serif}"+
".lb-tot{grid-column:span 2;display:flex;justify-content:space-between;align-items:baseline}"+
".lb-piu{color:#8DBF5E}.lb-meno{color:#E07A55}"+
".lb-voce{display:flex;align-items:flex-start;gap:12px;padding:13px 14px;border-radius:18px;background:rgba(255,255,255,.05);border:1px solid rgba(245,240,230,.08)}"+
".lb-voce.lb-corretta{opacity:.55}.lb-voce>b{margin-left:auto;font:600 21px 'Cormorant Garamond',serif;white-space:nowrap}"+
".lb-tx{display:flex;flex-direction:column;gap:3px;min-width:0;font-size:18px;overflow-wrap:anywhere}.lb-tx small{font-size:15px;color:rgba(245,240,230,.72)}"+
".lb-badge{align-self:flex-start;padding:2px 9px;border-radius:99px;font-size:13px;letter-spacing:.04em;border:1px solid var(--k);color:var(--k)}"+
".lb-azioni{display:flex;flex-wrap:wrap;gap:8px;margin-top:4px}.lb-az{background:none;border:1px solid rgba(212,175,106,.45);border-radius:99px;color:#f3dca6;font:500 15px 'DM Sans',sans-serif;padding:6px 12px;cursor:pointer}"+
".lb-largo{width:100%}.lb-vuoto{min-height:48px;border-radius:16px;border:1px solid rgba(212,175,106,.5);background:rgba(255,255,255,.055);color:#f3dca6;font:600 17px 'DM Sans',sans-serif;cursor:pointer}"+
".lb-mod{display:flex;flex-direction:column;gap:8px}.lb-l{display:block;font-size:16px;color:rgba(245,240,230,.72);margin:8px 0 0}"+
".lb-mod input:not([type=checkbox]){width:100%;box-sizing:border-box;background:rgba(255,255,255,.06);color:#F5F0E6;border:1px solid rgba(255,255,255,.13);border-radius:14px;padding:13px 14px;font:400 18px 'DM Sans',system-ui,sans-serif;color-scheme:dark}"+
".lb-ric-l{display:flex;align-items:center;gap:10px;font-size:17px;margin-top:6px}.lb-ric-l input{width:22px;height:22px;accent-color:#D4AF6A}"+
".lb-foto{display:flex;align-items:center;justify-content:center;min-height:86px;margin:6px 0;border-radius:16px;border:1.5px dashed rgba(212,175,106,.55);background:none;color:#f3dca6;font:500 17px 'DM Sans',sans-serif;cursor:pointer;overflow:hidden}"+
".lb-foto img{max-width:100%;max-height:260px;object-fit:contain}"+
".lb-t{font-size:18px;color:#D4AF6A;margin:6px 0 0}"+
"</style>");
