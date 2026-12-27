/* The ? and its page, settings and how it works: layout from the title and from a break, keys, focus, contrast. */
"use strict";
module.exports = ({ open, check, sleep, jobs, sizes }) => {
  const helpers = `
    window.ends = () => document.getAnimations().every((a) => a.playState !== 'running' || a.effect.getTiming().iterations === Infinity);
    window.rect = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
    window.words = (e) => { const r = document.createRange(); r.selectNodeContents(e); return rect(r); };
    window.low = () => document.getElementById('app').getBoundingClientRect().bottom;
    window.seen = (e) => { const b = rect(e); return b.l >= -1 && b.t >= -1 && b.r <= innerWidth + 1 && b.b <= low() + 1; };
    /* the ?: the size of the other diamonds, where the pause stands in a duel, on nothing else */
    window.markProblems = (others) => {
      const bad = [], b = box('#helpBtn'), mute = box('#muteBtn');
      if (!hits('#helpBtn') || !hits('#muteBtn')) bad.push('cannot be reached');
      if (b.r - b.l !== 46 || b.b - b.t !== 46 || b.t !== mute.t || Math.abs(mute.l - b.r - 10) > .6) bad.push('not beside the other diamond');
      D.waitBtn.style.display = 'block'; const wait = box('#waitBtn'); D.waitBtn.style.display = '';
      if (['l', 't', 'r', 'b'].some((k) => Math.abs(wait[k] - b[k]) > .6)) bad.push('not where the pause stands');
      for (const e of document.querySelectorAll(others)) if (e.getClientRects().length && getComputedStyle(e).visibility === 'visible' && e.textContent && (over(b, words(e)) || (e.tagName === 'BUTTON' && over(b, rect(e))))) bad.push('on ' + (e.id || e.className || e.tagName));
      return bad.join('; ');
    };
    window.helpProblems = () => {
      const bad = [], body = byId('helpBody'), page = rect(body), close = '#helpCloseBtn', name = box('#helpScreen h1');
      if (!seen(document.querySelector('#helpScreen h1')) || !seen(body)) bad.push('cut off');
      if (body.clientHeight < 140) bad.push('only ' + body.clientHeight + ' px to read in');
      if (body.scrollWidth > body.clientWidth + 1) bad.push('wider than the page by ' + (body.scrollWidth - body.clientWidth));
      for (const e of body.querySelectorAll('*')) if (words(e).r > page.r + 3) { bad.push((e.className || e.tagName) + ' leaves the page'); break; }
      if (!seen(document.querySelector(close)) || !hits(close) || over(box(close), page) || box(close).b - box(close).t < 44) bad.push('Back cannot be reached');
      if (!hits('#muteBtn') || over(box('#muteBtn'), page) || over(box('#muteBtn'), box(close))) bad.push('♪ cannot be reached');
      if (over(name, page) || over(name, box('#muteBtn'))) bad.push('the name runs into something');
      const all = [...body.querySelectorAll('button')], small = all.find((b) => b.offsetWidth < 43.5 || b.offsetHeight < 44); if (small) bad.push(small.getAttribute('aria-label') + ' is ' + small.offsetWidth + 'x' + small.offsetHeight);
      if (all.some((a, i) => all.slice(i + 1).some((b) => over(rect(a), rect(b))))) bad.push('buttons on each other');
      for (const row of document.querySelectorAll('.volume')) if (new Set([...row.children].map((b) => Math.round(rect(b).b))).size > 1) bad.push('a volume takes two lines');
      for (const b of all) { body.scrollTop += rect(b).t - page.t - body.clientHeight / 2; const r = rect(b), at = document.elementFromPoint((r.l + r.r) / 2, (r.t + r.b) / 2); if (!at || at.closest('button') !== b) { bad.push(b.getAttribute('aria-label') + ' cannot be tapped'); break; } }
      if (['#startBtn', '#bookBtn', '#resumeBtn', '#leaveBtn', '#waitBtn', '#helpBtn', '.answer', '#kanjiChar', '#kanjiCopy'].some(shown)) bad.push('something shows behind the page');
      body.scrollTop = 1e6; const last = body.lastElementChild; if (rect(last).b > page.b - 20) bad.push('the end stays in the fade'); body.scrollTop = 0;
      if (['app', 'helpScreen'].some((id) => byId(id).scrollTop || byId(id).scrollLeft) || scrollY) bad.push('the page has shifted');
      return bad.join('; ');
    };`;
  const more = { ...sizes, "narrowest-split": [320, 744], "ipad-13-upright": [1024, 1366], "phone-short": [375, 667], "split-wide": [694, 820], "ipad-mini-upright": [744, 1133] };
  const bars = { "safari-bars": [390, 844, 664], "safari-bars-small": [375, 667, 553], "safari-bars-flat": [844, 390, 340] };
  for (const [name, [w, h, real]] of Object.entries({ ...more, ...bars })) jobs.push(async () => {
    const p = await open(w, h, { before: helpers }), bad = [];
    const look = async (what, x) => { const r = await p.eval(x); if (r) bad.push(what + ": " + r); };
    const calm = async () => { await sleep(80); await p.until("ends()"); };
    if (real) await p.eval(`document.getElementById('app').style.bottom = '${h - real}px'; window.innerHeight = ${real}; dispatchEvent(new Event('resize')); document.documentElement.style.setProperty('--vh', '${real / 100}px'); ''`);
    await calm(); const title = "markProblems('#titleScreen h1, #titleScreen .copy > *, .road, #titleScreen button')";
    await look("? on the title", title);
    await p.eval("KANJI.forEach((x, i) => { Progress.kanji[x.k] = { level: 4, right: 9, wrong: 1, seen: i, due: today(), miss: '' }; }); Progress.count = 9999; Title.refresh(); Roads.choose('n1'); ''"); await calm();
    await look("? on a full title", title); await p.shot(name + "-title");
    await p.click("#helpBtn"); await calm(); await look("from the title", "helpProblems()"); await p.shot(name + "-help");
    const pages = await p.eval("Math.ceil(byId('helpBody').scrollHeight / (byId('helpBody').clientHeight - 60))");
    for (let i = 1; i < Math.min(pages, 9); i++) { await p.eval(`byId('helpBody').scrollTop = ${i} * (byId('helpBody').clientHeight - 60); ''`); await sleep(60); await p.shot(`${name}-help-${i + 1}`); }
    await p.eval("Audio0.muted = true; Help.showMuted(); ''"); await look("with the line about ♪", "helpProblems()"); await p.eval("Audio0.muted = false; ''");
    await p.click("#helpCloseBtn"); await calm(); if (!(await p.eval("shown('#titleScreen') && hits('#helpBtn') && !Help.open"))) bad.push("Back does not lead to the title");
    await p.eval("startGame(); ''"); await p.until("G.scene === 'intro' && ready()"); await p.eval("Store.set(ECHO_KEY, '1'); D.msgBtn.click(); ''"); await p.until("G.scene === 'duel' && G.timerActive && ready()");
    if (await p.eval("shown('#helpBtn')")) bad.push("? stands in the duel");
    await p.click("#waitBtn"); await sleep(500);
    await look("? in the break", "markProblems('.waitBox > *, #waitScreen button')"); await p.shot(name + "-break");
    await p.click("#helpBtn"); await calm(); await look("from the break", "helpProblems()"); await p.shot(name + "-break-help");
    check(`help ${name} ${w}x${real || h}`, !bad.length, bad.join("\n        "));
  });

  const keys = { Tab: ["Tab", 9], Enter: ["Enter", 13], Escape: ["Escape", 27], " ": ["Space", 32], End: ["End", 35], Home: ["Home", 36], ArrowDown: ["ArrowDown", 40], ArrowUp: ["ArrowUp", 38], ArrowRight: ["ArrowRight", 39], ArrowLeft: ["ArrowLeft", 37], p: ["KeyP", 80] };
  const hand = (p, bad) => ({
    press: async (key, n = 1) => { for (let i = 0; i < n; i++) await p.key(key, ...keys[key]); await sleep(60); },
    want: async (what, x) => { if (!(await p.eval(x))) bad.push(what + ": " + (await p.eval("(document.activeElement.id || document.activeElement.getAttribute('aria-label')) + ' ' + G.scene + ' ' + Help.open"))); },
  });
  jobs.push(async () => {       // from the title with the keyboard alone
    const p = await open(1180, 820, { before: helpers }), bad = [], { press, want } = hand(p, bad);
    await p.eval("byId('bookBtn').focus()"); await press("Tab"); await want("Tab reaches the ? after the book", "document.activeElement.id === 'helpBtn'");
    await press("Enter"); await p.until("shown('#helpScreen') && !shown('#startBtn') && ends()").catch(() => {}); await want("Enter opens the page", "Help.open && shown('#helpScreen') && !shown('#titleScreen') && document.activeElement.id === 'helpBody'");
    await press("ArrowDown"); await p.until("byId('helpBody').scrollTop > 10", 3000).catch(() => bad.push("the arrow keys do not scroll")); await want("and start nothing", "G.scene === 'title'"); await p.eval("byId('helpBody').scrollTop = 0; ''");
    const stops = []; for (let i = 0; i < 7; i++) { await press("Tab"); stops.push(await p.eval("document.activeElement.id || (document.activeElement.closest('[role=radiogroup]') || { getAttribute: () => '-' }).getAttribute('aria-label')")); }
    const round = "Music, volume,Effects, volume,Fuse,helpCloseBtn"; if (!stops.join().includes(round) || stops.some((s) => !/^(Music|Effects|Fuse|helpCloseBtn|muteBtn|helpBody|-)/.test(s))) bad.push("Tab goes " + stops.join());
    await p.eval("document.querySelector('.volume [aria-checked=true]').focus()"); await press("ArrowLeft", 2); await want("arrow keys turn the music down", "Settings.music === Help.LOUDNESS[3] && document.activeElement.getAttribute('aria-label') === '3 of 5'");
    await press("Home"); await want("Home turns it off", "Settings.music === 0"); await press("End"); await press("ArrowRight"); await want("the end of the row", "Settings.music === 1");
    await press("Tab"); await press("ArrowDown"); await want("the effects", "Settings.effects === Help.LOUDNESS[4]");
    await press("Tab"); await press("ArrowRight", 2); await want("the fuse", "Settings.fuse === 'none' && document.activeElement.textContent === 'None'"); await press("ArrowLeft"); await want("and back", "Settings.fuse === 'long'");
    await press(" "); await press("Enter"); await press("p"); await want("Space, Enter and P leave the game alone", "Help.open && G.scene === 'title'");
    await press("Escape"); await p.until("shown('#titleScreen') && !shown('#helpScreen')").catch(() => {}); await want("Escape goes back to the ?", "!Help.open && shown('#titleScreen') && !shown('#helpScreen') && document.activeElement.id === 'helpBtn'");
    await p.eval("location.reload()").catch(() => {}); await sleep(300); await p.until("window.gameReady === true"); await want("kept after a reload", "Settings.music === 1 && Settings.effects === Help.LOUDNESS[4] && Settings.fuse === 'long'");
    await p.click("#helpBtn"); await want("and shown", "[...document.querySelectorAll('#helpBody [aria-checked=true]')].map((b) => b.getAttribute('aria-label')).join() === '5 of 5,4 of 5,Twice as long'");
    check("help with the keyboard, settings kept", !bad.length, bad.join("; "));
  });
  jobs.push(async () => {       // from a break: the question stays covered and its fuse stands still
    const p = await open(1180, 820, { before: helpers }), bad = [], { press, want } = hand(p, bad);
    await p.begin(); await p.until("G.timerActive && ready()"); await press("p"); await want("P holds the duel", "G.scene === 'waiting'"); await sleep(450);
    await p.eval("window.left = G.timeLeft; window.peeks = 0; (function watch() { if (window.left && (G.scene !== 'waiting' || G.timeLeft !== left || ['#kanjiChar', '#kanjiCopy', '.answer .meaning'].some(shown))) peeks++; requestAnimationFrame(watch); })(); ''");
    await p.click("#helpBtn"); await p.until("shown('#helpScreen') && ends()"); await want("the page opens", "Help.open && document.activeElement.id === 'helpBody'");
    for (let i = 0; i < 7; i++) { await press("Tab"); await want("Tab stays on the page", "document.activeElement === document.body || !!document.activeElement.closest('#helpScreen, #muteBtn')"); }
    await p.eval("byId('helpBody').focus()"); await press(" "); await press("Enter"); await press("p");
    await p.click(".topic:last-child"); await want("nothing behind the page is reached", "Help.open && G.scene === 'waiting' && ['#answers', '#resumeBtn', '#leaveBtn'].every((s) => { const b = box(s), e = document.elementFromPoint((b.l + b.r) / 2, (b.t + b.b) / 2); return !e || !e.closest('#quiz, #waitScreen'); })");
    await press("Escape"); await p.until("!shown('#helpScreen')"); await want("Escape goes back to the break, no further", "!Help.open && G.scene === 'waiting' && hits('#resumeBtn') && document.activeElement === D.resumeBtn");
    await sleep(450); await p.click("#helpBtn"); await sleep(700); await p.click("#helpCloseBtn"); await want("so does Back", "!Help.open && G.scene === 'waiting' && document.activeElement === D.resumeBtn");
    await sleep(450); await want("the question never showed, the fuse never moved", "peeks === 0"); await p.eval("window.left = 0; ''");
    await press("Enter"); await want("Enter continues", "G.scene === 'duel'"); await p.until("G.timerActive"); await want("and the ? is gone", "!shown('#helpBtn') && hits('#waitBtn')");
    check("help from a break, with keys and clicks", !bad.length, bad.join("; "));
  });
  jobs.push(async () => {       // where the ? is not
    const p = await open(1180, 820, { before: helpers }), bad = [], { want } = hand(p, bad);
    await p.click("#bookBtn"); await p.until("shown('#bookScreen') && ends()"); await want("the ? stands on the book", "!shown('#helpBtn')"); await p.eval("Book.hide(); startGame(); ''"); await want("on an intro", "!shown('#helpBtn')");
    await p.eval("beginDuel && gameOver(); ''").catch(() => p.eval("gameOver(); ''")); await want("on an end screen", "!shown('#helpBtn')"); await p.eval("toTitle(); ''"); await want("not back on the title", "shown('#helpBtn')");
    const q = await open(1180, 820, { before: "new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((s) => { if (s.tagName === 'SCRIPT' && /^game\\.js/.test(s.getAttribute('src') || '')) s.src = 'missing.js'; }))).observe(document, { childList: true, subtree: true });" });
    if (!(await q.eval("typeof G === 'undefined' && !shown('#helpBtn')"))) bad.push("the ? stands there though the game did not load");
    const r = await open(1180, 820, { calm: true, before: helpers }); await r.click("#helpBtn"); if (!(await r.eval("hits('#helpCloseBtn') && !document.getAnimations().some((a) => a.effect.target.closest('#helpScreen, #titleScreen'))"))) bad.push("reduced motion: the page is not there at once");
    check("the ? only where it belongs; the page without movement", !bad.length, bad.join("; "));
  });
  jobs.push(async () => {
    const p = await open(1180, 820, { before: helpers }); await p.eval("Audio0.muted = true; Help.show(); ''"); await p.until("ends()");
    const low = await p.eval(`(() => {
      const nums = (c) => c.match(/[\\d.]+/g).map(Number), lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; }, page = [241, 230, 205];
      return [...document.querySelectorAll('#helpBody *')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((e) => {
        const tab = e.closest('.tab'), own = nums(getComputedStyle(e).backgroundColor), css = getComputedStyle(e), slab = tab && getComputedStyle(tab, '::before').display !== 'none' ? nums(getComputedStyle(tab, '::before').backgroundColor) : page;
        const back = own.length < 4 || own[3] > .9 ? own : slab, a = lum(nums(css.color).slice(0, 3)), b = lum(back.slice(0, 3)); return [e.className || e.tagName, e.textContent.slice(0, 20), Math.round((Math.max(a, b) + .05) / (Math.min(a, b) + .05) * 10) / 10, parseFloat(css.fontSize)]; }).filter((r) => !(r[2] >= 4.5 && r[3] >= 14)); })()`);
    const mark = await p.eval("(() => { const s = getComputedStyle(byId('helpBtn'), '::before').backgroundColor; return s; })()");
    check("help: contrast and size of the text", !low.length && mark === "rgb(16, 11, 20)", JSON.stringify(low) + mark);
  });
};
