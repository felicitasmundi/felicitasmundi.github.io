/* VOCE DA LEGGERE · la pagina di lettura di una voce di Coscienza, presa dalla banca dati
   28/12/2026 · Gab: «si» a costruire la pagina di lettura nuova e «I Vicinati del Cibo» come prima voce.
   Gab 26/12: «grandi difficolta a leggere» · «mi interessa vederli tutti assieme in un interfaccia» · 27/12 9:01 sullo stampo provato
   sulla Storia: «molto bello» · 27/12 14:55: «il modello con due colonne non piace molto, col telefono e col pc si vede proprio male».
   Una colonna sola a ogni larghezza: testo subito, linea delle sezioni che muove il testo, foto al loro posto con la vista grande,
   video al punto, ricerca dentro la voce, parole del glossario unico (38o), voci collegate, Aa, Condividi.
   La voce viene da fm_voce_coscienza (SQL 464): testa e testi col segno, in ordine, coi permessi di chi guarda.
   Una voce senza testi col segno non passa di qui: si apre nel libro come prima (aggancio in comune/libro-cervello.js). */
var VL={cache:{},dati:null,ctx:null,foto:[],li:0,mk:[],mi:0,ora:-1,fi:0,alta:0,bassa:0,ferma:function(){return false;}};
var VL_FS=[24,27,30,21];
function vlLeggi(id){
  if(!db||!id)return Promise.resolve(null);
  var k=id+"|"+(io.id||"");
  if(!VL.cache[k]){
    var tardi=new Promise(function(ok){setTimeout(function(){ok(undefined);},5000);});
    VL.cache[k]=Promise.race([db.rpc("fm_voce_coscienza",{p_capitolo:id}).then(function(r){var d=r&&!r.error&&r.data;
      return d&&Array.isArray(d.testi)&&d.testi.length?d:vlLibera(id);},function(){return undefined;}),tardi]).then(function(d){
      if(d===undefined){delete VL.cache[k];return null;}return d;});
  }
  return VL.cache[k];
}
/* 30/12/2026 · Gab: «voglio la visione ad alto livello di come esce un enciclopedia poi sfogliabile»: anche una voce coi testi
   senza segno si apre nella stessa pagina di lettura, un testo dopo l'altro nell'ordine in cui sono entrati. Niente viene riscritto. */
function vlLibera(id){
  return Promise.all([db.from("cervello_capitoli").select("id,titolo,descrizione,livello").eq("id",id).maybeSingle(),
    db.from("cervello_righe").select("id,testo,foto,scritta_il,visibile_a_tutti").eq("capitolo_id",id).order("scritta_il")]).then(function(x){
    var c=x[0]&&!x[0].error&&x[0].data,l=(x[1]&&!x[1].error&&x[1].data)||[];
    if(!c||!l.length)return null;
    return {id:id,nome:c.titolo,apertura:c.descrizione||"",livello:c.livello,libera:true,media:[],testi:l.map(function(r,i){
      var t=String(r.testo||"").trim(),a=t.indexOf("\n"),tit=a<0?t:t.slice(0,a),resto=a<0?"":t.slice(a+1);
      var fo=String(r.foto||"").split(/\s+/).filter(function(u){return /\.(jpe?g|png|webp)$/i.test(u);}).map(function(u){
        var q=/^https:\/\/([\w-]+\.supabase\.co\/storage\/v1\/object\/public\/|app\.felicitasmundi\.com\/)/.test(u)?u:fmMediaUrl(u);
        return q?"![]("+new URL(q,location.href).href+")":"";}).filter(Boolean);
      return {posto:i+1,livello:1,titolo:tit.trim(),testo:fo.concat(resto.replace(/\n(?!\s*(-|\d+[.)])\s)/g,"\n\n")).join("\n\n"),aperto:r.visibile_a_tutti,media:[]};})};
  },function(){return undefined;});
}
/* la prima immagine di una voce, per la sua copertina nell'indice */
function vlCopertina(id){return vlLeggi(id).then(function(d){if(!d)return null;
  var m=/!\[[^\]]*\]\(([^)]+)\)/.exec((d.testi||[]).map(function(t){return t.testo||"";}).join("\n")),n=d.immagine||(m&&m[1]);if(!n)return null;
  if(/^https?:\/\//.test(n))return n;
  var tutti=(d.media||[]);(d.testi||[]).forEach(function(t){tutti=tutti.concat(t.media||[]);});
  var f=tutti.filter(function(x){return x.nome===n;})[0];if(!f||!db.storage)return null;
  return db.storage.from("integrator").createSignedUrls([f.percorso],3600).then(function(r){var q=r&&r.data&&r.data[0];return q&&q.signedUrl||null;},function(){return null;});});}
function vlYt(u){var m=/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/.exec(u||"");return m?m[1]:null;}
function vlRiga(t){
  return esc(t).replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/(^|[\s(«])\*([^*\s][^*]*)\*(?=[\s.,;:!?)»]|$)/g,"$1<i>$2</i>");
}
/* il testo di una sezione, nel formato dei testi delle voci: capoversi, > citazioni, ![didascalia](foto), [video](indirizzo "titolo"), - elenchi */
function vlCorpo(testo,media,fonti){
  var h="",par=[],el=[],cit=[],num=[];
  function trova(n){var m=(media||[]).concat(VL.dati.media||[]).filter(function(x){return x.nome===n;})[0];return m?m.percorso:null;}
  function chiudi(){
    if(par.length){h+="<p>"+vlRiga(par.join(" "))+"</p>";par=[];}
    if(el.length){h+=fonti?'<ol class="vl-fonti">':"<ul>";el.forEach(function(x){var p=x.split(/\s+\|\s+(?=https?:\/\/)/);
      h+="<li>"+vlRiga(p[0])+(p[1]?' <a class="vl-apri" href="'+esc(p[1])+'" target="_blank" rel="noopener">Apri ›</a>':"")+"</li>";});h+=fonti?"</ol>":"</ul>";el=[];}
    if(num.length){h+="<ol>"+num.map(function(x){return "<li>"+vlRiga(x)+"</li>";}).join("")+"</ol>";num=[];}
    if(cit.length){var da=/^[—–-]\s*/.test(cit[cit.length-1])&&cit.length>1?cit.pop().replace(/^[—–-]\s*/,""):"";
      h+="<blockquote><p>"+vlRiga(cit.join(" "))+"</p>"+(da?"<cite>"+vlRiga(da)+"</cite>":"")+"</blockquote>";cit=[];}
  }
  String(testo||"").split("\n").forEach(function(r){
    var t=r.trim(),m;
    if(!t){chiudi();return;}
    if((m=/^!\[(.*)\]\((.+)\)$/.exec(t))){chiudi();var p=/^https?:\/\//.test(m[2])?null:trova(m[2]),u=p?"":(/^https?:\/\//.test(m[2])?m[2]:"");
      if(!p&&!u)return;
      h+='<figure><img alt="" loading="lazy"'+(p?' data-vl-m="'+esc(p)+'"':' src="'+esc(u)+'"')+'>'+(m[1]?"<figcaption>"+vlRiga(m[1])+"</figcaption>":"")+"</figure>";return;}
    if((m=/^\[video\]\((\S+)(?:\s+"(.*)")?\)$/.exec(t))){chiudi();var y=vlYt(m[1]);if(!/^https:\/\//.test(m[1]))return;
      h+='<a class="vl-vid" href="'+esc(m[1])+'" target="_blank" rel="noopener"><span class="vl-vi">'+(y?'<img alt="" loading="lazy" src="https://i.ytimg.com/vi/'+y+'/hqdefault.jpg">':"")+"</span><b>"+esc(m[2]||"Video")+"</b></a>";return;}
    if((m=/^#{2,4}\s+(.+)$/.exec(t))){chiudi();h+="<h3>"+vlRiga(m[1])+"</h3>";return;}
    if(/^>\s?/.test(t)){if(par.length||el.length)chiudi();cit.push(t.replace(/^>\s?/,""));return;}
    if(/^-\s+/.test(t)){if(par.length||cit.length)chiudi();el.push(t.replace(/^-\s+/,""));return;}
    if(/^\d+[.)]\s+/.test(t)){if(par.length||cit.length||el.length)chiudi();num.push(t.replace(/^\d+[.)]\s+/,""));return;}
    if(el.length||cit.length||num.length)chiudi();par.push(t);
  });
  chiudi();return h;
}
function vlMargini(){
  var v=$("#vl"),n=$("#nav");if(!v)return;var a=0,b=0,l=0;
  if(n){var r=n.getBoundingClientRect(),W=window.innerWidth,H=window.innerHeight;
    if(r.width>0&&r.height>0){if(r.width>=W*.6){if(r.top>H/2)b=Math.max(0,H-r.top);else a=Math.max(0,r.bottom);}else if(r.left<W/2)l=Math.max(0,r.right);}}
  v.style.top=a+"px";v.style.bottom=b+"px";v.style.left=l+"px";
}
function vlGuscio(){
  var v=$("#vl");if(v)return v;
  v=document.createElement("div");v.id="vl";v.setAttribute("role","dialog");v.setAttribute("aria-modal","true");
  document.body.appendChild(v);document.documentElement.classList.add("vl-su");vlMargini();return v;
}
/* il link di una voce: la pagina di lettura prende posto subito, il resto di Coscienza si carica dietro */
function vlAttesa(id){
  var v=vlGuscio();if(!v.firstChild)v.setAttribute("data-attesa",id);
  vlLeggi(id).then(function(d){var w=$("#vl");if(!d&&w&&w.getAttribute("data-attesa")===id)vlChiudi();});
}
function vlChiudi(){
  var v=$("#vl");if(!v)return;v.remove();document.documentElement.classList.remove("vl-su");
  VL.dati=null;VL.ctx=null;VL.foto=[];VL.mk=[];VL.ora=-1;VL.alta=0;VL.bassa=0;VL.ferma=function(){return false;};
}
/* porta un punto del testo sotto la testata: scendendo la testata si ritira e resta la sola linea, salendo torna intera */
function vlVaiA(el){var p=$("#vl-pag"),c=$("#vl-capo");if(!p||!el)return;var su=p.getBoundingClientRect().top,y=el.getBoundingClientRect().top-su,ora=c?c.getBoundingClientRect().bottom-su:0;
  var sotto=y>ora+8&&p.scrollTop+y>60&&!VL.ferma()?VL.bassa:VL.alta;
  p.scrollTo({top:y+p.scrollTop-sotto-6,behavior:"smooth"});}
function vlApri(d,ctx){
  ctx=ctx||{};VL.dati=d;VL.ctx=ctx;VL.foto=[];VL.mk=[];VL.ora=-1;
  var v=vlGuscio();v.removeAttribute("data-attesa");v.classList.remove("vl-rit");v.setAttribute("aria-label",d.nome||"Voce");
  var sopra=(ctx.via||[]).slice(0,-1),sez=[],h="",aperta=false,linea="";
  function apri(titolo,livello){if(aperta)h+="</div></section>";aperta=true;var i=sez.length;sez.push({t:titolo,l:livello});
    h+='<section data-vl-s="'+i+'">'+(titolo?"<h2>"+esc(titolo)+"</h2>":"")+'<div class="vl-col">';}
  (d.testi||[]).slice().sort(function(a,b){return a.posto-b.posto;}).forEach(function(t){
    var fonti=/^fonti$/i.test(String(t.titolo||"").trim());
    if(t.livello===0){if(!aperta)apri("",0);}
    else if(t.livello===1||!aperta)apri(t.titolo||"",1);
    else{sez.push({t:t.titolo||"",l:2});h+='<h3 data-vl-s="'+(sez.length-1)+'">'+esc(t.titolo||"")+"</h3>";}
    h+=vlCorpo(t.testo,t.media,fonti);
  });
  if(aperta)h+="</div></section>";
  sez.forEach(function(s,i){if(!s.t)return;linea+='<button type="button" data-vl-vai="'+i+'"'+(s.l===2?' class="vl-sub"':"")+'><span class="vl-pt"></span><span class="vl-an">'+esc(s.t)+'</span><span class="vl-mi"></span></button>';});
  var chiusa=io.id&&(d.livello!=="ospiti"||(d.testi||[]).some(function(t){return t.aperto===false;}));
  v.innerHTML='<div id="vl-capo"><header id="vl-su"><div id="vl-dove"><button type="button" id="vl-torna">‹ Coscienza</button>'+sopra.map(function(x,i){return " › "+(i===0&&ctx.parte?'<button type="button" id="vl-parte">'+esc(x)+"</button>":esc(x));}).join("")+" › <b>"+esc(d.nome||"")+"</b></div>"+
      '<input id="vl-cerca" type="search" placeholder="Cerca" autocomplete="off" aria-label="Cerca nella voce"><button type="button" class="vl-tb" id="vl-aa" aria-label="Grandezza del testo">Aa</button>'+
      '<button type="button" class="vl-tb" id="vl-cond">Condividi</button>'+
      '<div id="vl-trov"><span id="vl-trov-n" aria-live="polite"></span><button type="button" class="vl-tb" id="vl-trov-s" aria-label="Risultato prima">‹</button><button type="button" class="vl-tb" id="vl-trov-d" aria-label="Risultato dopo">›</button></div></header>'+
    (linea?'<nav id="vl-linea" aria-label="Le parti della voce"><div class="vl-bin">'+linea+"</div></nav>":"")+"</div>"+
    '<div id="vl-pag"><article id="vl-testo"'+(d.libera?' class="vl-libero"':"")+' data-glo-testo="1" data-glo-ambito="1"><h1>'+esc(d.nome||"")+"</h1>"+
      (chiusa?'<p class="vl-chiusa">Non ancora aperta a tutti</p>':"")+
      (d.apertura?'<p class="vl-lead">'+vlRiga(d.apertura)+"</p>":"")+
      (d.citazione?'<blockquote class="vl-cit"><p>'+vlRiga(d.citazione)+"</p>"+(d.citazione_da?"<cite>"+vlRiga(d.citazione_da)+"</cite>":"")+"</blockquote>":"")+
      h+'<div id="vl-coll" hidden></div>'+
      (ctx.prima||ctx.dopo?'<nav id="vl-sfoglia" aria-label="Sfoglia le voci">'+(ctx.prima?'<button type="button" class="vl-pr"><small>‹ Voce prima</small><b>'+esc(ctx.prima.nome)+"</b></button>":"<span></span>")+
        (ctx.dopo?'<button type="button" class="vl-do"><small>Voce dopo ›</small><b>'+esc(ctx.dopo.nome)+"</b></button>":"<span></span>")+"</nav>":"")+'</article></div>'+
    '<div id="vl-luce" hidden><span class="vl-n"></span><button type="button" class="vl-tb vl-x" aria-label="Chiudi">×</button><button type="button" class="vl-fr vl-s" aria-label="Foto prima">‹</button><img alt=""><div class="vl-d"></div><button type="button" class="vl-fr vl-d2" aria-label="Foto dopo">›</button></div>';
  v.style.setProperty("--vl-fs",VL_FS[VL.fi]+"px");
  var pag=$("#vl-pag"),T=$("#vl-testo");
  $("#vl-torna").onclick=function(){vlChiudi();if(ctx.indice)ctx.indice();};
  if($("#vl-parte"))$("#vl-parte").onclick=function(){vlChiudi();ctx.parte();};
  /* si sfoglia: voce prima e voce dopo, coi tasti in fondo o passando il dito di lato */
  function gira(q,verso){if(!q||!ctx.apriVoce)return;ctx.apriVoce(q.id,verso);}
  if(v.querySelector(".vl-pr"))v.querySelector(".vl-pr").onclick=function(){gira(ctx.prima,-1);};
  if(v.querySelector(".vl-do"))v.querySelector(".vl-do").onclick=function(){gira(ctx.dopo,1);};
  if(ctx.verso)T.classList.add(ctx.verso>0?"vl-da-destra":"vl-da-sinistra");
  var tx=null,ty=0;
  T.addEventListener("touchstart",function(e){var t=e.touches[0];tx=e.touches.length===1&&t.clientX>32&&t.clientX<window.innerWidth-32?t.clientX:null;ty=t.clientY;},{passive:true});
  T.addEventListener("touchend",function(e){if(tx===null)return;var t=e.changedTouches[0],dx=t.clientX-tx,dy=t.clientY-ty;tx=null;
    if(Math.abs(dx)<90||Math.abs(dy)>Math.abs(dx)*.5||String(window.getSelection&&window.getSelection()||""))return;gira(dx<0?ctx.dopo:ctx.prima,dx<0?1:-1);},{passive:true});
  /* le foto del deposito: un indirizzo che vale un'ora, chiesto una volta per tutta la voce */
  var imgs=[].slice.call(T.querySelectorAll("figure img"));
  imgs.forEach(function(im,i){im.setAttribute("data-vl-i",i);var c=im.parentNode.querySelector("figcaption");VL.foto.push({im:im,d:c?c.innerHTML:""});});
  var perc=imgs.map(function(im){return im.getAttribute("data-vl-m");}).filter(function(x,i,a){return x&&a.indexOf(x)===i;});
  function miniature(){[].forEach.call(v.querySelectorAll("#vl-linea [data-vl-vai]"),function(b){var i=+b.getAttribute("data-vl-vai"),s=T.querySelector('section[data-vl-s="'+i+'"]');if(!s)return;
    var f=[].slice.call(s.querySelectorAll("figure img")).filter(function(x){return x.getAttribute("src");}).slice(0,3);
    b.querySelector(".vl-mi").innerHTML=f.map(function(x){return '<img alt="" src="'+esc(x.getAttribute("src"))+'">';}).join("");});}
  if(perc.length&&db.storage)db.storage.from("integrator").createSignedUrls(perc,3600).then(function(r){var m={};((r&&r.data)||[]).forEach(function(x){if(x&&x.signedUrl)m[x.path]=x.signedUrl;});
    if(VL.dati!==d)return;
    imgs.forEach(function(im){var p=im.getAttribute("data-vl-m");if(!p)return;if(m[p])im.src=m[p];else im.parentNode.hidden=true;});miniature();},
    function(){imgs.forEach(function(im){if(im.getAttribute("data-vl-m"))im.parentNode.hidden=true;});});
  else miniature();
  /* la linea delle parti muove il testo, e il testo che scorre muove la linea */
  var SEZ=[].slice.call(T.querySelectorAll("[data-vl-s]")),L=$("#vl-linea");
  if(L)L.onclick=function(e){var b=e.target.closest("[data-vl-vai]");if(b)vlVaiA(T.querySelector('[data-vl-s="'+b.getAttribute("data-vl-vai")+'"]'));};
  /* la testata sta sopra il testo e si ritira mentre si scende, come nelle app di lettura: resta la linea delle parti;
     torna intera appena si risale, in cima alla voce e finché si cerca. Il testo sotto non si sposta. */
  var capo=$("#vl-capo"),su0=$("#vl-su"),ultimo=0;
  function misura(){if(v.classList.contains("vl-rit")||VL.dati!==d)return;var a=capo.offsetHeight,sh=su0.offsetHeight,sic=Math.max(0,(parseFloat(getComputedStyle(su0).paddingTop)||8)-8);
    VL.alta=a;VL.bassa=L?76+sic:0;v.style.setProperty("--vl-capo",a+"px");v.style.setProperty("--vl-su",sh+"px");}
  VL.ferma=function(){return $("#vl-trov").classList.contains("si")||document.activeElement===$("#vl-cerca");};
  function ritira(si){if(v.classList.contains("vl-rit")===si)return;if(si)misura();v.classList.toggle("vl-rit",si);if(!si)setTimeout(misura,260);}
  misura();if(window.ResizeObserver)new ResizeObserver(misura).observe(capo);
  pag.addEventListener("scroll",function(){var y=pag.scrollTop,dy=y-ultimo;if(Math.abs(dy)<10&&y>=60)return;ultimo=y;
    ritira(y>=60&&dy>0&&!VL.ferma());},{passive:true});
  su0.addEventListener("focusin",function(){ritira(false);});
  function dove(){if(!L)return;var su=capo.getBoundingClientRect().bottom,q=-1;SEZ.forEach(function(s){if(s.getBoundingClientRect().top<su+40)q=+s.getAttribute("data-vl-s");});
    if(SEZ.length&&pag.scrollTop>0&&pag.scrollTop+pag.clientHeight>=pag.scrollHeight-4)q=+SEZ[SEZ.length-1].getAttribute("data-vl-s");/* in fondo alla voce è accesa l'ultima parte, anche se corta */
    if(q===VL.ora)return;VL.ora=q;var qui=null;[].forEach.call(L.querySelectorAll("[data-vl-vai]"),function(b){var si=+b.getAttribute("data-vl-vai")===q;b.classList.toggle("qui",si);if(si)qui=b;});
    if(qui)L.scrollTo({left:qui.offsetLeft-(L.clientWidth-qui.offsetWidth)/2,behavior:"smooth"});}
  pag.addEventListener("scroll",dove,{passive:true});dove();
  /* foto grande */
  var luce=$("#vl-luce");
  function mostra(i){var n=VL.foto.length;if(!n)return;VL.li=(i+n)%n;var f=VL.foto[VL.li];if(!f.im.getAttribute("src")){return;}
    luce.querySelector("img").src=f.im.getAttribute("src");luce.querySelector(".vl-d").innerHTML=f.d;luce.querySelector(".vl-n").textContent=(VL.li+1)+" di "+n;luce.hidden=false;}
  T.addEventListener("click",function(e){var im=e.target.closest("figure img");if(im)mostra(+im.getAttribute("data-vl-i"));});
  luce.onclick=function(e){if(e.target.closest(".vl-s"))mostra(VL.li-1);else if(e.target.closest(".vl-d2"))mostra(VL.li+1);else if(e.target.closest(".vl-x")||e.target===luce)luce.hidden=true;};
  /* cerca dentro la voce */
  function norm(x){return x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");}
  function pulisci(){VL.mk.forEach(function(m){var p=m.parentNode;if(p){p.replaceChild(document.createTextNode(m.textContent),m);p.normalize();}});VL.mk=[];}
  function trova(dd){var n=$("#vl-trov-n");if(!VL.mk.length){n.textContent="Nessun risultato";return;}VL.mi=(VL.mi+dd+VL.mk.length)%VL.mk.length;
    VL.mk.forEach(function(m,k){m.classList.toggle("qui",k===VL.mi);});n.textContent=(VL.mi+1)+" di "+VL.mk.length;vlVaiA(VL.mk[VL.mi].closest("p,figure,h2,h3,li,a,blockquote")||VL.mk[VL.mi]);}
  function cerca(q){pulisci();q=norm(q.trim());var tr=$("#vl-trov");if(q.length<2){tr.classList.remove("si");return;}
    var w=document.createTreeWalker(T,NodeFilter.SHOW_TEXT,null),nodi=[],nn;while((nn=w.nextNode()))nodi.push(nn);
    nodi.forEach(function(nd){var t=nd.textContent,s=norm(t);if(s.length!==t.length)return;var k=s.indexOf(q),da=0;if(k<0)return;var fr=document.createDocumentFragment();
      while(k>=0){fr.appendChild(document.createTextNode(t.slice(da,k)));var m=document.createElement("mark");m.textContent=t.slice(k,k+q.length);fr.appendChild(m);VL.mk.push(m);da=k+q.length;k=s.indexOf(q,da);}
      fr.appendChild(document.createTextNode(t.slice(da)));nd.parentNode.replaceChild(fr,nd);});
    tr.classList.add("si");VL.mi=0;trova(0);}
  var ct;$("#vl-cerca").addEventListener("input",function(){var x=this.value;clearTimeout(ct);ct=setTimeout(function(){cerca(x);},200);});
  $("#vl-cerca").addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();trova(1);}});
  $("#vl-trov-s").onclick=function(){trova(-1);};$("#vl-trov-d").onclick=function(){trova(1);};
  /* grandezza del testo e Condividi */
  $("#vl-aa").onclick=function(){VL.fi=(VL.fi+1)%VL_FS.length;v.style.setProperty("--vl-fs",VL_FS[VL.fi]+"px");};
  $("#vl-cond").onclick=function(){var c=this,u=window.fmLinkVoce(d.id),t=d.nome||"Coscienza";
    var f=function(){c.textContent="Link copiato";setTimeout(function(){c.textContent="Condividi";},1600);};
    function copia(){if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(f,function(){prompt("Copia il link",u);});else prompt("Copia il link",u);}
    /* dove il foglio di condivisione del telefono non c'è o non parte, il link si copia */
    if(navigator.share){navigator.share({title:t,url:u}).catch(function(e){if(!e||e.name!=="AbortError")copia();});return;}
    copia();};
  /* voci collegate: le stesse del Cerca (pezzo 29); chi ne tocca una lascia questa pagina */
  var cl=$("#vl-coll");
  if(typeof cvCollegate==="function"&&d.nome){cvCollegate(cl,[d.nome],{voce:d.id,nomeVoce:d.nome});
    cl.addEventListener("click",function(e){if(e.target.closest("[data-cv]"))vlChiudi();},true);}
  /* le parole del glossario unico si segnano da sole (38o guarda i testi nuovi); qui si chiede solo che sia carico */
  if(typeof gloCarica==="function")gloCarica().then(function(){if(VL.dati===d&&typeof gloSegna==="function")gloSegna(T);},function(){});
  pag.scrollTop=0;
}
document.addEventListener("keydown",function(e){var v=$("#vl");if(!v||!v.firstChild)return;var luce=$("#vl-luce");
  if(e.key==="Escape"){if(luce&&!luce.hidden)luce.hidden=true;return;}
  if(luce&&!luce.hidden){var b=luce.querySelector(e.key==="ArrowLeft"?".vl-s":e.key==="ArrowRight"?".vl-d2":"x-x");if(b)b.click();}});
window.addEventListener("resize",vlMargini);
/* il tasto indietro del telefono chiude la pagina di lettura e lascia Coscienza dov'era (07a) */
if(typeof FM_STRATI!=="undefined"){FM_STRATI.push([function(){return $("#vl");},function(){vlChiudi();}]);
  /* una parte aperta dall'indice è un passo: indietro riporta alle quattro parti */
  FM_STRATI.push([function(){return document.querySelector("#lc-box .lc-ptesta");},function(){if(window.fmLibro&&window.fmLibro.chiudiParte)window.fmLibro.chiudiParte();}]);}
window.fmVoceLettura={leggi:vlLeggi,apri:vlApri,copertina:vlCopertina,attesa:vlAttesa,chiudi:vlChiudi};

