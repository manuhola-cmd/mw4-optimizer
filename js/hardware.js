// =====================================================================
// Shared hardware data: GPUs, CPUs, motherboards/chipsets, RAM
// =====================================================================
// Game modules register here (see js/games/*.js)
const GAMES = {};
// Games we plan to add (shown as "coming soon")
const UPCOMING_GAMES = [["fortnite","Fortnite"],["bf6","Battlefield 6"],["arc","Arc Raiders"]];

// ---------- Data ----------
// score ≈ avg fps at 1440p, Balanced preset, native, GPU-bound (RX 9070 XT ≈ 133, PC Gamer)
const GPUS = [
 ["NVIDIA RTX 5090",32,215],["NVIDIA RTX 4090",24,195],["NVIDIA RTX 5080",16,165],["NVIDIA RTX 4080 Super",16,150],
 ["NVIDIA RTX 5070 Ti",16,140],["NVIDIA RTX 4070 Ti Super",16,125],["NVIDIA RTX 5070",12,112],["NVIDIA RTX 4070 Super",12,110],
 ["NVIDIA RTX 4070",12,96],["NVIDIA RTX 5060 Ti 16GB",16,86],["NVIDIA RTX 5060 Ti 8GB",8,82],["NVIDIA RTX 4060 Ti",8,74],
 ["NVIDIA RTX 5060",8,72],["NVIDIA RTX 4060",8,62],["NVIDIA RTX 3080",10,96],["NVIDIA RTX 3070",8,76],["NVIDIA RTX 3060 Ti",8,68],
 ["NVIDIA RTX 3060",12,52],["NVIDIA RTX 2070 Super",8,56],["NVIDIA RTX 2060",6,40],["NVIDIA GTX 1660 Super",6,32],
 ["AMD RX 9070 XT",16,133],["AMD RX 9070",16,122],["AMD RX 7900 XTX",24,150],["AMD RX 7900 XT",20,132],["AMD RX 7800 XT",16,104],
 ["AMD RX 7700 XT",12,88],["AMD RX 9060 XT 16GB",16,84],["AMD RX 7600",8,58],["AMD RX 6800 XT",16,100],["AMD RX 6700 XT",12,72],
 ["AMD RX 6600",8,48],["Intel Arc B580",12,70],["Intel Arc A770",16,58]
];
// CPU fps ceiling in heavy Warzone/DMZ scenes (Multiplayer ×1.3): [name, cap, group]
const CPUS = [
 ["AMD Ryzen 7 9850X3D",180,"AMD Ryzen 9000"],
 ["AMD Ryzen 7 9800X3D",175,"AMD Ryzen 9000"],
 ["AMD Ryzen 9 9950X3D",172,"AMD Ryzen 9000"],
 ["AMD Ryzen 9 9900X3D",165,"AMD Ryzen 9000"],
 ["AMD Ryzen 9 9950X",145,"AMD Ryzen 9000"],
 ["AMD Ryzen 9 9900X",142,"AMD Ryzen 9000"],
 ["AMD Ryzen 7 9700X",140,"AMD Ryzen 9000"],
 ["AMD Ryzen 5 9600X",132,"AMD Ryzen 9000"],
 ["AMD Ryzen 5 9600",128,"AMD Ryzen 9000"],
 ["AMD Ryzen 7 7800X3D",160,"AMD Ryzen 7000/8000"],
 ["AMD Ryzen 9 7950X3D",158,"AMD Ryzen 7000/8000"],
 ["AMD Ryzen 9 7900X3D",150,"AMD Ryzen 7000/8000"],
 ["AMD Ryzen 5 7600X3D",150,"AMD Ryzen 7000/8000"],
 ["AMD Ryzen 9 7950X",140,"AMD Ryzen 7000/8000"],
 ["AMD Ryzen 9 7900X",137,"AMD Ryzen 7000/8000"],
 ["AMD Ryzen 9 7900",132,"AMD Ryzen 7000/8000"],
 ["AMD Ryzen 7 7700X",135,"AMD Ryzen 7000/8000"],
 ["AMD Ryzen 7 7700",132,"AMD Ryzen 7000/8000"],
 ["AMD Ryzen 5 7600X",128,"AMD Ryzen 7000/8000"],
 ["AMD Ryzen 5 7600",125,"AMD Ryzen 7000/8000"],
 ["AMD Ryzen 7 8700G",112,"AMD Ryzen 7000/8000"],
 ["AMD Ryzen 5 8600G",108,"AMD Ryzen 7000/8000"],
 ["AMD Ryzen 5 8400F",100,"AMD Ryzen 7000/8000"],
 ["AMD Ryzen 5 8500G",95,"AMD Ryzen 7000/8000"],
 ["AMD Ryzen 7 5800X3D",132,"AMD Ryzen 5000"],
 ["AMD Ryzen 7 5700X3D",124,"AMD Ryzen 5000"],
 ["AMD Ryzen 5 5600X3D",122,"AMD Ryzen 5000"],
 ["AMD Ryzen 5 5500X3D",115,"AMD Ryzen 5000"],
 ["AMD Ryzen 9 5950X",112,"AMD Ryzen 5000"],
 ["AMD Ryzen 9 5900X",110,"AMD Ryzen 5000"],
 ["AMD Ryzen 7 5800X",108,"AMD Ryzen 5000"],
 ["AMD Ryzen 7 5700X",105,"AMD Ryzen 5000"],
 ["AMD Ryzen 5 5600X",100,"AMD Ryzen 5000"],
 ["AMD Ryzen 5 5600",98,"AMD Ryzen 5000"],
 ["AMD Ryzen 7 5700G",95,"AMD Ryzen 5000"],
 ["AMD Ryzen 5 5600G",90,"AMD Ryzen 5000"],
 ["AMD Ryzen 5 5500",88,"AMD Ryzen 5000"],
 ["AMD Ryzen 9 3950X",85,"AMD Ryzen 3000"],
 ["AMD Ryzen 9 3900X",84,"AMD Ryzen 3000"],
 ["AMD Ryzen 7 3700X",80,"AMD Ryzen 3000"],
 ["AMD Ryzen 5 3600X",79,"AMD Ryzen 3000"],
 ["AMD Ryzen 5 3600",78,"AMD Ryzen 3000"],
 ["AMD Ryzen 7 2700X",70,"AMD Ryzen 2000"],
 ["AMD Ryzen 5 2600X",66,"AMD Ryzen 2000"],
 ["AMD Ryzen 5 2600",64,"AMD Ryzen 2000"],
 ["Intel Core Ultra 9 285K",145,"Intel Core Ultra 200S"],
 ["Intel Core Ultra 9 285",140,"Intel Core Ultra 200S"],
 ["Intel Core Ultra 7 265K / 265KF",140,"Intel Core Ultra 200S"],
 ["Intel Core Ultra 7 265 / 265F",135,"Intel Core Ultra 200S"],
 ["Intel Core Ultra 5 245K / 245KF",130,"Intel Core Ultra 200S"],
 ["Intel Core Ultra 5 245 / 245F",125,"Intel Core Ultra 200S"],
 ["Intel Core Ultra 5 225 / 225F",112,"Intel Core Ultra 200S"],
 ["Intel Core i9-14900KS",152,"Intel 14th Gen"],
 ["Intel Core i9-14900K / 14900KF",150,"Intel 14th Gen"],
 ["Intel Core i9-14900 / 14900F",140,"Intel 14th Gen"],
 ["Intel Core i7-14700K / 14700KF",145,"Intel 14th Gen"],
 ["Intel Core i7-14700 / 14700F",136,"Intel 14th Gen"],
 ["Intel Core i5-14600K / 14600KF",135,"Intel 14th Gen"],
 ["Intel Core i5-14600",125,"Intel 14th Gen"],
 ["Intel Core i5-14500",120,"Intel 14th Gen"],
 ["Intel Core i5-14400 / 14400F",112,"Intel 14th Gen"],
 ["Intel Core i3-14100 / 14100F",95,"Intel 14th Gen"],
 ["Intel Core i9-13900KS",150,"Intel 13th Gen"],
 ["Intel Core i9-13900K / 13900KF",148,"Intel 13th Gen"],
 ["Intel Core i9-13900 / 13900F",138,"Intel 13th Gen"],
 ["Intel Core i7-13700K / 13700KF",140,"Intel 13th Gen"],
 ["Intel Core i7-13700 / 13700F",133,"Intel 13th Gen"],
 ["Intel Core i5-13600K / 13600KF",132,"Intel 13th Gen"],
 ["Intel Core i5-13600",122,"Intel 13th Gen"],
 ["Intel Core i5-13500",118,"Intel 13th Gen"],
 ["Intel Core i5-13400 / 13400F",108,"Intel 13th Gen"],
 ["Intel Core i3-13100 / 13100F",92,"Intel 13th Gen"],
 ["Intel Core i9-12900KS",132,"Intel 12th Gen"],
 ["Intel Core i9-12900K / 12900KF",128,"Intel 12th Gen"],
 ["Intel Core i7-12700K / 12700KF",122,"Intel 12th Gen"],
 ["Intel Core i7-12700 / 12700F",118,"Intel 12th Gen"],
 ["Intel Core i5-12600K / 12600KF",118,"Intel 12th Gen"],
 ["Intel Core i5-12600",110,"Intel 12th Gen"],
 ["Intel Core i5-12500",106,"Intel 12th Gen"],
 ["Intel Core i5-12400 / 12400F",102,"Intel 12th Gen"],
 ["Intel Core i3-12100 / 12100F",88,"Intel 12th Gen"],
 ["Intel Core i9-11900K / 11900KF",100,"Intel 11th Gen"],
 ["Intel Core i7-11700K / 11700KF",96,"Intel 11th Gen"],
 ["Intel Core i5-11600K / 11600KF",92,"Intel 11th Gen"],
 ["Intel Core i5-11400 / 11400F",86,"Intel 11th Gen"],
 ["Intel Core i9-10900K / 10900KF",96,"Intel 10th Gen"],
 ["Intel Core i9-10850K",95,"Intel 10th Gen"],
 ["Intel Core i7-10700K / 10700KF",92,"Intel 10th Gen"],
 ["Intel Core i7-10700 / 10700F",90,"Intel 10th Gen"],
 ["Intel Core i5-10600K / 10600KF",86,"Intel 10th Gen"],
 ["Intel Core i5-10400 / 10400F",76,"Intel 10th Gen"],
 ["Intel Core i3-10100 / 10100F",66,"Intel 10th Gen"],
 ["Intel Core i9-9900K / 9900KF",92,"Intel 9th Gen"],
 ["Intel Core i9-9900 / 9900F",88,"Intel 9th Gen"],
 ["Intel Core i7-9700K / 9700KF",88,"Intel 9th Gen"],
 ["Intel Core i7-9700 / 9700F",84,"Intel 9th Gen"],
 ["Intel Core i5-9600K / 9600KF",80,"Intel 9th Gen"],
 ["Intel Core i5-9400 / 9400F",70,"Intel 9th Gen"],
 ["Intel Core i7-8700K",82,"Intel 8th Gen"],
 ["Intel Core i7-8700",78,"Intel 8th Gen"],
 ["Intel Core i5-8600K",74,"Intel 8th Gen"],
 ["Intel Core i5-8400",68,"Intel 8th Gen"]
];

// RAM speed/size penalty used by game estimates
function ramFactor(){
  let f=1;
  if(state.ramType==="ddr5"){ if(state.ramSpeed<5200) f=0.92; else if(state.ramSpeed<6000) f=0.96; }
  else { if(state.ramSpeed<3000) f=0.9; else if(state.ramSpeed<3200) f=0.95; }
  if(+state.ramGb<16) f*=0.85;
  return f;
}

// ---------- Motherboards ----------
// Chipset → platform. Longest names first so "B650E" wins over "B650".
const CHIPSETS = [
 ["X870E","AMD","AM5"],["X870","AMD","AM5"],["B850","AMD","AM5"],["B840","AMD","AM5"],["X670E","AMD","AM5"],["X670","AMD","AM5"],
 ["B650E","AMD","AM5"],["B650","AMD","AM5"],["A620","AMD","AM5"],
 ["X570","AMD","AM4"],["B550","AMD","AM4"],["A520","AMD","AM4"],["X470","AMD","AM4"],["B450","AMD","AM4"],["X370","AMD","AM4"],["B350","AMD","AM4"],["A320","AMD","AM4"],
 ["Z890","Intel","LGA1851"],["B860","Intel","LGA1851"],["H810","Intel","LGA1851"],
 ["Z790","Intel","LGA1700"],["H770","Intel","LGA1700"],["B760","Intel","LGA1700"],["Z690","Intel","LGA1700"],["H670","Intel","LGA1700"],["B660","Intel","LGA1700"],["H610","Intel","LGA1700"],
 ["Z590","Intel","LGA1200"],["H570","Intel","LGA1200"],["B560","Intel","LGA1200"],["H510","Intel","LGA1200"],["Z490","Intel","LGA1200"],["H470","Intel","LGA1200"],["B460","Intel","LGA1200"],["H410","Intel","LGA1200"],
 ["Z390","Intel","LGA1151"],["Z370","Intel","LGA1151"],["H370","Intel","LGA1151"],["B360","Intel","LGA1151"],["H310","Intel","LGA1151"]
];
const BOARD_BRANDS = [
 ["ASUS",/\b(asus|asustek|rog|tuf|prime|proart)\b/i],
 ["MSI",/\b(msi|micro-star|mag|mpg|meg)\b/i],
 ["Gigabyte",/\b(gigabyte|aorus)\b/i],
 ["ASRock",/\b(asrock|taichi|steel legend|phantom gaming|nova)\b/i]
];
// Read brand + chipset from whatever the person pasted (msinfo32 or PowerShell line)
function parseBoard(raw){
  const s=(raw||"").toUpperCase();
  if(!s.trim()) return null;
  let chip=null;
  for(const c of CHIPSETS){ if(new RegExp("(^|[^A-Z0-9])"+c[0]+"(?![0-9])").test(s)){ chip=c; break; } }
  const brand=(BOARD_BRANDS.find(b=>b[1].test(raw))||[null])[0];
  return {brand, chipset:chip?chip[0]:null, vendor:chip?chip[1]:null, socket:chip?chip[2]:null};
}
function cpuVendor(){ return (state.cpu||"").startsWith("AMD")?"AMD":(state.cpu||"").startsWith("Intel")?"Intel":null; }
// Dual-CCD X3D chips need the AMD chipset driver + Xbox Game Bar to put games on the V-Cache cores
function isDualCcdX3D(){ return /Ryzen 9 (7950X3D|7900X3D|9950X3D|9900X3D)/.test(state.cpu||""); }
