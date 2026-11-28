// =====================================================================
// Shared helpers for Beta game modules (no FPS estimate yet: settings by tier)
// Tier = how much GPU headroom you have for your resolution and FPS target.
// It reuses the GPU scores from hardware.js, scaled by each game's weight.
// Calibrate `weight` per game once real FPS reports come in.
// =====================================================================
const BETA_RES = {1080:1.42, 1440:1, 2160:0.55};
const TIERS = ["high","balanced","competitive","max"];
function betaTier(weight){
  const g = GPUS.find(x=>x[0]===state.gpu); if(!g) return "competitive";
  const idx = g[2]*0.70*(BETA_RES[state.res]||1)*weight;        // same 0.70 calibration as COD
  const r = idx / Math.max(30,state.hz||60);
  return r>=1.25 ? "high" : r>=0.95 ? "balanced" : r>=0.7 ? "competitive" : "max";
}
function tierName(tr){ return {high:t("High","Alto"), balanced:t("Balanced","Equilibrado"), competitive:t("Competitive","Competitivo"), max:t("Max FPS","Máximos FPS")}[tr]; }
// pick by tier: P(tr, high, balanced, competitive, max)
function P(tr,a,b,c,d){ return {high:a,balanced:b,competitive:c,max:d}[tr]; }
function upscaler(){ const g=state.gpu||""; return g.startsWith("NVIDIA")?"NVIDIA DLSS":g.startsWith("Intel")?"Intel XeSS":"AMD FSR"; }
function upPreset(tr){ return P(tr,"Quality","Quality","Balanced", +state.res===2160?"Ultra Performance":"Performance"); }
function frameCap(){ const hz=state.hz||60; return state.vrr ? Math.max(30,hz-3) : hz; }
function vramOf(){ const g=GPUS.find(x=>x[0]===state.gpu); return g?g[1]:8; }
function cpuCapOf(){ const c=CPUS.find(x=>x[0]===state.cpu); return c?c[1]:120; }
// flag a row as "lowered for FPS" when the tier asks for less than the High tier
function L(tr){ return tr==="high" ? "" : "fps"; }
function betaReady(){ return state.gpu && state.cpu && state.res && state.hz>=30; }
function betaMissing(){ return t("Fill in GPU, CPU, resolution and Hz on the left to see the settings for this game.","Llena GPU, CPU, resolución y Hz a la izquierda para ver los settings de este juego."); }
function betaStats(tr,extra){
  return { fps:"Beta", fpsOk:false,
    fpsSub:t("No FPS estimate yet: we're calibrating with real tests","Todavía sin FPS estimado: estamos calibrando con pruebas reales"),
    adj:tierName(tr), adjSub:extra||"", cap:frameCap(), capSub:t("Frame rate limit","Límite de FPS") };
}
function betaAlert(game){
  return ["warn",t("<b>Beta.</b> These settings come from current guides ("+game+") and are matched to your GPU, resolution and Hz, but they haven't been tested on real PCs yet, so there's no FPS estimate. If you try them, send your FPS so we can calibrate.",
                   "<b>Beta.</b> Estos settings salen de guías actuales ("+game+") y están ajustados a tu tarjeta, resolución y Hz, pero todavía no los hemos probado en PCs reales, así que no hay FPS estimado. Si los pruebas, manda tus FPS para calibrar.")];
}
function tierAlert(tr){
  const msg = {
    high:t("Your card has room to spare: good-looking settings that still hold your Hz.","Tu tarjeta tiene espacio de sobra: settings que se ven bien y aguantan tus Hz."),
    balanced:t("Mix of looks and FPS: the heavy stuff goes down, the cheap stuff stays up.","Balance entre cómo se ve y los FPS: lo pesado baja, lo barato se queda alto."),
    competitive:t("FPS first: most effects low, keeping what helps you see enemies.","Primero los FPS: casi todo bajo, dejando lo que te ayuda a ver enemigos."),
    max:t("Your target is high for your card at this resolution: everything that costs FPS goes low. If you still can't hold it, lower the Hz target.","Tu meta es alta para tu tarjeta a esta resolución: todo lo que cuesta FPS va abajo. Si aun así no llegas, baja la meta de Hz.")
  }[tr];
  return ["info","<b>"+t("Level: ","Nivel: ")+tierName(tr)+".</b> "+msg];
}
