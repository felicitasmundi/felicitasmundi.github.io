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
const TASTI = [['giornale', 'Giornale'], ['obiettivi', 'Abitare'], ['azione', 'Espandi'], ['emporio', 'Emporio'], ['cervello', 'Coscienza']];

// letture del database permesse; tutto il resto (scritture, contatori, «segna letto») viene bloccato
const RPC_LETTURA = /\/rpc\/fm_[a-z_]*(da_leggere|miei|mio|mia|indice|elenco|lista|leggi|vedi|posso|coordina|salute|cerca|giornale|emporio|prodott|voce|capitol|prossim|in_onda|mosse)/;
const RPC_SCRIVE = /(segna|salva|crea|aggiungi|letti|letto|entra|conferma|invia|prenota|iscri|registra|visita|apri|cambia|togli|cancella|metti|scrivi|aggiorna|nuov)/;

const righe = f => fs.readFileSync(path.join(QUI, f), 'utf8').split('\n').map(r => r.replace(/#.*/, '').trim()).filter(Boolean);
const NOTI = righe('noti.txt');
const PAGINE = righe('pagine.txt').map(r => { const [p, k] = r.split(/\s+/); return { p, rifatta: k === 'rifatta' }; });

const rotti = [], avvisi = [], fatti = [];
const rotto = (dove, cosa) => { const n = NOTI.find(x => (dove + ': ' + cosa).includes(x)); if (n) avvisi.push(`${dove}: ${cosa} (gia' noto)`); else rotti.push(`${dove}: ${cosa}`); };
const avviso = (dove, cosa) => avvisi.push(`${dove}: ${cosa}`);
const sleep = ms => new Promise(r => setTimeout(r, ms));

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
  // 14/12 (Gab: «i tasti risultano più bassi della barra in basso»): a telefono si simula la barra di Android a tre tasti
  // (48 px in basso, come un'app a tutto schermo): il menu deve restare intero sopra la barra.
  if (larg === 'telefono') { try { const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { bottom: BARRA_TELEFONO, bottomMax: BARRA_TELEFONO } }); } catch (e) {} }
  page.on('pageerror', e => rotto(dove, 'errore di programma nella pagina: ' + String(e.message).slice(0, 200)));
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
  // 14/12: il resoconto dice COSA copre (titolo o prime parole della finestra), o che al centro non c'è niente,
  // così la causa si legge nella mail senza scaricare le schermate.
  let coperto = null;
  if (el && el.closest && !el.closest('#corpo,#nav,header.top,#emporio-box') && corpo) {
    if (el === document.body || el === document.documentElement) coperto = 'al centro dello schermo non c\'è niente: la pagina è vuota o non ancora disegnata';
    else {
      let f = el; for (let x = el; x && x !== document.body; x = x.parentElement) { const ps = getComputedStyle(x).position; if (ps === 'fixed' || ps === 'absolute' || x.getAttribute('role') === 'dialog') f = x; }
      const nome = (f.id ? '#' + f.id : '') + (typeof f.className === 'string' && f.className ? '.' + f.className.trim().split(/\s+/).join('.') : '') || f.tagName;
      const tit = (f.querySelector('h1,h2,h3,strong,b') || f).innerText || '';
      coperto = `${nome.slice(0, 50)} «${tit.replace(/\s+/g, ' ').trim().slice(0, 70)}»`;
    }
  }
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
    primoArticolo: (document.querySelector('#corpo [data-gz-apri]') || { getAttribute: () => null }).getAttribute('data-gz-apri'),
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

// 12/12 (Gab: «il menu in basso ha ancora delle differenziazioni di grafica a seconda del tasto che schiacci»):
// il menu in basso deve essere lo stesso ovunque. Si misura la barra fissa in fondo allo schermo e si confronta con quella dell'app.
const ORDINE = 'Giornale|Abitare|Espandi|Emporio|Coscienza';
const BARRA_TELEFONO = 48;
const MENU_APP = {};
const misuraMenu = page => page.evaluate(() => {
  const vis = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none'; };
  const cand = [...document.querySelectorAll('nav,div,footer,ul')].filter(vis).filter(e => {
    const c = getComputedStyle(e), r = e.getBoundingClientRect();
    return (c.position === 'fixed' || c.position === 'sticky') && r.bottom >= innerHeight - 4 && r.height < 160 && [...e.querySelectorAll('a,button')].filter(vis).length >= 3;
  }).sort((a, b) => a.getBoundingClientRect().height - b.getBoundingClientRect().height);
  const b = cand[0]; if (!b) return null;
  const t = [...b.querySelectorAll('a,button')].filter(vis);
  const lab = t.map(x => x.textContent.replace(/[^A-Za-zÀ-ú]/g, ''));
  const acceso = t.filter(x => getComputedStyle(x).color.replace(/\s/g, '') === 'rgb(212,175,106)').map(x => x.textContent.replace(/[^A-Za-zÀ-ú]/g, ''));
  const f = t.find(x => !x.classList.contains('console')) || t[0];
  const fondoTasti = Math.max(...t.map(x => { const q = x.querySelector('span:not(.ic)') || x; const r = x.getBoundingClientRect(); return r.bottom; }));
  return { fondoTasti: Math.round(fondoTasti), schermo: innerHeight, etichette: lab.join('|'), fondo: getComputedStyle(b).backgroundColor, alto: Math.round(b.getBoundingClientRect().height),
    scritta: getComputedStyle(f).fontSize + ' ' + getComputedStyle(f).fontWeight, spento: getComputedStyle(f).color, acceso };
});
function confrontaMenu(m, larg, nome) {
  const r = MENU_APP[larg]; const diff = [];
  if (!m) return ['manca il menu in basso'];
  if (larg === 'telefono' && m.fondoTasti > m.schermo - BARRA_TELEFONO + 1) diff.push(`i tasti finiscono sotto la barra del telefono (${m.fondoTasti - (m.schermo - BARRA_TELEFONO)} px coperti)`);
  else if (m.fondoTasti > m.schermo + 1) diff.push('i tasti escono dallo schermo');
  if (m.etichette !== ORDINE) diff.push(`tasti diversi (${m.etichette.replace(/\|/g, ' · ')})`);
  if (r) {
    if (m.fondo !== r.fondo) diff.push(`fondo diverso (${m.fondo} invece di ${r.fondo})`);
    if (Math.abs(m.alto - r.alto) > 3) diff.push(`altezza diversa (${m.alto} px invece di ${r.alto})`);
    if (m.scritta !== r.scritta) diff.push(`scritte diverse (${m.scritta} invece di ${r.scritta})`);
  }
  if (nome && !(m.acceso.length === 1 && m.acceso[0] === nome)) diff.push(`acceso «${m.acceso.join(', ') || 'nessuno'}» invece di «${nome}»`);
  return diff;
}

// i link della pagina che portano dentro il sito: si raccolgono e alla fine si prova che si aprano
const LINK = new Map();
async function raccogliLink(page, dove, bloccante) {
  const l = await page.evaluate(b => [...document.querySelectorAll('a[href]')].map(a => a.href).filter(h => h.startsWith(b + '/')).map(h => h.replace(/#.*/, '')), BASE).catch(() => []);
  for (const h of new Set(l)) if (!LINK.has(h) || bloccante) LINK.set(h, { dove, bloccante: bloccante || (LINK.get(h) || {}).bloccante });
}
async function giroLink(browser) {
  const ctx = await browser.newContext();
  for (const [u, { dove, bloccante }] of LINK) {
    let ok;
    if (SITO) ok = !!fileDelSito(u);
    else { const r = await ctx.request.get(u, { timeout: 20000, maxRedirects: 5 }).catch(() => null); ok = !r || r.status() < 400; }
    if (!ok) (bloccante ? rotto : avviso)(dove, `link rotto: ${u.replace(BASE, '')}`);
  }
  fatti.push(`link interni provati: ${LINK.size}`);
  await ctx.close();
}

// 12/12: le pagine arrivano a pezzi (letture, rimandi): invece di un'attesa fissa si riguarda la pagina
// finché ciò che si cerca c'è, fino a 12 s. Un elemento che arriva tardi non è un guasto; uno che non arriva sì.
async function statoQuando(page, ok, ms = 12000) {
  const fine = Date.now() + ms; let s = await statoPagina(page);
  while (!ok(s) && Date.now() < fine) { await sleep(700); s = await statoPagina(page).catch(() => s); }
  return s;
}

async function foto(page, nome) { try { await page.screenshot({ path: path.join(USCITA, nome.replace(/[^a-z0-9_.-]/gi, '-') + '.png') }); } catch {} }

async function giroApp(browser, larg) {
  const D = `${VISTA}/${larg}`;
  const { ctx, page } = await apri(browser, larg, D + ' · app');
  let articolo = null;
  try {
    await page.goto(BASE + '/communitas-aeterna-prova/strumento.html', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.locator('#nav button').first().waitFor({ timeout: 20000 });
    await sleep(2500); await chiudiFinestre(page);
    for (const [v, nome] of TASTI) {
      const dove = `${D} · ${nome}`;
      await chiudiFinestre(page);
      try { await page.click(`#nav button[data-v="${v}"]`, { timeout: 8000 }); }
      catch { rotto(dove, `il tasto «${nome}» non si tocca (qualcosa lo copre)`); await foto(page, `${VISTA}-${larg}-${nome}-coperto`); continue; }
      await sleep(v === 'emporio' ? 4500 : 3000);
      if (v === 'giornale') await scorri(page);
      const s = await statoQuando(page, x => x.tasti === 5 && !x.coperto && x.testo >= 40 && (v !== 'giornale' || (!x.aperti.length && !x.ritagli.length)), 8000);
      if (s.tasti !== 5) rotto(dove, `il menu ha ${s.tasti} tasti invece di 5`);
      const m = await misuraMenu(page);
      if (!MENU_APP[larg] && m) MENU_APP[larg] = m;
      for (const d of confrontaMenu(m, larg, nome)) rotto(dove, 'menu in basso: ' + d);
      await raccogliLink(page, dove, true);
      if (v === 'azione') { const t = await page.locator('#corpo').innerText().catch(() => '');
        for (const porta of ['Coscienza', 'Educazione', 'Alimentazione', 'Salute', 'Conoscenza', 'Edizione']) if (!t.includes(porta)) rotto(dove, `manca la porta «${porta}»`);
      }
      if (v === 'giornale') { const t = await page.locator('#corpo').innerText().catch(() => '');
        if (!/Praticantato/i.test(t)) avviso(dove, 'in cima al Giornale manca il Praticantato');
        if (!/Attiva un vicinato/i.test(t)) avviso(dove, 'in cima al Giornale manca «Attiva un vicinato»'); }
      if (v === 'cervello' && await page.locator('#cc-q').count()) {
        await page.fill('#cc-q', 'Praticantato'); await page.locator('#cc-q').press('Enter'); await sleep(3000);
        const t = await page.locator('#corpo').innerText().catch(() => '');
        if (/nessun risultato|non ho trovato|nessuna card|non trovo/i.test(t)) rotto(dove, 'Cerca non trova «Praticantato»');
      } else if (v === 'cervello') avviso(dove, 'nel Cervello manca la casella Cerca');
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
        articolo = s.primoArticolo;
        if (!articolo) { await sleep(4000); articolo = (await statoPagina(page)).primoArticolo; }
      } else if (s.ritagli.length) avviso(dove, `immagini ritagliate: ${s.ritagli.slice(0, 3).join(', ')}`);
      if (!s.condividiAlto && v !== 'giornale') avviso(dove, 'manca «Condividi» in alto');
      await foto(page, `${VISTA}-${larg}-${nome}`);
      fatti.push(dove);
    }
    // 14/12 (Gab: «l app mostra maggiore larghezza rispetto la finestra … la prima o ultima parola del menu risulta tagliata»):
    // con il testo del telefono ingrandito (150%) la pagina resta larga quanto lo schermo e le parole del menu stanno intere
    if (larg === 'telefono') {
      try {
        await page.click('#nav button[data-v="giornale"]', { timeout: 5000 }).catch(() => {});
        await page.addStyleTag({ content: 'html{-webkit-text-size-adjust:150%!important;text-size-adjust:150%!important}' });
        await sleep(2500);
        const z = await page.evaluate(() => ({ largo: document.documentElement.scrollWidth > innerWidth + 2 || innerWidth > screen.width + 2,
          tagliati: [...document.querySelectorAll('#nav button')].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent.trim()),
          titolo: [...document.querySelectorAll('.gz-nome')].some(t => t.scrollWidth > t.clientWidth + 1) }));
        const dz = `${D} · testo del telefono ingrandito`;
        if (z.largo) rotto(dz, 'la pagina diventa più larga dello schermo');
        if (z.tagliati.length) rotto(dz, `parole del menu tagliate: ${z.tagliati.join(', ')}`);
        if (z.titolo) rotto(dz, 'il titolo FelicitasMundi del Giornale è tagliato');
        await foto(page, `${VISTA}-${larg}-testo-grande`);
        await page.addStyleTag({ content: 'html{-webkit-text-size-adjust:100%!important;text-size-adjust:100%!important}' });
        fatti.push(dz);
      } catch (e) { avviso(`${D} · testo ingrandito`, 'prova non fatta: ' + String(e.message).slice(0, 100)); }
    }
    // cerchio in alto: si apre e ha Invita e Piani
    try {
      await chiudiFinestre(page);
      await page.click('#io-cerchio', { timeout: 5000 }); await sleep(800);
      const t = await page.locator('#io-menu').innerText({ timeout: 3000 });
      for (const x of ['Invita', 'Piani']) if (!t.includes(x)) rotto(`${D} · cerchio in alto`, `manca «${x}»`);
      if (VISTA !== 'ospite' && !/Esci/.test(t)) rotto(`${D} · cerchio in alto`, 'manca «Esci»');
      await page.click('#io-cerchio').catch(() => {});
      fatti.push(`${D} · cerchio in alto`);
    } catch { rotto(`${D} · cerchio in alto`, 'il cerchio in alto non si apre'); }
    // le finestre della prima entrata escono una volta sola
    if (VISTA !== 'ospite') {
      await page.reload({ waitUntil: 'domcontentloaded' }); await sleep(6000);
      if (await page.locator('#fp-velo:visible, #fp-chiudi:visible').count()) avviso(`${D} · seconda entrata`, 'la finestra del Praticantato torna anche dopo averla chiusa');
    }
  } catch (e) { rotto(D + ' · app', 'l\'app non si apre: ' + String(e.message).split('\n')[0].slice(0, 160)); await foto(page, `${VISTA}-${larg}-app-non-si-apre`); }
  await ctx.close();
  return articolo;
}

// 14/12: un articolo per tutti di un giorno passato (non in evidenza): il link condiviso deve aprire proprio quello.
// Se l'articolo venisse tolto, la sua pagina dà 404 e il collaudo lo dice come avviso.
const ARTICOLO_PASSATO = 'd8278f73-6f7b-4f63-83da-a1fb38960fa5'; // 6/12/2026, per tutti

// 14/12 (Gab: «abitare, agenda, fa la pagina bianca con scritta gialla, cancella a livello di regola qualunque cosa
// riporti a questa modalità»): dietro ogni tasto dei 5 si apre ogni foglio e finestra, e si cercano la veste vecchia
// (riquadri a fondo bianco o crema) e i testi che non si leggono per contrasto (WCAG: 4,5 il testo normale, 3 il grande).
const VESTE = { chiaro: 0.75, area: 4000, max: 30 };
async function scansionaVeste(page) {
  return page.evaluate(({ chiaro, area }) => {
    const rgb = c => { const m = (c || '').match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
    const lum = c => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const vis = e => { const r = e.getBoundingClientRect(), st = getComputedStyle(e); return r.width > 2 && r.height > 2 && st.visibility !== 'hidden' && st.display !== 'none' && +st.opacity > 0.05 && r.bottom > 0 && r.top < innerHeight * 3; };
    const nome = e => (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '') || e.tagName.toLowerCase();
    const testo = e => (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 50);
    const fondo = e => { for (let x = e; x; x = x.parentElement) { const st = getComputedStyle(x); if (st.backgroundImage && st.backgroundImage !== 'none' && x !== e) return null; const c = rgb(st.backgroundColor); if (c && c.a > 0.5) return c; } return { r: 10, g: 20, b: 48, a: 1 }; };
    const chiari = [], illeggibili = [];
    for (const e of document.querySelectorAll('body *')) {
      if (e.closest('#nav,header.top,script,style,svg,iframe')) continue;
      if (!vis(e)) continue;
      const st = getComputedStyle(e), r = e.getBoundingClientRect();
      const c = rgb(st.backgroundColor);
      if (c && c.a > 0.5 && lum(c) > chiaro && r.width * r.height >= area && (st.backgroundImage === 'none')) chiari.push(`${nome(e)} «${testo(e)}»`);
      const proprio = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1);
      if (!proprio) continue;
      const f = rgb(st.color), b = fondo(e); if (!f || !b) continue;
      const fa = f.a * (+st.opacity || 1), fm = { r: f.r * fa + b.r * (1 - fa), g: f.g * fa + b.g * (1 - fa), b: f.b * fa + b.b * (1 - fa) };
      const L1 = lum(fm), L2 = lum(b), rapp = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      const px = parseFloat(st.fontSize), grande = px >= 24 || (px >= 18.66 && +st.fontWeight >= 700);
      if (rapp < (grande ? 3 : 4.5)) illeggibili.push(`${nome(e)} «${testo(e)}» (contrasto ${rapp.toFixed(1)})`);
    }
    // si tiene il più esterno dei riquadri chiari (i figli dentro un riquadro chiaro sono lo stesso problema)
    return { chiari: [...new Set(chiari)].slice(0, 8), illeggibili: [...new Set(illeggibili)].slice(0, 8) };
  }, VESTE);
}
async function giroVeste(browser, larg) {
  const { ctx, page } = await apri(browser, larg, `${VISTA}/${larg} · veste`);
  const segna = (dove, s) => { s.chiari.forEach(x => rotto(dove, `veste vecchia, riquadro chiaro: ${x}`)); s.illeggibili.forEach(x => rotto(dove, `testo che non si legge: ${x}`)); };
  try {
    await page.goto(`${BASE}/communitas-aeterna-prova/strumento.html`, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await sleep(5000); await chiudiFinestre(page);
    for (const [v, nomeT] of TASTI) {
      const apriTasto = async () => { await chiudiFinestre(page); await page.evaluate(v => document.querySelector(`#nav button[data-v="${v}"]`)?.click(), v); await sleep(2500); };
      await apriTasto();
      segna(`${VISTA}/${larg} · ${nomeT}`, await scansionaVeste(page));
      const etichette = await page.evaluate(() => [...document.querySelectorAll('#corpo button, #corpo [role="button"], #corpo a[href^="#"], #corpo a[href*="strumento.html?v="], #corpo a[href^="?v="]')]
        .filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !e.disabled; })
        .map(e => (e.innerText || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 40)));
      const pulita = et => et.replace(/^[^\p{L}\p{N}]+/u, '').trim();
      const viste = new Set();
      for (let i = 0; i < Math.min(etichette.length, VESTE.max); i++) {
        const et = etichette[i]; if (!et || viste.has(et) || /^(Condividi|Esci|Entra|Accedi|Lascia|Elimina|Cancella|Annulla|Paga|Acquista|Compra|Manda|Invia|Pubblica)/i.test(et)) continue;
        viste.add(et);
        await apriTasto();
        const ok = await page.evaluate(({ i, et }) => { const l = [...document.querySelectorAll('#corpo button, #corpo [role="button"], #corpo a[href^="#"], #corpo a[href*="strumento.html?v="], #corpo a[href^="?v="]')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !e.disabled; });
          const e = l.find(x => (x.innerText || x.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 40) === et) || l[i]; if (!e) return false; e.click(); return true; }, { i, et });
        if (!ok) continue;
        await sleep(1800);
        const s = await scansionaVeste(page);
        if (s.chiari.length || s.illeggibili.length) { segna(`${VISTA}/${larg} · ${nomeT} › ${pulita(et)}`, s); await foto(page, `${VISTA}-${larg}-veste-${nomeT}-${pulita(et)}`); }
        fatti.push(`${VISTA}/${larg} · ${nomeT} › ${pulita(et)}`);
      }
    }
  } catch (e) { avviso(`${VISTA}/${larg} · veste`, 'giro interrotto: ' + String(e.message).split('\n')[0].slice(0, 120)); }
  await ctx.close();
}

// 14/12 (Gab: «sulle singole voci, ogni voce ti chiede un momento e ci mette infiniti secondi»): le pagine delle voci
// si aprono una per una, coi secondi misurati fino al testo. Regola «prima il contenuto»: oltre 2 s avviso, oltre 5 s rotto.
// Le voci dentro l'app (per chi è entrato) si provano quando c'è l'utente di prova; qui le pagine pubbliche di /voci/.
async function giroVoci(browser, larg) {
  let el = {}; try { el = await (await fetch(`${BASE}/voci/elenco.json`, { cache: 'no-store' })).json(); } catch {}
  const voci = Object.values(el.voci || {});
  if (!voci.length) { avviso(`${VISTA}/${larg} · voci del Cervello`, 'elenco delle voci (voci/elenco.json) vuoto o assente'); return; }
  const { ctx, page } = await apri(browser, larg, `${VISTA}/${larg} · voci del Cervello`);
  for (const u of voci) {
    const dove = `${VISTA}/${larg} · voce ${u.replace(/^\/voci\//, '').replace(/\.html$/, '')}`;
    try {
      const t0 = Date.now();
      const r = await page.goto(BASE + u, { waitUntil: 'domcontentloaded', timeout: 45000 });
      if (!r || !r.ok()) { rotto(dove, `la pagina non si apre (${r ? r.status() : 'nessuna risposta'})`); continue; }
      await page.waitForFunction(() => { const m = document.querySelector('main'); return m && m.innerText.replace(/\s+/g, ' ').trim().length > 60 && !/Un momento/.test(m.innerText); }, null, { timeout: 15000 })
        .catch(() => {});
      const sec = (Date.now() - t0) / 1000;
      const pieno = await page.evaluate(() => { const m = document.querySelector('main'); return !!m && m.innerText.replace(/\s+/g, ' ').trim().length > 60 && !/Un momento/.test(m.innerText); });
      if (!pieno) { rotto(dove, 'dopo 15 secondi la voce non mostra ancora il suo testo'); await foto(page, `${VISTA}-${larg}-voce-vuota`); continue; }
      if (sec > 5) rotto(dove, `il testo arriva dopo ${sec.toFixed(1)} secondi (regola: prima il contenuto)`);
      else if (sec > 2) avviso(dove, `il testo arriva dopo ${sec.toFixed(1)} secondi`);
      if (!await page.locator('text=/Condividi/').count()) rotto(dove, 'manca il tasto «Condividi»');
      fatti.push(`${dove} (${sec.toFixed(1)} s)`);
    } catch (e) { rotto(dove, 'la voce non si apre: ' + String(e.message).split('\n')[0].slice(0, 120)); }
  }
  await ctx.close();
}

// 14/12 (video di Gab, Opera al computer: «la pagina scende all'infinito»): la pagina Entra, nei browser che applicano
// lo zoom delle finestre interne alla vecchia maniera, cresceva senza fine. Si riprova con quel modo di ingrandire.
async function giroEntraVecchio() {
  const dove = `${VISTA}/computer · pagina Entra con browser a ingrandimento vecchio`;
  let bv = null;
  try {
    bv = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--disable-blink-features=StandardizedBrowserZoom'] });
    const { ctx, page } = await apri(bv, 'computer', dove);
    await page.goto(`${BASE}/communitas-aeterna-prova/accesso.html?torna=strumento.html`, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await sleep(6000);
    const m = await page.evaluate(() => ({ alto: document.documentElement.scrollHeight, schermo: innerHeight }));
    if (m.alto > m.schermo * 2) rotto(dove, `la pagina si allunga senza fine (${m.alto} px su uno schermo di ${m.schermo})`);
    else fatti.push(dove);
    await ctx.close();
  } catch (e) { avviso(dove, 'prova non fatta: ' + String(e.message).split('\n')[0].slice(0, 120)); }
  if (bv) await bv.close().catch(() => {});
}

async function giroArticolo(browser, larg, id, passato) {
  const dove = `${VISTA}/${larg} · articolo ${passato ? 'di un giorno passato ' : ''}da link`;
  if (!id) { avviso(dove, 'nessun articolo nel Giornale di oggi da provare'); return; }
  const { ctx, page } = await apri(browser, larg, dove);
  try {
    const t0 = Date.now();
    await page.goto(`${BASE}/giornale/${id}.html`, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForURL(/strumento\.html/, { timeout: 20000 });
    await sleep(3000);
    await chiudiFinestre(page); // Benvenuto e Praticantato della prima entrata (una volta sola, voluti)
    await scorri(page);
    let s = await statoQuando(page, x => x.url.includes('articolo=' + id) && x.gzSolo && x.aperti.includes(id) && x.tasti === 5 && x.condividiAlto && !x.coperto);
    // 14/12: quanto ci mette l'articolo ad apparire da quando si tocca il link (una persona aspetta al massimo 5 secondi)
    const secondi = Math.round((Date.now() - t0) / 100) / 10;
    if (s.gzSolo && s.aperti.includes(id) && secondi > 8) avviso(dove, `l'articolo appare dopo ${secondi} secondi`);
    if (!s.url.includes('articolo=' + id)) rotto(dove, `il link non apre l'articolo (va su ${s.url})`);
    if (!s.gzSolo || !s.aperti.includes(id)) rotto(dove, `il link apre il Giornale invece dell'articolo da solo (pagina ${s.url}, ${s.testo} caratteri di testo, vista ${s.vista})`);
    if (s.tasti !== 5) rotto(dove, `il menu ha ${s.tasti} tasti invece di 5`);
    if (!s.condividiAlto) rotto(dove, 'manca «Condividi» in alto');
    if (s.coperto) rotto(dove, `una finestra copre l'articolo (${s.coperto})`);
    if (s.ritagli.length) rotto(dove, `immagini ritagliate: ${s.ritagli.slice(0, 3).join(', ')}`);
    await foto(page, `${VISTA}-${larg}-articolo${passato ? '-passato' : ''}`);
    await chiudiFinestre(page);
    await page.click('#nav button[data-v="giornale"]', { timeout: 8000 });
    s = await statoQuando(page, x => !x.gzSolo && !x.aperti.length, 8000);
    if (s.gzSolo || s.aperti.length) rotto(`${VISTA}/${larg} · articolo poi tasto Giornale`, 'l\'articolo resta aperto a tutta pagina nel Giornale');
    await foto(page, `${VISTA}-${larg}-articolo${passato ? '-passato' : ''}-poi-giornale`);
    fatti.push(dove);
  } catch (e) { rotto(dove, 'percorso interrotto: ' + String(e.message).split('\n')[0].slice(0, 160)); await foto(page, `${VISTA}-${larg}-articolo${passato ? '-passato' : ''}-errore`); }
  await ctx.close();
}

async function giroPagine(browser, larg) {
  for (const { p, rifatta } of PAGINE) {
    const dove = `pagina ${p} (${larg})`;
    const { ctx, page } = await apri(browser, larg, dove);
    try {
      const r = await page.goto(BASE + p, { waitUntil: 'domcontentloaded', timeout: 45000 });
      if (!r || r.status() >= 400) { rotto(dove, `non si apre (${r ? r.status() : 'nessuna risposta'})`); await ctx.close(); continue; }
      const og = await page.evaluate(() => (document.querySelector('meta[property="og:image"]') || {}).content || null);
      await sleep(2000);
      await scorri(page);
      const s = await statoQuando(page, x => x.condividiAlto && !x.ritagli.length);
      const segna = rifatta ? rotto : avviso;
      if (!og) segna(dove, 'il link non ha la copertina (WhatsApp lo mostra senza foto)');
      else if (larg === 'telefono') {
        const img = await page.request.get(og.startsWith(BASE) && SITO ? og : og).catch(() => null);
        if (!SITO && (!img || !img.ok())) segna(dove, `la copertina del link non si apre (${og})`);
      }
      if (!s.condividiAlto) segna(dove, 'manca «Condividi» in alto');
      const m = await misuraMenu(page);
      const d = confrontaMenu(m, larg, null);
      if (d.length) segna(dove, 'menu in basso: ' + d.join('; '));
      await raccogliLink(page, dove, rifatta);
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
    await sleep(8000);
    // dal 12/12 emporio.html aperta da sola porta nell'app e si vede dentro la sua cornice
    const fr = page.frames().find(f => /emporio\.html/.test(f.url()) && f !== page.mainFrame()) || page.mainFrame();
    link = [...new Set(await fr.locator('a.compra[href]').evaluateAll(a => a.map(x => x.href)))];
    // 12/12 carrello (SQL 392): «Aggiungi al carrello» sui prodotti con spedizione; il pagamento non si prova (scriverebbe)
    const carr = await fr.locator('button.compra[data-carr]').count();
    if (carr) fatti.push(`${dove}: ${carr} prodotti col carrello`);
    if (!link.length && !carr) rotto(dove, `nessun prodotto si puo' comprare: ${await fr.locator('.compra.presto').count()} tasti «Presto in vendita» (spedizione mancante)`);
  } catch (e) { rotto(dove, 'l\'Emporio non si apre: ' + String(e.message).slice(0, 120)); }
  await ctx.close();
  for (const u of link) {
    if (!/^https:\/\/buy\.stripe\.com\//.test(u)) { rotto(dove, `un tasto Acquista porta fuori da Stripe: ${u}`); continue; }
  }
  for (const u of link) {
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
  fatti.push(dove + ` (${link.length} link)`);
}

// app installabile e indirizzo principale (solo versione online per l'indirizzo: Aruba non passa da qui)
async function giroInstalla(browser) {
  const ctx = await browser.newContext(); const page = await ctx.newPage();
  const dove = 'app installabile';
  try {
    await page.goto(BASE + '/communitas-aeterna-prova/strumento.html', { waitUntil: 'domcontentloaded', timeout: 45000 });
    const man = await page.evaluate(() => (document.querySelector('link[rel="manifest"]') || {}).href || null);
    if (!man) rotto(dove, 'manca il manifest');
    else if (!SITO) {
      const r = await ctx.request.get(man); if (!r.ok()) rotto(dove, `il manifest non si apre (${r.status()})`);
      else { const j = await r.json().catch(() => ({})); for (const i of (j.icons || []).slice(0, 3)) { const q = await ctx.request.get(new URL(i.src, man).href); if (!q.ok()) rotto(dove, `icona dell'app mancante: ${i.src}`); } }
    }
    if (!SITO) {
      const p2 = await ctx.newPage();
      await p2.goto('https://felicitasmundi.com/', { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
      await sleep(4000);
      if (!p2.url().startsWith(BASE)) avviso('felicitasmundi.com', `non porta all'app (resta su ${p2.url()})`);
    }
    fatti.push(dove);
  } catch (e) { avviso(dove, 'non provata: ' + String(e.message).slice(0, 100)); }
  await ctx.close();
}

// 12/12 (Gab: «la difficolta di accedere alla piattaforma»): l'accesso col codice, senza mandare mail vere.
// La richiesta del codice e la verifica sono fermate qui e simulate (codice partito; codice non valido).
async function giroAccesso(browser, larg) {
  const dove = `accesso (${larg})`;
  const { ctx, page } = await apri(browser, larg, dove);
  await page.route(/\/auth\/v1\/(otp|verify)/, r => /otp/.test(r.request().url())
    ? r.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
    : r.fulfill({ status: 403, contentType: 'application/json', body: '{"code":403,"error_code":"otp_expired","msg":"Token has expired or is invalid"}' }));
  try {
    await page.goto(BASE + '/communitas-aeterna-prova/accesso.html?torna=strumento.html', { waitUntil: 'domcontentloaded', timeout: 45000 });
    let f = null; for (let i = 0; i < 20 && !f; i++) { await sleep(500); f = page.frames().find(x => /accesso-piatto/.test(x.url())) || (await page.locator('input').count() ? page.mainFrame() : null); }
    if (!f) { rotto(dove, 'la pagina di accesso non mostra il modulo'); await ctx.close(); return; }
    await f.locator('input:visible').first().waitFor({ timeout: 20000 });
    const ii = await f.locator('input:visible').all();
    await ii[0].fill('collaudo@example.invalid'); if (ii[1]) await ii[1].fill('Collaudo'); if (ii[2]) await ii[2].fill('Prova');
    // la pagina di accesso a computer è ingrandita con «zoom» dentro la cornice: il tocco si fa sul tasto stesso
    if (!await f.locator('button:visible', { hasText: /manda/i }).count()) throw new Error('manca il tasto «Manda il codice»');
    await f.locator('button:visible', { hasText: /manda/i }).first().evaluate(b => b.click()); await sleep(2500);
    const code = f.locator('input[inputmode=numeric]:visible, input[maxlength="6"]:visible, input[autocomplete=one-time-code]:visible').first();
    if (!await code.count()) { rotto(dove, 'dopo «Manda il codice» non compare la casella del codice'); await foto(page, `accesso-${larg}`); await ctx.close(); return; }
    const tasti = (await f.locator('button:visible').allInnerTexts()).map(x => x.trim());
    if (tasti.some(t => /^Manda il codice$/i.test(t))) rotto(dove, 'dopo l\'invio il tasto resta «Manda il codice» (chi lo ritocca fa scadere il primo codice)');
    await code.fill('123456');
    // 12/12 (Gab «correggi»): due caselle, condizioni e privacy obbligatoria, mail della comunità facoltativa e non già spuntata
    const cons = f.locator('#ak-consenso'), mail = f.locator('#ak-mail');
    if (!await cons.count()) rotto(dove, 'manca la casella delle condizioni e della privacy');
    if (!await mail.count()) rotto(dove, 'manca la casella separata per le mail della comunità');
    else if (await mail.isChecked()) rotto(dove, 'la casella delle mail della comunità è già spuntata');
    if (await cons.count()) await cons.evaluate(c => { if (!c.checked) c.click(); });
    const entra = f.locator('button:visible', { hasText: /^\s*Entra\s*$/ }).first();
    if (await entra.count()) await entra.evaluate(b => b.click()); else rotto(dove, 'manca il tasto Entra');
    await sleep(2500);
    const t = await f.locator('body').innerText();
    const tasti2 = (await f.locator('button:visible').allInnerTexts()).map(x => x.trim().toLowerCase());
    if (/mandane un altro/i.test(t) && !tasti2.some(x => x.includes('mandane un altro'))) rotto(dove, 'il messaggio dice «tocca mandane un altro» ma quel tasto non c\'e\'');
    if (/codice è scaduto/i.test(t)) avviso(dove, 'un codice sbagliato viene chiamato «scaduto»');
    await foto(page, `accesso-${larg}`);
    fatti.push(dove);
  } catch (e) { rotto(dove, 'percorso interrotto: ' + String(e.message).split('\n')[0].slice(0, 160)); await foto(page, `accesso-${larg}-errore`); }
  await ctx.close();
}

// 12/12 (Gab: «il non funzionamento delle dirette audio»): l'ospite che tocca «Entra» di una diretta (link con il suo id)
// deve trovare il tasto per entrare, senza accesso (#110). L'audio vero tra due persone si prova solo col database di prova.
async function giroDiretta(browser, larg) {
  const dove = `diretta da ospite (${larg})`;
  const { ctx, page } = await apri(browser, larg, dove);
  try {
    await page.goto(BASE + '/communitas-aeterna-prova/diretta-bozza.html?puntata=00000000-0000-4000-8000-0000000000d1', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await sleep(4000);
    let ok = false; const fine = Date.now() + 12000;
    while (!ok && Date.now() < fine) { ok = await page.locator('#entra:visible').count() > 0; if (!ok) await sleep(700); }
    const t = await page.locator('body').innerText();
    if (/Accedi per entrare/i.test(t)) rotto(dove, 'dal link della diretta l\'ospite trova «Accedi per entrare» invece di Entra');
    else if (!ok) rotto(dove, 'manca il tasto per entrare nella diretta');
    const m = await misuraMenu(page); const d = confrontaMenu(m, larg, null); if (d.length) avviso(dove, 'menu in basso: ' + d.join('; '));
    await foto(page, `diretta-ospite-${larg}`);
    fatti.push(dove);
  } catch (e) { rotto(dove, 'percorso interrotto: ' + String(e.message).split('\n')[0].slice(0, 160)); }
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const lar = Object.keys(LARGHEZZE);
  if (process.env.SOLO) { // prova veloce di alcuni percorsi: SOLO=accesso,diretta
    const solo = process.env.SOLO.split(',');
    if (solo.includes('accesso')) await Promise.all(lar.map(l => giroAccesso(browser, l)));
    if (solo.includes('diretta')) await Promise.all(lar.map(l => giroDiretta(browser, l)));
    if (solo.includes('acquista')) await giroAcquista(browser);
    if (solo.includes('veste')) await giroVeste(browser, 'telefono');
    if (solo.includes('voci')) await Promise.all(lar.map(l => giroVoci(browser, l)));
    if (solo.includes('entra')) await giroEntraVecchio();
  } else {
  const articoli = await Promise.all(lar.map(l => giroApp(browser, l)));
  await Promise.all(lar.map((l, i) => giroArticolo(browser, l, articoli[i] || articoli.find(Boolean))));
  await giroVeste(browser, 'telefono');
  const passatoEsiste = await fetch(`${BASE}/giornale/${ARTICOLO_PASSATO}.html`).then(r => r.ok, () => false);
  if (passatoEsiste) await Promise.all(lar.map(l => giroArticolo(browser, l, ARTICOLO_PASSATO, true)));
  else avviso(`${VISTA} · articolo di un giorno passato`, `la pagina giornale/${ARTICOLO_PASSATO}.html non c'è più: scegliere un altro articolo per la prova`);
  if (VISTA === 'ospite') { await giroEntraVecchio(); await Promise.all(lar.map(l => giroVoci(browser, l))); await Promise.all(lar.map(l => giroPagine(browser, l))); await giroAcquista(browser); await giroInstalla(browser); await Promise.all(lar.map(l => giroAccesso(browser, l))); await Promise.all(lar.map(l => giroDiretta(browser, l))); }
  await giroLink(browser);
  }
  await browser.close();

  const titolo = `Collaudo · ${VISTA}${VISTA === 'ospite' ? '' : ' (simulato)'} · ${SITO ? 'versione che sta per uscire' : 'versione online'}`;
  const md = [`### ${titolo}`, '', rotti.length ? `**${rotti.length} percorsi rotti: l'uscita si ferma.**` : 'Nessun percorso rotto.', '',
    ...rotti.map(x => '- ❌ ' + x), ...(avvisi.length ? ['', `<details><summary>${avvisi.length} avvisi (non fermano l'uscita)</summary>`, '', ...[...new Set(avvisi)].map(x => '- ' + x), '', '</details>'] : []),
    '', `Provati: ${fatti.length} passaggi. Schermate nell'allegato «schermate-${VISTA}».`, ''].join('\n');
  fs.writeFileSync(path.join(USCITA, `esito-${VISTA}.md`), md);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
  console.log(md);
  for (const x of rotti) console.log(`::error::${x}`);
  for (const x of [...new Set(avvisi)]) console.log(`::warning::${x}`);
  process.exit(rotti.length ? 1 : 0);
})();
