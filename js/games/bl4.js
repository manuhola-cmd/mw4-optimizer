// Borderlands 4 (beta). Sources: 2K PC Optimization Guide, Dot Esports, Destructoid, Insider Gaming.
// UE5 and very heavy (2K: recommended specs = 1440p 60 FPS on Medium). Weight is a guess.
GAMES.bl4 = {
  name: "Borderlands 4 (Beta)",
  exe: "Borderlands 4",
  needs: [],
  weight: 0.55,
  ready: betaReady,
  missing: betaMissing,
  tabs() {
    return [
      ["basic", "Basic", "Basic"],
      ["scaling", "Resolution Scaling", "Escalado"],
      ["environment", "Environment", "Entorno"],
    ];
  },
  compute() {
    const tr = betaTier(this.weight),
      g = state.gpu || "",
      nv = g.startsWith("NVIDIA"),
      v = vramOf(),
      up = hasDLSS() ? "DLSS" : g.startsWith("Intel") ? "XeSS" : "FSR";
    const tex = v >= 12 ? "High" : v >= 8 ? "Medium" : "Low";
    const vs = tearFix();
    const basic = [
      ["Display Mode", state.dual ? "Windowed Fullscreen" : "Fullscreen", "—"],
      ["Resolution", t("Native", "Nativa"), "—"],
      ["Limit Frame Rate", "On", "—"],
      ["Custom FPS Limit", String(frameCap()), "—"],
      [
        "Vertical Sync",
        vs ? "On" : "Off",
        "—",
        vs ? t("No G-Sync/FreeSync on a slow monitor: this stops the tearing.", "Sin G-Sync/FreeSync en un monitor lento: esto quita el tearing.") : t("Adds input lag.", "Añade input lag."),
      ],
      nv ? ["NVIDIA Reflex", "On", "—"] : null,
      ["Field of View", "100", "—", t("Raise it if you like seeing more; it costs a little FPS.", "Súbelo si te gusta ver más; cuesta unos pocos FPS.")],
    ].filter(Boolean);
    const scaling = [
      ["Graphics Preset", "Custom", "—", t("Visuals → Advanced → General.", "Visuals → Advanced → General.")],
      ["Upscaling Method", up, "—"],
      ["Upscaling Quality", P(tr, "Quality", "Balanced", "Performance", "Performance"), "—", t("This game needs the upscaler on almost any PC.", "Este juego necesita el upscaler en casi cualquier PC."), L(tr)],
      ["Spatial Upscaling Quality", "Disabled", "—"],
      [
        "Frame Generation",
        P(tr, "Off", "Off", "Off", "On"),
        "—",
        t("Adds input lag. Only if you're far from 60 FPS.", "Añade input lag. Solo si estás muy lejos de 60 FPS."),
        L(tr),
      ],
    ];
    const environment = [
      ["HLOD Loading Range", P(tr, "High", "Medium", "Medium", "Low"), "—", "", L(tr)],
      ["Geometry Quality", P(tr, "High", "Medium", "Medium", "Low"), "—", "", L(tr)],
      ["Texture Quality", tex, "—", t("Based on your card's " + v + " GB.", "Según los " + v + " GB de tu tarjeta.")],
      ["Anisotropic Filtering Quality", "x8", "—", t("Almost free.", "Casi no cuesta.")],
      ["Foliage Density", P(tr, "Medium", "Medium", "Low", "Low"), "—", "", L(tr)],
      ["Volumetric Fog", "Low", "—", t("One of the heaviest settings.", "De los más pesados.")],
      ["Volumetric Cloud", "Low", "—"],
      ["Shadow Quality", P(tr, "Medium", "Low", "Low", "Low"), "—", "", L(tr)],
      ["Directional Shadow Quality", "Low", "—"],
      ["Volumetric Cloud Shadows", "Disabled", "—"],
      ["Lighting Quality", P(tr, "Medium", "Low", "Low", "Low"), "—", "", L(tr)],
      ["Reflections Quality", "Low", "—"],
      ["Shading Quality", P(tr, "Medium", "Low", "Low", "Low"), "—", "", L(tr)],
      ["Post-Process Quality", P(tr, "High", "Medium", "Medium", "Low"), "—", "", L(tr)],
      ["Motion Blur Amount", "0", "—"],
      ["Chromatic Aberration", "Off", "—"],
      ["Film Grain", "Off", "—"],
    ];
    const A = [betaAlert("2K, Dot Esports, Destructoid"), tierAlert(tr)];
    A.push([
      "info",
      t(
        "<b>Heads up:</b> every time you change graphics settings, the game rebuilds its shaders. Expect stutter for a minute after changing things.",
        "<b>Ojo:</b> cada vez que cambias settings de gráficos, el juego vuelve a compilar los shaders. Espera tirones por un minuto después de cambiar cosas."
      ),
    ]);
    return {
      stats: betaStats(tr, up + " " + trV(P(tr, "Quality", "Balanced", "Performance", "Performance"))),
      alerts: A,
      rows: { basic, scaling, environment },
    };
  },
  foot() {
    return t(
      "Beta: menu names from current guides; some options can change with game updates.",
      "Beta: nombres de menús sacados de guías actuales; algunas opciones pueden cambiar con los updates del juego."
    );
  },
};
