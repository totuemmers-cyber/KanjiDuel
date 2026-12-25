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
    tempo() { return 82 + this.intensity * 5; },    // escalates per enemy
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
      if (this.intensity >= 3 && n !== null) this.pluck(this.root * 2 * Math.pow(2, n / 12), t, 0.22, 0.05, "sawtooth"); // shamisen octave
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

/* ---------------- Game state ---------------- */
const BEST_KEY = "kanjiDuelBest", FOES_KEY = "kanjiDuelFoes", MUTE_KEY = "kanjiDuelMuted";
const G = {
  scene: "title",        // title | intro | duel | resolving | lesson | gameover | victory
  run: 0,                // counts the runs; delayed steps of an earlier run do nothing
  playerMaxHp: 100,
  playerHp: 100,
  lineup: [],            // the five enemies of this run, one per level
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
  playerHp: byId("playerHp"), enemyHp: byId("enemyHp"), enemyLabel: byId("enemyLabel"), enemyFace: byId("enemyFace"),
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
  D.playerTag.classList.toggle("low", G.playerHp <= (G.enemy ? G.enemy.dmg : 0));     // one more blow
  D.playerTag.classList.toggle("out", G.playerHp <= 0);
  D.enemyTag.classList.toggle("out", G.enemyHits <= 0);
  showStreak(G.streak);
}
/* crest, colours, name and one segment for each hit the enemy takes */
function showEnemyHud(i) {
  const cfg = G.lineup[i], colors = cfg.colors;
  [["--foe", colors.foe], ["--foe-deep", colors.deep], ["--foe-glow", colors.glow]].forEach(([k, v]) => D.hud.style.setProperty(k, v));
  [["--foe-slab", colors.slab], ["--foe-under", colors.under], ["--foe-name", colors.name]].forEach(([k, v]) => D.msg.style.setProperty(k, v));
  fill(D.enemyFace, ...cfg.crest.map((shape) => {
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    for (const [k, v] of Object.entries(shape)) p.setAttribute(k, v);
    return p;
  }));
  const romaji = cfg.sub.split(" · ")[0];
  D.enemyLabel.classList.toggle("long", romaji.length > 5);     // a narrow screen shows the kanji alone then
  fill(D.enemyLabel, ja(cfg.name), en(romaji));
  fill(D.enemyCuts, ...Array.from({ length: cfg.hits }, () => node("i")));
  const pips = node("div", "pips");
  fill(pips, ...G.lineup.map((_, n) => node("i", n < i ? "won" : n === i ? "now" : "")));
  fill(D.roundBanner, node("div", "", cfg.level.toUpperCase()), pips);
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
  if (G.run) G.lineup = drawLineup();         // the first run has the enemy already waiting on the title screen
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

/* One enemy per level, N5 to N1, drawn at random; none is met again in the very next run. */
function drawLineup() {
  const last = (Store.get(FOES_KEY) || "").split(",");
  const lineup = LEVELS.map((level) => {
    const all = FOES.filter((f) => f.level === level.id), fresh = all.filter((f) => !last.includes(f.id));
    const foe = choice(fresh.length ? fresh : all), t = TEMPER[foe.temper];
    return { ...foe, hits: level.hits, dmg: level.dmg + t.dmg, timer: level.timer + t.timer, alike: level.alike, levels: [level.id] };
  });
  Store.set(FOES_KEY, lineup.map((f) => f.id).join());
  return lineup;
}

function setEnemy(i) {
  const cfg = G.lineup[i];
  enemy = new Fighter("R");
  enemy.foe = cfg;
  enemy.palette = cfg.palette;
  enemySize = cfg.size || 1;
}

function showMessage({ kind, stamp, level, title, sub, button, body }) {
  // start from the hidden state without a transition: one message may follow another
  D.msg.classList.add("hidden", "swap");
  D.msg.setAttribute("data-kind", kind);
  D.msg.classList.toggle("end", kind !== "intro");
  D.msgTitle.setAttribute("data-len", String(title.length));
  void D.msg.offsetWidth;
  D.msg.classList.remove("swap");
  D.msgStamp.textContent = stamp;
  D.msgTitle.textContent = title;
  fill(D.msgSub, ...(level ? [en(level, "level")] : []), en(sub));
  fill(D.msgBody, ...body);
  D.msgBody.scrollTop = 0;
  setButton(D.msgBtn, ...button);
  D.msg.classList.remove("hidden");
  D.msgBtn.focus({ preventScroll: true });
}

function beginEnemy(i) {
  G.enemyIndex = i;
  const cfg = G.lineup[i];
  G.enemy = cfg;
  G.enemyMaxHits = cfg.hits;
  G.enemyHits = cfg.hits;
  setEnemy(i);
  Audio0.music.setIntensity(i);     // music escalates with each foe
  showEnemyHud(i);
  updateHpBars();
  enter("intro");
  showMessage({ kind: "intro", stamp: ["第一", "第二", "第三", "第四", "最後"][i] + "の敵", level: cfg.level.toUpperCase(), title: cfg.name, sub: cfg.sub, button: ["参", `FACE ${cfg.call}`], body: [node("p", "", cfg.intro)] });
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
    if (next >= G.lineup.length) { victory(); return; }
    // small heal reward between fights
    G.playerHp = clamp(G.playerHp + 25, 0, G.playerMaxHp);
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
    body: runSummary(node("p", "", `All five have fallen, from N5 to N1. The road is yours, samurai — with ${G.playerHp} vigor left.`)) });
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
G.lineup = drawLineup();
setEnemy(0);              // the first enemy already waits on the title screen
requestAnimationFrame((t) => { last = t; loop(t); });
