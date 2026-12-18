/* ═══════════════════════════════════════════════════════════════
   FM-ACCESSO — l'ingresso, dalla versione piatta di Design.

   ⭐ Disegno di Design: accesso-piatto.html.
   ⭐ Si entra colla mail e un codice di sei cifre. NOME e COGNOME sono
      obbligatori e viaggiano coll'invio del codice: il database li
      raccoglie quando la persona nasce. ⛔ Prima nascevano senza nome.

   L'INVITO: ?invito=<il nome-indirizzo di chi invita>. Si mostra chi ti
   aspetta, e dopo l'ingresso si chiama fm_accetta_invito, che scrive
   chi ti ha invitato e ti mette nella sua rubrica.
   IL RITORNO: ?torna=<dove si era> — dopo l'ingresso si torna lì.

   ⭐ I TRE COLLEGAMENTI del patto portano alle pagine della casa:
      condizioni.html · privacy.html · cookie.html, in una scheda nuova,
      così non si perde quello che si è scritto.

   ⚠️ IL NOME DEL PARAMETRO DI fm_accetta_invito non l'ho verificato:
      qui è p_slug. Se il database lo chiama in un altro modo, è una
      riga sola — la costante INVITO_P qui sotto.

   ⭐ IL PATTO sta FRA l'ingresso e il bivio: si guardano le due colonne
      di `persone` — condizioni_accettate e condizioni_versione — e si
      entra solo se la versione accettata è quella di oggi. Quando la
      versione cambia, tutti riaccettano.
      ⛔ Se la verifica non riesce, NON si entra al buio: si chiede il patto.

   Vuole:   fm-piatto.js prima · `db` (Supabase)
   Espone:  SpazioVivo.accesso(dove)
   ═══════════════════════════════════════════════════════════════ */

(function () {
  "use strict";

  var INDIRIZZO = "APP.FELICITASMUNDI/piatti/accesso-piatto.html?v=12181800";
  var INVITO_P = "p_slug";              /* ⚠️ da confermare col database */
  /* ⭐ dopo l'ingresso, se non si torna da nessuna parte:
     chi non ha ancora un talento va alla SOGLIA, non alla home —
     se no si trova una pagina che non gli dice cosa fare. */
  var PATTO_VERSIONE = "2026-10-12";    /* la versione delle condizioni — 12 ottobre: la privacy ha la sez. 6a, le dirette e la tua voce */
  /* ⭐ indirizzi ASSOLUTI: da accesso.html «index.html» relativo può
     puntare al posto sbagliato e il salto fallisce in silenzio. Si parte
     dalla cartella della pagina d'accesso, che è quella del guscio. */
  var CASA = location.href.replace(/accesso\.html.*$/, "").replace(/[^/]*$/, "");
  var SOGLIA = CASA + "strumento.html?v=azione&c=10182300"; /* 31/10, Gab: «non è piu oggi la pagina dove cade l utente all entrata dell app, ma è espandi» (prima 19 ott: «dentro l app va su oggi») */
  var ORME   = CASA + "strumento.html?v=azione&c=10182300"; /* 31/10 Espandi · ⭐ 29 settembre, Gab: chi è già dentro arriva nei Vicinati */

  var F = function () { return window.FMPiatto; };

  /* ⭐ L'OCCHIO: un pannello in fondo che racconta cosa succede, sullo
     schermo, in chiaro. Nessuna Console. Si vede dove la catena si ferma.
     Si toglie cambiando SPIA a false quando l'accesso funziona. */
  /* ⭐ 29 settembre, Gab: la spia a schermo si spegne; il tragitto va in console.
     Per rivederla a schermo: aggiungi ?spia=1 all'indirizzo. */
  var SPIA = /[?&]spia=1/.test(location.search);
  function dico(t) {
    try { console.log("accesso:", t); } catch (e) {}
    if (!SPIA) return;
    try {
      var box = document.getElementById("fm-spia");
      if (!box) {
        box = document.createElement("div");
        box.id = "fm-spia";
        box.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:99999;" +
          "background:#02040c;color:#7FB4DC;font:12px/1.5 monospace;padding:8px 12px;" +
          "max-height:38vh;overflow:auto;border-top:1px solid #D4AF6A;white-space:pre-wrap";
        document.body.appendChild(box);
      }
      var ora = new Date().toLocaleTimeString();
      box.textContent += "\n" + ora + "  " + t;
      box.scrollTop = box.scrollHeight;
    } catch (e) {}
  }

  function param(n) {
    try { return new URLSearchParams(location.search).get(n) || ""; }
    catch (e) { return ""; }
  }
  function vale(R, nome) {
    var el = R.querySelector('[data-c="' + nome + '"]');
    return el ? String(el.value || "").trim() : "";
  }
  /* ⭐ spegne una schermata per davvero: hidden da solo può essere
     battuto da display:flex nel CSS. Si aggiunge display:none inline,
     che nessuna regola CSS può superare. */
  function spegni(R, nome) {
    Array.prototype.forEach.call(R.querySelectorAll('[data-stato="' + nome + '"]'),
      function (el) { el.hidden = true; el.style.display = "none"; });
  }
  function accendi(R, nome) {
    Array.prototype.forEach.call(R.querySelectorAll('[data-stato="' + nome + '"]'),
      function (el) { el.hidden = false; el.style.removeProperty("display"); });
  }

  function errore(R, t) {
    var el = R.querySelector('[data-stato="errore"]');
    if (el) { el.textContent = t || ""; el.hidden = !t; }
  }

  /* ⭐ dire cosa è successo davvero: «riprova» da solo non aiuta nessuno */
  function perche(err) {
    var m = String((err && (err.message || err.error_description)) || "").toLowerCase();
    var n = (err && err.status) || 0;
    if (n === 429 || m.indexOf("rate limit") >= 0 || m.indexOf("too many") >= 0 ||
        m.indexOf("security purposes") >= 0) {
      /* ⭐ Supabase dice quanti secondi mancano: si riportano */
      var s = m.match(/after (\d+) second/);
      return s ? "Un altro codice fra " + s[1] + " secondi: \u00e8 una pausa di sicurezza."
               : "Aspetta un minuto prima di chiederne un altro.";
    }
    if (m.indexOf("invalid") >= 0 && m.indexOf("email") >= 0)
      return "Quella mail non sembra valida: controllala.";
    if (m.indexOf("signups not allowed") >= 0 || m.indexOf("disabled") >= 0)
      return "Le nuove iscrizioni sono chiuse in questo momento.";
    if (m.indexOf("smtp") >= 0 || m.indexOf("send") >= 0 || m.indexOf("mail") >= 0)
      return "La posta non \u00e8 partita dal nostro lato. Riprova fra qualche minuto.";
    if (!navigator.onLine) return "Il telefono non \u00e8 in rete.";
    return "Il codice non \u00e8 partito" + (m ? " (" + m.slice(0, 80) + ")" : "") + ".";
  }

  /* ⭐ la sessione, se c'è. Chi arriva dal collegamento della mail porta il
     gettone nell'indirizzo: Supabase lo raccoglie, ma non all'istante —
     si guarda due volte, a un quarto di secondo di distanza. */
  async function sessioneViva() {
    for (var i = 0; i < 8; i++) {
      try {
        var s = await db.auth.getSession();
        if (s && s.data && s.data.session) return true;
      } catch (e) {}
      /* ⭐ 2 ottobre 17:38, Gab: «non mi deve chiedere i dati ogni volta che entro» — se il gettone è rimasto
         nella memoria del telefono, si prova a rinnovarlo prima di chiedere di nuovo mail e nome */
      var ricordato = false;
      try { for (var k = 0; k < localStorage.length; k++) { if (/^sb-.*-auth-token$/.test(localStorage.key(k))) { ricordato = true; break; } } } catch (e) {}
      if (ricordato && (i === 1 || i === 4)) { try { await db.auth.refreshSession(); } catch (e) {} }
      /* se nell'indirizzo non c'è nessun gettone (e in memoria nemmeno), non c'è niente da aspettare */
      if (i === 0 && !ricordato && !/access_token|[?&]code=|type=magiclink|token_hash/.test(
            location.hash + location.search)) return false;
      await new Promise(function (ok) { setTimeout(ok, 250); });
    }
    return false;
  }

  /* ⭐ perché il codice non torna: le ragioni sono diverse, e si dicono */
  function percheCodice(err) {
    var m = String((err && (err.message || err.error_description)) || "").toLowerCase();
    /* ⭐ 12/12/2026 (diretta del 9/12, «codice già scaduto»): Supabase risponde «Token has expired or is invalid»
       sia per un codice scaduto sia per una cifra sbagliata o un codice sostituito da uno nuovo.
       Prima si diceva sempre «scaduto»; ora si dice la frase che vale in tutti e tre i casi. */
    if (m.indexOf("expired") >= 0 || m.indexOf("invalid") >= 0 || m.indexOf("not found") >= 0)
      return "Quel codice non vale pi\u00f9: vale solo l\u2019ultimo arrivato. " +
             "Tocca \u00abmandane un altro\u00bb qui sopra e usa quello nuovo.";
    if (m.indexOf("rate") >= 0 || (err && err.status === 429))
      return "Troppi tentativi: aspetta qualche minuto.";
    if (!navigator.onLine) return "Il telefono non \u00e8 in rete.";
    return "Il codice non torna" + (m ? " (" + m.slice(0, 80) + ")" : "") + ".";
  }

  /* il patto: true se è accettato nella versione di oggi.
     ⛔ in caso di dubbio torna false — non si entra al buio. */
  async function pattoFatto() {
    try {
      var u = await db.auth.getUser();
      var id = u && u.data && u.data.user && u.data.user.id;
      if (!id) return false;
      var r = await db.from("persone")
        .select("condizioni_accettate,condizioni_versione").eq("id", id).maybeSingle();
      if (r.error) return false;
      var d = r.data;
      return !!(d && d.condizioni_accettate && d.condizioni_versione === PATTO_VERSIONE);
    } catch (e) { return false; }
  }
  /* ⭐ 12/12/2026: la casella delle mail è a parte; vale quella dell'accesso o quella della schermata del patto */
  function vuoleMail(R) {
    var a = R && R.querySelector("#ak-mail"), b = R && R.querySelector("#ak-mail-patto");
    return !!((a && a.checked) || (b && b.checked));
  }
  async function accettaPatto(mail) {
    var u = await db.auth.getUser();
    var id = u && u.data && u.data.user && u.data.user.id;
    if (!id) throw new Error("nessuna sessione");
    /* ⭐ 12 ottobre (controllo del lunedì): il patto copre condizioni e privacy insieme — all'accesso si accettano
       «le condizioni d'uso e l'informativa sulla privacy» — quindi si scrivono anche i tre campi del consenso
       (consenso_dati_il, consenso_uso_il, consenso_versione), che prima nessun file scriveva. */
    var adesso = new Date().toISOString();
    var r = await db.from("persone").update({
      condizioni_accettate: adesso,
      condizioni_versione: PATTO_VERSIONE,
      consenso_dati_il: adesso,
      consenso_uso_il: adesso,
      consenso_versione: PATTO_VERSIONE,
      /* ⭐ 12/12/2026: le mail della comunità solo con la loro casella (le mail del Giornale e gli avvisi guardano avvisi_mail) */
      avvisi_mail: !!mail
    }).eq("id", id);
    if (r.error) throw r.error;
  }

  /* vero se chi è appena entrato non ha ancora nessun talento */
  async function primaVolta() {
    try {
      var u = await db.auth.getUser();
      var id = u && u.data && u.data.user && u.data.user.id;
      if (!id) return true;
      var r = await db.from("orme").select("id", { count: "exact", head: true })
        .eq("persona_id", id).not("talento_id", "is", null);
      return !r.count;
    } catch (e) { return true; }
  }

  /* dopo il patto: chi non ha talenti va alla soglia */
  function mostraPassword(inp){
    /* 18/12/2026, Gab: «per la password metti la possibilità in entrambi le voci, di vedere le password mentre scrivi» */
    if(!inp||inp.getAttribute("data-occhio"))return;inp.setAttribute("data-occhio","1");
    var d=inp.ownerDocument,w=d.createElement("span");w.style.cssText="position:relative;display:block;width:100%";
    inp.parentNode.insertBefore(w,inp);w.appendChild(inp);inp.style.paddingRight="3.2rem";
    var b=d.createElement("button");b.type="button";b.setAttribute("aria-label","Mostra la password");b.setAttribute("aria-pressed","false");
    b.style.cssText="position:absolute;right:6px;top:50%;transform:translateY(-50%);width:2.6rem;height:2.6rem;margin:0;padding:0;border:0;border-radius:50%;background:none;color:#D4AF6A;cursor:pointer;display:flex;align-items:center;justify-content:center";
    var A='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',C='</svg>';
    function dis(){var v=inp.type==="text";b.innerHTML=A+(v?'<path d="M4 4l16 16"/>':'')+C;b.setAttribute("aria-pressed",v?"true":"false");b.setAttribute("aria-label",v?"Nascondi la password":"Mostra la password");}
    b.onclick=function(e){e.preventDefault();var s=inp.selectionStart;inp.type=inp.type==="password"?"text":"password";dis();try{inp.focus();if(s!=null)inp.setSelectionRange(s,s);}catch(x){}};
    dis();w.appendChild(b);
  }

  async function dentro(R, torna) {
    /* ⭐ 24 ottobre (SQL 116), Gab: il link personale dello staff del Festival — ?staff= dà ruolo e gruppo.
       Vale solo con la mail scritta dal nucleo; se non risponde entro 4 secondi si entra lo stesso. */
    var staff = param("staff");
    if (staff) {
      try {
        await Promise.race([
          db.rpc("fm_staff_accetta", { p_codice: staff }),
          new Promise(function (ok) { setTimeout(ok, 4000); })
        ]);
      } catch (es) { console.warn("staff:", es); }
    }
    var prima = await primaVolta();
    /* ⛔ 5 ottobre: si torna solo dentro FelicitasMundi — niente indirizzi esterni */
    if (torna && (/^[a-z][a-z0-9+.-]*:/i.test(torna) || torna.indexOf("//") === 0 || torna.indexOf("\\") > -1)) torna = null;
    var dove = torna || (prima ? SOGLIA : ORME);
    dico("salto verso: " + dove);
    location.href = dove;
    /* ⛔ se dopo un istante siamo ancora qui, il salto è stato bloccato */
    setTimeout(function () { dico("\u26a0 ancora qui: il salto non \u00e8 partito"); }, 700);
  }

  async function accesso(dove) {
    var box = typeof dove === "string" ? document.querySelector(dove) : dove;
    if (!box || !window.FMPiatto) return;
    var R = await F().monta(box, INDIRIZZO, { fisso: true }); /* 14/12: Entra alta quanto lo schermo */
    if (R && R.body) R = R.body;
    var P = F();

    var invito = param("invito"), torna = param("torna");

    /* ⛔ IL TASTO «entra» è type="submit" dentro un <form> con
       onsubmit="return false": premendo, il browser tenta l'invio del
       form, che viene annullato — e col form si annulla anche il click,
       così il gesto non parte MAI (in Rete non compare verify). La cura:
       togliere "submit" a quel tasto, farne un bottone normale. Da qui,
       senza toccare la pagina di Design. */
    Array.prototype.forEach.call(R.querySelectorAll('button[type="submit"]'),
      function (b) { b.setAttribute("type", "button"); });
    Array.prototype.forEach.call(R.querySelectorAll("form"), function (f) {
      f.addEventListener("submit", function (e) { e.preventDefault(); });
    });

    /* ⭐ i tre collegamenti del patto: le pagine vere della casa */
    /* ⭐ indirizzi pieni: il piatto vive in un riquadro dentro piatti/, e «privacy.html» da solo puntava lì */
    P.riempi(R, { patto: { condizioni: CASA + "condizioni.html", privacy: CASA + "privacy.html",
                           cookie: CASA + "cookie.html" } });
    Array.prototype.forEach.call(
      R.querySelectorAll('[data-c^="patto."]'), function (a) { a.target = "_blank"; });

    /* chi ti ha invitato: il nome si vede anche senza account */
    if (invito) {
      P.stato(R, "da-invito", true);
      try {
        /* ⭐ 3 ottobre (SQL 42): da fuori le persone non si leggono più in elenco — il nome di chi invita lo dà fm_chi_invita */
        var q = await db.rpc("fm_chi_invita", { p_nome_url: invito });
        var chi = (!q.error && q.data && q.data[0] && q.data[0].nome) || "";
        var n = R.querySelector('[data-stato="da-invito"]');
        if (n && chi) n.textContent = chi + " ti aspetta: nome e cognome servono anche a te.";
      } catch (e) {}
      /* ⭐ 1 ottobre 22:39, Gab: la bio NON va nella pagina d'accesso — il riquadro «chi ti invita» resta spento */
    }

    /* ⭐ CHI ARRIVA DAL COLLEGAMENTO DELLA MAIL è già entrato: Supabase
       raccoglie il gettone dall'indirizzo e apre la sessione da sé. La
       pagina non deve rifargli scrivere niente — prosegue il giro.
       ⚠️ La sessione non compare all'istante: si aspetta un momento. */
    var seiGiaDentro = await sessioneViva();
    if (seiGiaDentro) {
      if (invito) {
        try {
          var pi = {}; pi[INVITO_P] = invito;
          await db.rpc("fm_accetta_invito", pi);
        } catch (e3) { console.warn("invito:", e3); }
      }
      if (!(await pattoFatto())) { spegni(R, "accesso"); accendi(R, "patto"); }
      else { await dentro(R, torna); return; }
    }

    /* ── manda il codice ── */
    P.gesto(R, "manda-codice", async function (e, b) {
      var email = vale(R, "accesso.email"),
          nome = vale(R, "persona.nome"),
          cognome = vale(R, "persona.cognome");
      errore(R, "");
      if (!email || email.indexOf("@") < 0) return errore(R, "Serve una mail che funziona.");
      if (!nome) return errore(R, "Serve il nome.");
      if (!cognome) return errore(R, "Serve il cognome.");
      if (crea) {
        var pw1 = (R.querySelector("#ak-pw-nuova") || {}).value || "", pw2 = (R.querySelector("#ak-pw-ripeti") || {}).value || "";
        if (pw1.length < 8) return errore(R, "Almeno 8 caratteri");
        if (pw1 !== pw2) return errore(R, "Le due password non sono uguali");
      }

      b.disabled = true;
      var era = b.textContent; b.textContent = "un momento\u2026";
      /* ⭐ 12/12/2026: prima, alla fine, «era» riportava il tasto a «Manda il codice» e chi lo ritoccava
         riceveva un secondo codice che spegneva il primo. Ora, a codice partito, resta «mandane un altro». */
      try {
        var r = await db.auth.signInWithOtp({
          email: email,
          options: {
            shouldCreateUser: true,
            data: { nome: nome, cognome: cognome },
            /* ⭐ se qualcuno tocca il collegamento nella mail, torna QUI —
               non alla casa. ⛔ E quel collegamento BRUCIA il codice: è lo
               stesso gettone, si spende una volta sola. */
            emailRedirectTo: location.href
          }
        });
        if (r.error) throw r.error;
        P.riempi(R, { accesso: { email: email } });
        P.stato(R, "codice-mandato", true);
        spuntaServe(email);
        /* ⭐ il tasto resta, e cambia parola: da qui si chiede un altro codice */
        era = "mandane un altro";
        var c = R.querySelector('[data-c="accesso.codice"]');
        if (c) { c.value = ""; if (c.focus) c.focus(); }
        errore(R, "");
      } catch (err) {
        errore(R, perche(err));
        console.warn("accesso:", err);
      }
      b.textContent = era; b.disabled = false;
    });

    /* ── il patto: si accetta e si entra ── */
    P.gesto(R, "accetto", async function (e, b) {
      errore(R, "");
      b.disabled = true;
      var era = b.textContent; b.textContent = "un momento\u2026";
      try { await accettaPatto(vuoleMail(R)); await dentro(R, torna); }
      catch (err) {
        errore(R, "Non \u00e8 stato possibile registrare l\u2019accettazione. Riprova.");
        b.textContent = era; b.disabled = false;
      }
    });

    /* ⭐ 29 settembre, Gab: il consenso sta sotto il codice. «Entra» si accende solo con la spunta
       (non pre-selezionata, come in unisciti.html). */
    var spunta = R.querySelector("#ak-consenso");
    var tastoEntra = R.querySelector('[data-g="entra"]');
    if (spunta && tastoEntra) spunta.onchange = function () { tastoEntra.disabled = !spunta.checked; };
    /* ⭐ 29 settembre, Gab: chi ha già accettato non rimette la spunta.
       Questo telefono ricorda le mail che hanno già accettato (solo la mail, nient'altro);
       e in ogni caso, dopo il codice, se il database dice che il patto c'è, si entra senza spunta. */
    var RICORDO = "fm_patto_mail";
    function giaAccettata(m) {
      try { return (JSON.parse(localStorage.getItem(RICORDO) || "[]")).indexOf(String(m).toLowerCase()) >= 0; } catch (e) { return false; }
    }
    function ricorda(m) {
      try { var l = JSON.parse(localStorage.getItem(RICORDO) || "[]"); m = String(m).toLowerCase();
            if (l.indexOf(m) < 0) l.push(m); localStorage.setItem(RICORDO, JSON.stringify(l.slice(-5))); } catch (e) {}
    }
    function spuntaServe(m) {
      var serve = !giaAccettata(m);
      var l = R.querySelector(".ak-consenso"); if (l) l.style.display = serve ? "" : "none";
      if (tastoEntra) tastoEntra.disabled = serve && !(spunta && spunta.checked);
      return serve;
    }
    var attesaPatto = false;   /* codice già speso, manca solo la spunta */

    /* ── entra ── */
    /* ⭐ 16/12/2026, Gab: «è giusto che laura acceda con una password». Due modi sulla stessa pagina:
       codice per mail (come prima, sempre disponibile) oppure mail e password, per chi ne ha scelta una in «I miei dati». */
    /* 18/12/2026, Gab: «chi entra per la prima volta, non deve entrare col codice, deve creare la password collegata alla mail».
       Modo «crea»: mail, nome, cognome e la password due volte; il codice arriva una sola volta come conferma della mail;
       dopo il codice la password si salva solo se la persona è dello staff (nucleo, ruolo, grado diverso da ospite). */
    var crea = false;
    function modoCrea(si) {
      crea = si;
      Array.prototype.forEach.call(R.querySelectorAll(".ak-crea"), function (x) { x.style.display = si ? "" : "none"; });
      var t = R.querySelector('[data-g="manda-codice"]');
      if (t && !R.querySelector('[data-stato="codice-mandato"]:not([hidden])')) t.textContent = si ? "Crea la password" : "Manda il codice";
    }
    async function salvaPasswordStaff() {
      var pw = (R.querySelector("#ak-pw-nuova") || {}).value || "";
      if (!crea || pw.length < 8) return;
      try {
        var u = await db.auth.getUser(), id = u && u.data && u.data.user && u.data.user.id;
        if (!id) return;
        var p = await db.from("persone").select("grado,nucleo").eq("id", id).maybeSingle();
        var d = (p && p.data) || {}, staff = !!d.nucleo || (d.grado || "ospite") !== "ospite";
        if (!staff) { try { var ru = await db.rpc("fm_miei_ruoli"); staff = !!(ru && !ru.error && ru.data && ru.data.length); } catch (e) {} }
        if (!staff) return;
        var x = await db.auth.updateUser({ password: pw, data: { password_scelta: true } });
        if (x && x.error) { console.warn("crea password:", x.error); return; }
        try { localStorage.setItem("fm_modo_accesso", "password"); localStorage.removeItem("fm_nuova_password"); } catch (e) {}
      } catch (e) { console.warn("crea password:", e); }
    }
    function modoPassword(si) {
      Array.prototype.forEach.call(R.querySelectorAll(".ak-pw"), function (x) { x.style.display = si ? "" : "none"; });
      [".ak-due", '[data-g="manda-codice"]', ".ak-cod"].forEach(function (s) {
        var x = R.querySelector(s); if (x) x.style.display = si ? "none" : "";
      });
      if (si) { P.stato(R, "codice-mandato", false); modoCrea(false); }
      errore(R, "");
      var f = R.querySelector(si ? "#ak-password" : "#ak-email"); if (f && f.focus) f.focus();
    }
    ["#ak-password", "#ak-pw-nuova", "#ak-pw-ripeti"].forEach(function (q) { mostraPassword(R.querySelector(q)); });
    P.gesto(R, "modo-password", function () { modoPassword(true); });
    /* 17/12/2026 (Integrator): ?modo=password apre subito mail e password; il dispositivo ricorda l'ultimo modo usato */
    var MODO = "fm_modo_accesso";
    try { if (param("modo") === "password" || localStorage.getItem(MODO) === "password") modoPassword(true); } catch (e) {}
    /* 18/12/2026: dopo «Password dimenticata? Entra col codice», appena dentro Integrator chiede la password nuova */
    P.gesto(R, "modo-codice", function () { modoPassword(false); try { localStorage.setItem("fm_nuova_password", "1"); } catch (e) {} });
    P.gesto(R, "modo-crea", function () { modoPassword(false); modoCrea(true); var n = R.querySelector("#ak-email"); if (n && !n.value && n.focus) n.focus(); });
    P.gesto(R, "entra-password", async function (e, b) {
      var email = vale(R, "accesso.email"), pw = (R.querySelector("#ak-password") || {}).value || "";
      errore(R, "");
      if (!email || email.indexOf("@") < 0) return errore(R, "Serve una mail che funziona.");
      if (!pw) return errore(R, "Scrivi la password");
      b.disabled = true;
      var era = b.textContent; b.textContent = "un momento\u2026";
      try {
        var r = await db.auth.signInWithPassword({ email: email, password: pw });
        if (r.error) throw r.error;
        if (!(await pattoFatto())) { spegni(R, "accesso"); accendi(R, "patto"); b.textContent = era; b.disabled = false; return; }
        ricorda(email);
        try { localStorage.setItem(MODO, "password"); localStorage.removeItem("fm_nuova_password"); } catch (e) {}
        /* 18/12/2026: chi entra con la password l'ha già scelta (anche da «I miei dati» prima del segno) */
        try { var um = r.data && r.data.user && r.data.user.user_metadata; if (!(um && um.password_scelta)) await db.auth.updateUser({ data: { password_scelta: true } }); } catch (e) {}
        await dentro(R, torna);
        return;
      } catch (err) {
        var m = String((err && (err.code || err.message)) || "").toLowerCase();
        if (m.indexOf("invalid") >= 0 || m.indexOf("credentials") >= 0)
          errore(R, "Mail o password non tornano. Se non la ricordi, entra col codice.");
        else errore(R, perche(err));
        console.warn("accesso password:", err);
      }
      b.textContent = era; b.disabled = false;
    });

    P.gesto(R, "entra", async function (e, b) {
      /* il codice è già passato: manca solo la spunta */
      if (attesaPatto) {
        if (spunta && !spunta.checked) return errore(R, "Per entrare la prima volta serve la spunta sulle condizioni d\u2019uso e sulla privacy.");
        b.disabled = true;
        try { await accettaPatto(vuoleMail(R)); ricorda(vale(R, "accesso.email")); await dentro(R, torna); }
        catch (ea) { errore(R, "Non \u00e8 stato possibile registrare l\u2019accettazione. Riprova."); b.disabled = false; }
        return;
      }
      var email = vale(R, "accesso.email"), codice = vale(R, "accesso.codice");
      errore(R, "");
      /* ⭐ il codice incollato si porta dietro spazi e segni: si ripulisce */
      codice = String(codice || "").replace(/[^0-9]/g, "");
      /* ⛔ se la pagina è stata ricaricata, la mail è sparita: il codice
         verrebbe verificato contro nessuno */
      if (!email || email.indexOf("@") < 0)
        return errore(R, "Riscrivi la tua mail qui sopra: serve per riconoscere il codice.");
      if (!/^[0-9]{6}$/.test(codice)) return errore(R, "Il codice \u00e8 di sei cifre.");

      b.disabled = true;
      var era = b.textContent; b.textContent = "un momento\u2026";
      try {
        dico("premuto entra, verifico il codice \u2026");
        var r = await db.auth.verifyOtp({ email: email, token: codice, type: "email" });
        if (r.error) throw r.error;
        dico("\u2713 codice accettato (verify ok)");
        await salvaPasswordStaff();
        /* ⭐ il codice è passato (verify 200). Da qui in poi, se qualcosa
           va storto NON è «scaduto»: si mostra l'errore vero, così si vede
           dov'è invece di dare la colpa al codice. */
        if (invito) {
          dico("accetto l'invito \u2026");
          try {
            var p = {}; p[INVITO_P] = invito;
            /* ⛔ l'invito non deve appendere l'ingresso: se non risponde
               entro 4 secondi, si prosegue lo stesso */
            await Promise.race([
              db.rpc("fm_accetta_invito", p),
              new Promise(function (ok) { setTimeout(ok, 4000); })
            ]);
            dico("invito fatto (o saltato)");
          } catch (e2) { dico("invito non riuscito, proseguo"); console.warn("invito:", e2); }
        }
        dico("leggo il patto \u2026");
        var haPatto;
        try { haPatto = await pattoFatto(); }
        catch (ep) { errore(R, "dopo l'ingresso, non riesco a leggere il patto (" +
                     String(ep && ep.message || ep).slice(0,90) + ")");
                     b.textContent = era; b.disabled = false; return; }
        dico("patto letto: " + (haPatto ? "gi\u00e0 accettato" : "da accettare"));
        if (!haPatto) {
          /* ⭐ la spunta sotto il codice È il consenso: si registra qui, senza un'altra schermata.
             Se la spunta manca (mail ricordata ma patto non in regola), il codice è già speso:
             si mostra la spunta e «entra» registra solo il consenso. */
          if (!spunta || !spunta.checked) {
            attesaPatto = true;
            var lc = R.querySelector(".ak-consenso"); if (lc) lc.style.display = "";
            errore(R, "Per entrare la prima volta serve la spunta sulle condizioni d\u2019uso e sulla privacy.");
            b.textContent = era; b.disabled = !(spunta && spunta.checked);
            return;
          }
          dico("registro il consenso \u2026");
          try { await accettaPatto(vuoleMail(R)); }
          catch (ea) { errore(R, "Non \u00e8 stato possibile registrare l\u2019accettazione. Riprova.");
                       b.textContent = era; b.disabled = false; return; }
        }
        ricorda(email);
        try { await dentro(R, torna); }
        catch (ed) { errore(R, "sei entrato, ma non riesco a proseguire (" +
                     String(ed && ed.message || ed).slice(0,90) + ")");
                     b.textContent = era; b.disabled = false; }
      } catch (err) {
        /* solo QUI è davvero il verify del codice */
        errore(R, percheCodice(err));
        console.warn("accesso verify:", err);
        b.textContent = era; b.disabled = false;
      }
    });
  }

  window.SpazioVivo = window.SpazioVivo || {};
  window.SpazioVivo.accesso = accesso;
  window.FMAccesso = { accesso: accesso };
})();
