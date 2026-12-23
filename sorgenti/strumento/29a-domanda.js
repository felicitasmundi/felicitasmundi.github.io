
/* ═══ FAI UNA DOMANDA · il motore che sta nel telefono (23/12/2026) ═══
   Nessuna intelligenza artificiale che scrive: il motore legge le voci e le pagine del Cervello che chi guarda può già vedere
   (le stesse regole di accesso di sempre), le tiene in memoria nel telefono e, alla domanda, trova i brani veri che ne parlano,
   li mette in ordine e li mostra così come sono scritti. Se non trova niente lo dice. Niente esce dal telefono oltre alla lettura. */
var DM={pronto:null,brani:[],df:{},media:1,voci:{}};
var DM_VUOTE={};("a ad al alla alle allo ai agli all c ce che chi ci cio come con cos cosa cose cui d da dal dalla dalle dai degli dei del dell della delle dello di dire dove e ed era essere fa faccio fare fra funziona funzionano gli ha hai hanno ho i il in io l la le lo loro ma me mi mio nei nel nell nella nelle no noi non o per perche piu po posso puo qual quale quali quando quanto quanti quella quello questa queste questi questo se sei serve servono si significa sono sta su sua sue sui sul sulla suo te ti tra trovare trovo tu tua tuo un una uno vi voi vuol vuole").split(" ").forEach(function(w){DM_VUOTE[w]=1;});
/* parole diverse per la stessa cosa: valgono come una sola */
var DM_SIN=[["cibo","alimento","alimenti","alimentazione","mangiare"],["giornale","lunario"],["negozio","emporio","bottega"],["corso","corsi","formazione","formazioni","lezione"],
  ["aiuto","assistenza","supporto"],["costo","costa","prezzo","prezzi","pagare","pagamento"],["entrare","entro","accesso","iscrizione","iscriversi","registrarsi"],["operatore","operatori","felicitatore","felicitatori"],
  ["villaggio","villaggi","comunita"],["pianta","piante","erba","erbe"],["rito","riti","celebrazione","celebrazioni","festa","feste"]];
function dmPiano(s){s=String(s||"").toLowerCase();try{s=s.normalize("NFD").replace(/[\u0300-\u036f]/g,"");}catch(e){}return s;}
/* la radice: «vicinato» e «vicinati» diventano la stessa parola */
function dmRadice(w){if(w.length<=3)return w;var r=w.replace(/[aeiou]+$/,"");return r.length>=3?r:w;}
function dmParole(s){return dmPiano(s).split(/[^a-z0-9]+/).filter(Boolean);}
var DM_GRUPPO={};DM_SIN.forEach(function(g,i){g.forEach(function(w){DM_GRUPPO[dmRadice(dmPiano(w))]=i;});});
function dmBrano(o){var c={},n=0;dmParole(o.testo).forEach(function(w){if(DM_VUOTE[w])return;var r=dmRadice(w);c[r]=(c[r]||0)+1;n++;});
  o.c=c;o.n=n;o.t={};dmParole((o.titolo||"")+" "+(o.voce||"")).forEach(function(w){if(!DM_VUOTE[w])o.t[dmRadice(w)]=1;});
  for(var k in c)DM.df[k]=(DM.df[k]||0)+1;DM.brani.push(o);}
/* legge a pagine di 1000, perché ogni richiesta ne dà al massimo 1000 */
function dmTutte(tabella,colonne,filtra){var out=[];
  function giro(da){var q=db.from(tabella).select(colonne).order("id").range(da,da+999);if(filtra)q=filtra(q);
    return q.then(function(r){if(!r||r.error)throw new Error("lettura");var d=r.data||[];out=out.concat(d);if(d.length===1000&&da<60000)return giro(da+1000);return out;});}
  return giro(0);}
function dmCarica(){if(DM.pronto)return DM.pronto;
  DM.pronto=Promise.all([dmTutte("cervello_capitoli","id,titolo,descrizione,padre_id,sezione",function(q){return q.not("livello","is",null);}),dmTutte("cervello_righe","id,capitolo_id,testo"),
    /* le note che stanno solo in Integrator: le legge chi è entrato e solo quelle che Integrator gli mostra già (stesse regole di accesso);
       se la lettura non riesce il motore va avanti col Cervello */
    io&&io.id?dmTutte("integrator_nodi","id,tipo,titolo,testo,nota",function(q){return q.is("capitolo_id",null).is("riga_id",null).eq("stato","attivo").in("tipo",["titolo","nota","card"]);}).then(null,function(){return [];}):Promise.resolve([])]).then(function(x){
    var voci={};x[0].forEach(function(v){voci[v.id]=v;});DM.voci=voci;DM.brani=[];DM.df={};
    /* anche la voce senza testo si trova dal suo nome */
    x[0].forEach(function(v){dmBrano({cap:v.id,riga:null,voce:v.titolo,titolo:v.titolo,testo:v.descrizione||v.titolo,nudo:!v.descrizione});});
    x[1].forEach(function(r){var v=voci[r.capitolo_id];if(!v)return;var l=String(r.testo||"").split("\n"),tit=(l.shift()||"").trim(),par=l.join("\n").split(/\n+/).map(function(p){return p.trim();}).filter(Boolean);
      if(!par.length){dmBrano({cap:v.id,riga:r.id,voce:v.titolo,titolo:tit,testo:tit});return;}
      /* un brano = uno o più capoversi vicini, finché si arriva a qualche riga */
      var acc="";par.forEach(function(p,i){acc=acc?acc+" "+p:p;if(acc.length>=260||i===par.length-1){dmBrano({cap:v.id,riga:r.id,voce:v.titolo,titolo:tit,testo:acc});acc="";}});});
    (x[2]||[]).forEach(function(n){var corpo=[n.testo,n.nota].filter(Boolean).join(" ").trim(),tit=String(n.titolo||"").trim()||corpo.slice(0,60);if(!tit&&!corpo)return;
      dmBrano({cap:null,riga:null,nodo:n.id,voce:"Integrator",titolo:tit,testo:corpo||tit,nudo:!corpo});});
    var tot=0;DM.brani.forEach(function(b){tot+=b.n;});DM.media=DM.brani.length?tot/DM.brani.length:1;
    return DM;});
  DM.pronto.catch(function(){DM.pronto=null;});
  return DM.pronto;}
/* la domanda diventa gruppi di radici: ogni gruppo è una parola con i suoi sinonimi */
function dmDomanda(t){var gr=[],visti={};dmParole(t).forEach(function(w){if(DM_VUOTE[w]||w.length<2)return;var r=dmRadice(w);if(visti[r])return;visti[r]=1;
    var g=DM_GRUPPO[r],rad=[r];if(g!==undefined)DM_SIN[g].forEach(function(s){var q=dmRadice(dmPiano(s));if(rad.indexOf(q)<0){rad.push(q);visti[q]=1;}});
    gr.push({parola:w,radici:rad});});return gr;}
/* quello che il motore impara resta nel telefono: un brano aperto sale per quelle parole, uno segnato «Non c'entra» scende.
   Cambia solo l'ordine dei brani, mai i testi. */
var DM_SA=null;
function dmSa(){if(DM_SA)return DM_SA;try{DM_SA=JSON.parse(localStorage.getItem("fm-domanda-impara")||"{}")||{};}catch(e){DM_SA={};}return DM_SA;}
function dmImpara(gr,b,quanto){var sa=dmSa(),id=b.riga||b.cap||b.nodo;gr.forEach(function(g){var k=g.radici[0]+"|"+id,v=(sa[k]||0)+quanto;sa[k]=Math.max(-6,Math.min(6,v));});
  try{var ks=Object.keys(sa);if(ks.length>3000)ks.slice(0,ks.length-3000).forEach(function(k){delete sa[k];});localStorage.setItem("fm-domanda-impara",JSON.stringify(sa));}catch(e){}}
function dmCerca(t){var gr=dmDomanda(t),N=DM.brani.length,out=[],sa=dmSa();if(!gr.length||!N)return {gruppi:gr,brani:[]};
  DM.brani.forEach(function(b){var presi=0,p=0;
    gr.forEach(function(g){var meglio=0;g.radici.forEach(function(r){var f=b.c[r]||0,inT=b.t[r]?1:0;if(!f&&!inT)return;
        var idf=Math.log(1+(N-(DM.df[r]||0)+.5)/((DM.df[r]||0)+.5)),s=idf*(f*2.4)/(f+1.4*(.25+.75*b.n/DM.media))+inT*idf*1.2;if(s>meglio)meglio=s;});
      if(meglio>0){presi++;p+=meglio;}});
    if(!presi)return;
    if(b.nudo)p*=.3;
    var imp=0,id=b.riga||b.cap||b.nodo;gr.forEach(function(g){imp+=sa[g.radici[0]+"|"+id]||0;});
    if(imp<=-3*gr.length)return;  /* segnato fuori tema per tutte le parole della domanda */
    out.push({b:b,presi:presi,p:p*(1+imp*.15/gr.length)+imp*.4});});
  var max=0;out.forEach(function(o){if(o.presi>max)max=o.presi;});
  /* contano prima i brani che toccano più parole della domanda */
  out=out.filter(function(o){return o.presi>=Math.max(1,max-1)&&o.presi*2>=gr.length;}).sort(function(a,b){return b.presi-a.presi||b.p-a.p;});
  /* una voce senza pagine si mostra solo se l'indice di chi guarda la può aprire */
  var apre=window.fmLibro&&window.fmLibro.haVoce;
  var perPag={},scelti=[];out.forEach(function(o){var k=o.b.riga||o.b.cap||o.b.nodo;if(!o.b.riga&&!o.b.nodo&&apre&&!apre(o.b.cap))return;if((perPag[k]||0)>=1||scelti.length>=6)return;perPag[k]=1;scelti.push(o.b);});
  return {gruppi:gr,brani:scelti};}
function dmVia(cap){var out=[],v=DM.voci[cap],n=0;while(v&&n++<8){out.unshift(v.titolo);v=v.padre_id?DM.voci[v.padre_id]:null;}out.pop();return out.join(" › ");}
function dmSegna(testo,gr){var rad={};gr.forEach(function(g){g.radici.forEach(function(r){rad[r]=1;});});
  var t=String(testo||"").replace(/\s+/g," ").trim();if(t.length>420){var pos=-1;dmParole(t).some(function(w){if(rad[dmRadice(w)]){pos=dmPiano(t).indexOf(w);return true;}return false;});
    var da=Math.max(0,pos-120);if(da>0)da=t.indexOf(" ",da)+1;var fine=Math.min(t.length,da+420);if(fine<t.length)fine=t.lastIndexOf(" ",fine);t=(da>0?"… ":"")+t.slice(da,fine)+(fine<t.length?" …":"");}
  return esc(t).replace(/[A-Za-zÀ-ÖØ-öø-ÿ0-9]+/g,function(w){return rad[dmRadice(dmPiano(w))]&&!DM_VUOTE[dmPiano(w)]?"<mark>"+w+"</mark>":w;});}
/* è una domanda se ha il punto di domanda, se comincia come una domanda o se è una frase di almeno tre parole */
function dmEDomanda(t){return /\?/.test(t)||/^(che|chi|cos|cosa|come|dove|quando|perch|qual|quant)/i.test(t.trim())||t.trim().split(/\s+/).length>=3;}
function domandaVai(e,t){
  e.innerHTML='<p class="nota">Un momento…</p>';
  dmCarica().then(function(){
    if(!document.body.contains(e)||t!==cercaStato.testo)return;
    var r=dmCerca(t),h="";
    if(r.brani.length){h+='<h2 class="cv-coll-t">Nel Cervello</h2>';
      r.brani.forEach(function(b,i){var via=dmVia(b.cap);
        h+='<button type="button" class="cv-sc dm-b" data-dm="'+i+'"><span class="cv-vt"><b>'+esc((b.riga||b.nodo)&&b.titolo?b.titolo:b.voce)+'</b><span>Apri ›</span></span>'+
          '<small class="dm-via">'+esc(b.nodo?"Integrator":b.riga?(via?via+" › ":"")+b.voce:(via||"Voce dell'indice"))+'</small>'+(b.nudo?'':'<q>'+dmSegna(b.testo,r.gruppi)+'</q>')+'</button><div class="dm-no-r"><button type="button" class="dm-no" data-no="'+i+'">Non c\'entra</button></div>';});}
    else h+='<p class="nota">Nel Cervello non c\'è ancora un testo che risponde a questa domanda.</p>';
    h+='<div class="lc-coll dm-coll" hidden></div>';
    e.innerHTML=h;
    e.querySelectorAll("[data-no]").forEach(function(x){x.onclick=function(){var b=r.brani[+x.getAttribute("data-no")];if(!b)return;dmImpara(r.gruppi,b,-3);
      var c=e.querySelector('[data-dm="'+x.getAttribute("data-no")+'"]');if(c)c.remove();x.parentNode.remove();
      if(!e.querySelector("[data-dm]")){var h2=e.querySelector(".cv-coll-t");if(h2)h2.outerHTML='<p class="nota">Nel Cervello non c\'è ancora un testo che risponde a questa domanda.</p>';}};});
    e.querySelectorAll("[data-dm]").forEach(function(x){x.onclick=function(){var b=r.brani[+x.getAttribute("data-dm")];if(!b||!window.fmLibro)return;dmImpara(r.gruppi,b,1);
      if(b.nodo){window.fmIntegratorRiga=b.nodo;vai("integrator");return;}  /* Integrator si apre su quella riga */
      if(b.riga&&window.fmLibro.apriCarta)window.fmLibro.apriCarta(b.cap,b.riga);else window.fmLibro.apriVoce(b.cap);};});
    var parole=r.gruppi.map(function(g){return g.parola;}).join(" ");
    if(parole&&typeof cvCollegate==="function")cvCollegate(e.querySelector(".dm-coll"),[parole],{nomeVoce:"",cerca:true});
  },function(){if(document.body.contains(e))e.innerHTML='<p class="nota">La ricerca non risponde adesso.</p>';});
}
