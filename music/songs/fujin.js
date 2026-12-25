/* 風神, the Wind God. Air, freedom, speed: a breeze over the summit that grows into a typhoon.
   Idea: the gust, three quick notes that blow into a long one (triplet on the fourth beat, then the downbeat). The theme is a
   kite on that wind: gust by gust it climbs A - E, D - A, up to the high B; there the gusts turn round and carry it down again.
   Around it the air goes in circles: a figure rises in the harp on the right and falls in the koto on the left, later in the
   strings. On the fourth beat the circles change from fours to threes, together with the theme and the drums.
   A dorian, all white keys but F#: C and D major shine through, and no chord has a leading note, so nothing pulls down.
   Harmony of the theme: Am C G D | Em C D-Em Am, at its height Em C Bm-Em Am.   Second tune: C D Bm Em | C D G Em.
     N5  breeze: harp, a far flute        N4  the kite rises: circles in triplets, warm strings, first drums
     N3  wind in the pines: the circles run in fours, horns call        N2  gale: gusts of seven eighths break into the metre
     N1  typhoon: shinobue and violins high above, horns in answer, rolling drums, and in the middle the eye of the storm */
"use strict";
(() => {
  /* ---------- The tunes; one word is a beat, a/b/c a triplet ---------- */
  const oct = (text, n) => text.replace(/([A-G][#b]?)(\d)/g, (_, k, o) => k + (Number(o) + n));
  const CLIMB = "A4! - - A4/B4/D5 | E5! - D5 B4 | D5! - - D5/E5/G5 | A5! - - -";
  const SWEEP = "B5! - - A5/G5/E5 | G5! - - E5/D5/B4 | D5! - E5/D5/B4 G4 | A4! - - -";
  const SUMMIT = "B5! - - A5/G5/E5 | G5! - - A5/B5/D6 | D6! - B5/A5/B5 G5 | A5! - - -";              // the last time the kite stays up
  // the second tune sways in wide triplets over two beats; one word is two beats
  const SWAY1 = "E5! D5/E5/G5 | F#5!:1.5 D5:.5 | D5! B4/D5/E5 | B4 -", SWAY2 = "E5! D5/E5/G5 | A5!:1.5 F#5:.5 | G5! F#5/E5/D5 | E5 -";
  // the horns throw the gust back on the second beat, while the theme holds its breath
  const ANSWER1 = ". A3/B3/D4 E4! - | G4 - E4 - | . G3/A3/B3 D4! - | F#4 - - -", ANSWER2 = ". E4/D4/B3 E4! - | . C4/D4/E4 G4! - | F#4 - G4 - | E4 - - -";
  const UNDER1 = "G4 - - E4 | A4 - - - | F#4 - - A4 | G4 - - -", UNDER2 = "G4 - - E4 | F#4 - - A4 | B4 - D5 - | B4 - - -";
  // a voice above the theme, moving down where the theme climbs
  const ABOVE1 = "E6 - D6 B5 | C6 - B5 G5 | B5 - D6 B5 | F#5 - A5 D6", ABOVE2 = "E6 - - D6 | C6 - - B5 | A5 - B5 G5 | E5 - - -";
  const breathe = (text) => text.replace(/([AD]4|D5)! - -/g, "$1~! - -");                             // the flute slides into the long notes

  /* ---------- The air: seven notes of every chord, a (low) to g (high), for each group of players ---------- */
  const AIR = {
    harp: { Am: "A2 E3 A3 C4 E4 G4 A4", C: "C3 G3 C4 E4 G4 A4 D5", G: "G2 D3 G3 B3 D4 G4 A4", D: "D3 A3 D4 F#4 A4 D5 E5", Em: "E3 B3 E4 G4 A4 B4 E5", Bm: "B2 F#3 B3 D4 F#4 A4 B4" },
    koto: { Am: "A3 E4 G4 A4 C5 E5 A5", C: "G3 E4 G4 A4 C5 E5 G5", G: "G3 D4 G4 A4 B4 D5 G5", D: "A3 D4 F#4 A4 B4 D5 F#5", Em: "B3 E4 G4 A4 B4 E5 G5", Bm: "B3 D4 F#4 A4 B4 D5 F#5" },
    spic: { Am: "A3 C4 E4 G4 A4 C5 E5", C: "G3 C4 E4 G4 A4 C5 E5", G: "G3 B3 D4 G4 A4 B4 D5", D: "A3 D4 F#4 A4 B4 D5 F#5", Em: "G3 B3 E4 G4 A4 B4 E5", Bm: "B3 D4 F#4 A4 B4 D5 F#5" },
    low: { Am: "A2 E3 A3 C4 D4", C: "C2 G2 C3 D3 E3", G: "G2 D3 G3 A3 B3", D: "D2 A2 D3 E3 F#3", Em: "E2 B2 E3 G3 B3", Bm: "B1 F#2 B2 D3 D3" },
  };
  const PAD = { Am: "A3+C4+E4", C: "G3+C4+E4", G: "G3+B3+D4", D: "F#3+A3+D4", Em: "G3+B3+E4", Bm: "F#3+B3+D4" };
  const HAZE = { Am: "A4+E5", C: "G4+E5", G: "G4+D5", D: "A4+D5", Em: "G4+E5", Bm: "F#4+D5" };         // open sounds for the tremolo, the wind itself
  const FLOOR = { Am: "A2+E3", C: "C3+G3", G: "G2+D3", D: "D3+A3", Em: "E2+B2", Bm: "B2+F#3" };
  // the contrabass steps into every new bar
  const BASS1 = "A1:2.5 E1:.5 A1 | C2:2.5 G1:.5 C2 | G1:2.5 D2:.5 B1 | D2:2.5 A1:.5 D2", BASS2 = "E2:2.5 B1:.5 E2 | C2:2.5 G1:.5 C2 | D2:2 E2:1.5 G1:.5 | A1:2.5 E1:.5 A1";
  const BASS2END = BASS2.replace("A1:2.5 E1:.5 A1", "A1:2 E1:1.5 G1:.5"), BASS2HIGH = BASS2END.replace("D2:2 E2:1.5", "B1:2 E2:1.5"), BASS_SWAY = "C2:3 G1 | D2:3 A1 | B1:3 D2 | E2:3 G1 | C2:3 C2 | D2:3 D2 | G1:3 B1 | E2:2 E1:2";
  const A1 = "Am C G D", A2 = "Em C D/Em Am", A2END = "Em C D/Em Am/Em", A2HIGH = "Em C Bm/Em Am/Em", B1 = "C D Bm Em", B2 = "C D G Em";
  /* Plays shapes such as "a/b/c d/e/f g -" over a line of chords; every bar swells a little, like a breath of wind. */
  const swirl = (part, book, bar, line, shapes, o = {}) => line.split(" ").forEach((name, i, all) => {
    const two = name.split("/"), grow = o.grow ? o.grow[0] + (o.grow[1] - o.grow[0]) * i / Math.max(1, all.length - 1) : 1, shape = [].concat(shapes)[i % [].concat(shapes).length];
    part.play(bar + i, shape.split(" ").map((w, k) => w.replace(/[a-g]/g, (x) => AIR[book][two[k < 2 ? 0 : two.length - 1]].split(" ")["abcdefg".indexOf(x)])).join(" "),
      { step: 1, cres: [0.88, 1.1], ...o, vel: (o.vel || 0.6) * grow });
  });
  const hold = (part, book, bar, line, o = {}) => part.play(bar, line.split(" ").map((n) => n.split("/").map((c, _, two) => `${book[c]}:${4 / two.length}`).join(" ")).join(" | "), { step: 1, vel: 0.6, ...o });
  // circles: in threes for the first two levels, then in fours with the theme's three on the last beat
  const RISE3 = "a/b/c d/e/f g .", FALL3 = ". . g/f/e d/c/b";
  const RISE4 = "a/b/c/d e/f/g/f . .", FALL4 = ". . g/f/e/d c/d/e/c", FALL43 = ". . g/f/e/d c/d/e";
  const ROUND = "c/d/e/f g/f/e/d c/d/e/f g/f/e/d", ROUND3 = "c/d/e/f g/f/e/d c/d/e/f e/f/g", ROUND3DOWN = "g/f/e/d c/d/e/f g/f/e/d f/e/d";
  const THEME_ROUNDS = [ROUND3, ROUND, ROUND3, ROUND], SWEEP_ROUNDS = [ROUND3DOWN, ROUND3DOWN, ROUND, ROUND];
  const ARCS = ["c/d e/f g/f e/f/g", "g/f e/d c/d e/f"];                                                 // the same at half speed
  const WAVE = "a!/b c/d e/d c/b", STEPS = "a!/a b/a c!/a d/b", DRIVE = "a!/a/a/b c/b a!/a/a/b c/d", DRIVE2 = "a!/a/a/b c/b d!/c/b/c b/a";

  /* A gust: seven eighths, 2+2+3. Four of them and two beats of scooping up make four bars. */
  const GUST = ["E5! D5 E5! G5 A5! G5 E5", "E5! D5 E5! G5 B5! A5 G5", "D5! B4 D5! E5 G5! E5 D5", "F#5! E5 F#5! A5 D6! A5 F#5"], SCOOP = "A4/B4/D5 E5/G5/A5";
  const GUST_KOTO = ["A3+E5! . A3+E5! . A4+A5! . E5", "G3+E5! . G3+E5! . G4+B5! . G5", "G3+D5! . G3+D5! . G4+G5! . D5", "A3+F#5! . A3+F#5! . A4+D6! . F#5"];
  const GUST_LOW = ["A2! E3 A2! E3 A3! E3 A2", "C2! G2 C2! G2 C3! G2 C2", "G2! D3 G2! D3 G3! D3 G2", "D2! A2 D2! A2 D3! A2 D2"];
  const gusts = (part, bar, lines, o = {}, scoop) => { lines.forEach((t, i) => part.play(bar + i * 0.875, t, o)); if (scoop) part.play(bar + 3.5, scoop, { ...o, step: 1, cres: [0.85, 1.2] }); return part; };
  const CALL = "E4!:7 G4!:7 D4!:7 F#4!:5 A4!:2 .:2 D4/E4/G4:2";                                          // the horns ride over it, one long note to a gust
  const every7 = (bar) => [0, 1, 2, 3].map((i) => bar + i * 0.875);

  /* ---------- The players and their places ---------- */
  const SEAT = {
    flute: { pan: 0.25, echo: 0.45 }, shinobue: { pan: 0.35, echo: 0.42 }, harp: { pan: 0.5, echo: 0.35 }, koto: { pan: -0.5, echo: 0.3 }, strings: { pan: -0.12, echo: 0.34, attack: 0.04 },
    stringtrem: { pan: 0.3, echo: 0.5, attack: 0.5, release: 0.9, swell: true }, horn: { pan: -0.28, echo: 0.42 }, stringspic: { pan: 0.2, echo: 0.24 }, cellospic: { pan: 0.08, echo: 0.18 },
    cello: { pan: 0.12, echo: 0.35, attack: 0.15, release: 0.6 }, bass: { pan: 0, echo: 0.15, attack: 0.03 }, odaiko: { pan: 0, echo: 0.32 }, taiko: { pan: -0.18, echo: 0.24 }, shime: { pan: 0.42, echo: 0.2 }, cymbal: { pan: 0.12, echo: 0.36 },
  };
  function seat(S, bpm, vols) {
    const b = {};
    for (const [inst, vol] of Object.entries(vols)) if (SEAT[inst]) b[inst] = S.part(inst, { ...SEAT[inst], vol });
    if (vols.pad) b.pad = S.part("strings", { vol: vols.pad, pan: 0.2, echo: 0.42, attack: 0.3, release: 0.8 });
    if (vols.high) b.high = S.part("taiko", { vol: vols.high, pan: 0.35, tune: 5, echo: 0.24 });               // the smaller drum that answers
    /* the gust in the drums: three strokes on the last beat of these bars, blowing into the next */
    b.flick = (drum, bars, from = 0.55, to = 0.9) => drum.hits(bars.map((x) => x + 0.75), "xxx", { step: 1 / 3, vel: 1.4, cres: [from, to] });
    /* a cymbal roll that breaks on this bar line: two or four seconds of rising */
    b.blow = (bar, vel, long) => b.cymbal.note(0, bar * 4 - (long ? 4 : 2) * bpm / 60, long ? "longswell" : "swell", 4, { vel });
    return b;
  }

  /* ---------- N5: breeze. The harp breathes out, rests, breathes out again; a flute far away tries the kite ---------- */
  function breeze(S, pass) {
    S.tempo(80); S.bars(20); S.volume(0.92);
    const b = seat(S, 80, { flute: 0.75, harp: 0.75, koto: 0.72, stringtrem: 0.5, cello: 0.45, pad: 0.35, odaiko: 0.6, cymbal: 0.3, horn: 0.7 });
    b.odaiko.hits([0, 12], "X.........o.....", { vel: 0.8 }).hits([4, 8, 16], "x...............", { vel: 0.8 }).hits([11, 15], "........o...o.o.", { vel: 0.9 });
    b.cymbal.note(0, 0, "soft", 4, { vel: 0.5 }); b.blow(4, 0.35, true); b.blow(12, 0.35, true); b.blow(20, 0.3);
    // 0-3: only air
    swirl(b.harp, "harp", 0, "Am Am C G", [RISE3, ". . . .", RISE3, "a/b/c d/e/f g f"], { vel: 0.6 });
    swirl(b.koto, "koto", 0, "Am Am C G", [". . . .", ". g - e", ". . . .", ". . . g/e/d"], { vel: 0.5 });
    b.flute.play(1, ". . . A4,/B4,/D5, | E5~ - - - | - . . .", { step: 1, vel: 0.5 });
    b.cello.play(0, "A2+E3:8 | C3+G3:4 | G2+D3:4", { step: 1, vel: 0.5 });
    hold(b.stringtrem, HAZE, 2, "C G", { vel: 0.5 });
    // 4-11: the kite; harp and koto only breathe while the tune holds a note
    const [climber, faller] = [[b.flute, b.flute], [b.koto, b.flute], [b.flute, b.horn], [b.horn, b.flute]][pass];
    const tune = (part, bar, text, vel) => part.play(bar, part === b.horn ? oct(text, -1) : part === b.flute ? breathe(text) : text, { step: 1, vel });
    tune(climber, 4, CLIMB, 0.6); tune(faller, 8, SWEEP, 0.62);
    swirl(b.harp, "harp", 4, A1, [RISE3, "a . c/d/e .", RISE3, "a/b/c d/e/f g/f/e d"], { vel: 0.55 });
    swirl(b.harp, "harp", 8, A2, [RISE3, "a/c/d f . .", "a . c d", "a/b/c d/e/f g ."], { vel: 0.58 });
    if (climber !== b.koto) swirl(b.koto, "koto", 4, A1, [". . . .", ". . g .", ". . . .", ". . . g/e/d"], { vel: 0.45 });
    swirl(b.koto, "koto", 8, A2, [". . . .", ". . g e", ". . . .", ". . g/f/e d"], { vel: 0.45 });
    hold(b.cello, FLOOR, 4, A1 + " " + A2, { vel: 0.52 }); hold(b.pad, PAD, 8, A2, { vel: 0.5, cres: [0.8, 1.05] });
    // 12-15: the second tune on the koto, wide and quiet
    if (pass % 2) b.flute.play(12, SWAY1, { step: 2, vel: 0.58 }); else b.koto.play(12, SWAY1, { step: 2, vel: 0.68 });
    swirl(b.harp, "harp", 12, B1, ["a b c d", "a b c e"], { vel: 0.5 }); hold(b.cello, FLOOR, 12, B1, { vel: 0.55 }); hold(b.pad, PAD, 12, B1, { vel: 0.52 });
    if (pass % 2 === 0) b.flute.play(13, ". . A5, - | - . . . | . . B5~, - ", { step: 1, vel: 0.5 });
    // 16-19: down again, and the air closes the circle
    tune(b.flute, 16, SWEEP.replace("A4! - - -", "A4! - - ."), 0.64);
    swirl(b.harp, "harp", 16, A2END, [RISE3, RISE3, "a . c d", RISE3], { vel: 0.58 }); swirl(b.koto, "koto", 18, "D/Em Am/Em", [". . . .", ". . g/f/e d"], { vel: 0.48 });
    hold(b.cello, FLOOR, 16, A2END, { vel: 0.55 }); hold(b.stringtrem, HAZE, 16, A2, { vel: 0.5 });
  }

  /* ---------- N4: the kite rises. Harp up, koto down, in triplets; a drum walks along ---------- */
  function kite(S, pass) {
    S.tempo(94); S.bars(24); S.volume(0.72);
    const b = seat(S, 94, { flute: 0.82, harp: 0.7, koto: 0.6, strings: 0.8, stringtrem: 0.6, horn: 0.8, cello: 0.45, bass: 0.75, pad: 0.34, odaiko: 0.65, taiko: 0.85, high: 0.65, shime: 0.6, cymbal: 0.36 });
    b.cymbal.note([0, 16], 0, "soft", 4, { vel: 0.7 }); b.blow(8, 0.4); b.blow(16, 0.55, true); b.blow(24, 0.4);
    // drums: a walking step, and the gust before the bar line
    b.odaiko.hits([0, 4, 8, 12, 16, 20], "X.........o.....").hits([2, 6, 10, 14, 18, 22], "x...............");
    b.taiko.hits([0, 2, 4, 6, 16, 18, 20, 22], "x.......o.......").hits([1, 3, 5, 17, 19, 21], "o.......x.......").hits([8, 10, 12, 14], "x...........o...").hits([9, 11, 13], "........x.......");
    b.flick(b.taiko, [1, 3, 5, 9, 13, 17, 19, 21], 0.35, 0.6); b.flick(b.high, [7, 11, 15, 23], 0.45, 0.8); b.taiko.hits([7, 15, 23], "x.......x.......");
    b.high.hits([4, 6, 16, 18, 20, 22], "......o.x.o", { step: 1 / 3 });
    b.shime.hits([4, 6, 16, 18, 20, 22], "x..o..x.oo..", { step: 1 / 3 }).hits([5, 17, 19, 21], "x..o..oooooo", { step: 1 / 3, cres: [0.7, 1.3] }).hits([8, 9, 10, 11, 12, 13, 14], "o.....x..o..", { step: 1 / 3 });
    // the circle: right, left, right, left
    const all = `${A1} ${A2} ${B1} ${B2} ${A1} ${A2END}`, thin = pass === 2;
    swirl(b.harp, "harp", 0, `${A1} ${A2}`, thin ? [RISE3, "a . c d"] : [RISE3, "a/b/c d . ."], { vel: 0.58 }); swirl(b.koto, "koto", 0, `${A1} ${A2}`, [". . g .", FALL3], { vel: 0.5 });
    swirl(b.harp, "harp", 8, `${B1} ${B2}`, ["a/b/c d/e/f g f/e/d", "a/b/c d/e/f g e"], { vel: 0.54 }); swirl(b.koto, "koto", 8, `${B1} ${B2}`, ["a . . .", "a . d ."], { vel: 0.55 });
    swirl(b.harp, "harp", 16, `${A1} ${A2END}`, RISE3, { vel: 0.62 }); swirl(b.koto, "koto", 16, `${A1} ${A2END}`, FALL3, { vel: 0.55 });
    // the floor
    hold(b.cello, FLOOR, 0, all, { vel: 0.58 }); hold(b.pad, PAD, 4, A2, { vel: 0.5 }); hold(b.pad, PAD, 8, `${B1} ${B2}`, { vel: 0.58, cres: [0.85, 1.1] }); hold(b.pad, PAD, 16, `${A1} ${A2END}`, { vel: 0.62 });
    b.bass.play(8, "C2:3 G1 | D2:3 A1 | B1:3 F#1 | E1:3 G1 | C2:3 G1 | D2:3 A1 | G1:3 B1 | E2:3 G1", { step: 1, vel: 0.62 }).play(16, "A1:3 A1 | C2:3 G1 | G1:3 B1 | D2:3 D2 | E2:3 B1 | C2:3 C2 | D2:2 E2:2 | A1:2 E1:2", { step: 1, vel: 0.68 });
    // 0-7 the theme, 8-15 the second tune in the strings, 16-23 horn and flute together
    const lead = pass === 1 ? b.strings : b.flute;
    lead.play(0, lead === b.flute ? breathe(CLIMB) : CLIMB, { step: 1, vel: 0.68 });
    if (pass === 3) b.horn.play(4, oct(SWEEP, -1), { step: 1, vel: 0.72 }); else lead.play(4, SWEEP, { step: 1, vel: 0.7 });
    if (pass !== 3) b.horn.play(6, ". . . . | . E3/A3/B3 E4 -", { step: 1, vel: 0.55 });
    if (thin) b.flute.play(8, SWAY1, { step: 2, vel: 0.68 }); else b.strings.play(8, SWAY1, { step: 2, vel: 0.68 });
    b.strings.play(12, SWAY2, { step: 2, vel: 0.74 }); b.horn.play(12, oct(UNDER2, -1), { step: 1, vel: 0.55 });
    if (!thin) b.flute.play(9, ". . . F#5/A5/B5 | D6 - - - | . . . . | . . . .", { step: 1, vel: 0.55 });
    b.flute.play(15, ". . . E5/G5/A5", { step: 1, vel: 0.6, cres: [0.7, 1.1] });
    if (pass === 1) { b.flute.play(16, breathe(CLIMB), { step: 1, vel: 0.75 }); b.horn.play(16, ANSWER1, { step: 1, vel: 0.65 }); } else { b.horn.play(16, oct(CLIMB, -1), { step: 1, vel: 0.76 }); b.flute.play(16, ABOVE1, { step: 1, vel: 0.56 }); }
    b.strings.play(20, SWEEP, { step: 1, vel: 0.76 }); b.flute.play(20, pass % 2 ? SWEEP : ABOVE2, { step: 1, vel: 0.6 }); b.horn.play(20, ANSWER2, { step: 1, vel: 0.62 });
    hold(b.stringtrem, HAZE, 16, `${A1} ${A2}`, { vel: 0.55 });
  }

  /* ---------- N3: wind in the pines. The circles run in fours from side to side, the low strings roll in waves ---------- */
  function pines(S, pass) {
    S.tempo(112); S.bars(28); S.volume(0.73);
    const b = seat(S, 112, { flute: 0.86, shinobue: 0.5, harp: 0.58, koto: 0.6, strings: 0.85, stringtrem: 0.7, horn: 0.85, stringspic: 0.42, cellospic: 0.52, cello: 0.42, bass: 0.8, pad: 0.32, odaiko: 0.85, taiko: 1, high: 0.8, shime: 0.8, cymbal: 0.42 });
    // 0-1 two breaths, 2-9 theme, 10-17 second tune, 18-25 theme, 26-27 the wind runs on
    b.cymbal.note([0, 18], 0, "crash", 4, { vel: 0.55 }).note(10, 0, "soft", 4, { vel: 0.7 }); b.blow(2, 0.4); b.blow(10, 0.4); b.blow(18, 0.65, true); b.blow(28, 0.45);
    const G1 = [2, 4, 6, 18, 20, 22], G2 = [3, 5, 7, 19, 21, 23];
    b.odaiko.hits([0, 26], "X.........x.....").hits([...G1, 8, 24], "X.........x.....").hits(G2, "X.....o.........").hits([10, 12, 14, 16], "X...............");
    b.taiko.hits(G1, "X..o....x.o.").hits(G2, "x..o..o.x...o.o.").hits([8, 24], "X..o..x.x...o...").hits([9, 25], "X.......x...").hits([0, 26], "X.....o.x.......").hits([1, 27], "x.....o.x...x.xx", { cres: [0.7, 1] });
    b.flick(b.taiko, [...G1.filter((x) => x !== 6 && x !== 22), 6, 7, 9, 22, 23, 25], 0.45, 0.75);
    b.high.hits(G1, "..........o.").hits(G2, "......o...x.").hits([8, 24], "......o.x.xx....").hits([1, 27], "........o.oxo.xo");
    b.shime.hits([2, 4, 6, 8, 18, 20, 22, 24], "x...o.o.x.o.").hits([3, 5, 7, 19, 21, 23], "o...o.o.ooooxxxx", { cres: [0.6, 1.15] });                    // every second bar a gust in the small drum
    b.taiko.hits([10, 12, 14, 16], "x...........o...").hits([11, 13, 15], "o.......x.....o."); b.shime.hits([10, 11, 12, 13, 14, 15, 16], "o...o...x...o.o.", { vel: 0.9 });
    b.taiko.hits(17, "x...x...x.x.xxxx", { cres: [0.55, 1.05] }); b.shime.hits(17, "oooooooooooooooo", { cres: [0.7, 2] }); b.high.hits(17, "..o...o...o.o.xx", { cres: [0.6, 1] });
    // air
    const thin = pass === 2;
    swirl(b.harp, "harp", 0, "Am Am", RISE4, { vel: 0.62 }); swirl(b.koto, "koto", 0, "Am Am", FALL4, { vel: 0.58 }); swirl(b.harp, "harp", 26, "Am Am/Em", RISE4, { vel: 0.62 }); swirl(b.koto, "koto", 26, "Am Am/Em", FALL4, { vel: 0.58 });
    swirl(b.harp, "harp", 2, `${A1} ${A2}`, RISE4, { vel: 0.55 }); swirl(b.koto, "koto", 2, `${A1} ${A2}`, [FALL43, FALL4, FALL43, FALL4, FALL43, FALL43, FALL4, FALL4], { vel: 0.5 });
    swirl(b.harp, "harp", 10, `${B1} ${B2}`, ["a/b/c/d e/f/g/f e/d c", "a/b/c/d e/f/g/f e d"], { vel: 0.52 }); swirl(b.koto, "koto", 10, `${B1} ${B2}`, ["a . e/d c", "a . d ."], { vel: 0.55 });
    swirl(b.stringspic, "spic", 18, A1, ARCS, { vel: 0.5 }); swirl(b.stringspic, "spic", 22, A2, SWEEP_ROUNDS, { vel: 0.5 }); swirl(b.koto, "koto", 18, `${A1} ${A2}`, ["a!/b/c/d e . .", "a . . ."], { vel: 0.64 }); swirl(b.harp, "harp", 18, `${A1} ${A2}`, [". . . .", RISE4], { vel: 0.6 });
    swirl(b.cellospic, "low", 0, `Am Am ${A1} ${A2}`, [WAVE, WAVE.replace("c/b", "c!/b")], { vel: 0.6 }); swirl(b.cellospic, "low", 18, `${A1} ${A2} Am Am/Em`, [WAVE, WAVE, STEPS, WAVE], { vel: 0.66 });
    hold(b.cello, FLOOR, 10, `${B1} ${B2}`, { vel: 0.62 }); hold(b.pad, PAD, 2, `${A1} ${A2} ${B1} ${B2} ${A1} ${A2}`, { vel: 0.58, cres: [0.85, 1.1] }); hold(b.stringtrem, HAZE, 0, "Am Am", { vel: 0.6 }); hold(b.stringtrem, HAZE, 14, B2, { vel: 0.62, cres: [0.7, 1.15] });
    b.bass.play(0, `A1:4 | A1:3 G1 | ${BASS1} | ${BASS2} | ${BASS_SWAY} | ${BASS1} | ${BASS2} | A1:4 | A1:2 E1:2`, { step: 1, vel: 0.62 });
    // tunes
    const sing = (part, bar, text, vel) => part.play(bar, text, { step: 1, vel });
    if (pass === 1) { sing(b.horn, 2, oct(CLIMB, -1), 0.76); sing(b.flute, 2, ABOVE1, 0.55); } else if (thin) { sing(b.koto, 2, CLIMB, 0.85); sing(b.flute, 2, breathe(CLIMB), 0.6); } else { sing(b.flute, 2, breathe(CLIMB), 0.78); sing(b.horn, 2, ANSWER1, 0.55); }
    if (pass === 3) { sing(b.flute, 6, oct(SWEEP, 0), 0.8); sing(b.horn, 6, oct(SWEEP, -1), 0.7); } else { sing(b.strings, 6, SWEEP, 0.76); sing(b.horn, 6, ANSWER2, 0.6); }
    (pass % 2 ? b.flute : b.strings).play(10, SWAY1, { step: 2, vel: 0.72 }); b.strings.play(14, SWAY2, { step: 2, vel: 0.78, cres: [0.92, 1.12] });
    sing(b.horn, 10, oct(UNDER1, -1).replace("A3 - - -", "A3 - D4 -"), 0.6); sing(b.horn, 14, UNDER2, 0.62); if (pass % 2 === 0) b.flute.play(14, ". . . . | . . . F#5/A5/B5 | D6 - - - | B5 - - E5/G5/A5", { step: 1, vel: 0.6 });
    sing(b.strings, 18, `${CLIMB} | ${SWEEP}`, 0.82); sing(b.horn, 18, `${ANSWER1} | ${ANSWER2}`, 0.72);
    sing(pass % 2 ? b.shinobue : b.flute, 18, `${ABOVE1} | ${ABOVE2}`, 0.62); sing(b.flute, 26, pass % 2 ? ". . . . | . . . ." : ". E5/G5/A5 B5 A5 | E5 - - .", 0.55);
  }

  /* ---------- N2: gale. Seven-eighth gusts tear at the metre; the horns lead ---------- */
  function gale(S, pass) {
    S.tempo(130); S.bars(32); S.volume(0.66);
    const b = seat(S, 130, { flute: 0.8, shinobue: 0.8, harp: 0.6, koto: 0.62, strings: 1, stringtrem: 0.8, horn: 1, stringspic: 0.48, cellospic: 0.6, cello: 0.45, bass: 0.85, pad: 0.34, odaiko: 1, taiko: 1.2, high: 0.95, shime: 0.95, cymbal: 0.46 });
    // 0-3 gusts, 4-11 theme, 12-19 second tune, 20-23 gusts, 24-31 theme
    b.cymbal.note([0, 4, 24], 0, "crash", 4, { vel: 0.62 }).note([12, 20], 0, "soft", 4, { vel: 0.8 }); b.blow(4, 0.5); b.blow(12, 0.4); b.blow(20, 0.55); b.blow(24, 0.65); b.blow(32, 0.5);
    for (const g of [0, 20]) {
      const light = g === 20 && pass % 2 === 0;                                                                   // every other time the second storm starts as a whisper
      gusts(b.stringspic, g, GUST, { vel: light ? 0.5 : 0.62, cres: light ? [0.8, 0.95] : [0.95, 1.05] }, SCOOP); gusts(b.koto, g, GUST_KOTO, { vel: light ? 0.6 : 0.7 }, "A4/B4/D5 E5");
      gusts(b.cellospic, g, GUST_LOW, { vel: 0.66 }, "E2/E2/E2 E3/D3/B2");
      b.horn.play(g, light ? CALL.replace("E4!:7 G4!:7", ".:14") : CALL, { step: 0.5, vel: 0.68 });
      b.shinobue.play(g + 0.875, ". . . . E6/G6 A6! -", { step: 0.5, vel: 0.6 }).play(g + 2.625, ". . . . A5/B5 D6! -", { step: 0.5, vel: 0.6 });
      b.odaiko.hits(light ? g : every7(g), light ? "X......" : "X...X..", { step: 0.5 }); b.taiko.hits(every7(g), light ? "o.o.xoo" : "X.x.Xoo", { step: 0.5 }).hits(g + 3.5, "xxxxxx", { step: 1 / 3, cres: [0.7, 1.4] }); b.odaiko.hits(g + 3.5, "X...x...");
      b.shime.hits(every7(g), "x...x...x.oo.o").hits(g + 3.5, "oooxxx", { step: 1 / 3 }); b.high.hits(every7(g).filter((_, i) => i % 2), "..........x.xx", { vel: light ? 0.7 : 1 });
      b.bass.play(g, "A1:7 C2:7 G1:7 D2:7 E2:4", { step: 0.5, vel: light ? 0.6 : 0.68 }); b.pad.play(g, "A3+C4+E4:7 G3+C4+E4:7 G3+B3+D4:7 F#3+A3+D4:7 G3+B3+E4:4", { step: 0.5, vel: 0.6 });
      swirl(b.harp, "harp", g + 3, "D/Em", ". . . a/c/d/f", { vel: 0.7 });
    }
    // drums of the theme: three beats in fours, the last in three, all together
    const G1 = [4, 6, 24, 26], G2 = [5, 7, 25, 27], G3 = [8, 9, 28, 29], G4 = [10, 30];
    b.odaiko.hits([...G1, ...G3], "X.........x.").hits([...G2, ...G4], "X.....X.........");
    b.taiko.hits([...G1, ...G3], "X..o....X.o.").hits([...G2, ...G4], "X..o..o.X..o..xx").hits([11, 31], "X.....x.X.......");
    b.flick(b.taiko, [...G1, ...G3, 11, 31], 0.6, 0.95); b.high.hits([...G1, ...G3], "......xo....").hits([...G2, ...G4], "......x...x.o...").hits([11, 31], "..x.xx..x.xx....");
    b.shime.hits([...G1, ...G3], "x...o.oox.o.").hits([...G2, ...G4], "x...o.ooo.ooxxxx", { cres: [0.7, 1.15] }).hits([11, 31], "x...o.oo........");
    b.odaiko.hits([12, 14, 16, 18], "X.........o.....").hits([13, 15, 17], "x..............."); b.taiko.hits([12, 14, 16, 18], "o.......X.......").hits([13, 15, 17], "o.......X...o.oo"); b.high.hits([13, 15, 17], "......o...o...x.");
    b.shime.hits([12, 13, 14, 15, 16, 17, 18], "o...o.oox...o.oo", { vel: 0.9 }).hits(19, "ooooooooxxxxxxxx", { cres: [0.7, 1.4] }); b.taiko.hits(19, "x.....x.x.x.xxxx", { cres: [0.7, 1.1] });
    // air
    swirl(b.stringspic, "spic", 4, A1, ARCS, { vel: 0.55 }); swirl(b.stringspic, "spic", 8, A2, SWEEP_ROUNDS, { vel: 0.52 }); swirl(b.stringspic, "spic", 24, `${A1} ${A2END}`, [...THEME_ROUNDS, ...SWEEP_ROUNDS], { vel: 0.56 });
    swirl(b.koto, "koto", 4, `${A1} ${A2}`, ["a!/b/c/d e . .", ". . . ."], { vel: 0.64 }); swirl(b.koto, "koto", 24, `${A1} ${A2END}`, ["a!/b/c/d e . .", "a . . ."], { vel: 0.68 });
    swirl(b.harp, "harp", 12, `${B1} ${B2}`, ["a/b/c/d e/f/g/f e/d c", "a/b/c/d e/f/g/f e d"], { vel: 0.6 }); swirl(b.harp, "harp", 24, `${A1} ${A2END}`, [". . . .", RISE4], { vel: 0.66 });
    swirl(b.cellospic, "low", 4, `${A1} ${A2}`, [STEPS, WAVE], { vel: 0.68 }); swirl(b.cellospic, "low", 12, `${B1} ${B2}`, WAVE, { vel: 0.62 }); swirl(b.cellospic, "low", 24, `${A1} ${A2END}`, [DRIVE, STEPS], { vel: 0.68 });
    b.bass.play(4, `${BASS1} | ${BASS2} | ${BASS_SWAY}`, { step: 1, vel: 0.66 }).play(24, `${BASS1} | ${BASS2END}`, { step: 1, vel: 0.7 });
    hold(b.pad, PAD, 4, `${A1} ${A2} ${B1} ${B2}`, { vel: 0.62 }); hold(b.pad, PAD, 24, `${A1} ${A2END}`, { vel: 0.68 }); hold(b.stringtrem, HAZE, 16, B2, { vel: 0.7, cres: [0.7, 1.1] }); hold(b.stringtrem, HAZE, 24, `${A1} ${A2}`, { vel: 0.65 });
    // tunes
    const sing = (part, bar, text, vel) => part.play(bar, text, { step: 1, vel });
    if (pass === 1) { sing(b.strings, 4, CLIMB, 0.82); sing(b.horn, 4, ANSWER1, 0.72); } else { sing(b.horn, 4, oct(CLIMB, -1), 0.8); sing(b.flute, 4, ABOVE1, 0.66); }
    sing(b.strings, 8, SWEEP, 0.85); sing(b.horn, 8, pass === 2 ? oct(SWEEP, -1) : ANSWER2, 0.72);
    if (pass === 2) b.flute.play(12, SWAY1, { step: 2, vel: 0.82 }); else b.strings.play(12, SWAY1, { step: 2, vel: 0.78 }); b.strings.play(16, SWAY2, { step: 2, vel: 0.84, cres: [0.95, 1.1] });
    sing(b.cello, 12, oct(UNDER1, -1), 0.9); sing(b.horn, 16, UNDER2, 0.68); if (pass === 3) b.flute.play(12, oct(SWAY1, 1), { step: 2, vel: 0.55 });
    sing(b.strings, 24, `${CLIMB} | ${SWEEP}`, 0.88); sing(b.horn, 24, pass % 2 ? oct(`${CLIMB} | ${SWEEP}`, -1) : `${ANSWER1} | ${ANSWER2}`, 0.82);
    sing(b.shinobue, 24, pass === 3 ? oct(`${CLIMB} | ${SWEEP}`, 1) : `${ABOVE1} | ${ABOVE2}`, 0.68);
  }

  /* ---------- N1: typhoon. Everyone flies; in the middle the eye of the storm, and then the kite that does not come down ---------- */
  function typhoon(S, pass) {
    S.tempo(148); S.bars(32); S.volume(0.61);
    const b = seat(S, 148, { flute: 0.8, shinobue: 0.8, harp: 0.6, koto: 0.66, strings: 1.1, stringtrem: 0.9, horn: 1.1, stringspic: 0.52, cellospic: 0.66, cello: 0.5, bass: 0.9, pad: 0.36, odaiko: 1.1, taiko: 1.25, high: 1, shime: 1.1, cymbal: 0.52 });
    // 0-7 theme, 8-11 gusts, 12-19 second tune, 20-23 the eye, 24-31 theme
    b.cymbal.note([0, 8, 12, 24, 28], 0, "crash", 4, { vel: 0.7 }); b.blow(8, 0.5); b.blow(12, 0.6); b.blow(24, 0.8, true); b.blow(28, 0.5); b.blow(32, 0.6);
    // rolling drums: the big one steps, the middle ones roll towards the gust
    const G1 = [0, 2, 24, 26], G2 = [1, 3, 25, 27], G3 = [4, 5, 28, 29], G4 = [6, 30];
    b.odaiko.hits([...G1, ...G3], "X.....x.X...").hits([...G2, ...G4], "X.....X...x.....").hits([7, 31], "X.......X.......");
    b.taiko.hits([...G1, ...G3], "X.xo..x.X.xo").hits([...G2, ...G4], "X.xo..x.X.xxo.xx").hits(7, "X..x..X.xxxxXXXX", { cres: [0.75, 1] }).hits(31, "X..x..X.X.......");
    b.flick(b.taiko, [...G1, ...G3, 31], 0.65, 1); b.flick(b.high, [...G1, ...G3, 31], 0.55, 0.9);
    b.high.hits([...G1, ...G3], "....xo.....x").hits([...G2, ...G4], "....xo.o...x.xox", { cres: [0.8, 1.1] }).hits([7, 31], "..xx..x.x.xx....");
    b.shime.hits([...G1, ...G3], "x.oox.oox.oo").hits([...G2, ...G4], "x.oox.ooxooxxoxx", { cres: [0.75, 1.1] }).hits([7, 31], "x.oox.oox.xx....");
    // 8-11: the gusts, drums and strings alone; the shinobue whistles over them
    gusts(b.stringspic, 8, GUST, { vel: 0.68 }, SCOOP); gusts(b.koto, 8, GUST_KOTO, { vel: 0.8 }, "A4/B4/D5 E5"); gusts(b.cellospic, 8, GUST_LOW, { vel: 0.74 }, "E2/E2/E2 E3/D3/B2");
    b.horn.play(8, CALL, { step: 0.5, vel: 0.76 }); b.pad.play(8, "A3+C4+E4:7 G3+C4+E4:7 G3+B3+D4:7 F#3+A3+D4:7 G3+B3+E4:4", { step: 0.5, vel: 0.68 }); b.bass.play(8, "A1:7 C2:7 G1:7 D2:7 E2:4", { step: 0.5, vel: 0.72 });
    if (pass % 2) b.shinobue.play(8, "E6!:7 G6!:7 D6!:7 A6!:7 E6:4", { step: 0.5, vel: 0.6 }); else b.shinobue.play(8.875, ". . . . E6/G6 A6! -", { step: 0.5, vel: 0.7 }).play(10.625, ". . . . A5/B5 D6! -", { step: 0.5, vel: 0.7 });
    b.odaiko.hits(every7(8), "X...X..", { step: 0.5 }).hits(11.5, "X...X..."); b.taiko.hits(every7(8), "X.xoX.xoX.xxxx").hits(11.5, "xxxxxx", { step: 1 / 3, cres: [0.9, 1.5] }); b.high.hits(every7(8), "..o...o...oxox"); b.shime.hits(every7(8), "x.oox.oox.ooxo").hits(11.5, "xxxxxx", { step: 1 / 3 });
    // 12-19: half time, the wide view from above
    b.odaiko.hits([12, 14, 16, 18], "X.........x.....").hits([13, 15, 17], "X.....o........."); b.taiko.hits([12, 14, 16, 18], "o..o....X..o....").hits([13, 15, 17], "o..o....X..o.oxx"); b.high.hits([12, 14, 16, 18], ".....o....o..o..").hits([13, 15, 17], ".....o....o.x.o.");
    b.shime.hits([12, 13, 14, 15, 16, 17, 18], "x...o.oox...o.oo", { vel: 0.95 }); b.taiko.hits(19, "X.......X.......");
    // 20-23: the eye. Harp, one voice, a heartbeat; then the wall of wind comes near
    b.odaiko.hits([20, 21, 22], "x.........o.....").hits(23, "X.......X...X...", { cres: [0.6, 1] }); b.shime.hits(22, "o.o.o.o.o.o.o.o.|oooooooooooooooo", { cres: [0.5, 2.6] });
    b.taiko.hits(22, "o.......o.......|o...o...x.x.xxxx", { cres: [0.7, 1.4] }); b.flick(b.high, [21, 22], 0.3, 0.55); b.high.hits(23, "..o...o...o.oxxx", { cres: [0.6, 1.3] });
    swirl(b.harp, "harp", 20, "Am C G D", ["a/b/c/d e/f/g/f e/d/c/b c", "a/b/c/d e/f/g/f e/d/c/b c/d/e/f"], { vel: 0.62, grow: [0.9, 1.15] }); hold(b.stringtrem, HAZE, 20, A1, { vel: 0.75, cres: [0.6, 1.15] });
    b.shinobue.play(20, oct(CLIMB, 1), { step: 1, vel: 0.62 }); if (pass % 2) b.flute.play(20, CLIMB, { step: 1, vel: 0.7 });
    b.cello.play(20, "A2+E3:8 | A2+E3:4 | D3+A3:4", { step: 1, vel: 0.65, cres: [0.8, 1.1] }); swirl(b.stringspic, "spic", 22, "G D", [ROUND, ROUND], { vel: 0.42, grow: [0.8, 1.2] }); b.cellospic.play(23, "D2! D2, D2, D2, D2! D2, D2/D2 E2/E2", { vel: 0.66, cres: [0.7, 1.15] });
    // air
    for (const [bar, line] of [[0, `${A1} ${A2}`], [24, `${A1} ${A2HIGH}`]]) {
      swirl(b.stringspic, "spic", bar, line, [...(bar ? THEME_ROUNDS : [...ARCS, ...ARCS]), ...SWEEP_ROUNDS], { vel: 0.58 }); swirl(b.koto, "koto", bar, line, ["a!/b/c/d e . .", "a . . ."], { vel: 0.76 });
      swirl(b.cellospic, "low", bar, line, bar ? [DRIVE, DRIVE2] : [STEPS, DRIVE], { vel: 0.74 }); b.bass.play(bar, `${BASS1} | ${bar ? BASS2HIGH : BASS2}`, { step: 1, vel: 0.72 }); hold(b.pad, PAD, bar, line, { vel: 0.7 });
    }
    swirl(b.harp, "harp", 24, `${A1} ${A2HIGH}`, [". . . .", RISE4], { vel: 0.72 });
    swirl(b.harp, "harp", 12, `${B1} ${B2}`, ["a/b/c/d e/f/g/f e/d c", "a/b/c/d e/f/g/f e d"], { vel: 0.66 }); swirl(b.cellospic, "low", 12, `${B1} ${B2}`, WAVE, { vel: 0.7 }); b.bass.play(12, BASS_SWAY, { step: 1, vel: 0.7 }); hold(b.pad, PAD, 12, `${B1} ${B2}`, { vel: 0.66 }); hold(b.stringtrem, HAZE, 16, B2, { vel: 0.75 }); hold(b.stringtrem, HAZE, 24, `${A1} ${A2HIGH}`, { vel: 0.72 });
    // tunes
    const sing = (part, bar, text, vel) => part.play(bar, text, { step: 1, vel });
    if (pass === 1) { sing(b.horn, 0, oct(CLIMB, -1), 0.9); sing(b.strings, 0, CLIMB, 0.75); sing(b.shinobue, 0, ABOVE1, 0.72); } else { sing(b.strings, 0, CLIMB, 0.9); sing(b.horn, 0, ANSWER1, 0.85); sing(b.shinobue, 0, pass === 3 ? ABOVE1 : oct(CLIMB, 1), 0.68); }
    sing(b.strings, 4, SWEEP, 0.9); sing(b.horn, 4, pass === 2 ? oct(SWEEP, -1) : ANSWER2, 0.85); sing(b.shinobue, 4, ABOVE2, 0.7);
    b.strings.play(12, SWAY1, { step: 2, vel: 0.84 }).play(16, SWAY2, { step: 2, vel: 0.9 }); sing(b.horn, 12, UNDER1, 0.72); sing(b.horn, 16, UNDER2, 0.78); if (pass > 1) b.flute.play(12, `${oct(SWAY1, 1)} | ${SWAY2}`, { step: 2, vel: 0.62 });
    sing(b.strings, 24, `${CLIMB} | ${SUMMIT}`, 0.95); sing(b.shinobue, 24, `${oct(CLIMB, 1)} | ${pass % 2 ? ABOVE2 : oct(SWEEP, 1)}`, 0.72); sing(b.horn, 24, `${ANSWER1} | ${oct(SUMMIT, -1)}`, 0.9);
    sing(b.flute, 24, pass % 2 ? ABOVE1 : `${ABOVE1} | ${ABOVE2}`, 0.75);
  }

  defineSong("fujin", {
    title: "風神 · The Kite and the Typhoon", space: { size: 2.5, bright: 0.68 },
    write(S, level, pass) { S.meter(4); [breeze, kite, pines, gale, typhoon][level](S, pass); },
  });
})();
