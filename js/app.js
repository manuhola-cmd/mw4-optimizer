// =====================================================================
// App: state, form, rendering, helpers, "What's new"
// =====================================================================
const $ = id => document.getElementById(id);
let state = {gpu:"", cpu:"", ramGb:"", ramType:"", ramSpeed:0, res:"", hz:0, vrr:false, dual:false, fov:0, mode:"mp",
             tab:"display", lang:"", board:"", win:"", disk:"", game:"cod", view:"pc", pctab:"windows", conn:"", isp:"", router:"", advOk:false};
try{ const saved = JSON.parse(localStorage.getItem("mw4opt")||"null"); if(saved) state = Object.assign(state,saved); }catch(e){}
function save(){ try{ localStorage.setItem("mw4opt", JSON.stringify(state)); }catch(e){} }
if(!state.lang) state.lang = ((navigator.language||"").toLowerCase().startsWith("es")) ? "es" : "en";
if(state.tab==="driver") state.tab="display";          // that tab moved to "Your PC → Drivers"
if(!GAMES[state.game]) state.game="cod";
// saved names from older versions: map to the new list, or clear so the person picks again
(function(){
  const has=n=>CPUS.some(c=>c[0]===n);
  if(state.cpu && !has(state.cpu)){ const m=CPUS.find(c=>c[0].startsWith(state.cpu+" /")); state.cpu = m?m[0]:""; }
  if(state.gpu && !GPUS.some(g=>g[0]===state.gpu)) state.gpu="";
})();

// ---------- Fill selects ----------
[$("gpu"),$("cpu")].forEach(sel=>{const o=document.createElement("option");o.value="";o.textContent="Select…";o.dataset.i18n="select";sel.appendChild(o);});
GPUS.forEach(g=>{const o=document.createElement("option");o.textContent=g[0];$("gpu").appendChild(o);});
{ const groups={}; CPUS.forEach(c=>{ if(!groups[c[2]]){ const g=document.createElement("optgroup"); g.label=c[2]; $("cpu").appendChild(g); groups[c[2]]=g; }
    const o=document.createElement("option"); o.textContent=c[0]; groups[c[2]].appendChild(o); }); }
function fillNet(){
  const opt=(sel,list,blank)=>{ sel.innerHTML='<option value="">'+t("Select…","Seleccionar…")+'</option>'+list.map(([v,n])=>'<option value="'+v+'">'+(n||blank[v])+'</option>').join(""); };
  opt($("isp"),ISPS,{other_isp:t("Other","Otro")});
  opt($("router"),ROUTERS,{isp:t("Only my provider's gateway","Solo el gateway de mi proveedor"),other_router:t("Other","Otro")});
}
function fillGames(){
  const sel=$("game"); sel.innerHTML="";
  Object.entries(GAMES).forEach(([id,g])=>{ const o=document.createElement("option"); o.value=id; o.textContent=g.name; sel.appendChild(o); });
  UPCOMING_GAMES.forEach(([id,name])=>{ const o=document.createElement("option"); o.value=id; o.disabled=true; o.textContent=name+" — "+t("coming soon","próximamente"); sel.appendChild(o); });
}

// ---------- Bind form ----------
function bindUI(){
  $("gpu").value=state.gpu; $("cpu").value=state.cpu; $("ramGb").value=state.ramGb; $("ramType").value=state.ramType;
  if(document.activeElement!==$("ramSpeed")) $("ramSpeed").value=state.ramSpeed||"";
  if(document.activeElement!==$("hz")) $("hz").value=state.hz||"";
  if(document.activeElement!==$("fov")) $("fov").value=state.fov||"";
  if(document.activeElement!==$("board")) $("board").value=state.board||"";
  $("res").value=state.res; $("vrr").checked=state.vrr; $("dual").checked=state.dual;
  $("win").value=state.win; $("disk").value=state.disk;
  fillGames(); $("game").value=state.game;
  fillNet(); $("conn").value=state.conn; $("isp").value=state.isp; $("router").value=state.router;
  [...$("mode").children].forEach(b=>b.classList.toggle("on",b.dataset.v===state.mode));
  [...$("view").children].forEach(b=>b.classList.toggle("on",b.dataset.v===state.view));
  [...$("lang").children].forEach(b=>{ if(b.dataset.v) b.classList.toggle("on",b.dataset.v===state.lang); });
  const g=GAMES[state.game];
  $("codInputs").style.display = g && g.needs.includes("fov") ? "" : "none";
  applyStatic();
}
["gpu","cpu","ramGb","ramType","res","win","disk","game","conn","isp","router"].forEach(id=>$(id).addEventListener("change",e=>{state[id]=e.target.value;run();}));
["ramSpeed","hz","fov"].forEach(id=>$(id).addEventListener("input",e=>{state[id]=+e.target.value||0;run();}));
$("board").addEventListener("input",e=>{state.board=e.target.value;run();});
$("vrr").addEventListener("change",e=>{state.vrr=e.target.checked;run();});
$("dual").addEventListener("change",e=>{state.dual=e.target.checked;run();});
$("mode").addEventListener("click",e=>{const b=e.target.closest("button"); if(b&&b.dataset.v){state.mode=b.dataset.v;run();}});
$("view").addEventListener("click",e=>{const b=e.target.closest("button"); if(b&&b.dataset.v){state.view=b.dataset.v;run();}});
$("lang").addEventListener("click",e=>{if(e.target.dataset.v){state.lang=e.target.dataset.v;run();}});
$("tabs").addEventListener("click",e=>{if(e.target.dataset.t){state.tab=e.target.dataset.t;run();}});
$("pcTabs").addEventListener("click",e=>{if(e.target.dataset.t){state.pctab=e.target.dataset.t;run();}});

// ---------- Rendering ----------
function tabsHtml(list,current){ return list.map(([id,en,es])=>'<button data-t="'+id+'"'+(id===current?' class="on"':'')+'>'+t(en,es)+'</button>').join(""); }
function alertsHtml(A){ return A.map(a=>'<div class="alert '+a[0]+'">'+a[1]+'</div>').join(""); }
// rows: arrays [name, value, default, note, flag] (game tables) or objects (see pc.js)
function rowsHtml(rows){
  let n=0, html="", pendingHeader=null;
  rows.forEach(r=>{
    if(!Array.isArray(r)){
      if(r.h){ pendingHeader=r.h; return; }
      if(pendingHeader){ html+='<tr class="sub"><td colspan="4">'+pendingHeader+'</td></tr>'; pendingHeader=null; }
      n++;
      const tag = r.tag==="warn" ? '<span class="tag warn">'+t("Important","Importante")+'</span>' : '';
      html+='<tr><td class="n">'+n+'</td><td><div class="where">'+r.where+'</div>'+(r.what?'<div class="what">'+r.what+'</div>':'')+(r.note?'<div class="note">'+r.note+'</div>':'')+'</td><td class="val">'+trV(r.set)+'</td><td>'+tag+'</td></tr>';
      return;
    }
    if(r[0].startsWith("#")){ pendingHeader=trH(r[0].slice(1)); return; }
    const known=r[2]&&r[2]!=="—", change=known&&r[1]!==r[2], fps=r[4]==="fps";
    if(known && !change && !fps) return;               // already at the right value by default → skip
    if(pendingHeader){ html+='<tr class="sub"><td colspan="4">'+pendingHeader+'</td></tr>'; pendingHeader=null; }
    n++;
    const tag = fps ? '<span class="tag chg" style="background:var(--warn)">'+t("Lowered for FPS","Bajado por FPS")+'</span>' : change ? '<span class="tag chg">'+t("Change","Cambiar")+'</span>' : '';
    const nm=trN(r[0]), en=(state.lang==="es"&&nm!==r[0])?'<div class="en-name">'+r[0]+'</div>':'';
    html+='<tr><td class="n">'+n+'</td><td>'+nm+en+(r[3]?'<div class="note">'+trNote(r[3])+'</div>':'')+'</td><td class="val">'+trV(r[1])+(change?'<div class="note">'+t("Default","Predeterminado")+': '+trV(r[2])+'</div>':'')+'</td><td>'+tag+'</td></tr>';
  });
  if(!html && pendingHeader) html='<tr><td colspan="4" class="note">'+pendingHeader+'</td></tr>';
  if(!html) html='<tr><td colspan="4" class="note">'+t("Nothing to change here: everything stays at default.","Nada que cambiar aquí: todo se queda en default.")+'</td></tr>';
  return html;
}

function renderBoard(){
  const b=parseBoard(state.board), out=$("boardOut");
  if(!b){ out.innerHTML=""; return; }
  if(!b.chipset && !b.brand){ out.innerHTML='<span class="warn">'+t("Couldn't read the brand or chipset. Copy the BaseBoard Product exactly as it shows in msinfo32.","No pude leer la marca ni el chipset. Copia el BaseBoard Product tal como sale en msinfo32.")+'</span>'; return; }
  out.innerHTML='<span class="ok">'+[b.brand||t("Brand not detected","Marca no detectada"), b.chipset?t("Chipset ","Chipset ")+"<b>"+b.chipset+"</b> ("+b.vendor+" "+b.socket+")":t("Chipset not detected","Chipset no detectado")].join(" · ")+'</span>';
}

function renderPc(){
  if(!PC_TABS.some(x=>x[0]===state.pctab)) state.pctab="windows";
  $("pcAlerts").innerHTML=alertsHtml(pcAlerts().concat(state.pctab==="internet"?internetAlerts():state.pctab==="bios"?biosAlerts():state.pctab==="advanced"&&state.advOk?[["bad",t("<b>At your own risk.</b> AMD's warranty doesn't cover damage from overclocking, PBO included. One change at a time.","<b>A tu riesgo.</b> La garantía de AMD no cubre daños por overclock, PBO incluido. Un cambio a la vez.")]]:[]));
  $("pcTabs").innerHTML=tabsHtml(PC_TABS,state.pctab);
  if(state.pctab==="advanced" && !state.advOk){
    $("pcBody").innerHTML='<tr><td colspan="4">'+advancedGateHtml()+'</td></tr>';
    $("advOk").addEventListener("click",()=>{state.advOk=true;run();});
    $("pcFoot").textContent="";
    return;
  }
  const rows = state.pctab==="advanced" ? advancedRows() : state.pctab==="windows" ? windowsRows() : state.pctab==="drivers" ? driverRows() : state.pctab==="internet" ? internetRows() : state.pctab==="bios" ? biosRows() : checkRows();
  $("pcBody").innerHTML=rowsHtml(rows);
  $("pcFoot").textContent = state.pctab==="windows"
      ? (state.win ? "" : t("Pick Windows 10 or 11 on the left; showing Windows 11 for now. ","Escoge Windows 10 u 11 a la izquierda; por ahora sale Windows 11. "))
        + t("Menu names are in English. If your Windows is in another language, the names change a little.","Los nombres de los menús están en inglés. Si tu Windows está en español, cambian un poco.")
    : state.pctab==="advanced" ? t("Undo anything here by turning it off or with Clear CMOS (BIOS). If in doubt, skip it.","Todo esto se deshace apagándolo o con Clear CMOS (BIOS). Si tienes dudas, no lo hagas.")
    : state.pctab==="bios" ? t("Only safe settings: no overclocking and no voltage changes.","Solo settings seguros: nada de overclock ni cambios de voltaje.")
    : state.pctab==="internet" ? (state.isp&&state.router&&state.conn ? "" : t("Fill in Your internet on the left to get steps for your provider and router. ","Llena Tu internet a la izquierda para ver los pasos de tu proveedor y tu router. "))+t("Router menus change with firmware updates; if something isn't where it says, search your model with that setting's name.","Los menús de los routers cambian con las actualizaciones; si algo no está donde dice, busca tu modelo con el nombre de ese setting.")
    : state.pctab==="drivers" ? t("If an option doesn't appear with that name, it may be in another menu depending on your driver version.","Si alguna opción no aparece con ese nombre, puede estar en otro menú según tu versión del driver.")
    : t("Do this once, then check Task Manager during a match.","Haz esto una vez y después revisa el Task Manager durante una partida.");
}

function renderGame(){
  const g=GAMES[state.game];
  $("vGameSub").textContent=g.name;
  const ready=g.ready();
  $("empty").style.display = ready ? "none" : "";
  $("results").style.display = ready ? "" : "none";
  if(!ready){ $("emptyMsg").textContent=g.missing(); return; }
  const tabs=g.tabs(); if(!tabs.some(x=>x[0]===state.tab)) state.tab=tabs[0][0];
  const r=g.compute();
  $("estFps").textContent=r.stats.fps; $("estFps").className="v "+(r.stats.fpsOk?"ok":"warn");
  $("estSub").textContent=r.stats.fpsSub;
  $("tierName").textContent=r.stats.adj; $("tierSub").textContent=r.stats.adjSub;
  $("capVal").textContent=r.stats.cap; $("capSub").textContent=r.stats.capSub;
  $("alerts").innerHTML=alertsHtml(r.alerts);
  $("tabs").innerHTML=tabsHtml(tabs,state.tab);
  $("tbody").innerHTML=rowsHtml(r.rows[state.tab]||[]);
  $("footNote").textContent=g.foot(state.tab);
}

function run(){
  bindUI(); save();
  renderBoard();
  $("pcView").style.display = state.view==="pc" ? "" : "none";
  $("gameView").style.display = state.view==="game" ? "" : "none";
  renderPc(); renderGame();
  $("newsBtn").textContent=t("What's new","Novedades");
}

// ---------- Copy buttons ----------
function copyBtn(btnId,preId){
  $(btnId).addEventListener("click",()=>{
    navigator.clipboard.writeText($(preId).textContent).then(()=>{$(btnId).textContent=t("Copied!","¡Copiado!");setTimeout(()=>$(btnId).textContent=t("Copy command","Copiar comando"),1500);})
     .catch(()=>{$(btnId).textContent=t("Select it and copy manually","Selecciónalo y cópialo a mano");});
  });
}
copyBtn("copyPs","psCmd"); copyBtn("copyAll","psAll");

// ---------- RAM part number helper ----------
function partCheck(){
  const raw=$("partNum").value.trim();
  const out=$("partOut");
  if(!raw){ out.innerHTML=""; return; }
  const pn=raw.split(/\s+/).filter(x=>/[0-9]/.test(x)&&x.length>5).pop()||raw;
  const q=encodeURIComponent(pn+" RAM speed MT/s");
  let html='<a href="https://www.google.com/search?q='+q+'" target="_blank" rel="noopener">'+t('Search','Buscar')+' «'+pn.replace(/[<>&"]/g,"")+'» '+t('on Google','en Google')+'</a>';
  const m=pn.match(/(?:^|[^0-9])(2133|2400|2666|2933|3000|3200|3600|4000|4400|4800|5200|5600|6000|6200|6400|6600|6800|7200|7600|8000|8200|8400)(?![0-9])/);
  if(m){
    const rated=+m[1], cur=+state.ramSpeed||0;
    html+='<div style="margin-top:6px">'+t('Looks like your RAM is rated for <b>'+rated+' MT/s</b> (confirm on Google). ','Parece que tu RAM es de <b>'+rated+' MT/s</b> (confírmalo en Google). ');
    if(cur && cur<rated) html+='<span class="warn">'+t('It\'s running at '+cur+': go into the BIOS and enable <b>EXPO</b> (AMD) or <b>XMP</b> (Intel).','Está corriendo a '+cur+': entra al BIOS y activa <b>EXPO</b> (AMD) o <b>XMP</b> (Intel).')+'</span>';
    else if(cur>=rated) html+='<span class="ok">'+t('It\'s already running at its rated speed. Nothing to do.','Ya está corriendo a su velocidad. No tienes que hacer nada.')+'</span>';
    html+='</div>';
  } else html+='<div class="note" style="margin-top:6px">'+t('Couldn\'t read the speed from the code; search it on Google and compare with the Task Manager number.','No pude sacar la velocidad del código; búscalo en Google y compáralo con el número del Task Manager.')+'</div>';
  out.innerHTML=html;
}
$("partNum").addEventListener("input",partCheck);
$("lang").addEventListener("click",()=>setTimeout(partCheck,0));
$("ramSpeed").addEventListener("input",partCheck);

// ---------- What's new popup ----------
const VERSION = "2026.11.28.5";
function newsHtml(){
  const items = state.lang==="es" ? [
    "<b>Nuevos juegos en Beta: Fortnite, Battlefield 6 y Arc Raiders.</b> Escógelos en Tu juego. Los settings salen de guías actuales y se ajustan a tu tarjeta, resolución y Hz. Todavía no tienen FPS estimado: si los pruebas, manda tus FPS para calibrarlos.",
    "<b>Nueva pestaña: Avanzado (a tu riesgo).</b> Escondida detrás de un aviso. Overclock automático de la tarjeta (NVIDIA App o AMD Adrenalin) y Curve Optimizer para Ryzen, con valores conservadores y cómo probar que quede estable.",
    "<b>Nueva pestaña: Tu PC → BIOS.</b> Pasos para ASUS, MSI, Gigabyte y ASRock: EXPO/XMP, dual channel, Resizable BAR (con la revisión de UEFI antes de tocar el CSM) y cómo actualizar el BIOS. Solo cosas seguras: nada de overclock.",
    "<b>Nueva pestaña: Tu PC → Internet.</b> Escoge cómo está conectada tu PC, tu proveedor y tu router, y te da los pasos: cable vs. Wi‑Fi, cómo quitar el doble NAT (Xfinity, AT&T, Verizon, Spectrum, T-Mobile, Starlink), UPnP según tu router, QoS y la prueba de bufferbloat.",
    "<b>Nuevo nombre: Dialed In.</b> Ahora es una guía para optimizar tu PC, no solo para MW4. Hay dos partes: <b>1 · Tu PC</b> (sirve para todos los juegos) y <b>2 · Settings del juego</b>.",
    "<b>Nueva sección de Windows</b> para Windows 10 y 11: Game Mode, programación de GPU, optimizaciones para juegos en ventana, qué GPU usa el juego, modo de energía, grabaciones y apps que arrancan con Windows.",
    "<b>Drivers en Tu PC:</b> los settings globales de NVIDIA, AMD e Intel, más el driver de chipset según tu CPU y tu motherboard.",
    "<b>Antes de jugar:</b> la lista para revisar que nada esté grabando, que el juego use tu tarjeta y qué mirar en el Task Manager.",
    "<b>Nuevos campos:</b> motherboard (el app saca la marca y el chipset solo), Windows y en qué disco tienes los juegos. Cada uno tiene su <b>¿Cómo encuentro esto?</b>",
    "<b>Un comando para sacar todas tus specs de una vez</b> (arriba en Tu PC).",
    "<b>Selector de juego.</b> Fortnite, Battlefield 6 y Arc Raiders vienen próximamente."
  ] : [
    "<b>New games in Beta: Fortnite, Battlefield 6 and Arc Raiders.</b> Pick them under Your game. Settings come from current guides and match your GPU, resolution and Hz. No FPS estimate yet: if you try them, send your FPS so we can calibrate.",
    "<b>New tab: Advanced (at your risk).</b> Hidden behind a warning. Automatic GPU tuning (NVIDIA App or AMD Adrenalin) and Curve Optimizer for Ryzen, with conservative values and how to test stability.",
    "<b>New tab: Your PC → BIOS.</b> Steps for ASUS, MSI, Gigabyte and ASRock: EXPO/XMP, dual channel, Resizable BAR (with the UEFI check before touching CSM) and how to update the BIOS. Safe settings only: no overclocking.",
    "<b>New tab: Your PC → Internet.</b> Pick how your PC is connected, your provider and your router, and get the steps: cable vs. Wi‑Fi, removing double NAT (Xfinity, AT&T, Verizon, Spectrum, T-Mobile, Starlink), UPnP for your router, QoS and the bufferbloat test.",
    "<b>New name: Dialed In.</b> It's now a PC optimization guide, not just for MW4. There are two parts: <b>1 · Your PC</b> (helps every game) and <b>2 · Game settings</b>.",
    "<b>New Windows section</b> for Windows 10 and 11: Game Mode, GPU scheduling, windowed game optimizations, which GPU the game uses, power mode, recordings and startup apps.",
    "<b>Drivers in Your PC:</b> global NVIDIA, AMD and Intel settings, plus the chipset driver for your CPU and motherboard.",
    "<b>Before you play:</b> the checklist to make sure nothing is recording, the game uses your card, and what to watch in Task Manager.",
    "<b>New fields:</b> motherboard (the app detects the brand and chipset), Windows, and which disk your games are on. Each has a <b>How do I find this?</b>",
    "<b>One command to get all your specs at once</b> (top of Your PC).",
    "<b>Game picker.</b> Fortnite, Battlefield 6 and Arc Raiders are coming soon."
  ];
  return '<div style="float:right" class="newslang"><button class="news-btn" data-v="en" type="button">EN</button><button class="news-btn" data-v="es" type="button">ES</button></div><h2>'+t("What's new","Qué hay de nuevo")+'</h2><div class="ver">'+t("Version ","Versión ")+VERSION+'</div><ul>'+
    items.map(i=>'<li>'+i+'</li>').join("")+'</ul><button class="close" id="newsClose" type="button">'+t("Got it","Entendido")+'</button>';
}
function openNews(){ $("newsBox").innerHTML=newsHtml(); $("news").classList.add("open"); $("newsClose").focus(); }
function closeNews(){ $("news").classList.remove("open"); try{ localStorage.setItem("mw4opt_seen",VERSION); }catch(e){} }
$("newsBtn").addEventListener("click",openNews);
$("news").addEventListener("click",e=>{
  if(e.target.id==="news"||e.target.id==="newsClose") return closeNews();
  const v=e.target.dataset&&e.target.dataset.v;
  if(v && e.target.closest(".newslang")){ state.lang=v; run(); openNews(); }
});
document.addEventListener("keydown",e=>{ if(e.key==="Escape" && $("news").classList.contains("open")) closeNews(); });
$("lang").addEventListener("click",()=>setTimeout(()=>{ if($("news").classList.contains("open")) openNews(); },0));

run();
{ let seen=null; try{ seen=localStorage.getItem("mw4opt_seen"); }catch(e){}
  if(seen!==VERSION) openNews(); }
