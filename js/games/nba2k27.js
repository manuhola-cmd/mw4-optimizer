// NBA 2K27 (beta). Sources: games.gg, Back2Gaming, PixelNitro, Wala Wala, ComputerSluggish, PCGameBenchmarks.
// RTX 4060 ~110 FPS at 1080p Low, ~88 Medium (PCGameBenchmarks estimate). Weight is a guess.
GAMES.nba2k27 = {
  name: "NBA 2K27 (Beta)",
  exe: "NBA 2K27",
  needs: [],
  weight: 1.4,
  ready: betaReady,
  missing: betaMissing,
  tabs() {
    return [
      ["display", "Display", "Pantalla"],
      ["graphics", "Graphics", "Gráficos"],
    ];
  },
  compute() {
    const tr = betaTier(this.weight),
      g = state.gpu || "",
      nv = g.startsWith("NVIDIA"),
      v = vramOf();
    const tex = v >= 10 ? "High" : v >= 6 ? "Medium" : "Low";
    const vs = tearFix();
    const display = [
      ["Display Mode", state.dual ? "Windowed Fullscreen" : "Fullscreen", "—"],
      ["Resolution", t("Native", "Nativa"), "—"],
      [
        "V-Sync",
        vs ? "On" : "Off",
        "—",
        vs
          ? t("No G-Sync/FreeSync on a slow monitor: this stops the tearing.", "Sin G-Sync/FreeSync en un monitor lento: esto quita el tearing.")
          : t("If the game is stuck around 30 FPS, try this first.", "Si el juego se queda como en 30 FPS, prueba esto primero."),
      ],
      ["Frame Rate Limit", String(frameCap()), "—"],
      ["Half Rate Online Matches", "Off", "—", t("On cuts online games to half your FPS.", "Prendido corta los juegos online a la mitad de los FPS.")],
      hasDLSS() ? ["DLSS Super Resolution", P(tr, "Quality", "Quality", "Balanced", "Performance"), "—", "", L(tr)] : null,
      hasDLSS()
        ? [
            "DLSS Neural Rendering",
            "Off",
            "—",
            t("Looks amazing but can take more than half your FPS. Only on a top RTX 50 card with FPS to spare.", "Se ve brutal pero se puede llevar más de la mitad de los FPS. Solo en una RTX 50 de las altas con FPS de sobra."),
          ]
        : null,
      ["Frame Generation", "Off", "—", t("Adds input lag.", "Añade input lag.")],
      nv ? ["NVIDIA Reflex", "On", "—"] : null,
    ].filter(Boolean);
    const graphics = [
      ["Overall Quality", "Custom", "—"],
      ["Texture Detail", tex, "—", t("Based on your card's " + v + " GB.", "Según los " + v + " GB de tu tarjeta.")],
      ["Shadow Detail", P(tr, "Medium", "Low", "Low", "Low"), "—", "", L(tr)],
      ["Anti-Aliasing", P(tr, "2X", "2X", "Off", "Off"), "—", "", L(tr)],
      ["Crowd Detail", "Low", "—", t("You don't play against the crowd.", "No juegas contra el público.")],
      ["Environment Detail", P(tr, "Medium", "Low", "Low", "Low"), "—", "", L(tr)],
      ["Reflections", P(tr, "Medium", "Off", "Off", "Off"), "—", "", L(tr)],
      ["Ambient Occlusion", P(tr, "Medium", "Off", "Off", "Off"), "—", "", L(tr)],
      ["Volumetric Lighting", "Off", "—"],
      ["Clothing Simulation", P(tr, "On", "Off", "Off", "Off"), "—", t("Worth testing early if you stutter.", "Vale la pena probarlo primero si tienes tirones."), L(tr)],
      ["Motion Blur", "Off", "—"],
    ];
    const A = [betaAlert("games.gg, Back2Gaming, PixelNitro"), tierAlert(tr)];
    return {
      stats: betaStats(tr, hasDLSS() ? "DLSS " + trV(P(tr, "Quality", "Quality", "Balanced", "Performance")) : tierName(tr)),
      alerts: A,
      rows: { display, graphics },
    };
  },
  foot() {
    return t(
      "Beta: menu names from current guides; some options can change with game updates.",
      "Beta: nombres de menús sacados de guías actuales; algunas opciones pueden cambiar con los updates del juego."
    );
  },
};
