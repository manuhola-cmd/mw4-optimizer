// Arena Breakout: Infinite (beta). Sources: Timesaver (Season 7 settings menu), CharlieIntel, Hone, pcgamebenchmarks.
// pcgamebenchmarks estimates: RTX 3060 ~117 FPS at 1080p Medium, RTX 4060 ~109 at 1080p High -> lighter than Forza.
// Competitive extraction shooter: calibrated like COD (weight 1.0) rather than off the racing games. Retune with real results.
GAMES.abi = {
  name: "Arena Breakout: Infinite (Beta)",
  exe: "Arena Breakout: Infinite",
  needs: [],
  weight: 1.0,
  ready: betaReady,
  missing: betaMissing,
  tabs() {
    return [
      ["image", "Image", "Image"],
      ["detail", "Detailed Settings", "Detailed Settings"],
      ["game", "Game", "Game"],
    ];
  },
  compute() {
    const tr = betaTier(this.weight),
      g = state.gpu || "",
      nv = g.startsWith("NVIDIA"),
      v = vramOf();
    const tex = v >= 12 ? "Maximum" : v >= 8 ? "Quality" : "Balanced";
    const up = hasDLSS() ? "NVIDIA DLSS" : g.startsWith("Intel") ? "Intel XeSS" : "AMD FSR";
    const image = [
      ["Screen Mode", "Fullscreen", "—"],
      ["Screen Resolution", t("Native", "Nativa"), "—", t("Lower than native looks soft.", "Más bajo que la nativa se ve borroso.")],
      ["Overall Quality", "Custom", "—"],
      ["Max FPS", String(frameCap()), "—", t("A few under your Hz keeps it smooth.", "Un poco por debajo de tus Hz lo mantiene suave.")],
      vsyncRow("Vertical Sync", "—", t("Adds input lag. Use Max FPS instead.", "Añade input lag. Usa Max FPS en su lugar.")),
      [
        "Super Sampling Type",
        up,
        "—",
        t("The setting that gives the most FPS in this game.", "El setting que más FPS da en este juego."),
      ],
      ...(hasDLSS() ? [["Neural Network Model", "Transformer Model", "—", t("Sharper image.", "Imagen más nítida.")]] : []),
      [
        "Super Sampling Quality",
        P(tr, "Quality", "Quality", "Balanced", "Performance"),
        "—",
        t("Don't go to the lowest modes: you lose detail at long range.", "No bajes a los modos más bajos: pierdes detalle de lejos."),
        L(tr),
      ],
      ["Variable Rate Rendering", tr === "high" ? "Off" : "On", "—", t("More FPS for a small hit to image quality.", "Más FPS a cambio de un poquito de calidad."), L(tr)],
      [
        "Frame Interpolation",
        "Off",
        "—",
        t("Adds input lag in PvP. Only for PvE if you want it.", "Añade input lag en PvP. Solo pa PvE si lo quieres."),
      ],
      ...(nv ? [["NVIDIA Reflex Low Latency", "On", "—", t("Less input lag.", "Menos input lag.")]] : []),
    ];
    const detail = [
      [
        "View Distance",
        P(tr, "Quality", "Quality", "Balanced", "Balanced"),
        "—",
        t("Keep it up: you need to see people far away. It costs CPU more than GPU.", "Déjalo alto: necesitas ver gente de lejos. Cuesta más CPU que tarjeta."),
      ],
      ["Shadow Quality", P(tr, "Balanced", "Performance", "Performance", "Basic"), "—", t("Costs a lot.", "Cuesta bastante."), L(tr)],
      ["Post-Processing Quality", P(tr, "Balanced", "Performance", "Basic", "Basic"), "—", t("The first heavy setting to lower.", "El primer setting pesado que se baja."), L(tr)],
      [
        "Texture Quality",
        tex,
        "—",
        t("Based on your card's " + v + " GB. Costs VRAM, not FPS.", "Según los " + v + " GB de tu tarjeta. Cuesta VRAM, no FPS."),
      ],
      ["Effect Quality", P(tr, "Balanced", "Performance", "Basic", "Basic"), "—", "", L(tr)],
      [
        "Vegetation Quality",
        P(tr, "Performance", "Basic", "Basic", "Basic"),
        "—",
        t("Less grass and bushes also makes people easier to spot.", "Menos yerba y arbustos también hace más fácil ver a la gente."),
      ],
      ["Shader Quality", P(tr, "Balanced", "Performance", "Basic", "Basic"), "—", "", L(tr)],
      ["Light Quality", P(tr, "Balanced", "Performance", "Performance", "Basic"), "—", "", L(tr)],
      ["World Detail Quality", P(tr, "Balanced", "Performance", "Basic", "Basic"), "—", "", L(tr)],
      [
        "Scope Quality",
        "Quality",
        "—",
        t("Don't save FPS here: it's what you see through the scope.", "No ahorres FPS aquí: es lo que ves por la mira."),
      ],
      ["Terrain Surface Subdivision", "Off", "—"],
      ["Ray Tracing", "Off", "—", t("Costs a lot of FPS for little in a shooter.", "Cuesta muchos FPS pa lo poco que da en un shooter.")],
    ];
    const game = [
      ["Field of View", "90–100", "—", t("Wider lets you see more around you.", "Más ancho te deja ver más alrededor.")],
      ["Head Shake", "Low", "—", t("Less camera shake, easier to aim.", "Menos movimiento de cámara, más fácil apuntar.")],
      ["Firing Blur", "Off", "—", t("So you can see what you're shooting at.", "Pa que veas a lo que le estás disparando.")],
    ];
    const A = [betaAlert(t("Timesaver, CharlieIntel, Hone", "Timesaver, CharlieIntel, Hone")), tierAlert(tr)];
    A.push([
      "info",
      t(
        "<b>VRAM meter:</b> the Image tab shows how much video memory the game is using. If the bar fills up, lower Texture Quality first.",
        "<b>Medidor de VRAM:</b> la pestaña Image te enseña cuánta memoria de video usa el juego. Si la barra se llena, baja Texture Quality primero."
      ),
    ]);
    A.push([
      "info",
      t(
        "<b>Still short?</b> Lower in this order: Super Sampling Quality one step, Shadow Quality, Post-Processing Quality, Light Quality.",
        "<b>¿Todavía no llegas?</b> Baja en este orden: Super Sampling Quality un paso, Shadow Quality, Post-Processing Quality, Light Quality."
      ),
    ]);
    return {
      stats: betaStats(tr, up + " " + trV(P(tr, "Quality", "Quality", "Balanced", "Performance"))),
      alerts: A,
      rows: { image, detail, game },
    };
  },
  foot() {
    return t(
      "Beta: menu names from current guides; some options can change with game updates.",
      "Beta: nombres de menús sacados de guías actuales; algunas opciones pueden cambiar con los updates del juego."
    );
  },
};
