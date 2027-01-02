/* ============================================================
   Kanji Duel — game engine
   Turn-based samurai duel. Answer the question on the slip to strike.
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
  const oldW = W, oldH = H;
  DPR = Math.min(window.devicePixelRatio || 1, 2.5);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = Math.round(W * DPR);
  canvas.height = Math.round(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (oldW && oldH) for (const p of petals) { p.x *= W / oldW; p.y *= H / oldH; }      // the leaves fill the turned screen as well
  // 1% of the height that is really visible: vh counts the part behind Safari's bars as well
  document.documentElement.style.setProperty("--vh", H / 100 + "px");
  // Tall, narrow windows (phone held upright, iPad Split View): fighters above, answers below.
  // The same condition as the "narrow" media query in duel.css.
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
const BEST_KEY = "kanjiDuelBest", STREAK_KEY = "kanjiDuelStreak", FOES_KEY = "kanjiDuelFoes", MUTE_KEY = "kanjiDuelMuted", ECHO_KEY = "kanjiDuelEcho";
const stored = (key) => Math.max(0, parseInt(Store.get(key) || "0", 10) || 0);
const G = {
  scene: "title",        // title | intro | duel | waiting (paused in a question) | resolving | lesson | gameover | victory
  run: 0,                // counts the runs; delayed steps of an earlier run do nothing
  playerMaxHp: 100,
  playerHp: 100,
  drawn: true,           // the line-up already waits on the title screen
  lineup: [],            // the five enemies of this run, one per level
  enemyIndex: 0,
  enemy: null,
  enemyHits: 0,
  enemyMaxHits: 0,
  get streak() { return Progress.streak; }, set streak(n) { Progress.streak = n; },     // goes on from run to run, only a miss ends it
  get best() { return Progress.best; }, set best(n) { Progress.best = n; },              // the record
  asked: 0, right: 0,
  time: 0,               // seconds of this run with a question open: breaks and lessons cost nothing
  echo: null,            // the echo beside this question, see Echoes in learn.js
  echoTold: false,       // the player has read what an echo is
  ranked: true,          // every question of this run had the usual fuse: only then it counts for the high scores
  score: null,           // { run, place } among the high scores, once the last enemy is beaten
  longest: 0,            // the longest streak reached in this run
  missed: new Map(),     // kanji missed in this run, in order
  missedWords: new Map(),         // and the word, where its reading was missed
  mended: new Set(),     // missed before, right in this run
  road: "n5",
  before: { met: 0, known: 0, best: 0 },   // to show what the run added
  // round
  current: null,         // the kanji asked
  question: null,        // { x, kind, word }, see Picker.next in learn.js
  answered: false,
  readyAt: 0,            // taps before this moment belong to the previous screen
  timeLeft: 0,
  timeMax: 0,
  fuse: "usual",         // the fuse of this question, see settings.js
  timerActive: false,
  eased: false,          // this question was given a last second after a break
  pressedAt: -1e4,       // when a finger last came down on an answer
  reviewLeft: 0,         // seconds until the duel goes on by itself; 0 = it waits for the player
  reviewMax: 0,
};

const TAP_GUARD = 400;   // ms a new screen ignores taps, so a double tap does not press two buttons
/* ms. right, first, study: how long the answer stays after a hit, after the first one ever for this kanji,
   and the lesson after a miss, unless paused */
const PACE = { impact: 230, right: 3000, first: 4000, lesson: 1100, study: 8000, fall: 1400, bow: 700 };

/* What each kind of question shows on its slip, and the seconds it gets on top of the enemy's time. */
const ASKS = {
  meaning: { seal: "意", label: "MEANING?", extra: 0 },
  reading: { seal: "読", label: "READING?", extra: 2 },
  kanji: { seal: "字", label: "KANJI?", extra: 1 },
};
const LONGER = 2;        // how many times the usual time the long fuse burns
const HURRY = 0.25;      // the last share of the fuse: it glows red, and an echo makes room
const LATE_TAP = 300;    // ms a finger already on an answer may take to lift after time ran out

const player = new Fighter("L");
let enemy = new Fighter("R");
let enemySize = 1;
let enemyAt = RIGHT;     // the share of the width where the enemy stands now; aside while its name band is up

/* ---------------- DOM refs ---------------- */
const byId = (id) => document.getElementById(id);
const D = {
  app: byId("app"), title: byId("titleScreen"), startBtn: byId("startBtn"),
  msg: byId("msgScreen"), msgStamp: byId("msgStamp"), msgTitle: byId("msgTitle"), msgSub: byId("msgSub"),
  msgBody: byId("msgBody"), msgBtn: byId("msgBtn"), homeBtn: byId("homeBtn"),
  waitBtn: byId("waitBtn"), waitScreen: byId("waitScreen"), waitTitle: byId("waitTitle"), waitText: byId("waitText"), resumeBtn: byId("resumeBtn"), leaveBtn: byId("leaveBtn"),
  quiz: byId("quiz"), echo: byId("echo"), ask: byId("ask"), askCopy: byId("askCopy"), kanjiChar: byId("kanjiChar"), answers: byId("answers"),
  lessonKanji: byId("lessonKanji"), lessonMeaning: byId("lessonMeaning"), lessonReadings: byId("lessonReadings"),
  lessonWords: byId("lessonWords"), lessonPicked: byId("lessonPicked"), lessonBtn: byId("lessonBtn"),
  pauseBtn: byId("pauseBtn"), pauseFuse: byId("pauseFuse"), holdBtn: byId("holdBtn"), holdFuse: byId("holdFuse"), holdText: byId("holdText"),
  playerHp: byId("playerHp"), enemyHp: byId("enemyHp"), enemyLabel: byId("enemyLabel"), enemyFace: byId("enemyFace"),
  timerRing: byId("timerRing"), timerTrack: byId("timerTrack"), timerSpark: byId("timerSpark"), kanjiCopy: byId("kanjiCopy"),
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
/* read out by screen readers, never shown; Japanese parts as ja(...) */
function say(...parts) { fill(D.status, ...parts.map((x) => (typeof x === "string" ? en(x) : x))); }
const firstReading = (kanji) => (kanji.kun[0] || kanji.on[0] || "").replace(".", "");

/* side "L" or "R": the word stands above the fighter who was hit */
function showFlash(text, side, color) {
  D.flash.textContent = text;
  D.flash.style.color = color;
  D.flash.style.left = (side === "L" ? LEFT : RIGHT) * 100 + "%";
  D.flash.setAttribute("data-side", side);
  D.flash.classList.remove("show");
  void D.flash.offsetWidth;
  D.flash.classList.add("show");
}

/* ---- The slip ---- */
const WIDE = 1.4;        // words and English get a wider slip than a single kanji
/* Split the text into rows and find the largest type, in slip units (--cw), that fits. */
function wordRows(word) {
  const c = Array.from(word), per = c.length < 5 ? c.length : Math.ceil(c.length / 2);
  return { rows: c.length < 5 ? [word] : [c.slice(0, per).join(""), c.slice(per).join("")], size: Math.min(0.56, 1.06 / per) };
}
function englishRows(text) {
  const words = text.replace(/ \//g, "\u00a0/").split(" ");      // a slash never starts a row
  for (let size = 0.26; ; size -= 0.01) {
    const most = Math.floor(1.05 / size / 0.47), rows = [];      // 0.47: about a letter's width
    for (const w of words) {
      if (rows.length && (rows[rows.length - 1] + " " + w).length <= most) rows[rows.length - 1] += " " + w;
      else rows.push(w);
    }
    if (size < 0.1 || (rows.every((x) => x.length <= most) && rows.length * size * 1.1 < 0.5)) return { rows, size };
  }
}
function fillSlip(q) {
  const { x, kind } = q, wide = kind === "meaning" ? 1 : WIDE;
  const text = kind === "meaning" ? { rows: [x.k], size: 0.75 } : kind === "reading" ? wordRows(q.word[0]) : englishRows(x.m);
  // twice the same: once it is cut, the lower half is another slip
  for (const [ask, face] of [[D.ask, D.kanjiChar], [D.askCopy, D.kanjiCopy]]) {
    fill(ask, ja(ASKS[kind].seal, "seal"), en(ASKS[kind].label));
    fill(face, ...text.rows.map((row) => node("span", "row", row, kind === "kanji" ? "en" : "ja")));
    if (kind === "kanji") face.appendChild(ja(firstReading(x), "hintReading"));
    face.style.setProperty("--size", String(text.size));
  }
  // a screen reader would speak the word, and that is the answer
  D.kanjiChar.setAttribute("aria-hidden", String(kind === "reading"));
  D.quiz.setAttribute("data-kind", kind);
  D.quiz.style.setProperty("--wide", String(wide));
  // letters differ in width, and every device has its own font: the rows are measured in the end
  const widest = Math.max(...[...D.kanjiChar.children].map((row) => row.offsetWidth)), room = D.kanjiChar.clientWidth;
  if (kind === "kanji" && widest > room) [D.kanjiChar, D.kanjiCopy].forEach((face) => face.style.setProperty("--size", String(text.size * room / widest)));
  // the fuse is drawn anew for the wider slip: stretching it would bend the spark
  const w = 100 * wide, rim = `M${w / 2} 3.6H${w - 11.6}L${w - 3.6} 11.4V106.6L${w - 11.6} 114.4H11.6L3.6 106.6V11.4L11.6 3.6Z`;
  D.timerRing.setAttribute("viewBox", `0 0 ${w} 118`);
  [D.timerTrack, D.timerArc, ...D.timerSpark.children].forEach((path) => path.setAttribute("d", rim));
}
function sayQuestion() {
  const { x, kind, word } = G.question, options = [];
  [...D.answers.children].forEach((b, i) => options.push(` ${i + 1} `, node("span", "", b.option.text, b.option.lang)));
  if (kind === "meaning") say("What does ", ja(x.k), " mean?", ...options);
  else if (kind === "reading") say(`How is this word read? It means ${word[2]}.`, ...options);
  else say(`Which kanji means ${x.m}, `, ja(firstReading(x)), "?", ...options);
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
  fill(D.roundBanner, D.roundLevel = node("div", "", Picker.title(cfg.levels)), pips);
}
/* ---------------- Flow ---------------- */
function later(ms, step) {
  const run = G.run;
  setTimeout(() => { if (run === G.run) step(); }, ms);
}
let turns = 0;           // counts the screens, so that a finger from an earlier one presses nothing
function enter(scene) {
  turns++; G.scene = scene; G.readyAt = performance.now() + TAP_GUARD;
  D.app.setAttribute("data-scene", scene);         // duel.css shows the pause diamond by it
}
const ready = () => performance.now() >= G.readyAt;

function startGame() {
  Audio0.init();
  if (!G.drawn) G.lineup = drawLineup();
  G.drawn = false;
  G.lastFoes = G.lineup.map((f) => f.id); Store.set(FOES_KEY, G.lastFoes.join());
  Music.start(Audio0.ctx, bossOf(G.lineup));
  G.run++;
  G.timerActive = false;
  G.reviewLeft = 0;
  G.playerHp = G.playerMaxHp;
  G.asked = 0; G.right = 0; G.time = 0; G.longest = 0; G.ranked = true; G.score = null;
  G.missed = new Map(); G.missedWords = new Map(); G.mended = new Set();
  Echoes.startRun();
  G.road = Roads.current;
  G.before = { met: Progress.met(upTo(G.road)), known: Progress.known(upTo(G.road)), best: G.best };
  Picker.startRun(upTo(G.road));
  readStreak();
  player.trigger("idle");
  D.title.classList.add("hidden");
  const way = climb(G.road);
  G.lineup.forEach((e, i) => { e.levels = way[i]; });
  beginEnemy(0);
}
/* The theme of the title screen. A browser gives out no sound before the first tap or key: until then the
   song waits at its first note, and the note button glows. The song of the coming run is loaded meanwhile. */
function titleMusic() {
  Audio0.init();
  if (Audio0.ctx) Audio0.ctx.onstatechange = showMuted;
  if (Audio0.ctx) Music.start(Audio0.ctx, "title", bossOf(G.lineup)); else Music.prepare(bossOf(G.lineup));
  showMuted();
}

/* back to the title screen, from the end of a run or in the middle of one */
function toTitle() {
  G.run++; G.timerActive = false; G.reviewLeft = 0; shake = 0;
  [D.msg, D.quiz, D.waitScreen].forEach((e) => e.classList.add("hidden"));
  D.quiz.classList.remove("held", "running");
  D.flash.classList.remove("show");
  G.enemyIndex = 0;                                // the place behind the title screen
  G.lineup = drawLineup(); setEnemy(0); titleMusic();
  G.drawn = true;
  player.trigger("idle");
  enter("title");
  Title.refresh();
  D.title.classList.remove("hidden");
  D.startBtn.focus({ preventScroll: true });
}

/* One enemy per level, N5 to N1, drawn at random; none is met again in the very next run. */
function drawLineup() {
  const last = G.lastFoes || (Store.get(FOES_KEY) || "").split(",");
  return LEVELS.map((level) => {
    const all = FOES.filter((f) => f.level === level.id), fresh = all.filter((f) => !last.includes(f.id));
    const foe = choice(fresh.length ? fresh : all), t = TEMPER[foe.temper];
    return { ...foe, hits: level.hits, dmg: level.dmg + t.dmg, timer: level.timer + t.timer, alike: level.alike, levels: [[level.id]] };
  });
}

/* The N1 boss at the end of the run decides its music. */
const bossOf = (lineup) => lineup[lineup.length - 1].id;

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
  // the focus goes to the button: a screen reader hears the rest from here, without the long list of missed kanji
  const list = body.findIndex((e) => e.tagName === "UL");
  const lines = (list < 0 ? body : body.slice(0, list - 1)).filter((e) => e.tagName !== "TABLE").flatMap((e) => (e.tagName === "DIV" ? [...e.children] : [e]));
  say(ja(title), `. ${level ? level + ". " : ""}${sub}. `, lines.map((e) => e.textContent.replace(/[.:]$/, "")).join(". ") + ".");
  D.msgBtn.focus({ preventScroll: true });
}

function beginEnemy(i) {
  G.enemyIndex = i;
  const cfg = G.lineup[i];
  G.enemy = cfg;
  G.enemyMaxHits = cfg.hits;
  G.enemyHits = cfg.hits;
  setEnemy(i);
  Echoes.meet(i);
  Music.level(i);                   // the music escalates with each enemy
  showEnemyHud(i);
  updateHpBars();
  enter("intro");
  showMessage({ kind: "intro", stamp: ["第一", "第二", "第三", "第四", "最後"][i] + "の敵", level: Picker.title(cfg.levels), title: cfg.name, sub: cfg.sub, button: ["参", `FACE ${cfg.call}`], body: [node("p", "", cfg.intro)] });
  Audio0.gong();
}

function startRound() {
  enter("duel");
  G.answered = false;
  fingers.forEach((b, id) => fingers.set(id, null));     // a finger still resting on an answer meant the last question
  D.msg.classList.add("hidden");
  const cfg = G.enemy;
  const q = G.question = Picker.next(cfg.levels, G.enemyIndex);
  G.current = q.x;
  D.roundLevel.textContent = q.x.lvl.toUpperCase();
  // before the slip is filled: its text is measured there, and while a lesson is up the slip has no width
  D.quiz.classList.remove("hidden", "teaching", "done", "won", "hurry", "held");
  fillSlip(q);
  const options = buildAnswers(q, [q.x.lvl], cfg.alike);
  fill(D.answers, ...options.map((option, i) => {
    const b = node("button", "answer");
    b.type = "button";
    b.option = option;
    b.lang = option.lang;                          // on the button, as its two halves after a miss repeat the text
    b.setAttribute("data-m", option.text);
    b.classList.toggle("long", option.text.length > (option.lang === "ja" ? 8 : 18));
    fill(b, node("span", "key", String(i + 1)), node("span", "meaning", option.text));
    b.appendChild(node("span", "mark"));
    b.addEventListener("click", () => onAnswer(option));
    return b;
  }));
  lightFuse();
  showEcho(G.ranked ? Echoes.next(q, options, G.enemyHits) : null);      // echoes change the time, and that counts for nothing then
  replay(D.quiz, "thrown");
  sayQuestion();
  // timer
  G.eased = false;
  G.pressedAt = -1e4;
  G.timerActive = true;
  player.trigger("idle");
  enemy.trigger("idle");
  if (G.echo && !G.echoTold) { G.echoTold = true; Store.set(ECHO_KEY, "1"); hold(); showBreak("echo"); }     // once: what is this?
}

/* The fuse of this question, as the player has set it; share: how much of it is left. */
function lightFuse(share = 1) {
  G.fuse = Settings.fuse;
  if (G.fuse !== "usual") G.ranked = false;
  G.timeMax = (G.enemy.timer + ASKS[G.question.kind].extra) * (G.fuse === "long" ? LONGER : 1);
  G.timeLeft = G.timeMax * share;
  D.quiz.classList.toggle("nofuse", G.fuse === "none");
}

/* ---- an echo: a small slip beside the question, see Echoes in learn.js ---- */
function showEcho(echo) {
  G.echo = echo;
  D.quiz.classList.toggle("echoing", !!echo);
  D.echo.className = echo ? "" : "gone";
  if (!echo) { fill(D.echo); return; }
  fill(D.echo, node("div", "echoWord", echo.text, echo.lang), ...echo.options.map((option, i) => {
    const b = node("button", "echoBtn");
    b.type = "button"; b.tabIndex = -1; b.option = option;
    fill(b, node("span", "key", "←→"[i]), node("span", "echoText", option.text, option.lang));
    b.addEventListener("click", () => onEcho(option));
    return b;
  }));
}
/* It changes the time and nothing else; the question stays open, and its clock runs on. */
function onEcho(option) {
  const echo = G.echo;
  if (G.scene !== "duel" || !echo || echo.done || !ready() || G.timeLeft <= G.timeMax * HURRY) return;
  echo.done = true;
  if (option.right) Echoes.cut++; else Echoes.wrong++;
  Audio0.echo(option.right);
  const [word, ...buttons] = D.echo.children;
  buttons.forEach((b) => { b.disabled = true; b.classList.add(b.option.right ? "correct" : b.option === option ? "wrong" : "other"); });
  word.lang = "en";
  fill(word, ja("残心 ", "zanshin"), en(`${option.right ? "−" : "+"}${ECHO_SECONDS} s`));
  D.echo.className = option.right ? "told good" : "told bad";
}

/* ---- a break in the middle of a question: slip and answers are blank, so it gives no time to think ---- */
const BREAKS = {
  pause: ["小休止", "PAUSED", "The kanji is covered and the fuse stands still. If you leave, what you learned is kept."],
  echo: ["残心", "ECHO", `Kanji you got right in this run come back as echoes. Tap the match while the question is open: right takes ${ECHO_SECONDS} seconds off your time, wrong adds ${ECHO_SECONDS}. Ignoring an echo costs nothing.`],
};
function showBreak(kind) {
  const [jaText, enText, text] = BREAKS[kind];
  fill(D.waitTitle, ja(jaText), en(" · " + enText));
  D.waitText.textContent = text;
  D.waitScreen.setAttribute("aria-label", enText === "ECHO" ? "Echo" : "Paused");
}
function hold() {
  if (G.scene !== "duel") return;
  G.timerActive = false;
  enter("waiting");
  showBreak("pause");
  D.quiz.classList.add("held");
  D.waitScreen.classList.remove("hidden");
  D.resumeBtn.focus({ preventScroll: true });
}
/* the same question again, thrown anew, with the time that was left: once at least a second of it, as no tap
   counts at first */
function resume() {
  if (G.scene !== "waiting" || !ready()) return;
  enter("duel");
  if (G.fuse !== Settings.fuse) { lightFuse(G.timeLeft / G.timeMax); if (!G.ranked) showEcho(null); }      // changed during the break
  if (G.timeLeft < 1 && !G.eased) { G.timeLeft = 1; G.eased = true; }
  D.waitScreen.classList.add("hidden");
  D.quiz.classList.remove("held");
  replay(D.quiz, "thrown");
  sayQuestion();
  G.timerActive = true;
}

/* picked: the option chosen, or null when time ran out */
function onAnswer(picked) {
  if (G.scene !== "duel" || G.answered || (picked && !ready())) return;
  if (picked && ![...D.answers.children].some((b) => b.option === picked)) return;      // from an earlier question
  const target = G.current;
  const correct = !!picked && picked.right;
  G.answered = true;
  G.timerActive = false;
  enter("resolving");
  D.quiz.classList.add("done");        // the talisman rises, the way is clear for the blow
  if (picked) Audio0.select();
  [...D.answers.children].forEach((b) => {
    b.disabled = true;
    b.classList.add("locked");
    if (b.option === picked) b.classList.add("picked");
    if (b.option.right) b.classList.add("correct");
    else if (b.option === picked) b.classList.add("wrong");
  });
  G.asked++;
  const was = Progress.status(target.k);
  Progress.record(target.k, correct, G.question.kind);
  Echoes.answered(target.k, correct);
  readStreak();
  if (correct && was === "missed") G.mended.add(target.k);
  if (correct) resolveCorrect(target, was === "new");
  else resolveWrong(target, picked);
}
function timeout() { onAnswer(null); }

/* Another tab may have gone on with the streak, or ended it. What could not be saved lives only here. */
function readStreak() { if (!Store.failed.has(STREAK_KEY)) G.streak = stored(STREAK_KEY); }
function setStreak(n) {
  G.streak = n;
  Store.set(STREAK_KEY, String(n));
  G.longest = Math.max(G.longest, n);
  G.best = Math.max(G.best, stored(BEST_KEY));     // another tab may have a longer one
  if (G.streak > G.best) { G.best = G.streak; Store.set(BEST_KEY, String(G.best)); }
}

/* for the reset in the progress book */
function forgetStreak() { G.best = G.streak = 0; Store.set(BEST_KEY, "0"); Store.set(STREAK_KEY, "0"); G.echoTold = false; Store.set(ECHO_KEY, ""); }

/* Nothing is written on the screen: the marked answer says it, and Pause brings readings and words for as long as wanted. */
function resolveCorrect(target, first) {
  G.right++;
  setStreak(G.streak + 1);
  Audio0.correct();
  D.quiz.classList.add("won");
  const { kind, word } = G.question;
  say("Correct. ", ...(kind === "reading" ? [ja(`${word[0]}、${word[1]}`), `, ${word[2]}. `] : []), ja(`${target.k}、${readingText(target)}`), `, ${target.m}.`);
  player.trigger("attack");
  // counted at once: on a page that stalls, a tap may be handled before the blow below is shown, and it goes by this
  G.enemyHits = Math.max(0, G.enemyHits - 1);
  if (G.enemyHits <= 0 && G.enemyIndex + 1 >= G.lineup.length) rankRun();      // the run is won, even if the page is closed now
  // impact mid-swing
  later(PACE.impact, () => {
    if (enemy.state !== "defeat") enemy.trigger("hit");      // after such a tap it is falling already
    Audio0.blow();
    shake = 10;
    updateHpBars();
    showFlash(G.enemyHits <= 0 ? "撃破！" : "命中！", "R", "#8ff0b4");
  });
  startReview(first ? PACE.first : PACE.right);
}

function resolveWrong(target, picked) {
  setStreak(0);
  G.missed.set(target.k, target);
  if (G.question.word) G.missedWords.set(target.k, G.question.word);
  Audio0.wrong();
  enemy.trigger("attack");
  later(PACE.impact, () => {
    player.trigger("hit");
    Audio0.blow(true);
    shake = 12;
    G.playerHp = Math.max(0, G.playerHp - G.enemy.dmg);
    updateHpBars();
    showFlash(picked ? "不覚！" : "時間切れ", "L", "#ff9a8f");
  });
  later(PACE.lesson, () => {
    if (G.playerHp <= 0) enemy.trigger("win");     // it was the last blow; the pose stays behind the defeat screen
    showLesson(target, picked);
    if (picked) { startReview(PACE.study); showHold(); }     // time ran out: nobody may be there, so it waits
  });
}

/* ---- review: the answer stays for a moment, then the duel goes on; Pause keeps it ---- */
function startReview(ms) { G.reviewLeft = G.reviewMax = ms / 1000; }
function pauseReview() {
  if (!G.reviewLeft || !ready()) return;
  G.reviewLeft = 0;
  if (G.scene === "resolving") showLesson(G.current, [...D.answers.children].find((b) => b.option.right).option);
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

/* "You chose ...": what the chosen button belongs to */
function pickedNodes(picked) {
  const { x, word } = picked, chose = [en("You chose "), node("b", "", picked.text, picked.lang), en(" — that is ")];
  if (G.question.kind === "reading") {
    const whole = en("", "whole"); fill(whole, ja(word[0], "pickedKanji"), en(","));
    return [...chose, whole, en(` ${word[2]}`)];
  }
  if (G.question.kind === "kanji") return [...chose, en(x.m)];
  return [...chose, ja(x.k, "pickedKanji")];
}
/* What was asked with its answer, then the kanji with its readings and words:
   after a miss, and when the player pauses. */
function showLesson(target, picked) {
  enter("lesson");
  const word = G.question.word, asked = node("div", "askedWord");
  D.lessonKanji.textContent = target.k;
  asked.classList.toggle("long", !!word && word[0].length > 6);
  if (word) fill(asked, ja(word[0], "word"), ja(word[1], "kana"), en(word[2]));
  fill(D.lessonMeaning, ...(word ? [asked] : []), node("div", "means", target.m));
  fill(D.lessonReadings, ...readingNodes(target));
  fill(D.lessonWords, ...target.w.filter((w) => !word || w[0] !== word[0]).map(wordNode));
  D.lessonPicked.classList.toggle("good", !!picked && picked.right);
  if (picked && picked.right) fill(D.lessonPicked, en("You were right."));
  else if (picked) fill(D.lessonPicked, ...pickedNodes(picked));
  else fill(D.lessonPicked, en("Time ran out."));
  D.quiz.classList.add("teaching");
  showHold();
  say(picked && picked.right ? "Right. " : picked ? "Wrong. " : "Time ran out. ", ...(word ? [ja(`${word[0]}、${word[1]}`), `, means ${word[2]}. `] : []),
    ja(`${target.k}、${readingText(target)}`), `, means ${target.m}.`);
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

/* "6 to go today", or "done for today · 12 tomorrow", for the kanji of this road */
function dayText() {
  const { left, waiting } = Progress.daily(upTo(G.road)), day = today(), days = new Map();
  if (left) return [`${left} to go today`];
  for (const x of Progress.of(upTo(G.road))) {
    const e = Progress.kanji[x.k];
    if (e && e.due > day) days.set(e.due, (days.get(e.due) || 0) + 1);
  }
  const next = waiting ? day + 1 : Math.min(...days.keys()), wait = next - day, n = Math.min(DAILY, waiting + (days.get(next) || 0));
  return ["done for today", n && `${n} ${wait === 1 ? "tomorrow" : `in ${wait} days`}`];
}

/* The end of a run: how it ended, what it brought, its place among the best, and every kanji missed in it. */
function runSummary(ending, ...score) {
  const all = upTo(G.road), met = Progress.met(all), known = Progress.known(all), total = Progress.of(all).length;
  const change = (n) => (n > 0 ? ` (+${n})` : n < 0 ? ` (−${-n})` : "");
  const stat = (label, n, of = "") => { const p = node("p", "stat"), v = node("span"); fill(v, en(String(n), "n"), en(of, "of")); fill(p, node("b", "", label + " "), v); return p; };
  const stats = node("div", "stats");
  fill(stats,
    stat(`${G.road === "n5" ? "" : "Up to "}${G.road.toUpperCase()}, this run:`, G.right, ` of ${G.asked} right`),
    stat("Longest streak:", G.longest, G.best > G.before.best ? " a new record" : ` record ${G.best}`),
    stat("Kanji met:", met, ` of ${total}${change(met - G.before.met)}`),
    stat("Known:", known, change(known - G.before.known)));
  const gains = [G.mended.size && `${G.mended.size} put right`, ...dayText(), G.streak > 1 && `your streak of ${G.streak} goes on`].filter(Boolean).join(" · ");
  const lost = notKept("in the progress book"), body = [ending, ...(lost ? [node("p", "warning", lost)] : []), stats, ...score];
  if (gains) body.push(node("p", "gains", gains[0].toUpperCase() + gains.slice(1)));
  if (G.missed.size) {
    body.push(node("p", "missedHead", "To study — these will come back:"));
    const list = node("ul", "missed");
    fill(list, ...[...G.missed.values()].map((x) => {
      const li = node("li"), text = node("span", "missedText"), r = node("span", "missedReading"), word = G.missedWords.get(x.k);
      fill(r, ...readingNodes(x));
      fill(text, r, en(x.m));
      if (word) { const line = en("", "missedWord"); fill(line, ja(word[0]), ja(word[1], "kana"), en(word[2])); text.appendChild(line); }
      fill(li, ja(x.k, "missedKanji"), text);
      return li;
    }));
    body.push(list);
  }
  return body;
}

/* only a finished run counts, and only with the usual fuse; once */
function rankRun() {
  if (G.ranked && !G.score) G.score = Progress.addScore(G.road, G.asked - G.right, Math.max(0, G.time + Echoes.change), Echoes);
  return G.score;
}

function victory() {
  enter("victory");
  player.trigger("win");
  Audio0.win(); Music.stop(4);
  const score = G.ranked ? scoreNodes(G.road, rankRun(), Echoes.change)
    : [node("p", "scoreLine", "Not ranked: only runs with the usual fuse count for the high scores.")];
  showMessage({ kind: "victory", stamp: "勝利", title: "天下無双", sub: "VICTORY · UNRIVALLED", button: ["再", "DUEL AGAIN"],
    body: runSummary(node("p", "", G.road === "n5"
      ? `All five have fallen. The first step is yours, samurai — with ${G.playerHp} vigor left.`
      : `From N5 to ${G.road.toUpperCase()}, all five have fallen. The ascent is yours, samurai — with ${G.playerHp} vigor left.`), ...score) });
}

function gameOver() {
  enter("gameover");
  player.trigger("defeat");
  Audio0.lose(); Music.stop(3);
  const p = node("p");
  fill(p, en("You fell to "), ja(G.enemy.name, "foe"), en(". Rest, study your kanji, and return."));
  showMessage({ kind: "defeat", stamp: "敗北", title: "無念", sub: "DEFEAT", button: ["再挑戦", "TRY AGAIN"], body: runSummary(p) });
}

/* ---------------- Controls ---------------- */
function onStart() { if (G.scene === "title" && ready()) startGame(); }
function onMessageButton() {
  if (!ready()) return;
  if (G.scene === "intro") startRound();
  else if (G.scene === "gameover" || G.scene === "victory") startGame();
}
D.startBtn.addEventListener("click", onStart);
D.answers.addEventListener("pointerdown", () => { G.pressedAt = performance.now(); });
/* What each button does. A click that follows a lifted finger which was heard already (below) does nothing more. */
const TAPS = {}; let lifted = -1e4;
const heard = (e) => e.detail !== 0 && performance.now() - lifted < 600;
function onTap(id, act) { TAPS[id] = act; byId(id).addEventListener("click", (e) => { if (!heard(e)) act(e); }); }
onTap("msgBtn", onMessageButton);
onTap("homeBtn", () => { if (ready() && (G.scene === "gameover" || G.scene === "victory")) toTitle(); });
onTap("pauseBtn", pauseReview);
onTap("holdBtn", pauseReview);
onTap("waitBtn", () => { if (ready()) hold(); });
onTap("resumeBtn", resume);
onTap("leaveBtn", () => { if (G.scene === "waiting" && ready()) toTitle(); });
/* Two hands: a browser sends no click while a second finger is down, so then the lifted finger itself counts.
   It has to lift from the button it came down on: sliding off takes the choice back, as with one finger.
   A click that comes all the same finds the question answered. An echo counts as soon as it is touched: the
   finger on the answer may lift first, and that ends the question.
   The other buttons, and a tap anywhere to go on, count the same way, if the screen is still the one the
   finger came down on and the finger has not been dragged. */
const fingers = new Map(); let together = false;
const DRAG = 10;         // px a finger may wander in a tap
const tapState = () => [turns, G.scene, G.readyAt, Help.open, Book.open].join();
function tapOf(e) {
  if (!e || !e.closest) return null;
  for (const id in TAPS) { const b = e.closest("#" + id); if (b) return b; }
  return (G.scene === "resolving" || G.scene === "lesson") && e.closest("#app") ? D.app : null;
}
D.app.addEventListener("pointerdown", (e) => {
  if (e.isPrimary) { fingers.clear(); together = false; }        // the first finger: nothing older can still be down
  lifted = -1e4;
  const on = (what) => (e.target && e.target.closest ? e.target.closest(what) : null), echo = on(".echoBtn"), answer = on(".answer");
  fingers.set(e.pointerId, answer && G.scene === "duel" ? answer : { b: tapOf(e.target), state: tapState(), x: e.clientX, y: e.clientY });
  if (fingers.size > 1) together = true;
  if (echo) onEcho(echo.option);
});
D.app.addEventListener("pointerup", (e) => {
  const f = fingers.get(e.pointerId); fingers.delete(e.pointerId);
  if (!f || !together) return;
  const at = document.elementFromPoint(e.clientX, e.clientY);       // e.target stays the button that was pressed
  if (f.option) { if (at && at.closest(".answer") === f) onAnswer(f.option); return; }
  const b = f.b; if (b || tapOf(at)) lifted = performance.now();
  if (!b) return;
  if (b.disabled || f.state !== tapState() || Math.hypot(e.clientX - f.x, e.clientY - f.y) > DRAG || tapOf(at) !== b) return;
  if (b === D.app) onSkip(e); else TAPS[b.id]({ detail: 1, target: b });
});
D.app.addEventListener("pointercancel", (e) => { fingers.delete(e.pointerId); });
/* After a right answer, and in a paused lesson, a tap anywhere goes on; while the fuse of a lesson burns
   only Continue does, as a tap may have meant Pause. */
function onSkip(e) {
  const on = (id) => !!(e.target && e.target.closest && e.target.closest(id));
  if (on("#muteBtn") || on("#pauseBtn") || on("#holdBtn")) return;
  if (G.scene === "resolving" && G.reviewLeft && ready()) goOn();
  else if (on("#lessonBtn") || !G.reviewLeft) endLesson();
}
D.app.addEventListener("click", (e) => { if (!heard(e)) onSkip(e); });
TAPS.lessonBtn = onSkip;
TAPS.helpBtn = () => Help.press();      // help.js hears its click itself

function showMuted() {
  D.muteBtn.classList.toggle("off", Audio0.muted);
  D.muteBtn.setAttribute("aria-pressed", String(Audio0.muted));
  D.muteBtn.classList.toggle("calls", G.scene === "title" && Audio0.waiting());
}
onTap("muteBtn", (e) => {
  if (e.detail) D.muteBtn.blur();                  // clicked, not pressed with a key: the next Space is for the duel
  // on the title this very tap may be the one that lets the music begin: then it must not mute it
  if (G.scene === "title" && !Audio0.muted && performance.now() - Audio0.woken < 400) { showMuted(); return; }
  Audio0.muted = !Audio0.muted;
  Music.mute(Audio0.muted);
  Store.set(MUTE_KEY, Audio0.muted ? "1" : "0");
  showMuted(); if (Help.open) Help.showMuted();
});

/* Where a key gives no Latin letter or digit (Japanese input, Cyrillic, the digits of AZERTY), its place on the keyboard counts. */
const KEY_PLACES = { Digit1: "1", Digit2: "2", Digit3: "3", Numpad1: "1", Numpad2: "2", Numpad3: "3", KeyP: "p" };
function keyOf(e) {
  const t = e.target || {};
  if (/^[a-z0-9]$/i.test(e.key) || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable) return e.key;
  return KEY_PLACES[e.code] || e.key;
}
/* 1–3 answer; ← and → answer an echo; P pauses, also in a question; Enter or Space goes on */
document.addEventListener("keydown", (e) => {
  const go = e.key === "Enter" || e.key === " ", onButton = !!e.target && e.target.tagName === "BUTTON";
  if (e.repeat && go && onButton) e.preventDefault();       // a held key would press every button that comes up
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || Help.open) return;      // the help page has its own keys, also in a break
  const key = keyOf(e);
  if (G.scene === "duel" && /^[1-3]$/.test(key)) {
    const b = D.answers.children[Number(key) - 1];
    if (b) onAnswer(b.option);
  } else if (G.scene === "duel" && G.echo && /^Arrow(Left|Right)$/.test(key)) {
    onEcho(G.echo.options[key === "ArrowLeft" ? 0 : 1]);
  } else if (G.scene === "waiting" && /^(p|Escape)$/i.test(key)) {
    resume();
  } else if (/^p$/i.test(key)) {
    if (G.scene === "duel") hold();
    else if (G.reviewLeft) pauseReview(); else endLesson();
  } else if (Book.open) { /* the book has its own keys */
  } else if (go) {
    if (onButton) return;    // the focused button handles it itself
    e.preventDefault();
    if (G.scene === "title") onStart();
    else if (G.scene === "waiting") resume();
    else if (G.scene === "lesson") endLesson();
    else if (G.reviewLeft) { if (ready()) goOn(); }
    else onMessageButton();
  }
});

/* Sound and question stop while the page is out of sight (locked, another app); the question then waits
   for Continue. Any tap or key brings the sound back if the system stopped it. */
["pointerup", "touchend", "click", "keydown"].forEach((type) =>
  document.addEventListener(type, () => { away = false; if (!document.hidden) Audio0.wake(); }, { capture: true, passive: true }));
document.addEventListener("visibilitychange", () => { if (document.hidden) { Audio0.sleep(); hold(); } else Audio0.wake(); });
/* The page can still be seen, but the player works in another window: a question waits as well, and the fuse of
   an answer or a lesson stands still, so that no question comes up unseen. */
let away = false;
window.addEventListener("blur", () => { away = true; hold(); });
window.addEventListener("focus", () => { away = false; });

/* ---------------- Main loop ---------------- */
let last = performance.now();
const reported = new Set();
/* Where nothing moves but breath and leaves, 30 pictures a second are enough, and the battery lasts longer: the title,
   a break, a lesson that waits, the screens between the fights. Each gets its first second in full. */
const STILL = ["title", "intro", "waiting", "lesson", "gameover", "victory"], STILL_MS = 1000 / 30 - 4;       // 4: frames come a little early or late
const calmNow = (now) => STILL.includes(G.scene) && !G.reviewLeft && now - G.readyAt > 1000;
function loop(now) {
  requestAnimationFrame(loop);           // first: an error below costs one frame, not the game
  if (calmNow(now) && now - last < STILL_MS) return;
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  try { step(dt); draw(now / 1000); } catch (e) {
    resize();                            // a canvas error leaves saved states behind; this clears them
    if (reported.has(e.message)) return; // once is enough, not sixty times a second
    reported.add(e.message);
    throw e;
  }
}

function step(dt) {
  if (G.timerActive) {
    G.time += dt; if (G.fuse !== "none") G.timeLeft -= dt;
    const frac = clamp(G.timeLeft / G.timeMax, 0, 1);
    D.timerArc.style.strokeDashoffset = RING_C * (1 - frac);
    D.timerSpark.style.strokeDashoffset = -RING_C * frac;
    D.timerArc.style.stroke = frac > 0.5 ? "#ffd27a" : frac > HURRY ? "#ff9a3d" : "#ff4a2e";
    D.quiz.classList.toggle("hurry", frac <= HURRY);
    // a finger that came down in time still counts when it lifts
    if (G.timeLeft <= 0 && performance.now() - G.pressedAt > LATE_TAP) timeout();
  }

  if (G.reviewLeft && !away) {
    G.reviewLeft = Math.max(0, G.reviewLeft - dt);
    (G.scene === "lesson" ? D.holdFuse : D.pauseFuse).style.transform = `scaleX(${G.reviewLeft / G.reviewMax})`;
    if (!G.reviewLeft) goOn();
  }

  if (!calm()) updatePetals(dt);
  player.update(dt);
  enemy.update(dt);
  // the name band of the intro would hide the head of a long enemy: there it stands a little further right
  const aside = G.scene === "intro" && W > H ? RIGHT + 0.05 : RIGHT;
  enemyAt = calm() ? aside : enemyAt + (aside - enemyAt) * (1 - Math.exp(-10 * dt));
  shake = calm() ? 0 : Math.max(0, shake - dt * 40);
}

function draw(t) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const sx = shake ? rand(-shake, shake) : 0;
  const sy = shake ? rand(-shake, shake) * 0.5 : 0;
  ctx.save();
  ctx.translate(sx, sy);

  World.back(ctx, t);
  player.scale = FIGHTER_SCALE;
  enemy.scale = FIGHTER_SCALE * enemySize;
  player.draw(ctx, W * LEFT, GROUND);
  enemy.draw(ctx, W * enemyAt, GROUND);
  World.front(ctx, petals, t);           // leaves, rain or snow in front

  ctx.restore();
}

/* ---------------- Boot ---------------- */
Progress.load();
G.best = Math.max(G.best, stored(BEST_KEY)); G.streak = stored(STREAK_KEY); G.echoTold = Store.get(ECHO_KEY) === "1";
Store.set(FOES_KEY, Store.get(FOES_KEY) || "");     // changes nothing, but shows at once whether this browser keeps anything
Audio0.muted = Store.get(MUTE_KEY) === "1";
Music.mute(Audio0.muted);
Settings.load();
showMuted();
Roads.load();
Title.refresh();
resize();
initPetals();
G.lineup = drawLineup();
setEnemy(0);              // the first enemy already waits on the title screen
titleMusic();
requestAnimationFrame((t) => { last = t; loop(t); });
Offline.start();

/* index.html shows the buttons switched off until every script is there; it looks at gameReady to tell. */
function openGate() {
  setButton(D.startBtn, "始", "BEGIN");
  D.startBtn.disabled = byId("bookBtn").disabled = false;
  window.gameReady = true;
}
openGate();
