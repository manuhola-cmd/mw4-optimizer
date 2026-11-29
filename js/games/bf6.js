// Battlefield 6 (beta). Sources: EA Help, Corsair, PCGamesN, allthings.how.
GAMES.bf6 = {
  name: "Battlefield 6 (Beta)",
  exe: "Battlefield 6",
  needs: [],
  weight: 0.85, // heavier than COD, very CPU-hungry in 64-player fights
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
    const tr = betaTier(this.weight),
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
      ["Vertical Sync", "Off", "—", t("Adds input lag.", "Añade input lag.")],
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
    const A = [betaAlert("EA, Corsair, PCGamesN, allthings.how"), tierAlert(tr)];
    if (cpuCapOf() < hz * 0.85)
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
      stats: betaStats(tr, upscaler() + " " + trV(upPreset(tr))),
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
