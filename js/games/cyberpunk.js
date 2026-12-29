// Cyberpunk 2077 (beta). Sources: PC Gamer, Hardware Unboxed (via 80.lv), Dot Esports, VideoGamer, Digital Foundry (via TheGamer).
// Biggest costs: ray/path tracing, Screen Space Reflections, Volumetric Fog/Cloud, Cascaded Shadows. Weight is a guess.
GAMES.cyberpunk = {
  name: "Cyberpunk 2077 (Beta)",
  exe: "Cyberpunk2077",
  needs: [],
  weight: 1.6,
  ready: betaReady,
  missing: betaMissing,
  tabs() {
    return [
      ["video", "Video", "Video"],
      ["basic", "Graphics → Basic", "Gráficos → Basic"],
      ["advanced", "Graphics → Advanced", "Gráficos → Advanced"],
    ];
  },
  compute() {
    const tr = betaTier(this.weight),
      g = state.gpu || "",
      nv = g.startsWith("NVIDIA"),
      v = vramOf();
    const up = hasDLSS() ? "DLSS Super Resolution" : g.startsWith("Intel") ? "Intel XeSS" : "AMD FSR";
    const upq = P(tr, "Quality", "Quality", "Balanced", "Performance");
    const tex = v >= 10 ? "High" : v >= 8 ? "Medium" : "Low";
    const vs = tearFix();
    const video = [
      ["Window Mode", state.dual ? "Windowed Borderless" : "Fullscreen", "—"],
      ["Resolution", t("Native", "Nativa"), "—"],
      [
        "VSync",
        vs ? "On" : "Off",
        "—",
        vs ? t("No G-Sync/FreeSync on a slow monitor: this stops the tearing.", "Sin G-Sync/FreeSync en un monitor lento: esto quita el tearing.") : t("Adds input lag.", "Añade input lag."),
      ],
      ["Maximum FPS", "On · " + frameCap(), "—"],
    ];
    const basic = [
      ["Quick Preset", "Custom", "—"],
      ["Texture Quality", tex, "—", t("Based on your card's " + v + " GB. Needs a restart.", "Según los " + v + " GB de tu tarjeta. Pide reiniciar el juego.")],
      ["Ray Tracing", "Off", "—", t("Ray traced lighting can cost almost half your FPS. Path Tracing is only for top cards.", "La iluminación con ray tracing se puede llevar casi la mitad de los FPS. Path Tracing es solo para tarjetas top.")],
      ["Resolution Scaling", up, "—"],
      [up.replace("AMD ", "").replace("Intel ", "") + " quality", upq, "—", "", L(tr)],
      hasDLSS() ? ["DLSS Frame Generation", "Off", "—", t("Adds input lag. Only if you're under 60 FPS and want it smoother.", "Añade input lag. Solo si estás por debajo de 60 FPS y lo quieres más suave.")] : null,
      nv ? ["NVIDIA Reflex Low Latency", "On", "—"] : null,
    ].filter(Boolean);
    const advanced = [
      ["Film Grain", "Off", "—"],
      ["Chromatic Aberration", "Off", "—"],
      ["Depth of Field", t("Your choice", "Como quieras"), "—"],
      ["Motion Blur", "Off", "—"],
      ["Contact Shadows", P(tr, "On", "On", "Off", "Off"), "—", "", L(tr)],
      ["Local Shadow Quality", P(tr, "High", "Medium", "Medium", "Low"), "—", "", L(tr)],
      ["Cascaded Shadows Range", P(tr, "High", "Medium", "Medium", "Low"), "—", "", L(tr)],
      ["Cascaded Shadows Resolution", P(tr, "High", "Medium", "Medium", "Low"), "—", "", L(tr)],
      ["Distant Shadows Resolution", P(tr, "High", "Medium", "Medium", "Low"), "—", "", L(tr)],
      [
        "Volumetric Fog Resolution",
        P(tr, "Medium", "Medium", "Low", "Low"),
        "—",
        t("One of the heaviest settings, and you barely see the difference.", "De los más pesados, y casi no se nota la diferencia."),
        L(tr),
      ],
      ["Volumetric Cloud Quality", P(tr, "Medium", "Medium", "Low", "Off"), "—", "", L(tr)],
      ["Max Dynamic Decals", P(tr, "High", "Medium", "Medium", "Low"), "—", "", L(tr)],
      [
        "Screen Space Reflections Quality",
        P(tr, "Low", "Low", "Off", "Off"),
        "—",
        t("The biggest FPS cost without ray tracing. Even on strong PCs, Low is the sweet spot.", "Lo que más FPS cuesta sin ray tracing. Hasta en PCs fuertes, Low es lo ideal."),
        L(tr),
      ],
      ["Ambient Occlusion", P(tr, "Low", "Low", "Low", "Off"), "—", "", L(tr)],
      ["Color Precision", "Medium", "—"],
      ["Mirror Quality", P(tr, "Medium", "Medium", "Low", "Low"), "—", "", L(tr)],
      ["Level of Detail (LOD)", P(tr, "High", "Medium", "Medium", "Medium"), "—", "", L(tr)],
      ["Crowd Density", P(tr, "High", "Medium", "Low", "Low"), "—", t("In the Gameplay tab. Helps the CPU in busy streets.", "En la pestaña Gameplay. Ayuda al CPU en las calles llenas."), L(tr)],
    ];
    const A = [betaAlert("PC Gamer, Hardware Unboxed, Digital Foundry"), tierAlert(tr)];
    A.push([
      "info",
      t(
        "<b>Still short?</b> Lower in this order: Screen Space Reflections → Off, Volumetric Fog and Cloud → Low, the upscaler one step, Cascaded Shadows Resolution → Low.",
        "<b>¿Todavía no llegas?</b> Baja en este orden: Screen Space Reflections → Off, Volumetric Fog y Cloud → Low, el upscaler un paso, Cascaded Shadows Resolution → Low."
      ),
    ]);
    return {
      stats: betaStats(tr, up.replace(" Super Resolution", "") + " " + trV(upq)),
      alerts: A,
      rows: { video, basic, advanced },
    };
  },
  foot() {
    return t(
      "Beta: menu names from current guides; some options can change with game updates.",
      "Beta: nombres de menús sacados de guías actuales; algunas opciones pueden cambiar con los updates del juego."
    );
  },
};
