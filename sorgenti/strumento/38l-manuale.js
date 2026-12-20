/* ═══ MANUALE D'USO, PAGINA PUBBLICA · thread «Scrivere il manuale d'uso di Integrator» · 20/12/2026 ═══
   Il link pubblico del manuale è una pagina dell'app (strumento.html?v=manuale, condivisa da pagine/manuale.html), non un PDF.
   Contenuto: gli stessi capitoli del manuale in PDF (manuale/manuale.json, rifatto da manuale-integrator/sorgenti/genera-pagina.py).
   Si aggiorna da solo: in cima «Novità» legge dal Cervello le card della voce «Manuale d'uso» cambiate dopo l'ultima edizione.
   Il manuale tecnico non sta nel sito: sono le card della voce «Manuale tecnico» (SQL 433), che la banca dati fa leggere
   solo a chi entra in Integrator. Le righe dei capitoli sono testo semplice (## titolo, - punto, | tabella |, » flusso, > nota,
   ![didascalia](immagine)): si scrive sempre con esc(), mai HTML preso dai dati. */
var MAN={dati:null,tec:null,nov:null,aperto:null};
function manInl(s){return esc(s).replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/ ?\{(In sviluppo|Online)\}/g,function(x,k){return ' <span class="man-st'+(k==="Online"?" on":"")+'">'+k+'</span>';});}
function manImg(n,cap){if(!/^[a-z0-9-]+$/.test(n))return "";
  return '<figure class="man-fig"><img src="manuale/immagini/'+n+'.jpg" alt="'+esc(cap||"")+'" loading="lazy" decoding="async">'+(cap?'<figcaption>'+esc(cap)+'</figcaption>':'')+'</figure>';}
function manMd(t){
  return String(t||"").split(/\n{2,}/).map(function(b){b=b.replace(/^\n+|\n+$/g,"");if(!b)return "";var L=b.split("\n");
    if(/^### /.test(b))return '<h4>'+manInl(b.slice(4))+'</h4>';
    if(/^## /.test(b))return '<h3>'+manInl(b.slice(3))+'</h3>';
    if(L.every(function(l){return /^!\[/.test(l);}))return '<div class="man-fila'+(L.length>1?' piu':'')+'">'+L.map(function(l){var m=l.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);return m?manImg(m[2],m[1]):"";}).join("")+'</div>';
    if(L.every(function(l){return /^- /.test(l);}))return '<ul class="man-ul">'+L.map(function(l){return '<li>'+manInl(l.slice(2))+'</li>';}).join("")+'</ul>';
    if(L.every(function(l){return /^\d+\. /.test(l);}))return '<ol class="man-ol">'+L.map(function(l){return '<li>'+manInl(l.replace(/^\d+\. /,""))+'</li>';}).join("")+'</ol>';
    if(L.every(function(l){return /^\+ /.test(l);}))return '<div class="man-big">'+L.map(function(l){var p=l.slice(2).split(" | ");return '<div><strong>'+esc(p[0])+'</strong><span>'+esc(p[1]||"")+'</span></div>';}).join("")+'</div>';
    if(/^» /.test(b))return '<div class="man-fl">'+b.slice(2).split(" | ").map(function(x,i){var k=x.indexOf(": ");
      return (i?'<i aria-hidden="true">↓</i>':'')+'<div><b>'+manInl(k<0?x:x.slice(0,k))+'</b>'+(k<0?'':'<span>'+manInl(x.slice(k+2))+'</span>')+'</div>';}).join("")+'</div>';
    if(/^> /.test(b)){var k=b.indexOf(": ");return '<div class="man-nota"><b>'+manInl(k<0?"Nota":b.slice(2,k))+'</b>'+manInl(k<0?b.slice(2):b.slice(k+2))+'</div>';}
    if(/^" /.test(b)){var p=b.slice(2).split(" — ");return '<blockquote class="man-cit">'+manInl(p[0])+(p[1]?'<small>'+esc(p[1])+'</small>':'')+'</blockquote>';}
    if(L.every(function(l){return /^\|.*\|$/.test(l);})){
      var R=L.map(function(l){return l.slice(1,-1).split("|").map(function(c){return c.trim();});}),n=Math.max.apply(null,R.map(function(r){return r.length;}));
      return '<div class="man-tab'+(n>3?' fitta':'')+'"><table>'+R.map(function(r,i){
        if(r.length===1&&n>1)return '<tr class="sez"><td colspan="'+n+'">'+manInl(r[0])+'</td></tr>';
        var tg=(i===0&&n>2)?"th":"td";return '<tr>'+r.map(function(c){return '<'+tg+'>'+manInl(c)+'</'+tg+'>';}).join("")+'</tr>';}).join("")+'</table></div>';}
    return '<p>'+manInl(b).replace(/\n/g,"<br>")+'</p>';}).join("");
}
/* un capitolo: la parte prima del primo «##» e ogni «##» diventano card */
function manCard(t){var S=String(t||"").split(/\n\n(?=## )/);
  return S.map(function(s){return '<section class="abx-v man-cd">'+manMd(s)+'</section>';}).join("");}
function manLeggi(){
  if(MAN.dati)return Promise.resolve(MAN.dati);
  return fetch("manuale/manuale.json",{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){MAN.dati=d;return d;});
}
function manCond(){var u="https://app.felicitasmundi.com/pagine/manuale.html",t="Manuale d'uso · FelicitasMundi";
  if(navigator.share){navigator.share({title:t,url:u}).catch(function(){});return;}
  if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){var b=$("#man-cond");if(b){b.textContent="Copiato";setTimeout(function(){if($("#man-cond"))$("#man-cond").textContent="Condividi";},1500);}});}
function manTesta(sopra,tit){return '<div class="abx-testa"><div><span class="abx-sopra">'+esc(sopra)+'</span><h1>'+esc(tit)+'</h1></div><button type="button" class="abx-cond" id="man-cond">Condividi</button></div>';}
var MAN_EL=["aria","acqua","terra","fuoco","etere"];
function vManuale(){
  var c=$("#corpo");abxChiudi();MAN.aperto=null;
  c.innerHTML='<div class="abx man">'+manTesta("Manuale d'uso","Integrator e la piattaforma")+'<div id="man-dentro"><p class="nota">Un momento…</p></div></div>';
  $("#man-cond").onclick=manCond;
  manLeggi().then(function(d){if(vista!=="manuale"||!$("#man-dentro"))return;
    var q=null;try{q=new URLSearchParams(location.search);}catch(e){}
    $("#man-dentro").innerHTML='<p class="man-lead">'+esc(d.lead)+'</p><p class="man-data">Aggiornato al '+esc(d.data)+'</p>'+
      '<div id="man-nov"></div>'+
      '<div class="man-ind">'+d.capitoli.map(function(k,i){return '<button type="button" class="man-cap" data-c="'+i+'" style="--k:var(--fm-'+MAN_EL[i%5]+')"><em>'+k.n+'</em><span><b>'+esc(k.titolo)+'</b><small>'+esc(k.lead)+'</small></span><i aria-hidden="true">›</i></button>';}).join("")+'</div>'+
      '<div class="abx-v man-tec"><h2>Manuale tecnico</h2><p>Per chi analizza il prodotto: architettura, dati, permessi, punti aperti. Si apre a chi entra in Integrator.</p><button type="button" class="abx-oro" id="man-tec">Apri il manuale tecnico</button><p class="nota" id="man-tec-n" hidden></p></div>';
    document.querySelectorAll(".man-cap").forEach(function(b){b.onclick=function(){manApri(+b.dataset.c);};});
    $("#man-tec").onclick=manTecnico;
    manNovita(d);
    if(q&&q.get("tecnico")==="1"&&io.id){try{history.replaceState(history.state,"",location.pathname+"?v=manuale");}catch(e){}manTecnico();}
  }).catch(function(){var b=$("#man-dentro");if(b)b.innerHTML='<p class="nota">Il manuale non si apre adesso. Riprova tra poco.</p>';});
}
function manApri(i,daTec){
  var L=daTec?MAN.tec:MAN.dati.capitoli,k=L[i];if(!k)return;var c=$("#corpo");
  if(typeof fmPasso!=="undefined"&&!MAN.aperto)fmPasso.segna(function(){MAN.aperto=null;if(vista!=="manuale")return;if(daTec)manTecnico(true);else vManuale();});
  MAN.aperto={i:i,tec:!!daTec};
  c.innerHTML='<div class="abx man">'+'<div><button type="button" class="abx-torna" id="man-torna">‹ '+(daTec?'Manuale tecnico':'Manuale')+'</button></div>'+
    manTesta((daTec?'Manuale tecnico':"Manuale d'uso")+' · '+(k.n||(i+1)),k.titolo)+
    (k.lead?'<p class="man-lead">'+esc(k.lead)+'</p>':'')+manCard(k.testo)+
    '<div class="man-pie">'+(i>0?'<button type="button" class="abx-vuoto" id="man-prec">‹ '+esc(L[i-1].titolo)+'</button>':'')+
      (i<L.length-1?'<button type="button" class="abx-oro" id="man-succ">'+esc(L[i+1].titolo)+' ›</button>':'')+'</div></div>';
  window.scrollTo(0,0);
  $("#man-cond").onclick=manCond;
  $("#man-torna").onclick=function(){try{history.back();}catch(e){vManuale();}};
  if($("#man-prec"))$("#man-prec").onclick=function(){manApri(i-1,daTec);};
  if($("#man-succ"))$("#man-succ").onclick=function(){manApri(i+1,daTec);};
}
/* Novità: le card del manuale nel Cervello cambiate dopo l'edizione del sito (si aggiornano da sole) */
function manNovita(d){
  if(!db||MAN.nov===false)return;
  var dopo=function(l){var b=$("#man-nov");if(!b||!l||!l.length)return;
    b.innerHTML='<div class="abx-v man-nv"><h2>Novità</h2>'+l.slice(0,6).map(function(g){var t=String(g.testo||"").trim(),k=t.indexOf("\n");
      var tit=k<0?t:t.slice(0,k),x=(k<0?"":t.slice(k+1)).trim().replace(/^Chi la usa:[^\n]*\n?/,"").replace(/^Stato:[^\n]*\n?/,"").trim();
      return '<details class="man-n"><summary><b>'+esc(tit)+'</b><small>'+esc(new Date(g.modificata_il).toLocaleDateString("it-IT",{day:"numeric",month:"long",timeZone:"Europe/Rome"}))+'</small></summary><div>'+manMd(x)+'</div></details>';}).join("")+'</div>';};
  if(MAN.nov){dopo(MAN.nov);return;}
  db.from("cervello_capitoli").select("id").eq("titolo","Manuale d'uso").is("padre_id",null).limit(1).then(function(q){
    var v=q&&!q.error&&q.data&&q.data[0];if(!v)throw 0;
    return db.from("cervello_capitoli").select("id,titolo").eq("padre_id",v.id);}).then(function(q){
    var ids=(q&&!q.error&&q.data||[]).filter(function(x){return x.titolo!=="Manuale tecnico"&&x.titolo!=="Manuale · Banca dati";}).map(function(x){return x.id;});if(!ids.length)throw 0;
    return db.from("cervello_righe").select("testo,modificata_il").in("capitolo_id",ids).gt("modificata_il",d.dal).order("modificata_il",{ascending:false}).limit(6);}).then(function(q){
    MAN.nov=(q&&!q.error&&q.data)||[];if(vista==="manuale"&&!MAN.aperto)dopo(MAN.nov);}).catch(function(){MAN.nov=false;});
}
/* il manuale tecnico: lo apre chi entra in Integrator; la banca dati non lo mostra agli altri */
function manTecnico(giaLetto){
  var n=$("#man-tec-n");
  if(!io.id){location.href="accesso.html?torna="+encodeURIComponent("strumento.html?v=manuale&tecnico=1")+"&modo=password";return;}
  if(!intPuo()){if(n){n.hidden=false;n.textContent="Il manuale tecnico si apre a chi entra in Integrator.";}return;}
  var mostra=function(){var c=$("#corpo");
    if(typeof fmPasso!=="undefined"&&giaLetto!==true)fmPasso.segna(function(){if(vista==="manuale")vManuale();});
    c.innerHTML='<div class="abx man"><div><button type="button" class="abx-torna" id="man-torna">‹ Manuale</button></div>'+manTesta("Manuale tecnico","Integrator e la piattaforma")+
      (MAN.tec.length?'<div class="man-ind">'+MAN.tec.map(function(k,i){return '<button type="button" class="man-cap" data-c="'+i+'" style="--k:var(--fm-'+MAN_EL[i%5]+')"><em>'+(k.n||i+1)+'</em><span><b>'+esc(k.titolo)+'</b>'+(k.lead?'<small>'+esc(k.lead)+'</small>':'')+'</span><i aria-hidden="true">›</i></button>';}).join("")+'</div>'
        :'<p class="nota">Il manuale tecnico non c\'è ancora.</p>')+'</div>';
    window.scrollTo(0,0);$("#man-cond").onclick=manCond;
    $("#man-torna").onclick=function(){try{history.back();}catch(e){vManuale();}};
    document.querySelectorAll(".man-cap").forEach(function(b){b.onclick=function(){manApri(+b.dataset.c,true);};});};
  if(MAN.tec){mostra();return;}
  if(n){n.hidden=false;n.textContent="Un momento…";}
  db.from("cervello_capitoli").select("id").eq("titolo","Manuale tecnico").limit(1).then(function(q){
    var v=q&&!q.error&&q.data&&q.data[0];if(!v)return {data:[]};
    return db.from("cervello_righe").select("testo,scritta_il").eq("capitolo_id",v.id).order("scritta_il").order("testo");}).then(function(q){
    MAN.tec=(q&&!q.error&&q.data||[]).map(function(g){var t=String(g.testo||"").trim(),k=t.indexOf("\n"),tit=(k<0?t:t.slice(0,k)).trim(),x=(k<0?"":t.slice(k+1)).trim();
      var m=tit.match(/^(\d+) · (.+)$/),p=x.split(/\n\n/),ld=(p[0]&&!/^[#|»>!+\-"]/.test(p[0])&&p.length>1)?p.shift():"";
      return {n:m?+m[1]:0,titolo:m?m[2]:tit,lead:ld,testo:p.join("\n\n")};}).sort(function(a,b){return (a.n||99)-(b.n||99);});
    if(vista==="manuale")mostra();}).catch(function(){if(n){n.hidden=false;n.textContent="Il manuale tecnico non si apre adesso.";}});
}
document.head.insertAdjacentHTML("beforeend","<style>"+
".man h1{font-size:clamp(34px,9vw,46px);overflow-wrap:normal;word-break:normal;hyphens:none}"+
".man-lead{margin:0;font-size:19px;line-height:1.45;color:#F5F0E6}.man-data{margin:4px 0 0;font-size:15px;color:rgba(245,240,230,.65)}"+
".man-ind{display:grid;gap:10px;margin-top:16px}"+
".man-cap{display:flex;align-items:center;gap:14px;width:100%;min-height:72px;padding:14px 16px;border-radius:22px;text-align:left;border:1px solid rgba(255,255,255,.13);"+
"background:radial-gradient(90% 120% at 0% 0%,color-mix(in srgb,var(--k) 28%,transparent),transparent 70%),linear-gradient(160deg,rgba(255,255,255,.10),rgba(255,255,255,.04));box-shadow:0 14px 30px rgba(0,0,0,.28)}"+
".man-cap em{flex:none;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font:600 21px 'Cormorant Garamond',serif;font-style:normal;color:#0a1430;background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--k) 55%,#fff),var(--k));box-shadow:0 0 16px color-mix(in srgb,var(--k) 60%,transparent)}"+
".man-cap span{flex:1;min-width:0}.man-cap b{display:block;font:600 24px/1.1 'Cormorant Garamond',serif;color:#F5F0E6}.man-cap small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-top:3px;font-size:15px;line-height:1.35;color:rgba(245,240,230,.72)}"+
".man-cap i{flex:none;font-style:normal;color:#D4AF6A;font-size:24px}"+
"@media(max-width:480px){.man-cd{padding:14px!important}}.man-cd{padding:18px;font-size:18px;line-height:1.5;overflow:hidden}.man-cd>:first-child{margin-top:0}.man-cd>:last-child{margin-bottom:0}"+
".man-cd h3{margin:0 0 10px;font:600 28px/1.1 'Cormorant Garamond',serif;color:#f3dca6}.man-cd h4{margin:18px 0 6px;font-size:18px;font-weight:600;color:#f3dca6}"+
".man-cd p{margin:0 0 12px}.man-ul,.man-ol{margin:0 0 12px;padding-left:22px}.man-ul li,.man-ol li{margin:4px 0}"+
".man-st{display:inline-block;padding:1px 10px;border-radius:99px;font-size:13px;font-weight:600;letter-spacing:.02em;background:rgba(224,122,85,.22);color:#ffb59a;border:1px solid rgba(224,122,85,.5);vertical-align:2px}.man-st.on{background:rgba(141,191,94,.2);color:#c4e6a2;border-color:rgba(141,191,94,.5)}"+
".man-fl{display:flex;flex-direction:column;align-items:stretch;gap:2px;margin:4px 0 14px}.man-fl>div{padding:10px 14px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(212,175,106,.3)}"+
".man-fl b{display:block;font-weight:600;color:#F5F0E6}.man-fl span{display:block;font-size:16px;color:rgba(245,240,230,.72)}.man-fl i{font-style:normal;text-align:center;color:#D4AF6A;font-size:16px;line-height:1.2}"+
".man-nota{margin:0 0 12px;padding:12px 14px;border-radius:16px;background:rgba(212,175,106,.1);border-left:3px solid #D4AF6A;font-size:17px}.man-nota b{display:block;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#f3dca6;margin-bottom:2px}"+
".man-cit{margin:0 0 14px;padding:4px 0 4px 16px;border-left:3px solid #D4AF6A;font:italic 500 22px/1.3 'Cormorant Garamond',serif;color:#f3dca6}.man-cit small{display:block;margin-top:6px;font:14px 'DM Sans',sans-serif;color:rgba(245,240,230,.7)}"+
".man-tab{overflow-x:auto;margin:0 0 14px;border-radius:16px;border:1px solid rgba(255,255,255,.1)}.man-tab table{border-collapse:collapse;width:100%;overflow-wrap:normal;word-break:normal;hyphens:none;font-size:16px;line-height:1.35}"+
".man-tab td,.man-tab th{padding:9px 12px;text-align:left;vertical-align:top;border-bottom:1px solid rgba(255,255,255,.08)}.man-tab th{color:#f3dca6;font-weight:600;font-size:14px;letter-spacing:.04em}"+
".man-tab tr:last-child td{border-bottom:0}.man-tab td:first-child{font-weight:600}.man-tab tr.sez td{font-size:13px;letter-spacing:.12em;color:#f3dca6;padding-top:14px}"+
".man-tab.fitta table{font-size:13.5px}.man-tab.fitta td,.man-tab.fitta th{padding:7px 3px}.man-tab.fitta th{font-size:11.5px;letter-spacing:0}.man-tab.fitta td:first-child,.man-tab.fitta th:first-child{padding-left:8px}.man-tab.fitta td:not(:first-child),.man-tab.fitta th:not(:first-child){text-align:center}"+
".man-fila{display:grid;gap:12px;margin:4px 0 14px}.man-fila.piu{grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr))}"+
".man-fig{margin:0;text-align:center}.man-fig img{display:block;width:100%;max-width:340px;height:auto;margin:0 auto;border-radius:22px;border:1px solid rgba(255,255,255,.16);box-shadow:0 16px 36px rgba(0,0,0,.4)}"+
".man-fig figcaption{margin-top:8px;font-size:15px;line-height:1.35;color:rgba(245,240,230,.72)}"+
".man-big{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:0 0 14px}.man-big div{padding:12px;border-radius:18px;background:rgba(255,255,255,.06);text-align:center}"+
".man-big strong{display:block;font:600 36px/1 'Cormorant Garamond',serif;color:#f3dca6}.man-big span{font-size:14px;color:rgba(245,240,230,.72)}"+
".man-nv,.man-tec{padding:18px;margin-top:16px}.man-nv h2,.man-tec h2{margin:0 0 8px;font:600 28px/1.1 'Cormorant Garamond',serif;color:#f3dca6}.man-tec p{margin:0 0 12px;font-size:17px}"+
".man-n{border-top:1px solid rgba(255,255,255,.1);padding:10px 0}.man-n summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:10px;font-size:18px}.man-n summary small{flex:none;color:rgba(245,240,230,.65);font-size:14px}"+
".man-n>div{margin-top:8px;font-size:17px}"+
".man .abx-oro{color:#0a1430}.man .abx-vuoto{color:#f3dca6}"+
".man-pie{display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;margin-top:6px}.man-pie button{max-width:100%}"+
"</style>");
