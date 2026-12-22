// Stutter check: analyze a PresentMon / CapFrameX CSV and a background-process list. All local.
(function () {
  const $ = (id) => document.getElementById(id);
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem("mw4opt")) || {};
  } catch (e) {}
  let lang = saved.lang === "es" ? "es" : "en";
  const t = (en, es) => (lang === "es" ? es : en);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  // ---------- language ----------
  let lastRec = null,
    lastBg = null;
  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-es]").forEach((el) => {
      if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
      el.innerHTML = lang === "es" ? el.dataset.es : el.dataset.en;
    });
    document.querySelectorAll("#lang button").forEach((b) => b.classList.toggle("on", b.dataset.v === lang));
    if (lastRec) showRec(lastRec);
    if (lastBg) showBg(lastBg);
  }
  $("lang").addEventListener("click", (e) => {
    const v = e.target.dataset && e.target.dataset.v;
    if (!v) return;
    lang = v;
    try {
      saved = JSON.parse(localStorage.getItem("mw4opt")) || {};
      saved.lang = v;
      localStorage.setItem("mw4opt", JSON.stringify(saved));
    } catch (err) {}
    applyLang();
  });

  // ---------- 1. recording ----------
  const drop = $("drop");
  ["dragenter", "dragover"].forEach((ev) =>
    drop.addEventListener(ev, (e) => {
      e.preventDefault();
      drop.classList.add("over");
    })
  );
  ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove("over")));
  drop.addEventListener("drop", (e) => {
    e.preventDefault();
    if (e.dataTransfer.files[0]) readFile(e.dataTransfer.files[0]);
  });
  $("csvIn").addEventListener("change", (e) => e.target.files[0] && readFile(e.target.files[0]));

  function readFile(f) {
    const r = new FileReader();
    r.onload = () => {
      try {
        lastRec = analyze(parseCsv(String(r.result)), f.name);
        showRec(lastRec);
      } catch (err) {
        lastRec = null;
        $("recOut").innerHTML = '<p class="err">' + esc(err.message || err) + "</p>";
      }
    };
    r.readAsText(f);
  }

  function parseCsv(text) {
    const lines = text.split(/\r?\n/);
    const hi = lines.findIndex((l) => /MsBetweenPresents|FrameTime/i.test(l) && l.includes(","));
    if (hi < 0)
      throw new Error(
        t(
          "This file doesn't look like a PresentMon or CapFrameX recording (no frame time column).",
          "Este archivo no parece una grabación de PresentMon o CapFrameX (no tiene la columna de frame time)."
        )
      );
    const head = lines[hi].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
    const col = (...names) => {
      for (const n of names) {
        const i = head.findIndex((h) => h.toLowerCase() === n.toLowerCase());
        if (i >= 0) return i;
      }
      return -1;
    };
    const cFt = col("MsBetweenPresents", "FrameTime", "msBetweenPresents"),
      cGpu = col("MsGPUBusy", "GPUBusy", "MsGPUActive", "msGPUActive", "GPUTime"),
      cApp = col("Application", "ProcessName"),
      cTime = col("TimeInSeconds", "TimeInMs");
    const timeMs = cTime >= 0 && /ms$/i.test(head[cTime]);
    const rows = [];
    const apps = {};
    for (let i = hi + 1; i < lines.length; i++) {
      const p = lines[i].split(",");
      if (p.length < head.length - 2) continue;
      const ft = parseFloat(p[cFt]);
      if (!(ft > 0 && ft < 5000)) continue;
      const app = cApp >= 0 ? p[cApp].replace(/"/g, "").trim() : "";
      apps[app] = (apps[app] || 0) + 1;
      rows.push({
        ft,
        gpu: cGpu >= 0 ? parseFloat(p[cGpu]) : NaN,
        app,
        ts: cTime >= 0 ? parseFloat(p[cTime]) / (timeMs ? 1000 : 1) : NaN,
      });
    }
    // keep the game: the app with most frames, ignoring the desktop compositor
    const game = Object.keys(apps)
      .filter((a) => !/^dwm(\.exe)?$/i.test(a))
      .sort((a, b) => apps[b] - apps[a])[0];
    const fr = rows.filter((r) => r.app === game);
    if (fr.length < 300)
      throw new Error(
        t(
          "The recording is too short. Record at least 30 seconds of gameplay.",
          "La grabación es muy corta. Graba por lo menos 30 segundos jugando."
        )
      );
    return { frames: fr, game: game || "", hasGpu: cGpu >= 0 && fr.some((r) => r.gpu > 0) };
  }

  const median = (a) => {
    const s = a.slice().sort((x, y) => x - y);
    return s[s.length >> 1];
  };

  function analyze({ frames, game, hasGpu }) {
    const ft = frames.map((f) => f.ft);
    const n = ft.length;
    const total = ft.reduce((a, b) => a + b, 0);
    const secs = total / 1000;
    const sorted = ft.slice().sort((a, b) => b - a);
    const lowAvg = (p) => {
      const k = Math.max(1, Math.round(n * p));
      let s = 0;
      for (let i = 0; i < k; i++) s += sorted[i];
      return 1000 / (s / k);
    };
    const avg = n / secs,
      low1 = lowAvg(0.01),
      low01 = lowAvg(0.001);
    // time of each frame
    const t0 = [];
    let acc = 0;
    for (let i = 0; i < n; i++) {
      t0.push(acc / 1000);
      acc += ft[i];
    }
    // stutters: a frame much slower than the frames around it
    const W = 60;
    const events = [];
    let med = median(ft.slice(0, W));
    for (let i = 0; i < n; i++) {
      if (i >= W && i % 8 === 0) med = median(ft.slice(i - W, i));
      const th = Math.max(med * 2, med + 8);
      if (ft[i] > th && ft[i] > 12) {
        const last = events[events.length - 1];
        if (last && t0[i] - last.t < 0.25) {
          last.ms = Math.max(last.ms, ft[i]);
          last.gpu = Math.max(last.gpu, frames[i].gpu || 0);
        } else events.push({ t: t0[i], ms: ft[i], i, base: med, gpu: frames[i].gpu || 0 });
      }
    }
    const perMin = events.length / (secs / 60);
    const big = events.filter((e) => e.ms >= 50).length;
    // patterns
    let periodic = 0;
    const late = events.filter((e) => e.t > secs * 0.15);
    if (late.length >= 5) {
      const gaps = [];
      for (let i = 1; i < late.length; i++) gaps.push(late[i].t - late[i - 1].t);
      const m = median(gaps);
      const near = gaps.filter((g) => Math.abs(g - m) < m * 0.25).length / gaps.length;
      if (m > 1.5 && near >= 0.6) periodic = m;
    }
    const firstN = events.filter((e) => e.t < secs * 0.15).length;
    const early =
      secs > 40 && firstN >= 4 && firstN / (secs * 0.15) > 3 * ((events.length - firstN) / (secs * 0.85) || 0.01);
    let gpuRatio = NaN,
      spikeGpu = NaN;
    if (hasGpu) {
      let g = 0,
        c = 0;
      frames.forEach((f) => {
        if (f.gpu > 0) {
          g += f.gpu;
          c += f.ft;
        }
      });
      gpuRatio = g / c;
      if (events.length) {
        // during the spikes, was the graphics card the one that took long?
        const busy = events.filter((e) => e.gpu > 0 && e.gpu > e.ms * 0.7).length;
        spikeGpu = busy / events.length;
      }
    }
    return { game, n, secs, avg, low1, low01, events, perMin, big, periodic, early, gpuRatio, spikeGpu, ft, t0 };
  }

  function showRec(r) {
    const level = r.perMin < 2 && r.big === 0 ? "good" : r.perMin < 10 && r.big < 4 ? "warn" : "bad";
    const head = {
      good: [t("Smooth", "Fluido"), t("Almost no stutters in this recording.", "Casi no hubo tirones en esta grabación.")],
      warn: [
        t("Some stutters", "Algunos tirones"),
        t("You'll notice them now and then. Check the causes below.", "Los vas a notar de vez en cuando. Mira las causas abajo."),
      ],
      bad: [
        t("Lots of stutters", "Muchos tirones"),
        t("This is what you're feeling. Check the causes below.", "Eso es lo que estás sintiendo. Mira las causas abajo."),
      ],
    }[level];
    const lowCls = r.low1 < r.avg * 0.5 ? "bad" : r.low1 < r.avg * 0.65 ? "warn" : "";
    const stCls = level === "good" ? "" : level;
    let h =
      '<div class="res"><div class="verdict ' +
      level +
      '"><i></i><div><b>' +
      head[0] +
      "</b><span>" +
      head[1] +
      (r.game ? " · " + esc(r.game) : "") +
      " · " +
      Math.round(r.secs) +
      " s</span></div></div>";
    h +=
      '<div class="stats">' +
      stat(t("Average FPS", "FPS promedio"), Math.round(r.avg)) +
      stat("1% low", Math.round(r.low1), lowCls) +
      stat("0.1% low", Math.round(r.low01), r.low01 < r.avg * 0.35 ? "bad" : "") +
      stat(t("Stutters / min", "Tirones / min"), r.perMin < 10 ? r.perMin.toFixed(1) : Math.round(r.perMin), stCls) +
      "</div>";
    h +=
      '<div class="chart"><canvas id="ftc"></canvas><div class="cap"><span>' +
      t("Frame time (ms) over the recording", "Frame time (ms) en la grabación") +
      "</span><em>● " +
      r.events.length +
      " " +
      t("stutters", "tirones") +
      "</em></div></div>";
    h += '<div class="why"><h3>' + t("What it points to", "A qué apunta") + "</h3>" + causes(r).join("") + "</div></div>";
    $("recOut").innerHTML = h;
    draw(r);
  }
  const stat = (l, v, c) => '<div class="stat"><small>' + l + '</small><b class="' + (c || "") + '">' + v + "</b></div>";
  const item = (lvl, title, body) =>
    '<div class="item ' + lvl + '"><b>' + title + "</b><p>" + body + "</p></div>";

  function causes(r) {
    const out = [];
    if (r.early)
      out.push(
        item(
          "warn",
          t("Most stutters were at the start", "La mayoría de los tirones fueron al principio"),
          t(
            "That's usually shaders compiling or the map loading. Turn on shader preloading in the game and let it finish before playing. If it only happens the first match after a driver update, it's normal.",
            "Eso casi siempre es el juego compilando shaders o cargando el mapa. Activa el shader preloading en el juego y deja que termine antes de jugar. Si solo pasa en la primera partida después de actualizar el driver, es normal."
          )
        )
      );
    if (r.periodic)
      out.push(
        item(
          "bad",
          t("They repeat every ~" + r.periodic.toFixed(0) + " seconds", "Se repiten cada ~" + r.periodic.toFixed(0) + " segundos"),
          t(
            "A stutter on a timer is almost always a program in the background checking something: RGB software, hardware monitors, cloud sync or an updater. Use step 2 below to find it.",
            "Un tirón que se repite como un reloj casi siempre es un programa de fondo revisando algo: RGB, monitores de temperatura, sincronización en la nube o un updater. Usa el paso 2 de abajo para encontrarlo."
          )
        )
      );
    if (!isNaN(r.spikeGpu) && r.events.length >= 3) {
      if (r.spikeGpu < 0.35)
        out.push(
          item(
            "warn",
            t("The graphics card wasn't the problem in the spikes", "La tarjeta no fue la culpable en los tirones"),
            t(
              "During the spikes the GPU was waiting, so the hold-up was on the CPU/Windows side: background programs, the game loading data, or RAM running slow. Check step 2 and that EXPO/XMP is on in the BIOS.",
              "Durante los tirones la GPU estaba esperando, así que el atraso vino del lado del CPU/Windows: programas de fondo, el juego cargando datos o la RAM corriendo lenta. Revisa el paso 2 y que EXPO/XMP esté activado en el BIOS."
            )
          )
        );
      else if (r.spikeGpu > 0.65)
        out.push(
          item(
            "warn",
            t("The graphics card caused the spikes", "La tarjeta causó los tirones"),
            t(
              "The GPU itself took longer on those frames. That often means it ran out of video memory (VRAM): lower Texture quality one step or the game's VRAM target.",
              "La GPU misma se tardó más en esos frames. Eso muchas veces es que se quedó sin memoria de video (VRAM): baja Texture quality un nivel o el VRAM target del juego."
            )
          )
        );
    }
    if (!isNaN(r.gpuRatio)) {
      if (r.gpuRatio > 0.9)
        out.push(
          item(
            "good",
            t("Your FPS is limited by the graphics card", "Tus FPS los limita la tarjeta de video"),
            t(
              "That's normal. For more FPS, lower graphics settings or use DLSS/FSR. Dialed In gives you the exact settings.",
              "Eso es normal. Para más FPS, baja settings gráficos o usa DLSS/FSR. Dialed In te da los settings exactos."
            )
          )
        );
      else if (r.gpuRatio < 0.7)
        out.push(
          item(
            "warn",
            t("The graphics card is waiting a lot", "La tarjeta está esperando mucho"),
            t(
              "Your FPS is held back by the CPU, RAM or something in Windows, not the GPU. Lowering graphics won't help much. Check EXPO/XMP, close background programs, or you may have an FPS cap on.",
              "Tus FPS los está aguantando el CPU, la RAM o algo de Windows, no la GPU. Bajar gráficos no va a ayudar mucho. Revisa EXPO/XMP, cierra programas de fondo, o puede que tengas un tope de FPS puesto."
            )
          )
        );
    }
    if (r.low1 < r.avg * 0.5 && r.events.length < 3)
      out.push(
        item(
          "warn",
          t("Your FPS swings a lot", "Tus FPS suben y bajan mucho"),
          t(
            "Your 1% lows are less than half your average. Capping FPS a little under what you usually get (in the game or with the driver) makes it feel smoother.",
            "Tus 1% lows son menos de la mitad del promedio. Ponerle un tope de FPS un poco por debajo de lo que normalmente sacas (en el juego o en el driver) lo hace sentir más suave."
          )
        )
      );
    if (!out.length)
      out.push(
        item(
          "good",
          t("Nothing stands out", "No hay nada que resalte"),
          t(
            "This recording looks healthy. If you still feel stutter, record again right where it happens.",
            "Esta grabación se ve bien. Si todavía sientes tirones, graba otra vez justo donde pasa."
          )
        )
      );
    return out;
  }

  function draw(r) {
    const c = $("ftc");
    const dpr = window.devicePixelRatio || 1;
    const w = c.clientWidth,
      h = c.clientHeight;
    c.width = w * dpr;
    c.height = h * dpr;
    const x = c.getContext("2d");
    x.scale(dpr, dpr);
    const med = median(r.ft);
    const top = Math.max(med * 4, Math.min(Math.max(...r.ft), med * 10), 20);
    const Y = (ms) => h - 4 - (Math.min(ms, top) / top) * (h - 20);
    // grid lines
    x.font = "10px Inter";
    x.fillStyle = "#5d5d66";
    x.strokeStyle = "#26262b";
    [med, top].forEach((v) => {
      const y = Y(v);
      x.beginPath();
      x.moveTo(0, y);
      x.lineTo(w, y);
      x.stroke();
      x.fillText(Math.round(v) + " ms", w - 34, y - 3);
    });
    // max per pixel column
    const cols = new Float32Array(Math.ceil(w));
    const mins = new Float32Array(Math.ceil(w)).fill(1e9);
    r.ft.forEach((v, i) => {
      const px = Math.min(cols.length - 1, Math.floor((r.t0[i] / r.secs) * w));
      if (v > cols[px]) cols[px] = v;
      if (v < mins[px]) mins[px] = v;
    });
    x.strokeStyle = "#7bd88f";
    x.lineWidth = 1;
    x.beginPath();
    for (let px = 0; px < cols.length; px++) {
      if (!cols[px]) continue;
      x.moveTo(px + 0.5, Y(mins[px]));
      x.lineTo(px + 0.5, Y(cols[px]));
    }
    x.stroke();
    x.fillStyle = "#ef5b4c";
    r.events.forEach((e) => {
      x.beginPath();
      x.arc((e.t / r.secs) * w, Y(e.ms), 3, 0, 7);
      x.fill();
    });
  }

  // ---------- 2. background ----------
  // [regex on process name, level, name, advice EN, advice ES]
  const KNOWN = [
    [/^(iCUE|Corsair\.Service|CorsairDeviceControlService)$/i, "bad", "Corsair iCUE", "rgb"],
    [/^(ArmouryCrate|ArmouryCrate\.Service|LightingService|AuraWallpaperService|ArmouryCrateSE)/i, "bad", "ASUS Armoury Crate / Aura", "rgb"],
    [/^(SignalRgb|SignalRgbLauncher)$/i, "bad", "SignalRGB", "rgb"],
    [/^(NZXT CAM|CAM)$/i, "bad", "NZXT CAM", "rgb"],
    [/^(lghub|lghub_agent|lghub_system_tray)$/i, "warn", "Logitech G HUB", "rgb"],
    [/^(RazerAppEngine|Razer Synapse.*|Synapse3|RzSynapse)$/i, "warn", "Razer Synapse", "rgb"],
    [/^(MSI\.CentralServer|MSI Center|MysticLight.*|Dragon Center)$/i, "bad", "MSI Center / Mystic Light", "rgb"],
    [/^(GCC|RGBFusion|GigabyteControlCenter)$/i, "bad", "Gigabyte Control Center / RGB Fusion", "rgb"],
    [/^(SteelSeriesGG|SteelSeriesEngine)/i, "warn", "SteelSeries GG", "rgb"],
    [/^(NGENUITY.*)$/i, "warn", "HyperX NGENUITY", "rgb"],
    [/^(OpenRGB)$/i, "warn", "OpenRGB", "rgb"],
    [/^(CMAgent|MasterCTRLService|CMTrayApp|MasterPlus.*)$/i, "bad", "Cooler Master MasterCTRL", "rgb"],
    [/^(Rainmeter)$/i, "warn", "Rainmeter", "mon"],
    [/^(Voicemod.*)$/i, "warn", "Voicemod", "voice"],
    [/^(HWiNFO64|HWiNFO32|aida64)$/i, "warn", "HWiNFO / AIDA64", "mon"],
    [/^(MSIAfterburner)$/i, "warn", "MSI Afterburner", "mon"],
    [/^(Wallpaper32|Wallpaper64|wallpaper_engine)$/i, "warn", "Wallpaper Engine", "wall"],
    [/^(GameBar|GameBarFTServer|XboxGameBarWidgets)$/i, "warn", "Xbox Game Bar", "gamebar"],
    [/^(NVIDIA Overlay)$/i, "warn", "NVIDIA Overlay", "nvov"],
    [/^(Discord)$/i, "warn", "Discord", "discord"],
    [/^(OneDrive|Dropbox|GoogleDriveFS|iCloudDrive|iCloudServices)$/i, "warn", "", "sync"],
    [/^(mcshield|McAfee.*|mfemms|mfevtps|NortonSecurity|Norton.*|AvastSvc|AvastUI|AVGSvc|avgui|Avira.*|avp|avpui|bdagent|bdservicehost|WRSA)$/i, "warn", "", "av"],
    [/^(qbittorrent|uTorrent|utweb|BitTorrent|btweb|Deluge)$/i, "bad", "", "torrent"],
    [/^(EpicGamesLauncher|EADesktop|upc|UbisoftConnect|GalaxyClient|Origin)$/i, "info", "", "launcher"],
    [/^(Creative Cloud|CCXProcess|AdobeIPCBroker|CoreSync|Adobe Desktop Service)$/i, "info", "Adobe Creative Cloud", "bloat"],
    [/^(ms-teams|Teams)$/i, "info", "Microsoft Teams", "bloat"],
    [/^(Widgets|WidgetService)$/i, "info", "Windows Widgets", "bloat"],
  ];
  const ADV = {
    rgb: [
      "RGB and peripheral software constantly polls your devices and is one of the most common causes of stutter on a timer. Set your lighting once, save it to the device, then close it and remove it from startup (Task Manager → Startup apps).",
      "Los programas de RGB y periféricos revisan los dispositivos todo el tiempo y son de las causas más comunes de tirones que se repiten. Pon las luces como las quieres, guárdalas en el dispositivo, ciérralo y quítalo del inicio (Task Manager → Startup apps).",
    ],
    mon: [
      "Hardware monitors read sensors constantly. Fine for checking temps, but close them while you play if you feel stutter.",
      "Los monitores de hardware leen los sensores todo el tiempo. Están bien para revisar temperaturas, pero ciérralos mientras juegas si sientes tirones.",
    ],
    wall: [
      "Make sure it's set to pause when another app is full screen, or close it while you play.",
      "Asegúrate de que esté puesto para pausarse cuando otra app esté en pantalla completa, o ciérralo mientras juegas.",
    ],
    gamebar: [
      "If you don't use it, turn off background recording in Windows Settings → Gaming → Captures.",
      "Si no lo usas, apaga la grabación en segundo plano en Windows Settings → Gaming → Captures.",
    ],
    nvov: [
      "If you don't use Instant Replay or the FPS counter, turn the overlay off in the NVIDIA App.",
      "Si no usas Instant Replay ni el contador de FPS, apaga el overlay en el NVIDIA App.",
    ],
    discord: [
      "Turn off Discord's in-game overlay and hardware acceleration in its settings. Voice chat itself is fine.",
      "Apaga el overlay de juego y la aceleración por hardware en los settings de Discord. El chat de voz no da problema.",
    ],
    sync: [
      "Cloud sync can hit the disk and network while you play. Pause syncing before a session.",
      "La sincronización en la nube puede ponerse a usar el disco y el internet mientras juegas. Pausa la sincronización antes de jugar.",
    ],
    av: [
      "Third-party antivirus can scan in the middle of a match. Schedule scans for when you're not playing and exclude your games folder. Windows Defender alone is enough for most people.",
      "Los antivirus de terceros pueden escanear en medio de una partida. Programa los escaneos para cuando no estés jugando y excluye la carpeta de tus juegos. Para la mayoría, Windows Defender solo es suficiente.",
    ],
    torrent: [
      "Torrents use the disk and network constantly: lag and stutter. Close it while you play.",
      "Los torrents usan el disco y el internet sin parar: lag y tirones. Ciérralo mientras juegas.",
    ],
    launcher: [
      "Launchers you don't need for the game you're playing can be closed and removed from startup.",
      "Los launchers que no necesitas para el juego que estás jugando los puedes cerrar y quitar del inicio.",
    ],
    bloat: [
      "Not a big stutter cause, but it uses memory and CPU in the background. Remove it from startup if you don't need it.",
      "No es de lo que más traba, pero usa memoria y CPU de fondo. Quítalo del inicio si no lo necesitas.",
    ],
    voice: [
      "Voice changers hook into your audio and use CPU all the time. Close it when you're not using it and remove it from startup.",
      "Los cambiadores de voz se meten en el audio y usan CPU todo el tiempo. Ciérralo cuando no lo uses y quítalo del inicio.",
    ],
    browser: [
      "Your browser is using a lot of memory. Close it, or at least the heavy tabs (video, streams), before you play.",
      "Tu navegador está usando mucha memoria. Ciérralo, o por lo menos las pestañas pesadas (videos, streams), antes de jugar.",
    ],
  };
  const LABELS = () => ({
    sync: t("Cloud sync", "Sincronización en la nube"),
    av: "Antivirus",
    torrent: "Torrent",
    launcher: "Launcher",
  });

  $("bgIn").addEventListener("input", () => {
    const v = $("bgIn").value;
    if (!v.trim()) {
      lastBg = null;
      $("bgOut").innerHTML = "";
      return;
    }
    if (!/DIALEDIN-BG/.test(v)) {
      lastBg = null;
      $("bgOut").innerHTML =
        '<p class="err">' +
        t(
          "That's not the list from the command. Run the command above and paste again.",
          "Eso no es la lista del comando. Corre el comando de arriba y pega otra vez."
        ) +
        "</p>";
      return;
    }
    lastBg = parseBg(v);
    showBg(lastBg);
  });

  function parseBg(v) {
    const procs = [],
      start = [];
    let hours = NaN,
      dvr = "";
    v.split(/\r?\n/).forEach((l) => {
      const p = l.split("|");
      if (p[0] === "P") procs.push({ name: p[1], mb: +p[2] || 0, cpu: +p[3] || 0 });
      else if (p[0] === "S") start.push({ name: p[1], cmd: p.slice(2).join("|") });
      else if (p[0] === "U") hours = +p[1];
      else if (p[0] === "G") dvr = (p[1] || "").trim();
    });
    return { procs, start, hours, dvr };
  }

  function showBg(b) {
    const LABEL = LABELS();
    const found = {};
    const add = (key, lvl, name, adv, extra, inStart) => {
      if (!found[key]) found[key] = { lvl, name, adv, extra: [], start: false };
      if (extra) found[key].extra.push(extra);
      if (inStart) found[key].start = true;
    };
    const match = (procName, inStart) => {
      for (const k of KNOWN)
        if (k[0].test(procName)) {
          const key = k[2] || LABEL[k[3]] || procName;
          add(key, k[1], k[2] || LABEL[k[3]], k[3], k[2] ? "" : procName, inStart);
          return true;
        }
      return false;
    };
    b.procs.forEach((p) => match(p.name, false));
    b.start.forEach((s) => {
      const exe = ((s.cmd.match(/([^\\/"]+)\.exe/i) || [])[1] || s.name).trim();
      if (!match(exe, true)) match(s.name, true);
    });
    // browsers with lots of memory
    b.procs
      .filter((p) => /^(chrome|msedge|firefox|opera|brave)$/i.test(p.name) && p.mb > 1500)
      .forEach((p) => add("browser", "warn", p.name, "browser", (p.mb / 1024).toFixed(1) + " GB", false));
    if (b.dvr === "1")
      add("Xbox Game Bar", "warn", "Xbox Game Bar", "gamebar", t("background recording on", "grabación de fondo activada"), false);

    const order = { bad: 0, warn: 1, info: 2 };
    const grouped = {};
    Object.values(found).forEach((x) => {
      const k = x.adv + x.lvl;
      if (!grouped[k]) grouped[k] = { lvl: x.lvl, adv: x.adv, names: [], extra: [], start: false };
      const g = grouped[k];
      g.names.push(x.name);
      g.extra.push(...x.extra);
      if (x.start) g.start = true;
    });
    const list = Object.values(grouped)
      .map((g) => ({ ...g, name: g.names.join(", ") }))
      .sort((a, c) => order[a.lvl] - order[c.lvl]);
    let h = '<div class="res">';
    const bad = list.filter((x) => x.lvl === "bad").length,
      warn = list.filter((x) => x.lvl === "warn").length;
    const lvl = bad ? "bad" : warn ? "warn" : "good";
    const msg = {
      bad: [
        t("Found programs known to cause stutter", "Encontré programas que causan tirones"),
        t("Start with the red ones.", "Empieza por los rojos."),
      ],
      warn: [
        t("A few things worth checking", "Hay algunas cosas que vale la pena revisar"),
        t("None of these is a sure cause, but they add up.", "Ninguno es causa segura, pero suman."),
      ],
      good: [
        t("Your background looks clean", "Lo que corre de fondo se ve limpio"),
        t("Nothing known to cause stutter is running.", "No hay nada corriendo que se sepa que cause tirones."),
      ],
    }[lvl];
    h +=
      '<div class="verdict ' +
      lvl +
      '"><i></i><div><b>' +
      msg[0] +
      "</b><span>" +
      msg[1] +
      " · " +
      b.procs.length +
      " " +
      t("programs running", "programas corriendo") +
      "</span></div></div>";
    h += '<div class="why">';
    const sect = (title, items) => {
      if (!items.length) return;
      h += "<h3>" + title + "</h3>";
      items.forEach((x) => {
        const tags = [];
        if (x.extra.length) tags.push(esc([...new Set(x.extra)].join(", ")));
        if (x.start) tags.push(t("starts with Windows", "arranca con Windows"));
        h +=
          '<div class="item ' +
          (x.lvl === "info" ? "" : x.lvl) +
          '"><b>' +
          esc(x.name) +
          "</b>" +
          (tags.length ? '<span class="tag">' + tags.join(" · ") + "</span>" : "") +
          "<p>" +
          t(ADV[x.adv][0], ADV[x.adv][1]) +
          "</p></div>";
      });
    };
    sect(t("Close or remove from startup", "Ciérralo o quítalo del inicio"), list.filter((x) => x.lvl === "bad"));
    sect(t("Worth checking", "Vale la pena revisar"), list.filter((x) => x.lvl === "warn"));
    sect(t("Minor", "Menor"), list.filter((x) => x.lvl === "info"));
    if (b.hours > 72)
      h +=
        "<h3>" +
        t("Also", "También") +
        "</h3>" +
        item(
          "warn",
          t("Your PC has been on for " + Math.round(b.hours / 24) + " days", "Tu PC lleva " + Math.round(b.hours / 24) + " días prendida"),
          t(
            "Restart it before you play. Windows builds up updates and leftover processes over time.",
            "Reiníciala antes de jugar. Windows va acumulando updates y procesos que se quedan pegados."
          )
        );
    if (!list.length && !(b.hours > 72))
      h +=
        '<p class="okline">' +
        t(
          "If you still feel stutter, record a match with step 1 to see when it happens.",
          "Si todavía sientes tirones, graba una partida con el paso 1 para ver cuándo pasa."
        ) +
        "</p>";
    h += "</div></div>";
    $("bgOut").innerHTML = h;
  }

  // copy button
  $("copyBg").addEventListener("click", () => {
    const txt = $("psBg").textContent.trim();
    const done = () => {
      const b = $("copyBg");
      b.textContent = t("Copied", "Copiado");
      setTimeout(() => (b.innerHTML = lang === "es" ? b.dataset.es : b.dataset.en), 1500);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, done);
    else done();
  });

  applyLang();
})();
