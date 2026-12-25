/* 獅子, the lion dance of the noh and kabuki stage. Beyond a stone bridge as narrow as a hand lies paradise; there a lion plays among peonies and
   butterflies, and the dancer whirls a mane that reaches the ground. B flat, two quick beats to the bar, no strings at all: the shamisen is the star.
   THE LION   two stamps, a rocket of an octave (Bb C Eb F - Bb), a proud look round; then two stamps higher up and the rocket upside down.
              Only the five notes of the yo scale, Bb C Eb F G, no third over B flat: open, old, proud.
              Feet:  Bb | Bb | Eb | Bb | C | Bb | G | F  ‖  Bb | Bb | C | G | C | Eb | F | Bb.      The shamisen tells it in sixteenths (SHAMI).
   THE PEONY  always comes in after the beat, hops twice and hangs in the air; its last note is late, the lion snaps at nothing.
              It brings the D, the note the lion does not have, and a harpsichord's circle of fifths:  Bb Eb Dm Gm Cm F Bb F  ‖  Bb Eb Cm Bb/D F Gm F Bb.
   THE BRIDGE one long note for every step, and a look down, Gb-F. The dark in scale, Bb Cb Eb F Gb, over a bass that hardly dares to move: Bb Gb Cb Bb.
   THE POSE   (mie) everything stops dead; the clappers beat faster and faster, free of the metre, up to the bar line, and the band bursts in again.
              The poses have two, three or four bars, so the phrases are never quite square.
     N5  the bridge in the mist: flute, drops of water, one clapper; the peony at half speed, from the other side
     N4  butterflies: the peony, answered from all sides; something stirs in the grass and snaps
     N3  the lion appears: the first whole lion tune, pose, peony, the bridge once more, the lion again
     N2  father and cub, two shamisen left and right. He throws it into the ravine; it lies there, it climbs back up, they dance together
     N1  the mane: a figure turns round the listener (in front in the shamisen, behind in the harpsichord), faster and faster;
         at last lion and peony are danced at the same time, now with the D in the lion's chords: he is in paradise */
"use strict";
(() => {
  /* ---------------- The tunes; one step is an eighth, four to a bar ---------------- */
  const A1 = "Bb4! - Bb4! - | Bb4/C5 Eb5/F5 Bb5! - | G5 - F5 Eb5 | F5! - - - | Eb5! - Eb5! - | Eb5/C5 Bb4/G4 F4! - | G4 - Bb4 C5 | C5! - - -";
  const A2 = "Bb4! - Bb4! - | Bb4/C5 Eb5/F5 Bb5! - | C6 - Bb5 G5 | Bb5! - - - | G5! - G5! - | G5/F5 Eb5/C5 Bb4! - | C5 - Eb5 C5 | Bb4! - . .";
  const B1 = ". F5 D5 F5 | G5 - F5 - | . D5 C5 D5 | F5 - D5 - | . C5 Bb4 C5 | D5 - C5 - | . Bb4 F4 Bb4 | C5 - - -";
  const B2 = ". F5 D5 F5 | G5 - Bb5 - | . G5 F5 G5 | F5 - D5 - | . C5 D5 F5 | D5 - Bb4 - | C5 - D5 C5 | . . Bb4! .";
  const C1 = "F5 - - - | - - Gb5 F5 | Eb5 - - - | - - F5 Eb5 | Cb5 - - - | - - Eb5 Cb5 | Bb4 - - - | - - - .";
  const C2 = "Bb4 - - - | - - Cb5 Eb5 | F5 - - - | - - Gb5 F5 | Bb5 - - - | - - Gb5 F5 | Eb5 - F5 - | F5 - - -";
  // the lion as the shamisen tells it; one step is a sixteenth
  const S1 = "Bb4! . Bb4, Bb4 Bb4! . F4 Bb4 | Bb4 C5 Eb5 F5 Bb5! . Bb5, F5 | G5! . G5, G5 F5 G5 F5 Eb5 | F5! . F4 F4 F5 . F4 C5 | Eb5! . Eb5, Eb5 Eb5! . C5 Eb5 | Eb5 C5 Bb4 G4 F4! . F4, F4 | G4! . G4 G4 Bb4 G4 Bb4 C5 | C5! . F4 F4 C5 G4 C5 F4";
  const S2 = "Bb4! . Bb4, Bb4 Bb4! . F4 Bb4 | Bb4 C5 Eb5 F5 Bb5! . Bb5, F5 | G5! . G5, G5 Eb5 G5 Eb5 G5 | Bb5! . Bb4 Bb4 Bb5 . G5 Bb5 | G5! . G5, G5 G5! . F5 G5 | G5 F5 Eb5 C5 Bb4! . Bb4, Bb4 | C5! . C5 C5 Eb5 F5 Eb5 C5 | Bb4! . . . . . . .";
  // second trumpet, under the lion
  const H1 = "F4! - F4! - | F4/G4 Bb4/C5 F5! - | Bb4 - Bb4 G4 | Bb4! - - - | G4! - G4! - | C5/G4 F4/Eb4 Bb3! - | Eb4 - G4 G4 | F4! - - -";
  const H2 = "F4! - F4! - | F4/G4 Bb4/C5 F5! - | G5 - G5 Eb5 | Eb5! - - - | Eb5! - Eb5! - | Eb5/C5 Bb4/G4 G4! - | F4 - C5 F4 | F4! - . .";
  // the lion's feet: they stamp with the tune and leave the rocket alone
  const T1 = "Bb1! . Bb1! . | . . Bb1! - | Eb2 - - Eb2 | Bb1 - F2 - | C2! . C2! . | . . Bb1! - | G2 - - Eb2 | F2 - C2 F2";
  const T2 = "Bb1! . Bb1! . | . . Bb1! - | C2 - - C2 | G2 - Eb2 G2 | C2! . C2! . | . . Eb2! - | F2 - C2 F2 | Bb1! - . .";
  // the flute answers while the lion looks round
  const F1 = ". . . . | . . . . | . . . . | . Bb5/C6 F6/C6 Bb5 | . . . . | . . . . | . . . . | . C6/Eb6 F6/Eb6 C6";
  const F2 = ". . . . | . . . . | . . . . | . Eb6/F6 G6/F6 Eb6 | . . . . | . . . . | . . . . | . . . .";
  // the peony over the lion's own chords, so that both can dance at once
  const P1 = ". F5 D5 F5 | G5 - F5 - | . Eb5 C5 Eb5 | F5 - D5 - | . C5 G4 C5 | F5 - D5 - | . Bb4 G4 Bb4 | C5 - - -";
  const P2 = ". F5 D5 F5 | G5 - F5 - | . Eb5 C5 Eb5 | G5 - Eb5 - | . Eb5 C5 Eb5 | G5 - Eb5 - | F5 - Eb5 C5 | . . Bb4! .";

  /* ---------------- Harmony, one chord a bar ---------------- */
  const LION = "Bo Bo Eb Bo Cm Bo Eg Fo Bo Bo Cm Eg Cm Eb Fo Bo", BRIGHT = LION.replace(/o/g, ""), PEONY = "B Eb Dm Gm Cm F B F B Eb Cm Bd F Gm F B";
  const DARK1 = "b b gb gb cb cb b b", DARK2 = "b b b b gb gb cb f";
  //       plucked a-f | high, for the butterflies a-e | bass: root, other | two trombones
  const CHORDS = {
    Bo: ["Bb3 F4 Bb4 C5 F5 Bb5", "Bb4 F5 Bb5 C6 F6", "Bb1 F2", "Bb2+F3"], Fo: ["C4 F4 G4 C5 F5 G5", "C5 F5 G5 C6 F6", "F2 C2", "C3+F3"], Eg: ["Bb3 Eb4 G4 Bb4 Eb5 G5", "Bb4 Eb5 G5 Bb5 Eb6", "G2 Eb2", "Eb3+Bb3"],
    B: ["Bb3 D4 F4 Bb4 D5 F5", "Bb4 D5 F5 Bb5 D6", "Bb1 F2", "Bb2+F3"], Bd: ["Bb3 D4 F4 Bb4 D5 F5", "Bb4 D5 F5 Bb5 D6", "D2 Bb1", "Bb2+F3"], Eb: ["Bb3 Eb4 G4 Bb4 Eb5 G5", "Bb4 Eb5 G5 Bb5 Eb6", "Eb2 Bb1", "Bb2+G3"],
    Dm: ["A3 D4 F4 A4 D5 F5", "A4 D5 F5 A5 D6", "D2 A1", "A2+F3"], Gm: ["Bb3 D4 G4 Bb4 D5 G5", "Bb4 D5 G5 Bb5 D6", "G2 D2", "D3+Bb3"], Cm: ["C4 Eb4 G4 C5 Eb5 G5", "C5 Eb5 G5 C6 Eb6", "C2 G2", "C3+G3"],
    F: ["A3 C4 F4 A4 C5 F5", "A4 C5 F5 A5 C6", "F2 C2", "C3+A3"], b: ["Bb3 F4 Bb4 F5 Bb5 F5", "Bb4 F5 Bb5 F6 Bb5", "Bb1 F2", "Bb2+F3"], gb: ["Bb3 Eb4 Gb4 Bb4 Eb5 Gb5", "Bb4 Eb5 Gb5 Bb5 Eb6", "Gb2 Bb1", "Bb2+Gb3"],
    cb: ["Cb4 Eb4 Gb4 Cb5 Eb5 Gb5", "Cb5 Eb5 Gb5 Cb6 Eb6", "Cb2 Gb2", "Cb3+Gb3"], f: ["C4 F4 C5 F5 C5 F5", "C5 F5 C6 F6 C6", "F2 C2", "C3+F3"],
  };
  const PLUCK = 0, WING = 1, FOOT = 2, BONE = 3;
  const oct = (text, n) => text.replace(/([A-G]b?)(\d)/g, (_, k, o) => k + (Number(o) + n));
  const cut = (text, from, to) => text.split(text.includes("|") ? " | " : " ").slice(from, to).join(text.includes("|") ? " | " : " ");
  const letters = (words, chord, column) => words.map((w) => w.replace(/[a-f]/g, (c) => CHORDS[chord][column].split(" ")["abcdef".indexOf(c)]));
  /* One figure a bar, the letters standing for the notes of the chord; several figures take turns. */
  const figure = (part, column, bar, harmony, shapes, o = {}) => harmony.split(" ").forEach((chord, i, all) => {
    const [from, to] = o.grow || [1, 1], list = [].concat(shapes), words = list[i % list.length].split(" ");
    part.play(bar + i, letters(words, chord, column).join(" "), { step: 2 / words.length, ...o, vel: (o.vel || 0.6) * (from + (to - from) * i / Math.max(1, all.length - 1)) });
  });
  const hold = (part, bar, harmony, o = {}) => harmony.split(" ").forEach((chord, i) => part.play(bar + i, `${CHORDS[chord][BONE]}:2`, { step: 1, ...o }));
  /* Drums: four or eight bars to a pattern, repeated from bar to bar. */
  const beat = (part, from, to, pattern, o = {}) => { const bars = pattern.split("|"); for (let b = from; b < to; b++) part.hits(b, bars[(b - from) % bars.length], o); };
  const roll = (part, bar, at, beats, count, v0, v1) => { for (let i = 0; i < count; i++) part.note(bar, at + beats * i / count, null, 0.1, { vel: v0 + (v1 - v0) * i / (count - 1) }); };
  /* The clappers of the pose: every gap is shorter than the one before; the last one falls just before the bar line, where the band comes in. */
  const rush = (part, bar, at, beats, count, v0 = 0.35, v1 = 0.95) => { const r = 0.84; for (let i = 0; i < count; i++) part.note(bar, at + beats * (1 - r ** i) / (1 - r ** count), null, 0.2, { vel: v0 + (v1 - v0) * (i / (count - 1)) ** 1.5 }); };
  /* The mane: sixteenths handed round eight seats, one turn in so many beats. */
  const whirl = (seats, bar, harmony, turn, shapes, vel, grow = [1, 1]) => harmony.split(" ").forEach((chord, i, all) => {
    const list = [].concat(shapes); letters(list[i % list.length].split(" "), chord, PLUCK).forEach((name, k) => {
      if (name !== ".") seats[Math.floor(((i * 2 + k / 4) % turn) / turn * 8)].note(bar + i, k / 4, name, 0.25, { vel: vel * (grow[0] + (grow[1] - grow[0]) * i / all.length) * (k % 4 ? 0.85 : 1.1) });
    });
  });
  /* A part is opened with its first note, so that no level loads an instrument it does not play. */
  const SEAT = {
    shami: ["shamisen", -0.3, 0.25], cub: ["shamisen", 0.45, 0.25], recorder: ["recorder", 0.08, 0.38, { attack: 0.02 }], flute: ["shinobue", 0.4, 0.5], psaltery: ["psaltery", 0.55, 0.45], harpsi: ["harpsi", -0.22, 0.28], xylo: ["xylo", 0.32, 0.28],
    balafon: ["balafon", -0.55, 0.25], tuba: ["tuba", 0, 0.2], trumpet: ["trumpet", 0.14, 0.32], second: ["trumpet", -0.18, 0.32], bones: ["trombone", -0.28, 0.3],
    snare: ["snare", 0.12, 0.22], shime: ["shime", 0.42, 0.18], nagado: ["nagado", -0.1, 0.28, { tune: -3 }], big: ["nagado", 0, 0.35, { tune: -10 }], kane: ["kane", 0.6, 0.25], conga: ["conga", -0.45, 0.3], ki: ["hyoshigi", 0.5, 0.45],
  };
  const band = (S, bpm, bars, volume, vols) => {
    S.tempo(bpm); S.meter(2); S.bars(bars); S.volume(volume);
    return Object.fromEntries(Object.entries(vols).map(([key, vol]) => {
      const [inst, pan, echo, more] = SEAT[key]; let p; const act = (how) => (...x) => (p = p || S.part(inst, { vol, pan, echo, ...more }))[how](...x);
      return [key, { play: act("play"), hits: act("hits"), note: act("note") }];
    }));
  };
  const Q = { step: 0.25 };

  /* ---------------- N5: the bridge in the mist ---------------- */
  const mist = (S, p) => {
    const b = band(S, 88, 44, 1.16, { recorder: 0.72, flute: 0.6, psaltery: 0.5, shami: 0.8, tuba: 0.95, conga: 0.85, big: 1.3, ki: 1.1 });
    // one clapper, a drop, the depth below
    b.ki.hits([0, 12, 36], "X.......", { vel: 0.7 }); b.big.hits([0, 12], "x.......", { vel: 0.7 }); b.tuba.play(0, "Bb1:8", { step: 1, vel: 0.5 });
    b.psaltery.play(0, "Bb5! . . F5, | . . Eb5, . | Bb4 . . . | . F5, . Bb5,", { vel: 0.55 }); b.flute.play(1, ". . Eb5, Gb5, | F5~ - - - | - - . .", { vel: 0.5 }); b.conga.hits(3, "....o.x.", { vel: 0.8 });
    // step by step, with a look down
    const [one, two] = [[b.recorder, b.recorder], [b.shami, b.recorder], [b.recorder, b.shami], [b.recorder, b.flute]][p], sung = (who, text) => (who === b.shami ? text.replace(/([A-G]b?\d) - - - \| - -/g, "$1 - $1, - | $1, -") : who === b.flute ? oct(text, 1) : text);
    one.play(4, sung(one, C1), { vel: 0.66 }); two.play(12, sung(two, C2), { vel: 0.7 });
    figure(b.psaltery, WING, 4, DARK1, [". . c .", "d, . . ."], { vel: 0.5 }); figure(b.psaltery, WING, 12, DARK2, [". c b .", "d . . b,"], { vel: 0.5 });
    figure(b.shami, PLUCK, 4, DARK1, one === b.shami ? ["a . . .", ". . . ."] : ["a . . b", ". . a, ."], { vel: 0.5 }); figure(b.shami, PLUCK, 12, DARK2, two === b.shami ? ["a . . .", ". . . ."] : ["a . . b", ". a, b, ."], { vel: 0.52 });
    b.tuba.play(4, "Bb1:4 Gb2:4 Cb2:4 Bb1:4 Bb1:8 Gb2:4 Cb2:2 F2:2", { step: 1, vel: 0.52 });
    b.conga.hits([5, 9, 13, 17], "......x.", { vel: 0.75 }); b.conga.hits([7, 11, 15], "..o...x.", { vel: 0.75 }); b.big.hits([8, 16], "o...o...", { vel: 0.8 });
    if (p % 2) b.flute.play(11, ". . Bb5, Cb6, ", { vel: 0.4 }); b.flute.play(19, ". C6, F6, -", { vel: 0.45 });
    // the mist opens: from the other side the peony, at half speed
    const far = { step: 1, vel: 0.62 }, slow = cut(PEONY, 0, 8).split(" ").flatMap((c) => [c, c]).join(" ");
    const petal = B1.replace(/ \| /g, " ");
    if (p === 1) { b.shami.play(20, petal, far); b.psaltery.play(20, oct(petal, 1), { step: 1, vel: 0.5 }); } else if (p === 2) b.flute.play(20, oct(petal, 1), { step: 1, vel: 0.68 }); else b.recorder.play(20, petal, far);
    if (p === 3) b.flute.play(20, ". . . . . . Eb6, G6, . . . . . . Bb5, D6, . . . . . . A5, C6, . . . . F6, D6, C6, -", { step: 1, vel: 0.5 });
    figure(b.psaltery, WING, 20, slow, p === 1 ? ["b . c .", ". . . ."] : ["b c d c", "e, d, c, d,"], { vel: 0.46 }); figure(b.shami, PLUCK, 20, slow, p === 1 ? ["a . . .", ". . . ."] : ["a . c .", "b . c, ."], { vel: 0.46 });
    b.tuba.play(20, "Bb1:4 Eb2:4 D2:4 G2:4 C2:4 F2:4 Bb1:4 F2:4", { step: 1, vel: 0.5 }); b.conga.hits([21, 23, 25, 27, 29, 31, 33], "..o...x.", { vel: 0.7 }); b.conga.hits(35, "x...x.x.", { vel: 0.7 });
    // two stamps, very far away; the clapper alone
    b.tuba.play(36, "Bb1 . Bb1 . | . . . . | Eb2 . Eb2 .", { vel: 0.6 }); b.big.hits([36, 38], "x...x...", { vel: 0.8 }); b.psaltery.play(37, "Bb4 C5 Eb5 F5 Bb5! . . .", { ...Q, vel: 0.55 }); b.psaltery.play(39, "Eb5 F5 G5 Bb5 C6! . . .", { ...Q, vel: 0.58 });
    if (p > 1) b.shami.play(36, "Bb3! . Bb3! . | . . . . | Eb4! . Eb4! .", { vel: 0.55 }); b.tuba.play(40, "Bb1:4", { step: 1, vel: 0.4 });
    rush(b.ki, 40, 0, 5.6, 10, 0.32, 0.72); b.psaltery.play(43, ". F5, . Bb4,", { vel: 0.5 });
  };

  /* ---------------- N4: butterflies ---------------- */
  const FLIT = ["b d c d e d c d", ". . . . . . . .", ". . c d e d c d", ". . . . . . . ."], FLIT2 = [". . . . . . . .", ". . . . e d c d", ". . . . . . . .", ". . . . d e d c"];
  const flowers = (S, p) => {
    const b = band(S, 104, 56, 1, { recorder: 0.8, flute: 0.62, psaltery: 0.42, harpsi: 0.42, xylo: 0.42, balafon: 0.85, shami: 0.58, tuba: 1.05, conga: 0.75, shime: 1, kane: 0.6, nagado: 1.2, ki: 1.3 });
    b.psaltery.play(0, "Bb4 D5 F5 D5 Bb5 F5 D6 Bb5 | F5 Bb5 D6 Bb5 F5 D5 C5 Eb5", { ...Q, vel: 0.62 }); b.harpsi.play(0, "Bb3+F4+D5 - . . | . . A3+Eb4+C5 -", { vel: 0.62 }); b.kane.hits(0, "X.......", { vel: 0.8 }); b.conga.hits(0, "x...o.x.|o.x.x.xx", { vel: 0.85 }); b.tuba.play(0, "Bb1 . . . | F2 . C2 .", { vel: 0.6 });
    const bed = (from, h, more) => {
      figure(b.harpsi, PLUCK, from, h, ["a . c d", "b . e c"], { vel: 0.58 }); if (more) figure(b.balafon, PLUCK, from, h, [". . d . . . c .", ". . d . . c . ."], { vel: 0.58 });
      figure(b.tuba, FOOT, from, h, ["a . . .", "a . b ."], { vel: 0.62 });
    };
    // the peony; whoever has a free moment flutters
    const lead = [b.recorder, b.flute, b.recorder, b.shami][p], as = (who, t) => (who === b.flute ? oct(t, 1) : t);
    lead.play(2, as(lead, B1), { vel: 0.72 }); (p === 2 ? b.flute : lead).play(10, as(p === 2 ? b.flute : lead, B2), { vel: 0.74 }); if (p === 3) b.recorder.play(2, `${B1} | ${B2}`, { vel: 0.5 });
    bed(2, PEONY); figure(b.psaltery, WING, 2, PEONY, FLIT2, { vel: 0.5 }); b.xylo.play(9, ". . F5 G5 A5 C6 F6 .", { ...Q, vel: 0.5 }); b.xylo.play(17, "F5 G5 Bb5 D6 . . . .", { ...Q, vel: 0.5 });
    beat(b.conga, 2, 18, "..x...x.|..x.....|..x...x.|..x.o.x.", { vel: 0.8 }); beat(b.shime, 2, 17, "....o...|o.......", { vel: 0.9 }); b.kane.hits([2, 6, 10, 14], "x.......", { vel: 0.8 });
    // something in the grass: the lion, an octave down and half asleep; they tickle him
    b.shami.play(18, oct(S1, -1), { ...Q, vel: 0.62 }); b.tuba.play(18, T1, { vel: 0.62 }); figure(b.harpsi, PLUCK, 20, cut(LION, 2, 4), "a+c . b+d .", { vel: 0.5 }); figure(b.harpsi, PLUCK, 24, cut(LION, 6, 8), "a+c . b+d .", { vel: 0.5 });
    figure(b.psaltery, WING, 21, "Bo", ". . b c d c d e", { vel: 0.6 }); figure(p % 2 ? b.psaltery : b.xylo, WING, 25, "Fo", ". . b c d c d e", { vel: 0.6 }); b.flute.play(18, F1, { vel: 0.5 });
    b.nagado.hits([18, 22], "x...x...|....x...", { vel: 0.8 }); b.nagado.hits(25, "o...o.xx", { vel: 0.85 }); b.conga.hits([20, 21, 24], "..o...x.", { vel: 0.8 }); b.shime.hits([20, 24], "o.o.o.oo", { vel: 0.8 });
    // snap! Nothing.
    b.nagado.hits(26, "X.......", { vel: 0.95 }); b.shami.play(26, "Bb3+F4! . . .", { vel: 0.8 }); b.tuba.play(26, "Bb1! . . .", { vel: 0.75 }); b.harpsi.play(26, "Bb3+F4+Bb4 . . .", { vel: 0.6 }); rush(b.ki, 26, 0.75, 3.05, 9, 0.25, 0.75);
    // they fly up, from one side to the other
    const chase = "Eb F Dm Gm Cm F B B", up = ["b c d c d e d c", "c d e d c d c b"];
    [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => { const c = chase.split(" ")[i], who = [b.psaltery, b.balafon][(i + p) % 2]; figure(who, who === b.balafon ? PLUCK : WING, 28 + i, c, up[i >> 1 & 1], { vel: i % 2 ? 0.6 : 0.64 }); });
    b.flute.play(28, p % 2 ? "G5 - Bb5 - | A5 - C6 - | F5 - A5 - | Bb5 - D6 - | G5 - C6 - | A5 - C6 - | D6 - - - | . . . ." : "Bb5 - - G5 | A5 - - F5 | A5 - - F5 | Bb5 - - G5 | C6 - - G5 | C6 - - A5 | D6 - - - | . . . .", { vel: 0.62 });
    figure(b.harpsi, PLUCK, 28, chase, [". c . .", ". . d ."], { vel: 0.54 }); figure(b.tuba, FOOT, 28, chase, ["a . . .", "a . . b"], { vel: 0.6 }); beat(b.conga, 28, 36, "x.....x.|..x.....", { vel: 0.8 }); beat(b.shime, 28, 36, "....o...", { vel: 0.8 }); b.kane.hits([28, 32], "x.......", { vel: 0.8 });
    // the peony again, and every hop is mocked an octave higher
    const pair = [[b.shami, b.recorder], [b.recorder, b.shami], [b.recorder, b.shami], [b.recorder, b.recorder]][p];
    pair[0].play(36, B1, { vel: 0.76 }); pair[1].play(44, B2, { vel: 0.78 }); if (p < 2) b.recorder.play(36 + 8 * p, [B1, B2][p], { vel: p ? 0.7 : 0.6 }); if (p > 1) b.flute.play(36, `${oct(B1, 1)} | ${oct(B2, 1)}`, { vel: 0.42 });
    bed(36, PEONY, true); figure(b.xylo, WING, 36, cut(PEONY, 0, 14), [". . . .", ". d c d"], { vel: 0.5 }); figure(b.psaltery, WING, 36, PEONY, FLIT2, { vel: 0.52 });
    beat(b.conga, 36, 52, "..x...x.|..x.o...|..x...x.|..x.x.o.", { vel: 0.85 }); beat(b.shime, 36, 52, "....o...|o...o.o.", { vel: 0.9 }); beat(b.kane, 36, 52, "x.......|....o...", { vel: 0.8 }); b.nagado.hits([36, 40, 44, 48], "x.....o.", { vel: 0.75 });
    // up and away
    figure(b.psaltery, WING, 52, "Eb F B F", ["b c d c d e d e", "c d e d c d b c"], { vel: 0.6, grow: [1, 0.8] }); figure(b.balafon, PLUCK, 52, "Eb F B F", ". . b . . . c .", { vel: 0.55 });
    b.tuba.play(52, "Eb2 - - . | F2 - - . | Bb1 - - . | F2 . C2 .", { vel: 0.6 }); lead.play(52, as(lead, lead === b.shami ? "G5 - Bb5 G5 | A5 - F5 A5 | Bb5 - F5 - | . . C5 Eb5" : "G5 - Bb5 G5 | A5 - C6 A5 | Bb5 - F5 - | . . C5 Eb5"), { vel: 0.62 }); beat(b.conga, 52, 56, "..x...x.|..x.o.x.|..x...x.|x.x.x.xx", { vel: 0.82 });
  };

  /* ---------------- N3: the lion appears ---------------- */
  // drums of the lion, eight bars: they stamp with him, the snare lights the rocket
  const STEP = { nagado: "X...X...|....X...|X.....x.|x...x...|X...X...|....X...|X..x..x.|X...x.xx", snare: "........|oxxxX...|........|......oo|........|xxxoX...|........|....xxxx", conga: "........|......x.|..x.....|..x...x." };
  const DANCE = [
    { ...STEP, shime: "x...o...|o...x...|x...o.oo|x...x.o.", kane: "x...o...|....x..." },
    { ...STEP, nagado: "X...X...|....X...|X..x..x.|x...x.x.|X...X...|....X...|X..x..x.|X.x.xxxx", shime: "x...x.oo|o...x...|x...x.oo|x.o.x.o.", kane: "X...o...|....X..." },
    { ...STEP, nagado: "X...X..x|....X...|X..x..x.|x..xx.x.|X...X..x|....X...|X..x..x.|X.xxxxxx", shime: "x.o.x.o.|o...x...|x.o.x.o.|x.oox.xx", kane: "X...o.o.|....X..." },
  ];
  const HOP = { conga: "..x...x.|..x.....|..x...x.|..x.x.o.", shime: "..o...o.|o...x...", kane: "x.......|....o..." };
  const PAW = ["a . . . c . . .", ". . . . . . d c", ". . c . . . d .", ". . c . . d c ."];                                   // balafon
  const lion = (S, p) => {
    const b = band(S, 122, 68, 0.735, { shami: 0.82, recorder: 0.9, flute: 0.75, psaltery: 0.4, harpsi: 0.42, xylo: 0.42, balafon: 0.9, tuba: 1.12, trumpet: 0.62, bones: 0.8, snare: 0.7, shime: 0.85, nagado: 1.25, big: 1.2, kane: 0.5, conga: 0.8, ki: 1.5 });
    const drums = (from, to, vel, set = DANCE[0]) => Object.entries(set).forEach(([who, text]) => beat(b[who], from, to, text, { vel }));
    // here he is
    b.shami.play(0, "Bb3+F4! . . . Bb3+F4! . . . | Bb3 C4 Eb4 F4 Bb4 C5 Eb5 F5 | Bb5! . F5 . Bb5 F5 C5 Bb4 | F4! . F4 F4 F4! . F4 F4", { ...Q, vel: 0.72 }); b.xylo.play(1, ". . . . Bb5 C6 Eb6 F6 | Bb6! . . . . . . .", { ...Q, vel: 0.6 });
    b.tuba.play(0, "Bb1! . Bb1! . | . . . . | Bb1! - - F2 | F2 . F2 .", { vel: 0.72 }); b.bones.play(0, "Bb2+F3! . Bb2+F3! . | . . . . | Bb2+F3! - - - | C3+F3 - . .", { vel: 0.62 }); b.big.hits(0, "X...X...|........|X.......", { vel: 0.9 }); b.nagado.hits(0, "X...X...|........|X..x..x.|x.x.xxxx", { vel: 0.9 }); b.kane.hits(0, "X...X...|........|X.ooX.oo|X.o.X.o.", { vel: 0.9 }); b.snare.hits(1, "ooooxxxx|X.......|..ooxxxx", { vel: 0.8 }); b.shime.hits(2, "x.oox.oo|x.xxxxxx", { vel: 0.8 });
    const roar = (from, last) => {
      figure(b.harpsi, PLUCK, from, LION, ["b+d . b .", ". . c+e .", ". c+e . .", ". c+e . b"], { vel: 0.6 }); hold(b.bones, from + 2, cut(LION, 2, 4), { vel: 0.5 }); hold(b.bones, from + 6, cut(LION, 6, 8), { vel: 0.52 }); hold(b.bones, from + 10, cut(LION, 10, 12), { vel: 0.54 }); hold(b.bones, from + 14, "Fo", { vel: 0.56 });
      b.tuba.play(from, `${T1} | ${T2}`, { vel: 0.72 }); [1, 9].forEach((i) => b.xylo.play(from + i, "Bb5 C6 Eb6 F6 Bb6! . . .", { ...Q, vel: 0.6 })); b.xylo.play(from + 5, "Eb6 C6 Bb5 G5 F5! . . .", { ...Q, vel: 0.58 }); b.xylo.play(from + 13, "G6 F6 Eb6 C6 Bb5! . . .", { ...Q, vel: 0.58 });
      drums(from, from + 15, last ? 0.9 : 0.82); b.big.hits([from, from + 4, from + 8, from + 12], "X...X...", { vel: 0.8 });
    };
    // the lion: the shamisen, the recorder a shadow behind it
    b.shami.play(4, `${S1} | ${S2}`, { ...Q, vel: 0.72 }); (p === 1 ? b.trumpet : b.recorder).play(4, A1, { vel: 0.66 }); b.recorder.play(12, A2, { vel: 0.7 }); b.flute.play(4, `${F1} | ${F2}`, { vel: 0.78 }); roar(4);
    // the pose
    b.big.hits(19, "X.......", { vel: 1 }); b.nagado.hits(19, "X.......", { vel: 1 }); b.kane.hits(19, "X.......", { vel: 0.9 }); b.harpsi.play(19, "Bb3+F4+Bb4! . . .", { vel: 0.7 }); b.bones.play(19, "Bb2+F3! - . .", { vel: 0.65 }); rush(b.ki, 20, 0, 5.75, 12, 0.3, 0.95); roll(b.shime, 22, 1, 1, 8, 0.1, 0.5);
    // the peony between his paws
    const soft = [b.recorder, b.flute, b.shami, b.recorder][p], as = (who, t) => (who === b.flute ? oct(t, 1) : t);
    soft.play(23, as(soft, `${B1} | ${B2}`), { vel: soft === b.flute ? 0.86 : 0.78 }); if (p === 2) b.recorder.play(23, `${B1} | ${B2}`, { vel: 0.55 }); if (p === 3) b.flute.play(31, oct(B2, 1), { vel: 0.5 });
    figure(b.harpsi, PLUCK, 23, PEONY, ["a c d c", "b . e c"], { vel: 0.6 }); figure(b.balafon, PLUCK, 23, PEONY, [". . d . . . c .", ". . d . . c d ."], { vel: 0.6 }); figure(b.psaltery, WING, 23, PEONY, FLIT2, { vel: 0.56 }); figure(b.xylo, WING, 23, cut(PEONY, 0, 14), [". . . .", ". d c d"], { vel: 0.52 });
    figure(b.tuba, FOOT, 23, PEONY, ["a . . .", "a . b ."], { vel: 0.66 }); drums(23, 39, 0.8, HOP); b.nagado.hits([23, 27, 31, 35], "x.....x.", { vel: 0.7 }); b.snare.hits([30, 38], "....ooox", { vel: 0.7 });
    // the bridge, seen from this side: he looks down
    (p % 2 ? b.trumpet : b.recorder).play(39, C2, { vel: p % 2 ? 0.7 : 0.85 }); figure(b.shami, PLUCK, 39, DARK2, ["a a, a, a, a a, b, a,", "a a, b, a, b b, a, b,"], { vel: 0.55, grow: [0.75, 1.15] }); figure(b.balafon, PLUCK, 39, DARK2, ". . b . . . . .", { vel: 0.52 });
    figure(b.tuba, FOOT, 39, DARK2, "a - - -", { vel: 0.66 }); hold(b.bones, 43, cut(DARK2, 4, 8), { vel: 0.46 }); figure(b.psaltery, WING, 39, DARK2, ["d . . .", ". . b ."], { vel: 0.5 }); beat(b.conga, 39, 47, "x.....x.|..x...o.", { vel: 0.85 }); beat(b.big, 39, 47, "X.......|....o...", { vel: 0.8 }); beat(b.shime, 43, 47, "o...o...|o.o.o.o.|o.ooo.oo|oooooooo", { vel: 0.8 });
    // he shakes himself: two bars of fourths climbing
    b.shami.play(47, "F4 C5 G4 C5 Bb4 F5 C5 F5 | Eb5 Bb5 F5 Bb5 F5 Bb5 C5 F5", { ...Q, vel: 0.72, cres: [0.75, 1.15] }); b.harpsi.play(47, "F3+C4+F4 - - . | F3+C4+F4 . F3+C4+G4 .", { vel: 0.62 }); b.tuba.play(47, "F2 - - C2 | F2 . F2 .", { vel: 0.72 }); roll(b.snare, 47, 1, 3, 20, 0.12, 0.62); b.nagado.hits(47, "x...x...|x.x.xxXX", { vel: 0.85 });
    // the lion with all his friends
    b.shami.play(49, `${S1} | ${S2}`, { ...Q, vel: 0.76 }); (p === 2 ? b.recorder : b.trumpet).play(49, `${A1} | ${A2}`, { vel: 0.74 }); if (p !== 2) b.recorder.play(57, A2, { vel: 0.66 }); b.flute.play(49, p % 2 ? `${oct(P1, 1)} | ${F2}` : `${F1} | ${F2}`, { vel: p % 2 ? 0.52 : 0.8 }); roar(49, true);
    figure(b.balafon, PLUCK, 49, cut(LION, 0, 15), PAW, { vel: 0.56 }); figure(b.psaltery, WING, 52, "Bo", ". . b c d c d e", { vel: 0.6 }); figure(b.psaltery, WING, 56, "Fo", ". . b c d c d e", { vel: 0.6 }); figure(b.psaltery, WING, 60, "Eg", ". . b c d c d e", { vel: 0.6 });
    // a short pose, a leap
    b.big.hits(64, "X.......", { vel: 1 }); b.nagado.hits(64, "X.......", { vel: 1 }); b.harpsi.play(64, "Bb3+F4+Bb4! . . .", { vel: 0.7 }); b.bones.play(64, "Bb2+F3! - . .", { vel: 0.65 }); rush(b.ki, 65, 0, 3.8, 10, 0.3, 0.9);
    b.shami.play(67, "F4 G4 Bb4 C5 F5! . F5 .", { ...Q, vel: 0.74 }); b.tuba.play(67, ". . F2! .", { vel: 0.7 }); b.xylo.play(67, "F5 G5 Bb5 C6 F6! . . .", { ...Q, vel: 0.6 }); b.snare.hits(67, "ooxxX.X.", { vel: 0.8 }); b.nagado.hits(67, "....X.X.", { vel: 0.9 });
  };

  /* ---------------- N2: father and cub ---------------- */
  const FATHER = ["Bb3! . Bb3 Bb3 Bb3! . F3 Bb3 | Bb3 C4 Eb4 F4 Bb4! . . .", "Eb4! . Eb4 Eb4 F4 Eb4 C4 Eb4 | F4! . C4 C4 F4! . . .", "G3! . G3 G3 Bb3 G3 Bb3 C4 | Eb4 C4 Bb3 G3 F3! . . .", "C4! . C4 C4 Eb4 C4 Eb4 F4 | F4! . F3 . F3! . . ."];
  const CUB = ["Bb4! . Bb4 Bb4 Bb4! . F4 Bb4 | C5 Eb5 F5 G5 Bb5! . . .", ". . F5 . D5 . F5 . | G5! . G5 . F5 . D5 .", "G4! . G4 G4 Bb4 G4 Bb4 C5 | Eb5 F5 G5 F5 Bb5! . . .", "C5 Eb5 F5 Eb5 C5 Eb5 F5 G5 | F5! . F5 . F5 F5 F5 F5"];
  const TALK = "Bo Bo Bo Bo Cm Fo B Eb Eg Bo Eg Eb Cm Fo Cm Fo";
  const CLIMB = "Bb3 C4 Eb4 F4 G4! . G4, G4 | C4 Eb4 F4 G4 Bb4! . Bb4, Bb4 | Eb4 F4 G4 Bb4 C5! . C5, C5 | F4 G4 Bb4 C5 Eb5! . Eb5, Eb5 | G4 Bb4 C5 Eb5 F5! . F5, F5 | Bb4 C5 Eb5 F5 G5! . G5, G5 | C5 Eb5 F5 G5 Bb5! . Bb5, Bb5 | F5! F5 F5 F5 F5! F5 F5 F5";
  const WAY = "Cm Bo Cm Fo Fo Eg Bo Fo";
  const cubs = (S, p) => {
    const b = band(S, 142, 80, 0.68, { shami: 0.85, cub: 0.85, recorder: 0.86, flute: 0.75, psaltery: 0.5, harpsi: 0.46, xylo: 0.42, balafon: 0.9, tuba: 1.2, trumpet: 0.76, second: 0.46, bones: 0.95, snare: 0.72, shime: 0.85, nagado: 1.2, big: 1.3, kane: 0.48, conga: 0.9, ki: 1.4 });
    const drums = (from, to, vel, set = DANCE[1]) => Object.entries(set).forEach(([who, text]) => beat(b[who], from, to, text, { vel }));
    // he shows it, it shows him: two bars each
    for (let i = 0; i < 4; i++) {
      const f = i * 4, c = f + 2, call = i % 2 ? "X..x..x.|X...X.x." : "X...X...|x.x.X...";
      b.shami.play(f, FATHER[i], { ...Q, vel: 0.78 }); b.cub.play(c, CUB[(p === 2 && i === 0) ? 2 : i], { ...Q, vel: 0.78 }); (p % 2 ? b.xylo : b.psaltery).play(c + 1, oct(CUB[(p === 2 && i === 0) ? 2 : i].split(" | ")[1], 1), { ...Q, vel: 0.56 });
      b.nagado.hits(f, call, { vel: 0.92 }); b.big.hits(f, "X...X...", { vel: 0.85 }); b.shime.hits(c, "x.o.x.oo|x.o.x.x.", { vel: 0.85 }); b.shime.hits(f, "o...o...|o.o.x.o.", { vel: 0.8 }); b.conga.hits(c, "..x...x.|..x.X...", { vel: 0.85 }); b.snare.hits(c, "........|....ooxx", { vel: 0.8 });
      figure(b.harpsi, PLUCK, f, cut(TALK, f, f + 2), ["a+b . a .", ". b+c . ."], { vel: 0.58 }); figure(b.harpsi, PLUCK, c, cut(TALK, c, c + 2), [". c+d . .", ". c . d"], { vel: 0.58 });
    }
    beat(b.kane, 0, 16, "X...o.o.", { vel: 0.8 }); figure(b.tuba, FOOT, 0, TALK, ["a . a .", ". . a -", "a - - -", "a - b -"], { vel: 0.74 }); hold(b.bones, 14, "Cm Fo", { vel: 0.55 }); if (p > 1) b.recorder.play(2, ". . . . | F5 - Bb5 - | . . . . | . . . . | F5 - D5 - | G5 - F5 - | . . . . | . . . . | . . . . | G5 - Bb5 - | . . . . | . . . . | G5 - - - | F5 - - -", { vel: 0.6 });
    // the lion, each of them two bars of it, both on the last line
    const lionTune = (from, vel, full) => {
      const s = `${S1} | ${S2}`.split(" | ");
      s.forEach((bar, i) => { const both = full || i > 11; if (both || i % 4 < 2) b.shami.play(from + i, both && !full ? oct(bar, -1) : bar, { ...Q, vel }); if (both || i % 4 > 1) { if (!full) b.cub.play(from + i, bar, { ...Q, vel }); } }); if (full) b.cub.play(from, `${H1} | ${H2}`, { vel });
      b.tuba.play(from, `${T1} | ${T2}`, { vel: 0.76 }); figure(b.harpsi, PLUCK, from, LION, full ? ["a+c . a+c .", ". . c+e .", "b c+e . c", "b c+e . c"] : ["b+d . b .", ". . c+e .", ". c+e . b", ". c+e . b"], { vel: 0.62 });
      [[1, "Bb5 C6 Eb6 F6 Bb6! . . ."], [5, "Eb6 C6 Bb5 G5 F5! . . ."], [9, "Bb5 C6 Eb6 F6 Bb6! . . ."], [13, "G6 F6 Eb6 C6 Bb5! . . ."]].forEach(([i, t]) => b.xylo.play(from + i, t, { ...Q, vel: 0.62 }));
      figure(b.balafon, PLUCK, from, cut(LION, 0, 15), PAW, { vel: 0.6 }); drums(from, from + 15, full ? 0.95 : 0.88); b.big.hits([0, 4, 8, 12].map((i) => from + i), "X...X...", { vel: 0.85 });
      [[2, 4], [6, 8], [10, 12], [14, 15]].forEach(([x, y]) => hold(b.bones, from + x, cut(LION, x, y), { vel: 0.56 }));
    };
    lionTune(16, 0.8); (p === 1 ? b.trumpet : b.recorder).play(16, `${A1} | ${A2}`, { vel: p === 1 ? 0.68 : 0.76 }); b.flute.play(16, p === 3 ? oct(`${P1} | ${P2}`, 1) : `${F1} | ${F2}`, { vel: p === 3 ? 0.52 : 0.8 });
    b.big.hits(31, "X...X...", { vel: 0.95 }); b.nagado.hits(31, "X...X.xx", { vel: 0.95 }); b.snare.hits(31, "....xxxx", { vel: 0.8 }); b.harpsi.play(31, "Bb3+F4+Bb4 . . .", { vel: 0.64 });
    // over the edge: curls of four, tumbling down through the dark scale from right to left
    const HIGH = "Bb5! Gb5 F5 Eb5 Gb5 F5 Eb5 Cb5 | F5! Eb5 Cb5 Bb4 Eb5 Cb5 Bb4 Gb4", LOW = "Cb5! Bb4 Gb4 F4 Bb4 Gb4 F4 Eb4 | Gb4! F4 Eb4 Cb4 F4 Eb4 Cb4 Bb3", o = { ...Q, vel: 0.74 };
    b.cub.play(32, HIGH, o); b.xylo.play(32, oct(HIGH, 1), { ...Q, vel: 0.5 }); b.shami.play(34, `${LOW.split(" | ")[0]} | ${LOW.split(" | ")[1]}`, o); b.harpsi.play(34, `${LOW} | Eb4! Cb4 Bb3 Gb3 F3 Eb3 Cb3 Bb2`, { ...Q, vel: 0.62 }); b.tuba.play(32, "Bb2 - - - | Gb2 - - - | Eb2 - - - | Cb2 - - - | . . . . | Bb1! - - -", { vel: 0.74 }); b.bones.play(32, "Bb2+Gb3 - - - | Bb2+Gb3 - - - | Cb3+Gb3 - - - | Cb3+Gb3 - - .", { vel: 0.52, cres: [1, 0.7] });
    beat(b.nagado, 32, 36, "X..x..x.", { vel: 0.85 }); b.snare.hits(32, "xoxoxoxo|xoxoxoxo|oooooooo|oooooooo", { vel: 0.75, cres: [1, 0.5] }); b.big.hits(37, "X.......", { vel: 1 });
    // silence. Is it alive?
    b.psaltery.play(38, ". . F5 . | . . . Bb4,", { vel: 0.6 }); rush(b.ki, 38, 0.5, 3.3, 10, 0.2, 0.7);
    // the ravine: the song of the bridge, alone
    const cry = [b.recorder, b.flute, b.trumpet, b.recorder][p]; cry.play(40, p === 1 ? oct(C1, 1).replace("Bb5 - - - | - - - .", "Bb5 - - - | - - . .") : C1, { vel: p === 2 ? 0.62 : 0.86 });
    figure(b.shami, PLUCK, 40, DARK1, ["a, . a, a, . . a, .", "a, . a, a, b, . a, ."], { vel: 0.62 }); figure(b.tuba, FOOT, 40, DARK1, "a - - -", { vel: 0.62 }); figure(b.psaltery, WING, 40, DARK1, [". . d .", ". c . b,"], { vel: 0.52 }); figure(b.harpsi, PLUCK, 40, DARK1, ["a . b .", "c . b ."], { vel: 0.5 }); b.conga.hits([41, 43, 45, 47], "..x...x.", { vel: 0.8 }); beat(b.big, 40, 48, "x...o...|........", { vel: 0.7 }); beat(b.shime, 44, 48, "o...o...|o.o.o.o.", { vel: 0.7 });
    // it climbs: rocket after rocket, each from one stone higher
    b.cub.play(48, CLIMB, { ...Q, vel: 0.78, cres: [0.82, 1.1] }); b.xylo.play(52, cut(oct(CLIMB, 1), 4, 7).replace(/, /g, " "), { ...Q, vel: 0.52 }); b.tuba.play(48, "C2 - - - | D2 - - - | Eb2 - - - | F2 - - - | F2 - F2 - | G2 - G2 - | Bb2 - Bb2 - | F2 F2 F2 F2", { vel: 0.74 });
    b.recorder.play(48, ". . Eb5 - | . . F5 - | . . G5 - | . . G5 - | . . C6 - | . . Bb5 - | . . F5 - | A5 - C6 -", { vel: 0.68 }); b.trumpet.play(52, ". . F5 - | . . G5 - | . . Bb5! - | F5 - F5 F5", { vel: 0.66 }); figure(b.harpsi, PLUCK, 48, WAY, [". . b+d ."], { vel: 0.62 }); figure(b.balafon, PLUCK, 48, WAY, ["a . b . c . b ."], { vel: 0.56, grow: [0.8, 1.15] }); hold(b.bones, 52, cut(WAY, 4, 8), { vel: 0.55 });
    beat(b.nagado, 48, 55, "x...X...|x...X.x.", { vel: 0.85 }); beat(b.shime, 48, 55, "o...x...|o.o.x.oo", { vel: 0.85 }); beat(b.big, 48, 55, "....X...", { vel: 0.75 }); beat(b.kane, 52, 56, "X...o.o.", { vel: 0.8 }); b.nagado.hits(55, "X.X.XXXX", { vel: 0.9 }); roll(b.snare, 54, 1, 3, 20, 0.12, 0.7);
    // together
    lionTune(56, 0.84, true); b.trumpet.play(56, `${A1} | ${A2}`, { vel: 0.8 }); b.second.play(56, `${H1} | ${H2}`, { vel: 0.72 }); b.recorder.play(56, p % 2 ? `${P1} | ${P2}` : `${A1} | ${A2}`, { vel: 0.64 }); b.flute.play(56, p % 2 ? `${F1} | ${F2}` : oct(`${P1} | ${P2}`, 1), { vel: p % 2 ? 0.82 : 0.58 });
    // faster than one can look: a bar each, then a beat each
    b.big.hits(71, "X.......", { vel: 1 }); b.nagado.hits(71, "X.....xx", { vel: 1 }); b.harpsi.play(71, "Bb3+F4+Bb4 . . .", { vel: 0.66 });
    b.shami.play(72, "Bb3! Bb3 C4 Eb4 F4 Eb4 F4 C4 | . . . . . . . . | Eb4! Eb4 F4 G4 Bb4 G4 F4 Eb4 | . . . . . . . . | C4! Eb4 F4 G4 . . . . | F4! G4 Bb4 C5 . . . . | F4! F4 F4 F4 F4! F4 F4 F4", { ...Q, vel: 0.8 });
    b.cub.play(72, ". . . . . . . . | Bb4! Bb4 C5 Eb5 F5 Eb5 F5 C5 | . . . . . . . . | Eb5! Eb5 F5 G5 Bb5 G5 F5 Eb5 | . . . . C5! Eb5 F5 G5 | . . . . F5! G5 Bb5 G5 | F5! F5 F5 F5 F5! F5 F5 F5", { ...Q, vel: 0.8 });
    const end = "Bo Bo Eb Eb Cm Fo Fo"; figure(b.tuba, FOOT, 72, end, ["a . . a", "a . a ."], { vel: 0.74 }); figure(b.harpsi, PLUCK, 72, end, [". c+d . c"], { vel: 0.6 }); beat(b.nagado, 72, 78, "X..x..x.|X.x.X.x.", { vel: 0.9 }); beat(b.shime, 72, 79, "x.o.x.oo", { vel: 0.85 }); beat(b.kane, 72, 79, "X...o.o.", { vel: 0.8 }); roll(b.snare, 77, 0, 4, 28, 0.12, 0.7); b.nagado.hits(78, "X.X.xxXX", { vel: 0.85 }); hold(b.bones, 76, "Cm Fo", { vel: 0.54 });
    // one breath
    b.ki.hits(79, "X.....X.", { vel: 0.85 }); b.tuba.play(79, "F2! . . .", { vel: 0.74 }); b.shami.play(79, "F3+F4! . . .", { vel: 0.82 }); b.big.hits(79, "X.......", { vel: 0.95 });
  };

  /* ---------------- N1: the whirling of the mane ---------------- */
  const mane = (S, p) => {
    const b = band(S, 164, 96, 0.74, { shami: 0.8, cub: 0.8, recorder: 0.92, flute: 0.8, psaltery: 0.44, harpsi: 0.42, xylo: 0.44, balafon: 0.85, tuba: 1.3, trumpet: 0.93, second: 0.62, bones: 0.95, snare: 0.8, shime: 0.85, nagado: 1.25, big: 1.6, kane: 0.48, conga: 0.9, ki: 1.6 });
    const drums = (from, to, vel, set = DANCE[2]) => Object.entries(set).forEach(([who, text]) => beat(b[who], from, to, text, { vel }));
    // eight seats in a ring: in front from left to right the shamisen, dry and near; behind, back from right to left, the harpsichord, softer and in the echo
    const ring = [-0.9, -0.4, 0.4, 0.9].map((pan) => S.part("shamisen", { vol: 0.8, pan, echo: 0.12 })).concat([0.9, 0.4, -0.4, -0.9].map((pan) => S.part("harpsi", { vol: 0.55, pan, echo: 0.5 })));
    const ROUND = "a b c d e d c b", ROUND2 = "a c b d c e d c", slam = (bar) => { b.big.hits(bar, "X.......", { vel: 0.9 }); b.nagado.hits(bar, "X.......", { vel: 0.85 }); b.kane.hits(bar, "X.......", { vel: 0.9 }); b.harpsi.play(bar, "Bb3+F4+Bb4! . . .", { vel: 0.7 }); b.bones.play(bar, "Bb2+F3! - . .", { vel: 0.75 }); };
    // the first turn
    whirl(ring, 0, "Bo Bo Eb Eb Cm Cm Fo Fo", 8, ROUND, 0.68, [0.95, 1.1]); b.trumpet.play(0, "Bb4! . Bb4! . | . . . . | Eb5! . Eb5! . | . . . . | G5! . G5! . | . . . . | F5! - - - | - - . .", { vel: 0.78 }); b.second.play(0, "F4! . F4! . | . . . . | Bb4! . Bb4! . | . . . . | Eb5! . Eb5! . | . . . . | C5! - - - | - - . .", { vel: 0.72 }); b.bones.play(0, "Bb2+F3! . Bb2+F3! . | . . . . | Bb2+G3! . Bb2+G3! . | . . . . | C3+G3! . C3+G3! . | . . . . | C3+F3! - - - | - - . .", { vel: 0.7 });
    b.tuba.play(0, "Bb1! . Bb1! . | . . F2 - | Eb2! . Eb2! . | . . Bb1 - | C2! . C2! . | . . G2 - | F2! - - - | F2 . F2 .", { vel: 0.8 }); drums(0, 8, 0.9, { nagado: "X...X...|..x...x.|X...X...|..x.x.xx", kane: "X.o.X.o.", shime: "x...x.oo|x.o.x.oo", snare: "X...X...|........|X...X...|....oxxx" }); b.big.hits([0, 2, 4, 6], "X...X...", { vel: 0.9 });
    if (p % 2) b.flute.play(1, ". Bb5/C6 F6/C6 Bb5 | . . . . | . Bb5/Eb6 G6/Eb6 Bb5 | . . . . | . C6/Eb6 G6/Eb6 C6", { vel: 0.62 });
    const dance = (from, harmony, turn, vel) => {
      b.tuba.play(from, `${T1} | ${T2}`, { vel: 0.84 }); [[1, "Bb5 C6 Eb6 F6 Bb6! . . ."], [5, "Eb6 C6 Bb5 G5 F5! . . ."], [9, "Bb5 C6 Eb6 F6 Bb6! . . ."], [13, "G6 F6 Eb6 C6 Bb5! . . ."]].forEach(([i, t]) => b.xylo.play(from + i, t, { ...Q, vel: 0.64 }));
      drums(from, from + 15, vel); b.big.hits([0, 4, 8, 12].map((i) => from + i), "X...X...", { vel: 0.86 }); [[2, 4], [6, 8], [10, 12], [14, 15]].forEach(([x, y]) => hold(b.bones, from + x, cut(harmony, x, y), { vel: 0.66 })); [0, 4, 8, 12].forEach((i) => b.bones.play(from + i, `${CHORDS[cut(harmony, i, i + 1)][BONE]}! . ${CHORDS[cut(harmony, i, i + 1)][BONE]}! .`, { vel: 0.66 }));
      if (turn) whirl(ring, from, cut(harmony, 0, 15), turn, ROUND, turn > 4 ? 0.54 : 0.58); else figure(b.harpsi, PLUCK, from, cut(harmony, 0, 15), ["b+d . b .", ". . c+e .", "b c+e . c", "b c+e . c"], { vel: 0.64 });
      if (!turn) figure(b.balafon, PLUCK, from, cut(harmony, 0, 15), PAW, { vel: 0.64 });
    };
    // the lion: trumpet and shamisen
    dance(8, LION, 0, 0.92); b.shami.play(8, `${S1} | ${S2}`, { ...Q, vel: 0.84 }); (p === 1 ? b.recorder : b.trumpet).play(8, A1, { vel: p === 1 ? 0.9 : 0.78 }); b.trumpet.play(16, A2, { vel: 0.8 }); b.second.play(16, H2, { vel: 0.7 }); if (p !== 1) b.recorder.play(8, A1, { vel: 0.6 }); b.flute.play(8, `${F1} | ${F2}`, { vel: 0.84 });
    slam(23); rush(b.ki, 24, 0, 5.75, 11, 0.3, 0.95); roll(b.shime, 26, 1, 1, 8, 0.1, 0.55);
    // the peony, light as a feather
    const airy = [b.recorder, b.cub, b.flute, b.shami][p], as = (who, t) => (who === b.flute ? oct(t, 1) : t); airy.play(27, as(airy, `${B1} | ${B2}`), { vel: 0.88 }); if (p) b.recorder.play(p === 3 ? 27 : 35, p === 3 ? `${B1} | ${B2}` : B2, { vel: 0.7 }); if (p < 2) b.flute.play(35, oct(B2, 1), { vel: 0.56 });
    figure(b.harpsi, PLUCK, 27, PEONY, ["a c d c", "b c e c"], { vel: 0.66 }); figure(b.balafon, PLUCK, 27, PEONY, [". . d . . . c .", ". . d . . c d ."], { vel: 0.66 }); figure(b.psaltery, WING, 27, PEONY, FLIT, { vel: 0.62 }); figure(b.xylo, WING, 27, cut(PEONY, 0, 14), [". . . .", ". d c d"], { vel: 0.58 });
    figure(b.tuba, FOOT, 27, PEONY, ["a . . .", "a . b ."], { vel: 0.74 }); drums(27, 43, 0.88, HOP); b.nagado.hits([27, 29, 31, 33, 35, 37, 39, 41], "x.....x.", { vel: 0.75 }); b.snare.hits([30, 34, 38], "....ooox", { vel: 0.8 }); b.snare.hits(42, "ooooxxxx", { vel: 0.8 });
    // the bridge under his feet, the abyss turning round him
    whirl(ring, 43, DARK2, 4, "a b c b d c b c", 0.62, [0.85, 1.15]); (p % 2 ? b.recorder : b.trumpet).play(43, C2, { vel: p % 2 ? 0.95 : 0.78 }); figure(b.tuba, FOOT, 43, DARK2, ["a - - a", "a - b -"], { vel: 0.8 }); hold(b.bones, 43, DARK2, { vel: 0.6 }); b.flute.play(45, ". . . . | . . . . | Bb5 - - - | Eb6 - - - | Gb6 - F6 - | F6 - . .", { vel: 0.5 }); 
    beat(b.big, 43, 51, "X.......|X.....x.", { vel: 0.85 }); beat(b.nagado, 43, 50, "x..x..x.|x..x..xx", { vel: 0.85 }); beat(b.shime, 43, 50, "x...x.oo", { vel: 0.85 }); beat(b.conga, 43, 50, "x.....x.|..x...o.", { vel: 0.85 }); b.nagado.hits(50, "X.x.xxXX", { vel: 0.95 }); roll(b.snare, 49, 0, 4, 26, 0.1, 0.7);
    // the great pose
    slam(51); b.tuba.play(51, "Bb1! - . .", { vel: 0.85 }); rush(b.ki, 51, 1, 6.75, 13, 0.25, 1); b.conga.hits(52, "....X...", { vel: 0.8 }); roll(b.shime, 54, 0.5, 1.5, 11, 0.08, 0.6);
    // the lion with the mane flying
    dance(55, BRIGHT, 8, 0.84); b.trumpet.play(55, `${A1} | ${A2}`, { vel: 0.86 }); b.second.play(55, `${H1} | ${H2}`, { vel: 0.78 }); if (p % 2) b.recorder.play(55, `${A1} | ${A2}`, { vel: 0.7 }); b.flute.play(55, `${F1} | ${F2}`, { vel: 0.86 });
    b.nagado.hits(70, "X...X.xx", { vel: 1 }); b.snare.hits(70, "X...xxxx", { vel: 0.85 }); b.shami.play(70, ". . . . F4 G4 Bb4 C5", { ...Q, vel: 0.8 }); b.shime.hits(70, "x...xxxx", { vel: 0.9 });
    // lion and peony at once
    dance(71, BRIGHT, 4, 1); b.trumpet.play(71, `${A1} | ${A2}`, { vel: 0.9 }); b.bones.play(79, ". . . . | . . Bb3! - ", { vel: 0.7 }); b.second.play(71, `${H1} | ${H2}`, { vel: 0.8 });
    b.flute.play(71, oct(`${P1} | ${P2}`, 1), { vel: 0.84 }); b.recorder.play(71, `${P1} | ${P2}`, { vel: 0.84 }); b.psaltery.play(71, oct(`${P1} | ${P2}`, 1), { vel: 0.66 });
    // round and round and round, a turn in two beats, and one last rocket
    slam(86); whirl(ring, 87, "B Eb Cm F B Eb", 2, [ROUND, ROUND2], 0.7, [0.9, 1.15]); b.tuba.play(86, "Bb1! . . . | Bb1 - - F2 | Eb2 - - Bb1 | C2 - - G2 | F2 - - C2 | Bb1 - - F2 | Eb2 - - - | F2! . F2! . | . . F2! . | . . . .", { vel: 0.82 }); hold(b.bones, 87, "B Eb Cm F B Eb", { vel: 0.64 });
    (p > 1 ? b.trumpet : b.recorder).play(87, "F5 - - D5 | G5 - - Eb5 | G5 - - Eb5 | A5 - - F5 | Bb5 - - F5 | G5 - Bb5 - ", { vel: p > 1 ? 0.7 : 0.9 }); b.flute.play(87, "D6 - Bb5 - | Eb6 - Bb5 - | Eb6 - C6 - | F6 - C6 - | F6 - D6 - | Eb6 - G6 -", { vel: 0.62 });
    drums(87, 93, 0.95, { nagado: "X..x..x.|X..x..xx", kane: "X...o.o.", shime: "x.o.x.oo", big: "X......." }); roll(b.snare, 91, 0, 4, 26, 0.1, 0.75);
    b.trumpet.play(93, "F5! . F5! . | F4/G4 Bb4/C5 F5! .", { vel: 0.86 }); b.second.play(93, "C5! . C5! . | . . C5! .", { vel: 0.78 }); b.bones.play(93, "C3+F3! . C3+F3! . | . . C3+F3! .", { vel: 0.72 }); b.shami.play(93, "F4! F4 F4 F4 F4! F4 F4 F4 | F4 G4 Bb4 C5 F5! . . .", { ...Q, vel: 0.84 }); b.xylo.play(94, "F5 G5 Bb5 C6 F6! . . .", { ...Q, vel: 0.64 });
    b.big.hits(93, "X...X...|....X...", { vel: 0.9 }); b.nagado.hits(93, "X...X...|x.xxX...", { vel: 0.9 }); b.snare.hits(93, "X...X...|oxxxX...", { vel: 0.85 }); b.ki.hits(95, "X...x.xx", { vel: 0.85 });
  };

  defineSong("shishi", {
    title: "獅子 · The Stone Bridge",
    space: { size: 2, bright: 0.65 },
    write(S, level, pass) { [mist, flowers, lion, cubs, mane][level](S, pass); },
  });
})();
