"use strict";
module.exports = ({ test, makePage, read }) => {
const DAY = 864e5, NOON = new Date(2027, 0, 4, 12).getTime(), KEY = "kanjiDuelProgress";
const LEVELS = ["n5", "n4", "n3", "n2", "n1"];
/* A page whose calendar the test turns: p.day(3) = three days after the start. */
function page(options) {
  const p = makePage(options); let at = 0;
  p.day = (n) => { at = n; };
  p.Clock.now = () => NOON + at * DAY;
  p.get = (k) => p.KANJI.find((x) => x.k === k);
  p.of = (level) => p.KANJI.filter((x) => x.lvl === level);
  return p;
}
/* Plays a run of n questions; right(q, i) says how each is answered. -> the questions with their status before */
function run(p, levels, right, n = 22) {
  const all = [...new Set([].concat(levels))];
  p.Picker.startRun(all);
  return Array.from({ length: n }, (_, i) => {
    const q = p.Picker.next(Array.isArray(levels) && levels.length > 1 ? [levels[Math.min(levels.length - 1, Math.floor(i * levels.length / n))]] : all);
    const was = p.Progress.status(q.x.k), due = p.Progress.isDue(q.x.k), ok = right({ ...q, was }, i);
    p.Progress.record(q.x.k, ok, q.kind);
    return { ...q, was, due, ok };
  });
}
const entry = (more) => ({ level: 1, right: 1, wrong: 0, seen: 1, day: 0, due: 0, miss: "", ...more });

/* ---------------- Answers ---------------- */
test("meaning and kanji questions: one right answer, never two, look-alikes only where there are enough", (ok, is) => {
  const p = page();
  for (const [a, b] of ["思考", "小少", "右正", "店屋", "夜夕", "取受", "強力"]) ok(p.sameMeaning(p.get(a), p.get(b)) && p.sameMeaning(p.get(b), p.get(a)), `${a} and ${b} count as different`);
  ok(!p.sameMeaning(p.get("売"), p.get("買")), "売 and 買 should be allowed together");
  ok(p.looksAlike(p.get("待"), p.get("持")), "待 and 持 share a component");
  let few = 0, asked = 0;
  for (const level of LEVELS) for (const x of p.of(level)) {
    const like = p.of(level).filter((y) => y !== x && !p.sameMeaning(x, y) && p.looksAlike(x, y)).length;
    for (const alike of [0, 1, 2]) for (const kind of ["meaning", "kanji"]) {
      const a = p.buildAnswers({ x, kind, word: null }, [level], alike), wrong = a.filter((o) => !o.right).map((o) => o.x);
      ok(a.length === 3 && wrong.length === 2 && new Set(a.map((o) => o.text)).size === 3, `${x.k}: not three different answers`);
      ok(a.find((o) => o.right).x === x && a.every((o) => o.text === (kind === "kanji" ? o.x.k : o.x.m) && o.lang === (kind === "kanji" ? "ja" : "en")), `${x.k}: odd ${kind} answers`);
      ok(wrong.every((y) => !p.sameMeaning(x, y) && y.lvl === level) && !p.sameMeaning(...wrong), `${x.k}: ${wrong.map((y) => y.k)} not clearly wrong`);
      asked++;
      if (wrong.filter((y) => p.looksAlike(x, y)).length < Math.min(kind === "kanji" ? Math.max(1, alike) : alike, Math.floor(like / 4))) few++;
    }
  }
  ok(few < asked / 100, `${few} of ${asked} questions with too few look-alikes`);     // now and then two look-alikes mean the same
});
test("a plural counts as its singular when meanings are compared, but only where it means the same", (ok, is) => {
  const p = page(); ok(p.sameMeaning(p.get("結"), p.get("絆")) && p.sameMeaning(p.get("絆"), p.get("結")), "結 tie and 絆 ties");
  /* made-up kanji, so that no group of close meanings decides */
  const pairs = [["tie / join", "bond / ties", 1], ["tiny bit", "tiny bits", 1], ["box", "boxes", 1], ["dish", "dishes", 1], ["berry", "berries", 1], ["house", "houses", 1], ["wave", "waves (sea)", 1],
    ["new", "news"], ["glass", "glasses"], ["even", "evening"], ["green", "greens"], ["scale", "scales"], ["rapid", "rapids"], ["good", "goods"], ["cramp", "cramped"], ["wick", "wicked"]];
  const list = pairs.flatMap(([a, b], i) => [a, b].map((m, j) => ({ k: String.fromCharCode(0x4e00 + 2 * i + j), m, p: "", lvl: "n5", w: [], on: [], kun: [] })));
  const L = new Function("window", "KANJI", "CLOSE_MEANINGS", read("learn.js") + ";return { sameMeaning, echoWord };")({}, list, []);
  pairs.forEach(([a, b, same], i) => {
    const [x, y] = list.slice(2 * i); is(L.sameMeaning(x, y) + " " + L.sameMeaning(y, x), `${!!same} ${!!same}`, `${a} and ${b}`);
    is(L.echoWord(y), b.split("/")[0].trim(), "what is shown stays");
  });
});
test("no kanji always shows the same three buttons", (ok) => {
  const p = page();
  for (const level of LEVELS) for (const x of p.of(level)) for (const alike of [1, 2]) {
    const seen = new Set();
    for (let i = 0; i < 12 && seen.size < 5; i++) p.buildAnswers({ x, kind: "meaning", word: null }, [level], alike).forEach((o) => { if (!o.right) seen.add(o.x.k); });
    ok(seen.size >= 5, `${x.k} with ${alike} look-alikes: only ${[...seen].join("")}`);
  }
});
test("the kana printed in the word give no reading away", (ok) => {
  const p = page(), hira = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96)); let n = 0; const bad = [];
  for (const x of p.KANJI) for (const word of x.w) {
    if (!/[ぁ-んァ-ヶ]/.test(word[0]) || !/^[ぁ-んー]+$/.test(word[1])) continue;
    const fits = new RegExp("^" + hira(word[0]).replace(/[^ぁ-んー]+/g, ".+") + "$"); n++;
    if (!p.buildAnswers({ x, kind: "reading", word }, [x.lvl], 1).some((o) => !o.right && fits.test(o.text))) bad.push(word[0]);
  }
  ok(bad.length < n / 20, `${bad.length} of ${n}: ${bad.slice(0, 20)}`);
});
test("reading questions: a fair word, and wrong readings that fit but are never valid", (ok) => {
  const other = new Function(read("kanji.js") + ';return typeof OTHER_READINGS === "undefined" ? {} : OTHER_READINGS;')();
  const p = page(), valid = new Map(), rank = (k) => LEVELS.indexOf(p.get(k).lvl);
  for (const [w, r] of p.KANJI.flatMap((x) => x.w)) valid.set(w, [...(valid.get(w) || []), r]);
  for (const [w, more] of Object.entries(other)) valid.set(w, [...(valid.get(w) || []), ...more]);
  /* the plain readings of two kanji put together: 寒気 is also かんき, whether a list says so or not */
  const hira = (r) => r.split(".")[0].replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96));
  const built = (w) => (/^[一-鿿]{1,2}$/.test(w) ? Array.from(w).reduce((all, k) => all.flatMap((a) => [...p.get(k).kun, ...p.get(k).on].map((r) => a + hira(r))), [""]) : []);
  ok(built("寒気").includes("かんき"), "寒気 put together");
  let without = 0, off = 0, odd = 0, n = 0;
  for (const x of p.KANJI) {
    const word = p.readingWord(x);
    if (!word) { without++; continue; }
    ok(x.w.includes(word) && Array.from(word[0]).every((c) => !/[一-鿿]/.test(c) || rank(c) <= rank(x.k)), `${x.k}: ${word[0]} has a harder kanji`);
    const a = p.buildAnswers({ x, kind: "reading", word }, [x.lvl], 1), tail = word[0].match(/[ぁ-ん]*$/)[0].slice(-1);
    ok(a.length === 3 && new Set(a.map((o) => o.text)).size === 3 && a.filter((o) => o.right).length === 1, `${word[0]}: not three different readings`);
    ok(a.find((o) => o.right).text === word[1], `${word[0]}: right answer`);
    for (const o of a) if (!o.right) {
      n++;
      ok(!valid.get(word[0]).includes(o.text), `${word[0]} is also read ${o.text}`);
      ok(o.lang === "ja" && o.word[1] === o.text && o.x.w.some((w) => w[0] === o.word[0]), `${word[0]}: ${o.text} belongs to no word`);
      ok(!built(word[0]).includes(o.text), `${word[0]} may also be read ${o.text}`);
      if (Math.abs(o.text.length - word[1].length) > 2) off++;
      if (tail && !o.text.endsWith(tail)) odd++;
    }
  }
  ok(without < 40, `${without} kanji without a fair word`);
  ok(off < n / 100, `${off} of ${n} wrong readings much longer or shorter`);
  ok(odd < n / 200, `${odd} of ${n} wrong readings end in other kana than the word`);
});

/* ---------------- Levels and days ---------------- */
test("a kanji climbs only on days it is due, rests longer each time, and is known after two days", (ok, is) => {
  const p = page(), P = p.Progress, e = () => P.kanji["日"];
  is(P.status("日"), "new", "untouched");
  P.record("日", true); P.record("日", true); P.record("日", true);
  is(P.status("日"), "learning", "right three times on one day"); is(e().level, 1, "level after one day");
  const rests = [], kinds = []; let day = 0;
  while (rests.length < 9) {
    const rest = e().due - p.today(); rests.push(rest);
    p.day(day + rest - 1); ok(!P.isDue("日"), `due a day too early after ${rest}`);
    p.day(day += rest); ok(P.isDue("日"), `not due after ${rest} days`);
    kinds.push(p.question(p.get("日")).kind);
    P.record("日", true); is(P.status("日"), "known", "right on another day");
  }
  is(rests.join(), "1,3,7,16,35,90,180,365,365", "days of rest");
  is(kinds.join(), "meaning,reading,kanji,reading,kanji,meaning,reading,kanji,kanji", "kinds of question");
});
test("reading questions take turns with the example words, and a missed one is asked until it is right", (ok, is) => {
  const p = page(), P = p.Progress, record = P.save; P.save = () => {}; let two = 0;       // 2,813 kanji: saving each answer would take minutes
  for (const x of p.KANJI) {
    const asked = []; let day = 0; p.day(0);
    for (let i = 0; i < 9; i++) { const q = p.question(x); if (q.kind === "reading") asked.push(q.word); P.record(x.k, true, q.kind); day += Math.max(0, P.kanji[x.k].due - p.today()); p.day(day); }
    if (new Set(asked).size === 1 || !asked.length) continue;
    two++; ok(asked.length === 3 && asked[0] === asked[2] && asked[0] !== asked[1], `${x.k}: ${asked.map((w) => w[0])}`);
  }
  P.save = record; ok(two > 1800, `${two} kanji with two words`);
  const x = p.get("学"); p.day(0);
  for (const right of [2, 3, 4, 5]) {
    P.kanji["学"] = entry({ level: 4, right, day: p.today() - 16, due: p.today() }); const word = p.question(x).word;
    for (let i = 0; i < 3; i++) { P.record("学", false, "reading"); is(p.question(x).word, word, `${right} right, missed ${i + 1} times`); }
    P.record("学", true, "reading"); p.day(1); const next = p.question(x); is(next.kind, "reading", "again tomorrow"); is(next.word, word, `${right} right: the same word again the next day`);
    P.record("学", false, "reading"); is(p.question(x).word, word, `${right} right: missed again the next day, still the same word`); P.record("学", true, "reading"); p.day(2); is(p.question(x).word, word, `${right} right: and the day after`);
    P.record("学", true, "reading"); p.day(9); P.record("学", true, "kanji");
    const later = p.question(x); is(later.kind, "reading", "after the kanji"); ok(next.word !== later.word, `${right} right: both words come after it`); p.day(0);
    P.kanji["学"] = entry({ level: 4, right, day: p.today() - 16, due: p.today() });
    P.record("学", false, "reading"); P.record("学", true, "reading"); P.record("学", true, "reading"); P.record("学", true, "reading");
    p.day(1); is(p.question(x).word, word, `${right} right: right again on the day it was put right, still the same word tomorrow`); p.day(0);
    P.kanji["学"] = entry({ level: 4, right, day: p.today() - 1, due: p.today() + 5 });
    P.record("学", true, "reading"); P.record("学", true, "reading"); is(p.readingWord(x), word, `${right} right: right before its day`);
    p.day(5); P.record("学", true, "reading"); ok(p.readingWord(x) !== word, `${right} right: the other word after its day`); p.day(0);
  }
});
test("the day changes at four in the morning", (ok, is) => {
  const p = page(), at = (h) => { p.Clock.now = () => new Date(2027, 0, 5, h).getTime(); return p.today(); };
  is(at(3), at(0), "midnight to three"); is(at(5) - at(3), 1, "three to five"); is(at(23), at(5), "five to eleven at night");
});
test("right on a second day is known, though a kanji right at first sight rests longer", (ok, is) => {
  const p = page(), P = p.Progress, n5 = p.of("n5"); n5.slice(0, 30).forEach((x) => P.record(x.k, true));
  const x = n5[29].k, due = P.kanji[x].due; ok(due >= p.today() + 4, "rests about a week"); is(P.status(x), "learning", "the first day");
  p.day(1); P.record(x, true); is(P.status(x), "known", "the second day"); ok(P.kanji[x].due >= due, "and rests no shorter for it"); const then = P.kanji[x].due;
  p.day(2); P.record(x, true); is(P.kanji[x].level, 2, "a third time before its day"); is(P.kanji[x].due, then, "changes nothing");
});
test("weaker players: hundreds of due kanji do not pile up below a high ceiling", (ok) => {
  const p = page(), P = p.Progress, n1 = p.of("n1"); LEVELS.slice(0, 4).forEach((l) => p.of(l).forEach((x) => { P.kanji[x.k] = entry({ level: 5, wrong: 1, due: p.today() + 60 }); }));
  n1.slice(0, 100).forEach((x) => { P.kanji[x.k] = entry({ wrong: 1, level: 2, day: p.today() - 9, due: p.today() }); });
  const met = P.met("n1"); for (let r = 0; r < 3; r++) run(p, ["n1"], (q, i) => i % 3 > 0, 26); ok(P.met("n1") === met, "new ones while more than 30 wait");
  for (let r = 0; r < 4; r++) run(p, ["n1"], () => true, 22); ok(P.met("n1") > met, "and again when the pile is small");
});
test("still known after a long break: the next rest is longer than the break", (ok, is) => {
  const p = page(), P = p.Progress;
  P.record("日", true); p.day(20); P.record("日", true);
  ok(P.kanji["日"].due - p.today() >= 20, "rest after a break of 20 days");
  P.record("月", true); p.day(420); P.record("月", true); is(P.kanji["月"].due - p.today(), 90, "but never longer than 90 days: readings are still to come");
  P.kanji["火"] = entry({ level: 7, right: 9, day: p.today() - 200, due: p.today() }); P.record("火", true); is(P.kanji["火"].due - p.today(), 365, "a kanji known for long rests as its level says");
});
test("a miss is asked again in the same kind, and falls back to where that kind begins", (ok, is) => {
  for (const [kind, back] of [["meaning", 0], ["reading", 2], ["kanji", 3]]) {
    const p = page(), P = p.Progress, x = p.get("学");
    P.kanji["学"] = entry({ right: 7 }); const other = p.readingWord(x);
    P.kanji["学"] = entry({ level: 5, right: 9, day: p.today() - 40, due: p.today() });
    const word = p.readingWord(x);
    ok(word !== other, "学: always the same word");
    P.record("学", false, kind);
    is(P.status("学") + P.kanji["学"].level, "missed" + back, `after a missed ${kind}`);
    const q = p.question(x);
    is(q.kind, kind, "asked again"); if (kind === "reading") is(q.word, word, "the same word again");
    P.record("学", true, kind);
    is(P.kanji["学"].due - p.today(), 1, "put right: due tomorrow"); ok(P.status("学") !== "missed", "still missed");
    p.day(1); is(p.question(x).kind, kind, "tomorrow");
  }
  const p = page(), none = p.KANJI.find((x) => !p.readingWord(x));
  p.Progress.kanji[none.k] = entry({ level: 2 }); is(p.question(none).kind, "kanji", "no fair word: the kanji instead");
});

/* ---------------- Which kanji comes next ---------------- */
test("a missed kanji returns after three to five others, also from the next enemy, and in the next run", (ok) => {
  const p = page(); let back = 0;
  const log = run(p, ["n5"], (q, i) => i % 5 !== 0 || i > 15), last = new Map();
  log.forEach((q, i) => {
    if (last.has(q.x.k)) { const l = last.get(q.x.k); back++; ok(!log[l].ok, `${q.x.k} repeated though it was right`); ok(i - l > 3 && i - l < 7, `${q.x.k} came back after ${i - l}`); }
    last.set(q.x.k, i);
  });
  ok(back === 4, `${back} of 4 came back`);
  const missed = run(p, ["n5"], (q, i) => i < 19, 21).filter((q) => !q.ok).map((q) => q.x.k), next = run(p, ["n5"], () => true, 6).map((q) => q.x.k);
  ok(missed.length === 2 && missed.every((k) => next.includes(k)), `missed ${missed}, next run ${next}`);
});
test("a day asks for 15 kanji at most, whatever is waiting, and any kanji got right counts", (ok, is) => {
  const p = page(), P = p.Progress, n5 = p.of("n5"), all = () => { const d = P.daily("n5"); return [d.done, d.left, d.waiting].join(); };
  is(all(), "0,0,0", "nobody has played yet"); n5.slice(0, 60).forEach((x, i) => { P.kanji[x.k] = entry({ level: 2, day: p.today() - 9, due: p.today() - i % 5 }); }); is(all(), "0,15,60", "60 are waiting");
  P.record(n5[0].k, true); is(all(), "1,14,59", "one right"); P.record(n5[1].k, false); is(all(), "1,14,59", "a miss does not count"); P.record(n5[1].k, true); is(all(), "2,13,58", "put right it does"); P.record(n5[1].k, true); is(all(), "2,13,58", "but once");
  P.record(n5[70].k, true); is(all(), "3,12,58", "a new one counts as well"); P.record(p.of("n4")[0].k, true); is(all(), "4,11,58", "and one of another level");
  n5.slice(2, 13).forEach((x) => P.record(x.k, true)); is(all(), "15,0,47", "done, though more are waiting"); p.day(1); is(P.daily("n5").done, 0, "a new day"); is(P.daily("n5").left, 15, "a new goal");
  n5.forEach((x) => { P.kanji[x.k] = entry({ level: 2, day: p.today() - 1, due: p.today() + 5 }); }); P.kanji[n5[3].k].due = p.today(); is(P.daily("n5").left, 1, "less is waiting: less to do");
});
test("a kanji counted today stays counted, also when missed later, after a reload and in a merged save", (ok, is) => {
  const p = page(), P = p.Progress, n5 = p.of("n5"), done = (q = p) => q.Progress.daily("n5").done, k = n5[0].k;
  n5.slice(0, 30).forEach((x) => { P.kanji[x.k] = entry({ level: 2, right: 2, day: p.today() - 9, due: p.today() }); });
  n5.slice(0, 15).forEach((x) => P.record(x.k, true)); ok(!("counted" in P.kanji[k]), "nothing more to keep for a usual answer");
  P.record(k, false); P.record(k, false); is(done() + " " + P.daily("n5").left, "15 0", "missed later: the goal stays done"); is(P.status(k), "missed", "the kanji itself is missed");
  is(done(page({ storage: p.storage })), 15, "after a reload"); is(JSON.parse(P.text()).v, 3, "the same version");
  const copy = P.text(); P.record(k, true); is(done(), 15, "put right: still once"); P.record(k, false);
  const b = page(); b.Progress.restore(copy); is(done(b), 15, "restored");
  /* the entry that loses in a merge was the one counted today */
  const save = (e) => JSON.stringify({ v: 3, count: 20, kanji: { 日: entry(e) } }), before = { level: 5, right: 9, wrong: 1, day: p.today() - 9, due: p.today() + 9 }, now = { level: 1, right: 1, wrong: 2, day: p.today(), due: p.today() + 1 };
  const c = page(); c.Progress.restore(save(now)); is(c.Progress.restore(save(before)).updated, 1, "the older entry wins"); is(done(c), 1, "and counts for today"); is(done(page({ storage: c.storage })), 1, "also after a reload");
  const d = page(); d.Progress.restore(save(before)); is(d.Progress.restore(save(now)).updated, 0, "the older entry stays"); is(done(d), 1, "and counts for today too");
  const e = page(); e.Progress.restore(save({ ...before, level: 0, day: p.today(), miss: "meaning" })); e.Progress.merge({ count: 0, best: 0, scores: { n5: [], n4: [], n3: [], n2: [], n1: [] }, kanji: { 日: entry(now) } }); is(done(e), 1, "merged");
  const f = page(); f.Progress.record("日", true); f.storage[KEY] = save({ level: 0, right: 1, wrong: 1, day: p.today(), due: p.today(), miss: "meaning" }); f.Progress.sync(); is(f.Progress.status("日") + done(f), "missed1", "from another tab");
  p.day(1); is(done(), 0, "a new day"); P.record(k, false); is(done(), 0, "a miss on the new day"); ok(!("counted" in P.kanji[k]), "yesterday's mark is gone");
  P.erase(); is(done(), 0, "erased"); P.restore(copy); p.day(0); is(done(), 15, "back again"); P.erase(); is(done() + done(page({ storage: p.storage })), 0, "erased for good");
  P.record(k, false); is(done(), 0, "a new kanji missed does not count");
});
test("next up: what the coming runs ask for first, a day's worth at most", (ok, is) => {
  const p = page(), P = p.Progress, n3 = p.of("n3"); n3.slice(0, 50).forEach((x, i) => { P.kanji[x.k] = entry({ level: 2, wrong: 1, day: p.today() - 60, due: p.today() - i }); });
  const next = P.nextUp("n3"); is(next.length, 15, "of 50"); is(P.nextUp("n4").length, 0, "none"); ok(next.every((x, i) => !i || P.queue(x) >= P.queue(next[i - 1])), "in order");
  const asked = run(p, ["n3"], () => true, 15).filter((q) => q.due && q.was !== "new").map((q) => q.x); ok(asked.length >= 14 && asked.every((x) => next.includes(x)), `${asked.filter((x) => !next.includes(x)).length} of ${asked.length} asked were not announced`);
});
test("one run a day is enough: the goal is reached nearly every day, and the queue stays short", (ok) => {
  const p = page(); let done = 0, most = 0; for (let day = 0; day < 60; day++) { p.day(day); run(p, ["n5", "n4"], (q, i) => (q.was === "new" ? i % 2 === 0 : i % 5 !== 0)); const d = p.Progress.daily(["n5", "n4"]); done += !d.left; most = Math.max(most, d.waiting); }
  ok(done >= 54, `done on ${done} of 60 days`); ok(most < 60, `${most} waiting`);
});
test("due kanji first, a few new ones in between, fewer the more is due", (ok) => {
  const p = page(), n2 = p.of("n2");
  const fill = (n) => { p.Progress.kanji = {}; n2.slice(0, n).forEach((x) => { p.Progress.kanji[x.k] = entry({ wrong: 1, level: 2, day: p.today() - 3, due: p.today() }); }); };
  const fresh = (n) => { fill(n); return run(p, ["n2"], (q) => q.was !== "new").filter((q) => q.was === "new").length; };
  const none = fresh(0), some = fresh(12), many = fresh(60), heaps = fresh(300);
  ok(none >= 10 && some >= 2 && some <= 6 && many === 0 && heaps === 0, `new ones with 0, 12, 60 and 300 due: ${[none, some, many, heaps]}`);
  p.Progress.kanji = {}; for (const l of LEVELS) p.of(l).slice(0, 22).forEach((x) => { p.Progress.kanji[x.k] = entry({ wrong: 1, level: 2, day: p.today() - 3, due: p.today() }); });
  ok(run(p, LEVELS, () => true, 19).filter((q) => q.was === "new").length === 1, "110 due, but few in every level: one new one, even in a run without a miss");
  fill(12);
  const known = run(p, ["n2"], () => true).filter((q) => q.was === "new").length;
  ok(known > some && known <= 14, `${known} new ones when every one is known at first sight`);
  fill(30); ok(run(p, ["n2"], () => true)[0].due, "a run starts with a due one");
});
/* the levels each of the five enemies asks for in its first question of n runs */
const plan = (p, top) => p.climb(top).map((way) => way.map((stage) => stage.join("+")).join(" "));
test("the climb: a level more with every enemy up to the chosen one; levels clearly known share one enemy", (ok, is) => {
  const p = page(), know = (l, wrong = 0) => p.of(l).slice(0, 20).forEach((x, i) => { p.Progress.kanji[x.k] = entry({ level: 3, wrong: i < wrong ? 1 : 0, due: p.today() + 5 }); });
  is(plan(p, "n5").join(), "n5,n5,n5,n5,n5", "N5"); is(plan(p, "n3").join(), "n5 n4 n3,n4 n3 n5,n3 n4 n5,n3 n4 n5,n3 n4 n5", "N3");
  is(p.climb("n1").map((way) => way[0].join()).join(), "n5,n4,n3,n2,n1", "N1 is the whole way");
  know("n5"); know("n4", 10); is(plan(p, "n3")[0] + "," + plan(p, "n3")[1], "n5 n4 n3,n4 n3 n5", "N4 with many misses keeps its enemy");
  know("n4"); is(plan(p, "n3").join(), "n5+n4 n3,n3 n5+n4,n3 n5+n4,n3 n5+n4,n3 n5+n4", "N5 and N4 share the first one");
  know("n3"); is(plan(p, "n3")[4], "n3 n5+n4", "the chosen level always has its own"); is(p.Picker.title(p.climb("n2")[0]), "N5–N3", "what stands over the shared one");
});
test("a level learned in the game counts as known too, but not while much of it waits", (ok, is) => {
  const p = page(), P = p.Progress, know = (l, more) => p.of(l).slice(0, 40).forEach((x, i) => { P.kanji[x.k] = entry({ right: 9, wrong: 2, due: p.today() + 5, ...more(i) }); });
  const shared = "n5+n4 n3", apart = "n5 n4 n3", first = (what, want) => is(plan(p, "n3")[0], want, what);
  know("n5", () => ({ level: 4 })); know("n4", () => ({ level: 4 })); first("missed long ago, right on several days since", shared);
  know("n4", (i) => ({ level: i < 8 ? 3 : 4 })); first("eight of forty not that far", apart); know("n4", (i) => ({ level: i < 7 ? 3 : 4 })); first("seven", shared);
  know("n4", (i) => (i < 8 ? { level: 5, miss: "kanji" } : { level: 5 })); first("eight waiting to be put right", apart);
  know("n4", (i) => ({ level: 5, due: p.today() + (i < 29 ? 0 : 5) })); first("29 due", shared); know("n5", (i) => ({ level: 5, due: p.today() + (i ? 5 : 0) })); first("one more in the other level", apart);
  know("n5", () => ({ level: 5 })); know("n3", () => ({ level: 5, due: p.today() })); first("due ones of the chosen level do not matter", shared);
  const fresh = p.of("n5")[50].k; P.record(fresh, true); is(P.kanji[fresh].due - p.today(), 1, "a new kanji rests for a day: what was learned here says nothing about it");
});
test("an enemy turns to the next level when there is nothing to do in its own, and nothing due is forgotten", (ok, is) => {
  const p = page(), P = p.Progress; p.of("n5").forEach((x) => { P.kanji[x.k] = entry({ level: 3, wrong: 1, due: p.today() + 5 }); });
  const way = p.climb("n3"), ask = (place) => { const q = p.Picker.next(way[place], place); P.record(q.x.k, true, q.kind); return q.x; };
  p.Picker.startRun(p.upTo("n3")); is(ask(0).lvl, "n4", "N5 rests"); is(p.Picker.title(way[0]), "N4", "and the enemy says so");
  p.of("n5").slice(0, 3).forEach((x) => { P.kanji[x.k].due = p.today(); }); p.of("n3").forEach((x) => { P.kanji[x.k] = entry({ level: 3, wrong: 1, due: p.today() + 5 }); }); p.of("n4").forEach((x) => { P.kanji[x.k] = P.kanji[x.k] || entry({ level: 3, wrong: 1, due: p.today() + 5 }); });
  p.Picker.startRun(p.upTo("n3")); is([4, 4, 4].map((i) => ask(i).lvl).join(), "n5,n5,n5", "due ones of N5, though the last enemy asks N3");
});
test("the first enemy warms up, the last one asks for what was missed", (ok, is) => {
  const p = page(), P = p.Progress; p.of("n5").slice(0, 40).forEach((x, i) => { P.kanji[x.k] = entry({ level: i % 2, wrong: 1, due: p.today(), miss: i % 2 ? "" : "meaning" }); });
  const missed = (place) => { p.Picker.startRun(["n5"]); return Array.from({ length: 6 }, () => p.Picker.next(p.climb("n5")[place], place).x.k).filter((k) => P.status(k) === "missed").length; };
  is([0, 2, 4].map(missed).join(), "0,3,6", "missed ones among six");
});
test("a missed kanji of a lower level comes back in the next run, though only the first enemy has that level for its own", (ok, is) => {
  const p = page(), P = p.Progress, n5 = p.of("n5"), lost = n5[19].k;
  n5.slice(0, 19).forEach((x) => { P.kanji[x.k] = entry({ level: 2, wrong: 1, day: p.today() - 3, due: p.today() }); });       // many that sit are waiting too
  P.kanji[lost] = entry({ level: 0, right: 0, wrong: 1, day: p.today() - 1, due: p.today() - 1, miss: "meaning" });
  p.Picker.startRun(p.upTo("n3")); const way = p.climb("n3"), asked = [0, 1, 2].map(() => { const q = p.Picker.next(way[0], 0); P.record(q.x.k, true, q.kind); return q.x.k; });
  ok(asked[0] !== lost, "the run still begins with one that sits"); is(asked[1], lost, "then the missed one: " + asked.join(""));
  is(P.status(asked[2]), "known", "and one that sits again");
});
test("a high ceiling: the own level gets most of the run, the others stay fresh, nothing piles up", (ok) => {
  const p = page(), knows = (x) => x.lvl !== "n2", share = {}; let most = 0;
  for (let r = 0; r < 60; r++) {
    p.day(Math.floor(r / 3)); p.Picker.startRun(p.upTo("n2")); const way = p.climb("n2");
    [3, 3, 4, 4, 5].forEach((hits, i) => { for (let h = 0; h < hits; h++) { const q = p.Picker.next(way[i], i); share[q.x.lvl] = (share[q.x.lvl] || 0) + 1; p.Progress.record(q.x.k, knows(q.x) || p.Progress.status(q.x.k) !== "new" || h % 3 > 0, q.kind); } });
    most = Math.max(most, p.Progress.summary(p.upTo("n2")).due);
  }
  const own = share.n2 / 1140; ok(own > 0.5 && own < 0.85, `${Math.round(own * 100)} % N2`); ok(share.n5 && share.n4 && share.n3, JSON.stringify(share)); ok(most < 90, `${most} due at once`);
});
test("every enemy asks its own level, due ones and new ones", (ok) => {
  const p = page();
  for (const l of LEVELS) p.of(l).slice(0, 12).forEach((x) => { p.Progress.kanji[x.k] = entry({ wrong: 1, level: 2, due: p.today() }); });
  const count = { new: 0, due: 0 };
  for (let r = 0; r < 10; r++) {
    const log = run(p, LEVELS, () => true, 20);
    log.forEach((q, i) => { ok(q.x.lvl === LEVELS[Math.floor(i / 4)], `${q.x.k} from the wrong level`); if (q.was === "new") count.new++; else if (q.due) count.due++; });
  }
  ok(count.new > 40 && count.due >= 55, JSON.stringify(count));
});
test("common kanji come before rare ones", (ok) => {
  const p = page(), n1 = p.of("n1"); n1.forEach((x, i) => { x.f = i % 40 ? (i % 2 ? 3 : 2) : 1; });      // 43 common ones
  ok(run(p, ["n1"], () => true).every((q) => q.x.f === 1), "a rare one in the first run");
  run(p, ["n1"], () => true); p.day(0);
  ok(run(p, ["n1"], () => true).filter((q) => q.was === "new").every((q) => q.x.f < 3), "a rare one before the ordinary ones");
});
test("a long break: the backlog shrinks, missed ones take turns with the others, nothing starves", (ok) => {
  const p = page(), P = p.Progress;
  p.of("n3").forEach((x, i) => { P.kanji[x.k] = entry({ wrong: 1, level: 2, seen: i, day: p.today() - 90, due: p.today() - 80 + (i % 30), miss: i % 3 ? "" : "meaning" }); });
  const oldest = new Set(p.of("n3").filter((x) => P.kanji[x.k].due <= p.today() - 78).map((x) => x.k));
  const first = run(p, ["n3"], () => true);
  const hard = first.filter((q) => q.was === "missed").length;
  ok(hard >= 9 && hard <= 13, `${hard} missed ones in the first run`);
  const seen = new Set(first.map((q) => q.x.k));
  for (let r = 0; r < 5; r++) run(p, ["n3"], () => true).forEach((q) => seen.add(q.x.k));
  ok([...oldest].every((k) => seen.has(k)), "the longest waiting ones were not asked in six runs");
  const at = P.summary("n3").due; p.day(1); run(p, ["n3"], () => true);
  ok(at <= 360 - 6 * 21, `${at} still due`);
});
test("a run always has something to ask", (ok) => {
  const p = page();
  for (let day = 0; day < 3; day++) { p.day(day); for (let r = 0; r < 6; r++) ok(new Set(run(p, ["n5"], () => true, 26).map((q) => q.x.k)).size === 26, "a kanji twice in a run though 80 are there"); }
  p.Picker.startRun(["n5"]);
  for (let i = 0; i < 200; i++) ok(!!p.Picker.next(["n5"]).x, "nothing to ask");
});
test("who knows a level gets through it quickly", (ok, is) => {
  const p = page(), gap = new Set(p.of("n2").filter((x, i) => i % 10 === 0).map((x) => x.k)); let runs = 0;
  while (p.Progress.met("n2") < 435 && runs < 100) { p.day(Math.floor(runs++ / 3)); run(p, ["n2"], (q) => !gap.has(q.x.k) || q.was !== "new", 20); }
  console.log(`      a player who knows 9 of 10 has met all N2 kanji after ${runs} runs`);
  ok(runs <= 48, "too slow");
  const b = page(); for (let r = 0; r < 60; r++) { b.day(Math.floor(r / 3)); run(b, ["n2"], (q, i) => q.was !== "new" || i % 2 === 0); }
  ok(b.Progress.met("n2") < 400, "a beginner is flooded"); ok(b.Progress.summary("n2").due < 80, `${b.Progress.summary("n2").due} due for a beginner after 20 days`);
});

/* ---------------- Counting ---------------- */
test("the summary adds up, and missed ones are listed latest first", (ok, is) => {
  const p = page(), P = p.Progress;
  for (const k of "日月火") P.record(k, false);
  for (const k of "水木金") P.record(k, true);
  P.record("月", true); p.day(1); P.record("水", true);
  is(JSON.stringify(P.summary("n5")), JSON.stringify({ total: 80, new: 74, missed: 2, learning: 3, known: 1, due: 5 }), "N5");
  is(P.summary().total, p.KANJI.length, "all"); is(P.met(), 6, "met"); is(P.known("n5"), 1, "known"); is(P.met("n4"), 0, "met in N4");
  is(P.missed().map((x) => x.k).join(""), "火日", "missed");
});

/* ---------------- Storage ---------------- */
test("progress survives a reload; damaged or blocked storage does no harm", (ok, is) => {
  const a = page(); a.Progress.record("日", false, "reading"); a.Progress.record("月", true);
  const b = page({ storage: a.storage });
  is(JSON.stringify(b.Progress.kanji), JSON.stringify(a.Progress.kanji), "after a reload"); is(b.Progress.count, 2, "answers");
  for (const bad of ["{", "null", "[]", "5", '{"kanji":5}', '{"v":2,"count":-1,"kanji":{"日":null,"月":{"level":"x","due":1e99,"miss":"constructor"},"火":[],"__proto__":{"level":3},"":{},"日本":{}}}']) {
    const c = page({ storage: { [KEY]: bad, kanjiDuelBest: "x" } });
    c.begin(); is(c.G.scene, "duel", `with stored ${bad}`); is(c.G.best, 0, "best streak");
    for (let i = 0; i < 90; i++) { const q = c.Picker.next(["n5"]); c.Progress.record(q.x.k, i % 3 > 0, q.kind); }
    ok(Object.keys(c.Progress.kanji).every((k) => Array.from(k).length === 1), "odd names got in");
  }
  const d = page({ blocked: true }); d.begin(); d.right(); is(d.G.streak > 0, true, "a duel with blocked storage"); is(d.Store.ok, false, "Store.ok");
});
test("a save from before there were days loses nothing and spreads over the coming days", (ok, is) => {
  const p0 = page(), kanji = {}; p0.KANJI.slice(0, 900).forEach((x, i) => { kanji[x.k] = { level: i % 6, right: i % 9, wrong: i % 4, seen: i + 1 }; });
  const p = page({ storage: { [KEY]: JSON.stringify({ count: 900, kanji }) } }), P = p.Progress; p.day(0); P.load();
  is(P.met(), 900, "met"); is(P.count, 900, "answers"); is(P.known(), 600, "known: right twice or more before"); is(P.summary().missed, 150, "missed");
  ok(Object.entries(kanji).every(([k, e]) => P.kanji[k].right === e.right && P.kanji[k].wrong === e.wrong && P.kanji[k].seen === e.seen), "counts changed");
  is(P.summary().due, 15, "due on the first day"); is(P.daily().left, 15, "all of them still to do");
  for (let day = 1; day < 60; day++) { const was = P.summary().due; p.day(day); ok(P.summary().due - was <= 15, `${P.summary().due - was} more on day ${day}`); }
  is(P.summary().due, 900, "all due in the end"); p.day(0);
  is(p.Picker.next(["n5", "n4", "n3", "n2", "n1"]).x.k !== undefined, true, "a first question");
  P.record("日", true); is(JSON.parse(p.storage[KEY]).v, 3, "version"); is(Object.keys(JSON.parse(p.storage[KEY]).kanji).length, 900, "saved kanji");
});
test("saves from before the long rests load as they are, and go on from there", (ok, is) => {
  const p0 = page(), kanji = {}; p0.KANJI.forEach((x, i) => { kanji[x.k] = entry({ level: i % 7, right: i % 7 + 1, wrong: i % 3, seen: i + 1, day: p0.today() - i % 90, due: p0.today() - i % 90 + 90, miss: i % 7 ? "" : "reading" }); });
  const p = page({ storage: { [KEY]: JSON.stringify({ v: 2, count: 2813, best: 7, kanji }) } }), P = p.Progress; p.day(0); P.load();
  is(JSON.stringify(P.kanji), JSON.stringify(kanji), "every entry"); is(P.summary().due, p.KANJI.filter((x) => kanji[x.k].due <= p.today()).length, "due");
  const top = p.KANJI[6].k; p.day(84); is(p.question(p.KANJI[6]).kind, "meaning", "what it was to be asked"); P.record(top, true); is(P.kanji[top].level + " " + (P.kanji[top].due - p.today()), "7 180", "after 90 days half a year");
  const old = page({ storage: { [KEY]: JSON.stringify({ count: 2813, kanji: Object.fromEntries(p.KANJI.map((x, i) => [x.k, { level: 3, right: 5, wrong: 0, seen: i + 1 }])) }) } }); old.day(0); old.Progress.load();
  const days = new Map(); Object.values(old.Progress.kanji).forEach((e) => days.set(e.due, (days.get(e.due) || 0) + 1)); is(Math.max(...days.values()), 15, "a save without days: never more than 15 a day, also with all kanji met");
});
test("two tabs do not erase each other, and a store emptied by hand is filled again", (ok, is) => {
  const storage = {}, a = page({ storage }), b = page({ storage });
  a.Progress.record("日", true); b.Progress.record("月", true); a.Progress.record("火", false); b.Progress.record("日", false);
  const c = page({ storage });
  is(Object.keys(c.Progress.kanji).sort().join(""), [..."日月火"].sort().join(""), "kanji of both"); is(c.Progress.kanji["日"].right + c.Progress.kanji["日"].wrong, 2, "answers to 日"); is(c.Progress.count, 4, "answers");
  a.Picker.startRun(["n5"]); is(a.Progress.status("日"), "missed", "a new run knows what the other tab did");
  delete storage[KEY]; a.Progress.record("水", true); is(Object.keys(page({ storage }).Progress.kanji).length, 4, "after emptying the store");
});
test("a full store is noticed, forgets nothing in memory, and recovers", (ok, is) => {
  const p = page(), store = p.win.localStorage, set = store.setItem; p.Progress.record("日", true);
  store.setItem = (k, v) => { if (k === KEY) throw new Error("QuotaExceededError"); set(k, v); };
  p.Progress.record("月", true); is(p.Store.ok, false, "full"); p.Store.set("kanjiDuelBest", "3"); is(p.Store.ok, false, "something small still fits, but progress is not saved");
  is(p.Progress.met(), 2, "in memory"); store.setItem = set;
  p.Progress.record("火", true); is(p.Store.ok, true, "room again"); is(page({ storage: p.storage }).Progress.met(), 3, "all saved");
});
test("a restored save is added, never deletes, and nonsense is refused", (ok, is) => {
  const a = page(), b = page(); a.Progress.record("日", true); a.Progress.record("月", true); a.Progress.record("月", false);
  b.Progress.record("月", true); b.Progress.record("火", true);
  is(JSON.stringify(b.Progress.restore("\uFEFF" + a.Progress.text() + "\n")), '{"added":1,"updated":1,"runs":0}', "restored");
  is(b.Progress.met() + b.Progress.status("月"), "3missed", "after it"); is(page({ storage: b.storage }).Progress.met(), 3, "saved");
  is(JSON.stringify(b.Progress.restore(a.Progress.text())), '{"added":0,"updated":0,"runs":0}', "a second time");
  const before = b.storage[KEY];
  for (const bad of ["", "hello", "[1]", "{}", undefined]) { let m = ""; try { b.Progress.restore(bad); } catch (e) { m = e.message; } ok(/not a Kanji Duel save/.test(m), `${bad}: ${m}`); }
  is(b.storage[KEY], before, "after nonsense");
});
test("restoring keeps the better learned entry, and an old copy undoes no later progress", (ok, is) => {
  const a = page(); for (const day of [0, 1, 4]) { a.day(day); a.Progress.record("日", true); } const copy = a.Progress.text();
  const b = page(); b.day(5); b.Progress.record("日", false); b.Progress.record("日", false); b.Progress.record("日", true);
  is(b.Progress.restore(copy).updated, 1, "three days beat three answers on one"); is(b.Progress.kanji["日"].level, 3, "the higher level"); is(b.Progress.daily().done, 1, "today's answer still counts");
  const c = page(); c.day(5); c.Progress.record("日", false); c.Progress.record("日", false); c.Progress.record("日", true);
  is(a.Progress.restore(c.Progress.text()).updated, 0, "the other way round too");
  a.day(11); a.Progress.record("日", false); a.Progress.record("日", true); is(a.Progress.kanji["日"].level, 1, "fallen back");
  const later = a.Progress.text(); is(a.Progress.restore(copy).updated, 0, "an old copy does not undo a later miss"); is(a.Progress.text(), later, "nothing changed");
  const d = page(); d.day(11); d.Progress.restore(copy); is(d.Progress.restore(later).updated, 1, "a later copy of the same history wins, lower level or not");
  /* neither goes on from the other: level, then answers, then what is here */
  const save = (e) => JSON.stringify({ v: 3, count: 20, kanji: { 日: entry(e) } }), won = (mine, theirs) => { const p = page(); p.Progress.restore(save(mine)); return p.Progress.restore(save(theirs)).updated; };
  is(won({ level: 2, right: 5, wrong: 1 }, { level: 3, right: 4, wrong: 6 }), 1, "higher level first"); is(won({ level: 2, right: 5, wrong: 1 }, { level: 2, right: 4, wrong: 3 }), 1, "then more answers");
  is(won({ level: 2, right: 5, wrong: 1 }, { level: 2, right: 4, wrong: 2 }), 0, "then what is here");
  /* tabs share one history: there more answers decide */
  const t = page({ storage: { [KEY]: save({ level: 3, right: 3 }) } }); t.storage[KEY] = save({ level: 1, right: 1, wrong: 3 }); t.Progress.sync(); is(t.Progress.kanji["日"].level, 1, "between tabs");
});
test("settings changed in another tab are followed and not written over", (ok, is) => {
  const S = "kanjiDuelSettings", now = (q) => [q.Settings.music, q.Settings.effects, q.Settings.fuse].join(), tell = (q, key = S) => q.win.handlers.storage.forEach((f) => f({ key }));
  const storage = {}, a = page({ storage }), b = page({ storage });
  a.Settings.set("music", 0.5); b.Settings.set("fuse", "long"); is(now(b), "0.5,1,long", "read before writing"); is(now(page({ storage })), "0.5,1,long", "both kept");
  a.Settings.set("effects", 0.25); tell(b); is(now(b), "0.5,0.25,long", "followed at once"); is(b.Audio0.volume, 0.25, "and heard");
  storage[S] = "{"; tell(b); is(now(b), "0.5,0.25,long", "damaged text changes nothing"); delete storage[S]; tell(b, null); b.Settings.set("fuse", "none"); is(now(b), "0.5,0.25,none", "nor an emptied store");
  const c = page({ blocked: true }); c.Settings.set("music", 0.5); tell(c); c.Settings.set("fuse", "long"); is(now(c), "0.5,1,long", "blocked storage");
  const store = b.win.localStorage, set = store.setItem; store.setItem = () => { throw new Error("QuotaExceededError"); };
  b.Settings.set("music", 0); tell(b); b.Settings.set("effects", 1); is(now(b), "0,1,none", "a write that failed");
  store.setItem = set; b.Settings.set("fuse", "usual"); is(now(page({ storage })), "0,1,usual", "saved once there is room");
  const alone = new Function("window", read("settings.js") + ";return Settings;")({}); is(alone.fuse, "usual", "loads where there are no events");
});
test("the longest streak is part of the save: the longer one wins, a reset forgets it", (ok, is) => {
  const a = page(); a.Progress.record("日", true); a.G.best = 42; const copy = a.Progress.text(); is(JSON.parse(copy).best, 42, "in the save");
  const b = page({ storage: { kanjiDuelBest: "9" } }); is(JSON.stringify(b.Progress.restore(copy)), '{"added":1,"updated":0,"runs":0}', "restored"); is(b.G.best, 42, "the longer one"); is(page({ storage: b.storage }).G.best, 42, "after a reload");
  const c = page({ storage: { kanjiDuelBest: "50" } }); c.Progress.restore(copy); is(c.G.best, 50, "its own is longer");
  const old = JSON.parse(copy); delete old.best; const d = page({ storage: { [KEY]: JSON.stringify(old), kanjiDuelBest: "7" } }); is(d.Progress.met() + " " + d.G.best, "1 7", "a save from before");
  const other = page({ storage: b.storage }); b.Progress.erase(); b.storage.kanjiDuelBest = "0"; is(b.G.best, 0, "reset"); other.Progress.record("月", true); is(other.G.best, 0, "in the other tab"); is(page({ storage: b.storage }).G.best, 0, "after a reload");
});
test("another file with a list of kanji is no save", (ok, is) => {
  const p = page(); ok(p.KANJI.every((x) => /^\p{Script=Han}$/u.test(x.k)), "a kanji of the game would be refused");
  for (const text of ['{"kanji":[{"k":"日"},{"k":"月"}]}', '{"kanji":{"日":{"meaning":"sun"}}}', '{"kanji":{"0":{"level":1}}}']) { let m = ""; try { p.Progress.restore(text); } catch (e) { m = e.message; } ok(/not a Kanji Duel save/.test(m), text + m); }
  p.Progress.restore('{"v":2,"count":2,"kanji":{"月":{"level":1,"right":1,"wrong":0,"seen":1,"day":1,"due":1,"miss":""},"a":{"level":1},"火":{}}}'); is(Object.keys(p.Progress.kanji).join(), "月", "only what is one");
});
test("a save of a newer version is refused and never written over", (ok, is) => {
  for (const newer of ['{"v":4,"kanji":{"日":{"level":4}}}', '{"v":4,"cards":[1,2]}']) {
    const p = page(); let m = ""; p.Progress.record("月", true);
    try { p.Progress.restore(newer); } catch (e) { m = e.message; } ok(/newer/.test(m), m); is(p.Progress.met(), 1, "after the refusal");
    const q = page({ storage: { [KEY]: newer } }); q.begin(); q.right();
    is(q.storage[KEY], newer, "the newer save"); is(q.Store.ok, false, "Store.ok"); is(q.Progress.newer, true, "newer"); is(q.Progress.met(), 1, "plays on in memory");
  }
});
test("kanji this version does not know stay in the save", (ok, is) => {
  const p = page({ storage: { [KEY]: JSON.stringify({ v: 2, count: 5, kanji: { "𠮟": entry({ level: 3 }), "日": entry() } }) } });
  p.Progress.record("月", true);
  is(JSON.parse(p.storage[KEY]).kanji["𠮟"].level, 3, "the unknown kanji"); is(p.Progress.met(), 2, "met counts only known ones"); is(p.Progress.summary().total, p.KANJI.length, "total");
});
test("a clock that was wrong does no harm", (ok, is) => {
  const p = page(), P = p.Progress;
  p.day(0); P.record("日", true);
  p.day(4000); P.record("月", true); P.record("日", true);                       // the clock runs years ahead
  p.day(1); ok(P.isDue("月") && P.isDue("日"), "due only in years");
  P.record("月", true); is(P.kanji["月"].due - p.today(), 3, "the usual rest again");
  p.day(30); P.record("火", true); p.day(1); ok(P.isDue("火"), "a month ahead: due only in a month"); P.record("月", true);
  P.kanji["水"] = entry({ level: 8, day: p.today(), due: p.today() + 365 }); ok(!P.isDue("水"), "a year of rest is no wrong clock"); P.kanji["水"].due += 2; ok(P.isDue("水"), "more than that is");
  const due = P.kanji["月"].due; p.day(-4000);                                   // and now years behind
  ok(!!p.Picker.next(["n5"]).x, "nothing to ask"); P.summary();
  p.day(1); is(P.kanji["月"].due, due, "a day of rest changed by looking");
  p.day(0); ok(!P.isDue("月"), "one day back, as on a journey, makes nothing due");
});
test("a full save is quick to use", (ok, is) => {
  const p = page(), P = p.Progress; let parsed = 0;
  p.KANJI.forEach((x, i) => { P.kanji[x.k] = entry({ level: i % 7, seen: i, day: p.today(), due: p.today() + i % 9 - 3 }); });
  P.record("日", true);
  const parse = JSON.parse; JSON.parse = (t) => { parsed++; return parse(t); };
  const ms = {}, time = (name, f) => { const t = process.hrtime.bigint(); for (let i = 0; i < 20; i++) f(i); ms[name] = Number(process.hrtime.bigint() - t) / 2e7; };
  try {
    time("record", (i) => P.record(p.KANJI[i].k, true)); time("next", () => p.Picker.next(["n1"])); time("summary", () => P.summary()); time("missed", () => P.missed());
    time("reading", (i) => { const x = p.of("n1")[i], word = p.readingWord(x); if (word) p.buildAnswers({ x, kind: "reading", word }, ["n1"], 2); });
  } finally { JSON.parse = parse; }
  is(parsed, 0, "times the unchanged save was read again");
  console.log("      ms: " + Object.entries(ms).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(", "));
  ok(Object.values(ms).every((v) => v < 25), "too slow");
});
};
