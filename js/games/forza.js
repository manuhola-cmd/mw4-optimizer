// Forza Horizon 6 (beta). Sources: Wccftech, PC Gamer, Notebookcheck.
// Notebookcheck: RTX 3060 Ti ~95 FPS at 1080p Medium, no ray tracing -> lighter than COD.
// Real run (FB, Dec 2026): RTX 5080 + 9800X3D, 3440x1440, Extreme, DLAA, RT off -> 104 FPS stock, 117 OC.
// With DLSS Quality that PC clears the 120 goal on the High tier, so weight 1.6 puts it there.
GAMES.forza = {
  name: "Forza Horizon 6 (Beta)",
  exe: "Forza Horizon 6",
  needs: [],
  weight: 1.6,
  ready: betaReady,
  missing: betaMissing,
  tabs() {
    return [
      ["video", "Video", "Video"],
      ["graphics", "Graphics", "Gráficos"],
    ];
  },
  // Racing doesn't need more than 120 FPS: aim there even on a 144/240 Hz monitor
  compute() {
    const hz0 = state.hz;
    state.hz = Math.min(hz0 || 60, 120);
    try {
      return this.build(hz0);
    } finally {
      state.hz = hz0;
    }
  },
  build(hz0) {
    const tr = betaTier(this.weight),
      g = state.gpu || "",
      nv = g.startsWith("NVIDIA"),
      amd = g.startsWith("AMD"),
      v = vramOf(),
      fg = /RTX (40|50)/.test(g);
    const tex = v >= 16 ? "Extreme" : v >= 12 ? "Ultra" : v >= 10 ? "High" : v >= 8 ? "Medium" : "Low";
    const up = hasDLSS() ? "NVIDIA DLSS" : amd ? "AMD FSR 3.1.5" : g.startsWith("Intel") ? "Intel XeSS-SR" : "AMD FSR 3.1.5";
    const video = [
      ["Resolution", t("Native", "Nativa"), "—"],
      ["Full Screen", "On", "—"],
      vsyncRow("Vertical Synchronization", "—", t("Adds input lag.", "Añade input lag.")),
      [
        "Frame Rate",
        "Unlocked (variable)",
        "—",
        state.vrr
          ? t(
              "With G-Sync/FreeSync, cap it at " + frameCap() + " FPS in your graphics driver (Max Frame Rate).",
              "Con G-Sync/FreeSync, ponle el límite de " + frameCap() + " FPS en el driver de la tarjeta (Max Frame Rate)."
            )
          : "",
      ],
      [
        up,
        "On",
        "—",
        hasDLSS()
          ? t("Upscaling: more FPS with almost the same image.", "Upscaling: más FPS casi con la misma imagen.")
          : amd && /RX 9/.test(g)
            ? t("Your card can also use FSR 4, which looks better.", "Tu tarjeta también puede usar FSR 4, que se ve mejor.")
            : "",
      ],
      [t(up + " mode", "Modo de " + up), upPreset(tr), "—", "", L(tr)],
      ...(nv ? [["NVIDIA Reflex Low Latency", "On", "—"]] : []),
      ...(fg
        ? [
            [
              "Frame Generation",
              "Off",
              "—",
              t(
                "Only worth it if you're already at 60+ FPS without it.",
                "Solo vale la pena si ya estás en 60+ FPS sin eso."
              ),
            ],
          ]
        : []),
      [
        "Motion Blur",
        "Off",
        "—",
        t("Personal taste; Short looks more like speed.", "Es de gusto; Short da más sensación de velocidad."),
      ],
      [
        "Show FPS",
        "On",
        "—",
        t("So you can send me your real FPS.", "Pa que me mandes tus FPS reales."),
      ],
    ];
    const graphics = [
      ["Preset", "Custom", "—"],
      [
        "Raytraced Reflections Quality",
        "Off",
        "—",
        t("Ray tracing is the biggest FPS cost in this game.", "El ray tracing es lo que más FPS cuesta en este juego."),
      ],
      [
        "Raytraced GI Quality",
        "Off",
        "—",
        t("Ray tracing again. Off also saves VRAM.", "Ray tracing también. Apagado ahorra VRAM."),
      ],
      [
        "Environment Texture Quality",
        tex,
        "—",
        t(
          "Based on your card's " + v + " GB. If the game warns about VRAM, lower this first.",
          "Según los " + v + " GB de tu tarjeta. Si el juego te avisa de la VRAM, baja esto primero."
        ),
      ],
      [
        "Environment Geometry Quality",
        v >= 16 ? "Extreme" : v > 8 ? "Ultra" : "High",
        "—",
        v > 8 ? "" : t("High for 6–8 GB cards.", "High pa tarjetas de 6–8 GB."),
      ],
      ["Car Level of Detail", P(tr, "Extreme", "High", "High", "High"), "—"],
      ["Car Reflection Quality", P(tr, "Extreme", "High", "Medium", "Medium"), "—", "", L(tr)],
      ["Screen Space Reflections Quality", P(tr, "Extreme", "Medium", "Low", "Low"), "—", "", L(tr)],
      ["Shadow Quality", P(tr, "Extreme", "High", "Medium", "Low"), "—", t("Costs a lot.", "Cuesta bastante."), L(tr)],
      ["Night Shadows", P(tr, "Extreme", "High", "Medium", "Low"), "—", "", L(tr)],
      ["Screen Space GI Quality", P(tr, "Ultra", "Medium", "Low", "Low"), "—", "", L(tr)],
      [
        "Volumetric Fog Quality",
        P(tr, "Extreme", "Medium", "Low", "Low"),
        "—",
        t("Costs a lot.", "Cuesta bastante."),
        L(tr),
      ],
      [
        "Shader Quality",
        P(tr, "Extreme", "High", "High", "High"),
        "—",
        t("Lowering it gives little back.", "Bajarlo te da poco."),
      ],
      [
        "Deformable Terrain Quality",
        P(tr, "Extreme", "High", "High", "High"),
        "—",
        t("Small cost.", "Cuesta poco."),
      ],
      ["Particle Effects Quality", P(tr, "Ultra", "High", "High", "High"), "—", t("Small cost.", "Cuesta poco.")],
      ["Lens Effects", P(tr, "Ultra", "Medium", "Low", "Low"), "—", "", L(tr)],
    ];
    const A = [betaAlert(t("Wccftech, PC Gamer, Notebookcheck, a real RTX 5080 run", "Wccftech, PC Gamer, Notebookcheck, una prueba real con una RTX 5080")), tierAlert(tr)];
    if (v <= 8)
      A.push([
        "warn",
        t(
          "<b>Your card has " +
            v +
            " GB of VRAM.</b> In this game that's the usual problem: if VRAM fills up, FPS drops hard even on Low. Keep ray tracing off and textures where they are here.",
          "<b>Tu tarjeta tiene " +
            v +
            " GB de VRAM.</b> En este juego ese es el problema más común: si la VRAM se llena, los FPS se caen aunque esté en Low. Deja el ray tracing apagado y las texturas como dice aquí."
        ),
      ]);
    if (isDualCcdX3D())
      A.push([
        "warn",
        t(
          "<b>Your CPU:</b> at launch the game spread its work badly on dual-CCD X3D chips. Keep the AMD chipset driver and Xbox Game Bar up to date.",
          "<b>Tu CPU:</b> al salir, el juego repartía mal el trabajo en los X3D de dos CCD. Mantén al día el driver de chipset de AMD y el Xbox Game Bar."
        ),
      ]);
    A.push([
      "info",
      t(
        "<b>First 30 minutes can stutter</b> while the game builds its shaders. That's normal; judge FPS after that. Racing doesn't need super high FPS: if it looks bad, try Visuals above.",
        "<b>Los primeros 30 minutos pueden dar tirones</b> mientras el juego arma los shaders. Es normal; mide los FPS después. En carreras no necesitas FPS altísimos: si se ve feo, prueba Gráficos arriba."
      ),
    ]);
    A.push([
      "info",
      t(
        "<b>Still short?</b> Lower in this order: upscaler mode one step, Shadow Quality, Volumetric Fog Quality, Screen Space Reflections Quality, Environment Texture Quality.",
        "<b>¿Todavía no llegas?</b> Baja en este orden: el modo del upscaler un paso, Shadow Quality, Volumetric Fog Quality, Screen Space Reflections Quality, Environment Texture Quality."
      ),
    ]);
    const stats = betaStats(tr, up + " " + trV(upPreset(tr)));
    if (hz0 > 120)
      stats.capSub = t(
        "Racing: 120 is plenty, even on your " + hz0 + " Hz",
        "Carreras: con 120 sobra, aunque tengas " + hz0 + " Hz"
      );
    return {
      stats,
      alerts: A,
      rows: { video, graphics },
    };
  },
  foot() {
    return t(
      "Beta: menu names from current guides; some options can change with game updates.",
      "Beta: nombres de menús sacados de guías actuales; algunas opciones pueden cambiar con los updates del juego."
    );
  },
};
