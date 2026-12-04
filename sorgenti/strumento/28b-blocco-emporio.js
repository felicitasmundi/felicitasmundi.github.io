/* 4/12/2026 · matrice del Giornale (Gab 3/12: «nel giornale ci dovrebbe essere un unico blocco chiamato Emporio e poi una serie di card
   dove tu puoi scorrere i prodotti che sono stati inseriti. In questo caso mettili invicinati»; 4/12: «solo i confermati»).
   Blocco Emporio: i prodotti confermati il giorno prima del giorno del Giornale, card da scorrere, solo per i vicinati (non ospiti).
   Se non c'è niente, il blocco non compare. */
function g4Emporio(da,questo){
  var old=$("#g4-emp");if(old)old.remove();
  if(!db||!io.id||io.grado==="ospite")return;
  db.from("prodotti").select("id,nome,foto").eq("stato","pubblico")
    .gte("confermato_il",new Date(da-864e5).toISOString()).lt("confermato_il",new Date(da).toISOString())
    .order("confermato_il").limit(24).then(function(r){
      var A=$("#g4-art");
      if(vista!=="giornale"||giorno!==questo||!A||$("#g4-emp"))return;
      var l=(r&&!r.error&&r.data)||[];if(!l.length)return;
      A.insertAdjacentHTML("afterend",'<section id="g4-emp" class="gz-lastra g4-emp" style="--el:'+GZ_EL.acqua+'" aria-label="Emporio"><p class="gz-occ"><i></i>Emporio</p><div class="g4-emp-fila">'+
        l.map(function(p){return '<a class="g4-emp-c" href="emporio.html">'+(p.foto?'<img src="'+esc(p.foto)+'" alt="" loading="lazy">':'<span class="g4-emp-v"></span>')+'<b>'+esc(p.nome)+'</b></a>';}).join("")+'</div></section>');
    },function(){});
}
