/* Echoes: kanji of this run that come back beside a question and change its time. */
"use strict";
module.exports = ({ test, makePage }) => {
/* A player who knows N5 a little: due kanji are asked, and echoes find a question. told: has read what an echo is. */
function learner({ told = true, seed = 1, storage = {} } = {}) {
  const plain = makePage(), day = plain.today(), kanji = {};
  plain.KANJI.filter((x) => x.lvl === "n5").forEach((x, i) => { kanji[x.k] = { level: 1 + (i % 3), right: 2, wrong: 1, seen: i + 1, day: day - 3, due: day, miss: "" }; });
  return makePage({ seed, storage: { kanjiDuelProgress: JSON.stringify({ v: 2, count: 99, kanji }), kanjiDuelRoad: "n5", ...(told ? { kanjiDuelEcho: "1" } : {}), ...storage } });
}
/* plays to the end without a miss; echo(p) is called at every question that has one, before the answer */
function play(p, echo = () => {}, each = () => {}) {
  for (let i = 0; i < 90 && p.G.scene !== "victory"; i++) {
    if (p.G.scene === "intro") p.face(); else if (p.G.scene === "duel") { each(p); if (p.G.echo) echo(p); p.right(); } else p.wait(500);
  }
}
const tap = (p, right) => p.click(p.D.echo.children.slice(1).find((b) => b.option.right === right));
const firstEcho = (p) => { p.begin(); for (let i = 0; i < 60 && !p.G.echo; i++) { if (p.G.scene === "intro") p.face(); else if (p.G.scene === "duel") p.right(); else p.wait(500); } p.wait(500); };

test("five echoes in a run, none from the first enemy, and none for who meets only new kanji", (ok, is) => {
  for (let seed = 1; seed <= 6; seed++) {
    const p = learner({ seed }), by = [0, 0, 0, 0, 0]; p.begin(); play(p, () => by[p.G.enemyIndex]++);
    is(p.G.scene, "victory", "end"); is(p.Echoes.of, 5, "echoes met"); is(by[0], 0, "first enemy"); is(by.reduce((a, b) => a + b), 5, by.join());
  }
  const p = makePage(); p.begin(); play(p); is(p.Echoes.of, 0, "the first day"); ok(!p.D.msgBody.textContent.includes("echoes"), "nothing about them at the end");
});
test("an echo is a kanji answered right some questions ago, with one fitting button, and helps with nothing", (ok, is) => {
  const forms = new Set();
  for (let seed = 1; seed <= 12; seed++) {
    const p = learner({ seed: seed * 31 }), right = []; p.begin();
    play(p, () => {
      const e = p.G.echo, q = p.G.question, there = p.D.answers.children.map((b) => b.option), [a, b] = e.options, now = right.length;
      forms.add(q.kind + " " + e.lang + a.lang); is(e.options.filter((o) => o.right).length, 1, "one is right"); ok(e.options.find((o) => o.right).x === e.x, "the right one");
      ok(!p.sameMeaning(a.x, b.x) && a.text !== b.text, `${a.x.k} and ${b.x.k} are told apart`);
      for (const y of [a.x, b.x]) { ok(right.slice(0, now - 2).includes(y.k), y.k + " was answered some questions ago"); ok(!there.some((o) => o.x === y || p.sameMeaning(o.x, y) || (o.word && o.word[0].includes(y.k))), y.k + " also stands in the question " + q.x.k); }
      ok(["learning", "known"].includes(p.Progress.status(q.x.k)), "no new or missed kanji is disturbed");
    }, () => { right.push(p.G.current.k); });
  }
  ok([...forms].every((f) => /^(meaning|reading) enja$|^kanji jaen$/.test(f)) && forms.size === 3, [...forms].join());
});
/* the pair an echo would show, had these kanji been answered right long enough ago */
function pairOf(p, q, list) {
  p.Echoes.startRun(); p.Picker.startRun(); list.forEach((x, i) => { p.Picker.asked.set(x.k, i); p.Echoes.answered(x.k, true); }); p.Picker.turn = list.length + 5;
  return p.Echoes.pair({ x: q, kind: "meaning", word: null }, [{ x: q }]);
}
/* kanji of a level that fit on the slip and mean nothing like those already chosen */
function apart(p, level, n, chosen = []) {
  const got = [];
  for (const x of p.KANJI) if (got.length < n && x.lvl === level && p.echoWord(x).length <= 12 && ![...chosen, ...got].some((y) => y === x || p.sameMeaning(x, y))) got.push(x);
  return got;
}
test("the kanji beside an echo is of the same level where there is one, else of another", (ok, is) => {
  const p = makePage({ seed: 7 }), [q, a, b] = apart(p, "n5", 3), [c, d] = apart(p, "n4", 2, [q, a, b]);
  for (let i = 0; i < 30; i++) { const [x, y] = pairOf(p, q, [a, c, b, d]); is(x.lvl, y.lvl, `${x.k} beside ${y.k}`); }
  const two = pairOf(p, q, [a, c]); ok(two && two.includes(a) && two.includes(c), "no other of its level: one of another level");
  for (let i = 0; i < 10; i++) ok(!!pairOf(p, q, [a, b, c]), "three of two levels always give a pair");
  is(pairOf(p, q, [a]), null, "one alone gives none");
});
test("a meaning keeps its hint in brackets on an echo, or stays out when that is too long", (ok, is) => {
  const p = makePage(), head = (x) => x.m.split("/")[0].trim(), hinted = p.KANJI.filter((x) => head(x).includes("("));
  for (const x of p.KANJI) is(p.echoWord(x), head(x), x.k);
  const [q, a] = apart(p, "n5", 2), free = (x) => !p.sameMeaning(q, x) && !p.sameMeaning(a, x);
  const short = hinted.find((x) => head(x).length <= 12 && free(x)), long = hinted.find((x) => head(x).length > 12 && head(x).replace(/\(.*?\)/, "").trim().length <= 12 && free(x));
  ok(short && long, "the data has both kinds");
  ok(pairOf(p, q, [a, short]), `${short.k} ${short.m} fits`); is(p.makeEcho("meaning", short, a).text, head(short), "with its hint");
  is(pairOf(p, q, [a, long]), null, `${long.k} ${long.m} is too long with its hint`);
});
test("right takes three seconds off, wrong adds three, ignoring it costs nothing, and only the time changes", (ok, is) => {
  for (const [right, change] of [[true, -3], [false, 3], [null, 0]]) {
    const p = learner(); firstEcho(p); const saved = p.Progress.text(), asked = p.G.asked;
    if (right !== null) { tap(p, right); ok(p.D.echo.textContent.includes(right ? "−3 s" : "+3 s"), "says so"); ok(p.D.echo.children.slice(1).every((b) => b.disabled), "done"); tap(p, !right); p.key("ArrowLeft"); p.key("ArrowRight"); }
    is(p.Echoes.change, change, "change"); is(p.Progress.text(), saved, "what is known stays"); is(p.G.asked, asked, "the question is still open"); is(p.G.scene, "duel", "scene"); is(p.G.missed.size, 0, "nothing to study");
    p.right(); is(p.G.right, asked + 1, "and can be answered"); is(p.Echoes.change, change, "afterwards");
  }
});
test("the arrow keys answer an echo, the numbers the question", (ok, is) => {
  const p = learner(); firstEcho(p); p.key(p.G.echo.options[0].right ? "ArrowLeft" : "ArrowRight"); is(p.Echoes.cut, 1, "arrow"); is(p.G.scene, "duel", "still open");
  p.key(String(p.D.answers.children.findIndex((b) => b.option.right) + 1)); is(p.G.scene, "resolving", "number"); p.key("ArrowLeft"); is(p.Echoes.cut + p.Echoes.wrong, 1, "nothing more");
});
test("an echo is closed when it is covered, too early, late on the fuse or after the answer", (ok, is) => {
  const p = learner(), none = (what) => { tap(p, true); is(p.Echoes.cut, 0, what); }; firstEcho(p);
  p.click(p.D.waitBtn); p.wait(500); none("covered by the break"); p.click(p.D.resumeBtn); none("a double tap on Continue"); p.wait(500);
  p.wait((p.G.timeLeft - p.G.timeMax * 0.25) * 1000 + 60); ok(p.D.quiz.classList.contains("hurry"), "the fuse is short"); none("late"); p.click(p.button(true)); none("after the answer"); is(p.G.right, p.G.asked, "the answer counts");
});
test("the first echo ever is explained once, with the question covered", (ok, is) => {
  const p = learner({ told: false }); p.begin(); while (p.G.scene === "duel") { p.right(); if (p.G.scene !== "waiting") p.wait(3000); if (p.G.scene === "intro") p.face(); }
  is(p.G.scene, "waiting", "it stops"); ok(p.G.echo && p.D.waitText.textContent.includes("3 seconds off") && p.D.waitTitle.textContent.includes("ECHO"), p.D.waitText.textContent); ok(p.D.quiz.classList.contains("held"), "covered");
  const left = p.G.timeLeft; is(left, p.G.timeMax, "no time has gone"); p.wait(20000); is(p.G.timeLeft, left, "nor goes"); p.click(p.D.resumeBtn); is(p.G.scene, "duel", "goes on"); p.wait(500); tap(p, true); is(p.Echoes.cut, 1, "the same echo");
  p.key("p"); ok(p.D.waitTitle.textContent.includes("PAUSED") && !p.D.waitText.textContent.includes("echo"), "a usual break says what it always said"); p.wait(500); p.click(p.D.resumeBtn); p.wait(500);
  let stops = 0; play(p, () => {}, () => { if (p.G.scene === "waiting") stops++; }); is(p.G.scene + stops, "victory0", "never again"); is(makePage({ storage: p.storage }).G.echoTold, true, "after a reload");
  p.click(p.D.homeBtn); p.wait(500); p.Book.show(); const all = (e) => [e, ...e.children.flatMap(all)], press = (t) => p.click(all(p.Book.over).find((e) => e.tagName === "BUTTON" && e.textContent === t)); press("Reset all progress"); press("Erase everything"); is(makePage({ storage: p.storage }).G.echoTold, false, "a reset starts over");
});
test("echoes count in the high score: time, victory screen and table; older runs show a dash", (ok, is) => {
  const old = { v: 2, count: 0, kanji: {}, scores: { n5: [{ miss: 0, ms: 1000, at: 5 }, { miss: 3, ms: 900, at: 6, cut: "x", of: 5 }] } }, p = learner(); p.Progress.restore(JSON.stringify(old)); p.begin();
  let n = 0; play(p, () => { p.wait(500); if (++n < 5) tap(p, n !== 2); }); const run = p.Progress.scores.n5.find((r) => r.of);
  is([run.cut, run.of, p.Echoes.wrong].join(), "3,5,1", "three hit, one wrong, one left alone"); is(run.ms, Math.round((p.G.time - 6) * 1000), "time"); is(run.miss, 0, "an echo is no mistake");
  const t = p.D.msgBody.textContent; ok(t.includes("残心 3 of 5 echoes, −6 s"), t); ok(t.includes("3/5"), "table"); const again = makePage({ storage: p.storage }).Progress.scores.n5; is(again.map((r) => (r.of ? r.cut + "/" + r.of : "–")).join(), "–,3/5,–", "after a reload, a damaged count is dropped");
  const q = learner(); q.begin(); play(q, () => { q.wait(500); tap(q, true); q.G.time = 0; }, () => { q.G.time = 0; }); is(q.Progress.scores.n5[0].ms, 0, "never below zero");
});
};
