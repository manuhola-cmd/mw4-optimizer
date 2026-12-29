// EA SPORTS FC 27 (beta). Sources: EA requirements (via Gamers Together, G2A), Playnews, Retrogems, Gamerpapers, FUTFC.
// Light on the GPU (EA: GTX 1660 = 1080p Medium 60). Weight is a guess.
GAMES.fc27 = {
  name: "EA SPORTS FC 27 (Beta)",
  exe: "FC 27",
  needs: [],
  weight: 1.8,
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
      hz = state.hz || 60;
    const cap = hz >= 120 && tr !== "max" ? "120" : "60";
    const vs = tearFix();
    const display = [
      ["Performance Preset", "Custom", "—", t("So you control every option.", "Así controlas cada opción.")],
      ["Display Mode", state.dual ? "Borderless" : "Fullscreen", "—"],
      ["Resolution", t("Native", "Nativa"), "—"],
      ["Frame Rate Limiter", "On", "—"],
      [
        "Frame Rate Limit",
        cap,
        "—",
        cap === "120"
          ? t("Drop to 60 if it jumps around: a steady 60 feels better than an unstable 120.", "Bájalo a 60 si brinca: un 60 estable se siente mejor que un 120 que sube y baja.")
          : t("A steady 60 feels better than a higher number that jumps around.", "Un 60 estable se siente mejor que un número más alto que sube y baja."),
      ],
      [
        "VSync",
        vs ? "On" : "Off",
        "—",
        vs ? t("No G-Sync/FreeSync on a slow monitor: this stops the tearing.", "Sin G-Sync/FreeSync en un monitor lento: esto quita el tearing.") : t("Off for less controller input lag.", "Off para menos input lag en el control."),
      ],
      ["Render Scale", "100", "—", t("Lower makes the pitch blurry; not worth it.", "Más bajo pone la cancha borrosa; no vale la pena.")],
      [
        "Dynamic Resolution Scaling",
        P(tr, "Off", "Off", "On", "On"),
        "—",
        t("Lowers the resolution only when FPS would drop.", "Baja la resolución solo cuando los FPS se van a caer."),
        L(tr),
      ],
    ];
    const graphics = [
      ["Graphics Preset", "Custom", "—"],
      ["Rendering Quality", P(tr, "High", "Medium", "Medium", "Low"), "—", "", L(tr)],
      ["Strand Based Hair", "Off", "—", t("Big cost, you only see it in close-ups.", "Cuesta mucho y solo se ve de cerca.")],
      ["Crowd Quality", P(tr, "Medium", "Low", "Low", "Low"), "—", "", L(tr)],
      ["Grass Quality", P(tr, "Medium", "Low", "Low", "Low"), "—", "", L(tr)],
      ["Motion Blur", "Off", "—"],
      ["Cutscene Performance", t("Your choice", "Como quieras"), "—", t("Only affects scenes you don't play.", "Solo cambia las escenas que no se juegan.")],
    ];
    const A = [betaAlert("EA, Playnews, Retrogems"), tierAlert(tr)];
    return {
      stats: betaStats(tr, tierName(tr)),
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
