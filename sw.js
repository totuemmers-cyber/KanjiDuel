/* The service worker: lets the game start and play without a connection. Registered by offline.js.

   Every release (the ?v= number in index.html) has a cache of its own, "kanji-duel-v9", filled with all
   files that index.html names; index.html itself goes in last, so a cache that has it is complete.
   The game opens with the newest index.html if all its files can be had in time, and otherwise with the
   last complete release: never an old page with new scripts. No list of files and no number is kept here,
   so this file stays the same from release to release.
   The recorded instruments ("kanji-duel-music") are fetched by offline.js and only read here.
   Other projects on the same address have caches too: only our own names are touched. */
"use strict";
const HOME = new URL("./", self.location).href, MUSIC = "kanji-duel-music", RELEASE = /^kanji-duel-v(\d+)$/;
const WAIT_INDEX = 2500, WAIT_FILES = 4000;       // ms before the release on the device is used instead

const numberOf = (html) => Number((/\?v=(\d+)/.exec(html) || [])[1] || 0);
const filesOf = (html) => [...new Set([...html.matchAll(/\s(?:src|href)="([^"#:]+)"/g)].map((m) => m[1]))];
const whole = (r) => r.status === 200 && r.type === "basic" && !r.redirected;      // not a part, an error or a login page
const page = (html) => new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });

/* our releases, the newest first */
const releases = async () => (await caches.keys()).filter((n) => RELEASE.test(n)).sort((a, b) => RELEASE.exec(b)[1] - RELEASE.exec(a)[1]);
async function lastComplete() {
  for (const name of await releases()) { const hit = await (await caches.open(name)).match(HOME); if (hit) return hit; }
  return null;
}
/* GitHub's CDN ignores the number after the ? and keeps a file for ten minutes: just after a release it may still answer
   with the file of the release before. All files of a release carry the same time there, so one with another time than
   index.html is refused while the newer of the two is younger than a quarter of an hour. Later no old copy can be left:
   a server that gives no times, or each file its own, never holds an update up for good. */
const time = (r, name) => Date.parse(r.headers.get(name));        // not a number if the server does not say
function mixed(a, b) {
  const x = time(a, "Last-Modified"), y = time(b, "Last-Modified"), now = Math.max(time(a, "Date"), time(b, "Date"));
  return Math.abs(x - y) > 60000 && now - Math.max(x, y) < 900000;
}
/* Asks the server, not the browser's own cache: that may hold an index.html ten minutes old. */
async function freshIndex() {
  const r = await fetch(HOME, { cache: "no-cache" });
  if (!whole(r)) throw new Error("no index.html");
  return { html: await r.text(), answer: r };
}
/* Puts a release on the device. After a broken attempt it goes on with what is missing. Numbered files are asked of
   the server too: the browser's own cache may hold an old one that was refused before, and keep it past that quarter of an hour. */
async function save({ html, answer }) {
  const number = numberOf(html); if (!number) throw new Error("not a release");
  const cache = await caches.open("kanji-duel-v" + number), before = await cache.match(HOME);
  if (before && (await before.text()) === html) return;
  await Promise.all(filesOf(html).map(async (f) => {
    const numbered = f.includes("?v="), url = new URL(f, HOME).href;
    if (numbered && (await cache.match(url))) return;
    const r = await fetch(url, { cache: "no-cache" });
    if (!whole(r) || (numbered && mixed(answer, r))) throw new Error("no " + f);
    await cache.put(url, r);
  }));
  await cache.put(HOME, page(html));
  // The last whole release before stays: a page may just be loading from it. Older ones and broken attempts go.
  let kept = false;
  for (const name of (await releases()).filter((n) => RELEASE.exec(n)[1] < number)) {
    if (!kept && (await (await caches.open(name)).match(HOME))) kept = true; else await caches.delete(name);
  }
}

self.addEventListener("install", (e) => e.waitUntil(freshIndex().then(save).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));       // running games are not reloaded

const inTime = (promise, ms) => Promise.race([promise, new Promise((_, no) => setTimeout(() => no(new Error("too slow")), ms))]);
async function openGame(event) {
  const index = freshIndex(), saved = index.then(save);
  event.waitUntil(saved.catch(() => {}));         // goes on in the background, for the next visit
  const old = await lastComplete().catch(() => null);
  if (!old) return fetch(event.request);
  try { const { html } = await inTime(index, WAIT_INDEX); await inTime(saved, WAIT_FILES); return page(html); } catch (e) { return old; }
}
async function file(request) {
  try {
    for (const name of [...(await releases()), MUSIC]) {
      const hit = (await caches.has(name)) && (await (await caches.open(name)).match(request.url, { ignoreVary: true }));
      if (hit) return hit;
    }
  } catch (e) { /* no storage: the network has it */ }
  return fetch(request);
}
self.addEventListener("fetch", (e) => {
  const r = e.request, url = r.url.split(/[?#]/)[0];
  if (r.method !== "GET" || !url.startsWith(HOME) || r.headers.has("range")) return;
  if (r.mode === "navigate") { if (url === HOME || url === HOME + "index.html") e.respondWith(openGame(e)); return; }
  e.respondWith(file(r));
});
