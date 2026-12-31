/* Le notifiche sul telefono · 24/10/2026 (SQL 117, funzione «notifiche»). Solo notifiche: niente cache, le pagine arrivano sempre fresche. */
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function(e){
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch(x){ d = { titolo: 'FelicitasMundi', testo: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.titolo || 'FelicitasMundi', {
    body: d.testo || '', icon: 'icona-felicitas-192.png?v=1102', badge: 'favicon-felicitas-48.png?v=1024',
    data: { indirizzo: d.indirizzo || 'strumento.html' }
  }));
});
/* 31/12/2026 · il tocco apre proprio il contenuto dell'avviso: l'app già aperta ci va; se non può, o se è in una diretta, si apre una finestra nuova */
self.addEventListener('notificationclick', function(e){
  e.notification.close();
  var base = self.registration.scope, url;
  try { url = new URL(e.notification.data && e.notification.data.indirizzo || 'strumento.html', base); } catch(x){ url = new URL('strumento.html', base); }
  if (url.origin !== self.location.origin) url = new URL('strumento.html', base);
  url = url.href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(ws){
    var w = ws.filter(function(c){ return c.url.indexOf(base) === 0 && !/\/diretta[^\/]*\.html/.test(c.url); })[0];
    if (!w) return self.clients.openWindow(url);
    return Promise.resolve(w.focus()).catch(function(){ return w; })
      .then(function(){ return w.navigate(url); })
      .catch(function(){ return self.clients.openWindow(url); });
  }));
});
