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

/* ---------------- Sakura petals ---------------- */
const petals = [];
function initPetals() {
  petals.length = 0;
  const n = 26;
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
function drawPetal(p) {
  ctx.save();
  ctx.translate(p.x, p.y); ctx.rotate(p.rot);
  ctx.fillStyle = "rgba(255,210,225,0.85)";
  ctx.beginPath();
  ctx.moveTo(0, -p.s * 0.5);
  ctx.quadraticCurveTo(p.s * 0.5, -p.s * 0.2, p.s * 0.18, p.s * 0.5);
  ctx.quadraticCurveTo(0, p.s * 0.3, -p.s * 0.18, p.s * 0.5);
  ctx.quadraticCurveTo(-p.s * 0.5, -p.s * 0.2, 0, -p.s * 0.5);
  ctx.fill();
  ctx.restore();
}

/* ---------------- Background ---------------- */
let shake = 0;
function drawBackground(time) {
  const ground = GROUND;
  const gy = (f) => ground * (f / 0.82);   // heights are fractions of a screen whose floor is at 0.82

  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#1b2548");
  sky.addColorStop(0.42, "#3d3163");
  sky.addColorStop(0.7, "#9c3b54");
  sky.addColorStop(1, "#d9774f");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // sun disc
  const sunY = gy(0.40), sunX = W * 0.5, sunR = Math.min(W, ground / 0.82) * 0.20;
  const sg = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR);
  sg.addColorStop(0, "rgba(255,238,210,0.98)");
  sg.addColorStop(0.6, "rgba(243,178,90,0.95)");
  sg.addColorStop(1, "rgba(211,80,60,0.0)");
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2); ctx.fill();

  // radiating rays
  ctx.save();
  ctx.translate(sunX, sunY);
  ctx.rotate(calm() ? 0 : time * 0.02);
  ctx.fillStyle = "rgba(255,225,180,0.06)";
  for (let i = 0; i < 12; i++) {
    ctx.rotate((Math.PI * 2) / 12);
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.lineTo(-W * 0.04, -H); ctx.lineTo(W * 0.04, -H); ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // distant Mt Fuji
  ctx.fillStyle = "rgba(58,52,86,0.85)";
  ctx.beginPath();
  ctx.moveTo(W * 0.16, ground);
  ctx.lineTo(W * 0.40, gy(0.40));
  ctx.quadraticCurveTo(W * 0.50, gy(0.33), W * 0.60, gy(0.40));
  ctx.lineTo(W * 0.84, ground);
  ctx.closePath(); ctx.fill();
  // snow cap
  ctx.fillStyle = "rgba(243,233,210,0.9)";
  ctx.beginPath();
  ctx.moveTo(W * 0.455, gy(0.405));
  ctx.quadraticCurveTo(W * 0.50, gy(0.345), W * 0.545, gy(0.405));
  ctx.lineTo(W * 0.525, gy(0.43));
  ctx.quadraticCurveTo(W * 0.50, gy(0.40), W * 0.475, gy(0.43));
  ctx.closePath(); ctx.fill();

  // torii gate silhouette (left)
  drawTorii(W * 0.12, ground, gy(0.30));

  // ground
  const gg = ctx.createLinearGradient(0, ground, 0, H);
  gg.addColorStop(0, "#3a2a22");
  gg.addColorStop(1, "#1a110d");
  ctx.fillStyle = gg;
  ctx.fillRect(0, ground, W, H - ground);
  // ground top edge highlight
  ctx.fillStyle = "rgba(217,178,90,0.18)";
  ctx.fillRect(0, ground, W, 3);
  // wood planks
  ctx.strokeStyle = "rgba(0,0,0,0.25)"; ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 90) { ctx.beginPath(); ctx.moveTo(x, ground); ctx.lineTo(x - 30, H); ctx.stroke(); }
}

function drawTorii(x, base, h) {
  const w = h * 0.62, post = h * 0.06;
  ctx.fillStyle = "rgba(140,30,34,0.92)";
  // posts
  ctx.fillRect(x - w / 2, base - h, post, h);
  ctx.fillRect(x + w / 2 - post, base - h, post, h);
  // top beam (kasagi) with upward curve
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - post * 1.4, base - h);
  ctx.quadraticCurveTo(x, base - h - post * 1.6, x + w / 2 + post * 1.4, base - h);
  ctx.lineTo(x + w / 2 + post * 1.4, base - h + post * 0.9);
  ctx.quadraticCurveTo(x, base - h - post * 0.4, x - w / 2 - post * 1.4, base - h + post * 0.9);
  ctx.closePath(); ctx.fill();
  // second beam (nuki)
  ctx.fillRect(x - w / 2 - post * 0.5, base - h + post * 2.2, w + post, post * 0.9);
}

/* ---------------- Fighter ---------------- */
class Fighter {
  constructor(side) {
    this.side = side;                 // "L" (player) or "R" (enemy)
    this.facing = side === "L" ? 1 : -1;
    this.scale = 1;
    this.palette = { robe: "#2a3f6e", trim: "#dcc9a0", skin: "#e8c39a", helm: "#1a2440", crest: "#d9b25a" };
    this.ornament = "none";
    this.body = "samurai";            // "samurai" | "oni" | "dragon"
    this.headgear = "kabuto";         // "kabuto" | "amigasa"
    // animation
    this.state = "idle";
    this.t = 0; this.dur = 1;
    this.flash = 0;                   // white hit flash
    this.alpha = 1;
    this.bobPhase = rand(0, Math.PI * 2);
  }
  trigger(state, dur) {
    this.state = state; this.t = 0;
    this.dur = dur || ({ attack: 0.55, hit: 0.5, win: 1.2, defeat: 1.1, idle: 1 }[state] || 0.6);
    if (state === "hit") this.flash = 1;
  }
  update(dt) {
    this.t += dt;
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 2.2);
    if (this.state === "attack" && this.t >= this.dur) this.trigger("idle");
    if (this.state === "hit" && this.t >= this.dur) this.trigger("idle");
  }
  // returns visual rig params
  rig() {
    const p = clamp(this.t / this.dur, 0, 1);
    let lean = 0, sword = -0.5, lift = 0, tilt = 0, alpha = 1, sink = 0;
    const bob = calm() ? 0 : Math.sin(this.bobPhase + performance.now() * 0.004) * 4;
    if (this.state === "idle") { lift = bob; }
    else if (this.state === "attack") {
      const e = p < 0.35 ? easeOut(p / 0.35) : easeOut(1 - (p - 0.35) / 0.65);
      const wind = p < 0.35 ? -0.6 * (p / 0.35) : 0; // wind-up
      lean = e * 26 * (p < 0.5 ? 1 : 0.7);
      sword = -0.5 + wind + easeOut(clamp((p - 0.3) / 0.4, 0, 1)) * 2.4;
      lift = bob * 0.4;
    } else if (this.state === "hit") {
      const e = easeOut(p);
      lean = -18 * (1 - e);
      tilt = -0.18 * (1 - e);
      lift = bob * 0.4;
    } else if (this.state === "win") {
      sword = -1.2 - Math.abs(Math.sin(this.t * 4)) * 0.3;
      lift = Math.sin(this.t * 5) * 6 - 4;
    } else if (this.state === "defeat") {
      const e = easeInOut(clamp(p, 0, 1));
      tilt = -1.35 * e;               // backwards; draw() mirrors it for the enemy
      sink = e * 30;
      alpha = 1 - e * 0.35;
    }
    return { lean, sword, lift, tilt, alpha, sink };
  }
  draw(ctx, x, groundY) {
    const r = this.rig();
    const s = this.scale;

    // ground shadow
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.30)";
    ctx.beginPath(); ctx.ellipse(x, groundY + 4, 46 * s, 12 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    const fx = x + r.lean * this.facing * s, fy = groundY + (r.sink + r.lift) * s;
    ctx.save();
    ctx.globalAlpha = this.alpha * r.alpha;
    ctx.translate(fx, fy);
    this.drawPose(ctx, r);
    ctx.restore();
    if (this.flash > 0) this.drawFlash(ctx, r, fx, fy);
  }
  /* the fighter with the feet at 0,0 */
  drawPose(ctx, r) {
    const P = this.palette;
    const U = 150; // base height unit (drawn upward in -y)
    ctx.scale(this.facing * this.scale, this.scale);
    ctx.rotate(r.tilt);
    if (this.body === "oni") this.drawOni(ctx, P, U, r);
    else if (this.body === "dragon") this.drawDragon(ctx, P, U, r);
    else this.drawSamurai(ctx, P, U, r);
  }
  /* White flash in the fighter's own outline: drawn on a spare canvas, whitened there, laid on top.
     (Whitening on the scene itself also whitens the sky around the fighter.) */
  drawFlash(ctx, r, fx, fy) {
    const up = 230 * this.scale, side = 170 * this.scale, down = 40 * this.scale;
    const w = Math.ceil(side * 2 * DPR), h = Math.ceil((up + down) * DPR);
    const c = Fighter.flashCanvas || (Fighter.flashCanvas = document.createElement("canvas"));
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const f = c.getContext("2d");
    f.setTransform(1, 0, 0, 1, 0, 0);
    f.clearRect(0, 0, w, h);
    f.save();
    f.setTransform(DPR, 0, 0, DPR, side * DPR, up * DPR);
    this.drawPose(f, r);
    f.restore();
    f.globalCompositeOperation = "source-atop";
    f.fillStyle = "#ffffff";
    f.fillRect(0, 0, w, h);
    f.globalCompositeOperation = "source-over";
    ctx.save();
    ctx.globalAlpha = this.flash * 0.85;
    ctx.drawImage(c, fx - side, fy - up, side * 2, up + down);
    ctx.restore();
  }

  /* shared katana, swung by r.sword from a shoulder pivot */
  drawKatana(ctx, P, r, shx, shy, c1, c2, glow) {
    ctx.save();
    ctx.translate(shx, shy);
    ctx.rotate(r.sword);
    // forearm
    ctx.strokeStyle = P.skin; ctx.lineWidth = 11; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(20, 6); ctx.stroke();
    ctx.translate(20, 6);
    // grip (tsuka)
    ctx.fillStyle = "#1a1410"; ctx.fillRect(-3, -4, 16, 8);
    // guard (tsuba)
    ctx.fillStyle = P.crest; ctx.beginPath(); ctx.arc(13, 0, 5, 0, Math.PI * 2); ctx.fill();
    if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 14; }
    // blade
    const bg = ctx.createLinearGradient(13, -3, 95, 3);
    bg.addColorStop(0, c1); bg.addColorStop(1, c2);
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(15, -3.4); ctx.quadraticCurveTo(60, -7, 96, -2);
    ctx.lineTo(98, 1); ctx.quadraticCurveTo(60, 0, 15, 3.4); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
    // blade glint
    ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(18, -1.6); ctx.quadraticCurveTo(60, -4.5, 94, -1); ctx.stroke();
    ctx.restore();
  }

  /* ===== Player & Rōnin: kimono + hakama, kabuto or straw hat ===== */
  drawSamurai(ctx, P, U, r) {
    const ronin = this.headgear === "amigasa";

    // legs / hakama
    ctx.fillStyle = P.robe;
    ctx.beginPath();
    ctx.moveTo(-26, 0); ctx.lineTo(-16, -U * 0.42);
    ctx.lineTo(16, -U * 0.42); ctx.lineTo(26, 0);
    ctx.lineTo(8, 0); ctx.lineTo(0, -U * 0.16); ctx.lineTo(-8, 0);
    ctx.closePath(); ctx.fill();
    if (ronin) { // tattered hem
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 9 - 4, 0); ctx.lineTo(i * 9, 9); ctx.lineTo(i * 9 + 4, 0); ctx.closePath(); ctx.fill(); }
    }
    ctx.strokeStyle = "rgba(0,0,0,0.22)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-9, -U * 0.40); ctx.lineTo(-12, 0); ctx.moveTo(9, -U * 0.40); ctx.lineTo(12, 0); ctx.stroke();

    // torso (kimono)
    ctx.fillStyle = P.robe;
    ctx.beginPath();
    ctx.moveTo(-18, -U * 0.40); ctx.lineTo(-22, -U * 0.74);
    ctx.lineTo(22, -U * 0.74); ctx.lineTo(18, -U * 0.40); ctx.closePath(); ctx.fill();
    // V collar
    ctx.fillStyle = P.trim;
    ctx.beginPath();
    ctx.moveTo(-22, -U * 0.74); ctx.lineTo(0, -U * 0.60);
    ctx.lineTo(22, -U * 0.74); ctx.lineTo(16, -U * 0.66);
    ctx.lineTo(0, -U * 0.55); ctx.lineTo(-16, -U * 0.66); ctx.closePath(); ctx.fill();
    // obi sash
    ctx.fillStyle = P.crest; ctx.fillRect(-19, -U * 0.46, 38, 8);
    // ronin's sheathed wakizashi at the hip
    if (ronin) {
      ctx.save(); ctx.translate(-18, -U * 0.45); ctx.rotate(-0.4);
      ctx.fillStyle = "#202d40"; ctx.fillRect(-2, -2, 30, 5);
      ctx.fillStyle = P.crest; ctx.fillRect(26, -3, 3, 7); ctx.restore();
    }

    // back arm
    ctx.strokeStyle = P.robe; ctx.lineCap = "round"; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(-6, -U * 0.70); ctx.lineTo(-20, -U * 0.50); ctx.stroke();

    // head
    ctx.save();
    ctx.translate(2, -U * 0.84);
    ctx.fillStyle = P.skin; ctx.fillRect(-6, -2, 12, 12);
    ctx.beginPath(); ctx.arc(0, -8, 15, 0, Math.PI * 2); ctx.fill();
    if (ronin) {
      // topknot
      ctx.fillStyle = "#241a14"; ctx.beginPath(); ctx.arc(-3, -17, 5, 0, Math.PI * 2); ctx.fill();
      // conical straw hat (amigasa)
      ctx.fillStyle = P.trim;
      ctx.beginPath(); ctx.moveTo(0, -32); ctx.lineTo(26, -5); ctx.quadraticCurveTo(0, 0, -26, -5); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(60,40,20,0.5)"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(0, -32); ctx.lineTo(-15, -7); ctx.moveTo(0, -32); ctx.lineTo(15, -7); ctx.moveTo(0, -32); ctx.lineTo(0, -3); ctx.stroke();
      // shadow under the brim, with a glint of the eye
      ctx.fillStyle = "rgba(0,0,0,0.4)"; ctx.fillRect(-11, -9, 22, 7);
      ctx.fillStyle = "rgba(210,60,50,0.95)"; ctx.fillRect(3, -8, 5, 2.4);
    } else {
      // kabuto helmet
      ctx.fillStyle = P.helm;
      ctx.beginPath(); ctx.arc(0, -10, 17, Math.PI * 1.02, Math.PI * 2.0, false);
      ctx.lineTo(17, -6); ctx.lineTo(-17, -6); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-17, -6); ctx.quadraticCurveTo(-22, 4, -14, 8); ctx.lineTo(-10, -2); ctx.closePath(); ctx.fill();
      // crescent maedate
      ctx.fillStyle = P.crest;
      ctx.beginPath(); ctx.arc(0, -30, 11, Math.PI * 0.15, Math.PI * 0.85, false);
      ctx.arc(2, -30, 8, Math.PI * 0.9, Math.PI * 0.1, true); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(20,10,8,0.9)"; ctx.fillRect(4, -12, 6, 3);
    }
    ctx.restore();

    // front arm + katana
    this.drawKatana(ctx, P, r, 10, -U * 0.70, "#e9eef5", "#aab6c6", null);
  }

  /* ===== Oni: red-skinned, horned ogre with an iron kanabō club ===== */
  drawOni(ctx, P, U, r) {
    const skin = P.skin, dark = "rgba(0,0,0,0.18)";
    // thick splayed legs
    ctx.strokeStyle = skin; ctx.lineCap = "round"; ctx.lineWidth = 22;
    ctx.beginPath(); ctx.moveTo(-10, -U * 0.40); ctx.lineTo(-24, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -U * 0.40); ctx.lineTo(24, 0); ctx.stroke();
    // tiger-hide loincloth
    ctx.fillStyle = P.trim;
    ctx.beginPath();
    ctx.moveTo(-24, -U * 0.46); ctx.lineTo(24, -U * 0.46);
    ctx.lineTo(20, -U * 0.18); ctx.lineTo(0, -U * 0.30); ctx.lineTo(-20, -U * 0.18); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(40,25,10,0.7)"; ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 9, -U * 0.45); ctx.lineTo(i * 9 + 3, -U * 0.24); ctx.stroke(); }

    // huge muscular torso (bare red chest)
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.moveTo(-26, -U * 0.44);
    ctx.quadraticCurveTo(-40, -U * 0.66, -30, -U * 0.82);
    ctx.quadraticCurveTo(0, -U * 0.94, 30, -U * 0.82);
    ctx.quadraticCurveTo(40, -U * 0.66, 26, -U * 0.44);
    ctx.quadraticCurveTo(0, -U * 0.36, -26, -U * 0.44); ctx.closePath(); ctx.fill();
    // pec / ab shading
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.ellipse(-11, -U * 0.62, 9, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(11, -U * 0.62, 9, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-2, -U * 0.58, 4, U * 0.16);

    // back arm (thick)
    ctx.strokeStyle = skin; ctx.lineWidth = 18; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-18, -U * 0.78); ctx.lineTo(-34, -U * 0.52); ctx.stroke();

    // head
    ctx.save();
    ctx.translate(3, -U * 0.86);
    // wild black mane
    ctx.fillStyle = "#160d08";
    ctx.beginPath(); ctx.arc(0, -10, 23, Math.PI, Math.PI * 2.05, false);
    for (let a = 0; a <= 10; a++) { const ang = Math.PI + (a / 10) * Math.PI; ctx.lineTo(Math.cos(ang) * 27, Math.sin(ang) * 27 - 10 + (a % 2 ? 6 : 0)); }
    ctx.closePath(); ctx.fill();
    // red face
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(0, -6, 19, 0, Math.PI * 2); ctx.fill();
    // ivory horns
    const horn = ctx.createLinearGradient(0, -45, 0, -20); horn.addColorStop(0, "#fff7e2"); horn.addColorStop(1, "#c9a86a");
    ctx.fillStyle = horn;
    ctx.beginPath(); ctx.moveTo(-12, -20); ctx.quadraticCurveTo(-26, -42, -16, -50); ctx.quadraticCurveTo(-11, -38, -5, -23); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(12, -20); ctx.quadraticCurveTo(26, -42, 16, -50); ctx.quadraticCurveTo(11, -38, 5, -23); ctx.closePath(); ctx.fill();
    // angry brow + glaring eyes
    ctx.strokeStyle = "#160d08"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-14, -12); ctx.lineTo(-3, -8); ctx.moveTo(14, -12); ctx.lineTo(3, -8); ctx.stroke();
    ctx.fillStyle = "#f5d33a";
    ctx.beginPath(); ctx.arc(-7, -6, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(8, -6, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#160d08";
    ctx.beginPath(); ctx.arc(-6, -6, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(9, -6, 1.5, 0, Math.PI * 2); ctx.fill();
    // snarling mouth with tusks
    ctx.fillStyle = "#3a0f0c"; ctx.beginPath(); ctx.moveTo(-9, 4); ctx.quadraticCurveTo(2, 12, 11, 3); ctx.quadraticCurveTo(2, 7, -9, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff7e2";
    ctx.beginPath(); ctx.moveTo(-7, 4); ctx.lineTo(-5, -3); ctx.lineTo(-3, 4); ctx.closePath(); ctx.fill();   // upward tusk L
    ctx.beginPath(); ctx.moveTo(7, 3); ctx.lineTo(5, -4); ctx.lineTo(3, 3); ctx.closePath(); ctx.fill();        // upward tusk R
    ctx.restore();

    // front arm + iron kanabō club
    ctx.save();
    ctx.translate(16, -U * 0.78);
    ctx.rotate(r.sword * 0.85 - 0.15);
    ctx.strokeStyle = skin; ctx.lineWidth = 17; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(20, 8); ctx.stroke();
    ctx.translate(20, 8);
    // club shaft, tapering wider toward the tip
    const iron = ctx.createLinearGradient(0, -14, 0, 14); iron.addColorStop(0, "#5a5a66"); iron.addColorStop(0.5, "#33333c"); iron.addColorStop(1, "#1c1c22");
    ctx.fillStyle = iron;
    ctx.beginPath();
    ctx.moveTo(0, -6); ctx.lineTo(78, -15);
    ctx.quadraticCurveTo(92, 0, 78, 15); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill();
    // golden studs
    ctx.fillStyle = P.crest;
    for (let i = 0; i < 4; i++) for (let j = -1; j <= 1; j++) {
      ctx.beginPath(); ctx.arc(20 + i * 18, j * 7, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  /* ===== Dragon Lord: black-and-gold armour, dragon helm, glowing blade ===== */
  drawDragon(ctx, P, U, r) {
    const plate = P.robe, gold = P.crest;

    // flowing cape behind
    ctx.fillStyle = "rgba(20,14,30,0.92)";
    ctx.beginPath();
    ctx.moveTo(-14, -U * 0.78);
    ctx.quadraticCurveTo(-46, -U * 0.5, -38 + Math.sin(performance.now() * 0.003) * 6, -2);
    ctx.lineTo(-6, -U * 0.2); ctx.lineTo(-6, -U * 0.78); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = gold; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-14, -U * 0.78); ctx.quadraticCurveTo(-46, -U * 0.5, -38, -2); ctx.stroke();

    // armoured legs (suneate)
    ctx.fillStyle = plate;
    ctx.beginPath();
    ctx.moveTo(-24, 0); ctx.lineTo(-15, -U * 0.44); ctx.lineTo(15, -U * 0.44);
    ctx.lineTo(24, 0); ctx.lineTo(7, 0); ctx.lineTo(0, -U * 0.16); ctx.lineTo(-7, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = gold; ctx.lineWidth = 1.6;
    for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(-18, -U * 0.10 * i - U * 0.05); ctx.lineTo(18, -U * 0.10 * i - U * 0.05); ctx.stroke(); }

    // lamellar torso (dō)
    ctx.fillStyle = plate;
    ctx.beginPath();
    ctx.moveTo(-20, -U * 0.42); ctx.lineTo(-24, -U * 0.76);
    ctx.lineTo(24, -U * 0.76); ctx.lineTo(20, -U * 0.42); ctx.closePath(); ctx.fill();
    // gold lamellar rows
    ctx.strokeStyle = gold; ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) { const y = -U * 0.48 - i * U * 0.07; ctx.beginPath(); ctx.moveTo(-22 + i, y); ctx.lineTo(22 - i, y); ctx.stroke(); }
    // central dragon-scale plackart
    ctx.fillStyle = gold;
    ctx.beginPath(); ctx.moveTo(0, -U * 0.74); ctx.lineTo(7, -U * 0.6); ctx.lineTo(0, -U * 0.46); ctx.lineTo(-7, -U * 0.6); ctx.closePath(); ctx.fill();
    // obi
    ctx.fillStyle = "#1a1322"; ctx.fillRect(-20, -U * 0.46, 40, 7);

    // broad shoulder guard (sode) on back side
    ctx.fillStyle = plate; ctx.strokeStyle = gold; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-12, -U * 0.78); ctx.lineTo(-30, -U * 0.74); ctx.lineTo(-28, -U * 0.6); ctx.lineTo(-12, -U * 0.64); ctx.closePath(); ctx.fill(); ctx.stroke();
    // back arm
    ctx.strokeStyle = plate; ctx.lineCap = "round"; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.moveTo(-8, -U * 0.72); ctx.lineTo(-22, -U * 0.5); ctx.stroke();

    // head: dragon-horned kabuto + menacing mempo
    ctx.save();
    ctx.translate(2, -U * 0.86);
    // helmet dome
    ctx.fillStyle = P.helm;
    ctx.beginPath(); ctx.arc(0, -8, 17, Math.PI * 0.98, Math.PI * 2.02, false); ctx.lineTo(16, -2); ctx.lineTo(-16, -2); ctx.closePath(); ctx.fill();
    // golden mempo (face mask) lower half with fangs
    ctx.fillStyle = gold;
    ctx.beginPath(); ctx.moveTo(-14, -4); ctx.quadraticCurveTo(0, 4, 14, -4); ctx.quadraticCurveTo(10, 12, 0, 13); ctx.quadraticCurveTo(-10, 12, -14, -4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#1a1322";
    ctx.beginPath(); ctx.moveTo(-7, 6); ctx.lineTo(-5, 11); ctx.lineTo(-3, 6); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(7, 6); ctx.lineTo(5, 11); ctx.lineTo(3, 6); ctx.closePath(); ctx.fill();
    // glowing eyes
    ctx.shadowColor = "#ffcf4d"; ctx.shadowBlur = 12; ctx.fillStyle = "#ffe9a8";
    ctx.beginPath(); ctx.moveTo(-11, -6); ctx.lineTo(-3, -4); ctx.lineTo(-10, -2); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(11, -6); ctx.lineTo(3, -4); ctx.lineTo(10, -2); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
    // great swept dragon horns
    const hg = ctx.createLinearGradient(0, -52, 0, -14); hg.addColorStop(0, "#f3d27a"); hg.addColorStop(1, gold);
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.moveTo(-10, -18); ctx.quadraticCurveTo(-34, -30, -40, -54); ctx.quadraticCurveTo(-22, -40, -4, -22); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(10, -18); ctx.quadraticCurveTo(34, -30, 40, -54); ctx.quadraticCurveTo(22, -40, 4, -22); ctx.closePath(); ctx.fill();
    // small front prongs
    ctx.beginPath(); ctx.moveTo(-6, -22); ctx.lineTo(-12, -40); ctx.lineTo(-2, -26); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(6, -22); ctx.lineTo(12, -40); ctx.lineTo(2, -26); ctx.closePath(); ctx.fill();
    ctx.restore();

    // front arm + glowing ornate katana
    this.drawKatana(ctx, P, r, 8, -U * 0.72, "#fff3d6", "#e0a93a", "rgba(255,200,80,0.9)");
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
};

const TAP_GUARD = 400;   // ms a new screen ignores taps, so a double tap does not press two buttons
const PACE = { impact: 230, right: 1700, lesson: 1100, fall: 1400, bow: 700 };   // ms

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
  playerHp: byId("playerHp"), enemyHp: byId("enemyHp"), enemyLabel: byId("enemyLabel"),
  roundBanner: byId("roundBanner"), flash: byId("flash"), timerArc: byId("timerArc"),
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

function showFlash(text, color) {
  D.flash.textContent = text;
  D.flash.style.color = color;
  D.flash.classList.remove("show");
  void D.flash.offsetWidth;
  D.flash.classList.add("show");
}
function updateHpBars() {
  D.playerHp.style.width = clamp((G.playerHp / G.playerMaxHp) * 100, 0, 100) + "%";
  D.enemyHp.style.width = clamp((G.enemyHits / G.enemyMaxHits) * 100, 0, 100) + "%";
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

function showMessage({ stamp, title, sub, button, body }) {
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
  D.enemyLabel.textContent = `${cfg.name} · ${cfg.sub.split(" · ")[0]}`;
  updateHpBars();
  fill(D.roundBanner, node("div", "", ["其ノ一", "其ノ二", "其ノ三"][i]), node("div", "big", cfg.name));
  enter("intro");
  showMessage({ stamp: cfg.stamp, title: cfg.name, sub: cfg.sub, button: ["参", "FACE HIM"], body: [node("p", "", cfg.intro)] });
  Audio0.gong();
}

function startRound() {
  enter("duel");
  G.answered = false;
  D.msg.classList.add("hidden");
  const cfg = G.enemy;
  const target = Picker.pick(cfg.levels);
  G.current = target;
  D.kanjiChar.textContent = target.k;
  D.reading.innerHTML = "";
  const options = buildAnswers(target, cfg.levels, cfg.alike);
  fill(D.answers, ...options.map((option, i) => {
    const b = node("button", "answer");
    b.type = "button";
    b.kanji = option;
    fill(b, node("span", "key", String(i + 1)), en(option.m, "meaning"));
    b.addEventListener("click", () => onAnswer(option));
    return b;
  }));
  D.quiz.classList.remove("hidden", "teaching");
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
  G.scene = "resolving";
  if (picked) Audio0.select();
  [...D.answers.children].forEach((b) => {
    b.disabled = true;
    b.classList.add("locked");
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
    showFlash(G.enemyHits <= 0 ? "撃破！" : "命中！", "#7fe3a3");
  });
  later(PACE.right, () => {
    D.quiz.classList.add("hidden");
    if (G.enemyHits <= 0) enemyDefeated();
    else startRound();
  });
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
    showFlash(picked ? "被弾！" : "時間切れ", "#ff8a8a");
  });
  later(PACE.lesson, () => showLesson(target, picked));
}

/* After a miss the duel waits: the kanji with its readings and words, until the player goes on. */
function showLesson(target, picked) {
  enter("lesson");
  D.lessonKanji.textContent = target.k;
  D.lessonMeaning.textContent = target.m;
  fill(D.lessonReadings, ...readingNodes(target));
  fill(D.lessonWords, ...target.w.map(wordNode));
  if (picked) fill(D.lessonPicked, en("You chose "), node("b", "", picked.m), en(" — that is "), ja(picked.k, "pickedKanji"));
  else fill(D.lessonPicked, en("Time ran out."));
  D.quiz.classList.add("teaching");
  say(`${picked ? "Wrong" : "Time ran out"}. ${target.k}, ${readingText(target)}, means ${target.m}.`);
  D.lessonBtn.focus({ preventScroll: true });
}
function endLesson() {
  if (G.scene !== "lesson" || !ready()) return;
  D.quiz.classList.add("hidden");
  if (G.playerHp <= 0) gameOver();
  else startRound();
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
  const stat = (label, value) => { const p = node("p", "stat"); fill(p, node("b", "", label + " "), en(value)); return p; };
  const body = [...lines,
    stat("This run:", `${G.right} of ${G.asked} right`),
    stat("Best streak:", String(G.best)),
    stat("Kanji met:", `${Progress.met()} of ${KANJI.length}${plus(Progress.met() - G.before.met)}`),
    stat("Known — right twice in a row:", `${Progress.known()}${plus(Progress.known() - G.before.known)}`)];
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
  showMessage({ stamp: "勝利", title: "天下無双", sub: "VICTORY · UNRIVALLED", button: ["再", "DUEL AGAIN"],
    body: runSummary(node("p", "", `All three warriors have fallen. The pass is yours, samurai — with ${G.playerHp} vigor left.`)) });
}

function gameOver() {
  enter("gameover");
  player.trigger("defeat");
  Audio0.lose();
  const p = node("p");
  fill(p, en("You fell to "), ja(G.enemy.name, "foe"), en(". Rest, study your kanji, and return."));
  showMessage({ stamp: "敗北", title: "無念", sub: "DEFEAT", button: ["再挑戦", "TRY AGAIN"], body: runSummary(p) });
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
// a lesson ends with a tap anywhere, its Continue button included
D.app.addEventListener("click", (e) => {
  if (!(e.target && e.target.closest && e.target.closest("#muteBtn"))) endLesson();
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

/* 1–3 answer; Enter or Space goes on */
document.addEventListener("keydown", (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (G.scene === "duel" && /^[1-3]$/.test(e.key)) {
    const b = D.answers.children[Number(e.key) - 1];
    if (b) onAnswer(b.kanji);
  } else if (e.key === "Enter" || e.key === " ") {
    if (e.target && e.target.tagName === "BUTTON") return;    // the focused button handles it itself
    e.preventDefault();
    if (G.scene === "title") onStart();
    else if (G.scene === "lesson") endLesson();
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
    D.timerArc.style.stroke = frac > 0.5 ? "#3a9d6a" : frac > 0.25 ? "#d9b25a" : "#b3242b";
    if (G.timeLeft <= 0) timeout();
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

  drawBackground(now / 1000);
  player.scale = FIGHTER_SCALE;
  enemy.scale = FIGHTER_SCALE * enemySize;
  player.draw(ctx, W * 0.27, GROUND);
  enemy.draw(ctx, W * 0.73, GROUND);

  // petals on top
  for (const p of petals) drawPetal(p);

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
