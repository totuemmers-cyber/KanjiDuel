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

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2.5);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = Math.round(W * DPR);
  canvas.height = Math.round(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  checkOrientation();
}
window.addEventListener("resize", resize);
window.addEventListener("orientationchange", () => setTimeout(resize, 250));

function checkOrientation() {
  const rotate = document.getElementById("rotate");
  // Encourage landscape, but never hard-block (some iPads report oddly).
  if (H > W && W < 680) rotate.classList.add("show");
  else rotate.classList.remove("show");
}

/* ---------------- Utilities ---------------- */
const rand = (a, b) => a + Math.random() * (b - a);
const choice = (arr) => arr[(Math.random() * arr.length) | 0];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------------- Audio (WebAudio synth) ---------------- */
const Audio0 = {
  ctx: null, muted: false,
  init() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (this.ctx && this.ctx.state === "suspended") this.ctx.resume(); },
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
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#1b2548");
  sky.addColorStop(0.42, "#3d3163");
  sky.addColorStop(0.7, "#9c3b54");
  sky.addColorStop(1, "#d9774f");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // sun disc
  const sunY = H * 0.40, sunX = W * 0.5, sunR = Math.min(W, H) * 0.20;
  const sg = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR);
  sg.addColorStop(0, "rgba(255,238,210,0.98)");
  sg.addColorStop(0.6, "rgba(243,178,90,0.95)");
  sg.addColorStop(1, "rgba(211,80,60,0.0)");
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2); ctx.fill();

  // radiating rays
  ctx.save();
  ctx.translate(sunX, sunY);
  ctx.rotate(time * 0.02);
  ctx.fillStyle = "rgba(255,225,180,0.06)";
  for (let i = 0; i < 12; i++) {
    ctx.rotate((Math.PI * 2) / 12);
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.lineTo(-W * 0.04, -H); ctx.lineTo(W * 0.04, -H); ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  const ground = H * 0.82;

  // distant Mt Fuji
  ctx.fillStyle = "rgba(58,52,86,0.85)";
  ctx.beginPath();
  ctx.moveTo(W * 0.16, ground);
  ctx.lineTo(W * 0.40, H * 0.40);
  ctx.quadraticCurveTo(W * 0.50, H * 0.33, W * 0.60, H * 0.40);
  ctx.lineTo(W * 0.84, ground);
  ctx.closePath(); ctx.fill();
  // snow cap
  ctx.fillStyle = "rgba(243,233,210,0.9)";
  ctx.beginPath();
  ctx.moveTo(W * 0.455, H * 0.405);
  ctx.quadraticCurveTo(W * 0.50, H * 0.345, W * 0.545, H * 0.405);
  ctx.lineTo(W * 0.525, H * 0.43);
  ctx.quadraticCurveTo(W * 0.50, H * 0.40, W * 0.475, H * 0.43);
  ctx.closePath(); ctx.fill();

  // torii gate silhouette (left)
  drawTorii(W * 0.12, ground, H * 0.30);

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
    // animation
    this.state = "idle";
    this.t = 0; this.dur = 1;
    this.flash = 0;                   // white hit flash
    this.alpha = 1;
    this.defeated = false;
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
    if (this.state === "defeat") this.defeated = true;
  }
  // returns visual rig params
  rig() {
    const p = clamp(this.t / this.dur, 0, 1);
    let lean = 0, sword = -0.5, lift = 0, tilt = 0, alpha = 1, sink = 0;
    const bob = Math.sin(this.bobPhase + performance.now() * 0.004) * 4;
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
      tilt = -1.35 * e * this.facing;
      sink = e * 30;
      alpha = 1 - e * 0.35;
    }
    return { lean, sword, lift, tilt, alpha, sink };
  }
  draw(ctx, x, groundY) {
    const r = this.rig();
    const s = this.scale;
    ctx.save();
    ctx.globalAlpha = this.alpha * r.alpha;
    ctx.translate(x + r.lean * this.facing, groundY + r.sink + r.lift);
    ctx.scale(this.facing * s, s);
    ctx.rotate(r.tilt);

    const P = this.palette;
    const U = 150; // base height unit (drawn upward in -y)

    // ground shadow
    ctx.save();
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.translate(x, groundY + 4);
    ctx.fillStyle = "rgba(0,0,0,0.30)";
    ctx.beginPath(); ctx.ellipse(0, 0, 46 * s, 12 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // ---- legs / hakama ----
    ctx.fillStyle = P.robe;
    ctx.beginPath();
    ctx.moveTo(-26, 0); ctx.lineTo(-16, -U * 0.42);
    ctx.lineTo(16, -U * 0.42); ctx.lineTo(26, 0);
    ctx.lineTo(8, 0); ctx.lineTo(0, -U * 0.16); ctx.lineTo(-8, 0);
    ctx.closePath(); ctx.fill();
    // hakama pleat lines
    ctx.strokeStyle = "rgba(0,0,0,0.22)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-9, -U * 0.40); ctx.lineTo(-12, 0); ctx.moveTo(9, -U * 0.40); ctx.lineTo(12, 0); ctx.stroke();

    // ---- torso (kimono) ----
    ctx.fillStyle = P.robe;
    ctx.beginPath();
    ctx.moveTo(-18, -U * 0.40);
    ctx.lineTo(-22, -U * 0.74);
    ctx.lineTo(22, -U * 0.74);
    ctx.lineTo(18, -U * 0.40);
    ctx.closePath(); ctx.fill();
    // chest wrap (V collar)
    ctx.fillStyle = P.trim;
    ctx.beginPath();
    ctx.moveTo(-22, -U * 0.74); ctx.lineTo(0, -U * 0.60);
    ctx.lineTo(22, -U * 0.74); ctx.lineTo(16, -U * 0.66);
    ctx.lineTo(0, -U * 0.55); ctx.lineTo(-16, -U * 0.66); ctx.closePath(); ctx.fill();
    // obi sash
    ctx.fillStyle = P.crest;
    ctx.fillRect(-19, -U * 0.46, 38, 8);

    // ---- back shoulder/arm ----
    ctx.strokeStyle = P.robe; ctx.lineCap = "round"; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(-6, -U * 0.70); ctx.lineTo(-20, -U * 0.50); ctx.stroke();

    // ---- head + helmet ----
    ctx.save();
    ctx.translate(2, -U * 0.84);
    // neck
    ctx.fillStyle = P.skin; ctx.fillRect(-6, -2, 12, 12);
    // face
    ctx.beginPath(); ctx.arc(0, -8, 15, 0, Math.PI * 2); ctx.fill();
    // helmet dome (kabuto)
    ctx.fillStyle = P.helm;
    ctx.beginPath(); ctx.arc(0, -10, 17, Math.PI * 1.02, Math.PI * 2.0, false);
    ctx.lineTo(17, -6); ctx.lineTo(-17, -6); ctx.closePath(); ctx.fill();
    // neck guard (shikoro)
    ctx.beginPath(); ctx.moveTo(-17, -6); ctx.quadraticCurveTo(-22, 4, -14, 8); ctx.lineTo(-10, -2); ctx.closePath(); ctx.fill();
    // golden crest (maedate)
    ctx.fillStyle = P.crest;
    if (this.ornament === "oni") {
      // two horns
      ctx.beginPath(); ctx.moveTo(-9, -22); ctx.quadraticCurveTo(-20, -40, -13, -42); ctx.quadraticCurveTo(-8, -34, -4, -24); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(9, -22); ctx.quadraticCurveTo(20, -40, 13, -42); ctx.quadraticCurveTo(8, -34, 4, -24); ctx.closePath(); ctx.fill();
    } else if (this.ornament === "dragon") {
      // flame/antler crest
      ctx.beginPath();
      ctx.moveTo(0, -22); ctx.lineTo(-8, -44); ctx.lineTo(-2, -36);
      ctx.lineTo(0, -52); ctx.lineTo(2, -36); ctx.lineTo(8, -44); ctx.closePath(); ctx.fill();
    } else {
      // crescent moon maedate
      ctx.beginPath(); ctx.arc(0, -30, 11, Math.PI * 0.15, Math.PI * 0.85, false);
      ctx.arc(2, -30, 8, Math.PI * 0.9, Math.PI * 0.1, true); ctx.closePath(); ctx.fill();
    }
    // eye glint (facing forward = +x)
    ctx.fillStyle = "rgba(20,10,8,0.9)";
    ctx.fillRect(4, -12, 6, 3);
    ctx.restore();

    // ---- front arm + katana ----
    const shx = 10, shy = -U * 0.70;
    ctx.save();
    ctx.translate(shx, shy);
    ctx.rotate(r.sword);
    // arm
    ctx.strokeStyle = P.skin; ctx.lineWidth = 11; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(20, 6); ctx.stroke();
    // hands / tsuka
    ctx.translate(20, 6);
    ctx.fillStyle = "#1a1410"; ctx.fillRect(-3, -4, 16, 8);
    // guard (tsuba)
    ctx.fillStyle = P.crest; ctx.beginPath(); ctx.arc(13, 0, 5, 0, Math.PI * 2); ctx.fill();
    // blade
    const bg = ctx.createLinearGradient(13, -3, 95, 3);
    bg.addColorStop(0, "#e9eef5"); bg.addColorStop(1, "#aab6c6");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(15, -3.4); ctx.quadraticCurveTo(60, -7, 96, -2);
    ctx.lineTo(98, 1); ctx.quadraticCurveTo(60, 0, 15, 3.4); ctx.closePath(); ctx.fill();
    // blade glint
    ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(18, -1.6); ctx.quadraticCurveTo(60, -4.5, 94, -1); ctx.stroke();
    ctx.restore();

    // hit flash overlay
    if (this.flash > 0) {
      ctx.globalCompositeOperation = "source-atop";
      ctx.globalAlpha = this.flash * 0.8;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-60, -U * 1.1, 120, U * 1.2);
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.restore();
  }
}

/* ---------------- Enemies ---------------- */
const ENEMIES = [
  {
    name: "鬼", sub: "ONI · THE OGRE", stamp: "第一の敵",
    hits: 3, dmg: 18, timer: 9.0, levels: ["n5"], ornament: "oni",
    palette: { robe: "#7d2b2b", trim: "#f0d9a0", skin: "#d99a78", helm: "#3a1414", crest: "#d9b25a" },
    intro: "A red-skinned ogre blocks the mountain pass, club of words in hand. Its kanji are simple — but it does not forgive hesitation.",
  },
  {
    name: "牢人", sub: "RŌNIN · THE WANDERER", stamp: "第二の敵",
    hits: 4, dmg: 24, timer: 7.5, levels: ["n5", "n4"], ornament: "moon",
    palette: { robe: "#27406b", trim: "#dcd2bf", skin: "#e8c39a", helm: "#16233f", crest: "#cfd6e0" },
    intro: "A masterless swordsman bars the bridge. Quicker, sharper — his strikes mix the familiar with the new.",
  },
  {
    name: "龍王", sub: "RYŪ-Ō · THE DRAGON LORD", stamp: "最後の敵",
    hits: 5, dmg: 32, timer: 6.0, levels: ["n4"], ornament: "dragon",
    palette: { robe: "#241a33", trim: "#d9b25a", skin: "#cf9a6a", helm: "#0d0a16", crest: "#e0a93a" },
    intro: "At the summit waits the Dragon Lord, clad in black and gold. Only the hardest kanji fall from his blade. Strike true, or fall.",
  },
];

/* ---------------- Game state ---------------- */
const G = {
  scene: "title",        // title | intro | duel | resolving | gameover | victory
  playerMaxHp: 100,
  playerHp: 100,
  enemyIndex: 0,
  enemy: null,
  enemyHits: 0,
  enemyMaxHits: 0,
  used: new Set(),
  streak: 0,
  best: parseInt(localStorage.getItem("kanjiDuelBest") || "0", 10) || 0,
  // round
  current: null,
  answered: false,
  timeLeft: 0,
  timeMax: 0,
  timerActive: false,
};

const player = new Fighter("L");
let enemy = new Fighter("R");

/* ---------------- DOM refs ---------------- */
const D = {
  title: document.getElementById("titleScreen"),
  msg: document.getElementById("msgScreen"),
  msgStamp: document.getElementById("msgStamp"),
  msgTitle: document.getElementById("msgTitle"),
  msgSub: document.getElementById("msgSub"),
  msgBody: document.getElementById("msgBody"),
  msgBtn: document.getElementById("msgBtn"),
  quiz: document.getElementById("quiz"),
  kanjiChar: document.getElementById("kanjiChar"),
  reading: document.getElementById("reading"),
  answers: document.getElementById("answers"),
  playerHp: document.getElementById("playerHp"),
  enemyHp: document.getElementById("enemyHp"),
  enemyLabel: document.getElementById("enemyLabel"),
  roundBanner: document.getElementById("roundBanner"),
  flash: document.getElementById("flash"),
  timerArc: document.getElementById("timerArc"),
};
const RING_C = 2 * Math.PI * 46;
D.timerArc.style.strokeDasharray = RING_C;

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

/* ---------------- Question building ---------------- */
function pickKanji(levels) {
  const pool = KANJI.filter((k) => levels.includes(k.lvl) && !G.used.has(k.k));
  const usable = pool.length ? pool : KANJI.filter((k) => levels.includes(k.lvl));
  const pick = choice(usable);
  G.used.add(pick.k);
  return pick;
}
function buildAnswers(target) {
  const opts = [target.m];
  const meanings = shuffle(KANJI.filter((k) => k.m !== target.m).map((k) => k.m));
  for (const m of meanings) {
    if (opts.length >= 3) break;
    if (!opts.includes(m)) opts.push(m);
  }
  return shuffle(opts);
}

/* ---------------- Flow ---------------- */
function startGame() {
  Audio0.init();
  G.playerHp = G.playerMaxHp;
  G.enemyIndex = 0;
  G.streak = 0;
  player.alpha = 1; player.defeated = false; player.trigger("idle");
  D.title.classList.add("hidden");
  beginEnemy(0);
}

function beginEnemy(i) {
  G.enemyIndex = i;
  const cfg = ENEMIES[i];
  G.enemy = cfg;
  G.enemyMaxHits = cfg.hits;
  G.enemyHits = cfg.hits;
  G.used = new Set();
  // build fighter
  enemy = new Fighter("R");
  enemy.palette = cfg.palette;
  enemy.ornament = cfg.ornament;
  enemy.scale = [0.96, 1.04, 1.16][i];
  D.enemyLabel.innerHTML = `${cfg.name} · ${cfg.sub.split(" · ")[0]}`;
  updateHpBars();
  D.roundBanner.innerHTML = `<div>${["其ノ一", "其ノ二", "其ノ三"][i]}</div><div class="big">${cfg.name}</div>`;
  // intro card
  G.scene = "intro";
  D.msgStamp.textContent = cfg.stamp;
  D.msgTitle.textContent = cfg.name;
  D.msgSub.textContent = cfg.sub;
  D.msgBody.style.display = "block";
  D.msgBody.textContent = cfg.intro;
  D.msgBtn.textContent = "参 · FACE HIM";
  D.msg.classList.remove("hidden");
  Audio0.gong();
}

function startRound() {
  G.scene = "duel";
  G.answered = false;
  D.msg.classList.add("hidden");
  const cfg = G.enemy;
  const target = pickKanji(cfg.levels);
  G.current = target;
  D.kanjiChar.textContent = target.k;
  D.reading.textContent = "";
  // answers
  const opts = buildAnswers(target);
  D.answers.innerHTML = "";
  opts.forEach((m) => {
    const b = document.createElement("button");
    b.className = "answer";
    b.textContent = m;
    b.addEventListener("click", () => onAnswer(b, m, target), { passive: true });
    D.answers.appendChild(b);
  });
  D.quiz.classList.remove("hidden");
  // timer
  G.timeMax = cfg.timer;
  G.timeLeft = cfg.timer;
  G.timerActive = true;
  player.trigger("idle");
  enemy.trigger("idle");
}

function onAnswer(btn, meaning, target) {
  if (G.answered) return;
  G.answered = true;
  G.timerActive = false;
  Audio0.select();
  const correct = meaning === target.m;
  // reveal reading + mark buttons
  D.reading.textContent = `${target.k}  「${target.r}」  ${target.m}`;
  [...D.answers.children].forEach((b) => {
    b.classList.add("locked");
    if (b.textContent === target.m) b.classList.add("correct");
    else if (b === btn) b.classList.add("wrong");
  });
  if (correct) resolveCorrect();
  else resolveWrong(btn ? "wrong" : "timeout");
}

function timeout() {
  if (G.answered) return;
  G.answered = true;
  G.timerActive = false;
  D.reading.textContent = `${G.current.k}  「${G.current.r}」  ${G.current.m}`;
  [...D.answers.children].forEach((b) => {
    b.classList.add("locked");
    if (b.textContent === G.current.m) b.classList.add("correct");
  });
  resolveWrong("timeout");
}

function resolveCorrect() {
  G.scene = "resolving";
  G.streak++;
  Audio0.correct();
  player.trigger("attack");
  // impact mid-swing
  setTimeout(() => {
    enemy.trigger("hit");
    Audio0.slash(); Audio0.hit();
    shake = 10;
    G.enemyHits = Math.max(0, G.enemyHits - 1);
    updateHpBars();
    showFlash(G.enemyHits <= 0 ? "撃破！" : "命中！", "#7fe3a3");
  }, 230);
  setTimeout(() => {
    D.quiz.classList.add("hidden");
    if (G.enemyHits <= 0) enemyDefeated();
    else startRound();
  }, 1300);
}

function resolveWrong(kind) {
  G.scene = "resolving";
  G.streak = 0;
  Audio0.wrong();
  enemy.trigger("attack");
  setTimeout(() => {
    player.trigger("hit");
    Audio0.slash(); Audio0.hit();
    shake = 12;
    G.playerHp = Math.max(0, G.playerHp - G.enemy.dmg);
    updateHpBars();
    showFlash(kind === "timeout" ? "時間切れ" : "被弾！", "#ff8a8a");
  }, 230);
  setTimeout(() => {
    D.quiz.classList.add("hidden");
    if (G.playerHp <= 0) gameOver();
    else startRound();
  }, 1300);
}

function enemyDefeated() {
  enemy.trigger("defeat");
  Audio0.win();
  const next = G.enemyIndex + 1;
  setTimeout(() => {
    if (next >= ENEMIES.length) victory();
    else {
      // small heal reward between fights
      G.playerHp = clamp(G.playerHp + 20, 0, G.playerMaxHp);
      updateHpBars();
      player.trigger("win");
      setTimeout(() => beginEnemy(next), 700);
    }
  }, 1400);
}

function victory() {
  G.scene = "victory";
  if (G.streak > G.best) { G.best = G.streak; localStorage.setItem("kanjiDuelBest", String(G.best)); }
  player.trigger("win");
  Audio0.win();
  D.msgStamp.textContent = "勝利";
  D.msgTitle.textContent = "天下無双";
  D.msgSub.textContent = "VICTORY · UNRIVALLED";
  D.msgBody.style.display = "block";
  D.msgBody.innerHTML = `All three warriors have fallen. The pass is yours, samurai.<br/><br/>
    <b>Remaining vigor:</b> ${G.playerHp} / ${G.playerMaxHp}<br/>
    <b>Best streak:</b> ${G.best}`;
  D.msgBtn.textContent = "再 · DUEL AGAIN";
  D.msg.classList.remove("hidden");
}

function gameOver() {
  G.scene = "gameover";
  if (G.streak > G.best) { G.best = G.streak; localStorage.setItem("kanjiDuelBest", String(G.best)); }
  player.trigger("defeat");
  Audio0.lose();
  D.msgStamp.textContent = "敗北";
  D.msgTitle.textContent = "無念";
  D.msgSub.textContent = "DEFEAT";
  D.msgBody.style.display = "block";
  D.msgBody.innerHTML = `You fell to <b>${G.enemy.name}</b>. Rest, study your kanji, and return.<br/><br/>
    <b>Best streak:</b> ${G.best}`;
  D.msgBtn.textContent = "再挑戦 · TRY AGAIN";
  D.msg.classList.remove("hidden");
}

/* ---------------- Buttons ---------------- */
document.getElementById("startBtn").addEventListener("click", startGame);
D.msgBtn.addEventListener("click", () => {
  Audio0.init();
  if (G.scene === "intro") startRound();
  else { /* victory or gameover */ D.msg.classList.add("hidden"); startGame(); }
});
document.getElementById("muteBtn").addEventListener("click", (e) => {
  Audio0.muted = !Audio0.muted;
  e.currentTarget.textContent = Audio0.muted ? "♪̸" : "♪";
  e.currentTarget.style.opacity = Audio0.muted ? 0.5 : 1;
});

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
    if (G.timeLeft <= 0) { G.timerActive = false; timeout(); }
  }

  updatePetals(dt);
  player.update(dt);
  enemy.update(dt);
  if (shake > 0) shake = Math.max(0, shake - dt * 40);

  // render
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const sx = shake ? rand(-shake, shake) : 0;
  const sy = shake ? rand(-shake, shake) * 0.5 : 0;
  ctx.save();
  ctx.translate(sx, sy);

  drawBackground(now / 1000);
  const groundY = H * 0.82;
  // fighters (only once a duel has begun / title shows them too for flavor)
  player.draw(ctx, W * 0.27, groundY);
  enemy.draw(ctx, W * 0.73, groundY);

  // petals on top
  for (const p of petals) drawPetal(p);

  ctx.restore();
  requestAnimationFrame(loop);
}

/* ---------------- Boot ---------------- */
resize();
initPetals();
// give player & first enemy sensible look on the title screen
enemy.palette = ENEMIES[0].palette;
enemy.ornament = ENEMIES[0].ornament;
requestAnimationFrame((t) => { last = t; loop(t); });
