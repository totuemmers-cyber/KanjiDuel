/* ============================================================
   Kanji Duel — learning logic
   What the player knows, which kanji comes next, which wrong answers go with it.
   No DOM and no canvas in here; game.js draws and plays.
   ============================================================ */
"use strict";

/* ---------------- Utilities ---------------- */
const choice = (arr) => arr[(Math.random() * arr.length) | 0];
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------------- Storage ---------------- */
/* localStorage can be blocked or full; the game then simply forgets on reload. */
const Store = {
  get(key) { try { return window.localStorage.getItem(key); } catch (e) { return null; } },
  set(key, value) { try { window.localStorage.setItem(key, value); } catch (e) { /* play on */ } },
};

/* ---------------- Progress per kanji ---------------- */
/* Every kanji climbs one level per right answer and falls to 0 on a miss.
   0 = missed last time, 1 = right once, 2 and up = known. */
const KNOWN = 2, TOP_LEVEL = 5;

const Progress = {
  KEY: "kanjiDuelProgress",
  count: 0,               // answers given so far; orders "last seen"
  kanji: {},              // kanji -> { level, right, wrong, seen }
  load() {
    this.count = 0; this.kanji = {};
    let saved = null;
    try { saved = JSON.parse(Store.get(this.KEY)); } catch (e) { /* damaged: start fresh */ }
    if (!saved || typeof saved.kanji !== "object" || !saved.kanji) return;
    const whole = (n) => (Number.isInteger(n) && n >= 0 ? n : 0);
    this.count = whole(saved.count);
    for (const [k, v] of Object.entries(saved.kanji)) {
      if (!v || typeof v !== "object") continue;
      this.kanji[k] = { level: Math.min(TOP_LEVEL, whole(v.level)), right: whole(v.right), wrong: whole(v.wrong), seen: whole(v.seen) };
    }
  },
  record(k, correct) {
    const e = this.kanji[k] || (this.kanji[k] = { level: 0, right: 0, wrong: 0, seen: 0 });
    if (correct) { e.right++; e.level = Math.min(TOP_LEVEL, e.level + 1); }
    else { e.wrong++; e.level = 0; }
    e.seen = ++this.count;
    Store.set(this.KEY, JSON.stringify({ count: this.count, kanji: this.kanji }));
  },
  status(k) {
    const e = this.kanji[k];
    if (!e) return "new";
    return e.level === 0 ? "missed" : e.level < KNOWN ? "learning" : "known";
  },
  met() { return KANJI.filter((x) => this.kanji[x.k]).length; },
  known() { return KANJI.filter((x) => this.status(x.k) === "known").length; },
};

/* ---------------- Which kanji comes next ---------------- */
/* Weight of each group; groups with nothing to ask drop out. Missed kanji weigh in one by one up
   to their limit, so that a single one does not crowd out everything new. */
const MIX = { missed: 0.4, new: 0.6, learning: 0.1, known: 0.05 };
const PER_MISSED = 0.1;
const COMES_BACK_AFTER = 3;   // a kanji missed in this run returns after this many others

const Picker = {
  turn: 0,
  asked: new Map(),           // kanji -> turn it was last asked in this run
  startRun() { this.turn = 0; this.asked = new Map(); },
  pick(levels) {
    const all = KANJI.filter((x) => levels.includes(x.lvl));
    const ready = all.filter((x) => {
      if (!this.asked.has(x.k)) return true;
      return Progress.status(x.k) === "missed" && this.turn - this.asked.get(x.k) > COMES_BACK_AFTER;
    });
    const groups = {};
    for (const x of ready.length ? ready : all) (groups[Progress.status(x.k)] = groups[Progress.status(x.k)] || []).push(x);
    const names = Object.keys(MIX).filter((n) => groups[n]);
    const weight = (n) => (n === "missed" ? Math.min(MIX.missed, PER_MISSED * groups.missed.length) : MIX[n]);
    let r = Math.random() * names.reduce((sum, n) => sum + weight(n), 0);
    const name = names.find((n) => (r -= weight(n)) < 0) || names[names.length - 1];
    let group = groups[name];
    if (name === "learning" || name === "known") {      // the longest unseen third is due first
      group = group.slice().sort((a, b) => Progress.kanji[a.k].seen - Progress.kanji[b.k].seen);
      group = group.slice(0, Math.ceil(group.length / 3));
    }
    const pick = choice(group);
    this.asked.set(pick.k, this.turn++);
    return pick;
  },
};

/* ---------------- Wrong answers ---------------- */
const glosses = new Map(KANJI.map((x) => [x, x.m.replace(/\(.*?\)/g, "").split("/").map((s) => s.trim())]));
/* kanji -> all kanji that share a group with it; built once, as there are more than a thousand groups */
const closeTo = new Map();
for (const group of CLOSE_MEANINGS) for (const k of group) closeTo.set(k, (closeTo.get(k) || "") + group);

/* True when b's meaning could also be right for a. */
function sameMeaning(a, b) {
  return glosses.get(a).some((g) => glosses.get(b).includes(g)) || (closeTo.get(a.k) || "").includes(b.k);
}
function looksAlike(a, b) {
  const parts = Array.from(a.p);
  return Array.from(b.p).some((p) => parts.includes(p));
}
/* Three kanji whose meanings go on the buttons: the target and two wrong ones from the same
   levels, `alike` of them sharing a component with the target when there are any. */
function buildAnswers(target, levels, alike) {
  const pool = shuffle(KANJI.filter((x) => x !== target && levels.includes(x.lvl))), options = [target];
  const add = (count, fits) => {
    for (const x of pool) {
      if (options.length > count) return;
      if (!options.includes(x) && fits(x) && !options.some((o) => sameMeaning(o, x))) options.push(x);
    }
  };
  add(alike, (x) => looksAlike(target, x));
  add(2, () => true);
  return shuffle(options);
}
