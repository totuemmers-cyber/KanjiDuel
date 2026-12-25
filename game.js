/* ============================================================
   Kanji Duel — game engine
   Turn-based samurai duel. Answer the kanji's meaning to strike.
   Pure canvas + DOM, no dependencies. Tuned for iPad Safari (landscape).
   ============================================================ */
"use strict";

/* ---------------- Canvas & scene ---------------- */
const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
let W = 0, H = 0, DPR = 1;
let GROUND = 0;          // y of the floor the fighters stand on
let FIGHTER_SCALE = 1;   // fighters grow with the screen
const LEFT = 0.27, RIGHT = 0.73;   // where they stand, as a share of the width

/* Players who ask their device for less motion get no shake, drift or bobbing. */
const calmQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
const calm = () => !!(calmQuery && calmQuery.matches);

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2.5);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = Math.round(W * DPR);
  canvas.height = Math.round(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  // Tall, narrow windows (phone held upright, iPad Split View): fighters above, answers below.
  // The same condition as the "narrow" media query in index.html.
  const narrow = W < 680 && H >= W;
  GROUND = H * (narrow ? 0.44 : 0.82);
  FIGHTER_SCALE = clamp(Math.min(Math.max(1, (H * 0.27) / 150), (W * 0.17) / 115), 0.55, 2);
}
window.addEventListener("resize", resize);
window.addEventListener("orientationchange", () => setTimeout(resize, 250));

/* ---------------- Utilities ---------------- */
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* ---------------- Audio (WebAudio synth) ---------------- */
const Audio0 = {
  ctx: null, muted: false,
  init() {
    if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* no sound */ } }
    this.wake();
  },
  /* A call, Siri or a switch to another app stops the sound: "suspended", in Safari also
     "interrupted". Only a tap or key press may start it again, so every one of them calls this. */
  wake() {
    if (!this.ctx || this.ctx.state === "running" || this.ctx.state === "closed") return;
    const p = this.ctx.resume();
    if (p && p.catch) p.catch(() => {});
  },
  sleep() { if (this.ctx && this.ctx.state === "running") { const p = this.ctx.suspend(); if (p && p.catch) p.catch(() => {}); } },
  tone(freq, dur, type = "sine", gain = 0.2, glide = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (glide) o.frequency.exponentialRampToValueAtTime(glide, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(this.ctx.destination);
    o.start(t0); o.stop(t0 + dur + 0.05);
  },
  noise(dur, gain = 0.25, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const n = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const g = this.ctx.createGain(); g.gain.setValueAtTime(gain, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    const f = this.ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 1200;
    src.connect(f).connect(g).connect(this.ctx.destination); src.start(t0);
  },
  select() { this.tone(520, 0.08, "triangle", 0.12); },
  slash() { this.noise(0.18, 0.3); this.tone(900, 0.16, "sawtooth", 0.08, 200); },
  hit() { this.noise(0.12, 0.35); this.tone(140, 0.22, "square", 0.18, 60); },
  correct() { const n = [523, 659, 784]; n.forEach((f, i) => this.tone(f, 0.25, "triangle", 0.14, null, i * 0.06)); },
  wrong() { this.tone(220, 0.35, "sawtooth", 0.16, 110); },
  win() { const n = [523, 659, 784, 1046]; n.forEach((f, i) => this.tone(f, 0.4, "triangle", 0.15, null, i * 0.12)); },
  lose() { const n = [392, 330, 262, 196]; n.forEach((f, i) => this.tone(f, 0.45, "sine", 0.16, null, i * 0.16)); },
  gong() { this.tone(98, 1.4, "sine", 0.22, 70); this.tone(196, 1.0, "sine", 0.1); },

  /* ---- looping background music: hirajoshi koto + taiko ---- */
  music: {
    on: false, gain: null, timer: null, ahead: 0.14,
    step: 0, nextTime: 0, intensity: 0,
    root: 146.83,                                   // D3
    // 16 eighth-notes; null = rest. A contemplative hirajoshi line.
    mel: [0, null, 7, 8, null, 7, 3, null, 12, null, 8, 7, 3, null, 2, 0],
    bass: [1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1, 0],
    tempo() { return 82 + this.intensity * 9; },    // escalates per enemy
    start() {
      const ac = Audio0.ctx; if (!ac || this.on) return;
      if (!this.gain) { this.gain = ac.createGain(); this.gain.gain.value = Audio0.muted ? 0 : 0.85; this.gain.connect(ac.destination); }
      this.on = true; this.step = 0; this.nextTime = ac.currentTime + 0.12;
      this.timer = setInterval(() => this.tick(), 25);
    },
    stop() { if (this.timer) clearInterval(this.timer); this.timer = null; this.on = false; },
    setIntensity(n) { this.intensity = n; },
    setMuted(m) { if (this.gain && Audio0.ctx) this.gain.gain.setTargetAtTime(m ? 0 : 0.85, Audio0.ctx.currentTime, 0.05); },
    tick() {
      const ac = Audio0.ctx; if (!ac || !this.on) return;
      // after a stall, carry on from now instead of playing every missed note at once
      if (this.nextTime < ac.currentTime - 0.1) this.nextTime = ac.currentTime + 0.05;
      while (this.nextTime < ac.currentTime + this.ahead) {
        this.schedule(this.step, this.nextTime);
        this.nextTime += (60 / this.tempo()) / 2;     // eighth note
        this.step = (this.step + 1) % 16;
      }
    },
    schedule(i, t) {
      if (Audio0.muted) return;
      if (i === 0) this.drone(t);
      const n = this.mel[i];
      if (n !== null) this.pluck(this.root * Math.pow(2, n / 12), t, 0.55, 0.14);
      if (this.bass[i]) this.taiko(t, 0.55);
      if (this.intensity >= 1 && i % 2 === 1) this.taiko(t, 0.18);                 // off-beat drum
      if (this.intensity >= 2 && n !== null) this.pluck(this.root * 2 * Math.pow(2, n / 12), t, 0.22, 0.05, "sawtooth"); // shamisen octave
    },
    pluck(freq, t, dur, gain, type = "triangle") {
      const ac = Audio0.ctx;
      const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
      o.type = type; o2.type = type; o.frequency.value = freq; o2.frequency.value = freq * 1.006;
      f.type = "lowpass"; f.frequency.value = Math.min(freq * 5, 5200);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); o2.connect(g); g.connect(f); f.connect(this.gain);
      o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
    },
    taiko(t, gain) {
      const ac = Audio0.ctx;
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(124, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.18);
      g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
      o.connect(g).connect(this.gain); o.start(t); o.stop(t + 0.3);
      const len = (ac.sampleRate * 0.05) | 0, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (let k = 0; k < len; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / len);
      const src = ac.createBufferSource(); src.buffer = buf;
      const ng = ac.createGain(); ng.gain.value = gain * 0.45;
      src.connect(ng).connect(this.gain); src.start(t);
    },
    drone(t) {
      const ac = Audio0.ctx, len = (60 / this.tempo()) * 4;
      [this.root / 2, (this.root / 2) * Math.pow(2, 7 / 12)].forEach((fr) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = "sine"; o.frequency.value = fr;
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.045, t + 0.5);
        g.gain.linearRampToValueAtTime(0.0001, t + len);
        o.connect(g).connect(this.gain); o.start(t); o.stop(t + len + 0.1);
      });
    },
  },
};

/* ---------------- Leaves, rain, snow: one pool, drawn by world.js ---------------- */
const petals = [];
function initPetals() {
  petals.length = 0;
  const n = 34;
  for (let i = 0; i < n; i++) petals.push({
    x: rand(0, W), y: rand(0, H), s: rand(6, 13),
    vy: rand(18, 42), drift: rand(12, 30), phase: rand(0, Math.PI * 2),
    spin: rand(-1.2, 1.2), rot: rand(0, Math.PI * 2),
  });
}
function updatePetals(dt) {
  for (const p of petals) {
    p.y += p.vy * dt;
    p.x += Math.sin(p.phase + p.y * 0.02) * p.drift * dt;
    p.rot += p.spin * dt;
    if (p.y > H + 20) { p.y = -20; p.x = rand(0, W); }
  }
}
let shake = 0;

/* ---------------- Fighter ---------------- */
/* A figure is a small skeleton: a pose names where hips, hands and feet are (units; 150 = a man's height, x points at
   the opponent, y is up when negative) and the limbs are worked out from that. States move between poses. */
const pose = (hx, hy, torso, head, wx, wy, wa, fx, fy, bx, by, ox, oy, out = 1) =>
  ({ hx, hy, torso, head, wx, wy, wa, fx, fy, bx, by, ox, oy, out, dash: 0, px: 0, lift: 0, tilt: 0 });
// hip x,y · torso, head lean · weapon hand x,y, angle · front foot · back foot · other hand · 1 = blade drawn
const POSES = {
  samurai: {
    idle:   pose(-5, -58, 0.14, 0.02, 25, -76, -0.72, 31, 0, -38, 0, 0, 0),
    coil:   pose(-18, -50, -0.12, 0.1, -8, -122, -2.45, 27, 0, -44, 0, 0, 0),
    dash:   pose(16, -52, 0.75, -0.35, 12, -116, -2.7, 50, -10, -56, -12, 0, 0),
    strike: pose(10, -44, 0.62, -0.3, 58, -62, 0.42, 56, 0, -56, 0, 0, 0),
    follow: pose(12, -42, 0.7, -0.3, 44, -46, 0.95, 57, 0, -58, 0, 0, 0),
    hit:    pose(-14, -54, -0.5, -0.3, 14, -92, -1.7, 34, -5, -40, 0, 0, 0),
    win:    pose(-2, -66, -0.06, -0.08, 14, -134, -1.35, 19, 0, -21, 0, -20, -66),
    fall:   pose(0, -62, 0.02, -0.1, 20, -84, 0, 12, -4, 2, 0, 24, -128),
  },
  ronin: {
    idle:   pose(-8, -54, 0.34, 0.1, 25, -68, 2.86, 34, 0, -42, 0, 6, -62, 0),
    coil:   pose(-16, -44, 0.55, 0.05, 20, -58, 2.8, 36, 0, -50, 0, 0, -52, 0),
    dash:   pose(16, -46, 0.95, -0.4, 38, -54, 2.7, 54, -10, -58, -14, 20, -48, 0),
    strike: pose(10, -46, 0.4, -0.15, 56, -92, -0.3, 56, 0, -58, 0, -20, -66),
    follow: pose(8, -48, 0.2, -0.1, 40, -120, -1.05, 55, 0, -56, 0, -24, -70),
    hit:    pose(-16, -52, -0.45, -0.25, 26, -78, 2.2, 34, -5, -44, 0, -30, -96, 1),
    win:    pose(-2, -66, 0.04, 0.1, 25, -78, 2.86, 18, 0, -20, 0, 6, -70, 0),
    fall:   pose(0, -62, 0.02, -0.1, 20, -84, 0, 12, -4, 2, 0, 24, -128),
  },
  oni: {
    idle:   pose(-8, -48, 0.36, -0.1, 27, -72, -2.42, 30, 0, -36, 0, 40, -46),
    coil:   pose(-20, -40, 0, 0, -6, -132, -2.7, 28, 0, -42, 0, 38, -92),
    dash:   pose(10, -54, 0.3, 0, 8, -146, -2.6, 38, -16, -40, -22, 50, -80),
    strike: pose(10, -36, 0.72, -0.4, 60, -50, 0.36, 48, 0, -48, 0, 46, -28),
    follow: pose(11, -34, 0.92, -0.45, 58, -42, 0.42, 48, 0, -48, 0, 44, -22),
    hit:    pose(-16, -46, -0.3, -0.35, 10, -112, -2.6, 30, -7, -38, 0, 36, -108),
    win:    pose(-4, -52, 0, -0.2, 16, -146, -1.6, 26, 0, -28, 0, 44, -118),
    fall:   pose(0, -52, 0, -0.2, 22, -70, 0, 14, -4, -2, 0, 26, -122),
  },
  dragon: {
    idle:   pose(-3, -64, 0.03, 0.05, 45, -86, -0.98, 25, 0, -30, 0, -34, -62),
    coil:   pose(-14, -54, -0.1, 0.15, -14, -104, -3.0, 30, 0, -42, 0, 34, -96),
    dash:   pose(14, -56, 0.6, -0.25, -8, -92, -3.2, 50, -8, -56, -12, 38, -92),
    strike: pose(10, -50, 0.4, -0.15, 60, -80, 0.12, 54, 0, -54, 0, -30, -80),
    follow: pose(10, -48, 0.5, -0.15, 44, -54, 0.75, 55, 0, -56, 0, -36, -86),
    hit:    pose(-14, -60, -0.4, -0.25, 24, -94, -1.9, 30, -5, -36, 0, -26, -108),
    win:    pose(-2, -67, -0.05, -0.05, 26, -122, -1.4, 19, 0, -22, 0, -30, -70),
    fall:   pose(0, -64, 0.02, -0.1, 20, -84, 0, 12, -4, 2, 0, 24, -130),
  },
};
/* limb lengths and widths, cloth chains [anchor on the spine 0-1, x, points, segment, float] and stopping distance */
const BUILDS = {
  samurai: { leg: [35, 35], arm: [25, 25], spine: 47, neck: 13, chains: [[1, -8, 12, 9.5, 1.15], [1, -10, 9, 9.5, 0.95]], gap: 132, size: 1.04 },
  ronin:   { leg: [35, 35], arm: [25, 26], spine: 47, neck: 12, chains: [[0.98, -9, 8, 13.5, 0.42]], gap: 100, size: 1 },
  oni:     { leg: [27, 29], arm: [33, 34], spine: 54, neck: 7, chains: [[1.1, -16, 6, 9, 0.6]], gap: 104, size: 1.17 },
  dragon:  { leg: [36, 36], arm: [27, 28], spine: 49, neck: 14, chains: [[0.98, -12, 9, 14, 0.3]], gap: 106, size: 1 },
};
const INK = "#140d1c";
const mix = (a, b, e) => { const o = {}; for (const k in b) o[k] = a[k] + (b[k] - a[k]) * e; o.out = b.out; return o; };
const joint = (ax, ay, bx, by, l1, l2, bend) => {      // the knee or elbow between two points
  const dx = bx - ax, dy = by - ay, d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.1);
  const a = Math.atan2(dy, dx) + bend * Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  return [ax + Math.cos(a) * l1, ay + Math.sin(a) * l1];
};
const hexTint = (hex, k) => "#" + tint(hex, k).match(/\d+/g).map((v) => Number(v).toString(16).padStart(2, "0")).join("");
const tint = (hex, k) => {                              // k < 0 towards ink, k > 0 towards warm white
  const n = parseInt(hex.slice(1), 16), to = k < 0 ? [18, 10, 34] : [255, 240, 214], m = Math.abs(k);
  return "rgb(" + [n >> 16, (n >> 8) & 255, n & 255].map((v, i) => Math.round(v + (to[i] - v) * m)).join() + ")";
};

class Fighter {
  constructor(side) {
    this.side = side;                 // "L" (player) or "R" (enemy)
    this.facing = side === "L" ? 1 : -1;
    this.scale = 1;
    this.palette = { robe: "#2f55a4", trim: "#e9dcb8", skin: "#e8c39a", helm: "#22315f", crest: "#f0c04a", cloth: "#ee3f35" };
    this.body = "samurai";            // "samurai" | "oni" | "dragon"
    this.headgear = "kabuto";         // "kabuto" | "amigasa"
    this.state = "idle";
    this.t = 0; this.dur = 1;
    this.flash = 0;                   // white hit flash
    this.alpha = 1;
    this.clock = rand(0, Math.PI * 2);  // breath and wind; stands still when dt is 0
    this.reach = 0;                   // units to the opponent, known once drawn
    this.from = null;                 // the pose a new state starts from
    this.fills = new Map();
  }
  get kind() { return this.body === "samurai" && this.headgear === "amigasa" ? "ronin" : this.body; }
  trigger(state, dur) {
    this.from = this.rig();
    this.state = state; this.t = 0;
    this.dur = dur || ({ attack: 0.86, hit: 0.55, win: 1.2, defeat: 0.95, idle: 1 }[state] || 0.6);
    if (state === "hit") this.flash = 1;
  }
  update(dt) {
    this.t += dt; this.clock += dt;
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 2.2);
    if ((this.state === "attack" || this.state === "hit") && this.t >= this.dur) this.trigger("idle");
    this.moveCloth(dt);
  }

  /* where every joint is at this moment */
  rig(t = this.t) {
    const K = POSES[this.kind], still = calm(), now = this.clock;
    const breath = still ? 0 : Math.sin(now * 2.6), sway = still ? 0 : Math.sin(now * 1.3);
    const idle = { ...K.idle };
    idle.hy += breath * 1.3; idle.wy += breath * 2.4 + sway; idle.wx += sway * 1.5; idle.oy += breath * 2; idle.hx += sway * 1.6;
    idle.torso += breath * 0.018; idle.head -= breath * 0.02; if (idle.out) idle.wa += sway * 0.035;
    let r = idle;
    const go = still ? 0.12 : 1;      // reduced motion: a step instead of the dash
    if (this.state === "attack") {
      const I = PACE.impact / 1000, end = this.dur;
      const hop = this.kind === "oni" ? 26 : 6;
      r = this.track(t, [
        [0, idle],
        [I * 0.38, { ...K.coil, px: -10 }, easeOut],
        [I * 0.82, { ...K.dash, dash: 0.88 * go, lift: -hop }, (e) => e * e],
        [I, { ...K.strike, dash: go }, easeOut],
        [I + 0.17, { ...K.follow, dash: go, px: 5 }, easeOut],
        [I + 0.27, { ...K.follow, dash: go, px: 4 }],
        [end - 0.12, { ...mix(K.coil, K.idle, 0.75), out: idle.out, dash: 0.03 * go, lift: 0 }, easeInOut],
        [end, idle, easeOut]]);
      const back = clamp((t - I - 0.27) / (end - I - 0.39), 0, 1);
      if (!still) r.lift -= Math.sin(back * Math.PI) * 20;    // springs back to its place
    } else if (this.state === "hit") {
      const far = still ? 0 : -26;
      r = this.track(t, [[0, { ...K.hit, px: far * 0.3 }], [0.07, { ...K.hit, px: far }, easeOut], [0.2, { ...K.hit, px: far * 1.1 }], [this.dur, idle, easeInOut]]);
    } else if (this.state === "win") {
      r = { ...K.win }; r.wy += breath * 2.5; r.hy += breath;
    } else if (this.state === "defeat") {
      const knees = { ...K.hit, hy: K.hit.hy + 16, px: -8, tilt: -0.12 };
      r = this.track(t, [[0, idle], [0.1, K.hit, easeOut], [0.38, knees, easeInOut], [this.dur, { ...K.fall, px: -6, lift: -10, tilt: -1.45 }, (e) => e * e]]);
    }
    const blend = this.state === "attack" ? 0.03 : this.state === "hit" ? 0.04 : 0.16;
    return this.from && t < blend ? mix(this.from, r, clamp(t / blend, 0, 1)) : r;
  }
  track(t, keys) {
    for (let i = 1; i < keys.length; i++) {
      const [end, b, ease] = keys[i], [start, a] = keys[i - 1];
      if (t < end) { const e = clamp((t - start) / (end - start), 0, 1); return mix(a, b, ease ? ease(e) : e); }
    }
    return { ...keys[keys.length - 1][1] };
  }
  offset(r) { return r.dash * this.reach + r.px; }

  /* scarf, cape and mane: chains of points that trail behind the body */
  anchors(r) {
    const B = BUILDS[this.kind], c = Math.cos(r.tilt), s = Math.sin(r.tilt), ox = this.offset(r);
    return B.chains.map(([up, x]) => {
      const l = B.spine * up, ax = r.hx + Math.sin(r.torso) * l + Math.cos(r.torso) * x, ay = r.hy - Math.cos(r.torso) * l + Math.sin(r.torso) * x;
      return [ox + ax * c - ay * s, r.lift + ax * s + ay * c];
    });
  }
  moveCloth(dt) {
    const B = BUILDS[this.kind], at = this.anchors(this.rig());
    if (!this.cloth || this.cloth.kind !== this.kind) {
      this.cloth = B.chains.map(([, , n, seg], i) => Array.from({ length: n }, (_, j) => ({ x: at[i][0] - j * seg * 0.7, y: at[i][1] + j * seg * 0.7, vx: 0, vy: 0 })));
      this.cloth.kind = this.kind; dt = 1;
    }
    const steps = Math.min(120, Math.max(1, Math.round(dt * 120))), h = 1 / 120, still = calm();
    const old = this.cloth.map((pts) => [pts[0].x, pts[0].y]);
    for (let k = 1; k <= steps; k++) {
      const time = this.clock - (steps - k) * h;
      this.cloth.forEach((pts, i) => {
        const [, , , seg, float] = B.chains[i];
        pts[0].x = old[i][0] + (at[i][0] - old[i][0]) * k / steps; pts[0].y = old[i][1] + (at[i][1] - old[i][1]) * k / steps;
        for (let j = 1; j < pts.length; j++) {
          const p = pts[j], q = pts[j - 1], wave = still ? 0 : Math.sin(time * 5.2 - j * 0.85 + i * 1.7);
          p.vx += (-1150 * float + wave * 130) * h; p.vy += (640 + wave * 780 * float) * h;
          p.vx *= 0.965; p.vy *= 0.965;
          let nx = p.x + p.vx * h, ny = Math.min(p.y + p.vy * h, -3);
          const dx = nx - q.x, dy = ny - q.y, d = Math.hypot(dx, dy) || 1;
          // 0 = straight back, positive = hanging. Cloth bends but does not fold, and never curls round to the front.
          let a = Math.atan2(Math.sin(Math.PI - Math.atan2(dy / d, dx / d)), Math.cos(Math.PI - Math.atan2(dy / d, dx / d)));
          if (j > 1) {
            const b = pts[j - 2], along = Math.atan2(q.y - b.y, b.x - q.x);
            a = clamp(a, along - 0.45, along + 0.45);
          }
          const ripple = wave * 0.22;      // at the limit it ripples instead of standing stiff, and the tip droops
          a = Math.PI - clamp(a, Math.min(0.5, -0.75 + j * 0.13) + ripple, 1.5 + ripple);
          nx = q.x + Math.cos(a) * seg; ny = q.y + Math.sin(a) * seg;
          p.vx = clamp((nx - p.x) / h, -1500, 1500); p.vy = clamp((ny - p.y) / h, -1500, 1500);
          p.x = nx; p.y = ny;
        }
      });
    }
  }

  draw(ctx, x, groundY) {
    const B = BUILDS[this.kind], s = this.scale * B.size;
    this.reach = Math.max(0, Math.abs(W - 2 * x) / s - B.gap);      // the opponent stands mirrored on the other side
    const r = this.rig(), down = Math.min(1, -r.tilt / 1.4), off = this.offset(r);
    if (!this.cloth || this.cloth.kind !== this.kind) this.moveCloth(0);
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.translate(x, groundY);
    ctx.scale(this.facing * s, s);
    // ground shadow
    const air = clamp(1 + r.lift / 70, 0.5, 1);
    ctx.fillStyle = "rgba(8,4,16,0.42)";
    ctx.beginPath(); ctx.ellipse(off + (r.fx + r.bx) / 2 - down * 66, 4, ((r.fx - r.bx) / 2 + 20) * air + down * 50, 8.5 * air, 0, 0, Math.PI * 2); ctx.fill();
    if (this.state === "attack" && this.t < 0.4 && !calm()) this.drawRush(ctx, off);
    const hit = this.flash > 0.72;
    if (!hit) {                       // light from the sun behind: the whole figure once, a little up and forward
      ctx.save(); ctx.translate(2.1, -2.1); this.drawPose(ctx, r, "rim"); ctx.restore();
    }
    this.drawPose(ctx, r, hit ? "white" : "ink");
    ctx.restore();
  }
  /* streaks left by the dash */
  drawRush(ctx, off) {
    const long = off - this.offset(this.rig(Math.max(0, this.t - 0.075)));
    if (long < 14) return;
    const P = this.palette, cols = [P.cloth || P.crest, P.robe, "#fff3d6", P.robe, P.crest];
    [-118, -92, -70, -44, -16].forEach((y, i) => {
      const l = long * (0.75 + 0.5 * ((i * 37) % 10) / 10), w = 3 + (i * 5) % 6;
      ctx.fillStyle = cols[i]; ctx.globalAlpha = this.alpha * 0.8;
      ctx.beginPath(); ctx.moveTo(off + 6, y - w / 2); ctx.quadraticCurveTo(off - l * 0.4, y - w * 0.8, off - l, y); ctx.quadraticCurveTo(off - l * 0.4, y + w * 0.6, off + 6, y + w / 2); ctx.fill();
    });
    ctx.globalAlpha = this.alpha;
  }

  /* --- brush: every shape is an ink line with a flat two-tone fill --- */
  drawPose(c, r, mode) {
    this.mode = mode;
    c.save();
    c.lineJoin = "round"; c.lineCap = "round";
    c.translate(this.offset(r), r.lift);
    c.rotate(r.tilt);
    const B = BUILDS[this.kind], l = B.spine;
    const spine = (x, up) => [r.hx + Math.sin(r.torso) * up + Math.cos(r.torso) * x, r.hy - Math.cos(r.torso) * up + Math.sin(r.torso) * x];
    const S = { r, B, P: this.palette, spine, neck: spine(0, l), head: [spine(2, l + B.neck)[0] + Math.sin(r.head) * 8, spine(2, l + B.neck)[1]] };
    this[{ samurai: "drawSamurai", ronin: "drawRonin", oni: "drawOni", dragon: "drawDragon" }[this.kind]](c, S);
    if (this.state === "defeat") this.dropWeapon(c, r);
    c.restore();
  }
  cel(x0, y0, x1, y1, light, dark, at = 0.56, shine) {  // hard-edged gradient, kept for the next frame
    const key = [x0, y0, x1, y1, light, dark, at, shine].join();
    let g = this.fills.get(key);
    if (!g) {
      g = ctx.createLinearGradient(x0, y0, x1, y1);
      if (shine) { g.addColorStop(0, shine); g.addColorStop(0.16, shine); g.addColorStop(0.17, light); } else g.addColorStop(0, light);
      g.addColorStop(at, light); g.addColorStop(Math.min(1, at + 0.01), dark); g.addColorStop(1, dark);
      this.fills.set(key, g);
    }
    return g;
  }
  path(c, pts, open) {                // [x,y] = line, [cx,cy,x,y] = curve
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length > 2) c.quadraticCurveTo(p[0], p[1], p[2], p[3]); else c.lineTo(p[0], p[1]); }
    if (!open) c.closePath();
  }
  shape(c, pts, fill, ink = 4) {
    if (pts) this.path(c, pts);
    const m = this.mode;
    c.strokeStyle = m === "ink" ? INK : m === "rim" ? "#ffd48a" : "#ffffff"; c.lineWidth = ink; c.stroke();
    if (m !== "rim") { c.fillStyle = m === "ink" ? fill : "#ffffff"; c.fill(); }
  }
  flat(c, pts, fill) { if (this.mode === "ink") { if (pts) this.path(c, pts); c.fillStyle = fill; c.fill(); } }
  line(c, pts, col, w) { if (this.mode === "ink") { this.path(c, pts, true); c.strokeStyle = col; c.lineWidth = w; c.stroke(); } }
  at(c, x, y, a, draw) { c.save(); c.translate(x, y); c.rotate(a); draw(); c.restore(); }
  ball(c, x, y, rad, fill, ink) { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); this.shape(c, null, fill, ink); }
  limb(c, a, b, w0, w1, col, bulge = 1.12) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(w0, w1) * bulge;
    this.at(c, a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
      c.beginPath(); c.arc(0, 0, w0, Math.PI / 2, -Math.PI / 2); c.quadraticCurveTo(L * 0.4, -m, L, -w1); c.arc(L, 0, w1, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(L * 0.4, m, 0, w0); c.closePath();
      this.shape(c, null, this.cel(0, -w0, 0, w0, col, tint(col, -0.42), 0.6));
    });
  }
  arm(c, S, sx, to, w0, w1, sleeve, skin, bend = 1) {
    const sh = S.spine(sx, S.B.spine - 7), [l1, l2] = S.B.arm;
    const d = Math.hypot(to[0] - sh[0], to[1] - sh[1]), max = l1 + l2 - 0.5, k = d > max ? max / d : 1;
    const h = [sh[0] + (to[0] - sh[0]) * k, sh[1] + (to[1] - sh[1]) * k], el = joint(sh[0], sh[1], h[0], h[1], l1, l2, bend);
    this.limb(c, el, h, w1 * 1.1, w1 * 0.82, skin); this.limb(c, sh, el, w0, w1 * 1.2, sleeve);
    return { sh, el, h };
  }
  /* wide trouser leg with foot */
  hakama(c, S, fx, fy, col, side) {
    const { r, B } = S, hip = [r.hx + side * 5, r.hy], kn = joint(hip[0], hip[1], fx, fy - 7, B.leg[0], B.leg[1], -1);
    const drift = clamp(-(this.cloth[0][3].vx || 0) * 0.004, -7, 7), hem = fy - 9;
    this.shape(c, [[fx - 7, fy - 9], [fx - 8, fy], [fx + 13, fy], [fx + 13, fy - 4, fx + 4, fy - 10]], "#efe3c8");
    this.line(c, [[fx - 8, fy - 0.5], [fx + 13, fy - 0.5]], "#5a3a22", 3);
    const w = 12;
    this.shape(c, [[hip[0] + 12, hip[1] - 4], [kn[0] + 17, kn[1] - 4, fx + w + drift * 0.3, hem + 2], [fx, hem + 6, fx - w - 5 - drift, hem - 1], [kn[0] - 13, kn[1] + 2, hip[0] - 13, hip[1] - 2]],
      this.cel(-30, 0, 30, 0, tint(col, -0.35), col, side > 0 ? 0.42 : 0.6));
    const ink = tint(col, -0.6);
    this.line(c, [[hip[0] + 3, hip[1] + 8], [kn[0] + 5, kn[1], fx + 3, hem]], ink, 1.6);
    this.line(c, [[hip[0] - 4, hip[1] + 12], [kn[0] - 3, kn[1] + 2, fx - 6 - drift * 0.6, hem - 1]], ink, 1.6);
  }
  /* cloth along a chain; torn = ragged end */
  ribbon(c, S, i, w0, w1, col, back, torn) {
    const pts = this.cloth[i], L = [], R = [], n = pts.length;
    for (let j = 0; j < n; j++) {
      const a = pts[Math.max(0, j - 1)], b = pts[Math.min(n - 1, j + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1, w = (w0 + (w1 - w0) * j / (n - 1)) / 2;
      const nx = -(b.y - a.y) / d * w, ny = (b.x - a.x) / d * w;
      L.push([pts[j].x + nx, pts[j].y + ny]); R.push([pts[j].x - nx, pts[j].y - ny]);
    }
    const soft = (list) => list.slice(1).map((p, j) => (j === list.length - 2 ? p : [p[0], p[1], (p[0] + list[j + 2][0]) / 2, (p[1] + list[j + 2][1]) / 2]));
    const end = [], e0 = L[n - 1], e1 = R[n - 1], bx = pts[n - 2].x - pts[n - 1].x, by = pts[n - 2].y - pts[n - 1].y;
    if (torn) for (let k = 1; k < 6; k++) { const m = k / 6, cut = k % 2 ? 0.75 : -0.15; end.push([e0[0] + (e1[0] - e0[0]) * m + bx * cut, e0[1] + (e1[1] - e0[1]) * m + by * cut]); }
    const rr = R.slice().reverse();
    c.save(); c.rotate(-S.r.tilt); c.translate(-this.offset(S.r), -S.r.lift);
    this.shape(c, [L[0], ...soft(L), ...end, rr[0], ...soft(rr)], col);
    // the shaded underside
    const M = pts.map((p, j) => [(p.x + R[j][0] * 2) / 3, (p.y + R[j][1] * 2) / 3]);
    if (back) this.flat(c, [M[0], ...soft(M), rr[0], ...soft(rr)], back);
    c.restore();
    return { L, R };
  }
  /* long blade pointing along +x; edge 1 = cutting side down */
  katana(c, x, y, a, len, o = {}) {
    this.at(c, x, y, a, () => {
      if (o.edge === -1) c.scale(1, -1);
      const w = o.wide || 1;
      if (o.glow && this.mode === "ink") for (const [lw, al] of [[22, 0.13], [13, 0.2]]) { c.globalAlpha = al; this.line(c, [[14, 0], [len * 0.6, 1, len, -8]], o.glow, lw); c.globalAlpha = this.alpha; }
      this.shape(c, [[9, -3 * w], [len * 0.6, -2 * w, len + 2, -11], [len * 0.92, 1 * w, len * 0.6, 4.4 * w], [len * 0.3, 5 * w, 9, 3.4 * w]], o.steel || "#eef4fb", 3.4);
      this.line(c, [[11, -1.4 * w], [len * 0.6, -0.4 * w, len - 4, -8]], o.spine || "#8b9bb8", 2.4 * w);
      this.shape(c, [[-17, -3.2], [6, -3.2], [6, 3.2], [-17, 3.2]], o.grip || "#2a2036", 3.4);
      if (this.mode === "ink") for (let i = -13; i < 5; i += 6) this.line(c, [[i, -2.4], [i + 3, 2.4]], o.wrap || "#d9c9a0", 1.5);
      this.shape(c, [[6, -7], [10, -7], [10, 7], [6, 7]], o.guard || "#f0c04a", 3);
    });
  }
  weapon(c, x, y, a) {
    const P = this.palette, k = this.kind;
    if (k === "oni") this.club(c, x, y, a);
    else if (k === "dragon") this.katana(c, x, y, a, 104, { wide: 1.35, glow: "#ffb52e", steel: "#fff0c2", spine: "#e8962a", guard: P.crest });
    else this.katana(c, x, y, a, 86, { guard: P.crest, edge: k === "ronin" && this.state === "attack" ? -1 : 1 });
  }
  /* the weapon flies off and stays in the ground */
  dropWeapon(c, r) {
    const e = clamp(this.t / 0.62, 0, 1), k = this.kind, club = k === "oni", len = club ? 0 : k === "dragon" ? 104 : 86;
    const ex = club ? 30 : 48, ey = club ? -11 : -len + 5, x = 14 + (ex - 14) * e, y = -80 + (ey + 80) * e * e - Math.sin(e * Math.PI) * 46;
    c.save(); c.rotate(-r.tilt); c.translate(-this.offset(r), -r.lift);
    this.weapon(c, x, y, (club ? 0.02 : 1.72) - (1 - e) * 7.2);
    c.restore();
  }
  holds() { return this.state !== "defeat"; }
  handOn(c, h, col, rad = 5.4) { this.ball(c, h[0], h[1], rad, col, 3.6); }

  /* ===== Player: horned-moon helmet, armour, long scarf ===== */
  drawSamurai(c, S) {
    const { r, P, spine } = S, a = [Math.cos(r.wa), Math.sin(r.wa)], one = this.state === "win" || !this.holds();
    const w1 = [r.wx + a[0] * 2, r.wy + a[1] * 2], w2 = one ? [r.ox || -20, r.oy || -70] : [r.wx - a[0] * 11, r.wy - a[1] * 11];
    this.ribbon(c, S, 1, 7, 12, tint(P.cloth, -0.3), null);
    this.ribbon(c, S, 0, 8, 15, P.cloth, tint(P.cloth, -0.34));
    const far = this.arm(c, S, -9, w2, 8.5, 6, tint(P.robe, -0.3), tint(P.helm, -0.1));
    this.hakama(c, S, r.bx, r.by, hexTint(P.robe, -0.28), -1);
    this.sheath(c, S, "#1d1730", P.crest);
    this.hakama(c, S, r.fx, r.fy, P.robe, 1);
    this.handOn(c, far.h, P.skin);
    this.at(c, r.hx, r.hy, r.torso, () => {
      // skirt plates
      for (const [x, k] of [[-13, -0.25], [12, 0.22], [0, 0]]) this.at(c, x, -5, -k, () => {
        this.shape(c, [[-8.5, 0], [8.5, 0], [11, 19], [-11, 19]], this.cel(-9, 0, 11, 0, tint(P.helm, -0.25), P.helm, 0.45));
        this.line(c, [[-9, 8], [9.5, 8]], P.cloth, 2); this.line(c, [[-10, 15], [10.5, 15]], P.crest, 2);
      });
      // breastplate
      this.shape(c, [[-13, -3], [-17, -30, -17, -44], [0, -51, 15, -43], [21, -24, 13, -3]], this.cel(-17, 0, 19, 0, tint(P.helm, -0.3), P.helm, 0.42));
      this.flat(c, [[14, -42], [19.5, -25, 12.5, -5], [9, -5], [15, -25, 10, -43]], tint(P.helm, 0.28));
      for (const y of [-13, -21, -29]) this.line(c, [[-14.5, y], [2, y + 4, 16, y]], P.crest, 1.8);
      this.shape(c, [[-14, -7], [14, -7], [14, 0], [-14, 0]], P.cloth, 3.4);
    });
    this.helmet(c, S);
    // scarf round the neck
    this.at(c, S.neck[0], S.neck[1], r.torso, () => this.shape(c, [[-12, -5], [0, 1, 12, -6], [14, 1, 10, 5], [-2, 10, -13, 4]], this.cel(0, -4, 0, 8, P.cloth, tint(P.cloth, -0.34), 0.5)));
    if (this.holds()) this.weapon(c, r.wx, r.wy, r.wa);
    const near = this.arm(c, S, 7, w1, 9.5, 6.4, P.robe, P.helm);
    this.handOn(c, near.h, P.skin);
    this.plate(c, near, P.helm, P.crest, P.cloth, 1);
  }
  /* shoulder plate that follows the upper arm */
  plate(c, arm, col, trim, lace, k) {
    this.at(c, arm.sh[0], arm.sh[1], (Math.atan2(arm.el[1] - arm.sh[1], arm.el[0] - arm.sh[0]) - Math.PI / 2) * 0.6, () => {
      c.scale(k, k);
      this.shape(c, [[-11, -9], [0, -14, 11, -8], [15, 8, 13, 17], [0, 21, -13, 17], [-15, 6, -11, -9]], this.cel(-13, 0, 14, 0, tint(col, -0.3), col, 0.42));
      this.line(c, [[-12, -1], [0, 3, 12.5, -1]], lace, 2.2); this.line(c, [[-13, 6], [0, 10, 13.5, 6]], lace, 2.2); this.line(c, [[-12.5, 14], [0, 18, 12.5, 14]], trim, 2.4);
    });
  }
  sheath(c, S, col, trim) {
    const r = S.r;
    this.at(c, r.hx + 6, r.hy - 6, Math.PI - 0.34 + r.torso * 0.6, () => {
      this.shape(c, [[-6, -3.6], [40, -2, 74, -9], [75, -2], [40, 6, -6, 4]], col, 3.6);
      this.line(c, [[4, -3], [4, 4]], trim, 3); this.line(c, [[68, -7], [69, -2]], trim, 3);
    });
  }
  helmet(c, S) {
    const { P, r } = S;
    this.at(c, S.head[0], S.head[1], r.torso * 0.45 + r.head, () => {
      this.shape(c, [[-7, -4], [11, -4], [12.5, 2], [9, 11], [0, 14, -7, 8]], this.cel(-8, 0, 13, 0, tint(P.skin, -0.45), P.skin, 0.5));
      this.flat(c, [[0, 4], [12.6, 3], [9, 11], [1, 13, -5, 8]], "#2b1f3c");                                   // half mask
      this.flat(c, [[3, -1], [11, -2.4], [11, 0.8], [5, 1.4]], "#fff"); this.flat(c, [[7, -2], [10, -2.4], [10, 1], [7.4, 1.2]], INK);
      // neck guard, dome, brim
      this.shape(c, [[2, -8], [-14, -8], [-20, 2, -25, 9], [-14, 13, -5, 8], [-3, 0, 2, -8]], this.cel(0, -8, 0, 12, P.helm, tint(P.helm, -0.4), 0.5));
      this.line(c, [[-16, -2], [-9, 1, -3, -1]], P.cloth, 2); this.line(c, [[-20, 5], [-12, 8, -5, 4]], P.crest, 2);
      this.shape(c, [[-15, -6], [-16, -23, 0, -23], [14, -22, 14, -7], [0, -3, -15, -6]], this.cel(-8, -22, 4, -2, P.helm, tint(P.helm, -0.35), 0.62, tint(P.helm, 0.4)));
      this.shape(c, [[-2, -8], [14, -11, 20, -4], [12, -3, -2, -4]], P.crest, 3.2);
      // crescent
      this.shape(c, [[5, -16], [-8, -27, -4, -44], [2, -27, 11, -23], [21, -25, 27, -39], [28, -20, 13, -13]], this.cel(0, -44, 0, -13, "#ffe08a", P.crest, 0.6), 3.6);
    });
  }

  /* ===== Rōnin: straw hat, torn cape, the sword still in its sheath ===== */
  drawRonin(c, S) {
    const { r, P } = S, robe = hexTint(P.robe, 0.13), dark = hexTint(robe, -0.34), drawn = r.out && this.holds();
    this.ribbon(c, S, 0, 26, 50, hexTint(P.robe, -0.12), tint(P.robe, -0.55), true);
    const far = this.arm(c, S, -9, [r.ox, r.oy], 8.5, 6, dark, tint(P.skin, -0.3));
    this.hakama(c, S, r.bx, r.by, hexTint("#4a4f66", -0.3), -1);
    this.hakama(c, S, r.fx, r.fy, "#4a4f66", 1);
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-13, 6], [-18, -30, -17, -44], [0, -52, 15, -43], [20, -24, 13, 8], [0, 12, -13, 6]], this.cel(-17, 0, 19, 0, dark, robe, 0.45));
      this.flat(c, [[13, -45], [2, -24], [-3, -7], [3, -7], [9, -24, 17, -38]], P.trim);
      this.flat(c, [[14, -44], [9, -28], [16, -35]], P.skin);
      this.shape(c, [[-14, -9], [14, -9], [14, 0], [-14, 0]], "#b5472f", 3.4);
    });
    if (this.holds()) this.sheath(c, S, "#3a1620", P.crest);
    if (!drawn && this.holds()) this.at(c, r.wx, r.wy, r.wa + Math.PI, () => {     // only the grip shows
      this.shape(c, [[-13, -3.2], [13, -3.2], [13, 3.2], [-13, 3.2]], "#e9dcb8", 3.4);
      if (this.mode === "ink") for (let i = -9; i < 11; i += 5) this.line(c, [[i, -2.6], [i + 3, 2.6]], "#3a1620", 1.8);
      this.shape(c, [[-15, -6], [-11, -6], [-11, 6], [-15, 6]], P.crest, 3);
    });
    this.handOn(c, far.h, tint(P.skin, -0.2));
    // head under the hat
    this.at(c, S.head[0], S.head[1], r.torso * 0.4 + r.head, () => {
      this.shape(c, [[-7, -6], [10, -6], [12, 3], [9, 11], [0, 15, -7, 8]], this.cel(0, -6, 0, 12, tint(P.skin, -0.5), P.skin, 0.62));
      this.flat(c, [[-6, 7], [2, 10, 11, 5], [9, 11], [0, 15, -6, 8]], "#4b3a45");
      this.shape(c, [[-33, 5], [-20, -10, 0, -27], [6, -29, 9, -25], [24, -10, 34, 3], [0, 12, -33, 5]], this.cel(-26, -10, 26, 4, tint("#d9b066", -0.35), "#e0ba70", 0.42), 4);
      for (const x of [-22, -11, 0, 12, 23]) this.line(c, [[3, -25], [x * 0.7, -8, x * 1.12, 5 - Math.abs(x) * 0.02]], "#8a6230", 1.4);
      this.line(c, [[-29, 3], [0, 9, 30, 1]], "#8a6230", 1.8);
    });
    if (drawn) this.weapon(c, r.wx, r.wy, r.wa);
    const near = this.arm(c, S, 7, [r.wx, r.wy], 10.5, 6.4, robe, P.skin);
    this.handOn(c, near.h, P.skin);
  }

  /* ===== Oni ===== */
  drawOni(c, S) {
    const { r, P, B } = S, dim = hexTint(P.skin, -0.32), gold = P.trim;
    const leg = (fx, fy, col, side) => {
      const hip = [r.hx + side * 9, r.hy], kn = joint(hip[0], hip[1], fx, fy - 8, B.leg[0], B.leg[1], -1);
      this.limb(c, kn, [fx, fy - 8], 11, 8, col, 1.25); this.limb(c, hip, kn, 16, 12, col);
      this.shape(c, [[fx - 10, fy - 9], [fx - 11, fy], [fx + 16, fy], [fx + 16, fy - 8, fx + 6, fy - 12]], col);
      for (const x of [6, 11, 16]) this.flat(c, [[fx + x - 2, fy - 4], [fx + x + 3, fy + 0.5], [fx + x - 3, fy + 0.5]], "#f3e6c8");
      this.shape(c, [[fx - 9.5, fy - 17], [fx + 9.5, fy - 17], [fx + 9, fy - 11], [fx - 9.5, fy - 11]], gold, 3.2);
    };
    const fist = (h, col) => { this.ball(c, h[0], h[1], 10, col); };
    const far = this.arm(c, S, -14, [r.ox, r.oy], 14, 10.5, dim, dim);
    fist(far.h, dim);
    leg(r.bx, r.by, dim, -1); leg(r.fx, r.fy, P.skin, 1);
    this.ribbon(c, S, 0, 30, 9, "#2a1830", "#170c1e", true);
    this.at(c, r.hx, r.hy, r.torso, () => {
      // tiger skin
      this.shape(c, [[-20, -8], [20, -8], [25, 14], [14, 11], [9, 25], [0, 13], [-9, 23], [-14, 11], [-24, 14]], this.cel(-22, 0, 24, 0, tint(gold, -0.35), gold, 0.4));
      for (const x of [-15, -6, 4, 14]) this.flat(c, [[x - 2.4, -5], [x + 3, -5], [x + 1 + x * 0.12, 9]], INK);
      // trunk
      this.shape(c, [[-20, -4], [-33, -28, -27, -54], [-10, -68, 14, -60], [36, -48, 25, -22], [23, -8, 20, -4], [0, 2, -20, -4]], this.cel(-28, -20, 30, -34, dim, P.skin, 0.42));
      this.flat(c, [[27, -51], [32, -40, 24, -22], [21, -8, 18, -5], [13, -5], [22, -30, 19, -55]], tint(P.skin, 0.25));
      const cut = tint(P.skin, -0.55);
      this.line(c, [[-4, -36], [8, -27, 24, -35]], cut, 2.6); this.line(c, [[8, -31], [10, -10]], cut, 2.2);
      this.line(c, [[0, -23], [10, -20, 20, -23]], cut, 2); this.line(c, [[1, -14], [10, -11, 19, -14]], cut, 2);
      // rope belt with paper strips
      this.shape(c, [[-21, -10], [0, -3, 21, -10], [22, -2], [0, 5, -22, -2]], "#e9dcb8", 3.6);
      for (let x = -15; x < 18; x += 8) this.line(c, [[x, -6], [x + 4, 0]], "#9c8659", 1.8);
      for (const x of [-8, 9]) this.shape(c, [[x - 3, 2], [x + 4, 2], [x + 1, 9], [x + 6, 9], [x + 2, 19], [x - 2, 11], [x - 5, 11]], "#fffaf0", 2.6);
    });
    if (this.holds()) this.weapon(c, r.wx, r.wy, r.wa);
    const near = this.arm(c, S, 15, [r.wx, r.wy], 16.5, 12, P.skin, P.skin);
    fist(near.h, P.skin);
    this.limb(c, [near.h[0] + (near.el[0] - near.h[0]) * 0.32, near.h[1] + (near.el[1] - near.h[1]) * 0.32], [near.h[0] + (near.el[0] - near.h[0]) * 0.5, near.h[1] + (near.el[1] - near.h[1]) * 0.5], 11, 11.6, gold, 1);
    this.at(c, S.head[0] + 17, S.head[1] - 1, r.torso * 0.3 + r.head, () => {
      const hair = "#2a1830";
      this.shape(c, [[-18, 8], [-29, 2], [-21, -4], [-28, -15], [-15, -14], [-14, -27], [-4, -19], [5, -28], [9, -17], [16, -12], [0, 0]], hair);
      const horn = (x, k) => this.shape(c, [[x - 5, -15], [x - 11 * k, -30, x + 1 * k, -46], [x + 5 * k + 2, -30, x + 6, -16]], this.cel(0, -46, 0, -14, "#fff6dc", "#d8a24a", 0.55), 3.6);
      horn(-5, 1); 
      this.shape(c, [[-14, -10], [2, -22, 17, -11], [21, -4], [19, 8], [12, 17, 0, 16], [-11, 13, -14, -10]], this.cel(-14, 0, 20, -4, dim, P.skin, 0.4));
      this.shape(c, [[-14, -5], [-25, -9], [-15, 5]], dim, 3.2);
      horn(9, -0.7);
      this.flat(c, [[-3, -9], [6, -3], [5, 1], [-3, -3]], INK); this.flat(c, [[20, -9], [10, -3], [11, 1], [20, -4]], INK);   // brows
      this.flat(c, [[-2, -2], [6, 1.5], [0, 3]], "#ffe14d"); this.flat(c, [[19, -2.5], [11, 1.5], [17, 2.6]], "#ffe14d");
      this.flat(c, [[-3, 7], [8, 4, 19, 6], [17, 13, 8, 13.5], [0, 13, -3, 7]], "#3a0d16");
      this.flat(c, [[-1, 12.5], [1, 3], [4, 12]], "#fff6dc"); this.flat(c, [[13, 12], [15.6, 3], [17.6, 11]], "#fff6dc");
      this.flat(c, [[5, 6], [12, 6], [10, 8.4], [7, 8.4]], "#fff6dc");
    });
  }
  club(c, x, y, a) {
    this.at(c, x, y, a, () => {
      this.shape(c, [[-20, -4], [14, -5], [14, 5], [-20, 4]], "#7a4a2a", 3.6);
      this.shape(c, [[-25, -6], [-19, -6], [-19, 6], [-25, 6]], this.palette.trim, 3.2);
      this.shape(c, [[13, -8], [60, -14, 88, -16], [98, 0, 88, 16], [60, 14, 13, 8]], this.cel(0, -14, 0, 14, "#5b5f7d", "#2c2b44", 0.42, "#9aa0c4"));
      for (const bx of [20, 82]) this.line(c, [[bx, -8 - bx * 0.08], [bx, 8 + bx * 0.08]], this.palette.trim, 4);
      if (this.mode === "ink") for (let i = 0; i < 4; i++) for (const k of [-1, 0, 1]) { c.beginPath(); c.arc(30 + i * 13 + (k ? 0 : 6), k * (7 + i), 2.7, 0, Math.PI * 2); c.fillStyle = this.palette.crest; c.fill(); }
    });
  }

  /* ===== Dragon Lord: black and gold armour, great horns, cape ===== */
  drawDragon(c, S) {
    const { r, P } = S, gold = "#f0b23c", plate = "#3d2f60", deep = "#251a40";
    this.ribbon(c, S, 0, 30, 66, "#8c1d3a", "#4c0f2c", true);
    const far = this.arm(c, S, -12, [r.ox, r.oy], 10, 7.5, deep, deep);
    this.handOn(c, far.h, gold, 6);
    this.plate(c, far, deep, tint(gold, -0.3), tint(gold, -0.45), 1.05);
    this.hakama(c, S, r.bx, r.by, deep, -1); this.hakama(c, S, r.fx, r.fy, plate, 1);
    this.at(c, r.hx, r.hy, r.torso, () => {
      for (const [x, k] of [[-17, -0.34], [16, 0.32], [0, 0]]) this.at(c, x, -6, -k, () => {
        this.shape(c, [[-10, 0], [10, 0], [14, 25], [0, 30, -14, 25]], this.cel(-12, 0, 13, 0, deep, plate, 0.42));
        for (const y of [7, 14, 21]) this.line(c, [[-10.5 - y * 0.1, y], [0, y + 4, 10.5 + y * 0.1, y]], gold, 2);
      });
      this.shape(c, [[-15, -3], [-22, -32, -20, -46], [0, -55, 18, -45], [26, -24, 15, -3]], this.cel(-20, 0, 23, 0, deep, plate, 0.42));
      this.flat(c, [[17, -44], [24, -25, 14, -5], [10, -5], [18, -25, 12, -46]], tint(plate, 0.3));
      this.shape(c, [[2, -46], [12, -31], [3, -13], [-7, -30]], this.cel(-7, 0, 12, 0, "#b5701e", gold, 0.45), 3);
      this.flat(c, [[2, -37], [7, -30], [3, -22], [-2, -30]], "#c4203c");
      this.shape(c, [[-17, -8], [17, -8], [17, 0], [-17, 0]], gold, 3.4);
    });
    this.at(c, S.head[0], S.head[1], r.torso * 0.4 + r.head, () => {
      const horn = (pts) => this.shape(c, pts, this.cel(0, -58, 0, -10, "#ffe394", gold, 0.5), 3.8);
      horn([[-10, -14], [-30, -20, -36, -50], [-22, -34, -2, -22]]);
      this.shape(c, [[2, -8], [-15, -9], [-22, 3, -30, 12], [-16, 17, -6, 10], [-3, 0, 2, -8]], this.cel(0, -8, 0, 14, plate, deep, 0.5));
      this.line(c, [[-17, -2], [-9, 2, -3, 0]], gold, 2); this.line(c, [[-23, 7], [-13, 11, -5, 6]], gold, 2.2);
      this.shape(c, [[-8, -6], [13, -6], [15, 2], [11, 14], [3, 19, -7, 10]], INK);
      this.shape(c, [[-4, 3], [4, 6, 15, 2], [17, 6], [11, 14], [3, 19, -6, 10]], this.cel(-6, 0, 16, 0, "#b5701e", gold, 0.42), 3);
      this.flat(c, [[4, 10], [6.4, 15], [8, 9.6]], "#fff6dc"); this.flat(c, [[10.6, 9.4], [12, 13.6], [13.6, 8.6]], "#fff6dc");
      this.line(c, [[2, 9.6], [14, 8]], INK, 1.8);
      this.flat(c, [[-1, -4], [6, -0.8], [0, 1.4]], "#ff5a3c"); this.flat(c, [[14, -4.4], [8.6, -0.8], [13.6, 0.8]], "#ff5a3c");
      this.flat(c, [[0.6, -2.8], [5, -0.8], [1.4, 0.3]], "#fff0c2"); this.flat(c, [[13, -3], [9.6, -0.9], [12.8, 0]], "#fff0c2");
      this.shape(c, [[-16, -7], [-17, -26, 0, -26], [16, -25, 16, -8], [0, -3, -16, -7]], this.cel(-9, -24, 5, -2, plate, deep, 0.62, tint(plate, 0.45)));
      this.shape(c, [[-4, -9], [14, -13, 21, -5], [12, -3, -4, -4]], gold, 3.2);
      horn([[4, -17], [30, -20, 42, -56], [42, -24, 14, -10]]);
      horn([[-1, -17], [0, -30, 9, -40], [10, -26, 10, -15]]);
    });
    if (this.holds()) this.weapon(c, r.wx, r.wy, r.wa);
    const near = this.arm(c, S, 9, [r.wx, r.wy], 11, 8, plate, plate);
    this.handOn(c, near.h, gold, 6.4);
    this.plate(c, near, plate, gold, gold, 1.28);
  }
}

/* ---------------- Enemies ---------------- */
/* alike: how many of the two wrong answers belong to kanji that share a component with the asked one */
const ENEMIES = [
  {
    name: "鬼", sub: "ONI · THE OGRE", stamp: "第一の敵",
    hits: 3, dmg: 18, timer: 9.0, levels: ["n5"], alike: 0, size: 0.98, body: "oni",
    // skin = ogre red, trim = tiger-hide loincloth, crest = club studs
    palette: { robe: "#5a3a1a", trim: "#d6a838", skin: "#c0392b", helm: "#160d08", crest: "#d9b25a" },
    intro: "A red-skinned ogre blocks the mountain pass, swinging a studded iron club. Its kanji are simple — but it does not forgive hesitation.",
  },
  {
    name: "牢人", sub: "RŌNIN · THE WANDERER", stamp: "第二の敵",
    hits: 4, dmg: 24, timer: 7.5, levels: ["n5", "n4"], alike: 1, size: 1.06, body: "samurai", headgear: "amigasa",
    palette: { robe: "#27406b", trim: "#cdbb93", skin: "#e8c39a", helm: "#16233f", crest: "#cfd6e0" },
    intro: "A masterless swordsman bars the bridge, face hidden beneath a tattered straw hat. Quicker, sharper — his strikes mix the familiar with the new.",
  },
  {
    name: "龍王", sub: "RYŪ-Ō · THE DRAGON LORD", stamp: "最後の敵",
    hits: 5, dmg: 32, timer: 6.0, levels: ["n4"], alike: 2, size: 1.2, body: "dragon",
    palette: { robe: "#241a33", trim: "#d9b25a", skin: "#cf9a6a", helm: "#0d0a16", crest: "#e0a93a" },
    intro: "At the summit waits the Dragon Lord, clad in black-and-gold armour beneath a dragon-horned helm. Only the hardest kanji fall from his glowing blade. Strike true, or fall.",
  },
];


/* ---------------- Game state ---------------- */
const BEST_KEY = "kanjiDuelBest", MUTE_KEY = "kanjiDuelMuted";
const G = {
  scene: "title",        // title | intro | duel | resolving | lesson | gameover | victory
  run: 0,                // counts the runs; delayed steps of an earlier run do nothing
  playerMaxHp: 100,
  playerHp: 100,
  enemyIndex: 0,
  enemy: null,
  enemyHits: 0,
  enemyMaxHits: 0,
  streak: 0,
  best: parseInt(Store.get(BEST_KEY) || "0", 10) || 0,
  asked: 0, right: 0,
  missed: new Map(),     // kanji missed in this run, in order
  before: { met: 0, known: 0 },   // to show what the run added
  // round
  current: null,
  answered: false,
  readyAt: 0,            // taps before this moment belong to the previous screen
  timeLeft: 0,
  timeMax: 0,
  timerActive: false,
  reviewLeft: 0,         // seconds until the duel goes on by itself; 0 = it waits for the player
  reviewMax: 0,
};

const TAP_GUARD = 400;   // ms a new screen ignores taps, so a double tap does not press two buttons
/* ms. right, study: how long the answer stays after a hit and the lesson after a miss, unless paused */
const PACE = { impact: 230, right: 3000, lesson: 1100, study: 8000, fall: 1400, bow: 700 };

const player = new Fighter("L");
let enemy = new Fighter("R");
let enemySize = 1;

/* ---------------- DOM refs ---------------- */
const byId = (id) => document.getElementById(id);
const D = {
  app: byId("app"), title: byId("titleScreen"), titleStats: byId("titleStats"), startBtn: byId("startBtn"),
  msg: byId("msgScreen"), msgStamp: byId("msgStamp"), msgTitle: byId("msgTitle"), msgSub: byId("msgSub"),
  msgBody: byId("msgBody"), msgBtn: byId("msgBtn"),
  quiz: byId("quiz"), kanjiChar: byId("kanjiChar"), reading: byId("reading"), answers: byId("answers"),
  lessonKanji: byId("lessonKanji"), lessonMeaning: byId("lessonMeaning"), lessonReadings: byId("lessonReadings"),
  lessonWords: byId("lessonWords"), lessonPicked: byId("lessonPicked"), lessonBtn: byId("lessonBtn"),
  pauseBtn: byId("pauseBtn"), pauseFuse: byId("pauseFuse"), holdBtn: byId("holdBtn"), holdFuse: byId("holdFuse"), holdText: byId("holdText"),
  playerHp: byId("playerHp"), enemyHp: byId("enemyHp"), enemyLabel: byId("enemyLabel"),
  timerSpark: byId("timerSpark"), kanjiCopy: byId("kanjiCopy"),
  roundBanner: byId("roundBanner"), hud: byId("hud"), playerTag: byId("playerTag"), enemyTag: byId("enemyTag"),
  playerTrail: byId("playerTrail"), enemyTrail: byId("enemyTrail"), playerShard: byId("playerShard"), enemyShard: byId("enemyShard"),
  enemyCuts: byId("enemyCuts"), streak: byId("streak"), streakNum: byId("streakNum"), flash: byId("flash"), timerArc: byId("timerArc"),
  muteBtn: byId("muteBtn"), status: byId("status"),
};
const RING_C = 2 * Math.PI * 46;
D.timerArc.style.strokeDasharray = RING_C;

/* ---------------- DOM helpers ---------------- */
function node(tag, cls, text, lang) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  if (lang) e.lang = lang;
  return e;
}
function fill(parent, ...children) { parent.innerHTML = ""; children.forEach((c) => parent.appendChild(c)); }
const ja = (text, cls) => node("span", cls, text, "ja");
const en = (text, cls) => node("span", cls, text);

/* た.べる -> た with a fainter べる; kun readings first, then the on readings in katakana */
function readingNodes(kanji) {
  const out = [];
  [...kanji.kun, ...kanji.on].forEach((r, i) => {
    if (i) out.push(ja("・", "sep"));
    const [stem, okurigana] = r.split(".");
    const whole = ja(stem, "one");
    if (okurigana) whole.appendChild(ja(okurigana, "oku"));
    out.push(whole);
  });
  return out;
}
const readingText = (kanji) => [...kanji.kun, ...kanji.on].map((r) => r.replace(".", "")).join("・");

function wordNode(w) {
  const li = node("li");
  fill(li, ja(w[0], "word"), ja(w[1], "kana"), en(w[2]));
  return li;
}
function setButton(btn, jaText, enText) { fill(btn, ja(jaText), en(" · " + enText)); }
/* read out by screen readers, never shown */
function say(text) { D.status.textContent = text; }

/* side "L" or "R": the word stands above the fighter who was hit */
function showFlash(text, side, color) {
  D.flash.textContent = text;
  D.flash.style.color = color;
  D.flash.style.left = (side === "L" ? LEFT : RIGHT) * 100 + "%";
  D.flash.classList.remove("show");
  void D.flash.offsetWidth;
  D.flash.classList.add("show");
}
/* ---- HUD ---- */
/* starts a CSS animation again */
function replay(e, cls) { e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); }

const barAt = { player: 1, enemy: 1 };     // what each bar shows, 0 to 1
/* The bar drops at once, the lost piece falls off, the pale trail follows. */
function setBar(who, side, share) {
  const was = barAt[who], shard = D[who + "Shard"];
  D[who + "Hp"].style.width = share * 100 + "%";
  D[who + "Trail"].style.transform = `scaleX(${Math.max(0, share - 0.004)})`;
  if (share < was) {
    shard.style[side] = share * 100 + "%";
    shard.style.width = (was - share) * 100 + "%";
    replay(shard, "cut");
    replay(D[who + "Tag"], "struck");
  }
  barAt[who] = share;
}
let streakShown = 0;
function showStreak(n) {
  if (n === streakShown) return;
  const seen = streakShown > 1;
  streakShown = n;
  D.streak.classList.toggle("on", n > 1);
  if (n > 1) {
    D.streakNum.textContent = String(n);
    D.streak.classList.remove("lost");
    D.streak.classList.toggle("hot", n >= 5 && n < 9);
    D.streak.classList.toggle("blaze", n >= 9);
    replay(D.streak, "bump");
  } else if (seen) replay(D.streak, "lost");
}
function updateHpBars() {
  setBar("player", "left", clamp(G.playerHp / G.playerMaxHp, 0, 1));
  setBar("enemy", "right", clamp(G.enemyHits / G.enemyMaxHits, 0, 1));
  D.playerTag.classList.toggle("low", G.playerHp <= 32);     // one more blow of the Dragon Lord
  D.playerTag.classList.toggle("out", G.playerHp <= 0);
  D.enemyTag.classList.toggle("out", G.enemyHits <= 0);
  showStreak(G.streak);
}
/* crest, colours, name and one segment for each hit the enemy takes */
function showEnemyHud(i) {
  const cfg = ENEMIES[i];
  D.hud.setAttribute("data-foe", String(i));
  fill(D.enemyLabel, ja(cfg.name), en(cfg.sub.split(" · ")[0]));
  fill(D.enemyCuts, ...Array.from({ length: cfg.hits }, () => node("i")));
  const pips = node("div", "pips");
  fill(pips, ...ENEMIES.map((_, n) => node("i", n < i ? "won" : n === i ? "now" : "")));
  fill(D.roundBanner, node("div", "", ["其ノ一", "其ノ二", "其ノ三"][i]), pips);
}
function updateTitleStats() {
  D.titleStats.textContent = Progress.count
    ? `Kanji met: ${Progress.met()} of ${KANJI.length} · known: ${Progress.known()} · best streak: ${G.best}` : "";
}

/* ---------------- Flow ---------------- */
function later(ms, step) {
  const run = G.run;
  setTimeout(() => { if (run === G.run) step(); }, ms);
}
function enter(scene) { G.scene = scene; G.readyAt = performance.now() + TAP_GUARD; }
const ready = () => performance.now() >= G.readyAt;

function startGame() {
  Audio0.init();
  Audio0.music.start();
  G.run++;
  G.timerActive = false;
  G.reviewLeft = 0;
  G.playerHp = G.playerMaxHp;
  G.streak = 0;
  G.asked = 0; G.right = 0;
  G.missed = new Map();
  G.before = { met: Progress.met(), known: Progress.known() };
  Picker.startRun();
  player.trigger("idle");
  D.title.classList.add("hidden");
  beginEnemy(0);
}

function setEnemy(i) {
  const cfg = ENEMIES[i];
  enemy = new Fighter("R");
  enemy.palette = cfg.palette;
  enemy.body = cfg.body || "samurai";
  enemy.headgear = cfg.headgear || "kabuto";
  enemySize = cfg.size || 1;
}

function showMessage({ kind, stamp, title, sub, button, body }) {
  // start from the hidden state without a transition: one message may follow another
  D.msg.classList.add("hidden", "swap");
  D.msg.setAttribute("data-kind", kind);
  D.msg.setAttribute("data-foe", String(G.enemyIndex));
  D.msg.classList.toggle("end", kind !== "intro");
  D.msgTitle.setAttribute("data-len", String(title.length));
  void D.msg.offsetWidth;
  D.msg.classList.remove("swap");
  D.msgStamp.textContent = stamp;
  D.msgTitle.textContent = title;
  D.msgSub.textContent = sub;
  fill(D.msgBody, ...body);
  D.msgBody.scrollTop = 0;
  setButton(D.msgBtn, ...button);
  D.msg.classList.remove("hidden");
  D.msgBtn.focus({ preventScroll: true });
}

function beginEnemy(i) {
  G.enemyIndex = i;
  const cfg = ENEMIES[i];
  G.enemy = cfg;
  G.enemyMaxHits = cfg.hits;
  G.enemyHits = cfg.hits;
  setEnemy(i);
  Audio0.music.setIntensity(i);     // music escalates with each foe
  showEnemyHud(i);
  updateHpBars();
  enter("intro");
  showMessage({ kind: "intro", stamp: cfg.stamp, title: cfg.name, sub: cfg.sub, button: ["参", "FACE HIM"], body: [node("p", "", cfg.intro)] });
  Audio0.gong();
}

function startRound() {
  enter("duel");
  G.answered = false;
  D.msg.classList.add("hidden");
  const cfg = G.enemy;
  const target = Picker.pick(cfg.levels);
  G.current = target;
  D.kanjiChar.textContent = D.kanjiCopy.textContent = target.k;
  D.reading.innerHTML = "";
  const options = buildAnswers(target, cfg.levels, cfg.alike);
  fill(D.answers, ...options.map((option, i) => {
    const b = node("button", "answer");
    b.type = "button";
    b.kanji = option;
    b.setAttribute("data-m", option.m);
    fill(b, node("span", "key", String(i + 1)), en(option.m, "meaning"));
    b.appendChild(node("span", "mark"));
    b.addEventListener("click", () => onAnswer(option));
    return b;
  }));
  D.quiz.classList.remove("hidden", "teaching", "done", "won", "hurry", "thrown");
  void D.quiz.offsetWidth;            // restarts the throw
  D.quiz.classList.add("thrown");
  say(`${target.k}: ${options.map((o, i) => `${i + 1} ${o.m}`).join(", ")}`);
  // timer
  G.timeMax = cfg.timer;
  G.timeLeft = cfg.timer;
  G.timerActive = true;
  player.trigger("idle");
  enemy.trigger("idle");
}

/* picked: the kanji whose meaning was chosen, or null when time ran out */
function onAnswer(picked) {
  if (G.scene !== "duel" || G.answered || (picked && !ready())) return;
  const target = G.current;
  const correct = picked === target;
  G.answered = true;
  G.timerActive = false;
  enter("resolving");
  D.quiz.classList.add("done");        // the talisman rises, the way is clear for the blow
  if (picked) Audio0.select();
  [...D.answers.children].forEach((b) => {
    b.disabled = true;
    b.classList.add("locked");
    if (b.kanji === picked) b.classList.add("picked");
    if (b.kanji === target) b.classList.add("correct");
    else if (b.kanji === picked) b.classList.add("wrong");
  });
  G.asked++;
  Progress.record(target.k, correct);
  if (correct) resolveCorrect(target);
  else resolveWrong(target, picked);
}
function timeout() { onAnswer(null); }

function resolveCorrect(target) {
  G.right++;
  G.streak++;
  if (G.streak > G.best) { G.best = G.streak; Store.set(BEST_KEY, String(G.best)); }
  Audio0.correct();
  D.quiz.classList.add("won");
  const w = target.w.find((w) => w[0] !== target.k) || target.w[0];   // 今週 says more than 今
  const example = en("", "example");
  fill(example, ja(`${w[0]} ${w[1]}`), en(` ${w[2]}`));
  fill(D.reading, ...readingNodes(target), en(target.m, "gloss"), example);
  say(`Correct. ${target.k}, ${readingText(target)}, ${target.m}`);
  player.trigger("attack");
  // impact mid-swing
  later(PACE.impact, () => {
    enemy.trigger("hit");
    Audio0.slash(); Audio0.hit();
    shake = 10;
    G.enemyHits = Math.max(0, G.enemyHits - 1);
    updateHpBars();
    showFlash(G.enemyHits <= 0 ? "撃破！" : "命中！", "R", "#8ff0b4");
  });
  startReview(PACE.right);
}

function resolveWrong(target, picked) {
  G.streak = 0;
  G.missed.set(target.k, target);
  Audio0.wrong();
  enemy.trigger("attack");
  later(PACE.impact, () => {
    player.trigger("hit");
    Audio0.slash(); Audio0.hit();
    shake = 12;
    G.playerHp = Math.max(0, G.playerHp - G.enemy.dmg);
    updateHpBars();
    showFlash(picked ? "被弾！" : "時間切れ", "L", "#ff9a8f");
  });
  later(PACE.lesson, () => {
    showLesson(target, picked);
    if (picked) { startReview(PACE.study); showHold(); }     // time ran out: nobody may be there, so it waits
  });
}

/* ---- review: the answer stays for a moment, then the duel goes on; Pause keeps it ---- */
function startReview(ms) { G.reviewLeft = G.reviewMax = ms / 1000; }
function pauseReview() {
  if (!G.reviewLeft || !ready()) return;
  G.reviewLeft = 0;
  if (G.scene === "resolving") showLesson(G.current, G.current);
  else { enter("lesson"); showHold(); D.lessonBtn.focus({ preventScroll: true }); }
  say("Paused.");
}
/* the Pause button in the lesson: burning down, or pressed */
function showHold() {
  const running = G.reviewLeft > 0;
  D.holdBtn.disabled = !running;
  D.holdText.textContent = running ? "PAUSE" : "PAUSED";
  D.quiz.classList.toggle("running", running);
}
/* on to the next kanji, or to the end of this fight */
function goOn() {
  G.reviewLeft = 0;
  enter("resolving");
  D.quiz.classList.add("hidden");
  if (G.playerHp <= 0) gameOver();
  else if (G.enemyHits <= 0) enemyDefeated();
  else startRound();
}

/* The kanji with its readings and words: after a miss, and when the player pauses. */
function showLesson(target, picked) {
  enter("lesson");
  D.lessonKanji.textContent = target.k;
  D.lessonMeaning.textContent = target.m;
  fill(D.lessonReadings, ...readingNodes(target));
  fill(D.lessonWords, ...target.w.map(wordNode));
  D.lessonPicked.classList.toggle("good", picked === target);
  if (picked === target) fill(D.lessonPicked, en("You were right."));
  else if (picked) fill(D.lessonPicked, en("You chose "), node("b", "", picked.m), en(" — that is "), ja(picked.k, "pickedKanji"));
  else fill(D.lessonPicked, en("Time ran out."));
  D.quiz.classList.add("teaching");
  showHold();
  say(`${picked === target ? "Right" : picked ? "Wrong" : "Time ran out"}. ${target.k}, ${readingText(target)}, means ${target.m}.`);
  D.lessonBtn.focus({ preventScroll: true });
}
function endLesson() {
  if (G.scene === "lesson" && ready()) goOn();
}

function enemyDefeated() {
  enemy.trigger("defeat");
  Audio0.win();
  const next = G.enemyIndex + 1;
  later(PACE.fall, () => {
    if (next >= ENEMIES.length) { victory(); return; }
    // small heal reward between fights
    G.playerHp = clamp(G.playerHp + 20, 0, G.playerMaxHp);
    updateHpBars();
    player.trigger("win");
    later(PACE.bow, () => beginEnemy(next));
  });
}

/* The end of a run: what it brought, and every kanji missed in it. */
function runSummary(...lines) {
  const plus = (n) => (n > 0 ? ` (+${n})` : "");
  const stat = (label, n, of = "") => { const p = node("p", "stat"), v = node("span"); fill(v, en(n, "n"), en(of, "of")); fill(p, node("b", "", label + " "), v); return p; };
  const stats = node("div", "stats");
  fill(stats,
    stat("This run:", String(G.right), ` of ${G.asked} right`),
    stat("Best streak:", String(G.best)),
    stat("Kanji met:", String(Progress.met()), ` of ${KANJI.length}${plus(Progress.met() - G.before.met)}`),
    stat("Known — right twice in a row:", String(Progress.known()), plus(Progress.known() - G.before.known)));
  const body = [...lines, stats];
  if (G.missed.size) {
    body.push(node("p", "missedHead", "To study — these will come back:"));
    const list = node("ul", "missed");
    fill(list, ...[...G.missed.values()].map((x) => {
      const li = node("li"), text = node("span", "missedText"), r = node("span", "missedReading");
      fill(r, ...readingNodes(x));
      fill(text, r, en(x.m));
      fill(li, ja(x.k, "missedKanji"), text);
      return li;
    }));
    body.push(list);
  }
  return body;
}

function victory() {
  enter("victory");
  player.trigger("win");
  Audio0.win();
  showMessage({ kind: "victory", stamp: "勝利", title: "天下無双", sub: "VICTORY · UNRIVALLED", button: ["再", "DUEL AGAIN"],
    body: runSummary(node("p", "", `All three warriors have fallen. The pass is yours, samurai — with ${G.playerHp} vigor left.`)) });
}

function gameOver() {
  enter("gameover");
  player.trigger("defeat");
  Audio0.lose();
  const p = node("p");
  fill(p, en("You fell to "), ja(G.enemy.name, "foe"), en(". Rest, study your kanji, and return."));
  showMessage({ kind: "defeat", stamp: "敗北", title: "無念", sub: "DEFEAT", button: ["再挑戦", "TRY AGAIN"], body: runSummary(p) });
}

/* ---------------- Controls ---------------- */
function onStart() { if (G.scene === "title") startGame(); }
function onMessageButton() {
  if (!ready()) return;
  if (G.scene === "intro") startRound();
  else if (G.scene === "gameover" || G.scene === "victory") startGame();
}
D.startBtn.addEventListener("click", onStart);
D.msgBtn.addEventListener("click", onMessageButton);
D.pauseBtn.addEventListener("click", pauseReview);
D.holdBtn.addEventListener("click", pauseReview);
// a paused lesson ends with a tap anywhere; while the fuse burns only with Continue, as a tap may have meant Pause
D.app.addEventListener("click", (e) => {
  const on = (id) => !!(e.target && e.target.closest && e.target.closest(id));
  if (on("#lessonBtn") || (!G.reviewLeft && !on("#muteBtn") && !on("#holdBtn"))) endLesson();
});

function showMuted() {
  D.muteBtn.classList.toggle("off", Audio0.muted);
  D.muteBtn.setAttribute("aria-pressed", String(Audio0.muted));
}
D.muteBtn.addEventListener("click", () => {
  Audio0.muted = !Audio0.muted;
  Audio0.music.setMuted(Audio0.muted);
  Store.set(MUTE_KEY, Audio0.muted ? "1" : "0");
  showMuted();
});

/* 1–3 answer; P pauses; Enter or Space goes on */
document.addEventListener("keydown", (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (G.scene === "duel" && /^[1-3]$/.test(e.key)) {
    const b = D.answers.children[Number(e.key) - 1];
    if (b) onAnswer(b.kanji);
  } else if (/^p$/i.test(e.key)) {
    if (G.reviewLeft) pauseReview(); else endLesson();
  } else if (e.key === "Enter" || e.key === " ") {
    if (e.target && e.target.tagName === "BUTTON") return;    // the focused button handles it itself
    e.preventDefault();
    if (G.scene === "title") onStart();
    else if (G.scene === "lesson") endLesson();
    else if (G.reviewLeft) { if (ready()) goOn(); }
    else onMessageButton();
  }
});

/* Sound stops while the page is out of sight; any tap or key brings it back if the system stopped it. */
["pointerup", "touchend", "click", "keydown"].forEach((type) =>
  document.addEventListener(type, () => { if (!document.hidden) Audio0.wake(); }, { capture: true, passive: true }));
document.addEventListener("visibilitychange", () => { if (document.hidden) Audio0.sleep(); else Audio0.wake(); });

/* ---------------- Main loop ---------------- */
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  // timer
  if (G.timerActive) {
    G.timeLeft -= dt;
    const frac = clamp(G.timeLeft / G.timeMax, 0, 1);
    D.timerArc.style.strokeDashoffset = RING_C * (1 - frac);
    D.timerSpark.style.strokeDashoffset = -RING_C * frac;
    D.timerArc.style.stroke = frac > 0.5 ? "#ffd27a" : frac > 0.25 ? "#ff9a3d" : "#ff4a2e";
    D.quiz.classList.toggle("hurry", frac <= 0.25);
    if (G.timeLeft <= 0) timeout();
  }

  if (G.reviewLeft) {
    G.reviewLeft = Math.max(0, G.reviewLeft - dt);
    (G.scene === "lesson" ? D.holdFuse : D.pauseFuse).style.transform = `scaleX(${G.reviewLeft / G.reviewMax})`;
    if (!G.reviewLeft) goOn();
  }

  if (!calm()) updatePetals(dt);
  player.update(dt);
  enemy.update(dt);
  shake = calm() ? 0 : Math.max(0, shake - dt * 40);

  // render
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const sx = shake ? rand(-shake, shake) : 0;
  const sy = shake ? rand(-shake, shake) * 0.5 : 0;
  ctx.save();
  ctx.translate(sx, sy);

  World.back(ctx, now / 1000);
  player.scale = FIGHTER_SCALE;
  enemy.scale = FIGHTER_SCALE * enemySize;
  player.draw(ctx, W * LEFT, GROUND);
  enemy.draw(ctx, W * RIGHT, GROUND);

  // leaves, rain or snow in front
  World.front(ctx, petals, now / 1000);

  ctx.restore();
  requestAnimationFrame(loop);
}

/* ---------------- Boot ---------------- */
Progress.load();
Audio0.muted = Store.get(MUTE_KEY) === "1";
showMuted();
updateTitleStats();
resize();
initPetals();
setEnemy(0);              // the ogre already waits on the title screen
requestAnimationFrame((t) => { last = t; loop(t); });
