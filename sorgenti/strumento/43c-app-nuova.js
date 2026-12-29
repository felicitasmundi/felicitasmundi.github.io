/* APP ANDROID DA AGGIORNARE · 29/12/2026, Gab 23:42: «probabilmente quando escew un aggiornamento, dovrebbe uscire una finestrella
   a chi ha scaricato l app, per aggiornare».
   Le pagine si aggiornano da sole (43b), l'app installata no: chi ha una versione vecchia vede una finestrella, con «Aggiorna» e «Dopo».
   La versione installata la dicono tutte le app uscite finora, dalla prima del 4/9 (FelicitasApp.versione() e la firma del navigatore);
   quella nuova è SC_VER, la stessa della pagina «Scarica l'app»: quando si cambia l'APK si cambia solo lì.
   Mai fuori dall'app Android, mai durante una diretta (nostra o di altri), mai sopra un'altra finestra, mentre si scrive o si ascolta,
   mai davanti a un articolo aperto da un link. «Dopo» la rimanda di 3 giorni. */
(function(){
  if(!window.FelicitasApp&&!/FelicitasApp\//.test(navigator.userAgent||""))return;
  var K="fm_app_avviso",GIORNO=864e5;
  var BUONA=/^20\d\d\.\d\d\.\d\d[a-z]?$/;
  function installata(){
    var l=[],m=/FelicitasApp\/([\w.]+)/.exec(navigator.userAgent||"");if(m)l.push(m[1]);
    try{l.push(String(window.FelicitasApp.versione()||""));}catch(e){}
    l=l.filter(function(x){return BUONA.test(x);}).sort();
    return l.length?l[l.length-1]:"";}
  var mia=installata();
  if(!SC_AVVISA||!mia||!BUONA.test(SC_VER)||mia>=SC_VER)return;
  function rimandata(){try{var x=JSON.parse(localStorage.getItem(K)||"null");return !!(x&&x.v===SC_VER&&Date.now()<x.fino);}catch(e){return false;}}
  function rimanda(giorni){try{localStorage.setItem(K,JSON.stringify({v:SC_VER,fino:Date.now()+giorni*GIORNO}));}catch(e){}}
  function daLink(){return (typeof GZ_DEEP!=="undefined"&&GZ_DEEP)||(typeof RF_DEEP!=="undefined"&&RF_DEEP)||(typeof G4_SOLA!=="undefined"&&G4_SOLA)||(typeof BZ!=="undefined"&&BZ.codice);}
  function libera(){
    return document.visibilityState==="visible"&&!document.getElementById("an-velo")&&!rimandata()&&!daLink()&&
      typeof window.fmTranquillo==="function"&&window.fmTranquillo()&&
      !document.querySelector("#tc-foglio,#fp-velo,#abx-foglio,#cmp-f,#cs-foglio,.ag-foglio-w,.gz-poster")&&
      !document.documentElement.classList.contains("gz-attesa");}
  var chiede=false;
  function prova(){
    if(chiede||!db||!libera())return;chiede=true;
    /* in onda qualcosa: la finestrella aspetta; se non si riesce a saperlo, aspetta lo stesso */
    db.rpc("fm_dirette_in_onda").then(function(r){chiede=false;
      if(r&&!r.error&&Array.isArray(r.data)&&!r.data.length&&libera())mostra();},function(){chiede=false;});}
  function togli(){var v=document.getElementById("an-velo");if(v)v.remove();}
  FM_STRATI.push([function(){return document.getElementById("an-velo");},function(){rimanda(3);togli();}]);
  function mostra(){
    if(!document.getElementById("an-css")){var st=document.createElement("style");st.id="an-css";st.textContent=
      "#an-velo{position:fixed;inset:0;z-index:60;background:rgba(5,10,30,.72);display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;overflow-y:auto}"+
      "#an-velo *{box-sizing:border-box}.an{width:100%;max-width:400px;margin:auto;background:linear-gradient(180deg,#1a2148,#0f1a40);border:1px solid rgba(212,175,106,.55);border-radius:28px;padding:26px 22px 22px;color:#F5F0E6;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.5)}"+
      ".an img{width:72px;height:72px;border-radius:18px;display:block;margin:0 auto 14px}.an h2{font:600 32px/1.1 'Cormorant Garamond',Georgia,serif;margin:0 0 8px;color:#f3dca6;text-transform:none;letter-spacing:0}"+
      ".an p{font-size:18px;line-height:1.45;margin:0 0 18px}.an a,.an button{display:flex;align-items:center;justify-content:center;width:100%;min-height:52px;border-radius:16px;font-family:inherit;font-size:19px;font-weight:700;line-height:1.2;text-decoration:none;cursor:pointer}"+
      ".an a{background:linear-gradient(135deg,#f3dca6,#D4AF6A);color:#0a1430}.an button{margin-top:10px;background:transparent;border:1px solid rgba(212,175,106,.5);color:#f3dca6}";document.head.appendChild(st);}
    var v=document.createElement("div");v.id="an-velo";
    v.innerHTML='<div class="an" role="dialog" aria-modal="true" aria-labelledby="an-t"><img src="icona-felicitas-192.png?v=1102" alt="">'+
      '<h2 id="an-t">Aggiorna l\'app</h2><p>C\'è la versione nuova. Scarica il file, aprilo e tocca «Aggiorna»: si mette sopra quella che c\'è.</p>'+
      '<a id="an-va" href="'+SC_APP_LINK+'">Aggiorna</a><button type="button" id="an-dopo">Dopo</button></div>';
    v.querySelector("#an-dopo").onclick=function(){rimanda(3);togli();};
    v.querySelector("#an-va").addEventListener("click",function(){rimanda(1);setTimeout(togli,300);});
    document.body.appendChild(v);}
  [4000,12000,30000].forEach(function(t){setTimeout(prova,t);});
  document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible")setTimeout(prova,3000);});
})();
