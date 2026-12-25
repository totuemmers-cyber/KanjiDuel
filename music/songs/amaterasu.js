/* 天照, the sun goddess, has shut herself in a cave. Court music (gagaku) that turns into a shrine dance (kagura) until she looks out.
   The scale is the dawn: every scene adds a note. Five notes in the dark (D E G A B, ritsu), then F#;
   with the first ray G# and the C# it lands on; at sunrise the dance itself stands in full D major.
   Six beats to the bar, turned two ways. THE DANCE goes in two threes and circles round D like the dancer (D . E D B A . B); it asks D E G - E
   and answers D E G - A, and its seventh bar spins in three twos: G . E  D . B  A . B, home. THE DOOR goes in three twos all through:
   half notes that push upward (B E F# A), under them a bass that lifts the rock step by step, E F# G# A. STAMP AND LAUGH: a call from below, giggles above.
   Nobody plays chords under a tune as in a hymn. Everybody knows the same tune and tells it in his own way, at the same time (heterophony): the oboe
   (hichiriki) slides, the flute (ryuteki) circles round each note, the koto plucks it and fills its rests. Over them the sho breathes slow clusters.
     Feet of the dance: D | G A | B G | A  ‖  D | G B | E G A | D.     Of the door: E | D | B | A  ‖  E | F# | G# | A.
     N5  darkness: a breath, a bell, a heartbeat; the tune is only remembered        N4  the gods gather, one after the other, round the drum
     N3  the dance: stamping and laughter        N2  the dance stops, the door moves; in bar 18 the first ray
     N1  sunrise: the door as a song of brass while the others dance on; then the dance in full light, a rising hymn inside it */
"use strict";
(() => {
  /* ---------------- The dance; one step is an eighth, twelve to a bar ---------------- */
  const A1 = "D5! - - E5 D5 B4 A4 - - - B4 - | D5 - E5 - G5! - E5 - - - - - | D5! - - E5 D5 B4 A4 - - - G4 - | A4 - - - - - - - - - . .";
  const A2 = "D5! - - E5 D5 B4 A4 - - - B4 - | D5 - E5 - G5 - A5! - - - - - | G5! - - E5 D5 - - B4 A4 - - B4 | D5! - - - - - - - - - . .";
  // the oboe slides into it and leans on the long notes
  const O1 = "D5!~2 - - E5 D5 B4 A4~2 - - - B4 - | D5 - E5 - G5!~ - E5 - - D5 E5 - | D5!~2 - - E5 D5 B4 A4 - - - G4~2 - | A4~2 - - - - - G4 A4 - - . .";
  const O2 = "D5!~2 - - E5 D5 B4 A4~2 - - - B4 - | D5 - E5 - G5 - A5!~2 - - - - - | G5! - - E5 D5~2 - - B4 A4~2 - - B4 | D5!~2 - - - - - - - - - . .";
  // the flute circles round it; FL is the same in the light, with F# for G
  const F1 = "D5 - E5/G5 E5 D5 B4 A4 - G4 A4 B4 - | D5 E5 D5 E5 G5 - E5 - G5 E5 D5 - | D5 - E5/G5 E5 D5 B4 A4 - B4 A4 G4 - | A4 - - - B4/A4 G4 A4 - - - B4 -";
  const F2 = "D5 - - G5 E5/D5 B4 A4 - G4 A4 B4 - | D5 E5 D5 E5 G5 - A5 - B5 A5 G5 A5 | G5 A5 G5 E5 D5 E5 D5 B4 A4 B4 A4 B4 | D5 - - - E5/D5 B4 D5 - - - . .";
  const FL1 = "D5 - E5/F#5 E5 D5 B4 A4 - F#4 A4 B4 - | D5 E5 D5 E5 G5 - E5 - A5 E5 D5/E5 - | D5 - E5/F#5 E5 D5 B4 A4 - B4 A4 G4 - | A4 - - - B4/A4 E4 A4 - - - B4 -";
  const FL2 = "D5 - - F#5 E5/D5 B4 A4 - F#4 A4 B4 - | D5 E5 D5 E5 G5 - A5 - B5 A5 F#5 A5 | G5 A5 G5 E5 D5 E5 D5 B4 A4 B4 A4 B4 | D5 - - - E5/D5 A4 D5 - F#5 - A5 -";
  // the koto plucks it, answers itself an octave lower and runs through the rests
  const K1 = "D5! . D4 E5 D5 B4 A4 . A3 . B4 . | D5 . E5 . G5! . E5 . E4 . D5 E5 | D5! . D4 E5 D5 B4 A4 . A3 . G4 . | A4 . A3 . E4 . A4 . B4 A4 G4 E4";
  const K2 = "D5! . D4 E5 D5 B4 A4 . A3 . B4 . | D5 . E5 . G5 . A5! . A4 . B4 D5 | G5! . G4 E5 D5 . D4 B4 A4 . A3 B4 | D5! . D4 . A4 . D5 . E5 D5 B4 A4";
  // the horn's own path below: it moves when the dancers stand
  const U1 = "D4 - - - - - A3 - - - - - | B3 - - - D4 - E4 - - - - - | D4 - - - - - B3 - - - D4 - | E4 - - - - - D4 - E4 - A3 -";
  const U2 = "D4 - - - - - A3 - - - - - | B3 - - - - - D4 - - - E4 - | B3 - - - D4 - - - E4 - - - | D4 - - - - - A3 - - - - -";
  // the hymn inside the last dance: a stair that climbs from F# to D, and once more
  const H1 = "F#4 - - - - - A4 - - - - - | B4 - - - - - C#5 - - - - - | D5! - - - - - - - - - B4 - | C#5 - - - - - A4 - - - E4 -";
  const H2 = "F#4 - - - - - A4 - - - - - | B4 - - - - - D5! - - - - - | B4 - - - D5 - - - C#5 - - - | D5! - - - - - A4 - - - F#4 -";

  /* ---------------- The door, in three twos ---------------- */
  const BDARK = "B3 - - - E4 - - - G4 - - - | A4 - - - G4 - - - E4 - D4 - | B3 - - - D4 - - - E4 - G4 - | A4 - - - - - - - - - . .";        // before there is any light
  const B1 = "B4 - - - E5 - - - F#5! - - - | A5! - - - F#5 - - - E5 - D5 - | B4 - - - D5 - - - E5 - F#5 - | E5 - - - - - - - - - . .";
  const B2 = "B4 - - - E5 - - - F#5! - - - | A5! - - - B5 - - - A5 - F#5 - | G#5! - - - E5 - - - F#5 - G#5 - | A5! - - - - - - - - - . .";
  const lean = (t) => t.replace(/([EF]#?5)(!?) - - -/g, "$1$2~2 - - -");
  const V1 = "E4 - - - - - - - D4 - - - | D4 - - - F#4 - - - A4 - - - | F#4 - - - B3 - - - D4 - - - | E4 - - - D4 - - - B3 - - -";              // below it
  const V2 = "B3 - - - E4 - - - D4 - - - | F#4 - - - D4 - - - F#4 - - - | E4 - - - G#4 - - - B4 - - - | C#5 - - - A4 - - - - - . .";
  // the dancer's circle, laid over the door
  const R1 = "E5! - - F#5 E5 D5 B4 - - - D5 - | F#5! - - A5 F#5 E5 D5 - - - E5 - | D5! - - E5 F#5 E5 D5 - - - B4 - | E5! - - A5 E5 D5 B4 - - - D5 -";
  const R2 = "E5! - - F#5 E5 D5 B4 - - - D5 - | F#5! - - A5 F#5 E5 D5 - - - F#5 - | E5! - - F#5 E5 B4 G#4 - - - B4 - | C#5! - - E5 C#5 B4 A4 - - - C#5 -";

  /* ---------------- Stamp and laugh ---------------- */
  const CALL = "E4! . E4 G4 A4 . B4! - - - . . | E4! . E4 G4 A4 . D5! - - - . .", LAUGH = ".:7 B5 A5 G5 A5!^ . | .:7 D6 B5 A5 B5!^ .";
  const WHIRL = "B4! . A4 B4 D5! . B4 D5 E5! . D5 E5 | G5! - - E5 D5 - - B4 A4 - - - ";

  /* ---------------- The feet, and what stands on them ---------------- */
  const HA1 = "D G/A B/G A", HA2 = "D G/B E/G/A D", HB1 = "E9 Dj Bm A", HB2 = "E9 Fs Eg Al", HC = "E E/G B/D/E E/G/A", HDARK = "E B G A";
  const LA1 = "Dj G/A Bm/G A", LA2 = "Dj G/Fs E/G/A Dj", SA1 = "Dj G/Al Bm/G Al", SA2 = "Dj G/Fs E/G/Al Dj";        // with F#; with C#
  //   koto a-f | marimba a-d | sho | bass a b
  const FEET = {
    D: ["D3 A3 D4 E4 A4 D5", "D3 A3 D4 E4", "A4 D5 E5 A5 B5", "D2 A1"],
    G: ["G2 D3 G3 B3 D4 A4", "G2 D3 G3 B3", "G4 B4 D5 E5 A5", "G1 D2"],
    A: ["A2 E3 A3 D4 E4 A4", "A2 E3 A3 B3", "A4 B4 D5 E5 A5", "A1 E2"],
    B: ["B2 E3 B3 D4 E4 A4", "B2 A3 B3 D4", "A4 B4 D5 E5 B5", "B1 E2"],
    E: ["E3 B3 D4 E4 G4 B4", "E3 B3 D4 E4", "G4 B4 D5 E5 B5", "E1 B1"],
    Dj: ["D3 A3 D4 F#4 A4 D5", "D3 A3 D4 F#4", "A4 D5 E5 F#5 A5", "D2 A1"],
    Fs: ["F#3 A3 D4 F#4 A4 D5", "F#3 A3 D4 F#4", "F#4 A4 D5 E5 A5", "F#1 D2"],
    Bm: ["B2 F#3 B3 D4 F#4 B4", "B2 F#3 B3 D4", "F#4 B4 D5 F#5 A5", "B1 F#1"],
    E9: ["E3 B3 D4 E4 F#4 B4", "E3 B3 E4 F#4", "F#4 B4 D5 E5 B5", "E1 B1"],
    Eg: ["G#2 E3 B3 E4 G#4 B4", "G#2 E3 B3 E4", "G#4 B4 E5 F#5 B5", "G#1 E2"],
    Al: ["A2 E3 A3 C#4 E4 A4", "A2 E3 A3 C#4", "A4 C#5 E5 A5 B5", "A1 E2"],
  };
  const KOTO = 0, WOOD = 1, SHO = 2, ROOT = 3;

  /* ---------------- Helpers ---------------- */
  const oct = (t, n) => t.replace(/([A-G]#?)(\d)/g, (_, k, o) => k + (Number(o) + n));
  const bars = (t, from, to) => t.split(" | ").slice(from, to).join(" | ");
  const ramp = (o, i, n) => { const [a, z] = o.grow || [1, 1]; return a + (z - a) * i / Math.max(1, n - 1); };
  /* One figure a bar, letters standing for the notes of the foot; a bar with two or three feet is divided evenly. */
  const figure = (part, column, bar, feet, shapes, o = {}) => feet.split(" ").forEach((f, i, all) => {
    const list = f.split("/"), words = [].concat(shapes)[i % [].concat(shapes).length].split(" ");
    part.play(bar + i, words.map((w, k) => w.replace(/[a-f]/g, (c) => FEET[list[Math.floor(k * list.length / words.length)]][column].split(" ")["abcdef".indexOf(c)])).join(" "),
      { step: 6 / words.length, ...o, vel: (o.vel || 0.6) * ramp(o, i, all.length) });
  });
  const breathe = (part, bar, feet, o = {}) => feet.split(" ").forEach((f, i, all) => {
    const list = f.split("/");
    part.play(bar + i, list.map((c) => `${oct(FEET[c][SHO], o.down ? -1 : 0).split(" ").join("+")}:${6 / list.length}`).join(" "), { step: 1, vel: (o.vel || 0.6) * ramp(o, i, all.length) });
  });
  /* The small drum of the court: strokes that start slowly and run together. */
  const gather = (part, bar, vel, from = 0, to = 5.9) => { for (let t = from, gap = 0.95; t < to; t += gap, gap = Math.max(0.17, gap * 0.84)) part.note(bar, t, null, 0.2, { vel: vel * (0.6 + 0.4 * (t - from) / (to - from)) }); };
  const drum = (part, from, count, patterns, o = {}) => { for (let i = 0; i < count; i++) part.hits(from + i, [].concat(patterns)[i % [].concat(patterns).length], { step: 0.25, ...o }); };
  /* A part is opened with its first note, so that no level loads an instrument it does not play. */
  const players = (S, book) => Object.fromEntries(Object.entries(book).map(([key, [inst, vol, pan, echo, more = {}]]) => {
    let p; const act = (how) => (...x) => (p = p || S.part(inst, { vol, pan, echo, ...more }))[how](...x);
    return [key, { play: act("play"), hits: act("hits"), note: act("note") }];
  }));
  const wave = (cymbal, bar, bpm, vel) => cymbal.note(0, bar * 6 - 2 * bpm / 60, "swell", 4, { vel });      // breaks on this bar line
  const shan = (suzu, bars, vel) => [1, 2, 4, 5].forEach((b) => suzu.note(bars, b, b % 3 === 1 ? "hit" : "hit2", 1, { vel: b % 3 === 1 ? vel : vel * 0.8 }));      // bells on the weak beats of the threes
  const three = (suzu, bars, vel) => [2, 4].forEach((b) => suzu.note(bars, b, "hit", 1, { vel }));                                      // … and of the twos
  const HIGH = { tune: 5 };                                                                                // a smaller taiko
  const AIR = { attack: 0.5, release: 0.9, swell: true };                                                  // how the sho breathes

  // steps for marimba and bass; the third bar of a ROUND spins in three twos with the tune
  const JIG = ["a . c b . c a . c b d c", "a c . b . c a . d c b c"], SPIN = "a . c b a . c b a . c d", ROUND = [JIG[0], JIG[1], SPIN, JIG[0]];
  const JIG2 = ["a b c b d c a b c b d c", "a c b d c b a c d c b c"], SPIN2 = "a b c b a b c b a b c d", ROUND2 = [JIG2[0], JIG2[1], SPIN2, JIG2[0]];
  const STEP = ["a - - - a - a - - - b -", "a - - - a - a - - - a -", "a - - - a - a - - - a -", "a - - - b - a - - - - -", "a - - - a - a - - - b -", "a - - - a - a - - - a -", "a - - a a - - a a - - a", "a - - - b - a - - - - -"];
  const STAMP = ["a - a - - - a - - - . .", "a - a - - - a - - - . .", "a - - a a - - a a - - a", "a - - a a - - a a - - -"];

  /* ---------------- N5: darkness ---------------- */
  const cave = (S, p) => {
    S.tempo(76); S.meter(6); S.bars(14); S.volume(1.06);
    const { sho, flute, oboe, koto, hand, bass, bell, suzu, drumhead, odaiko } = players(S, {
      sho: ["sho", 0.38, 0.15, 0.5, { attack: 1.1, release: 1.4, swell: true }], flute: ["flute", 0.85, 0.3, 0.5], oboe: ["oboe", 0.6, -0.2, 0.5, { attack: 0.06 }], koto: ["koto", 0.78, -0.35, 0.4], hand: ["koto", 0.85, -0.3, 0.4],
      bass: ["bass", 0.5, 0, 0.35, { attack: 0.6, release: 1.2 }], bell: ["tubular", 0.6, 0.1, 0.6], suzu: ["suzu", 1.5, 0.45, 0.55], drumhead: ["framedrum", 0.62, 0, 0.45], odaiko: ["odaiko", 0.5, 0, 0.5] });
    // a bell, a breath, a heartbeat
    bell.note(0, 0, "D4", 6, { vel: 0.7 }); bell.note(6, 0, "B3", 6, { vel: 0.6 }); bell.note(10, 0, "D4", 6, { vel: 0.6 });
    flute.play(0, ".:3 A4~2 - - - - - B4, A4 - | - - G4, - E4 - - - - - . .", { vel: 0.55 }); if (p % 2) oboe.play(1, ".:8 D4,~2 - E4, -", { vel: 0.5 });
    breathe(sho, 0, "D D", { vel: 0.5, down: true, grow: [0.8, 1] }); breathe(sho, 2, HA1, { vel: 0.55 }); breathe(sho, 6, HDARK, { vel: 0.5, down: true }); breathe(sho, 10, HA2, { vel: 0.6, grow: [0.9, 1] });
    figure(bass, ROOT, 0, `D D ${HA1}`, "a - - - - -", { vel: 0.55 }); figure(bass, ROOT, 6, HDARK, "a - - - - -", { vel: 0.6 }); figure(bass, ROOT, 10, HA2, "a - - - - -", { vel: 0.6 });
    drum(drumhead, 0, 14, ["x...........o...........", "x.......o...o..........."], { vel: 0.8 }); odaiko.hits([0, 6, 10], "x.......................", { vel: 0.8 });
    // the tune, remembered by one, then by two at once
    const HANDS = ["a . . c . . d . . . . .", "a . . c . . a . c . d ."], [first, dark] = [[flute, oboe], [oboe, flute], [koto, oboe], [flute, koto]][p];
    first.play(2, first === flute ? F1 : first === oboe ? O1 : K1, { vel: 0.66 }); figure(hand, KOTO, 2, HA1, HANDS, { vel: 0.5 });
    // in front of the door: nothing answers
    dark.play(6, BDARK, { vel: dark === flute ? 0.8 : 0.66 }); figure(hand, KOTO, 6, HDARK, ["a . . . c . . . d . . .", "a . . . c . . . b . c ."], { vel: 0.48 });
    suzu.note([6, 8], 4, "hit", 2, { vel: 0.4 }); suzu.note([7, 9], 2, "hit2", 2, { vel: 0.35 });
    if (dark !== flute) flute.play(7, ".:10 D5,/E5, D5, | . . . . . . . . . . . . | .:7 G4, A4 - B4, -", { vel: 0.5 });
    // two players, one tune
    (p === 1 ? flute : oboe).play(10, p === 1 ? F2 : O2, { vel: 0.7 }); if (p === 0 || p === 2) flute.play(10, F2, { vel: 0.5 }); else koto.play(10, K2, { vel: 0.62 });
    if (p % 2 === 0) figure(hand, KOTO, 10, HA2, HANDS, { vel: 0.5 });
    suzu.note([2, 10], 0, "shake", 3, { vel: 0.45 }); suzu.note(13, 3, "shake", 3, { vel: 0.35 });
  };

  /* ---------------- N4: the gods gather ---------------- */
  const gods = (S, p) => {
    S.tempo(90); S.meter(6); S.bars(18); S.volume(0.94);
    const { sho, flute, oboe, koto, hand, wood, bass, bell, suzu, drumhead, small, odaiko } = players(S, {
      sho: ["sho", 0.38, 0.15, 0.45, AIR], flute: ["flute", 0.8, 0.35, 0.42], oboe: ["oboe", 0.62, -0.2, 0.42, { attack: 0.04 }], koto: ["koto", 0.85, -0.4, 0.32], hand: ["koto", 0.72, -0.3, 0.3], wood: ["marimba", 0.6, 0.35, 0.3],
      bass: ["bass", 0.6, 0, 0.25, { attack: 0.1, release: 0.6 }], bell: ["tubular", 0.35, 0.1, 0.55], suzu: ["suzu", 1.5, 0.5, 0.45], drumhead: ["framedrum", 0.68, 0, 0.35], small: ["shime", 0.7, 0.3, 0.35], odaiko: ["odaiko", 0.6, 0, 0.42] });
    // two bars of footsteps, the dance 2-9, the door 10-13, the second half of the dance 14-17
    const all = `D A ${HA1} ${HA2} ${HB1} ${HA2}`;
    bell.note([0, 10], 0, p % 2 ? "A3" : "D4", 6, { vel: 0.55 }); odaiko.hits([0, 2, 6, 10, 14], "x...........o...........", { vel: 0.9 }); odaiko.hits([4, 8, 12, 16], "x.......................", { vel: 0.8 });
    breathe(sho, 0, "D A", { vel: 0.5, down: true }); breathe(sho, 2, `${HA1} ${HA2}`, { vel: 0.55 }); breathe(sho, 10, HB1, { vel: 0.58, down: true }); breathe(sho, 14, HA2, { vel: 0.6 });
    figure(bass, ROOT, 0, all, ["a - - - - - a - - - b -", "a - - - - - a - - - - -"], { vel: 0.6 });
    figure(hand, KOTO, 0, `D A ${HA1}`, ["a . c d . c b . d . c .", "a . c d . b a . c d c b"], { vel: 0.55 }); figure(hand, KOTO, 6, HA2, ["a . c d . c b . d . c .", "a . c d . b a . c d c b", "a . d c a . d c a . d c", "a . c d . c b . c d e d"], { vel: 0.55 });
    figure(hand, KOTO, 10, HB1, ["a . c . b . d . c . e .", "a . c . d . e . f . e d"], { vel: 0.6 }); figure(wood, WOOD, 6, `${HA2} ${HB1} ${HA2}`, ["a . . c . . b . . c d .", "a . . c . . b . c . d ."], { vel: 0.52, grow: [0.85, 1.1] });
    // one after the other they come into the circle
    const [first, then, late] = [[oboe, flute, koto], [flute, oboe, koto], [koto, oboe, flute], [oboe, koto, flute]][p], own = (who, half) => (who === oboe ? [O1, O2] : who === flute ? [F1, F2] : [K1, K2])[half], loud = (who, v) => v * (who === koto ? 1.05 : 1);
    first.play(2, own(first, 0), { vel: loud(first, 0.66) }); first.play(6, own(first, 1), { vel: loud(first, 0.68) }); then.play(6, own(then, 1), { vel: loud(then, 0.56) });
    if (first !== flute) flute.play(5, ".:7 E5, G5, E5, D5, .", { vel: 0.5 });
    // before the door they lower their voices: the first F#
    (p % 2 ? oboe : flute).play(10, p % 2 ? lean(B1) : B1, { vel: 0.66 }); (p % 2 ? flute : oboe).play(10, V1, { vel: 0.46 });
    first.play(14, own(first, 1), { vel: loud(first, 0.72) }); then.play(14, own(then, 1), { vel: loud(then, 0.6) }); late.play(14, own(late, 1), { vel: loud(late, 0.55) });
    // drum and bells
    drum(drumhead, 0, 10, ["X.....o.x...x.....o.o...", "X.....o.x...x...o.x.o..."], { vel: 0.85 }); drum(drumhead, 10, 4, ["x.......x.......o.......", "x.......x.......o...o..."], { vel: 0.85 }); drum(drumhead, 14, 4, ["X.....o.x...x.....o.o...", "X.....o.x...x...o.x.o...", "X.....o.X.....o.X.....o.", "X.....o.x...x...o.o.x.o."], { vel: 0.9 });
    gather(small, 1, 0.6); gather(small, 9, 0.55); gather(small, 13, 0.7); drum(small, 2, 7, ["o.....o.o...x.....o.....", "o.....o.o...x.....o.o.oo"], { vel: 0.8 }); drum(small, 14, 4, ["o.....o.o...x.....o.o...", "o.....o.o...x...o.o.o.oo", "x.....o.x.....o.x.....oo", "o.....o.o...x..........."], { vel: 0.9 });
    suzu.note([2, 6, 14], 0, "shake", 3, { vel: 0.5 }); suzu.note([3, 5, 7, 9, 15, 17], 3, "hit", 2, { vel: 0.5 }); suzu.note([8, 16, 10, 11, 12], 2, "hit2", 2, { vel: 0.45 }); suzu.note([8, 16, 10, 11, 12], 4, "hit", 2, { vel: 0.45 });
  };

  /* ---------------- N3: the dance ---------------- */
  const dance = (S, p) => {
    S.tempo(106); S.meter(6); S.bars(20); S.volume(0.84);
    const { sho, flute, oboe, koto, hand, wood, horn, bass, suzu, drumhead, small, taiko, high, odaiko } = players(S, {
      sho: ["sho", 0.42, 0.15, 0.38, { attack: 0.25, release: 0.6, swell: true }], flute: ["flute", 0.85, 0.35, 0.36], oboe: ["oboe", 0.7, -0.2, 0.36], koto: ["koto", 0.88, -0.42, 0.26], hand: ["koto", 0.62, -0.3, 0.25], wood: ["marimba", 0.68, 0.38, 0.24],
      horn: ["horn", 0.6, -0.1, 0.4, { attack: 0.05 }], bass: ["bass", 0.7, 0, 0.2], suzu: ["suzu", 1.6, 0.5, 0.36], drumhead: ["framedrum", 0.6, 0.1, 0.28], small: ["shime", 0.75, 0.3, 0.28], taiko: ["taiko", 0.8, -0.15, 0.3], high: ["taiko", 0.68, 0.3, 0.3, HIGH], odaiko: ["odaiko", 0.7, 0, 0.35] });
    // dance 0-7, stamp and laugh 8-11, the door 12-15, dance 16-19
    breathe(sho, 0, `${HA1} ${HA2}`, { vel: 0.55 }); breathe(sho, 12, HB1, { vel: 0.62, down: true }); breathe(sho, 16, HA2, { vel: 0.62 });
    figure(wood, WOOD, 0, HA1, JIG, { vel: 0.55 }); figure(wood, WOOD, 4, HA2, ROUND, { vel: 0.58 }); figure(wood, WOOD, 8, "E E/G", "a . a b c . a . . . . .", { vel: 0.72 }); figure(wood, WOOD, 10, "B/D/E E/G/A", SPIN, { vel: 0.66 }); figure(wood, WOOD, 12, HB1, ["a . c . b . c . d . c .", "a . c . b . d . c . d c"], { vel: 0.56 }); figure(wood, WOOD, 16, HA2, ROUND, { vel: 0.64 });
    figure(bass, ROOT, 0, `${HA1} ${HA2}`, STEP, { vel: 0.68 }); figure(bass, ROOT, 8, HC, STAMP, { vel: 0.72 }); figure(bass, ROOT, 12, HB1, "a - - - - - - - b - - -", { vel: 0.66 }); figure(bass, ROOT, 16, HA2, STEP.slice(4), { vel: 0.72 });
    // the same tune in three mouths
    const [lead, mate] = [[oboe, flute], [flute, koto], [oboe, koto], [koto, flute]][p], own = (who, half) => (who === oboe ? [O1, O2] : who === flute ? [F1, F2] : [K1, K2])[half], v = (who, x) => x * (who === koto ? 1.08 : 1);
    lead.play(0, own(lead, 0), { vel: v(lead, 0.72) }); mate.play(4, own(mate, 1), { vel: v(mate, 0.62) }); (lead === koto ? oboe : lead).play(4, own(lead === koto ? oboe : lead, 1), { vel: 0.72 });
    if (mate !== koto && lead !== koto) koto.play(0, K1, { vel: 0.56 }); else figure(hand, KOTO, 0, HA1, "a . c d . c b . d . c .", { vel: 0.5 });
    horn.play(4, U2, { vel: 0.55 });
    // the call from below, laughter above; then everybody whirls
    const low = p % 2 ? oboe : koto; horn.play(8, CALL, { vel: 0.8 }); low.play(8, CALL, { vel: 0.74 }); flute.play(8, LAUGH, { vel: 0.62 }); if (p > 1) koto.play(8, ".:8 E5 D5 B4 D5 | .:8 G5 E5 D5 E5", { vel: 0.6 }); else hand.play(8, ".:9 E5, D5, E5, | .:9 G5, E5, G5,", { vel: 0.6 });
    oboe.play(10, WHIRL, { vel: 0.72 }); koto.play(10, WHIRL, { vel: 0.72 }); flute.play(11, bars(F2, 2, 3), { vel: 0.6 });
    // the door, sung over a softer step
    (p % 2 ? oboe : flute).play(12, p % 2 ? lean(B1) : B1, { vel: 0.74 }); horn.play(12, V1, { vel: 0.58 }); figure(hand, KOTO, 12, HB1, ["a . c d b . d e c . e f", "a . c d b . d e c . f e"], { vel: 0.6 }); if (p > 1) (p === 3 ? flute : oboe).play(12, R1, { vel: 0.42 });
    // everyone
    oboe.play(16, O2, { vel: 0.78 }); flute.play(16, F2, { vel: 0.68 }); koto.play(16, K2, { vel: 0.72 }); horn.play(16, p % 2 ? oct(A2, -1) : U2, { vel: 0.62 });
    // stamping feet, bells in the hand
    const A = ["X.....x.X...x...o.x.....", "X.....x.X...x.o.....x.o.", "X.....x.X...x...o.x.....", "X.....x.X...x.o.x.x.o.x."], Z = [A[0], A[1], "X.....x.X.....x.X.....x.", A[3]];
    drum(drumhead, 0, 4, A); drum(drumhead, 4, 4, Z); drum(drumhead, 12, 4, ["X.......x...o...x...o...", "X.......x...o...x.o.o.x."]); drum(drumhead, 16, 4, Z);
    for (const b of [4, 16]) { taiko.hits([b, b + 1, b + 3], "X...........X.......x...", { vel: 0.85 }); high.hits([b + 1, b + 3], "..............o...o.x.x.", { vel: 0.85 }); taiko.hits(b + 2, "X.....x.X.....x.X.....x.", { vel: 0.85 }); }
    taiko.hits([8, 9], "X...X.x.x...X...........", { vel: 1 }); high.hits([8, 9], "..............x.x.x.X...", { vel: 0.95 }); drumhead.hits([8, 9], "X...X.x.x...X...o.o.o.o.", { vel: 1 }); taiko.hits(10, "X.....x.X.....x.X.....x.|X.....x.X.....x.X...x.xx", { vel: 1 }); high.hits(10, "....o.......o.......o.o.|....o.......o.......o...", { vel: 0.9 }); drumhead.hits(10, "X...o.x.X...o.x.X...o.x.|X...o.x.X...o.x.X.......", { vel: 0.95 });
    odaiko.hits([0, 2, 4, 6, 8, 9, 16, 18], "X...........x...........", { vel: 0.9 }); odaiko.hits([10, 12, 14], "X.......................", { vel: 0.85 });
    const TICK = ["o.o.x.o.o.x.o.o.x.o.oox.", "o.o.x.o.o.x.o.o.x.ooxoxo"]; drum(small, 1, 7, TICK, { vel: 0.8 }); gather(small, 15, 0.8); drum(small, 12, 3, "o...o...x...o...o...x...", { vel: 0.7 }); drum(small, 16, 4, TICK, { vel: 0.9 }); gather(small, 9, 0.6, 3);
    suzu.note([0, 4, 16], 0, "shake", 3, { vel: 0.6 }); shan(suzu, [1, 3, 5, 7, 17, 19], 0.5); three(suzu, [10, 11, 12, 13, 14], 0.5);
  };

  /* ---------------- N2: the door moves ---------------- */
  const ray = (S, p) => {
    S.tempo(124); S.meter(6); S.bars(24); S.volume(0.78);
    const { sho, flute, oboe, koto, hand, wood, horn, trumpet, bass, bell, glint, cymbal, suzu, drumhead, small, taiko, high, odaiko } = players(S, {
      sho: ["sho", 0.42, 0.15, 0.36, { attack: 0.2, release: 0.5, swell: true }], flute: ["flute", 0.9, 0.38, 0.34], oboe: ["oboe", 0.78, -0.2, 0.32], koto: ["koto", 0.85, -0.42, 0.24], hand: ["koto", 0.66, -0.3, 0.24], wood: ["marimba", 0.62, 0.4, 0.22],
      horn: ["horn", 0.72, -0.12, 0.36, { attack: 0.04 }], trumpet: ["trumpet", 0.6, 0.12, 0.38], bass: ["bass", 0.75, 0, 0.18], bell: ["tubular", 0.4, 0.15, 0.45], glint: ["glock", 0.42, 0.5, 0.5], cymbal: ["cymbal", 0.36, 0.3, 0.35],
      suzu: ["suzu", 1.4, 0.5, 0.32], drumhead: ["framedrum", 0.62, 0.1, 0.24], small: ["shime", 0.75, 0.3, 0.25], taiko: ["taiko", 0.88, -0.15, 0.27], high: ["taiko", 0.76, 0.3, 0.27, HIGH], odaiko: ["odaiko", 0.8, 0, 0.32] });
    // dance 0-7, stamp and laugh 8-11, the door 12-19 out of silence, dance 20-23
    cymbal.note([0, 20], 0, "crash", 4, { vel: 0.55 }); cymbal.note(12, 0, "soft", 4, { vel: 0.5 }); wave(cymbal, 18, 124, 0.45); wave(cymbal, 20, 124, 0.75); wave(cymbal, 24, 124, 0.4);
    breathe(sho, 0, `${LA1} ${HA2}`, { vel: 0.56, down: true }); breathe(sho, 12, `${HB1} ${HB2}`, { vel: 0.62, grow: [0.85, 1.2] }); breathe(sho, 20, LA2, { vel: 0.62 });
    figure(wood, WOOD, 0, LA1, JIG2, { vel: 0.6 }); figure(wood, WOOD, 4, HA2, ROUND2, { vel: 0.62 }); figure(wood, WOOD, 8, "E E/G", "a . a b c . a b c b a b", { vel: 0.76 }); figure(wood, WOOD, 10, "B/D/E E/G/A", SPIN2, { vel: 0.7 });
    figure(wood, WOOD, 16, HB2, ["a . c . b . c . d . c .", "a . c b d . c b d . c b", "a b c b d b c b d b c b", SPIN2], { vel: 0.6, grow: [0.75, 1.15] }); figure(wood, WOOD, 20, LA2, ROUND2, { vel: 0.7 });
    figure(bass, ROOT, 0, `${LA1} ${HA2}`, STEP, { vel: 0.72 }); figure(bass, ROOT, 8, HC, STAMP, { vel: 0.76 }); figure(bass, ROOT, 12, HB1, "a - - - - - - - - - - -", { vel: 0.58 }); figure(bass, ROOT, 16, HB2, ["a - - - a - - - b - - -", "a - - - a - - - a - - -"], { vel: 0.68, grow: [0.85, 1.15] }); figure(bass, ROOT, 20, LA2, STEP.slice(4), { vel: 0.78 });
    // the dance is sure of itself now; they throw it to one another
    const [lead, mate] = [[oboe, flute], [flute, oboe], [koto, oboe], [oboe, koto]][p], own = (who, half) => (who === oboe ? [O1, O2] : who === flute ? [FL1, F2] : [K1, K2])[half];
    lead.play(0, own(lead, 0), { vel: 0.76 }); if (p === 2) flute.play(0, FL1, { vel: 0.6 }); if (lead !== koto) koto.play(0, K1, { vel: 0.62 }); mate.play(4, own(mate, 1), { vel: 0.72 }); lead.play(4, own(lead, 1), { vel: 0.72 }); if (lead !== koto && mate !== koto) koto.play(4, K2, { vel: 0.66 });
    horn.play(0, U1, { vel: 0.52 }); horn.play(4, p % 2 ? oct(A2, -1) : U2, { vel: 0.62 });
    horn.play(8, CALL, { vel: 0.84 }); (p % 2 ? koto : oboe).play(8, CALL, { vel: 0.78 }); flute.play(8, LAUGH, { vel: 0.7 }); if (p % 2 === 0) koto.play(8, ".:8 E5 D5 B4 D5 | .:8 G5 E5 D5 E5", { vel: 0.7 });
    oboe.play(10, WHIRL, { vel: 0.78 }); koto.play(10, WHIRL, { vel: 0.76 }); flute.play(10, `. . B5 A5 G5 . . . D5 E5 G5 A5 | ${bars(F2, 2, 3)}`, { vel: 0.66 }); horn.play(11, "E4! - - - D4 - - - E4 - - -", { vel: 0.66 });
    // silence. A bell; one voice; stone grinds on stone
    const [alone, below] = [[flute, oboe], [oboe, flute], [flute, horn], [oboe, horn]][p];
    alone.play(12, alone === oboe ? lean(B1) : B1, { vel: 0.72 }); below.play(12, V1, { vel: below === horn ? 0.52 : 0.46 }); bell.note([12], 0, "E4", 6, { vel: 0.6 }); bell.note(14, 0, "B3", 6, { vel: 0.6 });
    figure(hand, KOTO, 12, HB1, ["a . . . c . . . e . . .", "a . . . d . . . e . f ."], { vel: 0.58 });
    // the bass lifts it: E, F#, G#, A
    trumpet.play(16, B2, { vel: 0.66, cres: [0.85, 1.2] }); oboe.play(16, B2, { vel: 0.68, cres: [0.85, 1.15] }); horn.play(16, V2, { vel: 0.66, cres: [0.85, 1.2] }); flute.play(16, p % 2 ? R2 : `${bars(R2, 0, 2)} | B5 - - - G#5 - - - B5 - - - | C#6 - - - - - - - - - . .`, { vel: 0.56 });
    figure(hand, KOTO, 16, HB2, ["a . c d b . d e c . e f", "a c d e b d e f c d e f"], { vel: 0.64, grow: [0.85, 1.15] });
    glint.play(18, ". . E5 G#5 B5 - E6 - - - G#6 - | . . . . A5 - C#6 - E6 - A6, -", { vel: 0.62 }); bell.note([18], 0, "E5", 6, { vel: 0.7 }); bell.note(19, 0, "A4", 6, { vel: 0.7 });
    // and again they dance, twice as glad
    oboe.play(20, O2, { vel: 0.84 }); trumpet.play(20, p % 2 ? oct(A2, -1) : A2, { vel: 0.62 }); flute.play(20, FL2, { vel: 0.74 }); koto.play(20, K2, { vel: 0.78 }); horn.play(20, p % 2 ? U2 : oct(A2, -1), { vel: 0.7 });
    glint.play(20, "A5 - - - - - D6 - - - - - | . . . . . . A5 - D6 - F#6 - | . . . . . . . . . . . . | D6 - A5 - D6 - F#6, - - - . .", { vel: 0.5 }); bell.note([20, 23], 0, "D5", 6, { vel: 0.66 });
    // drums
    const A = ["X..oX.x.X.o.X...x.o.x.o.", "X..oX.x.X.o.X.o.x.x.xxo.", "X..oX.x.X.o.X...x.o.x.o.", "X..oX.x.X.o.X.x.x.xxX.x."], Z = [A[0], A[1], "X..oX.x.X..oX.x.X..oX.xx", A[3]];
    drum(drumhead, 0, 4, A, { vel: 0.95 }); drum(drumhead, 4, 4, Z); drum(drumhead, 20, 4, Z); drum(drumhead, 8, 4, ["X...X.x.x...X...o.oox.o.", "X...X.x.x...X...o.oox.xx", "X..ox.x.X..ox.x.X..ox.x.", "X..ox.x.X..ox.x.X......."]);
    for (const b of [0, 4, 20]) { taiko.hits([b, b + 1, b + 3], "X.....x.o...X.....x.x.o.", { vel: 0.9 }); if (b) high.hits([b, b + 1, b + 3], "..o.....x.o...o.x...o.xx", { vel: 0.85 }); taiko.hits(b + 2, b ? "X.....x.X.....x.X...x.xx" : "X.....x.o...X.....x.x.o.", { vel: 0.92 }); }
    taiko.hits([8, 9], "X...X.x.x...X...........", { vel: 1 }); high.hits([8, 9], "..............x.x.xxX.x.", { vel: 0.95 }); taiko.hits(10, "X.....x.X.....x.X.....x.|X.....x.X.....x.X.......", { vel: 1 }); high.hits(10, "...oo......oo......oo...|...oo......oo...........", { vel: 0.95 });
    odaiko.hits([0, 2, 4, 6, 8, 9, 20, 22], "X...........X...........", { vel: 0.9 }); odaiko.hits([10, 11, 16, 17], "X.......x.......x.......", { vel: 0.85 }); odaiko.hits([12, 14], "X...............o.......", { vel: 0.8 }); odaiko.hits([18, 19], "X...x...X...x...X...x...", { vel: 0.9 });
    drum(drumhead, 13, 3, ["............o.......o...", "x...............o.......", "x.......o.......o...o.o."], { vel: 0.8 }); drum(drumhead, 16, 3, ["x...o...x...o...x...o.o.", "x.o.o...x.o.o...x.o.o.o.", "x.o.x.o.x.o.x.o.x.o.x.oo"], { vel: 0.95 });
    taiko.hits(16, "x.......o.......x.......|x.......x.......x...o...|X...o...X...o.o.X...o.o.|X...x.x.X...x.x.X.x.xxXX", { vel: 0.98, cres: [0.7, 1.05] }); high.hits(18, "..o...o...o...o...o.o.oo|..x...x...x...x...x.....", { vel: 0.9, cres: [0.7, 1.1] });
    const TICK = ["o.oox.o.o.oox.o.o.x.ooxo", "o.oox.o.o.oox.oox.x.xoxo"]; drum(small, 0, 8, TICK, { vel: 0.85 }); drum(small, 8, 2, "x...x.x.x...x...o.o.oooo", { vel: 0.8 }); gather(small, 15, 0.7); drum(small, 17, 2, ["o...x...o...x...o...x.o.", "o.o.x.o.o.o.x.o.o.o.x.oo"], { vel: 0.85 }); gather(small, 19, 1); drum(small, 20, 4, TICK, { vel: 0.95 });
    suzu.note([0, 4, 12, 18, 20], 0, "shake", 3, { vel: 0.62 }); shan(suzu, [1, 2, 3, 5, 7, 21, 23], 0.55); three(suzu, [6, 10, 11, 16, 17, 19, 22], 0.55); suzu.note([13, 14, 15], 4, "hit", 2, { vel: 0.4 });
  };

  /* ---------------- N1: sunrise ---------------- */
  const sunrise = (S, p) => {
    S.tempo(140); S.meter(6); S.bars(28); S.volume(0.74);
    const { sho, flute, oboe, koto, second, wood, horn, horn2, trumpet, bass, bell, glint, cymbal, suzu, drumhead, small, taiko, high, odaiko } = players(S, {
      sho: ["sho", 0.5, 0.1, 0.34, { attack: 0.12, release: 0.4, swell: true }], flute: ["flute", 0.95, 0.4, 0.32], oboe: ["oboe", 0.85, -0.22, 0.3], koto: ["koto", 0.95, -0.42, 0.22], second: ["koto", 0.72, -0.3, 0.22], wood: ["marimba", 0.62, 0.42, 0.2],
      horn: ["horn", 0.9, -0.12, 0.34], horn2: ["horn", 0.6, -0.3, 0.36], trumpet: ["trumpet", 0.8, 0.12, 0.36], bass: ["bass", 0.85, 0, 0.15], bell: ["tubular", 0.5, 0.15, 0.42], glint: ["glock", 0.5, 0.5, 0.45], cymbal: ["cymbal", 0.46, 0.3, 0.32],
      suzu: ["suzu", 1.2, 0.5, 0.3], drumhead: ["framedrum", 0.62, 0.1, 0.22], small: ["shime", 0.85, 0.3, 0.22], taiko: ["taiko", 1.05, -0.15, 0.25], high: ["taiko", 0.92, 0.32, 0.25, HIGH], odaiko: ["odaiko", 0.9, 0, 0.3] });
    // dance 0-7, the door 8-15, stamp and laugh 16-19, dance and hymn 20-27
    cymbal.note([0, 8, 20, 24], 0, "crash", 4, { vel: 0.7 }); cymbal.note([27], 0, "soft", 4, { vel: 0.7 }); wave(cymbal, 8, 140, 0.6); wave(cymbal, 14, 140, 0.5); wave(cymbal, 20, 140, 0.85); wave(cymbal, 28, 140, 0.5);
    breathe(sho, 0, `${LA1} ${LA2}`, { vel: 0.6, down: true }); breathe(sho, 8, `${HB1} ${HB2}`, { vel: 0.62, down: true, grow: [0.95, 1.15] }); breathe(sho, 20, `${SA1} ${SA2}`, { vel: 0.68, down: true });
    figure(wood, WOOD, 0, `${LA1} ${LA2}`, [...JIG2, ...JIG2, ...ROUND2], { vel: 0.66 }); figure(wood, WOOD, 8, `${HB1} ${HB2}`, ["a . c b d b c . b . c b", "a b c . b c d . c d c b"], { vel: 0.64, grow: [0.75, 1.2] }); figure(wood, WOOD, 16, "E E/G", "a . a b c . a b c b a b", { vel: 0.8 }); figure(wood, WOOD, 18, "B/D/E E/G/Al", SPIN2, { vel: 0.76 }); figure(wood, WOOD, 20, `${SA1} ${SA2}`, [...JIG2, ...JIG2, ...ROUND2], { vel: 0.74 });
    figure(bass, ROOT, 0, `${LA1} ${LA2}`, STEP, { vel: 0.78 }); figure(bass, ROOT, 8, `${HB1} ${HB2}`, ["a - - - a - - - b - - -", "a - - - a - - - a - a -"], { vel: 0.76, grow: [0.8, 1.15] }); figure(bass, ROOT, 16, HC, STAMP, { vel: 0.82 }); figure(bass, ROOT, 20, `${SA1} ${SA2}`, STEP, { vel: 0.84 });
    // the dance, everybody at once
    oboe.play(0, O1, { vel: 0.8 }); if (p % 2) trumpet.play(0, oct(A1, -1), { vel: 0.66 }); else flute.play(0, FL1, { vel: 0.72 }); koto.play(0, `${K1} | ${K2}`, { vel: 0.74 }); horn.play(0, U1, { vel: 0.66 });
    if (p > 1) flute.play(4, FL2, { vel: 0.78 }); else oboe.play(4, O2, { vel: 0.8 }); if (p === 1 || p === 0) flute.play(4, FL2, { vel: 0.7 }); trumpet.play(4, A2, { vel: 0.68 }); horn.play(4, oct(A2, -1), { vel: 0.72 });
    // the door is a song of brass; round it the others dance on
    trumpet.play(8, `${B1} | ${B2}`, { vel: 0.82, cres: [0.85, 1.15] }); horn.play(8, p % 2 ? `${V1} | ${V2}` : `${oct(B1, -1)} | ${V2}`, { vel: 0.8 }); if (p % 2 === 0) horn2.play(8, V1, { vel: 0.7 });
    const [round, rest] = p % 2 ? [flute, oboe] : [oboe, flute]; round.play(8, `${R1} | ${R2}`, { vel: 0.68 }); koto.play(8, `${R1} | ${R2}`, { vel: 0.7 }); rest.play(12, `${bars(B2, 0, 2)} | ${rest === flute ? "B5 - - - G#5 - - - B5 - - - | C#6" : "B4 - - - G#5 - - - B4 - - - | C#5"} - - - - - - - - - . .`, { vel: 0.66 });
    glint.play(14, ". . E5 G#5 B5 - E6 - - - G#6 - | . . . . A5 - C#6 - E6 - A6, -", { vel: 0.62 }); bell.play(8, "B4:12 | A4:12 | B4:12 | E5:12 | B4:12 | A4:12 | E5:12 | A4:12", { vel: 0.62 });
    // she laughs too
    horn.play(16, CALL, { vel: 0.9 }); (p % 2 ? oboe : trumpet).play(16, CALL, { vel: 0.74 }); koto.play(16, CALL, { vel: 0.84 }); flute.play(16, LAUGH, { vel: 0.8 }); (p % 2 ? second : oboe).play(16, ".:8 E5 D5 B4 D5 | .:8 G5 E5 D5 E5", { vel: 0.7 });
    glint.play(16, ".:10 D6 . | .:10 D6 .", { vel: 0.5 }); oboe.play(18, WHIRL, { vel: 0.84 }); koto.play(18, WHIRL, { vel: 0.84 }); flute.play(18, `. . B5 A5 G5 . . . D5 E5 G5 A5 | ${bars(F2, 2, 3)}`, { vel: 0.76 }); horn.play(18, `${oct(WHIRL, -1).replace(/ - - - $/, " - E4 -")}`, { vel: 0.74 });
    // full light
    trumpet.play(20, `${A1} | ${A2}`, { vel: 0.86 }); oboe.play(20, `${O1} | ${O2}`, { vel: 0.84 }); flute.play(20, `${FL1} | ${FL2}`, { vel: 0.82 }); koto.play(20, `${K1} | ${K2}`, { vel: 0.84 }); horn.play(20, `${H1} | ${H2}`, { vel: 0.96 }); if (p % 2) horn2.play(20, `${oct(A1, -1)} | ${oct(A2, -1)}`, { vel: 0.72 }); else horn2.play(24, U2, { vel: 0.7 });
    bell.play(20, "D5:12 | B4:6 A4:6 | B4:12 | A4:12 | D5:12 | B4:6 A4:6 | E4:4 G4:4 A4:4 | D5:12", { vel: 0.72 });
    glint.play(20, "A5 - - - - - D6 - F#6 - - - | . . . . . . A5 - C#6 - E6 - | F#6 - - - D6 - . . . . . . | . . . . A5 - C#6 - E6 - A6, - | A5 - - - - - D6 - F#6 - - - | . . . . . . A5 - D6 - F#6 - | . . . . . . . . . . . . | D6 - A5 - D6 - F#6 - A6, - . .", { vel: 0.62 });
    // the great drums; in the spinning bar they spin as well
    const A = ["X..xX...X.o.X..x....x.o.", "X..xX...X.o.X..xx.x.x..."], Z = [A[0], A[1], "X...X.o.X...X.o.X...X.o.", A[1]];
    drum(drumhead, 0, 4, A); drum(drumhead, 4, 4, Z); drum(drumhead, 20, 4, A); drum(drumhead, 24, 4, Z); drum(drumhead, 8, 4, "X...o...x...o...x...o...", { vel: 0.85 }); drum(drumhead, 12, 4, ["X...x.o.X...x.o.X...x.o.", "X...x.o.X...x.o.X.o.x.oo"]); drum(drumhead, 16, 4, ["X...X.x.x...X...o.oox.o.", "X...X.x.x...X...o.oox.xx", "X..ox.x.X..ox.x.X..ox.x.", "X..ox.x.X..ox.x.X......."]);
    const TA = ["X...x.x.o.x.X...x.o.x.x.", "X...x.x.o.x.X.x.x.o.xxxx"], HI = ["..o...o.x..x..o...x.o.x.", "..o...o.x..x..o.x.xxX.xX"], TS = "X..xX.x.X..xX.x.X..xXxXX", HS = "..x...xx..x...xx..x.....";
    for (const b of [0, 4, 20, 24]) { const end = b % 8 === 4; drum(taiko, b, 4, end ? [TA[0], TA[1], TS, TA[1]] : TA, { vel: 1 }); if (b) drum(high, b, 4, end ? [HI[0], HI[1], HS, HI[1]] : HI, { vel: 0.92 }); }
    drum(taiko, 8, 4, "X.......x.......x.......", { vel: 0.85 }); drum(taiko, 12, 3, ["X.....o.X.....o.X...x.o.", "X.....o.X...x...X.x.x.o."], { vel: 0.95 }); drum(high, 12, 3, ["....x.......x.......x.oo", "....x.....x.....x...x.xx"], { vel: 0.85 }); taiko.hits(15, "X.x.x.x.X.x.x.xxX.xxXXXX", { vel: 1, cres: [0.8, 1.05] }); high.hits(15, "..x...x...x...x...x.....", { vel: 0.95 });
    taiko.hits([16, 17], "X...X.x.x...X...........", { vel: 1 }); high.hits([16, 17], "..............xxx.xxX.xx", { vel: 1 }); taiko.hits(18, "X..xX.x.X..xX.x.X..xX.x.|X..xX.x.X..xX.x.X.xxXXXX", { vel: 1 }); high.hits(18, "..x...xx..x...xx..x...xx|..x...xx..x...xx........", { vel: 0.95 });
    odaiko.hits([0, 1, 2, 3, 4, 5, 7, 16, 17, 20, 21, 22, 23, 24, 25, 27], "X...........X...........", { vel: 0.95 }); odaiko.hits([8, 10], "X.......................", { vel: 0.9 }); odaiko.hits([6, 18, 19, 26, 12, 13, 14, 15], "X.......X.......X.......", { vel: 0.88 });
    const TICK = ["o.x.o.x...x.o.x.o.x...xo", "o.x.o.x...x.o.x.x.xoxoxo"]; drum(small, 0, 8, TICK, { vel: 0.85 }); drum(small, 9, 3, "o.......x.......o...x...", { vel: 0.8 }); drum(small, 12, 3, ["o...x.o.o...x.o.o...x.o.", "o...x.o.o...x.o.o.o.x.oo"], { vel: 0.85 }); gather(small, 15, 1); drum(small, 16, 2, "x...x.x.x...x...o.oooooo", { vel: 0.85 }); gather(small, 19, 1); drum(small, 20, 8, TICK, { vel: 0.95 });
    suzu.note([0, 4, 8, 14, 20, 24], 0, "shake", 3, { vel: 0.7 }); shan(suzu, [1, 2, 3, 5, 7, 21, 22, 23, 25, 27], 0.6); three(suzu, [6, 9, 10, 11, 12, 13, 15, 18, 19, 26], 0.58);
  };

  defineSong("amaterasu", { title: "天照 · The Cave of Light", space: { size: 3.3, bright: 0.6 }, write(S, level, pass) { [cave, gods, dance, ray, sunrise][level](S, pass); } });
})();
