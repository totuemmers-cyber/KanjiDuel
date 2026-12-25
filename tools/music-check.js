/* Reads, measures and draws the songs in music/songs. Needs Chrome or Edge and Node 20 or newer:

     node tools/music-check.js <song|all> [level 0-4|all] [options]
        --notes         only read the score: tempo, notes, clashes; no browser, takes a moment
        --out <folder>  a picture of each level: piano roll, loudness, spectrum
        --wav           also the sound itself, into the same folder
        --passes <n>    how many repeats of the loop (1)                                          */
"use strict";
const { spawn, spawnSync } = require("child_process");
const fs = require("fs"), os = require("os"), path = require("path"), url = require("url");
if (typeof WebSocket === "undefined") { const r = spawnSync(process.execPath, ["--experimental-websocket", "--no-warnings", ...process.argv.slice(1)], { stdio: "inherit" }); process.exit(r.status === null ? 1 : r.status); }
const args = process.argv.slice(2), opt = (n) => { const i = args.indexOf(n); return i < 0 ? null : args.splice(i, 2)[1]; }, flag = (n) => { const i = args.indexOf(n); if (i >= 0) args.splice(i, 1); return i >= 0; };
const out = opt("--out"), passes = Number(opt("--passes") || 1), wav = flag("--wav"), notesOnly = flag("--notes");
const root = path.join(__dirname, ".."), songDir = path.join(root, "music/songs");
const files = fs.readdirSync(songDir).filter((f) => f.endsWith(".js"));
const which = args[0] && args[0] !== "all" ? [args[0]] : files.map((f) => f.slice(0, -3));
let levels = args[1] && args[1] !== "all" ? [Number(args[1])] : [0, 1, 2, 3, 4];
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const { Music, SONGS } = new Function("window", "document", `${read("music/engine.js")}\n${which.map((w) => read(`music/songs/${w}.js`)).join("\n")}\nreturn { Music, SONGS };`)({}, {});
if (which.length === 1 && SONGS[which[0]].levels) levels = levels.slice(0, SONGS[which[0]].levels);      // the title theme has only one
const NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"], name = (m) => NAMES[m % 12] + (Math.floor(m / 12) - 1);
const HELD = new Set(["kototrem", "flute", "shinobue", "ocarina", "violin", "strings", "stringtrem", "cello", "bass", "horn", "trombone", "sho", "oboe", "bassoon", "clarinet", "trumpet", "kokyu", "glass", "organ", "recorder", "harmonica", "bowvibes", "viola", "tuba", "mutetrumpet"]);
/* lowest and highest note that still sounds natural */
const RANGE = { koto: [43, 86], kototrem: [48, 83], shamisen: [47, 82], flute: [59, 91], shinobue: [72, 103], ocarina: [66, 87], harp: [40, 96], pizz: [35, 86], violin: [55, 88], strings: [53, 86], stringtrem: [53, 82], stringspic: [55, 86], cello: [35, 69], cellospic: [35, 63], bass: [28, 48], horn: [41, 76], trombone: [38, 68], brass: [33, 67],
  marimba: [38, 98], vibes: [50, 91], glock: [74, 110], sho: [45, 90], oboe: [58, 90], bassoon: [40, 74], clarinet: [48, 89], trumpet: [52, 86], tubular: [57, 79], kalimba: [56, 84], kokyu: [68, 90], glass: [73, 88], timpani: [40, 57],
  harpsi: [33, 91], piano: [29, 100], psaltery: [66, 94], organ: [33, 88], recorder: [58, 85], harmonica: [46, 88], xylo: [64, 108], balafon: [57, 92], handchime: [56, 94], bowvibes: [54, 91], viola: [46, 83], tuba: [31, 56], mutetrumpet: [55, 85] };

for (const w of which) {
  console.log(`\n${w}: ${SONGS[w].title}   instruments ${new Set([0, 1, 2, 3, 4].flatMap((l) => Music.instruments(w, l))).size}, ${(([...new Set([0, 1, 2, 3, 4].flatMap((l) => Music.instruments(w, l)))].reduce((t, i) => t + fs.statSync(path.join(root, "music/bank", i + ".js")).size, 0)) / 1e6).toFixed(1)} MB`);
  for (const l of levels) for (let p = 0; p < (notesOnly ? 4 : 1); p++) {
    const s = Music.compose(w, l, p), sec = s.beats * 60 / s.bpm, tuned = s.events.filter((e) => e.m !== undefined).map((e) => ({ ...e, m: e.m + e.part.tune, end: e.beat + (HELD.has(e.part.inst) ? e.len : Math.min(e.len, 1)) }));
    const clash = new Map(), odd = new Set(); let sounding = 0;
    for (const e of tuned) { const r = RANGE[e.part.inst]; if (r && (e.m < r[0] || e.m > r[1])) odd.add(`${e.part.inst} ${name(e.m)}`); }
    for (let i = 0; i < tuned.length; i++) for (let j = i + 1; j < tuned.length && tuned[j].beat < tuned[i].end; j++) {
      const a = tuned[i], b = tuned[j], d = Math.abs(a.m - b.m), both = Math.min(a.end, b.end) - b.beat;
      if ((d % 12 === 1 || d % 12 === 11) && d < 30 && (both >= 0.75 || (a.beat === b.beat && both >= 0.25))) { const k = `${a.part.inst} ${name(a.m)} / ${b.part.inst} ${name(b.m)}`; clash.set(k, [...(clash.get(k) || []), `bar ${Math.floor(b.beat / s.meter)}.${+(b.beat % s.meter).toFixed(2)}`]); }
    }
    for (const e of s.events) { const t = e.beat, n = s.events.filter((x) => x.beat <= t && (x.beat + Math.max(x.len, HELD.has(x.part.inst) ? 0 : 3 * s.bpm / 60)) > t).length; sounding = Math.max(sounding, n); }
    const pcs = [...new Set(tuned.map((e) => e.m % 12))].sort((a, b) => a - b).map((x) => NAMES[x]).join(" ");
    console.log(` N${5 - l} pass ${p}: ${s.bpm} bpm, ${s.bars} bars of ${s.meter} = ${sec.toFixed(0)} s; ${(s.events.length / sec).toFixed(1)} notes/s, ${new Set(s.parts.filter((x) => s.events.some((e) => e.part === x)).map((x) => x.inst)).size} instruments, up to ${sounding} sounding; notes used: ${pcs}`);
    if (odd.size) console.log("      out of natural range: " + [...odd].join(", "));
    if (clash.size) console.log("      semitone clashes (fine if meant): " + [...clash].map(([k, v]) => `${k} (${v.slice(0, 3).join(", ")}${v.length > 3 ? ` +${v.length - 3}` : ""})`).slice(0, 12).join("; ") + (clash.size > 12 ? ` … ${clash.size} kinds` : ""));
  }
}
if (notesOnly) process.exit(0);

const inPage = `window.measure = async (id, level, passes, draw, wav) => {
  await Promise.all(Music.instruments(id, level).map((n) => Music.load(n)));
  const missing = Music.instruments(id, level).filter((n) => !Music.sounds[n]);
  let sec = 0; const scores = []; for (let p = 0; p < passes; p++) { const s = Music.compose(id, level, p); s.t0 = sec; scores.push(s); sec += s.beats * 60 / s.bpm; }
  const R = 44100, began = performance.now(), b = await Music.render(new OfflineAudioContext(2, Math.ceil((sec + 2) * R), R), id, level, passes);
  const work = (performance.now() - began) / 10 / sec, L = b.getChannelData(0), Q = b.getChannelData(1), n = L.length; let peak = 0; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(Q[i]));
  // loudness as in BS.1770: K-weighting, 400 ms blocks, gated
  const k = new OfflineAudioContext(2, n, R), src = k.createBufferSource(), hs = k.createBiquadFilter(), hp = k.createBiquadFilter();
  src.buffer = b; hs.type = 'highshelf'; hs.frequency.value = 1500; hs.gain.value = 4; hp.type = 'highpass'; hp.frequency.value = 38; hp.Q.value = -6; src.connect(hs).connect(hp).connect(k.destination); src.start();
  const kb = await k.startRendering(), kl = kb.getChannelData(0), kr = kb.getChannelData(1), H = R / 10, tenth = [];
  for (let i = 0; i + H <= sec * R; i += H) { let e = 0; for (let j = i; j < i + H; j++) e += kl[j] ** 2 + kr[j] ** 2; tenth.push(e / H); }
  const db = (e) => -0.691 + 10 * Math.log10(e + 1e-12), mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1), blocks = tenth.slice(3).map((_, i) => mean(tenth.slice(i, i + 4)));
  const g1 = blocks.filter((e) => db(e) > -70), g2 = g1.filter((e) => db(e) > db(mean(g1)) - 10), lufs = db(mean(g2)), short = []; for (let i = 0; i + 10 <= tenth.length; i += 10) short.push(db(mean(tenth.slice(i, i + 10))));
  // spectrum: 2048-point FFT
  const N = 2048, cols = Math.min(1100, Math.floor(n / N)), hop = Math.floor((n - N) / cols), spec = [], sums = new Float64Array(N / 2), re = new Float64Array(N), im = new Float64Array(N);
  const fft = () => { for (let i = 1, j = 0; i < N; i++) { let bit = N >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } } for (let len = 2; len <= N; len <<= 1) { const a = -2 * Math.PI / len; for (let i = 0; i < N; i += len) for (let j = 0; j < len / 2; j++) { const c = Math.cos(a * j), s = Math.sin(a * j), u = i + j, v = u + len / 2, x = re[v] * c - im[v] * s, y = re[v] * s + im[v] * c; re[v] = re[u] - x; im[v] = im[u] - y; re[u] += x; im[u] += y; } } };
  for (let c = 0; c < cols; c++) { for (let i = 0; i < N; i++) { re[i] = (L[c * hop + i] + Q[c * hop + i]) / 2 * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N)); im[i] = 0; } fft(); const m = new Float32Array(N / 2); for (let i = 0; i < N / 2; i++) { m[i] = re[i] ** 2 + im[i] ** 2; sums[i] += m[i]; } spec.push(m); }
  const band = (a, z) => { let t = 0; for (let i = Math.max(1, Math.round(a * N / R)); i < Math.min(N / 2, z * N / R); i++) t += sums[i]; return t; }, all = band(20, 20000), pc = (a, z) => Math.round(100 * band(a, z) / all);
  const res = { missing, work, seconds: sec, lufs, peak: 20 * Math.log10(peak + 1e-9), short: short.map((x) => Math.round(x)), bands: [pc(20, 120), pc(120, 500), pc(500, 2000), pc(2000, 20000)] };
  if (draw) {
    const W = 1100, cv = document.createElement('canvas'); cv.width = W; cv.height = 760; const g = cv.getContext('2d'); g.fillStyle = '#101018'; g.fillRect(0, 0, W, 760); const X = (s) => s / (sec + 2) * W;
    const insts = [...new Set(scores.flatMap((s) => s.parts.map((p) => p.inst)))], col = (i) => 'hsl(' + (insts.indexOf(i) * 360 / insts.length) + ' 80% 62%)'; g.font = '12px sans-serif';
    for (const s of scores) { const bt = 60 / s.bpm; for (let i = 0; i <= s.bars; i++) { g.fillStyle = i % 4 ? '#22222e' : '#44445a'; g.fillRect(X(0.1 + s.t0 + i * s.meter * bt), 20, 1, 400); }
      const drums = insts.filter((i) => s.events.some((e) => e.part.inst === i && e.m === undefined));
      for (const e of s.events) { g.fillStyle = col(e.part.inst); g.globalAlpha = 0.3 + 0.7 * e.vel; const y = e.m === undefined ? 325 + drums.indexOf(e.part.inst) * 9 : 315 - (e.m + e.part.tune - 28) * 4.8; g.fillRect(X(0.1 + s.t0 + e.beat * bt), y, e.m === undefined ? 3 : Math.max(3, X(e.len * bt) - 1), e.m === undefined ? 7 : 4); } g.globalAlpha = 1; }
    insts.forEach((i, j) => { g.fillStyle = col(i); g.fillText(i, 6 + (j % 14) * 78, 12 + Math.floor(j / 14) * 12); });
    g.strokeStyle = '#ffd479'; g.beginPath(); short.forEach((v, i) => g.lineTo(X(0.6 + i), 500 - Math.max(0, v + 40) * 2)); g.stroke(); g.fillStyle = '#888'; for (const v of [-40, -30, -20, -10]) { g.fillText(v + ' LUFS', 2, 500 - (v + 40) * 2); g.fillRect(50, 500 - (v + 40) * 2, W, 0.5); }
    const im2 = g.createImageData(W, 240); let top = 0; for (const m of spec) for (const v of m) top = Math.max(top, v);
    for (let x = 0; x < W; x++) { const m = spec[Math.min(cols - 1, Math.floor(x * cols / W))]; for (let y = 0; y < 240; y++) { const f = 40 * Math.pow(400, 1 - y / 240), v = Math.max(0, 1 + 10 * Math.log10((m[Math.min(N / 2 - 1, Math.round(f * N / R))] || 0) / top + 1e-9) / 75), o = 4 * (y * W + x); im2.data[o] = 255 * v; im2.data[o + 1] = 220 * v * v; im2.data[o + 2] = 90 + 60 * v; im2.data[o + 3] = 255; } }
    g.putImageData(im2, 0, 515); g.fillStyle = '#fff'; for (const f of [100, 300, 1000, 3000, 10000]) g.fillText(f + ' Hz', 2, 515 + 240 * (1 - Math.log(f / 40) / Math.log(400)));
    res.png = cv.toDataURL('image/png').split(',')[1];
  }
  if (wav) { const d = new DataView(new ArrayBuffer(44 + n * 4)), str = (o, s) => [...s].forEach((c, i) => d.setUint8(o + i, c.charCodeAt(0))); str(0, 'RIFF'); d.setUint32(4, 36 + n * 4, true); str(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 2, true); d.setUint32(24, R, true); d.setUint32(28, R * 4, true); d.setUint16(32, 4, true); d.setUint16(34, 16, true); str(36, 'data'); d.setUint32(40, n * 4, true);
    for (let i = 0; i < n; i++) { d.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i])) * 32767, true); d.setInt16(46 + i * 4, Math.max(-1, Math.min(1, Q[i])) * 32767, true); }
    const u = new Uint8Array(d.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); res.wav = btoa(s); }
  return res; };`;
(async () => {
  const chromePath = [process.env.CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((p) => p && fs.existsSync(p));
  if (!chromePath) { console.error("No Chrome or Edge found; set CHROME to its path."); process.exit(1); }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "kanjiduel-music-")), page = path.join(tmp, "page.html"), link = (f) => `<script src="${url.pathToFileURL(path.join(root, f)).href}"></script>`;
  const banks = [...new Set(which.flatMap((w) => levels.flatMap((l) => Music.instruments(w, l))))];
  fs.writeFileSync(page, `<!doctype html><meta charset="utf-8">${["music/engine.js", ...banks.map((b) => `music/bank/${b}.js`), ...which.map((w) => `music/songs/${w}.js`)].map(link).join("")}<script>${inPage}</script>`);
  const chrome = spawn(chromePath, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + path.join(tmp, "profile"), "--no-first-run", "--mute-audio", "--disable-background-networking", url.pathToFileURL(page).href], { stdio: ["ignore", "ignore", "pipe"] });
  const port = await new Promise((res, rej) => { let o = ""; chrome.stderr.on("data", (d) => { o += d; const m = o.match(/ws:\/\/[^:]+:(\d+)/); if (m) res(m[1]); }); setTimeout(() => rej(new Error("the browser did not start")), 20000); });
  let target; for (let i = 0; i < 50 && !target; i++) { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page" && t.url.startsWith("file")); if (!target) await new Promise((r) => setTimeout(r, 100)); }
  const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const waiting = new Map(); ws.onmessage = (e) => { const m = JSON.parse(e.data); if (waiting.has(m.id)) waiting.get(m.id)(m); };
  const run = (expression) => new Promise((res, rej) => { waiting.set(++id, (m) => { const x = m.result && m.result.exceptionDetails; x || m.error ? rej(new Error(x ? (x.exception && x.exception.description) || x.text : m.error.message)) : res(m.result.result.value); }); ws.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression, awaitPromise: true, returnByValue: true } })); });
  let bad = 0;
  try {
    for (let i = 0; i < 100 && !(await run("document.readyState === 'complete'")); i++) await new Promise((r) => setTimeout(r, 100));
    if (out) fs.mkdirSync(out, { recursive: true });
    for (const w of which) {
      const all = await Promise.all(levels.map((l) => run(`measure(${JSON.stringify(w)}, ${l}, ${passes}, ${!!out}, ${wav && !!out})`)));
      console.log(`\n${w}, as it sounds:`);
      all.forEach((r, i) => {
        console.log(` N${5 - levels[i]}: ${r.lufs.toFixed(1)} LUFS, peak ${r.peak.toFixed(1)} dB, bass/low/mid/high ${r.bands.join("/")} %, rendering took ${r.work.toFixed(1)} % of real time, loudness per second ${r.short.join(" ")}`);
        if (r.missing.length) { bad = 1; console.log("      MISSING: " + r.missing.join(", ")); }
        if (r.peak > -0.3) { bad = 1; console.log("      TOO LOUD: it clips"); }
        if (out) { const f = path.join(out, `${w}-n${5 - levels[i]}`); fs.writeFileSync(f + ".png", Buffer.from(r.png, "base64")); if (r.wav) fs.writeFileSync(f + ".wav", Buffer.from(r.wav, "base64")); }
      });
    }
  } finally { chrome.kill(); await new Promise((r) => { chrome.once("exit", r); setTimeout(r, 3000); }); try { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (e) { /* the browser still holds a file */ } }
  process.exit(bad);
})().catch((e) => { console.error(e); process.exit(1); });
