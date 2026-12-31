// GTA V Enhanced / GTA Online (beta). Sources: NVIDIA GTA V performance guide, PC Gamer, PCOptimizedSettings, GameGPU, Sportskeeda.
// Biggest costs: ray tracing (RT Global Illumination first), Grass Quality, Extended Distance Scaling, MSAA-style extras, High Resolution Shadows.
// Population and distance sliders load the CPU in the city. Weight is a guess: without ray tracing it runs a lot faster than COD (RTX 4060 1080p ~120-150).
GAMES.gta5 = {
  name: "GTA V / GTA Online (Beta)",
  exe: "GTA5_Enhanced",
  needs: [],
  weight: 3.0,
  ready: betaReady,
  missing: betaMissing,
  tabs() {
    return [
      ["display", "Graphics → Display", "Graphics → Display"],
      ["rt", "Graphics → Ray Tracing & Scaling", "Graphics → Ray Tracing y Scaling"],
      ["quality", "Graphics → Quality", "Graphics → Calidad"],
      ["advanced", "Advanced Graphics", "Advanced Graphics"],
    ];
  },
  compute() {
    const tr = betaTier(this.weight),
      g = state.gpu || "",
      nv = g.startsWith("NVIDIA"),
      v = vramOf();
    const up = hasDLSS() ? "NVIDIA DLSS" : "AMD FSR 3";
    const upq = P(tr, "Quality", "Quality", "Balanced", "Performance");
    const tex = v >= 8 ? "Very High" : v >= 6 ? "High" : "Normal";
    const vs = tearFix();
    const display = [
      ["Screen Type", state.dual ? "Windowed Borderless" : "Fullscreen", "—"],
      ["Resolution", t("Native", "Nativa"), "—"],
      ["Refresh Rate", (state.hz || 60) + " Hz", "—", t("Pick your monitor's real Hz. If it shows 60, fix Windows first.", "Escoge los Hz reales de tu monitor. Si sale 60, arregla Windows primero.")],
      ["Frame Limit", "On · " + frameCap(), "—"],
      [
        "VSync",
        vs ? "On" : "Off",
        "—",
        vs ? t("No G-Sync/FreeSync on a slow monitor: this stops the tearing.", "Sin G-Sync/FreeSync en un monitor lento: esto quita el tearing.") : t("Adds input lag.", "Añade input lag."),
      ],
      nv ? ["NVIDIA Reflex", "On", "—"] : null,
      ["Pause Game On Focus Loss", "Off", "—", t("So Alt+Tab doesn't freeze you in GTA Online.", "Para que Alt+Tab no te congele en GTA Online.")],
    ].filter(Boolean);
    const rt = [
      ["Graphics Preset", "Custom", "—"],
      [
        "Enable Ray Tracing",
        "Off",
        "—",
        t("The biggest FPS cost in Enhanced. RT Global Illumination alone takes over 20%.", "Lo que más FPS cuesta en Enhanced. Solo RT Global Illumination se lleva más del 20%."),
      ],
      ["Frame Scaling", up, "—"],
      [up.replace("NVIDIA ", "").replace("AMD ", "") + " quality", upq, "—", "", L(tr)],
      hasDLSS() ? ["Frame Generation", "Off", "—", t("Adds input lag. Only if you're under 60 FPS and want it smoother.", "Añade input lag. Solo si estás por debajo de 60 FPS y lo quieres más suave.")] : null,
    ].filter(Boolean);
    const quality = [
      ["Texture Quality", tex, "—", t("Based on your card's " + v + " GB.", "Según los " + v + " GB de tu tarjeta.")],
      ["Shader Quality", P(tr, "Very High", "High", "High", "Normal"), "—", "", L(tr)],
      ["Shadow Quality", P(tr, "Very High", "High", "High", "Normal"), "—", "", L(tr)],
      ["Reflection Quality", P(tr, "High", "High", "Normal", "Normal"), "—", "", L(tr)],
      ["Water Quality", P(tr, "Very High", "High", "High", "Normal"), "—", "", L(tr)],
      ["Particles Quality", P(tr, "High", "High", "Normal", "Normal"), "—", "", L(tr)],
      [
        "Grass Quality",
        P(tr, "High", "High", "Normal", "Normal"),
        "—",
        t("The heaviest setting outside the city. Ultra can cost 15–25 FPS in the countryside and you barely see it while driving.", "Lo más pesado fuera de la ciudad. Ultra se puede llevar 15–25 FPS en el campo y casi no se nota manejando."),
        L(tr),
      ],
      ["Lighting Quality", P(tr, "Very High", "High", "High", "Normal"), "—", "", L(tr)],
      ["Soft Shadows", P(tr, "Softer", "Soft", "Soft", "Sharp"), "—", "", L(tr)],
      ["Post FX", P(tr, "High", "High", "Normal", "Normal"), "—", "", L(tr)],
      ["Motion Blur Strength", "0", "—"],
      ["In-Game Depth Of Field Effects", "Off", "—"],
      ["Anisotropic Filtering", "x16", "—", t("Almost free and makes the roads look sharper.", "Casi gratis y hace que las calles se vean más nítidas.")],
      ["Ambient Occlusion", P(tr, "High", "Normal", "Normal", "Off"), "—", "", L(tr)],
      ["Tessellation", P(tr, "High", "Normal", "Normal", "Off"), "—", "", L(tr)],
      [
        "Population Density",
        P(tr, "75%", "60%", "50%", "40%"),
        "—",
        t("More cars and people means more work for your CPU, especially in the city.", "Más carros y gente es más trabajo para tu CPU, sobre todo en la ciudad."),
        L(tr),
      ],
      ["Population Variety", P(tr, "75%", "60%", "50%", "40%"), "—", "", L(tr)],
      ["Distance Scaling", P(tr, "75%", "50%", "50%", "30%"), "—", "", L(tr)],
    ];
    const advanced = [
      ["Long Shadows", "Off", "—", t("You barely see the difference.", "Casi no se nota la diferencia.")],
      ["High Resolution Shadows", "Off", "—", t("Expensive for very little.", "Caro para lo poco que se nota.")],
      ["High Detail Streaming While Flying", P(tr, "On", "On", "Off", "Off"), "—", "", L(tr)],
      [
        "Extended Distance Scaling",
        "0",
        "—",
        t("Slider all the way left. Very heavy, mostly on the CPU, for little visual gain.", "La barra todo a la izquierda. Muy pesado, sobre todo para el CPU, y casi no se nota."),
      ],
      ["Extended Shadows Distance", "0", "—"],
    ];
    const A = [betaAlert("NVIDIA, PC Gamer, PCOptimizedSettings"), tierAlert(tr)];
    A.push([
      "info",
      t(
        "<b>Enhanced or Legacy?</b> These settings are for <b>GTA V Enhanced</b>. If your graphics card doesn't have DLSS or FSR (older than about 2018), Legacy can run better.",
        "<b>¿Enhanced o Legacy?</b> Estos settings son para <b>GTA V Enhanced</b>. Si tu tarjeta no tiene DLSS ni FSR (más vieja de 2018 o así), Legacy puede correr mejor."
      ),
    ]);
    A.push([
      "info",
      t(
        "<b>Still short?</b> Lower in this order: Grass Quality → Normal, Population Density and Distance Scaling, the upscaler one step, Shadow Quality → High.",
        "<b>¿Todavía no llegas?</b> Baja en este orden: Grass Quality → Normal, Population Density y Distance Scaling, el upscaler un paso, Shadow Quality → High."
      ),
    ]);
    return {
      stats: betaStats(tr, up.replace("NVIDIA ", "").replace("AMD ", "") + " " + trV(upq)),
      alerts: A,
      rows: { display, rt, quality, advanced },
    };
  },
  foot() {
    return t(
      "Beta: menu names from current guides for GTA V Enhanced; some options can change with game updates.",
      "Beta: nombres de menús sacados de guías actuales de GTA V Enhanced; algunas opciones pueden cambiar con los updates del juego."
    );
  },
};
