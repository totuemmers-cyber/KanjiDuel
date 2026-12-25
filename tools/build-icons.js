/* Draws the icons of the home-screen app into icons/: the character for "decide", as in 決闘 (duel),
   on a brushed crimson sun. Only needed when the icon is to change. Needs Chrome or Edge and a Japanese
   serif font (Windows and macOS have one):

     node tools/build-icons.js                                                                        */
"use strict";
const { spawnSync } = require("child_process");
const fs = require("fs"), os = require("os"), path = require("path"), url = require("url");
const browser = [process.env.CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome", "/usr/bin/chromium"].find((p) => p && fs.existsSync(p));
if (!browser) { console.error("No Chrome or Edge found; set CHROME to its path."); process.exit(1); }

/* Runs in the page. fit: how much of the picture the sun takes; Android cuts a maskable icon to a circle of 80 %. */
function draw(size, fit) {
  const c = document.querySelector("canvas"), g = c.getContext("2d"), TAU = Math.PI * 2;
  let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  c.width = c.height = size; g.scale(size / 100, size / 100);
  const night = g.createRadialGradient(50, 46, 10, 50, 50, 74);
  night.addColorStop(0, "#43151d"); night.addColorStop(0.6, "#1e0e16"); night.addColorStop(1, "#120c12");
  g.fillStyle = night; g.fillRect(0, 0, 100, 100);
  g.translate(50, 50); g.scale(fit, fit); g.rotate(-0.16);

  // the sun: one turn of a wide brush, dry streaks along its rim and where the stroke ends
  g.fillStyle = "#c4202c"; g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.fill();
  g.lineCap = "butt";
  for (let k = 0; k < 11; k++) for (let a = rnd() * 2; a < TAU;) {
    const len = (1 - k / 13) * (0.35 + rnd() * 1.1);
    g.strokeStyle = "#c4202c"; g.lineWidth = 0.9 - k * 0.04; g.beginPath(); g.arc(0, 0, 40 + k * 0.62, a, a + len); g.stroke();
    a += len + 0.03 + k * 0.07 * rnd();
  }
  for (let k = 0; k < 13; k++) {
    g.strokeStyle = k % 3 ? "rgba(110,10,24,.5)" : "rgba(240,96,72,.4)"; g.lineWidth = 0.35 + rnd() * 0.55;
    const a = rnd() * TAU; g.beginPath(); g.arc(0, 0, 24 + rnd() * 15, a, a + 0.6 + rnd() * 1.5); g.stroke();
  }
  g.rotate(0.16);

  g.font = '900 66px "Yu Mincho Demibold", "Yu Mincho", "Hiragino Mincho ProN", "Noto Serif CJK JP", serif';
  g.textAlign = "center"; g.lineJoin = "round";
  const m = g.measureText("決"), x = (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, y = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  g.fillStyle = g.strokeStyle = "#2a060c"; g.lineWidth = 4.4; g.fillText("決", x + 1.6, y + 2); g.strokeText("決", x + 1.6, y + 2);      // printed a little out of line
  g.fillStyle = g.strokeStyle = "#f6ead0"; g.lineWidth = 2.8; g.fillText("決", x, y); g.strokeText("決", x, y);       // bolder than the font: it is seen at 60 pixels
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "kanjiduel-icons-")), out = path.join(__dirname, "..", "icons");
fs.mkdirSync(out, { recursive: true });
try {
  for (const [name, size, fit] of [["icon-180", 180, 1.02], ["icon-192", 192, 1.02], ["icon-512", 512, 1.02], ["icon-maskable-512", 512, 0.82]]) {
    // the page hands the picture back as text: a screenshot could not be this small
    const page = path.join(tmp, name + ".html");
    fs.writeFileSync(page, `<!doctype html><meta charset="utf-8"><canvas></canvas><pre></pre><script>${draw}\ndraw(${size}, ${fit}); document.querySelector("pre").textContent = document.querySelector("canvas").toDataURL("image/png");</script>`);
    const r = spawnSync(browser, ["--headless=new", "--user-data-dir=" + path.join(tmp, "profile"), "--no-first-run", "--disable-background-networking", "--dump-dom", url.pathToFileURL(page).href], { encoding: "utf8", maxBuffer: 1e8, timeout: 60000 });
    const m = /data:image\/png;base64,([A-Za-z0-9+/=]+)/.exec(r.stdout || ""); if (!m) throw new Error("the browser drew nothing");
    fs.writeFileSync(path.join(out, name + ".png"), Buffer.from(m[1], "base64")); console.log(`icons/${name}.png`);
  }
} finally { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
