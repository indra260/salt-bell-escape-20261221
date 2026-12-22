// Renderer and input for The Moonlit Conservatory at Bramblewick Hall.
// All rules live in logic.js; this file only draws the one room,
// wires clicks and keys, plays small synthesized sounds, and runs
// the fifteen-minute moonlight timer.
import {
  newGame, act, tryKeypad, tryOrrery, tryLevers, escape, tick, hint,
  progress, ITEMS, CLUES, MOON_PHASES, TIME_LIMIT,
} from "./logic.js";
import { FLAVOUR, earnedAchievements } from "./flavor.js";

// id, icon, label, x%, y% — the whole room in a single frame.
const LAYOUT = [
  ["door", "🚪", "Glass door", 50, 30],
  ["keypadCabinet", "🗄", "Keypad cabinet", 15, 47],
  ["orrery", "🪐", "Brass orrery", 50, 58],
  ["moonDial", "🌙", "Moon dial", 63, 40],
  ["fern", "🌿", "Thirsty fern", 8, 74],
  ["orchidPot", "🌸", "Night orchid", 88, 66],
  ["herbShelf", "🌱", "Herb shelf", 24, 38],
  ["mushroomLog", "🍄", "Mushroom log", 90, 86],
  ["wateringCan", "🫖", "Watering can", 30, 78],
  ["rainBarrel", "🛢", "Rain barrel", 6, 40],
  ["pottingBench", "🪴", "Potting bench", 22, 64],
  ["seedVault", "🔐", "Seed vault", 78, 48],
  ["fountain", "⛲", "Fountain", 66, 76],
  ["statue", "🗿", "Stone gardener", 38, 44],
  ["telescope", "🔭", "Telescope", 84, 30],
  ["lantern", "🏮", "Lantern", 44, 20],
  ["ladder", "🪜", "Rolling ladder", 16, 24],
  ["hangingFern", "🌾", "Hanging fern", 32, 16],
  ["sundial", "☀", "Indoor sundial", 60, 84],
  ["toolRack", "🧰", "Tool rack", 7, 60],
  ["compostBin", "♻", "Compost bin", 36, 90],
  ["beehive", "🐝", "Beehive", 94, 44],
  ["trellis", "🌹", "Clematis trellis", 70, 22],
  ["mosaic", "🧩", "Mosaic floor", 48, 93],
  ["clock", "🕰", "Stopped clock", 56, 14],
  ["desk", "🪑", "Gardener's desk", 27, 86],
  ["drawer", "🗃", "Desk drawer", 18, 82],
  ["coatStand", "🧥", "Coat stand", 42, 66],
  ["cat", "🐈", "Conservatory cat", 74, 90],
  ["skylightCrank", "⚙", "Skylight crank", 66, 14],
  ["stoneBench", "🪨", "Stone bench", 10, 92],
  ["birdcage", "🕊", "Empty birdcage", 92, 18],
  ["globe", "🌕", "Moon globe", 46, 78],
  ["thermometer", "🌡", "Thermometer", 60, 30],
];

let state = newGame();
let soundOn = true;
let startedAt = Date.now();
let frozenElapsed = null;

const $ = (id) => document.getElementById(id);
const spotsEl = $("spots");

for (const [id, icon, label, x, y] of LAYOUT) {
  const b = document.createElement("button");
  b.className = "spot"; b.dataset.id = id;
  b.style.left = x + "%"; b.style.top = y + "%";
  b.innerHTML = `<span class="ic">${icon}</span>${label}`;
  b.setAttribute("aria-label", label);
  b.addEventListener("click", () => onHotspot(id));
  spotsEl.appendChild(b);
}

// --- tiny synthesized sounds, no audio files ---
let audio = null;
function beep(freq, dur = 0.12, type = "sine", gain = 0.05) {
  if (!soundOn) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch { /* silence is also a sound */ }
}
const SOUNDS = {
  paper: () => beep(520, 0.08, "triangle"), metal: () => beep(880, 0.1, "square", 0.03),
  water: () => { beep(340, 0.2, "sine"); setTimeout(() => beep(460, 0.18), 90); },
  chime: () => { beep(1046, 0.16); setTimeout(() => beep(1568, 0.2), 110); },
  glass: () => beep(1975, 0.14, "sine", 0.03), purr: () => beep(90, 0.5, "sawtooth", 0.04),
  unlock: () => { beep(660, 0.12); setTimeout(() => beep(990, 0.22), 130); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.3), i * 150)),
};

function render() {
  $("message").textContent = state.message;
  const p = progress(state);
  $("finds").textContent = `${Math.min(p.finds, 14)} / 14`;
  document.querySelector("#bar i").style.width = Math.min(100, p.finds / 14 * 100) + "%";
  for (const [key, el] of [["cabinet", "lockCabinet"], ["orrery", "lockOrrery"], ["vault", "lockVault"]]) {
    $(el).classList.toggle("open", state.locks[key]);
    $(el).querySelector("b").textContent = state.locks[key] ? "🔓 OPEN" : "🔒 LOCKED";
  }
  $("beam").classList.toggle("on", state.locks.orrery);
  const inv = $("inventory");
  inv.innerHTML = state.inventory.length
    ? state.inventory.map((i) => `<span class="item" title="${ITEMS[i].blurb}"><span class="ic">${ITEMS[i].icon}</span>${ITEMS[i].name}</span>`).join("")
    : `<span style="color:#8fb3cc">Empty pockets, full moon.</span>`;
  $("clues").innerHTML = state.clues.length
    ? state.clues.map((c) => `<li>${CLUES[c]}</li>`).join("")
    : `<li style="color:#8fb3cc">Nothing yet — examine the room.</li>`;
  if (state.ending) {
    const titles = { keeper: "🌸 Keeper of Bramblewick", orchid: "🌸 The Orchid Escape",
      cat: "🐈 The Cat Comes Too", dawn: "🌅 Out Before Dawn", trapped: "🌑 Kept by the Conservatory" };
    $("endingTitle").textContent = titles[state.ending] || "The End";
    $("endingText").textContent = state.message +
      ` Finds ${p.finds}, clues ${p.clues}, wrong turns ${p.wrong}, hints ${state.hintsUsed}.`;
    $("ending").classList.add("show");
  }
}

function apply(result) {
  if (result.sound && SOUNDS[result.sound]) SOUNDS[result.sound]();
  if (!result.ok) beep(180, 0.16, "square", 0.03);
  if (result.open === "keypad") openKeypad();
  if (result.open === "orrery") openOrrery();
  if (result.open === "vault") openVault();
  if (result.open === "escape") apply(escape(state));
  render();
  renderAchievements();
}
const examined = new Set();
function onHotspot(id) {
  const again = examined.has(id);
  examined.add(id);
  apply(act(state, id));
  if (again && FLAVOUR[id] && !state.ending) {
    $("flavour").textContent = FLAVOUR[id];
  } else {
    $("flavour").textContent = "";
  }
  renderAchievements();
}
function renderAchievements() {
  const got = earnedAchievements(state);
  $("achievements").innerHTML = got.length
    ? got.map((a) => `<span class="item">★ ${a}</span>`).join("")
    : `<span style="color:#8fb3cc">No stars yet.</span>`;
}

// --- Lock I: keypad ---
let code = "";
function openKeypad() {
  code = ""; drawCode();
  const pad = $("pad"); pad.innerHTML = "";
  for (const d of "123456789C0⌫") {
    const b = document.createElement("button"); b.textContent = d;
    b.onclick = () => {
      if (d === "C") code = "";
      else if (d === "⌫") code = code.slice(0, -1);
      else if (code.length < 4) code += d;
      beep(700 + Number(d || 0) * 30, 0.06); drawCode();
    };
    pad.appendChild(b);
  }
  $("keypadDlg").showModal();
}
function drawCode() { $("codeDisplay").textContent = (code + "····").slice(0, 4); }
$("codeTry").onclick = () => { const r = tryKeypad(state, code); if (r.ok) $("keypadDlg").close(); apply(r); };

// --- Lock II: orrery ---
let phase = "new", planets = [];
function openOrrery() {
  phase = "new"; planets = []; drawOrrery();
  $("orreryDlg").showModal();
}
function drawOrrery() {
  const ph = $("phases"); ph.innerHTML = "";
  for (const p of MOON_PHASES) {
    const b = document.createElement("button"); b.textContent = p.replace("-", " ");
    b.className = p === phase ? "sel" : "";
    b.onclick = () => { phase = p; beep(600, 0.07); drawOrrery(); };
    ph.appendChild(b);
  }
  const pl = $("planets"); pl.innerHTML = "";
  for (const p of ["venus", "mars", "jupiter", "saturn"]) {
    const b = document.createElement("button"); b.textContent = p;
    b.className = planets.includes(p) ? "sel" : "";
    b.onclick = () => { if (planets.length < 3 && !planets.includes(p)) planets.push(p); beep(800, 0.07); drawOrrery(); };
    pl.appendChild(b);
  }
  $("planetSeq").textContent = planets.length ? planets.join(" → ") : "tap three planets in order";
}
$("orreryTry").onclick = () => { const r = tryOrrery(state, phase, planets); if (r.ok) $("orreryDlg").close(); else { planets = []; drawOrrery(); } apply(r); };

// --- Lock III: levers ---
let levers = [];
function openVault() { levers = []; drawVault(); $("vaultDlg").showModal(); }
function drawVault() {
  const icons = { fern: "🌿 fern", bee: "🐝 bee", moon: "🌙 moon", drop: "💧 drop", star: "✦ star" };
  const el = $("levers"); el.innerHTML = "";
  for (const l of Object.keys(icons)) {
    const b = document.createElement("button"); b.textContent = icons[l];
    b.className = levers.includes(l) ? "sel" : "";
    b.onclick = () => { if (levers.length < 5 && !levers.includes(l)) levers.push(l); beep(500, 0.08, "triangle"); drawVault(); };
    el.appendChild(b);
  }
  $("leverSeq").textContent = levers.length ? levers.join(" → ") : "pull five levers in shadow order";
}
$("vaultTry").onclick = () => { const r = tryLevers(state, levers); if (r.ok) $("vaultDlg").close(); else { levers = []; drawVault(); } apply(r); };

document.querySelectorAll("[data-close]").forEach((b) =>
  b.addEventListener("click", () => b.closest("dialog").close()));

// --- chrome: hint, sound, restart, keys, timer ---
$("hintBtn").onclick = () => { state.message = "Hint: " + hint(state); render(); };
$("soundBtn").onclick = (e) => { soundOn = !soundOn; e.target.textContent = "Sound: " + (soundOn ? "on" : "off"); };
function restart() {
  state = newGame(); startedAt = Date.now(); frozenElapsed = null;
  $("ending").classList.remove("show"); render();
}
$("restartBtn").onclick = restart;
$("again").onclick = restart;
document.addEventListener("keydown", (e) => {
  if (e.key === "h" || e.key === "H") $("hintBtn").click();
  if (e.key === "r" || e.key === "R") restart();
});
setInterval(() => {
  if (state.ending || frozenElapsed !== null) return;
  const elapsed = Math.floor((Date.now() - startedAt) / 1000);
  const left = Math.max(0, TIME_LIMIT - elapsed);
  $("timer").textContent = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
  if (left <= 60) $("timer").style.color = "var(--bad)";
  const r = tick(state, elapsed);
  if (r.timeout) render();
}, 500);

// Deterministic screenshot states: ?shot=1..4 plays the real rules
// to a fixed point and freezes the timer for the camera.
const shot = new URLSearchParams(location.search).get("shot");
if (shot) {
  frozenElapsed = 0; soundOn = false;
  const go = (id) => act(state, id);
  if (shot >= "2") {
    go("stoneBench"); go("coatStand"); go("wateringCan"); go("rainBarrel");
    go("fern"); go("orchidPot"); go("herbShelf"); go("mushroomLog");
    tryKeypad(state, "7391"); go("telescope"); go("telescope"); go("fountain"); go("cat");
  }
  if (shot >= "3") {
    tryOrrery(state, "third-quarter", ["venus", "mars", "jupiter"]);
    go("mosaic"); tryLevers(state, ["fern", "bee", "moon", "drop", "star"]);
    go("beehive"); go("orchidPot"); go("statue");
  }
  if (shot === "4") escape(state);
  if (shot === "2") state.message = "Lock I open. The telescope read the sky: third quarter, Venus before Mars before Jupiter.";
  if (shot === "3") state.message = "All three locks open. The moonbeam crosses the mosaic: fern, bee, moon, drop, star.";
  $("timer").textContent = { "1": "15:00", "2": "10:24", "3": "06:47", "4": "04:12" }[shot] || "15:00";
}
render();
renderAchievements();

// Fireflies drift over the plant beds — presentation only, the
// deterministic rules in logic.js never see them.
const flies = document.createElement("canvas");
flies.id = "fireflies";
$("room").appendChild(flies);
const fx = flies.getContext("2d");
let motes = [];
function sizeFlies() {
  const r = $("room").getBoundingClientRect();
  flies.width = r.width; flies.height = r.height;
  motes = Array.from({ length: 26 }, (_, i) => ({
    x: (i * 173) % r.width, y: r.height * 0.45 + ((i * 97) % (r.height * 0.5)),
    phase: i * 1.7, speed: 0.12 + (i % 5) * 0.03,
  }));
}
sizeFlies();
addEventListener("resize", sizeFlies);
(function drift(t) {
  fx.clearRect(0, 0, flies.width, flies.height);
  for (const m of motes) {
    const x = m.x + Math.sin(t / 1600 + m.phase) * 26;
    const y = m.y + Math.cos(t / 2100 + m.phase) * 14;
    const glow = 0.35 + 0.65 * Math.abs(Math.sin(t / 900 + m.phase));
    fx.beginPath();
    fx.arc(x, y, 2.1, 0, Math.PI * 2);
    fx.fillStyle = `rgba(244,233,160,${0.75 * glow})`;
    fx.shadowColor = "rgba(244,233,160,.9)";
    fx.shadowBlur = 9 * glow;
    fx.fill();
  }
  requestAnimationFrame(drift);
})(0);
