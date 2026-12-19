/* SCARICA I MIEI DATI · CANCELLA L'ACCOUNT · SQL 428, scelta 9 di Gab 19/12 00:11 «ok tutto»: in I miei dati, la cancellazione dopo 7 giorni.
   «Scarica i miei dati» dà un file con il profilo, la mail e le righe di cui la persona è autrice o titolare (fm_miei_dati).
   «Cancella l'account» chiede una conferma; fino al giorno della cancellazione si annulla (fm_cancella_account, fm_cancella_annulla). */
function datiPrivacy(){
  var box=$("#d-privacy");if(!box||!db||!io.id)return;
  db.from("fm_account_cancellazioni").select("si_cancella_il,annullata_il").eq("persona_id",io.id).maybeSingle().then(function(r){
    if(r&&r.error&&(r.error.code==="42P01"||r.error.code==="PGRST205"))return; /* senza la SQL 428 non compare niente */
    var c=r&&!r.error&&r.data&&!r.data.annullata_il?r.data:null;datiPrivacyDisegna(c);},function(){});
}
function datiGiorno(t){return new Date(t).toLocaleDateString("it-IT",{day:"numeric",month:"long",timeZone:"Europe/Rome"});}
function datiPrivacyDisegna(c,conferma){
  var box=$("#d-privacy");if(!box)return;
  box.innerHTML='<div class="card" style="margin-top:10px"><b>I miei dati</b>'+
    (c?'<span class="t">L\'account si cancella il '+esc(datiGiorno(c.si_cancella_il))+'. Fino ad allora puoi annullare.</span>'
      :conferma?'<span class="t">L\'account si cancella dopo 7 giorni. Fino ad allora puoi annullare.</span>':'')+
    '<div class="fine">'+(conferma?'<button class="mini oro" id="d-canc-si">Cancella l\'account</button><button class="mini" id="d-canc-no">Annulla</button>'
      :'<button class="mini" id="d-scarica">Scarica i miei dati</button>'+(c?'<button class="mini oro" id="d-canc-annulla">Non cancellare</button>':'<button class="mini" id="d-canc">Cancella l\'account</button>'))+'</div>'+
    '<span class="m" id="d-priv-esito" aria-live="polite"></span></div>';
  var es=$("#d-priv-esito");
  datiTasto("#d-scarica",function(b){b.disabled=true;es.textContent="Un momento…";
    db.rpc("fm_miei_dati").then(function(r){b.disabled=false;if(!r||r.error){es.textContent=errore(r&&r.error);return;}
      var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(r.data,null,2)],{type:"application/json"}));
      a.download="i-miei-dati-felicitasmundi-"+new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Rome"})+".json";document.body.appendChild(a);a.click();
      setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1000);es.textContent="Scaricato.";},
      function(e){b.disabled=false;es.textContent=errore(e);});});
  datiTasto("#d-canc",function(){datiPrivacyDisegna(null,true);});
  datiTasto("#d-canc-no",function(){datiPrivacyDisegna(null);});
  datiTasto("#d-canc-si",function(b){b.disabled=true;
    db.rpc("fm_cancella_account").then(function(r){if(!r||r.error){b.disabled=false;es.textContent=errore(r&&r.error);return;}
      datiPrivacyDisegna({si_cancella_il:r.data});},function(e){b.disabled=false;es.textContent=errore(e);});});
  datiTasto("#d-canc-annulla",function(b){b.disabled=true;
    db.rpc("fm_cancella_annulla").then(function(r){var t=r&&!r.error?r.data:errore(r&&r.error);
      if(t==="ok"){datiPrivacyDisegna(null);$("#d-priv-esito").textContent="Cancellazione annullata.";return;}b.disabled=false;es.textContent=t;},
      function(e){b.disabled=false;es.textContent=errore(e);});});
}
function datiTasto(sel,fa){var b=$(sel);if(b)b.onclick=function(){fa(b);};}
