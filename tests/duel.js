"use strict";
module.exports = ({ test, makePage, mark, read, root, fs, path }) => {
/* the next question is about this kanji; without a kind it is the usual choice again */
const real = new WeakMap();
const next = (p, k, kind) => {
  if (!real.has(p)) real.set(p, p.Picker.next);
  const x = p.KANJI.find((y) => y.k === k);
  p.Picker.next = kind ? () => ({ x, kind, word: kind === "reading" ? p.readingWord(x) : null }) : real.get(p);
};
/* one more question at once, of the wanted kind */
const ask = (p, k, kind) => { next(p, k, kind); p.G.enemyHits = p.G.enemyMaxHits; p.right(); };

/* --- the duel --- */
test("a full run: five enemies, healing, victory", (ok, is) => {
  const p = makePage(); p.Roads.choose("n1"); p.begin();
  p.wrong(); p.goOn(); p.wrong(); p.goOn();
  let hp = 100 - 2 * p.G.lineup[0].dmg; const all = p.KANJI.length, hits = p.G.lineup.reduce((n, e) => n + e.hits, 0);
  is(p.G.playerHp, hp, "vigor after two hits"); is(p.D.playerHp.style.width, hp + "%", "its bar");
  p.G.lineup.forEach((e, i) => {
    is(p.G.enemyIndex, i, "enemy"); is(p.D.enemyHp.style.width, "100%", "enemy bar at the start");
    ok(p.D.answers.children.length === 3, "three answers");
    ok(p.D.answers.children.every((b) => b.option.x.lvl === p.G.current.lvl), "answers of the kanji's own level"); is(e.level, p.LEVELS[i].id, "the enemy's strength");
    p.beatEnemy();
    if (i < 4) is(p.G.playerHp, hp = Math.min(100, hp + 25), "vigor after the rest");
  });
  is(p.G.scene, "victory", "end"); is(p.G.right, hits, "right answers"); is(p.G.asked, hits + 2, "questions");
  const met = Object.keys(p.Progress.kanji).length, t = p.D.msgBody.textContent;
  ok(t.includes(`${hits} of ${hits + 2} right`) && t.includes(`Kanji met: ${met} of ${all} (+${met})`), t);
  ok(makePage({ storage: p.storage }).doc.getElementById("titleStats").textContent.includes(`Kanji met: ${met} of ${all}`), "progress on the title screen");
});
test("a finished run is ranked by mistakes and by the time with a question open, a lost or left one is not", (ok, is) => {
  const p = makePage(); p.begin(); p.wait(1000); p.key("p"); is(p.G.scene, "waiting", "a break"); p.wait(60000); p.click(p.D.resumeBtn); p.wait(500);
  p.wrong(); p.click(p.D.holdBtn); p.wait(60000); p.goOn(); while (p.G.scene === "duel") p.beatEnemy(); is(p.G.scene, "victory", "end");
  const [run] = p.Progress.scores.n5; is(run.miss, 1, "mistakes"); is(run.ms, Math.round(p.G.time * 1000), "time"); ok(run.ms > 1500 && run.ms < 40000, "without the break, the paused lesson and the answers: " + run.ms);
  ok(p.D.msgBody.textContent.includes("New high score N5: 1 mistake in 0:"), p.D.msgBody.textContent); ok(p.doc.getElementById("status").textContent.includes("New high score"), "read out"); ok(!p.doc.getElementById("status").textContent.includes("Place"), "without the table");
  p.wait(500); p.click(p.D.msgBtn); is(p.G.time, 0, "the next run starts at zero"); p.face(); while (p.G.scene !== "gameover") { p.wrong(); p.goOn(); } is(p.Progress.scores.n5.length, 1, "a lost run");
});
test("the high score is kept from the last hit on, once in a run", (ok, is) => {
  const p = makePage(), last = () => { p.G.enemyIndex = p.G.lineup.length - 1; p.G.enemyHits = 1; p.click(p.button(true)); }; p.begin();
  p.G.enemyHits = 1; p.right(); p.wait(3000); p.face(); is(p.Progress.scores.n5.length, 0, "not after the first enemy");
  last(); is(p.G.scene, "resolving", "before the end screen"); is(makePage({ storage: p.storage }).Progress.scores.n5.length, 1, "kept if the page is closed now");
  p.wait(8000); is(p.G.scene, "victory", "end"); is(p.Progress.scores.n5.length, 1, "once"); ok(p.D.msgBody.textContent.includes("New high score"), p.D.msgBody.textContent);
  p.face(); p.face(); p.wait(1000); last(); p.wait(8000); is(p.Progress.scores.n5.length, 2, "the next run has its own");
  p.face(); p.face(); p.G.ranked = false; last(); is(p.Progress.scores.n5.length, 2, "an unranked run has none");
});
test("hits, time, damage and look-alikes are those of the table in README.md", (ok, is) => {
  const table = { n5: [3, 9, 15, 0], n4: [3, 8.5, 18, 1], n3: [4, 8, 21, 1], n2: [4, 7.5, 24, 2], n1: [5, 7, 28, 2] }, more = { steady: [0, 0], quick: [-1, -3], heavy: [1, 4] }, seen = new Set();
  for (let seed = 1; seed < 40; seed++) makePage({ seed: seed * 7919 }).G.lineup.forEach((e, i) => {
    const [hits, time, dmg, alike] = Object.values(table)[i], [t, d] = more[e.temper]; seen.add(e.level + e.temper);
    is(e.level, Object.keys(table)[i], "level"); is([e.hits, e.timer, e.dmg, e.alike].join(), [hits, time + t, dmg + d, alike].join(), e.id);
  });
  ok(seen.size > 10, "too few kinds drawn: " + [...seen]);
});
test("the enemy's look-alikes reach the buttons", (ok, is) => {
  const p = makePage(), share = (i) => { p.G.enemy = p.G.lineup[i]; let n = 0; for (let j = 0; j < 40; j++) { ask(p, "待", "meaning"); n += p.D.answers.children.filter((b) => !b.option.right && p.looksAlike(p.G.current, b.option.x)).length; } return n / 40; };
  p.begin(); const first = share(0); is(share(1), 1, "N4: always one"); is(share(4), 2, "N1: always two"); ok(first < 0.6, "N5: only by chance, " + first);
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
  ok(p.D.answers.children.every((b) => mark(b) === (b.option.right ? "right" : "")), "only the right answer is marked");
  ok(p.D.lessonPicked.textContent.includes("Time ran out"), "the lesson says why");
});
test("a right answer marks the answers, counts at once and goes on by itself", (ok, is) => {
  const p = makePage(); p.begin(); const hits = p.G.enemyHits;
  p.click(p.button(true)); is(p.G.enemyHits, hits - 1, "the hit counts at once"); is(p.D.enemyHp.style.width, "100%", "the bar waits for the blow");
  p.wait(300); ok(p.D.enemyHp.style.width !== "100%", "then it drops"); is(p.G.enemyHits, hits - 1, "and it counted once");
  ok(p.D.answers.children.every((b) => mark(b) === (b.option.right ? "right" : "") && b.disabled), "marks");
  ok(!/id="reading"/.test(read("index.html")), "no strip of readings: Pause shows them");
  p.wait(p.PACE.right - 100); is(p.G.scene, "resolving", "the first time ever it stays a little longer"); ok(p.PACE.first >= 3800, "about four seconds");
  p.wait(p.PACE.first - p.PACE.right); is(p.G.scene, "duel", "goes on by itself");
});
test("a tap that is handled before the blow is shown still finds the enemy beaten", (ok, is) => {
  const p = makePage(); p.begin(); p.G.enemyHits = 1; p.click(p.button(true));
  p.G.readyAt = 0; p.click(p.D.app);          // a page that stalled: the tap comes first, the blow after it
  is(p.enemy.state, "defeat", "it falls"); p.wait(300); is(p.enemy.state, "defeat", "and the late blow does not raise it again"); ok(p.G.scene !== "duel", "no further question");
  p.wait(3000); is(p.G.scene, "intro", "then the next enemy"); is(p.G.enemyIndex, 1, "the second one");
});
test("the slip is measured while it is there, also for the question after a lesson", (ok, is) => {
  const p = makePage(); p.begin(); const hidden = [];
  Object.defineProperty(p.D.kanjiChar, "clientWidth", { get() { hidden.push(p.D.quiz.classList.contains("teaching") || p.D.quiz.classList.contains("hidden")); return 100; } });
  p.wrong(); ok(p.D.quiz.classList.contains("teaching"), "the lesson is up"); p.goOn(); is(p.G.scene, "duel", "the next question");
  is(hidden.join(), "false", "measured once, with the lesson gone");
  p.right(); is(hidden.join(), "false,false", "and after a right answer");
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
  ok(p.D.lessonPicked.textContent.includes(b.option.x.k) && p.D.lessonPicked.textContent.includes(b.option.x.m), "names the chosen kanji");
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
test("a streak goes on from run to run and ends only with a miss; the record is kept", (ok, is) => {
  const p = makePage(); p.begin(); const hits = p.G.lineup.reduce((n, e) => n + e.hits, 0);
  for (let i = 0; i < 5; i++) p.beatEnemy();
  is(p.G.scene, "victory", "end"); is(p.G.streak, hits, "a run without a miss"); is(p.G.playerHp, 100, "vigor");
  ok(p.D.msgBody.textContent.includes(`Longest streak: ${hits} a new record`) && p.D.msgBody.textContent.includes(`our streak of ${hits} goes on`), p.D.msgBody.textContent);
  p.face(); p.face(); p.right(); is(p.G.streak, hits + 1, "in the next run"); is(p.D.streakNum.textContent, String(hits + 1), "the flame counts on");
  const q = makePage({ storage: { ...p.storage } }); is(q.G.best, hits + 1, "record after a reload"); q.begin(); q.right(); is(q.G.streak, hits + 2, "streak after a reload");
  while (q.G.scene === "duel") { q.wrong(); q.goOn(); }
  is(q.G.scene, "gameover", "end"); is(q.storage.kanjiDuelStreak, "0", "a miss ends it");
  ok(q.D.msgBody.textContent.includes(`Longest streak: ${hits + 2} a new record`), q.D.msgBody.textContent);
  q.face(); q.face(); q.right(); while (q.G.scene === "duel") { q.wrong(); q.goOn(); }
  ok(q.D.msgBody.textContent.includes(`Longest streak: 1 record ${hits + 2}`), "this run and the record apart: " + q.D.msgBody.textContent);
});

test("the record is kept under its old name", (ok, is) => {
  const p = makePage({ storage: { kanjiDuelBest: "7", kanjiDuelStreak: "3" } }); is(p.G.best, 7, "record"); is(p.G.streak, 3, "streak");
  p.begin(); p.right(); is(p.G.best, 7, "a shorter streak"); is(p.storage.kanjiDuelStreak, "4", "saved streak");
  for (let i = 0; i < 4; i++) ask(p, "待", "meaning"); is(p.G.best, 8, "a longer one"); is(p.storage.kanjiDuelBest, "8", "saved record");
});
test("two tabs: a shorter streak never takes the place of the record, and a reset ends both", (ok, is) => {
  const find = (e, text) => (e.tagName === "BUTTON" && e.textContent === text ? e : e.children.map((c) => find(c, text)).find(Boolean));
  const storage = { kanjiDuelBest: "5" }, a = makePage({ storage }), b = makePage({ storage }); a.begin(); b.begin();
  storage.kanjiDuelStreak = "14"; a.right(); is(storage.kanjiDuelBest, "15", "record of the first tab"); storage.kanjiDuelStreak = "5"; b.right(); is(storage.kanjiDuelBest, "15", "after 6 in the other"); is(b.G.best, 15, "which knows it now");
  a.toTitle(); a.Book.show(); ["Reset all progress", "Erase everything"].forEach((t) => a.click(find(a.Book.over, t))); is(storage.kanjiDuelBest, "0", "erased"); b.right(); is(b.G.streak, 1, "streak of the other tab after a reset"); is(b.G.best, 1, "its record"); is(makePage({ storage }).G.best, 1, "after a reload");
});
test("two tabs share one streak; where it cannot be saved each keeps its own", (ok, is) => {
  const storage = {}, a = makePage({ storage }), b = makePage({ storage }); a.begin(); a.G.enemyHits = 9; a.right(); a.right();
  b.begin(); is(b.G.streak, 2, "taken over at the start"); is(b.D.streakNum.textContent, "2", "and shown"); b.G.enemyHits = 9;
  a.right(); b.right(); is(b.G.streak + storage.kanjiDuelStreak, "44", "counts on from the other tab");
  a.wrong(); b.right(); is(b.G.streak, 1, "a miss in the other tab");
  const c = makePage({ blocked: true }); c.begin(); c.right(); c.right(); is(c.G.streak, 2, "blocked storage"); c.toTitle(); c.wait(500); c.begin(); c.right(); is(c.G.streak, 3, "in the next run");
  const d = makePage({ storage: { kanjiDuelStreak: "3" } }), store = d.win.localStorage; d.begin(); store.setItem = () => { throw new Error("QuotaExceededError"); };
  d.right(); d.right(); is(d.G.streak, 5, "full storage"); d.toTitle(); d.wait(500); d.begin(); is(d.G.streak, 5, "in the next run as well");
});

/* --- the three questions --- */
test("reading: the word on the slip, kana to choose, two seconds more, and no reading before the answer", (ok, is) => {
  const p = makePage(); p.begin(); ask(p, "末", "reading"); const [word, kana, meaning] = p.G.question.word;
  is(p.D.kanjiChar.textContent, word, "slip"); is(p.D.kanjiCopy.textContent, word, "its other half"); is(p.D.ask.textContent, p.D.askCopy.textContent, "label on both halves");
  ok(p.D.ask.textContent.includes("READING?"), "label"); is(p.G.timeMax, p.G.enemy.timer + 2, "time");
  ok(p.D.answers.children.every((b) => b.lang === "ja"), "answers in Japanese"); is(p.D.kanjiChar.children[0].lang, "ja", "language of the word");
  const shown = [p.D.kanjiChar, p.D.kanjiCopy, p.D.ask, p.D.lessonMeaning, p.D.lessonWords].map((e) => e.textContent).join(" ");
  ok(!shown.includes(kana), "the reading is not on the screen: " + shown);
  const said = p.D.status.children.map((e) => e.textContent); ok(!said.join("").includes(word), "a screen reader would speak the word: " + said); is(p.D.kanjiChar.attrs["aria-hidden"], "true", "slip hidden from it");
  is(said.filter((t) => t === kana).length, 1, "the right answer is only said as one of the three");
  p.click(p.button(true)); p.wait(500); p.click(p.D.pauseBtn); is(p.G.scene, "lesson", "Pause after the right answer");
  ok(p.D.lessonMeaning.textContent.startsWith(word + kana + meaning) && p.D.lessonMeaning.textContent.includes("end"), p.D.lessonMeaning.textContent); is(p.D.lessonKanji.textContent, "末", "its kanji"); ok(p.D.lessonPicked.textContent.includes("right"), "says it was right");
});
test("a missed reading: whose reading was chosen, the word first in the lesson and in the study list", (ok, is) => {
  const p = makePage(); p.begin(); ask(p, "末", "reading"); const [word, kana, meaning] = p.G.question.word, b = p.button(false); p.wrong();
  ok(p.D.lessonMeaning.textContent.startsWith(word + kana + meaning), p.D.lessonMeaning.textContent); is(p.D.lessonKanji.textContent, "末", "then its kanji");
  ok(!p.D.lessonWords.textContent.includes(kana), "the word is not listed twice");
  is(p.D.lessonPicked.textContent, `You chose ${b.option.text} — that is ${b.option.word[0]}, ${b.option.word[2]}`, "the choice");
  p.G.playerHp = 0; p.goOn(); is(p.G.scene, "gameover", "end"); ok(p.D.msgBody.textContent.includes(word + kana + meaning), p.D.msgBody.textContent);
});
test("kanji: the meaning with a first reading on the slip, kanji to choose", (ok, is) => {
  const p = makePage(); p.begin(); ask(p, "枚", "kanji");
  ok(p.D.kanjiChar.textContent.replace(/\s/g, "") === "counterforflatitemsマイ", p.D.kanjiChar.textContent); is(p.D.kanjiCopy.textContent, p.D.kanjiChar.textContent, "both halves");
  is(p.D.kanjiChar.children[0].lang, "en", "English"); is(p.G.timeMax, p.G.enemy.timer + 1, "time"); ok(p.D.answers.children.every((b) => /^[一-鿿]$/.test(b.option.text) && b.lang === "ja"), "kanji on the buttons");
  const b = p.button(false); p.wrong(); is(p.D.lessonPicked.textContent, `You chose ${b.option.x.k} — that is ${b.option.x.m}`, "the choice"); p.goOn();
  p.click(p.button(true)); p.wait(500); p.click(p.D.pauseBtn); is(p.D.lessonKanji.textContent, "枚", "Pause shows the kanji"); is(p.D.lessonMeaning.textContent, "counter for flat items", "and its meaning");
});
test("every slip can be written: no kanji is without contents or without end", (ok) => {
  const p = makePage(); p.begin();
  for (const x of p.KANJI) for (const kind of ["reading", "kanji"]) {
    if (kind === "reading" && !p.readingWord(x)) continue;
    next(p, x.k, kind); const q = p.Picker.next(); p.fillSlip(q); const size = Number(p.D.kanjiChar.style["--size"]);
    ok(size >= 0.09 && size <= 0.6 && p.D.kanjiChar.textContent.replace(/\s/g, "").includes((q.word ? q.word[0] : x.m).replace(/\s/g, "")), `${kind} ${x.k}: ${size}`);
  }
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
test("after a right answer a tap goes on, but not at once and not on a control", (ok, is) => {
  const p = makePage(); p.begin(); const x = p.G.current; p.click(p.button(true)); p.wait(100); p.click(p.D.answers); is(p.G.current, x, "a double tap");
  p.wait(400); p.click(p.D.muteBtn); is(p.G.scene, "resolving", "sound"); p.click(p.D.pauseBtn); is(p.G.scene, "lesson", "Pause pauses"); p.wait(500); p.click(p.D.app); p.wait(500);
  p.click(p.button(true)); p.wait(500); p.click(p.D.quiz); is(p.G.scene, "duel", "a tap beside the answers"); is(p.G.enemyHits, 1, "both blows count"); p.wait(500);
  p.click(p.button(false)); p.wait(600); p.click(p.D.answers); is(p.G.scene, "resolving", "not after a miss"); p.wait(600); is(p.G.scene, "lesson", "the lesson comes");
});
test("a break in a question: covered, no time lost, the same question again", (ok, is) => {
  const p = makePage(); p.begin(); p.wait(2000); const x = p.G.current, left = p.G.timeLeft, answers = p.D.answers.children;
  p.click(p.D.waitBtn); is(p.G.scene, "waiting", "scene"); ok(p.D.quiz.classList.contains("held") && !p.D.waitScreen.classList.contains("hidden"), "covered"); ok(p.doc.activeElement === p.D.resumeBtn, "focus");
  p.wait(60000); is(p.G.timeLeft, left, "time stands still"); p.click(p.button(true)); p.key("1"); is(p.G.answered, false, "no answer meanwhile");
  p.click(p.D.resumeBtn); is(p.G.scene, "duel", "Continue"); is(p.G.current, x, "same kanji"); ok(p.D.answers.children === answers, "same answers"); is(p.G.timeLeft, left, "time left"); ok(!p.D.quiz.classList.contains("held") && p.D.waitScreen.classList.contains("hidden"), "uncovered");
  p.click(p.button(true)); is(p.G.answered, false, "a double tap on Continue does not answer"); p.wait(1000); ok(Math.abs(left - 1 - p.G.timeLeft) < 0.05, "the fuse burns on");
  for (const key of ["p", "Escape", "Enter", " "]) { p.key("p"); is(p.G.scene, "waiting", "P"); p.wait(500); p.key(key); is(p.G.scene, "duel", key + " continues"); p.wait(100); }
  p.wait(500); p.click(p.button(false)); p.wait(500); p.click(p.D.waitBtn); p.key("p"); is(p.G.scene, "resolving", "only while a question is up");
});
test("a break in the last moment leaves time to answer, but only once", (ok, is) => {
  const p = makePage(); p.begin(); const stop = () => { p.click(p.D.waitBtn); is(p.G.scene, "waiting", "break"); p.wait(500); p.click(p.D.resumeBtn); };
  p.wait(p.G.timeLeft * 1000 - 300); stop(); is(p.G.timeLeft, 1, "a second"); p.wait(420); p.fire(p.D.app, "pointerdown"); stop(); ok(p.G.timeLeft < 0.6, "no endless time");
  p.wait(3000); is(p.G.scene, "lesson", "then it is over"); p.goOn(); p.wait(p.G.timeLeft * 1000 - 300); stop(); is(p.G.timeLeft, 1, "the next question"); p.wait(420); p.click(p.button(true)); is(p.G.right, 1, "answered in time");
});
test("a hidden page costs no life: the question waits", (ok, is) => {
  const p = makePage(); p.begin(); p.wait(1000); const left = p.G.timeLeft;
  p.doc.hidden = true; p.fire(p.doc, "visibilitychange"); p.wait(60000); p.doc.hidden = false; p.fire(p.doc, "visibilitychange"); p.wait(5000);
  is(p.G.scene, "waiting", "waits for the player"); is(p.G.playerHp, 100, "vigor"); is(p.G.timeLeft, left, "time"); p.click(p.D.resumeBtn); is(p.G.scene, "duel", "goes on");
  p.wait(500); p.click(p.button(true)); p.doc.hidden = true; p.fire(p.doc, "visibilitychange"); is(p.G.scene, "resolving", "an answered question needs no break");
});
test("Leave and Title: nothing of the run goes on, the next one starts clean", (ok, is) => {
  const p = makePage(); p.begin(); p.right(); p.wrong(); p.goOn(); p.click(p.D.waitBtn); p.wait(500); p.click(p.D.leaveBtn);
  is(p.G.scene, "title", "Leave"); ok([p.D.waitScreen, p.D.quiz, p.D.msg].every((e) => e.classList.contains("hidden")) && !p.D.title.classList.contains("hidden"), "only the title is there");
  is(p.G.enemyIndex, 0, "the place behind it"); is(p.Music.playing(), null, "music"); ok(p.doc.getElementById("titleStats").textContent.includes("Kanji met: 2 "), "fresh numbers");
  p.wait(30000); is(p.G.scene, "title", "half a minute later"); is(p.G.playerHp, 100 - p.G.enemy.dmg, "nobody strikes"); const foes = p.G.lineup;
  p.begin(); ok(p.G.lineup === foes, "the foes of the title screen"); is(p.G.playerHp, 100, "vigor"); is(p.G.asked, 0, "questions"); is(p.G.missed.size, 0, "missed"); is(p.G.enemyHits, p.G.lineup[0].hits, "enemy"); is(p.D.playerHp.style.width, "100%", "bar");
  p.click(p.button(true)); p.toTitle(); ok(!p.D.flash.classList.contains("show"), "flash word"); p.wait(5000); is(p.G.scene, "title", "left in the middle of a blow"); ok(!p.D.flash.classList.contains("show"), "no late flash word");
  p.begin(); while (p.G.scene === "duel") { p.wrong(); if (p.G.playerHp > 0) p.goOn(); } p.click(p.D.lessonBtn); p.click(p.D.homeBtn); is(p.G.scene, "gameover", "a double tap"); p.wait(500); p.click(p.D.homeBtn); is(p.G.scene, "title", "Title on the end screen"); p.wait(500); p.click(p.D.homeBtn); is(p.G.scene, "title", "again");
});
test("a finger already on an answer when time runs out still counts", (ok, is) => {
  const p = makePage(); p.begin(); const b = p.button(true); p.wait(p.G.timeLeft * 1000 - 60); p.fire(p.D.answers, "pointerdown"); p.wait(140);
  is(p.G.scene, "duel", "waits for the finger"); p.click(b); is(p.G.right, 1, "counts"); p.wait(5000); is(p.G.playerHp, 100, "vigor");
  p.wait(p.G.timeLeft * 1000 - 60); p.fire(p.D.answers, "pointerdown"); p.wait(600); is(p.G.scene, "resolving", "but not for ever"); p.click(p.button(true)); is(p.G.right, 1, "too late"); is(p.G.asked, 2, "counted once");
});
test("a held key presses nothing twice, and Space does not press ♪ again", (ok, is) => {
  const p = makePage(); let stopped = 0; const held = (target, key) => p.fire(target, "keydown", { key, repeat: true, preventDefault() { stopped++; } });
  p.key("Enter"); p.wait(500); held(p.D.msgBtn, "Enter"); is(stopped, 1, "Enter"); held(p.D.msgBtn, " "); is(stopped, 2, "Space"); held({ tagName: "TEXTAREA" }, "Enter"); is(stopped, 2, "typing is left alone"); is(p.G.scene, "intro", "scene");
  let blurred = 0; p.D.muteBtn.blur = () => blurred++; p.fire(p.D.muteBtn, "click", { detail: 1 }); is(blurred, 1, "clicked"); p.fire(p.D.muteBtn, "click", { detail: 0 }); is(blurred, 1, "pressed with a key: stays");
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
test("plays without any sound where there is no AudioContext", (ok, is) => {
  const p = makePage({ sound: "none" }); p.begin(); is(p.Audio0.ctx, null, "no sound"); p.wrong(); p.goOn(); p.beatEnemy(); is(p.G.enemyIndex, 1, "a whole fight");
});
test("sound switched off stays off from the first note of a saved game", (ok, is) => {
  const p = makePage({ storage: { kanjiDuelMuted: "1" } }); is(p.D.muteBtn.attrs["aria-pressed"], "true", "shown"); p.begin(); p.right(); is(p.audio().started.length, 0, "notes");
});

/* --- roads, enemies, the end --- */
test("no enemy of a run comes in the next one, whatever happens in between", (ok) => {
  for (let seed = 1; seed < 40; seed++) {
    const ids = (p) => p.G.lineup.map((f) => f.id), storage = {}; let p = makePage({ storage, seed, blocked: seed % 2 === 0 }); p.begin(); const last = ids(p); p.toTitle();
    ok(!ids(p).some((id) => last.includes(id)), "after Leave"); if (seed % 2 === 0) continue;       // blocked storage: only within the visit
    for (let i = 1; i < 4; i++) { p = makePage({ storage, seed: seed + i * 100 }); ok(!ids(p).some((id) => last.includes(id)), `after ${i} reloads`); }
  }
});
test("the winner shows it once the last blow has landed", (ok, is) => {
  const p = makePage(); p.begin(); p.wrong(); is(p.enemy.state, "idle", "after any other blow"); p.G.playerHp = 1; p.goOn(); p.click(p.button(false)); p.wait(400); is(p.enemy.state, "attack", "during the blow");
  p.wait(1200); is(p.enemy.state, "win", "in the lesson"); p.goOn(); is(p.G.scene, "gameover", "end"); p.wait(5000); is(p.enemy.state, "win", "behind the end screen"); p.face(); is(p.enemy.state, "idle", "the next one");
});
test("a screen reader hears who comes, and how it ended", (ok, is) => {
  const p = makePage(); p.click(p.D.startBtn); const said = () => p.D.status.textContent, e = p.G.lineup[0]; ok(said().includes("N5") && said().includes(e.sub) && said().includes(e.intro), said());
  p.face(); p.wrong(); const k = p.G.current; p.G.playerHp = 0; p.goOn(); ok(said().includes("DEFEAT") && said().includes("You fell to") && said().includes("0 of 1 right"), said()); ok(!said().includes(k.m) && !said().includes("To study"), "not the list: " + said());
});
test("the loading title comes alive with the last line", (ok, is) => {
  const p = makePage(); is(p.win.gameReady, true, "gameReady"); is(p.D.startBtn.textContent, "始 · BEGIN", "label"); ok(!p.D.startBtn.disabled && !p.doc.getElementById("bookBtn").disabled, "buttons");
});
test("the banner follows the climb, the enemies stay their own strength, and the end screen names the road", (ok, is) => {
  const p = makePage(); p.Roads.choose("n3"); p.begin(); let again;
  for (let i = 0; i < 5; i++) {
    if (i === 2) { is(p.G.current, again, "the missed one comes back at the next enemy"); ok(p.D.roundBanner.textContent.startsWith("N4"), "and the banner says its level"); p.right(); }
    const own = ["n5", "n4", "n3", "n3", "n3"][i]; is(p.G.current.lvl, own, "kanji of enemy " + (i + 1)); ok(p.D.roundBanner.textContent.startsWith(own.toUpperCase()), "banner"); is(p.G.enemy.level, p.LEVELS[i].id, "its strength");
    if (i === 1) { again = p.G.current; p.wrong(); p.goOn(); } p.beatEnemy();
  }
  is(p.G.scene, "victory", "end"); const t = p.D.msgBody.textContent;
  ok(t.includes("From N5 to N3, all five have fallen") && t.includes(`Up to N3, this run: ${p.G.right} of ${p.G.asked} right`) && t.includes(`Kanji met: ${p.Progress.met()} of 620 (+${p.Progress.met()})`), t);
});
test("the end screen is honest: known can go down, and it says what was put right and what is left for today", (ok, is) => {
  const day = makePage().today(), kanji = {}; "一二三四五六七八九十".split("").forEach((k, i) => (kanji[k] = { level: 3, right: 3, wrong: 0, seen: i + 1, day: day - 1, due: day + 1, miss: "" }));
  const p = makePage({ storage: { kanjiDuelProgress: JSON.stringify({ v: 2, count: 10, kanji }), kanjiDuelRoad: "n5" } }); p.begin(); const known = p.Progress.known("n5"); is(known, 10, "known before");
  next(p, "一", "meaning"); p.G.enemyHits = 9; p.right(); p.wrong(); next(p, "二", "meaning"); p.goOn(); next(p, "一", "meaning"); p.wrong(); p.goOn(); p.right();
  next(p, "三", "meaning"); p.G.playerHp = 1; p.right(); p.wrong(); p.goOn(); is(p.G.scene, "gameover", "end");
  const t = p.D.msgBody.textContent, now = p.Progress.known("n5"); ok(now < known && t.includes(`Known: ${now} (−${known - now})`), t); ok(t.includes("1 put right"), t);
  const { left, waiting } = p.Progress.daily("n5"); ok(left > 0 && left === waiting && t.includes(`${left} to go today`), t);
  /* all right and nothing waits: done for today */
  const q = makePage({ storage: { kanjiDuelProgress: JSON.stringify({ v: 2, count: 10, kanji }), kanjiDuelRoad: "n5" } }); q.begin(); for (let i = 0; i < 90 && q.G.scene !== "victory"; i++) { if (q.G.scene === "intro") q.face(); else if (q.G.scene === "duel") q.right(); else q.wait(500); }
  const u = q.D.msgBody.textContent; is(q.Progress.daily("n5").left, 0, "none left"); ok(/[Dd]one for today · 1[0-5] tomorrow/.test(u), u);
});
test("the rest between two fights heals exactly 25, also after a heavy enemy", (ok, is) => {
  for (let seed = 1; seed < 60; seed++) {
    const p = makePage({ seed: seed * 104729 }); if (p.G.lineup[0].temper !== "heavy") continue;
    p.begin(); p.wrong(); p.goOn(); p.wrong(); p.goOn(); const left = 100 - 2 * p.G.enemy.dmg; is(p.G.playerHp, left, "after two blows"); p.beatEnemy(); is(p.G.playerHp, left + 25, "after the rest"); is(p.D.playerHp.style.width, left + 25 + "%", "bar"); return;
  }
  ok(false, "no heavy enemy in 60 draws");
});
test("bar, name, crest and segments follow the enemy", (ok, is) => {
  const p = makePage(); p.begin();
  p.G.lineup.forEach((e, i) => {
    ok(p.D.enemyLabel.textContent.startsWith(e.name) && p.D.enemyLabel.textContent.includes(e.sub.split(" · ")[0]), p.D.enemyLabel.textContent);
    is(p.D.enemyFace.children.map((c) => c.attrs.d).join(), e.crest.map((c) => c.d).join(), e.id + " crest"); is(p.D.enemyCuts.children.length, e.hits, "segments"); is(p.D.hud.style["--foe"], e.colors.foe, "colour");
    p.right(); if (p.G.enemyHits) is(Math.round(parseFloat(p.D.enemyHp.style.width)), Math.round(100 - 100 / e.hits), "bar after a hit"); if (i < 4) p.beatEnemy();
  });
});
test("a drawing error costs a frame, not the game, and is reported once", (ok, is) => {
  const p = makePage(); p.begin(); const back = p.World.back; let calls = 0, errors = 0; p.World.back = () => { calls++; throw new Error("no paint"); };
  for (let i = 0; i < 10; i++) try { p.wait(20); } catch (e) { errors++; }
  is(errors, 1, "reports"); is(calls, 10, "frames"); p.World.back = back; p.right(); is(p.G.right, 1, "the duel goes on");
});
test("another window in front holds the question, and nothing else", (ok, is) => {
  const p = makePage(), blur = () => p.win.handlers.blur.forEach((f) => f()); blur(); is(p.G.scene, "title", "title"); p.begin(); blur(); is(p.G.scene, "waiting", "question");
  p.wait(500); p.click(p.D.resumeBtn); p.wait(500); p.click(p.button(true)); blur(); is(p.G.scene, "resolving", "answered");
});
test("no question comes up while another window is in front: the fuse of an answer or a lesson stands still", (ok, is) => {
  for (const right of [true, false]) {
    const p = makePage(), send = (type) => p.win.handlers[type].forEach((f) => f()); p.begin(); p.click(p.button(right)); p.wait(500); send("blur");
    const hp = () => p.G.playerHp, asked = p.G.asked; p.wait(1500); const left = p.G.reviewLeft, vigor = hp(), scene = right ? "resolving" : "lesson"; p.wait(60000);
    is(p.G.scene, scene, "waits"); is(p.G.reviewLeft, left, "the fuse"); is([p.G.asked, hp(), p.G.streak].join(), [asked, vigor, right ? 1 : 0].join(), "nothing happened");
    send("focus"); p.wait(left * 1000 + 100); is(p.G.scene, "duel", "back again, it burns on"); is(p.G.asked, asked, "still nothing lost");
    p.wait(500); p.G.enemyHits = 9; p.click(p.button(true)); p.wait(500); send("blur"); p.wait(5000); p.click(p.D.quiz); is(p.G.scene, "duel", "a tap goes on, even if no focus event came"); p.wait(500); p.click(p.button(true)); p.wait(5000); is(p.G.scene, "duel", "and frees the fuse");
  }
});
test("a longer fuse burns twice as long, without one time never runs out, and neither run is ranked or has echoes", (ok, is) => {
  const learned = () => { const p = makePage(), kanji = {}, day = p.today(); p.KANJI.filter((x) => x.lvl === "n5").forEach((x, i) => { kanji[x.k] = { level: 2, right: 2, wrong: 1, seen: i + 1, day: day - 3, due: day, miss: "" }; }); return { kanjiDuelProgress: JSON.stringify({ v: 3, count: 99, kanji }), kanjiDuelRoad: "n5", kanjiDuelEcho: "1" }; };
  const play = (p) => { let echoes = 0; for (let i = 0; i < 90 && p.G.scene !== "victory"; i++) { if (p.G.scene === "intro") p.face(); else if (p.G.scene === "duel") { if (p.G.echo) echoes++; p.right(); } else p.wait(500); } return echoes; };
  for (const fuse of ["usual", "long", "none"]) {
    const p = makePage({ storage: { ...learned(), kanjiDuelSettings: JSON.stringify({ fuse }) } }); p.begin(); const usual = p.G.enemy.timer + { meaning: 0, reading: 2, kanji: 1 }[p.G.question.kind];
    is(p.G.timeMax, usual * (fuse === "long" ? 2 : 1), fuse); is(p.D.quiz.classList.contains("nofuse"), fuse === "none", fuse + ": hidden"); p.wait(usual * 1500); is(p.G.scene, fuse === "usual" ? "lesson" : "duel", fuse + " after one and a half times the time"); if (fuse === "long") { p.wait(usual * 700); is(p.G.scene, "lesson", "then it has burned down"); }
    if (fuse === "none") { p.wait(6e5); is(p.G.scene + p.G.playerHp, "duel100", "ten minutes later"); is(p.G.timeLeft, p.G.timeMax, "nothing burns"); } else p.goOn();
    const echoes = play(p), t = p.D.msgBody.textContent; is(p.G.scene, "victory", "the end"); is(echoes > 0, fuse === "usual", fuse + ": echoes"); is(p.Progress.scores.n5.length, fuse === "usual" ? 1 : 0, fuse + ": high scores"); is(t.includes("Not ranked"), fuse !== "usual", t);
  }
});
test("the fuse can be changed in a break: the same share of it is left, and the run no longer counts", (ok, is) => {
  const p = makePage(); p.begin(); p.wait(2000); const max = p.G.timeMax;
  /* a break, another fuse, and on -> how far the share that was left is from the one that is left now */
  const change = (fuse) => { p.wait(420); p.click(p.D.waitBtn); const share = p.G.timeLeft / p.G.timeMax; p.wait(500); p.Settings.set("fuse", fuse); is(p.G.scene, "waiting", "still a break"); p.click(p.D.resumeBtn); return Math.abs(p.G.timeLeft / p.G.timeMax - share); };
  ok(change("long") < 1e-9, "the same share"); is(p.G.timeMax, 2 * max, "twice the time"); is(p.G.ranked, false, "not ranked");
  ok(change("none") < 1e-9, "the same share"); const left = p.G.timeLeft; p.wait(60000); is(p.G.timeLeft, left, "nothing burns");
  ok(change("usual") < 1e-9, "the same share"); is(p.G.timeMax, max, "the usual one"); p.wait(420); ok(p.G.timeLeft < left, "it burns again"); is(p.G.ranked, false, "but this run stays unranked");
  p.click(p.D.waitBtn); p.wait(500); p.click(p.D.leaveBtn); p.wait(500); p.begin(); is(p.G.ranked, true, "the next one counts again");
});
test("settings are kept, and a damaged one is as if nothing was set", (ok, is) => {
  const p = makePage(), now = (q) => [q.Settings.music, q.Settings.effects, q.Settings.fuse].join(); is(now(p), "1,1,usual", "at first"); p.Settings.set("music", 0.5); p.Settings.set("effects", 0); p.Settings.set("fuse", "long"); is(now(makePage({ storage: p.storage })), "0.5,0,long", "after a reload");
  for (const bad of ["{", "null", "5", '{"music":7,"effects":"1","fuse":"short"}', '{"music":-1,"effects":null}']) is(now(makePage({ storage: { kanjiDuelSettings: bad } })), "1,1,usual", bad);
});
test("the end of a run warns when nothing is kept", (ok, is) => {
  const lose = (p) => { p.begin(); while (p.G.scene === "duel") { p.wrong(); p.goOn(); } p.wait(3000); return p.D.msgBody.textContent; };
  ok(!lose(makePage()).includes("not keeping"), "all is well"); ok(lose(makePage({ blocked: true })).includes("not keeping your progress. Save it to a file (in the progress book)"), "blocked"); ok(lose(makePage({ storage: { kanjiDuelProgress: '{"v":99,"kanji":{}}' } })).includes("newer Kanji Duel"), "a newer save");
});
test("screens where nothing happens are drawn 30 times a second, a duel as often as the display can", (ok, is) => {
  const p = makePage(); let n = 0; const back = p.World.back, count = (ms) => { n = 0; p.wait(ms); return n; }; p.World.back = (...a) => { n++; return back(...a); };
  p.wait(2000); is(count(2000), 50, "title: every second frame of 20 ms"); p.click(p.D.startBtn); is(count(1200), 60, "a new screen in full"); p.wait(1000); is(count(2000), 50, "then calmly"); p.face(); is(count(2000), 100, "a question"); p.click(p.D.waitBtn); p.wait(2000); is(count(2000), 50, "a break");
  p.click(p.D.resumeBtn); p.wait(500); p.click(p.button(false)); p.wait(1500); is(p.G.scene, "lesson", "a lesson"); is(count(1000), 50, "its fuse burns smoothly"); p.click(p.D.holdBtn); p.wait(2000); is(count(2000), 50, "it waits"); p.goOn(); is(count(1000), 50, "and on");
});
test("two fingers: one resting since the last question answers nothing, one that slides off takes its choice back", (ok, is) => {
  for (const rest of [true, false]) {
    const p = makePage(), down = (id, b) => p.fire(b, "pointerdown", { pointerId: id, isPrimary: id === 1 }), up = (id, b, at = b) => p.fire(b, "pointerup", { pointerId: id, clientX: at }); p.begin();
    const old = p.button(rest); down(1, old); down(2, p.button(true)); up(2, p.button(true)); is(p.G.right, 1, "the second finger answers"); p.wait(5000); is(p.G.scene, "duel", "next question");
    const k = p.G.current.k; up(1, old); is([p.G.asked, p.G.scene, p.Progress.status(k)].join(), "1,duel,new", "the resting one lifts"); p.click(old); is(p.G.asked, 1, "nor does a late click on the old button");
    const b = p.button(true); down(1, p.D.quiz); down(2, b); up(2, b, p.button(false)); is(p.G.asked, 1, "slid to another answer"); down(2, b); up(2, b, p.D.quiz); is(p.G.asked, 1, "slid off"); down(2, b); up(2, b); is(p.G.right, 2, "lifted on it");
  }
  const p = makePage(), down = (id, b) => p.fire(b, "pointerdown", { pointerId: id, isPrimary: id === 1 }); p.begin(); down(1, p.button(true)); down(2, p.button(true)); p.fire(p.button(true), "pointerup", { pointerId: 2 }); p.wait(5000);
  const b = p.button(true); down(3, b); p.fire(b, "pointerup", { pointerId: 3 }); is(p.G.right, 2, "with the first finger still down, another one answers the next question");
});
test("two fingers: the other buttons and a tap to go on work as well, once", (ok, is) => {
  const p = makePage(), { D, G } = p, help = p.doc.getElementById("helpBtn"); D.muteBtn.blur = () => {};
  const down = (id, b) => p.fire(b, "pointerdown", { pointerId: id, isPrimary: id === 1 }), up = (id, b, at = b) => p.fire(b, "pointerup", { pointerId: id, clientX: at });
  const tap = (b, at = b) => { down(2, b); up(2, b, at); }, then = (b, scene, what) => { tap(b); is(G.scene, scene, what); p.wait(500); };
  p.click(D.startBtn); p.wait(500); down(1, D.muteBtn); up(1, D.muteBtn); is(p.Audio0.muted, false, "one finger waits for its click");
  down(1, D.app); tap(D.muteBtn); is(p.Audio0.muted, true, "♪"); p.click(D.muteBtn); is(p.Audio0.muted, true, "a click after it does not switch back");
  tap(D.msgBtn, D.app); is(G.scene, "intro", "slid off"); then(D.msgBtn, "duel", "Face him"); then(D.waitBtn, "waiting", "the pause diamond");
  tap(help); ok(p.Help.open, "?"); tap(D.muteBtn); ok(!p.doc.getElementById("helpBody").textContent.includes("All sound is off"), "♪ on that page"); p.Help.hide(); p.wait(500);
  then(D.resumeBtn, "duel", "Continue");
  down(2, D.muteBtn); p.click(p.button(true)); p.wait(500); up(2, D.muteBtn); is(p.Audio0.muted, false, "came down before the answer");
  tap(D.app); p.click(D.app); is(G.scene, "duel", "a tap anywhere goes on"); p.wait(500);
  p.click(p.button(true)); p.wait(500); then(D.pauseBtn, "lesson", "Pause"); tap(D.holdBtn); is(G.scene, "lesson", "a button switched off"); then(D.lessonBtn, "duel", "Continue in the lesson");
  p.wrong(); tap(D.quiz); is(G.scene, "lesson", "not beside the buttons while its fuse burns"); tap(D.holdBtn); is(G.reviewLeft, 0, "Pause in the lesson"); p.wait(500);
  p.doc.elementFromPoint = () => D.quiz; p.fire(D.quiz, "pointerdown", { pointerId: 2, clientX: 100, clientY: 100 }); p.fire(D.quiz, "pointerup", { pointerId: 2, clientX: 100, clientY: 160 });
  is(G.scene, "lesson", "a drag"); p.doc.elementFromPoint = (x) => x;
  D.lessonBtn.disabled = true; tap(D.lessonBtn); is(G.scene, "lesson", "switched off"); D.lessonBtn.disabled = false;
  then(D.quiz, "duel", "a tap anywhere ends a paused lesson");
  G.playerHp = 1; p.wrong(); then(D.lessonBtn, "gameover", "to the end"); then(D.homeBtn, "title", "Title");
  p.click(D.startBtn); p.wait(500); then(D.msgBtn, "duel", "again"); then(D.waitBtn, "waiting", "a break"); then(D.leaveBtn, "title", "Leave");
});
test("keys work with Japanese input, other alphabets and AZERTY", (ok, is) => {
  const p = makePage(), press = (key, code, more = {}, target = { tagName: "BODY" }) => p.fire(target, "keydown", { key, code, ...more }), n = () => p.D.answers.children.indexOf(p.button(true)) + 1;
  p.begin(); p.G.enemyHits = 9;
  press("l", "KeyP"); press("Process", "KeyP", { ctrlKey: true }); press("з", "KeyP", { metaKey: true }); press("з", "KeyP", { altKey: true }); press("Process", "KeyP", {}, { tagName: "TEXTAREA" }); press("&", "Digit1", {}, { tagName: "INPUT" });
  is(p.G.scene, "duel", "another Latin letter, shortcuts of the system and typing are left alone");
  for (const key of ["Process", "з"]) { press(key, "KeyP"); is(p.G.scene, "waiting", key + " pauses"); p.wait(500); press(key, "KeyP"); is(p.G.scene, "duel", key + " goes on"); p.wait(500); }
  press("Process", "Digit" + n()); is(p.G.right, 1, "Japanese input"); p.wait(5000); press("é", "Digit" + n()); is(p.G.right, 2, "AZERTY"); p.wait(5000); press("Process", "Numpad" + n()); is(p.G.right, 3, "the number pad");
});
};
