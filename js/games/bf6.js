// Battlefield 6 (beta). Sources: EA Help, Corsair, PCGamesN, allthings.how.
// FPS estimate (draft). Built from reviewer benchmarks, not from real tests yet.
// Every number marked GUESS needs real results from #share-your-results; see the
// calibration plan in docs/bf6-calibration.md.
//
// GPU: TechSpot (9800X3D, campaign mission 3, native) at 1440p High measured
// 5060 Ti 16GB 94, 5070 Ti ~150, 9070 XT ~150, 9060 XT 16GB 84. Against our COD
// score (hardware.js) that's x1.07 on average, so BF6 High 1440p ≈ score × 1.07.
const BF6_GPU = 1.07;
// Resolution: 5060 Ti Overkill 1080p ~100 vs 1440p ~70 (×1.43), 4K High ~50 vs
// 1440p 94 (×0.53). Same as the beta table, so reuse it.
// Preset vs High (5060 Ti, 1440p native): Low 118 = ×1.26, Ultra 89 = ×0.95.
// Our tiers mix presets, so only "max" (mostly Low) is measured. The rest: GUESS.
const BF6_TIER = { high: 1.0, balanced: 1.12, competitive: 1.2, max: 1.26 };
// Upscaling vs native (TechSpot, 5060 Ti / 9060 XT at Overkill): Quality +40%,
// Balanced +10–14% more, Performance +11–12% more, Ultra Performance +19–20% more.
// Measured at Overkill; at Low the gain is probably smaller (GUESS: not adjusted).
const BF6_UP = { Quality: 1.4, Balanced: 1.57, Performance: 1.75, "Ultra Performance": 2.09 };
// Low preset + Performance would stack to ×2.2, but lighter settings leave less for the
// upscaler to save. GUESS: cap preset × upscaler at ×2.0.
const BF6_STACK_MAX = 2.0;
// Reviews used the campaign. PC Gamer says multiplayer runs about the same, but a
// full 64-player Conquest match is the real test. GUESS: 10% lower until we have data.
const BF6_MP = 0.9;
// Intel Arc runs worse here than in COD: B580 66 vs 5060 Ti ~100 at 1080p Overkill,
// where the COD scores say 70 vs 86. So ×0.82 for Arc.
const BF6_ARC = 0.82;
// 8 GB cards lose a lot at 1440p+ with high textures (4060 Ti 8GB was 36% slower than
// the 16GB). Texture Quality already drops to Medium on 8 GB. GUESS: -8% at 1440p+.
const BF6_8GB = 0.92;
// CPU: TechSpot bot match (Empire State, 5090, 1080p Overkill): 9800X3D 192, 7600X3D 151,
// 9700X/285K ~141, 5800X3D 124, 5800X ~102. That's ×0.94–1.10 of our Warzone cap
// (avg ~1.0), so BF6 Overkill ≈ the Warzone cap. Low frees the CPU: the i3-12100F did
// +36% on Low vs Overkill, most mid CPUs hit ~160. Ends measured, middle GUESS.
const BF6_CPU = { high: 1.0, balanced: 1.05, competitive: 1.1, max: 1.15 };

function bf6Estimate(tr) {
  const g = GPUS.find((x) => x[0] === state.gpu),
    c = CPUS.find((x) => x[0] === state.cpu);
  if (!g || !c) return null;
  const up = BF6_UP[upPreset(tr)] || 1;
  const gain = Math.min(BF6_STACK_MAX, BF6_TIER[tr] * up);
  let gpu = g[2] * BF6_GPU * (BETA_RES[state.res] || 1) * gain * BF6_MP;
  if (state.gpu.startsWith("Intel")) gpu *= BF6_ARC;
  if (g[1] <= 8 && +state.res !== 1080) gpu *= BF6_8GB;
  const cpu = c[1] * BF6_CPU[tr] * ramFactor();
  return { gpu, cpu, fps: Math.round(Math.min(gpu, cpu)), cpuBound: cpu < gpu };
}
// Pick the best-looking tier that holds the goal, like COD does with its settings.
function bf6Pick() {
  const hz = Math.max(30, state.hz || 60);
  const target = state.prio === "look" ? Math.min(hz, Math.max(60, Math.round(hz * 0.7))) : hz;
  for (const tr of TIERS) {
    const e = bf6Estimate(tr);
    if (!e) return { tr: betaTier(GAMES.bf6.weight), e: null, target };
    if (e.fps >= target * 0.95) return { tr, e, target, ok: true };
  }
  return { tr: "max", e: bf6Estimate("max"), target, ok: false };
}
GAMES.bf6 = {
  name: "Battlefield 6 (Beta)",
  exe: "Battlefield 6",
  needs: [],
  weight: 0.85, // fallback only, if the GPU or CPU isn't in our lists
  ready: betaReady,
  missing: betaMissing,
  tabs() {
    return [
      ["display", "Display", "Pantalla"],
      ["graphics", "Graphics", "Gráficos"],
      ["camera", "Camera & HUD", "Cámara y HUD"],
    ];
  },
  compute() {
    const pick = bf6Pick(),
      tr = pick.tr,
      est = pick.e,
      nv = (state.gpu || "").startsWith("NVIDIA"),
      v = vramOf(),
      hz = state.hz || 60;
    const tex = v >= 16 ? "Ultra" : v >= 12 ? "High" : v >= 8 ? "Medium" : "Low";
    const display = [
      [
        "Display Mode",
        state.dual ? "Borderless" : "Fullscreen",
        "—",
        t(
          "No real performance difference between modes.",
          "No hay diferencia real de rendimiento entre los modos."
        ),
      ],
      ["Fullscreen Resolution", t("Native", "Nativa"), "—", t("Match Windows.", "Igual que en Windows.")],
      ["Refresh Rate", hz + " Hz", "—"],
      vsyncRow("Vertical Sync", "—", t("Adds input lag.", "Añade input lag.")),
      [
        "Frame Rate Limiter",
        String(frameCap()),
        "—",
        state.vrr
          ? t(
              "3 below your Hz so G-Sync/FreeSync stays on; also smooths frame spikes.",
              "3 por debajo de tus Hz para que el G-Sync/FreeSync no se apague; también suaviza los picos."
            )
          : t("Your monitor's Hz.", "Los Hz de tu monitor."),
      ],
      ...(nv ? [["NVIDIA Reflex Low Latency", "Enabled + Boost", "—"]] : []),
      ["Future Frame Rendering", "Off", "—"],
      ["Upscaling Technique", upscaler(), "—"],
      ["Upscaling Quality", upPreset(tr), "—", "", L(tr)],
      ["Dynamic Resolution Scale", "Off", "—"],
      ["Fixed Resolution Scale", "100", "—"],
      [
        "Frame Generation",
        "Off",
        "—",
        t("Adds input lag in multiplayer.", "Añade input lag en multiplayer."),
      ],
    ];
    const graphics = [
      [
        "Graphics Quality",
        "Custom",
        "—",
        t("Change this first; then set the rest.", "Cámbialo primero; después pon lo demás."),
      ],
      [
        "Texture Quality",
        tex,
        "—",
        t(
          "Based on your card's " + v + " GB. Barely costs FPS if it fits in VRAM.",
          "Según los " + v + " GB de tu tarjeta. Casi no cuesta FPS si cabe en la memoria."
        ),
      ],
      [
        "Screen Space AO & GI",
        P(tr, "GTAO High", "GTAO Medium", "GTAO Medium", "GTAO Medium"),
        "—",
        t("Never SSGI: it can cost 30–35% of your FPS.", "Nunca SSGI: te puede costar 30–35% de los FPS."),
        L(tr),
      ],
      [
        "Sun Shadow Quality",
        P(tr, "High", "Medium", "Medium", "Low"),
        "—",
        t(
          "One of the most expensive settings in busy fights.",
          "De los más caros en peleas con mucha gente."
        ),
        L(tr),
      ],
      [
        "Volumetric Quality",
        P(tr, "High", "Low", "Low", "Low"),
        "—",
        t("Ultra can cost about 10%.", "En Ultra puede costar ~10%."),
        L(tr),
      ],
      [
        "Effects Quality",
        P(tr, "Medium", "Low", "Low", "Low"),
        "—",
        t("High can cost 6–8% and hurts the 1% lows.", "En High puede costar 6–8% y empeora los bajones."),
        L(tr),
      ],
      ["Lighting Quality", P(tr, "High", "Medium", "Low", "Low"), "—", "", L(tr)],
      ["Local Light & Shadow Quality", P(tr, "High", "Medium", "Low", "Low"), "—", "", L(tr)],
      ["Post Process Quality", P(tr, "Medium", "Low", "Low", "Low"), "—", "", L(tr)],
      [
        "Terrain Quality",
        P(tr, "Medium", "Low", "Low", "Low"),
        "—",
        t("Easy FPS with little visual loss.", "FPS fáciles sin que se vea mucho peor."),
        L(tr),
      ],
      [
        "Undergrowth Quality",
        "Low",
        "—",
        t("Less grass to hide enemies.", "Menos hierba donde se esconden los enemigos."),
      ],
      [
        "Mesh Quality",
        P(tr, "High", "High", "Medium", "Medium"),
        "—",
        t("CPU-heavy in big fights.", "Pesado para el CPU en peleas grandes."),
        L(tr),
      ],
      [
        "High Fidelity Objects",
        P(tr, "High", "Medium", "Medium", "Low"),
        "—",
        t("CPU-heavy. Exact name/options may vary.", "Pesado para el CPU. El nombre exacto puede variar."),
        L(tr),
      ],
      [
        "Screen Space Reflections",
        "Off",
        "—",
        t(
          "Easier to spot enemies in buildings and through water.",
          "Es más fácil ver enemigos en edificios y a través del agua."
        ),
      ],
    ];
    const camera = [
      [
        "Field Of View",
        "110",
        "—",
        t(
          "EA's starting point; test in the Firing Range.",
          "El punto de partida de EA; pruébalo en el Firing Range."
        ),
      ],
      ["Weapon Field Of View", "Wide", "—"],
      ["World Motion Blur", "0", "—"],
      ["Weapon Motion Blur", "Off", "—"],
      ["Camera Shake Amount", t("Minimum", "Mínimo"), "—"],
      ["Reduce Sprint Camera Bobbing", "On", "—"],
      ["Chromatic Aberration", "Off", "—"],
      ["Vignette", "Off", "—"],
      ["Film Grain", "Off", "—"],
      ["#Interface And HUD"],
      ["Soldier HUD Motion", "Off", "—"],
      ["Vehicle HUD Motion", "Off", "—"],
    ];
    const A = [
      [
        "warn",
        t(
          "<b>Beta.</b> The settings come from current guides (EA, Corsair, PCGamesN, allthings.how) and the FPS estimate from review benchmarks (TechSpot, PC Gamer), not from real tests on PCs like yours yet. Play a Conquest match and post your FPS in #resultados on the Spicy Tweaks Discord.",
          "<b>Beta.</b> Los settings salen de guías actuales (EA, Corsair, PCGamesN, allthings.how) y el FPS estimado de benchmarks de reviews (TechSpot, PC Gamer), todavía no de pruebas reales en PCs como la tuya. Juega una partida de Conquest y pon tus FPS en #resultados en el Discord de Spicy Tweaks."
        ),
      ],
      tierAlert(tr),
    ];
    if (est ? est.cpuBound && est.cpu < pick.target : cpuCapOf() < hz * 0.85)
      A.push([
        "warn",
        t(
          "<b>Battlefield 6 leans hard on the CPU in 64-player fights.</b> If FPS drops in big battles while the GPU isn't at 95–100%, lower Mesh Quality and High Fidelity Objects first.",
          "<b>Battlefield 6 le exige mucho al CPU en peleas de 64 jugadores.</b> Si los FPS bajan en las batallas grandes y la tarjeta no está al 95–100%, baja primero Mesh Quality y High Fidelity Objects."
        ),
      ]);
    A.push([
      "info",
      t(
        "<b>Stuck at 60 FPS?</b> Battlefield 6 isn't capped at 60. Check: Vertical Sync Off, Frame Rate Limiter above 60, Windows refresh rate at your Hz (Your PC → Windows), and NVIDIA Max Frame Rate Off.",
        "<b>¿Pegado en 60 FPS?</b> Battlefield 6 no está limitado a 60. Revisa: Vertical Sync en Off, Frame Rate Limiter por encima de 60, los Hz de Windows (Tu PC → Windows) y Max Frame Rate de NVIDIA en Off."
      ),
    ]);
    A.push([
      "info",
      t(
        "<b>Still short?</b> Lower in this order: Upscaling Quality one step, Sun Shadow → Low, Lighting/Local Light → Low, Mesh Quality → Medium. Tip: the in-game VRAM meter shows if each setting hits CPU, GPU or VRAM.",
        "<b>¿Todavía no llegas?</b> Baja en este orden: Upscaling Quality un paso, Sun Shadow → Low, Lighting/Local Light → Low, Mesh Quality → Medium. Tip: el medidor de VRAM del juego te dice si cada setting le pega al CPU, a la tarjeta o a la VRAM."
      ),
    ]);
    return {
      stats: est
        ? {
            fps: "~" + est.fps,
            fpsOk: pick.ok,
            fpsSub: t(
              "Estimate from review benchmarks, not real tests yet: send me your FPS",
              "Estimado con benchmarks de reviews, todavía no con pruebas reales: mándame tus FPS"
            ),
            adj: tierName(tr),
            adjSub: upscaler() + " " + trV(upPreset(tr)),
            up: upscaler() + " " + trV(upPreset(tr)),
            cap: frameCap(),
            capSub: t("Frame rate limit", "Límite de FPS"),
            noDefaults: true, // still don't know BF6's defaults
          }
        : betaStats(tr, upscaler() + " " + trV(upPreset(tr))),
      alerts: A,
      rows: { display, graphics, camera },
    };
  },
  foot() {
    return t(
      "Beta: menu names from current guides; some options can change with game updates.",
      "Beta: nombres de menús sacados de guías actuales; algunas opciones pueden cambiar con los updates del juego."
    );
  },
};
