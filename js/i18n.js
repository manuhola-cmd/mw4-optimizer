// ---------- Language (EN / ES) ----------
function t(en,es){ return state.lang==="es" ? es : en; }
const STATIC_ES = {
 pc:"Tu PC", gpu:"Tarjeta gráfica (GPU)", cpu:"Procesador (CPU)", type:"Tipo", ramspeed:"Velocidad de RAM (MT/s)",
 ramhelp_t:"¿Cómo sé la velocidad de mi RAM?",
 ram1:'<b>Velocidad actual:</b> aprieta <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Esc</kbd> para abrir el Task Manager → pestaña <b>Performance</b> → <b>Memory</b>. Abajo dice <b>Speed</b> (ej. 4800 MT/s). Ese número va en el campo de arriba.',
 ram2:'<b>Abre PowerShell:</b> dale al botón de <b>Start</b> (el logo de Windows), escribe <b>PowerShell</b> y dale <kbd>Enter</kbd>. Se abre una ventana azul o negra.',
 ram3:'<b>Copia este comando</b> con el botón, pégalo en PowerShell con <kbd>Ctrl</kbd>+<kbd>V</kbd> (o clic derecho) y dale <kbd>Enter</kbd>:',
 ram4:'<b>Copia el PartNumber</b> que sale (el código largo, ej. <i>F5-6000J3038F16G</i>) y pégalo aquí:',
 monitor:"Tu monitor", res:"Resolución", hz:"Hz / FPS meta",
 dual:"Uso dos (o más) monitores", vrr:"Mi monitor tiene G-Sync / FreeSync",
 vrrhelp_t:"¿Cómo sé si mi monitor tiene G-Sync / FreeSync?",
 vrr1:'<b>Revisa el programa de tu tarjeta:</b><br><b>NVIDIA:</b> clic derecho en el escritorio → <b>NVIDIA Control Panel</b> → en el menú de la izquierda, en <b>Display</b>, busca <b>Set up G-SYNC</b>. Si aparece, tu monitor lo soporta.<br><b>AMD:</b> abre <b>AMD Software: Adrenalin</b> → <b>Gaming</b> → <b>Display</b>. Si ves <b>AMD FreeSync</b>, tu monitor lo soporta.',
 vrr2:'<b>Revisa el menú del monitor:</b> con los botones del monitor busca <b>FreeSync</b>, <b>Adaptive-Sync</b>, <b>G-Sync</b> o <b>VRR</b> y ponlo en <b>On</b>. Muchos monitores vienen con eso apagado, y entonces el paso 1 no enseña la opción.',
 vrr3:'<b>¿Todavía no estás seguro?</b> Busca el modelo del monitor en la etiqueta de atrás, o en Windows: <b>Settings → System → Display → Advanced display</b>. Búscalo en Google con "FreeSync" o "G-Sync".',
 vrr4:'<b>Usa cable DisplayPort</b> si puedes. Con tarjetas NVIDIA, muchos monitores solo activan G-Sync/FreeSync por DisplayPort, no por HDMI.',
 vrr5:'Si encontraste cualquiera de estas opciones, <b>marca la casilla de arriba</b>. Si no, déjala sin marcar.',
 play:"Cómo juegas", fov:"Campo de visión (FOV)", mode:"Modo",
 empty_t:"Ya casi", empty:"Llena todos los campos de la izquierda (GPU, CPU, RAM, resolución, Hz y FOV) para ver los settings que tienes que cambiar.",
 k_fps:"FPS estimados", k_adj:"Ajustes", k_cap:"Límite de FPS",
 t_display:"Pantalla", t_quality:"Calidad", t_advanced:"Calidad avanzada", t_view:"Vista", t_iface:"Interfaz",
 th_set:"Ajuste", th_to:"Ponlo en", copycmd:"Copiar comando", select:"Seleccionar…",
 ph_ram:"ej. 6000", ph_part:"Pega tu PartNumber aquí", ph_hz:"ej. 144", ph_fov:"60–120 (ej. 105)",
 allhelp_t:"Saca todas mis specs de una vez",
 all1:'<b>Abre PowerShell:</b> dale al botón de <b>Start</b> (el logo de Windows), escribe <b>PowerShell</b> y dale <kbd>Enter</kbd>.',
 all2:'<b>Copia este comando</b> con el botón, pégalo en PowerShell con <kbd>Ctrl</kbd>+<kbd>V</kbd> (o clic derecho) y dale <kbd>Enter</kbd>:',
 all3:'<b>Usa lo que te sale</b> para llenar los campos de abajo: <b>GPU</b>, <b>CPU</b>, una línea de <b>RAM stick</b> por cada memoria (suma los GB), <b>Motherboard</b> (copia la línea completa), <b>Windows</b> 10 u 11 y <b>Disk</b> (NVMe = el SSD más rápido, SATA SSD, o HDD = disco duro). No se envía nada a ningún lado: solo corre en tu PC.',
 board:"Motherboard", ph_board:"ej. ROG STRIX B650E-E GAMING WIFI",
 boardhelp_t:"¿Cómo encuentro mi motherboard y el BIOS?",
 board1:'Aprieta <kbd>Win</kbd>+<kbd>R</kbd>, escribe <b>msinfo32</b> y dale <kbd>Enter</kbd>.',
 board2:'En <b>System Summary</b>, busca <b>BaseBoard Manufacturer</b> y <b>BaseBoard Product</b>. Copia el Product (el modelo) en el campo de arriba.',
 board3:'El <b>chipset</b> está dentro del nombre del modelo (por ejemplo <b>B650E</b> en <i>ROG STRIX B650E-E</i>). El app lo saca por ti.',
 board4:'En esa misma ventana, <b>BIOS Version/Date</b> te dice qué tan viejo es tu BIOS. Si tiene más de un año, vale la pena buscar una actualización en la página del fabricante.',
 disk:"Juegos instalados en", hdd:"Disco duro (HDD)",
 winhelp_t:"¿Cómo veo mi Windows y mi disco?",
 win1:'<b>Versión de Windows:</b> aprieta <kbd>Win</kbd>+<kbd>R</kbd>, escribe <b>winver</b> y dale <kbd>Enter</kbd>. Dice Windows 10 o Windows 11.',
 win2:'<b>Tipo de disco:</b> abre el Task Manager (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Esc</kbd>) → <b>Performance</b>. Cada <b>Disk</b> enseña su letra (C:, D:…) y su tipo: <b>SSD (NVMe)</b>, <b>SSD</b> o <b>HDD</b>.',
 win3:'<b>En qué disco están tus juegos:</b> en Battle.net, Steam o Epic, abre los settings del juego y mira la carpeta de instalación. La letra del principio (C:, D:…) es el disco.',
 yourgame:"Tu juego", game:"Juego",
 v_pc:"1 · Tu PC", v_pc_s:"Windows, drivers y revisiones. Ayuda en todos los juegos.", v_game:"2 · Settings del juego",
 th_where:"Dónde", by:"por Sofrito · WOLF Pack",
 yournet:"Tu internet", conn:"PC conectada por", o_cable:"Cable (Ethernet)", isp:"Proveedor", router:"Router",
 nethelp_t:"¿Cómo reviso esto?",
 net1:'<b>Cable o Wi‑Fi:</b> abre el Task Manager (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Esc</kbd>) → <b>Performance</b>. Si ves <b>Ethernet</b> con tráfico, estás por cable; si ves <b>Wi‑Fi</b>, no.',
 net2:'<b>Router:</b> es la app que usas para manejar tu Wi‑Fi (eero, Google Home, Nighthawk, ASUS Router, Deco/Tether…) o la marca en el equipo. Si solo tienes el equipo que te dio el proveedor, escoge <b>Solo el gateway de mi proveedor</b>.'
};
function applyStatic(){
  document.documentElement.lang = state.lang;
  document.querySelectorAll("[data-i18n]").forEach(el=>{
    if(el.dataset.en===undefined) el.dataset.en = el.innerHTML;
    const es = STATIC_ES[el.dataset.i18n];
    el.innerHTML = (state.lang==="es" && es) ? es : el.dataset.en;
  });
  document.querySelectorAll("[data-i18n-ph]").forEach(el=>{
    if(el.dataset.enph===undefined) el.dataset.enph = el.placeholder;
    const es = STATIC_ES[el.dataset.i18nPh];
    el.placeholder = (state.lang==="es" && es) ? es : el.dataset.enph;
  });
}
// Setting names (best-effort Spanish; the English name is shown underneath)
const NAME_ES = {
 "Color Preset":"Preajuste de color","Blue colors (friendly)":"Colores azules (aliados)","Red colors (enemy)":"Colores rojos (enemigos)",
 "All other colors":"Todos los demás colores","Contested Color":"Color disputado","Squad Member Color":"Color de miembro de escuadra",
 "Color Filter":"Filtro de color","Color Filter Target":"Objetivo del filtro de color","World Color Intensity":"Intensidad de color del mundo",
 "Display Mode":"Modo de pantalla","Display Monitor":"Monitor","Display Adapter":"Adaptador de pantalla",
 "Screen Refresh Rate":"Frecuencia de actualización","Display Resolution":"Resolución de pantalla","Aspect Ratio":"Relación de aspecto",
 "Background Shader Preloading":"Precarga de shaders en segundo plano","Restart Shader Preloading":"Reiniciar precarga de shaders",
 "Display Gamma":"Gamma de pantalla","SDR Calibration":"Calibración SDR",
 "NVIDIA Reflex Low Latency":"NVIDIA Reflex Baja latencia","Low Latency (Reflex / Anti-Lag)":"Baja latencia (Reflex / Anti-Lag)",
 "V-Sync (Gameplay)":"Sincronización vertical (partida)","V-Sync (Menus)":"Sincronización vertical (menús)",
 "Custom Frame Rate Limit":"Límite de fotogramas personalizado","Eco Mode Preset":"Preajuste de modo ecológico",
 "Reduce Menu Render Resolution":"Reducir resolución de renderizado en menús","Pause Game Rendering":"Pausar renderizado del juego",
 "Reduce Quality When Inactive":"Reducir calidad al estar inactivo","Focused Mode":"Modo enfocado","High Dynamic Range (HDR)":"Alto rango dinámico (HDR)",
 "Graphic Preset":"Preajuste de gráficos","Frame Generation":"Generación de fotogramas","Ray Tracing":"Trazado de rayos",
 "Advanced Quality Settings":"Ajustes de calidad avanzados","Resolution Scaling Technique":"Técnica de escalado de resolución",
 "Sharpness":"Nitidez","Variable Rate Shading":"Sombreado de tasa variable",
 "World Motion Blur":"Desenfoque de movimiento del mundo","Weapon Motion Blur":"Desenfoque de movimiento del arma",
 "World Depth of Field":"Profundidad de campo del mundo","Weapon Depth of Field":"Profundidad de campo del arma","Film Grain":"Grano de película",
 "VRAM Scale Target":"Objetivo de escala de VRAM","Texture Resolution":"Resolución de texturas","Texture Filter Anisotropic":"Filtro anisotrópico de texturas",
 "Detail Quality":"Calidad de detalles","Particle Resolution":"Resolución de partículas","Bullet Impacts":"Impactos de bala","Persistent Effects":"Efectos persistentes",
 "Shader Quality":"Calidad de shaders","Surface Quality":"Calidad de superficies","On-Demand Texture Streaming":"Transmisión de texturas a pedido",
 "Local Texture Streaming Quality":"Calidad de transmisión local de texturas","In-Game Video Quality":"Calidad de video en el juego",
 "Shadow Quality":"Calidad de sombras","Shadow Filtering Quality":"Calidad de filtrado de sombras","Screen Space Shadows":"Sombras en espacio de pantalla",
 "Occlusion and Screen Space Lighting":"Oclusión e iluminación en espacio de pantalla","Static Reflection Quality":"Calidad de reflejos estáticos",
 "Screen Space Reflections":"Reflejos en espacio de pantalla","Terrain Quality":"Calidad del terreno","Volumetric Quality":"Calidad volumétrica",
 "Deferred Physics Quality":"Calidad de física diferida","Weather Grid Volumes Quality":"Calidad de volúmenes climáticos","Water Quality":"Calidad del agua",
 "Field of View (FOV)":"Campo de visión (FOV)","Enhanced FOV":"Campo de visión mejorado","ADS Field of View":"Campo de visión al apuntar",
 "3rd Person Field of View":"Campo de visión en 3.ª persona","Vehicle Field of View":"Campo de visión de vehículos",
 "1st Person Camera Movement":"Movimiento de cámara en 1.ª persona","3rd Person Camera Movement":"Movimiento de cámara en 3.ª persona",
 "3rd Person ADS Transition":"Transición al apuntar en 3.ª persona","Inverted Flashbang":"Granada cegadora invertida",
 // NVIDIA
 "Low Latency Mode":"Modo de baja latencia","Power Management Mode":"Modo de control de energía","Vertical Sync":"Sincronización vertical",
 "Max Frame Rate":"Velocidad máxima de fotogramas","Texture Filtering – Quality":"Filtrado de texturas – Calidad","Anisotropic Filtering":"Filtrado anisotrópico",
 "Antialiasing – Mode":"Antialiasing – Modo","Shader Cache Size":"Tamaño de caché de shaders","Image Scaling":"Escalado de imagen",
 "Monitor Technology":"Tecnología del monitor","Preferred Refresh Rate":"Frecuencia de actualización preferida",
 "DLSS Override – Model Presets":"Anulación de DLSS – Preajustes de modelo","DLSS Override – Frame Generation":"Anulación de DLSS – Generación de fotogramas",
 "Set up G-SYNC":"Configurar G-SYNC","Change resolution → Refresh rate":"Cambiar resolución → Frecuencia de actualización",
 "Change resolution → Output dynamic range":"Cambiar resolución → Rango dinámico de salida","Change resolution → Output color depth":"Cambiar resolución → Profundidad de color de salida",
 // AMD
 "Graphics Profile":"Perfil de gráficos","Wait for Vertical Refresh":"Esperar actualización vertical","Frame Rate Target Control":"Control de objetivo de fotogramas",
 "Texture Filtering Quality":"Calidad de filtrado de texturas","Surface Format Optimization":"Optimización del formato de superficie",
 "Tessellation Mode":"Modo de teselación","Shader Cache":"Caché de shaders","Virtual Super Resolution":"Superresolución virtual",
 "GPU Scaling":"Escalado de GPU","Integer Scaling":"Escalado de enteros","Color Depth":"Profundidad de color","Pixel Format":"Formato de píxeles",
 // Intel
 "Frame Rate Limiter":"Limitador de fotogramas","Frame Generation (driver)":"Generación de fotogramas (driver)","Adaptive Sync":"Sincronización adaptativa",
 "Refresh Rate":"Frecuencia de actualización","Quantization Range":"Rango de cuantización",
 // Windows (Spanish Windows menus)
 "System → Display → Graphics → Call of Duty":"Sistema → Pantalla → Gráficos → Call of Duty",
 "System → Display → Graphics → Hardware-accelerated GPU scheduling":"Sistema → Pantalla → Gráficos → Programación de GPU acelerada por hardware",
 "Gaming → Game Mode":"Juegos → Modo de juego",
 "System → Display → Advanced display → Refresh rate":"Sistema → Pantalla → Pantalla avanzada → Frecuencia de actualización",
 "System → Power → Power mode":"Sistema → Energía → Modo de energía"
};
const VAL_ES = {
 "Max":"Máximo","Leave default":"Déjalo en default","Filter 2":"Filtro 2","Both":"Ambos",
 "On":"Activado","Off":"Desactivado","High":"Alto","Normal":"Normal","Low":"Bajo","Very Low":"Muy bajo","Medium":"Medio",
 "Custom":"Personalizado","Default":"Predeterminado","Automatic":"Automático","Auto":"Automático","Recommended":"Recomendado",
 "Fullscreen Exclusive":"Pantalla completa exclusiva","Fullscreen Borderless":"Pantalla completa sin bordes",
 "Efficiency":"Eficiencia","Optimal":"Óptimo","30 Seconds":"30 segundos","Minimal":"Mínimo","Standard":"Estándar",
 "Affected":"Afectado","Wide":"Amplio","Minimal (25%)":"Mínimo (25%)","Default (100%)":"Predeterminado (100%)",
 "All":"Todo","Water Caustics":"Cáusticas del agua","Cutscenes Only":"Solo cinemáticas",
 "Quality":"Calidad","Balanced":"Equilibrado","Performance":"Rendimiento","Ultra Performance":"Ultra rendimiento","DLAA (native quality)":"DLAA (calidad nativa)","Native AA":"AA nativo",
 "3rd Person ADS":"Apuntado en 3.ª persona","On + Boost":"Activado + Boost",
 "Your main monitor":"Tu monitor principal","The monitor you play on":"El monitor donde juegas",
 "Only after updating your GPU driver":"Solo después de actualizar el driver de tu tarjeta",
 "Dark areas visible without washing out bright ones":"Que veas lo oscuro sin que lo claro se vea lavado",
 "See «Advanced Quality» tab":"Ver pestaña «Calidad avanzada»",
 "Prefer Maximum Performance":"Preferir rendimiento máximo","Use the 3D application setting":"Usar la configuración de la aplicación 3D",
 "High Quality":"Alta calidad","Application-controlled":"Controlado por la aplicación","Unlimited":"Ilimitado","Driver Default":"Predeterminado del driver",
 "G-SYNC Compatible":"Compatible con G-SYNC","Fixed Refresh":"Frecuencia fija","Highest available":"La más alta disponible","Latest":"Más reciente",
 "Not applicable":"No aplica","Full":"Completo","Limited":"Limitado",
 "Enable G-SYNC, G-SYNC Compatible → Enable for windowed and full screen mode":"Habilitar G-SYNC, compatible con G-SYNC → Habilitar para modo de ventana y pantalla completa",
 "Enable G-SYNC, G-SYNC Compatible → Enable for full screen mode":"Habilitar G-SYNC, compatible con G-SYNC → Habilitar para modo de pantalla completa",
 "Off, unless application specifies":"Desactivado, a menos que la aplicación lo especifique","AMD Optimized":"Optimizado por AMD",
 "Enabled":"Habilitado","Disabled":"Deshabilitado","Application Choice":"Elección de la aplicación",
 "Let Windows decide":"Dejar que Windows decida","Best performance":"Máximo rendimiento","Balanced":"Equilibrado"
};
const NOTE_ES = {
 "If you don't see this option, your monitor or Windows doesn't have HDR on. Nothing to do.":"Si no ves esta opción, tu monitor o Windows no tiene HDR activado. No tienes que hacer nada.",
 "Change this FIRST. Do it later and it resets everything else.":"Cámbialo PRIMERO. Si lo haces después, te resetea todo.",
 "Fake frames and more input lag. Not for multiplayer.":"Frames falsos y más input lag. En multiplayer, no.",
 "Wider view; the app already accounts for the fps it costs":"Ves más por los lados; el app ya le restó los fps que cuesta",
 "Bigger enemies, but less peripheral view":"Enemigos más grandes, pero ves menos por los lados",
 "The in-game NVIDIA Reflex already handles this":"El NVIDIA Reflex del juego ya se encarga de esto",
 "So the card doesn't slow down mid-match":"Pa que la tarjeta no se baje de velocidad en plena partida",
 "Leave off without G-Sync":"Sin G-Sync, déjalo apagado","The cap is already set in-game":"El límite ya lo pones dentro del juego",
 "Sharper textures; almost no FPS cost":"Texturas más nítidas; casi no cuesta FPS","The in-game DLSS handles it":"El DLSS del juego se encarga",
 "Fewer stutters while the game compiles shaders":"Menos stutters cuando el juego compila shaders","You already use DLSS":"Ya usas DLSS",
 "Newest DLSS model: sharper, costs a few FPS (you have room)":"Modelo de DLSS más nuevo: más nítido, cuesta algunos FPS (te sobran)",
 "Don't force the newest model: it costs FPS. The in-game DLSS Model setting handles it":"No fuerces el modelo más nuevo: cuesta FPS. El ajuste DLSS Model del juego se encarga",
 "Adds input lag":"Añade input lag","Needed for G-Sync to work in Borderless":"Hace falta para que el G-Sync funcione en Borderless",
 "Correct colors and blacks":"Colores y negros correctos","HYPR-RX off so you control each option":"HYPR-RX apagado para controlar cada opción",
 "If the game has its own Anti-Lag 2, use that and leave this Off":"Si el juego tiene su propio Anti-Lag 2, usa ese y deja esto en Off",
 "Limits your FPS":"Te limita los FPS","Lowers resolution when you move":"Baja la resolución cuando te mueves",
 "You already use FSR in-game":"Ya usas FSR en el juego","The game already has Sharpness":"El juego ya tiene Nitidez",
 "Can cause stutters with FreeSync":"Puede causar stutters con FreeSync","Sharper textures, almost no cost":"Texturas más nítidas, casi sin costo",
 "If the game has its own low-latency mode, use that":"Si el juego tiene su propio modo de baja latencia, usa ese",
 "Makes sure the game always uses your graphics card":"Así el juego siempre usa tu tarjeta de video",
 "Make sure Windows isn't set to 60 Hz":"Verifica que Windows no esté en 60 Hz",
 "Makes enemies and teammates pop out from the map":"Hace que los enemigos y tu equipo resalten del mapa",
 "Everything except Contested and Squad Member":"Todos menos Contested y Squad Member",
 "The game's own anti-aliasing / DLSS handles it":"El anti-aliasing / DLSS del juego se encarga","Use the game's DLSS instead":"Usa el DLSS del juego"
};
const HDR_ES = {
 "General":"General","Details & Textures":"Detalles y texturas","Shadows":"Sombras","Lighting & Reflections":"Iluminación y reflejos",
 "Advanced":"Avanzado","Windows (Settings)":"Windows (Configuración)",
 "NVIDIA App → Graphics → Global Settings (or NVIDIA Control Panel → Manage 3D Settings)":"NVIDIA App → Gráficos → Configuración global (o Panel de control de NVIDIA → Administrar configuración 3D)",
 "NVIDIA App → Graphics → Program Settings → Call of Duty":"NVIDIA App → Gráficos → Configuración de programa → Call of Duty",
 "NVIDIA Control Panel → Display":"Panel de control de NVIDIA → Pantalla",
 "AMD Software: Adrenalin → Gaming → Graphics (global or Call of Duty profile)":"AMD Software: Adrenalin → Juegos → Gráficos (global o perfil de Call of Duty)",
 "AMD Software → Gaming → Display":"AMD Software → Juegos → Pantalla",
 "Interface → Readability → Color Customization":"Interfaz → Legibilidad → Personalización de colores",
 "AMD Software: Adrenalin → Gaming → Graphics (global)":"AMD Software: Adrenalin → Juegos → Gráficos (global)",
 "Intel Graphics Software → Graphics":"Intel Graphics Software → Gráficos","Intel Graphics Software → Display":"Intel Graphics Software → Pantalla"
};
const es = (map,x) => state.lang==="es" && map[x] ? map[x] : x;
const trN = x => es(NAME_ES,x), trNote = x => es(NOTE_ES,x), trH = x => es(HDR_ES,x);
function trV(x){
  if(state.lang!=="es") return x;
  if(VAL_ES[x]) return VAL_ES[x];
  // "NVIDIA DLSS → Quality", "Personalizado → Partida 141", etc.: translate the part after the arrow
  const m = x.match(/^(.*?) → (.*)$/); if(m && VAL_ES[m[2]]) return m[1]+" → "+VAL_ES[m[2]];
  return x;
}

