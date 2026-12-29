/* fm-sali.js · 25/12 · un file grande sale nel deposito a blocchi e, se la rete cade, riprende da dove era arrivato
   (caricamento riprendibile di Supabase, protocollo TUS 1.0.0). Nessun limite di tempo. Non sostituisce mai un file che c'è già.
   Gab, notte 2: la copia da 7 MB «non è salita (nessuna risposta)» sulla rete del telefono.

   fmSali({db, url, chiave, deposito, via, blob, tipo, avanza(fatti,totale), dice(testo)}) → Promise<{gia:true|false}>
   avanza e dice sono facoltativi. Si ferma solo dopo molti tentativi di fila senza un byte in più. */
(function(){
  var BLOCCO=6*1024*1024, TUS='1.0.0', FERMO_DOPO=40, FERMA_MS=(window.FM_SALI_FERMA_MS||45000);
  function b64(t){ return btoa(unescape(encodeURIComponent(String(t)))); }
  function chiaveMem(o){ return 'fm-sali:'+o.deposito+'/'+o.via+':'+o.blob.size; }
  function aspetta(ms){ return new Promise(function(f){ setTimeout(f,ms); }); }
  function gettone(o){ return o.db.auth.getSession().then(function(r){ var s=r&&r.data&&r.data.session; if(!s) throw new Error('Serve entrare.'); return s.access_token; }); }
  /* una richiesta: risolve con {stato, testa(nome), testo}; rifiuta solo se la rete non risponde */
  function chiedi(o, metodo, dove, teste, corpo, su){ return gettone(o).then(function(tok){ return new Promise(function(ok, no){
    var x=new XMLHttpRequest(); x.open(metodo, dove, true);
    x.setRequestHeader('Authorization','Bearer '+tok); x.setRequestHeader('apikey',o.chiave); x.setRequestHeader('Tus-Resumable',TUS);
    Object.keys(teste||{}).forEach(function(k){ x.setRequestHeader(k,teste[k]); });
    /* 28/12, notte 5: una richiesta rimasta appesa senza errore teneva ferma la copia (e con lei la pubblicazione) senza limite.
       Se per 45 secondi non passa un byte la richiesta si tronca: vale come rete caduta e si riprende da dove era arrivata. */
    var cane=null, sveglia=function(){ clearTimeout(cane); cane=setTimeout(function(){ try{ x.abort(); }catch(e){} },FERMA_MS); };
    if(x.upload) x.upload.onprogress=function(e){ sveglia(); if(su) su(e.loaded); };
    x.onprogress=sveglia; x.onloadend=function(){ clearTimeout(cane); }; sveglia();
    x.onload=function(){ ok({stato:x.status, testa:function(n){ try{ return x.getResponseHeader(n); }catch(e){ return null; } }, testo:x.responseText||''}); };
    x.onerror=x.onabort=x.ontimeout=function(){ no(new Error('rete')); };
    x.send(corpo||null); }); }); }
  function semplice(o){ return o.db.storage.from(o.deposito).upload(o.via, o.blob, {contentType:o.tipo, upsert:false}).then(function(r){
    if(r.error){ if(/already exists|duplicate/i.test(r.error.message||'')) return {gia:true}; throw r.error; } return {gia:false}; }); }

  window.fmSali=function(o){
    var tot=o.blob.size, base=o.url.replace(/\/$/,'')+'/storage/v1/upload/resumable', mem=chiaveMem(o), dove=null, a=0, fermi=0;
    function avanza(n){ if(o.avanza) try{ o.avanza(Math.min(n,tot),tot); }catch(e){} }
    function dice(t){ if(o.dice) try{ o.dice(t); }catch(e){} }
    function crea(){ return chiedi(o,'POST',base,{'Upload-Length':String(tot),'x-upsert':'false',
        'Upload-Metadata':'bucketName '+b64(o.deposito)+',objectName '+b64(o.via)+',contentType '+b64(o.tipo||'application/octet-stream')+',cacheControl '+b64('3600')}).then(function(r){
      if(r.stato===409||/already exists|duplicate/i.test(r.testo)) return 'gia';
      if(r.stato!==201) return 'no:'+r.stato;
      var l=r.testa('Location'); if(!l) return 'no:senza indirizzo';
      dove=/^https?:/i.test(l)?l:(o.url.replace(/\/$/,'')+(l.charAt(0)==='/'?'':'/')+l); try{ localStorage.setItem(mem,dove); }catch(e){} a=0; return 'ok'; }); }
    /* dove è arrivato il deposito: -1 se quell'invio non esiste più */
    function arrivato(){ return chiedi(o,'HEAD',dove,{}).then(function(r){ if(r.stato===200||r.stato===204){ var v=parseInt(r.testa('Upload-Offset'),10); return isNaN(v)?a:v; } return -1; }); }
    function blocco(){ var fine=Math.min(a+BLOCCO,tot), da=a;
      return chiedi(o,'PATCH',dove,{'Upload-Offset':String(da),'Content-Type':'application/offset+octet-stream'}, o.blob.slice(da,fine), function(n){ avanza(da+n); }).then(function(r){
        if(r.stato===204||r.stato===200){ var v=parseInt(r.testa('Upload-Offset'),10); a=isNaN(v)?fine:v; fermi=0; avanza(a); return true; }
        if(r.stato===409||r.stato===460||r.stato===404||r.stato===410) return false;        /* non combacia o non c'è più: si richiede dov'è arrivato */
        if(r.stato===401||r.stato===403) throw new Error('Il deposito non accetta questo accesso ('+r.stato+').');
        return false; }); }
    function giro(){
      if(a>=tot){ try{ localStorage.removeItem(mem); }catch(e){} return Promise.resolve({gia:false}); }
      return blocco().then(function(bene){ if(bene) return giro(); throw new Error('riprendo'); }).catch(function(e){
        if(e&&/non accetta/.test(e.message||'')) throw e;
        fermi++; if(fermi>FERMO_DOPO) throw new Error('La rete non regge: riprova tra poco, riparte da dove era arrivato.');
        dice('La rete è caduta: riprendo da '+(a/1048576).toFixed(1).replace('.',',')+' MB…');
        return aspetta(Math.min(20000,1500*fermi)).then(function(){ return arrivato(); }).then(function(v){
          if(v<0){ dove=null; try{ localStorage.removeItem(mem); }catch(e){} return crea().then(function(c){ if(c==='gia') return {gia:true}; if(c!=='ok') throw new Error('Il deposito non risponde ('+c+').'); return giro(); }); }
          if(v>a) fermi=0; a=v; avanza(a); return giro(); }, function(){ return giro(); }); }); }
    /* si riparte da un invio rimasto a metà, se c'è */
    var prima=null; try{ prima=localStorage.getItem(mem); }catch(e){}
    var avvio=prima?(dove=prima, arrivato().then(function(v){ if(v<0){ dove=null; return crea(); } a=v; avanza(a); return 'ok'; }, function(){ dove=null; return crea(); })):crea();
    return avvio.then(function(c){
      if(c==='gia') return {gia:true};
      if(c!=='ok'){ dice(''); return semplice(o); }            /* il deposito non offre l'invio a blocchi: si prova l'invio intero */
      return giro(); }, function(e){ if(e&&e.message!=='rete') throw e; o._n=(o._n||0)+1; if(o._n>FERMO_DOPO) throw new Error('La rete non regge: riprova tra poco.');
        dice('La rete non risponde: riprovo…'); return aspetta(Math.min(20000,1500*o._n)).then(function(){ return window.fmSali(o); }); });
  };
})();
