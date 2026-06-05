/* Headless smoke test: stubs DOM + canvas, drives full game flow. */
const fs = require("fs");

function makeEl(id) {
  const cls = new Set();
  const el = {
    id, textContent: "", offsetWidth: 1,
    style: {}, children: [],
    classList: { add: (c) => cls.add(c), remove: (c) => cls.delete(c), contains: (c) => cls.has(c), _set: cls },
    addEventListener: (ev, fn) => { el._handlers = el._handlers || {}; el._handlers[ev] = fn; },
    appendChild: (c) => el.children.push(c),
    getContext: () => ctxStub,
  };
  let _html = "";
  Object.defineProperty(el, "innerHTML", {
    get: () => _html,
    set: (v) => { _html = v; if (v === "") el.children.length = 0; },  // mimic real DOM
  });
  return el;
}

const ctxStub = new Proxy({}, {
  get: (t, p) => {
    if (p === "createLinearGradient" || p === "createRadialGradient")
      return () => ({ addColorStop() {} });
    if (p === "canvas") return { width: 0, height: 0 };
    return (...a) => {};
  },
  set: () => true,
});

const els = {};
function gid(id) { return (els[id] = els[id] || makeEl(id)); }

global.document = {
  getElementById: gid,
  createElement: () => makeEl("dyn"),
};
global.window = {
  innerWidth: 1024, innerHeight: 768, devicePixelRatio: 2,
  addEventListener: () => {},
};
let T = 0;
global.performance = { now: () => (T += 16) };
global.requestAnimationFrame = (cb) => { global._raf = cb; return 1; };
global.localStorage = { _d: {}, getItem(k) { return this._d[k] ?? null; }, setItem(k, v) { this._d[k] = v; } };
let timers = [];
global.setTimeout = (fn) => { fn(); return 0; };   // run synchronously to drive flow
global.AudioContext = undefined; global.webkitAudioContext = undefined;

// load
const kanjiCode = fs.readFileSync("./kanji.js", "utf8");
const gameCode = fs.readFileSync("./game.js", "utf8");
const api = eval(kanjiCode + "\n" + gameCode +
  "\n; ({startGame, G, D, onAnswer, timeout, ENEMIES, KANJI, get enemy(){return enemy;}, player})");

function ok(cond, msg) { if (!cond) { console.error("FAIL:", msg); process.exitCode = 1; } else console.log("ok  -", msg); }

// run one render frame to ensure draw code doesn't throw
ok(typeof global._raf === "function", "boot scheduled a frame");
global._raf(16);
console.log("rendered one frame without throwing");

// --- play through: defeat all three enemies by always answering correctly ---
api.startGame();
ok(api.G.scene === "intro", "after start -> enemy intro screen");

function answerCorrect() {
  const target = api.G.current;
  const btn = api.D.answers.children.find((b) => b.textContent === target.m);
  if (!btn) throw new Error("no correct button for " + target.k);
  api.onAnswer(btn, target.m, target);
}
function answerWrong() {
  const target = api.G.current;
  const btn = api.D.answers.children.find((b) => b.textContent !== target.m);
  api.onAnswer(btn, btn.textContent, target);
}

// enemy loop
for (let e = 0; e < 3; e++) {
  // start the round from intro
  api.D.msgBtn._handlers.click();   // FACE HIM -> startRound
  ok(api.G.scene === "duel", `enemy ${e}: duel started`);
  ok(api.D.answers.children.length === 3, `enemy ${e}: 3 answers rendered`);
  global._raf(16);  // exercise this enemy's body-draw method
  ok(api.enemy.body, `enemy ${e}: rendered body "${api.enemy.body}" without throwing`);
  const need = api.ENEMIES[e].hits;
  for (let h = 0; h < need; h++) {
    ok(api.G.current && api.G.current.k, `enemy ${e} hit ${h}: kanji present (${api.G.current.k})`);
    answerCorrect();
  }
}
ok(api.G.scene === "victory", "reached VICTORY after defeating all three");
console.log("playerHp at victory:", api.G.playerHp, " best streak:", api.G.best);

// --- defeat path: restart and always answer wrong ---
api.D.msgBtn._handlers.click(); // DUEL AGAIN -> startGame
ok(api.G.scene === "intro", "restart -> intro");
api.D.msgBtn._handlers.click(); // FACE HIM
let guard = 0;
while (api.G.scene === "duel" && guard++ < 50) answerWrong();
ok(api.G.scene === "gameover", "wrong answers lead to GAME OVER");
ok(api.G.playerHp <= 0, "player HP depleted on defeat");

// --- timeout path ---
api.D.msgBtn._handlers.click(); // TRY AGAIN -> startGame
api.D.msgBtn._handlers.click(); // FACE HIM
const before = api.G.playerHp;
api.timeout();
ok(api.G.playerHp < before, "timeout deals damage to player");

console.log(process.exitCode ? "\n*** SOME CHECKS FAILED ***" : "\nALL CHECKS PASSED");
