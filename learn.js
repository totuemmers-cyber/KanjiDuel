/* ============================================================
   Kanji Duel — what the player knows, which kanji comes next,
   and which answers stand beside it
   Loaded before the game: also holds the small helpers both use.
   ============================================================ */
"use strict";

/* ---------------- Utilities ---------------- */
const choice = (arr) => arr[(Math.random() * arr.length) | 0];
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------------- Storage ---------------- */
/* localStorage can be blocked or full; the game then simply forgets on reload. */
const Store = {
  failed: new Set(),                          // keys whose last value could not be saved
  get ok() { return !this.failed.size; },     // false while something is not saved
  get(key) { try { return window.localStorage.getItem(key); } catch (e) { return null; } },
  set(key, value) { try { window.localStorage.setItem(key, value); this.failed.delete(key); return true; } catch (e) { this.failed.add(key); return false; } },
};

/* ---------------- Days ---------------- */
/* Kanji come back after days, not hours. A day starts at four in the morning, local time. */
const Clock = { now: () => Date.now() };      // the tests turn it
const today = () => { const t = Clock.now(); return Math.floor((t - new Date(t).getTimezoneOffset() * 6e4 - 4 * 36e5) / 864e5); };

/* ---------------- Progress per kanji ---------------- */
/* Every kanji climbs one level per right answer on the day it is due, and then rests longer.
   0 = its meaning was missed, 1 = right once, 2 and up = known: right on two different days. */
const KNOWN = 2, TOP_LEVEL = 8;
const REST = [0, 1, 3, 7, 16, 35, 90, 180, 365];                                         // days until it is due again
const ASKED = ["meaning", "meaning", "reading", "kanji", "reading", "kanji", "meaning", "reading", "kanji"];  // what is asked at each level
const LONG_BREAK = 90;        // at most so many days of rest for a kanji still known after a break, whatever its level
const DAILY = 15;             // kanji to get right in a day; a usual run brings about so many
const RECOVERED = 4;          // from this level on a kanji missed before counts like one never missed
const LEVEL_IDS = ["n5", "n4", "n3", "n2", "n1"];
/* Raise it whenever the save gets something new: a tab or a Home Screen app that still runs an older release would
   write the save without it. An older release does not touch a newer save. 3: since there are high scores.
   The turn of a kanji's words (word) came later without a new number: an older release drops it, and then the
   right answers tell it again, as they did before. So did the mark of a kanji got right and then missed on one day
   (counted): without it that kanji no longer counts for the day's goal, as before. */
const SAVE_VERSION = 3;
/* High scores: the best finished runs up to each level, { miss: mistakes, ms: time with a question open and what
   echoes changed about it, at: when, cut: echoes hit, of: echoes met }; the last two only where there were echoes.
   Fewer mistakes win, then less time, then who was there first. */
const SCORES_KEPT = 10;
const noScores = () => Object.fromEntries(LEVEL_IDS.map((id) => [id, []]));
const betterRun = (a, b) => a.miss - b.miss || a.ms - b.ms || a.at - b.at;
const FROM_NEWER = "This save was made by a newer Kanji Duel. Close the game, open it again to update it, then try once more.";
const kanjiOf = new Map(KANJI.map((x) => [x.k, x]));
const kanjiIn = new Map(LEVEL_IDS.map((id) => [id, KANJI.filter((x) => x.lvl === id)]));

const Progress = {
  KEY: "kanjiDuelProgress",
  count: 0,               // answers given so far; orders "last seen"
  kanji: {},              // kanji -> { level, right, wrong, seen, day: of the last answer, due: day, miss: "" or the kind of question missed last,
                          //            word: how many of its words have had their turn in a reading question, once one was asked,
                          //            counted: the day it was got right, where a later miss or a merged save hides that }
  best: 0,                // the longest streak ever; in the save, so that a copy brings it back
  streak: 0,              // right answers in a row now; game.js keeps it, a reset in another tab ends it
  scores: noScores(),     // level climbed to -> its high scores, the best first; in the save as well
  reset: 0,               // when the player erased everything last; what was saved before that no longer counts
  stored: null,           // the text in storage that is already in here
  newer: false,           // storage holds a save of a newer version: play on, but never write over it
  load() {
    this.count = this.best = this.streak = 0; this.kanji = {}; this.scores = noScores(); this.reset = 0; this.stored = null; this.newer = false;
    this.sync();
  },
  /* Another tab may have saved more since. Reading a big save takes a moment, so only when it has changed. */
  sync() {
    const text = Store.get(this.KEY);
    if (text === this.stored) return;
    this.stored = text;
    const saved = readSave(text);
    this.newer = saved === "newer";
    if (!saved || this.newer || saved.reset < this.reset) return;
    if (saved.reset > this.reset) { this.reset = saved.reset; this.count = this.best = this.streak = 0; this.kanji = {}; this.scores = noScores(); }      // erased in another tab
    this.merge(saved);
  },
  /* Adds a save to this one and never takes anything away: of each kanji the entry with more answers wins, unless
     `wins` says otherwise (see restore), and the high scores of both are ranked together. A kanji got right today
     in either save counts for today. */
  merge(saved, wins = moreAnswers) {
    const done = { added: 0, updated: 0, runs: 0 }, day = today();
    this.count = Math.max(this.count, saved.count); this.best = Math.max(this.best, saved.best);
    for (const [k, e] of Object.entries(saved.kanji)) {
      const mine = this.kanji[k], kept = mine && !wins(e, mine) ? mine : e;
      if (mine && !countedOn(kept, day) && countedOn(kept === e ? mine : e, day)) kept.counted = day;
      if (kept === mine) continue;
      this.kanji[k] = e;
      if (mine) done.updated++; else done.added++;
    }
    for (const id of LEVEL_IDS) for (const run of saved.scores[id]) if (this.rank(id, run)) done.runs++;
    return done;
  },
  /* puts a run on the list of its level -> its place, 0 when it is not among the best or already there */
  rank(id, run) {
    const list = this.scores[id];
    if (list.some((r) => !betterRun(r, run))) return 0;
    list.push(run); list.sort(betterRun); list.splice(SCORES_KEPT);
    return list.indexOf(run) + 1;
  },
  /* a finished run -> { run, place }; echoes: { cut, of } */
  addScore(id, miss, seconds, echoes) {
    this.sync();
    const run = { miss, ms: Math.round(seconds * 1000), at: Clock.now(), ...(echoes && echoes.of ? { cut: echoes.cut, of: echoes.of } : {}) }, place = this.rank(id, run);
    this.save();
    return { run, place };
  },
  save() {
    if (this.newer) { Store.failed.add(this.KEY); return; }
    const text = this.text();
    if (Store.set(this.KEY, text)) this.stored = text;
  },
  text() { return JSON.stringify({ v: SAVE_VERSION, count: this.count, ...(this.best ? { best: this.best } : {}), ...(this.reset ? { reset: this.reset } : {}), ...(LEVEL_IDS.some((id) => this.scores[id].length) ? { scores: this.scores } : {}), kanji: this.kanji }); },
  /* Forgets every kanji, streak and high score. The time is kept, so that another tab does not bring the old progress back. */
  erase() {
    this.sync();
    if (this.newer) throw new Error("Your progress comes from a newer Kanji Duel. Close the game and open it again, then try once more.");
    this.reset = Math.max(Clock.now(), this.reset + 1); this.count = this.best = this.streak = 0; this.kanji = {}; this.scores = noScores();
    this.save();
  },
  /* A saved text, from a file or pasted -> { added, updated, runs }; throws an Error whose message is for the player.
     It may come from another history, so of each kanji the better learned entry wins, see betterLearned. */
  restore(text) {
    const saved = readSave(String(text).replace(/^\uFEFF/, ""));
    if (!saved) throw new Error("This is not a Kanji Duel save.");
    this.sync();
    if (saved === "newer" || this.newer) throw new Error(FROM_NEWER);
    const done = this.merge(saved, betterLearned);
    this.save();
    return done;
  },

  record(k, correct, kind = "meaning") {
    this.sync();
    const day = today(), due = !this.kanji[k] || this.isDue(k, day), counted = !!this.kanji[k] && countedOn(this.kanji[k], day);
    const e = this.kanji[k] || (this.kanji[k] = { level: 0, right: 0, wrong: 0, seen: 0, day, due: day, miss: "" });
    if (counted && !correct) e.counted = day; else delete e.counted;      // what counted for today still does
    if (!correct) {                     // back to where this kind of question is asked first
      e.wrong++; e.miss = kind; e.due = day;
      e.level = Math.min(e.level, ASKED.indexOf(kind));
      if (kind === "reading") e.word = wordTurn(e);                 // this word stays until it is right
    } else {
      if (kind === "reading" && !e.miss) e.word = wordTurn(e) + (due ? 1 : 0);  // right on a day of its own: the other word is next. Put right just now, or right again before its day, it comes once more
      e.right++;
      if (e.miss) { e.miss = ""; e.level = Math.max(1, e.level); e.due = day + 1; }     // put right: that counts from tomorrow on
      else if (due || (e.level === 1 && day > e.day)) {     // right on a second day is known, also before its day
        e.level = Math.min(TOP_LEVEL, e.level + 1);
        e.due = Math.max(due ? 0 : e.due, day + Math.max(REST[e.level], Math.min(2 * (day - e.day), LONG_BREAK)));  // still known after a longer break: rests longer
        if (e.right === 1 && !e.wrong && this.knewBefore(kanjiOf.get(k).lvl)) e.due = day + 4 + Math.floor(Math.random() * 9);
      }
    }
    e.day = day;
    e.seen = ++this.count;
    this.save();
  },
  status(k) {
    const e = this.kanji[k];
    if (!e) return "new";
    return e.miss ? "missed" : e.level < KNOWN ? "learning" : "known";
  },
  /* More than four in five of the kanji met in this level are fine. */
  most(level, fine) {
    const met = this.of(level).filter((x) => this.kanji[x.k]);
    return met.length > 10 && met.filter((x) => fine(this.kanji[x.k])).length > met.length * 0.8;
  },
  /* The player knew this level before the game: hardly any of its kanji was ever missed. A kanji right at first
     sight then rests about a week, not a day, and the gaps are found sooner. What was learned here says nothing
     about the kanji still to come, so for this a miss counts for good. */
  knewBefore(level) { return this.most(level, (e) => !e.wrong); },
  /* The player knows this level by now, learned here or before. */
  easy(level) { return this.most(level, (e) => !e.wrong || (!e.miss && e.level >= RECOVERED)); },
  /* Its day has come. An answer from the future, or a rest longer than any, means that the clock was wrong. */
  isDue(k, day = today()) {
    const e = this.kanji[k];
    return !!e && (e.due <= day || e.day > day + 1 || e.due > day + REST[TOP_LEVEL] + 1);
  },
  /* level: one, a list of them, or none for all */
  of(level) { return Array.isArray(level) ? level.flatMap((id) => kanjiIn.get(id)) : level ? kanjiIn.get(level) : KANJI; },
  met(level) { return this.of(level).filter((x) => this.kanji[x.k]).length; },
  known(level) { return this.of(level).filter((x) => this.status(x.k) === "known").length; },
  /* new + missed + learning + known = total; due = those whose day has come, missed ones among them */
  summary(level) {
    const s = { total: 0, new: 0, missed: 0, learning: 0, known: 0, due: 0 }, day = today();
    for (const x of this.of(level)) { s.total++; s[this.status(x.k)]++; if (this.isDue(x.k, day)) s.due++; }
    return s;
  },
  /* What a day asks for: DAILY kanji got right, whichever they are, or fewer when fewer are waiting. A longer queue
     is never shown as a number: nobody could finish it, and it would only discourage.
     -> { done: kanji right today, also when missed later that day, left: still to go today, waiting: all whose day has come } */
  daily(level) {
    const day = today(), waiting = this.summary(level).due, done = Object.values(this.kanji).filter((e) => countedOn(e, day)).length;
    return { done, left: Math.min(waiting, Math.max(0, DAILY - done)), waiting };
  },
  /* the longest waiting first, with a start for common ones */
  queue(x) { return this.kanji[x.k].due + 3 * (x.f || 2); },
  /* the kanji of a level that its next runs ask for first, no more than a day's worth */
  nextUp(level) { const day = today(); return this.of(level).filter((x) => this.isDue(x.k, day)).sort((a, b) => this.queue(a) - this.queue(b)).slice(0, DAILY); },
  /* the kanji missed last and not yet put right, the latest first */
  missed(level) { return this.of(level).filter((x) => this.status(x.k) === "missed").sort((a, b) => this.kanji[b.k].seen - this.kanji[a.k].seen); },
};

/* Was this kanji got right on that day? A miss after that takes nothing back. */
const countedOn = (e, day) => (e.day === day && !e.miss) || e.counted === day;

/* Does entry e of a kanji take the place of `mine`? Between tabs, which share one history, more answers do. */
const moreAnswers = (e, mine) => e.right + e.wrong > mine.right + mine.wrong;
/* For a restored save. Where one entry goes on from the other, with no fewer right and no fewer wrong answers,
   that one wins: an old copy undoes nothing, also not a later miss. Else, where one has more right and the other
   more wrong answers, the higher level wins, then more answers, then what is here stays. So a few misses in a
   fresh Home Screen app do not outweigh a kanji known for days. */
const betterLearned = (e, mine) => ((e.right - mine.right) * (e.wrong - mine.wrong) < 0 && e.level !== mine.level ? e.level > mine.level : moreAnswers(e, mine));

/* A saved text -> { count, best, reset, scores, kanji } with every entry in order, null when it is none, "newer" when it
   comes from a later version. Kanji this version does not have stay in: another one may know them. */
function readSave(text) {
  let saved = null;
  try { saved = JSON.parse(text); } catch (e) { /* damaged */ }
  if (saved && saved.v > SAVE_VERSION) return "newer";
  if (!saved || typeof saved.kanji !== "object" || !saved.kanji || Array.isArray(saved.kanji)) return null;
  const whole = (n) => (Number.isInteger(n) && n >= 0 ? n : 0), kanji = {}, entries = Object.entries(saved.kanji);
  for (const [k, v] of entries) {
    if (!v || typeof v.level !== "number" || !/^\p{Script=Han}$/u.test(k)) continue;
    kanji[k] = { level: Math.min(TOP_LEVEL, whole(v.level)), right: whole(v.right), wrong: whole(v.wrong), seen: whole(v.seen),
      day: whole(v.day), due: whole(v.due), miss: ASKED.includes(v.miss) ? v.miss : "" };
    if (Number.isInteger(v.word) && v.word >= 0) kanji[k].word = v.word;
    if (Number.isInteger(v.counted) && v.counted > 0) kanji[k].counted = v.counted;
  }
  if (entries.length && !Object.keys(kanji).length) return null;      // something else with a list of kanji
  if (!(saved.v >= 2)) giveDays(Object.values(kanji));
  const scores = noScores(), count = (n) => Number.isInteger(n) && n >= 0, fine = (r) => !!r && [r.miss, r.ms, r.at].every(count);
  for (const id of LEVEL_IDS) { const list = saved.scores && saved.scores[id]; if (Array.isArray(list)) scores[id] = list.filter(fine).map(({ miss, ms, at, cut, of }) => ({ miss, ms, at, ...(of && [cut, of].every(count) ? { cut, of } : {}) })); }
  return { count: whole(saved.count), best: whole(saved.best), reset: whole(saved.reset), scores, kanji };
}
/* A save from before there were days. What was missed last or not seen for longest comes first,
   and only so many a day: nobody shall open the game to hundreds of due kanji. */
function giveDays(entries) {
  const day = today();
  entries.sort((a, b) => Math.min(1, a.level) - Math.min(1, b.level) || a.seen - b.seen).forEach((e, i) => {
    e.miss = e.level ? "" : "meaning";
    e.level = Math.min(KNOWN, e.level);
    e.day = day - 1;                    // nothing of it was done today
    e.due = day + Math.min(REST[TOP_LEVEL], Math.floor(i / DAILY));
  });
}

/* ---------------- Which question comes next ---------------- */
/* Tuned with simulated learners: with one run a day the DAILY kanji are done on nine days of ten, and the queue
   behind them stays short. More new kanji than this pile up faster than anybody can repeat them. */
const RUN_LENGTH = 22;        // questions in a usual run: 19 hits and a few misses
const NEW_PER_RUN = 5;        // while others are due, fewer the more there are; without them there are as many as fit
const LEAST_NEW = 1.2;        // one new kanji also fits into a run without a miss
const FULL = 30;              // with so many due in a level no new ones join them: they would pile up without end;
                              // and with so many below the chosen level every level there keeps its own enemy
const COMES_BACK_AFTER = 3;   // a kanji missed in this run returns after this many others

const first = (list, value) => list.reduce((a, b) => (value(b) < value(a) ? b : a));     // the smallest value wins

/* The climb to a level: what each of the five enemies may throw. The first one throws N5, every next one a level
   more, and from the chosen level on they stay there. Levels the player clearly knows by now share one enemy, so
   that more of the run is left for the others, unless too much is waiting in them.
   -> for each enemy the levels in the order in which it turns to them, [["n5", "n4"], ["n3"]] */
function climb(top) {
  const stages = [], all = upTo(top), share = Progress.summary(all.slice(0, -1)).due < FULL;
  for (const id of all) {
    const easy = share && id !== top && Progress.easy(id), before = stages[stages.length - 1];
    if (easy && before && before.easy) before.push(id); else { stages.push([id]); stages[stages.length - 1].easy = easy; }
  }
  return [0, 1, 2, 3, 4].map((place) => { const own = Math.min(place, stages.length - 1); return [...stages.slice(own), ...stages.slice(0, own).reverse()]; });
}
const upTo = (top) => LEVEL_IDS.slice(0, LEVEL_IDS.indexOf(top) + 1);

const Picker = {
  turn: 0,
  quota: NEW_PER_RUN,
  fresh: [],                  // the new kanji of this run
  asked: new Map(),           // kanji -> turn it was last asked in this run
  /* levels: all that this run will ask */
  startRun(levels = LEVEL_IDS) {
    this.turn = 0; this.fresh = []; this.asked = new Map();
    Progress.sync();
    const due = [...new Set(levels)].reduce((n, id) => n + Progress.summary(id).due, 0);
    this.quota = Math.max(LEAST_NEW, NEW_PER_RUN * (1 - due / FULL));
  },
  /* levels: whose kanji this enemy may throw, its own level first; place: 0 the first enemy of the run, 4 the last
     -> { x: kanji, kind: "meaning" | "reading" | "kanji", word: [word, reading, meaning] for a reading } */
  next(levels, place = 2) {
    const x = this.pick(levels, place);
    if (!Progress.kanji[x.k]) this.fresh.push(x.k);
    this.asked.set(x.k, this.turn++);
    return question(x);
  },
  pick(levels, place) {
    const day = today(), entry = (x) => Progress.kanji[x.k], all = Progress.of(levels.flat());
    /* 1. missed in this run, a few questions ago */
    const again = all.filter((x) => this.asked.has(x.k) && entry(x) && entry(x).miss && this.turn - this.asked.get(x.k) > COMES_BACK_AFTER);
    if (again.length) return first(again, (x) => this.asked.get(x.k));
    const open = shuffle(all.filter((x) => !this.asked.has(x.k)));
    const due = open.filter((x) => Progress.isDue(x.k, day)), fresh = open.filter((x) => !entry(x));
    const pace = this.quota * Math.min(1, (this.turn + 1) / RUN_LENGTH), met = this.newOnes();
    /* in the order of the queue. The first enemy warms up with those that sit, the
       last one asks for those missed last; in between they take turns, so that a run is not all hard ones.
       Where the run climbs, the first enemy is the only one whose own level is the lowest: there its second question
       is for one that was missed, which else could wait for many runs behind all that sit. */
    const hard = place === 4 || (place > 0 ? this.turn % 2 === 0 : levels.length > 1 && this.turn % 2 === 1);
    const wait = (x) => Progress.queue(x) + (!!entry(x).miss === hard ? 0 : 1e6);
    /* The enemy's own level first, then the next ones, as soon as there is nothing left to do in it: */
    for (const stage of levels) {
      const mine = due.filter((x) => stage.includes(x.lvl)), unmet = fresh.filter((x) => stage.includes(x.lvl));
      /* 2. a new one, common ones first; spread over the run, so that every enemy has some */
      if (unmet.length && mine.length < FULL && (!due.length || met + 1 <= pace || (!mine.length && met < pace))) return first(unmet, (x) => x.f || 2);
      /* 3. a due one */
      if (mine.length) return first(mine, wait);
    }
    /* 4. nothing due, nothing new: the weakest, and of those the longest unseen */
    return open.length ? first(open, (x) => entry(x).level * 1e9 + entry(x).seen) : first(all, (x) => this.asked.get(x.k));
  },
  /* what stands over an enemy: the first of its levels in which there is something to do, "N3" or "N5–N4" */
  title(levels) {
    const own = levels.find((stage) => { const s = Progress.summary(stage); return s.due || s.new; }) || levels[0];
    return [...new Set([own[0], own[own.length - 1]])].join("–").toUpperCase();
  },
  /* Those known at first sight count less than half: who knows a lot meets more new ones. */
  newOnes() { return this.fresh.reduce((n, k) => n + (Progress.kanji[k] && !Progress.kanji[k].wrong ? 0.4 : 1), 0); },
};

/* The example words whose reading can be asked: written only with kanji of this level or easier ones,
   read in hiragana, and longer than the kanji alone where there is such a word. */
const fairWords = new Map();
function readingWords(x) {
  if (!fairWords.has(x)) {
    const rank = (k) => (kanjiOf.has(k) ? LEVEL_IDS.indexOf(kanjiOf.get(k).lvl) : 9);
    const fair = x.w.filter(([word, reading]) => /^[ぁ-んー]+$/.test(reading) && /^[一-鿿々ぁ-んァ-ヶー]+$/.test(word)
      && Array.from(word).every((c) => !/[一-鿿]/.test(c) || rank(c) <= rank(x.k)));
    const longer = fair.filter(([word]) => word !== x.k);
    fairWords.set(x, longer.length ? longer : fair);
  }
  return fairWords.get(x);
}
/* The one to ask now, or null. Two words take turns. A word stays until it was right on a day of its own: a missed one
   is asked until it is right, and the same one once more the next day. */
function readingWord(x) {
  const words = readingWords(x);
  return words.length ? words[wordTurn(Progress.kanji[x.k]) % words.length] : null;
}
/* How many words of a kanji have had their turn. Before the first reading question is answered, and in saves from
   before this was counted, the right answers tell: there are two from one reading question to the next. */
function wordTurn(e) { return e ? (Number.isInteger(e.word) ? e.word : (e.right >> 1) + 1) : 1; }
/* What to ask about this kanji: what was missed last, else what its level says. */
function question(x) {
  const e = Progress.kanji[x.k], word = readingWord(x);
  let kind = e ? e.miss || ASKED[e.level] : "meaning";
  if (kind === "reading" && !word) kind = "kanji";
  return { x, kind, word: kind === "reading" ? word : null };
}

/* ---------------- Wrong answers ---------------- */
const glosses = new Map(KANJI.map((x) => [x, x.m.replace(/\(.*?\)/g, "").split("/").map((s) => s.trim())]));
/* For comparing only: "ties" is "tie" and "tiny bits" is "tiny bit", where the data knows the singular. These look
   like plurals but mean something else. Endings like -ed and -ing stay: "cramped" is no "cramp". */
const NO_PLURALS = new Set("news glasses spectacles arms customs means savings greens goods rights scales rapids times manners morals remains ruins tears clothes drawers contents".split(" "));
const lastWord = (g) => g.slice(g.lastIndexOf(" ") + 1), endWords = new Set([...glosses.values()].flat().map(lastWord));
function singular(w) {
  if (NO_PLURALS.has(w) || !/[^s]s$/.test(w)) return w;
  const tries = [w.slice(0, -1), /ies$/.test(w) ? w.slice(0, -3) + "y" : "", /(s|x|z|ch|sh|o)es$/.test(w) ? w.slice(0, -2) : ""];
  return tries.find((t) => t.length > 2 && endWords.has(t)) || w;
}
const stems = new Map([...glosses].map(([x, list]) => [x, list.map((g) => { const w = lastWord(g); return g.slice(0, g.length - w.length) + singular(w); })]));
const parts = new Map(KANJI.map((x) => [x, Array.from(x.p)]));
/* kanji -> all kanji that share a group with it; built once, as there are more than a thousand groups */
const closeTo = new Map();
for (const group of CLOSE_MEANINGS) for (const k of group) closeTo.set(k, (closeTo.get(k) || "") + group);

/* True when b's meaning could also be right for a. */
function sameMeaning(a, b) {
  const other = stems.get(b);
  return stems.get(a).some((g) => other.includes(g)) || (closeTo.get(a.k) || "").includes(b.k);
}
function looksAlike(a, b) {
  return parts.get(b).some((p) => parts.get(a).includes(p));
}

const ENOUGH = 4;             // look-alikes to draw from per place; fewer would always be the same buttons
/* The three buttons: [{ x: kanji, text, lang: "en" | "ja", right, word for a reading }], the wrong ones from the
   same levels, `alike` of them sharing a component with the kanji when there are enough of them. */
function buildAnswers(q, levels, alike) {
  const { x, kind } = q;
  if (kind === "reading") {
    const options = [[x, q.word], ...wrongReadings(x, q.word)];
    return shuffle(options.map(([y, word]) => ({ x: y, text: word[1], lang: "ja", right: y === x, word })));
  }
  const pool = shuffle(levels.flatMap((id) => kanjiIn.get(id)).filter((y) => !sameMeaning(x, y))), options = [x];
  const add = (count, from) => { for (const y of from) { if (options.length > count) return; if (!options.includes(y) && !options.some((o) => sameMeaning(o, y))) options.push(y); } };
  const like = pool.filter((y) => looksAlike(x, y));
  add(Math.min(kind === "kanji" ? Math.max(1, alike) : alike, Math.floor(like.length / ENOUGH)), like);     // the shape is what a kanji question is about
  add(2, pool);
  return shuffle(options.map((y) => ({ x: y, text: kind === "kanji" ? y.k : y.m, lang: kind === "kanji" ? "ja" : "en", right: y === x })));
}

const inWord = (word) => Array.from(word).filter((c) => kanjiOf.has(c));
/* Every example word once: [kanji it belongs to, [word, reading, meaning]] */
const allWords = [...new Map(KANJI.flatMap((x) => x.w.map((w) => [w[0] + w[1], [x, w]]))).values()].filter(([, w]) => /^[ぁ-んー]+$/.test(w[1]));
/* word -> all its valid readings: those of the example words and the others the data knows */
const readingsOf = new Map();
for (const [word, more] of [...allWords.map(([, w]) => [w[0], [w[1]]]), ...Object.entries(typeof OTHER_READINGS === "undefined" ? {} : OTHER_READINGS)])
  readingsOf.set(word, [...(readingsOf.get(word) || []), ...more]);

/* What the readings of its kanji could add up to: 寒気 is also かんき, though no list may say so. Compared
   without the marks of が and ぱ, as sounds soften inside a word; a last く or つ may shrink to っ. */
const plain = (kana) => kana.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96)).normalize("NFD").replace(/[\u3099\u309a]/g, "");
function mayBeRead(word) {
  const one = (r) => plain(r).replace(/(.)([くきちつ])$/, "$1[$2っ]");
  return new RegExp("^" + Array.from(word).map((c) => {
    const x = kanjiOf.get(c);
    return x ? `(?:${[...x.kun.flatMap((r) => [r.split(".")[0], r.replace(".", "")]), ...x.on].map(one).join("|")})` : c === "々" ? ".+" : plain(c);
  }).join("") + "$");
}
/* Two readings of other words that could be this one's: with the same kana around the kanji (食べる ends in
   べる, and so must they), about as long, and best with a kanji or a beginning or end in common. */
function wrongReadings(x, [word, reading]) {
  const valid = readingsOf.get(word) || [], rank = LEVEL_IDS.indexOf(x.lvl), kanji = inWord(word);
  const [, head, tail] = word.match(/^([ぁ-んー]*).*?([ぁ-んー]*)$/);
  const hira = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96));
  const written = new RegExp("^" + hira(word).replace(/[^ぁ-んー]+/g, ".+") + "$");      // 買い物: .+い.+, the kana in the middle count too
  const points = ([y, [other, r]]) => {
    let same = 0; while (same < tail.length && r[r.length - 1 - same] === tail[tail.length - 1 - same]) same++;
    let n = 3 * Math.random() - (tail && !same ? 9 : 1.5 * (tail.length - same)) - (r.startsWith(head) ? 0 : 9);
    n -= 4 * Math.abs(r.length - reading.length) / Math.min(3, reading.length);
    if (!written.test(r)) n -= 6;
    if (/[ぁ-ん]$/.test(other) !== !!tail) n -= 3;                  // 上 is no verb
    if (inWord(other).length === kanji.length) n += 1;
    if (kanji.some((c) => other.includes(c))) n += 2;
    if (r.slice(0, 2) === reading.slice(0, 2)) n += 1;
    if (r.slice(-2) === reading.slice(-2)) n += 1;
    return LEVEL_IDS.indexOf(y.lvl) > rank ? n - 2 : n;             // a harder word only when it fits clearly better
  };
  const best = allWords.filter(([y, w]) => y !== x && w[0] !== word && !valid.includes(w[1]))
    .map((c) => [points(c), c]).sort((a, b) => b[0] - a[0]).map(([, c]) => c), also = mayBeRead(word);
  const one = best.find(([, w]) => !also.test(plain(w[1])));
  return [one, best.find(([, w]) => w[1] !== one[1][1] && !also.test(plain(w[1])))];
}

/* ---------------- Echoes ---------------- */
/* Zanshin, the alertness after the strike: kanji answered right earlier in this run come back beside a question.
   They only change the time of the run: nothing here touches what the player is known to know. */
const ECHO_SECONDS = 3;              // off the time for a right one, on top of it for a wrong one: blind tapping gains nothing
const ECHOES_OF = [0, 1, 1, 1, 2];   // how many each of the five enemies brings: the same in every run, as runs are compared
const ECHO_AFTER = 3;                // a kanji comes back after so many questions at the earliest
const ECHO_LETTERS = 12;             // longer meanings do not fit on the small slip
/* The first meaning, with its hint: "second" alone would not say that 秒 means time. With a hint too long for the
   slip the kanji has no echoes. */
const echoWords = new Map(KANJI.map((x) => [x, x.m.match(/^(?:[^/(]|\(.*?\))*/)[0].trim()]));
const echoWord = (x) => echoWords.get(x);

const Echoes = {
  owed: 0, of: 0, cut: 0, wrong: 0,  // still to come, met, hit, answered wrong
  struck: new Set(),                 // kanji answered right in this run
  used: new Set(),                   // those that have come back already
  startRun() { this.owed = this.of = this.cut = this.wrong = 0; this.struck = new Set(); this.used = new Set(); },
  meet(place) { this.owed += ECHOES_OF[place]; },
  answered(k, right) { if (right) this.struck.add(k); else this.struck.delete(k); },
  /* what the echoes did to the time of the run, in seconds */
  get change() { return ECHO_SECONDS * (this.wrong - this.cut); },
  /* The echo beside this question, or null. New kanji and those to be put right have the player's whole attention;
     an echo that finds no question waits for a later one. hitsLeft: how many the enemy still takes, so that echoes
     do not always come with its first question, but early enough to find one: simulated learners meet all five in
     about nine of ten runs. */
  next(q, options, hitsLeft) {
    if (!this.owed || !["learning", "known"].includes(Progress.status(q.x.k)) || Math.random() * (hitsLeft - 2) >= this.owed) return null;
    const pair = this.pair(q, options); if (!pair) return null;
    this.owed--; this.of++; this.used.add(pair[0].k);
    return makeEcho(q.kind, ...pair);
  },
  /* the kanji that comes back and the one beside it: nothing that stands in the question or could help with it.
     The one beside it is of the same level where there is one: near meanings of other levels are less often known. */
  pair(q, options) {
    const now = Picker.turn - 1, there = new Set(options.flatMap((o) => [o.x.k, ...(o.word ? inWord(o.word[0]) : [])]));
    const free = shuffle([...this.struck].filter((k) => now - Picker.asked.get(k) >= ECHO_AFTER && !there.has(k)).map((k) => kanjiOf.get(k))
      .filter((x) => echoWord(x).length <= ECHO_LETTERS && !options.some((o) => sameMeaning(o.x, x))));
    for (const x of [...free.filter((x) => !this.used.has(x.k)), ...free.filter((x) => this.used.has(x.k))]) {
      const fits = (y) => y !== x && !sameMeaning(x, y), other = free.find((y) => y.lvl === x.lvl && fits(y)) || free.find(fits);
      if (other) return [x, other];
    }
    return null;
  },
};
/* -> { x, text, lang, options: two of { x, text, lang, right } }. A word and two kanji; beside a question whose answers
   are kanji a kanji and two words, so that the two never look alike. */
function makeEcho(kind, x, other) {
  const word = (y) => ({ text: echoWord(y), lang: "en" }), sign = (y) => ({ text: y.k, lang: "ja" }), [ask, answer] = kind === "kanji" ? [sign, word] : [word, sign];
  return { x, ...ask(x), options: shuffle([x, other].map((y) => ({ x: y, ...answer(y), right: y === x }))), done: false };
}
