/* fm-compra.js · 24/12/2026 · comprare un prodotto dell'Emporio dalla pagina in cui si è, senza cambiare pagina.
   Uso, in una pagina dell'app (stesso sito):
     <script src="/communitas-aeterna-prova/comune/fm-compra.js" defer></script>
     <button type="button" data-fm-compra="la-cucina-degli-hare-krishna">…</button>
   oppure da codice: FMCompra.apri("<id del prodotto, o il nome del suo indirizzo>").
   Apre sopra la pagina la scheda del prodotto (foto, prezzo, «Aggiungi al carrello» e carrello dell'Emporio); «← Torna» la chiude
   e si resta dove si era. Solo il pagamento si apre sulla pagina di Stripe, che non si può mostrare dentro un'altra pagina. */
(function(){
  if(window.FMCompra)return;
  var box=null,prima="";
  function chiudi(){if(!box)return;box.remove();box=null;document.documentElement.style.overflow=prima;}
  function apri(k){
    k=String(k||"").toLowerCase();if(!/^[a-z0-9-]{1,80}$/.test(k))return false;
    chiudi();
    box=document.createElement("iframe");box.id="fm-compra";box.title="Emporio";
    box.setAttribute("allowtransparency","true");
    box.style.cssText="position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483000;background:transparent;color-scheme:normal";
    box.src="/communitas-aeterna-prova/emporio.html?c=12242000&sopra=1&scheda="+k;
    prima=document.documentElement.style.overflow;document.documentElement.style.overflow="hidden";
    document.body.appendChild(box);return true;
  }
  window.addEventListener("message",function(ev){if(ev.origin===location.origin&&ev.data&&ev.data.fm==="compra-chiudi")chiudi();});
  document.addEventListener("click",function(ev){var a=ev.target&&ev.target.closest&&ev.target.closest("[data-fm-compra]");if(!a)return;ev.preventDefault();apri(a.getAttribute("data-fm-compra"));});
  document.addEventListener("keydown",function(ev){if(ev.key==="Escape"&&box)chiudi();});
  window.FMCompra={apri:apri,chiudi:chiudi};
})();
