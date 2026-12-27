/* The music: recorded instruments (music/bank) played live from written songs (music/songs).
   Each N1 boss has its own song, and each song has five levels, one per enemy, N5 to N1.
   The title screen has one too, "title", with a single level.
   Tools: node tools/music-check.js draws, measures and exports the songs.

   WRITING A SONG
     defineSong("raijin", {
       title: "…", space: { size: 2.4, bright: 0.5 },          // the room: seconds of echo, 0 dark - 1 bright
       write(S, level, pass) {                                 // level 0-4 (N5-N1); pass 0, 1, 2 … counts the repeats of the loop
         S.tempo(96); S.meter(4); S.bars(16);                  // beats a minute, beats a bar, length of the loop
         S.volume(1);                                          // of the whole level
         const koto = S.part("koto", { vol: 1, pan: -0.2, echo: 0.3 });
         koto.play(0, "D4 . A4 - | Bb4! A4, G4~ A4+D5", { step: 1, vel: 0.7 });
         S.part("taiko").hits([0, 4], "X..x..x.", { step: 0.5 });
       } });
   Bars and beats count from 0. The bar may be a list: the phrase is then played at each of them.
   play():  one word per step (step: in beats, 0.5 if left out).  .  rest    -  hold the note before    |  bar line, checked
            C4+G4  chord     C4/D4  both within one step     C4:3  three steps long, .:3 three steps of rest
            endings:  !  accent    ,  soft    ~  slides up into the note from a semitone below    ~2  from two    ^  falls off at the end
   hits():  one character per step (0.25 if left out).  X loud  x medium  o soft  . rest  | bar line, blanks ignored
   note(bar, beat, "D4", beats, options):  a single note; for untuned instruments the name may be a key ("up", "crash") or null
   Options of play, hits, note:  vel 0-1    cres: [0.4, 1] loudness from the first to the last note of the phrase
            len: beats each note sounds, instead of its step
   Options of part:  vol    pan -1..1    echo 0..1    tune (semitones)    tone (Hz, cuts the highs)    attack, release (seconds)
            Surf, wind and wind chimes ("sea", "marktree") distract when they stand out: at least 8 dB below the rest at any moment
            damp: true  plucked notes stop when their time is over, instead of ringing on    swell: true  long notes grow            */
"use strict";
const SoundBank = {}, SONGS = {};
function defineSong(id, song) { SONGS[id] = { id, ...song }; }

const Music = (() => {
  /* ---------------- Writing ---------------- */
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midi(name) {
    const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
    if (!m) throw new Error(`unknown note "${name}"`);
    return 12 * (Number(m[3]) + 1) + NOTE[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
  }
  function score(song, level, pass = 0) {
    const s = { bpm: 90, meter: 4, bars: 8, volume: 1, parts: [], events: [] };
    const add = (part, beat, what, len, vel, o = {}) => {
      if (beat < 0 || beat >= s.bars * s.meter - 1e-6) throw new Error(`${song.id} ${level}: ${part.inst} plays at bar ${beat / s.meter}, outside the ${s.bars} bars`);
      s.events.push({ part, beat, len, vel: Math.max(0.05, Math.min(1, vel)), ...(typeof what === "number" ? { m: what } : { key: what }), ...o });
    };
    const each = (bars, f) => (Array.isArray(bars) ? bars : [bars]).forEach((b) => f(b * s.meter));
    const barline = (at, text) => { if (Math.abs(at / s.meter - Math.round(at / s.meter)) > 1e-6) throw new Error(`${song.id} ${level}: bar line at beat ${at} in "${text.slice(0, 60)}"`); };
    const grow = (notes, o) => { const n = notes.length - 1; if (o.cres) notes.forEach((x, i) => { x.vel *= o.cres[0] + (o.cres[1] - o.cres[0]) * (n ? i / n : 1); }); return notes; };
    song.write({
      tempo(v) { s.bpm = v; }, meter(v) { s.meter = v; }, bars(v) { s.bars = v; }, volume(v) { s.volume = v; },
      part(inst, o = {}) {
        const part = { inst, vol: 1, pan: 0, echo: 0.25, tune: 0, ...o }; s.parts.push(part);
        return {
          play(bars, text, o = {}) {
            const step = o.step || 0.5, notes = []; let at = 0, last = [];
            for (const word of text.trim().split(/\s+/)) {
              if (word === "|") { barline(at, text); continue; }
              if (word === "-") { last.forEach((n) => (n.len += step)); at += step; continue; }
              const [body, times] = word.split(":"), n = Number(times || 1) * step;
              if (!(n > 0)) throw new Error(`${song.id} ${level}: cannot read "${word}" (endings go before the colon: D4!:3)`);
              last = [];
              if (body !== ".") body.split("/").forEach((bit, i, bits) => {
                last = bit.split("+").map((name) => {
                  const m = /^([A-G][#b]?-?\d)([!,^]|~\d*)*$/.exec(name);
                  if (!m) throw new Error(`${song.id} ${level}: cannot read "${word}"`);
                  const slide = /~(\d*)/.exec(name);
                  return { at: at + i * n / bits.length, len: n / bits.length, m: midi(m[1]), vel: (o.vel || 0.7) * (name.includes("!") ? 1.3 : name.includes(",") ? 0.65 : 1),
                    ...(slide ? { slide: Number(slide[1] || 1) } : {}), ...(name.includes("^") ? { fall: true } : {}) };
                });
                notes.push(...last);
              });
              at += n;
            }
            grow(notes, o);
            each(bars, (b) => notes.forEach(({ at, len, m, vel, ...rest }) => add(part, b + at, m, o.len || len, vel, rest)));
            return this;
          },
          hits(bars, text, o = {}) {
            const step = o.step || 0.25, notes = []; let at = 0;
            for (const c of text.replace(/\s/g, "")) {
              if (c === "|") { barline(at, text); continue; }
              if (c !== ".") { if (!"Xxo".includes(c)) throw new Error(`${song.id} ${level}: cannot read "${c}" in "${text}"`); notes.push({ at, vel: (o.vel || 1) * { X: 1, x: 0.65, o: 0.35 }[c] }); }
              at += step;
            }
            grow(notes, o);
            each(bars, (b) => notes.forEach((n) => add(part, b + n.at, null, o.len || step, n.vel)));
            return this;
          },
          note(bars, beat, name, len = 1, o = {}) {
            each(bars, (b) => add(part, b + beat, typeof name === "string" && /^[A-G][#b]?-?\d$/.test(name) ? midi(name) : name, len, o.vel || 0.7, o.slide ? { slide: o.slide } : {}));
            return this;
          },
        };
      },
    }, level, pass);
    s.events.sort((a, b) => a.beat - b.beat);
    s.beats = s.bars * s.meter;
    return s;
  }
  const PASSES = 4;                                             // passes that may differ; the fifth is like the first
  const compose = (id, level, pass) => score(SONGS[id], level, pass % PASSES);
  /* The instruments that really play; a song may name others that wait for a later level. */
  const lists = {};
  function instruments(id, level) {
    const key = id + level, all = new Set();
    if (!lists[key]) { for (let p = 0; p < PASSES; p++) compose(id, level, p).events.forEach((ev) => all.add(ev.part.inst)); lists[key] = [...all]; }
    return lists[key];
  }
  const ofSong = (id) => [...new Set([0, 1, 2, 3, 4].flatMap((l) => instruments(id, l)))];      // in the order they are needed

  /* ---------------- Recordings ---------------- */
  const BANK = 1;                                               // raise it only when a recording has changed: players then load all 14 MB again
  const fileOf = (name) => `music/bank/${name}.js?b=${BANK}`;
  const sounds = {}, loading = {};                              // name -> decoded notes; name -> promise
  function decode(b64) {
    const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!decode.ac) decode.ac = new Off(1, 1, 44100);
    const text = atob(b64), bytes = new Uint8Array(text.length);
    for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i);
    return new Promise((res, rej) => decode.ac.decodeAudioData(bytes.buffer, res, rej));
  }
  /* MP3 puts a little silence before every sound, and not every browser removes it. */
  function attack(buffer) {
    const x = buffer.getChannelData(0), n = Math.min(x.length, 44100); let peak = 0, i = 0;
    for (let k = 0; k < x.length; k++) peak = Math.max(peak, Math.abs(x[k]));
    while (i < n && Math.abs(x[i]) < peak * 0.03) i++;
    return Math.max(0, i / buffer.sampleRate - 0.002);
  }
  const coming = {};                                            // name -> promise of its file: a song and an effect may want the same one
  function script(name) {
    if (SoundBank[name]) return Promise.resolve();
    if (coming[name]) return coming[name];
    const over = () => { delete coming[name]; }, mine = coming[name] = new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = fileOf(name); s.onload = () => { s.remove(); res(); }; s.onerror = () => { s.remove(); rej(new Error("no " + name)); };
      document.head.appendChild(s);
    });
    mine.then(over, over);
    return mine;
  }
  const opened = ({ m, v, k }, buffer) => ({ m, v, k, buffer, from: attack(buffer) });
  function load(name) {
    if (loading[name]) return loading[name];
    const mine = loading[name] = script(name)
      .then(() => Promise.all(SoundBank[name].notes.map((n) => decode(n.d))))
      .then((buffers) => {
        if (loading[name] !== mine) return;                     // let go in the meantime
        sounds[name] = buffers.map((buffer, i) => opened(SoundBank[name].notes[i], buffer));
        SoundBank[name].notes.forEach((n) => { delete n.d; });  // the packed recording is no longer needed
      })
      .catch(() => { if (loading[name] === mine) delete loading[name]; });      // the song plays without it; prepare() tries again
    return mine;
  }
  /* The recordings the sound effects are made of (EFFECTS in sound.js): only the notes they use, kept from song to song. */
  const effects = {}, clips = {}, cutting = {};                 // name -> numbers of its notes; name -> number -> decoded note; name -> promise
  function clip(name) {
    const missing = () => effects[name].filter((i) => !clips[name][i]);
    if (!missing().length) return null;
    const cut = async () => {
      await (loading[name] || script(name));                    // a song may be loading all of it
      if (!sounds[name]) await script(name);                    // and may have let go of it again
      const mine = missing(), from = sounds[name], packed = !from && SoundBank[name].notes;
      const notes = await Promise.all(mine.map(async (i) => (from ? from[i] || from[0] : opened(packed[i] || packed[0], await decode((packed[i] || packed[0]).d)))));
      mine.forEach((i, k) => { clips[name][i] = notes[k]; });
    }, over = () => { delete cutting[name]; };                  // without it the effect is made another way; prepare() tries again
    return cutting[name] || (cutting[name] = cut().then(over, over));
  }
  /* Everything a song needs, the first levels first; what failed before is tried again. Sounds of the song before are let go.
     next: the song that will follow; of that one only the first level is loaded, after everything else. */
  let wanted = null, after = null;
  const ready = {};                                             // level -> promise
  function prepare(id, next) {
    id = SONGS[id] ? id : Object.keys(SONGS)[0];
    if (!id) return id;
    wanted = id; after = SONGS[next] ? next : null;
    Object.keys(effects).forEach(clip);
    const soon = after ? instruments(after, 0) : [], all = [...ofSong(id), ...soon];
    for (const name of Object.keys({ ...loading, ...SoundBank })) if (!all.includes(name)) {
      if (loading[name] || !effects[name]) delete SoundBank[name];      // what only an effect has asked for is still packed: a later song needs no second download
      delete loading[name]; delete sounds[name];
    }
    let before = Promise.resolve();
    for (let l = 0; l < 5; l++) before = ready[l] = before.then(() => (wanted === id ? Promise.all(instruments(id, l).map(load)) : null));
    ready.next = before.then(() => (wanted === id && after === (next || null) ? Promise.all(soon.map(load)) : null));
    return id;
  }
  if (window.addEventListener) window.addEventListener("online", () => { if (wanted) prepare(wanted, after); });

  /* ---------------- Playing ---------------- */
  let dice = 7;
  const roll = () => { dice = (dice * 16807) % 2147483647; return dice / 2147483647; };
  function room(ac, { size = 2.4, bright = 0.5 } = {}) {
    const n = Math.floor(ac.sampleRate * size), buffer = ac.createBuffer(2, n, ac.sampleRate), r = ac.sampleRate;
    for (let c = 0; c < 2; c++) {
      const x = buffer.getChannelData(c); let low = 0;
      for (let i = 0; i < n; i++) {
        const t = i / n, damp = (0.12 + 0.7 * bright) * Math.pow(1 - t, 2) + 0.03;         // the echo grows darker as it fades
        low += damp * ((roll() * 2 - 1) - low);
        x[i] = low * Math.pow(10, -3 * t) * Math.min(1, i / (0.012 * r)) / Math.sqrt(damp);
      }
      for (const [ms, g] of [[13, 0.5], [21, 0.42], [34, 0.36], [47, 0.28], [62, 0.2]]) { const i = Math.floor((ms + c * 3.7) * r / 1000); if (i < n) x[i] += g; }
    }
    const node = ac.createConvolver(); node.buffer = buffer;
    return node;
  }
  /* The mixing desk of one song on one audio context. */
  function desk(ac, song) {
    const sum = ac.createGain(), echo = room(ac, song.space), wet = ac.createGain(), press = ac.createDynamicsCompressor(), out = ac.createGain(), dip = ac.createGain(), air = ac.createBiquadFilter();
    sum.gain.value = 0.5; wet.gain.value = 0.55;
    press.threshold.value = -16; press.knee.value = 10; press.ratio.value = 3; press.attack.value = 0.008; press.release.value = 0.22;
    air.type = "highshelf"; air.frequency.value = 2600; air.gain.value = 3;                 // a little more air, above all for small speakers
    echo.connect(wet).connect(sum); sum.connect(air).connect(press).connect(out).connect(dip);
    return { ac, sum, echo, out, dip };                          // out: mute and stop; dip: steps back for a sound effect
  }
  /* One level's group of channels: it can fade out while the next level already plays. */
  function group(d, volume) {
    const dry = d.ac.createGain(), send = d.ac.createGain(), strips = new Map();
    dry.gain.value = send.gain.value = volume; dry.connect(d.sum); send.connect(d.echo);
    return {
      strip(p) {
        const key = [p.inst, p.vol, p.pan, p.echo, p.tone].join();
        if (!strips.has(key)) {
          const input = d.ac.createGain(), toEcho = d.ac.createGain(); let x = input;
          input.gain.value = p.vol; toEcho.gain.value = p.echo;
          if (p.tone) { const f = d.ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = p.tone; x = x.connect(f); }
          if (d.ac.createStereoPanner) { const pan = d.ac.createStereoPanner(); pan.pan.value = p.pan; x = x.connect(pan); }
          x.connect(dry); x.connect(toEcho).connect(send);
          strips.set(key, input);
        }
        return strips.get(key);
      },
      fade(t, seconds) { for (const g of [dry.gain, send.gain]) { g.setValueAtTime(volume, t); g.linearRampToValueAtTime(0, t + seconds); } },
      close() { dry.disconnect(); send.disconnect(); },
    };
  }
  const used = {};
  function pick(name, ev, m) {
    if (!sounds[name]) return null;
    if (ev.key) return sounds[name].find((n) => n.k === ev.key) || null;
    const notes = sounds[name].filter((n) => n.k !== "shake");      // the long roll of the suzu only where it is written
    const far = (n) => (m === undefined ? 0 : Math.abs(n.m - m)) + Math.abs(n.v - ev.vel) * (m === undefined ? 10 : 3);
    // only recordings of one pitch take turns: two as far away on either side would change the colour of a repeated note
    const best = Math.min(...notes.map(far)), near = notes.find((n) => far(n) === best), good = notes.filter((n) => far(n) < best + 0.3 && (m === undefined || Math.abs(n.m - near.m) < 1));
    const n = good.length > 1 ? good.filter((x) => x !== used[name])[Math.floor(roll() * (good.length - 1))] : good[0];
    return (used[name] = n);
  }
  /* Plays one event at time t; a beat lasts `beat` seconds. */
  function voice(d, g, ev, t, beat) {
    const p = ev.part, m = ev.m === undefined ? undefined : ev.m + p.tune, n = pick(p.inst, ev, m); if (!n) return;
    const ac = d.ac, sus = SoundBank[p.inst].sus, want = ev.len * beat;
    const rate = Math.pow(2, (m === undefined ? p.tune : m - n.m) / 12) * (1 + (roll() - 0.5) * (m === undefined ? 0.012 : 0.0016));
    const loud = Math.pow(ev.vel, 1.5) * (0.94 + roll() * 0.12), strip = g.strip(p);
    t += roll() * 0.009;
    const whole = (n.buffer.duration - n.from) / rate, tail = Math.min(0.7, whole * 0.35);
    const release = p.release || (sus ? 0.28 : 0.12), ends = sus || p.damp || ev.fall ? t + want : Infinity;
    /* A held note longer than its recording is carried on by a second one that fades in under the first. */
    for (let start = t, first = true, k = 0; k < 12; k++) {
      const src = ac.createBufferSource(), a = ac.createGain(), skip = first ? 0 : Math.min(0.5, whole * 0.2);
      const stop = start + whole - skip, last = stop - tail >= ends || !sus;
      src.buffer = n.buffer; src.playbackRate.setValueAtTime(rate, start);
      if (first && ev.slide) { src.playbackRate.setValueAtTime(rate * Math.pow(2, -ev.slide / 12), start); src.playbackRate.setValueAtTime(rate * Math.pow(2, -ev.slide / 12), start + 0.05); src.playbackRate.linearRampToValueAtTime(rate, start + 0.17); }
      if (last && ev.fall) { src.playbackRate.setValueAtTime(rate, Math.max(start, ends - 0.12)); src.playbackRate.linearRampToValueAtTime(rate * 0.84, ends + release); }
      const rise = first ? p.attack || 0 : tail, low = p.swell && sus ? 0.45 : 1, level = (at) => loud * (low + (1 - low) * Math.min(1, Math.max(0, (at - t) / Math.max(0.2, want))));
      if (rise) { a.gain.setValueAtTime(0, start); a.gain.linearRampToValueAtTime(level(start + rise), start + rise); } else a.gain.setValueAtTime(level(start), start);
      const hold = Math.max(start + rise + 0.01, Math.min(ends, stop));
      if (low < 1) a.gain.linearRampToValueAtTime(level(hold), hold);
      if (ends < stop) { a.gain.setValueAtTime(level(hold), hold); a.gain.linearRampToValueAtTime(0, hold + release); }
      src.connect(a).connect(strip);
      src.start(start, n.from + skip * rate);
      src.stop(Math.min(stop + 0.05, ends < stop ? hold + release + 0.02 : Infinity));
      if (last) break;
      start = stop - tail; first = false;
    }
  }

  /* ---------------- The running song ---------------- */
  const LOUD = 0.8, AHEAD = 0.35;
  let ac = null, now = null, muted = false, timer = null, level = 0;      // now: { id, desk, run }
  let volume = 1;                                               // what the player has set, see settings.js
  const silent = () => muted || !volume;
  const loudness = () => (silent() ? 0 : LOUD * volume * volume);      // squared: half of the way sounds about half as loud
  let dying = null;                                             // the desk of a song that fades out
  const loop = (run, pass, at) => Object.assign(run, { pass, at, i: 0, bar: -1, score: compose(now.id, run.level, pass), until: Infinity });
  function begin(l, at) { const run = { level: l }; loop(run, 0, at); run.group = group(now.desk, run.score.volume); return run; }
  function tick() {
    if (!now || !now.run) return;
    const t = ac.currentTime, run = now.run, beat = () => 60 / run.score.bpm;
    // after a stall, carry on from here instead of playing every missed note at once
    const next = run.i < run.score.events.length ? run.at + run.score.events[run.i].beat * beat() : run.at + run.score.beats * beat();
    if (next < t - 0.1) { run.at += t + 0.05 - next; if (run.until < Infinity) run.until += t + 0.05 - next; }
    for (;;) {
      const s = run.score, ev = s.events[run.i], end = Math.min(run.at + s.beats * beat(), run.until), at = ev ? run.at + ev.beat * beat() : end;
      if (Math.min(at, end) > t + AHEAD) return;
      if (ev && at < end - 1e-4) {
        // an instrument that arrives late joins in at the next bar line, not in the middle of its phrase
        const bar = Math.floor(ev.beat / s.meter + 1e-6);
        if (bar !== run.bar) { run.bar = bar; run.band = new Set(Object.keys(sounds)); }
        if (!silent() && run.band.has(ev.part.inst)) voice(now.desk, run.group, ev, at, beat());
        run.i++; continue;
      }
      if (end !== run.until) {
        loop(run, run.pass + 1, end);
        if (run.level !== level) run.until = end + beat() * run.score.meter;      // called for in the last moment of the loop
        continue;
      }
      // the bar is over: on to the next level
      run.group.fade(end, 1.2); setTimeout(() => run.group.close(), 6000);
      now.run = begin(level, end);
      tick(); return;
    }
  }
  /* Half of the instruments, one with a melody among them: enough to begin with. */
  function enough(id, l) {
    const all = instruments(id, l), there = all.filter((n) => sounds[n]);
    return there.length * 2 >= all.length && there.some((n) => sounds[n][0].m !== undefined);
  }
  const hush = (time) => { if (dying) dying.out.gain.setTargetAtTime(0, dying.ac.currentTime, time); };
  return {
    tick, compose, instruments, prepare, load, sounds,
    files: (id) => (id ? ofSong(id) : Object.keys(effects)).map(fileOf),      // for offline.js; without a song those of the effects
    /* Loads what these effects are made of and holds on to it */
    keep(lists) {
      for (const [name, { notes = [0] }] of lists.flat()) { effects[name] = [...new Set([...(effects[name] || []), ...notes])]; clips[name] = clips[name] || {}; }
      return Promise.all(Object.keys(effects).map(clip));
    },
    clips,
    audible: () => !silent(),
    loaded: () => ready.next || Promise.resolve(),              // the wanted song is there, or as much of it as can be had
    /* Starts the song of this boss with its first level, as soon as its sounds are there; on a slow connection with half of them.
       While the browser still holds the sound back, its clock stands still: the song then waits at its first note. */
    start(context, id, next) {
      if (!context) return;
      hush(0.08); this.stop(now && now.id === "title" ? 1 : 0.3); ac = context; level = 0; id = prepare(id, next); if (!id) return;
      const mine = now = { id, desk: desk(ac, SONGS[id]), run: null };
      mine.desk.out.gain.value = loudness(); mine.desk.dip.connect((typeof Audio0 === "object" && Audio0.ctx === ac && Audio0.out) || ac.destination);
      const go = () => { if (now !== mine || mine.run) return; mine.run = begin(level, ac.currentTime + 0.15); if (!timer) timer = setInterval(tick, 40); };
      const early = () => { if (now !== mine || mine.run) return; if (enough(id, level)) go(); else setTimeout(early, 1000); };
      ready[0].then(go, go); setTimeout(early, 4000);
    },
    /* The next enemy: the music rises to its level at the next bar line. */
    level(n) {
      level = n; if (now) prepare(now.id);
      if (!now || !now.run || now.run.level === n) return;
      const run = now.run, bar = 60 / run.score.bpm * run.score.meter, from = ac.currentTime + AHEAD + 0.05;
      run.until = run.at + Math.max(1, Math.ceil((from - run.at) / bar)) * bar;
    },
    mute(m) { muted = m; if (m) hush(0.05); if (now) now.desk.out.gain.setTargetAtTime(loudness(), ac.currentTime, 0.05); },
    /* 0 to 1; a song that dies away goes on to do so, but at 0 it ends at once */
    setVolume(v) {
      if (v === volume) return;
      volume = v; if (!v) hush(0.05);
      if (now) now.desk.out.gain.setTargetAtTime(loudness(), ac.currentTime, 0.05);
    },
    /* Steps back quickly for a sound effect and comes back softly; mute, stop and level work on other knobs. */
    duck(seconds = 0.5) {
      if (!now) return;
      const g = now.desk.dip.gain, t = ac.currentTime, v = g.value;
      g.cancelScheduledValues(t); g.setValueAtTime(v, t); g.setTargetAtTime(0.35, t, 0.02); g.setTargetAtTime(1, t + seconds, 0.16);
    },
    /* The duel is over: the song dies away. */
    stop(seconds = 0.3) {
      if (!now) return;
      const { desk: d } = now; now = null; dying = d; clearInterval(timer); timer = null;
      d.out.gain.cancelScheduledValues(ac.currentTime); d.out.gain.setTargetAtTime(0, ac.currentTime, seconds / 4);
      setTimeout(() => { d.dip.disconnect(); if (dying === d) dying = null; }, seconds * 1000 + 500);
    },
    playing: () => (now && now.run ? { id: now.id, level: now.run.level, pass: now.run.pass } : null),
    /* For the tools: one or more passes of a level into an offline context. */
    render(offline, id, l, passes = 1) {
      const d = desk(offline, SONGS[id]), all = []; let at = 0.1, g = null, i = 0; d.out.gain.value = LOUD; d.dip.connect(offline.destination);
      for (let p = 0; p < passes; p++) { const s = compose(id, l, p), beat = 60 / s.bpm; g = g || group(d, s.volume); all.push(...s.events.map((ev) => [ev, at + ev.beat * beat, beat])); at += s.beats * beat; }
      // bit by bit, as in the game: thousands of waiting notes would slow the rendering down
      const more = (t) => { while (i < all.length && all[i][1] < t + 1) voice(d, g, ...all[i++]); };
      more(0); for (let t = 0.5; t < at; t += 0.5) offline.suspend(t).then(() => { more(t); offline.resume(); });
      return offline.startRendering();
    },
  };
})();
