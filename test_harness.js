/* Tests of the rules, the learning logic and the game flow, without a browser:

     node test_harness.js

   Runs the real kanji.js, learn.js, world.js and game.js on a stand-in page with a simulated clock, so
   countdowns and pauses take their full time in the game and none here. What only a browser can
   show (layout, contrast, real taps) is in tools/browser-check.js. */
"use strict";
const fs = require("fs"), path = require("path");
const read = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const code = ["kanji.js", "learn.js", "world.js", "game.js"].map(read).join("\n");
const html = read("index.html");

/* ---------------- Stand-in page ---------------- */
function makePage({ storage = {}, blocked = false, seed = 1 } = {}) {
  let now = 0, timers = [], frame = null, order = 0;
  const ctx = new Proxy({}, {
    get: (t, p) => (/^create.*Gradient$/.test(p) ? () => ({ addColorStop() {} }) : (...a) => { calls.push([p, ...a]); }),
    set: () => true,
  });
  const calls = [];
  function el(tag, id) {
    const cls = new Set(), handlers = {}, attrs = {};
    let text = "";
    const e = {
      tagName: tag.toUpperCase(), id, style: {}, children: [], disabled: false, offsetWidth: 1, parent: null, attrs,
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
    hidden: false, activeElement: null, createElement: (t) => el(t),
    getElementById(id) {
      if (!html.includes(`id="${id}"`)) throw new Error(`index.html has no #${id}`);
      if (!ids[id]) { ids[id] = el(/Btn$/.test(id) ? "button" : "div", id); if (id !== "app") ids[id].parent = doc.getElementById("app"); }
      return ids[id];
    },
  });
  class AudioStub {
    constructor() { this.state = "running"; this.currentTime = 0; this.sampleRate = 100; this.destination = {}; AudioStub.last = this; }
    resume() { this.state = "running"; } suspend() { this.state = "suspended"; }
    node() {
      const param = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {} });
      return { gain: param(), frequency: param(), connect: (x) => x, start() {}, stop() {} };
    }
    createOscillator() { return this.node(); } createGain() { return this.node(); } createBiquadFilter() { return this.node(); }
    createBufferSource() { return this.node(); } createBuffer(c, n) { return { getChannelData: () => new Float32Array(n) }; }
  }
  const localStorage = { getItem: (k) => (k in storage ? storage[k] : null), setItem: (k, v) => { storage[k] = String(v); } };
  const win = { innerWidth: 1180, innerHeight: 820, devicePixelRatio: 2, addEventListener() {}, AudioContext: AudioStub,
    get localStorage() { if (blocked) throw new Error("SecurityError"); return localStorage; } };
  let s = seed;                                      // repeatable randomness
  const math = Object.create(Math, { random: { value: () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; } } });

  const G = new Function("window", "document", "performance", "requestAnimationFrame", "setTimeout", "setInterval", "clearInterval", "Math",
    code + `;return {G, D, World, KANJI, ENEMIES, CLOSE_MEANINGS, Progress, Picker, Audio0, Fighter, player, get enemy() { return enemy; },
      buildAnswers, sameMeaning, looksAlike, PACE, TAP_GUARD, startGame};`)(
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
  for (const x of KANJI) {
    ok(x.m && x.p && /^n[45]$/.test(x.lvl), `${x.k}: meaning, components or level missing`);
    ok(x.kun.length + x.on.length > 0 && [...x.kun, ...x.on].length <= 4, `${x.k}: needs 1 to 4 readings`);
    ok(x.kun.every((r) => /^[ぁ-ん]+(\.[ぁ-ん]+)?$/.test(r)) && x.on.every((r) => /^[ァ-ヶ]+$/.test(r)), `${x.k}: odd reading`);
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
  is(p.ENEMIES.map((e) => e.alike).join(), "0,1,2", "look-alike answers per enemy");
  for (const e of p.ENEMIES) for (const x of p.KANJI.filter((x) => e.levels.includes(x.lvl))) {
    const possible = p.KANJI.filter((y) => y !== x && e.levels.includes(y.lvl) && !p.sameMeaning(x, y) && p.looksAlike(x, y)).length;
    for (let i = 0; i < 5; i++) {
      const a = p.buildAnswers(x, e.levels, e.alike), others = a.filter((y) => y !== x);
      ok(a.length === 3 && others.length === 2 && new Set(a.map((y) => y.m)).size === 3, `${x.k}: not three different answers`);
      ok(others.every((y) => !p.sameMeaning(x, y)), `${x.k}: ${others.map((y) => y.m)} could be right too`);
      ok(others.every((y) => e.levels.includes(y.lvl)), `${x.k}: answer from another level`);
      ok(others.filter((y) => p.looksAlike(x, y)).length >= Math.min(e.alike, possible), `${x.k}: too few look-alikes`);
    }
  }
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
/* Picking at random (the first version) took 12 and 49 games. Repeating missed kanji costs a little
   at the start and pays off later. */
test("half the kanji come up within 14 games, 95% within 30", (ok) => {
  let half = 0, most = 0; const RUNS = 15;
  for (let r = 1; r <= RUNS; r++) {
    const p = makePage({ seed: r * 7919 }), seen = () => Object.keys(p.Progress.kanji).length / p.KANJI.length;
    let games = 0, h = 0, rnd = r;
    while (seen() < 0.95 && games < 200) {
      games++; p.Picker.startRun();
      for (const e of p.ENEMIES) for (let hits = 0; hits < e.hits;) {
        rnd = (rnd * 48271) % 2147483647;
        const right = rnd / 2147483647 < 0.9; p.Progress.record(p.Picker.pick(e.levels).k, right); if (right) hits++;
      }
      if (!h && seen() >= 0.5) h = games;
    }
    half += h / RUNS; most += games / RUNS;
  }
  console.log(`      at 90% right answers: half after ${half.toFixed(1)} games, 95% after ${most.toFixed(1)}`);
  ok(half <= 14 && most <= 30, "too slow");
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
test("a full run: three enemies, healing, victory", (ok, is) => {
  const p = makePage(); p.begin();
  p.wrong(); p.goOn(); p.wrong(); p.goOn();
  is(p.G.playerHp, 64, "vigor after two hits by the Oni"); is(p.D.playerHp.style.width, "64%", "its bar");
  p.ENEMIES.forEach((e, i) => {
    is(p.G.enemyIndex, i, "enemy"); is(p.D.enemyHp.style.width, "100%", "enemy bar at the start");
    ok(p.D.answers.children.length === 3, "three answers");
    ok(p.D.answers.children.every((b) => e.levels.includes(b.kanji.lvl)), "answers from this enemy's levels");
    p.beatEnemy();
    if (i < 2) is(p.G.playerHp, [84, 100][i], "vigor after the rest");
  });
  is(p.G.scene, "victory", "end"); is(p.G.right, 12, "right answers"); is(p.G.asked, 14, "questions");
  const met = Object.keys(p.Progress.kanji).length, t = p.D.msgBody.textContent;
  ok(t.includes("12 of 14 right") && t.includes(`Kanji met: ${met} of 260 (+${met})`), t);
  ok(makePage({ storage: p.storage }).D.titleStats.textContent.includes(`Kanji met: ${met} of 260`), "progress on the title screen");
});
test("each enemy deals its own damage", (ok, is) => {
  [18, 24, 32].forEach((dmg, i) => {
    const p = makePage(); p.begin(); for (let n = 0; n < i; n++) p.beatEnemy();
    p.wrong(); is(p.G.playerHp, 100 - dmg, p.ENEMIES[i].sub);
  });
});
test("the countdown runs its time, then counts as a miss", (ok, is) => {
  const p = makePage(); p.begin();
  p.wait(8300); is(p.G.scene, "duel", "after 8.8 of 9 seconds"); is(p.G.playerHp, 100, "vigor");
  p.wait(300 + p.PACE.lesson + 100);
  is(p.G.scene, "lesson", "after 9 seconds"); is(p.G.playerHp, 82, "vigor");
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
  p.wait(9000 + 60000); is(p.G.scene, "lesson", "nobody there: waits after the first missed countdown"); is(p.G.playerHp, 100 - 3 * 18, "vigor");
});
test("a miss shows a lesson", (ok, is) => {
  const p = makePage(); p.begin(); const x = p.G.current, b = p.button(false);
  p.click(b); is(mark(b), "wrong", "chosen answer"); is(mark(p.button(true)), "right", "right answer");
  p.wait(2000); is(p.G.scene, "lesson", "scene"); is(p.G.playerHp, 82, "vigor");
  ok(p.D.quiz.classList.contains("teaching"), "lesson is visible");
  is(p.D.lessonKanji.textContent, x.k, "kanji"); is(p.D.lessonMeaning.textContent, x.m, "meaning");
  ok(x.w.every((w) => w.every((s) => p.D.lessonWords.textContent.includes(s))), "example words");
  ok(p.D.lessonPicked.textContent.includes(b.kanji.k) && p.D.lessonPicked.textContent.includes(b.kanji.m), "names the chosen kanji");
  p.goOn(); is(p.G.scene, "duel", "after Continue"); ok(p.G.current !== x, "a different kanji");
  ok(!p.D.quiz.classList.contains("teaching"), "lesson is gone");
});
test("defeat: last lesson first, then every missed kanji is listed", (ok, is) => {
  const p = makePage(); p.begin(); const missed = [];
  for (let i = 0; i < 6; i++) { is(p.G.scene, "duel", `question ${i + 1}`); missed.push(p.G.current); p.wrong(); is(p.G.scene, "lesson", `lesson ${i + 1}`); if (i < 5) p.goOn(); }
  is(p.G.playerHp, 0, "vigor"); p.goOn(); is(p.G.scene, "gameover", "end");
  ok(missed.every((x) => p.D.msgBody.textContent.includes(x.k) && p.D.msgBody.textContent.includes(x.m)), "missed kanji are listed");
  p.face(); is(p.G.scene, "intro", "try again");
  is(p.G.playerHp, 100, "vigor in the new run"); is(p.G.missed.size, 0, "missed list in the new run");
});
test("the best streak is kept, also after a miss, a defeat and a reload", (ok, is) => {
  const p = makePage(); p.begin(); p.beatEnemy(); p.beatEnemy();
  for (let i = 0; i < 4; i++) p.right();
  p.wrong(); p.goOn(); p.right(); p.wait(3000);
  is(p.G.scene, "victory", "end"); ok(p.D.msgBody.textContent.includes("Best streak: 11"), p.D.msgBody.textContent);
  is(p.storage.kanjiDuelBest, "11", "stored"); is(makePage({ storage: p.storage }).G.best, 11, "after a reload");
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
test("sound comes back after an interruption and does not pile up", (ok, is) => {
  const p = makePage(); p.begin(); const ac = p.audio();
  for (const state of ["suspended", "interrupted"]) { ac.state = state; p.fire(p.D.quiz, "pointerup"); is(ac.state, "running", `tap while ${state}`); }
  p.doc.hidden = true; p.fire(p.doc, "visibilitychange"); is(ac.state, "suspended", "page hidden");
  p.doc.hidden = false; p.fire(p.doc, "visibilitychange"); is(ac.state, "running", "page visible again");
  const m = p.Audio0.music; let notes = 0; m.schedule = () => notes++;
  m.tick(); notes = 0; ac.currentTime += 5; m.tick(); ok(notes <= 1, `${notes} notes at once after a 5 second stall`);
  notes = 0; for (let i = 0; i < 100; i++) { ac.currentTime += 0.1; m.tick(); } ok(notes > 25 && notes < 30, `${notes} notes in 10 seconds`);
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
  for (let i = 0; i < 3; i++) {
    places.push(p.World.layers.p); const before = p.World.light; p.right(); p.wait(3000 - p.PACE.right);
    ok(before < 0.05 && p.World.light > 0.1, `enemy ${i + 1}: light ${before} -> ${p.World.light}`);
    if (p.G.scene === "lesson") p.goOn(); if (i < 2) p.beatEnemy();
  }
  is(new Set(places).size, 3, "different places"); is(first.sky.c.width, 0, "memory of the first place is given back");
});
test("the bars show one segment per hit, the flame counts the streak", (ok, is) => {
  const p = makePage(); p.begin();
  is(p.D.enemyCuts.children.length, p.ENEMIES[0].hits, "segments"); ok(!p.D.streak.classList.contains("on"), "no flame at the start");
  p.right(); p.right(); ok(p.D.streak.classList.contains("on"), "flame from two on"); is(p.D.streakNum.textContent, "2", "number");
  p.click(p.button(false)); p.wait(p.PACE.impact + 40); ok(!p.D.streak.classList.contains("on"), "gone after a miss");
  is(p.D.flash.style.left, "27%", "the word stands above the one who was hit");
});

console.log(failed ? `\n*** ${failed} FAILED, ${passed} passed ***` : `\nALL ${passed} TESTS PASSED`);
process.exitCode = failed ? 1 : 0;
