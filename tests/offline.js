"use strict";
module.exports = ({ test, makePage, read, root, fs, path }) => {
/* --- offline --- */
const html = read("index.html"), AT = "https://example.org/KanjiDuel/";
/* sw.js with stand-ins for its caches and for the server */
function makeWorker() {
  const store = new Map(), handlers = {}, site = { html, up: true, missing: null, asked: [] };
  const url = (r) => (typeof r === "string" ? r : r.url);
  const caches = {
    keys: async () => [...store.keys()], has: async (n) => store.has(n), delete: async (n) => store.delete(n),
    open: async (n) => { if (!store.has(n)) store.set(n, new Map()); const c = store.get(n); return { match: async (r) => (c.has(url(r)) ? c.get(url(r)).clone() : undefined), put: async (r, a) => void c.set(url(r), a) }; },
  };
  /* site.kept: the browser's own cache, which answers unless the server is asked for */
  const fetch = async (r, how = {}) => {
    const f = url(r).slice(AT.length); site.asked.push(f);
    if (!site.up) throw new TypeError("offline");
    if (site.silent) return new Promise(() => {});
    let headers = site.times ? site.times(f) : {};
    if (site.kept) { if (site.kept.has(f) && !["no-cache", "reload", "no-store"].includes(how.cache)) headers = site.kept.get(f); else site.kept.set(f, headers); }
    const a = new Response(f === "" ? site.html : "content of " + f, { status: f === site.missing ? 404 : 200, headers });
    return Object.defineProperty(a, "type", { value: site.type || "basic" });
  };
  let calls = 0;
  const self = { location: AT + "sw.js", addEventListener: (type, f) => (handlers[type] = f), skipWaiting: async () => { calls++; }, clients: { claim: async () => {} } };
  const inside = new Function("self", "caches", "fetch", "setTimeout", read("sw.js") + "; return { filesOf, numberOf, save };")(self, caches, fetch, (f, ms) => setTimeout(f, ms / 50));
  const send = async (type, request) => { const waits = []; let answer; handlers[type]({ request, waitUntil: (p) => waits.push(p), respondWith: (p) => (answer = p) }); if (type !== "fetch") return Promise.all(waits); return answer && { answer: await answer, rest: () => Promise.allSettled(waits) }; };
  const ask = (f, more = {}) => send("fetch", { url: AT + f, method: "GET", mode: "no-cors", headers: new Headers(more.headers), ...more, ...(more.headers ? { headers: new Headers(more.headers) } : {}) });
  return { site, store, inside, send, ask, go: () => ask("", { mode: "navigate" }) };
}
const release = (n) => html.replace(/\?v=\d+/g, "?v=" + n);
/* What is live is what was pushed: origin/main, as this copy saw it last. null without git or without that branch. */
const LIVE = "origin/main";
const git = (...a) => { try { return require("child_process").execFileSync("git", a, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); } catch (e) { return null; } };
const changedSince = (...files) => (git("diff", "--name-only", LIVE, "--", ...files) || "").split("\n").filter(Boolean);

test("the worker finds every file of the game in index.html", (ok, is) => {
  const { filesOf, numberOf } = makeWorker().inside, files = filesOf(html).map((f) => f.split("?")[0]);
  for (const f of files) ok(fs.existsSync(path.join(root, f)), `${f} does not exist`);
  const walk = (dir) => fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(dir + e.name + "/") : [dir + e.name]));
  const needed = [...["foes/", "music/songs/"].flatMap(walk), "music/engine.js", "manifest.webmanifest", ...fs.readdirSync(root).filter((f) => /\.(js|css)$/.test(f) && !["sw.js", "test_harness.js"].includes(f))];
  for (const f of needed) ok(files.includes(f), `${f} is not named in index.html`);
  const numbers = new Set([...html.matchAll(/\?v=(\d+)/g)].map((m) => m[1])); is(numbers.size, 1, "one release number for all files"); is(String(numberOf(html)), [...numbers][0], "release");
  ok(filesOf(html).filter((f) => /\.(js|css)/.test(f)).every((f) => /\?v=\d+$/.test(f)), "a script or style without a number");
  // styles must not load anything the worker cannot know of
  for (const f of files.filter((f) => f.endsWith(".css"))) ok(!/url\(\s*["']?(?!data:|["']?data:|#)|@import/.test(read(f)), `${f} loads another file`);
});
/* Players keep every numbered file of a release, and every recording of a bank: one that changes under the same
     number never reaches them. Before a push this compares with what is live; a copy that cannot tell passes. */
test("what differs from the live release has a new release number, a changed recording a new bank number", (ok) => {
  const live = git("show", LIVE + ":index.html"); if (live === null) return;
  const { filesOf, numberOf } = makeWorker().inside, bankOf = (js) => Number((/const BANK = (\d+)/.exec(js || "") || [])[1]);
  const files = changedSince(...new Set(["index.html", ...filesOf(html), ...filesOf(live)].map((f) => f.split("?")[0])));
  ok(!files.length || numberOf(html) > numberOf(live), `${files.slice(0, 4).join(", ")}${files.length > 4 ? " and " + (files.length - 4) + " more" : ""} changed, the release number is still ${numberOf(live)}: raise every ?v= in index.html`);
  const bank = changedSince("music/bank");
  ok(!bank.length || bankOf(read("music/engine.js")) > bankOf(git("show", LIVE + ":music/engine.js")), `${bank[0]} changed: raise BANK in music/engine.js`);
});
test("the manifest and its icons are complete", (ok, is) => {
  const m = JSON.parse(read("manifest.webmanifest"));
  is(m.start_url + m.scope, "././", "relative addresses"); is(m.display, "standalone", "display"); ok(m.icons.some((i) => i.purpose === "maskable"), "no maskable icon");
  for (const [f, size] of [...m.icons.map((i) => [i.src, Number(i.sizes.split("x")[0])]), ["icons/icon-180.png", 180]]) { const b = fs.readFileSync(path.join(root, f)); ok(b.readUInt32BE(16) === size && b.readUInt32BE(20) === size, `${f} is not ${size} pixels wide`); }
});
test("a release is used whole or not at all", async (ok, is) => {
  const w = makeWorker(), text = async (r) => (await r).answer.text(), has = (n) => w.store.has("kanji-duel-v" + n) && w.store.get("kanji-duel-v" + n).has(AT);
  w.store.set("other-project", new Map([["x", 1]]));
  w.site.html = release(20); w.site.missing = "ink.js?v=20"; let failed = false; await w.send("install").catch(() => (failed = true)); ok(failed && !has(20), "a broken install must fail");
  w.site.missing = null; w.site.asked = []; await w.send("install"); ok(has(20), "installed"); ok(!w.site.asked.includes("game.js?v=20"), "what is there already is not loaded again");
  w.site.up = false; is(await text(w.go()), release(20), "offline"); is(await text(w.ask("game.js?v=20")), "content of game.js?v=20", "a script offline");
  w.site.up = true; w.site.html = release(21); w.site.missing = "game.js?v=21"; is(await text(w.go()), release(20), "a broken release"); ok(!has(21), "it must not count as complete");
  w.site.missing = null; is(await text(w.go()), release(21), "the new release"); is(await text(w.ask("game.js?v=20")), "content of game.js?v=20", "a page still loading keeps its own scripts");
  w.site.html = release(22); await text(w.go()); is([...w.store.keys()].sort().join(), "kanji-duel-v21,kanji-duel-v22,other-project", "caches");
  w.site.silent = true; is(await text(w.go()), release(22), "a server that never answers"); w.site.silent = false;
  w.site.html = "<h1>We are down</h1>"; is(await text(w.go()), release(22), "a page that is not the game");
  w.site.html = release(23); w.site.type = "opaque"; is(await text(w.go()), release(22), "answers from elsewhere are not stored"); ok(!has(23), "opaque files stored");
});
test("only the last whole release is kept beside the new one", async (ok, is) => {
  const w = makeWorker(), get = async (n, more) => { Object.assign(w.site, { html: release(n), missing: null }, more); const r = await w.go(); await r.rest(); };
  w.site.html = release(15); await w.send("install"); await get(16, { missing: "ink.js?v=16" }); ok(w.store.has("kanji-duel-v16"), "the test needs a broken attempt");
  await get(17); is([...w.store.keys()].sort().join(), "kanji-duel-v15,kanji-duel-v17", "caches");
});
test("a file of the release before is not taken for a new one, and nothing blocks an update for good", async (ok, is) => {
  const text = async (w) => { const r = await w.go(); await r.rest(); return r.answer.text(); }, MIN = 60000, T = Date.parse("2026-01-01T12:00:00Z"), date = (t) => new Date(t).toUTCString();
  const w = makeWorker(); w.site.html = release(20); await w.send("install"); w.site.html = release(21);
  let now = T + MIN, old = "game.js?v=21"; w.site.times = (f) => ({ Date: date(now), "Last-Modified": date(f === old ? T - 1440 * MIN : T + 1000) });
  is(await text(w), release(20), "one old file"); ok(!w.store.get("kanji-duel-v21").has(AT + old), "the old file was stored"); old = null; is(await text(w), release(21), "all of one time");
  // index.html itself is the old one
  w.site.html = release(22); w.site.times = (f) => ({ Date: date(now), "Last-Modified": date(f ? T : T - 1440 * MIN) }); is(await text(w), release(21), "an old index.html with new files");
  // a server that keeps the time of each file: held up for a quarter of an hour, no longer
  now = T + 16 * MIN; is(await text(w), release(22), "a quarter of an hour later");
  let n = 23; for (const times of [() => ({}), () => ({ Date: date(T) }), (f) => (f ? {} : { Date: date(T), "Last-Modified": date(T) }), (f) => ({ "Last-Modified": date(f ? T - 1440 * MIN : T) }), () => ({ Date: "?", "Last-Modified": "?" })]) { w.site.times = times; w.site.html = release(n); is(await text(w), release(n), `times left out, ${n}`); n++; }
});
test("an old file that was refused does not come back later from the browser's own cache", async (ok, is) => {
  const text = async (w) => { const r = await w.go(); await r.rest(); return r.answer.text(); }, MIN = 60000, T = Date.parse("2026-01-01T12:00:00Z"), date = (t) => new Date(t).toUTCString();
  const w = makeWorker(); w.site.html = release(20); await w.send("install"); w.site.html = release(21); w.site.kept = new Map();
  let now = T + 8 * MIN, old = "game.js?v=21"; w.site.times = (f) => ({ Date: date(now), "Last-Modified": date(f === old ? T - 1440 * MIN : T) });
  is(await text(w), release(20), "refused after eight minutes");
  now = T + 16 * MIN; old = null; is(await text(w), release(21), "taken after sixteen");
  is(w.store.get("kanji-duel-v21").get(AT + "game.js?v=21").headers.get("Last-Modified"), date(T), "the time of the file that was stored");
});
/* offline.js alone, with a cache, a server and songs that note who reads them */
function makeCopy({ store = new Map(), v = 9, effects = ["koto"], line = {}, songs = { title: ["koto"], raijin: ["koto", "taiko"] }, register = async () => {} } = {}) {
  const on = {}, read_ = [], asked = [], base = "https://example.org/KanjiDuel/", url = (r) => (typeof r === "string" ? r : r.url);
  const cache = { match: async (r) => store.get(url(r))?.clone(), put: async (r, a) => void store.set(url(r), a), delete: async (r) => store.delete(url(r)), keys: async () => [...store.keys()].map((u) => ({ url: u })) };
  const win = { location: { protocol: "https:", hostname: "example.org" }, caches: { open: async () => cache }, addEventListener: (type, f) => (on[type] = f), navigator: { connection: line, serviceWorker: { register, ready: new Promise(() => {}) } } };
  const Music = { loaded: async () => {}, instruments: (id) => { read_.push(id); return songs[id]; }, files: (id) => (id ? read_.push(id) && songs[id] : effects).map((n) => `music/bank/${n}.js?b=1`) };
  const fetch = async (u) => { asked.push(/(\w+)\.js/.exec(u)[1]); return Object.defineProperty(new Response("x"), "type", { value: "basic" }); };
  const Offline = new Function("window", "document", "Music", "SONGS", "fetch", "setTimeout", "G", read("offline.js") + "; return Offline;")(win, { readyState: "complete", baseURI: base, currentScript: { src: base + "offline.js?v=" + v } }, Music, songs, fetch, (f) => setImmediate(f), { lineup: [0, 1, 2, 3, { id: "raijin" }] });
  return { Offline, on, asked, read: read_, store };
}
test("the instruments are looked through once per release, not at every visit", async (ok, is) => {
  const a = makeCopy(), again = async (more, what, asked, read) => { const b = makeCopy({ store: a.store, ...more }); await b.Offline.fetchMusic(); ok(b.Offline.ready, what + ": not ready"); is(b.asked.join(), asked, what + ", loaded"); is(b.read.length > 0, read, what + ", songs read"); };
  await a.Offline.fetchMusic(); ok(a.Offline.ready, "ready"); is(a.asked.join(), "koto,taiko", "loaded");
  await again({}, "the next visit", "", false);
  await again({ v: 10, songs: { title: ["koto"], raijin: ["koto", "taiko"], enma: ["harp"] } }, "a new song", "harp", true);
  a.store.delete(AT + "music/bank/taiko.js?b=1"); await again({ v: 10, songs: { title: ["koto"], raijin: ["koto", "taiko"], enma: ["harp"] } }, "a lost instrument", "taiko", true);
});
test("the recordings of the effects are part of the copy, also on a sparing line", async (ok, is) => {
  const full = makeCopy({ effects: ["gong"] }); await full.Offline.fetchMusic(); is(full.asked.join(), "gong,koto,taiko", "loaded"); ok(full.Offline.ready, "ready");
  const songs = { title: ["koto"], raijin: ["taiko"], enma: ["harp"] }, less = makeCopy({ effects: ["gong"], songs, line: { saveData: true } }); await less.Offline.fetchMusic(); is(less.asked.join(), "gong,koto,taiko", "loaded with little data"); ok(!less.Offline.ready, "that is not all");
  const { Music, Audio0 } = makePage(); Audio0.init(); const files = Music.files("").map((f) => f.split("?")[0]);
  ok(files.length > 3 && files.every((f) => fs.existsSync(path.join(root, f))), "files of the effects: " + files);
});
test("the connection coming back also installs the worker", async (ok, is) => {
  let tries = 0; const { Offline, on } = makeCopy({ register: async () => { if (++tries === 1) throw new Error("offline"); } });
  Offline.keepProgress = () => {}; Offline.start(); is(tries, 1, "tries at the start"); on.online(); is(tries, 2, "tries once the line is back");
});
test("the worker keeps out of everything else", async (ok) => {
  const w = makeWorker(); await w.send("install");
  ok(!(await w.ask("music/bank/koto.js?b=1", { headers: { Range: "bytes=0-9" } })), "a request for a part is answered");
  ok(!(await w.ask("tools/listen.html", { mode: "navigate" })), "another page is answered"); ok(!(await w.ask("x", { method: "POST" })), "a POST is answered");
  ok(!(await w.send("fetch", { url: "https://example.org/Other/game.js", method: "GET", mode: "no-cors", headers: new Headers() })), "another project is answered");
  const n = w.store.get([...w.store.keys()][0]).size; await w.ask("unknown.js"); ok(w.store.get([...w.store.keys()][0]).size === n, "an unknown file was stored");
});
test("the hint fits the device", (ok) => {
  const p = makePage(), hint = (userAgent, more = {}) => { p.win.navigator = { userAgent, maxTouchPoints: 0, ...more }; return p.Offline.hint(); };
  const mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15", phone = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1";
  for (const [who, text] of [["iPad", hint(mac, { maxTouchPoints: 5 })], ["iPhone", hint(phone)]]) ok(/Add to Home Screen/.test(text) && /week/.test(text) && /save/.test(text), `${who}: "${text}"`);
  for (const [who, text] of [["Mac", hint(mac)], ["home-screen app", hint(mac, { maxTouchPoints: 5, standalone: true })], ["Chrome on iPhone", hint(phone.replace("Version/17.4", "CriOS/120.0"))], ["Windows", hint("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36")], ["nothing known", hint("")]]) ok(text === "", `${who}: "${text}"`);
  p.Offline.ready = true; ok(/without a connection/.test(hint("")), "ready to play offline");
});
test("lasting storage is asked for only between questions, and once", (ok, is) => {
  const p = makePage(); let asked = 0; p.win.navigator = { storage: { persist: async () => { asked++; } } }; p.Offline.keepProgress();
  p.begin(); p.right(); p.right(); is(asked, 0, "asked in the first duel");
  while (p.G.scene !== "gameover") { p.wrong(); if (p.G.scene === "lesson") p.goOn(); }
  is(asked, 0, "asked before the end"); p.wait(4000); p.click(p.D.msgBtn); is(p.G.scene, "intro", "scene"); p.face(); is(asked, 1, "asked with the second run"); p.right(); p.right(); is(asked, 1, "asked again");
});
};
