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
  const fetch = async (r) => {
    const f = url(r).slice(AT.length); site.asked.push(f);
    if (!site.up) throw new TypeError("offline");
    if (site.silent) return new Promise(() => {});
    const a = new Response(f === "" ? site.html : "content of " + f, { status: f === site.missing ? 404 : 200 });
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

test("the worker finds every file of the game in index.html", (ok, is) => {
  const { filesOf, numberOf } = makeWorker().inside, files = filesOf(html).map((f) => f.split("?")[0]);
  for (const f of files) ok(fs.existsSync(path.join(root, f)), `${f} does not exist`);
  const walk = (dir) => fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(dir + e.name + "/") : [dir + e.name]));
  const needed = [...["foes/", "music/songs/"].flatMap(walk), "music/engine.js", "manifest.webmanifest", ...fs.readdirSync(root).filter((f) => /\.(js|css)$/.test(f) && !["sw.js", "test_harness.js", "render_preview.js"].includes(f))];
  for (const f of needed) ok(files.includes(f), `${f} is not named in index.html`);
  const numbers = new Set([...html.matchAll(/\?v=(\d+)/g)].map((m) => m[1])); is(numbers.size, 1, "one release number for all files"); is(String(numberOf(html)), [...numbers][0], "release");
  ok(filesOf(html).filter((f) => /\.(js|css)/.test(f)).every((f) => /\?v=\d+$/.test(f)), "a script or style without a number");
  // styles must not load anything the worker cannot know of
  for (const f of files.filter((f) => f.endsWith(".css"))) ok(!/url\(\s*["']?(?!data:|["']?data:|#)|@import/.test(read(f)), `${f} loads another file`);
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
