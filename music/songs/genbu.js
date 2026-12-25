/* 玄武, Genbu, guardian of the north and of winter: a tortoise as old as the mountains and a quick snake coiled round it. One creature, two speeds.
   A flat major with a mixolydian G flat, and here and there a blue C flat: under the slides into C, in the stamp, and in the snake's last word.
   THE TUNE   two steps, a giggle that tumbles down, a hole | three steps up, stop, stop, and a thud a long way below:
              Ab  Eb  F-Eb-C .  |  Ab-Bb-C  Bb  Eb        sixteen steps of equal length, only five different notes (Ab Bb C Eb F)
   THE CANON  the tortoise takes a half note for each step, so that the tune lasts eight bars; the snake takes eighths, four times as fast, and sings
              the very same tune four times over it. Sooner or later there is a walker between them in quarters (twice), at last a sixteenth (eight times).
              Since the notes hold no semitone they all agree; only over D flat and G flat does a fast voice bend its C to D flat, and over E flat to C flat.
              Harmony of the eight slow bars:   Ab | Ab | Fm | Fm | Db | Ab/C | Gb | Eb sus - Eb7
   THE STAIRS (second tune)   long and dotted, wide leaps up, while the bass goes down the stairs:  Db Ab/C Gb/Bb Ab | Db Ab/C Cb Eb7/Bb-Eb7
              In its fourth bar it rests, and there is room for the whole first tune in sixteenths.
   THE STAMP  BOM, ba, blue-third BOM; then a hole, and somebody small has something to say about it.
   No taiko, no cymbals: the feet are kettledrum, log drum, balafon and the left hand of an old piano; guiro for scales, triangle and hand chimes for frost.
     N5  snow on the shell: footsteps, frost, the tune in half notes; the guiro snores        N4  the tortoise wakes, the snow slides off; a walker at double speed
     N3  the snake wakes and teases: four times as fast, from every side      N2  the ice breaks: stamp and groove; then on tiptoe over black ice
     N1  the mountain walks; it stops, listens, sets off again alone; the others join after four, two and one bars, and reach the end together: four speeds at once */
"use strict";
(() => {
  const oct = (text, n) => text.replace(/([A-G]b?)(\d)/g, (_, k, o) => k + (Number(o) + n));
  const cut = (text, from, to) => text.split(" | ").slice(from, to).join(" | ");

  /* ---------------- The tune at four speeds; one step is an eighth, eight to a bar ---------------- */
  const SLOW = "Ab2!:8 | Eb3:8 | F3!:4 Eb3:4 | C3:5 .:3 | Ab2!:4 Bb2:4 | C3:8 | Bb2:8 | Eb2!:7 .";
  const WALK = "Ab3!:2 .:2 Eb4:3 . | F4:2 Eb4:2 C4 .:3 | Ab3:2 Bb3:2 C4:4 | Bb3:3 . Eb3!:3 . | Ab3!:2 .:2 Eb4:3 . | F4:2 Eb4:2 C4 .:3 | Ab3:2 Bb3:2 Db4:4 | Bb3:3 . Eb3!:3 .";
  const SNAKE = "Ab4! . Eb5 - F5 Eb5 C5 . | Ab4 Bb4 C5~ - Bb4 . Eb4! .", BENT = "Ab4! . Eb5 - F5 Eb5 Db5 . | Ab4 Bb4 C5~ - Bb4 . Eb4! .", SLY = "Ab4! . Eb5 - F5 Eb5 Db5 . | Ab4 Bb4 Cb5 - Bb4 . Eb4! .";
  const ROUND = [SNAKE, SNAKE, BENT, SLY];
  // the same as the shamisen plucks it: the open string answers in the gaps
  const PLUCK = ROUND.map((t) => t.replace("Ab4! . Eb5 -", "Ab4! Eb4, Eb5 Eb4,").replace(/C5~ -/, "C5~ Eb4,").replace("Cb5 -", "Cb5 Eb4,").replace("Bb4 . Eb4! .", "Bb4 Eb4, Eb4! Eb4,"));
  const DART = { Ab: "Ab4! . Eb5 . F5 Eb5 C5 . Ab4 Bb4 C5 . Bb4 . Eb4! .", Db: "Ab4! . Eb5 . F5 Eb5 Db5 . Ab4 Bb4 Db5 . Bb4 . Eb4! .", Eb: "Ab4! . Eb5 . F5 Eb5 Db5 . Ab4 Bb4 Cb5 . Bb4 . Eb4! ." };        // in sixteenths, one bar
  const DARTS = ["Ab", "Ab", "Ab", "Ab", "Db", "Ab", "Db", "Eb"];
  const HT = "Ab Ab Fm Fm Db Ac Gb Es/Eb";
  // a wide voice above the canon; its last bar is the suspension of the harmony
  const SKY = "Eb5:8 | C5:4 Eb5:4 | Ab5:6 Eb5:2 | C5:4 Eb5:4 | F5:6 Ab5:2 | Ab5:4 Eb5:4 | Db5:4 Bb4:4 | Ab4:4 G4:4";
  // sly answers in the holes of the slow tune
  const HUH = [". . . . . Gb5~ Eb5 C5^", ". . . . . Ab5~2 F5 C5^", ". . . . . F5~ Eb5 Ab4^", ". . . . . Ab4 C5~ Eb5^"];

  /* ---------------- The stairs ---------------- */
  const B1 = "F4:3 Ab4 Db5!:3 F5 | Eb5:4 C5:2 Ab4:2 | Bb4:3 Db5 Gb5!:3 F5 | Eb5:6 .:2", B2 = "F4:3 Ab4 Db5!:3 F5 | Eb5:4 Ab5!:3 F5 | Gb5:3 Eb5 Cb5:3 Db5 | Bb4:6 G4:2", B = `${B1} | ${B2}`;
  const HB = "Db Ac Gs Ab Db Ac Cb Ed/Eb";
  const DOWN = "Db3:6 Ab2:2 | C3:6 Eb3:2 | Bb2:6 Db3:2 | Ab2:4 Eb3:2 Ab2:2 | Db3:6 Ab2:2 | C3:4 Ab2:4 | Cb3:6 Gb2:2 | Bb2:4 Eb2:4";
  const INNER = "Ab3:6 Bb3:2 | Ab3:4 Eb4:4 | Db4:4 Bb3:4 | C4:4 Eb4:2 C4:2 | Ab3:6 Bb3:2 | Ab3:4 C4:4 | Eb4:4 Gb4:4 | Db4:8";
  const TAIL = ". . F5 Eb5 C5 . . . . . . . . . . .";                                          // the giggle, in the long notes of the stairs

  /* ---------------- The harmony ---------------- */
  //    kettledrum: root, fifth | left hand a-d | right hand a-f | held | balafon a-f | the stamp: root, blue third, third
  const CHORDS = {
    Ab: ["Ab2 Eb3", "Ab1 Eb2 F2 Gb2", "Ab3 C4 Eb4 F4 Ab4 C5", "Ab3+C4+Eb4", "C4 Eb4 F4 Ab4 C5 Eb5", "Ab2 Cb3 C3"], Ac: ["C3 Ab2", "C2 Ab1 Eb2 C2", "Ab3 Eb4 Ab4 F4 C5 Eb5", "Ab3+C4+Eb4", "C4 Eb4 F4 Ab4 C5 Eb5"],
    Fm: ["F2 C3", "F1 C2 Eb2 C2", "Ab3 C4 F4 Eb4 Ab4 C5", "Ab3+C4+F4", "C4 Eb4 F4 Ab4 C5 Eb5"], Db: ["Db3 Ab2", "Db2 Ab1 Bb1 Db2", "Ab3 Db4 F4 Eb4 Ab4 Db5", "Ab3+Db4+F4", "Db4 Eb4 F4 Ab4 Db5 Eb5", "Db3 E3 F3"],
    Gb: ["Gb2 Db3", "Gb1 Db2 Eb2 Db2", "Bb3 Db4 Gb4 Eb4 Bb4 Db5", "Gb3+Bb3+Db4", "Bb3 Db4 Eb4 Gb4 Bb4 Db5", "Gb2 A2 Bb2"], Gs: ["Bb2 Gb2", "Bb1 Gb1 Db2 Bb1", "Bb3 Db4 Gb4 Eb4 Bb4 Db5", "Gb3+Bb3+Db4", "Bb3 Db4 Eb4 Gb4 Bb4 Db5"],
    Cb: ["Cb3 Gb2", "Cb2 Gb1 Ab1 Gb1", "Cb4 Eb4 Gb4 Ab4 Cb5 Eb5", "Gb3+Cb4+Eb4", "Cb4 Eb4 Gb4 Ab4 Cb5 Eb5"],
    Es: ["Eb3 Bb2", "Eb2 Bb1 Eb2 Bb1", "Ab3 Db4 Eb4 Bb4 Db5 Eb5", "Ab3+Db4+Eb4", "Bb3 Db4 Eb4 Ab4 Db5 Eb5"], Eb: ["Eb3 Bb2", "Eb2 Bb1 Db2 Eb2", "G3 Db4 G4 Bb4 Eb5 Db5", "G3+Db4+Eb4", "Bb3 Db4 Eb4 G4 Db5 Eb5", "Eb2 Gb2 G2"], Ed: ["Bb2 Eb3", "Bb1 Eb2 Db2 Bb1", "G3 Db4 G4 Bb4 Eb5 Db5", "G3+Db4+Eb4", "Bb3 Db4 Eb4 G4 Db5 Eb5"],
  };
  const KETTLE = 0, LEFT = 1, RIGHT = 2, HOLD = 3, WOOD = 4, STAMP = 5;

defineSong("genbu", {
  title: "玄武 · The Tortoise and the Snake",
  space: { size: 2.5, bright: 0.5 },
  write(S, level, pass) {
    const odd = pass % 2 === 1, by = (...x) => x[level], turn = (...x) => x[pass % x.length];
    /* ---- Tools. A part is opened with its first note, so that a level loads no instrument it does not play. ---- */
    const make = (inst, vol, pan, echo, more) => { let p; const act = (how) => (...x) => (p = p || S.part(inst, { vol, pan, echo, ...more }))[how](...x); return { play: act("play"), hits: act("hits"), note: act("note") }; };
    /* A figure for each bar; letters are notes of its chord, X/Y is a chord for each half; several figures take turns. */
    const fig = (part, column, from, chords, shapes, o = {}) => chords.split(" ").forEach((bar, i, all) => {
      const [x, y = x] = bar.split("/"), list = [].concat(shapes), words = list[i % list.length].trim().split(/\s+/), [g0, g1] = o.grow || [1, 1];
      part.play(from + i, words.map((w, k) => w.replace(/[a-f]/g, (c) => CHORDS[k * 2 < words.length ? x : y][column].split(" ")["abcdef".indexOf(c)])).join(" "),
        { ...o, step: 4 / words.length, vel: (o.vel || 0.6) * (g0 + (g1 - g0) * i / Math.max(1, all.length - 1)) });
    });
    const held = (part, from, chords, o = {}) => chords.split(" ").forEach((bar, i, all) => {
      const cs = bar.split("/"), [g0, g1] = o.grow || [1, 1];
      part.play(from + i, cs.map((c) => `${CHORDS[c][HOLD]}:${4 / cs.length}`).join(" "), { ...o, step: 1, vel: (o.vel || 0.55) * (g0 + (g1 - g0) * i / Math.max(1, all.length - 1)) });
    });
    const beat = (part, from, count, patterns, o) => { const all = [].concat(patterns); for (let i = 0; i < count; i++) part.hits(from + i, all[i % all.length], o); };
    /* The snake goes round four times; each time somebody else is the snake: [part, octave] */
    const round = (from, who, o = {}) => who.forEach((w, i) => { if (w) w[0].play(from + 2 * i, oct((w[2] || ROUND)[i], w[1]), { vel: 0.7, ...o }); });
    const dart = (part, from, octave, bars, o) => bars.forEach((k, i) => { if (k) part.play(from + i, oct(DART[k], octave), { step: 0.25, vel: 0.65, ...o }); });
    const both = (text) => text.replace(/([A-G]b?)(\d)(!?)/g, (_, k, n, x) => (k === "Eb" && n === "2" ? `Eb2${x}` : `${k}${n - 1}${x}+${k}${n}${x}`));      // octaves for the left hand

    /* ---- The players ---- */
    const crisp = { release: 0.1 };
    const tuba = make("tuba", by(1, 1, 1, 1.05, 1.1), -0.05, by(0.4, 0.32, 0.28, 0.24, 0.22), { release: 0.2 }), bassoon = make("bassoon", by(0.9, 1.05, 1.05, 1.1, 1.15), -0.25, 0.3, { release: 0.14 });
    const trombone = make("trombone", by(0, 0.85, 0.85, 1, 1.12), 0.2, 0.3, { release: 0.16 }), bones = make("trombone", 0.45, 0.35, 0.3, { release: 0.12 });
    const clar = make("clarinet", by(0.8, 1.05, 1.2, 1.28, 1.35), 0.3, by(0.45, 0.35, 0.28, 0.28, 0.26), crisp), xylo = make("xylo", by(0.3, 0.45, 0.64, 0.68, 0.74), 0.45, 0.28);
    const mute = make("mutetrumpet", by(0.6, 0.6, 0.75, 0.85, 0.9), -0.45, by(0.65, 0.5, 0.35, 0.32, 0.3), { release: 0.14, tone: 4200 });
    const viola = make("viola", by(0.6, 0.8, 0.9, 0.98, 1.1), 0.12, 0.36, { attack: 0.05 }), pad = make("viola", by(0, 0.3, 0.32, 0.34, 0.36), -0.2, 0.4, { attack: 0.2, release: 0.5 });
    const piano = make("piano", by(0.7, 0.66, 0.66, 0.68, 0.7), -0.15, 0.2), right = make("piano", by(0, 0.5, 0.5, 0.52, 0.52), -0.3, 0.22, { damp: true, release: 0.15 });
    const sham = make("shamisen", by(0, 0, 0.75, 0.8, 0.82), -0.4, 0.24), kettle = make("timpani", by(0.6, 0.7, 0.75, 0.85, 0.95), 0.05, 0.3);
    const bala = make("balafon", by(0, 0.55, 0.62, 0.7, 0.75), 0.25, 0.22), log = make("logdrum", by(0.55, 0.52, 0.5, 0.52, 0.55), -0.1, by(0.4, 0.28, 0.22, 0.2, 0.18));
    const feet = make("logdrum", by(0.42, 0.55, 0.62, 0.78, 0.92), 0, 0.3, { tune: -12 }), step = (from, count, text) => beat(feet, from, count, text, { vel: 0.95 });      // an octave lower: the tortoise itself
    const guiro = make("guiro", by(0.3, 0.3, 0.38, 0.42, 0.45), 0.55, 0.25), tri = make("triangle", by(0.3, 0.26, 0.26, 0.26, 0.28), -0.55, 0.45), chime = make("handchime", by(0.7, 0.55, 0.5, 0.55, 0.5), 0.4, 0.5), tree = make("marktree", by(0.35, 0.45, 0.4, 0.5, 0.5), -0.3, 0.5);
    const ting = (bars, at, key = "open", vel = 0.5) => tri.note(bars, at, key, 1, { vel }), snow = (bars, at = 0, key = "down", vel = 0.6) => tree.note(bars, at, key, 3, { vel });
    /* Scales on stone: long, short, short. */
    const scales = (from, count, vel = 0.6) => { for (let i = 0; i < count; i++) for (const [at, k, v] of [[1, "long", 0.9], [2, "hit", 0.6], [2.5, "hit2", 0.75], [3, "long", 0.9], [3.75, "hit", 0.6]]) guiro.note(from + i, at, k, 0.5, { vel: vel * v }); };

    /* ================ N5: snow on the shell ================ */
    if (level === 0) {
      S.tempo(76); S.meter(4); S.bars(20); S.volume(1.08);
      // four feet, one after the other
      beat(log, 0, 10, ["x...o.....o.....", "x...o.....o...o."]); beat(log, 10, 8, ["x.........o.....", "o.........o...o."]); beat(log, 18, 2, ["x...o.....o.....", "x...o.....o...o."]);
      fig(kettle, KETTLE, 0, `Ab Ab ${HT}`, "a . . . . . . .", { vel: 0.5 }); fig(kettle, KETTLE, 18, "Ab Eb", "a . . . . . . .", { vel: 0.5 });
      step(2, 8, "X..............."); step(10, 10, ["X...............", "................"]);
      ting([0, 4, 8, 12, 16], 1.5, "open", 0.45); ting([1, 3, 5, 7, 9, 11, 13, 15, 17, 19], 3.5, "mute", 0.4); ting([2, 6, 10, 14, 18], 2.5, "open", 0.35);
      chime.play(0, ". . Eb6, . . . C6, . | . . Bb5, . . . Eb5, .", { vel: 0.6 });
      // the tune, a half note for each step
      const old = turn(tuba, bassoon, tuba, piano);
      old.play(2, old === bassoon ? oct(SLOW, 1) : old === piano ? both(SLOW) : SLOW, { vel: old === piano ? 0.95 : 0.72 });
      if (old !== piano) fig(piano, LEFT, 2, HT, "a . . . . . . .", { vel: 0.42 });
      // frost: single notes first, then the same tune twice as fast, very far away
      chime.play(2, "C5, . Eb5, . Ab5, . . . | . . C6, . Bb5, . Ab5, . | C5, . Eb5, . Ab5, . . . | . . . . C6, . Ab5, .", { vel: 0.68 });
      if (pass === 2) clar.play(6, cut(oct(WALK, 1), 4, 8), { vel: 0.42 }); else chime.play(6, cut(oct(WALK, 2), 4, 8).replace(/!/g, ""), { vel: 0.5 });
      fig(chime, RIGHT, 6, "Db Ac Gb Es/Eb", ". . b . . . c .", { vel: 0.36 });
      // the stairs, half asleep
      const dreamer = turn(bassoon, clar, viola, bassoon);
      dreamer.play(10, dreamer === bassoon ? oct(B, -1) : B, { vel: 0.6 });
      fig(chime, RIGHT, 10, HB, [". . b . e . c .", ". . c . f . e ."], { vel: 0.42 }); tuba.play(10, DOWN, { vel: 0.4 });
      fig(piano, RIGHT, 10, HB, ["a . . . . . . .", "a . . . c . . ."], { vel: 0.4 });
      // the snake snores; snow slides from a branch; a twitch in its sleep
      guiro.note([1, 9, 18], 2, "long", 1, { vel: 0.4 }); snow([9], 2, "down", 0.4); snow([18], 0, "down", 0.45);
      (odd ? xylo : clar).play(19, odd ? ". . F5, Eb5, C5, . . ." : ". . F4, Eb4, C4, . . .", { vel: 0.5 }); chime.play(18, "Ab5, . . . Eb5, . C5, . | . . . . . . Bb5, .", { vel: 0.55 });
      tuba.play(18, "Ab2:6 .:2 | .:4 Eb2:4", { vel: 0.5 });
    }

    /* ================ N4: the tortoise wakes ================ */
    if (level === 1) {
      S.tempo(88); S.meter(4); S.bars(24); S.volume(0.79);
      snow(0, 0, "down", 0.8); snow([8, 16], 0, "up", 0.5);
      // the gait: heavy in front, a shuffle behind
      const GAIT = ["X..ox...x..ox.o.", "X..ox...x.o.x..o"], OFF = ". . b+c . . . b+e .";
      beat(log, 0, 8, GAIT); beat(log, 8, 7, ["X..o....x..o..o.", "X..o....x.o.x..."]); log.hits(15, "X..ox..ox.oxx.xx", { cres: [0.7, 1.1] }); beat(log, 16, 8, GAIT);
      step(0, 8, ["X.......X.......", "X.......X.....X."]); step(8, 8, "X..............."); step(16, 8, ["X.......X.......", "X.......X.....X."]);
      fig(piano, LEFT, 0, HT, ["a - - . a . b .", "a - - . a . b a"], { vel: 0.62 }); fig(piano, LEFT, 8, HB, "a - - - . . b .", { vel: 0.55 }); fig(piano, LEFT, 16, HT, ["a - - . a . b .", "a - - . a . b a"], { vel: 0.66 });
      fig(right, RIGHT, 0, HT, OFF, { vel: 0.55 }); fig(right, RIGHT, 16, HT, OFF, { vel: 0.6 }); fig(kettle, KETTLE, 0, HT, ["a . . . b . . .", "a . . . b . . a"], { vel: 0.62 }); fig(kettle, KETTLE, 16, HT, ["a . . . b . . .", "a . . . b . a a"], { vel: 0.68 }); fig(kettle, KETTLE, 8, HB, "a . . . . . . .", { vel: 0.55 });
      fig(bala, WOOD, 0, HT, ". . . a . b c . . a . b . c . .", { vel: 0.5 }); fig(bala, WOOD, 8, HB, ["a . b . c . e . d . c . b . c .", "a . b . d . e . f . e . c . b ."], { vel: 0.46 }); fig(bala, WOOD, 16, HT, [". . . a . b c . . a . b . c . .", ". . . a . b c . e . c . b . a ."], { vel: 0.56 });
      // slow, and twice as fast
      const walker = turn(bassoon, trombone, bassoon, clar);
      tuba.play(0, SLOW, { vel: 0.68 }); walker.play(0, WALK, { vel: 0.72 }); held(pad, 4, "Db Ac Gb Es/Eb", { vel: 0.5 });
      mute.play([1], HUH[0], { vel: 0.55 }); mute.play([5], HUH[2], { vel: 0.55 }); ting([0, 2, 4, 6, 16, 18, 20, 22], 1, "open", 0.4); ting([1, 3, 5, 7, 17, 19, 21, 23], 3, "mute", 0.5);
      // the stairs
      const [one, two] = turn([trombone, trombone], [viola, viola], [bassoon, viola], [clar, trombone]), low = (p) => p === trombone || p === bassoon;
      one.play(8, low(one) ? oct(B1, -1) : B1, { vel: 0.7 }); two.play(12, low(two) ? oct(B2, -1) : B2, { vel: 0.74 }); tuba.play(8, DOWN, { vel: 0.56 });
      if (one !== viola) held(pad, 8, "Db Ac Gs Ab", { vel: 0.55 }); (two === trombone ? viola : bassoon).play(12, cut(INNER, 4, 8), { vel: 0.5 });
      fig(chime, RIGHT, 8, HB, [". . e . . . f .", ". . f . . . e ."], { vel: 0.5 }); (one === clar ? chime : clar).play(11, ". . . F5, Eb5, C5, . .", { vel: 0.5 }); ting([8, 10, 12, 14], 2, "open", 0.4);
      // again, warmer; at the end the snake opens one eye
      const again = turn(trombone, bassoon, viola, trombone);
      tuba.play(16, SLOW, { vel: 0.76 }); if (pass !== 1) bassoon.play(16, oct(SLOW, 1), { vel: 0.5 }); again.play(16, WALK, { vel: 0.78 }); if (again !== viola) viola.play(16, oct(SKY, 0), { vel: 0.42 });
      mute.play(17, HUH[1].replace("Ab5~2 F5", "Gb5~ Eb5"), { vel: 0.58 }); mute.play(19, HUH[3], { vel: 0.58 });
      guiro.note([20, 22], 3, "long", 1, { vel: 0.55 }); (odd ? xylo : clar).play(22, oct(SLY, odd ? 1 : 0), { vel: 0.55 });
    }

    /* ================ N3: the snake wakes and teases ================ */
    if (level === 2) {
      S.tempo(102); S.meter(4); S.bars(28); S.volume(0.8);
      const GAIT = ["X..ox.o.x..ox.oo", "X..ox.o.x.oox.xo"], OFF = [". . b+c . . b+e . .", ". . b+c . . b+e . c"];
      const C = [clar, 0], X = [xylo, 1], P = [sham, 0, PLUCK], M = [mute, 0], order = turn([C, X, P, C], [X, P, C, M], [P, C, X, C], [C, M, P, X]);
      // all by itself: here I am! … thud
      round(0, [turn(C, X, P, C)], { vel: 0.8 }); if (pass > 1) dart(xylo, 1, 1, ["Ab"], { vel: 0.55 }); guiro.note(0, 0, "long", 1, { vel: 0.8 }); guiro.note([0, 1], 3.5, "hit", 1, { vel: 0.6 }); snow(0, 0, "up", 0.6);
      tuba.play(1, ".:6 Eb2!:2", { vel: 0.8 }); piano.play(1, ".:6 Eb2!:2", { vel: 0.7 }); kettle.play([0], ". . . . . . . Eb3", { vel: 0.5 }); kettle.play([1], ". . . . . . Eb3! .", { vel: 0.7 }); log.hits(0, "x.......x.....o.|x.......x...X.o."); bala.play(0, "C4 . . . Eb4 . . . | C4 . . . Eb4 . . .", { vel: 0.5 });
      // four times as fast
      const canon = (from, v) => {
        tuba.play(from, SLOW, { vel: 0.78 * v }); fig(piano, LEFT, from, HT, ["a - - a . . b .", "a - - a . . b a"], { vel: 0.66 * v }); fig(kettle, KETTLE, from, HT, ["a . . a b . . .", "a . . a b . a a"], { vel: 0.64 * v });
        beat(log, from, 8, GAIT); step(from, 8, ["X.....X.X.......", "X.....X.X...X..."]); fig(right, RIGHT, from, HT, OFF, { vel: 0.55 * v }); fig(bala, WOOD, from, HT, ["a . . b c . b . a . . b d . c b", "a . . b c . b . e . c . b . c b"], { vel: 0.52 * v }); scales(from, 8, 0.55 * v);
      };
      canon(2, 1); round(2, order, { vel: 0.74 }); held(pad, 6, "Db Ac Gb Es/Eb", { vel: 0.5 }); trombone.play(2, SLOW, { vel: 0.42 });
      (order[0] === M || order[1] === M ? clar : mute).play(5, HUH[3], { vel: 0.6 }); ting([2, 4, 6, 8], 1.5, "open", 0.4);
      // the stairs; whenever the tune holds its breath, a giggle
      const [one, two] = turn([bassoon, trombone], [mute, viola], [viola, trombone], [clar, viola]), low = (p) => p === trombone || p === bassoon;
      one.play(10, low(one) ? oct(B1, -1) : B1, { vel: 0.78 }); two.play(14, low(two) ? oct(B2, -1) : B2, { vel: 0.8 }); if (pass === 0) mute.play(14, B2, { vel: 0.5 }); if (one === mute) bassoon.play(10, oct(B1, -1), { vel: 0.66 });
      tuba.play(10, DOWN, { vel: 0.6 }); fig(piano, LEFT, 10, HB, "a - - . b . a .", { vel: 0.52, grow: [0.85, 1.15] }); fig(kettle, KETTLE, 10, HB, "a . . . . . b .", { vel: 0.55, grow: [0.7, 1.2] }); held(pad, 10, "Db Ac Gs Ab", { vel: 0.56 }); (two === viola ? bassoon : viola).play(14, cut(INNER, 4, 8), { vel: 0.52 });
      step(10, 8, "X.........X....."); beat(log, 10, 4, ["x..o..o...o.....", "x..o..o...o.x.o."]); beat(log, 14, 3, ["X..o..o.x..o..o.", "X..o..o.x.o.x.o."]); log.hits(17, "X.oxx.oxx.xxxXxX", { cres: [0.7, 1.1] }); fig(bala, WOOD, 10, HB, ["a . b c d . c . e . d c b . c .", "a . b c e . c . f . e c b . c ."], { vel: 0.5 }); fig(chime, RIGHT, 10, HB, ". . f . . . e .", { vel: 0.5 });
      xylo.play([11, 15], oct(TAIL, 1), { step: 0.25, vel: 0.6 }); dart(odd ? sham : xylo, 13, odd ? 0 : 1, ["Ab"], { vel: 0.68 }); dart(clar, 17, 0, ["Eb"], { vel: one === clar ? 0.5 : 0.6 }); ting([10, 12, 14, 16], 2, "open", 0.45);
      // three speeds
      canon(18, 1.08); (odd ? bassoon : trombone).play(18, WALK, { vel: 0.72 }); round(18, turn([C, C, X, C], [C, P, C, P], [C, X, C, P], [P, C, C, C]), { vel: 0.76 }); round(18, turn([null, X, C, X], [X, null, X, X], [null, C, X, X], [null, X, X, X]), { vel: 0.62 });
      viola.play(18, SKY, { vel: 0.5 }); mute.play(19, HUH[0], { vel: 0.62 }); mute.play(21, HUH[3], { vel: 0.62 }); ting([18, 20, 22, 24], 1.5, "open", 0.45);
      // twice round the shell, at a run. The tortoise: hm. HM.
      dart(xylo, 26, 1, ["Ab", null], { vel: 0.74 }); dart(odd ? clar : sham, 27, 0, ["Eb"], { vel: 0.74 }); dart(odd ? sham : clar, 26, 0, ["Ab"], { vel: 0.55 }); guiro.note([26, 27], 0, "long", 1, { vel: 0.7 }); guiro.note([26, 27], 2, "long", 1, { vel: 0.7 });
      tuba.play(26, ".:4 Ab2:2 .:2 | .:4 Eb2!:3 .", { vel: 0.8 }); bassoon.play(26, ".:4 Ab2:2 .:2 | .:4 Eb3!:3 .", { vel: 0.7 }); piano.play(26, ". . . . Ab1 . . . | . . . . Eb2! . . .", { vel: 0.7 }); kettle.play(26, ". . . . Ab2 . . . | . . . . Eb3! . Eb3 Eb3", { vel: 0.72 }); feet.hits([26, 27], "........X.......", { vel: 0.95 }); log.hits(26, "o.o.o.o.X...o.o.|o.o.o.o.X.x.xxxx"); fig(bala, WOOD, 26, "Ab Es/Eb", "a . . . c . . . a . . . c . b .", { vel: 0.5 });
    }

    /* ---- N2 and N1 share the groove ---- */
    const GAIT = ["X.oxo.XoxoX.x.oo", "X.oxo.XoxoX.xoxo"];
    const LEFTY = ["a . . a . . b . a . . a . . d .", "a . . a . . b . a . b . a . b ."], CHOP = [". . . b+c . . b+c . . . b+e . . b+c . .", ". . . b+c . . b+c . . . b+e . b+c . . ."];
    const RATTLE = ["a c b c a c d c a c b c e c b c", "a c b c e c d c a c b c d c b c"];
    const groove = (from, chords, v, o = {}) => {
      const n = chords.split(" ").length;
      beat(log, from, n, GAIT, { vel: v }); step(from, n, ["X.....X.X.......", "X.....X.X..X..X."]); fig(piano, LEFT, from, chords, LEFTY, { vel: 0.6 * v }); fig(right, RIGHT, from, chords, CHOP, { vel: 0.56 * v }); fig(kettle, KETTLE, from, chords, ["a . . a . . b . a . . . b . . .", "a . . a . . b . a . . . b . a a"], { vel: 0.7 * v });
      if (!o.thin) fig(bala, WOOD, from, chords, RATTLE, { vel: 0.5 * v }); scales(from, n, 0.6 * v);
    };
    /* The stamp: everybody low, BOM … ba … ba-BOM; `more` goes on stamping to the end of the bar. */
    const stamp = (from, chords, more, v = 1) => chords.split(" ").forEach((c, i) => {
      const text = more.includes(i) ? "a! . . a . . b c a! . . a a . b c" : "a! . . a . . b c a! - . . . . . .";
      for (const [p, k] of [[tuba, 0.82], [trombone, 0.72], [piano, 0.72]]) fig(p, STAMP, from + i, c, text, { vel: k * v, len: 0.45 });
      bassoon.play(from + i, oct(text.replace(/[abc]/g, (x) => CHORDS[c][STAMP].split(" ")["abc".indexOf(x)]), 1), { step: 0.25, vel: 0.7 * v, len: 0.45 }); fig(kettle, KETTLE, from + i, c, more.includes(i) ? "a! . . a . . . a a! . . a a . a a" : "a! . . a . . . a a! . . . . . . .", { vel: 0.8 * v });
      step(from + i, 1, more.includes(i) ? "X..X....X..X..X." : "X..X....X......."); log.hits(from + i, more.includes(i) ? "X..x..xxX..xx.xx" : "X..x..xxX.......");
    });

    /* ================ N2: the ice breaks ================ */
    if (level === 3) {
      S.tempo(118); S.meter(4); S.bars(32); S.volume(0.74);
      const C = [clar, 0], X = [xylo, 1], P = [sham, 0, PLUCK], M = [mute, 0];
      const HS = "Ab Ab Db Ab Gb Db Eb Eb";
      stamp(0, HS, [3, 7]); snow(0, 0, "down", 0.9); ting([0, 2, 4, 6], 0, "open", 0.6);
      // what the small ones have to say about it
      const say = [[xylo, "Ab5 C6 Eb6! C6 Ab5 ."], [clar, "Eb5 F5 Ab5! F5 Eb5 C5"], [mute, "Ab4 - F5~2 - Db5^ -"], null, [sham, "Db5 Eb5 Db5! Bb4 Ab4 Gb4"], [xylo, "F6 Eb6 Db6! Ab5 F5 ."], [clar, "Bb4 Db5 Eb5! Db5 Bb4 G4"], null];
      const other = [[clar, "C5 Eb5 F5! Eb5 C5 Ab4"], [mute, "Eb5 - Gb5~2 - C5^ -"], [xylo, "F5 Ab5 Db6! Ab5 F5 ."], null, [clar, "Db5 Eb5 Gb5! Eb5 Db5 Bb4"], [sham, "F5 Eb5 Db5! Ab4 F4 Ab4"], [xylo, "Bb5 Db6 Eb6! Db6 Bb5 ."], null];
      (odd ? other : say).forEach((x, i) => { if (x) x[0].play(i, `.:10 ${x[1]}`, { step: 0.25, vel: 0.78 }); }); for (const i of [0, 1, 2, 4, 5, 6]) guiro.note(i, 2.5, i % 2 ? "hit2" : "long", 0.5, { vel: 0.75 });
      fig(bala, WOOD, 4, "Gb Db Eb Eb", "a . a c . a . d a . . . . . . .", { vel: 0.56 }); held(pad, 4, "Gb Db Eb Eb", { vel: 0.6, grow: [0.7, 1.2] }); viola.play(7, "Bb4 - Db5 - Eb5 - G5 -", { vel: 0.62, cres: [0.8, 1.15] }); xylo.play(7, ". . . . . . . . Eb5 F5 G5 Bb5 Db6 Eb6 F6 G6", { step: 0.25, vel: 0.62, cres: [0.7, 1.1] });
      // the canon, with hips
      groove(8, HT, 1); tuba.play(8, SLOW, { vel: 0.84 }); trombone.play(8, SLOW, { vel: 0.7 }); if (odd) bassoon.play(8, WALK, { vel: 0.7 });
      round(8, turn([C, P, X, C], [X, C, P, C], [P, X, C, P], [C, M, C, X]), { vel: 0.8 }); round(8, turn([null, null, C, X], [null, null, X, X], [null, C, null, C], [null, null, X, C]), { vel: 0.6 });
      mute.play(9, HUH[0], { vel: 0.68 }); if (pass !== 3) mute.play(11, HUH[3], { vel: 0.68 }); mute.play(13, HUH[2], { vel: 0.66 }); held(pad, 12, "Db Ac Gb Es/Eb", { vel: 0.58 }); ting([8, 12], 0, "open", 0.6);
      // on tiptoe over black ice
      const solo = turn(viola, clar, bassoon, trombone), two = turn(clar, viola, viola, clar);
      solo.play(16, solo === bassoon || solo === trombone ? oct(B1, -1) : B1, { vel: 0.72 }); two.play(20, B2, { vel: 0.76, cres: [0.92, 1.12] }); if (solo === bassoon || solo === trombone) two.play(16, ".:8 | .:8 | .:8 | . . Ab4, Bb4, C5, - . .", { vel: 0.55 });
      fig(chime, RIGHT, 16, HB, ["a . c . e . f . e . . . c . . .", "b . c . f . e . c . . . e . . ."], { vel: 0.58 }); fig(piano, LEFT, 16, "Db Ac Gs Ab", "a . . . . . . .", { vel: 0.5 }); tuba.play(20, cut(DOWN, 4, 8), { vel: 0.58 }); fig(piano, LEFT, 20, "Db Ac Cb Ed/Eb", "a - - . b . a .", { vel: 0.55 });
      step(20, 4, ["X...............", "X.........X.....", "X.........X.....", "X.......X...X..."]); beat(log, 16, 4, ["x.....o...o.....", "x.....o.....o.o."]); beat(log, 20, 3, ["x..o..o.x..o..o.", "x..o..o.x.o.x.o."]); log.hits(23, "x.oxx.oxx.xxXxXX", { cres: [0.7, 1.15] }); ting([16, 18, 20, 22], 1.5, "open", 0.55); ting([17, 19, 21], 3.5, "mute", 0.55); guiro.note([17, 19, 21], 3, "long", 1, { vel: 0.55 });
      dart(xylo, 19, 1, ["Ab"], { vel: 0.55 }); xylo.play([17, 21], oct(TAIL, 1), { step: 0.25, vel: 0.55 }); held(pad, 20, "Db Ac Cb Ed/Eb", { vel: 0.55, grow: [0.8, 1.2] }); fig(bala, WOOD, 20, "Db Ac Cb Ed/Eb", "a . b c d . c b e . d c b . c .", { vel: 0.54, grow: [0.85, 1.15] }); bassoon.play(22, "Eb4:4 Gb4:4 | Db4:8", { vel: 0.6 });
      kettle.play(22, "Cb3 . . . . . . . . . . . Cb3 . Cb3 . | Bb2 . Bb2 . Bb2 Bb2 Bb2 Bb2 Eb3 Eb3 Eb3 Eb3 Eb3! Eb3 Eb3! Eb3", { step: 0.25, vel: 0.72, cres: [0.6, 1.15] });
      // three speeds, and a sixteenth that cannot wait
      groove(24, HT, 1.06); tuba.play(24, SLOW, { vel: 0.9 }); trombone.play(24, SLOW, { vel: 0.78 }); bassoon.play(24, WALK, { vel: 0.85 }); if (odd) viola.play(24, WALK, { vel: 0.72 }); else viola.play(24, SKY, { vel: 0.62 });
      round(24, [C, C, C, C], { vel: 0.8 }); round(24, turn([X, P, X, X], [P, X, P, X], [X, X, P, X], [P, X, X, X]), { vel: 0.68 }); dart(sham, 24, 0, turn([null, "Ab", null, "Ab"], [null, null, null, null, null, "Ab", null, "Eb"], ["Ab", null], [null, "Ab"]), { vel: 0.66 });
      mute.play(25, HUH[0], { vel: 0.7 }); mute.play(27, HUH[3], { vel: 0.7 }); mute.play(29, HUH[2], { vel: 0.68 }); ting([24, 28], 0, "open", 0.65); snow(24, 0, "up", 0.6); snow(31, 1, "up", 0.6);
    }

    /* ================ N1: the mountain walks ================ */
    if (level === 4) {
      S.tempo(134); S.meter(4); S.bars(40); S.volume(0.69);
      const C = [clar, 0], X = [xylo, 1], P = [sham, 0, PLUCK];
      const giant = (from, v = 1) => { tuba.play(from, SLOW, { vel: 0.92 * v }); trombone.play(from, SLOW, { vel: 0.86 * v }); };
      // all its weight, and the snake on top
      groove(0, HT, 1.05); giant(0); piano.play(0, both(SLOW), { vel: 0.66 }); viola.play(0, SKY, { vel: 0.72 }); held(bones, 0, HT, { vel: 0.5 });
      round(0, turn([C, C, C, C], [X, C, X, C], [C, X, C, X], [C, C, X, C]), { vel: 0.84 }); round(0, turn([P, X, P, X], [P, P, C, X], [P, C, P, C], [X, P, P, X]), { vel: 0.74 });
      mute.play(1, HUH[0], { vel: 0.76 }); mute.play(3, HUH[3], { vel: 0.76 }); mute.play(5, HUH[2], { vel: 0.74 }); snow([0], 0, "down", 0.9); ting([0, 4, 8, 12, 32, 36], 0, "open", 0.7);
      // the stairs, wide
      groove(8, "Db Ac Gs Ab", 0.82, { thin: true }); groove(12, "Db Ac Cb Ed/Eb", 1.05); tuba.play(8, DOWN, { vel: 0.8 }); viola.play(8, B1, { vel: 0.84 }); viola.play(12, B2, { vel: 0.95 }); (odd ? bassoon : trombone).play(8, oct(B, -1), { vel: odd ? 0.9 : 0.82 }); (odd ? trombone : bassoon).play(8, INNER, { vel: 0.66 }); if (pass > 1) clar.play(8, B1, { vel: 0.66 }); clar.play(12, B2, { vel: 0.7 });
      xylo.play([9, 13], oct(TAIL, 1), { step: 0.25, vel: 0.72 }); dart(xylo, 11, 1, ["Ab"], { vel: 0.76 }); dart(sham, 11, 0, ["Ab"], { vel: 0.72 }); dart(xylo, 15, 1, ["Eb"], { vel: 0.72 }); fig(sham, RIGHT, 8, "Db Ac Gs", "d . b . e . b . d . b . f . b .", { vel: 0.56 }); fig(sham, RIGHT, 12, "Db Ac Cb Ed/Eb", "d . b . e . b . d . b . f . b .", { vel: 0.58 });
      // the stamp
      const HS = "Ab Db Gb Eb"; stamp(16, HS, [3], 1.08); held(bones, 16, HS, { vel: 0.4 });
      const say = turn([[xylo, "Ab5 C6 Eb6! C6 Ab5 ."], [mute, "Ab4 - F5~2 - Db5^ -"], [clar, "Db5 Eb5 Gb5! Eb5 Db5 Bb4"]], [[clar, "Eb5 F5 Ab5! F5 Eb5 C5"], [sham, "F5 Eb5 Db5! Ab4 F4 Ab4"], [xylo, "Db6 Bb5 Gb5! Bb5 Db6 ."]], [[mute, "Eb5 - Gb5~2 - C5^ -"], [xylo, "F6 Eb6 Db6! Ab5 F5 ."], [sham, "Db5 Eb5 Db5! Bb4 Ab4 Gb4"]], [[sham, "Ab4 C5 Eb5! C5 Ab4 Eb4"], [clar, "F5 Ab5 F5! Db5 Ab4 F4"], [mute, "Bb4 - Eb5~2 - Bb4^ -"]]);
      say.forEach(([p, t], i) => p.play(16 + i, `.:10 ${t}`, { step: 0.25, vel: 0.84 })); guiro.note([16, 17, 18], 2.5, "long", 0.5, { vel: 0.9 });
      // it stops. It listens. Is anybody still there?
      feet.hits(20, "X...............|................|X...............|X.......X.......", { vel: 0.95 }); log.hits(20, "X...............|................|x...o.....o...o.|x...o.....o...o."); kettle.play(20, "Ab2! . . . . . . . | . . . . . . . . | Ab2 . . . . . . . | Eb3 . . . . . . Eb3", { vel: 0.72 }); tuba.play(20, "Ab2!:4 .:4", { vel: 0.8 }); piano.play(20, "Ab1+Ab2! . . . . . . .", { vel: 0.8 });
      const who = turn(xylo, clar, sham, mute), up = who === xylo ? 1 : 0; who.play(21, oct(". . F5, Eb5, C5, . . .", up), { vel: 0.7 }); who.play(23, oct(". . F5, Eb5, Db5, . . .", up), { vel: 0.72 }); chime.play(20, ". . . . C6 . Eb6 . | . . . . . . Ab5 . | C5 . Eb5 . Ab5 . C6 . | . . Db5 . Eb5 . Bb5 .", { vel: 0.6 });
      guiro.note([21, 23], 3, "long", 1, { vel: 0.55 }); ting([20, 22], 2, "open", 0.6); ting([21, 23], 0, "open", 0.5); snow(20, 1, "down", 0.6);
      // it sets off alone; the others after four, two and one bars, each with one whole tune: they arrive together
      tuba.play(24, SLOW, { vel: 0.9 }); piano.play(24, both(SLOW), { vel: 0.74 }); fig(kettle, KETTLE, 24, HT, ["a . . . b . . .", "a . . . b . . a"], { vel: 0.72, grow: [0.9, 1.15] }); bassoon.play(24, oct(SLOW, 1), { vel: 0.6 });
      trombone.play(28, cut(WALK, 4, 8), { vel: 0.95 }); viola.play(28, cut(WALK, 4, 8), { vel: 0.8 }); clar.play(30, SLY, { vel: 0.9 }); xylo.play(30, oct(SLY, 1), { vel: 0.66 }); dart(xylo, 31, 1, ["Eb"], { vel: 0.72 }); dart(sham, 31, 0, ["Eb"], { vel: 0.85 });
      step(24, 4, ["X.......X.......", "X.......X.....X."]); step(28, 4, ["X.....X.X.......", "X.....X.X..X..X."]); beat(log, 24, 4, ["X..ox...x..ox.o.", "X..ox...x.o.x..o"]); beat(log, 28, 2, GAIT, { vel: 0.95 }); log.hits(30, "X.oxo.XoxoX.xoxo|X.xxX.xxX.xxXXXX", { cres: [0.9, 1.15] }); fig(bala, WOOD, 26, "Fm Fm", "a . . b c . b . a . . b d . c b", { vel: 0.5 }); fig(bala, WOOD, 28, "Db Ac Gb Es/Eb", RATTLE, { vel: 0.56, grow: [0.85, 1.1] });
      scales(28, 4, 0.6); fig(right, RIGHT, 28, "Db Ac Gb Es/Eb", CHOP, { vel: 0.56 }); held(bones, 30, "Gb Es/Eb", { vel: 0.5 }); ting([24, 26, 28, 30], 1.5, "open", 0.5); snow(31, 1, "up", 0.8);
      // four speeds at once
      groove(32, HT, 1.1); giant(32, 1.05); piano.play(32, both(SLOW), { vel: 0.7 }); bassoon.play(32, WALK, { vel: 1 }); viola.play(32, odd ? WALK : oct(WALK, 1), { vel: 0.92 }); if (odd) mute.play(32, SKY, { vel: 0.66 }); else mute.play([33, 35], HUH[0], { vel: 0.7 });
      round(32, [C, C, C, C], { vel: 0.94 }); round(32, turn([null, X, null, X], [X, null, X, null], [null, X, X, null], [X, null, null, X]), { vel: 0.72 }); dart(sham, 32, 0, DARTS, { vel: 0.8 }); dart(xylo, 32, 1, turn(["Ab", null, "Ab", null, "Db", null, "Db", null], [null, "Ab", null, "Ab", null, null, null, "Eb"], ["Ab", "Ab", null, null, null, null, "Db", "Eb"], [null, null, "Ab", "Ab", "Db", "Ab", null, null]), { vel: 0.66 });
      held(bones, 32, HT, { vel: 0.5 }); snow(32, 0, "down", 0.9);
    }
  },
});
})();
