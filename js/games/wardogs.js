// WARDOGS (beta, Early Access). Sources: games.gg, WardogsXP, Hone, allthings.how, Skycoach.
// UE5, 100 players: heavy on the GPU. Weight is a guess until real results come in.
GAMES.wardogs = {
  name: "WARDOGS (Beta)",
  exe: "WARDOGS",
  needs: [],
  weight: 0.75,
  ready: betaReady,
  missing: betaMissing,
  tabs() {
    return [
      ["display", "Display", "Pantalla"],
      ["graphics", "Graphics", "Gráficos"],
      ["effects", "Effects", "Efectos"],
    ];
  },
  compute() {
    const tr = betaTier(this.weight),
      g = state.gpu || "",
      nv = g.startsWith("NVIDIA"),
      v = vramOf(),
      up = upscaler();
    const tex = v >= 10 ? "High" : v >= 8 ? "Medium" : "Low";
    const vs = tearFix();
    const display = [
      [
        "Display Mode",
        state.dual ? "Windowed Fullscreen" : "Fullscreen",
        "—",
        t("Guides don't agree on which is faster; use whichever runs smooth.", "Las guías no se ponen de acuerdo en cuál es más rápido; usa el que corra suave."),
      ],
      ["Resolution", t("Native", "Nativa"), "—"],
      ["Resolution Quality", "100%", "—", t("The upscaler preset handles this.", "El preset del upscaler se encarga de esto.")],
      [
        "VSync",
        vs ? "Enabled" : "Disabled",
        "—",
        vs
          ? t("No G-Sync/FreeSync on a slow monitor: this stops the tearing.", "Sin G-Sync/FreeSync en un monitor lento: esto quita el tearing.")
          : t("Adds input lag.", "Añade input lag."),
      ],
      ["Frame Limit", String(frameCap()), "—", t("Use only one FPS limiter.", "Usa un solo limitador de FPS.")],
      nv
        ? ["NVIDIA Reflex", "Enabled", "—", t("Enabled, not Boost.", "Enabled, no Boost.")]
        : null,
      ["Main Menu FPS Limit", "60", "—", t("Keeps the menus from heating up your card.", "Evita que los menús calienten la tarjeta.")],
      ["Upscaling", up, "—"],
      [t("Upscaling quality", "Calidad del upscaler"), upPreset(tr), "—", "", L(tr)],
      [
        "Picture-in-Picture Scope",
        "Disabled",
        "—",
        t(
          "The game draws the scene a second time inside the scope: one of the biggest FPS costs.",
          "El juego dibuja la escena otra vez dentro de la mira: de lo que más FPS cuesta."
        ),
      ],
    ].filter(Boolean);
    const graphics = [
      ["Quality Preset", "Custom", "—"],
      ["Mesh Detail", P(tr, "High", "High", "Medium", "Medium"), "—", t("Helps you read cover at range.", "Te ayuda a ver las coberturas de lejos."), L(tr)],
      ["View Distance", P(tr, "High", "High", "Medium", "Medium"), "—", t("High helps spot people far away.", "En High ves la gente de lejos."), L(tr)],
      ["Shading", P(tr, "Medium", "Medium", "Low", "Low"), "—", "", L(tr)],
      [
        "Global Illumination",
        "Disabled",
        "—",
        t("Biggest single FPS gain, especially in big fights.", "Lo que más FPS da, sobre todo en peleas grandes."),
      ],
      ["Shadows", P(tr, "Medium", "Low", "Low", "Low"), "—", t("Low also makes dark areas clearer.", "En Low también se ven mejor las áreas oscuras."), L(tr)],
      ["Reflections", P(tr, "Low", "Low", "Low", "Potato"), "—", t("Costs a lot, gives nothing.", "Cuesta mucho y no da nada."), L(tr)],
      ["Textures", tex, "—", t("Based on your card's " + v + " GB.", "Según los " + v + " GB de tu tarjeta.")],
      ["Texture Filtering", "Medium", "—"],
    ];
    const effects = [
      ["Effects", P(tr, "Medium", "Medium", "Low", "Low"), "—", "", L(tr)],
      ["Particle Spawn Rate", "Low", "—", t("Low, not Potato: Potato can hide smoke and fire cues.", "Low, no Potato: Potato puede esconder el humo y el fuego.")],
      ["Post-Processing", "Low", "—"],
      ["Motion Blur", "Disabled", "—"],
      ["Depth of Field", "Disabled", "—"],
      ["Lens Flare", "Disabled", "—"],
      ["Bloom", "Disabled", "—"],
    ];
    const A = [betaAlert("games.gg, WardogsXP, Hone"), tierAlert(tr)];
    A.push([
      "info",
      t(
        "<b>Still short?</b> Lower in this order: upscaler preset one step, Shading → Low, Effects → Low, Mesh Detail → Medium, View Distance → Medium.",
        "<b>¿Todavía no llegas?</b> Baja en este orden: el preset del upscaler un paso, Shading → Low, Effects → Low, Mesh Detail → Medium, View Distance → Medium."
      ),
    ]);
    return {
      stats: betaStats(tr, up + " " + trV(upPreset(tr))),
      alerts: A,
      rows: { display, graphics, effects },
    };
  },
  foot() {
    return t(
      "Beta: WARDOGS is in Early Access, so menu names can change with updates.",
      "Beta: WARDOGS está en Early Access, así que los nombres de los menús pueden cambiar con los updates."
    );
  },
};
