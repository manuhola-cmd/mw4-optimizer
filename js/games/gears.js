// Gears of War: E-Day (beta). Sources: Wccftech tuning guide, DSOGaming, Yahoo Tech, GamersBeacon.
// Wccftech: RTX 4090 at 1440p native, Ludicrous 42 FPS vs their optimized 72 -> much heavier than COD.
GAMES.gears = {
  name: "Gears of War: E-Day (Beta)",
  exe: "Gears of War: E-Day",
  needs: [],
  weight: 0.6,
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
      g = state.gpu || "",
      nv = g.startsWith("NVIDIA"),
      amd = g.startsWith("AMD"),
      v = vramOf(),
      fg = /RTX (40|50)/.test(g) || /RX (7|9)/.test(g);
    const up = hasDLSS() ? "NVIDIA DLSS" : g.startsWith("Intel") ? "Intel XeSS" : "AMD FSR";
    // Wccftech: at 1440p even Low textures wanted ~10 GB on Ludicrous; fine on 8 GB with the rest optimized
    const tex = v >= 16 ? "Ultra" : v >= 12 ? "High" : v >= 10 ? "Medium" : "Low";
    const display = [
      ["Resolution", t("Native", "Nativa"), "—"],
      [
        "VSync",
        "Off",
        "—",
        state.vrr ? t("With G-Sync/FreeSync you don't need it.", "Con G-Sync/FreeSync no hace falta.") : t("Adds input lag.", "Añade input lag."),
      ],
      ["Max FPS", String(frameCap()), "—"],
      ["Upscaling Method", up, "—", amd && /RX 9/.test(g) ? t("Your card gets FSR 4, which looks better.", "Tu tarjeta usa FSR 4, que se ve mejor.") : ""],
      ["Upscaling Quality", upPreset(tr), "—", "", L(tr)],
      ...(fg
        ? [
            [
              "Frame Generation",
              "Off",
              "—",
              t(
                "Doesn't lower input lag. Only for the campaign, and only if you're already at 60+ FPS.",
                "No baja el input lag. Solo pa la campaña, y si ya estás en 60+ FPS."
              ),
            ],
          ]
        : []),
      ...(nv
        ? [
            [
              "NVIDIA Reflex",
              "On",
              "—",
              t(
                "In one test it gave more FPS but rougher frame pacing. If it feels uneven, try Off.",
                "En una prueba dio más FPS pero se sentía menos parejo. Si lo sientes raro, prueba Off."
              ),
            ],
          ]
        : []),
      ["Low Core Mode", "Off", "—"],
      ["Motion Blur", "Off", "—"],
      ["Chromatic Aberration", "Off", "—"],
    ];
    const graphics = [
      ["Effects", P(tr, "High", "High", "Medium", "Low"), "—", "", L(tr)],
      [
        "Textures",
        tex,
        "—",
        t(
          "Based on your card's " + v + " GB. If you get hitches walking into new areas, lower this first.",
          "Según los " + v + " GB de tu tarjeta. Si te da tirones al entrar a zonas nuevas, baja esto primero."
        ),
      ],
      ["Geometry", P(tr, "High", "High", "Medium", "Low"), "—", "", L(tr)],
      ["Post-processing", "Medium", "—"],
      [
        "Global Illumination",
        P(tr, "High", "High", "High", "Low"),
        "—",
        t("Medium and Low look much worse.", "Medium y Low se ven bastante peor."),
        L(tr),
      ],
      [
        "Reflections",
        P(tr, "Medium", "Medium", "Medium", "Low"),
        "—",
        t("Low removes the effect.", "Low quita el efecto."),
        L(tr),
      ],
      ["Ray Tracing Geometry", P(tr, "Ludicrous", "High", "Low", "Low"), "—", "", L(tr)],
      ...(nv
        ? [
            [
              "RTX Mega Geometry",
              "Off",
              "—",
              t("Needs 12 GB+ of VRAM and costs FPS.", "Necesita 12 GB+ de VRAM y cuesta FPS."),
            ],
          ]
        : []),
      ["Hair Strands", "Off", "—"],
      ["Detail Objects", "On", "—", t("Turning it off gains nothing.", "Apagarlo no da nada.")],
      ["Volumetric Fog", P(tr, "High", "High", "Medium", "Low"), "—", "", L(tr)],
      ["Ray Traced Shadows", P(tr, "High", "High", "Medium", "Low"), "—", "", L(tr)],
      ["Sunlight Shadows", P(tr, "Ultra", "Ultra", "High", "Low"), "—", "", L(tr)],
      ["Subsurface Scattering", P(tr, "Ludicrous", "High", "Low", "Low"), "—", "", L(tr)],
      ["Variable Rate Shading", "On", "—"],
      [
        "Animation Quality",
        P(tr, "Ludicrous", "High", "Medium", "Low"),
        "—",
        t("Uses CPU: lower it if your CPU is the limit.", "Usa CPU: bájalo si tu CPU es el que no da."),
        L(tr),
      ],
      ["Destruction", "High", "—"],
    ];
    const A = [betaAlert("Wccftech, DSOGaming, Yahoo Tech, GamersBeacon"), tierAlert(tr)];
    if (v <= 8)
      A.push([
        "warn",
        t(
          "<b>Your card has " +
            v +
            " GB of VRAM.</b> This game fills it fast. Keep Textures where they are here and RTX Mega Geometry off.",
          "<b>Tu tarjeta tiene " +
            v +
            " GB de VRAM.</b> Este juego la llena rápido. Deja Textures como dice aquí y RTX Mega Geometry apagado."
        ),
      ]);
    A.push([
      "info",
      t(
        "<b>First launch compiles shaders</b> before you play: let it finish. A few hitches when moving between areas are normal in this game, and it needs an SSD.",
        "<b>La primera vez compila los shaders</b> antes de jugar: déjalo terminar. Unos tirones al pasar de una zona a otra son normales en este juego, y necesita SSD."
      ),
    ]);
    if (nv)
      A.push([
        "info",
        t(
          "<b>Resizable BAR</b> gave about 6% more in one test. It's in Your PC, BIOS.",
          "<b>Resizable BAR</b> dio como 6% más en una prueba. Está en Tu PC, BIOS."
        ),
      ]);
    A.push([
      "info",
      t(
        "<b>Still short?</b> Lower in this order: Upscaling Quality one step, Effects, Ray Traced Shadows, Volumetric Fog, Textures.",
        "<b>¿Todavía no llegas?</b> Baja en este orden: Upscaling Quality un paso, Effects, Ray Traced Shadows, Volumetric Fog, Textures."
      ),
    ]);
    return {
      stats: betaStats(tr, up + " " + trV(upPreset(tr))),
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
