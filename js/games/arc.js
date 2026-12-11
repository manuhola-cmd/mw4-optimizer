// Arc Raiders (beta). Sources: ProSettings.net, Mein-MMO.
GAMES.arc = {
  name: "Arc Raiders (Beta)",
  exe: "Arc Raiders",
  needs: [],
  weight: 0.95,
  ready: betaReady,
  missing: betaMissing,
  tabs() {
    return [
      ["display", "Display", "Pantalla"],
      ["graphics", "Graphics", "Gráficos"],
      ["other", "Other", "Otros"],
    ];
  },
  compute() {
    const tr = betaTier(this.weight),
      g = state.gpu || "",
      nv = g.startsWith("NVIDIA"),
      v = vramOf();
    const tex = v >= 10 ? "High" : v >= 8 ? "Medium" : "Low";
    const display = [
      [
        "Window Mode",
        state.dual ? "Borderless" : "Fullscreen",
        "—",
        t("No latency difference between modes.", "No hay diferencia de latencia entre los modos."),
      ],
      ["Display Resolution", t("Native", "Nativa"), "—"],
      vsyncRow("Vsync", "—", t("Adds a lot of input lag.", "Añade mucho input lag.")),
      [nv ? "NVIDIA Reflex" : "AMD Anti-Lag", "On", "—"],
      ["Frame Rate Limit", String(frameCap()), "—"],
      [
        "Upscaled Resolution",
        "100%",
        "—",
        t(
          "Use the upscaler preset instead of lowering this.",
          "Usa el preset del upscaler en vez de bajar esto."
        ),
      ],
      [
        "Resolution Scaling Method",
        hasDLSS() ? "NVIDIA DLSS" : "AMD FSR 3",
        "—",
        hasDLSS() ? t("DLSS model: CNN (lighter).", "Modelo de DLSS: CNN (más liviano).") : "",
      ],
      [t("Upscaling quality", "Calidad del upscaler"), upPreset(tr), "—", "", L(tr)],
      ["Frame Generation", "Off", "—", t("Adds input lag.", "Añade input lag.")],
      ["Motion Blur", "Off", "—", t("Blur can hide enemies.", "El blur puede esconder enemigos.")],
      [
        "Field Of View",
        "80",
        "—",
        t(
          "What current guides recommend; raise it if you like a wider view.",
          "Lo que recomiendan las guías; súbelo si te gusta ver más a los lados."
        ),
      ],
    ];
    const graphics = [
      ["Overall Quality", "Custom", "—"],
      [
        "NVIDIA RTX Global Illumination",
        P(tr, "Dynamic (Medium)", "Static", "Static", "Static"),
        "—",
        t("Dynamic is ray tracing: big FPS cost.", "Dynamic es ray tracing: cuesta muchos FPS."),
        L(tr),
      ],
      [
        "View Distance",
        "High",
        "—",
        t(
          "Low to High barely changes FPS; Epic costs a little.",
          "De Low a High casi no cambia los FPS; Epic cuesta un poco."
        ),
      ],
      [
        "Anti-Aliasing",
        P(tr, "High", "Medium", "Medium", "Low"),
        "—",
        t("One of the biggest costs.", "De los que más cuestan."),
        L(tr),
      ],
      [
        "Shadows",
        P(tr, "High", "Medium", "Low", "Low"),
        "—",
        t(
          "One of the biggest costs; no gameplay advantage.",
          "De los que más cuestan; no da ventaja jugando."
        ),
        L(tr),
      ],
      [
        "Post Processing",
        P(tr, "Medium", "Medium", "Low", "Low"),
        "—",
        t("Low helps you spot enemies.", "En Low ves más fácil a los enemigos."),
        L(tr),
      ],
      [
        "Textures",
        tex,
        "—",
        t(
          "Based on your card's " + v + " GB; little FPS cost.",
          "Según los " + v + " GB de tu tarjeta; cuesta pocos FPS."
        ),
      ],
      [
        "Effects",
        P(tr, "High", "Medium", "Medium", "Low"),
        "—",
        t("Higher settings cost a lot.", "Los niveles altos cuestan mucho."),
        L(tr),
      ],
      ["Reflections", P(tr, "High", "High", "Medium", "Low"), "—", "", L(tr)],
      [
        "Foliage",
        "Low",
        "—",
        t(
          "Same FPS, but bushes look thinner to you than to others: you see who's hiding.",
          "Mismos FPS, pero los arbustos se ven más finos para ti: ves quién se esconde."
        ),
      ],
      ["Global Illumination Resolution", P(tr, "High", "Medium", "Medium", "Low"), "—", "", L(tr)],
    ];
    const other = [
      [
        "In-Game Performance Overlay",
        "Simple",
        "—",
        t(
          "Shows your FPS so you can send us real numbers.",
          "Te enseña los FPS para que nos mandes números reales."
        ),
      ],
      ["Mouse Smoothing", "Off", "—", t("Only with mouse.", "Solo con mouse.")],
      [
        "Invert Flash Color",
        "On",
        "—",
        t(
          "Flashes turn the screen dark instead of white (Accessibility).",
          "Los flashes ponen la pantalla oscura en vez de blanca (Accesibilidad)."
        ),
      ],
    ];
    const A = [betaAlert("ProSettings.net, Mein-MMO"), tierAlert(tr)];
    A.push([
      "info",
      t(
        "<b>Still short?</b> Lower in this order: upscaler preset one step, Shadows → Low, Anti-Aliasing → Low, Effects → Low, Post Processing → Low.",
        "<b>¿Todavía no llegas?</b> Baja en este orden: el preset del upscaler un paso, Shadows → Low, Anti-Aliasing → Low, Effects → Low, Post Processing → Low."
      ),
    ]);
    return {
      stats: betaStats(tr, (hasDLSS() ? "NVIDIA DLSS" : "AMD FSR 3") + " " + trV(upPreset(tr))),
      alerts: A,
      rows: { display, graphics, other },
    };
  },
  foot() {
    return t(
      "Beta: menu names from current guides; some options can change with game updates.",
      "Beta: nombres de menús sacados de guías actuales; algunas opciones pueden cambiar con los updates del juego."
    );
  },
};
