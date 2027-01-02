const $ = (id) => document.getElementById(id);
let state = {
  gpu: "",
  cpu: "",
  ramGb: "",
  ramType: "",
  ramSpeed: 0,
  res: "",
  hz: 0,
  vrr: false,
  dual: false,
  fov: 0,
  mode: "mp",
  prio: "bal", // perf | bal | look
  tab: "display",
  lang: "",
  board: "",
  win: "",
  disk: "",
  game: "cod",
  view: "pc",
  pctab: "windows",
  aout: "head",
  aconn: "wired",
  ahs: "",
  conn: "",
  isp: "",
  router: "",
  advOk: false,
  step: 1, // form step while editing specs
  done: {}, // checked-off rows, by key
  pcMore: false, // "Advanced" group open in Your PC
};
try {
  const saved = JSON.parse(localStorage.getItem("mw4opt") || "null");
  if (saved) state = Object.assign(state, saved);
} catch (e) {}
if (typeof GPU_RENAMED !== "undefined" && GPU_RENAMED[state.gpu]) state.gpu = GPU_RENAMED[state.gpu];
function save() {
  try {
    localStorage.setItem("mw4opt", JSON.stringify(state));
  } catch (e) {}
}
if (!state.lang) state.lang = (navigator.language || "").toLowerCase().startsWith("es") ? "es" : "en";
if (state.tab === "driver") state.tab = "display"; // that tab moved to "Your PC → Drivers"
// Guide pages link here with ?game=cod (etc.) so the right game is already picked
try {
  const qg = new URLSearchParams(location.search).get("game");
  if (qg && GAMES[qg]) state.game = qg;
} catch (e) {}
if (!GAMES[state.game]) state.game = "cod";
// Open on the form until the specs are in; after that, straight to the results
let editing = true;
// saved names from older versions: map to the new list, or clear so the person picks again
(function () {
  const has = (n) => CPUS.some((c) => c[0] === n);
  if (state.cpu && !has(state.cpu)) {
    const m = CPUS.find((c) => c[0].startsWith(state.cpu + " /"));
    state.cpu = m ? m[0] : "";
  }
  if (state.gpu === "NVIDIA RTX 4060 Ti") state.gpu = "NVIDIA RTX 4060 Ti 8GB";
  if (state.gpu && !GPUS.some((g) => g[0] === state.gpu)) state.gpu = "";
})();

// Fill selects
[$("gpu"), $("cpu")].forEach((sel) => {
  const o = document.createElement("option");
  o.value = "";
  o.textContent = "Select…";
  o.dataset.i18n = "select";
  sel.appendChild(o);
});
{
  const desk = document.createElement("optgroup"),
    lap = document.createElement("optgroup");
  desk.label = "Desktop";
  lap.label = "Laptop";
  GPUS.forEach((g) => {
    const o = document.createElement("option");
    o.textContent = g[0];
    (/Laptop/.test(g[0]) ? lap : desk).appendChild(o);
  });
  $("gpu").append(desk, lap);
}
{
  const groups = {};
  CPUS.forEach((c) => {
    if (!groups[c[2]]) {
      const g = document.createElement("optgroup");
      g.label = c[2];
      $("cpu").appendChild(g);
      groups[c[2]] = g;
    }
    const o = document.createElement("option");
    o.textContent = c[0];
    groups[c[2]].appendChild(o);
  });
}
window.COMBOS = [$("gpu"), $("cpu")].map(makeCombo);
function fillNet() {
  const opt = (sel, list, blank) => {
    sel.innerHTML =
      '<option value="">' +
      t("Select…", "Seleccionar…") +
      "</option>" +
      list.map(([v, n]) => '<option value="' + v + '">' + (n || blank[v]) + "</option>").join("");
  };
  // providers grouped by country
  $("isp").innerHTML =
    '<option value="">' +
    t("Select…", "Seleccionar…") +
    "</option>" +
    Object.entries(ISP_GROUPS)
      .map(
        ([g, label]) =>
          '<optgroup label="' +
          t(label[0], label[1]) +
          '">' +
          ISPS.filter((i) => i[2] === g)
            .map(([v, n]) => '<option value="' + v + '">' + (n || t("Other", "Otro")) + "</option>")
            .join("") +
          "</optgroup>"
      )
      .join("");
  opt($("router"), ROUTERS, {
    isp: t("Only my provider's gateway", "Solo el gateway de mi proveedor"),
    other_router: t("Other", "Otro"),
  });
}
function fillGames() {
  const sel = $("game");
  sel.innerHTML = "";
  Object.entries(GAMES).forEach(([id, g]) => {
    const o = document.createElement("option");
    o.value = id;
    o.textContent = g.name;
    sel.appendChild(o);
  });
  UPCOMING_GAMES.forEach(([id, name]) => {
    const o = document.createElement("option");
    o.value = id;
    o.disabled = true;
    o.textContent = name + " — " + t("coming soon", "próximamente");
    sel.appendChild(o);
  });
}

// Bind form
function bindUI() {
  $("gpu").value = state.gpu;
  $("cpu").value = state.cpu;
  $("ramGb").value = state.ramGb;
  $("ramType").value = state.ramType;
  if (document.activeElement !== $("ramSpeed")) $("ramSpeed").value = state.ramSpeed || "";
  if (document.activeElement !== $("hz")) $("hz").value = state.hz || "";
  if (document.activeElement !== $("fov")) $("fov").value = state.fov || "";
  // Motherboard: brand + chipset lists (all the app needs for exact BIOS menus)
  {
    const b = parseBoard(state.board) || {},
      cv = cpuVendor(),
      chips = CHIPSETS.filter((c) => !cv || c[1] === cv);
    $("boardBrand").value = b.brand || (state.board && /^Other/.test(state.board) ? "Other" : "");
    let html = '<option value="">' + t("Chipset", "Chipset") + "</option>",
      grp = "";
    chips.forEach((c) => {
      if (c[2] !== grp) {
        if (grp) html += "</optgroup>";
        grp = c[2];
        html += '<optgroup label="' + c[1] + " " + c[2] + '">';
      }
      html += "<option>" + c[0] + "</option>";
    });
    $("boardChip").innerHTML = html + "</optgroup>";
    $("boardChip").value = b.chipset && chips.some((c) => c[0] === b.chipset) ? b.chipset : "";
  }
  $("res").value = state.res;
  $("vrr").checked = state.vrr;
  $("dual").checked = state.dual;
  $("win").value = state.win;
  $("disk").value = state.disk;
  fillGames();
  $("game").value = state.game;
  fillNet();
  $("conn").value = state.conn;
  $("isp").value = state.isp;
  $("router").value = state.router;
  [...$("mode").children].forEach((b) => b.classList.toggle("on", b.dataset.v === state.mode));
  [...$("prio").children].forEach((b) => b.classList.toggle("on", b.dataset.v === state.prio));
  $("prioNote").textContent = {
    perf: t(
      "Your monitor's Hz first, even if the game looks plainer. Best for competitive.",
      "Primero los Hz de tu monitor, aunque el juego se vea más sencillo. Lo mejor para competitivo."
    ),
    bal: t(
      "Reach your monitor's Hz and keep the game looking as good as possible.",
      "Llegar a los Hz de tu monitor y que el juego se vea lo mejor posible."
    ),
    look: t(
      "The game looks better and you settle for fewer FPS: about 70% of your Hz, never under 60.",
      "El juego se ve mejor y te conformas con menos FPS: como un 70% de tus Hz, nunca menos de 60."
    ),
  }[state.prio];
  [...$("view").children].forEach((b) => b.classList.toggle("on", b.dataset.v === state.view));
  [...$("lang").children].forEach((b) => {
    if (b.dataset.v) b.classList.toggle("on", b.dataset.v === state.lang);
  });
  const g = GAMES[state.game];
  $("codInputs").style.display = g && g.needs.includes("fov") ? "" : "none";
  applyStatic();
}
["gpu", "cpu", "ramGb", "ramType", "res", "win", "disk", "game", "conn", "isp", "router"].forEach((id) =>
  $(id).addEventListener("change", (e) => {
    state[id] = e.target.value;
    run();
  })
);
["ramSpeed", "hz", "fov"].forEach((id) =>
  $(id).addEventListener("input", (e) => {
    state[id] = +e.target.value || 0;
    run();
  })
);
["boardBrand", "boardChip"].forEach((id) =>
  $(id).addEventListener("change", () => {
    state.board = [$("boardBrand").value, $("boardChip").value].filter(Boolean).join(" ");
    run();
  })
);
$("vrr").addEventListener("change", (e) => {
  state.vrr = e.target.checked;
  run();
});
$("dual").addEventListener("change", (e) => {
  state.dual = e.target.checked;
  run();
});
// open/close the "leave these alone" rows
document.addEventListener("click", (e) => {
  const b = e.target.closest(".keep-btn");
  if (!b) return;
  const open = b.closest("table").classList.toggle("show-keep"),
    k = b.dataset.n;
  b.textContent = open
    ? t("Hide them", "Esconderlos")
    : t("Show " + k + " settings you can leave as they come", "Ver " + k + " settings que puedes dejar como vienen");
});
$("prio").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b && b.dataset.v) {
    state.prio = b.dataset.v;
    run();
  }
});
$("mode").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b && b.dataset.v) {
    state.mode = b.dataset.v;
    run();
  }
});
$("view").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b && b.dataset.v) {
    state.view = b.dataset.v;
    if (specsDone()) editing = false;
    run();
  }
});
// Buttons at the end of each section that jump to the other one
["goGame", "goPc", "goGame2"].forEach((id) =>
  $(id).addEventListener("click", () => {
    state.view = $(id).dataset.go;
    run();
    window.scrollTo(0, 0);
  }),
);
$("lang").addEventListener("click", (e) => {
  if (e.target.dataset.v) {
    state.lang = e.target.dataset.v;
    run();
  }
});
$("tabs").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b && b.dataset.t) {
    state.tab = b.dataset.t;
    run();
  }
});
$("pcTabs").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b && b.classList.contains("more-btn")) {
    state.pcMore = !state.pcMore;
    if (!state.pcMore && PC_MORE.includes(state.pctab)) state.pctab = "windows";
    run();
    return;
  }
  if (b && b.dataset.t) {
    state.pctab = b.dataset.t;
    run();
  }
});
$("shareBtn").addEventListener("click", copyShare);
$("shareImg").addEventListener("click", shareImage);
// Spanish Windows/driver menu names. In Spanish mode the path shows in Spanish, with the English path under it
// for people whose Windows is in English. Unknown parts stay in English.
const MENU_ES = {
  "Settings": "Configuración", "System": "Sistema", "Display": "Pantalla", "Graphics": "Gráficos",
  "Graphics settings": "Configuración de gráficos",
  "Advanced graphics settings": "Cambiar la configuración de gráficos predeterminada",
  "Hardware-accelerated GPU scheduling": "Programación de GPU acelerada por hardware",
  "Optimizations for windowed games": "Optimizaciones para juegos en ventana",
  "Options": "Opciones", "Advanced display": "Pantalla avanzada",
  "Advanced display settings": "Configuración de pantalla avanzada",
  "Choose a refresh rate": "Elegir una frecuencia de actualización", "Refresh rate": "Frecuencia de actualización",
  "Gaming": "Juegos", "Game Mode": "Modo de juego", "Captures": "Capturas",
  "Power & battery": "Energía y batería", "Power mode": "Modo de energía", "Power Options": "Opciones de energía",
  "Storage": "Almacenamiento", "Bluetooth & devices": "Bluetooth y dispositivos", "Mouse": "Mouse",
  "Additional mouse settings": "Configuración adicional del mouse", "Pointer Options": "Opciones de puntero",
  "Enhance pointer precision": "Mejorar la precisión del puntero", "Sound": "Sonido", "Volume": "Volumen",
  "Control Panel": "Panel de control", "Task Manager": "Administrador de tareas",
  "Task Manager (Ctrl+Shift+Esc)": "Administrador de tareas (Ctrl+Shift+Esc)",
  "Startup apps": "Aplicaciones de arranque", "Performance": "Rendimiento", "Memory": "Memoria",
  "Slots used": "Ranuras usadas", "Event Viewer": "Visor de eventos", "Windows Logs": "Registros de Windows",
  "Command Prompt": "Símbolo del sistema", "NVIDIA Control Panel": "Panel de control de NVIDIA",
  "3D Settings": "Configuración 3D", "Communications": "Comunicaciones", "Output": "Salida",
};
function menuPath(w) {
  if (state.lang !== "es" || typeof w !== "string" || w.indexOf(" → ") < 0) return w;
  let changed = false;
  const es = w
    .split(" → ")
    .map((p) => {
      const k = p.trim();
      if (MENU_ES[k]) {
        changed = true;
        return MENU_ES[k];
      }
      return p;
    })
    .join(" → ");
  return changed ? es + '<span class="where-en">En inglés: ' + w + "</span>" : w;
}

// Help link: copy the specs so the person only has to paste them in #spicy-tweaks
document.querySelectorAll(".labLink").forEach((a) =>
  a.addEventListener("click", () => {
    try {
      if (specsDone()) navigator.clipboard.writeText(shareText());
    } catch (e) {}
  })
);
// Check off a row; the tab count goes up
["tbody", "pcBody"].forEach((id) =>
  $(id).addEventListener("change", (e) => {
    const c = e.target.closest("input.ck");
    if (!c) return;
    if (!state.done || typeof state.done !== "object") state.done = {};
    if (c.checked) state.done[c.dataset.k] = 1;
    else delete state.done[c.dataset.k];
    run();
  })
);
// Specs form in steps
const STEP_NEXT = [
  ["Next: your monitor", "Siguiente: tu monitor"],
  ["Next: your game", "Siguiente: tu juego"],
  ["Next: internet (optional)", "Siguiente: internet (opcional)"],
  ["See my settings", "Ver mis settings"],
];
function goStep(s) {
  state.step = Math.min(4, Math.max(1, s));
  run();
  window.scrollTo(0, 0);
}
$("steps").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b) goStep(+b.dataset.s);
});
$("stepBack").addEventListener("click", () => goStep(state.step - 1));
$("stepSkip").addEventListener("click", () => $("stepNext").click());
$("stepNext").addEventListener("click", () => {
  if (state.step < 4) return goStep(state.step + 1);
  editing = false;
  state.view = "game";
  run();
  window.scrollTo(0, 0);
});
$("editSpecs").addEventListener("click", () => {
  editing = true;
  goStep(1);
});
$("chips").addEventListener("click", (e) => {
  const c = e.target.closest(".chip");
  if (!c) return;
  editing = true;
  goStep(+c.dataset.s);
  let f = $(c.dataset.f);
  if (!f) return;
  if (f.classList.contains("combo-src")) f = f.nextElementSibling.firstChild;
  const box = f.closest("div") || f;
  box.scrollIntoView({ block: "center" });
  try {
    f.focus({ preventScroll: true });
  } catch (err) {}
  box.classList.add("flash");
  setTimeout(() => box.classList.remove("flash"), 1600);
});
// Start over: forget everything except the language
$("delSpecs").addEventListener("click", () => {
  if (!confirm(t("Delete all your specs and checkmarks and start over?", "¿Borrar todos tus specs y lo que marcaste y empezar de cero?"))) return;
  try {
    localStorage.setItem("mw4opt", JSON.stringify({ lang: state.lang }));
  } catch (err) {}
  location.reload();
});

// Rendering
// Section list on the side; counts = how many things to do in each. Tabs outside the game get their own group.
// counts[id] = [done, total]: "3/10", or a check when the tab is finished
function countTxt(c) {
  if (!c || !c[1]) return "";
  return c[0] >= c[1] ? "✓" : c[0] ? c[0] + "/" + c[1] : String(c[1]);
}
function tabsHtml(list, current, counts, outside) {
  let html = "",
    out = false;
  if (outside) html += "<h4>" + t("In game", "En el juego") + "</h4>";
  list.forEach(([id, en, es]) => {
    if (outside && outside.includes(id) && !out) {
      html += "<h4>" + t("Outside the game", "Fuera del juego") + "</h4>";
      out = true;
    }
    const c = counts && counts[id];
    html +=
      '<button data-t="' +
      id +
      '"' +
      (id === current ? ' class="on"' : "") +
      ">" +
      t(en, es) +
      (c ? '<i class="' + (c[1] && c[0] >= c[1] ? "all" : "") + '">' + countTxt(c) + "</i>" : "") +
      "</button>";
  });
  return html;
}
const countRows = (html) => [
  (html.match(/<tr class="(chg|fps|act)[^"]*" data-done="1"/g) || []).length,
  (html.match(/<tr class="(chg|fps|act)/g) || []).length,
];
// Short stable key for a row: where it lives + what it says (a new value = a new step)
function rowKey(ns, a, b) {
  let h = 5381;
  const s = ns + "|" + a + "|" + b;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
const isDone = (k) => !!(state.done && state.done[k]);
const ckHtml = (k) => '<input type="checkbox" class="ck" data-k="' + k + '"' + (isDone(k) ? " checked" : "") + ' aria-label="' + t("Done", "Hecho") + '" />';
// Warnings stay visible; the informational ones go inside one "More info" so the page isn't a wall of boxes
// Only the most important warning stays visible; everything else goes inside "More info"
function alertsHtml(A) {
  const box = (a) => '<div class="alert ' + a[0] + '">' + a[1] + "</div>";
  const rank = { bad: 0, warn: 1 },
    warns = A.filter((a) => a[0] !== "info").sort((x, y) => (rank[x[0]] ?? 2) - (rank[y[0]] ?? 2)),
    main = warns.slice(0, 1),
    info = warns.slice(1).concat(A.filter((a) => a[0] === "info"));
  return (
    main.map(box).join("") +
    (info.length
      ? '<details class="more"><summary>' +
        t("More info", "Más info") +
        " (" +
        info.length +
        ")</summary>" +
        info.map(box).join("") +
        "</details>"
      : "")
  );
}
// rows: arrays [name, value, default, note, flag] (game tables) or objects (see pc.js)
function rowsHtml(rows, only, ns) {
  ns = ns || "";
  let n = 0,
    html = "",
    pendingHeader = null;
  rows.forEach((r) => {
    if (!Array.isArray(r)) {
      if (r.h) {
        pendingHeader = r.h;
        return;
      }
      if (pendingHeader) {
        html += '<tr class="sub"><td colspan="4">' + pendingHeader + "</td></tr>";
        pendingHeader = null;
      }
      n++;
      const tag =
        r.tag === "warn" ? '<div class="tag warn">' + t("Important", "Importante") + "</div>" : "";
      const k = rowKey(ns, r.where + (r.what || ""), r.set);
      html +=
        '<tr class="act' + (isDone(k) ? " done" : "") + '"' + (isDone(k) ? ' data-done="1"' : "") + '><td class="n">' +
        ckHtml(k) +
        '</td><td><div class="where">' +
        menuPath(r.where) +
        "</div>" +
        (r.what ? '<div class="what">' + r.what + "</div>" : "") +
        (r.note ? '<div class="note">' + r.note + "</div>" : "") +
        '</td><td class="val">' +
        trV(r.set) +
        tag +
        "</td><td></td></tr>";
      return;
    }
    if (r[0] === "#keep") {
      // a button that opens the "leave these alone" rows
      const k = rows.filter((x) => Array.isArray(x) && x[4] === "keep").length;
      html +=
        '<tr class="sub keep-toggle"><td colspan="4"><button type="button" class="keep-btn" data-n="' +
        k +
        '">' +
        t("Show " + k + " settings you can leave as they come", "Ver " + k + " settings que puedes dejar como vienen") +
        "</button></td></tr>";
      pendingHeader = null;
      return;
    }
    if (r[0].startsWith("#")) {
      pendingHeader = trH(r[0].slice(1));
      return;
    }
    const known = r[2] && r[2] !== "—",
      change = known && r[1] !== r[2],
      fps = r[4] === "fps",
      keep = r[4] === "keep"; // shown on purpose, behind the button
    // Already at the right value by default: hidden unless "Only what to change" is off
    const same = known && !change && !fps && !keep;
    if (same && only !== false) return;
    if (pendingHeader) {
      html += '<tr class="sub"><td colspan="4">' + pendingHeader + "</td></tr>";
      pendingHeader = null;
    }
    if (!keep) n++;
    const tag = fps
      ? '<div class="tag fpsdown">' + t("Lowered for FPS", "Bajado por FPS") + "</div>"
      : same
        ? '<div class="tag">' + t("Already like this by default", "Ya viene así") + "</div>"
        : keep
        ? '<div class="tag">' + t("Leave it", "Déjalo") + "</div>"
        : "";
    const nm = trN(r[0]),
      en = state.lang === "es" && nm !== r[0] ? '<div class="en-name">' + r[0] + "</div>" : "";
    const k = rowKey(ns, r[0], r[1]),
      dn = !keep && !same && isDone(k);
    html +=
      (keep
        ? '<tr class="keep-row"><td class="n">·'
        : same
          ? '<tr><td class="n">'
          : '<tr class="' +
            (fps ? "fps" : change ? "chg" : "act") +
            (dn ? " done" : "") +
            '"' +
            (dn ? ' data-done="1"' : "") +
            '><td class="n">' +
            ckHtml(k)) +
      "</td><td>" +
      nm +
      en +
      (r[3] ? '<div class="note">' + trNote(r[3]) + "</div>" : "") +
      '</td><td class="val">' +
      (change
        ? '<span class="was" title="' + t("Default", "Como viene") + '">' + trV(r[2]) + '</span><span class="arr">→</span>'
        : "") +
      '<span class="now">' + trV(r[1]) + "</span>" +
      tag +
      "</td><td></td></tr>";
  });
  if (!html && pendingHeader) html = '<tr><td colspan="4" class="note">' + pendingHeader + "</td></tr>";
  if (!html)
    html =
      '<tr><td colspan="4" class="note">' +
      t(
        "Nothing to change here: everything stays at default.",
        "Nada que cambiar aquí: todo se queda en default."
      ) +
      "</td></tr>";
  return html;
}

function renderBoard() {
  const b = parseBoard(state.board),
    out = $("boardOut");
  if (!b) {
    out.innerHTML = "";
    return;
  }
  if (!b.chipset && !b.brand) {
    out.innerHTML = "";
    return;
  }
  out.innerHTML =
    '<span class="ok">' +
    [
      b.brand || t("Brand not detected", "Marca no detectada"),
      b.chipset
        ? t("Chipset ", "Chipset ") + "<b>" + b.chipset + "</b> (" + b.vendor + " " + b.socket + ")"
        : t("Chipset not detected", "Chipset no detectado"),
    ].join(" · ") +
    "</span>";
}

function renderAudio() {
  const g = GAMES[state.game];
  $("audioTitle").textContent = "Audio";
  $("audioLead").textContent = t(
    "Hear footsteps and where shots come from. It doesn't change your FPS. Game: ",
    "Escucha los pasos y de dónde vienen los tiros. No cambia tus FPS. Juego: "
  ) + (g ? g.name : "");
  $("audioBody").innerHTML =
    '<tr><td colspan="4">' + audioPickHtml() + "</td></tr>" + rowsHtml(audioRows(), true, "pc:audio");
  if ($("ahs"))
    $("ahs").addEventListener("change", (e) => {
      state.ahs = e.target.value;
      run();
    });
  document.querySelectorAll(".aopt").forEach((b) =>
    b.addEventListener("click", () => {
      state[b.dataset.k] = b.dataset.v;
      run();
    })
  );
  $("audioFoot").textContent = t(
    "Windows menu names are from Windows 11. Change the game in Game settings and this list changes with it.",
    "Los menús de Windows son de Windows 11. Si cambias el juego en Settings del juego, esta lista cambia con él."
  );
  $("goGame2").innerHTML =
    "<span>" +
    t("Go to Game settings", "Ir a Settings del juego") +
    "<small>" +
    t("The in-game settings for your PC and monitor", "Los settings dentro del juego para tu PC y monitor") +
    '</small></span><span class="arr">→</span>';
}

function renderPc() {
  if (!PC_TABS.some((x) => x[0] === state.pctab)) state.pctab = "windows";
  // Don't recommend anything until we know the basics of this PC
  const need = [
    [state.gpu, t("graphics card", "tarjeta gráfica")],
    [state.cpu, t("processor", "procesador")],
    [state.win, "Windows"],
  ]
    .filter((x) => !x[0])
    .map((x) => x[1]);
  $("pcEmpty").style.display = need.length ? "" : "none";
  $("pcCard").style.display = need.length ? "none" : "";
  if (need.length) {
    $("pcAlerts").innerHTML = "";
    const list = (arr, and) =>
      arr
        .map((x) => "<b>" + x + "</b>")
        .reduce((a, x, i, A) => a + (i === 0 ? "" : i === A.length - 1 ? " " + and + " " : ", ") + x, "");
    const en = list(
        need.map((x) => "your " + x),
        "and"
      ),
      es = list(
        need.map((x) => "tu " + x),
        "y"
      );
    $("pcEmptyMsg").innerHTML = t(
      "Pick " +
        en +
        " on " +
        "Edit specs" +
        " and I'll tell you what to change on your PC. The more you fill in (motherboard, internet), the more exact it gets.",
      "Escoge " +
        es +
        " en " +
        "Cambiar specs" +
        " y te digo qué cambiar en tu PC. Mientras más llenes (motherboard, internet), más exacto."
    );
    return;
  }
  $("pcAlerts").innerHTML = alertsHtml(
    pcAlerts().concat(
      state.pctab === "internet"
        ? internetAlerts()
        : state.pctab === "bios"
          ? biosAlerts()
          : state.pctab === "advanced" && state.advOk && !isLaptop()
            ? [
                [
                  "bad",
                  t(
                    "<b>At your own risk.</b> AMD's warranty doesn't cover damage from overclocking, PBO included. One change at a time.",
                    "<b>A tu riesgo.</b> La garantía de AMD no cubre daños por overclock, PBO incluido. Un cambio a la vez."
                  ),
                ],
              ]
            : []
    )
  );
  const pcRows = {
    windows: windowsRows,
    drivers: driverRows,
    bios: biosRows,
    internet: internetRows,
    check: checkRows,
    advanced: advancedRows,
  };
  const pcCounts = {};
  PC_TABS.forEach(([id]) => (pcCounts[id] = countRows(rowsHtml(pcRows[id](), true, "pc:" + id))));
  pcCounts.advanced = state.advOk || isLaptop() ? pcCounts.advanced : null; // locked until accepted
  // Basics first; BIOS, internet and the risky stuff stay closed until opened
  if (PC_MORE.includes(state.pctab)) state.pcMore = true;
  const basic = PC_TABS.filter((x) => !PC_MORE.includes(x[0])),
    more = PC_TABS.filter((x) => PC_MORE.includes(x[0]));
  $("pcTabs").innerHTML =
    "<h4>" +
    t("The basics", "Lo básico") +
    "</h4>" +
    tabsHtml(basic, state.pctab, pcCounts) +
    '<button type="button" class="more-btn">' +
    (state.pcMore ? t("Hide advanced", "Esconder avanzado") : t("Advanced: BIOS, internet", "Avanzado: BIOS, internet")) +
    '<i>' + (state.pcMore ? "−" : "+") + "</i></button>" +
    (state.pcMore ? tabsHtml(more, state.pctab, pcCounts) : "");
  const pt = PC_TABS.find((x) => x[0] === state.pctab);
  $("pcTitle").textContent = t(pt[1], pt[2]);
  if (state.pctab === "advanced" && !state.advOk && !isLaptop()) {
    $("pcBody").innerHTML = '<tr><td colspan="4">' + advancedGateHtml() + "</td></tr>";
    $("advOk").addEventListener("click", () => {
      state.advOk = true;
      run();
    });
    $("pcFoot").textContent = "";
    return;
  }
  const rows =
    state.pctab === "advanced"
      ? advancedRows()
      : state.pctab === "windows"
        ? windowsRows()
        : state.pctab === "drivers"
          ? driverRows()
          : state.pctab === "internet"
            ? internetRows()
            : state.pctab === "bios"
              ? biosRows()
              : checkRows();
  $("pcBody").innerHTML = rowsHtml(rows, true, "pc:" + state.pctab);
  $("pcFoot").textContent =
    state.pctab === "windows"
      ? (state.win
          ? ""
          : t(
              "Pick Windows 10 or 11 in Edit specs; showing Windows 11 for now. ",
              "Escoge Windows 10 u 11 en Cambiar specs; por ahora sale Windows 11. "
            )) +
        t(
          "Menu names are in English. If your Windows is in another language, the names change a little.",
          "Los menús de Windows salen en español. Si tu Windows está en inglés, debajo de cada paso tienes el nombre en inglés."
        )
      : state.pctab === "advanced"
        ? t(
            "Undo anything here by turning it off or with Clear CMOS (BIOS). If in doubt, skip it.",
            "Todo esto se deshace apagándolo o con Clear CMOS (BIOS). Si tienes dudas, no lo hagas."
          )
        : state.pctab === "bios"
          ? t(
              "Only safe settings: no overclocking and no voltage changes.",
              "Solo settings seguros: nada de overclock ni cambios de voltaje."
            )
          : state.pctab === "internet"
            ? (state.isp && state.router && state.conn
                ? ""
                : t(
                    "Fill in Your internet in Edit specs to get steps for your provider and router. ",
                    "Llena Tu internet en Cambiar specs para ver los pasos de tu proveedor y tu router. "
                  )) +
              t(
                "Router menus change with firmware updates; if something isn't where it says, search your model with that setting's name.",
                "Los menús de los routers cambian con las actualizaciones; si algo no está donde dice, busca tu modelo con el nombre de ese setting."
              )
            : state.pctab === "drivers"
              ? t(
                  "If an option doesn't appear with that name, it may be in another menu depending on your driver version.",
                  "Si alguna opción no aparece con ese nombre, puede estar en otro menú según tu versión del driver."
                )
              : t(
                  "Do this once, then check Task Manager during a match.",
                  "Haz esto una vez y después revisa el Task Manager durante una partida."
                );
}

function renderGame() {
  const g = GAMES[state.game];
  $("vGameSub").textContent = g.name;
  const ready = g.ready();
  $("empty").style.display = ready ? "none" : "";
  $("results").style.display = ready ? "" : "none";
  if (!ready) {
    // Say exactly what's missing and give a button to fix it
    const miss = [];
    if (!state.gpu) miss.push(t("graphics card", "tarjeta de video"));
    if (!state.cpu) miss.push("CPU");
    if (!state.ramGb || !state.ramType || !(state.ramSpeed >= 1600)) miss.push("RAM");
    if (!state.res) miss.push(t("resolution", "resolución"));
    if (!(state.hz >= 30)) miss.push("Hz");
    if ((g.needs || []).includes("fov") && !(state.fov >= 60 && state.fov <= 120)) miss.push("FOV");
    if (!state.win) miss.push("Windows");
    $("emptyMsg").innerHTML =
      (miss.length
        ? t("Missing: <b>", "Falta: <b>") + miss.join(", ") + "</b>. "
        : "") +
      t("Add it and you'll see the settings for this game.", "Ponlo y te salen los settings de este juego.") +
      '<br><button type="button" class="cta-sm" id="fixSpecs">' + t("Finish my specs", "Terminar mis specs") + "</button>";
    $("fixSpecs").onclick = () => $("editSpecs").click();
    return;
  }
  const tabs = g.tabs();
  if (!tabs.some((x) => x[0] === state.tab)) state.tab = tabs[0][0];
  const r = g.compute();
  const beta = r.stats.fps === "Beta";
  // Beta games have no estimate yet: the goal leads instead
  $("heroK").textContent = beta ? t("Your goal", "Tu meta") : t("Estimated FPS", "FPS estimados");
  $("estFps").textContent = beta ? r.stats.cap : r.stats.fps;
  $("estFps").className = "v" + (beta || r.stats.fpsOk ? "" : " warn");
  $("heroHz").textContent = state.hz ? "/ " + state.hz + " Hz" : "";
  $("gaugeSvg").innerHTML = gaugeSvg(beta ? 0 : parseInt(String(r.stats.fps).replace(/\D/g, ""), 10) || 0, state.hz, beta || r.stats.fpsOk);
  $("goalFact").style.display = beta ? "none" : "";
  $("verdict").className = beta ? "" : r.stats.fpsOk ? "ok" : "warn";
  $("verdict").textContent = beta
    ? ""
    : r.stats.fpsOk
      ? state.prio === "look"
        ? t("Your PC reaches the goal.", "Tu PC llega a la meta.")
        : t("Your PC reaches your monitor.", "Tu PC llega a tu monitor.")
      : t("Your PC doesn't reach the goal here.", "Tu PC no llega a la meta aquí.");
  const low = r.stats.lowered;
  $("estSub").textContent =
    (beta
      ? ""
      : low === 0
        ? t("Everything maxed. ", "Todo al máximo. ")
        : low > 0
          ? r.stats.fpsOk
            ? t(low + " settings lowered, the ones you'll barely notice. ", low + " settings bajados, los que casi no se notan. ")
            : t(low + " settings lowered. ", low + " settings bajados. ")
          : "") +
    r.stats.fpsSub +
    ".";
  $("tierName").textContent = r.stats.adj;
  $("upVal").textContent = r.stats.up || "—";
  $("capVal").textContent = r.stats.cap;
  $("capSub").textContent = r.stats.capSub;
  $("alerts").innerHTML = alertsHtml(r.alerts);
  const counts = {};
  // Beta games don't know the defaults, so every row is a step and the filter stays off
  const noDefaults = beta || r.stats.noDefaults;
  const only = !noDefaults,
    ns = state.game + ":";
  tabs.forEach(([id]) => (counts[id] = countRows(rowsHtml(r.rows[id] || [], only, ns + id))));
  $("tabs").innerHTML = tabsHtml(
    tabs,
    state.tab,
    counts,
    tabs.filter((x) => /nvapp|amdapp/.test(x[0])).map((x) => x[0])
  );
  const ct = tabs.find((x) => x[0] === state.tab);
  $("tabTitle").textContent = t(ct[1], ct[2]);
  $("tbody").innerHTML = rowsHtml(r.rows[state.tab] || [], only, ns + state.tab);
  $("footNote").textContent = g.foot(state.tab);
  $("nextBox").innerHTML = nextBoxHtml(g, r, beta);
}

// "Already had all this?" box: which profile to try next and the tips that aren't game settings
function nextBoxHtml(g, r, beta) {
  const num = (s) => parseInt(String(s).replace(/\D/g, ""), 10) || 0;
  // FPS with another profile, only for calibrated games
  const fpsWith = (p) => {
    if (beta) return 0;
    const old = state.prio;
    state.prio = p;
    let f = 0;
    try { f = num(g.compute().stats.fps); } catch (e) {}
    state.prio = old;
    return f;
  };
  const btn = (p, label) => '<button type="button" class="nb-go" data-prio="' + p + '">' + label + "</button>";
  const now = num(r.stats.fps);
  let prof = "";
  if (state.prio === "bal") {
    const f = fpsWith("perf"), gain = f - now;
    prof =
      t("<b>Want more FPS?</b> Switch to Performance. ", "<b>¿Quieres más FPS?</b> Cambia a Performance. ") +
      (gain > 2
        ? t("On your PC that's about <b>+" + gain + " FPS</b>", "En tu PC son como <b>+" + gain + " FPS</b>") + " (" + now + " → " + f + "). "
        : "") +
      t("The game looks plainer, but it runs smoother.", "El juego se ve más sencillo, pero corre más suave.") +
      btn("perf", t("Use Performance", "Usar Performance"));
  } else if (state.prio === "perf") {
    // Settings that change the look a lot and cost little, if the card has VRAM to spare
    const cheap = [];
    Object.values(r.rows || {}).forEach((rows) =>
      (Array.isArray(rows) ? rows : []).forEach((x) => {
        if (Array.isArray(x) && !String(x[0]).startsWith("#") && /textur|anisotrop/i.test(x[0]) && !/streaming|sampler|resolution/i.test(x[0]) && !cheap.includes(x[0])) cheap.push(x[0]);
      })
    );
    const v = vramOf();
    prof =
      t("<b>Looks too plain?</b> ", "<b>¿Se ve muy feo?</b> ") +
      (cheap.length && v >= 8
        ? t(
            "Raise <b>" + cheap.slice(0, 3).join("</b>, <b>") + "</b>. With your " + v + " GB they barely cost FPS and the game looks much better. ",
            "Sube <b>" + cheap.slice(0, 3).join("</b>, <b>") + "</b>. Con tus " + v + " GB casi no cuestan FPS y el juego se ve mucho mejor. "
          )
        : "") +
      t("Or switch to Balanced: it still aims for your monitor's Hz.", "O cambia a Balanced: sigue buscando los Hz de tu monitor.") +
      btn("bal", t("Use Balanced", "Usar Balanced"));
  } else {
    prof =
      t("<b>Doesn't feel smooth?</b> Switch to Balanced: it aims for your monitor's Hz instead of looks.", "<b>¿No se siente suave?</b> Cambia a Balanced: busca los Hz de tu monitor en vez de que se vea bonito.") +
      btn("bal", t("Use Balanced", "Usar Balanced"));
  }
  const gpu = state.gpu || "",
    nv = gpu.startsWith("NVIDIA"),
    amd = gpu.startsWith("AMD"),
    cap = frameCap();
  const tip = (h, p) => "<li><b>" + h + "</b> " + p + "</li>";
  const tips = [
    tip(
      t("Frame cap.", "Límite de FPS."),
      t(
        "Yours is " + cap + " FPS, a bit under your " + state.hz + " Hz. With G-Sync/FreeSync that feels smoother than uncapped FPS, and the card isn't pinned at 100%, which adds input lag.",
        "El tuyo es " + cap + " FPS, un poco debajo de tus " + state.hz + " Hz. Con G-Sync/FreeSync se siente más parejo que con los FPS sueltos, y la tarjeta no se queda al 100%, que añade input lag."
      )
    ),
    nv
      ? tip("NVIDIA Reflex.", t("If the game has it, use On + Boost. It lowers input lag without costing FPS.", "Si el juego lo tiene, ponlo en On + Boost. Baja el input lag sin costar FPS."))
      : amd
        ? tip("AMD Anti-Lag.", t("If the game has Anti-Lag 2, turn it on there. If not, use AMD Radeon Anti-Lag in AMD Software → Gaming → Graphics.", "Si el juego tiene Anti-Lag 2, préndelo ahí. Si no, usa AMD Radeon Anti-Lag en AMD Software → Gaming → Graphics."))
        : "",
    tip(
      t("1% lows (stutter with good FPS).", "1% lows (tirones con buenos FPS)."),
      t(
        "Check that XMP/EXPO is on (BIOS section of the PC tab), close what runs in the background, and keep the game on an SSD. ",
        "Revisa que el XMP/EXPO esté prendido (sección de BIOS en la pestaña de PC), cierra lo que corre detrás y ten el juego en un SSD. "
      ) + '<a href="../stutter/">' + t("Check stutter →", "Revisar tirones →") + "</a>"
    ),
    tip(
      t("Temperatures.", "Temperaturas."),
      t(
        "Open HWiNFO (Sensors) and play 15 minutes. If the CPU hits 90–95 °C or the card goes past about 85 °C, it slows itself down: clean the dust and check the fans.",
        "Abre HWiNFO (Sensors) y juega 15 minutos. Si el CPU pega en 90–95 °C o la tarjeta pasa de unos 85 °C, baja la velocidad sola: límpiale el polvo y revisa los fans."
      )
    ),
    tip(
      t("Undervolt (optional, advanced).", "Undervolt (opcional, avanzado)."),
      t(
        "Same FPS with less heat and noise. " + (nv ? "On NVIDIA it's done with the curve in MSI Afterburner. " : amd ? "On AMD it's in AMD Software → Performance → Tuning. " : "") + "Go in small steps, and if the game crashes, go back one.",
        "Mismos FPS con menos calor y ruido. " + (nv ? "En NVIDIA se hace con la curva de MSI Afterburner. " : amd ? "En AMD está en AMD Software → Performance → Tuning. " : "") + "Ve poco a poco, y si el juego se cierra, vuelve un paso atrás."
      )
    ),
  ].join("");
  return (
    '<h4>' + t("Already had all this?", "¿Ya tenías todo esto?") + "</h4>" +
    "<p>" + t("Then your PC is already set up right. Here's what's left to get more out of it:", "Entonces tu PC ya está bien configurada. Esto es lo que te queda para sacarle más:") + "</p>" +
    '<div class="nb-prof">' + prof + "</div>" +
    '<details class="nb-tips"><summary>' + t("Advanced tips", "Tips avanzados") + "</summary><ul>" + tips + "</ul></details>"
  );
}
document.addEventListener("click", (e) => {
  const b = e.target.closest(".nb-go");
  if (!b) return;
  const el = document.querySelector('#prio [data-v="' + b.dataset.prio + '"]');
  if (el) el.click();
});

// Plain-text result people can paste in a group; the link travels with it
function shareText() {
  const g = GAMES[state.game],
    r = g.compute(),
    beta = r.stats.fps === "Beta",
    short = (x) => (x || "").replace(/^(NVIDIA|AMD|Intel) /, "").replace(/^Core /, ""),
    res = { 1080: "1080p", 2560: "2560x1080", 1440: "1440p", 3440: "3440x1440", 2160: "4K", 5120: "5120x2160" }[state.res],
    line = "━━━━━━━━━━━━━━━━━━",
    row = (k, v) => (v ? "▸ " + k + ": " + v : "");
  return [
    "DIALED IN  |  " + g.name.toUpperCase(),
    line,
    row("GPU", short(state.gpu)),
    row("CPU", short(state.cpu)),
    row("RAM", state.ramGb ? state.ramGb + " GB " + (state.ramType || "").toUpperCase() + (state.ramSpeed ? "-" + state.ramSpeed : "") : ""),
    row("Monitor", res ? res + (state.hz ? " · " + state.hz + " Hz" : "") : ""),
    g.needs.includes("mode") ? row(t("Mode", "Modo"), state.mode === "wz" ? "Warzone" : "Multiplayer") : "",
    line,
    beta
      ? row(t("Goal", "Meta"), r.stats.cap + " FPS")
      : row(t("Estimated", "Estimado"), r.stats.fps + " FPS"),
    row(t("Settings", "Settings"), r.stats.adj),
    row("Upscaling", r.stats.up),
    "▸ " + t("My real FPS", "Mis FPS reales") + ": " + (realFps() || "___"),
    line,
    t("Dial in yours: ", "Saca el tuyo: ") + "https://spicytweaks.com/",
  ]
    .filter(Boolean)
    .join("\n");
}
function realFps() {
  const v = parseInt($("realFps").value, 10);
  return v > 0 && v < 1000 ? v : 0;
}
// Square-ish card (1080x1350) people can post or send; drawn on a canvas, nothing uploaded
async function shareCard() {
  const g = GAMES[state.game],
    r = g.compute(),
    beta = r.stats.fps === "Beta",
    real = realFps(),
    W = 1080,
    H = 1350,
    P = 80,
    c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d"),
    F = (w, px) => w + " " + px + "px Inter, system-ui, sans-serif",
    C = { bg: "#0e0e10", line: "#26262b", line2: "#34343a", text: "#ededee", muted: "#8c8c94", faint: "#5d5d66", accent: "#ff7a1a", warn: "#f5c400", good: "#7bd88f" };
  try {
    await Promise.all([F(800, 100), F(700, 40), F(600, 40), F(500, 30)].map((f) => document.fonts.load(f)));
  } catch (e) {}
  const text = (str, px, w, col, X, Y, align) => {
    x.font = F(w, px);
    x.fillStyle = col;
    x.textAlign = align || "left";
    x.fillText(str, X, Y);
    x.textAlign = "left";
    return x.measureText(str).width;
  };
  const hr = (Y) => {
    x.fillStyle = C.line;
    x.fillRect(P, Y, W - 2 * P, 2);
  };
  x.fillStyle = C.bg;
  x.fillRect(0, 0, W, H);
  // header, same as the app: logo, Dialed In, por Sofrito
  const logo = new Image();
  logo.src = "../assets/logo.svg";
  try {
    await logo.decode();
    x.drawImage(logo, P, 70, 76, 76);
  } catch (e) {}
  let w = text("Dialed ", 50, 800, C.text, P + 94, 126);
  w += text("In", 50, 800, C.accent, P + 94 + w, 126);
  text(t("by Spicy Tweaks", "por Spicy Tweaks"), 26, 500, C.muted, P + 94 + w + 18, 126);
  // spec chips, like the bar above the results
  const short = (v) => (v || "").replace(/^(NVIDIA|AMD|Intel) /, "").replace(/^Core /, ""),
    res = { 1080: "1080p", 2560: "2560x1080", 1440: "1440p", 3440: "3440x1440", 2160: "4K", 5120: "5120x2160" }[state.res],
    gname = g.name.replace(" (Beta)", "").replace("Call of Duty: ", "").replace(" / Warzone", ""),
    chips = [
      short(state.gpu),
      short(state.cpu),
      state.ramGb ? state.ramGb + " GB " + (state.ramType || "").toUpperCase() + (state.ramSpeed ? "-" + state.ramSpeed : "") : "",
      res ? res + (state.hz ? " · " + state.hz + " Hz" : "") : "",
      gname + (g.needs.includes("mode") ? " · " + (state.mode === "wz" ? "Warzone" : "Multiplayer") : ""),
    ].filter(Boolean);
  let cx = P,
    cy = 210;
  x.font = F(500, 27);
  chips.forEach((ch) => {
    const cw = x.measureText(ch).width + 48;
    if (cx + cw > W - P) {
      cx = P;
      cy += 76;
    }
    x.beginPath();
    x.roundRect(cx, cy, cw, 60, 30);
    x.fillStyle = "#151518";
    x.fill();
    x.strokeStyle = C.line2;
    x.lineWidth = 2;
    x.stroke();
    text(ch, 27, 500, C.text, cx + 24, cy + 40);
    cx += cw + 14;
  });
  let y = cy + 60 + 44;
  hr(y);
  // the number leads
  y += 90;
  text(beta ? t("Your goal", "Tu meta") : t("Estimated FPS", "FPS estimados"), 32, 500, C.muted, P, y);
  y += 200;
  const ok = beta || r.stats.fpsOk,
    big = String(beta ? r.stats.cap : r.stats.fps),
    bw = text(big, 220, 800, ok ? C.text : C.warn, P - 6, y);
  if (state.hz) text("/ " + state.hz + " Hz", 50, 600, C.muted, P + bw + 16, y);
  if (!beta) {
    y += 76;
    text(
      ok ? t("Your PC reaches the goal.", "Tu PC llega a la meta.") : t("Your PC doesn't reach the goal here.", "Tu PC no llega a la meta aquí."),
      34,
      600,
      ok ? C.good : C.warn,
      P,
      y
    );
  }
  // facts, same rows as the app
  y += 56;
  const facts = [
    [t("How it looks", "Cómo se ve"), r.stats.adj],
    ["Upscaling", r.stats.up || ""],
    [t("Real FPS in game", "FPS reales en el juego"), real ? real + " FPS" : ""],
  ].filter((f) => f[1]);
  facts.forEach(([k, v], i) => {
    hr(y);
    y += 72;
    text(k, 32, 500, C.muted, P, y);
    text(v, 36, 700, i === 2 ? C.accent : C.text, W - P, y, "right");
    y += 40;
  });
  // footer
  hr(H - 150);
  text(t("Dial in yours", "Saca el tuyo"), 32, 500, C.muted, P, H - 72);
  text("spicytweaks.com", 32, 700, C.accent, W - P, H - 72, "right");
  return new Promise((done) => c.toBlob(done, "image/png"));
}
async function shareImage() {
  const b = $("shareImg"),
    old = b.textContent;
  b.disabled = true;
  try {
    const blob = await shareCard(),
      file = new File([blob], "dialed-in-result.png", { type: "image/png" });
    const mobile = matchMedia("(pointer: coarse)").matches;
    let copied = false;
    // On a computer, copy the image so it can be pasted straight into Discord (Ctrl+V)
    if (!mobile && navigator.clipboard && window.ClipboardItem) {
      try {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        copied = true;
        b.textContent = t("Copied! Paste it with Ctrl+V", "¡Copiada! Pégala con Ctrl+V");
        setTimeout(() => (b.textContent = old), 3000);
      } catch (e) {}
    }
    if (copied) {
    } else if (mobile && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], text: shareText() });
      } catch (e) {}
    } else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "dialed-in-result.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      b.textContent = t("Saved", "Guardada");
      setTimeout(() => (b.textContent = old), 2000);
    }
  } finally {
    b.disabled = false;
  }
}
function copyShare() {
  const b = $("shareBtn"),
    txt = shareText(),
    ok = () => {
      b.textContent = t("Copied", "Copiado");
      b.classList.add("done");
      setTimeout(() => {
        b.textContent = t("Copy text", "Copiar texto");
        b.classList.remove("done");
      }, 2000);
    };
  try {
    navigator.clipboard.writeText(txt).then(ok, () => prompt("", txt));
  } catch (e) {
    prompt("", txt);
  }
}

// What the person entered, as short chips above the results
// Each chip opens the form on the step and field it came from
const CHIP_FIELD = [
  ["gpu", 1],
  ["cpu", 1],
  ["ramGb", 1],
  ["res", 2],
  ["game", 3],
];
function chipsHtml() {
  const g = GAMES[state.game],
    short = (x) => (x || "").replace(/^(NVIDIA|AMD|Intel) /, "").replace(/^Core /, ""),
    res = { 1080: "1080p", 2560: "2560×1080", 1440: "1440p", 3440: "3440×1440", 2160: "4K", 5120: "5120×2160" }[state.res];
  return [
    short(state.gpu),
    short(state.cpu),
    state.ramGb && state.ramType
      ? state.ramGb + " GB " + state.ramType.toUpperCase() + (state.ramSpeed ? "-" + state.ramSpeed : "")
      : "",
    res ? res + (state.hz ? " · " + state.hz + " Hz" : "") : "",
    g ? g.name.replace("Call of Duty: ", "").replace(" / Warzone", "") + (g.needs.includes("fov") ? " · " + (state.mode === "wz" ? "Warzone" : "Multiplayer") : "") : "",
  ]
    .map((x, i) => [x, CHIP_FIELD[i]])
    .filter((x) => x[0])
    .map(
      ([x, f]) =>
        '<button type="button" class="chip" data-f="' + f[0] + '" data-s="' + f[1] + '" title="' + t("Change", "Cambiar") + '">' + x + "</button>"
    )
    .join('<span class="sep">·</span>');
}
// Speedometer like the logo: the arc is the estimate, the white mark is the monitor's Hz
function gaugeSvg(fps, hz, ok) {
  const cx = 130,
    cy = 132,
    R = 110,
    max = Math.max(60, Math.ceil((Math.max(fps, hz || 0) * 1.2) / 30) * 30),
    pt = (v, r) => {
      const a = Math.PI * (1 - Math.min(v, max) / max);
      return [cx + r * Math.cos(a), cy - r * Math.sin(a)];
    },
    arc = (v) => {
      const [x, y] = pt(v, R);
      return "M " + (cx - R) + " " + cy + " A " + R + " " + R + " 0 0 1 " + x.toFixed(1) + " " + y.toFixed(1);
    };
  let s = '<path d="' + arc(max) + '" fill="none" stroke="var(--line2)" stroke-width="10" stroke-linecap="round"/>';
  for (let i = 0; i <= 12; i++) {
    const [x1, y1] = pt((max * i) / 12, R - 16),
      [x2, y2] = pt((max * i) / 12, R - (i % 3 ? 21 : 26));
    s += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="var(--faint)" stroke-width="2" stroke-linecap="round"/>';
  }
  if (fps > 0)
    s += '<path d="' + arc(fps) + '" fill="none" stroke="' + (ok ? "var(--accent)" : "var(--warn)") + '" stroke-width="10" stroke-linecap="round"/>';
  if (hz) {
    const [x1, y1] = pt(hz, R - 9),
      [x2, y2] = pt(hz, R + 9),
      [lx, ly] = pt(hz, R + 24);
    s +=
      '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="var(--text)" stroke-width="3" stroke-linecap="round"/>' +
      '<text x="' + lx.toFixed(1) + '" y="' + (ly + 4).toFixed(1) + '" text-anchor="middle" class="gz">' + hz + "</text>";
  }
  return s;
}
function specsDone() {
  return !!(state.gpu && state.cpu && state.win && GAMES[state.game].ready());
}
function run() {
  bindUI();
  save();
  renderBoard();
  $("formWrap").style.display = editing ? "" : "none";
  $("specBar").style.display = editing ? "none" : "";
  $("resultsWrap").style.display = editing ? "none" : "";
  $("chips").innerHTML = chipsHtml();
  document.querySelectorAll("#formWrap .step").forEach((el) => (el.style.display = +el.dataset.s === state.step ? "" : "none"));
  [...$("steps").children].forEach((b) => {
    b.classList.toggle("on", +b.dataset.s === state.step);
    b.classList.toggle("done", +b.dataset.s < state.step);
  });
  $("stepBack").style.visibility = state.step > 1 ? "" : "hidden";
  $("stepSkip").style.display = state.step === 4 ? "" : "none";
  $("stepNext").textContent = t(...STEP_NEXT[state.step - 1]);
  [...$("view").children].forEach((b) => b.classList.toggle("on", !editing && b.dataset.v === state.view));
  $("pcView").style.display = state.view === "pc" ? "" : "none";
  $("gameView").style.display = state.view === "game" ? "" : "none";
  $("audioView").style.display = state.view === "audio" ? "" : "none";
  renderPc();
  renderAudio();
  renderGame();
  $("about").innerHTML = aboutHtml();
  $("newsBtn").textContent = t("What's new", "Novedades");
  $("goPc").innerHTML =
    "<span>" +
    t("Next: Your PC", "Ahora: Tu PC") +
    "<small>" +
    t("Windows, drivers and BIOS settings to get even more FPS", "Settings de Windows, drivers y BIOS para sacarle más FPS") +
    '</small></span><span class="arr">→</span>';
  $("goGame").innerHTML =
    "<span>" +
    t("Go to Game settings", "Ir a Settings del juego") +
    "<small>" +
    t("The in-game settings for your PC and monitor", "Los settings dentro del juego para tu PC y monitor") +
    '</small></span><span class="arr">→</span>';
}

// About: why I made this, thanks, contact
// Add people who send real FPS here: ["Nickname","game"]
// [name, what they did, Spanish version if it needs one]
const THANKS = [
  ["Chimichurri", "RTX 5060 · Warzone"],
  ["MBP", "RTX 2070 Super · Warzone"],
  ["ElCompay", "RTX 5060 Ti · Warzone"],
  ["chem_z", "RTX 4060 Ti · Warzone · NVIDIA settings idea", "RTX 4060 Ti · Warzone · idea de los settings de NVIDIA"],
  ["Cabo", "RTX 5080 · Warzone and Arc Raiders · first 5K2K test", "RTX 5080 · Warzone y Arc Raiders · primera prueba en 5K2K"],
  ["ajsanti", "RTX 5070 Ti · Ultra 9 285K · Warzone · Core Ultra calibration", "RTX 5070 Ti · Ultra 9 285K · Warzone · calibración de los Core Ultra"],
];
// Where to find me
const SOC_ICON = {
  discord: "M20.317 4.37a19.8 19.8 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.3 18.3 0 0 0-5.487 0 13 13 0 0 0-.617-1.25.08.08 0 0 0-.079-.037A19.7 19.7 0 0 0 3.677 4.37a.1.1 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.08.08 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.08.08 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13 13 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10 10 0 0 0 .372-.292.07.07 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.07.07 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.08.08 0 0 0 .084.028 19.8 19.8 0 0 0 6.002-3.03.08.08 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.06.06 0 0 0-.031-.03M8.02 15.33c-1.182 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418m7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418",
  youtube: "M23.498 6.186a3.02 3.02 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.02 3.02 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.02 3.02 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.02 3.02 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814M9.545 15.568V8.432L15.818 12z",
  instagram: "M7.03.084c-1.277.06-2.149.264-2.91.563a5.9 5.9 0 0 0-2.124 1.388 5.9 5.9 0 0 0-1.38 2.127C.321 4.926.12 5.8.064 7.076s-.069 1.688-.063 4.947.021 3.667.083 4.947c.061 1.277.264 2.149.563 2.911.308.789.72 1.457 1.388 2.123a5.9 5.9 0 0 0 2.129 1.38c.763.295 1.636.496 2.913.552 1.278.056 1.689.069 4.947.063s3.668-.021 4.947-.082c1.28-.06 2.147-.265 2.91-.563a5.9 5.9 0 0 0 2.123-1.388 5.9 5.9 0 0 0 1.38-2.129c.295-.763.496-1.636.551-2.912.056-1.28.07-1.69.063-4.948-.006-3.258-.02-3.667-.081-4.947-.06-1.28-.264-2.148-.564-2.911a5.9 5.9 0 0 0-1.387-2.123 5.86 5.86 0 0 0-2.128-1.38C19.074.322 18.202.12 16.924.066 15.647.009 15.236-.006 11.977 0S8.31.021 7.03.084m.14 21.693c-1.17-.05-1.805-.245-2.228-.408a3.7 3.7 0 0 1-1.382-.895 3.7 3.7 0 0 1-.9-1.378c-.165-.423-.363-1.058-.417-2.228-.06-1.264-.072-1.644-.08-4.848-.006-3.204.006-3.583.061-4.848.05-1.169.246-1.805.408-2.228.216-.561.477-.96.895-1.382a3.7 3.7 0 0 1 1.379-.9c.423-.165 1.057-.361 2.227-.417 1.265-.06 1.644-.072 4.848-.08 3.203-.006 3.583.006 4.85.062 1.168.05 1.804.244 2.227.408.56.216.96.475 1.382.895s.681.817.9 1.378c.165.422.362 1.056.417 2.227.06 1.265.074 1.645.08 4.848.005 3.203-.006 3.583-.061 4.848-.051 1.17-.245 1.805-.408 2.23-.216.56-.477.96-.896 1.38a3.7 3.7 0 0 1-1.378.9c-.422.165-1.058.362-2.226.418-1.266.06-1.645.072-4.85.079s-3.582-.006-4.848-.06m9.783-16.192a1.44 1.44 0 1 0 1.437-1.442 1.44 1.44 0 0 0-1.437 1.442M5.839 12.012a6.161 6.161 0 1 0 12.323-.024 6.162 6.162 0 0 0-12.323.024M8 12.008A4 4 0 1 1 12.008 16 4 4 0 0 1 8 12.008",
  facebook: "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a9 9 0 0 1 1.141.195v3.325a9 9 0 0 0-.653-.036 27 27 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.7 1.7 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647",
};
const SOCIAL = [
  ["YouTube", "https://www.youtube.com/@spicy.tweaks", "youtube", "#ff0000"],
  ["Instagram", "https://www.instagram.com/spicytweaks", "instagram", "#dd2a7b"],
  ["Facebook", "https://www.facebook.com/share/1MeZ4Wmqcp/", "facebook", "#1877f2"],
  ["Discord", "https://discord.gg/SxsVU6W648", "discord", "#5865f2"],
];
function aboutHtml() {
  const es = state.lang === "es";
  const story = es
    ? [
        "Tengo un Ryzen 7 7800X3D con una RTX 5060 Ti y un monitor de 144Hz. Con esa PC estaba jugando MW4 a unos 90 FPS, y eso no tenía sentido.",
        "Me puse a buscar y encontré varias cosas: <b>Discord estaba grabando clips en el fondo</b> (en el Task Manager, Video Encode estaba en 13%), <b>la memoria de la tarjeta estaba llena</b>, <b>la RAM estaba corriendo a 4800</b> en vez de su velocidad, y el <b>DLSS estaba en Quality</b>.",
        "Apagué los clips, bajé el VRAM Scale a 70, prendí EXPO en el BIOS y puse el DLSS en Performance con el modelo Transformer. <b>Ahora estoy en 140–142.</b>",
        "Ninguna guía me dijo todo eso junto, así que hice esta. Los números de COD están calibrados con mi PC y con pruebas reales de Warzone que me mandaron. Los otros juegos todavía no, por eso dicen Beta.",
      ]
    : [
        "I've got a Ryzen 7 7800X3D, an RTX 5060 Ti and a 144Hz monitor. With that PC I was playing MW4 at around 90 FPS, and that made no sense.",
        "I started digging and found a few things: <b>Discord was recording clips in the background</b> (Task Manager showed Video Encode at 13%), <b>the card's memory was full</b>, <b>my RAM was running at 4800</b> instead of its rated speed, and <b>DLSS was on Quality</b>.",
        "I turned off clips, dropped VRAM Scale to 70, turned on EXPO in the BIOS and set DLSS to Performance with the Transformer model. <b>Now I'm at 140–142.</b>",
        "No guide told me all of that together, so I made this one. The COD numbers are calibrated on my PC and on real Warzone tests people sent me. The other games aren't yet, that's why they say Beta.",
      ];
  const thanks = THANKS.length
    ? THANKS.map((x) => "<b>" + x[0] + "</b>" + (x[1] ? " (" + ((es && x[2]) || x[1]) + ")" : "")).join(" · ")
    : t(
        "Nobody yet. Send me your real FPS and your name goes here.",
        "Nadie todavía. Mándame tus FPS reales y tu nombre va aquí."
      );
  return (
    '<div class="story"><div>' +
    '<h3 class="first">' +
    t("Thanks to", "Gracias a") +
    "</h3><p>" +
    thanks +
    "</p></div><div>" +
    '<h3 class="first">' +
    t("Something wrong?", "¿Algo está mal?") +
    "</h3><p>" +
    t(
      "A menu moved, a setting doesn't exist anymore or your FPS don't match? Open a ticket in <b>#support</b>. Want to send your numbers? Drop them in <b>#results</b>. Want us to help tune your PC? Open a ticket in <b>#support</b> too. It's all in the <b>Spicy Tweaks Discord</b>.",
      "¿Un menú cambió de lugar, un setting ya no existe o tus FPS no cuadran? Abre un ticket en <b>#support</b>. ¿Quieres mandar tus números? Déjalos en <b>#results</b>. ¿Quieres que te ayudemos con tu PC? Abre un ticket en <b>#support</b> también. Todo está en el <b>Discord de Spicy Tweaks</b>."
    ) +
    "</p></div></div>" +
    '<div class="links-row"><a class="join" href="https://discord.gg/SxsVU6W648" target="_blank" rel="noopener">' +
    t("Join the Discord", "Únete al Discord") +
    "</a>" +
    '<div class="social">' +
    SOCIAL.map(
      ([n, u, ic, col]) =>
        '<a class="pill soc-pill" style="--sc:' + col + '" href="' + u + '" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="' + SOC_ICON[ic] + '"/></svg>' + n + "</a>"
    ).join("") +
    "</div></div>" +
    '<p class="note priv2">' +
    t(
      "Without an account, nothing you enter leaves your device. With an account, your specs are saved to it so you see them anywhere.",
      "Sin cuenta, nada de lo que pones sale de tu equipo. Con cuenta, tus specs se guardan en ella para que te salgan en cualquier lado."
    ) +
    "</p>"
  );
}

// Copy buttons
function copyBtn(btnId, preId) {
  $(btnId).addEventListener("click", () => {
    navigator.clipboard
      .writeText($(preId).textContent)
      .then(() => {
        $(btnId).textContent = t("Copied!", "¡Copiado!");
        setTimeout(() => ($(btnId).textContent = t("Copy command", "Copiar comando")), 1500);
      })
      .catch(() => {
        $(btnId).textContent = t("Select it and copy manually", "Selecciónalo y cópialo a mano");
      });
  });
}
copyBtn("copyPs", "psCmd");
copyBtn("copyAll", "psAll");

// RAM part number helper
function partCheck() {
  const raw = $("partNum").value.trim();
  const out = $("partOut");
  if (!raw) {
    out.innerHTML = "";
    return;
  }
  const pn =
    raw
      .split(/\s+/)
      .filter((x) => /[0-9]/.test(x) && x.length > 5)
      .pop() || raw;
  const q = encodeURIComponent(pn + " RAM speed MT/s");
  let html =
    '<a href="https://www.google.com/search?q=' +
    q +
    '" target="_blank" rel="noopener">' +
    t("Search", "Buscar") +
    " «" +
    pn.replace(/[<>&"]/g, "") +
    "» " +
    t("on Google", "en Google") +
    "</a>";
  const m = pn.match(
    /(?:^|[^0-9])(2133|2400|2666|2933|3000|3200|3600|4000|4400|4800|5200|5600|6000|6200|6400|6600|6800|7200|7600|8000|8200|8400)(?![0-9])/
  );
  if (m) {
    const rated = +m[1],
      cur = +state.ramSpeed || 0;
    html +=
      '<div style="margin-top:6px">' +
      t(
        "Looks like your RAM is rated for <b>" + rated + " MT/s</b> (confirm on Google). ",
        "Parece que tu RAM es de <b>" + rated + " MT/s</b> (confírmalo en Google). "
      );
    if (cur && cur < rated)
      html +=
        '<span class="warn">' +
        t(
          "It's running at " + cur + ": go into the BIOS and enable <b>EXPO</b> (AMD) or <b>XMP</b> (Intel).",
          "Está corriendo a " + cur + ": entra al BIOS y activa <b>EXPO</b> (AMD) o <b>XMP</b> (Intel)."
        ) +
        "</span>";
    else if (cur >= rated)
      html +=
        '<span class="ok">' +
        t(
          "It's already running at its rated speed. Nothing to do.",
          "Ya está corriendo a su velocidad. No tienes que hacer nada."
        ) +
        "</span>";
    html += "</div>";
  } else
    html +=
      '<div class="note" style="margin-top:6px">' +
      t(
        "Couldn't read the speed from the code; search it on Google and compare with the Task Manager number.",
        "No pude sacar la velocidad del código; búscalo en Google y compáralo con el número del Task Manager."
      ) +
      "</div>";
  out.innerHTML = html;
}
$("partNum").addEventListener("input", partCheck);
$("lang").addEventListener("click", () => setTimeout(partCheck, 0));
$("ramSpeed").addEventListener("input", partCheck);

// What's new popup
const VERSION = "2027.01.01.1";
function newsHtml() {
  const es = state.lang === "es";
  const log = es
    ? [
        ["1 ene", "Juego nuevo (Beta): Apex Legends."],
        ["1 ene", "Ahora están los Intel Xeon (E5 v2, v3 y v4 de las placas X99/X79, E3 y W)."],
        ["1 ene", "Con la app en español, los menús de Windows salen en español, con el nombre en inglés debajo."],
        ["30 dic", "Juego nuevo (Beta): GTA V / GTA Online (versión Enhanced)."],
        ["29 dic", "Los Intel Core Ultra 200S (285K, 265K, 245K...) ahora están calibrados con pruebas reales en Warzone. Gracias a ajsanti. Y en la computadora, Share image copia la imagen para pegarla en Discord con Ctrl+V."],
        ["29 dic", "Juego nuevo (Beta): Cyberpunk 2077."],
        [
          "29 dic",
          "Juegos nuevos (Beta): WARDOGS, Rob Run, Borderlands 4, EA SPORTS FC 27, NBA 2K27 y WoW Forever. Escógelos arriba en el juego y te dice los settings para tu PC.",
        ],
        [
          "28 dic",
          "Nuevo: Audio, arriba al lado de Tu PC. Escoge si usas audífonos o bocinas, cómo están conectados y la marca, y te dice qué cambiar en Windows, Discord, el app de tu headset y el audio de Warzone y Fortnite para escuchar mejor los pasos.",
        ],
        [
          "27 dic",
          "Nuevo juego en Beta: Arena Breakout: Infinite. Escógelo en Juego y mándame tus FPS reales.",
        ],
        [
          "27 dic",
          "Añadí más de 40 tarjetas y CPUs que faltaban: RX 6950 XT, 6900 XT, 6800, 6750 XT, 7900 GRE, 7600 XT, 9060 XT 8GB, RX 580/570, Vega, RTX 4080, 4070 Ti, 5050, 3050, serie RTX 20, GTX 10/900, Arc A750/B570, más laptops y gráficos integrados (780M, 890M).",
        ],
        [
          "26 dic",
          "Nuevo juego en Beta: F1 25 (también con el Season Pack 2026). Escógelo en Juego y dime tus FPS reales con el benchmark del juego.",
        ],
        [
          "22 dic",
          "Nuevo: ¿Se te traba el juego? Arriba está el botón. Graba un minuto con PresentMon o CapFrameX y te dice cuántos tirones tuviste y a qué apuntan, o corre un comando y te dice qué programas de fondo (RGB, overlays, sincronización) los pueden estar causando. Todo corre en tu navegador.",
        ],
        [
          "22 dic",
          "La GPU y el CPU ahora tienen buscador: escribe un pedazo del nombre (4060, 5700, 7800x3d) y te aparece. Añadí la RX 5700 XT, 5700, 5600 XT y 5500 XT, y separé la RTX 4060 Ti en 8GB y 16GB.",
        ],
        [
          "7 dic",
          "Pa los monitores 5K2K y 4K: si tu PC no llega a la meta, COD ahora te dice cuántos FPS sacarías a la mitad de la resolución (2560×1080 o 1920×1080), que se ve limpia y muchos monitores la corren a más Hz. Y ajusté el cálculo de 5120×2160 con la primera prueba real: una RTX 5080 con un 9950X3D aguantó ~110 en Warzone.",
        ],
        [
          "7 dic",
          "Nueva resolución: 5120×2160 (ultrawide 5K2K, como el LG UltraGear 45). Los FPS en esa resolución son estimados hasta que alguien me mande pruebas reales.",
        ],
        [
          "7 dic",
          "Gears of War: E-Day en Beta. Es pesado (Unreal Engine 5), así que el app te pone el upscaler, baja lo que más FPS cuesta y deja las texturas según la VRAM de tu tarjeta. Si lo juegas, mándame tu resultado con Compartir imagen.",
        ],
        [
          "7 dic",
          "Ahora puedes compartir tu resultado. Debajo de los FPS está Compartir imagen, que te hace una imagen con tus specs y lo que te dio el app, y Copiar texto pa pegarlo en un grupo. Si ya jugaste, pon tus FPS reales y salen en la imagen. Mándamela, que con eso afino el app.",
        ],
        [
          "6 dic",
          "Diseño nuevo. Lo primero que ves es tu resultado en grande, tus specs salen arriba en una línea, cada setting dice qué tenía antes, y el switch de \"Solo lo que hay que cambiar\" esconde lo que ya está bien. Las specs ahora se llenan en 3 pasos cortos. Y abajo están mi Facebook, Instagram y el Discord de WOLF Pack.",
        ],
        [
          "4 dic",
          "Forza Horizon 6 en Beta. Ray tracing apagado, texturas según tu VRAM (las tarjetas de 8 GB se llenan rápido en este juego) y la meta en máximo 120 FPS, porque en carreras no necesitas más. Si lo juegas, pon tus FPS en #share-your-results.",
        ],
        [
          "4 dic",
          "Ya funciona con laptops. Añadí las tarjetas de laptop (RTX 30, 40 y 50) y los CPUs de laptop de Intel y AMD. Si escoges una, el app te da los pasos de laptop: jugar conectado, el modo Turbo/Performance del app del fabricante, el MUX switch, la ventilación, y BIOS y RAM como son en un laptop. Los FPS de laptop son estimados: la misma tarjeta rinde distinto según el laptop, así que mándame tus FPS reales.",
        ],
        [
          "3 dic",
          "Ya hay monitores ultrawide: 2560×1080 y 3440×1440. Los FPS en ultrawide son estimados hasta que alguien me mande pruebas reales.",
        ],
        [
          "3 dic",
          "Nuevo: debajo del juego escoges qué te importa más. Rendimiento (los Hz de tu monitor aunque se vea más sencillo), Equilibrado (llegar a tus Hz y que se vea lo mejor posible) o Gráficos (que se vea mejor con menos FPS, como un 70% de tus Hz). Funciona en todos los juegos.",
        ],
        [
          "3 dic",
          "El app no es solo de FPS. Arriba ahora sale tu meta (los Hz de tu monitor), cómo se va a ver el juego y, más chiquito, el estimado de FPS. Si tu PC no llega a los Hz de tu monitor, ya no te pone todo en el piso: busca lo máximo que puede sin que el juego se vea mal.",
        ],
        [
          "2 dic",
          "Me están entrando de otros países, así que añadí Rogers y Bell (Canadá), y BT, Virgin Media y Sky (Reino Unido) en la parte de internet. También la RTX 2070 y la serie GTX 10 (1060 a 1080 Ti), pa los que se pasan de consola con una PC usada. Las GTX no tienen DLSS, así que el app les pone FSR. Y en las RTX 50 ahora deja el DLSS en Transformer y baja otras cosas primero: en mi 5060 Ti, Transformer en Performance me da 140–142 y CNN en Balanced me daba ~135.",
        ],
        [
          "28 nov",
          'Le cambié el look, le puse un logo y la sección de por qué la hice. También metí los avisos que no eran urgentes en un "Más info", que eso parecía un manual.',
        ],
        [
          "28 nov",
          "Fortnite, Battlefield 6 y Arc Raiders en Beta. Los settings salen de guías actuales, pero no tienen FPS estimado hasta que alguien me mande números reales.",
        ],
        [
          "28 nov",
          "Ya no es solo pa MW4. Ahora tiene Tu PC: Windows, drivers, BIOS, internet y una pestaña de Avanzado pa los que les gusta vivir peligrosamente.",
        ],
        [
          "21 nov",
          "Añadí el 9850X3D y Ultra Performance pa 4K, porque un pana con una 5080 me preguntó por qué sacaba 110 FPS.",
        ],
        [
          "17 nov",
          "La app me prometía 141 FPS y yo sacaba 105. La arreglé con números reales de mi PC. Ahora te dice la verdad aunque duela.",
        ],
      ]
    : [
        ["Jan 1", "New game (Beta): Apex Legends."],
        ["Jan 1", "Intel Xeon CPUs are in now (E5 v2, v3 and v4 on X99/X79 boards, E3 and W)."],
        ["Dec 30", "New game (Beta): GTA V / GTA Online (Enhanced edition)."],
        ["Dec 29", "Intel Core Ultra 200S CPUs (285K, 265K, 245K...) are now calibrated with real Warzone tests. Thanks to ajsanti. And on a computer, Share image copies the image so you can paste it in Discord with Ctrl+V."],
        ["Dec 29", "New game (Beta): Cyberpunk 2077."],
        [
          "Dec 29",
          "New games (Beta): WARDOGS, Rob Run, Borderlands 4, EA SPORTS FC 27, NBA 2K27 and WoW Forever. Pick them up top in the game list and it gives you the settings for your PC.",
        ],
        [
          "Dec 28",
          "New: Audio, at the top next to Your PC. Pick headphones or speakers, how they connect and the brand, and it tells you what to change in Windows, Discord, your headset's app and Warzone and Fortnite audio to hear footsteps better.",
        ],
        [
          "Dec 27",
          "New Beta game: Arena Breakout: Infinite. Pick it in Game and send me your real FPS.",
        ],
        [
          "Dec 27",
          "Added 40+ missing cards and CPUs: RX 6950 XT, 6900 XT, 6800, 6750 XT, 7900 GRE, 7600 XT, 9060 XT 8GB, RX 580/570, Vega, RTX 4080, 4070 Ti, 5050, 3050, RTX 20 series, GTX 10/900, Arc A750/B570, plus more laptops and integrated graphics (780M, 890M).",
        ],
        [
          "Dec 26",
          "New Beta game: F1 25 (works with the 2026 Season Pack too). Pick it in Game and send me your real FPS from the in-game benchmark.",
        ],
        [
          "Dec 22",
          "New: Is your game stuttering? The button is at the top. Record a minute with PresentMon or CapFrameX and it tells you how many stutters you had and what they point to, or run one command and it tells you which background programs (RGB, overlays, cloud sync) may be causing them. It all runs in your browser.",
        ],
        [
          "Dec 22",
          "GPU and CPU now have search: type part of the name (4060, 5700, 7800x3d) and it shows up. Added the RX 5700 XT, 5700, 5600 XT and 5500 XT, and split the RTX 4060 Ti into 8GB and 16GB.",
        ],
        [
          "Dec 7",
          "For 5K2K and 4K monitors: if your PC can't reach the goal, COD now tells you how many FPS you'd get at half the resolution (2560×1080 or 1920×1080), which scales cleanly and many monitors run at higher Hz. I also tuned the 5120×2160 math with the first real test: an RTX 5080 with a 9950X3D held ~110 in Warzone.",
        ],
        [
          "Dec 7",
          "New resolution: 5120×2160 (5K2K ultrawide, like the LG UltraGear 45). FPS at that resolution are estimates until someone sends me real tests.",
        ],
        [
          "Dec 7",
          "Gears of War: E-Day is in Beta. It's heavy (Unreal Engine 5), so the app sets your upscaler, lowers what costs the most FPS and picks textures based on your card's VRAM. If you play it, send me your result with Share image.",
        ],
        [
          "Dec 7",
          "You can share your result now. Under the FPS there's Share image, which makes a picture with your specs and what the app gave you, and Copy text to paste in a group. If you already played, put your real FPS and they go on the image. Send it to me, it helps me fine-tune the app.",
        ],
        [
          "Dec 6",
          "New look. Your result comes first and big, your specs sit on one line at the top, every setting says what it was before, and the \"Only what to change\" switch hides what's already right. Specs now go in 3 short steps. And my Facebook, Instagram and the WOLF Pack Discord are at the bottom.",
        ],
        [
          "Dec 4",
          "Forza Horizon 6 is in Beta. Ray tracing off, textures based on your VRAM (8 GB cards fill up fast in this game) and the goal capped at 120 FPS, because racing doesn't need more. If you play it, post your FPS in #share-your-results.",
        ],
        [
          "Dec 4",
          "Laptops are in. I added laptop graphics cards (RTX 30, 40 and 50) and Intel and AMD laptop CPUs. Pick one and the app gives you laptop steps: play plugged in, the Turbo/Performance mode in the maker's app, the MUX switch, airflow, and BIOS and RAM the way they work on a laptop. Laptop FPS are estimates: the same card runs differently from one laptop to another, so send me your real FPS.",
        ],
        [
          "Dec 3",
          "Ultrawide monitors are in: 2560×1080 and 3440×1440. Ultrawide FPS are estimates until someone sends me real tests.",
        ],
        [
          "Dec 3",
          "New: under the game you pick what matters more to you. Performance (your monitor's Hz even if it looks plainer), Balanced (reach your Hz and look as good as possible) or Visuals (looks better with fewer FPS, about 70% of your Hz). Works for every game.",
        ],
        [
          "Dec 3",
          "The app isn't just about FPS. The top now shows your goal (your monitor's Hz), how the game will look and, smaller, the FPS estimate. If your PC can't reach your monitor's Hz, it no longer puts everything on the floor: it goes for the most it can while the game still looks good.",
        ],
        [
          "Dec 2",
          "People are showing up from other countries, so I added Rogers and Bell (Canada), and BT, Virgin Media and Sky (UK) to the internet section. Also the RTX 2070 and the GTX 10 series (1060 to 1080 Ti), for people coming over from console with a used PC. GTX cards don't have DLSS, so the app gives them FSR instead. And on RTX 50 cards the app now keeps DLSS on Transformer and lowers other stuff first: on my 5060 Ti, Transformer on Performance gives me 140–142 and CNN on Balanced gave me ~135.",
        ],
        [
          "Nov 28",
          'New look, a logo and a section on why I made this. I also moved the non-urgent notes into "More info", it was reading like a manual.',
        ],
        [
          "Nov 28",
          "Fortnite, Battlefield 6 and Arc Raiders in Beta. Settings come from current guides, but no FPS estimate until someone sends me real numbers.",
        ],
        [
          "Nov 28",
          "It's not just for MW4 anymore. There's now Your PC: Windows, drivers, BIOS, internet and an Advanced tab for the ones who like to live dangerously.",
        ],
        [
          "Nov 21",
          "Added the 9850X3D and Ultra Performance for 4K, because a friend with a 5080 asked why he was getting 110 FPS.",
        ],
        [
          "Nov 17",
          "The app promised me 141 FPS and I was getting 105. Fixed it with real numbers from my PC. Now it tells you the truth even if it hurts.",
        ],
      ];
  const items = log.map(([d, x]) => "<b>" + d + ":</b> " + x);
  return (
    '<div style="float:right" class="newslang"><button class="news-btn" data-v="en" type="button">EN</button><button class="news-btn" data-v="es" type="button">ES</button></div><h2>' +
    t("What's new", "Qué hay de nuevo") +
    '</h2><div class="ver">' +
    t("by Spicy Tweaks", "por Spicy Tweaks") +
    "</div><ul>" +
    items.map((i) => "<li>" + i + "</li>").join("") +
    '</ul><button class="close" id="newsClose" type="button">' +
    t("Got it", "Entendido") +
    "</button>"
  );
}
function openNews() {
  $("newsBox").innerHTML = newsHtml();
  $("news").classList.add("open");
  $("newsClose").focus();
}
function closeNews() {
  $("news").classList.remove("open");
  $("newsBtn").classList.remove("new");
  try {
    localStorage.setItem("mw4opt_seen", VERSION);
  } catch (e) {}
}
$("newsBtn").addEventListener("click", openNews);
$("news").addEventListener("click", (e) => {
  if (e.target.id === "news" || e.target.id === "newsClose") return closeNews();
  const v = e.target.dataset && e.target.dataset.v;
  if (v && e.target.closest(".newslang")) {
    state.lang = v;
    run();
    openNews();
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("news").classList.contains("open")) closeNews();
});
$("lang").addEventListener("click", () =>
  setTimeout(() => {
    if ($("news").classList.contains("open")) openNews();
  }, 0)
);

editing = !specsDone();
run();
{
  let seen = null;
  try {
    seen = localStorage.getItem("mw4opt_seen");
  } catch (e) {}
  if (seen !== VERSION) $("newsBtn").classList.add("new");
}
