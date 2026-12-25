/* 大蛇, Yamata no Orochi: eight heads, eight valleys, eight barrels of sake. A round for up to eight low voices in B flat minor.
   THE SNAKE, four bars. It winds round its own tail (Bb … C Db, Cb, A, and Bb again), rears up a fifth and sinks back in semitones (F E Eb Db),
   climbs to bite at the high Cb, and falls through the tritone Cb - F into its lair, where it starts again. It is a true round: every bar has the
   same two harmonies, so a new head can enter with every bar and all four bars fit on top of each other:
     beats 1-2  Bb minor                  Bb..C Db | Bb  F--- | Db  F Gb Ab | F .. Eb Db
     beats 3-4  the bite, F A Cb Eb       Cb    A  | --E  Eb  | A   Cb A Gb | Eb Cb F Gb A       A-Eb closes to Bb-Db, the last two move in mirror
   The bite is F7 and Cb7 in one, two dominants a tritone apart. So it opens two doors: home to Bb minor, or to E minor, the other end of the snake.
   From N2 on the round slips through that second door and back. The bass coils below: Bb Cb | Bb A | Gb F | Eb F (under Gb the round is a major seventh: meant).
   THE GAIT, shared by all: one heavy beat, a curl of three, one heavy beat, four quick sixteenths; the great drum on one, the slam on three.
   THE SAKE SONG, in swaying threes, G flat major: Gb Db Ebm Bb | Gb Cb F7 Bbm-F7. The heads slide off the notes together (F E Eb D in thirds),
   then the tune falls behind, one step, two steps, and catches itself at the last moment on Db Cb A: the snake again.
   THE HEADS RISE: the first bar of the snake, each entry a minor third higher and half a bar later: Bb Db E G Bb Db E G. Then all of them bite.
     N5  one head breathes in the dark, a second answers                 N4  three heads come over the ridge
     N3  four heads; the gait begins to roll; four rise                  N2  six heads, and the first look through the second door
     N1  one body in unison, then eight heads, one with every bar; they drink, sway, wake, and rise all eight                       */
"use strict";
(() => {
  /* ---------------- The snake; one step is a twelfth of a beat: 4 = triplet, 3 = sixteenth ---------------- */
  const SNAKE = ["Bb3!:16 C4:4 Db4:4 Cb4!:12 A3:12", "Bb3:12 F4!:18 E4:6 Eb4:12", "Db4:12 F4:4 Gb4:4 Ab4:4 A4:12 Cb5!:6 A4:3 Gb4:3", "F4:16 Eb4:4 Db4:4 Eb4:6 Cb4:6 F3!:6 Gb3:3 A3:3"];
  const GROUND = ["Bb1:24 Cb2:24", "Bb1:24 A1:24", "Gb1:24 F1:24", "Eb2:24 F1:24"];
  const KETTLE = ["Bb2!:20 Bb2,:4 Cb3:24", "Bb2:20 Bb2,:4 A2:18 A2,:3 A2:3", "Gb2!:20 Gb2,:4 F2:24", "Eb3:20 Eb3,:4 F2:12 F2,:3 F2,:3 A2:3 A2:3"];
  // the gait of the low strings and what the shamisen drops between the coils; beats are divided by /
  const RIFF = ["Bb2! . Bb2, Bb2 / F3 Gb3, F3, / Cb3! . Cb3, Cb3 / A2 . Cb3, A2", "Bb2! . Bb2, Bb2 / F3 Gb3, F3, / A2! . A2, A2 / Cb3 . Eb3 Cb3",
    "Gb2! . Gb2, Gb2 / Db3 Eb3, Db3, / F2! . Cb3, A2 / A2 . Cb3 Eb3", "Eb3! . Eb3, Eb3 / Bb2 Eb3, Db3, / F2! . A2, A2 / Cb3 . A2, A2"];
  const DROPS = [". / F3 . Db4 / . A3 / F3 . Eb4, .", ". / Db4 . Bb3 / . A3 / Cb4 . A3, .", ". / Bb3 . Db4 / . A3 / F3 . Eb4, .", ". / Bb3 . F3 / . A3 / Cb4 . Eb4, ."];
  /* ---------------- The sake song; one step is a third of a beat ---------------- */
  const SAKE = ["Db4:5 Eb4 Db4:3 Bb3:3", "F4!:5 Eb4 Db4:3 Ab3:3", "Gb4!:5 F4 Eb4:3 Bb3:3", "F4~:3 E4:3 Eb4:3 D4:3", "Db4:5 Eb4 Db4:3 Bb3:3", ". Gb4!:5 Ab4 Gb4:3 Eb4:2", ".:2 Eb4~:5 F4 Eb4:3 C4", "Db4!:5 C4 Cb4:3 A3:3"];
  const MATE = [".:3 Gb3:2 Ab3 Bb3:3 Gb3:3", ".:3 Db4:2 Bb3 Ab3:3 F3:3", ".:3 Bb3:2 Ab3 Bb3:3 Gb3:3", "Db4~:3 C4:3 Cb4:3 Bb3:3", "Gb3:5 Ab3 Bb3:3 Gb3:3", "Eb4:5 Db4 Cb4:3 Gb3:3", "C4:6 A3:3 F3:3", "Bb3:5 Ab3 F3:3 Eb3:3"];
  const FLOOR = ["Gb1:6 Db2:6", "Db2:6 Ab1:6", "Eb2:6 Bb1:6", "Bb1:12", "Gb1:6 Db2:6", "Cb2:6 Gb1:6", "F1:6 C2:6", "Bb1:6 F1:6"];
  const HELD = ["Gb2+Db3:12", "Ab2+F3:12", "Bb2+Eb3:12", "Bb2:12", "Gb2+Db3:12", "Gb2+Eb3:12", "F2+Eb3:12", "Bb2+F3:6 F2+Eb3:6"];
  const CUPS = ["Gb3 Bb3 Db4 Gb4", "F3 Ab3 Db4 F4", "Gb3 Bb3 Eb4 Gb4", "Bb3 Bb3 Bb3 Bb3", "Gb3 Bb3 Db4 Gb4", "Gb3 Cb4 Eb4 Gb4", "F3 A3 Eb4 F4", "F3 Bb3 Db4 F4/F3 A3 Cb4 Eb4"];
  const SEED = "Bb2!:16 C3:4 Db3:4 Cb3!:12 A2:12 Bb2:";                              // the head that rises, and holds

  /* ---------------- Helpers ---------------- */
  const TWELFTH = 1 / 12, T = 1 / 3, KEYS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, NAMES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
  const shift = (text, n) => (n ? text.replace(/([A-G])(b?)(\d)/g, (_, k, f, o) => { const m = KEYS[k] - (f ? 1 : 0) + 12 * o + n; return NAMES[((m % 12) + 12) % 12] + Math.floor(m / 12); }) : text);
  /* For plucked and short notes: a long note rattles on in the grid of the gait, on the second beat the first and last of three, on the others four. */
  const rattle = (text) => { let at = 0; return text.split(" ").flatMap((w) => {
    const [note, n] = w.split(":"), out = [], end = at + Number(n);
    while (at < end) { const cell = Math.min(at >= 12 && at < 24 ? 4 : 3, end - at); out.push(at === 16 && end > 20 ? ".:4" : `${out.length ? note.replace("!", "") + (out.length % 2 ? "," : "") : note}:${cell}`); at += cell; }
    return out; }).join(" "); };
  const beats = (part, bar, text, o = {}) => text.split("/").forEach((b, i) => { const w = b.trim().split(/\s+/); if (w.some((x) => x !== ".")) part.play(bar + i / 4, w.join(" "), { step: 1 / w.length, ...o }); });
  /* Drums in the gait: four groups a bar, each divides its beat by its own length. */
  const drum = (part, bars, text, vel = 1, cres) => text.trim().split(/\s+/).forEach((g, i) => { if (/[Xxo]/.test(g)) part.hits(bars.map((b) => b + i / 4), g, { step: 1 / g.length, vel: vel * (cres ? cres[0] + (cres[1] - cres[0]) * i / 3 : 1) }); });
  /* The same for the scales of the snake (small bells); the engine must not choose their long shake by itself. */
  const rustle = (part, bars, text, vel = 1) => text.trim().split(/\s+/).forEach((g, i) => [...g].forEach((c, k) => { if (c !== ".") part.note(bars, i + k / g.length, k % 2 ? "hit2" : "hit", 0.25, { vel: vel * { X: 1, x: 0.65, o: 0.4 }[c] }); }));
  const span = (from, to, by = 1) => { const r = []; for (let b = from; b < to; b += by) r.push(b); return r; };
  const turn = (list, n) => list.map((_, i) => list[(i + n) % list.length]);
  /* A part is opened with its first note, so that no level loads an instrument it does not play. */
  const players = (S, book) => Object.fromEntries(Object.entries(book).map(([key, [inst, vol, pan, echo, more = {}]]) => {
    let p; const act = (how) => (...x) => (p = p || S.part(inst, { vol, pan, echo, ...more }))[how](...x);
    return [key, { play: act("play"), hits: act("hits"), note: act("note") }];
  }));
  /* One bar of the snake for one head: [player, octave, way to E minor (+6 or -6), rattles] */
  const coil = ([who, octave, door, short], bar, i, em, vel) => {
    let text = SNAKE[i]; if (octave > 0) text = text.replace("F3!:6 Gb3:3 A3:3", "A3:12");
    text = shift(text, 12 * octave + (em ? door : 0)); who.play(bar, short ? rattle(text) : text, { step: TWELFTH, vel });
  };
  /* The round from bar `from` to `to`. A head is loud when it enters and whenever it comes to the first half of the snake. `all`: they are all there already, and the first (with the fifth) leads. A head alone stays loud. */
  const round = (heads, from, to, { lag = 1, all = false, em = [], vel = 0.7 } = {}) => heads.forEach((h, k) => {
    for (let b = all ? from : from + k * lag; b < to; b++) { const n = b - from - k * lag, i = ((n % 4) + 4) % 4; coil(h, b, i, em.includes(b), vel * (heads.length === 1 ? 1.08 : n >= 0 && n < 2 && !all ? 1.18 : all && k % 4 === 0 ? 1.12 : i < 2 && !all ? 1.04 : 0.84)); }
  });
  const under = (part, list, from, to, { em = [], vel = 0.7, step = TWELFTH } = {}) => { for (let b = from; b < to; b++) (step ? (t) => part.play(b, t, { step, vel }) : (t) => beats(part, b, t, { vel }))(shift(list[(b - from) % list.length], em.includes(b) ? 6 : 0)); };
  const song = (part, list, bar, vel, { from = 0, to = 8, octave = 0, cres } = {}) => part.play(bar + from, shift(list.slice(from, to).join(" | "), 12 * octave), { step: T, vel, ...(cres ? { cres } : {}) });
  const sway = (part, bar, shape, vel, from = 0, to = 8) => { for (let i = from; i < to; i++) part.play(bar + i, shape.split(" ").map((w, k) => { const c = CUPS[i].split("/"); return w.replace(/[a-d]/, (x) => (c[k < 6 ? 0 : 1] || c[0]).split(" ")["abcd".indexOf(x)]); }).join(" "), { step: T, vel }); };
  /* The heads rise: one after another, a minor third apart; [player, octave] each; at: the beats of the entries; each holds for a bar, at most until beat `end`. */
  const rise = (heads, bar, at, end, vel) => heads.forEach(([who, octave], k) => {
    const left = (end - at[k]) * 12; let text = shift(SEED + Math.min(48, Math.max(1, left - 48)), 12 * octave + 3 * k); if (left <= 48) text = left < 48 ? left <= 12 ? text.split(" ")[0].replace(":16", ":12") : text.split(" ").slice(0, left <= 24 ? 3 : 4).join(" ") : text.split(" ").slice(0, 5).join(" ");
    who.play(bar + at[k] / 4, text, { step: TWELFTH, vel: vel * (0.88 + 0.24 * k / heads.length) });
  });
  const swellTo = (cymbal, bar, bpm, vel) => cymbal.note(0, bar * 4 - 2 * bpm / 60, "swell", 4, { vel });      // breaks on this bar line
  const HIGH = { tune: 5 }, SLOW = { attack: 0.35, release: 1 };

  /* ---------------- N5: one head breathes in the dark ---------------- */
  const dark = (S, p) => {
    S.tempo(66); S.bars(18); S.volume(0.93);
    const { bassoon, clarinet, cello, floor, bass, shamisen, kokyu, timpani, odaiko, gong } = players(S, {
      bassoon: ["bassoon", 0.85, -0.15, 0.4], clarinet: ["clarinet", 0.92, 0.25, 0.42], cello: ["cello", 0.92, 0.1, 0.38, { attack: 0.06 }], floor: ["cello", 0.4, -0.05, 0.4, SLOW], bass: ["bass", 0.6, 0, 0.3, { attack: 0.12, release: 0.6 }],
      shamisen: ["shamisen", 0.6, 0.4, 0.4], kokyu: ["kokyu", 0.32, 0.45, 0.6, { attack: 0.3, release: 0.8 }], timpani: ["timpani", 0.6, -0.1, 0.4], odaiko: ["odaiko", 0.7, 0, 0.45], gong: ["gong", 0.4, -0.3, 0.5] });
    gong.note(0, 0, null, 4, { vel: 0.5 }); gong.note(10, 0, null, 4, { vel: 0.3 });
    drum(odaiko, [0, 2, 4, 6, 8], "X ..o . .", 0.85); drum(odaiko, [1, 3, 5, 7, 9], "x . . ..o.", 0.8); drum(odaiko, [10, 12, 14, 16], "x . o .", 0.75); drum(odaiko, [13, 17], ". . ..o .oo", 0.85);
    // breath: a hiss on F, its shadow E, and the lair
    bass.play(0, "Bb1:48 | Bb1:48", { step: TWELFTH, vel: 0.6 }); timpani.play(0, "Bb2:36 F2,:12 | Bb2:48", { step: TWELFTH, vel: 0.55 });
    kokyu.play(0, ".:24 F5,~:24 | E5:24 F5:24", { step: TWELFTH, vel: 0.6 }); (p % 2 ? cello : clarinet).play(1, p % 2 ? ".:24 F2:12 Gb2:6 A2:6" : ".:24 F3:12 Gb3:6 A3:6", { step: TWELFTH, vel: 0.6 });
    // one head, then two
    const one = [[bassoon, 0], [cello, -1], [clarinet, 0], [bassoon, -1]][p], two = [[[clarinet, 0], [cello, -1]], [[bassoon, 0], [clarinet, 0]], [[bassoon, 0], [cello, -1]], [[clarinet, 0], [bassoon, 0]]][p];
    round([one], 2, 6, { vel: 0.66 }); round(two, 6, 10, { vel: 0.68 });
    under(bass, GROUND, 2, 10, { vel: 0.6 }); under(shamisen, DROPS, 2, 10, { vel: 0.6, step: 0 }); under(timpani, ["Bb2:24 Cb3,:24", "Bb2:24 A2,:24", "Gb2:24 F2,:24", "Eb3:24 F2:24"], 2, 10, { vel: 0.55 });
    kokyu.play(9, ".:24 F5,:24", { step: TWELFTH, vel: 0.5 });
    // the first barrel
    const [sings, mate] = p % 2 ? [clarinet, bassoon] : [bassoon, clarinet];
    song(sings, SAKE, 10, 0.68); song(mate, MATE, 10, p % 2 ? 0.43 : 0.5); song(bass, FLOOR, 10, 0.56); song(floor, HELD, 10, 0.5); sway(shamisen, 10, ". . . a . b . . . c . b", 0.5);
    timpani.play(10, "Gb2:24 .:24 | .:48 | Eb3:24 Bb2:24 | Bb2:48 | Gb2:24 .:24 | Cb3:24 Gb2:24 | F2:24 .:24 | Bb2:24 F2:12 F2,:4 F2,:4 F2:4", { step: TWELFTH, vel: 0.5 });
    kokyu.play(13, ".:9 Bb5,^:3", { step: T, vel: 0.5 });
  };

  /* ---------------- N4: three heads come over the ridge ---------------- */
  const ridge = (S, p) => {
    S.tempo(74); S.bars(20); S.volume(0.9);
    const { bassoon, clarinet, cello, floor, trombone, bass, shamisen, kokyu, timpani, odaiko, taiko, scales, gong, cymbal } = players(S, {
      bassoon: ["bassoon", 0.8, -0.3, 0.36], clarinet: ["clarinet", 0.92, 0.32, 0.38], cello: ["cello", 0.92, 0.08, 0.34, { attack: 0.05 }], floor: ["cello", 0.42, -0.05, 0.36, SLOW], trombone: ["trombone", 0.72, -0.05, 0.4], bass: ["bass", 0.62, 0, 0.25, { attack: 0.06 }],
      shamisen: ["shamisen", 0.62, 0.42, 0.32], kokyu: ["kokyu", 0.3, 0.5, 0.55, { attack: 0.25, release: 0.7 }], timpani: ["timpani", 0.62, -0.1, 0.36], odaiko: ["odaiko", 0.8, 0, 0.4], taiko: ["taiko", 0.6, -0.15, 0.38], scales: ["suzu", 0.6, 0.3, 0.3], gong: ["gong", 0.42, -0.3, 0.45], cymbal: ["cymbal", 0.25, 0.2, 0.4] });
    const heads = turn([[clarinet, 0], [cello, -1], [bassoon, 0]], p);
    round(heads, 0, 8, { lag: 2, vel: 0.68 }); round(p === 2 ? [[bassoon, -1], [trombone, -1], [clarinet, 0]] : [[trombone, -1], [bassoon, 0], [clarinet, 0]], 16, 20, { vel: 0.72 });
    for (const [a, z] of [[0, 8], [16, 20]]) {
      under(bass, GROUND, a, z, { vel: 0.64 }); under(shamisen, DROPS, a, z, { vel: 0.64, step: 0 }); under(timpani, KETTLE, a, z, { vel: 0.56 });
      drum(odaiko, span(a, z, 2), "X ..o . .", 0.9); drum(odaiko, span(a + 1, z, 2), "X . . ..o.", 0.85); drum(taiko, span(a, z), ". . X .", 0.6); drum(scales, span(a, z, 2), "..o. x.o ..o. x.oo", 0.85); drum(scales, span(a + 1, z, 2), "..oo x.o ..o. o.xo", 0.85);
    }
    kokyu.play([2, 6, 18], ".:12 F5:24 .:12 | F5:16 Gb5,:4 F5:10 E5,:6 F5,:12", { step: TWELFTH, vel: 0.52 });
    gong.note([0, 16], 0, null, 4, { vel: 0.5 }); gong.note(8, 0, null, 4, { vel: 0.3 }); swellTo(cymbal, 16, 74, 0.5);
    // the sake song: the drums only nod
    const [sings, mate] = [[bassoon, clarinet], [clarinet, bassoon], [cello, clarinet], [bassoon, clarinet]][p];
    song(sings, SAKE, 8, 0.72, { octave: sings === cello ? -1 : 0 }); song(mate, MATE, 8, p === 1 ? 0.45 : 0.52); song(bass, FLOOR, 8, 0.6); if (p !== 2) song(floor, HELD, 8, 0.5);
    sway(shamisen, 8, "a . . b . c . . d c . b", 0.54, 0, 3); sway(shamisen, 8, "a . . b . c . . d c . b", 0.54, 4, 7); sway(shamisen, 8, "a . c b . c a . c b . d", 0.56, 7, 8);
    kokyu.play(11, ".:9 Bb5,^:3", { step: T, vel: 0.5 });
    drum(odaiko, [8, 10, 12, 14], "x . o .", 0.8); drum(scales, [8, 9, 10, 12, 13], "o ..o x ..o", 0.8); drum(scales, [11], "x . ..x ..x", 0.8); drum(scales, [14], "..o ..x ..x .o.", 0.8); drum(scales, [15], "x ..o xoo xxx", 0.9); drum(taiko, [15], ". . X xxx", 0.65, [0.6, 1.1]);
    timpani.play([8, 12], "Gb2:24 .:24", { step: TWELFTH, vel: 0.5 }); timpani.play(15, "Bb2:24 F2:12 F2,:4 F2:4 F2:4", { step: TWELFTH, vel: 0.6 });
  };

  /* ---------------- N3: the gait begins to roll ---------------- */
  const roll = (S, p) => {
    S.tempo(84); S.bars(25); S.volume(0.9);
    const { bassoon, clarinet, cello, floor, trombone, horn, low, bass, shamisen, kokyu, timpani, odaiko, taiko, small, scales, shime, gong, cymbal } = players(S, {
      bassoon: ["bassoon", 0.8, -0.35, 0.32], clarinet: ["clarinet", 0.92, 0.35, 0.34], cello: ["cello", 0.92, 0.1, 0.3, { attack: 0.04 }], floor: ["cello", 0.42, -0.05, 0.34, SLOW], trombone: ["trombone", 0.8, -0.08, 0.36], horn: ["horn", 0.8, 0.18, 0.38], low: ["cellospic", 0.55, -0.12, 0.22], bass: ["bass", 0.62, 0, 0.2, { attack: 0.04 }],
      shamisen: ["shamisen", 0.6, 0.45, 0.28], kokyu: ["kokyu", 0.34, 0.5, 0.5, { attack: 0.2, release: 0.6 }], timpani: ["timpani", 0.66, -0.1, 0.32], odaiko: ["odaiko", 0.9, 0, 0.36], taiko: ["taiko", 0.8, -0.18, 0.34], small: ["taiko", 0.55, 0.3, 0.32, HIGH], scales: ["suzu", 0.75, 0.32, 0.28], shime: ["shime", 0.55, 0.4, 0.25], gong: ["gong", 0.45, -0.3, 0.42], cymbal: ["cymbal", 0.32, 0.2, 0.36] });
    const heads = turn([[bassoon, 0], [cello, -1], [clarinet, 0], [trombone, -1]], p);
    // two bars of gait, then a head with every bar
    under(low, RIFF, 0, 2, { vel: 0.66, step: 0 }); under(low, RIFF, 2, 10, { vel: 0.64, step: 0 }); under(low, RIFF, 21, 25, { vel: 0.7, step: 0 });
    round(heads, 2, 10, { vel: 0.7 }); kokyu.play(0, ".:24 F5,~:24 | F5:16 Gb5:4 F5:10 E5:6 F5:12", { step: TWELFTH, vel: 0.6 });
    for (const [a, z] of [[0, 2], [2, 10], [21, 25]]) {
      under(bass, GROUND, a, z, { vel: 0.68 }); under(timpani, KETTLE, a, z, { vel: 0.6 }); if (a) under(shamisen, DROPS, a, z, { vel: 0.66, step: 0 });
      drum(odaiko, span(a, z, 2), "X ..x . .", 0.95); drum(odaiko, span(a + 1, z, 2), "X . . ..o.", 0.95); drum(taiko, span(a, z, 2), ". . X ...o", 0.8); drum(taiko, span(a + 1, z, 2), ". ..o X ..xx", 0.8);
      drum(shime, span(a, z, 2), "o.oo xoo ..oo x.oo", 0.9); drum(shime, span(a + 1, z, 2), "o.oo xoo ..oo xoxo", 0.9); drum(scales, span(a, z), "..x. ..x ..x. ....", 0.8);
    }
    kokyu.play([6], ".:12 F5:24 .:12 | F5:16 Gb5,:4 F5:10 E5,:6 F5,:12", { step: TWELFTH, vel: 0.55 });
    // the sake song: first the pair, then the horn leans in
    const [sings, mate] = p % 2 ? [clarinet, bassoon] : [bassoon, clarinet], joins = p === 3 ? trombone : horn;
    song(sings, SAKE, 10, 0.72, { to: 4 }); song(mate, MATE, 10, p % 2 ? 0.46 : 0.54, { to: 4 }); song(joins, SAKE, 10, 0.68, { from: 4, octave: p === 3 ? -1 : 0, cres: [0.98, 1.16] }); song(clarinet, MATE, 10, 0.54, { from: 4 });
    song(bass, FLOOR, 10, 0.62); song(floor, HELD, 10, 0.54);
    sway(shamisen, 10, "a . c b . c a . d b . c", 0.56, 0, 3); sway(shamisen, 10, "a b c d . c a b c d . b", 0.58, 4, 7); sway(shamisen, 10, "a b c d . b a b c d . b", 0.6, 7, 8); if (p > 1) kokyu.play(10, "Gb5:6 Bb5:3 Gb5:3 | Ab5:9 F5:3 | Gb5:9 Eb5:3", { step: T, vel: 0.42 });
    kokyu.play(13, ".:9 Bb5,^:3", { step: T, vel: 0.5 }); drum(odaiko, [10, 12, 14, 16], "x . o .", 0.85); drum(scales, [10, 11, 12, 14, 15], "x.o ..o x.o ..o", 0.85); drum(shime, [14, 15, 16], "o.. o.o x.. o.o", 0.8); drum(scales, [13], "x . ..x ..x", 0.9); drum(scales, [16], "..o ..x ..x .o.", 0.9); drum(taiko, [14, 15], ". . x .", 0.7); drum(taiko, [17], "x ..x x.x xxx", 0.85, [0.6, 1.1]);
    timpani.play([10, 14], "Gb2:24 .:24", { step: TWELFTH, vel: 0.55 }); timpani.play(17, "Bb2:24 F2:12 F2:4 F2:4 F2:4", { step: TWELFTH, vel: 0.65 });
    // four heads rise, and bite
    rise([[cello, 0], [bassoon, 0], [trombone, 0], [clarinet, 0]], 18, [0, 2, 4, 6], 8, 0.76);
    bass.play(18, "Bb1:6 Db2:6 | E2:6 G2:6 | F1:12", { step: T, vel: 0.7 }); timpani.play(18, "Bb2:3 Bb2,:2 Bb2, Db3:3 Db3,:2 Db3, | E3:3 E3, E3, E3, G2:3 G2 G2 G2 | F2!:6 F2 F2 F2 F2! F2 F2", { step: T, vel: 0.62, cres: [0.85, 1.15] });
    low.play(18, "Bb2 E3 Db3 Bb2 E3 Db3 Db3 G3 E3 Db3 G3 E3 | E3 Bb3 G3 E3 Bb3 G3 G3 Db4 G3 G3 Db4 G3", { step: T, vel: 0.62, cres: [0.8, 1.15] });
    drum(taiko, [18], "X ..o x ..o", 0.8); drum(taiko, [19], "x .oo x xox", 0.85); drum(shime, [18, 19], "ooo ooo ooo oxo", 0.85, [0.7, 1.1]);
    trombone.play(20, "F3!:9 .:15 A2!:6 Cb3:6 A2:3 F2:3 Gb2:3 A2:3", { step: TWELFTH, vel: 0.76 }); horn.play(20, "Cb4!:9 .:15 Eb4!:6 F4:6 Eb4:3 Cb4:3 A3:3 F3:3", { step: TWELFTH, vel: 0.72 }); clarinet.play(20, "A4!:9 .:15 A4!:6 Cb5:6 A4:3 F4:3 Eb4:3 Cb4:3", { step: TWELFTH, vel: 0.72 }); bassoon.play(20, "Eb4!:9 .:15 F4!:12 .:12", { step: TWELFTH, vel: 0.7 });
    drum(taiko, [20], "X ... X xxXX", 0.95); drum(small, [20], ". .xx . x.xx", 0.9); drum(odaiko, [18, 20], "X . x .", 0.95); swellTo(cymbal, 21, 84, 0.6);
    // the horn takes the snake, the others are on its tail
    cymbal.note(21, 0, "crash", 4, { vel: 0.5 }); round([[horn, 0], [trombone, -1], p % 2 ? [clarinet, 0] : [bassoon, 0], p % 2 ? [bassoon, 0] : [clarinet, 0]], 21, 25, { vel: 0.76 }); cello.play(21, "Bb2+F3:24 Cb3+F3:24 | Bb2+F3:24 A2+F3:24", { step: TWELFTH, vel: 0.5 });
    gong.note([0, 21], 0, null, 4, { vel: 0.6 }); gong.note([10, 18], 0, null, 4, { vel: 0.35 });
  };

  /* ---------------- N2: six heads, and the second door ---------------- */
  const doors = (S, p) => {
    S.tempo(96); S.bars(28); S.volume(0.85);
    const { bassoon, clarinet, cello, floor, trombone, horn, low, bass, shamisen, kokyu, hiss, timpani, odaiko, taiko, small, scales, shime, gong, cymbal } = players(S, {
      bassoon: ["bassoon", 0.8, -0.4, 0.28], clarinet: ["clarinet", 0.95, 0.4, 0.3], cello: ["cello", 0.92, 0.12, 0.26, { attack: 0.03 }], floor: ["cello", 0.45, -0.05, 0.3, SLOW], trombone: ["trombone", 0.85, -0.1, 0.32], horn: ["horn", 0.85, 0.2, 0.34], low: ["cellospic", 0.6, -0.15, 0.2], bass: ["bass", 0.66, 0, 0.18, { attack: 0.03 }],
      shamisen: ["shamisen", 0.6, 0.48, 0.25], kokyu: ["kokyu", 0.5, 0.5, 0.42], hiss: ["kokyu", 0.34, 0.5, 0.5, { attack: 0.2, release: 0.6 }], timpani: ["timpani", 0.7, -0.1, 0.28], odaiko: ["odaiko", 0.98, 0, 0.32], taiko: ["taiko", 0.95, -0.2, 0.3], small: ["taiko", 0.65, 0.32, 0.28, HIGH], scales: ["suzu", 0.95, 0.34, 0.25], shime: ["shime", 0.7, 0.4, 0.22], gong: ["gong", 0.5, -0.3, 0.4], cymbal: ["cymbal", 0.4, 0.2, 0.34] });
    const em = [8, 9], pluck = [shamisen, 0, 6, true];
    const heads = [...turn([[trombone, -1, 6], [bassoon, 0, -6], [cello, -1, 6], [clarinet, 0, 6]], p), [horn, 0, -6], pluck];
    round(heads, 0, 12, { em, vel: 0.7 }); under(low, RIFF, 0, 12, { em, vel: 0.66, step: 0 });
    hiss.play(8, "Cb6~:16 C6:4 Cb6:10 Bb5:6 Cb6:12 | Cb6:16 C6:4 Cb6:10 Bb5:6 Cb6:12", { step: TWELFTH, vel: 0.62 }); hiss.play(3, ".:12 F5:24 .:12 | F5:16 Gb5,:4 F5:10 E5,:6 F5,:12", { step: TWELFTH, vel: 0.5 });
    for (const [a, z] of [[0, 12], [24, 28]]) {
      under(bass, GROUND, a, z, { em, vel: 0.72 }); under(timpani, KETTLE, a, z, { em, vel: 0.64 });
      drum(odaiko, span(a, z, 2), "X ..x . ...o", 1); drum(odaiko, span(a + 1, z, 2), "X . . ..x.", 1); drum(taiko, span(a, z, 2), "o . X ..ox", 0.88); drum(taiko, span(a + 1, z, 2), "o ..x X ..xx", 0.88);
      drum(small, span(a + 1, z, 2), ". .xx . .x..", 0.85); drum(small, span(a + 3, z, 4), ". . ..xx x.xx", 0.9); drum(shime, span(a, z, 2), "o..x o.x ..o. x..o", 0.95); drum(shime, span(a + 1, z, 2), "o..x o.x ..o. x.xo", 0.95); rustle(scales, span(a, z), "..o. x.o ..x. ..o.", 0.9);
    }
    // the sake song: nearly silence, then it grows
    const [sings, mate] = [[bassoon, clarinet], [clarinet, bassoon], [bassoon, clarinet], [cello, clarinet]][p];
    song(sings, SAKE, 12, 0.74, { to: 4, octave: sings === cello ? -1 : 0 }); song(mate, MATE, 12, p === 1 ? 0.48 : 0.56, { to: 4 }); song(p === 1 ? trombone : horn, SAKE, 12, 0.72, { from: 4, octave: p === 1 ? -1 : 0 }); song(clarinet, MATE, 12, 0.6, { from: 4 }); song(bassoon, SAKE, 12, 0.6, { from: 4, octave: p === 1 ? 0 : -1 });
    song(bass, FLOOR, 12, 0.66); song(floor, HELD, 12, 0.56); hiss.play(15, ".:9 Bb5,^:3", { step: T, vel: 0.55 });
    hiss.play(16, "Gb5:6 Bb5:3 Gb5:3 | Gb5:6 Ab5:3 Gb5:3 | F5:9 A5:3", { step: T, vel: 0.5 });
    sway(shamisen, 12, "a . c b . c a . d b . c", 0.58, 0, 3); sway(shamisen, 12, "a b c d b c a b c d b c", 0.6, 4, 7); sway(shamisen, 12, "a b c d c b a b c d b c", 0.62, 7, 8); sway(low, 12, "a . a a . a a . a a . a", 0.5, 4, 8);
    drum(odaiko, [12, 14, 16, 17, 18], "X . o .", 0.85); drum(scales, [12, 13, 14, 16, 17], "x.o ..o x.o ..o", 0.95); drum(scales, [15], "x . ..x ..x", 1); drum(shime, [16, 17, 18], "o.o x.o o.o x.o", 0.85); drum(taiko, [16, 17], ". ..o x ..o", 0.8); drum(taiko, [18], "..o ..x ..x .x.", 0.85); drum(taiko, [19], "X .ox X.x xxX", 0.9, [0.7, 1.1]); drum(small, [19], ". x.. .x. xxx", 0.85, [0.7, 1.1]);
    timpani.play([12, 16], "Gb2:24 .:24", { step: TWELFTH, vel: 0.6 }); timpani.play(18, "F2:24 F2:24 | Bb2:24 F2:12 F2:4 F2:4 F2:4", { step: TWELFTH, vel: 0.66 });
    // six heads rise, and bite
    rise([[cello, 0], [bassoon, 0], [trombone, 0], [horn, 0], [clarinet, 0], [kokyu, 1]], 20, [0, 2, 4, 6, 8, 10], 12, 0.78);
    bass.play(20, "Bb1:6 Db2:6 | E2:6 G2:6 | Bb1:6 Db2:6 | F1:12", { step: T, vel: 0.74 }); timpani.play(20, "Bb2:3 Bb2,:2 Bb2, Db3:3 Db3,:2 Db3, | E3:3 E3, E3, E3, G2:3 G2 G2 G2 | Bb2 Bb2, Bb2, Bb2 Bb2, Bb2, Db3 Db3 Db3 E3 E3 E3 | F2!:6 F2 F2 F2 F2! F2 F2", { step: T, vel: 0.62, cres: [0.85, 1.2] });
    low.play(20, "Bb2 E3 Db3 Bb2 E3 Db3 Db3 G3 E3 Db3 G3 E3 | E3 Bb3 G3 E3 Bb3 G3 G3 Db4 G3 G3 Db4 G3 | Bb2 Db3 Bb2 Db3 Bb2 Db3 E3 Db3 E3 G3 E3 G3", { step: T, vel: 0.68, cres: [0.8, 1.15] }); shamisen.play(20, ". . Bb3 . . E4 . . Db4 . . G4 | . . E4 . . Bb4 . . G4 . . Db5 | Bb4 Db4 Bb4 Db4 Bb3 Db4 E4 Db4 E4 G4 E4 G4", { step: T, vel: 0.64, cres: [0.85, 1.15] });
    drum(taiko, [20], "X ..o X ..o", 0.85); drum(taiko, [21], "X .oo X .ox", 0.88); drum(taiko, [22], "Xoo Xox Xxo Xxx", 0.92, [0.85, 1.05]); drum(shime, [20, 21, 22], "ooo xoo ooo xoo", 0.9); drum(odaiko, [20, 21, 22, 23], "X . x .", 1);
    trombone.play(23, "F3!:9 .:15 A2!:6 Cb3:6 A2:3 F2:3 Gb2:3 A2:3", { step: TWELFTH, vel: 0.84 }); horn.play(23, "Cb4!:9 .:15 Eb4!:6 F4:6 Eb4:3 Cb4:3 A3:3 F3:3", { step: TWELFTH, vel: 0.8 }); clarinet.play(23, "A4!:9 .:15 A4!:6 Cb5:6 A4:3 F4:3 Eb4:3 Cb4:3", { step: TWELFTH, vel: 0.78 }); bassoon.play(23, "Eb4!:9 .:15 F4!:12 .:12", { step: TWELFTH, vel: 0.76 }); kokyu.play(23, "F5!:9 .:15 Eb5!:6 F5:6 .:12", { step: TWELFTH, vel: 0.7 });
    drum(taiko, [23], "X ... X XxXX", 1); drum(small, [23], ". xxx . x.xX", 0.95); swellTo(cymbal, 24, 96, 0.7);
    // all six on the hunt
    round([[horn, 0, -6], [trombone, -1, 6], [clarinet, 0, 6], [bassoon, 0, -6]], 24, 28, { all: true, vel: 0.76 }); round([[cello, -1, 6]], 24, 28, { vel: 0.7 }); round([pluck], 24, 28, { vel: 0.64 }); if (p % 2) round([[kokyu, 1, 6]], 24, 28, { vel: 0.55 }); under(low, RIFF, 24, 28, { vel: 0.72, step: 0 });
    cymbal.note([0, 24], 0, "crash", 4, { vel: 0.6 }); cymbal.note(8, 0, "soft", 4, { vel: 0.7 }); gong.note([0, 8, 24], 0, null, 4, { vel: 0.7 }); gong.note([12, 20], 0, null, 4, { vel: 0.4 });
  };

  /* ---------------- N1: eight ---------------- */
  const eight = (S, p) => {
    S.tempo(108); S.bars(32); S.volume(0.85);
    const { bassoon, clarinet, cello, floor, trombone, horn, low, snap, bass, shamisen, kokyu, hiss, timpani, odaiko, taiko, small, scales, shime, gong, cymbal } = players(S, {
      bassoon: ["bassoon", 0.8, -0.42, 0.25], clarinet: ["clarinet", 0.95, 0.42, 0.28], cello: ["cello", 0.92, 0.14, 0.24, { attack: 0.03 }], floor: ["cello", 0.45, -0.05, 0.28, SLOW], trombone: ["trombone", 0.9, -0.12, 0.3], horn: ["horn", 0.9, 0.2, 0.32], low: ["cellospic", 0.62, -0.18, 0.18], snap: ["cellospic", 0.7, 0.3, 0.2], bass: ["bass", 0.7, 0, 0.16, { attack: 0.03 }],
      shamisen: ["shamisen", 0.64, 0.5, 0.22], kokyu: ["kokyu", 0.55, 0.5, 0.38], hiss: ["kokyu", 0.36, 0.5, 0.45, { attack: 0.15, release: 0.5 }], timpani: ["timpani", 0.75, -0.1, 0.26], odaiko: ["odaiko", 1.05, 0, 0.3], taiko: ["taiko", 1.05, -0.22, 0.28], small: ["taiko", 0.75, 0.34, 0.26, HIGH], scales: ["suzu", 1.1, 0.35, 0.22], shime: ["shime", 0.85, 0.4, 0.2], gong: ["gong", 0.55, -0.3, 0.38], cymbal: ["cymbal", 0.48, 0.2, 0.32] });
    const em = [12, 13, 30], EIGHT = [[trombone, -1, 6], [bassoon, 0, -6], [cello, -1, 6], [clarinet, 0, 6], [horn, 0, -6], [snap, -1, -6, true], [shamisen, 0, 6, true], [kokyu, 1, 6]];
    const gait = (a, z) => {
      under(bass, GROUND, a, z, { em, vel: 0.76 }); under(timpani, KETTLE, a, z, { em, vel: 0.68 });
      drum(odaiko, span(a, z, 2), "X ..x . ...x", 1); drum(odaiko, span(a + 1, z, 2), "X . x ..x.", 1); drum(taiko, span(a, z, 2), "x . X ..ox", 0.95); drum(taiko, span(a + 1, z, 2), "x ..x X ..xX", 0.95);
      drum(small, span(a, z, 2), ". ..x . .x..", 0.85); drum(small, span(a + 1, z, 4), ". .xx . x.x.", 0.88); drum(small, span(a + 3, z, 4), ". .xx ..xx x.xX", 0.92);
    };
    // one body: the snake in octaves, chords of the bite above it
    gait(0, 4); gait(4, 16); gait(28, 32); drum(shime, [...span(0, 4), ...span(8, 16), ...span(28, 32)], "o..x o.x X..o x..x", 0.95); drum(shime, span(4, 8), "o... ..o x... ..oo", 0.9); rustle(scales, [...span(0, 4), ...span(8, 16), ...span(28, 32)], "..o. xox ..x. ..o.", 0.95); rustle(scales, span(4, 8), "..o. x.o .... ....", 0.9);
    for (const h of [[trombone, -1], [cello, -1], [horn, 0], [shamisen, 0, 0, true]]) round([h], 0, 4, { vel: 0.8 });
    under(low, RIFF, 0, 4, { vel: 0.72, step: 0 }); clarinet.play(0, "F4+Db5:24 Eb4+A4:24 | F4+Db5:24 A4+Cb5:24 | Bb4+F5:24 Eb4+F4:24 | Bb4+Db5:24 A4+Eb5:24", { step: TWELFTH, vel: 0.5 }); hiss.play(0, "F5!:48 | F5:16 Gb5:4 F5:10 E5:6 F5:12 | F5:48 | F5:24 A5:24", { step: TWELFTH, vel: 0.55 });
    // eight heads, one with every bar; through the second door and back
    round(turn(EIGHT, p), 4, 16, { em, vel: 0.74 }); under(low, RIFF, 4, 8, { em, vel: 0.6, step: 0 });
    // the barrels: suddenly only two, swaying; then the big ones lean in
    const [sings, mate] = p % 2 ? [clarinet, bassoon] : [bassoon, clarinet];
    song(sings, SAKE, 16, 0.8, { to: 4 }); song(mate, MATE, 16, p % 2 ? 0.5 : 0.6, { to: 4 }); song(horn, SAKE, 16, 0.78, { from: 4 }); song(trombone, SAKE, 16, 0.7, { from: 4, octave: -1 }); song(clarinet, MATE, 16, 0.66, { from: 4 }); song(bassoon, MATE, 16, 0.6, { from: 4 });
    song(bass, FLOOR, 16, 0.7); song(floor, HELD, 16, 0.6); hiss.play(19, ".:9 Bb5,^:3", { step: T, vel: 0.6 }); hiss.play(20, "Gb5:6 Bb5:3 Gb5:3 | Gb5:6 Ab5:3 Gb5:3 | F5:9 A5:3", { step: T, vel: 0.6 });
    sway(shamisen, 16, "a . c b . c a . d b . c", 0.6, 0, 3); sway(shamisen, 16, "a b c d b c a b c d b c", 0.66, 4, 7); sway(shamisen, 16, "a b c d c b a b c d b c", 0.68, 7, 8); sway(low, 16, "a . a b . a a . a b . a", 0.6, 4, 8);
    drum(odaiko, [16, 18, 20, 21, 22], "X . x .", 0.9); drum(scales, [16, 17, 18, 20, 21], "x.o ..o x.o ..o", 1); drum(scales, [19], "x . ..x ..x", 1); drum(shime, [20, 21, 22], "o.o x.o o.o x.o", 0.9); drum(taiko, [20, 21], "x ..o X ..o", 0.88); drum(taiko, [22], "..o ..x ..x .x.", 0.92); drum(taiko, [23], "X .xx X.x xxX", 0.98, [0.75, 1.05]); drum(small, [23], ". x.. .x. xxx", 0.9, [0.7, 1.1]);
    timpani.play([16, 20], "Gb2:24 .:24", { step: TWELFTH, vel: 0.65 }); timpani.play(22, "F2:24 F2:24 | Bb2:24 F2:12 F2:4 F2:4 F2:4", { step: TWELFTH, vel: 0.7 });
    // eight heads rise, ever closer on each other, and bite
    rise([[cello, 0], [bassoon, 0], [trombone, 0], [horn, 0], [trombone, 0], [bassoon, 0], [clarinet, 0], [kokyu, 1]], 24, [0, 2, 4, 6, 8, 9, 10, 11], 12, 0.82);
    bass.play(24, "Bb1:6 Db2:6 | E2:6 G2:6 | Bb1:3 Db2:3 E2:3 G2:3 | F1:12", { step: T, vel: 0.78 }); timpani.play(24, "Bb2:3 Bb2,:2 Bb2, Db3:3 Db3,:2 Db3, | E3:3 E3, E3, E3, G2:3 G2 G2 G2 | Bb2 Bb2, Bb2, Bb2 Bb2, Bb2, Db3 Db3 Db3 E3 E3 E3 | F2!:6 F2 F2 F2 F2! F2 F2", { step: T, vel: 0.66, cres: [0.85, 1.2] });
    low.play(24, "Bb2 E3 Db3 Bb2 E3 Db3 Db3 G3 E3 Db3 G3 E3 | E3 Bb3 G3 E3 Bb3 G3 G3 Db4 G3 G3 Db4 G3 | Bb2 Db3 Bb2 Db3 Bb2 Db3 E3 Db3 E3 G3 E3 G3", { step: T, vel: 0.74, cres: [0.8, 1.15] }); shamisen.play(24, ". . Bb3 . . E4 . . Db4 . . G4 | . . E4 . . Bb4 . . G4 . . Db5 | Bb4 Db4 Bb4 Db4 Bb3 Db4 E4 Db4 E4 G4 E4 G4", { step: T, vel: 0.7, cres: [0.85, 1.15] });
    drum(taiko, [24], "X ..x X ..x", 0.92); drum(taiko, [25], "X .xx X .xx", 0.95); drum(taiko, [26], "Xxo Xxx Xxx XxX", 1, [0.88, 1]); drum(small, [25, 26], ". x.. . xxx", 0.9); drum(shime, [24, 25, 26], "oxo xox oxo xox", 0.95); drum(odaiko, [24, 25, 26, 27], "X . X .", 1);
    trombone.play(27, "F3!:9 .:15 A2!:6 Cb3:6 A2:3 F2:3 Gb2:3 A2:3", { step: TWELFTH, vel: 0.9 }); horn.play(27, "Cb4!:9 .:15 Eb4!:6 F4:6 Eb4:3 Cb4:3 A3:3 F3:3", { step: TWELFTH, vel: 0.88 }); clarinet.play(27, "A4!:9 .:15 A4!:6 Cb5:6 A4:3 F4:3 Eb4:3 Cb4:3", { step: TWELFTH, vel: 0.84 }); bassoon.play(27, "Eb4!:9 .:15 F4!:12 .:12", { step: TWELFTH, vel: 0.82 }); kokyu.play(27, "F5!:9 .:15 Eb5!:6 F5:6 .:12", { step: TWELFTH, vel: 0.78 });
    drum(taiko, [27], "X ... X XxXX", 1); drum(small, [27], ". xxx . x.xX", 1); swellTo(cymbal, 28, 108, 0.85);
    // the whole beast
    round(EIGHT, 28, 32, { all: true, em, vel: 0.8 });
    cymbal.note([0, 28], 0, "crash", 4, { vel: 0.7 }); cymbal.note([8, 12, 24], 0, "soft", 4, { vel: 0.75 }); gong.note([0, 12, 28], 0, null, 4, { vel: 0.85 }); gong.note([16, 24], 0, null, 4, { vel: 0.5 });
  };

  defineSong("orochi", {
    title: "大蛇 · Eight Heads, One Hunger",
    space: { size: 3.2, bright: 0.3 },
    write(S, level, pass) { S.meter(4); [dark, ridge, roll, doors, eight][level](S, pass); },
  });
})();
