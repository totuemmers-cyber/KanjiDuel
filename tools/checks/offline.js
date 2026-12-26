/* The offline copy, with a small server that raises releases, breaks and goes away. */
"use strict";
const fs = require("fs"), http = require("http"), path = require("path");
module.exports = ({ open, check, sleep, jobs }) => {
  const root = path.join(__dirname, "..", ".."), TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".png": "image/png", ".webmanifest": "application/manifest+json" };
  /* Like GitHub Pages: ten minutes of browser cache, the number after ? is ignored. Every script notes the
     release it was really served from, so that a mixture shows. */
  async function serve() {
    const site = { number: 9, missing: "", down: false, hang: false, left: Infinity, asked: [] }, sockets = new Set();
    const server = http.createServer((q, a) => {
      const f = decodeURIComponent(q.url.split("?")[0]).slice(1) || "index.html", file = path.join(root, f);
      if (site.left-- <= 0) site.down = true;
      if (site.down) return q.socket.destroy();
      if (site.hang) return;
      site.asked.push(f);
      if (f === site.missing || !file.startsWith(root) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { a.writeHead(404); return a.end(); }
      const tag = `"${site.number}"`, head = { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream", "Cache-Control": "max-age=600", ETag: tag };
      if (q.headers["if-none-match"] === tag) { a.writeHead(304, head); return a.end(); }
      let body = fs.readFileSync(file);
      if (f === "index.html") body = body.toString().replace(/\?v=\d+/g, "?v=" + site.number);
      else if (f.endsWith(".js") && !f.startsWith("music/bank") && f !== "sw.js") body = `${body}\n;(window.servedBy = window.servedBy || []).push(${site.number});`;
      a.writeHead(200, head); a.end(body);
    });
    server.on("connection", (s) => { if (site.down) return s.destroy(); sockets.add(s); s.on("close", () => sockets.delete(s)); });
    await new Promise((r) => server.listen(0, "127.0.0.1", r));
    site.cut = () => { site.down = true; sockets.forEach((s) => s.destroy()); };
    site.up = (more) => Object.assign(site, { down: false, hang: false, left: Infinity, missing: "", asked: [] }, more);
    site.close = () => { sockets.forEach((s) => s.destroy()); server.close(); };
    site.at = `http://127.0.0.1:${server.address().port}/?offline`;
    return site;
  }
  const all = (n) => `servedBy.length > 20 && servedBy.every((x) => x === ${n})`;
  const stored = (n) => `caches.open("kanji-duel-v${n}").then((c) => c.match(new URL("./", location.href).href)).then((r) => !!r)`;
  const heard = `Music.playing() && Music.instruments(Music.playing().id, 4).every((n) => Music.sounds[n])`;

  jobs.push(async () => {
    const site = await serve(); let a;
    try {
      a = await open(1180, 820, { address: site.at, before: "StorageManager.prototype.persist = async () => { window.kept = (window.kept || 0) + 1; };" });
      await a.eval(`caches.open("another-game").then((c) => c.put("x", new Response("y")))`);
      await a.begin();
      await a.until("Offline.ready", 60000);
      check("after one visit everything is on the device", await a.eval(stored(9)) && /without a connection/.test(await a.eval("Offline.hint()")));
      const twice = site.asked.filter((f, i) => f.startsWith("music/bank") && site.asked.indexOf(f) !== i);
      check("no instrument is loaded twice", !twice.length, twice.join(", "));

      site.cut(); await a.go(site.at);
      check("the game starts without a connection", await a.eval(all(9)));
      await a.eval("Progress.count = 5"); await a.begin(); check("the browser is asked once to keep the progress", await a.eval("kept === 1"));
      await a.until(heard).catch(() => {}); check("and has its music", await a.eval(heard));
      // asked for past the browser's own cache, which would still have them: only the worker's copy can answer
      const gone = await a.eval(`Promise.all([...new Set(["./", ...[...document.scripts].map((s) => s.src), ...Object.keys(SONGS).flatMap(Music.files)])].map((f) => fetch(f, { cache: "no-store" }).then((r) => (r.ok ? 0 : f), () => f))).then((x) => x.filter(Boolean))`);
      check("every script and instrument comes from the worker's copy", !gone.length, `${gone.length}: ${gone.slice(0, 5).join(", ")}`);
      check("and its icon", await a.eval(`fetch("icons/icon-192.png").then((r) => r.ok)`));

      // a new release: one tab in a duel, the other opens it
      site.up({ number: 10 }); await a.eval("window.same = true");
      const b = await open(1180, 820, { address: site.at, beside: a });
      check("a new release arrives at once and whole", await b.eval(all(10)), await b.eval("servedBy.join()"));
      check("a running duel is not disturbed", await a.eval(`same && G.scene !== "title" && ${all(9)}`));
      await b.eval("Music.loaded()"); await b.until("Offline.ready", 60000); check("the instruments are not loaded again", !site.asked.some((f) => f.startsWith("music/bank")), site.asked.join(", "));
      site.cut(); await a.go(site.at); await b.go(site.at);
      check("offline both tabs then have the new release", await a.eval(all(10)) && await b.eval(all(10)));

      site.up({ number: 11, missing: "game.js" }); await a.go(site.at);
      check("a release with a missing file is not used", await a.eval(all(10)));
      site.up({ number: 11 }); await a.go(site.at); check("it is used once it is whole", await a.eval(all(11)));
      site.up({ number: 12, left: 12 }); await a.go(site.at); check("the connection breaks in the middle of an update: the old game starts", await a.eval(all(11)));
      site.up({ number: 12 }); await a.go(site.at); check("the update goes on next time", await a.eval(all(12)));
      site.up({ hang: true }); const from = Date.now(); await a.go(site.at);
      check("a dead connection holds the game up for no more than a few seconds", await a.eval(all(12)) && Date.now() - from < 6000, `${Date.now() - from} ms`);
      const names = (await a.eval("caches.keys()")).sort().join();
      check("old releases go, other projects' caches stay", names === "another-game,kanji-duel-music,kanji-duel-v11,kanji-duel-v12", names);
    } finally { site.close(); if (a) await a.close(); }
  });

  jobs.push(async () => {
    const site = await serve(); let a;
    try {
      site.up({ missing: "icons/icon-180.png" }); a = await open(1180, 820, { address: site.at }); await sleep(2500);
      check("a broken first copy is not used", !(await a.eval(stored(9))) && await a.eval(`G.scene === "title" && ${all(9)}`));
      site.up(); await a.go(site.at); await a.until(stored(9));
      site.cut(); await a.go(site.at); check("the next visit completes it", await a.eval(all(9)));
    } finally { site.close(); if (a) await a.close(); }
  });
};
