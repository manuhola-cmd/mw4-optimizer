// Fortnite (beta). Sources: Epic support, The Escapist, VideoGamer, esports.net.
// DX11 is gone, so it's DirectX 12 or Performance mode.
GAMES.fortnite = {
  name: "Fortnite (Beta)",
  exe: "Fortnite",
  needs: [],
  // Sofrito real test (Dec 27): 5060 Ti 16GB + 7800X3D, 1080p 144 Hz, Competitive tier, DLSS Balanced:
  // 136-138 FPS (Reflex cap) in a 96-player lobby, GPU only 1.8 ms of a 7.2 ms frame, CPU (Game) 6.6 ms.
  // The GPU was barely working, so 1.3 was too careful. 1.7 moves that PC to Balanced (DLSS Quality).
  weight: 1.7,
  ready: betaReady,
  missing: betaMissing,
  tabs() {
    return [
      ["display", "Display", "Pantalla"],
      ["graphics", "Graphics", "Gráficos"],
    ];
  },
  perfMode(tr) {
    return tr === "max" || (state.hz || 60) >= 240;
  },
  compute() {
    const tr = betaTier(this.weight),
      nv = (state.gpu || "").startsWith("NVIDIA"),
      v = vramOf(),
      perf = this.perfMode(tr);
    const display = [
      ["Window Mode", state.dual ? "Windowed Fullscreen" : "Fullscreen", "—"],
      ["Resolution", t("Native", "Nativa"), "—"],
      ["Frame Rate Limit", String(frameCap()), "—"],
      [
        "Rendering Mode",
        perf ? "Performance" : "DirectX 12",
        "—",
        perf
          ? t(
              "The most FPS and less CPU load; it simplifies the visuals. Restart the game after changing it.",
              "Los más FPS y menos carga al CPU; simplifica los gráficos. Reinicia el juego después de cambiarlo."
            )
          : t(
              "Needed for DLSS and the modern options. Restart the game after changing it.",
              "Hace falta para DLSS y las opciones modernas. Reinicia el juego después de cambiarlo."
            ),
        perf ? "fps" : "",
      ],
      vsyncRow("VSync", "—"),
      ...(nv ? [["NVIDIA Reflex Low Latency", "On + Boost", "—"]] : []),
      ["Motion Blur", "Off", "—"],
      ["Show FPS", "On", "—"],
    ];
    let graphics;
    if (perf)
      graphics = [
        ["#Performance mode"],
        [
          "3D Resolution",
          "100%",
          "—",
          t("Only go down (70–80%) on a very weak PC.", "Solo bájalo (70–80%) en una PC muy débil."),
        ],
        [
          "View Distance",
          t("Medium or higher", "Medium o más"),
          "—",
          t("So you see players far away.", "Para ver jugadores de lejos."),
        ],
        ["Textures", v >= 8 ? "High" : "Medium", "—"],
        ["Effects", "Low", "—"],
      ];
    else
      graphics = [
        ["Quality Presets", "Custom", "—"],
        ["Anti-Aliasing & Super Resolution", hasDLSS() ? "NVIDIA DLSS" : "TSR", "—"],
        [hasDLSS() ? "NVIDIA DLSS" : "Temporal Super Resolution", upPreset(tr), "—", "", L(tr)],
        hasDLSS()
          ? [
              "Dynamic 3D Resolution",
              "Off",
              "—",
              t(
                "3D Resolution shows up greyed out with DLSS; DLSS controls it.",
                "3D Resolution sale gris con DLSS; DLSS lo controla."
              ),
            ]
          : ["3D Resolution", "100%", "—"],
        [
          "Nanite Virtualized Geometry",
          P(tr, "On", "Off", "Off", "Off"),
          "—",
          t("Heavy; off for FPS.", "Pesado; apágalo para FPS."),
          L(tr),
        ],
        ["Shadows", P(tr, "Medium", "Off", "Off", "Off"), "—", "", L(tr)],
        [
          "Global Illumination",
          P(tr, "Lumen High", "Off", "Off", "Off"),
          "—",
          t("Lumen looks great and costs a lot.", "Lumen se ve brutal y cuesta mucho."),
          L(tr),
        ],
        ["Reflections", P(tr, "Lumen High", "Off", "Off", "Off"), "—", "", L(tr)],
        [
          "View Distance",
          P(tr, "Epic", "Epic", "Far", "Medium"),
          "—",
          t("Helps you see players far away.", "Te ayuda a ver jugadores de lejos."),
          L(tr),
        ],
        [
          "Textures",
          v >= 8 ? "High" : "Medium",
          "—",
          t("Little FPS cost if it fits your VRAM.", "Cuesta pocos FPS si cabe en la memoria."),
        ],
        ["Effects", P(tr, "Medium", "Low", "Low", "Low"), "—", "", L(tr)],
        ["Post Processing", P(tr, "Medium", "Low", "Low", "Low"), "—", "", L(tr)],
        ["Hardware Ray Tracing", "Off", "—"],
      ];
    const A = [betaAlert("Epic, The Escapist, VideoGamer, esports.net"), tierAlert(tr)];
    if (perf)
      A.push([
        "info",
        t(
          "<b>Performance mode</b> was picked because " +
            (tr === "max" ? "your target is high for your card" : "you're aiming for 240+ FPS") +
            ". If you want it to look nicer, try DirectX 12 with low settings and compare your FPS.",
          "<b>Se escogió el modo Performance</b> porque " +
            (tr === "max" ? "tu meta es alta para tu tarjeta" : "buscas 240+ FPS") +
            ". Si quieres que se vea mejor, prueba DirectX 12 con settings bajos y compara los FPS."
        ),
      ]);
    else
      A.push([
        "info",
        t(
          "<b>Still short?</b> Lower the upscaler one step, then View Distance one step. If that's not enough, switch Rendering Mode to Performance.",
          "<b>¿Todavía no llegas?</b> Baja el upscaler un paso y después View Distance un paso. Si no es suficiente, cambia el Rendering Mode a Performance."
        ),
      ]);
    return {
      stats: betaStats(
        tr,
        perf
          ? t("Performance mode", "Modo Performance")
          : (hasDLSS() ? "NVIDIA DLSS" : "TSR") + " " + trV(upPreset(tr))
      ),
      alerts: A,
      rows: { display, graphics },
    };
  },
  foot() {
    return t(
      "Beta: menus are in Settings → Video (Display and Graphics). Some options can change with season updates.",
      "Beta: los menús están en Settings → Video (Display y Graphics). Algunas opciones pueden cambiar con los updates de temporada."
    );
  },
};
