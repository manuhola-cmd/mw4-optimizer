// Each game file in js/games/ adds itself here.
const GAMES = {};
const UPCOMING_GAMES = [];

// RAM speed/size penalty used by game estimates
function ramFactor() {
  let f = 1;
  if (state.ramType === "ddr5") {
    if (state.ramSpeed < 5200) f = 0.92;
    else if (state.ramSpeed < 6000) f = 0.96;
  } else {
    if (state.ramSpeed < 3000) f = 0.9;
    else if (state.ramSpeed < 3200) f = 0.95;
  }
  if (+state.ramGb < 16) f *= 0.85;
  return f;
}

// Read brand + chipset from whatever the person pasted (msinfo32 or PowerShell line)
function parseBoard(raw) {
  const s = (raw || "").toUpperCase();
  if (!s.trim()) return null;
  let chip = null;
  for (const c of CHIPSETS) {
    if (new RegExp("(^|[^A-Z0-9])" + c[0] + "(?![0-9])").test(s)) {
      chip = c;
      break;
    }
  }
  const brand = (BOARD_BRANDS.find((b) => b[1].test(raw)) || [null])[0];
  return {
    brand,
    chipset: chip ? chip[0] : null,
    vendor: chip ? chip[1] : null,
    socket: chip ? chip[2] : null,
  };
}
// DLSS needs an RTX card; GTX cards use FSR instead
function hasDLSS() {
  return /^NVIDIA RTX/.test(state.gpu || "");
}
function cpuVendor() {
  return (state.cpu || "").startsWith("AMD") ? "AMD" : (state.cpu || "").startsWith("Intel") ? "Intel" : null;
}
// A laptop if either the graphics card or the CPU picked is a laptop one
function isLaptop() {
  const c = CPUS.find((x) => x[0] === state.cpu);
  return /Laptop/.test(state.gpu || "") || !!(c && /laptop/.test(c[2]));
}
// Dual-CCD X3D chips need the AMD chipset driver + Xbox Game Bar to put games on the V-Cache cores
function isDualCcdX3D() {
  return /Ryzen 9 (7950X3D|7900X3D|9950X3D|9900X3D|9955HX3D|7945HX3D)/.test(state.cpu || "");
}
