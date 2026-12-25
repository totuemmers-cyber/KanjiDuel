/* 伊邪那美, Izanami, mother of the islands, queen of the dead. E flat minor, seven slow quarters to the bar, 4 + 3:
   four heavy steps forward, three quick looks back.
   THE GROUND is the way itself: four steps down, three back up, Eb Db Cb Bb | Cb Db Eb. It lies under all her anger, on any step of the scale.
   THE LULLABY, G flat major, hardly more than a cradle: Db Eb Db - Bb Ab | Bb Ab Gb. She once sang it to the islands.
   THE CHASE is the same tune seen from the other side of the boulder. The boulder is the note A flat: every step up becomes a step down, major
   becomes minor (Db>Eb, Eb>Db, Bb>Gb, Ab>Ab, Gb>Bb), and two bars of lullaby are run through in one: Eb Db Eb Gb Ab | Gb Ab Bb.
   Slowly, bar for bar, it is called THE MIRROR: her other face, still quiet, at N5 and N4.
     Harmony   lullaby  Gb Ebm | Gb/Db Cb | Gb/Bb Cb | Gb/Db Db ‖ Gb Ebm | Abm7 Db | Abm7/Eb Db | Gb     (in the dark it ends on Ebm)
               mirror   Ebm Cb | Cb Gb/Bb | Abm Bbm | Cb Fb        chase: the ground, closing Ab Gb F Fb | Eb
     The cold draught is F flat, the chord on it always falls to E flat.
   THE OATHS: a thousand die, fifteen hundred are born. Six blows low down in every bar and nine notes above them, 3 against 2 all through:
   six triplets against the four steps, then three steps against two long blows.
     N5  the descent: steps, drops, wind; he hums the lullaby on a recorder, the mirror looks at him out of the dark
     N4  her voice behind the door: the lullaby in its own light, viola and organ; below, the mirror; a muted trumpet speaks from behind
     N3  he lights the comb: shimmer, the lullaby once in full, then its last chord is the wrong one. Silence. The chase begins
     N2  uphill: chase, the hags cackling (snare, slit drum), one breath in which she still sings, then the head climbs step by step
     N1  the boulder: the last stretch, begun by all in unison; it falls shut; one bar she, one bar he; the oaths; at last lullaby and chase at the same time */
"use strict";
(() => {
  /* ---------------- The two faces ---------------- */
  // one step is a quarter
  const L1 = "Db5:2 Eb5 Db5 Bb4:2 Ab4 | Bb4:3 Ab4 Gb4:3 | Db5:2 Eb5 Db5 Gb5!:2 Eb5 | Db5:4 Ab4:3";
  const L2 = "Db5:2 Eb5 Db5 Bb4:2 Ab4 | Cb5:3 Bb4 Ab4:2 Gb4 | Ab4:2 Bb4 Cb5 Bb4:2 Ab4 | Gb4:5 .:2";
  const M1 = "Eb4:2 Db4 Eb4 Gb4:2 Ab4 | Gb4:3 Ab4 Bb4:3 | Eb4:2 Db4 Eb4 Bb3!:2 Db4 | Eb4:4 Ab4:3";
  const HUM = L1.replace("Gb5!", "Gb5,");                       // for the recorder, whose high notes ring out by themselves
  // below the lullaby, moving where it rests; above it, for a recorder
  const S1 = "Gb4:4 Eb4:2 Eb4 | Db4:2 Eb4 Db4 Eb4:3 | Bb4:4 Cb5:2 Gb4 | Gb4:2 Ab4 Bb4 F4:3", S2 = "Gb4:4 Eb4:2 Eb4 | Eb4:4 Db4:3 | Eb4:3 Gb4 F4:3 | Db4:5 .:2";
  const R1 = "Gb5:4 .:3 | .:4 Eb5 Gb5 Eb5 | .:7 | .:2 Gb5 Bb5 Ab5 F5 Db5", R2 = "Gb5:4 .:3 | .:4 Db5 Eb5:2 | Eb5:4 F5:3 | Db5 Eb5 Db5 Bb4:2 .:2";
  /* The chase, one step an eighth, and what goes with it, one step a quarter: k the voice above, h held notes inside, b the bass */
  const split = (text) => text.split(" | "), CHASE = {
    m: split("Eb4!:3 Db4 Eb4:2 Gb4 Ab4 Gb4!:2 Ab4!:2 Bb4!:2 | Eb4!:3 Db4 Eb4:2 Bb3 Db4 Eb4!:4 Ab4!:2 | Eb4!:3 Db4 Eb4:2 Gb4 Ab4 F4!:2 Gb4!:2 Ab4 Bb4 | Ab4!:3 Gb4 F4:2 Gb4 Ab4 Bb4!:6"),
    k: split("Bb4:2 Cb5 Bb4 Eb5 F5 Gb5 | Bb4:2 Cb5 Db5 Eb5:2 Fb5 | Gb5:2 Eb5 Db5 Db5 Eb5 F5 | Eb5:2 Db5 Cb5 Gb5:2 F5"),
    h: split("Gb3+Eb4:4 Gb3+Eb4 Ab3+F4 Bb3+Gb4 | Gb3+Eb4:4 Ab3+Eb4:2 Ab3+Fb4 | Gb3+Eb4:4 Ab3+Db4 Bb3+Eb4 Ab3+Db4 | Cb4+Eb4:2 Ab3+Db4 Ab3+Cb4 Gb3+Eb4:2 F3+Db4"),
    b: split("Eb2 Db2 Cb2 Bb1 Cb2 Db2 Eb2 | Eb2 Db2 Cb2 Bb1 Ab1:2 Fb2 | Eb2 Db2 Cb2 Bb1 Db2 Eb2 F2 | Ab2 Gb2 F2 Fb2 Eb2:2 Bb1"),
  };
  /* Moves a phrase by steps of the scale; the names of the notes already stand in the order of the keys. */
  const SCALE = ["Cb", "Db", "Eb", "F", "Gb", "Ab", "Bb"];
  const up = (text, n) => text.replace(/([A-G]b?)(\d)/g, (_, k, o) => { const i = SCALE.indexOf(k === "Fb" ? "F" : k) + n; return SCALE[((i % 7) + 7) % 7] + (Number(o) + Math.floor(i / 7)); });
  const cold = (text) => text.replace(/F(\d)/g, "Fb$1");
  /* The bars of a chase, by name: 1-4 its own four; G A B D the first bar on Gb, Ab, Bb, Db; Z the way back, Cb and Db. */
  const head = (n, low = 0) => ({ m: up(CHASE.m[0], n), k: up(CHASE.k[0], n > 3 ? n - 7 : n), h: up(CHASE.h[0], n > 4 ? n - 7 : n), b: up(CHASE.b[0], n + low) });
  const own = (i) => ({ m: CHASE.m[i], k: CHASE.k[i], h: CHASE.h[i], b: CHASE.b[i] }), A = head(3), G = head(2);
  const WAY = { 1: own(0), 2: own(1), 3: own(2), 4: own(3), G: { ...G, b: "Gb2 Gb2 Eb2 Db2 Eb2 F2 Gb2" }, A: { m: A.m, k: "Eb5:2 Fb5 Eb5 Ab5 Gb5 Ab5", h: cold(A.h), b: cold(A.b) }, B: head(4), D: head(6, -7),
    Z: { m: "Eb5!:3 Db5 Eb5:2 Gb5 Eb5 Ab5!:2 F5!:2 Db5!:2", k: "Gb4:2 Cb5 Eb5 F5 Ab5 F5", h: "Gb3+Eb4:4 Ab3+F4:3", b: "Cb2:4 Db2:2 Db2" } };
  const way = (names, what) => names.split(" ").map((n) => WAY[n][what]).join(" | ");

  /* Both at once: the lullaby has it her way, chase and bass bend a little so that every beat is a chord. */
  const BOTH = {
    m: "Eb4!:3 Db4 Eb4:2 Gb4 Ab4 Gb4!:2 Ab4!:2 Bb4!:2 | Eb4!:3 Db4 Eb4:2 Bb3 Db4 Eb4!:4 Ab4!:2 | Eb4!:3 Db4 Eb4:2 Gb4 Ab4 Gb4!:2 Ab4!:2 Bb4!:2 | Ab4!:3 Gb4 F4:2 Gb4 Ab4 F4!:2 Gb4!:2 Ab4!:2"
      + " | Eb4!:3 Db4 Eb4:2 Gb4 Ab4 Gb4!:2 Ab4!:2 Bb4!:2 | Eb4!:3 Db4 Eb4:2 Bb3 Db4 Eb4!:4 Gb4!:2 | Eb4!:3 Db4 Eb4:2 Gb4 Ab4 F4!:2 Gb4!:2 Ab4!:2 | Bb4!:3 Ab4 Gb4:2 Ab4 Bb4 Cb5!:2 Bb4!:2 Ab4!:2",
    b: "Eb2 Db2 Cb2 Bb1 Gb2 F2 Eb2 | Gb2 F2 Eb2 Db2 Cb2:2 Ab1 | Eb2 Db2 Cb2 Bb1 Cb2 Db2 Eb2 | Db2 Db2 Db2 Db2 Db2:2 F2 | Gb2 F2 Eb2 Db2 Eb2 F2 Gb2 | Ab2 Gb2 Eb2 Db2 Cb2:2 Bb1 | Ab2 Ab2 Gb2 Cb2 Bb1 Eb2 Db2 | Eb2 Db2 Cb2 Bb1 Ab1 Bb1 Db2",
    h: "Gb3+Eb4:4 Bb3+Db4 Ab3+Db4 Gb3+Eb4 | Bb3+Db4:2 Gb3+Bb3 Ab3+Db4 Gb3+Eb4:2 Cb4+Eb4 | Gb3+Eb4:4 Gb3+Eb4 Ab3+Db4 Gb3+Eb4 | Ab3+Db4:7 | Bb3+Db4:2 Gb3+Eb4 Gb3+Db4 Gb3+Eb4 Ab3+Db4 Bb3+Db4 | Cb4+Eb4:2 Gb3+Eb4 Gb3+Db4 Ab3+Eb4:2 Gb3+Db4 | Cb4+Eb4:2 Bb3+Db4 Gb3+Eb4 Bb3+Db4 Gb3+Eb4 Ab3+Db4 | Gb3+Eb4:4 Cb4+Eb4 Bb3+Db4 Ab3+Db4",
  };
  /* The oaths; u: one step a third of a beat; d: one step an eighth */
  const OATH = {
    u: "Bb4!:2 Ab4:2 Bb4:2 Db5!:2 Bb4:2 Db5:2 Gb5!:3 Eb5:3 Db5:3 | Cb5!:2 Bb4:2 Cb5:2 Eb5!:2 Cb5:2 Eb5:2 Ab5!:3 Fb5:3 Eb5:3 | Eb5!:2 Db5:2 Eb5:2 F5!:2 Eb5:2 F5:2 Gb5!:3 Eb5:3 F5:3 | Gb5!:2 F5:2 Gb5:2 Ab5!:2 Gb5:2 Ab5:2 Bb5!:3 Ab5:3 F5:3",
    d: "Eb2!:2 Eb2:2 Db2!:2 Db2:2 Cb2!:3 Bb1:3 | Ab2!:2 Ab2:2 Gb2!:2 Gb2:2 Fb2!:3 Eb2:3 | Cb2!:2 Cb2:2 Db2!:2 Db2:2 Eb2!:3 F2:3 | Gb2!:2 Gb2:2 Ab2!:2 Ab2:2 Bb1!:3 Bb1:3",
    h: "Gb3+Eb4:8 Gb3+Eb4:3 Gb3+Db4:3 | Cb4+Eb4:8 Ab3+Fb4:3 Ab3+Cb4:3 | Gb3+Eb4:4 Ab3+F4:4 Bb3+Gb4:3 Ab3+Db4:3 | Bb3+Db4:4 Cb4+Eb4:4 Bb3+F4:6",
  };
  /* The hags: her call bent out of shape, on E flat and the cold F flat */
  const HAGS = { m: "Db5!:2 Eb5 Db5 Fb5!:2 Eb5 | Cb5!:2 Db5 Cb5 Fb5!:2 Eb5 | Db5!:2 Eb5 Db5 Cb5!:2 Db5 | Eb5!:4 F5:3", h: "Gb3+Eb4:4 Ab3+Fb4:2 Gb3+Eb4 | Ab3+Cb4:2 Ab3+Fb4 Ab3+Eb4 Ab3+Fb4:2 Gb3+Eb4 | Gb3+Eb4:4 Ab3+Eb4:2 Bb3+Db4 | Gb3+Eb4:4 Ab3+F4:3",
    b: "Eb2 Db2 Cb2 Bb1 Fb2:2 Eb2 | Ab2 Gb2 Fb2 Eb2 Fb2:2 Eb2 | Eb2 Db2 Cb2 Bb1 Ab1:2 Bb1 | Cb2 Cb2 Cb2 Cb2 Db2 Db2 Db2" };

  /* ---------------- The harmony of the slow bars: a chord for the steps, a chord for the looks ---------------- */
  const LIGHT1 = "Gb Ebm | Gd Cb | Gx Cb | Gd Db", LIGHT2 = "Gb Ebm | A7 Do | E7 Db | Gb Gb", DARK1 = "Ebm Ebm | Gx Cb | Gb Cb | Db Db", DARK2 = "Ebm Ebm | A7 Do | E7 Db | Ebm Ebm", MIRROR = "Ebm Cb | Cb Gx | Abm Bbm | Cb Fb";
  //  piano a-f | organ | drops of water a-d | bass
  const CHORDS = {
    Gb: ["Gb2 Db3 Gb3 Bb3 Db4 Gb4", "Gb3+Bb3+Db4", "Db5 Gb5 Bb5 Db6", "Gb2"], Gx: ["Bb1 Gb2 Db3 Gb3 Bb3 Db4", "Gb3+Bb3+Db4", "Db5 Gb5 Bb5 Db6", "Bb1"], Gd: ["Db2 Bb2 Db3 Gb3 Bb3 Db4", "Gb3+Bb3+Db4", "Db5 Gb5 Bb5 Db6", "Db2"],      // on Gb, Bb, Db
    Ebm: ["Eb2 Bb2 Eb3 Gb3 Bb3 Eb4", "Gb3+Bb3+Eb4", "Eb5 Gb5 Bb5 Eb6", "Eb2"], Cb: ["Cb2 Gb2 Cb3 Eb3 Gb3 Cb4", "Gb3+Cb4+Eb4", "Eb5 Gb5 Cb6 Eb6", "Cb2"], Fb: ["Fb2 Cb3 Fb3 Ab3 Cb4 Fb4", "Ab3+Cb4+Fb4", "Fb5 Ab5 Cb6 Fb6", "Fb2"],
    Db: ["Db2 Ab2 Db3 F3 Ab3 Db4", "Ab3+Db4+F4", "Db5 F5 Ab5 Db6", "Db2"], Do: ["Db2 Ab2 Db3 Ab3 Db4 Eb4", "Ab3+Db4+Eb4", "Db5 Eb5 Ab5 Db6", "Db2"], Bbm: ["Bb1 F2 Bb2 Db3 F3 Bb3", "F3+Bb3+Db4", "Db5 F5 Bb5 Db6", "Bb1"],
    Abm: ["Ab2 Eb3 Ab3 Cb4 Eb4 Ab4", "Ab3+Cb4+Eb4", "Eb5 Ab5 Cb6 Eb6", "Ab2"], A7: ["Ab2 Eb3 Gb3 Ab3 Eb4 Gb4", "Gb3+Ab3+Eb4", "Eb5 Gb5 Ab5 Eb6", "Ab2"], E7: ["Eb2 Ab2 Eb3 Gb3 Ab3 Eb4", "Gb3+Ab3+Eb4", "Eb5 Gb5 Ab5 Eb6", "Eb2"],      // left open, so that the tune may pass
  };
  const KEYS = 0, PIPES = 1, DROPS = 2, ROOT = 3;

  /* ---------------- Helpers ---------------- */
  const Q = { step: 1 }, oct = (text, n) => text.replace(/([A-G]b?)(\d)/g, (_, k, o) => k + (Number(o) + n)), bars = (text, a, z) => split(text).slice(a, z).join(" | ");
  const slow = (part, bar, text, vel = 0.7, o = {}) => part.play(bar, text, { step: 1, vel, ...o }), fast = (part, bar, text, vel = 0.7, o = {}) => part.play(bar, text, { step: 0.5, vel, ...o });
  /* A figure for each bar, 14 eighths, the letters standing for the notes of the chord; several figures take turns. */
  const figure = (part, column, bar, harmony, shapes, vel, o = {}) => split(harmony).forEach((pair, i) => {
    const [x, y] = pair.split(" "), list = [].concat(shapes), words = list[i % list.length].split(" ");
    part.play(bar + i, words.map((w, k) => w.replace(/[a-f]/g, (c) => CHORDS[k * 14 < 8 * words.length ? x : y][column].split(" ")["abcdef".indexOf(c)])).join(" "), { step: 7 / words.length, vel, ...o });
  });
  const hold = (part, column, bar, harmony, vel, o = {}) => split(harmony).forEach((pair, i) => { const [x, y] = pair.split(" ").map((c) => CHORDS[c][column]); part.play(bar + i, x === y ? `${x}:7` : `${x}:4 ${y}:3`, { step: 1, vel, ...o }); });
  /* The runner: every beat of a bass line in quicker notes; a the note itself, b an octave higher, . rest. */
  const run = (part, bar, line, shapes, vel, o = {}) => split(line).forEach((text, i) => {
    const beats = text.split(" ").flatMap((w) => { const [n, times = 1] = w.split(":"); return Array(Number(times)).fill(n); }), list = [].concat(shapes);
    const words = beats.flatMap((n, k) => { const s = list[(i * 7 + k) % list.length].split(" "); return s.map((w) => [w.replace(/[ab]/g, (c) => (c === "a" ? n : oct(n, 1))), 1 / s.length]); });
    part.play(bar + i, words.map(([w, len]) => `${w}:${len}`).join(" "), { step: 1, vel, ...o });
  });
  /* The players of a level. A part is opened with its first note, so that no level loads an instrument it does not play. */
  const players = (S, book) => Object.fromEntries(Object.entries(book).map(([key, [inst, vol, pan, echo, more = {}]]) => {
    let p; const act = (how) => (...x) => (p = p || S.part(inst, { vol, pan, echo, ...more }))[how](...x);
    return [key, { play: act("play"), hits: act("hits"), note: act("note") }];
  }));
  const span = (a, z, by = 1) => { const l = []; for (let b = a; b < z; b += by) l.push(b); return l; };
  const EARTH = { tune: 2 };                                    // the didgeridoo, from Db up to Eb
  const wind = (sea, list, vel = 0.7) => list.forEach((b, i) => sea.note(b, 0, i % 2 ? "wave2" : "wave", 7, { vel }));

  /* ---------------- N5: the descent ---------------- */
  const descent = (S, p) => {
    S.tempo(84); S.bars(14); S.volume(0.83);
    const { recorder, viola, organ, bow, piano, didge, sea, drops, bell, trumpet, frame, odaiko } = players(S, {
      recorder: ["recorder", 0.85, 0.15, 0.5, { attack: 0.05 }], viola: ["viola", 0.82, -0.2, 0.45, { attack: 0.12, release: 0.6 }], organ: ["organ", 0.26, 0, 0.45, { attack: 0.6, release: 1 }], bow: ["bowvibes", 0.16, 0.4, 0.6, { release: 1.2 }],
      piano: ["piano", 0.7, -0.25, 0.4], didge: ["didge", 0.45, 0.05, 0.35, EARTH], sea: ["sea", 0.3, 0.3, 0.4], drops: ["handchime", 0.55, 0.45, 0.8], bell: ["tubular", 0.75, -0.4, 0.6], trumpet: ["mutetrumpet", 0.4, -0.55, 0.8, { attack: 0.1 }], frame: ["framedrum", 0.7, -0.1, 0.45], odaiko: ["odaiko", 1.1, 0, 0.5] });
    // four steps down, three drops from the roof
    slow(piano, 0, "Eb2+Eb3 Db2+Db3 Cb2+Cb3 Bb1+Bb2 .:3 | Eb2+Eb3 Db2+Db3 Cb2+Cb3 Bb1+Bb2 .:3", 0.62); slow(piano, 13, "Eb2+Eb3 Db2+Db3 Cb2+Cb3 Bb1+Bb2 .:3", 0.58);
    drops.play(0, ". . . . . . . . Bb5 . Gb5 . Eb5 . | . . . Eb6 . . . . Gb5, . Ab5, . Bb5 .", { vel: 0.62 }); drops.play(13, ". . . . . . . . Bb5 . Gb5 . Bb4 .", { vel: 0.6 });
    slow(trumpet, 1, p % 2 ? ".:4 Bb4 Cb5 Bb4" : ".:4 Db5 Eb5 Db5", 0.6);
    frame.hits([0, 1, 13], "x... o... x... o... ............"); frame.hits(span(2, 13), "x... o... x... o... o... .... ..o.", { vel: 0.9 }); odaiko.hits([0, 2, 6, 10], "x..........................."); odaiko.hits([4, 8, 12], "o...........................");
    wind(sea, [0, 5, 9, 12]); didge.note([0, 2, 6, 10], 0, "drone", 7, { vel: 0.7 }); bell.note([0, 6], 0, "Eb4", 7, { vel: 0.6 }); bell.note(9, 4, "Ab4", 3, { vel: 0.45 });
    // he hums; the walls hum with him
    const [first, last] = [[recorder, recorder], [viola, recorder], [recorder, viola], [trumpet, recorder]][p];
    slow(first, 2, first === recorder ? HUM : L1, first === trumpet ? 0.95 : 0.7); figure(piano, KEYS, 2, DARK1, ["a . b . c . b . a . . . c .", "a . b . d . c . a . b . . ."], 0.5); hold(organ, PIPES, 2, DARK1, 0.6);
    figure(drops, DROPS, 2, DARK1, [". . . . c . . . . . b . . a", ". . . . . . . d . . . b . ."], 0.5); slow(bow, 2, "Bb5:7 | Bb5:4 Gb5:3 | Bb5:4 Cb6:3 | Ab5:7", 0.7);
    // the mirror
    slow(p === 1 ? recorder : viola, 6, p === 1 ? M1.replace("Bb3!:2", "Bb4:2") : M1, 0.8); if (p > 1) slow(recorder, 6, ".:4 Eb5 Gb5 Eb5 | .:4 Db5:3 | .:7 | Gb5:4 Fb5:3", 0.5);
    figure(piano, KEYS, 6, MIRROR, ["a . . b . c . . a . . . b ."], 0.55); hold(organ, PIPES, 6, MIRROR, 0.64); slow(bow, 6, "Gb5:7 | Gb5:7 | Eb5:4 Db5:3 | Eb5:4 Fb5:3", 0.75); figure(drops, DROPS, 6, MIRROR, [". . . c . . . . . . . . b .", ". . . . . b . . . . c . . ."], 0.48);
    // the lullaby comes home, but home is dark now
    slow(last, 10, L2, 0.74); if (p !== 1) slow(last === viola ? recorder : viola, 10, last === viola ? bars(R2, 0, 3) : bars(S2, 0, 3), 0.55); hold(organ, PIPES, 10, bars(DARK2, 0, 3), 0.62); slow(organ, 13, "Gb3+Eb4:7", 0.6); slow(bow, 10, "Bb5:7 | Ab5:7 | Ab5:7 | Bb5:7", 0.7);
    figure(piano, KEYS, 10, bars(DARK2, 0, 3), ["a . b . c . d . a . b . c .", "a . b . d . c . a . b . c ."], 0.54); figure(drops, DROPS, 10, bars(DARK2, 0, 3), [". . . . c . . . . . b . . a", ". . . . . . . d . . . b . ."], 0.48);
  };

  /* ---------------- N4: her voice behind the door ---------------- */
  const door = (S, p) => {
    S.tempo(98); S.bars(16); S.volume(0.75);
    const { recorder, viola, second, organ, bow, piano, didge, sea, drops, bell, trumpet, horn, tuba, frame, odaiko, slit } = players(S, {
      recorder: ["recorder", 0.62, 0.35, 0.45, { attack: 0.04 }], viola: ["viola", 1.05, -0.15, 0.4, { attack: 0.08, release: 0.5 }], second: ["viola", 0.5, 0.25, 0.4, { attack: 0.12, release: 0.5 }], organ: ["organ", 0.3, 0, 0.4, { attack: 0.25, release: 0.7 }], bow: ["bowvibes", 0.17, 0.45, 0.55, { release: 1 }],
      piano: ["piano", 0.6, -0.3, 0.32], didge: ["didge", 0.45, 0.05, 0.3, EARTH], sea: ["sea", 0.28, 0.35, 0.4], drops: ["handchime", 0.55, 0.5, 0.65], bell: ["tubular", 0.75, -0.45, 0.55], trumpet: ["mutetrumpet", 0.5, -0.5, 0.7, { attack: 0.05 }], horn: ["horn", 1.1, 0.2, 0.45, { attack: 0.05 }], tuba: ["tuba", 0.5, 0, 0.25, { attack: 0.08 }],
      frame: ["framedrum", 0.75, -0.1, 0.35], odaiko: ["odaiko", 1, 0, 0.4], slit: ["logdrum", 0.8, 0.3, 0.4] });
    const ROCK = ["a b c d e d c b a c d e d c", "a b d e f e d b a c e d c b"], WALK = "x... o.o. x... o.o. ", all = `${LIGHT1} | ${LIGHT2} | ${MIRROR} | ${LIGHT2.replace(/Gb Gb$/, "Gb Db")}`;
    frame.hits(span(0, 16, 2), `${WALK} o... o... ..o.`); frame.hits(span(1, 16, 2), `${WALK} o... o... o.oo`); odaiko.hits([0, 4, 8, 12], "x....... o....... o..........."); odaiko.hits([2, 6, 10, 14], "o....... o....... ............");
    slit.hits(span(1, 8, 2), "................ ..x...o...o.", { vel: 0.8 }); slit.hits(span(12, 16), "......o.......o. ..x...o...o.", { vel: 0.8 });
    wind(sea, [0, 8, 13], 0.6); bell.note([0, 12], 0, "Gb4", 7, { vel: 0.55 }); bell.note(8, 0, "Eb4", 7, { vel: 0.65 }); bell.note(11, 4, "Ab4", 3, { vel: 0.5 }); didge.note([8], 0, "drone", 7, { vel: 0.75 });
    figure(piano, KEYS, 0, `${LIGHT1} | ${LIGHT2}`, ROCK, 0.58); figure(piano, KEYS, 8, MIRROR, ["a . b . c . b . a . b . c .", "a . b . c . d . a . c . b ."], 0.62); figure(piano, KEYS, 12, bars(all, 12, 16), ROCK, 0.64);
    hold(organ, PIPES, 0, all, 0.62); hold(tuba, ROOT, 4, bars(all, 4, 16), 0.6);
    // she sings
    const [sings, then] = [[viola, viola], [recorder, viola], [trumpet, viola], [viola, horn]][p], own = (who, t) => (who === horn ? oct(t, -1) : t), force = (who) => (who === viola ? 0.72 : who === horn ? 0.85 : 0.95);
    slow(sings, 0, sings === recorder ? HUM : own(sings, L1), force(sings)); slow(then, 4, own(then, L2), force(then)); slow(bow, 0, "Bb5:7 | Bb5:4 Gb5:3 | Bb5:4 Cb6:3 | Bb5:4 Ab5:3 | Bb5:7 | Ab5:7 | Ab5:7 | Gb5:7", 0.7);
    if (p % 2 === 0) slow(sings === viola ? recorder : second, 1, sings === viola ? bars(R1, 1, 4) : bars(S1, 1, 4), 0.62); slow(then === horn ? viola : recorder, 4, then === horn ? S2 : R2, 0.62); if (then !== horn) slow(second, 4, S2, 0.6);
    figure(drops, DROPS, 0, all, [". . . b . . . c . . d . . .", ". . b . . . . . . c . . a ."], 0.5);
    // do not look: the mirror under the door, the trumpet at his shoulder
    slow(horn, 8, M1, 0.8); slow(p === 1 ? recorder : trumpet, 8, p % 2 ? ".:5 Gb5 Eb5 | .:7 | .:4 F5 Eb5 Db5 | .:2 Gb5 Eb5 Fb5:3" : ".:5 Eb5 Gb5 | .:7 | .:4 Db5 Eb5 F5 | .:2 Eb5 Gb5 Fb5:3", 0.7); slow(bow, 8, "Gb5:7 | Gb5:7 | Eb5:4 Db5:3 | Eb5:4 Fb5:3", 0.8); slow(second, 8, "Bb3:4 Eb4:3 | Eb4:4 Db4:3 | Cb4:4 F4:3 | Gb4:4 Fb4:3", 0.5);
    // and once more, all doors half open
    slow(viola, 12, L2.replace("Gb4:5 .:2", "Gb4:4 F4:3"), 0.8); slow(recorder, 12, p > 1 ? R2.replace("Bb4:2 .:2", "Bb4 Ab4:3") : L2.replace("Gb4:5 .:2", "Gb4:4 Ab4:3"), p > 1 ? 0.68 : 0.6); slow(horn, 12, oct(S2, -1).replace("Db3:5 .:2", "Bb3:4 Ab3:3"), 0.5); slow(bow, 12, "Bb5:7 | Ab5:7 | Ab5:7 | Gb5:4 Ab5:3", 0.75);
  };

  /* ---------------- N3: he lights the comb ---------------- */
  const comb = (S, p) => {
    S.tempo(114); S.bars(18); S.volume(0.69);
    const { recorder, viola, second, shimmer, organ, bow, piano, left, didge, sea, drops, bell, trumpet, horn, tuba, frame, odaiko, slit, snare } = players(S, {
      recorder: ["recorder", 0.62, 0.35, 0.4], viola: ["viola", 1.1, -0.12, 0.35, { attack: 0.04 }], second: ["viola", 0.55, 0.28, 0.35, { attack: 0.06 }], shimmer: ["stringtrem", 0.65, 0.35, 0.35, { attack: 0.08 }], organ: ["organ", 0.4, 0, 0.35, { attack: 0.08, release: 0.5 }], bow: ["bowvibes", 0.32, 0.45, 0.55, { release: 1.2 }],
      piano: ["piano", 0.6, -0.35, 0.28], left: ["piano", 0.52, -0.2, 0.22], didge: ["didge", 0.5, 0.05, 0.3, EARTH], sea: ["sea", 0.35, 0.35, 0.4], drops: ["handchime", 0.34, 0.5, 0.6], bell: ["tubular", 0.8, -0.45, 0.5], trumpet: ["mutetrumpet", 0.62, -0.5, 0.6], horn: ["horn", 0.85, 0.18, 0.38], tuba: ["tuba", 0.75, 0, 0.2],
      frame: ["framedrum", 0.85, -0.12, 0.3], odaiko: ["odaiko", 0.7, 0, 0.35], slit: ["logdrum", 0.8, 0.32, 0.3], snare: ["snare", 0.7, 0.12, 0.3] });
    const LOOKED = LIGHT2.replace(/Gb Gb$/, "Fb Fb"), light = `${LIGHT1} | ${LOOKED}`;
    // light: everything glitters, she is as she was
    figure(piano, KEYS, 0, bars(light, 0, 7), ["a c d e f e d c b c d f e d", "a b d f e d c e a c e f e c"], 0.6); hold(organ, PIPES, 0, bars(light, 0, 7), 0.6); hold(tuba, ROOT, 0, bars(light, 0, 7), 0.6);
    shimmer.play(0, "Gb4+Bb4:4 Gb4+Bb4:3 | Gb4+Bb4:4 Eb4+Gb4:3 | Gb4+Bb4:4 Gb4+Cb5:3 | Gb4+Bb4:4 F4+Ab4:3 | Gb4+Bb4:4 Gb4+Bb4:3 | Eb4+Ab4:4 Eb4+Ab4:3 | Eb4+Ab4:4 F4+Ab4:3", { step: 1, vel: 0.62 });
    const [sings, mate] = [[viola, recorder], [recorder, viola], [viola, trumpet], [trumpet, viola]][p], loud = (who) => (who === viola ? 0.78 : 0.98);
    slow(sings, 0, `${sings === recorder ? HUM : L1} | ${bars(L2, 0, 3)}`, loud(sings)); if (sings !== viola) slow(second, 4, bars(L2, 0, 3), 0.7); slow(mate, 0, mate === viola ? `${S1} | ${bars(S2, 0, 3)}` : `${R1} | ${bars(R2, 0, 3)}`, mate === viola ? 0.55 : 0.66);
    figure(drops, DROPS, 0, bars(light, 0, 7), ["d . b . c . a . . c . b . d", ". d . b . c . . d . b . c ."], 0.55); drops.play(0, "Db5 Gb5 Bb5 Db6 Gb5 Bb5 Db6 Gb6", { step: 0.25, vel: 0.8 }); bell.note(0, 0, "Gb4", 7, { vel: 0.8 });
    frame.hits(span(0, 7), "x.o.o.o.x.o.o.o. x.o.o.o.o.oo", { vel: 0.85 }); odaiko.hits(span(0, 7), "x.......x....... o...........", { vel: 0.9 }); slit.hits(span(0, 7), "..o...x...o...x. o...o...x...", { vel: 0.85 }); snare.hits(span(4, 7), "....o.......o... o...o...o.oo", { vel: 0.8, cres: [0.7, 1.1] });
    // he sees her: the last note stays, everything under it falls
    fast(sings, 7, "Gb4:8 . . . . . .", loud(sings)); slow(organ, 7, "Ab3+Cb4+Fb4:7 | Ab3+Cb4+Fb4:4 .:3", 0.8); slow(tuba, 7, "Fb2:7 | Fb2:4 .:3", 0.7); left.play(7, "Fb2+Fb3 . . . . . . . . . . . . . | . . . . . . . . . . . . . .", { vel: 0.85 }); bell.note(7, 0, "Ab4", 7, { vel: 0.8 }); wind(sea, [0, 7, 14]);
    odaiko.hits(7, "X............... x...o......."); odaiko.hits(8, "x...o........... x...o.......", { vel: 0.9 }); slow(bow, 7, "Ab5:7 | Cb6:4 Bb5:3 | Bb5:7", 0.9); slow(p % 2 ? recorder : trumpet, 8, "Db5:2 Fb5 Db5 Bb4:2 .", 0.62); drops.play(8, ". . . . . . . . . . Eb5 . Bb4 .", { vel: 0.55 }); slow(organ, 8, ".:4 Gb3+Bb3+Eb4:3", 0.6); slow(tuba, 8, ".:4 Eb2:3", 0.5);
    // the chase wakes: at first only the way
    didge.note([9], 0, "drone", 7, { vel: 0.8 }); run(left, 9, `${CHASE.b[0]} | ${way("1 2 3 4 A 2 B D", "b")}`, ["a b"], 0.68); frame.hits(9, "x...o...x...o... x.o.x.o.x.oo", { vel: 0.95 }); odaiko.hits(9, "x...o...x...o... x...x...x...", { vel: 0.9 }); slow(horn, 9, ".:4 Gb3 Ab3 Bb3", 0.6); snare.hits(9, "................ o...o...o.oo");
    fast(p === 1 ? second : horn, 10, way("1 2 3 4", "m"), p === 1 ? 0.9 : 0.8); fast(viola, 10, oct(way("1 2 3 4", "m"), p === 2 ? 0 : -1), 0.7); slow(shimmer, 12, way("3 4", "k"), 0.75);
    fast(viola, 14, way("A 2 B D", "m"), 0.82); fast(horn, 14, `${way("A 2", "m")} | ${oct(way("B D", "m"), -1)}`, 0.74); slow(shimmer, 14, way("A 2 B D", "k"), 0.78); if (p > 1) slow(trumpet, 14, way("A 2 B D", "k"), 0.7);
    slow(tuba, 10, way("1 2 3 4 A 2 B D", "b"), 0.7); slow(organ, 10, way("1 2 3 4 A 2 B D", "h"), 0.66);
    odaiko.hits(span(10, 18), "X...x...X...x... x...x...x...", { vel: 0.95 }); frame.hits(span(10, 18), "..o.x.....o.x.o. x.o.x.o.x.o."); slit.hits(span(10, 18), "o.....x.o.....x. ..x...x...x.", { vel: 0.95 }); snare.hits(span(10, 14), "....x.......x... x...x...x.oo", { vel: 0.9 }); snare.hits(span(14, 18), "....x.o.....x.oo x.o.x.o.x.xx");
    bell.note([10, 14], 0, "Eb4", 7, { vel: 0.7 }); bell.note([13], 4, "Bb4", 3, { vel: 0.6 }); figure(drops, DROPS, 17, "Db Db", ". . . . . . . . a . c . d .", 0.5);
  };

  /* ---------------- N2: uphill ---------------- */
  const uphill = (S, p) => {
    S.tempo(132); S.bars(20); S.volume(0.57);
    const { recorder, viola, second, shimmer, organ, bow, piano, left, didge, bark, sea, bell, trumpet, horn, tuba, frame, odaiko, slit, snare } = players(S, {
      recorder: ["recorder", 1.25, 0.3, 0.5], viola: ["viola", 1.25, -0.15, 0.3], second: ["viola", 0.6, 0.3, 0.32], shimmer: ["stringtrem", 0.8, 0.38, 0.3], organ: ["organ", 0.45, 0, 0.3, { attack: 0.04 }], bow: ["bowvibes", 0.3, 0.45, 0.5, { release: 1 }], piano: ["piano", 0.5, 0.35, 0.25], left: ["piano", 0.5, -0.25, 0.2], didge: ["didge", 0.6, 0.05, 0.25, EARTH], bark: ["didge", 0.55, -0.3, 0.3, EARTH], sea: ["sea", 0.35, 0.35, 0.35],
      bell: ["tubular", 0.8, -0.45, 0.45], trumpet: ["mutetrumpet", 0.85, -0.5, 0.45], horn: ["horn", 1.1, 0.15, 0.32], tuba: ["tuba", 0.85, 0, 0.18], frame: ["framedrum", 0.85, -0.15, 0.25], odaiko: ["odaiko", 0.68, 0, 0.3], slit: ["logdrum", 1, 0.35, 0.28], snare: ["snare", 1.1, 0.12, 0.25] });
    const RUN = "1 2 3 4 1 2 A 4", CLIMB = "1 G A B D Z", GALLOP = ["a b"];
    // the chase
    run(left, 0, way(RUN, "b"), GALLOP, 0.72); slow(tuba, 0, way(RUN, "b"), 0.72); slow(organ, 0, way(RUN, "h"), 0.66); bell.note([0, 4, 14], 0, "Eb4", 7, { vel: 0.75 }); wind(sea, [0, 14]); wind(sea, [11], 0.5); didge.note(0, 0, "phrase", 7, { vel: 0.8 });
    const [one, two] = [[horn, viola], [viola, horn], [horn, trumpet], [viola, viola]][p]; fast(one, 0, way("1 2 3 4", "m"), one === horn ? 0.82 : 0.86); if (one !== viola) fast(viola, 0, oct(way("1 2 3 4", "m"), -1), 0.66); else fast(horn, 0, way("1 2 3 4", "m"), 0.62);
    slow(shimmer, 2, way("3 4", "k"), 0.74); fast(two, 4, way("1 2 A 4", "m"), two === trumpet ? 1 : 0.86); fast(two === horn ? viola : horn, 4, way("1 2 A 4", "m"), 0.72); slow(shimmer, 4, way("1 2 A 4", "k"), 0.78); if (p > 1) slow(second, 4, way("1 2 A 4", "k"), 0.6);
    // the hags: her call out of shape, laughter in every gap
    run(left, 8, HAGS.b, ["a b", "a/a b"], 0.7); slow(tuba, 8, HAGS.b, 0.7); slow(organ, 8, HAGS.h, 0.62); slow(trumpet, 8, HAGS.m, 1); slow(p % 2 ? recorder : viola, 8, HAGS.m, 0.8);
    fast(piano, 8, ". . . . . . . . . Ab4/Cb5 Fb5 Cb5/Ab4 Gb4/Bb4 Eb5 | . . . . . . . . . Cb5/Fb5 Ab5 Fb5/Cb5 Bb4/Eb5 Gb5 | . . . . . . . . . Ab4/Cb5 Eb5 Cb5/Ab4 F4/Bb4 Db5 | Gb4 Cb5/Eb5 Gb5 Eb5/Cb5 Gb4 Cb5/Eb5 Gb5 Eb5 F4 Ab4/Db5 F5 Db5/Ab4 F4 Db5", 0.52); bark.note([8, 9, 10], 3, "bark", 1, { vel: 0.8 }); bark.note([8, 9], 6, "short", 1, { vel: 0.7 });
    // one breath: she still sings
    odaiko.hits([12, 13], "x...o........... x...o......."); slow(p % 2 ? viola : recorder, 12, "Db5:2 Eb5 Db5 Bb4:2 Ab4 | Bb4:3 Ab4 Gb4:3", 0.95); slow(organ, 12, "Gb3+Bb3+Db4:4 Gb3+Bb3+Eb4:3 | Gb3+Bb3+Db4:4 Gb3+Cb4+Eb4:3", 0.6); slow(tuba, 12, "Gb2:4 Eb2:3 | Db2:4 Cb2:3", 0.5); slow(bow, 12, "Bb5:7 | Bb5:4 Gb5:3", 0.8); snare.hits(13, "................ o.o.o.o.oooo", { cres: [0.6, 1.4] }); left.play(13, ". . . . . . . . Cb2 Cb3 Db2 Db3 Db2 Db3", { vel: 0.62 });
    // the climb: Eb, Gb, Ab, Bb, Db, and over the edge
    run(left, 14, way(CLIMB, "b"), GALLOP, 0.76, { cres: [0.9, 1.05] }); slow(tuba, 14, way(CLIMB, "b"), 0.76); slow(organ, 14, way(CLIMB, "h"), 0.7); fast(viola, 14, way(CLIMB, "m"), 0.88); fast(horn, 14, `${way("1 G A", "m")} | ${oct(way("B D Z", "m"), -1)}`, 0.84); slow(shimmer, 14, way(CLIMB, "k"), 0.82); slow(p % 2 ? second : trumpet, 14, way(CLIMB, "k"), 0.72); fast(piano, 14, way(CLIMB, "m"), 0.66);
    const go = [...span(0, 8), ...span(14, 20)]; odaiko.hits(go, "X...x...X...x... X...x...x..."); frame.hits(go, "....x..o....x... x..ox..ox..."); slit.hits(go, "......x.......x. ..x...x...x.", { vel: 0.95 }); snare.hits(go, "o...X.o.o...X.oo X.o.X.o.X.xx", { vel: 0.9 });
    odaiko.hits(span(8, 12), "X.......X....... X.....x....."); frame.hits(span(8, 12), "x..ox...x..ox... x...x...x..."); slit.hits(span(8, 12), "..xo..x...xo..xx ox.xox.xx.xx"); snare.hits(span(8, 11), "o...x...o...x... ..xx.xxx.xxx", { vel: 0.85 }); snare.hits(11, "o.o.x.o.o.o.x.oo x.oox.xxXXXX");
  };

  /* ---------------- N1: the boulder ---------------- */
  const boulder = (S, p) => {
    S.tempo(150); S.bars(24); S.volume(0.545);
    const { recorder, viola, second, shimmer, organ, organ2, piano, left, didge, sea, drops, bell, trumpet, horn, horn2, tuba, frame, odaiko, slit, snare } = players(S, {
      recorder: ["recorder", 1.3, 0.35, 0.4], viola: ["viola", 1.55, -0.12, 0.28], second: ["viola", 0.6, 0.3, 0.3], shimmer: ["stringtrem", 1, 0.38, 0.28], organ: ["organ", 0.5, 0, 0.28, { attack: 0.03 }], organ2: ["organ", 0.4, 0.1, 0.4], piano: ["piano", 0.5, 0.3, 0.22], left: ["piano", 0.5, -0.25, 0.18], didge: ["didge", 0.6, 0.05, 0.25, EARTH], sea: ["sea", 0.4, 0.35, 0.35], drops: ["handchime", 0.45, 0.5, 0.4],
      bell: ["tubular", 0.8, -0.45, 0.4], trumpet: ["mutetrumpet", 0.8, -0.45, 0.35], horn: ["horn", 1.6, 0.15, 0.3], horn2: ["horn", 0.6, -0.3, 0.32], tuba: ["tuba", 0.95, 0, 0.16], frame: ["framedrum", 0.75, -0.15, 0.22], odaiko: ["odaiko", 0.66, 0, 0.28], slit: ["logdrum", 1.15, 0.35, 0.25], snare: ["snare", 1.3, 0.12, 0.22] });
    const RUN = "1 2 3 4 G A B 4", GALLOP = ["a b"];
    // the last stretch
    const REST = RUN.slice(2); run(left, 0, way(RUN, "b"), GALLOP, 0.76); slow(tuba, 0, way(RUN, "b"), 0.78); slow(organ, 1, way(REST, "h"), 0.7); fast(piano, 0, way(RUN, "m"), 0.7); fast(shimmer, 0, oct(WAY[1].m, 1), 0.85); fast(second, 0, oct(WAY[1].m, -1), 0.85); fast(trumpet, 0, oct(WAY[1].m, 1), 0.8); fast(horn, 0, `${way("1 2 3 4 G A", "m")} | ${oct(WAY.B.m, -1)} | ${WAY[4].m}`, 0.86); fast(viola, 0, way(RUN, "m"), 0.84); slow(shimmer, 1, way(REST, "k"), 0.8);
    slow([trumpet, recorder, second, trumpet][p], p === 3 ? 1 : 4, p === 3 ? way(REST, "k") : way("G A B 4", "k"), 0.8); didge.note(0, 0, "phrase", 7, { vel: 0.85 }); wind(sea, [0, 8, 12, 20]);
    // it falls shut. She, he, she, he
    left.play(8, "Gb1+Gb2 . . . . . . . . . . . . .", { vel: 0.95 }); bell.note([0, 8, 16], 0, "Eb4", 7, { vel: 0.85 }); bell.note(20, 0, "Gb4", 7, { vel: 0.85 }); odaiko.hits([8], "X..........................."); odaiko.hits(10, "o...............o..........."); const she = p % 2 ? recorder : viola;
    slow(she, 8, bars(L1, 0, 1), 0.86); slow(she, 10, bars(L1, 2, 3), 0.88); slow(p % 2 ? second : trumpet, 10, bars(S1, 2, 3), 0.66); hold(organ2, PIPES, 8, "Gb Ebm", 0.75); hold(organ2, PIPES, 10, "Gx Cb", 0.8); hold(tuba, ROOT, 8, "Gb Ebm", 0.55); hold(tuba, ROOT, 10, "Gx Cb", 0.55); figure(drops, DROPS, 8, "Gb Ebm", "a . b . c . b . a . b . c .", 0.62); figure(drops, DROPS, 10, "Gx Cb", "a . b . d . c . b . c . d .", 0.66);
    for (const [bar, n] of [[9, "1"], [11, "4"]]) { run(left, bar, WAY[n].b, GALLOP, 0.78); slow(tuba, bar, WAY[n].b, 0.8); fast(horn, bar, WAY[n].m, 0.92); fast(second, bar, WAY[n].m, 0.9); slow(organ, bar, WAY[n].h, 0.7); }
    // the oaths: a thousand below, fifteen hundred above
    const T = { step: 1 / 3 }; viola.play(12, OATH.u, { ...T, vel: 0.84, cres: [0.78, 1.12] }); shimmer.play(12, OATH.u, { ...T, vel: 0.8, cres: [0.7, 1.12] }); drops.play(12, OATH.u, { ...T, vel: 0.75 }); (p % 2 ? recorder : trumpet).play(12, OATH.u, { ...T, vel: 0.74, cres: [0.8, 1.1] });
    const more = { cres: [0.8, 1.1] }; fast(tuba, 12, OATH.d, 0.8, more); fast(left, 12, OATH.d, 0.84, more); fast(left, 12, oct(OATH.d, 1), 0.76, more); fast(horn, 12, oct(OATH.d, 1), 0.78, more); fast(organ, 12, OATH.h, 0.74, more); fast(horn2, 12, OATH.h, 0.6, more);
    // both at once
    const lullaby = `${L1} | ${L2}`; slow(viola, 16, lullaby, 0.9); slow(shimmer, 16, lullaby, 0.82); slow([trumpet, recorder, trumpet, recorder][p], 16, lullaby, 0.86); fast(p === 3 ? second : horn, 16, BOTH.m, p === 3 ? 1 : 0.84); if (p === 3) slow(horn, 16, oct(lullaby, -1), 0.7); fast(piano, 16, BOTH.m, 0.7); slow(tuba, 16, BOTH.b, 0.78); run(left, 16, BOTH.b, GALLOP, 0.76); slow(organ, 16, BOTH.h, 0.72);
    const go = [...span(1, 8), 9, 11, ...span(16, 24)]; odaiko.hits(0, "X...X...X...X... X...X...X..."); snare.hits(0, "................ X.ooX.ooXoxx"); odaiko.hits(go, "X...x...X...x... X...X...X..."); frame.hits(go, "....x..o....x..o x..ox..ox.xo"); slit.hits(go, "......x.......x. ..x...x...xx", { vel: 0.95 }); snare.hits(go, "o.ooX.o.o.ooX.oo X.ooX.ooX.xx", { vel: 0.92 });
    odaiko.hits(span(12, 16), "X...X...X...X... X.....X....."); frame.hits(span(12, 16), "x...x...x...x... x.....x....."); snare.hits(span(12, 16), "xoxoxoxoxoxo xooxooxoo", { step: 1 / 3, vel: 0.7 }); slit.hits(span(12, 16), "x.x.x.x.x.x. x..x..x..", { step: 1 / 3, vel: 0.9 });
  };

  defineSong("izanami", {
    title: "黄泉 · Do Not Look Back",
    space: { size: 3.3, bright: 0.3 },
    write(S, level, pass) { S.meter(7); [descent, door, comb, uphill, boulder][level](S, pass); },
  });
})();
