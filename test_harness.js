/* Tests of the rules, the learning logic and the game flow, without a browser:

     node test_harness.js

   Runs the real scripts, as index.html lists them, on a stand-in page with a simulated clock, so
   countdowns and pauses take their full time in the game and none here. What only a browser can
   show (layout, contrast, real taps) is in tools/browser-check.js. */
"use strict";
const fs = require("fs"), path = require("path");
const read = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const html = read("index.html");
const scripts = [...html.matchAll(/<script src="([^"?]+)\?v=(\d+)"/g)].map((m) => m[1]).filter((f) => f !== "ink.js");
const code = scripts.map(read).join("\n");

const game = new Function("window", "document", "performance", "requestAnimationFrame", "setTimeout", "setInterval", "clearInterval", "Math",
  code + `;return {G, D, World, KANJI, FOES, LEVELS, TEMPER, POSES, BUILDS, CLOSE_MEANINGS, Progress, Picker, Audio0, Fighter, player, get enemy() { return enemy; },
    buildAnswers, sameMeaning, looksAlike, PACE, TAP_GUARD, startGame, Music, SONGS, SoundBank};`);

/* ---------------- Stand-in page ---------------- */
function makePage({ storage = {}, blocked = false, seed = 1, record = false } = {}) {
  const nothing = () => {}, gradient = () => ({ addColorStop: nothing });
  let now = 0, timers = [], frame = null, order = 0;
  const ctx = new Proxy({}, {
    get: (t, p) => (/^create.*Gradient$/.test(p) ? gradient : record ? (...a) => { calls.push([p, ...a]); } : nothing),
    set: () => true,
  });
  const calls = [];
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
      closest(sel) { for (let x = e; x; x = x.parent) if ("#" + x.id === sel) return x; return null; },
      handlers,
    };
    return e;
  }
  const ids = {};
  const doc = Object.assign(el("document"), {
    hidden: false, activeElement: null, createElement: (t) => el(t), createElementNS: (ns, t) => el(t),
    getElementById(id) {
      if (!html.includes(`id="${id}"`)) throw new Error(`index.html has no #${id}`);
      if (!ids[id]) { ids[id] = el(/Btn$/.test(id) ? "button" : "div", id); if (id !== "app") ids[id].parent = doc.getElementById("app"); }
      return ids[id];
    },
  });
  class AudioStub {
    constructor() { this.state = "running"; this.currentTime = 0; this.sampleRate = 100; this.destination = {}; this.started = []; AudioStub.last = this; }
    resume() { this.state = "running"; } suspend() { this.state = "suspended"; }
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
  const win = { innerWidth: 1180, innerHeight: 820, devicePixelRatio: 2, addEventListener() {}, AudioContext: AudioStub,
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
      const e = { type, target, preventDefault() {}, ...extra };
      (doc.handlers[type] || []).forEach((f) => f(e));
      for (let x = target; x && x !== doc; x = x.parent) ((x.handlers || {})[type] || []).forEach((f) => f(e));
    },
    click(e) { if (!e.disabled) page.fire(e, "click"); },
    key(key, target) { page.fire(target || { tagName: "BODY" }, "keydown", { key }); },
    face() { page.wait(500); page.click(page.D.msgBtn); page.wait(500); },
    begin() { page.click(page.D.startBtn); page.face(); },
    button: (right) => page.D.answers.children.find((b) => (b.kanji === page.G.current) === right),
    right() { page.click(page.button(true)); page.wait(page.PACE.right + 500); },
    wrong() { page.click(page.button(false)); page.wait(page.PACE.lesson + 500); },
    goOn() { page.click(page.D.lessonBtn); page.wait(500); },
    /* defeats the current enemy and walks up to the next one */
    beatEnemy() { while (page.G.scene === "duel") page.right(); page.wait(3000); if (page.G.scene === "intro") page.face(); },
  };
  return page;
}

/* ---------------- Checks ---------------- */
let failed = 0, passed = 0;
function test(name, body) {
  const problems = [];
  const ok = (cond, what) => { if (!cond) problems.push(what); };
  const is = (got, want, what) => ok(got === want, `${what}: expected ${JSON.stringify(want)}, got ${JSON.stringify(got)}`);
  try { body(ok, is); } catch (e) { problems.push(e.stack.split("\n").slice(0, 3).join(" ")); }
  if (problems.length) { failed++; console.log("FAIL  " + name + problems.slice(0, 5).map((p) => "\n        " + p).join("")); }
  else { passed++; console.log("ok    " + name); }
}
const mark = (b) => (b.classList.contains("correct") ? "right" : b.classList.contains("wrong") ? "wrong" : "");

/* --- data --- */
test("every kanji has a meaning, readings, example words and components", (ok, is) => {
  const { KANJI, CLOSE_MEANINGS } = makePage();
  is(new Set(KANJI.map((x) => x.k)).size, KANJI.length, "different kanji");
  is(KANJI.filter((x) => x.lvl === "n5").length, 80, "N5 kanji");
  for (const [l, n] of [["n4", 180], ["n3", 360], ["n2", 435], ["n1", 1093]]) is(KANJI.filter((x) => x.lvl === l).length, n, l.toUpperCase() + " kanji");
  for (const x of KANJI) {
    ok(x.m && x.m.length <= 22 && x.p && /^n[1-5]$/.test(x.lvl), `${x.k}: meaning, components or level missing`);
    ok(x.kun.length + x.on.length > 0 && [...x.kun, ...x.on].length <= 4, `${x.k}: needs 1 to 4 readings`);
    ok(x.kun.every((r) => /^[ぁ-んー]+(\.[ぁ-ん]+)?$/.test(r)) && x.on.every((r) => /^[ァ-ヶー]+$/.test(r)), `${x.k}: odd reading`);
    ok(x.w.length > 0 && x.w.every((w) => w.length === 3 && w.every(Boolean) && w[0].includes(x.k)), `${x.k}: odd example word`);
  }
  for (const k of "一二三四五六七八九十外休秋朝買") ok(KANJI.some((x) => x.k === k), `${k} is missing`);
  const all = new Set(KANJI.map((x) => x.k));
  ok(CLOSE_MEANINGS.every((g) => Array.from(g).every((k) => all.has(k))), "a close-meaning group names an unknown kanji");
});

/* --- wrong answers --- */
test("wrong answers are never also right, and get harder with each enemy", (ok, is) => {
  const p = makePage();
  const get = (k) => p.KANJI.find((x) => x.k === k);
  for (const [a, b] of ["思考", "小少", "右正", "店屋", "夜夕", "取受", "強力"]) ok(p.sameMeaning(get(a), get(b)) && p.sameMeaning(get(b), get(a)), `${a} and ${b} count as different`);
  ok(!p.sameMeaning(get("売"), get("買")), "売 and 買 should be allowed together");
  ok(p.looksAlike(get("待"), get("持")), "待 and 持 share a component");
  is(p.LEVELS.map((e) => e.alike).join(), "0,1,1,2,2", "look-alike answers per level");
  let few = 0;
  for (const e of p.G.lineup) for (const x of p.KANJI.filter((x) => e.levels.includes(x.lvl))) {
    const possible = p.KANJI.filter((y) => y !== x && e.levels.includes(y.lvl) && !p.sameMeaning(x, y) && p.looksAlike(x, y)).length;
    for (let i = 0; i < 5; i++) {
      const a = p.buildAnswers(x, e.levels, e.alike), others = a.filter((y) => y !== x);
      ok(a.length === 3 && others.length === 2 && new Set(a.map((y) => y.m)).size === 3, `${x.k}: not three different answers`);
      ok(others.every((y) => !p.sameMeaning(x, y)), `${x.k}: ${others.map((y) => y.m)} could be right too`);
      ok(others.every((y) => e.levels.includes(y.lvl)), `${x.k}: answer from another level`);
      ok(!p.sameMeaning(...others), `${x.k}: the two wrong answers mean the same`);
      if (others.filter((y) => p.looksAlike(x, y)).length < Math.min(e.alike, possible)) few++;
    }
  }
  ok(few < 100, `${few} questions with too few look-alikes`);   // now and then two look-alikes mean the same
});

/* --- which kanji comes next --- */
test("missed kanji come back, others do not repeat within a run", (ok) => {
  const p = makePage();
  const missed = new Set(), last = new Map(); let back = 0;
  p.Picker.startRun();
  for (let i = 0; i < 40; i++) {
    const x = p.Picker.pick(["n5"]);
    if (last.has(x.k)) { back++; ok(missed.has(x.k), `${x.k} repeated though it was right`); ok(i - last.get(x.k) > 3, `${x.k} came back too soon`); }
    last.set(x.k, i);
    const right = i % 4 !== 0;
    p.Progress.record(x.k, right); if (right) missed.delete(x.k); else missed.add(x.k);
  }
  ok(back >= 3, `only ${back} missed kanji came back in 40 questions`);
});
test("the choice favours missed and new kanji over known ones", (ok) => {
  const p = makePage(); const n5 = p.KANJI.filter((x) => x.lvl === "n5");
  n5.slice(0, 60).forEach((x) => { p.Progress.record(x.k, true); p.Progress.record(x.k, true); });
  n5.slice(60, 65).forEach((x) => p.Progress.record(x.k, false));
  const n = { missed: 0, new: 0, known: 0 };
  for (let i = 0; i < 1000; i++) { p.Picker.startRun(); n[p.Progress.status(p.Picker.pick(["n5"]).k)]++; }
  ok(n.missed > 350 && n.new > 450 && n.known > 20 && n.known < 100, JSON.stringify(n));
});
/* Of the big levels a run shows only a handful, so what counts is that nothing is asked in vain. */
test("the kanji of a level come up steadily", (ok) => {
  let games = 0; const RUNS = 5;
  for (let r = 1; r <= RUNS; r++) {
    const p = makePage({ seed: r * 7919 }), all = p.KANJI.filter((x) => x.lvl === "n5"), seen = () => all.filter((x) => p.Progress.kanji[x.k]).length / all.length;
    let rnd = r, n = 0;
    while (seen() < 0.8 && n < 200) {
      n++; p.Picker.startRun();
      for (let hits = 0; hits < 3;) { rnd = (rnd * 48271) % 2147483647; const right = rnd / 2147483647 < 0.9; p.Progress.record(p.Picker.pick(["n5"]).k, right); if (right) hits++; }
    }
    games += n / RUNS;
  }
  console.log(`      at 90% right answers: 80% of the N5 kanji after ${games.toFixed(1)} games`);
  ok(games <= 40, "too slow");
});

/* --- the enemies --- */
test("every level has enemies enough, each complete", (ok, is) => {
  const p = makePage(), hex = /^#[0-9a-f]{6}$/i, poses = ["idle", "coil", "dash", "strike", "follow", "hit", "win", "fall"];
  for (const l of p.LEVELS) ok(p.FOES.filter((f) => f.level === l.id).length >= 8, `${l.id}: fewer than eight enemies`);
  for (const what of ["id", "name", "sub", "intro"]) is(new Set(p.FOES.map((f) => f[what])).size, p.FOES.length, "different " + what);
  for (const f of p.FOES) {
    ok(p.TEMPER[f.temper] && ["HIM", "HER", "IT"].includes(f.call) && f.size >= 0.8 && f.size <= 1.25, `${f.id}: temper, call or size`);
    ok(f.name.length <= 2 && f.sub.length <= 30 && / · /.test(f.sub) && f.intro.length <= 175, `${f.id}: a text is too long`);
    ok(["foe", "deep", "glow", "slab", "under", "name"].every((k) => hex.test(f.colors[k])) && f.crest.length >= 5, `${f.id}: colours or crest`);
    ok(poses.every((k) => p.POSES[f.id][k] && Object.values(p.POSES[f.id][k]).every(Number.isFinite)), `${f.id}: a pose is missing or broken`);
  }
});
test("a run meets one random enemy per level, N5 to N1, and other ones next time", (ok, is) => {
  const met = new Set(), storage = {}; let before = [];
  for (let seed = 1; seed <= 80; seed++) {
    const p = makePage({ seed: seed * 7919, storage }), ids = p.G.lineup.map((f) => f.id);
    is(p.G.lineup.map((f) => f.level).join(), "n5,n4,n3,n2,n1", "levels in order");
    ok(!ids.some((x) => before.includes(x)), `${ids} follows ${before}`); before = ids; ids.forEach((x) => met.add(x));
  }
  is(met.size, p20().FOES.length, "enemies met in 80 runs");
  const p = makePage({ seed: 5 }), first = p.G.lineup; p.begin(); is(p.G.lineup, first, "the enemy on the title screen is the first one");
  while (p.G.scene === "duel") { p.wrong(); p.goOn(); } p.face(); ok(first.every((f, i) => f.id !== p.G.lineup[i].id), "the next run draws again");
  function p20() { return makePage(); }
});
test("every enemy stands, strikes, is hit, wins and falls without breaking the drawing", (ok) => {
  const p = makePage({ record: true }); p.begin();
  for (const foe of p.FOES) {
    const f = new p.Fighter("R"), n = p.calls.length; f.foe = foe; f.palette = foe.palette;
    for (const [state, t] of [["idle", 1], ["attack", 0.9], ["hit", 0.6], ["win", 1], ["defeat", 1.2]]) { f.trigger(state); for (let k = 0; k < t * 20; k++) { f.update(0.05); f.draw(p.D.app.getContext("2d"), 800, 600); } }
    const bad = p.calls.slice(n).find((c) => c.slice(1).some((x) => typeof x === "number" && !Number.isFinite(x)));
    ok(!bad, `${foe.id}: ${bad}`);
    const depth = p.calls.slice(n).reduce((d, c) => d + (c[0] === "save") - (c[0] === "restore"), 0); ok(depth === 0, `${foe.id}: save without restore`);
  }
});

/* --- progress --- */
test("progress survives a reload; damaged or blocked storage does no harm", (ok, is) => {
  const a = makePage(), P = a.Progress;
  is(P.status("日"), "new", "untouched");
  P.record("日", true); is(P.status("日"), "learning", "right once");
  P.record("日", true); is(P.status("日"), "known", "right twice");
  P.record("日", false); is(P.status("日"), "missed", "missed after that");
  P.record("月", true); P.record("月", true);
  const b = makePage({ storage: a.storage });
  is(b.Progress.status("日") + b.Progress.status("月"), "missedknown", "after a reload");
  is(b.Progress.known(), 1, "known kanji after a reload");
  for (const bad of ["{", "null", "[]", '{"kanji":5}', '{"count":-1,"kanji":{"日":null,"月":{"level":"x"}}}']) {
    const c = makePage({ storage: { kanjiDuelProgress: bad, kanjiDuelBest: "x" } });
    c.begin(); is(c.G.scene, "duel", `with stored ${bad}`); is(c.G.best, 0, "best streak");
  }
  const d = makePage({ blocked: true }); d.begin(); d.right(); is(d.G.streak, 1, "a duel with blocked storage");
});

/* --- the duel --- */
test("a full run: five enemies, healing, victory", (ok, is) => {
  const p = makePage(); p.begin();
  p.wrong(); p.goOn(); p.wrong(); p.goOn();
  let hp = 100 - 2 * p.G.lineup[0].dmg; const all = p.KANJI.length, hits = p.G.lineup.reduce((n, e) => n + e.hits, 0);
  is(p.G.playerHp, hp, "vigor after two hits"); is(p.D.playerHp.style.width, hp + "%", "its bar");
  p.G.lineup.forEach((e, i) => {
    is(p.G.enemyIndex, i, "enemy"); is(p.D.enemyHp.style.width, "100%", "enemy bar at the start");
    ok(p.D.answers.children.length === 3, "three answers");
    ok(p.D.answers.children.every((b) => b.kanji.lvl === p.LEVELS[i].id && e.level === p.LEVELS[i].id), "answers from this enemy's level");
    p.beatEnemy();
    if (i < 4) is(p.G.playerHp, hp = Math.min(100, hp + 25), "vigor after the rest");
  });
  is(p.G.scene, "victory", "end"); is(p.G.right, hits, "right answers"); is(p.G.asked, hits + 2, "questions");
  const met = Object.keys(p.Progress.kanji).length, t = p.D.msgBody.textContent;
  ok(t.includes(`${hits} of ${hits + 2} right`) && t.includes(`Kanji met: ${met} of ${all} (+${met})`), t);
  ok(makePage({ storage: p.storage }).D.titleStats.textContent.includes(`Kanji met: ${met} of ${all}`), "progress on the title screen");
});
test("harder levels hit harder, and temper counts", (ok, is) => {
  for (let seed = 1; seed <= 4; seed++) {
    const p = makePage({ seed: seed * 7919 }); p.begin();
    p.G.lineup.forEach((e, i) => {
      const l = p.LEVELS[i], t = p.TEMPER[e.temper]; is(e.dmg, l.dmg + t.dmg, e.id + " damage"); is(e.timer, l.timer + t.timer, e.id + " time");
      p.G.playerHp = 100; p.G.enemyHits = 1; p.wrong(); is(p.G.playerHp, 100 - e.dmg, e.sub); p.goOn(); p.beatEnemy();
    });
  }
});
test("the countdown runs its time, then counts as a miss", (ok, is) => {
  const p = makePage(); p.begin();
  p.wait(p.G.enemy.timer * 1000 - 700); is(p.G.scene, "duel", "shortly before the end"); is(p.G.playerHp, 100, "vigor");
  p.wait(300 + p.PACE.lesson + 100);
  is(p.G.scene, "lesson", "when time is up"); is(p.G.playerHp, 100 - p.G.enemy.dmg, "vigor");
  ok(p.D.answers.children.every((b) => mark(b) === (b.kanji === p.G.current ? "right" : "")), "only the right answer is marked");
  ok(p.D.lessonPicked.textContent.includes("Time ran out"), "the lesson says why");
});
test("a right answer shows reading, meaning and a word", (ok, is) => {
  const p = makePage(); p.begin(); const x = p.G.current;
  p.click(p.button(true)); p.wait(200);
  const t = p.D.reading.textContent;
  ok([...x.kun, ...x.on].every((r) => t.includes(r.replace(".", ""))) && t.includes(x.m) && t.includes(x.w[0][0]), t);
  ok(p.D.answers.children.every((b) => mark(b) === (b.kanji === x ? "right" : "") && b.disabled), "marks");
  p.wait(p.PACE.right); is(p.G.scene, "duel", "goes on by itself"); is(p.D.reading.textContent, "", "cleared for the next kanji");
});
test("Pause keeps the answer after a hit, until the player goes on", (ok, is) => {
  const p = makePage(); p.begin(); const x = p.G.current; p.click(p.button(true));
  p.wait(100); p.click(p.D.pauseBtn); is(p.G.scene, "resolving", "a tap in the same moment as the answer");
  p.wait(1400); p.click(p.D.pauseBtn); p.wait(60000);
  is(p.G.scene, "lesson", "a minute later"); is(p.D.lessonKanji.textContent, x.k, "kanji"); is(p.G.enemyHits, 2, "the blow counted once");
  is(p.D.answers.children.length, 3, "the options are still there"); ok(p.D.lessonPicked.textContent.includes("right"), "says it was right");
  is(p.D.holdBtn.disabled, true, "Pause is pressed"); p.goOn(); is(p.G.scene, "duel", "after Continue"); ok(p.G.current !== x, "a different kanji");
  p.right(); p.click(p.button(true)); p.wait(1500); is(p.G.enemyHits, 0, "last hit"); p.click(p.D.pauseBtn); p.wait(9000);
  is(p.enemy.state, "idle", "the beaten enemy waits too"); p.goOn(); p.click(p.D.app); p.wait(100);
  is(p.enemy.state, "defeat", "then falls"); ok(p.enemy.t > 0.5, "a second tap does not make it fall again"); p.wait(3000);
  is(p.G.scene, "intro", "then the next enemy"); is(p.G.enemyIndex, 1, "one enemy further, not two");
});
test("a lesson goes on by itself, unless it is paused or time ran out", (ok, is) => {
  const p = makePage(); p.begin(); p.wrong(); is(p.D.holdBtn.disabled, false, "Pause is offered");
  p.click(p.D.quiz); is(p.G.scene, "lesson", "a tap beside the buttons does not end it");
  p.wait(p.PACE.study - 700); is(p.G.scene, "lesson", "just before"); p.wait(400); is(p.G.scene, "duel", "after its time"); p.wait(500);
  p.wrong(); p.click(p.D.holdBtn); is(p.G.scene, "lesson", "paused"); p.wait(60000); is(p.G.scene, "lesson", "a minute later");
  p.click(p.D.quiz); is(p.G.scene, "duel", "a tap anywhere goes on");
  p.wait(60000); is(p.G.scene, "lesson", "nobody there: waits after the first missed countdown"); is(p.G.playerHp, 100 - 3 * p.G.enemy.dmg, "vigor");
});
test("a miss shows a lesson", (ok, is) => {
  const p = makePage(); p.begin(); const x = p.G.current, b = p.button(false);
  p.click(b); is(mark(b), "wrong", "chosen answer"); is(mark(p.button(true)), "right", "right answer");
  p.wait(2000); is(p.G.scene, "lesson", "scene"); is(p.G.playerHp, 100 - p.G.enemy.dmg, "vigor");
  ok(p.D.quiz.classList.contains("teaching"), "lesson is visible");
  is(p.D.lessonKanji.textContent, x.k, "kanji"); is(p.D.lessonMeaning.textContent, x.m, "meaning");
  ok(x.w.every((w) => w.every((s) => p.D.lessonWords.textContent.includes(s))), "example words");
  ok(p.D.lessonPicked.textContent.includes(b.kanji.k) && p.D.lessonPicked.textContent.includes(b.kanji.m), "names the chosen kanji");
  p.goOn(); is(p.G.scene, "duel", "after Continue"); ok(p.G.current !== x, "a different kanji");
  ok(!p.D.quiz.classList.contains("teaching"), "lesson is gone");
});
test("defeat: last lesson first, then every missed kanji is listed", (ok, is) => {
  const p = makePage(); p.begin(); const missed = [];
  for (let i = 0; p.G.playerHp > 0 && i < 20; i++) { is(p.G.scene, "duel", `question ${i + 1}`); missed.push(p.G.current); p.wrong(); is(p.G.scene, "lesson", `lesson ${i + 1}`); if (p.G.playerHp > 0) p.goOn(); }
  is(p.G.playerHp, 0, "vigor"); p.goOn(); is(p.G.scene, "gameover", "end");
  ok(missed.every((x) => p.D.msgBody.textContent.includes(x.k) && p.D.msgBody.textContent.includes(x.m)), "missed kanji are listed");
  p.face(); is(p.G.scene, "intro", "try again");
  is(p.G.playerHp, 100, "vigor in the new run"); is(p.G.missed.size, 0, "missed list in the new run");
});
test("the best streak is kept, also after a miss, a defeat and a reload", (ok, is) => {
  const p = makePage(); p.begin(); const hits = p.G.lineup.reduce((n, e) => n + e.hits, 0);
  for (let i = 0; i < 4; i++) p.beatEnemy();
  while (p.G.enemyHits > 1) p.right();
  p.wrong(); p.goOn(); p.right(); p.wait(3000);
  is(p.G.scene, "victory", "end"); ok(p.D.msgBody.textContent.includes(`Best streak: ${hits - 1}`), p.D.msgBody.textContent);
  is(p.storage.kanjiDuelBest, String(hits - 1), "stored"); is(makePage({ storage: p.storage }).G.best, hits - 1, "after a reload");
  const q = makePage(); q.begin(); q.right(); q.right(); while (q.G.scene === "duel") { q.wrong(); q.goOn(); }
  is(q.G.scene, "gameover", "end"); is(q.storage.kanjiDuelBest, "2", "stored after a defeat");
});

/* --- controls --- */
test("keys: 1–3 answer, P pauses, Space and Enter go on but never restart a duel", (ok, is) => {
  const p = makePage(); p.key("Enter"); p.wait(500); is(p.G.scene, "intro", "Enter on the title");
  p.key(" "); p.wait(500); is(p.G.scene, "duel", "Space on the intro");
  p.right(); const run = p.G.run, hits = p.G.enemyHits;
  p.key(" "); p.key("Enter"); p.click(p.D.msgBtn); p.click(p.D.startBtn); p.wait(100);
  is(p.G.scene, "duel", "Space and Enter in a duel"); is(p.G.run, run, "same run"); is(p.G.enemyHits, hits, "enemy hits");
  p.key(String(p.D.answers.children.indexOf(p.button(false)) + 1)); is(p.G.scene, "resolving", "number key answers");
  p.wait(2000); p.key("Enter"); is(p.G.scene, "duel", "Enter ends the lesson");
  p.wait(500); p.click(p.button(true)); p.wait(600); p.key("p"); is(p.G.scene, "lesson", "P pauses"); p.wait(20000); p.key("p"); is(p.G.scene, "duel", "P again goes on");
  p.wait(500); p.click(p.button(false)); p.wait(1700); p.key("P"); p.wait(20000); is(p.G.scene, "lesson", "P in a lesson"); p.key("Enter");
  p.wait(500); p.click(p.button(true)); p.wait(600); p.key("Enter"); is(p.enemy.state, "defeat", "Enter skips the wait, here after the last hit");
});
test("a double tap does not press through to the next screen", (ok, is) => {
  const p = makePage(); p.click(p.D.startBtn); p.click(p.D.msgBtn); is(p.G.scene, "intro", "second tap on Begin");
  p.wait(500); p.click(p.D.msgBtn); p.wait(100); p.click(p.button(true)); is(p.G.answered, false, "second tap on Face him");
  p.wait(400); p.click(p.button(false)); p.wait(p.PACE.lesson + 40); p.click(p.D.lessonBtn); is(p.G.scene, "lesson", "tap as the lesson appears");
});
test("steps left over from an earlier run do nothing", (ok, is) => {
  const p = makePage(); p.begin(); p.click(p.button(false)); p.startGame(); p.wait(5000);
  is(p.G.scene, "intro", "scene"); is(p.G.playerHp, 100, "vigor"); is(p.G.timerActive, false, "countdown");
});
test("mute works, is remembered and is announced", (ok, is) => {
  const p = makePage(); p.begin(); p.click(p.D.muteBtn);
  is(p.Audio0.muted, true, "muted"); is(p.D.muteBtn.attrs["aria-pressed"], "true", "pressed state");
  const q = makePage({ storage: p.storage }); is(q.Audio0.muted, true, "after a reload"); q.click(q.D.muteBtn); is(q.Audio0.muted, false, "unmuted");
  p.wrong(); p.click(p.D.muteBtn); is(p.G.scene, "lesson", "muting does not skip the lesson");
});
test("sound comes back after an interruption", (ok, is) => {
  const p = makePage(); p.begin(); const ac = p.audio();
  for (const state of ["suspended", "interrupted"]) { ac.state = state; p.fire(p.D.quiz, "pointerup"); is(ac.state, "running", `tap while ${state}`); }
  p.doc.hidden = true; p.fire(p.doc, "visibilitychange"); is(ac.state, "suspended", "page hidden");
  p.doc.hidden = false; p.fire(p.doc, "visibilitychange"); is(ac.state, "running", "page visible again");
});

/* --- drawing --- */
test("beaten fighters fall backwards", (ok) => {
  const p = makePage();
  for (const side of ["L", "R"]) {
    const f = new p.Fighter(side); f.trigger("defeat"); f.t = f.dur;
    ok(f.rig().tilt < -1, `${side}: leans ${f.rig().tilt}; draw() mirrors it for the enemy`);
  }
});
test("fighters grow with the screen", (ok) => {
  const p = makePage(); p.wait(40); ok(p.player.scale > 1.3 && p.enemy.scale > 1.3, `scale ${p.player.scale} at 1180x820`);
});

test("the scarf trails behind and never curls round to the front", (ok) => {
  const p = makePage(); p.begin(); let front = -99, frames = 0;
  const look = () => p.player.cloth.forEach((pts) => pts.forEach((q, i) => { if (i) front = Math.max(front, q.x - pts[0].x); }));
  for (const good of [true, false]) { p.click(p.button(good)); for (let i = 0; i < 90; i++) { p.wait(20); look(); frames++; } if (!good) p.goOn(); }
  p.player.trigger("win"); for (let i = 0; i < 60; i++) { p.wait(20); look(); frames++; }
  ok(front < 22, `reaches ${front.toFixed(1)} units past the neck in ${frames} frames`);
});
test("each enemy has a place of its own, and its light follows the hits", (ok, is) => {
  const p = makePage(); p.begin(); const places = [], first = p.World.layers;
  for (let i = 0; i < 5; i++) {
    places.push(p.World.layers.p); const before = p.World.light; p.right(); p.wait(3000 - p.PACE.right);
    ok(before < 0.05 && p.World.light > 0.1, `enemy ${i + 1}: light ${before} -> ${p.World.light}`);
    if (p.G.scene === "lesson") p.goOn(); if (i < 4) p.beatEnemy();
  }
  is(new Set(places).size, 5, "different places"); is(first.sky.c.width, 0, "memory of the first place is given back");
});
test("the bars show one segment per hit, the flame counts the streak", (ok, is) => {
  const p = makePage(); p.begin();
  is(p.D.enemyCuts.children.length, p.G.lineup[0].hits, "segments"); ok(!p.D.streak.classList.contains("on"), "no flame at the start");
  p.right(); p.right(); ok(p.D.streak.classList.contains("on"), "flame from two on"); is(p.D.streakNum.textContent, "2", "number");
  p.click(p.button(false)); p.wait(p.PACE.impact + 40); ok(!p.D.streak.classList.contains("on"), "gone after a miss");
  is(p.D.flash.style.left, "27%", "the word stands above the one who was hit");
});

/* --- music --- */
test("every N1 boss has a song that grows from N5 to N1", (ok, is) => {
  const { Music, SONGS, FOES } = makePage();
  for (const { id } of FOES.filter((f) => f.level === "n1")) {
    if (!SONGS[id]) { ok(false, `no song for ${id}`); continue; }
    let before = { bpm: 0, busy: 0 };
    for (let l = 0; l < 5; l++) {
      const passes = [0, 1, 2, 3].map((p) => Music.compose(id, l, p)), sec = passes.reduce((t, s) => t + s.beats * 60 / s.bpm, 0);
      const now = { bpm: passes[0].bpm, busy: passes.reduce((t, s) => t + s.events.length, 0) / sec };
      ok(passes.every((s) => s.beats * 60 / s.bpm > 30 && s.beats * 60 / s.bpm < 90), `${id} ${l}: loop too short or too long`);
      ok(now.bpm >= before.bpm, `${id} ${l}: slower than the level before`); ok(now.busy > before.busy, `${id} ${l}: no more notes than the level before`);
      for (const i of Music.instruments(id, l)) ok(fs.existsSync(path.join(__dirname, `music/bank/${i}.js`)), `${id} ${l}: no recording of ${i}`);
      before = now;
    }
  }
});
async function musicPlays() {
  const problems = [], ok = (c, what) => { if (!c) problems.push(what); }, settle = () => new Promise((r) => setImmediate(r));
  const p = makePage(), { Music, SoundBank } = p, boss = p.G.lineup[4].id;
  for (const l of [0, 1, 2, 3, 4]) for (const i of Music.instruments(boss, l)) new Function("SoundBank", read(`music/bank/${i}.js`))(SoundBank);
  for (const b of Object.values(SoundBank)) b.notes.forEach((n) => (n.d = ""));
  p.begin(); for (let i = 0; i < 40; i++) await settle();
  const ac = p.audio(), run = (sec, step = 0.05) => { const from = ac.started.length; for (let t = 0; t < sec; t += step) { ac.currentTime += step; Music.tick(); } return ac.started.length - from; };
  ok(Music.playing() && Music.playing().id === boss, `the song of ${boss} should play, not ${JSON.stringify(Music.playing())}`);
  ok(run(20) > 5, "no notes in 20 seconds");
  ok(ac.started.every((t) => Number.isFinite(t)), "a note without a time");
  let from = ac.started.length; ac.currentTime += 60; Music.tick(); ok(ac.started.length - from < 25, `${ac.started.length - from} notes at once after a stall`);
  p.beatEnemy(); run(9); ok(Music.playing().level === 1, "the second enemy brings the second level");
  Music.level(4); run(0.2); ok(Music.playing().level === 1, "the level changes at a bar line, not at once"); run(6); ok(Music.playing().level === 4, "level 4 reached");
  run(200, 0.2); ok(Music.playing().pass >= 1, "the loop goes round");
  p.click(p.D.muteBtn); ok(run(10) === 0, "notes although muted"); p.click(p.D.muteBtn); ok(run(10) > 5, "no notes after unmuting");
  while (p.G.scene !== "gameover") { p.wrong(); if (p.G.scene === "lesson") p.goOn(); }
  ok(!Music.playing() && run(5) === 0, "the music ends with the duel");
  p.wait(4000); p.click(p.D.msgBtn); for (let i = 0; i < 40; i++) await settle();
  ok(Music.playing() && Music.playing().id === p.G.lineup[4].id && Music.playing().level === 0, "the next run starts with the song of its own boss");
  test("the music follows the run, bar lines, mute and defeat", (o) => problems.forEach((x) => o(false, x)));
}

musicPlays().catch((e) => test("the music follows the run, bar lines, mute and defeat", () => { throw e; })).then(() => {
console.log(failed ? `\n*** ${failed} FAILED, ${passed} passed ***` : `\nALL ${passed} TESTS PASSED`);
process.exitCode = failed ? 1 : 0;
});
