/* Render the player + 3 enemies to a PNG using node-canvas, reusing the real Fighter draw code. */
const fs = require("fs");
const { createCanvas } = require("canvas");

// --- minimal globals the game.js needs at eval time ---
global.window = { innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1, addEventListener() {} };
global.performance = { now: () => Date.now() };
global.requestAnimationFrame = () => 1;
global.localStorage = { getItem: () => null, setItem() {} };
global.AudioContext = undefined; global.webkitAudioContext = undefined;
const noopCtx = new Proxy({}, { get: (t, p) => (p === "createLinearGradient" || p === "createRadialGradient") ? () => ({ addColorStop() {} }) : () => {}, set: () => true });
const noEl = new Proxy({ style: {}, classList: { add() {}, remove() {}, contains: () => false }, children: [], addEventListener() {}, appendChild() {}, getContext: () => noopCtx }, { get(t, p) { return p in t ? t[p] : () => {}; } });
global.document = { getElementById: () => noEl, createElement: () => noEl };

// Pull just the pieces we need out of game.js without running its boot loop:
let code = fs.readFileSync("./game.js", "utf8");
// stop before the boot/`requestAnimationFrame` driving so nothing auto-runs hard
const api = eval(
  fs.readFileSync("./kanji.js", "utf8") + "\n" + code +
  "\n; ({ Fighter, ENEMIES })"
);

const { Fighter, ENEMIES } = api;

// real canvas + 2d context, override the module-scoped ctx/DPR/W/H via a fresh draw context
const cw = 1280, ch = 720;
const out = createCanvas(cw, ch);
const c = out.getContext("2d");

// background wash so silhouettes read
const g = c.createLinearGradient(0, 0, 0, ch);
g.addColorStop(0, "#1b2548"); g.addColorStop(0.6, "#9c3b54"); g.addColorStop(1, "#d9774f");
c.fillStyle = g; c.fillRect(0, 0, cw, ch);
c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(0, ch * 0.82, cw, ch * 0.18);

// The Fighter.draw uses the module global `DPR`; node eval scope has it = whatever resize set.
// We set ctx transform to identity (DPR=1 path) by ensuring draw's internal setTransform(DPR,...) uses 1.
// game.js sets DPR via resize(); window.devicePixelRatio=1 so DPR=1. Good.

const groundY = ch * 0.80;
const slots = [
  { f: makePlayer(), x: cw * 0.12, label: "YOU" },
  { f: makeEnemy(0), x: cw * 0.37, label: "ONI" },
  { f: makeEnemy(1), x: cw * 0.62, label: "RONIN" },
  { f: makeEnemy(2), x: cw * 0.86, label: "DRAGON" },
];

function makePlayer() { const f = new Fighter("L"); f.scale = 1.4; f.trigger("idle"); return f; }
function makeEnemy(i) {
  const cfg = ENEMIES[i];
  const f = new Fighter("L");           // face right so all face same way for the sheet
  f.palette = cfg.palette; f.body = cfg.body || "samurai"; f.headgear = cfg.headgear || "kabuto";
  f.scale = 1.4 * [0.98, 1.06, 1.2][i]; f.trigger("idle");
  return f;
}

for (const s of slots) {
  s.f.update(0.016);
  s.f.draw(c, s.x, groundY);
  c.fillStyle = "#f3e9d2"; c.font = "20px sans-serif"; c.textAlign = "center";
  c.fillText(s.label, s.x, ch - 14);
}

fs.writeFileSync("preview_fighters.png", out.toBuffer("image/png"));
console.log("wrote preview_fighters.png");
