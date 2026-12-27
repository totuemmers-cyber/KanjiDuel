/* The stand-in page: the real scripts, as index.html lists them, with a simulated clock. */
"use strict";
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const html = read("index.html");
const scripts = [...html.matchAll(/<script src="([^"?]+)\?v=(\d+)"/g)].map((m) => m[1]).filter((f) => f !== "ink.js");
const code = scripts.map(read).join("\n");

const game = new Function("window", "document", "performance", "requestAnimationFrame", "setTimeout", "setInterval", "clearInterval", "Math",
  code + `;return {G, D, World, KANJI, FOES, LEVELS, TEMPER, POSES, BUILDS, CLOSE_MEANINGS, Progress, Picker, Audio0, Fighter, player, get enemy() { return enemy; },
    buildAnswers, question, Echoes, makeEcho, echoWord, readingWord, climb, upTo, Clock, today, Store, Roads, Title, Book, Offline, toTitle, fillSlip, sameMeaning, looksAlike, PACE, TAP_GUARD, startGame, Music, SONGS, SoundBank, Settings, Help};`);

/* ---------------- Stand-in page ---------------- */
/* sound: "on"; "held" as in browsers, until the first tap or key; "none" where there is no AudioContext */
function makePage({ storage = {}, blocked = false, seed = 1, record = false, sound = "on" } = {}) {
  let touched = sound === "on";
  const nothing = () => {}, gradient = () => ({ addColorStop: nothing });
  let now = 0, timers = [], frame = null, order = 0;
  const ctx = new Proxy({}, {
    get: (t, p) => checked(p, /^create.*Gradient$/.test(p) ? gradient : record ? (...a) => { calls.push([p, ...a]); } : nothing),
    set: () => true,
  });
  const calls = [];
  const sizes = { arc: [2], ellipse: [2, 3], createRadialGradient: [2, 5] };       // a real canvas throws on a negative radius
  const checked = (p, f) => (sizes[p] ? (...a) => { if (sizes[p].some((i) => a[i] < 0)) throw new Error(`IndexSizeError: ${p}(${a})`); return f(...a); } : f);
  function el(tag, id) {
    const cls = new Set(), handlers = {}, attrs = {};
    let text = "";
    const e = {
      tagName: tag.toUpperCase(), id, style: { setProperty(k, v) { this[k] = v; } }, children: [], disabled: false, offsetWidth: 1, parent: null, attrs,
      classList: {
        add: (...c) => c.forEach((x) => cls.add(x)), remove: (...c) => c.forEach((x) => cls.delete(x)),
        contains: (c) => cls.has(c), toggle: (c, on) => (on ? cls.add(c) : cls.delete(c)),
      },
      set className(v) { cls.clear(); v.split(/\s+/).filter(Boolean).forEach((c) => cls.add(c)); },
      get textContent() { return text + e.children.map((c) => c.textContent).join(""); },
      set textContent(v) { text = String(v); e.children = []; },
      set innerHTML(v) { if (v !== "") throw new Error("innerHTML is only used to empty an element"); text = ""; e.children = []; },
      addEventListener: (type, fn) => (handlers[type] = handlers[type] || []).push(fn),
      appendChild(c) { c.parent = e; e.children.push(c); return c; },
      setAttribute(k, v) { attrs[k] = v; }, focus() { doc.activeElement = e; }, getContext: () => ctx,
      closest(sel) { for (let x = e; x; x = x.parent) if ("#" + x.id === sel || (sel[0] === "." && x.classList.contains(sel.slice(1)))) return x; return null; },
      handlers,
    };
    return e;
  }
  const ids = {};
  const doc = Object.assign(el("document"), {
    hidden: false, activeElement: null, documentElement: el("html"), createElement: (t) => el(t), createElementNS: (ns, t) => el(t),
    elementFromPoint: (x) => x,                      // there is no layout: fire() gives the element itself as the place
    getElementById(id) {
      if (!html.includes(`id="${id}"`)) throw new Error(`index.html has no #${id}`);
      if (!ids[id]) { ids[id] = el(/Btn$/.test(id) ? "button" : "div", id); if (id !== "app") ids[id].parent = doc.getElementById("app"); }
      return ids[id];
    },
  });
  class AudioStub {
    constructor() { this.state = touched ? "running" : "suspended"; this.currentTime = 0; this.sampleRate = 100; this.destination = {}; this.started = []; AudioStub.last = this; }
    resume() { if (!touched) return; this.state = "running"; if (this.onstatechange) this.onstatechange(); } suspend() { this.state = "suspended"; }
    node() {
      const param = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime(v) { this.value = v; }, cancelScheduledValues() {} });
      const n = { connect: (x) => x, disconnect() {}, start: (t) => this.started.push(t), stop() {} };
      for (const p of ["gain", "frequency", "playbackRate", "pan", "threshold", "knee", "ratio", "attack", "release"]) n[p] = param();
      return n;
    }
    createOscillator() { return this.node(); } createGain() { return this.node(); } createBiquadFilter() { return this.node(); }
    createConvolver() { return this.node(); } createDynamicsCompressor() { return this.node(); } createStereoPanner() { return this.node(); }
    createBufferSource() { return this.node(); } createBuffer(c, n) { return { getChannelData: () => new Float32Array(n) }; }
  }
  const localStorage = { getItem: (k) => (k in storage ? storage[k] : null), setItem: (k, v) => { storage[k] = String(v); } };
  const win = { innerWidth: 1180, innerHeight: 820, devicePixelRatio: 2, handlers: {}, addEventListener(type, fn) { (this.handlers[type] = this.handlers[type] || []).push(fn); }, AudioContext: sound === "none" ? undefined : AudioStub,
    OfflineAudioContext: class { decodeAudioData(b, done) { done({ duration: 3, sampleRate: 100, getChannelData: () => new Float32Array(300).fill(0.5) }); } },
    get localStorage() { if (blocked) throw new Error("SecurityError"); return localStorage; } };
  let s = seed;                                      // repeatable randomness
  const math = Object.create(Math, { random: { value: () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; } } });

  const G = game(
    win, doc, { now: () => now }, (f) => { frame = f; return 1; },
    (f, ms) => { timers.push({ at: now + (ms || 0), f, n: order++ }); }, () => 1, () => {}, math);

  const page = { ...Object.fromEntries(Object.entries(G).filter(([k]) => k !== "enemy")), get enemy() { return G.enemy; },
    win, doc, storage, calls, audio: () => AudioStub.last,
    /* let time pass: frames every 20 ms, timeouts when they are due */
    wait(ms) {
      for (const end = now + ms; now < end;) {
        now = Math.min(end, now + 20);
        const due = timers.filter((t) => t.at <= now).sort((a, b) => a.at - b.at || a.n - b.n);
        timers = timers.filter((t) => t.at > now);
        due.forEach((t) => t.f());
        const f = frame; frame = null; if (f) f(now);
      }
    },
    fire(target, type, extra = {}) {
      if (/^(click|pointerup|touchend|keydown)$/.test(type)) touched = true;
      const e = { type, target, clientX: target, preventDefault() {}, ...extra };
      (doc.handlers[type] || []).forEach((f) => f(e));
      for (let x = target; x && x !== doc; x = x.parent) ((x.handlers || {})[type] || []).forEach((f) => f(e));
    },
    click(e) { if (!e.disabled) page.fire(e, "click"); },
    key(key, target) { page.fire(target || { tagName: "BODY" }, "keydown", { key }); },
    face() { page.wait(500); page.click(page.D.msgBtn); page.wait(500); },
    begin() { page.click(page.D.startBtn); page.face(); },
    button: (right) => page.D.answers.children.find((b) => b.option.right === right),
    right() { page.click(page.button(true)); for (let i = 0; !i || (page.G.reviewLeft && i < 60); i++) page.wait(100); page.wait(400); },     // the first time a kanji stays longer
    wrong() { page.click(page.button(false)); page.wait(page.PACE.lesson + 500); },
    goOn() { page.click(page.D.lessonBtn); page.wait(500); },
    /* defeats the current enemy and walks up to the next one */
    beatEnemy() { while (page.G.scene === "duel") page.right(); page.wait(3000); if (page.G.scene === "intro") page.face(); },
  };
  return page;
}

module.exports = { makePage, read, root, scripts };
