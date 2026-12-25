/* 阿修羅, Ashura: three faces, six arms, a war without end. Seven eighths, 2+2+3, in A phrygian dominant (A Bb C# D E F G).
   THE FACES are three tunes over the same eight bars, A Bb Gm A7/C# | Dm Bb E°/G A, made to be sung alone or all at once:
     sorrow   floats over the bar, 3+1+3: a held note, its sigh a step up and back, each time higher (E, G, A), then down to C#
     resolve  walks 2+2+3: a fifth down, a third up; its first notes climb E F G - A Bb G and fall home by Bb-A
     rage     stammers on one note, bites upwards and leaves the end of the bar empty for the other two
   Alone in the silence the sorrow has softer chords with a C natural (Am Bb C Am | F Bb E° A); its last note, C#, is the war again.
   THE CLIMB: rage pushed up the scale step by step, G A Bb C# D E F, over a bass that climbs with it.   In N2 and N1 the A turns
   into a dominant and the faces sing in D for eight bars, darker and warmer; in N1 D leads on to G minor, where the climb begins.
   THE ARMS: every hand plays one simple pattern of its own and strikes where another one rests; only together do they make the machine.
     N5  the statue in the dark temple: one hand moves; sorrow, resolve, and rage only whispered     N4  two hands; two faces sing together
     N3  four hands; the first silence, then the climb      N2  the hands come one by one, war, silence, the climb out of it
     N1  six hands; after the silence all three faces speak at once, then they change places: resolve on top, sorrow below                      */
"use strict";
(() => {
  /* ---------------- The faces; one step is an eighth, seven to the bar ---------------- */
  const SORROW = "E5~:3 F5 E5:3 | D5:4 E5 F5:2 | G5:3 A5 G5:3 | E5:6 . | A5~:3 Bb5 A5:3 | F5:4 E5 D5:2 | G5:3 F5 E5:3 | C#5~:5 .:2";
  const RESOLVE = "E4!:2 A3:2 C#4:3 | F4!:2 Bb3:2 D4:3 | G4!:2 D4:2 Bb3:3 | C#4:2 E4:2 G4!:3 | A4!:2 D4:2 F4:3 | Bb4!:2 D4:2 F4:3 | G4!:2 E4:2 Bb3:3 | A3!:6 .";
  const RAGE = "A4! A4/A4 C#5! Bb4 A4! . . | Bb4! Bb4/Bb4 D5! C#5 Bb4! . . | D5! D5/D5 E5/D5 C#5/Bb4 G4! . . | A4! . A4! . C#5! . . |"
    + " D5! D5/D5 F5! E5 D5! . . | D5! D5/D5 C#5/D5 C#5 Bb4! . . | E5!/D5 C#5/Bb4 D5!/C#5 Bb4/A4 G4! . . | A4! . A4! . A4! . .";
  // a second voice under the sorrow: over its own soft chords, and over the common ones
  const SIGH_Q = "C5:3 D5 C5:3 | Bb4:4 C5 D5:2 | E5:3 F5 E5:3 | C5:6 . | F5:3 G5 F5:3 | D5:4 C5 Bb4:2 | Bb4:7 | A4:5 .:2";
  const SIGH = "C#5:3 D5 C#5:3 | Bb4:5 D5:2 | D5:3 E5 D5:3 | C#5:6 . | F5:3 G5 F5:3 | D5:4 C#5 Bb4:2 | Bb4:7 | A4:5 .:2";
  // the climb: rage, resolve (the falling triad, higher each time) and a held voice in tenths with the bass
  const CLIMB = "G4! G4/G4 Bb4! A4 G4! . . | A4! A4/A4 C#5! Bb4 A4! . . | Bb4! Bb4/Bb4 D5! C#5 Bb4! . . | C#5! C#5/C#5 E5! D5 C#5! . . |"
    + " D5! D5/D5 F5! E5 D5! . . | E5! E5/E5 G5! F5 E5! . . | F5! F5/F5 A5! G5 F5! . F5 | E5! . E5! . E5! . .";
  const STAIRS = "D4!:2 Bb3:2 G3:3 | E4!:2 C#4:2 A3:3 | F4!:2 D4:2 Bb3:3 | G4!:2 E4:2 C#4:3 | A4!:2 F4:2 D4:3 | Bb4!:2 G4:2 E4:3 | C#5!:2 A4:2 F4:3 | A4!:2 G4:2 E4:3";
  const RAY = "Bb4:7 | C#5:7 | D5:7 | E5:7 | F5:7 | G5:7 | A5:7 | C#6:4 Bb5 A5:2";
  const HA = "A Bb Gm Ac Dm Bb Ed A", HP = "A Bp Gp Ac Dm Bb Ed A", HQ = "Am Bb C Am F Bb Ed A", HC = "Gm A Bb Ac Dm Es Fp Ae", HD = "D Eb Cm Df Gm Eb Ad D";
  // the bass
  const BA = "A1! - E2 - A1 - - | Bb1! - F2 - Bb1 - A1, | G1! - D2 - G1 - - | C#2! - A1 - C#2 - E2, | D2! - A1 - D2 - C#2, | Bb1! - F2 - Bb1 - - | G1! - D2 - E2 - - | A1! - E2 - A1 - .";
  const BPED = "A1! . . . A1 . A1, | A1! . . . A1 . A1, | A1! . . . A1 . G1, | C#2! . . . A1 . C#2, | D2! - A1 - D2 - C#2, | Bb1! - F2 - Bb1 - A1, | G1! - D2 - E2 - G1, | A1! . A1! . A1! . .";      // rage stands on one note
  const BQ = "A1 - - - E2 - A1, | Bb1 - - - F2 - Bb1, | C2 - - - G1 - C2, | A1 - - - E2 - G1, | F1 - - - C2 - F1, | Bb1 - - - F2 - A1, | G1 - - - E2 - G1, | A1 - - - E2 - .";
  const BC = "G1! - D2 - G1 - - | A1! - E2 - A1 - - | Bb1! - F2 - Bb1 - - | C#2! - G1 - C#2 - - | D2! - A1 - D2 - - | E2! - Bb1 - E2 - - | F2! - C#2 - F2 - - | E2! - E1 - E2! - E1";
  const BD = "D2! - A1 - D2 - - | Eb2! - Bb1 - Eb2 - D2, | C2! - G1 - C2 - - | F#1! - D2 - F#1 - - | G1! - D2 - G1 - F1, | Eb2! - Bb1 - Eb2 - D2, | C2! - G1 - A1 - - | D2! - A1 - D2 - .";

  /* ---------------- The chords:  marimba a-f | second marimba a-d | short low strings a-c | held | timpani a b ---------------- */
  const CHORDS = {
    A: ["A3 C#4 E4 A4 C#5 E5", "A2 E3 A3 C#4", "A2 E3 A3", "A3+C#4+E4", "A2 E2"], Ae: ["A3 C#4 G4 A4 C#5 E5", "E3 G3 A3 C#4", "E3 A2 G3", "G3+C#4+E4", "E2 A2"],
    Ac: ["A3 C#4 G4 A4 C#5 E5", "C#3 G3 A3 E4", "C#3 A2 G3", "G3+C#4+E4", "C#3 A2"], Bb: ["Bb3 D4 F4 Bb4 D5 F5", "Bb2 F3 Bb3 D4", "Bb2 F3 Bb3", "Bb3+D4+F4", "Bb2 F2"],
    Gm: ["Bb3 D4 G4 Bb4 D5 G5", "G2 D3 Bb3 D4", "G2 D3 G3", "Bb3+D4+G4", "G2 D3"], Dm: ["A3 D4 F4 A4 D5 F5", "D3 F3 A3 D4", "D3 A2 F3", "A3+D4+F4", "D3 A2"],
    Ed: ["Bb3 E4 G4 Bb4 E5 G5", "G2 E3 Bb3 D4", "G2 E3 G3", "Bb3+E4+G4", "G2 E2"], Es: ["Bb3 E4 G4 Bb4 E5 G5", "E3 G3 Bb3 E4", "E3 Bb2 G3", "Bb3+E4+G4", "E2 Bb2"],
    Fp: ["A3 C#4 F4 A4 C#5 F5", "F3 A3 C#4 F4", "F3 C#3 A3", "A3+C#4+F4", "F2 A2"], Am: ["A3 C4 E4 A4 C5 E5", "A2 E3 A3 C4", "A2 E3 A3", "A3+C4+E4", "A2 E2"],
    C: ["G3 C4 E4 G4 C5 E5", "C3 G3 C4 E4", "C3 G2 E3", "G3+C4+E4", "C3 G2"], F: ["A3 C4 F4 A4 C5 F5", "F2 C3 A3 C4", "F2 C3 A3", "A3+C4+F4", "F2 C3"],
    D: ["A3 D4 F#4 A4 D5 F#5", "D3 A3 D4 F#4", "D3 A2 F#3", "A3+D4+F#4", "D3 A2"], Eb: ["Bb3 Eb4 G4 Bb4 Eb5 G5", "Eb3 Bb3 Eb4 G4", "Eb3 Bb2 G3", "Bb3+Eb4+G4", "Eb3 Bb2"],
    Cm: ["G3 C4 Eb4 G4 C5 Eb5", "C3 G3 C4 Eb4", "C3 G2 Eb3", "G3+C4+Eb4", "C3 G2"], Df: ["A3 C4 F#4 A4 C5 F#5", "F#2 C3 A3 D4", "F#2 D3 A3", "A3+C4+F#4", "F#2 D3"],
    Bp: ["Bb3 D4 F4 Bb4 D5 F5", "A2 F3 Bb3 D4", "A2 F3 F3", "Bb3+D4+F4", "A2 A2"], Gp: ["Bb3 D4 G4 Bb4 D5 G5", "A2 D3 Bb3 D4", "A2 D3 G3", "Bb3+D4+G4", "A2 A2"],      // over the bass that stands still
    Ad: ["G3 C4 Eb4 A4 C5 Eb5", "C3 A3 C4 Eb4", "C3 A2 Eb3", "G3+C4+Eb4", "C3 A2"],
  };
  const M = 0, L = 1, LOW = 2, HELD = 3, TIMP = 4;

  /* ---------------- The arms; the right hand and the left that fills its holes ---------------- */
  const R1 = "d! . e . . c . d . e . . c .", L1 = ". . . d a! . c . b! . . d . c,";
  const R2 = "e! . d . . c . e . d . . b .", L2 = ". . . c b! . c . a! . c . . b,";
  const R1S = "d! . . . . c . d . . . . c .", L1S = ". . . d a! . . . b! . . d . .", L2S = ". . . c b! . . . a! . c . . .";                    // N4 leaves some holes open
  const ONE = ["a! . d, . c! . b,", "a! d, . . c! . ."];                                                    // one hand alone, in eighths
  const TEAR = ["a c d c e d c", "a c d e d c b"];                                                         // … under the oboe
  const LOW1 = "a! . . . b . . a, a! . . . . .", LOW2 = "a! . . . b! . a, . a! . . c, . .", LOW3 = "a! . a, . b! . . a, a! . . . b .";
  const PLUCK = ". . c . . . b . . . c . . .", PLUCK2 = ". . . . . c . . . . . . b c,";
  const CLAW = "a! . . a, c . . . b! . . . c .";                                                            // shamisen
  // three small drums that take turns, as the voices of the kecak do
  const CHAK = ["..x....o....x.", "......x....o..", "...x.....o...."];

  /* ---------------- Helpers ---------------- */
  const NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
  const shift = (text, n) => text.replace(/([A-G][#b]?)(\d)/g, (_, k, o) => { const m = NAMES.indexOf(k) + 12 * o + n; return NAMES[m % 12] + Math.floor(m / 12); });
  const down = (text) => shift(text, -12), up = (text) => shift(text, 12), inD = (text) => shift(text, -7), plain = (text) => text.replace(/~/g, "");
  const cut = (text, from, to) => text.split(" | ").slice(from, to).join(" | ");
  const loud = (o, i, n) => (o.vel || 0.6) * (o.grow ? o.grow[0] + (o.grow[1] - o.grow[0]) * i / Math.max(1, n - 1) : 1);
  const arm = (part, column, bar, harmony, shapes, o = {}) => harmony.split(" ").forEach((c, i, all) => {
    const notes = CHORDS[c][column].split(" "), list = [].concat(shapes), words = list[i % list.length];
    part.play(bar + i, words.replace(/[a-f]/g, (x) => notes["abcdef".indexOf(x)]), { step: 3.5 / words.split(" ").length, vel: loud(o, i, all.length) });
  });
  const hold = (part, bar, harmony, o = {}) => harmony.split(" ").forEach((c, i, all) => part.play(bar + i, `${CHORDS[c][HELD]}:7`, { vel: loud(o, i, all.length) }));
  const span = (from, to, step = 1) => Array.from({ length: Math.ceil((to - from) / step) }, (_, i) => from + i * step);
  /* A part is opened with its first note, so that no level loads an instrument it does not play. */
  const players = (S, book) => Object.fromEntries(Object.entries(book).map(([key, [inst, vol, pan, echo, more = {}]]) => {
    let p; const act = (how) => (...x) => (p = p || S.part(inst, { vol, pan, echo, ...more }))[how](...x);
    return [key, { play: act("play"), hits: act("hits"), note: act("note") }];
  }));
  const chak = (s, bars, vel, voices = 3) => CHAK.slice(0, voices).forEach((text, i) => s[i].hits(bars, text, { vel }));

  /* ---------------- N5: the statue; one hand moves ---------------- */
  const statue = (S, p) => {
    S.tempo(92); S.bars(24); S.volume(1.03);
    const { hand, frame, gong, pizz, timp, oboe, horn, shami, pad, line } = players(S, {
      hand: ["marimba", 0.58, 0.2, 0.35], frame: ["framedrum", 0.7, -0.1, 0.45], gong: ["gong", 0.4, 0, 0.5], pizz: ["pizz", 0.6, -0.25, 0.35], timp: ["timpani", 0.75, 0.1, 0.45],
      oboe: ["oboe", 0.85, 0.05, 0.5], horn: ["horn", 0.8, -0.2, 0.5], shami: ["shamisen", 0.62, 0.3, 0.35], pad: ["strings", 0.3, 0.1, 0.5, { attack: 0.7, release: 1 }], line: ["strings", 0.62, 0.1, 0.5, { attack: 0.15 }] });
    gong.note(0, 0, null, 7, { vel: 0.6 }); gong.note(12, 0, null, 7, { vel: 0.4 });
    frame.hits(span(0, 24, 2), "X.......o.....", { vel: 0.85 }); frame.hits(span(1, 24, 2), "x.............", { vel: 0.8 }); frame.hits([9, 19], "........x..o..", { vel: 0.7 });
    arm(hand, M, 0, "A A", ONE, { vel: 0.6 }); arm(hand, M, 2, HA, ONE, { vel: 0.55 }); arm(hand, M, 10, "A A", ONE, { vel: 0.6 }); arm(hand, M, 12, HA, p % 2 ? ONE : [ONE[1], ONE[0]], { vel: 0.55 });
    arm(hand, M, 20, "A Bb Gm Ac", "a! . b . c, . .", { vel: 0.5 });
    // sorrow, then resolve; every other time the other way round
    const [first, then] = p === 2 ? [12, 2] : [2, 12];
    if (p === 3) { line.play(first, cut(SORROW, 0, 4), { vel: 0.74 }); oboe.play(first + 4, cut(SORROW, 4, 8), { vel: 0.7 }); } else oboe.play(first, SORROW, { vel: 0.68 });
    if (p === 1) horn.play(first + 4, down(cut(SIGH, 4, 8)), { vel: 0.5 });
    horn.play(then, RESOLVE, { vel: 0.66 }); hold(pad, then + 4, "Dm Bb Ed A", { vel: 0.5, grow: [0.8, 1.05] });
    if (p === 1) oboe.play(then + 7, ".:3 E5 F5 E5:2", { vel: 0.5 });
    arm(pizz, LOW, first, HA, ["a . . . b . .", "a . . . . . ."], { vel: 0.6 }); arm(pizz, LOW, then, HA, "a . . . . . .", { vel: 0.62 }); pizz.play([0, 10], "A2 . . . E3 . .", { vel: 0.6 }); pizz.play([1, 11], "A2 . . . Bb2 . .", { vel: 0.55 });
    timp.play([9, 19], "A2 . . . E2, . .", { vel: 0.5 }); timp.play([5, 15], "C#3, . . . A2, . .", { vel: 0.45 });
    // rage, whispered behind the altar
    shami.play(20, down(cut(RAGE, 0, 4)), { vel: 0.6, cres: [0.75, 1.1] }); timp.play([20, 21, 22], "A2 . . . A2, . .", { vel: 0.45 }); timp.play(23, "A2 . A2 . A2 . .", { vel: 0.55 });
    if (p > 1) pizz.play(22, ". . . . . Bb3, D4,", { vel: 0.5 });
  };

  /* ---------------- N4: two hands ---------------- */
  const twoHands = (S, p) => {
    S.tempo(106); S.bars(34); S.volume(0.97);
    const { right, left, frame, nagado, s1, gong, pizz, timp, oboe, horn, shami, trumpet, pad, line, bass } = players(S, {
      right: ["marimba", 0.46, 0.4, 0.3], left: ["marimba", 0.44, -0.4, 0.3], frame: ["framedrum", 0.7, -0.05, 0.4], nagado: ["nagado", 0.5, 0.1, 0.35], s1: ["shime", 0.8, 0.35, 0.3], gong: ["gong", 0.4, 0, 0.5],
      pizz: ["pizz", 0.55, -0.2, 0.3], timp: ["timpani", 0.75, 0.1, 0.4], oboe: ["oboe", 0.8, 0.1, 0.45], horn: ["horn", 0.78, -0.2, 0.42], shami: ["shamisen", 0.68, 0.15, 0.3], trumpet: ["trumpet", 0.75, 0.25, 0.45],
      pad: ["strings", 0.32, 0, 0.45, { attack: 0.4, release: 0.8 }], line: ["strings", 0.6, 0.2, 0.42, { attack: 0.08 }], bass: ["bass", 0.5, 0, 0.25, { attack: 0.05 }] });
    gong.note([0, 18], 0, null, 7, { vel: 0.5 });
    // the left hand begins, the right one finds the holes
    arm(left, L, 0, "A A", [L1S, L1], { vel: 0.6 }); arm(right, M, 1, "A", R1, { vel: 0.56 });
    arm(left, L, 2, HA, [L1S, L2S], { vel: 0.56 }); arm(right, M, 2, HA, R1S, { vel: 0.52 });
    arm(right, M, 10, HQ, TEAR, { vel: 0.56 }); arm(left, L, 14, "F Bb Ed A", ". . . c, . . b . . . c, . b .", { vel: 0.5 });
    arm(left, L, 18, HP, [L1S, L2S], { vel: 0.56 }); arm(right, M, 18, HA, R1S, { vel: 0.5 }); arm(left, L, 26, HA, [L1S, L2S], { vel: 0.58 }); arm(right, M, 26, HA, p % 2 ? [R1S, R1] : [R1, R1S], { vel: 0.54 });
    frame.hits(span(0, 34, 2), "X...o...x.....", { vel: 0.85 }); frame.hits([1, ...span(3, 10, 2), ...span(19, 34, 2)], "X.......o.....", { vel: 0.8 });
    nagado.hits(span(18, 25), "X.......x.....", { vel: 0.75 }); nagado.hits(span(26, 33), "X.......x.....", { vel: 0.8 }); nagado.hits([9, 25], "x...x...x.o.x.", { vel: 0.85, cres: [0.7, 1.1] }); nagado.hits(33, "X...x...x..x..", { vel: 0.8 });
    s1.hits([...span(19, 26, 2), 27, 29, 31], ".....o......oo", { vel: 0.8 }); if (p > 1) s1.hits(span(18, 26, 2), "......o...o...", { vel: 0.7 });
    bass.play(2, BA, { vel: 0.55 }); bass.play(10, BQ, { vel: 0.55 }); bass.play(18, BPED, { vel: 0.58 }); bass.play(26, BA, { vel: 0.6 });
    timp.play([9, 33], "A2! . E2 . A2 . .", { vel: 0.6 }); timp.play([21], "C#3 . A2 . C#3! . .", { vel: 0.6 }); timp.play(25, "A2! . A2! . A2! . .", { vel: 0.6 });
    // resolve
    if (p === 1) { shami.play(2, cut(RESOLVE, 0, 4), { vel: 0.72 }); horn.play(6, cut(RESOLVE, 4, 8), { vel: 0.72 }); } else horn.play(2, RESOLVE, { vel: 0.72 });
    pizz.play([5, 9], ". . . . A4, C#5 E5", { vel: 0.55 }); if (p === 3) oboe.play(6, ".:7 | .:7 | .:4 Bb5, A5, G5, | E5:5 .:2", { vel: 0.5 });
    // sorrow, with the soft chords
    (p === 2 ? line : oboe).play(10, SORROW, { vel: p === 2 ? 0.8 : 0.7 }); hold(pad, 14, "F Bb Ed A", { vel: 0.55, grow: [0.85, 1.05] }); if (p % 2) horn.play(14, down(cut(SIGH_Q, 4, 8)), { vel: 0.5 });
    // rage
    shami.play(18, p === 2 ? RAGE : down(RAGE), { vel: 0.74 }); if (p !== 2) trumpet.play(22, cut(RAGE, 4, 8), { vel: 0.5 }); arm(pizz, M, 18, "A Bb Gm", ". . . . . a+c a+c,", { vel: 0.5 }); arm(pizz, M, 22, "Dm Bb", ". . . . . a+c a+c,", { vel: 0.5 });
    // two faces
    horn.play(26, RESOLVE, { vel: 0.74 }); (p === 1 ? line : oboe).play(26, SORROW, { vel: p === 1 ? 0.85 : 0.74 }); hold(pad, 30, "Dm Bb Ed A", { vel: 0.55 });
  };

  /* ---------------- The players of the three fast levels ---------------- */
  const band = (S) => players(S, {
    right: ["marimba", 0.44, 0.42, 0.24], left: ["marimba", 0.44, -0.42, 0.24], solo: ["marimba", 0.7, 0.15, 0.4], frame: ["framedrum", 0.95, -0.1, 0.32], nagado: ["nagado", 0.85, 0, 0.28], small: ["nagado", 0.5, 0.3, 0.28, { tune: 5 }],
    s1: ["shime", 0.75, 0.45, 0.24], s2: ["shime", 0.75, -0.45, 0.24, { tune: -3 }], s3: ["shime", 0.7, 0, 0.24, { tune: 3 }], kane: ["kane", 0.26, 0.35, 0.3], gong: ["gong", 0.42, 0, 0.45],
    pizz: ["pizz", 0.66, 0.25, 0.25], low: ["cellospic", 0.48, -0.15, 0.2], timp: ["timpani", 0.92, 0.1, 0.32], bass: ["bass", 0.95, 0, 0.18], claw: ["shamisen", 0.5, -0.3, 0.22],
    oboe: ["oboe", 0.9, 0.1, 0.42], horn: ["horn", 0.86, -0.22, 0.36], trombone: ["trombone", 0.6, -0.3, 0.34], shami: ["shamisen", 0.72, 0.2, 0.24], trumpet: ["trumpet", 0.88, 0.22, 0.34],
    pad: ["strings", 0.3, 0, 0.35, { attack: 0.15, release: 0.5 }], line: ["strings", 0.84, 0.15, 0.34, { attack: 0.05 }] });
  /* One marimba and the oboe; from the fifth bar a heartbeat, in the last bar the drums wake up. */
  const silence = (b, bar, p, o = {}) => {
    b.gong.note(bar, 0, null, 7, { vel: 0.45 });
    arm(b.solo, M, bar, HQ, p % 2 ? [TEAR[1], TEAR[0]] : TEAR, { vel: 0.55, grow: [0.9, 1.08] });
    b.oboe.play(bar, SORROW, { vel: 0.74 });
    arm(b.timp, TIMP, bar + 4, "F Bb Ed", "a . . . . . .", { vel: 0.45 }); b.frame.hits(span(bar + 4, bar + 7), "x...o.........", { vel: 0.8 });
    if (p === 1) b.horn.play(bar + 4, down(cut(SIGH_Q, 4, 7)), { vel: 0.46 }); if (p === 2) hold(b.pad, bar + 4, "F Bb Ed", { vel: 0.6 }); if (p === 3) b.line.play(bar + 4, cut(SIGH_Q, 4, 7), { vel: 0.42 });
    b.nagado.hits(bar + 7, "o...o...x.x.xx", { vel: 0.95, cres: [0.7, 1.1] }); b.small.hits(bar + 7, ".........x.x..", { vel: 0.9 }); b.timp.play(bar + 7, "A2 . A2 . A2 A2 A2!", { vel: o.vel || 0.6, cres: [0.7, 1.15] });
  };

  /* ---------------- N3: four hands ---------------- */
  const fourHands = (S, p) => {
    S.tempo(120); S.bars(40); S.volume(0.83);
    const b = band(S), { right, left, frame, nagado, small, s1, s2, kane, gong, pizz, low, timp, bass, oboe, horn, trombone, shami, trumpet, pad, line } = b, odd = p % 2;
    gong.note([0, 32], 0, null, 7, { vel: 0.6 });
    // 0 rage, 8 resolve, 16 silence, 24 the climb, 32 two faces
    for (const [bar, high, deep, v] of [[0, HA, HP, 0.95], [8, HA, HA, 0.95], [32, HA, HA, 1.05]]) {
      const turn = (bar / 8 + p) % 2;
      arm(right, M, bar, high, turn ? [R2, R1] : [R1, R2], { vel: 0.54 * v }); arm(left, L, bar, deep, turn ? [L2, L1] : [L1, L2], { vel: 0.6 * v });
      nagado.hits(span(bar, bar + 7, 2), "X...x...X.....", { vel: 0.88 * v }); nagado.hits(span(bar + 1, bar + 7, 2), "X...x...X..o..", { vel: 0.88 * v }); nagado.hits(bar + 7, bar === 8 ? "X..xx...x.xxxx" : "X...X...X.....", { vel: 0.95, cres: [0.85, 1.05] });
      small.hits([bar + 3, bar + 7], "..........o.xx", { vel: 0.9 }); frame.hits(span(bar, bar + 8, 2), "X.........x...", { vel: 0.8 }); s1.hits(span(bar + 1, bar + 7), CHAK[0], { vel: 0.8 * v }); if (bar) kane.hits(span(bar, bar + 8), "..x.........o.", { vel: 0.7 });
    }
    arm(low, LOW, 4, "Dm Bb Ed A", LOW1, { vel: 0.58 }); arm(low, LOW, 8, HA, [LOW1, LOW2], { vel: 0.6 }); arm(low, LOW, 32, HA, [LOW2, LOW1], { vel: 0.64 }); arm(pizz, M, 8, HA, [PLUCK, PLUCK2], { vel: 0.52 }); if (odd) arm(pizz, M, 36, "Dm Bb Ed A", PLUCK, { vel: 0.5 });
    bass.play(0, BPED, { vel: 0.62 }); bass.play(8, BA, { vel: 0.64 }); bass.play(24, BC, { vel: 0.62, cres: [0.85, 1.1] }); bass.play(32, BA, { vel: 0.68 });
    arm(timp, TIMP, 0, "A Bp Gp Ac Dm Bb Ed", "a . . . b . .", { vel: 0.6 }); arm(timp, TIMP, 32, "A Bb Gm Ac Dm Bb Ed", ["a! . b . a . .", "a! . . . b . ."], { vel: 0.64 }); timp.play([7, 15, 39], "A2! . A2 . A2! . .", { vel: 0.7 });
    // rage; the shamisen an octave below
    if (p === 2) { shami.play(0, down(RAGE), { vel: 0.8 }); trumpet.play(4, cut(RAGE, 4, 8), { vel: 0.66 }); } else { trumpet.play(0, RAGE, { vel: 0.66 }); shami.play(4, down(cut(RAGE, 4, 8)), { vel: 0.66 }); }
    // resolve
    if (p === 1) { shami.play(8, cut(RESOLVE, 0, 4), { vel: 0.72 }); trombone.play(8, down(cut(RESOLVE, 0, 4)), { vel: 0.8 }); horn.play(12, cut(RESOLVE, 4, 8), { vel: 0.8 }); } else horn.play(8, RESOLVE, { vel: 0.8 });
    trombone.play(12, down(cut(RESOLVE, 4, 8)), { vel: 0.66 }); if (odd) line.play(8, SIGH, { vel: 0.5 }); else hold(pad, 12, "Dm Bb Ed A", { vel: 0.58 }); if (p === 3) oboe.play(12, cut(SORROW, 4, 8), { vel: 0.62 });
    silence(b, 16, p);
    // the climb
    arm(left, L, 24, HC, [L1, L1, L1, L1, L2], { vel: 0.54, grow: [0.85, 1.15] }); arm(right, M, 26, "Bb Ac Dm Es Fp Ae", [R1, R1, R2], { vel: 0.52, grow: [0.85, 1.15] }); arm(low, LOW, 28, "Dm Es Fp Ae", LOW2, { vel: 0.58, grow: [0.9, 1.15] });
    arm(timp, TIMP, 24, HC, ["a . . . b . .", "a . . . b . a,"], { vel: 0.62, grow: [0.8, 1.15] }); nagado.hits(span(24, 28), "X.......x.....", { vel: 0.75 }); nagado.hits(span(28, 31), "X...x...X...x.", { vel: 0.85 }); nagado.hits(31, "X..xx.x.x.xxxx", { vel: 0.95, cres: [0.75, 1.05] });
    frame.hits(span(24, 32, 2), "X...o...x.....", { vel: 0.8 }); chak([s1, s2], span(28, 31), 0.62, 2);
    shami.play(24, down(cut(CLIMB, 0, 4)), { vel: 0.74, cres: [0.85, 1.05] }); trumpet.play(28, cut(CLIMB, 4, 8), { vel: 0.68, cres: [0.9, 1.1] }); if (odd) shami.play(28, down(cut(CLIMB, 4, 8)), { vel: 0.66 });
    horn.play(24, STAIRS, { vel: 0.64, cres: [0.8, 1.15] }); line.play(28, cut(RAY, 4, 8), { vel: 0.55, cres: [0.8, 1.15] });
    // two faces: rage, and resolve or sorrow
    trumpet.play(32, RAGE, { vel: 0.7 }); shami.play(36, down(cut(RAGE, 4, 8)), { vel: 0.7 }); trombone.play(32, down(RESOLVE), { vel: odd ? 0.62 : 0.74 });
    if (odd) { oboe.play(32, SORROW, { vel: 0.76 }); line.play(32, SORROW, { vel: 0.7 }); } else horn.play(32, RESOLVE, { vel: 0.88 });
  };

  /* ---------------- N2: six hands, war ---------------- */
  const war = (S, p) => {
    S.tempo(134); S.bars(44); S.volume(0.78);
    const b = band(S), { right, left, frame, nagado, small, s1, s2, s3, kane, gong, pizz, low, timp, bass, claw, oboe, horn, trombone, shami, trumpet, pad, line } = b, S3 = [s1, s2, s3], odd = p % 2;
    gong.note([0, 4, 36], 0, null, 7, { vel: 0.65 });
    // 0 the hands come one by one, 4 rage and resolve, 12 sorrow in D, 20 silence, 28 the climb, 36 rage and sorrow
    arm(left, L, 0, "A A A A", [L1, L1, L2, L1], { vel: 0.6 }); arm(right, M, 1, "A A A", [R1, R2, R1], { vel: 0.54 }); arm(low, LOW, 1, "A A A", LOW2, { vel: 0.6 }); arm(claw, M, 2, "A A", CLAW, { vel: 0.66 }); s1.hits([2, 3], CHAK[0], { vel: 0.75 });
    timp.play([0, 1], "A2! . . . A2 . .", { vel: 0.62 }); timp.play([2, 3], "A2! . E2 . A2 . .", { vel: 0.66 }); nagado.hits([1, 2], "X...x...X.....", { vel: 0.85 }); nagado.hits(3, "X..xx.x.xxxxXX", { vel: 0.95, cres: [0.75, 1.05] }); frame.hits([0, 1, 2], "X...x...x.....", { vel: 0.85 }); bass.play([1, 2, 3], "A1! . . . A1 . A1,", { vel: 0.62 });
    for (const [bar, high, deep, v] of [[4, HA, HA, 1], [12, HD, HD, 0.88], [36, HA, HP, 1.06]]) {
      const inn = bar === 12, turn = (bar / 4 + p) % 2;
      arm(right, M, bar, high, turn ? [R1, R2] : [R2, R1], { vel: 0.56 * v }); arm(left, L, bar, deep, turn ? [L1, L2] : [L2, L1], { vel: 0.62 * v }); arm(low, LOW, bar, deep, inn ? [LOW1, LOW2] : [LOW3, LOW2], { vel: 0.64 * v }); arm(timp, TIMP, bar, deep.split(" ").slice(0, 7).join(" "), "a! . b . a . .", { vel: 0.68 * v });
      if (inn) arm(p > 1 ? claw : pizz, M, bar, high, p > 1 ? "a! . . . c . . . b! . . . c ." : [PLUCK, PLUCK2], { vel: 0.54 }); chak(S3, span(bar, bar + 7), 0.7 * v, inn ? 1 : 2); kane.hits(span(bar, bar + 8), "..x.........o.", { vel: 0.75 * v });
      nagado.hits(span(bar, bar + 7, 2), "X..xX...X..x..", { vel: 0.92 * v }); nagado.hits(span(bar + 1, bar + 7, 2), "X...X...X...x.", { vel: 0.92 * v }); nagado.hits(bar + 7, inn ? "X...X...X....." : "X...X...X.xxXX", { vel: 0.95 }); small.hits(span(bar + 1, bar + 8, 2), "..........x.xo", { vel: 0.85 });
      timp.play(bar + 7, inn ? "D3! . D3 . D3! . ." : "A2! . A2 . A2! . .", { vel: 0.72 });
    }
    bass.play(4, BA, { vel: 0.7 }); bass.play(12, BD, { vel: 0.7 }); bass.play(28, BC, { vel: 0.68, cres: [0.85, 1.12] }); bass.play(36, BPED, { vel: 0.76 });
    // rage and resolve
    trumpet.play(4, RAGE, { vel: 0.72 }); shami.play(odd ? 4 : 8, down(odd ? RAGE : cut(RAGE, 4, 8)), { vel: 0.72 }); horn.play(4, RESOLVE, { vel: 0.88 }); trombone.play(4, down(RESOLVE), { vel: 0.8 }); if (p === 1) line.play(8, cut(SIGH, 4, 8), { vel: 0.62 });
    // sorrow in D, large and warm; resolve under it
    line.play(12, inD(SORROW), { vel: 0.88 }); if (odd) horn.play(12, inD(SIGH), { vel: 0.6 }); else oboe.play(12, inD(SORROW), { vel: 0.74 });
    trombone.play(12, inD(RESOLVE), { vel: 0.82 }); if (p > 1) trumpet.play(16, plain(inD(cut(SORROW, 4, 8))), { vel: 0.56 }); hold(pad, 12, HD, { vel: 0.6 });
    silence(b, 20, p);
    // the climb out of it
    arm(left, L, 28, HC, [L1, L1, L1, L1, L2], { vel: 0.56, grow: [0.85, 1.15] }); arm(right, M, 29, "A Bb Ac Dm Es Fp Ae", [R1, R2], { vel: 0.52, grow: [0.85, 1.15] }); arm(low, LOW, 30, "Bb Ac Dm Es Fp Ae", [LOW2, LOW2, LOW3], { vel: 0.6, grow: [0.85, 1.12] });
    s1.hits([30, 31], CHAK[0], { vel: 0.55 }); chak(S3, span(32, 35), 0.72, 2); kane.hits(span(32, 36), "..x.........o.", { vel: 0.75 }); arm(timp, TIMP, 28, HC, ["a . . . b . .", "a . . . b . a,", "a . b . a . .", "a! . b . a . a"], { vel: 0.68, grow: [0.8, 1.15] });
    nagado.hits(span(28, 32), "X.......x...o.", { vel: 0.85 }); nagado.hits(span(32, 35), "X..xx...X.x.x.", { vel: 0.92 }); nagado.hits(35, "X..xX.x.XxxxXX", { vel: 1, cres: [0.8, 1.05] }); small.hits([31, 33, 34], "..........x.xx", { vel: 0.9 });
    shami.play(28, down(CLIMB), { vel: 0.76, cres: [0.85, 1.05] }); trumpet.play(odd ? 30 : 32, cut(CLIMB, odd ? 2 : 4, 8), { vel: 0.72, cres: [0.85, 1.12] }); horn.play(28, STAIRS, { vel: 0.74, cres: [0.8, 1.15] }); trombone.play(32, down(cut(STAIRS, 4, 8)), { vel: 0.76 }); line.play(28, RAY, { vel: 0.64, cres: [0.7, 1.15] });
    // rage and sorrow
    trumpet.play(36, RAGE, { vel: 0.76 }); shami.play(40, down(cut(RAGE, 4, 8)), { vel: 0.78 }); if (p > 1) shami.play(36, down(cut(RAGE, 0, 4)), { vel: 0.74 }); line.play(36, SORROW, { vel: 0.92 }); oboe.play(36, SORROW, { vel: 0.84 }); if (odd) { horn.play(36, RESOLVE, { vel: 0.72 }); trombone.play(40, down(cut(RESOLVE, 4, 8)), { vel: 0.74 }); } else horn.play(36, down(SIGH), { vel: 0.66 });
  };

  /* ---------------- N1: all faces at once ---------------- */
  const ashura = (S, p) => {
    S.tempo(150); S.bars(48); S.volume(0.77);
    const b = band(S), { right, left, frame, nagado, small, s1, s2, s3, kane, gong, low, timp, bass, claw, oboe, horn, trombone, shami, trumpet, pad, line } = b, S3 = [s1, s2, s3], odd = p % 2;
    gong.note([0, 8, 32, 40], 0, null, 7, { vel: 0.7 });
    // 0 rage and resolve, 8 sorrow and resolve in D, 16 the climb, 24 silence, 32 all three, 40 all three again
    for (const [bar, high, deep, v] of [[0, HA, HP, 0.92], [8, HD, HD, 0.86], [16, HC, HC, 1], [32, HA, HA, 1], [40, HA, HA, 1.06]]) {
      const turn = (bar / 8 + p) % 2, grow = bar === 16 ? [0.78, 1.12] : [1, 1];
      arm(right, M, bar, high, turn ? [R2, R1] : [R1, R2], { vel: 0.58 * v, grow }); arm(left, L, bar, deep, turn ? [L2, L1] : [L1, L2], { vel: 0.64 * v, grow }); arm(low, LOW, bar, deep, [LOW3, LOW2], { vel: 0.68 * v, grow }); arm(timp, TIMP, bar, deep, ["a! . b . a . .", "a! . b . a a, ."], { vel: 0.74 * v, grow });
      if (bar === 8) arm(claw, M, bar, high, CLAW, { vel: 0.6 }); chak(S3, span(bar, bar + 7), 0.75 * v, bar === 8 ? 1 : bar === 40 ? 3 : 2); kane.hits(span(bar, bar + 8), ["x.....x.....o.", "..x...o.....x."][turn], { vel: 0.75 * v });
      nagado.hits(span(bar, bar + 7, 2), "X..xX...X..x..", { vel: 0.96 * v }); nagado.hits(span(bar + 1, bar + 7, 2), "X..xX..xX.x...", { vel: 0.96 * v }); nagado.hits(bar + 7, bar === 16 ? "X...X...X....." : "X..xX..xX.xxXX", { vel: 1 }); frame.hits(span(bar, bar + 8), "X.......x.....", { vel: 0.9 }); small.hits(span(bar + 1, bar + 7, 2), "............xx", { vel: 0.9 * v }); small.hits(span(bar, bar + 7, 2), "......o.....x.", { vel: 0.9 * v });
    }
    bass.play(0, BPED, { vel: 0.76 }); bass.play(8, BD, { vel: 0.76 }); bass.play(16, BC, { vel: 0.76, cres: [0.88, 1.1] }); bass.play([32, 40], BA, { vel: 0.8 });
    // rage and resolve
    trumpet.play(0, RAGE, { vel: 0.76 }); shami.play(0, down(RAGE), { vel: 0.76 }); horn.play(0, RESOLVE, { vel: 0.9 }); trombone.play(4, down(cut(RESOLVE, 4, 8)), { vel: 0.86 }); if (odd) line.play(4, cut(SIGH, 4, 8), { vel: 0.68 });
    // sorrow and resolve in D
    line.play(8, inD(SORROW), { vel: 0.95 }); (odd ? trumpet : oboe).play(8, odd ? plain(inD(SORROW)) : inD(SORROW), { vel: odd ? 0.62 : 0.84 }); trombone.play(8, inD(RESOLVE), { vel: 0.92 }); horn.play(8, inD(RESOLVE), { vel: 0.74 }); hold(pad, 8, HD, { vel: 0.62 });
    // the climb, cut off at its height
    trumpet.play(16, CLIMB, { vel: 0.78, cres: [0.75, 1.1] }); shami.play(16, down(CLIMB), { vel: 0.78 }); horn.play(16, STAIRS, { vel: 0.86, cres: [0.85, 1.12] }); trombone.play(20, down(cut(STAIRS, 4, 8)), { vel: 0.84 }); line.play(16, RAY, { vel: 0.8, cres: [0.75, 1.15] });
    silence(b, 24, p, { vel: 0.7 });
    // all three: sorrow above, rage in the middle, resolve below
    const together = (bar, v) => { line.play(bar, SORROW, { vel: 0.96 * v }); oboe.play(bar, SORROW, { vel: 0.86 * v }); trumpet.play(bar, RAGE, { vel: 0.74 * v }); shami.play(bar, down(RAGE), { vel: 0.76 * v }); horn.play(bar, RESOLVE, { vel: 0.94 * v }); trombone.play(bar, down(RESOLVE), { vel: 0.86 * v }); };
    // … and in other places: resolve on top, sorrow in the horn, rage in the shamisen. The repeats take the two in turn
    const turned = (bar, v) => { trumpet.play(bar, up(RESOLVE), { vel: 0.79 * v }); line.play(bar, up(RESOLVE), { vel: 0.9 * v }); horn.play(bar, plain(down(SORROW)), { vel: 0.97 * v }); oboe.play(bar, down(cut(SORROW, 0, 7)) + " | C#5:5 .:2", { vel: 0.72 * v }); shami.play(bar, RAGE, { vel: 0.94 * v }); trombone.play(bar, down(RESOLVE), { vel: 0.86 * v }); };
    (odd ? turned : together)(32, 1); (odd ? together : turned)(40, 1.05);
  };

  defineSong("ashura", {
    title: "阿修 · Three Faces, Six Arms",
    space: { size: 2, bright: 0.7 },
    write(S, level, pass) { S.meter(3.5); [statue, twoHands, fourHands, war, ashura][level](S, pass); },
  });
})();
