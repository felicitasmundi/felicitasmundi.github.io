/* fm-prenota.js · il calendario unico per prenotare giorno e orario (6/12/2026).
   Gab: «crea un calendario e uno prenota orario e giorno»; «ogni trattamento e lezione o consulenza, e cose analoghe
   per cui uno prenota giornata e ora, deve avere una grafica analoga». Lo usano tutte le pagine che prenotano.
   Uso:
     FMPrenota.apri({
       titolo: "Prenota una lezione", sotto: "20 € · un'ora · da soli o in gruppo",
       giorni: [1,2,3,4,5],                       // 1 = lunedì … 7 = domenica
       orari: [{k:"18-19", testo:"18:00 – 19:00"}, {k:"19-20", testo:"19:00 – 20:00"}],
       finoA: 60, ultimaOra: 19,                  // giorni prenotabili da oggi; dopo quest'ora si parte da domani
       tasto: "Vai al pagamento ›",
       conferma: function(giorno, orario, esito){ ... return una Promise; esito(testo) scrive sotto il tasto }
     });
*/
(function(){
  if(window.FMPrenota)return;
  var CSS=".fmp{position:fixed;inset:0;z-index:50;background:rgba(5,10,30,.82);display:flex;align-items:flex-end;justify-content:center;font-family:'DM Sans',system-ui,sans-serif;color:#F5F0E6}"+
  ".fmp .fg{width:100%;max-width:680px;max-height:92svh;overflow:auto;background:#122050;border:1px solid rgba(212,175,106,.3);border-radius:24px 24px 0 0;padding:22px 18px 28px;box-sizing:border-box}"+
  ".fmp h3{margin:0 0 4px;font-family:'Cormorant Garamond',Georgia,serif;font-size:32px;line-height:1.1}.fmp .so{margin:0;color:#c9c6d8;font-size:18px}"+
  ".fmp .cal{margin-top:16px;background:#1a2148;border:1px solid rgba(212,175,106,.3);border-radius:18px;padding:14px}"+
  ".fmp .ct{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}.fmp .ct b{font-family:'Cormorant Garamond',Georgia,serif;font-size:26px;text-transform:capitalize}"+
  ".fmp .ct button{width:44px;height:44px;border-radius:50%;border:1px solid #D4AF6A;background:none;color:#D4AF6A;font-size:24px;cursor:pointer}.fmp .ct button:disabled{opacity:.3;cursor:default}"+
  ".fmp .cs,.fmp .cg{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;text-align:center}.fmp .cs span{font-size:15px;color:#c9c6d8}"+
  ".fmp .cg button,.fmp .cg i{aspect-ratio:1;border-radius:12px;font:600 18px 'DM Sans',system-ui,sans-serif;display:grid;place-items:center;font-style:normal}"+
  ".fmp .cg button{border:1px solid #D4AF6A;background:transparent;color:#F5F0E6;cursor:pointer;padding:0}.fmp .cg button[aria-pressed=true]{background:#D4AF6A;color:#1A1405}.fmp .cg i{color:rgba(201,198,216,.35)}"+
  ".fmp .et{margin:18px 0 8px;font-size:17px;color:#c9c6d8}.fmp .or{display:flex;flex-wrap:wrap;gap:8px}"+
  ".fmp .or button{font:600 18px 'DM Sans',system-ui,sans-serif;padding:12px 16px;border-radius:14px;border:1px solid #D4AF6A;background:transparent;color:#F5F0E6;cursor:pointer}.fmp .or button[aria-pressed=true]{background:#D4AF6A;color:#1A1405}"+
  ".fmp .va{display:block;width:100%;margin-top:18px;border:0;border-radius:999px;padding:18px 22px;background:#D4AF6A;color:#1A1405;font:700 21px 'DM Sans',system-ui,sans-serif;cursor:pointer}.fmp .va:disabled{opacity:.6}"+
  ".fmp .es{min-height:24px;margin:12px 0 0;color:#D4AF6A;font-size:18px}.fmp .ch{display:block;margin:14px auto 0;background:none;border:0;color:#c9c6d8;font:600 18px 'DM Sans',system-ui,sans-serif;cursor:pointer}"+
  ".fmp button:focus-visible{outline:2px solid #F5F0E6;outline-offset:2px}";
  var MESI=["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"];
  function iso(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
  function apri(o){
    if(!document.getElementById("fmp-css")){var st=document.createElement("style");st.id="fmp-css";st.textContent=CSS;document.head.appendChild(st);}
    var giorni=o.giorni||[1,2,3,4,5],orari=o.orari||[],sc={g:null,o:null};
    var oggi=new Date();oggi.setHours(0,0,0,0);if(o.ultimaOra!=null&&new Date().getHours()>=o.ultimaOra)oggi.setDate(oggi.getDate()+1);
    var fine=new Date(oggi);fine.setDate(fine.getDate()+(o.finoA||60));
    var mese=new Date(oggi.getFullYear(),oggi.getMonth(),1);
    var box=document.createElement("div");box.className="fmp";box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-labelledby","fmp-t");
    box.innerHTML='<div class="fg"><h3 id="fmp-t">'+esc(o.titolo||"Prenota")+'</h3>'+(o.sotto?'<p class="so">'+esc(o.sotto)+'</p>':'')+
      '<div class="cal"><div class="ct"><button type="button" data-m="-1" aria-label="Mese prima">‹</button><b></b><button type="button" data-m="1" aria-label="Mese dopo">›</button></div>'+
      '<div class="cs"><span>lun</span><span>mar</span><span>mer</span><span>gio</span><span>ven</span><span>sab</span><span>dom</span></div><div class="cg"></div></div>'+
      '<p class="et">Orario</p><div class="or" role="group">'+orari.map(function(x){return '<button type="button" data-o="'+esc(x.k)+'" aria-pressed="false">'+esc(x.testo||x.k)+'</button>';}).join("")+'</div>'+
      '<button type="button" class="va">'+esc(o.tasto||"Prenota ›")+'</button><p class="es" aria-live="polite"></p><button type="button" class="ch">Chiudi</button></div>';
    document.body.appendChild(box);document.body.style.overflow="hidden";
    var es=box.querySelector(".es");function esito(t){es.textContent=t||"";}
    function disegna(){
      box.querySelector(".ct b").textContent=MESI[mese.getMonth()]+" "+mese.getFullYear();
      var h="",n=new Date(mese.getFullYear(),mese.getMonth()+1,0).getDate();
      for(var i=0;i<(mese.getDay()+6)%7;i++)h+="<i></i>";
      for(var g=1;g<=n;g++){var d=new Date(mese.getFullYear(),mese.getMonth(),g),w=d.getDay()||7,k=iso(d);
        h+=(giorni.indexOf(w)>-1&&d>=oggi&&d<=fine)?'<button type="button" data-g="'+k+'" aria-pressed="'+(sc.g===k)+'" aria-label="'+g+" "+MESI[d.getMonth()]+'">'+g+'</button>':"<i>"+g+"</i>";}
      box.querySelector(".cg").innerHTML=h;
      box.querySelector('[data-m="-1"]').disabled=mese<=new Date(oggi.getFullYear(),oggi.getMonth(),1);
      box.querySelector('[data-m="1"]').disabled=new Date(mese.getFullYear(),mese.getMonth()+1,1)>fine;
      box.querySelectorAll("[data-g]").forEach(function(b){b.onclick=function(){sc.g=b.getAttribute("data-g");esito("");
        box.querySelectorAll("[data-g]").forEach(function(x){x.setAttribute("aria-pressed",String(x===b));});};});}
    box.querySelectorAll("[data-m]").forEach(function(b){b.onclick=function(){mese=new Date(mese.getFullYear(),mese.getMonth()+(+b.getAttribute("data-m")),1);disegna();};});
    box.querySelectorAll("[data-o]").forEach(function(b){b.onclick=function(){sc.o=b.getAttribute("data-o");esito("");
      box.querySelectorAll("[data-o]").forEach(function(x){x.setAttribute("aria-pressed",String(x===b));});};});
    function chiudi(){box.remove();document.body.style.overflow="";document.removeEventListener("keydown",tasti);}
    function tasti(e){if(e.key==="Escape")chiudi();}
    document.addEventListener("keydown",tasti);box.querySelector(".ch").onclick=chiudi;box.onclick=function(e){if(e.target===box)chiudi();};
    box.querySelector(".va").onclick=function(){var v=this;
      if(!sc.g){esito("Scegli il giorno.");return;}if(!sc.o){esito("Scegli l'orario.");return;}
      v.disabled=true;esito("Un momento…");
      Promise.resolve(o.conferma&&o.conferma(sc.g,sc.o,esito)).then(function(){v.disabled=false;},function(){v.disabled=false;esito("Non è partita. Si può riprovare.");});};
    disegna();
    return {chiudi:chiudi};
  }
  window.FMPrenota={apri:apri};
})();
