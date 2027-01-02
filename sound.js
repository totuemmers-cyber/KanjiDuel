"use strict";
/* ---------------- Sound effects; the music is in music/engine.js ----------------
   Right, wrong, echo, win and lose are made here. Blow, answer click and gong are put together from recordings in
   music/bank; until those are there, or where they fail, they are made here as well.
   tools/listen.html plays them all, alone and over the music. */
/* An effect is a list of [instrument, how]. notes: which of its recordings, by number, one of them by chance; without it the first;
   gain; rate: speed and pitch; at: seconds later; len: seconds until it fades; high, low: cuts what is below or above (Hz).
   music/engine.js loads just these notes and keeps them. */
const EFFECTS = {
  click: [["hyoshigi", { notes: [1], gain: 0.3 }]],
  // steel above 3500 Hz, a drum below 700: the chime for a right answer rings in between
  blow: [["anvil", { notes: [1], gain: 0.7, rate: 1.1, high: 3500, len: 0.3 }], ["nagado", { notes: [0, 1], gain: 1.3, low: 700 }]],
  // the player is hit: no steel, but one drum twice, deep and dull
  hurt: [["nagado", { notes: [0, 1], gain: 0.9, rate: 0.75, high: 120 }], ["nagado", { notes: [0, 1], gain: 1.2, rate: 1.1, high: 300 }]],
  gong: [["gong", { gain: 0.22, len: 1.8 }]],
};
const Audio0 = {
  ctx: null, silent: false,
  get muted() { return this.silent; },
  set muted(on) { this.silent = on; this.turn(0.02); },      // also ends what is still ringing
  volume: 1,              // of the effects, 0 to 1, see settings.js
  sampled: -1e9,          // when the settings page last played its sample
  woken: -1e9,            // when the sound was last brought back
  bus: null,              // all effects go in here
  out: null,              // effects and music together, on the way to the speakers
  init() {
    if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); this.connect(); Music.keep(Object.values(EFFECTS)); } catch (e) { /* no sound */ } }
    this.wake();
  },
  /* effects -> limiter -> their volume -> out <- music. Out leaves everything as it is up to 0.7 and rounds off what
     is louder, so the loudest blow on top of the loudest bar never crackles. */
  connect() {
    const ac = this.ctx, press = ac.createDynamicsCompressor(), trim = ac.createGain();
    this.bus = ac.createGain(); this.out = ac.createGain(); this.trim = trim;
    press.threshold.value = -12; press.knee.value = 6; press.ratio.value = 12; press.attack.value = 0.002; press.release.value = 0.12;
    trim.gain.value = this.loudness();
    this.bus.connect(press).connect(trim).connect(this.out);
    const round = ac.createWaveShaper && ac.createWaveShaper();
    if (!round) { this.out.connect(ac.destination); return; }
    round.curve = Float32Array.from({ length: 2001 }, (_, i) => { const x = i / 1000 - 1, a = Math.abs(x); return a <= 0.7 ? x : Math.sign(x) * (0.7 + 0.25 * Math.tanh((a - 0.7) / 0.25)); });
    this.out.connect(round).connect(ac.destination);
  },
  /* 0.75 takes back what a compressor adds by itself; squared: half of the way sounds about half as loud */
  loudness() { return this.muted ? 0 : 0.75 * this.volume * this.volume; },
  turn(time) { if (this.trim) this.trim.gain.setTargetAtTime(this.loudness(), this.ctx.currentTime, time); },
  setVolume(v) { if (v !== this.volume) { this.volume = v; this.turn(0.02); } },
  /* for the settings: how loud the effects are now. A slider asks many times: the blow that sounds follows it */
  sample() { const now = performance.now(); if (now - this.sampled < 300) return; this.sampled = now; this.blow(); },
  /* A call, Siri or a switch to another app stops the sound: "suspended", in Safari also
     "interrupted". Only a tap or key press may start it again, so every one of them calls this. */
  wake() {
    if (!this.ctx || this.ctx.state === "running" || this.ctx.state === "closed") return;
    this.woken = performance.now();
    const p = this.ctx.resume();
    if (p && p.catch) p.catch(() => {});
  },
  /* there would be sound, but the browser waits for a tap */
  waiting() { return !!this.ctx && !this.muted && Music.audible() && this.ctx.state !== "running"; },
  sleep() { if (this.ctx && this.ctx.state === "running") { const p = this.ctx.suspend(); if (p && p.catch) p.catch(() => {}); } },
  tone(freq, dur, type = "sine", gain = 0.2, glide = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (glide) o.frequency.exponentialRampToValueAtTime(glide, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(this.bus);
    o.start(t0); o.stop(t0 + dur + 0.05);
  },
  noise(dur, gain = 0.25, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const n = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const g = this.ctx.createGain(); g.gain.setValueAtTime(gain, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    const f = this.ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 1200;
    src.connect(f).connect(g).connect(this.bus); src.start(t0);
  },
  /* Plays an effect from its recordings -> false when one of them is not there */
  recorded(list) {
    if (!this.ctx || !list.every(([name, { notes = [0] }]) => notes.every((i) => Music.clips[name] && Music.clips[name][i]))) return false;
    if (this.muted) return true;
    const ac = this.ctx;
    for (const [name, { notes = [0], gain = 1, rate = 1, at = 0, len = 0, high = 0, low = 0 }] of list) {
      const n = Music.clips[name][notes[Math.floor(Math.random() * notes.length)]], t0 = ac.currentTime + at;
      const src = ac.createBufferSource(), g = ac.createGain(); let x = src;
      src.buffer = n.buffer; src.playbackRate.value = rate * (0.98 + Math.random() * 0.04);      // no two blows are quite the same
      for (const [type, f] of [["highpass", high], ["lowpass", low]]) if (f) { const cut = ac.createBiquadFilter(); cut.type = type; cut.frequency.value = f; x = x.connect(cut); }
      g.gain.setValueAtTime(gain, t0); if (len) g.gain.setTargetAtTime(0, t0 + len, len / 4);
      x.connect(g).connect(this.bus); src.start(t0, n.from); if (len) src.stop(t0 + len * 2.5);
    }
    return true;
  },
  /* the music steps back for an effect, unless the effects are turned off */
  duck(seconds) { if (this.volume > 0) Music.duck(seconds); },
  select() { this.recorded(EFFECTS.click) || this.tone(520, 0.08, "triangle", 0.12); },
  /* the sword lands, on the enemy or on the player; the music steps back a little longer for it */
  blow(onPlayer = false) { if (this.recorded(onPlayer ? EFFECTS.hurt : EFFECTS.blow)) this.duck(0.4); else { this.slash(); this.hit(); } },
  slash() { this.noise(0.18, 0.3); this.tone(900, 0.16, "sawtooth", 0.08, 200); },
  hit() { this.noise(0.12, 0.35); this.tone(140, 0.22, "square", 0.18, 60); },
  /* one stroke on a small bell */
  bell(freq, dur, gain, delay = 0) { this.tone(freq, dur, "triangle", gain, null, delay); this.tone(freq * 2, dur * 0.6, "sine", gain * 0.45, null, delay); this.tone(freq * 3.01, dur * 0.25, "sine", gain * 0.2, null, delay); },
  /* a low growl of two notes that rub against each other; its overtones carry it on small speakers */
  growl(dur, gain, delay = 0) { for (const f of [165, 175]) this.tone(f, dur, "sawtooth", gain, f * 0.92, delay); this.tone(495, dur * 0.8, "square", gain * 0.45, 455, delay); },
  /* As in a Japanese quiz show: ping-pong, clear and rising, against two dull growls. The music steps back for both. */
  correct() { this.bell(880, 0.3, 0.18); this.bell(1319, 0.5, 0.19, 0.11); this.duck(0.5); },
  wrong() { this.growl(0.13, 0.3); this.growl(0.34, 0.32, 0.17); this.duck(0.6); },
  /* an echo: light, so that it does not cover the question */
  echo(right) { if (right) { this.bell(1760, 0.22, 0.09); this.bell(2349, 0.3, 0.08, 0.07); } else this.growl(0.16, 0.16); },
  win() { const n = [523, 659, 784, 1046]; n.forEach((f, i) => this.tone(f, 0.4, "triangle", 0.15, null, i * 0.12)); },
  lose() { const n = [392, 330, 262, 196]; n.forEach((f, i) => this.tone(f, 0.45, "sine", 0.16, null, i * 0.16)); },
  gong() { if (this.recorded(EFFECTS.gong)) this.duck(0.8); else { this.tone(98, 1.4, "sine", 0.22, 70); this.tone(196, 1.0, "sine", 0.1); } },
};
