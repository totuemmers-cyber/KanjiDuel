/* 不動, Fudo Myoo, the immovable wisdom king. He sits in a wall of flames; it burns delusion, not him. In front of him monks feed the goma fire.
   Ten eighths to the bar, 3+3+2+2.   The scale: C D Eb F# G A Bb, dorian with a raised fourth; now and then a D flat flickers.
   THE UNMOVED: the note C. The didgeridoo holds it from the first bar to the last, bell, anvil, kettledrum and congas are tuned to it.
     There is no bass line that leaves it: every bar starts on C, and only the tip of the flame moves, G, A, Bb or C.
   THE HARMONY is parallel fifths that shift over the C, as old monks sing:  C = C-G,  D = D-A,  E = Eb-Bb,  O = F#-C with A and Eb (a diminished chord), F = F#-C#.
   THE FLAME (A), eight bars: a fourth up, a flicker back; question on D, answer up to Eb and home by the wide step F#-Eb.     C C D D | E D O C
   THE SMOKE (B), eight bars: begins high, sinks in long notes, climbs once more to the high G and hangs open on G.            E D E D | O E D G
   THE MANTRA (M), four bars: the real one, a syllable to a note, sung in fifths. It fits the bar by itself.                    C E D C
     no-ma-ku san-man-da ba-za-ra-dan | sen-da ma-ka-ro sha-da | so-wa-ta ya un | ta-ra-ta kan man.      Its rhythm also fits under the flame (N1).
   THE CLIMB: the first bar of the flame on C, D, Eb and F#.      THE STILLNESS, once in every level: everything stops, and the C is still there.
     N5  embers: crackling, a lonely tune, stillness, the mantra whispered          N4  the first sticks: claps and chant, the tune over a small fire
     N3  the flames stand up: running riff, anvil; stillness; the drums talk        N2  full heat: out of the stillness mantra, drums and climb in one breath
     N1  the wall of fire: chant and anvils, brass and reeds; the climb breaks off into stillness; then flame and mantra at the same time       */
"use strict";
(() => {
  /* ---------------- The tunes; one step is an eighth, ten to the bar ---------------- */
  const A1 = "G4!:3 C5!:3 Bb4:2 A4:2 | G4:6 A4 F#4 G4:2 | F#4!:3 A4!:3 Bb4 A4 F#4:2 | D4:8 .:2";
  const A2 = "G4!:3 C5!:3 D5:2 Eb5:2 | D5!:5 C5 Bb4:2 A4:2 | A4!:3 Bb4 A4 F#4 Eb4:2 D4:2 | C4!:8 .:2";
  // the same with sparks, for a player alone
  const S1 = "G4:3 C5~!:2 Db5/C5 Bb4:2 A4/Bb4 A4 | G4:5 A4/G4 A4 F#4 G4:2 | F#4:3 A4~!:2 Bb4/A4 Bb4 A4 F#4/A4 F#4 | D4:4 Eb4/D4 C4 D4:2 .:2";
  const S2 = "G4:3 C5~!:2 D5/C5 D5:2 Eb5/D5 Eb5 | D5!:4 Eb5/D5 C5 Bb4:2 A4/Bb4 A4 | A4:3 Bb4 A4 F#4 Eb4/F#4 Eb4 D4:2 | C4:3 Db4/C4 C4:4 .:2";
  // above the flame: it moves where the flame rests
  const K1 = "Eb5:6 D5:2 C5:2 | C5:3 Eb5:3 F#5:2 G5:2 | A5:3 F#5:3 D5:2 C5:2 | .:2 A4 Bb4 A4 F#4 A4:2 C5:2";
  const K2 = "Bb5:6 G5:4 | F#5:6 D5:2 C5:2 | F#5:3 Eb5:3 C5:2 A4:2 | .:2 C5 Eb5 D5 C5 Bb4:2 A4:2";
  const B1 = "Eb5!:6 D5:2 C5:2 | D5!:6 C5:2 A4:2 | Bb4!:6 D5 C5 Bb4:2 | A4:8 .:2";
  const B2 = "C5!:3 Eb5!:3 F#5:2 Eb5:2 | G5!:6 Eb5:2 D5:2 | C5!:3 D5 C5 A4 F#4:2 A4:2 | G4:8 .:2";
  // the second voice of the smoke
  const V1 = "G4:6 Bb4:2 G4:2 | F#4:6 A4:2 F#4:2 | G4:3 Eb4:3 G4:4 | F#4:3 D4:3 F#4:2 A4:2";
  const V2 = "A4:3 C5:3 A4:4 | Bb4:6 G4:2 Bb4:2 | A4:3 F#4:3 D4:2 F#4:2 | D4:4 C4:2 D4:2 .:2";
  const CLIMB = "G4!:3 C5!:3 Bb4:2 A4:2 | A4!:3 D5!:3 C5:2 A4:2 | Bb4!:3 Eb5!:3 D5:2 C5:2 | C#5!:3 F#5!:7";
  const HA1 = "C C D D", HA2 = "E D O C", HB1 = "E D E D", HB2 = "O E D G", HM = "C E D C", HC = "C D E F";

  /* ---------------- What each harmony gives:  riff a-d | balafon a-e | held fifth | chant, low a b c | chant, a fifth above | kettledrum ---------------- */
  const CHORDS = {
    C: ["C2 Eb2 F#2 G2", "C4 Eb4 G4 C5 Eb5", "C3+G3", "C3 Eb3 D3", "G3 Bb3 A3", "C3 G2"],
    D: ["C2 D2 F#2 A2", "C4 D4 F#4 A4 D5", "D3+A3", "D3 Eb3 C3", "A3 Bb3 G3", "C3 C3"],
    E: ["C2 Eb2 G2 Bb2", "C4 Eb4 G4 Bb4 Eb5", "Eb3+Bb3", "Eb3 G3 D3", "Bb3 D4 A3", "C3 G2"],
    O: ["C2 Eb2 F#2 A2", "C4 Eb4 F#4 A4 C5", "F#3+C4", "F#3 A3 Eb3", "C4 Eb4 C4", "C3 C3"],
    F: ["C2 F#2 A2 C#3", "C#4 F#4 A4 C#5 F#5", "F#3+C#4", "F#3 F#3 F#3", "C#4 C#4 C#4", "C3 C3"],
    G: ["C2 D2 G2 A2", "C4 D4 G4 A4 D5", "G3+D4", "G3 G3 G3", "D4 D4 D4", "C3 G2"],
  };
  const RIFF = 0, BALA = 1, FIFTH = 2, MONK = 3, MONK5 = 4, KETTLE = 5;
  const SYLL = ["a! a a a! a b c! a a! a", "a! a . a! a b a! - a .", "a! a b a! - - a! - - .", "b! b c a! - - a! - - ."];          // the four lines of the mantra
  const FED = ["a! a a a! a a a! a a! a"];                                                                                       // … and only its beat, for the climb
  const UNDER = [...SYLL.slice(0, 3), "a! a c a! - - a! - - .", ...SYLL];                                                          // … and as it goes under the flame
  const STEP = "a - - b - - c, . d -", TONGUE = ["a! . a b! . a c! a, d a,", "a! . a b! a, a c! a, d! ."], FAST = ["a! a, a b! a, a c! a, d! a,", "a! a, a b! . a c! a, d! c,"];
  const DROPS = [". . . d . . c . . .", ". . . . e . . . c, ."], TWIGS = ["a . c d . c b . d .", "a . d c . d e . c ."];
  const LICK = ["a . c . d . a . c . d c b . d . c . . .", "a . d . c . a c d . c . e . d . . . d ."], BLAZE = ["a . c d . c a . c d c . b . d . b . c d", "a . d c . d b . d e d . e . d . d . c b"];

  /* ---------------- Drums; twenty sixteenths:  6 + 6 + 4 + 4 ---------------- */
  const BEAT = "X.....X.....X...X...";
  const DARB = [["X...x. X...x. X.x. X.o.", "X...x. X..ox. X.x. x.oo"], ["X..ox. X..ox. X.xo X.x.", "X..ox. X.oox. X.xo xoxo"],
    ["X.oxo. X.oxo. X.xo X.xo", "X.oxo. X.oxoo X.xo xoxx"], ["X.oxoo X.oxoo X.xo X.xo", "X.oxo. X.xxoo X.xo xxxx"]];                             // N4 … N1
  const CONG = [["......  ....o. ..x. ..o.", "...... ..o.x. ..o. x..."], ["..x..o ..x..o ..X. ..xo", "..x..o ..x.o. ..X. x.X."],
    ["..x..o ..x.xo ..X. o.xX", "..x.o. x..xo. ..X. x.XX"], ["..xo.x ..xo.x ..X. o.XX", "..xo.x ..xx.x o.X. x.XX"]];
  const LOGS = ["...o.. ..x... ..o. ..x.", "...o.. x..o.. X..o ..x."];
  // the drums talk: darbuka asks, congas answer; they interrupt each other; all together
  const TALK_D = ["X.xxX. x.X.xx X.X. xxxx", "X..... ...... X... ....", "X.xxxx ...... X.xx ....", "X.xxX. X.xxX. X.xx X.xx"], TALK_C = ["X..... ...... X... X...", "X.xxX. X.xx.x X.xX x.XX", "...... X.xxxx .... X.xX", "X.x.Xx X.x.Xx X.xX xXXX"];

  /* ---------------- Helpers ---------------- */
  const oct = (text, n) => text.replace(/([A-G][#b]?)(\d)/g, (_, k, o) => k + (Number(o) + n));
  const cut = (text, from, to) => text.split(" | ").slice(from, to).join(" | ");
  /* A figure for each bar, the letters standing for the notes of its harmony; several figures take turns. */
  const figure = (part, column, bar, harmony, shapes, o = {}) => harmony.split(" ").forEach((h, i, all) => {
    const [from, to] = o.grow || [1, 1], list = [].concat(shapes), words = list[i % list.length].split(" "), notes = CHORDS[h][column].split(" ");
    part.play(bar + i, oct(words.map((w) => w.replace(/^[a-e]/, (c) => notes["abcde".indexOf(c)])).join(" "), o.up || 0), { step: 5 / words.length, ...o, vel: (o.vel || 0.65) * (from + (to - from) * i / Math.max(1, all.length - 1)) });
  });
  const hold = (part, bar, harmony, o = {}) => harmony.split(" ").forEach((h, i, all) => {
    const [from, to] = o.grow || [1, 1];
    part.play(bar + i, oct(CHORDS[h][FIFTH], o.up || 0) + ":10", { ...o, vel: (o.vel || 0.6) * (from + (to - from) * i / Math.max(1, all.length - 1)) });
  });
  /* The choir: each voice is [player, MONK or MONK5, octaves up]. */
  const chant = (choir, bar, harmony, lines, o = {}) => choir.forEach(([who, column, up = 0]) => figure(who, column, bar, harmony, lines, { ...o, up }));
  const range = (from, to, step = 1) => { const all = []; for (let i = from; i < to; i += step) all.push(i); return all; };
  const drum = (part, from, to, patterns, o = {}) => range(from, to).forEach((b) => part.hits(b, [].concat(patterns)[(b - from) % [].concat(patterns).length], o));
  /* The players of a level. A part is opened with its first note, so that no level loads an instrument it does not play. */
  const players = (S, book) => Object.fromEntries(Object.entries(book).map(([key, [inst, vol, pan, echo, more = {}]]) => {
    let p; const act = (how) => (...x) => (p = p || S.part(inst, { vol, pan, echo, ...more }))[how](...x);
    return [key, { play: act("play"), hits: act("hits"), note: act("note") }];
  }));
  // everything that can be tuned stands on C: didgeridoo, bells, anvil, darbuka; the congas on C and G, the log drum on F# and C
  const DIDGE = { tune: -1, damp: true, release: 0.8 }, SMALL = { tune: 1.25 }, LOWBELL = { tune: -0.8 }, ANVIL = { tune: -3 }, DARBUKA = { tune: -1.75 }, CONGA = { tune: -1.25 }, LOG = { tune: -2.75 }, ODAIKO = { tune: 1.35 };
  const MONKS = { attack: 0.02, release: 0.14 }, REED = { tone: 3400 }, BOW = { attack: 0.25, release: 0.7 };

  /* ---------------- N5: embers ---------------- */
  const embers = (S, p) => {
    S.tempo(80); S.meter(5); S.bars(16); S.volume(1);
    const { didge, still, reed, bow, viola, monk, bala, log, darb, odaiko, bell, small } = players(S, {
      didge: ["didge", 0.62, 0, 0.25, DIDGE], still: ["didge", 0.6, 0, 0.3, DIDGE], reed: ["harmonica", 0.7, 0.15, 0.45, REED], bow: ["viola", 0.4, -0.25, 0.4, BOW], viola: ["viola", 0.85, -0.15, 0.45, { attack: 0.06 }], monk: ["bassoon", 0.7, 0.05, 0.5, MONKS],
      bala: ["balafon", 0.6, 0.4, 0.4], log: ["logdrum", 0.95, -0.4, 0.35, LOG], darb: ["darbuka", 0.95, 0.3, 0.4, DARBUKA], odaiko: ["odaiko", 0.95, 0, 0.45, ODAIKO], bell: ["bell", 0.4, -0.35, 0.5, LOWBELL], small: ["bell", 0.2, 0.45, 0.5, SMALL] });
    didge.note([...range(0, 10), ...range(12, 16)], 0, "drone", 5.2, { vel: 0.7 }); still.note([10, 11], 0, "drone", 5.2, { vel: 0.7 }); if (p % 2) still.note(10, 0, "phrase", 10, { vel: 0.7 });
    // embers: no two bars alike
    const CRACK = ["o..... ..o... .x.. ....", "....o. .....o ..x. ..o.", "...... ..o.o. .... x...", "x..o.. ...... o... o.o."];
    drum(darb, 0, 10, CRACK, { vel: 0.8 }); drum(darb, 12, 16, p % 2 ? CRACK.slice(1) : CRACK, { vel: 0.75 }); darb.hits(11, "...... ...... .... o.oo", { vel: 0.8 });
    const harmony = p === 3 ? `${HB1} ${HB2}` : `${HA1} ${HA2}`;
    figure(bala, BALA, 0, "C C", DROPS, { vel: 0.55 }); figure(bala, BALA, 2, harmony, p % 2 ? [...DROPS].reverse() : DROPS, { vel: 0.55 }); figure(bala, BALA, 12, HM, [". . . . e . . . . .", ". . . . . . . . d c,"], { vel: 0.5 });
    drum(log, 2, 10, ["o..... x..... .... o...", "...... x..... o... ...."], { vel: 0.8 }); drum(log, 12, 16, BEAT.replace(/X/g, "o"), { vel: 0.9 });
    odaiko.hits([0, 6, 12], "x..... ...... o... ....", { vel: 0.7 }); bell.note([0, 12], 0, "low", 5, { vel: 0.6 }); small.note([5, 9], 3, "high", 5, { vel: 0.45 });
    // the flame, or in the last round the smoke
    const [ask, tell] = [[reed, viola], [viola, reed], [monk, reed], [viola, reed]][p];
    if (p === 3) { ask.play(2, B1, { vel: 0.68 }); tell.play(6, B2, { vel: 0.68 }); } else { ask.play(2, ask === monk ? oct(A1, -1) : ask === reed ? S1 : A1, { vel: 0.7 }); tell.play(6, tell === reed ? S2 : A2, { vel: 0.72 }); }
    hold(bow, 0, "C C", { vel: 0.5, grow: [0.7, 1] }); hold(bow, 2, harmony, { vel: 0.6 });
    // stillness (10, 11); then, from the back of the temple, the mantra
    chant([[monk, MONK]], 12, HM, SYLL, { vel: 0.6 }); if (p % 2) chant([[monk, MONK5]], 14, "D C", SYLL.slice(2), { vel: 0.45 });
    (p % 2 ? viola : reed).play(14, ".:6 A4~:2 F#4:2 | D4:3 Eb4/D4 C4:3 .:3", { vel: 0.5 });
  };

  /* ---------------- N4: the first sticks ---------------- */
  const sticks = (S, p) => {
    S.tempo(92); S.meter(5); S.bars(22); S.volume(0.85);
    const { didge, still, reed, bow, viola, monk, tuba, bala, sham, log, darb, conga, claps, odaiko, bell, small } = players(S, {
      didge: ["didge", 0.55, 0, 0.22, DIDGE], still: ["didge", 0.95, 0, 0.3, DIDGE], reed: ["harmonica", 0.72, 0.15, 0.38, REED], bow: ["viola", 0.4, -0.25, 0.38, BOW], viola: ["viola", 0.85, -0.15, 0.4, { attack: 0.05 }], monk: ["bassoon", 0.75, 0.05, 0.42, MONKS], tuba: ["tuba", 0.7, -0.05, 0.3, MONKS],
      bala: ["balafon", 0.62, 0.42, 0.3], sham: ["shamisen", 0.55, -0.4, 0.3], log: ["logdrum", 0.85, -0.4, 0.3, LOG], darb: ["darbuka", 1.05, 0.25, 0.32, DARBUKA], conga: ["conga", 0.77, -0.25, 0.32, CONGA], claps: ["claps", 0.5, 0.1, 0.4], odaiko: ["odaiko", 1.02, 0, 0.4, ODAIKO], bell: ["bell", 0.45, -0.35, 0.45, LOWBELL], small: ["bell", 0.2, 0.45, 0.45, SMALL] });
    didge.note(range(0, 22, 2).filter((b) => b !== 16), 0, "drone", 10, { vel: 0.7 }); still.note(16, 0, "drone", 10, { vel: 0.7 }); if (p % 2) still.note(16, 0, "phrase", 10, { vel: 0.7 });
    // the mantra: one line from the bassoons, one from everybody
    chant([[monk, MONK], [monk, MONK5]], 0, HM, SYLL, { vel: 0.66 }); chant([[tuba, MONK, -1]], 1, "E", SYLL[1], { vel: 0.72 }); chant([[tuba, MONK, -1]], 3, "C", SYLL[3], { vel: 0.72 });
    drum(claps, 0, 4, BEAT, { vel: 0.85 }); claps.hits(range(5, 12, 2), "...... ...... X... X...", { vel: 0.7 }); claps.hits(17, "...... ...... X.X. X.X.", { vel: 0.8, cres: [0.6, 1] }); drum(claps, 18, 22, "...... X..... .... X...", { vel: 0.75 });
    drum(darb, 0, 12, DARB[0], { vel: 0.8 }); drum(darb, 12, 16, "x..... x..o.. x... o...", { vel: 0.8 }); darb.hits(17, "...... ...... o.o. xoxx", { vel: 0.85, cres: [0.6, 1] }); drum(darb, 18, 22, DARB[0], { vel: 0.85 });
    drum(conga, 4, 12, CONG[0], { vel: 0.85 }); drum(conga, 12, 16, "...o.. ...x.. ..o. ..x.", { vel: 0.8 }); drum(conga, 18, 22, CONG[0], { vel: 0.9 }); drum(log, 0, 12, [LOGS[0]], { vel: 0.8 }); drum(log, 18, 22, LOGS, { vel: 0.8 });
    odaiko.hits([0, 2, 4, 8, 18, 20], "X..... ...... x... ....", { vel: 0.8 }); odaiko.hits([12, 14], "x..... ...... .... ....", { vel: 0.8 }); bell.note([0, 4, 12, 18], 0, "low", 5, { vel: 0.65 }); small.note([3, 11, 15], 3, "high", 5, { vel: 0.45 });
    // the flame over a small fire
    const [ask, tell] = [[reed, reed], [viola, reed], [reed, viola], [monk, viola]][p], tune = (who, plain, sparks) => (who === monk ? oct(plain, -1) : who === reed ? sparks : plain);
    ask.play(4, tune(ask, A1, p ? S1 : A1), { vel: 0.74 }); tell.play(8, tune(tell, A2, S2), { vel: 0.76 }); hold(bow, 4, `${HA1} ${HA2}`, { vel: 0.6 });
    figure(sham, RIFF, 4, `${HA1} ${HA2}`, STEP, { vel: 0.6, up: 1 }); figure(bala, BALA, 4, `${HA1} ${HA2}`, TWIGS, { vel: 0.6 });
    if (p > 1) viola.play(p === 2 ? 4 : 6, p === 2 ? cut(K1, 0, 2) : cut(K1, 2, 4), { vel: 0.5 });
    // first smoke
    (p % 2 ? reed : viola).play(12, B1, { vel: 0.74 }); monk.play(12, oct(V1, -1), { vel: 0.6 }); figure(bala, BALA, 12, HB1, DROPS, { vel: 0.6 }); figure(sham, RIFF, 12, HB1, ["a . . . . . c . . .", "a . . . . . . . d ."], { vel: 0.6, up: 1 });
    // stillness (16, 17), and the answer comes home
    (p % 2 ? viola : reed).play(18, p % 2 ? A2 : S2, { vel: 0.8 }); monk.play(18, oct(A2, -1), { vel: 0.62 }); hold(bow, 18, HA2, { vel: 0.62 });
    figure(tuba, RIFF, 18, HA2, "a - - a - - c, . d -", { vel: 0.62 }); figure(sham, RIFF, 18, HA2, "a . . b . . c . d d,", { vel: 0.65, up: 1 }); figure(bala, BALA, 18, HA2, TWIGS, { vel: 0.64 });
  };

  /* ---------------- N3: the flames stand up ---------------- */
  const flames = (S, p) => {
    S.tempo(106); S.meter(5); S.bars(26); S.volume(0.8);
    const { didge, still, reed, reed2, bow, viola, second, monk, tuba, slide, bala, sham, log, darb, conga, claps, anvil, odaiko, kettle, bell, small } = players(S, {
      didge: ["didge", 0.5, 0, 0.2, DIDGE], still: ["didge", 1.1, 0, 0.28, DIDGE], reed: ["harmonica", 0.81, 0.15, 0.32, REED], reed2: ["harmonica", 0.47, 0.35, 0.35, REED], bow: ["viola", 0.4, -0.25, 0.32, BOW], viola: ["viola", 0.95, -0.15, 0.34, { attack: 0.04 }], second: ["viola", 0.6, -0.35, 0.36], monk: ["bassoon", 0.75, 0.05, 0.36, MONKS], tuba: ["tuba", 0.72, -0.05, 0.22, MONKS], slide: ["trombone", 0.45, 0.2, 0.35, MONKS],
      bala: ["balafon", 0.68, 0.42, 0.25], sham: ["shamisen", 0.62, -0.42, 0.25], log: ["logdrum", 0.73, -0.4, 0.25, LOG], darb: ["darbuka", 1.01, 0.25, 0.26, DARBUKA], conga: ["conga", 0.84, -0.25, 0.26, CONGA], claps: ["claps", 0.5, 0.1, 0.35], anvil: ["anvil", 0.2, 0.3, 0.45, ANVIL], odaiko: ["odaiko", 1.01, 0, 0.32, ODAIKO], kettle: ["timpani", 0.5, 0, 0.3], bell: ["bell", 0.45, -0.35, 0.42, LOWBELL], small: ["bell", 0.2, 0.45, 0.42, SMALL] });
    didge.note(range(0, 26, 2).filter((b) => b !== 20), 0, "drone", 10, { vel: 0.7 }); still.note(20, 0, "drone", 10, { vel: 0.7 }); if (p % 2) still.note(20, 0, "phrase", 10, { vel: 0.7 });
    const flame = `${HA1} ${HA2}`, smoke = `${HB1} ${HB2}`;
    // the flame, 0-7: the riff licks up from the C
    const [ask, tell] = [[viola, reed], [reed, viola], [monk, reed], [viola, viola]][p];
    ask.play(0, ask === monk ? oct(A1, -1) : A1, { vel: 0.8 }); tell.play(4, tell === reed ? S2 : A2, { vel: 0.8 }); if (p === 2) slide.play(0, oct(A1, -1), { vel: 0.7 }); if (p === 3) reed.play(4, K2, { vel: 0.6 }); else second.play(4, K2, { vel: 0.62 });
    monk.play(4, oct(A2, -1), { vel: 0.6 }); hold(bow, 0, flame, { vel: 0.6 });
    figure(tuba, RIFF, 0, flame, TONGUE, { vel: 0.68 }); figure(sham, RIFF, 0, flame, TONGUE, { vel: 0.66, up: 1 }); figure(bala, BALA, 0, flame, LICK, { vel: 0.6 }); figure(kettle, KETTLE, 0, flame, ["a . . . . . . . a, .", "a . . . . . a, . b ."], { vel: 0.6 });
    // the mantra, 8-11: call, answer
    chant([[monk, MONK], [monk, MONK5]], 8, HM, SYLL, { vel: 0.74 }); chant([[tuba, MONK, -1]], 8, HM, SYLL, { vel: 0.74 }); chant([[slide, MONK], [slide, MONK5]], 9, "E", SYLL[1], { vel: 0.78 }); chant([[slide, MONK], [slide, MONK5]], 11, "C", SYLL[3], { vel: 0.78 });
    drum(claps, 8, 12, BEAT, { vel: 0.85 }); figure(bala, BALA, 8, HM, TWIGS, { vel: 0.6 }); figure(sham, RIFF, 8, HM, STEP, { vel: 0.66, up: 1 });
    // the smoke, 12-19
    const [high, low] = p % 2 ? [viola, reed2] : [reed, second]; high.play(12, `${B1} | ${B2}`, { vel: 0.8 }); low.play(12, `${V1} | ${V2}`, { vel: 0.64 }); if (p > 1) monk.play(16, oct(V2, -1), { vel: 0.6 });
    hold(bow, 12, smoke, { vel: 0.6 }); figure(tuba, RIFF, 12, smoke, ["a - - - - - b - c -", "a - - - - - c - b -"], { vel: 0.62 }); figure(bala, BALA, 12, smoke, TWIGS, { vel: 0.6 }); figure(sham, RIFF, 12, smoke, ["a . . b . . d . . .", "a . . b . . d . c ."], { vel: 0.6, up: 1 }); figure(kettle, KETTLE, 16, HB2, "a . . . . . . . b .", { vel: 0.55 });
    // stillness, 20-21; then the drums talk, 22-25, and the riff wakes
    drum(darb, 22, 26, TALK_D, { vel: 0.85 }); drum(conga, 22, 26, TALK_C, { vel: 0.85 }); drum(log, 22, 25, BEAT.replace(/X/g, "x"), { vel: 0.9 }); figure(tuba, RIFF, 24, "C C", ["a! . . . . . a . a .", TONGUE[0]], { vel: 0.68 }); figure(sham, RIFF, 23, "C C C", ["a . . . . . c . d .", ...TONGUE], { vel: 0.66, up: 1 });
    chant([[monk, MONK], [monk, MONK5]], 24, "C C", ["a! . . a! . . a! . a! .", SYLL[0]], { vel: 0.66, grow: [0.85, 1.1] }); kettle.play(25, "C3 . . C3 . . C3 . G2 G2,", { vel: 0.65 }); odaiko.hits([22, 24], "X..... ...... .... ....", { vel: 0.85 }); odaiko.hits(25, BEAT, { vel: 0.85 });
    if (p === 1 || p === 3) (p === 1 ? viola : reed).play(24, ".:6 Bb4 A4 F#4 A4 | D4:3 F#4:3 A4:2 F#4:2", { vel: 0.62 });
    drum(darb, 0, 8, DARB[1], { vel: 0.8 }); drum(conga, 0, 8, CONG[1], { vel: 0.8 }); drum(log, 0, 8, LOGS, { vel: 0.8 }); drum(darb, 8, 12, DARB[0], { vel: 0.85 }); drum(conga, 8, 12, [CONG[0][1], CONG[1][1]], { vel: 0.85 }); drum(log, 8, 12, LOGS, { vel: 0.8 });
    drum(darb, 12, 16, "X..o.. x..o.. x.o. x.o.", { vel: 0.78 }); drum(darb, 16, 20, DARB[0], { vel: 0.82 }); drum(conga, 12, 20, ["..o..o ..x..o ..o. ..x.", "..o..o ..x..o ..x. o.x."], { vel: 0.8 }); drum(log, 12, 20, LOGS[0], { vel: 0.75 });
    odaiko.hits(range(0, 8), "X..... ...... x... ....", { vel: 0.85 }); odaiko.hits(range(8, 12), BEAT.replace("X.....X.....X", "X.....x.....x"), { vel: 0.85 }); odaiko.hits(range(12, 20, 2), "X..... ...... x... ....", { vel: 0.8 });
    anvil.note([0, 2, 4, 6, 8, 9, 10, 11], 0, null, 2, { vel: 0.8 }); anvil.note([9, 11], 3, null, 2, { vel: 0.65 }); anvil.note(25, 4, null, 2, { vel: 0.65 }); bell.note([0, 12, 22], 0, "low", 5, { vel: 0.7 }); small.note([7, 15, 19], 3, "high", 5, { vel: 0.45 });
  };

  /* ---------------- N2: the ritual at full heat ---------------- */
  const heat = (S, p) => {
    S.tempo(122); S.meter(5); S.bars(30); S.volume(0.73);
    const { didge, still, reed, reed2, bow, viola, second, monk, tuba, slide, low, bala, sham, log, darb, conga, claps, anvil, odaiko, kettle, bell, small } = players(S, {
      didge: ["didge", 0.48, 0, 0.18, DIDGE], still: ["didge", 1.3, 0, 0.26, DIDGE], reed: ["harmonica", 0.92, 0.15, 0.3, REED], reed2: ["harmonica", 0.53, 0.35, 0.32, REED], bow: ["viola", 0.4, -0.25, 0.3, { attack: 0.12, release: 0.5 }], viola: ["viola", 1, -0.15, 0.32, { attack: 0.03 }], second: ["viola", 0.66, -0.35, 0.34], monk: ["bassoon", 0.8, 0.05, 0.32, MONKS], tuba: ["tuba", 0.75, -0.05, 0.18, MONKS], slide: ["trombone", 0.7, 0.2, 0.32, MONKS], low: ["trombone", 0.5, 0.25, 0.32, MONKS],
      bala: ["balafon", 0.76, 0.42, 0.22], sham: ["shamisen", 0.72, -0.42, 0.22], log: ["logdrum", 0.69, -0.4, 0.22, LOG], darb: ["darbuka", 0.94, 0.25, 0.22, DARBUKA], conga: ["conga", 0.83, -0.25, 0.22, CONGA], claps: ["claps", 0.55, 0.1, 0.3], anvil: ["anvil", 0.24, 0.3, 0.4, ANVIL], odaiko: ["odaiko", 0.94, 0, 0.28, ODAIKO], kettle: ["timpani", 0.55, 0, 0.26], bell: ["bell", 0.5, -0.35, 0.4, LOWBELL], small: ["bell", 0.22, 0.45, 0.4, SMALL] });
    didge.note(range(0, 30, 2).filter((b) => b !== 16), 0, "drone", 10, { vel: 0.7 }); still.note(16, 0, "drone", 10, { vel: 0.7 }); if (p % 2) still.note(16, 0, "phrase", 10, { vel: 0.7 });
    const flame = `${HA1} ${HA2}`, smoke = `${HB1} ${HB2}`;
    // the flame, 0-7
    const [ask, tell] = [[reed, viola], [slide, reed], [viola, reed], [slide, viola]][p], as = (who, plain, sparks) => (who === slide ? oct(plain, -1) : who === reed ? sparks : plain);
    ask.play(0, as(ask, A1, p ? S1 : A1), { vel: 0.84 }); tell.play(4, as(tell, A2, S2), { vel: 0.86 }); if (ask !== slide) monk.play(0, oct(A1, -1), { vel: 0.66 }); slide.play(4, oct(A2, -1), { vel: 0.72 });
    if (ask === slide) reed2.play(0, K1, { vel: 0.68 }); else second.play(0, K1, { vel: 0.66 }); (tell === reed ? second : reed2).play(4, K2, { vel: 0.68 });
    figure(tuba, RIFF, 0, flame, TONGUE, { vel: 0.74 }); figure(sham, RIFF, 0, flame, [TONGUE[0], FAST[1]], { vel: 0.7, up: 1 }); figure(bala, BALA, 0, flame, LICK, { vel: 0.64 }); hold(bow, 0, flame, { vel: 0.6 }); figure(kettle, KETTLE, 0, flame, ["a . . a, . . a . b .", "a . . a, . . a . b b,"], { vel: 0.65 });
    // the smoke, 8-15: the drums lie low, then rise with it
    const [first, then] = p % 2 ? [reed, viola] : [viola, reed]; first.play(8, B1, { vel: 0.84 }); then.play(12, B2, { vel: 0.88 }); if (p > 1) first.play(12, B2, { vel: 0.7 }); (first === viola ? reed2 : second).play(8, V1, { vel: 0.66 }); second.play(12, V2, { vel: 0.7 }); slide.play(12, oct(V2, -1), { vel: 0.66 });
    hold(bow, 8, smoke, { vel: 0.62 }); figure(tuba, RIFF, 8, HB1, ["a - - - - - c - d -", "a - - - - - d - c -"], { vel: 0.66 }); figure(tuba, RIFF, 12, HB2, TONGUE, { vel: 0.7 }); figure(sham, RIFF, 8, HB1, STEP, { vel: 0.68, up: 1 }); figure(sham, RIFF, 12, HB2, TONGUE, { vel: 0.7, up: 1 }); figure(bala, BALA, 8, smoke, [TWIGS[0], LICK[1]], { vel: 0.62 }); figure(kettle, KETTLE, 8, smoke, "a . . . . . a, . b .", { vel: 0.6 });
    // stillness, 16-17; the mantra from a whisper to a roar, 18-21
    chant([[monk, MONK], [monk, MONK5]], 18, HM, SYLL, { vel: 0.72, grow: [0.8, 1.1] }); chant([[tuba, MONK, -1]], 19, "E D C", SYLL.slice(1), { vel: 0.72, grow: [0.9, 1.1] }); chant([[low, MONK], [low, MONK5]], 20, "D C", SYLL.slice(2), { vel: 0.84 });
    drum(claps, 18, 22, BEAT, { vel: 0.85 }); drum(log, 18, 22, LOGS, { vel: 0.8 }); drum(darb, 19, 22, [DARB[0][0], DARB[0][1], DARB[1][1]], { vel: 0.82 }); drum(conga, 20, 22, CONG[1], { vel: 0.85 }); figure(bala, BALA, 20, "D C", LICK, { vel: 0.6 });
    // the drums talk, 22-25, the choir throws its first line between them
    drum(darb, 22, 26, TALK_D, { vel: 0.9 }); drum(conga, 22, 26, TALK_C, { vel: 0.92 }); drum(log, 22, 26, "x..x.. x..x.. x.x. x.x.", { vel: 0.85 }); drum(claps, 22, 26, "...... X..... .... X...", { vel: 0.8 });
    chant([[monk, MONK], [low, MONK], [low, MONK5], [tuba, MONK, -1]], 23, "C", SYLL[0], { vel: 0.8 }); chant([[monk, MONK], [low, MONK], [low, MONK5], [tuba, MONK, -1]], 25, "C", SYLL[3], { vel: 0.84 }); figure(sham, RIFF, 22, "C C C C", [FAST[0], "a . . . . . . . . ."], { vel: 0.7, up: 1 }); (p % 2 ? viola : reed).play(24, "G4:3 C5~:2 Db5/C5 Bb4 A4 F#4 A4", { vel: 0.74 });
    // the climb, 26-29
    const [top, under] = p % 2 ? [reed, viola] : [viola, reed]; top.play(26, CLIMB, { vel: 0.88, cres: [0.9, 1.1] }); under.play(28, cut(CLIMB, 2, 4), { vel: 0.8 }); slide.play(26, oct(CLIMB, -1), { vel: 0.8, cres: [0.9, 1.1] });
    chant([[monk, MONK], [monk, MONK5], [low, MONK]], 26, HC, FED, { vel: 0.72, grow: [0.85, 1.1] }); figure(tuba, RIFF, 26, HC, TONGUE, { vel: 0.76 }); figure(sham, RIFF, 26, HC, [FAST[0], FAST[1], FAST[0], "b! b, b c! . b d! b, c! b,"], { vel: 0.72, up: 1 }); figure(bala, BALA, 26, HC, BLAZE, { vel: 0.62, grow: [0.9, 1.1] }); figure(kettle, KETTLE, 26, HC, ["a . . a . . a . a .", "a . . a . . a . a .", "a . . a . . a . a .", "a . . a . . a a a a"], { vel: 0.72 });
    drum(darb, 0, 8, p % 2 ? [...DARB[2]].reverse() : DARB[2], { vel: 0.84 }); drum(conga, 0, 8, CONG[2], { vel: 0.82 }); drum(log, 0, 8, LOGS, { vel: 0.8 }); drum(claps, 0, 8, "...... X..... .... X...", { vel: 0.8 });
    drum(darb, 8, 12, DARB[0], { vel: 0.8 }); drum(conga, 8, 12, CONG[1], { vel: 0.78 }); drum(darb, 12, 16, DARB[1], { vel: 0.85 }); drum(conga, 12, 16, CONG[2], { vel: 0.8 }); drum(log, 8, 16, LOGS, { vel: 0.75 });
    drum(darb, 26, 29, DARB[2], { vel: 0.88 }); drum(conga, 26, 29, CONG[2], { vel: 0.88 }); darb.hits(29, "X.xxX. X.xxX. XxXx XXXX", { vel: 0.9 }); conga.hits(29, "X.x.X. x.X.xx X.xX xXXX", { vel: 0.9 }); drum(claps, 26, 30, BEAT, { vel: 0.85 }); drum(log, 26, 30, LOGS, { vel: 0.85 });
    odaiko.hits(range(0, 8), "X..... x..... x... x...", { vel: 0.88 }); odaiko.hits(range(8, 16), "X..... ...... x... ....", { vel: 0.85 }); odaiko.hits([18, 20], "X..... ...... x... ....", { vel: 0.8 }); odaiko.hits([22, 24], "X..... ...... .... ....", { vel: 0.9 }); odaiko.hits([23, 25, 26, 27, 28, 29], BEAT, { vel: 0.88 });
    anvil.note([...range(0, 8), 12, 14, 23, 25, 26, 27, 28, 29], 0, null, 2, { vel: 0.85 }); anvil.note([1, 3, 5, 7, 20, 21, 23, 25, 26, 27, 28, 29], 3, null, 2, { vel: 0.68 }); bell.note([0, 8, 22], 0, "low", 5, { vel: 0.75 }); small.note([3, 11, 15, 21], 3, "high", 5, { vel: 0.5 });
  };

  /* ---------------- N1: the wall of fire ---------------- */
  const wall = (S, p) => {
    S.tempo(140); S.meter(5); S.bars(34); S.volume(0.65);
    const { didge, still, bark, reed, reed2, bow, viola, second, monk, tuba, slide, low, bala, sham, log, darb, conga, claps, anvil, odaiko, kettle, bell, small } = players(S, {
      didge: ["didge", 0.45, 0, 0.16, DIDGE], still: ["didge", 1.6, 0, 0.25, DIDGE], bark: ["didge", 0.3, -0.3, 0.3, { tune: -1 }], reed: ["harmonica", 1.14, 0.15, 0.28, REED], reed2: ["harmonica", 0.66, 0.35, 0.3, REED], bow: ["viola", 0.42, -0.25, 0.26, { attack: 0.08, release: 0.4 }], viola: ["viola", 1.15, -0.15, 0.3, { attack: 0.02 }], second: ["viola", 0.76, -0.35, 0.3], monk: ["bassoon", 0.86, 0.05, 0.3, MONKS], tuba: ["tuba", 0.8, -0.05, 0.15, MONKS], slide: ["trombone", 0.95, 0.2, 0.28, MONKS], low: ["trombone", 0.58, 0.28, 0.28, MONKS],
      bala: ["balafon", 0.86, 0.42, 0.2], sham: ["shamisen", 0.85, -0.42, 0.2], log: ["logdrum", 0.69, -0.4, 0.2, LOG], darb: ["darbuka", 0.97, 0.25, 0.2, DARBUKA], conga: ["conga", 0.86, -0.25, 0.2, CONGA], claps: ["claps", 0.6, 0.1, 0.28], anvil: ["anvil", 0.28, 0.3, 0.36, ANVIL], odaiko: ["odaiko", 0.97, 0, 0.25, ODAIKO], kettle: ["timpani", 0.62, 0, 0.24], bell: ["bell", 0.55, -0.35, 0.38, LOWBELL], small: ["bell", 0.24, 0.45, 0.38, SMALL] });
    didge.note(range(0, 34, 2).filter((b) => b !== 24), 0, "drone", 10, { vel: 0.7 }); still.note(24, 0, "drone", 10, { vel: 0.7 }); if (p % 2) still.note(24, 0, "phrase", 10, { vel: 0.7 });
    const flame = `${HA1} ${HA2}`, smoke = `${HB1} ${HB2}`, choir = [[monk, MONK], [monk, MONK5], [tuba, MONK, -1]], brass = [[low, MONK], [low, MONK5]];
    // the mantra, 0-3: the choir calls, brass and anvils answer
    chant(choir, 0, HM, SYLL, { vel: 0.8 }); chant(brass, p % 2 ? 0 : 1, p % 2 ? "C" : "E", SYLL[p % 2 ? 0 : 1], { vel: 0.86 }); chant(brass, 3, "C", SYLL[3], { vel: 0.88 }); figure(sham, RIFF, 0, HM, TONGUE, { vel: 0.72, up: 1 }); figure(bala, BALA, 0, HM, LICK, { vel: 0.62 }); drum(claps, 0, 4, BEAT, { vel: 0.9 });
    if (p > 1) (p === 2 ? viola : reed).play(2, ".:3 A4 Bb4 A4 F#4:2 A4:2 | C5:3 Bb4 A4 F#4 A4:2 Bb4:2", { vel: 0.72 });
    // the flame, 4-11: brass below, reeds above
    slide.play(4, oct(`${A1} | ${A2}`, -1), { vel: 0.88 }); (p === 1 ? viola : reed).play(4, A1, { vel: 0.86 }); (p === 2 ? viola : reed).play(8, p === 3 ? S2 : A2, { vel: 0.88 });
    if (p !== 2) (p === 1 ? reed2 : second).play(4, K1, { vel: 0.7 }); (p === 2 ? reed2 : second).play(8, K2, { vel: 0.72 });
    figure(tuba, RIFF, 4, flame, TONGUE, { vel: 0.8 }); figure(sham, RIFF, 4, flame, [TONGUE[0], FAST[1]], { vel: 0.74, up: 1 }); figure(bala, BALA, 4, flame, p % 2 ? [...LICK].reverse() : LICK, { vel: 0.64 }); hold(bow, 4, flame, { vel: 0.64 });
    // the smoke, 12-19: more air
    const [first, then] = p % 2 ? [reed, viola] : [viola, reed]; first.play(12, B1, { vel: 0.88 }); then.play(16, B2, { vel: 0.92 }); if (p !== 1) first.play(16, B2, { vel: 0.74 }); (first === viola ? reed2 : second).play(12, V1, { vel: 0.72 }); slide.play(12, oct(`${V1} | ${V2}`, -1), { vel: 0.68 }); if (p > 1) second.play(16, V2, { vel: 0.72 });
    hold(bow, 12, smoke, { vel: 0.64 }); figure(tuba, RIFF, 12, HB1, STEP, { vel: 0.72 }); figure(tuba, RIFF, 16, HB2, TONGUE, { vel: 0.76 }); figure(sham, RIFF, 12, HB1, STEP, { vel: 0.66, up: 1 }); figure(sham, RIFF, 16, HB2, TONGUE, { vel: 0.72, up: 1 }); figure(bala, BALA, 12, HB1, TWIGS, { vel: 0.56 }); figure(bala, BALA, 16, HB2, LICK, { vel: 0.62 });
    // the climb, 20-23, breaks off on its highest note
    const peak = CLIMB.replace("F#5!:7", "F#5!:5 .:2"); viola.play(20, peak, { vel: 0.94, cres: [0.9, 1.08] }); reed.play(20, peak, { vel: 0.88, cres: [0.9, 1.08] }); slide.play(20, oct(peak, -1), { vel: 0.92, cres: [0.9, 1.08] });
    chant([[monk, MONK], [monk, MONK5], [low, MONK]], 20, "C D E", FED, { vel: 0.8, grow: [0.9, 1.05] }); chant([[monk, MONK], [monk, MONK5], [low, MONK]], 23, "F", "a! a a a! - - - - . .", { vel: 0.86 }); figure(tuba, RIFF, 20, HC, [TONGUE[0], TONGUE[1], TONGUE[0], "a! . a b! - - - - . ."], { vel: 0.82 }); figure(sham, RIFF, 20, HC, [FAST[0], FAST[1], FAST[0], "b! b, b c! . . . . . ."], { vel: 0.76, up: 1 }); figure(bala, BALA, 20, "C D E", BLAZE, { vel: 0.66 });
    // stillness, 24-25; one breath of the didgeridoo, and flame and mantra together, 26-33
    const lead = `${A1} | ${A2}`; slide.play(26, oct(lead, -1), { vel: 0.94 }); reed.play(26, lead, { vel: 0.94 }); viola.play(26, p % 2 ? lead : `${K1} | ${K2}`, { vel: p % 2 ? 0.8 : 0.72 }); if (p % 2) reed2.play(26, `${K1} | ${K2}`, { vel: 0.74 });
    chant([[monk, MONK], [monk, MONK5]], 26, flame, UNDER, { vel: 0.78 }); if (p > 1) chant([[low, MONK]], 30, HA2, SYLL, { vel: 0.7 }); figure(tuba, RIFF, 26, flame, TONGUE, { vel: 0.84 }); figure(sham, RIFF, 26, flame, FAST, { vel: 0.78, up: 1 }); figure(bala, BALA, 26, flame, BLAZE, { vel: 0.66 }); hold(bow, 26, flame, { vel: 0.66 });
    bark.note([25], 4, "bark", 1, { vel: 0.8 });
    // the fire
    drum(darb, 0, 4, DARB[2], { vel: 0.88 }); drum(conga, 0, 4, ["X..... X..... X... X.XX", "o.xo.x o.xo.x o.X. oxXX"], { vel: 0.88 });
    for (const b of [4, 26]) { drum(darb, b, b + 8, b < 9 ? DARB[2] : DARB[3], { vel: 0.9 }); drum(conga, b, b + 8, p > 1 ? [...CONG[3]].reverse() : CONG[3], { vel: 0.88 }); drum(claps, b, b + 8, "...... X..... .... X...", { vel: 0.85 }); drum(log, b, b + 8, LOGS, { vel: 0.85 }); }
    drum(darb, 12, 16, DARB[0], { vel: 0.72 }); drum(conga, 12, 16, CONG[1], { vel: 0.68 }); drum(darb, 16, 20, [DARB[1][0], DARB[1][1], DARB[2][0], DARB[2][1]], { vel: 0.84 }); drum(conga, 16, 20, CONG[2], { vel: 0.8 }); drum(log, 12, 20, LOGS, { vel: 0.8 }); drum(claps, 16, 20, "...... X..... .... X...", { vel: 0.8 });
    drum(darb, 20, 23, DARB[3], { vel: 0.92 }); drum(conga, 20, 23, CONG[3], { vel: 0.92 }); darb.hits(23, "X.xxX. X..... .... ....", { vel: 0.95 }); conga.hits(23, "X.xxX. X..... .... ....", { vel: 0.95 }); drum(claps, 20, 23, BEAT, { vel: 0.9 }); drum(log, 20, 23, LOGS, { vel: 0.85 });
    odaiko.hits([0, 1, 2, 3, ...range(20, 23)], BEAT, { vel: 0.92 }); odaiko.hits([...range(4, 12), ...range(26, 34)], "X..... X..... x... X...", { vel: 0.9 }); odaiko.hits([12, 14], "x..... ...... x... ....", { vel: 0.85 }); odaiko.hits(range(16, 20), "X..... ...... x... x...", { vel: 0.88 }); odaiko.hits(23, "X..... X..... .... ....", { vel: 0.98 });
    for (const [b, h] of [[0, `${HM} ${flame}`], [16, `${HB2} C D E`]]) figure(kettle, KETTLE, b, h, ["a . . a . . a . b .", "a . . a . . a . b b,"], { vel: 0.7 }); kettle.play(23, "C3! . . C3! . . . . . .", { vel: 0.8 }); figure(kettle, KETTLE, 26, flame, ["a . a, a . a, a . b .", "a . a, a . . a . b b,"], { vel: 0.74 });
    anvil.note([...range(0, 12), 12, 16, 18, 20, 21, 22, 23, ...range(26, 34)], 0, null, 2, { vel: 0.88 }); anvil.note([1, 3, 5, 7, 9, 11, 20, 21, 22, 27, 29, 31, 33], 3, null, 2, { vel: 0.72 }); anvil.note(23, 1.5, null, 2, { vel: 0.95 }); bell.note([0, 4, 12, 26], 0, "low", 5, { vel: 0.8 }); small.note([7, 15, 19, 29], 3, "high", 5, { vel: 0.5 });
  };

  defineSong("fudo", { title: "不動 · The Unmoved Flame", space: { size: 2.6, bright: 0.45 }, write(S, level, pass) { [embers, sticks, flames, heat, wall][level](S, pass); } });
})();
