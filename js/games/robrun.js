// Rob Run (beta, Early Access). Sources: games.gg, XP Journal, Hone, robrunwiki.net, metaforge.
// No DLSS/FSR: Render Resolution is the only way to render fewer pixels. Light game; weight is a guess.
GAMES.robrun = {
  name: "Rob Run (Beta)",
  exe: "ROB RUN",
  needs: [],
  weight: 2.4,
  ready: betaReady,
  missing: betaMissing,
  tabs() {
    return [
      ["general", "General", "General"],
      ["graphics", "Graphics", "Gráficos"],
      ["other", "Other", "Otros"],
    ];
  },
  compute() {
    const tr = betaTier(this.weight),
      v = vramOf(),
      hz = state.hz || 60;
    const tex = v >= 8 ? "High" : v >= 6 ? "Medium" : "Low";
    // The menu only offers 30, 60, 120, 144, 240 or Unlimited
    const fr = [30, 60, 120, 144, 240].includes(hz) ? String(hz) : "Unlimited";
    const vs = tearFix();
    const general = [
      ["Graphics Quality", "Custom", "—", t("Start from Low, then change the rows below.", "Empieza con Low y después cambia lo de abajo.")],
      ["Fullscreen", "On", "—"],
      ["Screen Resolution", t("Native", "Nativa"), "—"],
      [
        "Render Resolution",
        P(tr, "1.0", "1.0", "0.9", "0.8"),
        "—",
        t("There's no DLSS or FSR in this game; this is how you render fewer pixels.", "Este juego no tiene DLSS ni FSR; así se dibujan menos píxeles."),
        L(tr),
      ],
      [
        "VSync",
        vs ? "On" : "Off",
        "—",
        vs
          ? t("No G-Sync/FreeSync on a slow monitor: this stops the tearing.", "Sin G-Sync/FreeSync en un monitor lento: esto quita el tearing.")
          : t("If the game is stuck at 60, it's this. Untick it and press Confirm.", "Si el juego se queda en 60, es esto. Quítale el check y dale a Confirm."),
      ],
      [
        "Frame Rate",
        fr,
        "—",
        fr === "Unlimited"
          ? t("Your " + hz + " Hz isn't on the list, so Unlimited.", "Tus " + hz + " Hz no están en la lista, así que Unlimited.")
          : t("Same as your monitor.", "Igual que tu monitor."),
      ],
      ["Anti-Aliasing", P(tr, "SMAA", "SMAA", "Disabled", "Disabled"), "—", "", L(tr)],
      ["HDR", "Off", "—"],
    ];
    const graphics = [
      [
        "Shadows",
        P(tr, "Medium", "Disabled", "Disabled", "Disabled"),
        "—",
        t("The biggest FPS gain in this game.", "Lo que más FPS da en este juego."),
        L(tr),
      ],
      ["Additional Light", P(tr, "On", "Off", "Off", "Off"), "—", "", L(tr)],
      ["HBAO", "Off", "—"],
      ["Environment Reflections", "Off", "—"],
      ["Level of Detail", P(tr, "1.0", "1.0", "0.8", "0.8"), "—", "", L(tr)],
      ["Post-processing", P(tr, "On", "On", "Off", "Off"), "—", "", L(tr)],
      ["Motion Blur", "Off", "—"],
      ["Depth of Field", "Off", "—"],
      ["Texture Quality", tex, "—", t("Based on your card's " + v + " GB.", "Según los " + v + " GB de tu tarjeta.")],
      [
        "Object Visibility Distance",
        "Maximum",
        "—",
        t("Keep it high: it's how you see players far away.", "Déjalo alto: así ves a los jugadores de lejos."),
      ],
      ["Grass Draw Distance", P(tr, "Medium", "Low", "Low", "Low"), "—", "", L(tr)],
    ];
    const other = [
      [
        "Display performance metrics",
        "On",
        "—",
        t("Settings → Other. Shows your FPS so you can send us real numbers.", "Settings → Other. Te enseña los FPS para que nos mandes números reales."),
      ],
      [
        "Sound Effect Visualization",
        "On",
        "—",
        t("Sound tab. Shows footsteps on screen.", "Pestaña Sound. Te enseña los pasos en la pantalla."),
      ],
    ];
    const A = [betaAlert("games.gg, XP Journal, Hone"), tierAlert(tr)];
    A.push([
      "info",
      t(
        "<b>FPS drop when you move the mouse?</b> Set your mouse polling rate to 1000 Hz (or 500 Hz) in your mouse app before touching graphics.",
        "<b>¿Se caen los FPS cuando mueves el mouse?</b> Pon el polling rate del mouse en 1000 Hz (o 500 Hz) en el app del mouse antes de tocar los gráficos."
      ),
    ]);
    return {
      stats: betaStats(tr, "Render " + P(tr, "1.0", "1.0", "0.9", "0.8")),
      alerts: A,
      rows: { general, graphics, other },
    };
  },
  foot() {
    return t(
      "Beta: Rob Run is in Early Access, so menu names can change with updates.",
      "Beta: Rob Run está en Early Access, así que los nombres de los menús pueden cambiar con los updates."
    );
  },
};
