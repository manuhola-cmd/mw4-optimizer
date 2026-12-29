// World of Warcraft: Forever (beta). Sources: Hone, VGTimes, GamingHero, LevelbitGames, WowForeverGuides, Wowvendor.
// Leans on the CPU in cities and raids. Weight is a guess.
GAMES.wowforever = {
  name: "WoW Forever (Beta)",
  exe: "World of Warcraft",
  needs: [],
  weight: 2.4,
  ready: betaReady,
  missing: betaMissing,
  tabs() {
    return [
      ["display", "Display", "Pantalla"],
      ["graphics", "Graphics", "Gráficos"],
      ["advanced", "Advanced", "Avanzado"],
    ];
  },
  compute() {
    const tr = betaTier(this.weight),
      hz = state.hz || 60,
      v = vramOf();
    const vs = tearFix();
    const display = [
      ["Display Mode", "Windowed (Fullscreen)", "—"],
      ["Resolution", t("Native", "Nativa"), "—"],
      [
        "Render Scale",
        P(tr, "100%", "100%", "100%", "90%"),
        "—",
        t("The biggest FPS lever, but it gets blurry fast below 90%.", "Lo que más FPS da, pero se pone borroso rápido por debajo de 90%."),
        L(tr),
      ],
      [
        "Vertical Sync",
        vs ? "Every Frame" : "Disabled",
        "—",
        vs ? t("No G-Sync/FreeSync on a slow monitor: this stops the tearing.", "Sin G-Sync/FreeSync en un monitor lento: esto quita el tearing.") : "",
      ],
      ["Anti-Aliasing", P(tr, "CMAA2 + 2x", "CMAA2", "CMAA2", "CMAA2"), "—", t("8x multisample costs ~35 FPS.", "8x multisample cuesta como 35 FPS."), L(tr)],
    ];
    const graphics = [
      [
        "Secondary Lighting",
        P(tr, "Good", "Good", "Fair", "Low"),
        "—",
        t("The single biggest FPS cost on Ultra.", "Lo que más FPS cuesta en Ultra."),
        L(tr),
      ],
      ["Compute Effects", P(tr, "High", "Good", "Good", "Low"), "—", t("Fog. Ultra High costs a lot for very little.", "La neblina. Ultra High cuesta mucho y casi no se nota."), L(tr)],
      ["Shadow Quality", P(tr, "Good", "Good", "Fair", "Low"), "—", "", L(tr)],
      ["SSAO", P(tr, "Good", "Good", "Fair", "Disabled"), "—", "", L(tr)],
      ["Texture Resolution", v >= 6 ? "High" : "Fair", "—", t("Uses video memory, not FPS.", "Usa memoria de video, no FPS.")],
      ["Projected Textures", "Enabled", "—"],
      ["Spell Density", "Essential", "—", t("Huge help in raids and big fights.", "Ayuda muchísimo en raids y peleas grandes.")],
      ["Particle Density", P(tr, "High", "Good", "Good", "Fair"), "—", "", L(tr)],
      ["View Distance", P(tr, "8", "7", "6", "5"), "—", "", L(tr)],
      ["Environment Detail", P(tr, "8", "7", "6", "5"), "—", "", L(tr)],
      ["Liquid Detail", "High", "—", t("Costs very little.", "Cuesta muy poco.")],
    ];
    const advanced = [
      ["Graphics API", "DirectX 12", "—", t("DirectX 11 only if you crash.", "DirectX 11 solo si se te cierra el juego.")],
      ["Max Foreground FPS", String(Math.min(200, frameCap())), "—", t("Your cap. The slider stops at 200.", "Tu límite. La barra llega hasta 200.")],
      ["Max Background FPS", "30", "—", t("When the game is behind other windows.", "Cuando el juego está detrás de otras ventanas.")],
      [
        "Target FPS",
        "Off",
        "—",
        t("It lowers your graphics on the fly and makes the picture jump. Players report double FPS with it off.", "Baja los gráficos de golpe y hace que la imagen brinque. Hay gente que reporta el doble de FPS apagándolo."),
      ],
      ["Triple Buffering", vs ? "On" : "Off", "—", t("Only useful with Vertical Sync on.", "Solo sirve con Vertical Sync prendido.")],
    ];
    const A = [betaAlert("Hone, GamingHero, LevelbitGames"), tierAlert(tr)];
    A.push([
      "info",
      t(
        "<b>Low FPS everywhere?</b> Update your graphics driver and delete the game's Cache folder before lowering more settings.",
        "<b>¿FPS bajos en todos lados?</b> Actualiza el driver de video y borra la carpeta Cache del juego antes de bajar más settings."
      ),
    ]);
    return {
      stats: betaStats(tr, tierName(tr)),
      alerts: A,
      rows: { display, graphics, advanced },
    };
  },
  foot() {
    return t(
      "Beta: menu names from current guides; some options can change with game updates.",
      "Beta: nombres de menús sacados de guías actuales; algunas opciones pueden cambiar con los updates del juego."
    );
  },
};
