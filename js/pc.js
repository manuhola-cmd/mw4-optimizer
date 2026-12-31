// "Your PC" tab: stuff that helps every game.
// Rows are either arrays (same as the game tables) or {h} / {where, what, set, note, tag}.
const PC_TABS = [
  ["windows", "Windows", "Windows"],
  ["drivers", "Drivers", "Drivers"],
  ["bios", "BIOS", "BIOS"],
  ["internet", "Internet", "Internet"],
  ["check", "Before you play", "Antes de jugar"],
  ["advanced", "Extra (at your risk)", "Extra (a tu riesgo)"],
];
// Shown under "Advanced", closed until the person opens it
const PC_MORE = ["bios", "internet", "advanced"];

function gameExe() {
  const g = GAMES[state.game];
  return g ? g.exe : t("your game", "tu juego");
}

// Laptop: power, GPU mode and heat come first, they matter more than any setting
const LAPTOP_APPS =
  "ASUS: Armoury Crate · Lenovo: Vantage / Legion Space · MSI: MSI Center · HP: OMEN Gaming Hub · Alienware: Command Center · Acer: NitroSense / PredatorSense. ";
function laptopRows() {
  const nv = (state.gpu || "").startsWith("NVIDIA");
  return [
    { h: "Laptop" },
    {
      where: t("The charger", "El cargador"),
      what: t("Play plugged in", "Juega conectada"),
      set: t("Always", "Siempre"),
      tag: "warn",
      note: t(
        "On battery the graphics card runs at a fraction of its power. Use the charger that came with it; a weaker USB-C charger can also hold it back.",
        "En batería la tarjeta corre con una fracción de su energía. Usa el cargador que vino con ella; un cargador USB-C más débil también la puede frenar."
      ),
    },
    {
      where: t("Your laptop maker's app", "El app del fabricante de tu laptop"),
      what: t("Performance mode", "Modo de rendimiento"),
      set: "Turbo / Performance",
      note: LAPTOP_APPS + t(
        "The highest mode it has. This is what raises the power the CPU and graphics card can use, and the fans. It makes more noise; that's normal.",
        "El modo más alto que tenga. Eso es lo que sube la energía que pueden usar el CPU y la tarjeta, y los abanicos. Hace más ruido; eso es normal."
      ),
    },
    ...(nv
      ? [
          {
            where:
              "NVIDIA Control Panel → 3D Settings → Manage Display Mode / Manage Power and Display Settings → Display multiplexer",
            what: t("GPU mode (MUX switch)", "Modo de GPU (MUX switch)"),
            set: "NVIDIA GPU only",
            note: t(
              "The laptop screen goes straight to the graphics card instead of through the integrated graphics: more FPS and less lag. It can also be in the maker's app (ASUS: GPU Mode → Ultimate · MSI: Discrete Graphics Mode · Lenovo: turn off Hybrid Mode). Not there? Your laptop doesn't have one; move on. Restart after. Uses more battery, so switch back when you're not gaming.",
              "La pantalla del laptop va directo a la tarjeta en vez de pasar por la gráfica integrada: más FPS y menos lag. También puede estar en el app del fabricante (ASUS: GPU Mode → Ultimate · MSI: Discrete Graphics Mode · Lenovo: apaga Hybrid Mode). ¿No sale? Tu laptop no lo tiene; sigue. Reinicia después. Gasta más batería, así que cámbialo de vuelta cuando no estés jugando."
            ),
          },
        ]
      : []),
    {
      where: t("Under the laptop", "Debajo del laptop"),
      what: t("Airflow", "Ventilación"),
      set: t("Hard flat surface", "Superficie dura y plana"),
      note: t(
        "Not on the bed or a blanket. Raising the back a little helps. Hot laptop = it slows itself down.",
        "No en la cama ni en una frisa. Levantarle la parte de atrás un poco ayuda. Laptop caliente = se pone lenta sola."
      ),
    },
  ];
}
// AM4 (Ryzen 1000–5000) or AM5 (Ryzen 7000 and newer), from the board if known, else from the CPU
function amdSocket() {
  const b = parseBoard(state.board);
  if (b && b.socket && /AM[45]/.test(b.socket)) return b.socket.match(/AM[45]/)[0];
  return /Ryzen \d (5|3|2|1)\d{3}/.test(state.cpu || "") ? "AM4" : "AM5";
}
function windowsRows() {
  const w10 = state.win === "10",
    gpu = state.gpu || t("your graphics card", "tu tarjeta de video");
  const hz = state.hz >= 30 ? state.hz + " Hz" : t("Highest available", "La más alta disponible");
  const R = isLaptop() ? laptopRows() : [];
  if (w10) {
    R.push(
      { h: "Windows 10" },
      {
        where: "Settings → Gaming → Game Mode",
        what: t("Game Mode", "Modo de juego"),
        set: "On",
        note: t("Game goes first, everything else waits.", "Pa que el juego vaya primero y lo demás espere."),
      },
      {
        where: "Settings → System → Display → Graphics settings → Hardware-accelerated GPU scheduling",
        what: t("GPU scheduling", "Programación de GPU"),
        set: "On",
        note: t(
          "Restart after. If it's not there, your card doesn't have it. Move on.",
          "Reinicia después. Si no te sale, tu tarjeta no lo tiene y ya."
        ),
      },
      {
        where: "Settings → System → Display → Graphics settings → " + gameExe() + " → Options",
        what: t("Which GPU the game uses", "Qué GPU usa el juego"),
        set: "High performance (" + gpu + ")",
        note: t(
          "Not listed? Browse to the game's .exe.",
          "¿No sale? Búscalo con Browse (el .exe del juego)."
        ),
      },
      {
        where: "Settings → System → Display → Advanced display settings → Refresh rate",
        what: t("Monitor refresh rate", "Frecuencia del monitor"),
        set: hz,
        note: t(
          "Lots of people have a 144Hz monitor and Windows set to 60 without knowing.",
          "Mucha gente tiene un monitor de 144 y Windows en 60 sin saberlo."
        ),
      },
      {
        where: "Control Panel → Power Options",
        what: t("Power plan", "Plan de energía"),
        set: isDualCcdX3D() ? "Balanced" : "High performance",
        note: isDualCcdX3D()
          ? t(
              "Balanced on your CPU, so Windows can park the cores without 3D V-Cache while you play.",
              "En tu CPU va así, pa que Windows apague los núcleos sin 3D V-Cache mientras juegas."
            )
          : t("Not there? Open Show additional plans.", "¿No sale? Abre Show additional plans."),
      },
      {
        where: "Settings → Gaming → Captures → Record in the background while I'm playing a game",
        what: t("Background recording", "Grabación en segundo plano"),
        set: "Off",
        note: t(
          "It's recording all the time just in case. That costs FPS.",
          "Está grabando todo el tiempo por si acaso. Eso te cuesta FPS."
        ),
      },
      {
        where: "Task Manager (Ctrl+Shift+Esc) → Startup",
        what: t("Apps that start with Windows", "Apps que arrancan con Windows"),
        set: t("Disable what you don't need", "Desactiva lo que no uses"),
        note: t(
          "Keep audio, GPU driver and antivirus. RGB apps, launchers and updaters can go.",
          "Deja el audio, el driver y el antivirus. Lo de RGB, launchers y updaters, pa fuera."
        ),
      }
    );
  } else {
    R.push(
      { h: "Windows 11" },
      {
        where: "Settings → Gaming → Game Mode",
        what: t("Game Mode", "Modo de juego"),
        set: "On",
        note: t("Game goes first, everything else waits.", "Pa que el juego vaya primero y lo demás espere."),
      },
      {
        where:
          "Settings → System → Display → Graphics → Advanced graphics settings → Hardware-accelerated GPU scheduling",
        what: t("GPU scheduling", "Programación de GPU"),
        set: "On",
        note: t(
          "Restart after. If it's not there, your card doesn't have it. Move on.",
          "Reinicia después. Si no te sale, tu tarjeta no lo tiene y ya."
        ),
      },
      {
        where: "Settings → System → Display → Graphics → Optimizations for windowed games",
        what: t("Windowed game optimizations", "Optimizaciones para juegos en ventana"),
        set: "On",
        note: t(
          "Less lag if you play Borderless. It's under Default settings.",
          "Menos lag si juegas en Borderless. Está en Default settings."
        ),
      },
      {
        where: "Settings → System → Display → Graphics → " + gameExe() + " → Options",
        what: t("Which GPU the game uses", "Qué GPU usa el juego"),
        set: "High performance (" + gpu + ")",
        note: t(
          "So Windows doesn't run the game on the integrated graphics. Not listed? Add desktop app.",
          "Pa que Windows no te ponga el juego en la gráfica integrada. Si no sale, dale Add desktop app."
        ),
      },
      {
        where: "Settings → System → Display → Advanced display → Choose a refresh rate",
        what: t("Monitor refresh rate", "Frecuencia del monitor"),
        set: hz,
        note: t(
          "Lots of people have a 144Hz monitor and Windows set to 60 without knowing.",
          "Mucha gente tiene un monitor de 144 y Windows en 60 sin saberlo."
        ),
      },
      {
        where: "Settings → System → Power & battery → Power mode",
        what: t("Power mode", "Modo de energía"),
        set: isDualCcdX3D() ? "Balanced" : "Best Performance",
        note: isDualCcdX3D()
          ? t(
              "Not Best Performance on your CPU: Balanced lets Windows park the cores without 3D V-Cache so the game runs on the fast ones. AMD recommends it.",
              "En tu CPU no va Best Performance: así Windows apaga los núcleos que no tienen 3D V-Cache y el juego corre en los rápidos. AMD lo recomienda así."
            )
          : t(
              "So the CPU doesn't start saving power mid-match.",
              "Pa que el CPU no se ponga a ahorrar luz en medio de la partida."
            ),
      },
      {
        where: "Settings → Gaming → Captures → Record what happened",
        what: t("Background recording", "Grabación en segundo plano"),
        set: "Off",
        note: t(
          "It's recording all the time just in case. That costs FPS.",
          "Está grabando todo el tiempo por si acaso. Eso te cuesta FPS."
        ),
      },
      {
        where: "Task Manager (Ctrl+Shift+Esc) → Startup apps",
        what: t("Apps that start with Windows", "Apps que arrancan con Windows"),
        set: t("Disable what you don't need", "Desactiva lo que no uses"),
        note: t(
          "Keep audio, GPU driver and antivirus. RGB apps, launchers and updaters can go.",
          "Deja el audio, el driver y el antivirus. Lo de RGB, launchers y updaters, pa fuera."
        ),
      }
    );
  }
  R.push(
    { h: t("Storage & mouse", "Almacenamiento y mouse") },
    {
      where: "Settings → System → Storage",
      what: t("Free space on the game drive", "Espacio libre en el disco del juego"),
      set: t("15% or more free", "15% o más libre"),
      note: t(
        "A full SSD gets slow. Delete that game you haven't touched since 2023.",
        "Un SSD lleno se pone lento. Borra ese juego que no juegas desde el 2023."
      ),
    },
    {
      where:
        "Settings → Bluetooth & devices → Mouse → Additional mouse settings → Pointer Options → Enhance pointer precision",
      what: t("Mouse acceleration", "Aceleración del mouse"),
      set: "Off",
      note: t(
        "Mouse players only. With this on, your aim changes with how fast you move.",
        "Solo si juegas con mouse. Con esto prendido, tu puntería cambia según qué tan rápido muevas la mano."
      ),
    }
  );
  return R;
}

function driverRows() {
  if (!state.gpu)
    return [
      {
        h: t(
          "Pick your graphics card in Edit specs to see your driver settings.",
          "Escoge tu tarjeta de video en Cambiar specs para ver los settings del driver."
        ),
      },
    ];
  const nv = state.gpu.startsWith("NVIDIA"),
    hz = state.hz || 60,
    cap = state.vrr ? Math.max(30, hz - 3) : hz;
  const app = nv
    ? "NVIDIA App → Drivers"
    : state.gpu.startsWith("AMD")
      ? "AMD Software: Adrenalin → Check for Updates"
      : "Intel Graphics Software → check for driver updates";
  const cv = cpuVendor(),
    b = parseBoard(state.board);
  const R = [
    { h: t("Keep drivers up to date", "Drivers al día") },
    {
      where: app,
      what: t("Graphics driver", "Driver de la tarjeta"),
      set: t("Latest version", "Versión más reciente"),
      note: nv
        ? t(
            "Avoid 621.14 and 621.24 (bug that writes up to 30 GB/hour to the SSD). Use 621.35 or newer. After updating, re-run shader preloading in your games.",
            "Evita el 621.14 y el 621.24 (bug que escribe hasta 30 GB por hora al SSD). Usa el 621.35 o uno más nuevo. Después de actualizar, vuelve a precargar los shaders en tus juegos."
          )
        : t(
            "After updating, re-run shader preloading in your games.",
            "Después de actualizar, vuelve a precargar los shaders en tus juegos."
          ),
    },
  ];
  if (cv && isLaptop())
    R.push({
      where: t(
        "Your laptop maker's support page → your exact model → Drivers",
        "Página de soporte del fabricante de tu laptop → tu modelo exacto → Drivers"
      ),
      what: t("Chipset driver", "Driver de chipset"),
      set: t("Latest version", "Versión más reciente"),
      note: isDualCcdX3D()
        ? t(
            "Very important on your CPU: it's what sends games to the cores with the 3D V-Cache. Also keep Xbox Game Bar installed and updated.",
            "Muy importante con tu CPU: es lo que manda los juegos a los núcleos con el 3D V-Cache. También deja el Xbox Game Bar instalado y actualizado."
          )
        : t(
            "On a laptop, get it from the maker: their version is made for your model.",
            "En laptop, bájalo del fabricante: su versión está hecha pa tu modelo."
          ),
      tag: isDualCcdX3D() ? "warn" : "",
    });
  else if (cv === "AMD")
    R.push({
      // One AMD Chipset Drivers package covers every board of a socket; link straight to AMD's page
      where:
        '<a href="https://www.amd.com/en/support/downloads/drivers.html/chipsets/' +
        (amdSocket() === "AM4" ? "am4/b550" : "am5/b650") +
        '.html" target="_blank" rel="noopener">' +
        t("AMD's chipset driver page", "La página del driver de chipset de AMD") +
        " (" +
        amdSocket() +
        ")</a>",
      what: t("AMD chipset driver", "Driver de chipset de AMD"),
      set: "AMD Chipset Drivers",
      note:
        t(
          "1) Open the link. 2) Under <b>Windows 11 - 64-Bit Edition</b> (or Windows 10), find <b>AMD Chipset Drivers</b> and click <b>Download</b>. 3) Open the file, click <b>Install</b> and restart when it finishes. It's the same driver for every " +
            amdSocket() +
            " motherboard. ",
          "1) Abre el link. 2) Debajo de <b>Windows 11 - 64-Bit Edition</b> (o Windows 10), busca <b>AMD Chipset Drivers</b> y dale a <b>Download</b>. 3) Abre el archivo, dale a <b>Install</b> y reinicia cuando termine. Es el mismo driver para todas las motherboards " +
            amdSocket() +
            ". "
        ) +
        (isDualCcdX3D()
          ? t(
              "Very important on your CPU: it's what sends games to the cores with the 3D V-Cache. Also keep Xbox Game Bar installed and updated.",
              "Muy importante con tu CPU: es lo que manda los juegos a los núcleos con el 3D V-Cache. También deja el Xbox Game Bar instalado y actualizado."
            )
          : t(
              "Windows Update doesn't always install the newest one.",
              "Windows Update no siempre instala el más nuevo."
            )),
      tag: isDualCcdX3D() ? "warn" : "",
    });
  else if (cv === "Intel")
    R.push({
      where: t(
        "Your motherboard maker's support page → your model → Chipset",
        "Página de soporte del fabricante de tu motherboard → tu modelo → Chipset"
      ),
      what: t("Intel chipset driver", "Driver de chipset de Intel"),
      set: t("Latest version", "Versión más reciente"),
      note: t(
        "Search your exact motherboard model; download only from the maker's site.",
        "Busca el modelo exacto de tu motherboard; bájalo solo de la página del fabricante."
      ),
    });
  let driver;
  if (nv)
    driver = [
      ["#NVIDIA App → Graphics → Global Settings (or NVIDIA Control Panel → Manage 3D Settings)"],
      ["Low Latency Mode", "Off", "Off", "The in-game NVIDIA Reflex already handles this"],
      [
        "Power Management Mode",
        "Prefer Maximum Performance",
        "Normal",
        "So the card doesn't slow down mid-match",
      ],
      // Without G-Sync, "Off" here would override the game's V-Sync, and on a 60 Hz monitor
      // the game now asks for V-Sync On (chem_z's tearing). So let the game decide.
      [
        "Vertical Sync",
        state.vrr ? "On" : "Use the 3D application setting",
        state.vrr ? "Use the 3D application setting" : tearFix() ? "—" : "Use the 3D application setting",
        state.vrr
          ? t(
              "With G-Sync: V-Sync On here and Off in-game, plus an FPS cap 3 below your Hz (" +
                cap +
                "). No tearing, no extra lag",
              "Con G-Sync: V-Sync On aquí y Off en el juego, más un límite de FPS 3 por debajo de tus Hz (" +
                cap +
                "). Sin tearing ni lag extra"
            )
          : tearFix()
            ? t(
                "Let the game decide. If you set it to Off before, change it back: Off here overrides the game's V-Sync and you get tearing",
                "Que lo decida el juego. Si antes lo pusiste en Off, cámbialo: Off aquí le gana al V-Sync del juego y te da tearing"
              )
            : t("Let the game decide", "Que lo decida el juego"),
      ],
      ["Max Frame Rate", "Off", "Off", "The cap is already set in-game"],
      ["Texture Filtering – Quality", "High Quality", "Quality", "Sharper textures; almost no FPS cost"],
      ["Anisotropic Filtering", "Application-controlled", "Application-controlled"],
      [
        "Antialiasing – Mode",
        "Application-controlled",
        "Application-controlled",
        "The game's own anti-aliasing / DLSS handles it",
      ],
      ["Shader Cache Size", "Unlimited", "Driver Default", "Fewer stutters while the game compiles shaders"],
      ["Image Scaling", "Off", "Off", "Use the game's DLSS instead"],
      ["Monitor Technology", state.vrr ? "G-SYNC Compatible" : "Fixed Refresh", "—"],
      // NVIDIA hides this one when G-SYNC is on, and it isn't needed then
      ...(state.vrr ? [] : [["Preferred Refresh Rate", "Highest available", "Application-controlled"]]),
      // Shown behind a button: settings people ask about that are best left alone
      ["#keep", "keep"],
      [
        "Antialiasing – FXAA",
        "Off",
        "Off",
        t(
          "Blurs the image; today's games have better AA (DLSS, TAA)",
          "Pone la imagen borrosa; los juegos de ahora traen mejor AA (DLSS, TAA)"
        ),
        "keep",
      ],
      [
        "Ambient Occlusion",
        "Off",
        "Off",
        t("Only works in some older games and costs FPS", "Solo funciona en algunos juegos viejos y cuesta FPS"),
        "keep",
      ],
      [
        "Background Application Max Frame Rate",
        "Off",
        "Off",
        t("Only caps FPS when the game is minimized", "Solo limita los FPS cuando el juego está minimizado"),
        "keep",
      ],
      [
        "CUDA – Sysmem Fallback Policy",
        "Driver Default",
        "Driver Default",
        t("For AI apps, not games", "Es para programas de IA, no para juegos"),
        "keep",
      ],
      [
        "DSR – Factors",
        "Off",
        "Off",
        t(
          "Renders above your monitor's resolution; costs a lot of FPS",
          "Pone el juego más alto que tu monitor; cuesta muchos FPS"
        ),
        "keep",
      ],
      [
        "Threaded Optimization",
        "Auto",
        "Auto",
        t(
          "The driver decides per game; forcing it can cause stutters",
          "El driver decide por juego; forzarlo puede dar tirones"
        ),
        "keep",
      ],
      ["Triple buffering", "Off", "Off", t("Only for OpenGL games", "Solo para juegos OpenGL"), "keep"],
      [
        "Vulkan/OpenGL present method",
        "Auto",
        "Auto",
        t("The driver picks the best one per game", "El driver escoge lo mejor para cada juego"),
        "keep",
      ],
      ["#NVIDIA Control Panel → Display"],
      [
        "Set up G-SYNC",
        state.vrr
          ? state.dual
            ? "Enable G-SYNC, G-SYNC Compatible → Enable for windowed and full screen mode"
            : "Enable G-SYNC, G-SYNC Compatible → Enable for full screen mode"
          : "Not applicable",
        "—",
        state.vrr && state.dual ? "Needed for G-Sync to work in Borderless" : "",
      ],
      [
        "Change resolution → Refresh rate",
        (state.hz || 60) + " Hz",
        "—",
        t("Make sure it's not on 60 Hz", "Verifica que no esté en 60 Hz"),
      ],
      ["Change resolution → Output dynamic range", "Full", "Limited", "Correct colors and blacks"],
      ["Change resolution → Output color depth", "Highest available", "—"],
    ];
  else if (state.gpu.startsWith("AMD"))
    driver = [
      ["#AMD Software: Adrenalin → Gaming → Graphics (global)"],
      ["Graphics Profile", "Custom", "Default", "HYPR-RX off so you control each option"],
      ["Radeon Anti-Lag", "On", "Off", "If the game has its own Anti-Lag 2, use that and leave this Off"],
      ["Radeon Chill", "Off", "Off", "Limits your FPS"],
      ["Radeon Boost", "Off", "Off", "Lowers resolution when you move"],
      ["Radeon Super Resolution", "Off", "Off", "You already use FSR in-game"],
      ["AMD Fluid Motion Frames", "Off", "Off", "Adds input lag"],
      ["Radeon Image Sharpening", "Off", "Off", "The game already has Sharpness"],
      ["Enhanced Sync", "Off", "Off", "Can cause stutters with FreeSync"],
      ["Wait for Vertical Refresh", "Off, unless application specifies", "Off, unless application specifies"],
      ["Frame Rate Target Control", "Off", "Off", "The cap is already set in-game"],
      ["#Advanced"],
      ["Texture Filtering Quality", "High", "Standard", "Sharper textures, almost no cost"],
      ["Surface Format Optimization", "On", "On"],
      ["Tessellation Mode", "AMD Optimized", "AMD Optimized"],
      ["Shader Cache", "AMD Optimized", "AMD Optimized"],
      ["#AMD Software → Gaming → Display"],
      ["AMD FreeSync", state.vrr ? "Enabled" : "Disabled", "—"],
      ["Virtual Super Resolution", "Off", "Off"],
      ["GPU Scaling", "Off", "Off"],
      ["Integer Scaling", "Off", "Off"],
      ["Color Depth", "Highest available", "—"],
      ["Pixel Format", "RGB 4:4:4 Full RGB", "—", "Correct colors and blacks"],
    ];
  else
    driver = [
      ["#Intel Graphics Software → Graphics"],
      ["Low Latency Mode", "Off", "Off", "If the game has its own low-latency mode, use that"],
      ["Vertical Sync", "Application Choice", "Application Choice"],
      ["Frame Rate Limiter", "Off", "Off", "The cap is already set in-game"],
      ["Frame Generation (driver)", "Off", "Off"],
      ["#Intel Graphics Software → Display"],
      ["Adaptive Sync", state.vrr ? "On" : "Off", "—"],
      ["Refresh Rate", (state.hz || 60) + " Hz", "—"],
      ["Quantization Range", "Full", "—"],
    ];
  return R.concat(driver);
}

// "Before you play" checklist (the app can't see these, so the person checks them)
// Audio: hear footsteps better. Doesn't change FPS.
const HEADSETS = {
  logitech: ["Logitech", "Logitech G HUB", "DTS Headphone:X 2.0"],
  steelseries: ["SteelSeries", "SteelSeries GG (Sonar)", "Spatial Audio"],
  hyperx: ["HyperX", "HyperX NGENUITY", "Virtual 7.1 / Spatial Audio"],
  razer: ["Razer", "Razer Synapse", "THX Spatial Audio"],
  corsair: ["Corsair", "Corsair iCUE", "Surround (Dolby / Nahimic)"],
  turtle: ["Turtle Beach", "Turtle Beach Swarm II", "Surround / Spatial"],
  skullcandy: ["Skullcandy", "Skullcandy Gaming", ""],
  other: ["", "", ""],
};
const EQ_STEPS = "32 Hz −4 · 64 −3 · 125 −2 · 250 −1 · 500 0 · 1k 0 · 2k +2 · 4k +3 · 8k +1 · 16k 0";
function audioPickHtml() {
  const o = state.aout || "head",
    c = state.aconn || "wired",
    h = state.ahs || "";
  const b = (k, v, cur, en, es) =>
    '<button type="button" class="aopt' + (cur === v ? " on" : "") + '" data-k="' + k + '" data-v="' + v + '">' + t(en, es) + "</button>";
  return (
    '<div class="apick"><span>' + t("You play with", "Juegas con") + "</span>" +
    b("aout", "head", o, "Headphones", "Audífonos") +
    b("aout", "spk", o, "Speakers", "Bocinas") +
    (o === "head"
      ? "<span>" + t("Connected by", "Conectados por") + "</span>" +
        b("aconn", "wired", c, "Cable", "Cable") +
        b("aconn", "usb", c, "USB", "USB") +
        b("aconn", "wireless", c, "Wireless", "Inalámbrico") +
        "<span>" + t("Brand", "Marca") + "</span>" +
        '<select class="ahs" id="ahs"><option value="">' + t("Pick…", "Escoge…") + "</option>" +
        Object.entries(HEADSETS)
          .map(([k, v]) => '<option value="' + k + '"' + (h === k ? " selected" : "") + ">" + (v[0] || t("Other / no app", "Otra / sin app")) + "</option>")
          .join("") +
        "</select>"
      : "") +
    "</div>"
  );
}
// The game's own audio menu, with the real option names
function gameAudioRows(head) {
  const g = state.game;
  if (g === "cod")
    return [
      { h: "Call of Duty → Settings → Audio" },
      {
        where: "Audio → Audio Mix",
        what: "Audio Mix",
        set: head ? "Headphones" : "Home Theater",
        tag: "warn",
        note: head
          ? t(
              "The most important audio setting in the game: it brings quiet sounds like footsteps, reloads and plates closer to the loud ones. The options are Headphones, Home Theater and Studio Reference. Using an external EQ like Equalizer APO? Pick Studio Reference: it's the cleanest sound, with the least processing from the game.",
              "El setting de audio más importante del juego: acerca los sonidos bajitos (pasos, recargas, placas) a los fuertes. Las opciones son Headphones, Home Theater y Studio Reference. ¿Usas un EQ externo como Equalizer APO? Escoge Studio Reference: es el sonido más limpio, con lo menos procesado por el juego."
            )
          : t("Made for speakers.", "Hecho para bocinas."),
      },
      { where: "Audio → Volumes", what: "Gameplay Music Volume", set: "0", note: t("Music covers footsteps.", "La música tapa los pasos.") },
      { where: "Audio → Volumes", what: "Effects Volume", set: "100", note: t("Footsteps are part of the effects.", "Los pasos van dentro de los efectos.") },
      { where: "Audio → Volumes", what: "Cinematic Music Volume", set: "0" },
      {
        where: "Audio → Volumes",
        what: "Dialogue Volume",
        set: "30–50",
        note: t("Low enough not to cover footsteps, high enough to hear killstreak callouts.", "Bajo para que no tape los pasos, pero que escuches los avisos de rachas."),
      },
      { where: "Audio → Audio Device", what: "Mono Audio", set: "Off", note: t("Mono kills left and right.", "En mono no sabes si viene de la izquierda o la derecha.") },
    ];
  if (g === "fortnite")
    return [
      { h: "Fortnite → Settings → Audio" },
      { where: "Audio → Volume", what: "Music", set: "0–25%", note: t("Music covers footsteps.", "La música tapa los pasos.") },
      { where: "Audio → Volume", what: "Sound Effects", set: "100%" },
      { where: "Audio → Volume", what: "Dialogue / Cinematics", set: "0–25%" },
      { where: "Audio → Sound", what: "Sound Quality", set: "High" },
      ...(head
        ? [
            {
              where: "Audio → Sound",
              what: "3D Headphones",
              set: "On",
              tag: "warn",
              note: t(
                "Fortnite's own 3D: you hear above, below and behind you. Turn off any surround in Windows or your headset app so it isn't processed twice.",
                "El 3D propio de Fortnite: escuchas arriba, abajo y detrás. Apaga el surround de Windows y del app del headset para que no se procese dos veces."
              ),
            },
            {
              where: "Audio → Sound",
              what: "Visualize Sound Effects",
              set: "Off",
              note: t(
                "It doesn't work together with 3D Headphones: turning it on switches the 3D off. Use it only if you'd rather see the sounds than hear them in 3D.",
                "No funciona junto con 3D Headphones: si lo prendes, se apaga el 3D. Úsalo solo si prefieres ver los sonidos en vez de oírlos en 3D."
              ),
            },
          ]
        : [
            {
              where: "Audio → Sound",
              what: "Visualize Sound Effects",
              set: "On",
              note: t("With speakers it's the best way to know where sounds come from.", "Con bocinas es la mejor forma de saber de dónde vienen los sonidos."),
            },
          ]),
    ];
  return [
    { h: t("In the game", "En el juego") },
    {
      where: t("The game's Audio settings", "Los settings de Audio del juego"),
      what: t("Music and effects", "Música y efectos"),
      set: t("Music 0–25%, effects 100%", "Música 0–25%, efectos 100%"),
      note: t(
        "Use the game's headphone mode if it has one. The exact audio settings for this game are coming; Warzone and Fortnite already have them.",
        "Usa el modo de audífonos del juego si tiene. Los settings exactos de audio de este juego vienen pronto; Warzone y Fortnite ya los tienen."
      ),
    },
  ];
}
function audioRows() {
  const head = (state.aout || "head") === "head",
    conn = state.aconn || "wired",
    hs = HEADSETS[state.ahs] || null,
    app = hs && hs[1] ? hs[1] : t("Your headset's app", "El app de tu headset"),
    noApp = state.ahs === "other";
  const dev = head ? t("Your headphones", "Tus audífonos") : t("Your speakers", "Tus bocinas");
  return [
    ...gameAudioRows(head),
    { h: "Windows" },
    {
      where: "Settings → System → Sound → Output",
      what: t("Output device", "Dispositivo de salida"),
      set: dev,
      tag: "warn",
      note: t(
        "Not your monitor. Monitors show up as NVIDIA or AMD High Definition Audio and sometimes grab the sound after a driver update.",
        "No el monitor. Los monitores salen como NVIDIA o AMD High Definition Audio y a veces se quedan con el sonido después de actualizar el driver."
      ),
    },
    {
      where: "Settings → System → Sound → " + t("(your monitor)", "(tu monitor)"),
      what: "Audio",
      set: "Don't allow",
      note: t(
        "If you don't use your monitor's speakers, turn it off so Windows can't switch to it.",
        "Si no usas las bocinas del monitor, apágalo para que Windows no se cambie solo."
      ),
    },
    {
      where: "Settings → System → Sound → " + dev + " → Format",
      what: t("Format", "Formato"),
      set: "24 bit, 48000 Hz",
      note: t("Games play at 48 kHz. Higher doesn't help in games.", "Los juegos suenan a 48 kHz. Más alto no ayuda en los juegos."),
    },
    {
      where: "Settings → System → Sound → " + dev,
      what: "Audio enhancements",
      set: "Off",
      note: t("Bass boost and loudness effects bury footsteps.", "Los efectos de bajos y loudness tapan los pasos."),
    },
    {
      where: "Settings → System → Sound → " + dev,
      what: "Spatial sound",
      set: "Off",
      note: t(
        "Warzone, Fortnite and most shooters do their own 3D. Windows Sonic or Dolby Atmos on top makes footsteps sound like they come from the wrong place.",
        "Warzone, Fortnite y casi todos los shooters hacen su propio 3D. Windows Sonic o Dolby Atmos encima hacen que los pasos suenen de donde no son."
      ),
    },
    {
      where: "Settings → System → Sound → More sound settings → Communications",
      what: t("When Windows detects calls", "Cuando Windows detecta llamadas"),
      set: "Do nothing",
      note: t(
        "Otherwise Windows lowers your game every time Discord picks up your mic.",
        "Si no, Windows le baja el volumen al juego cada vez que Discord agarra tu micrófono."
      ),
    },
    { h: "Discord" },
    {
      where: "User Settings → Voice & Video",
      what: "Attenuation",
      set: "0%",
      note: t("So the game doesn't get quieter when someone talks.", "Para que el juego no baje cuando alguien habla."),
    },
    {
      where: "User Settings → Voice & Video",
      what: "Noise Suppression",
      set: "Krisp",
      note: t("Cleans up your keyboard and background noise for your team.", "Le limpia a tu equipo el ruido del teclado y de fondo."),
    },
    ...(head
      ? [
          { h: hs && hs[0] ? hs[0] : t("Your headset", "Tu headset") },
          ...(noApp
            ? [
                {
                  where: "equalizerapo.com + Peace",
                  what: t("Free EQ for any headset", "EQ gratis para cualquier headset"),
                  set: t("Install both", "Instala los dos"),
                  note: t(
                    "Equalizer APO does the work, Peace is the easy screen to use it. When installing, tick your headphones in the device list.",
                    "Equalizer APO hace el trabajo y Peace es la pantalla fácil para usarlo. Al instalar, marca tus audífonos en la lista de dispositivos."
                  ),
                },
              ]
            : state.ahs === "skullcandy"
            ? [
                {
                  where: "Skullcandy Gaming",
                  what: "Enhanced Sound Perception (E.S.P.)",
                  set: "On",
                  note: t(
                    "It tunes the sound to your hearing after a quick test. It isn't a 3D effect, so it doesn't clash with the game's 3D. There's no virtual surround to turn off in this app.",
                    "Ajusta el sonido a tu oído después de una prueba rápida. No es un efecto 3D, así que no choca con el 3D del juego. Este app no tiene surround virtual que apagar."
                  ),
                },
              ]
            : [
                {
                  where: app,
                  what: hs && hs[2] ? hs[2] : t("Virtual surround / 7.1", "Surround virtual / 7.1"),
                  set: "Off",
                  tag: "warn",
                  note: t(
                    "The game already does the 3D. Two 3D effects stacked make footsteps sound like they come from the wrong place.",
                    "El juego ya hace el 3D. Dos efectos 3D encima hacen que los pasos suenen de donde no son."
                  ),
                },
              ]),
          {
            where: noApp ? "Peace → " + t("10 bands", "10 bandas") : app + (state.ahs === "skullcandy" ? " → Equalizer → Custom" : " → EQ"),
            what: t("Footsteps EQ (starting point)", "EQ para pasos (punto de partida)"),
            set: t("See the values", "Mira los valores"),
            note:
              EQ_STEPS +
              t(
                ". Less bass so explosions don't cover the rest, a bit more where footsteps sound. If it distorts, lower the preamp 3–4 dB. Adjust by ear.",
                ". Menos bajos para que las explosiones no tapen lo demás y un poco más donde suenan los pasos. Si se distorsiona, baja el preamp 3–4 dB. Ajústalo a tu oído."
              ),
          },
          ...(state.ahs === "turtle"
            ? [
                {
                  where: "Turtle Beach Swarm II → Presets",
                  what: "Superhuman Hearing",
                  set: t("Try it", "Pruébalo"),
                  note: t("Turtle Beach's own footstep preset. Use it instead of the EQ above, not on top.", "El preset de pasos de Turtle Beach. Úsalo en vez del EQ de arriba, no encima."),
                },
              ]
            : []),
          ...(conn === "wireless"
            ? [
                {
                  where: t("Your headset", "Tu headset"),
                  what: t("Connection", "Conexión"),
                  set: t("USB dongle, not Bluetooth", "El dongle USB, no Bluetooth"),
                  tag: "warn",
                  note: t(
                    "Bluetooth adds delay, and the sound gets much worse when the mic is on.",
                    "Bluetooth añade retraso, y el sonido se pone mucho peor cuando el micrófono está prendido."
                  ),
                },
              ]
            : []),
          ...(conn === "wired"
            ? [
                {
                  where: t("Back of the PC", "Detrás de la PC"),
                  what: t("Where it's plugged in", "Dónde está conectado"),
                  set: t("Back panel, not the case's front jack", "Atrás, no al frente del case"),
                  note: t("The front jacks often pick up buzzing and noise.", "Los conectores del frente muchas veces cogen zumbido y ruido."),
                },
              ]
            : []),
        ]
      : [
          { h: t("Speakers", "Bocinas") },
          {
            where: t("Your setup", "Tu setup"),
            what: t("For shooters", "Para shooters"),
            set: t("Headphones if you can", "Audífonos si puedes"),
            note: t(
              "Speakers can't tell you if a footstep is behind or in front of you. Any decent pair of headphones beats them for that.",
              "Las bocinas no te dicen si un paso viene de atrás o de alante. Cualquier par de audífonos decente les gana en eso."
            ),
          },
        ]),
  ];
}

function checkRows() {
  const nv = (state.gpu || "").startsWith("NVIDIA"),
    gpu = state.gpu || t("your graphics card", "tu tarjeta de video");
  const ramOk =
    !(state.ramType === "ddr5" && state.ramSpeed && state.ramSpeed < 6000) &&
    !(state.ramType === "ddr4" && state.ramSpeed && state.ramSpeed < 3200);
  return [
    { h: t("Turn off anything recording", "Apaga lo que esté grabando") },
    {
      where: "Discord → User Settings → Clips → Enable Clips",
      what: "Discord Clips",
      set: "Off",
      note: t(
        "And stop Go Live while you play. Your squad will live.",
        "Y para el Go Live mientras juegas. Tu squad va a sobrevivir."
      ),
    },
    ...(nv
      ? [{ where: "NVIDIA App overlay (Alt+Z) → Instant Replay", what: "Instant Replay", set: "Off" }]
      : []),
    {
      where:
        state.win === "10"
          ? "Settings → Gaming → Captures → Record in the background while I'm playing a game"
          : "Settings → Gaming → Captures → Record what happened",
      what: t("Windows recording", "Grabación de Windows"),
      set: "Off",
    },
    { h: t("Make sure the game uses your graphics card", "Que el juego use tu tarjeta de video") },
    {
      where: t(
        "In the game → Display / Graphics → Display Adapter",
        "En el juego → Display / Graphics → Display Adapter"
      ),
      what: t("Graphics adapter", "Adaptador de gráficos"),
      set: gpu,
    },
    isLaptop()
      ? {
          where: t("Side or back of the laptop", "El lado o la parte de atrás del laptop"),
          what: t("External monitor", "Monitor externo"),
          set: "HDMI / USB-C (DisplayPort)",
          note: t(
            "If you use one. Use the HDMI port, or a USB-C port with a small DisplayPort or Thunderbolt icon next to it. To check: Windows Settings → System → Display → Advanced display; the refresh rate should show your monitor's full Hz.",
            "Si usas uno. Usa el puerto HDMI, o un USB-C que tenga al lado el iconito de DisplayPort o de Thunderbolt. Para revisar: Settings de Windows → System → Display → Advanced display; el refresh rate tiene que salir con todos los Hz de tu monitor."
          ),
        }
      : {
          where: t("Back of the PC", "Detrás de la PC"),
          what: t("Monitor cable", "Cable del monitor"),
          set: t("In the graphics card, not the motherboard", "En la tarjeta de video, no en la motherboard"),
          note: t("Same for every monitor you have.", "Lo mismo para todos los monitores que tengas."),
        },
    { h: t("RAM", "RAM") },
    isLaptop()
      ? {
          where: "Task Manager → Performance → Memory",
          what: t("Slots used", "Slots usados"),
          set: t("2 of 2 (dual channel)", "2 de 2 (dual channel)"),
          note: t(
            "Laptops don't let you change RAM speed, it runs at what the maker set. What does matter: one stick only (1 of 2) runs a lot slower. If yours says 1 of 2, adding a matching second stick is the best upgrade you can make.",
            "Los laptops no te dejan cambiar la velocidad de la RAM, corre a lo que puso el fabricante. Lo que sí importa: con una sola memoria (1 of 2) corre bastante más lenta. Si la tuya dice 1 of 2, ponerle una segunda igual es lo mejor que le puedes hacer."
          ),
        }
      : {
      where: "BIOS → EXPO (AMD) / XMP (Intel)",
      what: t("RAM at its rated speed", "RAM a su velocidad real"),
      set: "On",
      note: ramOk
        ? t(
            "Compare Task Manager → Performance → Memory → Speed with your RAM's rated speed.",
            "Compara Task Manager → Performance → Memory → Speed con la velocidad de tus memorias."
          )
        : t(
            "Your RAM looks slower than it should be: turn this on.",
            "Tu RAM parece estar más lenta de lo que debería: actívalo."
          ),
      tag: ramOk ? "" : "warn",
    },
    ...(isLaptop()
      ? [
          {
            where: "Task Manager → Performance → GPU 0 / GPU 1",
            what: t("Which GPU is busy in game", "Cuál GPU trabaja en el juego"),
            set: state.gpu || "NVIDIA / AMD",
            note: t(
              "Laptops have two: the integrated one and your graphics card. If the integrated one is at 90%+ and the other near 0, the game is on the wrong one (see Windows → Which GPU the game uses).",
              "Los laptops tienen dos: la integrada y tu tarjeta. Si la integrada está en 90%+ y la otra casi en 0, el juego está en la que no es (mira Windows → Qué GPU usa el juego)."
            ),
            tag: "warn",
          },
        ]
      : []),
    { h: t("Check while you play", "Revisa mientras juegas") },
    {
      where: "Task Manager (Ctrl+Shift+Esc) → Performance → GPU",
      what: "Video Encode",
      set: "0%",
      note: t("Above 0% = something is still recording.", "Más de 0% = algo sigue grabando."),
    },
    {
      where: "Task Manager → Performance → GPU",
      what: "3D",
      set: t("95–100% = the card is the limit", "95–100% = la tarjeta es el límite"),
      note: t(
        "Then lower game settings. Way lower than that? Something else is holding you back.",
        "Entonces toca bajar settings del juego. ¿Mucho más bajo? Otra cosa te está frenando."
      ),
    },
  ];
}

// Warnings for the "Your PC" section
function pcAlerts() {
  const A = [];
  if (state.win === "10")
    A.push([
      "warn",
      t(
        "<b>Windows 10 stopped getting security updates on October 14, 2025.</b> If your PC supports it, upgrade to Windows 11 (free).",
        "<b>Windows 10 dejó de recibir actualizaciones de seguridad el 14 de octubre de 2025.</b> Si tu PC lo soporta, pásate a Windows 11 (es gratis)."
      ),
    ]);
  if (state.disk === "hdd")
    A.push([
      "bad",
      t(
        "<b>Your games are on a hard drive (HDD).</b> New games (Call of Duty included) need an SSD; on an HDD you get stutters and textures loading late no matter your settings.",
        "<b>Tus juegos están en un disco duro (HDD).</b> Los juegos nuevos (Call of Duty incluido) necesitan un SSD; en un HDD vas a tener tirones y texturas que cargan tarde, no importa los settings."
      ),
    ]);
  if (isLaptop())
    A.push([
      "info",
      t(
        "<b>Laptop:</b> the same graphics card runs at very different power from one laptop to another (thin ones use less), so the FPS estimate assumes a gaming laptop plugged in and on its top mode. Send me your real FPS so I can fix it.",
        "<b>Laptop:</b> la misma tarjeta corre con energía muy distinta de un laptop a otro (las finitas usan menos), así que el FPS estimado asume un laptop de gaming conectado y en su modo más alto. Mándame tus FPS reales pa ajustarlo."
      ),
    ]);
  if (!isLaptop() && state.ramType === "ddr5" && state.ramSpeed && state.ramSpeed < 6000)
    A.push([
      "warn",
      t(
        "<b>Your RAM is running at " +
          state.ramSpeed +
          " MT/s.</b> If your sticks are rated for 6000, enable <b>EXPO</b> (AMD) or <b>XMP</b> (Intel) in the BIOS. It's free performance.",
        "<b>Tu RAM está corriendo a " +
          state.ramSpeed +
          " MT/s.</b> Si tus memorias son de 6000, activa <b>EXPO</b> (AMD) o <b>XMP</b> (Intel) en el BIOS. Es rendimiento gratis."
      ),
    ]);
  if (!isLaptop() && state.ramType === "ddr4" && state.ramSpeed && state.ramSpeed < 3200)
    A.push([
      "warn",
      t(
        "<b>Your DDR4 RAM is running at " +
          state.ramSpeed +
          " MT/s.</b> Enable <b>XMP/DOCP</b> in the BIOS so it runs at its rated speed (3200–3600).",
        "<b>Tu RAM DDR4 está corriendo a " +
          state.ramSpeed +
          " MT/s.</b> Activa <b>XMP/DOCP</b> en el BIOS para que corra a su velocidad real (3200–3600)."
      ),
    ]);
  const b = parseBoard(state.board),
    cv = cpuVendor();
  if (!isLaptop() && b && b.vendor && cv && b.vendor !== cv)
    A.push([
      "warn",
      t(
        "<b>Your motherboard (" +
          b.chipset +
          ") is for " +
          b.vendor +
          " CPUs, but you picked an " +
          cv +
          " CPU.</b> Double-check both.",
        "<b>Tu motherboard (" +
          b.chipset +
          ") es para CPUs " +
          b.vendor +
          ", pero escogiste un CPU " +
          cv +
          ".</b> Revisa los dos."
      ),
    ]);
  return A;
}

// Internet
// third field is the country group shown in the dropdown
const ISPS = [
  ["xfinity", "Xfinity", "us"],
  ["att", "AT&T", "us"],
  ["verizon", "Verizon Fios", "us"],
  ["spectrum", "Spectrum", "us"],
  ["tmobile", "T-Mobile Home Internet", "us"],
  ["rogers", "Rogers", "ca"],
  ["bell", "Bell", "ca"],
  ["bt", "BT", "uk"],
  ["virgin", "Virgin Media", "uk"],
  ["sky", "Sky", "uk"],
  ["starlink", "Starlink", "any"],
  ["other_isp", null, "any"],
];
const ISP_GROUPS = {
  us: ["United States", "Estados Unidos"],
  ca: ["Canada", "Canadá"],
  uk: ["United Kingdom", "Reino Unido"],
  any: ["Any country", "Cualquier país"],
};
const ROUTERS = [
  ["isp", null],
  ["eero", "eero"],
  ["nest", "Google Nest Wifi"],
  ["netgear", "NETGEAR (Nighthawk / Orbi)"],
  ["asus", "ASUS"],
  ["tplink", "TP-Link (Archer / Deco)"],
  ["other_router", null],
];
function ispName() {
  const x = ISPS.find((i) => i[0] === state.isp);
  return x && x[1] ? x[1] : t("your provider", "tu proveedor");
}

function internetRows() {
  const R = [],
    own = state.router && state.router !== "isp";
  // 1) Cable vs Wi-Fi
  R.push({ h: t("Connection", "Conexión") });
  if (state.conn === "wifi")
    R.push(
      {
        where: t("PC → Ethernet cable → router", "PC → cable Ethernet → router"),
        what: t("Play on cable, not Wi‑Fi", "Juega por cable, no por Wi‑Fi"),
        set: t("Cable (Cat 6)", "Cable (Cat 6)"),
        tag: "warn",
        note: t(
          "The biggest single fix: Wi‑Fi has ping spikes and packet loss even with full bars. A long Cat 6 cable costs about $10–20.",
          "Es el cambio que más ayuda: el Wi‑Fi tiene picos de ping y pierde paquetes aunque tenga buena señal. Un cable Cat 6 largo cuesta unos $10–20."
        ),
      },
      {
        where: t("If you can't run a cable", "Si no puedes tirar cable"),
        what: t("Powerline or MoCA adapters", "Adaptadores powerline o MoCA"),
        set: t("Only if no cable", "Solo si no hay cable"),
        note: t(
          "They use the house's power lines (powerline) or coax (MoCA). About $60–100, so try the cable first. MoCA is usually more stable.",
          "Usan los cables de la luz (powerline) o el coaxial (MoCA). Cuestan unos $60–100, así que prueba el cable primero. MoCA suele ser más estable."
        ),
      }
    );
  else
    R.push({
      where: "Task Manager (Ctrl+Shift+Esc) → Performance",
      what: t("Confirm you're on cable", "Confirma que estás por cable"),
      set: t("Shows Ethernet", "Dice Ethernet"),
      note: t(
        "If it says Wi‑Fi, the PC isn't using the cable.",
        "Si dice Wi‑Fi, la PC no está usando el cable."
      ),
    });
  if (state.router === "eero" || state.router === "nest" || state.router === "tplink")
    R.push({
      where: t("Which mesh unit the PC plugs into", "A qué unidad del mesh conectas la PC"),
      what: t("Mesh systems", "Sistemas mesh"),
      set: t("The closest one, or the main one", "La más cercana, o la principal"),
      note: t(
        "Best is the main unit (the one connected to the modem). A satellite unit still beats Wi‑Fi on the PC.",
        "Lo mejor es la unidad principal (la conectada al módem). Una satélite sigue siendo mejor que el Wi‑Fi en la PC."
      ),
    });

  // 2) Double NAT
  R.push(
    { h: t("Only one router (no double NAT)", "Un solo router (sin doble NAT)") },
    {
      where: "Command Prompt → tracert -d -h 3 8.8.8.8",
      what: t("Check for double NAT", "Revisa si tienes doble NAT"),
      set: t("Line 2 = public IP", "Línea 2 = IP pública"),
      note: t(
        "Line 1 is your router. If line 2 is also a private address (10.x.x.x, 192.168.x.x or 172.16–31.x.x), two boxes are acting as routers and the game gives you Moderate or Strict NAT.",
        "La línea 1 es tu router. Si la línea 2 también es una dirección privada (10.x.x.x, 192.168.x.x o 172.16–31.x.x), hay dos equipos haciendo de router y el juego te pone el NAT en Moderate o Strict."
      ),
    }
  );
  if (own) {
    const fix = {
      xfinity: {
        where: "http://10.0.0.1 → Gateway → At a Glance → Bridge Mode",
        set: "Enable",
        note: t(
          "Log in as admin (password on the gateway's sticker). The gateway's Wi‑Fi turns off and your router becomes the only one. Not available with Xfinity CyberSecure or Xfinity WiFi Extenders. To turn it off later you need a device on cable. If your modem is your own (no Wi‑Fi), skip this.",
          "Entra como admin (la contraseña está en la etiqueta del gateway). El Wi‑Fi del gateway se apaga y tu router queda como el único. No está disponible con Xfinity CyberSecure ni con los Xfinity WiFi Extenders. Para apagarlo después necesitas un equipo conectado por cable. Si el módem es tuyo (sin Wi‑Fi), sáltate esto."
        ),
      },
      att: {
        where: "http://192.168.1.254 → Firewall → IP Passthrough",
        set: "Allocation Mode: Passthrough · DHCPS-fixed",
        note: t(
          "Pick your router as the passthrough device (by its MAC address), save and restart. Menu names can change a little by gateway model. You'll need the Device Access Code on the gateway's sticker.",
          "Escoge tu router como el equipo de passthrough (por su MAC address), guarda y reinicia. Los nombres pueden cambiar un poco según el modelo del gateway. Te va a pedir el Device Access Code de la etiqueta del gateway."
        ),
      },
      verizon: {
        where: t("Your router → Ethernet → Fios ONT", "Tu router → Ethernet → ONT de Fios"),
        set: t("Router plugged straight into the ONT", "Router conectado directo al ONT"),
        note: t(
          "Works on internet-only plans. With Fios TV, keep the Verizon router and put yours in bridge / access point mode instead (see the row below).",
          "Funciona en planes de solo internet. Si tienes Fios TV, deja el router de Verizon y pon el tuyo en modo bridge / access point (ver la línea de abajo)."
        ),
      },
      spectrum: {
        where: t("Your router → Ethernet → Spectrum modem", "Tu router → Ethernet → módem de Spectrum"),
        set: t("Replace the Spectrum router", "Reemplaza el router de Spectrum"),
        note: t(
          "Spectrum usually gives a separate modem and router. Unplug their router, connect yours to the modem, then restart the modem (unplug it 2 minutes).",
          "Spectrum normalmente da un módem y un router aparte. Desconecta el router de ellos, conecta el tuyo al módem y reinicia el módem (desconéctalo 2 minutos)."
        ),
      },
      tmobile: {
        where: t("T-Mobile gateway", "Gateway de T-Mobile"),
        set: t("No bridge mode", "No tiene bridge mode"),
        note: t(
          "The gateway can't be bridged, so a router behind it is always double NAT. Plug the PC straight into the gateway, or put your router in bridge / access point mode (row below).",
          "El gateway no se puede poner en bridge, así que un router detrás siempre queda con doble NAT. Conecta la PC directo al gateway, o pon tu router en modo bridge / access point (línea de abajo)."
        ),
      },
      starlink: {
        where: "Starlink app → Settings → Bypass mode",
        set: "On",
        note: t(
          "Turns off the Starlink router so yours does the work. To undo it you have to factory reset the Starlink router.",
          "Apaga el router de Starlink para que el tuyo haga el trabajo. Para deshacerlo tienes que hacerle factory reset al router de Starlink."
        ),
      },
      rogers: {
        where: "http://10.0.0.1 → Gateway → At a Glance → Bridge Mode",
        set: "Enable",
        note: t(
          "Log in as admin (password on the gateway's sticker) and wait about 90 seconds. The gateway's Wi‑Fi and WiFi Boost Pods turn off and only one of its Ethernet ports keeps working. If your Rogers TV boxes use the gateway's Wi‑Fi, don't bridge: use the row below instead.",
          "Entra como admin (la contraseña está en la etiqueta del gateway) y espera unos 90 segundos. El Wi‑Fi del gateway y los WiFi Boost Pods se apagan, y solo uno de sus puertos Ethernet sigue funcionando. Si tus cajas de TV de Rogers usan el Wi‑Fi del gateway, no lo pongas en bridge: usa la línea de abajo."
        ),
      },
      bell: {
        where: t("Hub settings page: http://192.168.2.1", "Página de settings del hub: http://192.168.2.1"),
        set: "Advanced DMZ: On → " + t("pick your router", "escoge tu router"),
        note: t(
          "The Giga Hub has no bridge mode; Advanced DMZ is the closest thing. Turn off the hub's Wi‑Fi and leave your router's internet login blank (automatic IP). If it drops, reboot both. Check that your Fibe TV boxes still work. Another way: enter your Bell 'b1' username and password in your router as PPPoE.",
          "El Giga Hub no tiene bridge mode; lo más parecido es Advanced DMZ. Apaga el Wi‑Fi del hub y deja en blanco el login de internet de tu router (IP automática). Si se cae, reinicia los dos. Revisa que las cajas de Fibe TV sigan funcionando. Otra forma: pon tu usuario 'b1' y la contraseña de Bell en tu router como PPPoE."
        ),
      },
      virgin: {
        where: "http://192.168.0.1 → Super Hub → Modem Mode → Enable Modem Mode → Apply Changes",
        set: "Modem Mode",
        note: t(
          "Use the settings password on the base of the Hub, not the Wi‑Fi one. Works on Hub 3, 4 and 5 (not 5x). After that the Hub is at 192.168.100.1. Intelligent WiFi and Pods stop working until you turn it off.",
          "Usa la contraseña de settings que está en la base del Hub, no la del Wi‑Fi. Funciona en el Hub 3, 4 y 5 (no en el 5x). Después el Hub queda en 192.168.100.1. El Intelligent WiFi y los Pods dejan de funcionar hasta que lo apagues."
        ),
      },
      bt: {
        where: t("Your router → Internet / WAN settings", "Tu router → settings de Internet / WAN"),
        set: "PPPoE · bthomehub@btbroadband.com · " + t("password: BT", "contraseña: BT"),
        note: t(
          "The BT hub has no bridge mode, so your router replaces it. Full Fibre: plug your router straight into the fibre box (ONT). Part fibre needs a router with a VDSL modem and VLAN 101. If you need the BT phone service, keep the hub and use the row below.",
          "El hub de BT no tiene bridge mode, así que tu router lo reemplaza. Full Fibre: conecta tu router directo a la caja de fibra (ONT). Part fibre necesita un router con módem VDSL y VLAN 101. Si usas el teléfono de BT, deja el hub y usa la línea de abajo."
        ),
      },
      sky: {
        where: t("Your router → Internet / WAN settings", "Tu router → settings de Internet / WAN"),
        set: "Automatic IP + DHCP Option 61",
        note: t(
          "Sky hubs have no modem mode, so your router replaces the hub, and it has to support DHCP Option 61 (most ASUS and NETGEAR do). Sky's help forum explains how to get your Option 61 login. You lose the Sky Talk landline; if you need it, keep the hub and use the row below.",
          "Los hubs de Sky no tienen modo módem, así que tu router reemplaza el hub y tiene que aceptar DHCP Option 61 (la mayoría de ASUS y NETGEAR lo aceptan). En el foro de ayuda de Sky explican cómo sacar tu login de Option 61. Pierdes el teléfono de Sky Talk; si lo necesitas, deja el hub y usa la línea de abajo."
        ),
      },
      other_isp: {
        where: t("Your provider's modem/gateway settings", "Settings del módem/gateway de tu proveedor"),
        set: "Bridge mode / IP Passthrough",
        note: t(
          "Search your gateway model with 'bridge mode'. If it doesn't have it, use the row below.",
          "Busca el modelo de tu gateway con 'bridge mode'. Si no lo tiene, usa la línea de abajo."
        ),
      },
    }[state.isp || "other_isp"];
    R.push(Object.assign({ what: t("Make your router the only router", "Que tu router sea el único") }, fix));
    if (state.router === "eero")
      R.push({
        where: "eero app → Settings → Advanced networking → DHCP & NAT",
        what: t("Other option: eero in bridge mode", "Otra opción: eero en bridge mode"),
        set: t("Only if the step above isn't possible", "Solo si no puedes hacer lo de arriba"),
        note: t(
          "Then the provider's box is the router and eero only does Wi‑Fi. You lose eero Plus features (security, ad blocking, filters).",
          "Así el equipo del proveedor es el router y el eero solo hace el Wi‑Fi. Pierdes las funciones de eero Plus (seguridad, bloqueo de anuncios, filtros)."
        ),
      });
    else
      R.push({
        where: t("Your router's settings → Operation mode", "Settings de tu router → modo de operación"),
        what: t(
          "Other option: your router in access point mode",
          "Otra opción: tu router en modo access point"
        ),
        set: t("Only if the step above isn't possible", "Solo si no puedes hacer lo de arriba"),
        note: t(
          "Then the provider's box is the only router and yours only does Wi‑Fi.",
          "Así el equipo del proveedor es el único router y el tuyo solo hace el Wi‑Fi."
        ),
      });
  } else if (state.router === "isp")
    R.push({
      where: t("Only your provider's gateway", "Solo el gateway de tu proveedor"),
      what: t("No double NAT", "Sin doble NAT"),
      set: t("Nothing to do", "No tienes que hacer nada"),
      note: t(
        "With a single box there's only one router. Just check UPnP below.",
        "Con un solo equipo hay un solo router. Solo revisa el UPnP abajo."
      ),
    });

  // 3) Router settings
  R.push({ h: t("Router settings", "Settings del router") });
  const upnp = {
    eero: [
      "eero app → Settings → Advanced networking → UPnP",
      t("On by default; just confirm.", "Viene activado; solo confírmalo."),
    ],
    nest: ["Google Home app → Wifi → Settings → Advanced Networking → UPnP", ""],
    netgear: [
      "http://routerlogin.net → ADVANCED → Advanced Setup → UPnP → Turn UPnP On",
      t(
        "Orbi and the Nighthawk app can show it in a different place.",
        "En Orbi y en la app Nighthawk puede estar en otro lugar."
      ),
    ],
    asus: ["Router page → WAN → Internet Connection → Basic Config → Enable UPnP", ""],
    tplink: [
      "Archer: http://tplinkwifi.net → Advanced → NAT Forwarding → UPnP · Deco app → More → Advanced → NAT Forwarding → UPnP",
      "",
    ],
    isp: [
      t("Your gateway's app or settings page → UPnP", "App o página de settings del gateway → UPnP"),
      t("The name and place change by provider.", "El nombre y el lugar cambian según el proveedor."),
    ],
    other_router: [
      t("Your router's app or settings page → UPnP", "App o página de settings del router → UPnP"),
      "",
    ],
  }[state.router || "other_router"];
  R.push({
    where: upnp[0],
    what: t("UPnP (gives you Open NAT)", "UPnP (te da NAT Open)"),
    set: "On",
    note:
      (upnp[1] ? upnp[1] + " " : "") +
      t(
        "Lets the game open its own ports, so you connect faster and party/chat work.",
        "Deja que el juego abra sus puertos, para que conecte más rápido y el party y el chat funcionen."
      ),
  });
  if (state.router === "asus")
    R.push({
      where: "Router page → Adaptive QoE → QoS Switch → Gaming Mode",
      what: t("Prioritize games", "Prioridad a los juegos"),
      set: "On",
      note: t(
        "Older firmware calls it Adaptive QoS → Games. Helps when someone else at home is streaming or downloading.",
        "En firmware viejo se llama Adaptive QoS → Games. Ayuda cuando alguien más en la casa está viendo videos o bajando cosas."
      ),
    });
  else
    R.push({
      where: t(
        "Your router → QoS / Smart Queue / SQM (if it has it)",
        "Tu router → QoS / Smart Queue / SQM (si lo tiene)"
      ),
      what: t("Prioritize games", "Prioridad a los juegos"),
      set: t("Only if the test below gives C or worse", "Solo si la prueba de abajo da C o peor"),
      note: t(
        "Not every router has it. If yours doesn't and the test is bad, ask before buying anything.",
        "No todos los routers lo tienen. Si el tuyo no lo tiene y la prueba sale mal, pregunta antes de comprar algo."
      ),
    });

  // 4) Test
  R.push(
    { h: t("Test it", "Pruébalo") },
    {
      where: t("Google: Waveform bufferbloat test", "Google: Waveform bufferbloat test"),
      what: t("Ping under load", "Ping con la red ocupada"),
      set: t("Grade A or B", "Nota A o B"),
      note: t(
        "C or worse means your ping jumps when someone at home uses the internet. That's what QoS fixes.",
        "C o peor quiere decir que el ping se dispara cuando alguien en la casa usa el internet. Eso es lo que arregla el QoS."
      ),
    },
    {
      where: t("In the game → network / telemetry settings", "En el juego → settings de red / telemetría"),
      what: t("NAT type and packet loss", "Tipo de NAT y pérdida de paquetes"),
      set: t("NAT Open · 0% packet loss", "NAT Open · 0% de pérdida"),
      note: t(
        "Packet loss on cable with everything above done = call your provider.",
        "Si pierdes paquetes por cable después de hacer todo esto, llama a tu proveedor."
      ),
    },
    {
      where: t("Before you play", "Antes de jugar"),
      what: t("Pause big downloads", "Pausa las descargas grandes"),
      set: t("Launchers, OneDrive/iCloud, Windows Update", "Launchers, OneDrive/iCloud, Windows Update"),
      note: t(
        "Speed matters less than you think: 20–30 Mbps is plenty for online games.",
        "La velocidad importa menos de lo que crees: 20–30 Mbps sobran para jugar en línea."
      ),
    },
    {
      where: t("Don't bother", "No pierdas el tiempo"),
      what: t(
        "Changing DNS, 'game boosters', gaming VPNs",
        "Cambiar el DNS, 'game boosters', VPNs para gaming"
      ),
      set: t("Skip", "Sáltalo"),
      note: t("They don't lower your in-game ping.", "No te bajan el ping en el juego."),
    }
  );
  return R;
}
function internetAlerts() {
  const A = [];
  if (state.isp === "tmobile" || state.isp === "starlink")
    A.push([
      "info",
      t(
        "<b>" +
          ispName() +
          " usually shares one public IP among many customers (CGNAT).</b> You may see Moderate NAT even with everything set right. It's the provider, not your setup.",
        "<b>" +
          ispName() +
          " normalmente comparte una IP pública entre muchos clientes (CGNAT).</b> Puede que te salga NAT Moderate aunque todo esté bien configurado. Es el proveedor, no tu equipo."
      ),
    ]);
  return A;
}

// BIOS (safe settings only: no overclocking, no voltages)
function isRaptorLake() {
  return /Intel Core i[579]-1[34]\d{3}/.test(state.cpu || "");
}
function laptopBiosRows() {
  return [
    { h: t("Laptop BIOS", "BIOS del laptop") },
    {
      where: t("Restart the laptop and tap the key", "Reinicia el laptop y dale a la tecla varias veces"),
      what: t("Enter the BIOS", "Entrar al BIOS"),
      set: "F2",
      note: t(
        "Most laptops use F2. HP uses F10, Lenovo can also use the small Novo button. Laptop BIOS menus have very few options, and that's fine: almost everything is in Windows and the maker's app.",
        "La mayoría de los laptops usan F2. HP usa F10, en Lenovo también puede ser el botoncito Novo. Los BIOS de laptop tienen muy pocas opciones, y está bien: casi todo está en Windows y en el app del fabricante."
      ),
    },
    {
      where: t("BIOS → Graphics / Display mode (if it's there)", "BIOS → Graphics / Display mode (si sale)"),
      what: t("GPU mode", "Modo de GPU"),
      set: "Discrete / dGPU",
      note: t(
        "Some laptops put the MUX switch here instead of the app. Not there? Use the one in Windows → Laptop.",
        "Algunos laptops ponen el MUX switch aquí en vez del app. ¿No sale? Usa el de Windows → Laptop."
      ),
    },
    { h: t("Update the BIOS?", "¿Actualizar el BIOS?") },
    {
      where: t(
        "Maker's app (MyASUS, Lenovo Vantage, HP Support Assistant, Dell SupportAssist, MSI Center) or the support page for your exact model",
        "App del fabricante (MyASUS, Lenovo Vantage, HP Support Assistant, Dell SupportAssist, MSI Center) o la página de soporte de tu modelo exacto"
      ),
      what: t("BIOS update", "Actualización del BIOS"),
      set: t("Plugged in, battery charged", "Conectado, batería cargada"),
      tag: "warn",
      note: t(
        "Only from the maker. Don't unplug it or close the lid while it updates. If everything works fine, you don't have to.",
        "Solo del fabricante. No lo desconectes ni lo cierres mientras actualiza. Si todo funciona bien, no tienes que hacerlo."
      ),
    },
    { h: t("Leave alone", "No lo toques") },
    {
      where: t("Overclocking, undervolting, voltages", "Overclock, undervolt, voltajes"),
      what: t("Not part of this guide", "No es parte de esta guía"),
      set: "Auto",
      note: t(
        "A laptop is already limited by heat, and if it won't start you can't just clear the CMOS like on a desktop.",
        "Un laptop ya está limitado por el calor, y si no prende no es tan fácil resetear el CMOS como en una PC."
      ),
    },
  ];
}
function biosRows() {
  if (isLaptop()) return laptopBiosRows();
  const b = parseBoard(state.board),
    brand = b && b.brand,
    cv = cpuVendor() || (b && b.vendor);
  const prof = cv === "AMD" ? "EXPO" : cv === "Intel" ? "XMP" : "EXPO / XMP";
  const nv = (state.gpu || "").startsWith("NVIDIA");
  const R = [];
  // How to get in
  R.push(
    { h: t("Before you start", "Antes de empezar") },
    {
      where: t("Restart the PC and tap Delete", "Reinicia la PC y dale a Delete varias veces"),
      what: t("Enter the BIOS", "Entrar al BIOS"),
      set: brand === "ASRock" || brand === "ASUS" ? "Delete / F2" : "Delete",
      note:
        (brand === "ASUS"
          ? t(
              "It opens in EZ Mode; F7 switches to Advanced Mode. ",
              "Abre en EZ Mode; F7 cambia a Advanced Mode. "
            )
          : "") + t("F10 saves and restarts.", "F10 guarda y reinicia."),
    }
  );
  // RAM profile
  const ram = {
    ASUS: [
      "Advanced (F7) → Ai Tweaker → Ai Overclock Tuner → " + prof + " I",
      t(
        "If your kit is the other type (XMP on AMD or EXPO on Intel), pick DOCP. On ROG Crosshair / Maximus boards the tab is called Extreme Tweaker.",
        "Si tus memorias son del otro tipo (XMP en AMD o EXPO en Intel), escoge DOCP. En las ROG Crosshair / Maximus la pestaña se llama Extreme Tweaker."
      ),
    ],
    MSI: [
      "EZ Mode → " + (cv === "AMD" ? "A-XMP/ EXPO Profile" : "XMP Profile") + " → Profile 1",
      t(
        "In Advanced (F7) it's under OC → " + (cv === "AMD" ? "EXPO" : "Extreme Memory Profile (XMP)") + ".",
        "En Advanced (F7) está en OC → " + (cv === "AMD" ? "EXPO" : "Extreme Memory Profile (XMP)") + "."
      ),
    ],
    Gigabyte: [
      "Advanced (F2) → Tweaker → " + (cv === "AMD" ? "XMP/EXPO Profile" : "Extreme Memory Profile (X.M.P.)") + " → Profile1",
      "",
    ],
    ASRock: [
      "Advanced (F6) → OC Tweaker → DRAM Profile Configuration → DRAM Profile Setting → " + prof + " profile",
      "",
    ],
  }[brand] || [
    t(
      "Look for " + prof + " (EZ Mode) or the memory / overclocking tab",
      "Busca " + prof + " (EZ Mode) o la pestaña de memoria / overclocking"
    ),
    t(
      "Put your motherboard in Edit specs to see the exact menu.",
      "Pon tu motherboard en Cambiar specs para ver el menú exacto."
    ),
  ];
  R.push(
    { h: t("RAM at its rated speed", "RAM a su velocidad real") },
    {
      where: ram[0],
      what: prof + t(" profile", " (perfil de memoria)"),
      set: "Profile 1 / " + prof + " I",
      note:
        (ram[1] ? ram[1] + " " : "") +
        t(
          "Check after: Task Manager → Performance → Memory → Speed should match your kit. If the PC won't start, Clear CMOS.",
          "Revisa después: Task Manager → Performance → Memory → Speed tiene que ser la de tus memorias. Si la PC no prende, Clear CMOS."
        ),
    },
    {
      where: "Task Manager → Performance → Memory → Slots used",
      what: t("Dual channel", "Dual channel"),
      set: t("2 sticks in the right slots", "2 memorias en los slots correctos"),
      note: t(
        "With 2 sticks on a 4-slot board, they go in the 2nd and 4th slot counting from the CPU. The board has the names printed next to the slots: look for A2 and B2 (or DIMM_A2 / DIMM_B2).",
        "Con 2 memorias en una board de 4 slots, van en el 2do y 4to slot contando desde el CPU. La board tiene los nombres impresos al lado de los slots: busca A2 y B2 (o DIMM_A2 / DIMM_B2)."
      ),
    }
  );
  // Resizable BAR
  const rebar = {
    ASUS: [
      "Advanced (F7) → Advanced → PCI Subsystem Settings → Above 4G Decoding → Enabled, then ReSize BAR Support → Enabled",
      t(
        "Advanced Mode also has a ReSize BAR button on the top bar. If it won't turn on: Boot → CSM (Compatibility Support Module) → Disabled.",
        "El Advanced Mode también tiene un botón de ReSize BAR en la barra de arriba. Si no se activa: Boot → CSM (Compatibility Support Module) → Disabled."
      ),
    ],
    ASRock: [
      "Advanced (F6) → Advanced → PCI Configuration → Above 4G Decoding → Enabled, then Re-Size BAR Support → Enabled",
      t("CSM must be off: Boot → CSM → Disabled.", "El CSM tiene que estar apagado: Boot → CSM → Disabled."),
    ],
    MSI: [
      "Advanced (F7) → Settings → Advanced → Above 4G memory/ Crypto Currency mining → Enabled, then Re-Size BAR Support → Enabled",
      t(
        "CSM must be off: Settings → Advanced → Power Management Setup → BIOS UEFI/ CSM Mode → UEFI.",
        "El CSM tiene que estar apagado: Settings → Advanced → Power Management Setup → BIOS UEFI/ CSM Mode → UEFI."
      ),
    ],
    Gigabyte: [
      "Advanced (F2) → Settings → IO Ports → Above 4G Decoding → Enabled, then Re-Size BAR Support → Enabled",
      t("CSM must be off: Boot → CSM Support → Disabled.", "El CSM tiene que estar apagado: Boot → CSM Support → Disabled."),
    ],
  }[brand] || [
    t(
      "Turn CSM off, then Above 4G Decoding + Re-Size BAR Support → Enabled",
      "Apaga el CSM y después Above 4G Decoding + Re-Size BAR Support → Enabled"
    ),
    t(
      "AMD calls it Smart Access Memory. Add your motherboard in Edit specs to get the exact menu.",
      "AMD le dice Smart Access Memory. Pon tu motherboard en Cambiar specs para ver el menú exacto."
    ),
  ];
  R.push(
    { h: "Resizable BAR" },
    {
      where: nv
        ? "NVIDIA Control Panel → Help → System Information → Resizable BAR"
        : "GPU-Z → Resizable BAR",
      what: t("Check first: maybe it's already on", "Revisa primero: puede que ya esté activado"),
      set: t("Yes / Enabled = skip this part", "Yes / Enabled = sáltate esta parte"),
    },
    {
      where: "Win+R → msinfo32 → BIOS Mode",
      what: t("Must say UEFI before touching CSM", "Tiene que decir UEFI antes de tocar el CSM"),
      set: "UEFI",
      tag: "warn",
      note: t(
        "If it says Legacy, STOP: turning CSM off will make the PC not find Windows. Leave Resizable BAR alone.",
        "Si dice Legacy, PARA: si apagas el CSM la PC no va a encontrar Windows. Deja el Resizable BAR quieto."
      ),
    },
    {
      where: rebar[0],
      what: t("Turn on Resizable BAR", "Activa el Resizable BAR"),
      set: "On",
      note:
        rebar[1] +
        " " +
        t(
          "Older cards (before RTX 30 / RX 6000) don't support it.",
          "Las tarjetas viejas (antes de RTX 30 / RX 6000) no lo soportan."
        ),
    }
  );
  // BIOS update
  const flash = {
    ASUS: "Advanced (F7) → Tool → ASUS EZ Flash 3 Utility",
    MSI: "M-FLASH (button in EZ Mode)",
    Gigabyte: "Q-Flash (F8 in Advanced Mode)",
    ASRock: "Advanced (F6) → Tool → Instant Flash",
  }[brand];
  R.push(
    { h: t("BIOS update", "Actualizar el BIOS") },
    {
      where: t("msinfo32 → BIOS Version/Date", "msinfo32 → BIOS Version/Date"),
      what: t("When to update", "Cuándo actualizar"),
      set: t("Older than ~1 year, or problems", "Más de ~1 año, o si tienes problemas"),
      note: isRaptorLake()
        ? t(
            "Your Intel 13th/14th gen CPU needs a BIOS with Intel's stability fix (microcode 0x12F or newer). Do this one.",
            "Tu CPU Intel de 13ra/14ta gen necesita un BIOS con el arreglo de estabilidad de Intel (microcode 0x12F o más nuevo). Este sí hazlo."
          )
        : t("If everything works fine, you don't have to.", "Si todo funciona bien, no tienes que hacerlo."),
      tag: isRaptorLake() ? "warn" : "",
    },
    {
      where:
        (flash ? flash + t(" (in the BIOS)", " (en el BIOS)") + " · " : "") +
        t(
          "download from the maker's support page for your exact model",
          "bájalo de la página de soporte del fabricante, de tu modelo exacto"
        ),
      what: t("How", "Cómo"),
      set: t("USB drive (FAT32)", "USB (FAT32)"),
      tag: "warn",
      note: t(
        "Never turn off the PC while it updates. It resets your BIOS settings, so turn EXPO/XMP and Resizable BAR on again after. Skip beta versions.",
        "Nunca apagues la PC mientras actualiza. Te resetea los settings del BIOS, así que vuelve a activar EXPO/XMP y Resizable BAR después. No uses versiones beta."
      ),
    }
  );
  // Leave alone
  R.push(
    { h: t("Leave alone", "No lo toques") },
    {
      where: t("Overclocking, PBO, undervolting, voltages", "Overclock, PBO, undervolt, voltajes"),
      what: t("Not part of this guide", "No es parte de esta guía"),
      set: "Auto",
      note: t(
        "Small gains, real risk of crashes or damage. Everything above is safe; this isn't.",
        "Ganas poco y te arriesgas a que se cuelgue o se dañe algo. Todo lo de arriba es seguro; esto no."
      ),
    }
  );
  return R;
}
function biosAlerts() {
  const A = [],
    b = parseBoard(state.board);
  // Safety net first: it applies to every step on this page, so it's a note, not a step
  if (!isLaptop())
    A.push([
      "warn",
      t(
        "<b>If the PC doesn't start after a change:</b> turn it off and unplug it. If the back of the PC has a button labeled <b>CLR CMOS</b> (or Clear CMOS), hold it for 5 seconds. If it doesn't have one, take out the round coin battery on the motherboard, wait 5 minutes and put it back. That puts the BIOS back to defaults. Change one thing at a time so you know what caused it.",
        "<b>Si la PC no prende después de un cambio:</b> apágala y desconéctala. Si atrás tiene un botón que dice <b>CLR CMOS</b> (o Clear CMOS), déjalo apretado 5 segundos. Si no tiene, sácale a la motherboard la batería redonda como de reloj, espera 5 minutos y vuélvela a poner. Eso pone el BIOS en default. Cambia una cosa a la vez para saber qué fue."
      ),
    ]);
  if (!isLaptop() && (!b || !b.brand))
    A.push([
      "info",
      t(
        "<b>Add your motherboard in Edit specs</b> to see the exact menus for ASUS, MSI, Gigabyte or ASRock. Without it you get the general names.",
        "<b>Pon tu motherboard en Cambiar specs</b> para ver los menús exactos de ASUS, MSI, Gigabyte o ASRock. Sin eso te salen los nombres generales."
      ),
    ]);
  A.push([
    "info",
    t(
      "Menu names change a little between BIOS versions. If something isn't where it says, open a ticket in <b>#support</b> on the Spicy Tweaks Discord with a photo of your BIOS screen, and I'll tell you where it is.",
      "Los nombres de los menús cambian un poco entre versiones del BIOS. Si algo no está donde dice, abre un ticket en <b>#support</b> en el Discord de Spicy Tweaks con una foto de la pantalla del BIOS, y te digo dónde está."
    ),
  ]);
  return A;
}

// Advanced (opt-in, at your own risk)
function isRyzenCO() {
  return (
    /AMD Ryzen \d (5\d{3}|7\d{3}|9\d{3})/.test(state.cpu || "") &&
    !/Ryzen \d 5\d{3}G|Ryzen \d 8\d{3}G/.test(state.cpu || "")
  );
}
function laptopAdvancedRows() {
  return [
    { h: t("Laptop", "Laptop") },
    {
      where: t("Your laptop maker's app", "El app del fabricante de tu laptop"),
      what: t("Fan / performance mode", "Modo de abanicos / rendimiento"),
      set: "Turbo / Performance",
      note: LAPTOP_APPS + t(
        "On a laptop this is the safe 'overclock': the maker already tested it. Some apps also have a manual mode with sliders; if you touch them, small steps and watch temperatures.",
        "En un laptop este es el 'overclock' seguro: el fabricante ya lo probó. Algunos apps también tienen un modo manual con sliders; si los tocas, poquito a poco y vigila las temperaturas."
      ),
    },
    {
      where: t("Graphics card and CPU tuning", "Ajustes de la tarjeta y el CPU"),
      what: t("Not recommended on a laptop", "No lo recomiendo en un laptop"),
      set: t("Leave at default", "Déjalo en default"),
      note: t(
        "A laptop is limited by heat and power, not by clocks. Pushing it harder usually means more heat and it slows itself down anyway.",
        "Un laptop está limitado por el calor y la energía, no por la velocidad. Empujarlo más normalmente es más calor y se pone lento solo de todas formas."
      ),
    },
    { h: t("What really helps", "Lo que de verdad ayuda") },
    {
      where: t("Laptop cooling pad, or raise the back", "Base con abanicos, o levántale la parte de atrás"),
      what: t("More air underneath", "Más aire por debajo"),
      set: t("Recommended", "Recomendado"),
      note: t(
        "Cooler laptop = holds its speed longer.",
        "Laptop más fría = aguanta su velocidad más tiempo."
      ),
    },
    {
      where: t("Fan vents", "Las rejillas de los abanicos"),
      what: t("Dust", "Polvo"),
      set: t("Clean every few months", "Límpialas cada par de meses"),
      note: t(
        "Compressed air in short bursts with the laptop off. If it's still under warranty, don't open it.",
        "Aire comprimido en ráfagas cortas con el laptop apagado. Si todavía tiene garantía, no lo abras."
      ),
    },
    {
      where: t("Temperatures while playing", "Temperaturas mientras juegas"),
      what: t("Watch them (HWiNFO, or the maker's app)", "Vigílalas (HWiNFO, o el app del fabricante)"),
      set: t("CPU and GPU under ~90°C", "CPU y GPU bajo ~90°C"),
      note: t(
        "Laptops run hotter than desktops; that's normal. Always near the top? Clean the vents and check the airflow.",
        "Los laptops corren más calientes que una PC; eso es normal. ¿Siempre cerca del tope? Limpia las rejillas y revisa la ventilación."
      ),
    },
  ];
}
function advancedRows() {
  if (isLaptop()) return laptopAdvancedRows();
  const g = state.gpu || "",
    nv = g.startsWith("NVIDIA"),
    amdG = g.startsWith("AMD"),
    cv = cpuVendor();
  const b = parseBoard(state.board),
    brand = b && b.brand;
  const R = [];
  // 1) GPU: one-click, the vendor tests it for you
  R.push({
    h: t("Graphics card: automatic (lowest risk)", "Tarjeta de video: automático (lo menos riesgoso)"),
  });
  if (nv)
    R.push(
      {
        where: "NVIDIA App → Performance → Automatic tuning",
        what: t(
          "NVIDIA tests your card and applies a stable overclock",
          "NVIDIA prueba tu tarjeta y le pone un overclock estable"
        ),
        set: "On",
        note: t(
          "Takes a while (the screen may flicker); don't game during the scan. It re-checks itself every month. Turn it off to go back to stock.",
          "Se tarda un rato (la pantalla puede parpadear); no juegues mientras escanea. Se revisa sola cada mes. Apágalo para volver a como venía."
        ),
      },
      {
        where: "NVIDIA App → Performance → Performance Limits",
        what: t("Power / temperature sliders", "Sliders de energía / temperatura"),
        set: t("Leave them alone", "No los toques"),
        note: t(
          "They change the card right away, even with automatic tuning off. More heat and power for little gain.",
          "Cambian la tarjeta al instante, aunque el automatic tuning esté apagado. Más calor y consumo por poca ganancia."
        ),
      }
    );
  else if (amdG)
    R.push({
      where: "AMD Software: Adrenalin → Performance → Tuning → GPU",
      what: t("Automatic tuning", "Tuning automático"),
      set: "Undervolt GPU",
      note: t(
        "Lower voltage, same clocks: cooler and often a bit faster. 'Overclock GPU' also exists but gives less. Skip 'Overclock VRAM'. Pick Default to undo.",
        "Menos voltaje, misma velocidad: más fría y muchas veces un poco más rápida. También está 'Overclock GPU' pero da menos. No uses 'Overclock VRAM'. Escoge Default para deshacerlo."
      ),
    });
  else
    R.push({
      where: g
        ? t("Intel Graphics Software", "Intel Graphics Software")
        : t("Pick your graphics card in Edit specs", "Escoge tu tarjeta en Cambiar specs"),
      what: t("No automatic tuning recommended here", "Aquí no recomendamos tuning automático"),
      set: t("Leave at default", "Déjalo en default"),
    });

  // 2) CPU
  R.push({ h: t("Processor", "Procesador") });
  if (cv === "AMD" && isRyzenCO()) {
    const co =
      {
        ASUS: "Advanced (F7) → Ai Tweaker → Curve Optimizer → All Cores",
        MSI: "Advanced (F7) → OC → Advanced CPU Configuration → AMD Overclocking → Precision Boost Overdrive → Advanced → Curve Optimizer → All Cores",
        Gigabyte: "Advanced (F2) → Tweaker → Advanced CPU Settings → Precision Boost Overdrive → Curve Optimizer → All Cores",
        ASRock: "Advanced (F6) → Advanced → AMD Overclocking → Precision Boost Overdrive → Curve Optimizer → All Cores",
      }[brand] ||
      t(
        "BIOS → AMD Overclocking / Precision Boost Overdrive → Curve Optimizer → All Cores",
        "BIOS → AMD Overclocking / Precision Boost Overdrive → Curve Optimizer → All Cores"
      );
    R.push(
      {
        where: co,
        what: t(
          "Curve Optimizer (undervolt): runs cooler, can hold boost a bit longer",
          "Curve Optimizer (undervolt): corre más frío y puede sostener la velocidad un poco más"
        ),
        set: "All Core Curve Optimizer Sign: Negative · Magnitude: 10",
        tag: "warn",
        note:
          (brand === "ASUS" || brand === "MSI"
            ? ""
            : t("If it isn't exactly there, " + "open a ticket in <b>#support</b> on the Spicy Tweaks Discord with a photo of your BIOS screen, and I'll tell you where it is. ", "Si no está exactamente ahí, " + "abre un ticket en <b>#support</b> en el Discord de Spicy Tweaks con una foto de la pantalla del BIOS, y te digo dónde está. ")) +
          t(
            "Start at 10. Only negative, never positive. Leave every other PBO option on Auto.",
            "Empieza en 10. Solo negativo, nunca positivo. Deja todo lo demás de PBO en Auto."
          ),
      },
      {
        where: t("After each change", "Después de cada cambio"),
        what: t("Test before going further", "Prueba antes de seguir"),
        set: t("10 → 15 → 20 (max 30)", "10 → 15 → 20 (máximo 30)"),
        note: t(
          "Run Cinebench R23 for 10 minutes, then CoreCycler (tests one core at a time, leave it a few hours), then play normally for several days. Light use and idle can crash too, not just heavy loads.",
          "Corre Cinebench R23 por 10 minutos, después CoreCycler (prueba un núcleo a la vez, déjalo unas horas), y después juega normal varios días. También se puede colgar sin estar haciendo nada pesado, no solo con carga."
        ),
      },
      {
        where: "Event Viewer → Windows Logs → System → WHEA-Logger",
        what: t("Signs it's too much", "Señales de que te pasaste"),
        set: t("Back off 5", "Baja 5"),
        note: t(
          "Crashes, random restarts, games closing, or WHEA-Logger errors here = go back 5 (e.g. from 20 to 15). If it won't boot, Clear CMOS.",
          "Crashes, reinicios solos, juegos que se cierran o errores de WHEA-Logger aquí = baja 5 (ej. de 20 a 15). Si no prende, Clear CMOS."
        ),
      }
    );
  } else if (cv === "Intel")
    R.push({
      where: t("BIOS → CPU / power settings", "BIOS → settings de CPU / energía"),
      what: t("No CPU tuning for Intel in this guide", "Esta guía no ajusta CPUs Intel"),
      set: isRaptorLake() ? "Intel Default Settings" : "Auto",
      note: isRaptorLake()
        ? t(
            "On 13th/14th gen, keep Intel's default power profile and an updated BIOS. Undervolting or raising limits here is where the instability problems came from.",
            "En 13ra/14ta gen, deja el perfil de energía default de Intel y el BIOS al día. Bajar voltaje o subir límites aquí es de donde vinieron los problemas de estabilidad."
          )
        : t(
            "Gains in games are small and it's easy to make the PC unstable.",
            "En juegos se gana poco y es fácil dejar la PC inestable."
          ),
    });
  else
    R.push({
      where: t("Pick your CPU in Edit specs", "Escoge tu CPU en Cambiar specs"),
      what: t("CPU tuning depends on your processor", "El ajuste del CPU depende de tu procesador"),
      set: "—",
    });

  // 3) Rules
  R.push(
    { h: t("Rules", "Reglas") },
    {
      where: t("One change at a time", "Un cambio a la vez"),
      what: t("So you know what broke it", "Así sabes qué fue lo que lo rompió"),
      set: t("Always", "Siempre"),
    },
    {
      where: t("Temperatures while testing", "Temperaturas mientras pruebas"),
      what: t("Watch them (HWiNFO, or the vendor's overlay)", "Vigílalas (HWiNFO, o el overlay de la marca)"),
      set: t("CPU under ~85°C · GPU under ~80°C", "CPU bajo ~85°C · GPU bajo ~80°C"),
      note: t(
        "Rough comfort zones, not limits. If it gets hotter than before you started, undo the change.",
        "Zonas cómodas aproximadas, no límites. Si se calienta más que antes de empezar, deshaz el cambio."
      ),
    }
  );
  return R;
}
function advancedGateHtml() {
  return (
    '<div class="alert bad" style="margin:4px 0 12px">' +
    t(
      "<b>This part is at your own risk.</b> These changes can make your PC crash or restart, and results change from chip to chip. AMD's warranty doesn't cover damage from overclocking, PBO included. In games it usually gives a few percent, much less than everything in the other tabs. Do those first.",
      "<b>Esta parte es a tu riesgo.</b> Estos cambios pueden hacer que la PC se cuelgue o se reinicie, y el resultado cambia de un chip a otro. La garantía de AMD no cubre daños por overclock, PBO incluido. En juegos normalmente da un pequeño porcentaje, mucho menos que todo lo de las otras pestañas. Haz eso primero."
    ) +
    '</div><button type="button" class="copy" id="advOk" style="margin:0">' +
    t("I understand, show me", "Entiendo, enséñamelo") +
    "</button>"
  );
}
