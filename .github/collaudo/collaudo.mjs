// Collaudo dei percorsi di FelicitasMundi (12/12/2026, Gab: «si» al collaudo fisso).
//
// Apre l'app come la apre una persona, in quattro viste (ospite vero; karma yoga, ruolo e nucleo
// SIMULATI: chiSono() viene sostituito e risponde dopo 1,5 s, come l'avvio lento vero) e in tre
// larghezze (telefono, tablet, computer). Percorre i 5 tasti, l'articolo aperto da link e il ritorno
// al Giornale, le pagine pubbliche e i tasti Acquista dell'Emporio.
//
// Non scrive mai nel database: ogni chiamata che potrebbe scrivere viene bloccata qui dentro.
// Non paga nulla: delle pagine di pagamento Stripe legge solo cosa chiedono.
//
// Uso:  node collaudo.mjs --vista ospite [--sito _sito] [--uscita esito]
//   --sito <cartella>  prova la versione che sta per uscire (le richieste ad app.felicitasmundi.com
//                      si servono da quella cartella); senza, prova la versione online.
// Esce con 1 se un percorso si rompe (l'uscita si ferma); gli avvisi non fermano nulla.
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const QUI = path.dirname(fileURLToPath(import.meta.url));
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const VISTA = arg('vista', 'ospite');
const SITO = arg('sito', null);
const USCITA = arg('uscita', 'esito');
const BASE = 'https://app.felicitasmundi.com';
fs.mkdirSync(USCITA, { recursive: true });

const LARGHEZZE = {
  telefono: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  tablet: { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true },
  computer: { viewport: { width: 1366, height: 900 } },
};
const VISTE = {
  ospite: null,
  karma_yoga: { id: '00000000-0000-4000-8000-000000000001', grado: 'karma_yoga', nucleo: false, ruoli: [] },
  ruolo: { id: '00000000-0000-4000-8000-000000000002', grado: 'karma_yoga', nucleo: false, ruoli: [{ funzione: 'giornale', ruolo: 'responsabile' }] },
  nucleo: { id: '00000000-0000-4000-8000-000000000003', grado: 'karma_yoga', nucleo: true, ruoli: [{ funzione: 'logistica', ruolo: 'emporio' }] },
};
const TASTI = [['giornale', 'Lunario'], ['obiettivi', 'Abitare'], ['azione', 'Espandi'], ['emporio', 'Emporio'], ['cervello', 'Coscienza']];
// 1/1/2027 · Gab: il tasto resta «Coscienza», la pagina che apre (e quindi il suo link condiviso) si intitola «Akasha»
const TITOLO_LINK = { cervello: 'Akasha' };

// letture del database permesse; tutto il resto (scritture, contatori, «segna letto») viene bloccato
const RPC_LETTURA = /\/rpc\/fm_[a-z_]*(da_leggere|miei|mio|mia|indice|elenco|lista|leggi|vedi|posso|coordina|salute|cerca|giornale|emporio|prodott|voce|capitol|prossim|in_onda|mosse)/;
const RPC_SCRIVE = /(segna|salva|crea|aggiungi|letti|letto|entra|conferma|invia|prenota|iscri|registra|visita|apri|cambia|togli|cancella|metti|scrivi|aggiorna|nuov)/;

const righe = f => fs.readFileSync(path.join(QUI, f), 'utf8').split('\n').map(r => r.replace(/#.*/, '').trim()).filter(Boolean);
const NOTI = righe('noti.txt');
const PAGINE = righe('pagine.txt').map(r => { const [p, k] = r.split(/\s+/); return { p, rifatta: k === 'rifatta' }; });

const rotti = [], avvisi = [], fatti = [];
const rotto = (dove, cosa) => { const n = NOTI.find(x => cosa.includes(x)); if (n) avvisi.push(`${dove}: ${cosa} (gia' noto)`); else rotti.push(`${dove}: ${cosa}`); };
const avviso = (dove, cosa) => avvisi.push(`${dove}: ${cosa}`);
const sleep = ms => new Promise(r => setTimeout(r, ms));

// 26/12/2026 · le foto dell'archivio si scaricano UNA volta sola (Gab: «ok» alla correzione, dopo lo sforo del traffico di Supabase).
// Prima ogni giro apriva un browser vuoto e riscaricava da capo le stesse foto vere: circa 40 volte a collaudo, per centinaia di collaudi.
// Ora la prima volta la foto si scarica e si tiene nella cartella FOTO (su GitHub la conserva actions/cache tra un collaudo e l'altro);
// dopo, il browser riceve la copia: i controlli sulle immagini (intere, non ritagliate) lavorano sulla foto vera, come prima.
// Una copia vale un giorno, poi si riscarica: una foto tolta o rotta nell'archivio si vede entro un giorno.
// Fuori dalla copia: richieste a pezzi (audio e video in ascolto) e risposte che non sono 200, che passano come prima.
const FOTO = process.env.FM_FOTO || path.join(QUI, '.foto');
const FOTO_GIORNI = 1, FOTO_MAX = 8 * 1024 * 1024;
fs.mkdirSync(FOTO, { recursive: true });
const archivio = { copia: 0, scaricati: 0, byteCopia: 0, byteScaricati: 0, altri: 0, byteAltri: 0 };
const FOTO_ATTESE = new Map();
function chiaveFoto(u) {
  const x = new URL(u);
  if (!/^\/storage\/v1\/(object\/(public|sign)|render\/image\/(public|sign))\//.test(x.pathname)) return null;
  x.searchParams.delete('token');   // l'indirizzo firmato cambia a ogni firma, il file e' lo stesso
  x.searchParams.sort();
  return crypto.createHash('sha1').update(x.pathname + '?' + x.searchParams.toString()).digest('hex');
}
async function fotoDallaCopia(route) {
  const r = route.request(), k = r.method() === 'GET' && !r.headers()['range'] ? chiaveFoto(r.url()) : null;
  if (!k) return false;
  const f = path.join(FOTO, k), fm = f + '.json';
  try {
    if (Date.now() - fs.statSync(f).mtimeMs < FOTO_GIORNI * 864e5) {
      const corpo = fs.readFileSync(f), m = JSON.parse(fs.readFileSync(fm, 'utf8'));
      archivio.copia++; archivio.byteCopia += corpo.length;
      await route.fulfill({ status: 200, body: corpo, headers: { 'content-type': m.tipo, 'access-control-allow-origin': '*', 'cache-control': 'max-age=3600' } });
      return true;
    }
  } catch {}
  // due giri che chiedono la stessa foto nello stesso momento: la scarica uno solo
  if (!FOTO_ATTESE.has(k)) FOTO_ATTESE.set(k, (async () => {
    const resp = await route.fetch();
    if (resp.status() !== 200) return { resp };
    const corpo = await resp.body(), tipo = resp.headers()['content-type'] || 'application/octet-stream';
    archivio.scaricati++; archivio.byteScaricati += corpo.length;
    if (corpo.length <= FOTO_MAX) { fs.writeFileSync(f, corpo); fs.writeFileSync(fm, JSON.stringify({ tipo, url: new URL(r.url()).pathname })); }
    return { corpo, tipo };
  })().finally(() => FOTO_ATTESE.delete(k)));
  const mio = FOTO_ATTESE.get(k), e = await mio.catch(() => null);
  if (!e) { await route.continue().catch(() => {}); return true; }
  if (e.resp) { await route.fulfill({ response: e.resp }).catch(() => route.continue().catch(() => {})); return true; }
  await route.fulfill({ status: 200, body: e.corpo, headers: { 'content-type': e.tipo, 'access-control-allow-origin': '*', 'cache-control': 'max-age=3600' } });
  return true;
}
// la copertina di un link, quando sta nell'archivio: si guarda prima nella copia, e se si scarica si tiene
async function copertinaSiApre(page, og) {
  let k = null; try { k = chiaveFoto(og); } catch {}
  const f = k && path.join(FOTO, k);
  try { if (f && Date.now() - fs.statSync(f).mtimeMs < FOTO_GIORNI * 864e5) { archivio.copia++; archivio.byteCopia += fs.statSync(f).size; return true; } } catch {}
  const img = await page.request.get(og).catch(() => null);
  if (!img || !img.ok()) return false;
  if (k) { try { const corpo = await img.body(); archivio.scaricati++; archivio.byteScaricati += corpo.length;
    if (corpo.length <= FOTO_MAX) { fs.writeFileSync(f, corpo); fs.writeFileSync(f + '.json', JSON.stringify({ tipo: img.headers()['content-type'] || 'application/octet-stream', url: new URL(og).pathname })); } } catch {} }
  return true;
}
function fotoPulisci() {
  for (const n of fs.readdirSync(FOTO)) { const f = path.join(FOTO, n); try { if (Date.now() - fs.statSync(f).mtimeMs > FOTO_GIORNI * 864e5) fs.rmSync(f); } catch {} }
}
const MB = n => (n / 1048576).toFixed(1).replace('.', ',') + ' MB';

function chiSonoFinto(v) {
  if (!v) return 'function chiSono(){return new Promise(function(ok){setTimeout(ok,1500);}).then(function(){return chiSonoVero();});}\nfunction chiSonoVero(){';
  return `function chiSono(){return new Promise(function(ok){setTimeout(ok,1500);}).then(function(){
    io.id=${JSON.stringify(v.id)};io.nome="Prova";io.grado=${JSON.stringify(v.grado)};io.nucleo=${v.nucleo};io.ruoli=${JSON.stringify(v.ruoli)};
    io.coordina=${v.nucleo};io.dirOk=true;io.luogoC=true;io.cognome="Prova";io.luogo="Prova";nomi[io.id]=io.nome;});}
  function chiSonoVero(){`;
}

const TIPI = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.pdf': 'application/pdf', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.ico': 'image/x-icon', '.txt': 'text/plain', '.xml': 'application/xml', '.webmanifest': 'application/manifest+json' };
function fileDelSito(u) {
  let p = decodeURIComponent(new URL(u).pathname);
  let f = path.join(SITO, p);
  if (!f.startsWith(path.resolve(SITO))) return null;
  if (p.endsWith('/')) f = path.join(f, 'index.html');
  else if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  return fs.existsSync(f) ? f : null;
}

async function apri(browser, larg, dove) {
  const ctx = await browser.newContext({ ...LARGHEZZE[larg], locale: 'it-IT', timezoneId: 'Europe/Rome' });
  const page = await ctx.newPage();
  page.on('pageerror', e => rotto(dove, 'errore di programma nella pagina: ' + String(e.message).slice(0, 200)));
  page.on('requestfinished', async q => {
    if (!/supabase\.co\/storage\/v1\/(object|render)\//.test(q.url()) || q.method() !== 'GET') return;
    if (!q.headers()['range'] && chiaveFoto(q.url())) return;   // gia' contata dalla copia
    try { const z = await q.sizes(); archivio.altri++; archivio.byteAltri += z.responseBodySize; } catch {}
  });
  page.on('response', async r => {
    if (r.status() === 400 && r.url().includes('supabase.co')) {
      let t = ''; try { t = (await r.text()).slice(0, 200); } catch {}
      rotto(dove, 'il database rifiuta una lettura (400): ' + t);
    }
  });
  await page.route('**/*', async route => {
    const r = route.request(), u = r.url(), m = r.method();
    if (u.includes('supabase.co')) {
      const lettura = ['GET', 'HEAD', 'OPTIONS'].includes(m) || (m === 'POST' && ((RPC_LETTURA.test(u) && !RPC_SCRIVE.test(u.replace(/\?.*/, ''))) || /storage\/v1\/object\/sign/.test(u)));
      if (!lettura) return route.fulfill({ status: 403, contentType: 'application/json', body: '{"message":"bloccato dal collaudo"}' });
      if (await fotoDallaCopia(route)) return;
      return route.continue();
    }
    const nostro = u.startsWith(BASE + '/');
    const app = nostro && /\/communitas-aeterna-prova\/strumento\.html/.test(u) && r.resourceType() === 'document';
    if (nostro && SITO) {
      const f = fileDelSito(u);
      if (!f) return route.fulfill({ status: 404, body: 'non c\'e\'' });
      let corpo = fs.readFileSync(f);
      if (app) corpo = Buffer.from(corpo.toString('utf8').replace('function chiSono(){', chiSonoFinto(VISTE[VISTA])));
      return route.fulfill({ status: 200, body: corpo, contentType: TIPI[path.extname(f).toLowerCase()] || 'application/octet-stream' });
    }
    if (app) {
      const resp = await route.fetch(); const t = await resp.text();
      if (!t.includes('function chiSono(){')) rotto(dove, 'il collaudo non trova chiSono() nella pagina dell\'app');
      return route.fulfill({ response: resp, body: t.replace('function chiSono(){', chiSonoFinto(VISTE[VISTA])), headers: { ...resp.headers(), 'content-type': 'text/html; charset=utf-8' } });
    }
    return route.continue();
  });
  return { ctx, page };
}

// finestre che escono una volta sola alla prima entrata (Benvenuto, Praticantato): si chiudono come farebbe una persona
async function chiudiFinestre(page) {
  for (let i = 0; i < 3; i++) {
    await sleep(800);
    const c = page.locator('#fp-chiudi'), b = page.getByRole('button', { name: /^Continua$/ });
    if (await c.count()) { await c.first().click().catch(() => {}); continue; }
    if (await b.count()) { await b.first().click().catch(() => {}); continue; }
  }
}

const statoPagina = page => page.evaluate(() => {
  const vis = e => { if (!e) return false; const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const corpo = document.getElementById('corpo');
  const ritagli = [...document.querySelectorAll('#corpo img, main img, article img')].filter(vis).filter(i => i.naturalWidth > 200)
    // le anteprime dei video di YouTube (hqdefault 4:3 con le bande nere) si adattano al 16:9 togliendo le bande: non e' un ritaglio della foto
    .filter(i => !/ytimg\.com|youtube/.test(i.src)).filter(i => {
    const r = i.getBoundingClientRect(), an = i.naturalWidth / i.naturalHeight, ar = r.width / r.height;
    return getComputedStyle(i).objectFit === 'cover' && Math.abs(an - ar) / an > 0.04;
  }).map(i => i.src.split('/').pop().slice(0, 60));
  const el = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
  const coperto = el && el.closest && !el.closest('#corpo,#nav,header.top,#emporio-box') && corpo ? (el.id || String(el.className) || el.tagName).slice(0, 60) : null;
  const cond = [...document.querySelectorAll('button,a')].filter(vis).filter(b => /condividi/i.test((b.textContent || '') + ' ' + (b.getAttribute('aria-label') || '')));
  // 12/12: le pagine aperte nella cornice dell'app (Emporio) hanno Condividi dentro la cornice: si guarda anche lì, con lo spostamento della cornice
  for (const f of document.querySelectorAll('iframe')) { try { const d = f.contentDocument, r = f.getBoundingClientRect(); if (!d || !vis(f)) continue;
    for (const b of d.querySelectorAll('button,a')) { const q = b.getBoundingClientRect(), st = getComputedStyle(b);
      if (q.width > 0 && q.height > 0 && st.visibility !== 'hidden' && st.display !== 'none' && /condividi/i.test((b.textContent || '') + ' ' + (b.getAttribute('aria-label') || '')))
        cond.push({ getBoundingClientRect: () => ({ top: r.top + q.top }) }); } } catch (e) {} }
  const attivo = [...document.querySelectorAll('#nav button')].find(b => /\bon\b|attiv|qui/.test(b.className) || b.getAttribute('aria-current'));
  return {
    url: location.pathname + location.search,
    vista: typeof window.vista === 'string' ? window.vista : null,
    tasti: [...document.querySelectorAll('#nav button')].filter(vis).length,
    attivo: attivo ? attivo.textContent.trim() : null,
    testo: corpo ? corpo.innerText.trim().length : document.body.innerText.trim().length,
    gzSolo: !!(corpo && corpo.classList.contains('gz-solo')),
    aperti: [...document.querySelectorAll('#corpo article.aperta')].map(a => (a.querySelector('[data-gz-apri]') || {}).getAttribute?.('data-gz-apri') || '?'),
    // l'articolo che presenta un programma non si apre da solo: porta alla pagina del programma (giroProgramma)
    articoliQui: [...document.querySelectorAll('#corpo [data-gz-apri]')].map(b => b.getAttribute('data-gz-apri')),
    ritagli, coperto, condividi: cond.length,
    condividiAlto: cond.some(b => b.getBoundingClientRect().top + scrollY < 320),
    largo: document.documentElement.scrollWidth > innerWidth + 2,
    og: (document.querySelector('meta[property="og:image"]') || {}).content || null,
  };
});

// le immagini «lazy» si caricano solo quando passano sullo schermo: si scorre la pagina fino in fondo e si torna su
async function scorri(page) {
  await page.evaluate(async () => {
    const h = () => Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
    for (let y = 0; y < h() && y < 30000; y += Math.round(innerHeight * 0.8)) { scrollTo(0, y); await new Promise(r => setTimeout(r, 150)); }
    await Promise.all([...document.images].filter(i => !i.complete).map(i => new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 4000); })));
    scrollTo(0, 0);
  }).catch(() => {});
  await sleep(500);
}

async function foto(page, nome) { try { await page.screenshot({ path: path.join(USCITA, nome.replace(/[^a-z0-9_.-]/gi, '-') + '.png') }); } catch {} }

async function giroApp(browser, larg) {
  const D = `${VISTA}/${larg}`;
  const { ctx, page } = await apri(browser, larg, D + ' · app');
  let articolo = null;
  try {
    await page.goto(BASE + '/communitas-aeterna-prova/strumento.html', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.locator('#nav button').first().waitFor({ timeout: 20000 });
    await sleep(2500);
    // 18/12: alla prima entrata chi non ha ruoli vede il Benvenuto, che si apre dopo una lettura (fm_karma_mio) e a volte
    // arrivava dopo il primo controllo, coprendo il Giornale. Si aspetta che compaia (fino a 15 s) e lo si chiude, come farebbe la persona.
    if (VISTE[VISTA] && !VISTE[VISTA].nucleo && !VISTE[VISTA].ruoli.length) await page.locator('.bk').first().waitFor({ timeout: 15000 }).catch(() => avviso(D + ' · app', 'il Benvenuto della prima entrata non si e\' aperto'));
    await chiudiFinestre(page);
    for (const [v, nome] of TASTI) {
      const dove = `${D} · ${nome}`;
      await chiudiFinestre(page);
      try { await page.click(`#nav button[data-v="${v}"]`, { timeout: 8000 }); }
      catch { rotto(dove, `il tasto «${nome}» non si tocca (qualcosa lo copre)`); await foto(page, `${VISTA}-${larg}-${nome}-coperto`); continue; }
      await sleep(v === 'emporio' ? 4500 : 3000);
      if (v === 'giornale') await scorri(page);
      const s = await statoPagina(page);
      if (s.tasti !== 5) rotto(dove, `il menu ha ${s.tasti} tasti invece di 5`);
      if (v === 'emporio') {
        const fr = page.frameLocator('#emporio-box iframe');
        const t = await fr.locator('body').innerText({ timeout: 8000 }).catch(() => '');
        if (t.trim().length < 40) rotto(dove, 'l\'Emporio si apre vuoto');
      } else if (s.testo < 40) rotto(dove, 'la pagina si apre vuota');
      if (s.coperto) rotto(dove, `qualcosa copre la pagina (${s.coperto})`);
      if (s.largo) avviso(dove, 'la pagina e\' piu\' larga dello schermo');
      if (v === 'giornale') {
        if (s.aperti.length) rotto(dove, 'dal tasto Giornale un articolo e\' gia\' aperto a tutta pagina');
        if (s.ritagli.length) rotto(dove, `immagini ritagliate nel Giornale: ${s.ritagli.slice(0, 3).join(', ')}`);
        articolo = s.articoliQui.find(id => id !== PROGRAMMA) || null;
      } else if (s.ritagli.length) avviso(dove, `immagini ritagliate: ${s.ritagli.slice(0, 3).join(', ')}`);
      // 19/12 (Gab: «in alto nella home nn c è un tasto per far partire la condivisione»): i 5 tasti sono tutti nella veste nuova,
      // quindi Condividi in alto ferma l'uscita in ogni pagina del menu, Giornale compreso (prima era solo un avviso e il Giornale non si guardava)
      if (!s.condividiAlto) rotto(dove, 'manca «Condividi» in alto');
      await foto(page, `${VISTA}-${larg}-${nome}`);
      fatti.push(dove);
    }
  } catch (e) { rotto(D + ' · app', 'l\'app non si apre: ' + String(e.message).split('\n')[0].slice(0, 160)); await foto(page, `${VISTA}-${larg}-app-non-si-apre`); }
  await ctx.close();
  return articolo;
}

// 19/12: nell'app Android navigator.share non esiste. Si apre l'app come la vede il telefono (niente navigator.share, FelicitasApp.condividi
// come nell'APK) e si tocca il Condividi in alto di ogni pagina del menu: deve partire la condivisione del telefono, non solo «Copiato».
async function giroCondividiApp(browser) {
  const D = `${VISTA}/telefono · app Android`;
  const { ctx, page } = await apri(browser, 'telefono', D);
  await ctx.addInitScript(() => {
    try { delete Navigator.prototype.share; delete Navigator.prototype.canShare; } catch (e) {}
    window.FelicitasApp = { condividi: (t, u) => { try { (window.top.__condivisi = window.top.__condivisi || []).push(u); } catch (e) {} } };
  });
  try {
    await page.goto(BASE + '/communitas-aeterna-prova/strumento.html', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.locator('#nav button').first().waitFor({ timeout: 20000 });
    await sleep(2500);
    if (VISTE[VISTA] && !VISTE[VISTA].nucleo && !VISTE[VISTA].ruoli.length) await page.locator('.bk').first().waitFor({ timeout: 15000 }).catch(() => {});
    await chiudiFinestre(page);
    for (const [v, nome] of TASTI) {
      const dove = `${D} · ${nome}`;
      await chiudiFinestre(page);
      try { await page.click(`#nav button[data-v="${v}"]`, { timeout: 8000 }); } catch { continue; }
      await sleep(v === 'emporio' ? 4500 : 3000);
      const prima = await page.evaluate(() => (window.__condivisi || []).length);
      // il primo Condividi visibile nei primi 320 px (anche dentro la cornice dell'Emporio)
      const toccato = await page.evaluate(() => {
        const vede = (b, dy) => { const q = b.getBoundingClientRect(), st = getComputedStyle(b); return q.width > 0 && q.height > 0 && st.visibility !== 'hidden' && st.display !== 'none' && q.top + dy < 320 && /condividi/i.test((b.textContent || '') + ' ' + (b.getAttribute('aria-label') || '')); };
        let b = [...document.querySelectorAll('button,a')].find(x => vede(x, scrollY));
        if (!b) for (const f of document.querySelectorAll('iframe')) { try { const r = f.getBoundingClientRect(); if (r.width === 0) continue; b = [...f.contentDocument.querySelectorAll('button,a')].find(x => vede(x, r.top)); if (b) break; } catch (e) {} }
        if (!b) return false; b.click(); return true;
      });
      if (!toccato) { rotto(dove, 'manca «Condividi» in alto'); continue; }
      await sleep(800);
      const dopo = await page.evaluate(() => (window.__condivisi || []).length);
      if (dopo <= prima) { rotto(dove, '«Condividi» non apre la condivisione del telefono (copia solo il link)'); continue; }
      fatti.push(dove + ' · Condividi');
      // 19/12 · Gab: «se io sono sul giornale e condivido il giornale, esce quello come pagina e non la pagina espandi».
      // Il link condiviso deve avere nell'anteprima il nome della pagina e la copertina, e chi lo apre deve arrivare su quella pagina.
      const link = await page.evaluate(() => window.__condivisi[window.__condivisi.length - 1]);
      const { ctx: c2, page: p2 } = await apri(browser, 'telefono', dove + ' · link');
      try {
        // la pagina del link si legge prima di aprirla (apre subito l'app e il suo testo non si legge piu'): dallo stesso sito, con fetch
        await p2.goto(BASE + '/robots.txt', { waitUntil: 'domcontentloaded', timeout: 30000 });
        const testa = await p2.evaluate(u => fetch(u, { cache: 'no-store', signal: AbortSignal.timeout(15000) }).then(r => r.ok ? r.text() : '', () => ''), link);
        await p2.goto(link, { waitUntil: 'domcontentloaded', timeout: 30000 });
        const ogT = (testa.match(/property="og:title" content="([^"]*)"/) || [])[1] || '';
        const ogI = (testa.match(/property="og:image" content="([^"]*)"/) || [])[1] || '';
        if (!ogI) rotto(dove, `il link condiviso (${link}) non ha la copertina`);
        const atteso = TITOLO_LINK[v] || nome;
        if (!ogT.toLowerCase().includes(atteso.toLowerCase())) rotto(dove, `l'anteprima del link condiviso dice «${ogT || 'niente'}» invece di «${atteso}»`);
        await p2.waitForURL(/strumento\.html/, { timeout: 15000 }).catch(() => {});
        await p2.locator('#nav button').first().waitFor({ timeout: 20000 }).catch(() => {});
        await sleep(2500);
        const arrivo = await p2.evaluate(() => { const a = [...document.querySelectorAll('#nav button')].find(b => b.getAttribute('aria-current')); return a ? a.textContent.trim() : ''; });
        if (arrivo !== nome) rotto(dove, `chi apre il link condiviso arriva su «${arrivo || 'niente'}» invece di «${nome}»`);
        else fatti.push(dove + ' · link condiviso porta a ' + nome);
      } catch (e) { rotto(dove, 'il link condiviso non si apre: ' + String(e.message).split('\n')[0].slice(0, 120)); }
      await c2.close();
    }
  } catch (e) { rotto(D, 'percorso interrotto: ' + String(e.message).split('\n')[0].slice(0, 160)); }
  await ctx.close();
}

// 20/12 · Gab: «se col telefono apri una slide e leggi uno dei quadranti di abitare, poi torni indietro, col tasto torna indietro,
// lui non esce fuori dalla slide, torna proprio a giornale». Ogni cosa aperta sopra la pagina e' un passo: indietro chiude prima quella.
async function giroIndietro(browser) {
  const D = `${VISTA}/telefono · tasto indietro`;
  const { ctx, page } = await apri(browser, 'telefono', D);
  const stato = () => page.evaluate(() => ({ vista: ((document.querySelector('#nav button[aria-current]') || { getAttribute: () => null }).getAttribute('data-v')), foglio: !!document.getElementById('abx-foglio'),
    passi: window.fmPasso ? window.fmPasso.quanti() : -1, fmp: (history.state && history.state.fmp) || 0 }));
  const indietro = async () => { await page.evaluate(() => history.back()); await sleep(900); return stato(); };
  try {
    await page.goto(BASE + '/communitas-aeterna-prova/strumento.html?v=giornale', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.locator('#nav button').first().waitFor({ timeout: 20000 });
    await sleep(2500);
    if (VISTE[VISTA] && !VISTE[VISTA].nucleo && !VISTE[VISTA].ruoli.length) await page.locator('.bk').first().waitFor({ timeout: 15000 }).catch(() => {});
    await chiudiFinestre(page);
    if ((await stato()).passi < 0) { rotto(D, 'manca il tasto indietro passo per passo (fmPasso)'); await ctx.close(); return; }
    // le finestre chiuse col loro tasto non lasciano passi vuoti
    { const s = await stato(); if (s.passi !== s.fmp) rotto(D, `finestre chiuse ma la cronologia ha ancora ${s.fmp - s.passi} passi vuoti`); }
    await page.click('#nav button[data-v="obiettivi"]'); await sleep(3000);
    const q = page.locator('[data-abp]').first();
    if (!(await q.count())) { avviso(D, 'Abitare senza quadratini dei Ponti: indietro non provato'); await ctx.close(); return; }
    await q.click(); await sleep(1500);
    const leggi = page.locator('.abp-leggi').filter({ visible: true }).first();
    await leggi.click({ timeout: 8000 }); await sleep(800);
    let s = await stato();
    if (!s.foglio) { rotto(D, '«Leggi» dei Ponti non apre il foglio'); await ctx.close(); return; }
    await foto(page, `${VISTA}-telefono-indietro-foglio`);
    s = await indietro();
    if (s.foglio) rotto(D, 'Abitare › Leggi: il tasto indietro non chiude il foglio');
    else if (s.vista !== 'obiettivi') rotto(D, `Abitare › Leggi: il tasto indietro esce dal foglio e va su «${s.vista}» invece di restare su Abitare`);
    else fatti.push(D + ' · Abitare › Leggi › indietro chiude il foglio');
    s = await indietro();
    if (s.vista !== 'obiettivi') rotto(D, `Abitare: dopo il quadratino il tasto indietro va su «${s.vista}» invece di tornare dov'eri su Abitare`);
    s = await indietro();
    if (s.vista !== 'giornale') rotto(D, `Abitare: il tasto indietro va su «${s.vista}» invece di tornare al Giornale`);
    else fatti.push(D + ' · Abitare › indietro torna al Giornale');
    // chiuso col suo tasto «‹ Abitare»: niente passo vuoto, il primo indietro dopo cambia davvero qualcosa
    await page.click('#nav button[data-v="obiettivi"]'); await sleep(2500);
    await page.locator('.abp-leggi').filter({ visible: true }).first().click({ timeout: 8000 }); await sleep(800);
    await page.click('#abx-torna'); await sleep(900);
    s = await stato();
    if (s.foglio || s.passi !== s.fmp) rotto(D, 'Abitare › Leggi chiuso col suo tasto: resta un passo vuoto nella cronologia');
    s = await indietro();
    if (s.vista !== 'giornale') rotto(D, `Abitare › Leggi chiuso col suo tasto: poi indietro va su «${s.vista}» invece del Giornale`);
    else fatti.push(D + ' · foglio chiuso col suo tasto, niente passo vuoto');
    // ESPANDI: il primo tasto delle slide che apre qualcosa sopra (foglio o pagina dentro l'app); indietro lo chiude e resta su ESPANDI
    await page.click('#nav button[data-v="azione"]'); await sleep(2500);
    const sopra = () => page.evaluate(() => !!document.getElementById('abx-foglio') || !!(document.getElementById('pag-box') && !document.getElementById('pag-box').hidden));
    const tb = page.locator('.exr-sl .exr-tb'); let aperto = false;
    for (let i = 0, n = await tb.count(); i < n && !aperto; i++) { const t = tb.nth(i); if (!(await t.isVisible())) continue; await t.click().catch(() => {}); await sleep(1500);
      if ((await stato()).vista !== 'azione') break; aperto = await sopra(); }
    if (!aperto) avviso(D, 'ESPANDI: nessun tasto delle slide apre qualcosa sopra la pagina, indietro non provato');
    else { s = await indietro();
      if (await sopra()) rotto(D, 'ESPANDI: il tasto indietro non chiude quello che si e\' aperto dalla slide (al primo colpo)');
      else if (s.vista !== 'azione') rotto(D, `ESPANDI: il tasto indietro va su «${s.vista}» invece di chiudere e restare su ESPANDI`);
      else fatti.push(D + ' · ESPANDI › slide › indietro chiude'); }
  } catch (e) { rotto(D, 'percorso interrotto: ' + String(e.message).split('\n')[0].slice(0, 160)); }
  await ctx.close();
}

// 20/12: il link di un articolo uscito in un giorno passato (l'animazione del 19/12 aperta il 20) apriva il Giornale di oggi.
// Si prende l'articolo per tutti piu' recente uscito prima di oggi e si apre dal suo link, come gli altri.
async function articoloPassato() {
  try {
    const app = SITO ? fs.readFileSync(path.join(SITO, 'communitas-aeterna-prova/strumento.html'), 'utf8') : await (await fetch(BASE + '/communitas-aeterna-prova/strumento.html', { signal: AbortSignal.timeout(20000) })).text();
    const chiave = (app.match(/sb_publishable_[A-Za-z0-9_-]+/) || [])[0];
    const url = (app.match(/https:\/\/[a-z0-9]+\.supabase\.co/) || [])[0];
    if (!chiave || !url) return null;
    const r = await fetch(url + '/rest/v1/rpc/fm_giornale_articoli_pubblici', { method: 'POST', headers: { apikey: chiave, Authorization: 'Bearer ' + chiave, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_limite: 50 }), signal: AbortSignal.timeout(20000) });
    const l = await r.json();
    const giorno = t => new Date(t).toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' }), oggi = giorno(Date.now());
    const x = (Array.isArray(l) ? l : []).filter(a => a && a.id && a.momento && giorno(a.momento) < oggi && !app.includes('scritto:"' + a.id + '"')).sort((p, q) => String(q.momento).localeCompare(String(p.momento)))[0];
    return x ? x.id : null;
  } catch (e) { return null; }
}

let PROGRAMMA = null;
async function programmaDaProvare() {
  try {
    const app = SITO ? fs.readFileSync(path.join(SITO, 'communitas-aeterna-prova/strumento.html'), 'utf8') : await (await fetch(BASE + '/communitas-aeterna-prova/strumento.html', { signal: AbortSignal.timeout(20000) })).text();
    return (app.match(/scritto:"([0-9a-f-]{36})"/) || [])[1] || null;
  } catch (e) { return null; }
}

async function giroArticolo(browser, larg, id, cosa = 'articolo da link') {
  const dove = `${VISTA}/${larg} · ${cosa}`;
  if (!id) { avviso(dove, 'nessun articolo nel Giornale di oggi da provare'); return; }
  const { ctx, page } = await apri(browser, larg, dove);
  try {
    await page.goto(`${BASE}/giornale/${id}.html`, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForURL(/strumento\.html/, { timeout: 20000 });
    // 19/12: invece dei 6,5 s fissi si misura quando l'articolo e' davvero aperto da solo (fino a 20 s), e si scrive quanto ci mette.
    // Regola «prima il contenuto» (Gab 14/12): oltre 2 s avviso, oltre 5 s l'uscita si ferma.
    { const t0 = Date.now(); let pronto = false;
      while (Date.now() - t0 < 20000) {
        pronto = await page.evaluate(id => document.getElementById('corpo')?.classList.contains('gz-solo') && !document.documentElement.classList.contains('gz-attesa')
          && !!document.querySelector('#corpo article.aperta [data-gz-apri="' + id + '"]'), id).catch(() => false);
        if (pronto) break;
        await sleep(250);
      }
      // l'avvio lento simulato (chiSono dopo 1,5 s, in ogni vista) non si conta: e' una attesa della prova, non dell'articolo
      const ms = Math.max(0, Date.now() - t0 - 1500), sec = (ms / 1000).toFixed(1).replace('.', ',');
      if (!pronto) rotto(dove, 'l\'articolo non arriva in 20 s');
      else if (ms > 5000) rotto(dove, `l'articolo arriva in ${sec} s (oltre 5 s)`);
      else if (ms > 2000) avviso(dove, `l'articolo arriva in ${sec} s (oltre 2 s)`);
      fatti.push(`${dove}: articolo in ${sec} s`);
      await sleep(1500); }
    await scorri(page);
    let s = await statoPagina(page);
    if (!s.url.includes('articolo=' + id)) rotto(dove, `il link non apre l'articolo (va su ${s.url})`);
    if (!s.gzSolo || !s.aperti.includes(id)) rotto(dove, 'il link apre il Giornale invece dell\'articolo da solo');
    if (s.tasti !== 5) rotto(dove, `il menu ha ${s.tasti} tasti invece di 5`);
    if (!s.condividiAlto) rotto(dove, 'manca «Condividi» in alto');
    if (s.coperto) rotto(dove, `una finestra copre l'articolo (${s.coperto})`);
    if (s.ritagli.length) rotto(dove, `immagini ritagliate: ${s.ritagli.slice(0, 3).join(', ')}`);
    await foto(page, `${VISTA}-${larg}-articolo`);
    await chiudiFinestre(page);
    await page.click('#nav button[data-v="giornale"]', { timeout: 8000 });
    await sleep(3000);
    s = await statoPagina(page);
    if (s.gzSolo || s.aperti.length) rotto(`${VISTA}/${larg} · articolo poi tasto Giornale`, 'l\'articolo resta aperto a tutta pagina nel Giornale');
    await foto(page, `${VISTA}-${larg}-articolo-poi-giornale`);
    fatti.push(dove);
  } catch (e) { rotto(dove, 'percorso interrotto: ' + String(e.message).split('\n')[0].slice(0, 160)); await foto(page, `${VISTA}-${larg}-articolo-errore`); }
  await ctx.close();
}

// 29/12: un programma con le dirette ha una pagina sola (28h): il link già condiviso del suo articolo la apre diretta,
// con chi conduce, le puntate o le prossime dirette, Condividi e i 5 tasti; il modulo Prenota si apre e il tasto Lunario ne esce.
async function giroProgramma(browser, larg, id) {
  const dove = `${VISTA}/${larg} · pagina del programma`;
  if (!id) { avviso(dove, 'nessun programma da provare'); return; }
  const { ctx, page } = await apri(browser, larg, dove);
  try {
    await page.goto(`${BASE}/giornale/${id}.html`, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForURL(/strumento\.html/, { timeout: 20000 });
    const t0 = Date.now();
    await page.waitForFunction(() => document.querySelector('.pg-pross > *') && !/(^| )(gz|g4)-attesa( |$)/.test(document.documentElement.className), null, { timeout: 20000 }).catch(() => rotto(dove, 'la pagina del programma non arriva in 20 s'));
    const ms = Math.max(0, Date.now() - t0 - 1500);
    if (ms > 5000) rotto(dove, `la pagina arriva in ${(ms / 1000).toFixed(1)} s (oltre 5 s)`); else if (ms > 2000) avviso(dove, `la pagina arriva in ${(ms / 1000).toFixed(1)} s (oltre 2 s)`);
    await sleep(1500); await chiudiFinestre(page); await scorri(page);
    let s = await statoPagina(page);
    if (!s.url.includes('serie=')) rotto(dove, `il link non apre la pagina del programma (va su ${s.url})`);
    if (s.tasti !== 5) rotto(dove, `il menu ha ${s.tasti} tasti invece di 5`);
    if (!s.condividiAlto) rotto(dove, 'manca «Condividi» in alto');
    if (s.largo) rotto(dove, 'la pagina esce di lato');
    if (s.ritagli.length) rotto(dove, `immagini ritagliate: ${s.ritagli.slice(0, 3).join(', ')}`);
    const n = await page.evaluate(() => ({ p: document.querySelectorAll('.pg-no,.pg-riga').length, senza: [...document.querySelectorAll('.pg-no')].filter(e => !e.querySelector('.rf-b')).length }));
    if (!n.p) rotto(dove, 'nessuna puntata nella pagina del programma');
    if (n.senza) avviso(dove, `${n.senza} puntate uscite senza «Ascolta»`);
    await foto(page, `${VISTA}-${larg}-programma`);
    if (await page.locator('.pg-pr').count()) { await page.click('.pg-pr', { timeout: 8000 });
      await page.waitForSelector('.pg-pren form', { state: 'visible', timeout: 10000 }).catch(() => rotto(dove, '«Prenota» non apre il modulo')); }
    await page.click('#nav button[data-v="giornale"]', { timeout: 8000 }); await sleep(3000);
    if (await page.locator('.pg').count()) rotto(dove, 'il tasto Lunario resta sulla pagina del programma');
    fatti.push(dove);
  } catch (e) { rotto(dove, 'percorso interrotto: ' + String(e.message).split('\n')[0].slice(0, 160)); await foto(page, `${VISTA}-${larg}-programma-errore`); }
  await ctx.close();
}

async function giroPagine(browser, larg) {
  for (const { p, rifatta } of PAGINE) {
    const dove = `pagina ${p} (${larg})`;
    const { ctx, page } = await apri(browser, larg, dove);
    try {
      const r = await page.goto(BASE + p, { waitUntil: 'domcontentloaded', timeout: 45000 });
      if (!r || r.status() >= 400) { rotto(dove, `non si apre (${r ? r.status() : 'nessuna risposta'})`); await ctx.close(); continue; }
      // 25/12: la copertina si legge dalla pagina com'è servita (come fa WhatsApp), non dalla pagina aperta:
      // /notti-sante/ passa da sola a un'altra pagina e la lettura dentro la pagina cadeva nel mezzo del passaggio
      const og = ((await r.text().catch(() => '')).match(/<meta[^>]+property="og:image"[^>]+content="([^"]+)"/) || [])[1]
        || await page.evaluate(() => (document.querySelector('meta[property="og:image"]') || {}).content || null).catch(() => null);
      // 18/12: invece dei 4 s fissi si aspetta che la pagina sia ferma (stesso indirizzo e stesso testo per 1,5 s,
      // nessun articolo ancora in arrivo), fino a 12 s: le parti che arrivano dopo una lettura, come «Condividi»
      // nell'articolo dove porta /notti-sante/, ci sono già quando si guarda
      { const fine = Date.now() + 12000; let prima = '', uguali = 0;
        while (Date.now() < fine) {
          await sleep(500);
          const ora = await page.evaluate(() => /(^| )(gz|rf|g4)-attesa( |$)/.test(document.documentElement.className) ? 'attesa' : location.href + '|' + document.body.innerText.length).catch(() => 'attesa');
          uguali = ora !== 'attesa' && ora === prima ? uguali + 1 : 0; prima = ora;
          if (uguali >= 3) break; } }
      await scorri(page);
      const s = await statoPagina(page);
      const segna = rifatta ? rotto : avviso;
      if (!og) segna(dove, 'il link non ha la copertina (WhatsApp lo mostra senza foto)');
      else if (larg === 'telefono') {
        const siApre = await copertinaSiApre(page, og);
        if (!SITO && !siApre) segna(dove, `la copertina del link non si apre (${og})`);
      }
      if (!s.condividiAlto) segna(dove, 'manca «Condividi» in alto');
      if (s.tasti !== 5) segna(dove, 'mancano i 5 tasti del menu');
      if (s.ritagli.length) segna(dove, `immagini ritagliate: ${s.ritagli.slice(0, 3).join(', ')}`);
      if (s.largo) avviso(dove, 'la pagina e\' piu\' larga dello schermo');
      await foto(page, `pagina-${p}-${larg}`);
      fatti.push(dove);
    } catch (e) { rotto(dove, 'non si apre: ' + String(e.message).split('\n')[0].slice(0, 160)); }
    await ctx.close();
  }
}

// ogni tasto Acquista deve portare a un pagamento che chiede indirizzo e spedizione (Gab 11/12 22:00)
async function giroAcquista(browser) {
  const dove = 'Emporio · Acquista';
  const { ctx, page } = await apri(browser, 'telefono', dove);
  let link = [];
  try {
    await page.goto(BASE + '/communitas-aeterna-prova/emporio.html', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await sleep(6000);
    link = [...new Set(await page.locator('a.compra[href]').evaluateAll(a => a.map(x => x.href)))];
  } catch (e) { rotto(dove, 'l\'Emporio non si apre: ' + String(e.message).slice(0, 120)); }
  await ctx.close();
  for (const u of link) {
    if (!/^https:\/\/buy\.stripe\.com\//.test(u)) { rotto(dove, `un tasto Acquista porta fuori da Stripe: ${u}`); continue; }
  }
  for (const u of link.slice(0, 6)) {
    const c = await browser.newContext({ locale: 'it-IT' }); const p = await c.newPage();
    try {
      await p.goto(u, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await p.getByText(/€|EUR/).first().waitFor({ timeout: 15000 });
      const t = await p.locator('body').innerText();
      if (/could not be found|non è stata trovata|wrong/i.test(t)) rotto(dove, `il pagamento non esiste piu': ${u}`);
      else if (!/spedizion|shipping|indirizzo|address/i.test(t)) rotto(dove, `il pagamento non chiede indirizzo e spedizione: ${u}`);
    } catch { avviso(dove, `pagina di pagamento non letta (Stripe lento o bloccato): ${u}`); }
    await c.close();
  }
  if (!link.length) avviso(dove, 'nessun tasto Acquista attivo (tutti «Presto in vendita»)');
  fatti.push(dove + ` (${link.length} link)`);
}

// 24/12: due uscite annullate perche' una vista e' rimasta appesa 20 minuti senza dire dove (di solito ci mette 4 minuti).
// Ogni giro ha il suo tempo massimo: se resta fermo, il collaudo si chiude subito dicendo quale giro e dopo quale passaggio,
// e il registro mostra l'avanzamento con l'ora, giro per giro.
const T0 = Date.now();
const ora = () => { const s = Math.round((Date.now() - T0) / 1000); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
class Fermo extends Error {}
async function giro(nome, minuti, fn) {
  console.log(`[${ora()}] ${nome}`);
  let sveglia;
  const tempo = new Promise((_, no) => { sveglia = setTimeout(() => no(new Fermo(nome)), minuti * 60000); });
  try { return await Promise.race([fn(), tempo]); }
  catch (e) {
    if (!(e instanceof Fermo)) throw e;
    rotto(VISTA, `il collaudo e' rimasto fermo piu' di ${minuti} minuti nel giro «${nome}» (ultimo passaggio riuscito: ${fatti[fatti.length - 1] || 'nessuno'})`);
    throw e;
  } finally { clearTimeout(sveglia); }
}

(async () => {
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const lar = Object.keys(LARGHEZZE);
  // 18/12: una larghezza alla volta. Tre browser insieme sulla stessa macchina si contendono il processore e le risposte
  // arrivano in 8-19 s (13 salti su 200 controlli); uno alla volta 0 su 180. Un telefono vero apre una pagina sola.
  const articoli = [];
  try {
    PROGRAMMA = await giro('cerca un programma con le dirette', 1, () => programmaDaProvare());
    for (const l of lar) articoli.push(await giro(`i 5 tasti · ${l}`, 3, () => giroApp(browser, l)));
    for (const [i, l] of lar.entries()) await giro(`articolo da link · ${l}`, 2, () => giroArticolo(browser, l, articoli[i] || articoli.find(Boolean)));
    for (const l of lar) await giro(`pagina del programma · ${l}`, 2, () => giroProgramma(browser, l, PROGRAMMA));
    { const passato = await giro('cerca un articolo di un giorno passato', 1, () => articoloPassato());
      if (passato) await giro('articolo di un giorno passato da link', 2, () => giroArticolo(browser, 'telefono', passato, 'articolo di un giorno passato da link')); else avviso(VISTA, 'nessun articolo di un giorno passato da provare'); }
    await giro('Condividi nell\'app Android', 4, () => giroCondividiApp(browser));
    await giro('tasto indietro', 3, () => giroIndietro(browser));
    if (VISTA === 'ospite') { for (const l of lar) await giro(`pagine del sito · ${l}`, 5, () => giroPagine(browser, l)); await giro('Acquista dell\'Emporio', 4, () => giroAcquista(browser)); }
  } catch (e) { if (!(e instanceof Fermo)) throw e; }
  console.log(`[${ora()}] fine dei giri`);
  await Promise.race([browser.close(), sleep(15000)]);
  fotoPulisci();
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `foto_nuove=${archivio.scaricati}\n`);
  const pesoArchivio = `Archivio delle foto: ${archivio.copia} dalla copia (${MB(archivio.byteCopia)}), ${archivio.scaricati} scaricate (${MB(archivio.byteScaricati)})` +
    (archivio.altri ? `, ${archivio.altri} richieste fuori dalla copia (${MB(archivio.byteAltri)})` : '') + '.';

  const titolo = `Collaudo · ${VISTA}${VISTA === 'ospite' ? '' : ' (simulato)'} · ${SITO ? 'versione che sta per uscire' : 'versione online'}`;
  const md = [`### ${titolo}`, '', rotti.length ? `**${rotti.length} percorsi rotti: l'uscita si ferma.**` : 'Nessun percorso rotto.', '',
    ...rotti.map(x => '- ❌ ' + x), ...(avvisi.length ? ['', `<details><summary>${avvisi.length} avvisi (non fermano l'uscita)</summary>`, '', ...[...new Set(avvisi)].map(x => '- ' + x), '', '</details>'] : []),
    '', `Provati: ${fatti.length} passaggi. Schermate nell'allegato «schermate-${VISTA}».`, '', pesoArchivio, ''].join('\n');
  fs.writeFileSync(path.join(USCITA, `esito-${VISTA}.md`), md);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
  console.log(md);
  for (const x of rotti) console.log(`::error::${x}`);
  for (const x of [...new Set(avvisi)]) console.log(`::warning::${x}`);
  process.exit(rotti.length ? 1 : 0);
})();
