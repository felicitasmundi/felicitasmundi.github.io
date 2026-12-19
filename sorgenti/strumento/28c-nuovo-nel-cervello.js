/* Giornale: un riquadro al giorno «Nuovo nel Cervello» con le card entrate quel giorno e le voci nuove.
   Ognuno vede solo le card che il Cervello gli fa leggere; restano fuori le Regole e le indicazioni di lavoro. */
var G4_CERV_FUORI=/^(regole|indicazioni|istruzioni)\b/i;
function g4Cervello(da,a,questo){
  if(!db)return;
  var dI=new Date(da).toISOString(),aI=new Date(a).toISOString();
  var card=db.from("cervello_righe").select("id,testo,scritta_il,capitolo_id,cervello_capitoli(id,titolo,livello)")
    .gte("scritta_il",dI).lt("scritta_il",aI).order("scritta_il",{ascending:true}).limit(60)
    .then(function(r){return (r&&!r.error&&r.data)||[];},function(){return [];});
  var voci=!io.id?Promise.resolve([]):db.from("cervello_capitoli").select("id,titolo,livello,aperto_il")
    .gte("aperto_il",dI).lt("aperto_il",aI).not("livello","is",null).order("aperto_il",{ascending:true}).limit(20)
    .then(function(r){return (r&&!r.error&&r.data)||[];},function(){return [];});
  Promise.all([card,voci]).then(function(v){
    var B=$("#g4-cerv");
    if(vista!=="giornale"||giorno!==questo||!B)return;
    var ok=function(c){return c&&c.titolo&&c.livello&&!G4_CERV_FUORI.test(String(c.titolo).trim());};
    var gr={},ord=[];
    v[1].forEach(function(c){if(!ok(c))return;if(!gr[c.id]){gr[c.id]={id:c.id,titolo:c.titolo,nuova:true,card:[]};ord.push(c.id);}});
    v[0].forEach(function(r){var c=r.cervello_capitoli;if(!ok(c))return;
      if(!gr[c.id]){gr[c.id]={id:c.id,titolo:c.titolo,nuova:false,card:[]};ord.push(c.id);}
      var t=String(r.testo||"").trim(),tit=t.split("\n")[0].trim(),yt=(t.match(/https:\/\/\S+/g)||[]).filter(function(u){return ytId(u);})[0]||"";
      gr[c.id].card.push({tit:tit,yt:yt});});
    if(!ord.length){B.innerHTML="";B.hidden=true;return;}
    B.innerHTML='<section class="gz-lastra g4-cerv" style="--el:'+GZ_EL.etere+'" aria-label="Nuovo nel Cervello"><p class="gz-occ"><i></i>Nuovo nel Cervello</p>'+
      ord.map(function(k){var g=gr[k];
        return '<div class="g4-cerv-v"><button type="button" class="g4-cerv-t" data-cerv-voce="'+esc(g.id)+'">'+esc(g.titolo)+(g.nuova?' <span class="gz-tg">voce nuova</span>':'')+'</button>'+
          g.card.map(function(c){return '<p class="g4-cerv-c">'+esc(c.tit)+'</p>'+(c.yt?linkHTML(c.yt):'');}).join("")+'</div>';}).join("")+
      '</section>';
    B.hidden=false;
    B.querySelectorAll("[data-cerv-voce]").forEach(function(b){b.onclick=function(){window.fmVoceIniziale=b.getAttribute("data-cerv-voce");vai("coscienza");};});
  });
}
