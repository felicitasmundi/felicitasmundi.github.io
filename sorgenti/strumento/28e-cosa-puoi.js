/* «Cosa puoi fare qui», una card per livello nelle pagine (prima il Giornale).
   20/12 · Gab: «tutte le pagine vanno fatte per livello, non solo espandi» · «abitare è ancora da definire bene in generale, / tutto il resto procedi e pubblica».
   Livelli come in ESPANDI (exrLiv): 0 ospite o fuori, 1 Karma Yoga, 2 ruolo o chi coordina, 3 nucleo.
   Ciò che si apre dopo si vede come anteprima, senza lucchetti; i tasti portano solo a funzioni che esistono già. */
var CP_LIV=["Per tutti","Col Karma Yoga","Con un ruolo","Nel nucleo"];
var CP_PAG={
  giornale:[
    ["Leggi e condividi gli articoli",0],
    ["Entri nelle dirette per tutti",0],
    ["Proponi un articolo al team",1,"pubblica",1],
    ["Pubblichi un articolo",2,"pubblica"],
    ["Pubblichi nel Giornale una diretta che coordini",2,"radio"]],
  /* «L'utente NON aggiunge nel Cervello» (SQL 242 ferma): il Karma Yoga propone un vocale al team da Pubblica, chi ha un ruolo scrive in Integrator */
  cervello:[
    ["Leggi e cerchi nell'indice",0],
    ["Proponi un vocale al team",1,"pubblica",1],
    ["Scrivi e riordini le voci in Integrator",2,"sistema"]]
};
function cpLiv(){return typeof exrLiv==="function"?exrLiv():0;}
function cpCard(pag){
  var L=CP_PAG[pag];if(!L)return "";
  var lv=cpLiv(),si=L.filter(function(x){return x[1]<=lv&&!(x[3]!=null&&lv>x[3]);}),
      dopo=L.filter(function(x){return x[1]===lv+1||(lv===0&&x[1]===1);});
  var riga=function(x){
    return x[2]?'<button type="button" class="cp-r" data-cp="'+x[2]+'"><i></i><span>'+esc(x[0])+'</span><b aria-hidden="true">›</b></button>'
               :'<p class="cp-r"><i></i><span>'+esc(x[0])+'</span></p>';};
  return '<section class="cp" style="--k:var(--fm-oro,#D4AF6A)"><small>Cosa puoi fare qui</small>'+si.map(riga).join("")+
    (dopo.length?'<div class="cp-do"><small>'+esc(CP_LIV[dopo[0][1]])+'</small>'+
      dopo.map(function(x){return '<p class="cp-r cp-fu"><i></i><span>'+esc(x[0])+'</span></p>';}).join("")+'</div>':'')+
  '</section>';
}
function cpLega(root){
  (root||document).querySelectorAll("[data-cp]").forEach(function(b){b.onclick=function(){
    var a=b.getAttribute("data-cp");
    if(a==="pubblica")vai("megafono");
    else if(a==="sistema"){INT.spazio="si";try{localStorage.setItem("fm-int-spazio","si");}catch(e){}vai("integrator");}
    else if(a==="radio"){INT.spazio="ge";try{localStorage.setItem("fm-int-spazio","ge");}catch(e){}vai("integrator");}
  };});
}
document.head.insertAdjacentHTML("beforeend","<style>"+
".cp{position:relative;margin:22px 0 0;border-radius:26px;border:1px solid color-mix(in srgb,var(--k) 45%,transparent);padding:20px;display:flex;flex-direction:column;gap:6px;background:linear-gradient(160deg,rgba(255,255,255,.10),rgba(255,255,255,.035));color:#F5F0E6}"+
".cp small{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:var(--k);margin-bottom:4px}"+
".cp-r{display:flex;align-items:center;gap:12px;margin:0;min-height:44px;font-size:18px;line-height:1.3;color:#F5F0E6;text-align:left;width:100%;background:none;border:0;padding:0;font-family:inherit}"+
"button.cp-r{cursor:pointer;border-radius:12px}button.cp-r span{flex:1}button.cp-r b{font-size:24px;color:var(--k);font-weight:400}"+
".cp-r i{flex:none;width:9px;height:9px;border-radius:50%;background:var(--k);box-shadow:0 0 10px var(--k)}"+
".cp-do{margin-top:10px;padding-top:14px;border-top:1px dashed color-mix(in srgb,var(--k) 40%,transparent);display:flex;flex-direction:column;gap:6px}"+
".cp-fu{color:rgba(245,240,230,.72)}.cp-fu i{background:transparent;border:1.5px solid var(--k);box-shadow:none}"+
"</style>");
