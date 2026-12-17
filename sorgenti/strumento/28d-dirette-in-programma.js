/* Giornale: riquadro «Dirette in programma» (fm_dirette_in_programma, SQL 408): giorno e ora di ognuna, «Entra ›» solo quando è in onda. */
function g4Dirette(questo){
  var B=$("#g4-dir");if(!B||!db)return;
  if(questo!==0){B.innerHTML="";B.hidden=true;return;}
  db.rpc("fm_dirette_in_programma").then(function(r){
    var B=$("#g4-dir");
    if(vista!=="giornale"||giorno!==questo||!B)return;
    var l=(r&&!r.error&&Array.isArray(r.data))?r.data.filter(function(d){return d&&d.id&&d.inizio_il;}):[];
    if(!l.length){B.innerHTML="";B.hidden=true;return;}
    var ora=Date.now(),oggi=new Date();oggi.setHours(0,0,0,0);
    var quando=function(t){var d=new Date(t),g=new Date(d);g.setHours(0,0,0,0);var n=Math.round((g-oggi)/864e5);
      var h=d.toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit",timeZone:"Europe/Rome"});
      var gg=n===0?"Oggi":n===1?"Domani":d.toLocaleDateString("it-IT",{weekday:"long",day:"numeric",month:"long",timeZone:"Europe/Rome"});
      return gg.charAt(0).toUpperCase()+gg.slice(1)+" · ore "+h;};
    B.innerHTML='<section class="gz-lastra g4-dir" style="--el:'+GZ_EL.fuoco+'" aria-label="Dirette in programma"><p class="gz-occ"><i></i>Dirette in programma</p>'+
      l.map(function(d,i){var su=new Date(d.inizio_il).getTime()<=ora;
        return '<div class="g4-dir-r"'+(i>=3?' hidden':'')+'><p class="g4-dir-q">'+(su?'<span class="g4-dir-on">In onda</span>':esc(quando(d.inizio_il)))+'</p>'+
          '<p class="g4-dir-t">'+esc(d.titolo||"Diretta")+'</p>'+(d.sottotitolo?'<p class="g4-dir-s">'+esc(d.sottotitolo)+'</p>':'')+
          (su?'<a class="g4-dir-e" href="diretta-bozza.html?puntata='+encodeURIComponent(d.id)+'">Entra ›</a>':'')+'</div>';}).join("")+
      (l.length>3?'<button type="button" class="leggi g4-dir-tutte">Vedi tutte ('+l.length+')</button>':'')+'</section>';
    B.hidden=false;
    var tb=B.querySelector(".g4-dir-tutte");if(tb)tb.onclick=function(){var ap=tb.getAttribute("data-ap")!=="1";tb.setAttribute("data-ap",ap?"1":"0");
      B.querySelectorAll(".g4-dir-r").forEach(function(r,i){if(i>=3)r.hidden=!ap;});tb.textContent=ap?"Mostra meno":"Vedi tutte ("+l.length+")";};
  },function(){});
}
