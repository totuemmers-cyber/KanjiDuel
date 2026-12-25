/* Render the player + one enemy per level to a PNG using node-canvas, reusing the real Fighter draw code.
   Needs node-canvas (npm i canvas). */
const fs = require("fs");
const { createCanvas } = require("canvas");

// real canvas; game.js gets its context, because the fighters keep their gradients
const cw = 1280, ch = 720;
const out = createCanvas(cw, ch);
const c = out.getContext("2d");

// --- minimal globals the game.js needs at eval time ---
global.window = { innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1, addEventListener() {} };
global.performance = { now: () => Date.now() };
global.requestAnimationFrame = () => 1;
global.localStorage = { getItem: () => null, setItem() {} };
global.AudioContext = undefined; global.webkitAudioContext = undefined;
const noEl = new Proxy({ style: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, children: [], addEventListener() {}, appendChild() {}, getContext: () => c }, { get(t, p) { return p in t ? t[p] : () => {}; } });
global.document = { getElementById: () => noEl, createElement: () => noEl, addEventListener() {} };

// Pull just the pieces we need out of game.js without running its boot loop:
let code = fs.readFileSync("./game.js", "utf8");
// stop before the boot/`requestAnimationFrame` driving so nothing auto-runs hard
const api = eval(
  ["kanji", "learn", "fighter", ...fs.readFileSync("./index.html", "utf8").match(/foes\/\w+(?=\.js)/g)].map((f) => fs.readFileSync(`./${f}.js`, "utf8")).join("\n") + "\n" + code +
  "\n; ({ Fighter, lineup: G.lineup })"
);

const { Fighter, lineup } = api;

// background wash so silhouettes read
const g = c.createLinearGradient(0, 0, 0, ch);
g.addColorStop(0, "#1b2548"); g.addColorStop(0.6, "#9c3b54"); g.addColorStop(1, "#d9774f");
c.fillStyle = g; c.fillRect(0, 0, cw, ch);
c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(0, ch * 0.82, cw, ch * 0.18);

const groundY = ch * 0.80;
const slots = [{ f: makePlayer(), x: cw * 0.09, label: "YOU" }, ...lineup.map((cfg, i) => ({ f: makeEnemy(cfg), x: cw * (0.26 + i * 0.165), label: cfg.sub.split(" · ")[0] }))];

function makePlayer() { const f = new Fighter("L"); f.scale = 1.1; f.trigger("idle"); return f; }
function makeEnemy(cfg) {
  const f = new Fighter("L");           // face right so all face same way for the sheet
  f.foe = cfg; f.palette = cfg.palette;
  f.scale = 1.1 * (cfg.size || 1); f.trigger("idle");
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
