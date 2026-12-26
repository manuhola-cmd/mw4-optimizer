// F1 25 (beta), including the 2026 Season Pack. Sources: Notebookcheck, Overclock3D, PCGamesN, Sportskeeda.
// Notebookcheck: the High preset (no ray tracing) runs on an RTX 2060 Super at 1080p; Ultra High turns ray tracing on
// and needs an RTX 5060 for 60+ FPS. Overclock3D: on High every GPU tested averaged 60+.
// A bit heavier than Forza on Medium, so weight 1.4. Retune with real results.
// Real run (Paul, FB, Dec 2026): 7800X3D + 5060 Ti 16GB, 4K 144 Hz TV, Max FPS tier, DLSS Ultra Performance:
// 118 FPS dry, 94-97 in the rain at Austria (GPU 98-99%). Was 75-85 before. Tier was right; Frame Gen covers the rain.
GAMES.f1 = {
  name: "F1 25 (Beta)",
  exe: "F1 25",
  needs: [],
  weight: 1.4,
  ready: betaReady,
  missing: betaMissing,
  tabs() {
    return [
      ["video", "Video Mode", "Video Mode"],
      ["graphics", "Advanced Setup", "Advanced Setup"],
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
      v = vramOf(),
      fg = /RTX (40|50)/.test(g);
    const tex = v >= 12 ? "Ultra High" : v >= 8 ? "High" : "Medium";
    const up = hasDLSS() ? "NVIDIA DLSS" : g.startsWith("Intel") ? "Intel XeSS" : "AMD FSR";
    const video = [
      ["Display Mode", "Fullscreen", "—"],
      ["Resolution", t("Native", "Nativa"), "—"],
      vsyncRow("Vertical Sync", "—", t("Adds input lag.", "Añade input lag.")),
      [
        "Frame Rate Limit",
        "On",
        "—",
        t("Set Maximum FPS to " + frameCap() + ".", "Pon Maximum FPS en " + frameCap() + "."),
      ],
      ["Anisotropic Filtering", "16x", "—", t("Costs almost nothing.", "No cuesta casi nada.")],
      [
        "Anti-Aliasing",
        up,
        "—",
        t("Upscaling: more FPS with almost the same image.", "Upscaling: más FPS casi con la misma imagen."),
      ],
      [t(up + " mode", "Modo de " + up), upPreset(tr), "—", "", L(tr)],
      ...(fg
        ? tr === "max"
          ? [
              [
                "Frame Generation",
                "On",
                "—",
                t(
                  "Your card is at its limit here, so this is what gets you to " + frameCap() + " even in the rain. It adds a little input lag, which you barely feel in a racing game.",
                  "Tu tarjeta está al límite aquí, así que esto es lo que te lleva a " + frameCap() + " hasta con lluvia. Añade un poquito de input lag, que en un juego de carreras casi no se siente."
                ),
              ],
              ...(/RTX 50/.test(g)
                ? [["DLSS Multi Frame Generation", "2x", "—", t("2x is enough to reach the cap.", "Con 2x sobra para llegar al tope.")]]
                : []),
            ]
          : [
              [
                "Frame Generation",
                "Off",
                "—",
                t(
                  "You don't need it: your card reaches the target without it.",
                  "No te hace falta: tu tarjeta llega a la meta sin eso."
                ),
              ],
            ]
        : []),
      ["Dynamic Resolution", "Off", "—", t("Makes the image go blurry and sharp.", "Hace que la imagen se ponga borrosa y nítida.")],
      [
        "Motion Blur Strength",
        "0",
        "—",
        t("Personal taste; a little gives more sense of speed.", "Es de gusto; un poco da más sensación de velocidad."),
      ],
    ];
    const graphics = [
      [
        "Detail Preset",
        "Custom",
        "—",
        t(
          "Don't use Ultra High: it turns on all the ray tracing.",
          "No uses Ultra High: ese prende todo el ray tracing."
        ),
      ],
      [
        "Path Tracing",
        "Off",
        "—",
        t("Kills FPS even on an RTX 5080.", "Mata los FPS hasta en una RTX 5080."),
      ],
      ["Ray Traced Shadows", "Off", "—"],
      ["Ray Traced Reflections", "Off", "—"],
      ["Ray Traced Ambient Occlusion", "Off", "—"],
      [
        "Ray Traced Transparent Reflections",
        "Off",
        "—",
        t("All ray tracing off: it's the biggest FPS cost in this game.", "Todo el ray tracing apagado: es lo que más FPS cuesta en este juego."),
      ],
      ["Lighting Quality", P(tr, "High", "High", "Medium", "Low"), "—", "", L(tr)],
      ["Post Process", P(tr, "High", "Medium", "Medium", "Low"), "—", "", L(tr)],
      ["Shadows", P(tr, "High", "High", "Medium", "Low"), "—", t("Costs a lot.", "Cuesta bastante."), L(tr)],
      ["Particles", P(tr, "High", "Medium", "Medium", "Low"), "—", "", L(tr)],
      ["Crowd", P(tr, "High", "Medium", "Low", "Low"), "—", t("You don't look at the stands while racing.", "Mientras corres no miras las gradas."), L(tr)],
      ["Mirrors", P(tr, "High", "Medium", "Medium", "Medium"), "—", t("Don't go lower: you need to see who's behind.", "No lo bajes más: necesitas ver quién viene atrás."), L(tr)],
      ["Car and Helmet Reflections", P(tr, "High", "Medium", "Low", "Low"), "—", "", L(tr)],
      ["Weather Effects", P(tr, "High", "Medium", "Medium", "Low"), "—", t("Rain is the heaviest part of the game.", "La lluvia es lo más pesado del juego."), L(tr)],
      ["Ground Cover", P(tr, "High", "Medium", "Low", "Low"), "—", "", L(tr)],
      ["Trees", P(tr, "High", "Medium", "Medium", "Low"), "—", "", L(tr)],
      ["Skidmarks", P(tr, "High", "Medium", "Medium", "Low"), "—", "", L(tr)],
      ["Skidmarks Blending", P(tr, "On", "On", "Off", "Off"), "—", "", L(tr)],
      ["Screen Space Reflections", P(tr, "High", "Medium", "Low", "Low"), "—", "", L(tr)],
      [
        "Texture Streaming",
        tex,
        "—",
        t("Based on your card's " + v + " GB of VRAM.", "Según los " + v + " GB de VRAM de tu tarjeta."),
      ],
      ["Variable Rate Shading", tr === "high" ? "Off" : "On", "—", t("More FPS for a small hit to image quality.", "Más FPS a cambio de un poquito de calidad."), L(tr)],
      ["High Quality Hair", tr === "high" ? "On" : "Off", "—", "", L(tr)],
      ...(nv ? [["NVIDIA Reflex", "On", "—", t("Less input lag.", "Menos input lag.")]] : []),
    ];
    const A = [
      betaAlert(t("Notebookcheck, Overclock3D, PCGamesN", "Notebookcheck, Overclock3D, PCGamesN")),
      tierAlert(tr),
    ];
    if (v <= 8)
      A.push([
        "warn",
        t(
          "<b>Your card has " + v + " GB of VRAM.</b> Play at 1080p and keep ray tracing off. If the game stutters, lower Texture Streaming to Medium.",
          "<b>Tu tarjeta tiene " + v + " GB de VRAM.</b> Juega en 1080p y deja el ray tracing apagado. Si el juego da tirones, baja Texture Streaming a Medium."
        ),
      ]);
    A.push([
      "info",
      t(
        "<b>Measure with the game's benchmark</b> (in the graphics menu). Use a wet track like Singapore: rain is the hardest case.",
        "<b>Mide con el benchmark del juego</b> (está en el menú de gráficos). Usa una pista con lluvia como Singapur: la lluvia es lo más pesado."
      ),
    ]);
    A.push([
      "info",
      t(
        "<b>Still short?</b> Lower in this order: upscaler mode one step, Shadows, Weather Effects, Lighting Quality, Screen Space Reflections.",
        "<b>¿Todavía no llegas?</b> Baja en este orden: el modo del upscaler un paso, Shadows, Weather Effects, Lighting Quality, Screen Space Reflections."
      ),
    ]);
    const stats = betaStats(tr, up + " " + trV(upPreset(tr)));
    if (hz0 > 120)
      stats.capSub = t(
        "Racing: 120 is plenty, even on your " + hz0 + " Hz",
        "Carreras: con 120 sobra, aunque tengas " + hz0 + " Hz"
      );
    return { stats, alerts: A, rows: { video, graphics } };
  },
  foot() {
    return t(
      "Beta: menu names from current guides; some options can change with game updates.",
      "Beta: nombres de menús sacados de guías actuales; algunas opciones pueden cambiar con los updates del juego."
    );
  },
};
