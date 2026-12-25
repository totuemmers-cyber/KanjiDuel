/* Keeps the game and its progress on the device: an offline copy of everything (sw.js), and storage that
   the browser does not clear on its own. Opened from a folder (file://) there is nothing to do.
   On localhost the worker would hand out old files to whoever is changing them: there it only runs
   when the address ends in ?offline (tools/checks/offline.js does that). */
"use strict";
const Offline = {
  MUSIC: "kanji-duel-music",      // the cache of the instruments, read by sw.js
  ready: false,                   // all of it is on the device
  nav: () => window.navigator || {},

  start() {
    this.keepProgress();
    const nav = this.nav(), here = window.location || {};
    if (!/^https?:$/.test(here.protocol) || !nav.serviceWorker || !window.caches) return;
    if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(here.hostname) && here.search !== "?offline") return;
    const go = () => {
      nav.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {});
      nav.serviceWorker.ready.then(() => this.fetchMusic());
    };
    // the first song counts more than the copy for later
    if (document.readyState === "complete") go(); else window.addEventListener("load", go);
    window.addEventListener("online", () => this.fetchMusic());
  },

  /* All instruments, about 14 MB: one after the other, once the song of this run is there. */
  async fetchMusic() {
    if (this.ready || this.busy) return;
    this.busy = true;
    const rest = (ms) => new Promise((done) => setTimeout(done, ms));
    try {
      await Music.loaded(); await rest(3000);
      const line = this.nav().connection || {}, sparing = !!line.saveData || /2g/.test(line.effectiveType || "");
      const songs = sparing ? ["title", G.lineup[4].id] : Object.keys(SONGS);        // the songs of this visit cost little more
      const cache = await window.caches.open(this.MUSIC), keep = new Set();
      for (const id of songs) {
        for (const file of Music.files(id)) {
          const url = new URL(file, document.baseURI).href;
          if (keep.has(url)) continue;
          keep.add(url);
          if (await cache.match(url)) continue;
          const r = await fetch(url);
          if (r.status !== 200 || r.type !== "basic" || r.redirected) throw new Error("no " + file);
          await cache.put(url, r);
          await rest(250);
        }
        await rest(100);
      }
      if (!sparing) {
        // instruments that were replaced; newer ones belong to a newer game in another tab
        const number = (url) => Number((/\?b=(\d+)$/.exec(url) || [])[1] || 0), mine = Math.max(...[...keep].map(number));
        for (const old of await cache.keys()) if (!keep.has(old.url) && number(old.url) <= mine) await cache.delete(old);
        this.ready = true;
      }
    } catch (e) { /* no connection or no room: the next visit goes on from here */ }
    this.busy = false;
  },

  /* Asks the browser to keep the progress. Some show a question then: so not before there is something
     to keep, and only while an enemy is introduced, when no clock is running. */
  keepProgress() {
    const store = this.nav().storage; let asked = false;
    if (!store || !store.persist) return;
    document.addEventListener("click", () => {
      if (asked || Progress.count < 3 || G.scene !== "intro") return;
      asked = true;
      try { store.persist().catch(() => {}); } catch (e) { /* not on this browser */ }
    });
  },

  /* One or two sentences for the progress book, or "". */
  hint() {
    const nav = this.nav(), ua = nav.userAgent || "";
    const apple = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && nav.maxTouchPoints > 1);     // an iPad calls itself a Mac
    const safari = apple && /Safari\//.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|DuckDuckGo|GSA\//.test(ua);
    const alone = nav.standalone === true || !!(window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
    if (safari && !alone) return "Safari may delete your progress after a week without a visit. To keep the game, tap Share, then “Add to Home Screen”: it also plays offline there. That app starts with its own empty progress, so save yours here first and restore it there.";
    return this.ready ? "The whole game is on this device: it also plays without a connection." : "";
  },
};
