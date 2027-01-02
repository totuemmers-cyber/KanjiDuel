/* What the player has set: two volumes and the fuse. Kept on this device only, not in the save. */
"use strict";
const Settings = {
  KEY: "kanjiDuelSettings",
  music: 1, effects: 1,          // volumes, 0 to 1; the ♪ button silences both, whatever they say
  fuse: "usual",                 // "usual", "long": twice the time, "none": no fuse at all. Only runs with the usual one are ranked
  FUSES: ["usual", "long", "none"],
  stored: null,                  // the text in storage that is already in here
  load() {
    this.stored = Store.get(this.KEY);
    this.take(this.parse(this.stored));
    this.apply();
  },
  parse(text) { try { return JSON.parse(text); } catch (e) { return null; } },      // damaged: as if nothing was set
  take(saved) {
    const { music, effects, fuse } = saved || {}, volume = (v) => (typeof v === "number" && v >= 0 && v <= 1 ? v : 1);
    this.music = volume(music); this.effects = volume(effects); this.fuse = this.FUSES.includes(fuse) ? fuse : "usual";
  },
  /* Another tab may have changed something since. What could not be saved here stays as it is. -> was there news? */
  sync() {
    const text = Store.get(this.KEY);
    if (text === null || text === this.stored || Store.failed.has(this.KEY)) return false;
    this.stored = text;
    const saved = this.parse(text);
    if (!saved || typeof saved !== "object") return false;
    this.take(saved);
    return true;
  },
  /* name: "music", "effects" or "fuse"; a new fuse counts from the next question, or when a break ends */
  set(name, value) {
    this.sync();
    this[name] = value;
    const text = JSON.stringify({ music: this.music, effects: this.effects, fuse: this.fuse });
    if (Store.set(this.KEY, text)) this.stored = text;
    this.apply();
  },
  apply() { Music.setVolume(this.music); Audio0.setVolume(this.effects); },
};
if (typeof window !== "undefined" && typeof window.addEventListener === "function")
  window.addEventListener("storage", (e) => { if ((!e || !e.key || e.key === Settings.KEY) && Settings.sync()) Settings.apply(); });
