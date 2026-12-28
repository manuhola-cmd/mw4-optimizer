// Helpers for the beta games. No FPS estimate yet, just a tier based on GPU headroom.
// Tweak each game's `weight` once people send real numbers.
const BETA_RES = { 1080: 1.42, 2560: 1.19, 1440: 1, 3440: 0.8, 2160: 0.55, 5120: 0.39 }; // ultrawides by pixel count
const TIERS = ["high", "balanced", "competitive", "max"];
function betaTier(weight) {
  const g = GPUS.find((x) => x[0] === state.gpu);
  if (!g) return "competitive";
  const idx = g[2] * 0.7 * (BETA_RES[state.res] || 1) * weight; // same 0.70 calibration as COD
  const r = idx / Math.max(30, state.hz || 60);
  let i = r >= 1.25 ? 0 : r >= 0.95 ? 1 : r >= 0.7 ? 2 : 3;
  i += { perf: 1, look: -1 }[state.prio] || 0; // what the player cares about more
  return TIERS[Math.max(0, Math.min(3, i))];
}
function tierName(tr) {
  return {
    high: t("High", "Alto"),
    balanced: t("Balanced", "Equilibrado"),
    competitive: t("Competitive", "Competitivo"),
    max: t("Max FPS", "Máximos FPS"),
  }[tr];
}
// pick by tier: P(tr, high, balanced, competitive, max)
function P(tr, a, b, c, d) {
  return { high: a, balanced: b, competitive: c, max: d }[tr];
}
function upscaler() {
  const g = state.gpu || "";
  return hasDLSS() ? "NVIDIA DLSS" : g.startsWith("Intel") ? "Intel XeSS" : "AMD FSR";
}
function upPreset(tr) {
  return P(tr, "Quality", "Quality", "Balanced", +state.res >= 2160 ? "Ultra Performance" : "Performance");
}
// No G-Sync/FreeSync on a slow monitor: tearing is worse than the bit of input lag V-Sync adds
// (chem_z: 60 Hz, no VRR, lots of tearing with V-Sync off)
function tearFix() {
  return !state.vrr && (state.hz || 60) <= 75;
}
function vsyncRow(name, def, offNote) {
  const hz = state.hz || 60;
  return tearFix()
    ? [
        name,
        "On",
        def,
        t(
          "No G-Sync/FreeSync on a " + hz + " Hz monitor: this stops the tearing (the image splitting in half). At " + hz + " Hz the extra input lag is small.",
          "Sin G-Sync/FreeSync en un monitor de " + hz + " Hz: esto quita el tearing (la imagen que se corta por la mitad). En " + hz + " Hz el input lag extra casi no se nota."
        ),
      ]
    : [name, "Off", def, offNote || ""];
}
function frameCap() {
  const hz = state.hz || 60;
  return state.vrr ? Math.max(30, hz - 3) : hz;
}
function vramOf() {
  const g = GPUS.find((x) => x[0] === state.gpu);
  return g ? g[1] : 8;
}
function cpuCapOf() {
  const c = CPUS.find((x) => x[0] === state.cpu);
  return c ? c[1] : 120;
}
// flag a row as "lowered for FPS" when the tier asks for less than the High tier
function L(tr) {
  return tr === "high" ? "" : "fps";
}
function betaReady() {
  return state.gpu && state.cpu && state.res && state.hz >= 30;
}
function betaMissing() {
  return t(
    "Fill in GPU, CPU, resolution and Hz in Edit specs to see the settings for this game.",
    "Llena GPU, CPU, resolución y Hz en Cambiar specs para ver los settings de este juego."
  );
}
function betaStats(tr, extra) {
  return {
    fps: "Beta",
    fpsOk: false,
    fpsSub: t(
      "No FPS estimate yet: I'm still calibrating with real tests",
      "Todavía sin FPS estimado: lo estoy calibrando con pruebas reales"
    ),
    adj: tierName(tr),
    adjSub: extra || "",
    up: extra || "",
    cap: frameCap(),
    capSub: t("Frame rate limit", "Límite de FPS"),
  };
}
function betaAlert(game) {
  return [
    "warn",
    t(
      "<b>Beta.</b> I put these together from current guides (" +
        game +
        ") and matched them to your PC, but I haven't tested them on real PCs yet, so no FPS estimate. Try them and post your FPS in #resultados on Sofrito Lab, our Discord.",
      "<b>Beta.</b> Esto lo armé con guías actuales (" +
        game +
        ") y lo ajusté a tu PC, pero todavía no lo he probado en PCs reales, así que no hay FPS estimado. Pruébalo y pon tus FPS en #resultados en Sofrito Lab, nuestro Discord."
    ),
  ];
}
function tierAlert(tr) {
  const msg = {
    high: t(
      "Your card has room to spare. It looks good and still holds your Hz.",
      "A tu tarjeta le sobra. Se ve bien y aguanta tus Hz."
    ),
    balanced: t(
      "The heavy stuff goes down, the cheap stuff stays up.",
      "Lo pesado baja, lo que no cuesta se queda alto."
    ),
    competitive: t(
      "FPS first. Almost everything low, except what helps you spot people.",
      "Primero los FPS. Casi todo bajo, menos lo que te ayuda a ver gente."
    ),
    max: t(
      "Your target is a lot for your card at this resolution, so everything that costs FPS goes low. Still can't hold it? Lower the Hz target.",
      "Tu meta es mucho pa tu tarjeta a esta resolución, así que todo lo que cuesta FPS va abajo. ¿Aun así no llegas? Baja la meta de Hz."
    ),
  }[tr];
  return ["info", "<b>" + t("Level: ", "Nivel: ") + tierName(tr) + ".</b> " + msg];
}
