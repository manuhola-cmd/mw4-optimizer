// Call of Duty MW4 / Warzone. Calibrated on my PC (5060 Ti, 1080p).
// GPU speed by resolution, relative. 1080 is calibrated on my PC; 1440 raised 10% after
// Chimi's Warzone test (RTX 5060 at 1440p did ~121, the app said ~105). DLSS narrows the gap.
// Ultrawides go by pixel count. 5120×2160 checked once: RTX 5080 + 9950X3D in Warzone held ~110
// (the app said ~120), so it sits a bit under pure pixel count.
const RES_F = { 1080: 1.42, 2560: 1.25, 1440: 1.1, 3440: 0.86, 2160: 0.55, 5120: 0.39 };
const ALL_MAX = 0.8 / 1.04 / 1.02; // everything maxed incl. reflections
const WINDOW = 5; // land between meta and meta+5
// Real-world calibration: an RTX 5060 Ti 16GB + 7800X3D at 1080p (Multiplayer, GPU at 98%)
// measured ~135 fps where the raw model said ~194. Scale every GPU estimate down to match.
const CAL = 0.7;
// NVIDIA DLSS Transformer model costs fps vs CNN on mid-range cards
const TRANSFORMER_COST = 1.08;

// Each knob: levels best→fastest, fps gain of each step down, visual cost of each step down
const KNOBS = {
  up: { lv: ["aa", "q", "b", "p", "u"], g: [1.22, 1.107, 1.126, 1.15], c: [3, 5, 8, 12] },
  dlssm: { lv: ["Transformer", "CNN"], g: [TRANSFORMER_COST], c: [2] },
  vrs: { lv: ["Off", "On"], g: [1.03], c: [1] },
  tex_aniso: { lv: ["High", "Normal", "Low"], g: [1.005, 1.005], c: [2, 3] },
  detail: { lv: ["High", "Normal", "Low"], g: [1.04, 1.02], c: [2, 4] },
  particle: { lv: ["Normal", "Low", "Very Low"], g: [1.015, 1.01], c: [1, 1] },
  shader: { lv: ["High", "Medium", "Low"], g: [1.03, 1.02], c: [3, 4] },
  surface: { lv: ["High", "Low"], g: [1.02], c: [5] }, // the game only has Low and High (checked in-game)
  stream: { lv: ["Default", "Low"], g: [1.015], c: [2] },
  shadow: { lv: ["High", "Normal", "Low", "Very Low"], g: [1.05, 1.04, 1.02], c: [2, 3, 4] },
  sfilter: { lv: ["High", "Normal", "Low"], g: [1.02, 1.01], c: [1, 2] },
  sss: { lv: ["On", "Off"], g: [1.02], c: [1] },
  occl: { lv: ["Low", "Off"], g: [1.04], c: [2] },
  terrain: { lv: ["High", "Medium", "Low", "Very Low"], g: [1.04, 1.02, 1.01], c: [2, 3, 4] },
  volum: { lv: ["Medium", "Low"], g: [1.03], c: [1] },
  physics: { lv: ["Low", "Off"], g: [1.01], c: [1] },
  weather: { lv: ["Low", "Off"], g: [1.015], c: [1] },
  water: { lv: ["All", "Water Caustics", "Off"], g: [1.01, 1.01], c: [1, 1] },
  ssr: { lv: ["High", "Low", "Off"], g: [1.04, 1.02], c: [3, 2] },
  srefl: { lv: ["High", "Normal", "Low"], g: [1.01, 1.01], c: [1, 1] },
};
const KEYS = Object.keys(KNOBS);
// Always start with everything at max (best look) and only lower what's needed
function startLevels() {
  const s = {};
  KEYS.forEach((k) => (s[k] = 0));
  if (!hasDLSS()) s.dlssm = 1; // DLSS model only exists on RTX cards
  return s;
}
// Visual costs that depend on the PC
function setCosts() {
  // DLSS/FSR Quality looks closer to native the higher the resolution
  KNOBS.up.c[0] = { 1080: 4, 2560: 3, 1440: 2, 3440: 2, 2160: 1, 5120: 1 }[state.res];
}
// On RTX 50, Transformer at a lower preset beats CNN at a higher one.
// My 5060 Ti: Transformer + Performance holds 140–142, CNN + Balanced ~135.
// So on those cards CNN is the last thing to drop, after everything else.
function cnnLast() {
  return /^NVIDIA RTX 50/.test(state.gpu || "");
}

// is there anything besides the DLSS model left to lower?
function canLowerOther(L) {
  return KEYS.some((k) => {
    if (k === "dlssm") return false;
    const max = k === "up" && +state.res < 2160 ? 3 : KNOBS[k].lv.length - 1;
    return L[k] < max;
  });
}

function gpuFps(base, L) {
  let f = base * ALL_MAX;
  KEYS.forEach((k) => {
    for (let i = 0; i < L[k]; i++) f *= KNOBS[k].g[i];
  });
  return f;
}
// Wider FOV = more on screen = a few fewer fps (baseline 105)
function fovClamp() {
  return Math.min(120, Math.max(60, state.fov || 105));
}
function fovGpu() {
  return 1 - (fovClamp() - 105) * 0.003;
} // 120 ≈ -4.5%
function fovCpu() {
  return 1 - (fovClamp() - 105) * 0.0015;
} // 120 ≈ -2%
// Lower settings until we reach `lo` (cheapest visual loss first),
// then give back quality while staying at or above it (most visible first).
function lowerTo(lo, start, eff) {
  const L = Object.assign({}, start);
  let guard = 0;
  while (eff(L) < lo && guard++ < 100) {
    let bestReach = null,
      bestRatio = null;
    KEYS.forEach((k) => {
      const K = KNOBS[k],
        i = L[k];
      if (i >= K.lv.length - 1) return;
      if (k === "up" && i >= 3 && +state.res < 2160) return; // Ultra Performance only looks OK at 4K
      if (k === "dlssm" && cnnLast() && canLowerOther(L)) return;
      const T = Object.assign({}, L);
      T[k] = i + 1;
      const f = eff(T),
        cost = K.c[i];
      if (f >= lo) {
        if (!bestReach || cost < bestReach.cost || (cost === bestReach.cost && f < bestReach.f))
          bestReach = { k, cost, f };
      }
      const ratio = Math.log(K.g[i]) / cost;
      if (!bestRatio || ratio > bestRatio.ratio) bestRatio = { k, ratio };
    });
    if (bestReach) L[bestReach.k]++;
    else if (bestRatio) L[bestRatio.k]++;
    else break;
  }
  let changed = true;
  guard = 0;
  while (changed && guard++ < 100) {
    changed = false;
    const opts = KEYS.filter((k) => L[k] > start[k])
      .map((k) => ({ k, cost: KNOBS[k].c[L[k] - 1] }))
      .sort((a, b) => b.cost - a.cost);
    for (const o of opts) {
      const T = Object.assign({}, L);
      T[o.k]--;
      if (eff(T) >= lo) {
        L[o.k]--;
        changed = true;
        break;
      }
    }
  }
  return L;
}

// How much of the look we gave up: sum of the visual cost of every step lowered.
function lookLevel(L, start) {
  let cost = 0;
  KEYS.forEach((k) => {
    for (let i = start[k]; i < L[k]; i++) cost += KNOBS[k].c[i];
  });
  return cost;
}

// Cards tested on a real PC. Everything else is scaled from these.
const CALIBRATED = ["NVIDIA RTX 5060 Ti 16GB", "NVIDIA RTX 4060 Ti 16GB", "NVIDIA RTX 4060 Ti 8GB"];

function estimate() {
  const g = GPUS.find((x) => x[0] === state.gpu) || GPUS[0],
    c = CPUS.find((x) => x[0] === state.cpu) || CPUS[0];
  const vram = g[1],
    base = g[2] * CAL * RES_F[state.res] * fovGpu(); // Warzone isn't heavier on the GPU (Chimi's test)
  // Warzone is heavier on the CPU than Multiplayer. Real Warzone tests (Miguel: i7-9700F ~90,
// Chimi: i5-14400F 117–125) came in ~15% over the old numbers, so WZ is 1.15 and MP stays 1.3.
  let cpuCap = c[1] * (state.mode === "mp" ? 1.3 : 1.15) * ramFactor() * fovCpu();
  const hz = Math.max(30, state.hz || 60);
  // Visuals first: settle for ~70% of the monitor, never under 60 (or the monitor if it's slower)
  const target = state.prio === "look" ? Math.min(hz, Math.max(60, Math.round(hz * 0.7))) : hz;
  // Within ~5% of the goal is close enough: our CPU numbers are estimates, so don't blame the CPU for 2-3 fps
  if (cpuCap < target && cpuCap >= target * 0.95) cpuCap = target;
  const cpuLimited = cpuCap < target;
  const want = cpuLimited ? Math.floor(cpuCap) : target;
  setCosts();
  const start = startLevels();
  const eff = (L2) => Math.min(gpuFps(base, L2), cpuCap);

  // First try to hit the monitor (or the CPU's ceiling).
  let lo = want,
    L = lowerTo(lo, start, eff);
  // Can't get there even with everything low? Then don't wreck the look for a few frames:
  // aim a bit under the most this PC can do, and give back what looks good and costs little.
  const maxed = eff(L) < lo;
  // Performance first keeps every frame; otherwise don't wreck the look for the last few
  if (maxed && state.prio !== "perf") {
    const max = eff(L);
    // visuals first gives up a bit more, but tries not to drop under 60
    lo = Math.floor(state.prio === "look" ? Math.max(max * 0.8, Math.min(60, max * 0.9)) : max * 0.9);
    L = lowerTo(lo, start, eff);
  }
  const fps = Math.round(eff(L));
  const lowered = KEYS.filter((k) => L[k] > start[k]);
  return {
    g,
    c,
    vram,
    cpuCap,
    target,
    hz,
    lo,
    L,
    start,
    fps,
    lowered,
    cpuLimited: cpuLimited && !maxed, // if the GPU can't even reach the CPU's ceiling, the GPU is the limit
    maxed,
    look: lookLevel(L, start),
    reached: eff(L) >= lo,
    gpuBound: gpuFps(base, L) < cpuCap,
  };
}

function build(e) {
  const L = e.L,
    lv = (k) => KNOBS[k].lv[L[k]];
  const nv = state.gpu.startsWith("NVIDIA"),
    dl = hasDLSS(),
    intel = state.gpu.startsWith("Intel");
  const upName = dl ? "NVIDIA DLSS" : intel ? "Intel XeSS" : "AMD FSR";
  const upMode = {
    aa: dl ? "Native" : "Native AA",
    q: "Quality",
    b: "Balanced",
    p: "Performance",
    u: "Ultra Performance",
  }[lv("up")];
  const hz = state.hz || 60,
    cap = state.vrr ? Math.max(30, hz - 3) : hz;
  // 85 filled a 16 GB card to the top in real play; 70 leaves room for Windows, Discord and the browser
  const vramT = e.vram >= 8 ? 70 : 60;
  const tex = e.vram >= 12 ? "High" : e.vram >= 8 ? "Normal" : "Low";
  const low = (k) => (e.lowered.includes(k) ? "fps" : "");
  // [name, value, default, note, flag]  flag "fps" = lowered to hit your meta
  const display = [
    state.dual
      ? [
          "Display Mode",
          "Fullscreen Borderless",
          "—",
          t(
            "Best with two monitors: Alt+Tab and moving the mouse to the other screen is instant, no flicker",
            "Lo mejor con dos monitores: Alt+Tab y mover el mouse a la otra pantalla es instantáneo, sin parpadeo"
          ),
        ]
      : [
          "Display Mode",
          "Fullscreen Exclusive",
          "Fullscreen Borderless",
          t("A little less input lag with one monitor", "Un chin menos de input lag con un solo monitor"),
        ],
    ["Display Monitor", state.dual ? "The monitor you play on" : "Your main monitor", "—"],
    ["Display Adapter", state.gpu, "—"],
    // In Borderless the game locks these two to Auto and takes them from Windows (checked in-game)
    state.dual
      ? [
          "Screen Refresh Rate",
          "Auto",
          "—",
          t(
            "Borderless locks this to Auto: it uses Windows. Set " + hz + " Hz in Windows (Your PC → Windows)",
            "En Borderless se queda en Auto y usa lo de Windows. Pon " + hz + " Hz en Windows (Tu PC → Windows)"
          ),
        ]
      : ["Screen Refresh Rate", hz + " Hz", "Auto"],
    state.dual
      ? [
          "Display Resolution",
          "Auto",
          "—",
          t(
            "Borderless locks this to Auto: it uses your Windows resolution, so keep Windows at native",
            "En Borderless se queda en Auto y usa la resolución de Windows; deja Windows en la nativa"
          ),
        ]
      : [
          "Display Resolution",
          t("Native (", "Nativa (") +
            { 1080: "1920×1080", 2560: "2560×1080", 1440: "2560×1440", 3440: "3440×1440", 2160: "3840×2160", 5120: "5120×2160" }[state.res] +
            ")",
          "Auto",
        ],
    ["Aspect Ratio", "Automatic", "Automatic"],
    ["Background Shader Preloading", "On", "On"],
    ["Restart Shader Preloading", "Only after updating your GPU driver", "—"],
    ["Display Gamma", "2.2 (sRGB)", "2.2 (sRGB)"],
    ["SDR Calibration", "Dark areas visible without washing out bright ones", "—"],
    [
      nv ? "NVIDIA Reflex Low Latency" : "Low Latency (Reflex / Anti-Lag)",
      nv ? "On + Boost" : "On",
      nv ? "On" : "—",
    ],
    vsyncRow("V-Sync (Gameplay)", "Off"),
    ["V-Sync (Menus)", "100%", "100%"],
    [
      "Custom Frame Rate Limit",
      t("Custom → Gameplay ", "Personalizado → Partida ") + cap,
      "Custom",
      state.vrr
        ? t(
            "3 below " + hz + " so G-Sync/FreeSync never turns off",
            "3 por debajo de " + hz + " para que el G-Sync/FreeSync nunca se apague"
          )
        : t("No G-Sync/FreeSync: same as your Hz", "Sin G-Sync/FreeSync: igual a tus Hz"),
    ],
    ["Eco Mode Preset", "Efficiency", "Efficiency"],
    ["Reduce Menu Render Resolution", "Optimal", "Optimal"],
    ["Pause Game Rendering", "Off", "Off"],
    ["Reduce Quality When Inactive", "30 Seconds", "30 Seconds"],
    ["Focused Mode", "0", "0"],
    [
      "High Dynamic Range (HDR)",
      "Off",
      "Automatic",
      "If you don't see this option, your monitor or Windows doesn't have HDR on. Nothing to do.",
    ],
  ];
  const quality = [
    [
      "Graphic Preset",
      "Custom",
      "Recommended",
      "Change this FIRST. Do it later and it resets everything else.",
    ],
    ["Frame Generation", "Off", "Off", "Fake frames and more input lag. Not for multiplayer."],
    ["Ray Tracing", "Off", "Off"],
    ["Advanced Quality Settings", "See «Advanced Quality» tab", "—"],
    ...(dl
      ? [
          ["Resolution Scaling Technique", upName, "Filmic SMAA T2X"],
          [
            "NVIDIA DLSS Preset",
            upMode,
            "—",
            lv("up") === "aa"
              ? t("Native is DLAA: full resolution with DLSS cleaning up the edges.", "Native es DLAA: resolución completa con DLSS limpiando los bordes.")
              : "",
            low("up"),
          ],
          [
            "NVIDIA DLSS Model",
            lv("dlssm") === "CNN" ? "CNN (Legacy)" : "Transformer",
            "—",
            lv("dlssm") === "CNN"
              ? t(
                  "Transformer looks a bit sharper but costs FPS; CNN is lighter",
                  "Transformer se ve un poco más nítido pero cuesta FPS; CNN es más liviano"
                )
              : cnnLast()
                ? t(
                    "On RTX 50 the sharper model costs little; lower the preset before switching to CNN",
                    "En las RTX 50 el modelo más nítido cuesta poco; baja el preset antes de cambiar a CNN"
                  )
                : t(
                    "You have FPS to spare, so use the sharper model",
                    "Te sobran FPS, así que usa el modelo más nítido"
                  ),
            low("dlssm"),
          ],
        ]
      : [["Resolution Scaling Technique", upName + " → " + upMode, "Filmic SMAA T2X", "", low("up")]]),
    ["Sharpness", { aa: "50", q: "60", b: "70", p: "80", u: "80" }[lv("up")], "50"],
    ["Variable Rate Shading", lv("vrs"), "On", "", low("vrs")],
    ["World Motion Blur", "Off", "Off"],
    ["Weapon Motion Blur", "Off", "Off"],
    ["World Depth of Field", "Off", "Cutscenes Only"],
    ["Weapon Depth of Field", "Off", "On"],
    ["Film Grain", "0", "0.20"],
  ];
  const A = (n, k) => [n, lv(k), "—", "", low(k)];
  const adv = [
    ["#General"],
    [
      "VRAM Scale Target",
      String(vramT),
      "—",
      t(
        "If it's higher, the card's memory fills up and you get stutters",
        "Si está más alto, la memoria de la tarjeta se llena y te da tirones"
      ),
    ],
    ["#Details & Textures"],
    [
      "Texture Resolution",
      tex,
      "—",
      t(
        "Based on your card's " + e.vram + " GB; barely affects fps",
        "Según los " + e.vram + " GB de tu tarjeta; casi no afecta los fps"
      ),
    ],
    A("Texture Filter Anisotropic", "tex_aniso"),
    A("Detail Quality", "detail"),
    A("Particle Resolution", "particle"),
    ["Bullet Impacts", "On", "—"],
    ["Persistent Effects", "On", "—"],
    A("Shader Quality", "shader"),
    A("Surface Quality", "surface"),
    ["On-Demand Texture Streaming", "Minimal", "—"],
    A("Local Texture Streaming Quality", "stream"),
    ["In-Game Video Quality", "Standard", "—"],
    ["#Shadows"],
    A("Shadow Quality", "shadow"),
    A("Shadow Filtering Quality", "sfilter"),
    A("Screen Space Shadows", "sss"),
    ["#Lighting & Reflections"],
    A("Occlusion and Screen Space Lighting", "occl"),
    A("Static Reflection Quality", "srefl"),
    A("Screen Space Reflections", "ssr"),
    A("Terrain Quality", "terrain"),
    A("Volumetric Quality", "volum"),
    A("Deferred Physics Quality", "physics"),
    A("Weather Grid Volumes Quality", "weather"),
    A("Water Quality", "water"),
  ];
  const view = [
    [
      "Field of View (FOV)",
      String(fovClamp()),
      "95",
      +state.res === 2560 || +state.res === 3440 || +state.res === 5120
        ? t(
            "Ultrawide already shows more on the sides; around 95–105 usually feels right",
            "El ultrawide ya enseña más a los lados; entre 95 y 105 se siente bien"
          )
        : fovClamp() > 110
          ? "Wider view; the app already accounts for the fps it costs"
          : fovClamp() < 100
            ? "Bigger enemies, but less peripheral view"
            : "",
    ],
    ["Enhanced FOV", "Off", "Off"],
    ["ADS Field of View", "Affected", "Affected"],
    ["3rd Person Field of View", "90", "90"],
    ["Vehicle Field of View", "Wide", "Default"],
    ["1st Person Camera Movement", "Minimal (25%)", "Default (100%)"],
    ["3rd Person Camera Movement", "Minimal (25%)", "Default (100%)"],
    ["3rd Person ADS Transition", "3rd Person ADS", "3rd Person ADS"],
    ["Inverted Flashbang", "On", "Off"],
  ];
  // COD-only NVIDIA App profile: nothing to change. The DLSS Override dialog's default
  // (Use global) already runs the newest model, and the in-game NVIDIA DLSS Model decides.
  const nvapp = [];
  const iface = [
    ["#Interface → Readability → Color Customization"],
    ["Color Preset", "Tritanopia", "—", "Makes enemies and teammates pop out from the map"],
    ["Blue colors (friendly)", "Max", "—"],
    ["Red colors (enemy)", "Max", "—"],
    ["All other colors", "Max", "—", "Everything except Contested and Squad Member"],
    ["Contested Color", "Leave default", "—"],
    ["Squad Member Color", "Leave default", "—"],
    ["Color Filter", "Filter 2", "—"],
    ["Color Filter Target", "Both", "—"],
    ["World Color Intensity", "85", "—"],
  ];
  return { display, quality, advanced: adv, view, nvapp, iface, cap, upName, upMode };
}

// Module registration
GAMES.cod = {
  name: "Call of Duty: MW4 / Warzone",
  exe: "Call of Duty",
  // extra inputs this game uses (shown in "How you play")
  needs: ["fov", "mode"],
  ready() {
    return (
      state.gpu &&
      state.cpu &&
      state.ramGb &&
      state.ramType &&
      state.ramSpeed >= 1600 &&
      state.res &&
      state.hz >= 30 &&
      state.fov >= 60 &&
      state.fov <= 120
    );
  },
  missing() {
    return t(
      "Fill in GPU, CPU, RAM, resolution, Hz and FOV in Edit specs to see the settings for this game.",
      "Llena GPU, CPU, RAM, resolución, Hz y FOV en Cambiar specs para ver los settings de este juego."
    );
  },
  tabs() {
    const T = [
      ["display", "Display", "Pantalla"],
      ["quality", "Quality", "Calidad"],
      ["advanced", "Advanced Quality", "Calidad avanzada"],
      ["view", "View", "Vista"],
      ["iface", "Interface", "Interfaz"],
    ];
    // No NVIDIA App tab: the DLSS Override default is already right for COD
    return T;
  },
  compute() {
    const e = estimate(),
      b = build(e),
      nv = state.gpu.startsWith("NVIDIA");
    const lookName =
      e.look <= 15 ? t("High", "Alto") : e.look <= 45 ? t("Balanced", "Equilibrado") : t("Competitive", "Competitivo");
    const calibrated = CALIBRATED.includes(state.gpu);
    // A CPU that already does 144+ isn't a problem: no CPU warning, just set the frame limit there
    const strongCpu = e.cpuLimited && e.cpuCap >= 144;
    const stats = {
      // card 1: the goal
      cap: e.cpuLimited
        ? "~" + Math.floor(e.cpuCap)
        : e.maxed
          ? t("Max", "Máx")
          : state.prio === "look"
            ? e.target
            : b.cap,
      capSub: strongCpu
        ? t("Smooth frame limit for your PC", "Límite de FPS estable para tu PC")
        : e.cpuLimited
        ? t(
            "Your CPU tops out around here, under your " + e.hz + " Hz",
            "Tu CPU llega hasta aquí, por debajo de tus " + e.hz + " Hz"
          )
        : e.maxed
          ? state.prio === "perf"
            ? t(
                "Your PC can't hold " + e.target + " here, so everything that costs FPS goes down",
                "Tu PC no aguanta " + e.target + " aquí, así que baja todo lo que cuesta FPS"
              )
            : t(
                "Your PC can't hold " + e.target + " here, so it aims for the most it can while still looking good",
                "Tu PC no aguanta " + e.target + " aquí, así que busca lo máximo que puede sin que se vea mal"
              )
          : state.prio === "look"
            ? t("Visuals first: about 70% of your " + e.hz + " Hz", "Gráficos primero: como un 70% de tus " + e.hz + " Hz")
            : t("Your monitor's " + e.hz + " Hz (frame limit)", "Los " + e.hz + " Hz de tu monitor (límite de FPS)"),
      // card 2: how it looks
      adj: lookName,
      up: b.upName + " " + trV(b.upMode),
      lowered: e.lowered.length,
      adjSub:
        b.upName +
        " " +
        trV(b.upMode) +
        " · " +
        (e.lowered.length
          ? e.lowered.length + t(" settings lowered", " settings bajados")
          : t("everything maxed", "todo al máximo")),
      // card 3: the estimate, kept small
      fps: "~" + e.fps,
      fpsOk: !e.maxed && (!e.cpuLimited || strongCpu),
      okMsg: strongCpu ? t("Your PC runs this smoothly.", "Tu PC lo corre suave.") : "",
      fpsSub: calibrated
        ? t("Tested on a real PC with this card", "Probado en una PC real con esta tarjeta")
        : isLaptop()
          ? t("Laptop estimate: depends on its wattage", "Estimado de laptop: depende de su wattage")
          : t("Estimate: send me your real FPS", "Estimado: mándame tus FPS reales"),
    };
    const A = [];
    if (+state.ramGb < 16)
      A.push([
        "bad",
        t(
          "<b>8 GB of RAM is too little for MW4.</b> You'll get stutters even with everything low; 16 GB or more is ideal.",
          "<b>8 GB de RAM es muy poco para MW4.</b> Vas a tener stutters aunque bajes todo; lo ideal son 16 GB o más."
        ),
      ]);
    if (e.cpuLimited && !strongCpu)
      A.push([
        "warn",
        t(
          "<b>Your CPU is the limit here (~" +
            Math.floor(e.cpuCap) +
            " fps), not the graphics.</b> Lowering more settings won't add fps, so the app kept graphics as high as possible for that number. " +
            (state.mode === "wz" ? "In Multiplayer the CPU works less and you do reach it." : ""),
          "<b>Aquí el límite es tu CPU (~" +
            Math.floor(e.cpuCap) +
            " fps), no los gráficos.</b> Bajar más settings no te da más fps, así que el app dejó los gráficos lo más altos posible para esa cifra. " +
            (state.mode === "wz" ? "En Multiplayer el CPU trabaja menos y sí llegas." : "")
        ),
      ]);
    else if (e.maxed && state.prio !== "perf")
      A.push([
        "warn",
        t(
          "<b>Your PC can't hold " +
            e.target +
            " fps in MW4.</b> Instead of putting everything on the floor for a few extra frames, I aimed for about " +
            e.fps +
            " and kept what makes the game look good. Want every last frame? Lower Detail Quality, Shader Quality and Terrain Quality one step each. With G-Sync/FreeSync on, the uneven fps will still feel smooth.",
          "<b>Tu PC no aguanta " +
            e.target +
            " fps en MW4.</b> En vez de poner todo en el piso por unos pocos frames más, apunté a unos " +
            e.fps +
            " y dejé lo que hace que el juego se vea bien. ¿Quieres hasta el último frame? Baja Detail Quality, Shader Quality y Terrain Quality un paso cada uno. Con G-Sync/FreeSync prendido, aunque los fps no estén parejos se siente suave."
        ),
      ]);
    else if (e.maxed)
      A.push([
        "warn",
        t(
          "<b>Even with everything low you can't reach " +
            e.target +
            " fps.</b> Lower the resolution, or set the frame limit to ",
          "<b>Ni con todo bajo llegas a " + e.target + " fps.</b> Baja la resolución, o pon el límite de FPS en "
        ) +
          Math.max(30, Math.floor(e.fps / 5) * 5) +
          ".",
      ]);
    {
      const f = Math.min(e.fps, e.target),
        ft = 1000 / f,
        lo2 = Math.round(ft * 1.4),
        hi2 = Math.round(ft * 1.7);
      A.push([
        "info",
        t(
          "<b>About input latency:</b> at " +
            f +
            " fps one frame takes " +
            ft.toFixed(1) +
            " ms, and the <b>PC Latency</b> number (NVIDIA overlay) can never go below one frame. With Reflex On + Boost, expect about <b>" +
            lo2 +
            "–" +
            hi2 +
            " ms</b>. Single-digit latency needs 200+ fps.",
          "<b>Sobre la latencia:</b> a " +
            f +
            " fps cada frame dura " +
            ft.toFixed(1) +
            " ms, y el número de <b>PC Latency</b> (overlay de NVIDIA) nunca puede bajar de un frame. Con Reflex On + Boost, espera unos <b>" +
            lo2 +
            "–" +
            hi2 +
            " ms</b>. Latencia de un solo dígito necesita más de 200 fps."
        ),
      ]);
    }
    // 5K2K and 4K monitors often have a half-resolution mode (2560×1080 / 1080p) that scales
    // cleanly (each pixel becomes 2×2). If the PC can't reach the goal, show what it gets there.
    const half = { 5120: [2560, "2560×1080"], 2160: [1080, "1920×1080"] }[+state.res];
    if (half && (e.maxed || e.fps < e.target - 5)) {
      const r0 = state.res;
      state.res = half[0];
      let e2;
      try {
        e2 = estimate();
      } finally {
        state.res = r0;
      }
      if (e2.fps > e.fps + 10)
        A.push([
          "info",
          t(
            "<b>Want more FPS? Try " +
              half[1] +
              ".</b> It's half the width and half the height of yours, so it scales cleanly instead of looking blurry. " +
              (!e2.maxed && e2.fps >= e2.target - 5
                ? "There your PC reaches your " + e2.target + " FPS goal"
                : "There your PC gets about <b>" + e2.fps + " FPS</b>") +
              (e2.lowered.length < e.lowered.length ? " with better settings" : "") +
              ". Many monitors like yours have a mode for it (LG calls it Dual-Mode) that also raises the Hz. If yours does, switch to it and change Resolution and Hz in Edit specs.",
            "<b>¿Quieres más FPS? Prueba " +
              half[1] +
              ".</b> Es la mitad de ancho y la mitad de alto de la tuya, así que se escala limpio en vez de verse borroso. " +
              (!e2.maxed && e2.fps >= e2.target - 5
                ? "Ahí tu PC llega a la meta de " + e2.target + " FPS"
                : "Ahí tu PC saca como <b>" + e2.fps + " FPS</b>") +
              (e2.lowered.length < e.lowered.length ? " con mejores settings" : "") +
              ". Muchos monitores como el tuyo tienen un modo para eso (LG le dice Dual-Mode) que además sube los Hz. Si el tuyo lo tiene, cámbialo y pon la resolución y los Hz nuevos en Cambiar specs."
          ),
        ]);
    }
    A.push([
      "info",
      t(
        "<b>This is a starting point.</b> Still under " +
          e.target +
          "? Lower the <b>DLSS/upscaler</b> one step" +
          (hasDLSS() ? ", then <b>DLSS Model → CNN</b>" : "") +
          ", then <b>Shader Quality → Low</b>, then <b>Texture Resolution → Normal</b>. One at a time, play a match after each. And do <b>Your PC → Before you play</b> first, that's where I found most of my FPS.",
        "<b>Esto es un punto de partida.</b> ¿Todavía no llegas a " +
          e.target +
          "? Baja el <b>DLSS/upscaler</b> un paso" +
          (hasDLSS() ? ", después <b>DLSS Model → CNN</b>" : "") +
          ", después <b>Shader Quality → Low</b> y después <b>Texture Resolution → Normal</b>. Uno a la vez, y juega una partida después de cada uno. Y haz primero <b>Tu PC → Antes de jugar</b>, que ahí fue donde yo encontré la mayoría de mis FPS."
      ),
    ]);
    return { stats, alerts: A, rows: b };
  },
  foot(tab) {
    return tab === "advanced"
      ? t(
          "In Advanced Quality the default depends on the preset; set all of these values.",
          "En Calidad avanzada el valor predeterminado depende del preajuste; pon todos estos valores."
        )
      : tab === "iface"
        ? t("Same for everyone, no matter your PC.", "Igual para todo el mundo, sin importar tu PC.")
        : tab === "nvapp"
          ? t(
              "Only the Call of Duty profile. The global NVIDIA settings are in Your PC → Drivers.",
              "Solo el perfil de Call of Duty. Los settings globales de NVIDIA están en Tu PC → Drivers."
            )
          : state.lang === "es"
            ? "Los nombres en español pueden variar un poco en tu juego; debajo de cada uno está el nombre en inglés como referencia."
            : "";
  },
};
