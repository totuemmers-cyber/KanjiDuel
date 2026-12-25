/* Checks in a real browser what test_harness.js cannot see: layout, contrast, real clicks, keys and
   pixels. Needs Chrome or Edge and Node 20 or newer, nothing to install:

     node tools/browser-check.js [folder for screenshots]

   Set CHROME to the browser's path if it is not found. */
"use strict";
const { spawn, spawnSync } = require("child_process");
const fs = require("fs"), os = require("os"), path = require("path"), url = require("url");
if (typeof WebSocket === "undefined") {          // Node 20 has it behind a flag
  const r = spawnSync(process.execPath, ["--experimental-websocket", "--no-warnings", ...process.argv.slice(1)], { stdio: "inherit" });
  process.exit(r.status === null ? 1 : r.status);
}
const shots = process.argv[2] && path.resolve(process.argv[2]);
if (shots) fs.mkdirSync(shots, { recursive: true });
const browserPath = [process.env.CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome", "/usr/bin/chromium"].find((p) => p && fs.existsSync(p));
if (!browserPath) { console.error("No Chrome or Edge found; set CHROME to its path."); process.exit(1); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const results = [];
const check = (name, ok, detail) => results.push([name, !!ok, detail]);

/* Runs in the page. */
const inPage = `
  window.box = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
  window.shown = (s) => { const e = document.querySelector(s); return !!e && getComputedStyle(e).visibility === 'visible' && e.getClientRects().length > 0; };
  window.inside = (s) => { const b = box(s); return b.l >= -1 && b.t >= -1 && b.r <= innerWidth + 1 && b.b <= innerHeight + 1; };
  window.over = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
  window.hits = (s) => { const b = box(s), e = document.elementFromPoint((b.l + b.r) / 2, (b.t + b.b) / 2); return !!e && !!e.closest(s); };
  window.contrast = (s) => {
    const nums = (c) => c.match(/[\\d.]+/g).map(Number);
    const lum = (c) => { const [r, g, b] = c.slice(0, 3).map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
    const e = document.querySelector(s); let bg = null;
    for (let x = e; x && !bg; x = x.parentElement) {
      const cs = getComputedStyle(x), c = nums(cs.backgroundColor);
      if (cs.backgroundImage !== 'none') bg = nums(cs.backgroundImage.match(/rgba?\\([^)]*\\)/g).pop());
      else if (c.length < 4 || c[3] > .9) bg = c;
    }
    if (!bg) return 0;
    const a = lum(nums(getComputedStyle(e).color)), b = lum(bg);
    return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  };`;

async function main() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "kanjiduel-"));
  const chrome = spawn(browserPath, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + profile, "--no-first-run",
    "--mute-audio", "--disable-background-networking", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const socket = new WebSocket(await new Promise((res, rej) => {
    let out = "";
    chrome.stderr.on("data", (d) => { out += d; const m = out.match(/ws:\/\/\S+/); if (m) res(m[0]); });
    setTimeout(() => rej(new Error("the browser did not start")), 15000);
  }));
  await new Promise((r) => (socket.onopen = r));
  let id = 0; const waiting = new Map(), errors = [];
  socket.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id) { const [res, rej] = waiting.get(m.id); waiting.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); }
    else if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  };
  const send = (method, params = {}, sessionId) => new Promise((a, b) => { waiting.set(++id, [a, b]); socket.send(JSON.stringify({ id, method, params, sessionId })); });

  async function open(w, h, { calm, before } = {}) {
    const { browserContextId } = await send("Target.createBrowserContext");
    const { targetId } = await send("Target.createTarget", { url: "about:blank", browserContextId });
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
    const c = (m, p) => send(m, p, sessionId);
    await c("Page.enable"); await c("Runtime.enable");
    await c("Emulation.setFocusEmulationEnabled", { enabled: true });
    await c("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    if (calm) await c("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    await c("Page.addScriptToEvaluateOnNewDocument", { source: inPage + (before || "") });
    await c("Page.navigate", { url: url.pathToFileURL(path.join(__dirname, "..", "index.html")).href });
    const p = {
      eval: async (x) => {
        const r = await c("Runtime.evaluate", { expression: x, returnByValue: true, awaitPromise: true });
        if (r.exceptionDetails) throw new Error(x.slice(0, 80) + ": " + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
        return r.result.value;
      },
      until: async (x, ms = 12000) => { const end = Date.now() + ms; while (!(await p.eval(x))) { if (Date.now() > end) throw new Error("waited too long for " + x); await sleep(40); } },
      click: async (s) => {
        const b = await p.eval(`box(${JSON.stringify(s)})`);
        for (const type of ["mousePressed", "mouseReleased"]) await c("Input.dispatchMouseEvent", { type, x: (b.l + b.r) / 2, y: (b.t + b.b) / 2, button: "left", clickCount: 1 });
      },
      key: async (key, code, vk) => {
        await c("Input.dispatchKeyEvent", { type: "keyDown", key, code, windowsVirtualKeyCode: vk, text: key === "Enter" ? "\r" : key });
        await c("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode: vk });
      },
      shot: async (name) => { if (shots) fs.writeFileSync(path.join(shots, name + ".png"), Buffer.from((await c("Page.captureScreenshot", { format: "png" })).data, "base64")); },
      begin: async () => { await p.click("#startBtn"); await p.until("G.scene==='intro'&&ready()"); await sleep(550); await p.click("#msgBtn"); await p.until("G.scene==='duel'&&ready()"); await sleep(200); },
      answer: async (right) => { await p.until("G.scene==='duel'&&ready()"); const n = await p.eval(`[...D.answers.children].findIndex((b) => (b.kanji === G.current) === ${right}) + 1`); await p.click(`.answer:nth-child(${n})`); },
    };
    await p.until("document.readyState==='complete' && typeof G!=='undefined'").catch(() => {});
    await sleep(200);
    return p;
  }

  const sizes = { "ipad": [1180, 820], "ipad-mini": [1133, 744], "ipad-13": [1366, 1024], "ipad-upright": [820, 1180], "ipad-split-half": [590, 820],
    "ipad-slide-over": [375, 820], "phone": [844, 390], "phone-small": [667, 375], "phone-upright": [390, 844], "laptop": [1536, 730] };

  const jobs = Object.entries(sizes).map(([name, [w, h]]) => async () => {
    const p = await open(w, h), bad = [];
    const want = async (what, x) => { if (!(await p.eval(x))) bad.push(what); };
    await want("title or Begin button cut off", "inside('#titleScreen h1') && inside('#startBtn')");
    await want("mute not reachable on the title", "hits('#muteBtn')");
    await p.shot(name + "-1-title");
    await p.click("#startBtn"); await sleep(600);
    await p.until("document.getAnimations().every((a) => a.playState !== 'running' || a.effect.getTiming().iterations === Infinity)");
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
    await p.shot(name + "-3-duel");
    await p.answer(true); await sleep(520);          // the word is at its largest, the talisman has moved
    await want("hit word cut off or on top of something", "D.flash.classList.contains('show') && inside('#flash') && !['#kanjiCard','#muteBtn','#enemyTag .hpbar','#roundBanner'].some((s) => over(box('#flash'), box(s)))");
    await want("talisman hides the blow", "inside('#kanjiCard') && (box('#kanjiCard').b < GROUND - 75 * FIGHTER_SCALE || box('#kanjiCard').t > GROUND - 15) && !over(box('#kanjiCard'), box('#roundBanner'))");
    await want("reading cut off", "inside('#reading') && !over(box('#reading'), box('#answers'))");
    await p.shot(name + "-3b-hit");
    await p.until("document.getAnimations().every((a) => a.playState !== 'running' || a.effect.target.id !== 'kanjiCard')");     // it has landed
    const tight = await p.eval(`KANJI.filter((t) => {       // the longest readings push the talisman up
      const w = t.w.find((w) => w[0] !== t.k) || t.w[0], e = en("", "example"); fill(e, ja(w[0] + " " + w[1]), en(" " + w[2]));
      fill(D.reading, ...readingNodes(t), en(t.m, "gloss"), e);
      const c = box("#kanjiCard"); return over(c, box("#roundBanner")) || !(c.b < GROUND - 75 * FIGHTER_SCALE || c.t > GROUND - 15);
    }).map((t) => t.k).join("")`);
    if (tight) bad.push("no room for the readings of " + tight);
    await want("Pause cut off or on top of something", "inside('#pauseBtn') && hits('#pauseBtn') && box('#pauseBtn').b - box('#pauseBtn').t >= 44 && !['#kanjiCard','#reading','#answers','#flash','#muteBtn'].some((s) => over(box('#pauseBtn'), box(s)))");
    await want("Pause covers a fighter", "box('#pauseBtn').t > GROUND || [.27, .73].every((x) => Math.abs(W * x - W / 2) - 40 * FIGHTER_SCALE > (box('#pauseBtn').r - box('#pauseBtn').l) / 2)");
    await p.click("#pauseBtn"); await sleep(3300);
    await want("the paused answer is not all there", "G.scene === 'lesson' && inside('#lesson') && inside('#lessonBtn') && !over(box('#lesson'), box('#answers')) && [1,2,3].every((n) => inside(`.answer:nth-child(${n})`))");
    await p.shot(name + "-3c-paused");
    await p.click("#lessonBtn");
    await p.answer(false); await p.until("G.scene==='lesson'"); await sleep(500);
    await want("lesson cut off", "inside('#lesson') && inside('#lessonBtn') && hits('#lessonBtn') && inside('#holdBtn') && hits('#holdBtn') && !over(box('#holdBtn'), box('#lessonBtn'))");
    await want("lesson overlaps the answers", "!over(box('#lesson'), box('#answers'))");
    await p.shot(name + "-4-lesson");
    // the longest end screen: many missed kanji
    await p.eval("KANJI.slice(120, 128).forEach((x) => G.missed.set(x.k, x)); G.playerHp = 0");
    await p.click("#lessonBtn"); await sleep(1800);
    await want("end screen cut off", "G.scene === 'gameover' && inside('#msgBtn') && inside('#msgTitle') && inside('#msgBody')");
    await want("mute not reachable at the end", "hits('#muteBtn')");
    await p.shot(name + "-5-end");
    check(`layout ${name} ${w}x${h}`, !bad.length, bad.join("; "));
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
    const n = await p.eval("[...D.answers.children].findIndex((b) => b.kanji !== G.current) + 1");
    await p.key(String(n), "Digit" + n, 48 + n); await p.until("G.scene==='lesson'&&ready()");
    check("number keys answer", await p.eval("G.playerHp === 100 - G.enemy.dmg"));
    await p.key("Enter", "Enter", 13); await sleep(100);
    check("Enter ends the lesson", await p.eval("G.scene==='duel'"));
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
  jobs.push(async () => {
    const p = await open(1180, 820, { before: "Object.defineProperty(window,'localStorage',{get(){throw new DOMException('denied','SecurityError')}});" });
    await p.begin(); check("plays with blocked storage", await p.eval("G.scene==='duel'"));
  });

  jobs.push(async () => {
    // listen in on everything that reaches the speakers
    const p = await open(1180, 820, { before: `const join = AudioNode.prototype.connect; AudioNode.prototype.connect = function (to, ...a) {
      if (to === this.context.destination && this.context instanceof AudioContext) { if (!window.ear) { window.ear = this.context.createAnalyser(); ear.fftSize = 32768; } join.call(this, ear); } return join.call(this, to, ...a); };
      window.loud = () => { const x = new Float32Array(ear.fftSize); ear.getFloatTimeDomainData(x); return Math.sqrt(x.reduce((t, v) => t + v * v, 0) / x.length); };` });
    const boss = await p.eval("G.lineup[4].id"); await p.begin();
    await p.until("Music.playing()"); check("the song of the run's boss plays", await p.eval(`Music.playing().id === ${JSON.stringify(boss)}`));
    const bad = [];
    for (const id of await p.eval("FOES.filter((f) => f.level === 'n1').map((f) => f.id)")) {
      await p.eval(`Music.start(Audio0.ctx, ${JSON.stringify(id)}); Music.level(4)`);
      await p.until("Music.playing() && Music.instruments(Music.playing().id, 4).every((n) => Music.sounds[n])", 20000);
      if (!(await p.eval(`[0,1,2,3,4].every((l) => Music.instruments(${JSON.stringify(id)}, l).every((n) => Music.sounds[n]))`))) bad.push(id + " lacks an instrument");
      await p.until("Music.playing().level === 4 && loud() > 0.02", 12000).catch(() => bad.push(id + " is silent"));
    }
    check("every song loads its instruments and is heard", !bad.length, bad.join(", "));
    await p.click("#muteBtn"); await sleep(1200); check("mute silences the music", await p.eval("loud() < 0.0005"));
  });

  // a few pages at a time: enough to be quick, few enough to keep the clocks honest
  const queue = jobs.slice();
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (queue.length) { const job = queue.shift(); try { await job(); } catch (e) { check("a check broke off", false, e.message); } }
  }));
  check("no script errors", !errors.length, errors.slice(0, 3).join(" | "));

  const gone = new Promise((r) => chrome.on("exit", r));
  await send("Browser.close").catch(() => {});
  await Promise.race([gone, sleep(4000)]);
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (e) { /* the system clears its temp folder */ }

  const bad = results.filter((r) => !r[1]);
  results.forEach(([name, ok, detail]) => console.log((ok ? "ok    " : "FAIL  ") + name + (ok || !detail ? "" : "\n        " + detail)));
  console.log(bad.length ? `\n*** ${bad.length} FAILED ***` : `\nALL ${results.length} BROWSER CHECKS PASSED`);
  process.exit(bad.length ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
