/* 4/12/2026 · matrice del Giornale (Gab 3/12: «nel giornale ci dovrebbe essere un unico blocco chiamato Emporio e poi una serie di card
   dove tu puoi scorrere i prodotti che sono stati inseriti. In questo caso mettili invicinati»; 4/12: «solo i confermati»).
   Blocco Emporio: i prodotti confermati il giorno prima del giorno del Giornale, card da scorrere, solo per i vicinati (non ospiti).
   Se non c'è niente, il blocco non compare.
   4/12 23:26 Gab: «chi è il produttore di quei bracciali? dove si trova?», 23:27 «esatto»: una card per produttore,
   nome di battesimo, luogo e i suoi prodotti dentro (SQL 353, fm_giornale_emporio). */
function g4Emporio(da,questo){
  var old=$("#g4-emp");if(old)old.remove();
  if(!db||!io.id||io.grado==="ospite")return;
  db.rpc("fm_giornale_emporio",{p_da:new Date(da-864e5).toISOString(),p_a:new Date(da).toISOString()}).then(function(r){
    var A=$("#g4-art");
    if(vista!=="giornale"||giorno!==questo||!A||$("#g4-emp"))return;
    var l=(r&&!r.error&&Array.isArray(r.data))?r.data:[];if(!l.length)return;
    A.insertAdjacentHTML("afterend",'<section id="g4-emp" class="gz-lastra g4-emp" style="--el:'+GZ_EL.acqua+'" aria-label="Emporio"><p class="gz-occ"><i></i>Emporio</p><div class="g4-emp-fila">'+
      l.map(function(g){var pr=g.prodotti||[];
        return '<a class="g4-emp-c" href="emporio.html"><span class="g4-emp-chi"><b>'+esc(g.nome||"")+'</b>'+(g.luogo?'<span>'+esc(g.luogo)+'</span>':'')+'</span>'+
          '<span class="g4-emp-foto">'+pr.slice(0,4).map(function(p){return p.foto?'<img src="'+esc(p.foto)+'" alt="" loading="lazy">':'<span class="g4-emp-v"></span>';}).join("")+'</span>'+
          '<span class="g4-emp-cosa">'+esc(pr.length===1?pr[0].nome:pr.length+" prodotti")+'</span></a>';}).join("")+'</div></section>');
  },function(){});
}
