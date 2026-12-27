/* Layout, contrast, taps and keys of a duel, from the title to the end screen. */
"use strict";
/* Runs in the page: puts up a question of the wanted kind, and finds contents that do not fit. */
const kit = `
  window.quest = (x, kind) => ({ x, kind, word: kind === "reading" ? readingWord(x) : null });
  window.ask = (k, kind) => { const real = Picker.next; Picker.next = () => quest(kanjiOf.get(k), kind); startRound(); Picker.next = real; };
  window.KINDS = ["meaning", "reading", "kanji"];
  window.within = (e, f, by = 0) => { const a = e.getBoundingClientRect(), b = f.getBoundingClientRect(); return a.left >= b.left + by && a.right <= b.right - by && a.top >= b.top + by && a.bottom <= b.bottom - by; };
  window.longest = (n, of) => KANJI.filter((x) => of(x)).sort((a, b) => of(b).length - of(a).length).slice(0, n);
  window.still = () => { const s = document.createElement("style"); s.textContent = "*{transition:none!important;animation:none!important}"; document.head.append(s); return s; };
  // every kanji, every kind: the text stands inside the paper and clear of the seal
  window.slipsTooFull = () => { const calm = still(), was = G.question, bad = [], paper = D.kanjiChar.parentNode;
    for (const kind of KINDS) for (const x of KANJI) { const q = quest(x, kind); if (kind === "reading" && !q.word) continue; fillSlip(q);
      const parts = [...D.kanjiChar.children]; if (!parts.every((e) => within(e, paper, kind === "meaning" ? 0 : 3)) || (kind !== "meaning" && over(D.ask.getBoundingClientRect(), parts[0].getBoundingClientRect()))) bad.push(kind + " " + x.k); }
    fillSlip(was); calm.remove(); return bad.slice(0, 12).join(", "); };
  // the longest answers of each kind, side by side
  window.answersTooFull = () => { const calm = still(), bad = [];
    for (const [kind, list] of [["meaning", longest(24, (x) => x.m)], ["reading", longest(24, (x) => (readingWord(x) || ["", ""])[1])], ["kanji", longest(3, (x) => x.m)]])
      for (let i = 0; i < list.length; i += 3) { const three = list.slice(i, i + 3), real = buildAnswers;
        buildAnswers = () => three.map((x) => ({ x, text: kind === "reading" ? readingWord(x)[1] : kind === "kanji" ? x.k : x.m, lang: kind === "meaning" ? "en" : "ja", right: x === three[0], word: readingWord(x) }));
        ask(three[0].k, kind); buildAnswers = real;
        if (![...D.answers.children].every((b) => within(b.children[1], b) && within(b, document.documentElement)) || over(box("#answers"), box("#kanjiCard"))) bad.push(kind + " " + three.map((x) => x.k).join("")); }
    calm.remove(); return bad.join(", "); };
`;
module.exports = ({ open: openPage, check, sleep, jobs, sizes }) => {
  const open = (w, h, o = {}) => openPage(w, h, { ...o, before: (o.before || "") + kit });
  jobs.push(...Object.entries(sizes).map(([name, [w, h]]) => async () => {
    const p = await open(w, h), bad = [];
    const want = async (what, x) => { if (!(await p.eval(x))) bad.push(what); };
    await want("title or Begin button cut off", "inside('#titleScreen h1') && inside('#startBtn')");
    await want("mute not reachable on the title", "hits('#muteBtn')");
    await p.shot(name + "-1-title");
    await p.click("#startBtn"); await sleep(600);
    await p.until("document.getAnimations().every((a) => a.playState !== 'running' || a.effect.getTiming().iterations === Infinity || a.animationName === 'calls')");
    await want("intro cut off", "inside('#msgTitle') && inside('#msgBtn')");
    await want("mute not reachable on the intro", "hits('#muteBtn')");
    await p.shot(name + "-2-intro");
    // name, epithet, story and button of every enemy, not only of the one drawn for this run
    const cramped = await p.eval(`(async () => { const mine = G.lineup, bad = [], calm = document.createElement('style'); calm.textContent = '*{transition:none!important;animation:none!important}'; document.head.append(calm);
      for (const f of FOES) { G.lineup = [{ ...mine[0], ...f, hits: 3, dmg: 15, timer: 9 }, ...mine.slice(1)]; beginEnemy(0); await new Promise(requestAnimationFrame);
        const t = box('#msgBody'), b = box('#msgBtn'), l = box('#enemyLabel');
        if (!['#msgTitle', '#msgSub', '#msgBody', '#msgStamp', '#msgBtn', '#enemyLabel'].every(inside) || over(t, b) || over(box('#msgSub'), b) || over(box('#msgSub'), t) || over(l, box('#roundBanner'))) bad.push(f.id); }
      G.lineup = mine; beginEnemy(0); await new Promise(requestAnimationFrame); calm.remove(); return bad.join(' '); })()`);
    if (cramped) bad.push("intro or name does not fit: " + cramped);
    await p.until("ready()");
    await p.click("#msgBtn"); await sleep(700);
    await want("duel does not start", "G.scene === 'duel'");
    await want("card or answers cut off", "inside('#kanjiCard') && [1,2,3].every((n) => inside(`.answer:nth-child(${n})`) && hits(`.answer:nth-child(${n})`))");
    await want("mute covers an answer", "hits('#muteBtn') && ![1,2,3].some((n) => over(box('#muteBtn'), box(`.answer:nth-child(${n})`)))");
    await want("card covers a fighter", "[.27, .73].every((x) => Math.abs(W * x - W / 2) - 40 * FIGHTER_SCALE > (box('#kanjiCard').r - box('#kanjiCard').l) / 2 || box('#kanjiCard').t > GROUND - 15)");
    await want("the pause diamond is hidden, small or on top of something", "hits('#waitBtn') && box('#waitBtn').r - box('#waitBtn').l >= 44 && !['#muteBtn','#kanjiCard','#answers','#enemyTag .hpbar','#roundBanner','#streak'].some((s) => over(box('#waitBtn'), box(s)))");
    await p.shot(name + "-3-duel");
    const full = await p.eval("slipsTooFull()"); if (full) bad.push("too much for the slip: " + full);
    const wide = await p.eval("answersTooFull()"); if (wide) bad.push("too much for the buttons: " + wide);
    // the two other questions, before and after the answer
    for (const [kind, k] of [["reading", "末"], ["reading", "召"], ["kanji", "枚"], ["kanji", "賀"]]) {
      const pic = `${name}-6-${kind}-${kind === "reading" ? (k === "末" ? "a" : "b") : k === "枚" ? "a" : "b"}`;
      await p.eval(`G.enemyHits = 3; ask("${k}", "${kind}")`); await sleep(450);
      await want(kind + ": card or answers cut off, or a fighter covered", "inside('#kanjiCard') && inside('#answers') && !over(box('#kanjiCard'), box('#answers')) && [.27, .73].every((x) => Math.abs(W * x - W / 2) - 40 * FIGHTER_SCALE > (box('#kanjiCard').r - box('#kanjiCard').l) / 2 || box('#kanjiCard').t > GROUND - 15)");
      await p.shot(pic);
      await p.answer(true); await sleep(900);
      await want(kind + ": the answer is not all there", "inside('#reading') && inside('#kanjiCard') && !['#kanjiCard','#reading','#answers','#muteBtn'].some((s) => over(box('#pauseBtn'), box(s))) && !over(box('#kanjiCard'), box('#roundBanner')) && !over(box('#reading'), box('#kanjiCard'))");
      await p.shot(pic + "-hit");
      if (pic.endsWith("a")) {
        await p.eval(`G.playerHp = 100; ask("${k}", "${kind}")`); await p.answer(false); await p.until("G.scene==='lesson'"); await sleep(450);
        await want(kind + ": lesson cut off", "inside('#lesson') && hits('#lessonBtn') && !over(box('#lesson'), box('#answers'))");
        await p.shot(pic + "-lesson");
      }
    }
    // the break
    await p.eval("ask('末', 'reading')"); await p.until("ready()"); await p.click("#waitBtn"); await sleep(450);
    await want("the break is cut off", "G.scene === 'waiting' && ['#resumeBtn', '#leaveBtn', '.waitTitle'].every(inside) && hits('#resumeBtn') && hits('#leaveBtn') && hits('#muteBtn')");
    await want("the break shows the question", "!shown('#kanjiChar') && !shown('#kanjiCopy') && ![1,2,3].some((n) => shown(`.answer:nth-child(${n}) .meaning`)) && !shown('#waitBtn')");
    await want("the text of the break leaves its stroke", "box('.waitBox').l > box('#waitScreen > svg:not(.under)').l && box('.waitBox').r < box('#waitScreen > svg:not(.under)').r");
    await p.shot(name + "-7-break");
    const left = await p.eval("G.timeLeft"); await p.click("#resumeBtn"); await sleep(100);
    await want("the question does not come back", `G.scene === 'duel' && G.timerActive && G.timeLeft <= ${left} && G.timeLeft > ${left} - 1 && shown('#kanjiChar') && shown('.answer .meaning')`);
    await p.eval("G.playerHp = 100; G.enemyHits = 3; ask('六', 'meaning')");
    await p.answer(true); await sleep(520);          // the word is at its largest, the talisman has moved
    await want("hit word cut off or on top of something", "D.flash.classList.contains('show') && inside('#flash') && !['#kanjiCard','#muteBtn','#enemyTag .hpbar','#roundBanner'].some((s) => over(box('#flash'), box(s)))");
    await want("talisman hides the blow", "inside('#kanjiCard') && (box('#kanjiCard').b < GROUND - 75 * FIGHTER_SCALE || box('#kanjiCard').t > GROUND - 15) && !over(box('#kanjiCard'), box('#roundBanner'))");
    await want("reading cut off", "inside('#reading') && !over(box('#reading'), box('#answers'))");
    await p.shot(name + "-3b-hit");
    await p.until("document.getAnimations().every((a) => a.playState !== 'running' || a.effect.target.id !== 'kanjiCard')");     // it has landed
    await p.eval("G.reviewLeft = G.reviewMax = 60");      // the next check takes its time
    const tight = await p.eval(`(() => { const was = G.question, calm = still(), out = [];       // the longest strips push the talisman up
      for (const kind of KINDS) { D.quiz.setAttribute("data-kind", kind); for (const t of KANJI) {
        G.question = quest(t, kind); if (kind === "reading" && !G.question.word) continue;
        fill(D.reading, ...stripNodes(t)); D.reading.classList.toggle("long", D.reading.textContent.length > 56);
        const c = box("#kanjiCard"); if (over(c, box("#roundBanner")) || over(c, box("#reading")) || !(c.b < GROUND - 75 * FIGHTER_SCALE || c.t > GROUND - 15)) out.push(kind + " " + t.k);
      } }
      G.question = was; D.quiz.setAttribute("data-kind", was.kind); fill(D.reading, ...stripNodes(was.x)); calm.remove(); return out.slice(0, 12).join(", "); })()`);
    if (tight) bad.push("no room for the strip of " + tight);
    await sleep(700);
    await want("Pause cut off or on top of something", "inside('#pauseBtn') && hits('#pauseBtn') && box('#pauseBtn').b - box('#pauseBtn').t >= 44 && !['#kanjiCard','#reading','#answers','#flash','#muteBtn'].some((s) => over(box('#pauseBtn'), box(s)))");
    await want("Pause covers a fighter", "box('#pauseBtn').t > GROUND || [.27, .73].every((x) => Math.abs(W * x - W / 2) - 40 * FIGHTER_SCALE > (box('#pauseBtn').r - box('#pauseBtn').l) / 2)");
    await p.click("#pauseBtn"); await sleep(3300);
    await want("the paused answer is not all there", "G.scene === 'lesson' && inside('#lesson') && inside('#lessonBtn') && !over(box('#lesson'), box('#answers')) && [1,2,3].every((n) => inside(`.answer:nth-child(${n})`))");
    await p.shot(name + "-3c-paused");
    await p.click("#lessonBtn");
    await p.answer(false); await p.until("G.scene==='lesson'"); await sleep(500);
    await want("lesson cut off", "inside('#lesson') && inside('#lessonBtn') && hits('#lessonBtn') && inside('#holdBtn') && hits('#holdBtn') && !over(box('#holdBtn'), box('#lessonBtn'))");
    await want("lesson overlaps the answers", "!over(box('#lesson'), box('#answers'))");
    const long = await p.eval(`(() => { const was = G.question, calm = still(), out = [], size = (x) => x.m + x.w.flat().join("") + x.kun.join("") + x.on.join("");
      const words = (x) => x.m.split(/[ /]/).sort((a, b) => b.length - a.length)[0];
      for (const kind of KINDS) for (const x of new Set([...longest(60, size), ...longest(30, words), ...longest(30, (y) => (readingWord(y) || [""]).join(""))])) {
        G.question = quest(x, kind); if (kind === "reading" && !G.question.word) continue;
        G.reviewLeft = 5; showLesson(x, { x, text: x.m, lang: "en", right: false, word: readingWord(x) || x.w[0] });
        if (["#lessonMeaning", "#lessonReadings", "#lessonWords", "#lessonPicked"].some((s) => { const e = document.querySelector(s); return e.scrollWidth > e.clientWidth + 1 || over(box(s), box("#muteBtn")) || over(box(s), box(".lessonBtns")); }) || !inside("#lesson") || over(box("#lesson"), box("#answers")) || over(box("#lesson"), box("#roundBanner"))) out.push(kind + " " + x.k);
      }
      G.question = was; showLesson(was.x, null); calm.remove(); return out.slice(0, 12).join(", "); })()`);
    if (long) bad.push("no room for the lesson of " + long);
    await p.shot(name + "-4-lesson");
    // the longest end screen: many missed kanji
    await p.eval("KANJI.slice(120, 128).forEach((x) => G.missed.set(x.k, x)); G.missedWords.set(KANJI[121].k, readingWord(KANJI[121])); G.playerHp = 0"); await p.until("ready()");
    await p.click("#lessonBtn"); await sleep(1800);
    await want("end screen cut off", "G.scene === 'gameover' && inside('#msgBtn') && inside('#msgTitle') && inside('#msgBody')");
    await want("mute not reachable at the end", "hits('#muteBtn')");
    await p.shot(name + "-5-end");
    check(`layout ${name} ${w}x${h}`, !bad.length, bad.join("; "));
  }));

  /* Lessons of all kanji, where the page is narrow or low: no word torn in two, the buttons on the card, bars and answers free */
  for (const [w, h] of [[694, 820], [744, 1133], [820, 1180], [375, 553], [320, 568], [320, 454]]) jobs.push(async () => {
    const p = await open(w, h); await p.begin();
    const bad = await p.eval(`(() => { still(); const out = []; ask("枚", "meaning"); G.timerActive = false;
      KANJI.forEach((x, i) => { const kind = readingWord(x) ? "reading" : "meaning", y = KANJI[(i * 7 + 13) % KANJI.length]; G.question = quest(x, kind);
        showLesson(x, { x: y, text: y.m, lang: "en", right: false, word: readingWord(y) || y.w[0] });
        const l = box("#lesson"), say = (what) => out.push(x.k + " " + what);
        if ([...document.querySelectorAll("#lesson .word, #lesson .kana")].some((e) => e.getClientRects().length > 1)) say("torn");
        if (!inside("#lesson") || (innerHeight > 500 && over(l, box("#playerTag .hpbar"))) || over(l, box("#answers"))) say("card");
        if (["#holdBtn", "#lessonBtn"].some((b) => !within(document.querySelector(b), D.lessonBtn.closest("#lesson"), 8)) || (shown("#muteBtn") && ["#lessonMeaning", "#lessonReadings", "#lessonWords"].some((t) => over(box(t), box("#muteBtn"))))) say("buttons"); });
      return out.length ? out.length + ": " + out.slice(0, 8).join(", ") : ""; })()`);
    check(`the lesson is easy to read ${w}x${h}`, !bad, bad);
  });
  /* how much of each enemy the slip covers, on average over a breath, which starts anywhere; upright the slip hangs above the heads */
  for (const [w, h, most] of [[694, 768, 5], [744, 1133, 2], [820, 1180, 2], [1024, 768, 15]]) jobs.push(async () => {
    const p = await open(w, h); await p.begin();
    const bad = await p.eval(`(() => { still(); step = () => {}; const cv = document.createElement("canvas"), slips = {}, out = []; cv.width = W; cv.height = H; const c = cv.getContext("2d", { willReadFrequently: true });
      for (const [kind, k] of [["meaning", "枚"], ["reading", "末"], ["kanji", "枚"]]) { ask(k, kind); slips[kind] = box("#kanjiCard"); if (over(slips[kind], box("#roundBanner")) || over(slips[kind], box("#answers"))) out.push(kind + " slip on bars or answers"); }
      for (const f of FOES) { let all = 0; const under = {};
        for (const clock of [1, 4]) { const e = new Fighter("R"); e.foe = f; e.palette = f.palette; e.scale = FIGHTER_SCALE * (f.size || 1); e.clock = clock; e.trigger("idle"); c.clearRect(0, 0, W, H); e.draw(c, W * RIGHT, GROUND);
          const d = c.getImageData(0, 0, W, H).data;
          for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) if (d[(y * W + x) * 4 + 3] > 200) { all++; for (const kind in slips) { const s = slips[kind]; if (x > s.l && x < s.r && y > s.t && y < s.b) under[kind] = (under[kind] || 0) + 1; } } }
        for (const kind in under) if (under[kind] / all * 100 > ${most}) out.push(f.id + " " + kind + " " + Math.round(under[kind] / all * 100) + "%"); }
      return out.slice(0, 10).join(", "); })()`);
    check(`the slip leaves the enemies free ${w}x${h}`, !bad, bad);
  });
  jobs.push(async () => {       // the picture that fades out when the place changes must not hold the fighters
    const p = await open(1180, 820); await p.begin();
    const seen = await p.eval(`(() => { const t = performance.now() / 1000 + 100; G.enemyIndex = 3; World.back(ctx, t); World.back(ctx, t + 5);
      ctx.fillStyle = "#ff00ff"; ctx.fillRect(0, 0, W, H); G.enemyIndex = 0; World.back(ctx, t + 5.1);
      const d = ctx.getImageData(W / 2 * DPR, H / 2 * DPR, 1, 1).data; return [...d].slice(0, 3).join(); })()`);
    check("Try again shows only one enemy while the place changes", seen !== "255,0,255", seen);
  });
  jobs.push(async () => {
    const p = await open(1180, 820); await p.begin();
    await p.answer(true); await sleep(300);
    const read = await p.eval("({ c: contrast('#reading'), size: parseFloat(getComputedStyle(D.reading).fontSize), t: D.reading.textContent })");
    check("the reading is easy to read", read.c >= 7 && read.size >= 16 && read.t, JSON.stringify(read));
    await p.shot("reading");
    await p.answer(false); await p.until("G.scene==='lesson'");
    const low = await p.eval("['#lessonMeaning','#lessonReadings','#lessonWords','#lessonPicked','.answer.correct','.answer.wrong'].map((s) => [s, contrast(s)]).filter((x) => x[1] < 4.5)");
    check("the lesson has enough contrast", !low.length, JSON.stringify(low));
  });
  jobs.push(async () => {       // a second tap on the same spot must not answer, where the button lies over an answer
    const p = await open(844, 390); await p.click("#startBtn"); await sleep(600);
    const spot = await p.eval("box('#msgBtn')");
    await p.click("#msgBtn"); await sleep(120);
    await p.eval(`document.elementFromPoint(${(spot.l + spot.r) / 2}, ${(spot.t + spot.b) / 2}).click()`); await sleep(50);
    check("a double tap on Face him does not answer", await p.eval("G.scene==='duel' && !G.answered"));
  });
  jobs.push(async () => {
    const p = await open(1180, 820); await p.begin(); await p.answer(true); await sleep(300); await p.until("G.scene==='duel'&&ready()");
    await p.key(" ", "Space", 32); await p.key("Enter", "Enter", 13); await sleep(150);
    check("Space and Enter do not restart a duel", await p.eval("G.scene==='duel' && G.run===1 && G.enemyHits===2"));
    const n = await p.eval("[...D.answers.children].findIndex((b) => !b.option.right) + 1");
    await p.key(String(n), "Digit" + n, 48 + n); await p.until("G.scene==='lesson'&&ready()");
    check("number keys answer", await p.eval("G.playerHp === 100 - G.enemy.dmg"));
    await p.key("Enter", "Enter", 13); await sleep(100);
    check("Enter ends the lesson", await p.eval("G.scene==='duel'"));
  });
  jobs.push(async () => {       // what only real key events and a real focus show
    const p = await open(1180, 820); await p.click("#startBtn"); await p.until("G.scene==='intro'&&ready()");
    await p.click("#muteBtn"); await p.key(" ", "Space", 32); await sleep(100);
    check("Space after a click on ♪ goes on instead of pressing it again", await p.eval("Audio0.muted && G.scene === 'duel'"));
    await p.until("ready()"); await p.click("#waitBtn"); await sleep(450);
    check("the break has the focus on Continue", await p.eval("document.activeElement === D.resumeBtn"));
    await p.eval("document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))"); await sleep(50); check("Escape continues", await p.eval("G.scene === 'duel' && G.timerActive"));
    await p.key("p", "KeyP", 80); await sleep(450); check("P holds a question", await p.eval("G.scene === 'waiting' && !shown('#kanjiChar')"));
    await p.key("Enter", "Enter", 13); await sleep(50); check("Enter on Continue goes on, and answers nothing", await p.eval("G.scene === 'duel' && !G.answered"));
    await p.eval("Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange'));");
    check("a hidden page holds the question", await p.eval("G.scene === 'waiting'"));
    await p.eval("delete document.hidden"); await sleep(450); await p.click("#leaveBtn"); await sleep(700);
    check("Leave shows the title, with the focus on Begin", await p.eval("G.scene === 'title' && hits('#startBtn') && document.activeElement === D.startBtn && !shown('#quiz') && !shown('#waitScreen')"));
  });
  jobs.push(async () => {
    const p = await open(1180, 820); await p.until("ready()"); await p.hold("Enter", "Enter", 13, 40, 1500);
    check("a held Enter key opens one screen, not three", await p.eval("G.scene === 'intro'"), await p.eval("G.scene"));
    await p.click("#msgBtn"); await p.until("G.scene==='duel'&&ready()");
    for (const kind of ["meaning", "reading", "kanji"]) {
      await p.eval(`G.enemyHits = 3; ask("末", "${kind}")`); await sleep(450);
      const low = await p.eval("['.slipA .ask .seal', '.slipA .row', '.answer'].map((s) => [s, contrast(s)]).filter((x) => x[1] < 4.5)"), small = await p.eval("[...document.querySelectorAll('.slipA .ask, .slipA .hintReading, .answer')].filter((e) => parseFloat(getComputedStyle(e).fontSize) < 14).length");
      check(kind + ": contrast and size on the iPad", !low.length && !small, JSON.stringify([low, small]));
      const same = await p.eval("document.querySelector('.slipA .paper').textContent === document.querySelector('.slipB .paper').textContent && document.querySelector('.slipA .paper').getBoundingClientRect().width === document.querySelector('.slipB .paper').getBoundingClientRect().width");
      check(kind + ": both halves of the slip are the same", same);
      await p.answer(true); await sleep(700); const at = await p.eval("G.current.k + G.asked");
      await p.click(".answer.correct"); await sleep(100); check(kind + ": a tap on the green answer goes on", await p.eval("G.scene === 'duel'"), at);
    }
  });
  jobs.push(async () => {       // the flash must whiten the fighter and leave the sky beside it alone
    const p = await open(1180, 820); await p.begin();
    const r = await p.eval(`(() => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 600; const real = DPR; DPR = 1;
      const c = cv.getContext('2d'), f = new Fighter('R'); f.foe = FOES.find((x) => x.id === 'oni'); f.palette = f.foe.palette; f.scale = 1.5;
      // beside the fighter, well clear of the bobbing club, inside the box that used to turn white
      const at = (x, y) => [...c.getImageData(x, y, 1, 1).data].slice(0, 3).join();
      const draw = (flash) => { c.fillStyle = '#204060'; c.fillRect(0, 0, 600, 600); f.trigger('idle'); f.flash = flash; f.draw(c, 300, 500); return { sky: [at(180, 470), at(425, 480), at(425, 240)].join(' '), body: at(300, 380) }; };
      const out = { plain: draw(0), flash: draw(1) }; DPR = real; return out; })()`);
    check("the hit flash keeps to the fighter", r.plain.sky === r.flash.sky && r.plain.body !== r.flash.body, JSON.stringify(r));
    await p.answer(true); await sleep(300); await p.shot("hit");
    await p.eval("G.enemyHits = 1"); await p.until("G.scene==='duel'&&ready()"); await p.answer(true); await p.until("enemy.state==='defeat' && enemy.t > 1"); await p.shot("enemy-beaten");
  });
  jobs.push(async () => {
    const p = await open(1180, 820, { calm: true }); await p.begin();
    const y = await p.eval("petals[0].y"); await sleep(200);
    check("reduced motion is respected", await p.eval(`calm() && petals[0].y === ${y} && getComputedStyle(D.quiz).transitionDuration.startsWith('0s')`));
  });
  for (const [w, h] of [[820, 1180], [744, 1133], [1024, 1366], [694, 820]]) jobs.push(async () => {       // upright, with an answer of two lines
    const p = await open(w, h), bad = []; await p.begin();
    for (const [k, kind] of [["六", "meaning"], ["末", "reading"], ["枚", "kanji"]]) {
      await p.eval(`G.enemyHits = 3; ask("${k}", "${kind}"); D.answers.children[1].querySelector(".meaning").textContent = "elephant / phenomenon"; ''`); await p.answer(true);
      await p.until("(document.getAnimations().find((a) => a.effect.target === D.flash) || {}).currentTime > 240");      // the word is at its largest
      const on = await p.eval("[...['#kanjiCard','#muteBtn','#enemyTag .hpbar','#roundBanner'].filter((s) => over(box('#flash'), box(s))), ...(inside('#flash') ? [] : ['the edge'])].join()"); if (on) bad.push(kind + " on " + on); await p.shot(`upright-${w}-${kind}`);
    }
    check(`the hit word leaves the slip free ${w}x${h}`, !bad.length, bad.join("; "));
  });
  for (const [w, h] of [[1180, 820], [390, 844], [844, 390], [820, 1180]]) jobs.push(async () => {       // the slip jumps out of the way instead of flying
    const p = await open(w, h, { calm: true }), bad = []; await p.begin();
    for (const [k, kind] of [["六", "meaning"], ["末", "reading"], ["枚", "kanji"]]) {
      await p.eval(`G.enemyHits = 3; ask("${k}", "${kind}")`); await p.answer(true); await sleep(400);
      if (!(await p.eval("inside('#kanjiCard') && hits('#pauseBtn') && !['#kanjiCard','#reading','#answers'].some((s) => over(box('#pauseBtn'), box(s)))"))) bad.push(kind);
    }
    check(`reduced motion: Pause leaves the kanji free ${w}x${h}`, !bad.length, bad.join());
  });
  jobs.push(async () => {       // without a fuse the slip keeps its rim; still screens are drawn more seldom
    const p = await open(1180, 820); await p.eval("window.drawn = 0; { const back = World.back; World.back = (...a) => { drawn++; return back(...a); }; } window.rate = async () => { drawn = 0; await new Promise((r) => setTimeout(r, 1000)); return drawn; }");
    await sleep(1200); const title = await p.eval("rate()"); await p.eval("Settings.set('fuse', 'none')"); await p.begin(); const duel = await p.eval("rate()");
    check("still screens are drawn about 30 times a second at most", title >= 15 && title <= 34 && duel >= title, title + " on the title, " + duel + " in a duel");
    check("without a fuse only the rim is left", await p.eval("G.timeLeft === G.timeMax && !shown('#timerArc') && !shown('#timerSpark') && shown('#timerTrack')")); await p.shot("no-fuse");
    for (const [w, h] of [[390, 844], [320, 568], [844, 390]]) { const q = await open(w, h); await q.eval("Store.failed.add('x'); startGame(); KANJI.slice(700, 708).forEach((x) => G.missed.set(x.k, x)); G.ranked = false; G.asked = 38; G.right = 19; victory(); ''"); await sleep(700);
      check(`the warning at the end of a run fits ${w}x${h}`, await q.eval("(() => { const b = document.querySelector('#msgBody'), w = b.querySelector('.warning'); return w.scrollWidth <= w.clientWidth + 1 && b.scrollWidth <= b.clientWidth + 1 && inside('#msgBody .warning') && contrast('#msgBody .warning') >= 0 && inside('#msgBtn') && hits('#msgBtn'); })()")); await q.shot("warning-" + w); }
  });
  jobs.push(async () => {
    const p = await open(1180, 820, { before: "Object.defineProperty(window,'localStorage',{get(){throw new DOMException('denied','SecurityError')}});" });
    await p.begin(); check("plays with blocked storage", await p.eval("G.scene==='duel'"));
  });
};
