/* Echoes: the small slip beside a question, on every screen, with one finger and with two. */
"use strict";
const kit = `
  window.ask = (k, kind, a, b) => { const real = Picker.next, x = kanjiOf.get(k); Picker.next = () => ({ x, kind, word: kind === "reading" ? readingWord(x) : null }); G.reviewLeft = 0; startRound(); Picker.next = real;
    G.timerActive = false; if (a) showEcho(makeEcho(kind, kanjiOf.get(a), kanjiOf.get(b))); };
  // the widest words an echo can have, in the type it uses
  window.widest = (n) => { const c = document.createElement("canvas").getContext("2d"); c.font = "700 20px Bahnschrift, 'Arial Narrow', sans-serif"; const w = new Map(KANJI.filter((x) => echoWord(x).length <= ECHO_LETTERS).map((x) => [x.k, c.measureText(echoWord(x)).width])); return [...w.keys()].sort((a, b) => w.get(b) - w.get(a)).slice(0, n); };
  window.echoProblems = () => {
    const bad = [], e = box("#echo"), far = (a, b) => Math.max(b.l - a.r, a.l - b.r, b.t - a.b, a.t - b.b);
    if (!inside("#echo")) bad.push("cut off");
    for (const s of ["#kanjiCard", "#answers", "#roundBanner", "#muteBtn", "#waitBtn", "#playerTag .hpbar", "#enemyTag .hpbar", "#streak"]) if (over(e, box(s))) bad.push("on " + s);
    for (const b of document.querySelectorAll(".echoBtn")) { const r = b.getBoundingClientRect(), q = { l: r.left, t: r.top, r: r.right, b: r.bottom }, t = b.querySelector(".echoText").getBoundingClientRect();
      if (r.height < 43.5 || r.width < 44) bad.push("small button"); if (t.left < r.left + 3 || t.right > r.right - 3) bad.push(b.textContent + " leaves its button");
      if (!b.contains(document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2))) bad.push("a button cannot be reached");
      for (const a of D.answers.children) { const w = a.getBoundingClientRect(); if (far(q, { l: w.left, t: w.top, r: w.right, b: w.bottom }) < 11) { bad.push("too close to an answer"); break; } } }
    const w = document.querySelector(".echoWord"); if (w.scrollWidth > w.clientWidth + 1) bad.push("the word leaves the slip");
    if (over(box("#kanjiCard"), box("#answers")) || over(box("#kanjiCard"), box("#roundBanner"))) bad.push("it pushes the question away");
    return [...new Set(bad)].join(", ");
  };`;
module.exports = ({ open: openPage, check, sleep, jobs, sizes }) => {
  const open = async (w, h, o = {}) => { const p = await openPage(w, h, { ...o, before: (o.before || "") + kit }); await p.eval("G.echoTold = true"); return p; };
  const more = { "split-wide": [694, 820], "ipad-mini-upright": [744, 1133], "phone-short": [375, 667], "safari-bars-small": [375, 553], "narrowest": [320, 568], "phone-flat-bars": [844, 340] };
  for (const [name, [w, h]] of Object.entries({ ...sizes, ...more })) jobs.push(async () => {
    const p = await open(w, h), bad = []; await p.begin(); await p.eval("showStreak(12)");
    const wide = await p.eval("widest(4)");
    for (const [kind, k] of [["meaning", "枚"], ["reading", "末"], ["kanji", "賀"]]) for (const [a, b] of [["水", "火"], wide.slice(0, 2), wide.slice(2, 4)]) {
      await p.eval(`ask("${k}", "${kind}", "${a}", "${b}")`); await sleep(430);
      const r = await p.eval("echoProblems()"); if (r) bad.push(`${kind} ${a}${b}: ${r}`);
      if (sizes[name] && !(await p.eval("[.27, .73].every((x) => Math.abs(W * x - W / 2) - 40 * FIGHTER_SCALE > (box('#kanjiCard').r - box('#kanjiCard').l) / 2 || box('#kanjiCard').t > GROUND - 15)"))) bad.push(kind + ": the slip covers a fighter");
      if (a === "水" || kind === "kanji") await p.shot(`${name}-echo-${kind}${a === "水" ? "" : "-long"}`);
    }
    for (const right of [true, false]) {
      await p.eval("ask('末', 'reading', '水', '火')"); await p.until("ready()"); await p.click(`.echoBtn:nth-child(${await p.eval(`[...D.echo.children].findIndex((b) => b.option && b.option.right === ${right}) + 1`)})`); await sleep(60);
      if (!(await p.eval(`D.echo.className === 'told ${right ? "good" : "bad"}' && G.scene === 'duel' && inside('#echo') && !over(box('#echo'), box('#answers')) && !over(box('#echo'), box('#waitBtn'))`))) bad.push("the result does not show");
      await p.shot(`${name}-echo-${right ? "good" : "bad"}`);
    }
    await p.eval("ask('末', 'reading', '水', '火'); hold(); showBreak('echo')"); await sleep(450);
    if (!(await p.eval("['#resumeBtn', '#leaveBtn', '#waitTitle', '#waitText'].every(inside) && hits('#resumeBtn') && !shown('.echoText') && !over(box('#waitText'), box('#resumeBtn')) && box('.waitBox').l > box('#waitScreen > svg:not(.under)').l"))) bad.push("the explanation does not fit");
    await p.shot(name + "-echo-told");
    check(`echo ${name} ${w}x${h}`, !bad.length, bad.join("; "));
  });
  jobs.push(async () => {
    const p = await open(1180, 820); await p.begin(); const low = [];
    for (const kind of ["meaning", "kanji"]) { await p.eval(`ask("枚", "${kind}", "水", "火")`); await sleep(430); low.push(...await p.eval("['.echoWord', '.echoText'].map((s) => [s, contrast(s), parseFloat(getComputedStyle(document.querySelector(s)).fontSize)]).filter((x) => x[1] < 4.5 || x[2] < 14)")); }
    for (const right of [true, false]) { await p.eval("ask('末', 'reading', '水', '火'); G.readyAt = 0"); await p.eval(`onEcho(G.echo.options.find((o) => o.right === ${right}))`); low.push(...await p.eval("['.echoWord span:last-child', '.echoBtn.correct', '.echoBtn.wrong'].filter((s) => document.querySelector(s)).map((s) => [s, contrast(s)]).filter((x) => x[1] < 4.5)")); }
    check("echo: contrast and size", !low.length, JSON.stringify(low));
  });
  jobs.push(async () => {       // both hands: no click comes while a second finger is down
    const p = await open(1180, 820); await p.begin(); await p.eval("window.clicks = 0; addEventListener('click', () => clicks++, true)");
    const spots = async () => { await p.eval("ask('枚', 'meaning', '水', '火'); G.enemyHits = 3"); await p.until("ready()"); return p.eval("[`.echoBtn:nth-child(${[...D.echo.children].findIndex((b) => b.option && b.option.right) + 1})`, `.answer:nth-child(${[...D.answers.children].findIndex((b) => b.option.right) + 1})`]"); };
    let [echo, answer] = await spots(); const asked = await p.eval("G.asked"), cut = await p.eval("Echoes.cut");
    await p.touch("touchStart", { 1: echo }); await p.touch("touchStart", { 1: echo, 2: answer }); await p.touch("touchEnd", { 2: answer }); await p.touch("touchEnd", {}); await sleep(80);
    check("two fingers: echo and answer both count, once", await p.eval(`Echoes.cut === ${cut} + 1 && G.asked === ${asked} + 1 && G.scene === 'resolving' && G.right > 0`), await p.eval("[Echoes.cut, G.asked, G.scene, clicks].join()"));
    // one thumb rests on an answer while the other one answers; it lifts at the next question
    await p.until("G.scene === 'duel' && ready()"); [echo, answer] = await spots(); const wrong = await p.eval("`.answer:nth-child(${[...D.answers.children].findIndex((b) => !b.option.right) + 1})`"), before = await p.eval("G.asked");
    await p.touch("touchStart", { 1: wrong }); await p.touch("touchStart", { 1: wrong, 2: answer }); await p.touch("touchEnd", { 2: answer }); await p.until("G.scene === 'resolving'"); await p.until("G.scene === 'duel' && ready()");
    await p.touch("touchEnd", {}); await sleep(120); check("a resting finger does not answer the next question", await p.eval(`G.asked === ${before} + 1 && G.scene === 'duel' && G.missed.size === 0`), await p.eval("[G.asked, G.scene, clicks].join()"));
    await p.eval(`G.asked = ${asked} + 1`); [echo, answer] = await spots();
    await p.touch("touchStart", { 1: answer }); await p.touch("touchEnd", {}); await sleep(120); check("one finger answers as before", await p.eval(`G.asked === ${asked} + 2 && G.scene === 'resolving'`), await p.eval("[G.asked, G.scene, clicks].join()"));
    // with a thumb resting, the other buttons work as well
    await p.until("G.scene === 'duel' && ready()"); await spots(); await p.eval("G.timeLeft = G.timeMax = 60");
    const tap = async (s) => { await p.touch("touchStart", { 1: "#roundBanner", 2: s }); await p.touch("touchEnd", { 2: s }); await sleep(150); return p.eval("G.scene"); };
    await p.touch("touchStart", { 1: "#roundBanner" }); const seen = [];
    seen.push(await tap("#waitBtn")); await p.until("ready()"); seen.push(await tap("#resumeBtn")); await p.until("ready()");
    const muted = await p.eval("Audio0.muted"); await tap("#muteBtn"); seen.push(await p.eval("Audio0.muted") !== muted); await tap("#muteBtn");
    await tap(`.answer:nth-child(${await p.eval("[...D.answers.children].findIndex((b) => b.option.right) + 1")})`); await p.until("ready()");
    seen.push(await tap("#pauseBtn")); await p.until("ready()"); await tap("#lessonBtn"); seen.push(await p.eval("G.scene")); await p.touch("touchEnd", {});
    check("two fingers: pause, continue, mute and the lesson work, once", seen.join() === "waiting,duel,true,lesson,duel" && await p.eval("Audio0.muted") === muted, seen.join());
    await p.until("G.scene === 'duel' && ready()"); await spots(); await p.eval("G.timeLeft = G.timeMax; G.timerActive = true"); const n = await p.eval("Echoes.cut + Echoes.wrong"); await p.key("ArrowRight", "ArrowRight", 39); check("an arrow key answers the echo", await p.eval(`Echoes.cut + Echoes.wrong === ${n} + 1 && G.scene === 'duel'`));
  });
  jobs.push(async () => {
    const p = await open(1180, 820, { calm: true }); await p.begin(); await p.eval("ask('末', 'reading', '水', '火')"); await p.until("ready()"); await p.click(".echoBtn"); await sleep(300);
    check("echo: with reduced motion the result stays to be read", await p.eval("getComputedStyle(D.echo).opacity === '1' && shown('.echoWord')"));
  });
};
