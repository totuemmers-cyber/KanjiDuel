/* The title screen, the progress book and the end screens: layout with small and large numbers, keys, contrast. */
"use strict";
module.exports = ({ open, check, sleep, jobs, sizes }) => {
  /* the best player there can be: everything known, everything due, but a few missed ones in every level */
  const master = `(() => { const day = today(); KANJI.forEach((x, i) => { Progress.kanji[x.k] = { level: 4, right: 9, wrong: 1, seen: i, due: day, miss: "" }; }); Progress.count = 9999; G.best = 188; LEVEL_IDS.forEach((id) => { for (let i = 0; i < 10; i++) Progress.rank(id, { miss: 10 + i, ms: 754300 + i, at: Date.UTC(2026, 8, 20 + i) }); }); Title.refresh(); })()`;
  const missSome = `(() => { KANJI.forEach((x, i) => { if (i % 9 === 0) { Progress.kanji[x.k].miss = "meaning"; Progress.kanji[x.k].level = 0; } }); Title.refresh(); })()`;
  const helpers = `
    window.ends = () => document.getAnimations().every((a) => a.playState !== 'running' || a.effect.getTiming().iterations === Infinity || a.animationName === 'calls');
    window.rect = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
    window.words = (e) => { const r = document.createRange(); r.selectNodeContents(e); return rect(r); };
    window.low = () => document.getElementById('app').getBoundingClientRect().bottom;
    window.seen = (e) => { const b = rect(e); return b.l >= -1 && b.t >= -1 && b.r <= innerWidth + 1 && b.b <= low() + 1; };
    window.titleProblems = () => {
      const bad = [], name = box('#titleScreen h1'), parts = [...document.querySelectorAll('#titleScreen .copy > *:not(.titleBtns):not(#roads), .road, .roadLine, .titleBtns .btn')].filter((e) => e.getClientRects().length && e.textContent);
      if (!seen(D.title.querySelector('h1'))) bad.push('漢字決闘 is cut off');
      for (const e of parts) { const id = e.id || e.className || e.tagName; if (!seen(e)) bad.push(id + ' is cut off'); if (over(words(e), name)) bad.push(id + ' runs into 漢字決闘'); }
      parts.forEach((a, i) => parts.slice(i + 1).forEach((b) => { if (over(rect(a), rect(b))) bad.push((a.id || a.className || a.tagName) + ' on ' + (b.id || b.className)); }));
      for (const b of document.querySelectorAll('.road')) {
        const r = rect(b), inner = [...b.querySelectorAll('.name,.count')].filter((e) => e.getClientRects().length).map(words), due = b.querySelector('.due');
        if (r.b - r.t < 44 || r.r - r.l < 44) bad.push(b.road + ' is small');
        if (inner.some((w) => w.l < r.l || w.r > r.r + 2 || w.t < r.t - 4 || w.b > r.b)) bad.push(b.road + ': the text leaves the slab');
        if (due && [...document.querySelectorAll('.road .name,.road .count')].some((e) => over(rect(due), words(e)))) bad.push(b.road + ': the seal hides text');
        if (due && !seen(due)) bad.push(b.road + ': the seal is cut off');
      }
      if (!hits('#startBtn') || !hits('#bookBtn') || !hits('#muteBtn')) bad.push('a button cannot be reached');
      if (innerWidth < 680 && innerHeight >= innerWidth && box('#titleScreen .subtitle').t < GROUND - 8) bad.push('the words stand on the fighters');
      return bad.join('; ');
    };
    window.pageProblems = (screen, scroller, buttons) => {
      const bad = [], body = document.querySelector(scroller);
      if (!seen(document.querySelector(screen + ' h1')) || !seen(body)) bad.push('cut off');
      if (body.clientHeight < 90) bad.push('only ' + body.clientHeight + ' px to read in');
      if (body.scrollWidth > body.clientWidth + 1) bad.push('wider than the page by ' + (body.scrollWidth - body.clientWidth));
      const edge = rect(body).r; for (const e of body.querySelectorAll('*:not(.srOnly, .tiles, .tiles *)')) if (words(e).r > edge + 3) { bad.push((e.className || e.tagName) + ' leaves the page'); break; }
      buttons.forEach((s) => { if (!seen(document.querySelector(s)) || !hits(s) || over(box(s), rect(body))) bad.push(s + ' cannot be reached'); });
      buttons.forEach((s, i) => buttons.slice(i + 1).forEach((o) => { if (over(box(s), box(o))) bad.push(s + ' on ' + o); }));
      for (const b of body.querySelectorAll('button')) if (b.getClientRects().length && b.offsetHeight < 43) { bad.push(b.textContent + ' is small'); break; }
      if (!hits('#muteBtn')) bad.push('mute cannot be reached');
      if (over(box(screen + ' h1'), rect(body))) bad.push('the name runs into the text');
      body.scrollTop = 1e6; if (body.scrollHeight > body.clientHeight + 2 && !body.scrollTop) bad.push('does not scroll'); body.scrollTop = 0;
      return bad.join('; ');
    };
    /* the page itself never scrolls, only the text in it */
    window.shifted = () => ['app', 'bookScreen', 'bookCopy', 'sheet'].filter((id) => byId(id).scrollTop || byId(id).scrollLeft).concat(scrollY ? ['page'] : []).join();
    window.tileProblems = () => {
      const bad = shifted() ? ['shifted: ' + shifted()] : [], all = [...document.querySelectorAll('.tile')], page = rect(byId('bookBody'));
      if (all.some((b) => b.offsetWidth < 44 || Math.abs(b.offsetWidth - b.offsetHeight) > 1.5)) bad.push('a square is small or no square');
      if (all.some((b) => rect(b).r > page.r - 2 || words(b.firstChild).l < rect(b).l || words(b.firstChild).r > rect(b).r)) bad.push('a square or its kanji is cut off');
      byId('bookBody').scrollTop = all[0].offsetTop - byId('bookBody').offsetTop - 40; if (!hits('.tile') || new Set(all.slice(0, 40).map((b) => b.offsetLeft)).size < 3) bad.push('the squares do not stand in rows');
      if ([...document.querySelectorAll('.tab')].some((a, i, t) => t.slice(i + 1).some((b) => over(rect(a), rect(b))))) bad.push('tabs on each other');
      return bad.join('; ');
    };
    /* the cards of the longest kanji in every state */
    window.cardProblems = (roomy) => {
      const bad = new Set(), long = (x) => x.m.length * 1.5 + x.w.flat().join('').length + x.kun.join('').length + x.on.join('').length, of = (list) => [...list].sort((a, b) => long(b) - long(a)).slice(0, 25);
      for (const state of ['', 'missed']) { Shelf.choose('n1', state); for (const x of of(Shelf.all)) { if (!Shelf.card) Shelf.openCard(0); Shelf.fillCard(Shelf.all.indexOf(x));
        const card = rect(document.querySelector('.sheetCard')), body = byId('sheetBody'), say = (t) => bad.add(t + ' (' + x.k + ')');
        if (bad.size > 5) break;
        if (card.l < 0 || card.t < 0 || card.r > innerWidth || card.b > low() + 1) say('the card is cut off');
        if (over(card, box('#muteBtn')) || !hits('#muteBtn')) say('the card lies under ♪ ' + [card.t, box('#muteBtn').b].map(Math.round));
        if (body.scrollWidth > body.clientWidth + 1 || [...body.querySelectorAll('*')].some((e) => words(e).r > card.r - 6)) say('text leaves the card');
        if (body.clientHeight < 90 || (roomy && body.scrollHeight > body.clientHeight + 1)) say('the card has to be scrolled');
        if ([...body.querySelectorAll('.word,.kana,.one')].some((e) => new Set([...e.getClientRects()].map((r) => Math.round(r.top))).size > 1)) say('a word is torn');
        const b = ['#sheetPrevBtn', '#sheetCloseBtn', '#sheetNextBtn']; if (b.some((s) => !hits(s) || rect(document.querySelector(s)).b - rect(document.querySelector(s)).t < 43 || rect(document.querySelector(s)).r > card.r - 6) || over(box(b[0]), box(b[1])) || over(box(b[1]), box(b[2])) || over(rect(body), box(b[1]))) say('the buttons'); } }
      Shelf.closeCard(); Shelf.choose('n1', ''); for (const key of ['ArrowDown', 'ArrowDown', 'End', 'ArrowUp', 'Home']) document.activeElement.classList.contains('tile') ? document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })) : Shelf.stop(0, true);
      if (shifted()) bad.add('shifted: ' + shifted());
      Shelf.openCard(1); return [...bad].join('; ');
    };`;
  const more = { ...sizes, "narrowest-split": [320, 744], "ipad-13-upright": [1024, 1366], "phone-short": [375, 667], "split-wide": [694, 820], "ipad-mini-upright": [744, 1133] };
  /* iPhone Safari with its bars: the page is lower than 100vh says; game.js puts the real height into --vh */
  const bars = { "safari-bars": [390, 844, 664], "safari-bars-small": [375, 667, 553], "safari-bars-flat": [844, 390, 340] };
  for (const [name, [w, h, real]] of Object.entries({ ...more, ...bars })) jobs.push(async () => {
    const p = await open(w, h, { before: helpers }), bad = [];
    const look = async (what, x) => { const r = await p.eval(x); if (r) bad.push(what + ": " + r); };
    const calm = async () => { await sleep(80); await p.until("ends()"); };
    if (real) await p.eval(`document.getElementById('app').style.bottom = '${h - real}px'; window.innerHeight = ${real}; dispatchEvent(new Event('resize')); document.documentElement.style.setProperty('--vh', '${real / 100}px'); ''`);
    await look("new", "titleProblems()"); await p.shot(name + "-title-new");
    await p.eval(master); await p.eval("Roads.choose('n1')"); await calm();
    await look("full", "titleProblems()"); await p.shot(name + "-title-full");
    for (const id of ["n5", "n4", "n3", "n2"]) { await p.eval(`Roads.choose('${id}')`); await calm(); await look(id, "titleProblems()"); }
    const book = "pageProblems('#bookScreen', '#bookBody', ['#bookCloseBtn'])";
    await p.click("#bookBtn"); await calm(); await look("empty book", book);
    await p.click("#bookCloseBtn"); await calm(); await p.eval(missSome); await p.click("#bookBtn"); await calm();
    await look("full book", book); await p.shot(name + "-book");
    // the collection: the numbers lead there, the largest level, the longest cards
    await p.eval("Book.ways.n1.click(); ''"); await sleep(60); await look("collection", book); await look("collection", "tileProblems()"); await p.shot(name + "-kanji");
    await p.eval("Shelf.tiles[1].click(); ''"); await calm(); await p.shot(name + "-kanji-card"); await look("card", `cardProblems(${Math.min(w, real || h) >= 580})`);
    await p.eval("Shelf.closeCard(); Shelf.choose('n5', 'learning'); ''"); await look("a state without kanji", book); await p.eval("Shelf.leave()");
    await p.eval("Book.togglePanel(true); Book.tell('1684 kanji added, 1055 updated.'); document.querySelector('.more').click(); Book.over.querySelector('.btn').click(); byId('bookBody').scrollTop = 1e6; ''"); await sleep(60); await p.shot(name + "-book-end");
    await look("book with everything open", book);
    await p.eval("Book.hide()"); await calm();
    for (const n of [0, 8, 20]) for (const end of ["gameOver", "victory"]) {
      await p.eval(`startGame(); KANJI.slice(700, ${700 + n}).forEach((x) => G.missed.set(x.k, x)); G.asked = 38; G.right = 19; G.time = 754.36; Echoes.of = 5; Echoes.cut = 4; G.before = { met: 2700, known: 2700 }; ${end}(); ''`); await calm();
      await look(`${end} with ${n}`, "pageProblems('#msgScreen', '#msgBody', ['#msgBtn', '#homeBtn'])");
      if (n) await p.shot(`${name}-${end === "victory" ? "victory" : "defeat"}-${n}`);
    }
    // the name, story and button of all enemies
    const cramped = await p.eval(`(async () => { const mine = G.lineup, bad = [], still = document.createElement('style'); still.textContent = '*{transition:none!important;animation:none!important}'; document.head.append(still);
      for (const f of FOES) { G.lineup = [{ ...mine[0], ...f, hits: 3, dmg: 15, timer: 9 }, ...mine.slice(1)]; beginEnemy(0); await new Promise(requestAnimationFrame);
        const parts = ['#msgTitle', '#msgStamp', '#msgSub', '#msgBody', '#msgBtn'];
        if (!parts.every((s) => seen(document.querySelector(s))) || parts.some((a, i) => parts.slice(i + 1).some((b) => over(box(a), box(b))))) bad.push(f.name); }
      still.remove(); return bad.join(' '); })()`);
    if (cramped) bad.push("intro: " + cramped);
    await p.shot(name + "-intro");
    check(`title, book, ends ${name} ${w}x${real || h}`, !bad.length, bad.join("\n        "));
  });

  jobs.push(async () => {       // a script that does not arrive
    const p = await open(1180, 820, { before: "new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((s) => { if (s.tagName === 'SCRIPT' && /^game\\.js/.test(s.getAttribute('src') || '')) s.src = 'missing.js'; }))).observe(document, { childList: true, subtree: true });" });
    check("a missing script is told, the dead buttons are gone", await p.eval("typeof G === 'undefined' && document.getElementById('loadNote').textContent.includes('did not load') && inside('#loadNote') && !shown('#startBtn') && !shown('#bookBtn') && document.getElementById('startBtn').disabled"));
    const q = await open(1180, 820); check("the title is ready once everything has loaded", await q.eval("window.gameReady === true && !D.startBtn.disabled && !byId('bookBtn').disabled && /BEGIN/.test(D.startBtn.textContent) && !shown('#loadNote')"));
  });
  jobs.push(async () => {       // the whole way with the keyboard, then the text field
    const p = await open(1180, 820), at = () => p.eval("document.activeElement.road || document.activeElement.id"), bad = [];
    const want = async (what, x) => { if (!(await p.eval(x))) bad.push(what); };
    await p.key("Tab", "Tab", 9); if ((await at()) !== "muteBtn") bad.push("first Tab: " + (await at()));
    await p.key("Tab", "Tab", 9); if ((await at()) !== "n5") bad.push("Tab does not reach the chosen road: " + (await at()));
    await p.key("ArrowLeft", "ArrowLeft", 37); await p.key("ArrowRight", "ArrowRight", 39); await p.key("ArrowRight", "ArrowRight", 39); if ((await at()) !== "n4") bad.push("arrows: " + (await at()));
    await p.key(" ", "Space", 32); await want("Space on the chosen road starts", "G.scene === 'title' && Roads.current === 'n4'");
    await p.key("Tab", "Tab", 9); if ((await at()) !== "startBtn") bad.push("one tab stop for all roads: " + (await at()));
    await p.key("Tab", "Tab", 9); await p.key("Enter", "Enter", 13); await p.until("shown('#bookScreen') && !shown('#titleScreen') && !shown('#startBtn')").catch(() => {});
    await want("the book does not open with Enter", "Book.open && shown('#bookScreen') && !shown('#titleScreen') && !shown('#startBtn') && document.activeElement.id === 'bookBody'");
    await p.click("#bookBody .msgBtns .btn:last-child"); await p.click("#bookBody textarea");
    await p.key("a", "KeyA", 65); await p.key("Enter", "Enter", 13); await p.key(" ", "Space", 32); await p.key("p", "KeyP", 80);
    await want("typing in the field", "document.querySelector('#bookBody textarea').value === 'a\\n p' && G.scene === 'title'");
    await want("text cannot be selected", "['#bookBody textarea', '#bookBody'].every((s) => getComputedStyle(document.querySelector(s)).userSelect === 'text') && getComputedStyle(byId('bookBody')).touchAction === 'pan-y'");
    await p.eval("document.querySelector('#bookBody textarea').value = JSON.stringify({ v: 2, count: 3, kanji: { [KANJI[0].k]: { level: 0, right: 0, wrong: 1, seen: 3, due: 1, miss: 'meaning' } } }); ''");
    await p.click("#bookBody .restore .btn:last-child"); await want("restore", "Progress.met() === 1 && byId('bookBody').textContent.includes('1 kanji added')");
    await p.eval("byId('bookBody').scrollTop = 1e6; ''"); await sleep(60); await p.click("#bookBody > :last-child .btn"); await sleep(60); await want("the reset asks first", "Progress.met() === 1 && document.activeElement.textContent === 'Keep it' && inside('.sure .danger') && hits('.sure .danger')");
    await p.click(".sure .danger"); await want("the reset", "Progress.met() === 0 && byId('bookBody').textContent.includes('Everything is erased') && Roads.current === 'n5'");
    await p.key("Escape", "Escape", 27); await p.until("shown('#titleScreen') && !shown('#bookScreen')").catch(() => {}); await want("Escape", "!Book.open && shown('#titleScreen') && !shown('#bookScreen') && document.activeElement.id === 'bookBtn'");
    await p.click(".road:nth-child(1)"); await sleep(50); await want("a click on the chosen road does not start", "G.scene === 'intro' && G.road === 'n5'");
    check("title and book with keys and clicks", !bad.length, bad.join("; "));
  });
  jobs.push(async () => {       // the collection with real keys and a real focus
    const p = await open(1180, 820, { before: helpers }), bad = [], want = async (what, x) => { if (!(await p.eval(x))) bad.push(what + ": " + (await p.eval("document.activeElement.id + document.activeElement.className + Shelf.at"))); };
    const press = async (key, n = 1) => { const [code, vk] = { Tab: ["Tab", 9], Enter: ["Enter", 13], Escape: ["Escape", 27], End: ["End", 35], Home: ["Home", 36], ArrowDown: ["ArrowDown", 40], ArrowUp: ["ArrowUp", 38], ArrowRight: ["ArrowRight", 39], ArrowLeft: ["ArrowLeft", 37] }[key]; for (let i = 0; i < n; i++) await p.key(key, code, vk); await sleep(60); };
    await p.eval(master); await p.eval("byId('bookBtn').focus()"); await press("Enter"); await p.until("shown('#bookScreen') && !shown('#startBtn')"); await press("Tab"); await want("Tab reaches the first level", "document.activeElement === Book.ways.n5"); await press("Tab", 4); await want("and from there the others", "document.activeElement === Book.ways.n1");
    await press("Enter"); await want("Enter opens the collection", "Shelf.open && Shelf.level === 'n1' && document.activeElement.id === 'bookBody' && Shelf.tiles.length === Shelf.PAGE");
    await press("Tab", 12); await want("one tab stop after the tabs", "document.activeElement === Shelf.tiles[0]");
    const wide = await p.eval("Shelf.tiles.findIndex((b) => b.offsetTop > Shelf.tiles[0].offsetTop)");
    await press("ArrowDown", 2); await press("ArrowRight"); await press("ArrowUp"); await want("the arrow keys go along rows and columns", `document.activeElement === Shelf.tiles[${wide} + 1]`);
    await press("ArrowDown", 14); await want("the square in focus is seen", `document.activeElement === Shelf.tiles[${wide * 15} + 1] && hits(':focus') && rect(document.activeElement).b < box('#bookBody').b - 20`);
    await press("End"); await want("End reaches the last of all", "document.activeElement === Shelf.tiles[Shelf.all.length - 1] && Shelf.tiles.length === Shelf.all.length && hits(':focus')");
    await press("Enter"); await sleep(300); await want("Enter opens the card", "Shelf.card && shown('.sheetCard') && document.activeElement.id === 'sheetCloseBtn'");
    for (let i = 0; i < 6; i++) { await press("Tab"); await want("Tab stays on the card", "!document.activeElement.closest('#bookCopy, #titleScreen, #quiz')"); }
    await press("ArrowRight"); await want("after the last comes the first", "byId('sheetCount').textContent.includes(' 1 of ') && byId('sheetKanji').textContent === Shelf.all[0].k");
    await press("Escape"); await want("Escape closes the card alone", "!shown('.sheetCard') && Shelf.open && document.activeElement === Shelf.tiles[0] && hits(':focus')");
    await press("Escape"); await want("then the collection", "!Shelf.open && Book.open && document.activeElement === Book.ways.n1"); await press("Escape"); await p.until("shown('#titleScreen') && !shown('#bookScreen')").catch(() => {}); await want("then the book", "!Book.open && document.activeElement.id === 'bookBtn'");
    await p.click("#bookBtn"); await p.until("shown('#bookScreen')"); await sleep(500); await p.click(".counts tbody:nth-of-type(2) td .way"); await sleep(60); await want("a click on a number", "Shelf.open && Shelf.level === 'n4' && Shelf.state === 'known'");
    await p.click(".tile:nth-child(3)"); await sleep(300); await p.click("#sheetNextBtn"); await want("a click on Next", "byId('sheetKanji').textContent === Shelf.all[3].k"); await p.click("#bookCloseBtn"); await want("a click beside the card closes it, no more", "!Shelf.card && Shelf.open");
    await p.eval("byId('bookBody').scrollTop = 1e6; ''"); await p.until("Shelf.tiles.length > Shelf.PAGE", 3000).catch(() => bad.push("scrolling does not bring the next squares"));
    check("the collection with keys and clicks", !bad.length, bad.join("; "));
  });
  jobs.push(async () => {
    const p = await open(1180, 820, { calm: true }); await p.click("#bookBtn"); await sleep(100); await p.eval("Shelf.show('n5'); Shelf.openCard(3)");
    check("reduced motion: the card of a kanji is there at once", await p.eval("!document.querySelector('.sheetCard').getAnimations().length && hits('#sheetCloseBtn')"));
  });
  jobs.push(async () => {       // 1758 squares must not make anyone wait
    const p = await open(1180, 820); await p.eval(master); await p.eval(missSome); await p.click("#bookBtn"); await sleep(700);
    // open, filter, all again, every square at once, back
    const ms = await p.eval(`(() => { const time = (step) => { const t = performance.now(); step(); byId('bookBody').offsetHeight; return Math.round(performance.now() - t); }, runs = [0, 1, 2].map(() => [time(() => Shelf.show('n1')), time(() => Shelf.choose('n1', 'known')), time(() => Shelf.choose('n1', '')), time(() => Shelf.add(1757)), time(() => Shelf.leave())]);
      return runs[0].map((_, i) => Math.min(...runs.map((r) => r[i]))); })()`);
    check("the collection of N1 opens at once", ms.slice(0, 3).every((t) => t < 100) && ms[3] < 500, ms.join());
  });
  jobs.push(async () => {       // saving really writes a file; the clipboard has the text or shows it
    const p = await open(1180, 820); await p.eval(master); await p.eval(missSome); await p.click("#bookBtn"); await sleep(700);
    const saved = await p.eval(`(async () => { let file, name; URL.createObjectURL = (b) => { file = b; return 'blob:x'; }; HTMLAnchorElement.prototype.click = function () { name = this.download; }; await Book.save(); return name + ' ' + ((await file.text()) === Progress.text()); })()`);
    check("Save to file hands over the progress", saved === "kanji-duel-progress.json true", saved);
    const copied = await p.eval(`(async () => { Object.defineProperty(navigator, 'clipboard', { value: undefined }); await Book.copy(); const f = document.querySelector('#bookBody textarea'); return /^Cop/.test(Book.note.textContent) && (!f || f.value.length === f.selectionEnd); })()`);
    check("Copy has a way without the clipboard", copied);
  });
  jobs.push(async () => {
    const p = await open(1180, 820), low = [];
    // text on a slab: its colour is that of the ::before; faded text counts as faded
    const measure = (list) => p.eval(`(() => {
      const nums = (c) => c.match(/[\\d.]+/g).map(Number), lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
      return ${JSON.stringify(list)}.map(([s, on]) => { const e = document.querySelector(s); if (!e) return [s, 'missing'];
        const css = getComputedStyle(e), slab = e.closest('.road,.tab'), back = nums(/^(met|known)$/.test(on) ? getComputedStyle(slab.querySelector('.fill .' + on)).backgroundColor : on || (slab ? getComputedStyle(slab, '::before').backgroundColor : css.backgroundColor)).slice(0, 3);
        const text = nums(css.color).map((v, i) => i < 3 ? v * css.opacity + back[i] * (1 - css.opacity) : 0).slice(0, 3), a = lum(text), b = lum(back);
        return [s, Math.round((Math.max(a, b) + .05) / (Math.min(a, b) + .05) * 10) / 10, parseFloat(css.fontSize)]; }).filter((r) => !(r[1] >= 4.5 && r[2] >= 14)); })()`);
    const night = "rgb(18,12,18)", sun = "rgb(179,36,43)", paper = "rgb(241,230,205)";
    low.push(...await measure([["#titleScreen .copy > p", sun], ["#titleScreen .copy > p b", sun], [".chosen .name"], [".chosen .count"], [".road:not(.chosen) .name"], [".road:not(.chosen) .count"], [".roadLine", night], ["#bookBtn", night]]));
    await p.eval(master); await p.eval(missSome); await p.eval("Roads.choose('n3')"); await sleep(400);
    low.push(...await measure([[".below .name"], [".below .count"], ...[".chosen", ".below", ".road:last-of-type"].flatMap((s) => ["met", "known"].flatMap((on) => [[s + " .name", on], [s + " .count", on]])), [".road .due", sun], [".roadLine .one", night], ["#titleStats", night]]));
    await p.eval("KANJI.slice(0, 15).forEach((x) => (Progress.kanji[x.k].day = today(), Progress.kanji[x.k].miss = '')); Title.refresh(); ''"); low.push(...await measure([[".road .due.done", "rgb(28,106,74)"]]));
    await p.click("#bookBtn"); await sleep(700); await p.eval("Book.togglePanel(true); Book.tell('No.', true); Book.over.querySelector('.btn').click(); ''");
    low.push(...await measure([[".goal", paper], [".goal b", paper], [".counts th", paper], [".counts thead th:last-child", paper], [".counts .none", paper], [".tab[aria-pressed=true]"], [".tab[aria-pressed=false]"], [".scores thead th", paper], [".scores .date", paper], [".missedReading .one", paper], [".missedMeaning", paper], [".missedWord", paper], [".missedWord .kana", paper], [".note", paper], ["#bookBody .btn", paper], [".sure p", paper], [".sure .danger", "rgb(125,20,24)"], ["#bookBody textarea"], [".counts th .way"], [".counts td .way > span", paper], [".wayLine", paper]]));
    await p.eval("Shelf.show('n1'); Shelf.tiles[0].click(); ''"); await sleep(300);
    low.push(...await measure([[".tile.of-known span", "rgb(255,250,240)"], [".shelfLine", paper], ["#sheetCount", "rgb(239,228,204)"], ["#sheetReadings .one", "rgb(239,228,204)"], ["#sheetReadings .oku", "rgb(239,228,204)"], ["#sheetWords .kana", "rgb(239,228,204)"], [".sheetName", "rgb(239,228,204)"], [".fact", "rgb(239,228,204)"], ["#sheetPrevBtn", "rgb(247,240,225)"]]));
    await p.eval("Shelf.closeCard(); delete Progress.kanji[Shelf.all[1].k]; Shelf.choose('n1', 'new'); ''"); low.push(...await measure([[".tile.of-new span", paper]])); await p.eval("Shelf.leave()");
    await p.eval("Book.hide(); startGame(); KANJI.slice(120, 128).forEach((x) => G.missed.set(x.k, x)); gameOver(); ''"); await sleep(700);
    low.push(...await measure([[".stat b", "rgb(223,220,211)"], [".stat .of", "rgb(223,220,211)"], [".end .missedReading .one", "rgb(223,220,211)"], [".end .oku", "rgb(223,220,211)"], ["#homeBtn", "rgb(223,220,211)"]]));
    await p.eval("startGame(); G.asked = 20; G.right = 19; G.time = 60; victory(); ''"); await sleep(700);
    low.push(...await measure([[".scoreLine", "rgb(245,232,200)"], [".scores .mine td"], [".scores .mine .date"], [".scores tr:not(.mine) .date", "rgb(245,232,200)"]]));
    check("title, book and end screens: contrast and size of the text", !low.length, JSON.stringify(low));
    const sizes = await p.eval("[parseFloat(getComputedStyle(document.querySelector('.stat b')).fontSize), parseFloat(getComputedStyle(document.querySelector('.missedReading .one')).fontSize)].join()");
    check("labels and readings of the end screen are large enough on an iPad", sizes === "15,16", sizes);
  });
  /* the goal of the day: something left, and done */
  for (const [w, h] of [[1180, 820], [744, 1133], [844, 390], [390, 844], [320, 568]]) jobs.push(async () => {
    const p = await open(w, h), bad = []; await p.eval(helpers); await p.eval(master); await p.eval("Roads.choose('n1'); ''");
    for (const [name, done, seal] of [["to-go", 6, "9"], ["done", 15, "済"]]) {
      await p.eval(`KANJI.slice(0, ${done}).forEach((x) => (Progress.kanji[x.k].day = today())); Title.refresh(); ''`); await sleep(300); await p.shot("day-" + name + "-" + w);
      const got = await p.eval("document.querySelector('.road .due').textContent"), title = await p.eval("titleProblems()"); if (got !== seal) bad.push("the seal says " + got); if (title) bad.push(name + ": " + title);
      await p.click("#bookBtn"); await sleep(700); await p.shot("day-" + name + "-book-" + w); const book = await p.eval("pageProblems('#bookScreen', '#bookBody', ['#bookCloseBtn'])"); if (book) bad.push(name + ", book: " + book);
      if (!(await p.eval("document.querySelector('.goal').textContent")).startsWith(done < 15 ? "Today: 6 of 15 kanji." : "Today's kanji are done.")) bad.push("the book does not say it"); await p.eval("Book.hide(); ''"); await sleep(500);
    }
    check(`the goal of the day fits ${w}x${h}`, !bad.length, bad.join("; "));
  });
};
