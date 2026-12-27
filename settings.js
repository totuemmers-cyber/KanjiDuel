/* What the player has set: two volumes and the fuse. Kept on this device only, not in the save. */
"use strict";
const Settings = {
  KEY: "kanjiDuelSettings",
  music: 1, effects: 1,          // volumes, 0 to 1; the ♪ button silences both, whatever they say
  fuse: "usual",                 // "usual", "long": twice the time, "none": no fuse at all. Only runs with the usual one are ranked
  FUSES: ["usual", "long", "none"],
  load() {
    let saved = null; try { saved = JSON.parse(Store.get(this.KEY)); } catch (e) { /* damaged: as if nothing was set */ }
    const { music, effects, fuse } = saved || {}, volume = (v) => (typeof v === "number" && v >= 0 && v <= 1 ? v : 1);
    this.music = volume(music); this.effects = volume(effects); this.fuse = this.FUSES.includes(fuse) ? fuse : "usual";
    this.apply();
  },
  /* name: "music", "effects" or "fuse"; a new fuse counts from the next question, or when a break ends */
  set(name, value) {
    this[name] = value;
    Store.set(this.KEY, JSON.stringify({ music: this.music, effects: this.effects, fuse: this.fuse }));
    this.apply();
  },
  apply() { Music.setVolume(this.music); Audio0.setVolume(this.effects); },
};
