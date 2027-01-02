// Apex Legends (beta). Sources: EA Help "Best settings for Apex Legends on PC" and "FPS guide", PCGamesN, EA forums (DX12 only since DX11 was removed).
// Biggest costs: Volumetric Lighting, Ambient Occlusion, Sun Shadow Coverage/Detail, Dynamic Spot Shadows. Texture Streaming Budget must fit in VRAM or it hitches.
// FPS cap is a launch option (+fps_max), not an in-game menu. Weight is a guess: Source-based and light, runs well above COD on the same card.
GAMES.apex = {
  name: "Apex Legends (Beta)",
  exe: "r5apex_dx12",
  needs: [],
  weight: 2.8,
  ready: betaReady,
  missing: betaMissing,
  tabs() {
    return [
      ["launch", "Launch options", "Opciones de inicio"],
      ["video", "Settings → Video", "Settings → Video"],
      ["advanced", "Video → Advanced", "Video → Advanced"],
    ];
  },
  compute() {
    const tr = betaTier(this.weight),
      nv = (state.gpu || "").startsWith("NVIDIA"),
      v = vramOf();
    const tsb = v >= 12 ? "Very High" : v >= 8 ? "High" : v >= 6 ? "Medium" : v >= 4 ? "Low" : "Very Low";
    const launch = [
      [
        "Steam → Apex Legends → Properties → Launch Options",
        "+fps_max " + frameCap(),
        "—",
        t(
          "Apex has no FPS limit in its menu: this is how EA says to cap it. In the EA app: Library → Apex Legends → ⋯ → View properties → Advanced launch options.",
          "Apex no tiene límite de FPS en el menú: así es como EA dice que se pone. En el EA app: Library → Apex Legends → ⋯ → View properties → Advanced launch options."
        ),
      ],
    ];
    const video = [
      ["Display Mode", state.dual ? "Borderless Window" : "Full Screen", "—"],
      ["Aspect Ratio", t("Your monitor's (native)", "El de tu monitor (nativo)"), "—"],
      ["Resolution", t("Native", "Nativa"), "—"],
      ["Field of View", "104–110", "—", t("Wider lets you see more around you. It costs a few FPS.", "Más ancho ves más alrededor. Cuesta unos pocos FPS.")],
      ["FOV Ability Scaling", "Disabled", "—", t("So abilities don't zoom your view in and out.", "Para que las habilidades no te cambien el zoom.")],
      ["Sprint View Shake", "Minimal", "—"],
    ];
    const vs = vsyncRow(
      "V-Sync",
      "—",
      t("Adds input lag. The FPS cap in launch options does the job.", "Añade input lag. El límite de FPS en las opciones de inicio hace el trabajo.")
    );
    vs[1] = vs[1] === "On" ? "Double Buffered" : "Disabled";
    const advanced = [
      vs,
      nv ? ["NVIDIA Reflex", "Enabled + Boost", "—"] : null,
      [
        "Adaptive Resolution FPS Target",
        "0",
        "—",
        t("Off. It drops the resolution when the FPS dips and everything gets blurry.", "Apagado. Baja la resolución cuando caen los FPS y todo se pone borroso."),
      ],
      ["Anti-aliasing", P(tr, "TSAA", "TSAA", "TSAA", "None"), "—", t("TSAA barely costs anything and stops the shimmering.", "TSAA casi no cuesta y quita el parpadeo en los bordes."), tr === "max" ? "fps" : ""],
      [
        "Texture Streaming Budget",
        tsb,
        "—",
        t(
          "Based on your card's " + v + " GB. Going above your VRAM causes hitches that feel like lag.",
          "Según los " + v + " GB de tu tarjeta. Si pasas de tu VRAM da tirones que parecen lag."
        ),
      ],
      ["Texture Filtering", P(tr, "Anisotropic 16X", "Anisotropic 8X", "Anisotropic 4X", "Bilinear"), "—", "", L(tr)],
      ["Ambient Occlusion Quality", P(tr, "Medium", "Low", "Disabled", "Disabled"), "—", "", L(tr)],
      ["Sun Shadow Coverage", P(tr, "High", "Low", "Low", "Low"), "—", "", L(tr)],
      ["Sun Shadow Detail", P(tr, "High", "Low", "Low", "Low"), "—", "", L(tr)],
      ["Spot Shadow Detail", P(tr, "High", "Low", "Low", "Disabled"), "—", "", L(tr)],
      [
        "Volumetric Lighting",
        P(tr, "Enabled", "Disabled", "Disabled", "Disabled"),
        "—",
        t("One of the heaviest. The light rays make it harder to see people.", "De lo más pesado. Los rayos de luz hacen más difícil ver gente."),
        L(tr),
      ],
      ["Dynamic Spot Shadows", P(tr, "Enabled", "Disabled", "Disabled", "Disabled"), "—", "", L(tr)],
      ["Model Detail", P(tr, "High", "Medium", "Low", "Low"), "—", "", L(tr)],
      ["Effects Detail", P(tr, "High", "Medium", "Low", "Low"), "—", t("Smoke and explosions. Lower helps most in fights.", "Humo y explosiones. Más bajo ayuda más en las peleas."), L(tr)],
      ["Impact Marks", P(tr, "Low", "Low", "Disabled", "Disabled"), "—", "", L(tr)],
      ["Ragdolls", "Low", "—"],
    ].filter(Boolean);
    const A = [betaAlert("EA Help, PCGamesN"), tierAlert(tr)];
    A.push([
      "info",
      t(
        "<b>Still short?</b> Lower in this order: Effects Detail, Model Detail, Anti-aliasing → None, Texture Streaming Budget one step.",
        "<b>¿Todavía no llegas?</b> Baja en este orden: Effects Detail, Model Detail, Anti-aliasing → None, Texture Streaming Budget un paso."
      ),
    ]);
    return {
      stats: betaStats(tr, t("Apex doesn't have one", "Apex no tiene")),
      alerts: A,
      rows: { launch, video, advanced },
    };
  },
  foot() {
    return t(
      "Beta: menu names from EA's own Apex guide; some options can change with game updates.",
      "Beta: nombres de menús sacados de la guía de Apex de EA; algunas opciones pueden cambiar con los updates del juego."
    );
  },
};
