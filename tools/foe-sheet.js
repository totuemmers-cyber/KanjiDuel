/* Pictures of enemies for whoever draws them. Needs Chrome or Edge, nothing to install:

     node tools/foe-sheet.js <out.png> oni ronin …     every pose, the crest and both fighters at the blow
     node tools/foe-sheet.js <out.png> --level n3      the same for all enemies of a level
     node tools/foe-sheet.js <out.png> --strip oni     one enemy large: 12 moments of its attack and its fall */
"use strict";
const { execFileSync } = require("child_process");
const fs = require("fs"), os = require("os"), path = require("path"), url = require("url");
const [out, ...args] = process.argv.slice(2);
const browser = [process.env.CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((p) => p && fs.existsSync(p));
if (!out || !args.length || !browser) { console.error("usage: node tools/foe-sheet.js <out.png> [--strip] <enemy ids> | --level n3"); process.exit(1); }
const root = path.join(__dirname, ".."), src = (f) => url.pathToFileURL(path.join(root, f)).href;
const strip = args[0] === "--strip", level = args[0] === "--level" ? args[1] : null, ids = strip ? args.slice(1) : args;
// only the files that are needed: the others may be half-written by someone else
const cast = fs.readdirSync(path.join(root, "foes")).map((f) => ({ f: "foes/" + f, text: fs.readFileSync(path.join(root, "foes", f), "utf8") })).filter(({ text }) => (level ? text.includes(`level: "${level}"`) : ids.some((i) => text.includes(`id: "${i}"`))));
const page = `<!DOCTYPE html><meta charset="utf-8"><style>body{margin:0;background:#d9774f;font:14px sans-serif;color:#fff}canvas{display:block}pre{margin:8px;color:#fff;background:#900;font-size:18px}</style><body>
<script>
  window.onerror = (m, f, l) => { const p = document.createElement("pre"); p.textContent = m + "  " + f.split("/").pop() + ":" + l; document.body.prepend(p); };
</script>
<script src="${src("fighter.js")}"></script>${cast.map(({ f }) => `<script src="${src(f)}"></script>`).join("")}
<script>
  // what game.js provides comes after the enemies, as in the game: none may use it while loading
  const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d"); document.body.appendChild(canvas);
  let W = 0; const rand = (a, b) => (a + b) / 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), calm = () => false;
  const easeOut = (t) => 1 - Math.pow(1 - t, 3), easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), PACE = { impact: 230 };
  const ids = ${JSON.stringify(ids)}, foes = FOES.filter((f) => ${level ? `f.level === "${level}"` : "ids.includes(f.id)"}), strip = ${strip};
  const missing = ${level ? "[]" : "ids.filter((i) => !FOES.some((f) => f.id === i))"}; if (missing.length || !foes.length) throw new Error("unknown: " + missing);
  const cw = 290, ch = 290, cols = strip ? 6 : 7, rows = strip ? 3 : foes.length;
  canvas.width = cols * cw; canvas.height = rows * ch;
  const cell = (x, y, label) => { const g = ctx.createLinearGradient(0, y, 0, y + ch); g.addColorStop(0, "#2a2447"); g.addColorStop(0.55, "#b5556a"); g.addColorStop(0.86, "#f0b377"); g.addColorStop(0.861, "#33222a"); g.addColorStop(1, "#1a1016");
    ctx.fillStyle = g; ctx.fillRect(x, y, cw, ch); ctx.strokeStyle = "#0004"; ctx.strokeRect(x, y, cw, ch); ctx.fillStyle = "#fff"; ctx.font = "13px sans-serif"; ctx.fillText(label, x + 8, y + 18); };
  const make = (foe, k) => { const f = new Fighter("R"); f.foe = foe; f.palette = foe.palette; f.scale = k * foe.size; f.clock = 1; for (let i = 0; i < 40; i++) f.update(1 / 60); return f; };
  const run = (f, state, t) => { f.trigger(state); for (let i = 0; i < Math.round(t * 60); i++) f.update(1 / 60); };
  const show = (foe, state, t, x, y, label, k = 1.15) => {
    const f = make(foe, k); ctx.save(); ctx.beginPath(); ctx.rect(x, y, cw, ch); ctx.clip(); cell(x, y, label);
    W = 0; if (state !== "idle") run(f, state, t);
    f.offset = (r) => r.px; if (state === "hit") f.flash = 0;      // on the spot, not across the screen
    f.draw(ctx, x + cw / 2 + (state === "defeat" ? -75 : state === "attack" ? 40 : 10), y + ch * 0.86); ctx.restore(); };
  foes.forEach((foe, n) => {
    if (strip) { [0, .05, .09, .13, .17, .2, .23, .28, .36, .5, .62, .75].forEach((t, i) => show(foe, "attack", t, (i % 6) * cw, Math.floor(i / 6) * ch, "attack " + t + " s"));
      [.1, .25, .4, .55, .75, .95].forEach((t, i) => show(foe, "defeat", t, i * cw, 2 * ch, "defeat " + t + " s")); return; }
    const y = n * ch;
    show(foe, "idle", 0, 0, y, foe.id + " idle"); show(foe, "attack", 0.09, cw, y, "coil"); show(foe, "attack", 0.24, cw * 2, y, "strike"); show(foe, "hit", 0.1, cw * 3, y, "hit"); show(foe, "win", 0.6, cw * 4, y, "win"); show(foe, "defeat", 0.95, cw * 5, y, "defeat");
    // the blow with the samurai, and the crest
    const x = cw * 6; ctx.save(); ctx.beginPath(); ctx.rect(x, y, cw, ch); ctx.clip(); cell(x, y, "blow, crest");
    const f = make(foe, 0.8), me = new Fighter("L"); me.scale = 0.8; for (let i = 0; i < 30; i++) me.update(1 / 60);
    W = 2 * (x + cw / 2); const gap = BUILDS[foe.id].gap * f.scale * BUILDS[foe.id].size; run(f, "attack", 0.24); me.trigger("hit"); me.update(0.03); me.flash = 0; me.offset = () => 0; f.offset = (r) => r.px;
    me.draw(ctx, x + 70, y + ch * 0.86); f.draw(ctx, x + 70 + gap, y + ch * 0.86); ctx.restore();
    const s = 78, svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -25 120 125" width="240" height="250"><defs><clipPath id="c"><path d="M-30-40H130V50H98L50 98 2 50H-30Z"/></clipPath></defs><path fill="' + foe.colors.deep + '" stroke="#d9a53a" stroke-width="3" d="M50 2 98 50 50 98 2 50Z"/><path fill="' + foe.colors.foe + '" opacity=".6" d="M50 56 34 18 44 8ZM50 56 56 8 66 18ZM50 56 14 38 6 50ZM50 56 86 38 94 50Z"/><g clip-path="url(#c)">' +
      foe.crest.map((p) => "<path " + Object.entries(p).map(([k, v]) => k + '="' + v + '"').join(" ") + "/>").join("") + "</g></svg>";
    const img = new Image(); img.onload = () => { ctx.drawImage(img, x + cw - s - 8, y + 8, s, s * 1.04); ctx.drawImage(img, x + cw - s - 50, y + 60, 34, 35); }; img.src = "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  });
  document.title = canvas.width + "x" + canvas.height;
</script>`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "foes-")), file = path.join(dir, "sheet.html");
fs.writeFileSync(file, page);
const count = strip ? 3 : level ? cast.reduce((n, { text }) => n + text.split(`level: "${level}"`).length - 1, 0) : ids.length;
try {
  execFileSync(browser, ["--headless=new", "--allow-file-access-from-files", "--user-data-dir=" + path.join(dir, "p"), "--no-first-run", "--hide-scrollbars", "--virtual-time-budget=1500",
    `--window-size=${strip ? 1740 : 2030},${count * 290}`, "--screenshot=" + path.resolve(out), url.pathToFileURL(file).href], { stdio: "ignore", timeout: 60000 });
} finally { try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (e) { /* the system clears its temp folder */ } }
console.log(fs.existsSync(out) ? "wrote " + out : "no picture");
