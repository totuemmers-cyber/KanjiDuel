/* Checks in a real browser what test_harness.js cannot see: layout, contrast, real clicks, keys and
   pixels. Needs Chrome or Edge and Node 20 or newer, nothing to install:

     node tools/browser-check.js [folder for screenshots] [--only=duel] [--part=1/2]

   The checks themselves are in tools/checks/: duel, echo, help, title, sound, offline. Each run has a browser of its own, so
   several can go side by side; --part takes every second (third ...) check, for the long ones.
   Set CHROME to the browser's path if it is not found. */
"use strict";
const { spawn, spawnSync } = require("child_process");
const fs = require("fs"), os = require("os"), path = require("path"), url = require("url"), { AsyncLocalStorage } = require("async_hooks");
if (typeof WebSocket === "undefined") {          // Node 20 has it behind a flag
  const r = spawnSync(process.execPath, ["--experimental-websocket", "--no-warnings", ...process.argv.slice(1)], { stdio: "inherit" });
  process.exit(r.status === null ? 1 : r.status);
}
/* A misspelt name or a part that does not exist would run nothing, and nothing has no failures: it is refused. */
const flags = process.argv.slice(2).filter((a) => a.startsWith("--")), flag = (name) => (flags.find((a) => a.startsWith(name + "=")) || "").slice(name.length + 1);
const known = fs.readdirSync(path.join(__dirname, "checks")).map((f) => f.replace(/\.js$/, "")), only = flag("--only");
const [part, parts] = (flag("--part") || "1/1").split("/").map(Number);
const wrong = flags.find((a) => !/^--(only|part)=/.test(a)) ? `Unknown option ${flags.find((a) => !/^--(only|part)=/.test(a))}: there are --only= and --part=.`
  : only && !known.includes(only) || flags.some((a) => a === "--only=") ? `No checks called "${only}": there are ${known.join(", ")}.`
  : !(Number.isInteger(part) && Number.isInteger(parts) && part >= 1 && part <= parts) ? `--part=${flag("--part")} is no part: write it like --part=1/2.` : "";
if (wrong) { console.error(wrong); process.exit(1); }
const folder = process.argv.slice(2).find((a) => !a.startsWith("--")), shots = folder && path.resolve(folder);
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

  /* The pages of a job are closed when it ends: each one left open goes on drawing and slows down all that follow. */
  const opened = new AsyncLocalStorage();
  const run = (job) => opened.run([], async () => {
    try { await job(); } catch (e) { check("a check broke off", false, e.message); }
    for (const p of opened.getStore()) await p.close().catch(() => {});        // the job may have closed it already
  });

  /* address: another one than the file itself; beside: a page whose storage the new one shares, like a second tab */
  async function open(w, h, { calm, before, address = url.pathToFileURL(path.join(__dirname, "..", "index.html")).href, beside } = {}) {
    const browserContextId = beside ? beside.context : (await send("Target.createBrowserContext")).browserContextId;
    const { targetId } = await send("Target.createTarget", { url: "about:blank", browserContextId });
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
    const c = (m, p) => send(m, p, sessionId);
    await c("Page.enable"); await c("Runtime.enable");
    await c("Emulation.setFocusEmulationEnabled", { enabled: true });
    await c("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    if (calm) await c("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    await c("Page.addScriptToEvaluateOnNewDocument", { source: inPage + (before || "") });
    const p = {
      context: browserContextId,
      go: async (to) => { await c("Page.navigate", { url: to }); await p.until("document.readyState==='complete' && typeof G!=='undefined'").catch(() => {}); await sleep(200); },
      close: () => send("Target.disposeBrowserContext", { browserContextId }),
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
      /* fingers: { number: selector }: with touchStart all that are down now, with touchEnd those that lift; {} lifts them all */
      touch: async (type, fingers) => {
        const points = []; for (const [id, s] of Object.entries(fingers)) { const b = await p.eval(`box(${JSON.stringify(s)})`); points.push({ id: Number(id), x: (b.l + b.r) / 2, y: (b.t + b.b) / 2 }); }
        await c("Input.dispatchTouchEvent", { type, touchPoints: points });
      },
      key: async (key, code, vk) => {
        await c("Input.dispatchKeyEvent", { type: "keyDown", key, code, windowsVirtualKeyCode: vk, text: key === "Enter" ? "\r" : key.length > 1 ? undefined : key });
        await c("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode: vk });
      },
      hold: async (key, code, vk, every, ms) => {      // a key kept down repeats
        const down = { key, code, windowsVirtualKeyCode: vk, text: key === "Enter" ? "\r" : key };
        await c("Input.dispatchKeyEvent", { type: "keyDown", ...down });
        for (let t = 0; t < ms; t += every) { await sleep(every); await c("Input.dispatchKeyEvent", { type: "keyDown", autoRepeat: true, ...down }); }
        await c("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode: vk });
      },
      shot: async (name) => { if (shots) fs.writeFileSync(path.join(shots, name + ".png"), Buffer.from((await c("Page.captureScreenshot", { format: "png" })).data, "base64")); },
      begin: async () => { await p.click("#startBtn"); await p.until("G.scene==='intro'&&ready()"); await sleep(550); await p.click("#msgBtn"); await p.until("G.scene==='duel'&&ready()"); await sleep(200); },
      answer: async (right) => { await p.until("G.scene==='duel'&&ready()"); const n = await p.eval(`[...D.answers.children].findIndex((b) => b.option.right === ${right}) + 1`); await p.click(`.answer:nth-child(${n})`); },
    };
    if (!beside && opened.getStore()) opened.getStore().push(p);
    await p.go(address);
    return p;
  }

  const sizes = { "ipad": [1180, 820], "ipad-mini": [1133, 744], "ipad-13": [1366, 1024], "ipad-upright": [820, 1180], "ipad-split-half": [590, 820],
    "ipad-slide-over": [375, 820], "phone": [844, 390], "phone-small": [667, 375], "phone-upright": [390, 844], "laptop": [1536, 730] };

  const jobs = [];
  for (const f of known) if (!only || f === only) require(path.join(__dirname, "checks", f + ".js"))({ open, check, sleep, jobs, sizes });

  // a few pages at a time: enough to be quick, few enough to keep the clocks honest
  const queue = jobs.filter((_, i) => i % parts === part - 1);
  check("there is something to check", queue.length, `${jobs.length} checks, none of them in part ${part} of ${parts}`);
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (queue.length) await run(queue.shift());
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
