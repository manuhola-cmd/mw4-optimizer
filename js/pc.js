// =====================================================================
// "Your PC" section: things that help every game (Windows, drivers, checklist)
// Rows can be arrays (setting tables, same format as games) or objects:
//   {h:"Header"}  or  {where:"Menu path (English)", what:"what it is", set:"value", note:"why", tag:"chg"|"warn"|""}
// Menu paths stay in English on purpose: they match an English Windows and are easy to search.
// =====================================================================
const PC_TABS = [["windows","Windows","Windows"],["drivers","Drivers","Drivers"],["check","Before you play","Antes de jugar"]];

function gameExe(){ const g=GAMES[state.game]; return g ? g.exe : t("your game","tu juego"); }

function windowsRows(){
  const w10 = state.win==="10", gpu = state.gpu || t("your graphics card","tu tarjeta de video");
  const hz = state.hz>=30 ? state.hz+" Hz" : t("Highest available","La más alta disponible");
  const R = [];
  if(w10){
    R.push({h:"Windows 10"},
     {where:"Settings → Gaming → Game Mode", what:t("Game Mode","Modo de juego"), set:"On", note:t("Gives the game priority over background stuff.","Le da prioridad al juego sobre lo que corre en el fondo.")},
     {where:"Settings → System → Display → Graphics settings → Hardware-accelerated GPU scheduling", what:t("GPU scheduling","Programación de GPU"), set:"On", note:t("Restart the PC after changing it. If you don't see it, your card or driver doesn't support it.","Reinicia la PC después de cambiarlo. Si no lo ves, tu tarjeta o driver no lo soporta.")},
     {where:"Settings → System → Display → Graphics settings → "+gameExe()+" → Options", what:t("Which GPU the game uses","Qué GPU usa el juego"), set:"High performance ("+gpu+")", note:t("If the game isn't listed, add it with Browse (its .exe).","Si el juego no sale en la lista, añádelo con Browse (su .exe).")},
     {where:"Settings → System → Display → Advanced display settings → Refresh rate", what:t("Monitor refresh rate","Frecuencia del monitor"), set:hz, note:t("Make sure Windows isn't stuck at 60 Hz.","Verifica que Windows no esté en 60 Hz.")},
     {where:"Control Panel → Power Options", what:t("Power plan","Plan de energía"), set:"High performance", note:t("If you don't see it, open Show additional plans.","Si no lo ves, abre Show additional plans.")},
     {where:"Settings → Gaming → Captures → Record in the background while I'm playing a game", what:t("Background recording","Grabación en segundo plano"), set:"Off", note:t("Recording the last few minutes costs FPS all the time.","Grabar los últimos minutos te cuesta FPS todo el tiempo.")},
     {where:"Task Manager (Ctrl+Shift+Esc) → Startup", what:t("Apps that start with Windows","Apps que arrancan con Windows"), set:t("Disable what you don't need","Desactiva lo que no uses"), note:t("Keep audio, GPU driver and antivirus. Launchers, RGB apps and updaters can go.","Deja el audio, el driver de la tarjeta y el antivirus. Launchers, apps de RGB y updaters pueden irse.")}
    );
  } else {
    R.push({h:"Windows 11"},
     {where:"Settings → Gaming → Game Mode", what:t("Game Mode","Modo de juego"), set:"On", note:t("Gives the game priority over background stuff.","Le da prioridad al juego sobre lo que corre en el fondo.")},
     {where:"Settings → System → Display → Graphics → Advanced graphics settings → Hardware-accelerated GPU scheduling", what:t("GPU scheduling","Programación de GPU"), set:"On", note:t("Restart the PC after changing it. If you don't see it, your card or driver doesn't support it.","Reinicia la PC después de cambiarlo. Si no lo ves, tu tarjeta o driver no lo soporta.")},
     {where:"Settings → System → Display → Graphics → Optimizations for windowed games", what:t("Windowed game optimizations","Optimizaciones para juegos en ventana"), set:"On", note:t("Less lag in Borderless / windowed mode. It's under Default settings.","Menos lag en modo Borderless o ventana. Está en Default settings.")},
     {where:"Settings → System → Display → Graphics → "+gameExe()+" → Options", what:t("Which GPU the game uses","Qué GPU usa el juego"), set:"High performance ("+gpu+")", note:t("Matters if your CPU has integrated graphics. If the game isn't listed, add it with Add desktop app.","Importa si tu CPU tiene gráfica integrada. Si el juego no sale, añádelo con Add desktop app.")},
     {where:"Settings → System → Display → Advanced display → Choose a refresh rate", what:t("Monitor refresh rate","Frecuencia del monitor"), set:hz, note:t("Make sure Windows isn't stuck at 60 Hz.","Verifica que Windows no esté en 60 Hz.")},
     {where:"Settings → System → Power & battery → Power mode", what:t("Power mode","Modo de energía"), set:"Best Performance", note:t("Keeps the CPU from slowing down to save power.","Evita que el CPU baje la velocidad para ahorrar energía.")},
     {where:"Settings → Gaming → Captures → Record what happened", what:t("Background recording","Grabación en segundo plano"), set:"Off", note:t("Recording the last few minutes costs FPS all the time.","Grabar los últimos minutos te cuesta FPS todo el tiempo.")},
     {where:"Task Manager (Ctrl+Shift+Esc) → Startup apps", what:t("Apps that start with Windows","Apps que arrancan con Windows"), set:t("Disable what you don't need","Desactiva lo que no uses"), note:t("Keep audio, GPU driver and antivirus. Launchers, RGB apps and updaters can go.","Deja el audio, el driver de la tarjeta y el antivirus. Launchers, apps de RGB y updaters pueden irse.")}
    );
  }
  R.push({h:t("Storage & mouse","Almacenamiento y mouse")},
   {where:"Settings → System → Storage", what:t("Free space on the game drive","Espacio libre en el disco del juego"), set:t("15% or more free","15% o más libre"), note:t("A nearly full SSD gets slower and games load and stream textures worse.","Un SSD casi lleno se pone más lento y los juegos cargan peor.")},
   {where:"Settings → Bluetooth & devices → Mouse → Additional mouse settings → Pointer Options → Enhance pointer precision", what:t("Mouse acceleration","Aceleración del mouse"), set:"Off", note:t("Only if you play with mouse: same hand movement = same aim every time.","Solo si juegas con mouse: el mismo movimiento de mano = la misma puntería siempre.")}
  );
  return R;
}

function driverRows(){
  if(!state.gpu) return [{h:t("Pick your graphics card on the left to see your driver settings.","Escoge tu tarjeta de video a la izquierda para ver los settings del driver.")}];
  const nv=state.gpu.startsWith("NVIDIA"), hz=state.hz||60, cap=state.vrr?Math.max(30,hz-3):hz;
  const app = nv?"NVIDIA App → Drivers":state.gpu.startsWith("AMD")?"AMD Software: Adrenalin → Check for Updates":"Intel Graphics Software → check for driver updates";
  const cv=cpuVendor(), b=parseBoard(state.board);
  const R=[{h:t("Keep drivers up to date","Drivers al día")},
   {where:app, what:t("Graphics driver","Driver de la tarjeta"), set:t("Latest version","Versión más reciente"),
    note: nv ? t("Avoid 621.14 and 621.24 (bug that writes up to 30 GB/hour to the SSD). Use 621.35 or newer. After updating, re-run shader preloading in your games.","Evita el 621.14 y el 621.24 (bug que escribe hasta 30 GB por hora al SSD). Usa el 621.35 o uno más nuevo. Después de actualizar, vuelve a precargar los shaders en tus juegos.")
             : t("After updating, re-run shader preloading in your games.","Después de actualizar, vuelve a precargar los shaders en tus juegos.")}];
  if(cv==="AMD") R.push({where:"amd.com → Drivers & Support → Chipsets"+(b&&b.chipset?" ("+b.socket+" · "+b.chipset+")":""), what:t("AMD chipset driver","Driver de chipset de AMD"), set:t("Latest AMD Chipset Software","AMD Chipset Software más reciente"),
    note: isDualCcdX3D() ? t("Very important on your CPU: it's what sends games to the cores with the 3D V-Cache. Also keep Xbox Game Bar installed and updated.","Muy importante con tu CPU: es lo que manda los juegos a los núcleos con el 3D V-Cache. También deja el Xbox Game Bar instalado y actualizado.")
                         : t("Better power management and CPU scheduling. Windows Update doesn't always install the newest one.","Mejor manejo de energía y del CPU. Windows Update no siempre instala el más nuevo."), tag:isDualCcdX3D()?"warn":""});
  else if(cv==="Intel") R.push({where:t("Your motherboard maker's support page → your model → Chipset","Página de soporte del fabricante de tu motherboard → tu modelo → Chipset"), what:t("Intel chipset driver","Driver de chipset de Intel"), set:t("Latest version","Versión más reciente"), note:t("Search your exact motherboard model; download only from the maker's site.","Busca el modelo exacto de tu motherboard; bájalo solo de la página del fabricante.")});
  let driver;
  if(nv) driver=[
   ["#NVIDIA App → Graphics → Global Settings (or NVIDIA Control Panel → Manage 3D Settings)"],
   ["Low Latency Mode","Off","Off","The in-game NVIDIA Reflex already handles this"],
   ["Power Management Mode","Prefer Maximum Performance","Normal","Keeps the card from downclocking mid-match"],
   ["Vertical Sync",state.vrr?"On":"Off","Use the 3D application setting",state.vrr?t("With G-Sync: V-Sync On here and Off in-game, plus an FPS cap 3 below your Hz ("+cap+"). No tearing, no extra lag","Con G-Sync: V-Sync On aquí y Off en el juego, más un límite de FPS 3 por debajo de tus Hz ("+cap+"). Sin tearing ni lag extra"):"Leave off without G-Sync"],
   ["Max Frame Rate","Off","Off","The cap is already set in-game"],
   ["Texture Filtering – Quality","High Quality","Quality","Sharper textures; almost no FPS cost"],
   ["Anisotropic Filtering","Application-controlled","Application-controlled"],
   ["Antialiasing – Mode","Application-controlled","Application-controlled","The game's own anti-aliasing / DLSS handles it"],
   ["Shader Cache Size","Unlimited","Driver Default","Fewer stutters while the game compiles shaders"],
   ["Image Scaling","Off","Off","Use the game's DLSS instead"],
   ["Monitor Technology",state.vrr?"G-SYNC Compatible":"Fixed Refresh","—"],
   ["Preferred Refresh Rate","Highest available","Application-controlled"],
   ["#NVIDIA Control Panel → Display"],
   ["Set up G-SYNC",state.vrr?(state.dual?"Enable G-SYNC, G-SYNC Compatible → Enable for windowed and full screen mode":"Enable G-SYNC, G-SYNC Compatible → Enable for full screen mode"):"Not applicable","—",state.vrr&&state.dual?"Needed for G-Sync to work in Borderless":""],
   ["Change resolution → Refresh rate",(state.hz||60)+" Hz","—",t("Make sure it's not on 60 Hz","Verifica que no esté en 60 Hz")],
   ["Change resolution → Output dynamic range","Full","Limited","Correct colors and blacks"],
   ["Change resolution → Output color depth","Highest available","—"]
  ];
  else if(state.gpu.startsWith("AMD")) driver=[
   ["#AMD Software: Adrenalin → Gaming → Graphics (global)"],
   ["Graphics Profile","Custom","Default","HYPR-RX off so you control each option"],
   ["Radeon Anti-Lag","On","Off","If the game has its own Anti-Lag 2, use that and leave this Off"],
   ["Radeon Chill","Off","Off","Limits your FPS"],
   ["Radeon Boost","Off","Off","Lowers resolution when you move"],
   ["Radeon Super Resolution","Off","Off","You already use FSR in-game"],
   ["AMD Fluid Motion Frames","Off","Off","Adds input lag"],
   ["Radeon Image Sharpening","Off","Off","The game already has Sharpness"],
   ["Enhanced Sync","Off","Off","Can cause stutters with FreeSync"],
   ["Wait for Vertical Refresh","Off, unless application specifies","Off, unless application specifies"],
   ["Frame Rate Target Control","Off","Off","The cap is already set in-game"],
   ["#Advanced"],
   ["Texture Filtering Quality","High","Standard","Sharper textures, almost no cost"],
   ["Surface Format Optimization","On","On"],
   ["Tessellation Mode","AMD Optimized","AMD Optimized"],
   ["Shader Cache","AMD Optimized","AMD Optimized"],
   ["#AMD Software → Gaming → Display"],
   ["AMD FreeSync",state.vrr?"Enabled":"Disabled","—"],
   ["Virtual Super Resolution","Off","Off"],
   ["GPU Scaling","Off","Off"],
   ["Integer Scaling","Off","Off"],
   ["Color Depth","Highest available","—"],
   ["Pixel Format","RGB 4:4:4 Full RGB","—","Correct colors and blacks"]
  ];
  else driver=[
   ["#Intel Graphics Software → Graphics"],
   ["Low Latency Mode","Off","Off","If the game has its own low-latency mode, use that"],
   ["Vertical Sync","Application Choice","Application Choice"],
   ["Frame Rate Limiter","Off","Off","The cap is already set in-game"],
   ["Frame Generation (driver)","Off","Off"],
   ["#Intel Graphics Software → Display"],
   ["Adaptive Sync",state.vrr?"On":"Off","—"],
   ["Refresh Rate",(state.hz||60)+" Hz","—"],
   ["Quantization Range","Full","—"]
  ];
  return R.concat(driver);
}

// "Before you play" checklist (the app can't see these, so the person checks them)
function checkRows(){
  const nv=(state.gpu||"").startsWith("NVIDIA"), gpu=state.gpu||t("your graphics card","tu tarjeta de video");
  const ramOk = !(state.ramType==="ddr5" && state.ramSpeed && state.ramSpeed<6000) && !(state.ramType==="ddr4" && state.ramSpeed && state.ramSpeed<3200);
  return [
   {h:t("Turn off anything recording","Apaga lo que esté grabando")},
   {where:"Discord → User Settings → Clips → Enable Clips", what:"Discord Clips", set:"Off", note:t("Also stop Go Live (streaming) while you play.","También para el Go Live (stream) mientras juegas.")},
   ...(nv?[{where:"NVIDIA App overlay (Alt+Z) → Instant Replay", what:"Instant Replay", set:"Off"}]:[]),
   {where:state.win==="10"?"Settings → Gaming → Captures → Record in the background while I'm playing a game":"Settings → Gaming → Captures → Record what happened", what:t("Windows recording","Grabación de Windows"), set:"Off"},
   {h:t("Make sure the game uses your graphics card","Que el juego use tu tarjeta de video")},
   {where:t("In the game → Display / Graphics → Display Adapter","En el juego → Display / Graphics → Display Adapter"), what:t("Graphics adapter","Adaptador de gráficos"), set:gpu},
   {where:t("Back of the PC","Detrás de la PC"), what:t("Monitor cable","Cable del monitor"), set:t("In the graphics card, not the motherboard","En la tarjeta de video, no en la motherboard"), note:t("Same for every monitor you have.","Lo mismo para todos los monitores que tengas.")},
   {h:t("RAM","RAM")},
   {where:"BIOS → EXPO (AMD) / XMP (Intel)", what:t("RAM at its rated speed","RAM a su velocidad real"), set:"On", note: ramOk ? t("Compare Task Manager → Performance → Memory → Speed with your RAM's rated speed.","Compara Task Manager → Performance → Memory → Speed con la velocidad de tus memorias.") : t("Your RAM looks slower than it should be: turn this on.","Tu RAM parece estar más lenta de lo que debería: actívalo."), tag: ramOk?"":"warn"},
   {h:t("Check while you play","Revisa mientras juegas")},
   {where:"Task Manager (Ctrl+Shift+Esc) → Performance → GPU", what:"Video Encode", set:"0%", note:t("If it's above 0%, something is still recording.","Si está por encima de 0%, algo sigue grabando.")},
   {where:"Task Manager → Performance → GPU", what:"3D", set:t("95–100% = the card is the limit","95–100% = la tarjeta es el límite"), note:t("Then the fix is lowering game settings. If it's much lower, something else is holding you back (CPU, background apps).","Entonces lo que toca es bajar settings del juego. Si está mucho más bajo, otra cosa te está frenando (CPU, apps en el fondo).")}
  ];
}

// Warnings for the "Your PC" section
function pcAlerts(){
  const A=[];
  if(state.win==="10") A.push(["warn",t("<b>Windows 10 stopped getting security updates on October 14, 2025.</b> If your PC supports it, upgrade to Windows 11 (free).","<b>Windows 10 dejó de recibir actualizaciones de seguridad el 14 de octubre de 2025.</b> Si tu PC lo soporta, pásate a Windows 11 (es gratis).")]);
  if(state.disk==="hdd") A.push(["bad",t("<b>Your games are on a hard drive (HDD).</b> New games (Call of Duty included) need an SSD; on an HDD you get stutters and textures loading late no matter your settings.","<b>Tus juegos están en un disco duro (HDD).</b> Los juegos nuevos (Call of Duty incluido) necesitan un SSD; en un HDD vas a tener tirones y texturas que cargan tarde, no importa los settings.")]);
  if(state.ramType==="ddr5" && state.ramSpeed && state.ramSpeed<6000) A.push(["warn",t("<b>Your RAM is running at "+state.ramSpeed+" MT/s.</b> If your sticks are rated for 6000, enable <b>EXPO</b> (AMD) or <b>XMP</b> (Intel) in the BIOS. It's free performance.","<b>Tu RAM está corriendo a "+state.ramSpeed+" MT/s.</b> Si tus memorias son de 6000, activa <b>EXPO</b> (AMD) o <b>XMP</b> (Intel) en el BIOS. Es rendimiento gratis.")]);
  if(state.ramType==="ddr4" && state.ramSpeed && state.ramSpeed<3200) A.push(["warn",t("<b>Your DDR4 RAM is running at "+state.ramSpeed+" MT/s.</b> Enable <b>XMP/DOCP</b> in the BIOS so it runs at its rated speed (3200–3600).","<b>Tu RAM DDR4 está corriendo a "+state.ramSpeed+" MT/s.</b> Activa <b>XMP/DOCP</b> en el BIOS para que corra a su velocidad real (3200–3600).")]);
  const b=parseBoard(state.board), cv=cpuVendor();
  if(b && b.vendor && cv && b.vendor!==cv) A.push(["warn",t("<b>Your motherboard ("+b.chipset+") is for "+b.vendor+" CPUs, but you picked an "+cv+" CPU.</b> Double-check both.","<b>Tu motherboard ("+b.chipset+") es para CPUs "+b.vendor+", pero escogiste un CPU "+cv+".</b> Revisa los dos.")]);
  return A;
}
