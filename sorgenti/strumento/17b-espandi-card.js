/* ═══ I FOGLI DELLE PORTE E LO STILE DI ESPANDI · dal 14/12/2026 ═══
   La pagina ESPANDI sta in 17d-espandi-righe.js. Qui restano il foglio di ogni porta e gli stili exx-, usati anche dall'Assistenza.
   30/12/2026: tolti la pagina a card del 14/12 (non più usata) e il riquadro dei team (Gab: «non è il posto per veedere il gestionale»). */
/* ogni porta si apre in un foglio, con le righe del suo livello (espandi_righe, SQL 361) */
function exxPorta(p){
  abxFoglio(EP_NOME[p],'<div id="ep-det" class="exx-det"></div>',"oro");
  ep.porta=null;epPorta(p);
}
/* le richieste da seguire: dal 18/12 nel Gestionale di Integrator (38d-integrator.js, Gab: «sposta richieste da seguire su gesionale») */
document.head.insertAdjacentHTML("beforeend","<style>"+
".exx-porte{display:flex;flex-wrap:wrap;gap:8px;margin:-2px 0 0}"+
".exx-porte button{display:flex;align-items:center;gap:6px;min-height:40px;padding:4px 12px 4px 8px;border-radius:99px;border:1px solid rgba(212,175,106,.35);background:rgba(255,255,255,.05);font-size:15px;white-space:nowrap;color:#F5F0E6}"+
".exx-porte svg{width:24px;height:24px;flex:none;fill:none;stroke:#D4AF6A;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}"+
".exx-bl{position:relative;overflow:hidden;padding:16px;text-align:left;width:100%;box-sizing:border-box}"+
".exx-bl::before{content:'';position:absolute;width:170px;height:170px;border-radius:50%;right:-60px;top:-70px;background:var(--k);filter:blur(46px);opacity:.32;pointer-events:none}"+
".exx-bl h2,.exx-h b{position:relative;margin:0;font:600 25px/1.1 'Cormorant Garamond',serif;color:#f3dca6}"+
".exx-h{position:relative;display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px}.exx-h>span{color:var(--k);font-size:20px}"+
".exx-tenue{position:relative;margin:2px 0 10px;font-size:16px;color:rgba(245,240,230,.72)}"+
".exx-righe{position:relative;display:grid;gap:8px;margin-top:8px}"+
".exx-r{display:flex;align-items:center;gap:12px;width:100%;min-height:52px;padding:10px 14px;border-radius:16px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.05);text-align:left;font-size:18px}"+
".exx-r i{flex:none;width:12px;height:12px;border-radius:50%;background:var(--k);box-shadow:0 0 10px var(--k)}"+
".exx-r b{flex:1;font-weight:500}.exx-r span{color:#D4AF6A;font-size:20px}"+
".exx-r em{font-style:normal;min-width:26px;height:26px;border-radius:13px;display:grid;place-items:center;background:#E07A55;color:#0a1430;font-weight:700;font-size:14px}"+
".exx-ponti .abx-p15{position:relative}"+
".exx .abx-tile.larga{width:220px}.exx .abx-tile span b{display:block}"+
".exx .abx-az{justify-content:center}.exx .abx-az button{flex:none;min-width:96px}"+
".exx-det .ep-box{background:none;border:0;padding:0;margin:0}.exx-det .ep-box h2{display:none}"+
".exx-det .ep-r{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1)}"+
"</style>");
