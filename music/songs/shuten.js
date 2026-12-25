/* 酒呑童子, the king of the oni, drunk at his own festival. He swaggers, laughs, stumbles, and always finds the beat again.
   Everything is swung: one step is a third of a beat, long-short, long-short. B minor pentatonic (B D E F# A); the cold C of
   the miyako-bushi leers over the last note of every phrase, and the king himself growls a blue F.
   The theme: a swaggering climb, B-d E-d, a big slide up (F#, then B), a laugh in triplets, a stamp … and a hiccup: in the second bar
   of every phrase the whole band loses the fourth beat. The fourth bar is stamped by all: BOM, ba-BOM.
   Harmony of the theme: B | B A | B G | C B ‖ B | E D | E C | A B.   Drinking song: E | G | D | A B ‖ E | D | C | A B.
     N5  the festival on the mountain, heard from afar at night      N4  among the lanterns: the tune close by, first growls from below
     N3  the crowd claps three-three-seven and sings arm in arm      N2  the king rises: trombones on the theme, he staggers in threes
     N1  the king dances                                                                                                        */
"use strict";
(() => {
  const T = 1 / 3;
  const oct = (text, n) => text.replace(/([A-G][#b]?)(\d)/g, (_, k, o) => k + (Number(o) + n));

  /* ---------- The tunes, four bars each, twelve steps a bar ---------- */
  const A1 = "B4!:2 D5 E5:2 D5 F#5!~2:5 E5 | F#5 E5 D5 B4! . . A4:2 B4 .:3 | B4!:2 D5 E5:2 D5 B5!~2:5 A5 | F#5 E5 C5 B4! . B4 B4! .:5";
  const A2 = "B4!:2 D5 E5:2 D5 F#5!~2:5 A5 | B5 A5 F#5 E5! . . F#5:2 E5 .:3 | G5!:2 G5 F#5:2 E5 C5!~:5 E5 | D5 C5 A4 B4! . B4 B4! .:5";
  const H1 = "F#4!:2 B4 B4:2 B4 D5!~2:5 B4 | D5 B4 B4 F#4! . . E4:2 F#4 .:3 | F#4!:2 B4 B4:2 B4 G5!~2:5 F#5 | D5 C5 G4 F#4! . F#4 F#4! .:5";      // second voice
  const H2 = "F#4!:2 B4 B4:2 B4 D5!~2:5 F#5 | G5 E5 D5 B4! . . D5:2 B4 .:3 | B4!:2 B4 B4:2 B4 G4!~:5 C5 | A4 A4 E4 F#4! . F#4 F#4! .:5";
  const K1 = "D4:6 F#4:6 | F#4:3 D4:3 E4:3 .:3 | D4:6 G4:6 | E4:3 F#4! . F#4 F#4!:3 .:3", K2 = "D4:6 F#4:6 | G4:3 E4:3 F#4:3 .:3 | E4:6 G4:6 | E4:3 F#4! . F#4 F#4!:3 .:3";
  // the drinking song: arm in arm, swaying
  const D1 = "E5!:5 G5 F#5:2 E5 B4:3 | D5!:5 E5 D5:2 B4 G4:3 | A4:2 B4 D5:2 E5 F#5!~2:6 | E5:2 F#5 E5:2 D5 B4:3 .:3";
  const D2 = "E5!:5 G5 F#5:2 E5 B5:3 | A5!:5 B5 A5:2 F#5 D5:3 | E5:2 F#5 G5:2 E5 C5!~:6 | A4:2 C5 B4:2 A4 B4!:3 .:3";
  const U1 = "B3:6 E4:6 | D4:6 B3:6 | A3:6 D4:6 | E4:6 F#4:3 .:3", U2 = "G4:6 E4:6 | F#4:6 A4:6 | G4:6 E4:6 | E4:6 F#4:3 .:3";                         // the voice under it
  // laughter, in the long notes and holes of the tunes
  const HA1 = ".:7 B6 A6 F#6! . . | .:11 B6^ | .:7 D6 E6 G6! . . | .:9 F#6 E6 F#6", HA2 = ".:7 B6 A6 F#6! . . | .:11 B6^ | .:7 G6 E6 C6! . . | .:9 F#6 A6 B6";
  const HO1 = ".:9 E6 D6 B5 | .:9 G6 E6 D6 | .:7 A6 F#6 D6! . . | .:11 B6^", HO2 = ".:9 E6 F#6 G6 | .:9 A6 F#6 D6 | .:7 G6 E6 C6! . . | .:9 F#6 A6 B6";
  // the king: the climb of the theme fallen on its face, with the leering C and the blue F
  const GROWL = "B2!:5 B2 D3:2 B2 C3!~:3 | B2!:3 .:9 | B2!:5 B2 D3:2 E3 F3!~:3 | E3 D3 C3 B2! . B2 B2! .:5";
  const MOCK = ".:12 | .:4 B5 A5 F#5! . . B5 A5 F#5! | .:12 | .:9 F#5 A5 B5";                                                                       // and those who dare to laugh back
  // he staggers: a beat goes missing, the climb turns in threes, higher every time, then he tumbles down and stands still
  const STAGGER = "B4!:2 D5 E5:2 D5 F#5!~2:2 . D5!:2 E5 F#5:2 E5 A5!~2:2 . E5!:2 F#5 A5:2 F#5 B5!~2:2 . G5!:2 A5 B5:2 A5 D6!~2:2 . C6! B5 A5 G5! F#5 E5 C5!~ .:5";
  const STAGGER_H = "F#4!:2 F#4 B4:2 B4 D5!~2:2 . A4!:2 A4 D5:2 D5 F#5!~2:2 . B4!:2 B4 E5:2 E5 G5!~2:2 . D5!:2 D5 G5:2 G5 B5!~2:2 . G5! G5 E5 E5! C5 C5 G4!~ .:5";
  const CELLS = ["B", "D", "Em", "G"];

  // a solo player turns round the second long note
  const grace = (text) => text.replace(/E(\d):2 D/g, "E$1/F#$1:2 D");

  /* ---------- Harmony: two chords a bar; the second comes on beat 2, with the stamp, if "stamp" stands behind them, otherwise in the middle ---------- */
  //         low strings: root, fifth, octave, step | shamisen a-e | held strings | contrabass
  const CHORD = {
    B: ["B1 F#2 B2 A2", "B3 D4 F#4 A4 B4", "B3+D4+F#4", "B1"], Em: ["E2 B2 E3 D3", "B3 E4 G4 A4 B4", "B3+E4+G4", "E2"], G: ["G2 D3 G3 E3", "B3 D4 G4 A4 B4", "B3+D4+G4", "G1"],
    D: ["D2 A2 D3 E3", "A3 D4 F#4 A4 B4", "A3+D4+F#4", "D2"], A: ["A2 E3 A3 G3", "A3 D4 E4 G4 A4", "A3+E4+A4", "A1"], Am: ["A2 E3 A3 G3", "A3 C4 E4 G4 A4", "A3+C4+E4", "A1"], C: ["C2 G2 C3 A2", "C4 E4 G4 A4 C5", "G3+C4+E4", "C2"],
  };
  const bars = (text) => text.split(" | ").map((b) => b.split(" "));
  const chA1 = bars("B B | B A | B G | C B stamp"), chA2 = bars("B B | Em D | Em C | Am B stamp"), chD1 = bars("Em Em | G G | D D | A B"), chD2 = bars("Em Em | D D | C C | Am B"), chKing = bars("B B | B B | B B | C B stamp");

  /* ---------- Drums. Four bars to a phrase: groove, groove without its fourth beat, groove, BOM ba-BOM and a fill ---------- */
  const SWAGGER = {
    odaiko: ["X.....o.....|X..x........|X.....o.....|x..X.xX.....", "X.....x....o|X..X........|X.....x....o|X..X.xX.....", "X....xX.....|X..X..x.....|X....xX..x..|X..X.xX....."],
    taiko: ["x....ox....o|x..X.o......|x....ox..o.o|x..X.xX..o.o", "X.ox.ox..x.o|X.oX.ox.....|X.ox.ox..xoo|X.oX.xX..oxx", "X.ox.oX.ox.o|X.oX.oX.x...|X.ox.oX.oxxo|X.xX.xX.xxXX"],
    nagado: ["", "..o....oo...|.......o....|..o....oo..o|............", "..o..x..o..x|..o..x.x....|..o..x..oxoo|........o.x."],
    shime: ["o..x..o..x.o|o..x..o.....|o..x..o..xoo|o..X.xX..ooo", "x.ox.ox.ox.o|x.ox.ox.....|x.ox.oxoox.o|x.oX.xX..xxx", "x.oxoox.oxoo|x.oxoox.o...|x.oxooxooxoo|x.oX.xX.xxxx"],
    kane: ["X..x..X..x.o|X..x..X.....|X..x..X..x.o|X..X.xX.....", "X..x.oX..x.o|X..x.oX.....|X..x.oX..x.o|X..X.xX.....", "X..x.oX.ox.o|X..x.oX.....|X..x.oX.ox.o|X..X.xX....."],
  };
  const SWAY = {                                                                                                                  // broad, the clap on two and four
    odaiko: ["X.......o...|x....o......|X.......o...|x..o..o.....", "X.......x...|X....x......|X.......x...|X..x..X.....", "X....o..x...|X....x..x...|X....o..x...|X..x..X....."],
    taiko: ["......x....o|......x..o.o|......x....o|......x.....", "o.....X....o|o.....X..o.o|o.....X.oo.o|o..o..X.....", "x....oX..o.o|x..o.oX..oxo|x....oX..o.o|x..X..X....."],
    nagado: ["", "...o....o...|...o....o..o|...o....o...|...o........", "..oo.o..o..o|..oo.o..oo.o|..oo.o..o..o|..ox........"],
    shime: ["o.....o..x.o|o..x..o..x.o|o.....o..x.o|o..x.oo.....", "o..x.oo.ox.o|o..x.oo..xoo|o..x.oo.ox.o|o..x.oo.....", "x.ox.ox.ox.o|x.ox.ox.oxoo|x.ox.ox.ox.o|x.ox.ox....."],
    kane: ["x..X..x..X..|x..X..x..X.o|x..X..x..X..|x..X..x.....", "x..X.ox..X.o|x..X.ox..X.o|x..X.ox..X.o|x..X.ox.....", "x.oX.ox.oX.o|x.oX.ox.oX.o|x.oX.ox.oX.o|x..X..x....."],
  };
  const CLAP = "X..X..X.....|X..X..X.....|X..X..X..X..|X..X..X.....";                                                              // san-san-nana: three, three, seven
  const COME_BACK = "|||.........xxX";                                                                                             // after the drinking song

  const SEAT = {
    shinobue: [0.3, 0.4], kane: [0.5, 0.25], shime: [0.38, 0.18], odaiko: [0, 0.3], taiko: [-0.12, 0.22], nagado: [0.25, 0.2], hyoshigi: [-0.5, 0.3], shamisen: [-0.35, 0.2], cymbal: [0.15, 0.3],
    trombone: [-0.2, 0.28], brass: [-0.3, 0.25], horn: [0.2, 0.38], cellospic: [0.1, 0.18], bass: [0, 0.15], strings: [-0.1, 0.3, { attack: 0.03 }],
  };

  function band(S, bpm, count, volume, vols) {
    S.tempo(bpm); S.meter(4); S.bars(count); S.volume(volume);
    const b = {}, part = (inst, vol, pan, echo, more) => S.part(inst, { vol, pan, echo, ...more });
    for (const [inst, vol] of Object.entries(vols)) if (SEAT[inst]) b[inst] = part(inst, vol, ...SEAT[inst]);
    if (vols.pad) b.pads = part("strings", vols.pad, 0.25, 0.4, { attack: 0.2, release: 0.5 });
    if (vols.second) b.second = part("strings", vols.second, 0.35, 0.35, { attack: 0.03 });
    b.sing = (who, bar, text, vel = 0.7, o = {}) => b[who].play(bar, text, { step: T, vel, ...o });
    b.hit = (who, bar, text, o = {}) => text.split("|").forEach((t, i) => t && b[who].hits([].concat(bar).map((x) => x + i), t, { step: T, ...o }));
    // one phrase of a groove for the whole kit; `leave` names the drums that keep silent
    b.groove = (bar, book, weight, leave = "", vel = 1) => { for (const d of Object.keys(book)) if (b[d] && !leave.includes(d)) b.hit(d, bar, book[d][weight], { vel }); };
    // a figure of twelve steps with letters for the notes of the chord; four figures take turns
    b.figure = (who, column, bar, chords, shapes, vel, o = {}) => chords.forEach((pair, i) => b.sing(who, bar + i,
      shapes[i % shapes.length].split(" ").map((w, k) => w.replace(/[a-e]/g, (x) => CHORD[pair[k < (pair[2] ? 3 : 6) ? 0 : 1]][column].split(" ")["abcde".indexOf(x)])).join(" "), vel, o));
    b.held = (who, column, bar, chords, vel, o = {}) => chords.forEach(([x, y, stamp], i) => b.sing(who, bar + i, x === y ? `${CHORD[x][column]}:12` : `${CHORD[x][column]}:${stamp ? 3 : 6} ${CHORD[y][column]}:${stamp ? 9 : 6}`, vel, o));
    b.swell = (bar, vel) => b.cymbal.note(0, bar * 4 - 2 * bpm / 60, "swell", 4, { vel });
    b.hic = (bar, vel = 0.6) => { b.sing("shinobue", bar, ".:11 B6^", vel); if (b.hyoshigi) b.hyoshigi.hits(bar, "...........x", { step: T, vel }); };
    return b;
  }
  /* Accompaniment in the same four gestures as the drums */
  const PLUCK = ["a! . c e . . d! c b . . a", "a! . b e! . b d . . . . .", "a! . c e . . d! c b . c d", "a . b c! . c c! . . . a, b,"];
  const STRUM = ["a . . c+e . c . . . c+e . b", "a . . c+e . c d . b c+e . c", "a . . c+e . c . . . c+e . b", "a . . c+e . c a . . . . ."];
  const STEP = ["a! . . . . a b! . . . . d", "a! . . a! . . b . . . . .", "a! . . . . a b! . . . . d", "a! . . a! . a a! . . . . ."];
  const WALK = ["a! . a, b . a, c! . b, a . d", "a! . a, a! . b, c . . . . .", "a! . a, b . a, c! . b, a . d", "a! . a, a! . a a! . . . b d"];
  const STAMP = ["a! a, a, b . a, c! b, a, b . d", "a! a, a, a! . b, c! . a . . .", "a! a, a, b . a, c! b, a, b c d", "a! a, a, a! . a a! . b c b d"];
  const ROLL = ["a! . . b . c a . . b . d", "a! . . b . c a . b c . d", "a! . . b . c a . . b . d", "a! . . b . c a! . . . . ."], ROLL2 = ["a! . a, b . c a! . a, b . d", "a! . a, b . c a! . b, c . d", "a! . a, b . c a! . a, b . d", "a! . a, b . c a! . . . b d"];
  const STAB1 = ".:12 | .:3 B2+F#3! .:8 | .:12 | C3+G3! . . B2+F#3! . B2+F#3 B2+F#3! .:5", STAB2 = ".:12 | .:3 E3+B3! .:2 D3+A3 .:5 | .:12 | A2+E3! . . B2+F#3! . B2+F#3 B2+F#3! .:5";
  const PUSH1 = ".:8 F#3+B3 . . F#3+B3 | .:3 B2+F#3! .:2 E3+A3 .:5 | .:8 G3+D4 . . G3+D4 | C3+G3! . . B2+F#3! . B2+F#3 B2+F#3! .:5", PUSH2 = ".:8 F#3+B3 . . F#3+B3 | .:3 E3+B3! .:2 D3+A3 .:5 | .:8 G3+C4 . . G3+C4 | A2+E3! . . B2+F#3! . B2+F#3 B2+F#3! .:5";
  const pickOf = (pass, ...choices) => choices[pass % choices.length];

  /* ---------- N5: lanterns on the far mountain. The wind brings the festival and takes it away; somebody near has a shamisen and a cup ---------- */
  function afar(S, pass) {
    const b = band(S, 80, 20, 1.3, { shamisen: 0.85, horn: 0.65, bass: 0.45, cymbal: 0.3, pad: 0.3 });
    b.shinobue = S.part("shinobue", { vol: 0.5, pan: 0.35, echo: 0.5, tone: 4200 }); b.kane = S.part("kane", { vol: 0.42, pan: 0.45, echo: 0.5, tone: 5000 });
    b.shime = S.part("shime", { vol: 0.42, pan: 0.3, echo: 0.5, tone: 3000 }); b.odaiko = S.part("odaiko", { vol: 0.52, pan: 0, echo: 0.5, tone: 1200 });
    b.cymbal.note(0, 0, "soft", 4, { vel: 0.5 });
    b.hit("odaiko", 0, "X.......o...|x..x........|x.......o...|x..x.ox.....", { vel: 0.9 });
    for (const bar of [4, 8, 16]) b.groove(bar, SWAGGER, 0, bar === 8 ? "" : "shime", bar === 8 ? 0.95 : 0.8);
    b.hit("kane", 0, "x..o.ox..o.o|x..o.ox.....|x..o.ox..o.o|x..x.ox.....", { cres: [0.7, 1] }); b.hit("kane", 12, "o..x..o..x..|o..x..o..x..|o..x..o..x..|o..x..o.....", { vel: 0.8 });
    b.hit("shime", 12, "|......o....o|......o..o.o|......o....."); b.hit("shime", 16, SWAGGER.shime[0], { vel: 0.8 }); b.hit("odaiko", 12, "x...........|x.......o...|x...........|x.....o.....", { vel: 0.8 });
    // a growl on the shamisen; the flute hiccups far away
    b.sing("shamisen", 0, pass % 2 ? "B3!:5 B3 D4:2 B3 C4!:3 | B3 .:11 | .:12 | E4 D4 C4 B3! . B3 B3! .:5" : "B3! .:4 B3 D4 . B3 C4! . . | B3 .:11 | B3! .:4 B3 D4 . E4 F#4! . . | E4 D4 C4 B3! . B3 B3! .:5", 0.6);
    b.hic([1], 0.5);
    // the theme in two halves
    const [one, two] = pickOf(pass, ["shinobue", "shinobue"], ["shinobue", "shamisen"], ["shamisen", "shinobue"], ["horn", "shinobue"]), up = { shinobue: 1, shamisen: -1, horn: -1 };
    b.sing(one, 4, oct(A1, up[one]), 0.62); b.sing(two, 8, oct(A2, up[two]), 0.66);
    if (one !== "shamisen") b.sing("shamisen", 4, "B3 .:5 F#4, . . D4, . . | B3 .:11 | B3 .:5 G4, . . D4, . . | C4 . . B3! . B3 B3 .:5", 0.5);
    if (two !== "shamisen") b.sing("shamisen", 8, "B3 .:5 F#4, . . D4, . . | B3 . . E4 .:8 | B3 .:2 E4, .:2 G4 .:2 E4, .:2 | A3 . . B3! . B3 B3 .:2 B3, D4, E4,", 0.52);
    b.held("bass", 3, 4, chA1, 0.5); b.held("bass", 3, 8, chA2, 0.55); b.held("bass", 3, 12, chD1, 0.55); b.held("bass", 3, 16, chA2, 0.5);
    // the drinking song, half remembered
    if (pass % 2) { b.sing("shamisen", 12, oct(D1, -1).replace(/!/g, ""), 0.6); b.sing("horn", 12, U1, 0.45); }
    else { b.sing("horn", 12, oct(D1, -1), 0.6); b.figure("shamisen", 1, 12, chD1, ["a . . . . c . . . e . c", "a . . . . c . . b c . .", "a . . . . c . . . e . c", "a . . c . . a . . . . ."], 0.45); }
    b.held("pads", 2, 12, chD1, 0.5, { cres: [0.8, 1.1] }); b.held("pads", 2, 16, chA2.slice(0, 3), 0.45);
    // both together: he plays the call, the mountain answers
    const [call, answer] = A2.split(/(?<=\.:3) \| (?=G5!)/);
    b.sing(pass === 2 ? "horn" : "shamisen", 16, grace(oct(call, -1)), 0.62); b.sing("shinobue", 18, oct(answer, 1), 0.6); b.hic([17], 0.5);
    b.sing("shamisen", 18, ".:12 | A3 . . B3! . B3 B3 .:5", 0.5);
  }

  /* ---------- N4: among the lanterns. Shamisen, flute and bell close by; from below something growls along ---------- */
  function street(S, pass) {
    const b = band(S, 96, 24, 0.89, { shinobue: 0.74, kane: 0.45, shime: 0.52, odaiko: 0.62, taiko: 0.55, hyoshigi: 0.4, shamisen: 0.72, horn: 0.7, trombone: 0.6, cellospic: 0.6, bass: 0.5, cymbal: 0.35, pad: 0.32, strings: 0.7 });
    b.cymbal.note([0, 12], 0, "soft", 4, { vel: 0.7 }); b.swell(12, 0.4); b.swell(20, 0.45);
    for (const bar of [0, 4, 8, 20]) b.groove(bar, SWAGGER, 0, bar ? "" : "shime");
    for (const bar of [12, 16]) b.groove(bar, SWAY, 0); b.hit("hyoshigi", [12], "...x.....x..|...x.....x..|...x.....x..|...x........", { vel: 0.8 }); b.hit("shime", 19, ".......oxoxx"); b.hit("taiko", 19, ".......o.x.x");
    // the shamisen sets the swagger, the king clears his throat, and somebody mocks him
    b.figure("shamisen", 1, 0, chKing, PLUCK, 0.62); b.sing("trombone", 0, GROWL.replace("F3!~", "F#3!~"), 0.62); b.sing("shinobue", 0, oct(MOCK, pass % 2), 0.5);
    b.figure("cellospic", 0, 0, chKing, STEP, 0.6);
    // theme
    for (const [bar, ch] of [[4, chA1], [8, chA2], [20, chA2]]) { b.figure("cellospic", 0, bar, ch, STEP, 0.65); b.held("bass", 3, bar, ch, 0.5); }
    const lead = pass === 2 ? "shamisen" : "shinobue";
    if (lead === "shinobue") { b.sing("shinobue", 4, pass ? grace(oct(A1, 1)) : oct(A1, 1), 0.7); b.hic([5], 0.55); b.figure("shamisen", 1, 4, chA1, PLUCK, 0.5); } else { b.sing("shamisen", 4, oct(A1, -1), 0.8); b.sing("shinobue", 4, HA1, 0.5); }
    if (pass % 2) { b.sing("horn", 8, oct(A2, -1), 0.72); b.sing("shinobue", 8, HA2, 0.52); } else { b.sing("shinobue", 8, oct(A2, 1), 0.72); b.sing("horn", 8, K2, 0.5); }
    b.figure("shamisen", 1, 8, chA2, PLUCK, 0.5); b.sing("trombone", 8, ".:12 | .:9 F#3 E3 D3 | .:12 | .:3 B2! . B2 B2! .:5", 0.55);
    // the drinking song
    b.sing(pass === 1 ? "shinobue" : "strings", 12, pass === 1 ? oct(D1, 1) : D1, 0.66); b.sing("strings", 16, D2, 0.7); if (pass === 3) b.sing("shinobue", 16, oct(D2, 1), 0.55); else b.sing("shinobue", 16, HO2, 0.5);
    b.sing("horn", 12, U1, 0.55); b.sing("horn", 16, U2, 0.6); b.figure("shamisen", 1, 12, chD1, STRUM, 0.5); b.figure("shamisen", 1, 16, chD2, STRUM, 0.55);
    b.figure("cellospic", 0, 12, chD1, ROLL, 0.55); b.figure("cellospic", 0, 16, chD2, ROLL, 0.6); b.held("bass", 3, 12, chD1, 0.55); b.held("bass", 3, 16, chD2, 0.58); b.held("pads", 2, 16, chD2, 0.55);
    // and once more, together
    b.sing("shinobue", 20, oct(A2, 1), 0.75); b.sing("shamisen", 20, oct(A2, -1), 0.72); b.sing("horn", 20, K2, 0.6);
  }

  /* ---------- N3: in the crowd. Three-three-seven, everybody claps; strings take the tune, all sing arm in arm ---------- */
  function crowd(S, pass) {
    const b = band(S, 110, 32, 0.9, { shinobue: 0.8, kane: 0.46, shime: 0.56, odaiko: 0.68, taiko: 0.6, nagado: 0.55, hyoshigi: 0.55, shamisen: 0.68, horn: 0.75, trombone: 0.75, brass: 0.65, cellospic: 0.62, bass: 0.55, cymbal: 0.4, pad: 0.34, strings: 0.85 });
    b.cymbal.note([0, 24], 0, "crash", 4, { vel: 0.6 }); b.cymbal.note([4, 12], 0, "soft", 4, { vel: 0.7 }); b.swell(4, 0.4); b.swell(12, 0.45); b.swell(24, 0.6); b.swell(32, 0.5);
    // 0-3 and 20-23: the clapping; in its holes the small drums, the flute, the hiccup
    for (const bar of [0, 20]) { b.hit("hyoshigi", bar, CLAP); b.hit("nagado", bar, CLAP, { vel: 0.85 }); b.hit("odaiko", bar, "X...........|X...........|X.....x.....|X..X..X....."); b.hit("kane", bar, SWAY.kane[1]); }
    b.hit("shime", 0, "o..o.oo..xxx|o..o.oo.....|o.oo.oo.oo.o|x..x..x.oxxx"); b.hit("shime", 20, ".........xxx|.........xox|o.oo.oo.ooxo|x..x..x....."); b.hit("taiko", 0, "|||.........oxx"); b.hit("taiko", 20, pass % 2 ? "...o.o...X.X|.........xxX|x.ox.ox.ox.o|X..X..X....." : ".........X.X|...o.o...X.X|x.ox.ox.ox.o|X..X..X.....");
    b.figure("shamisen", 1, 0, chKing, PLUCK, 0.65); b.figure("cellospic", 0, 0, chKing, STEP, 0.65); b.sing("trombone", 0, GROWL, 0.6);
    b.sing("shamisen", 20, pass % 2 ? "B3! . . B3! . . B3! .:2 B4 A4 F#4 | E4! . . E4! . . E4! .:5 | D4! . D4 E4! . E4 F#4! . F#4 A4! . A4 | B4! . . C5! . . B4! .:5" : "B3! . . B3! . . B3! .:2 F#4 E4 D4 | B3! . . B3! . . B3! .:5 | D4! . D4 E4! . E4 F#4! . F#4 G4! . G4 | F#4! . . C4! . . B3! .:5", 0.72);
    b.sing("brass", 20, "B2! . . B2! . . B2! .:5 | B2! . . B2! . . B2! .:5 | D3! . . E3! . . F#3! . . G3! . . | F#3! . . C3! . . B2! .:5", 0.62, { cres: [0.8, 1.1] }); b.hic([21], 0.65); b.hic([23], 0.7);
    // theme
    for (const bar of [4, 8, 24, 28]) b.groove(bar, SWAGGER, bar === 4 ? 0 : 1);
    for (const [bar, ch, stab] of [[4, chA1, STAB1], [8, chA2, STAB2], [24, chA1, STAB1], [28, chA2, STAB2]]) { b.figure("cellospic", 0, bar, ch, bar === 4 ? STEP : WALK, 0.66); b.held("bass", 3, bar, ch, 0.55); b.sing("brass", bar, stab, 0.6); }
    const [one, two] = pickOf(pass, ["strings", "strings"], ["shinobue", "strings"], ["shamisen", "strings"], ["strings", "horn"]), up = { strings: 0, shinobue: 1, shamisen: -1, horn: -1 };
    b.sing(one, 4, one === "strings" ? A1 : grace(oct(A1, up[one])), 0.76); b.sing(two, 8, oct(A2, up[two]), 0.78);
    if (one !== "shamisen") b.figure("shamisen", 1, 4, chA1, PLUCK, 0.52); b.figure("shamisen", 1, 8, chA2, PLUCK, 0.55);
    if (one !== "shinobue") b.sing("shinobue", 4, HA1, 0.56); b.sing("shinobue", 8, HA2, 0.58); b.sing("horn", 4, K1, 0.52); if (two !== "horn") b.sing("horn", 8, K2, 0.55);
    // the drinking song: horns, then everybody
    for (const bar of [12, 16]) b.groove(bar, SWAY, 1); b.hit("hyoshigi", [12, 16], "...x.....x..|...x.....x..|...x.....x..|...x........", { vel: 0.8 });
    if (pass === 2) b.sing("shinobue", 12, oct(D1, 1), 0.65); else { b.sing("horn", 12, oct(D1, -1), 0.78); b.sing("shinobue", 12, HO1, 0.52); }
    b.sing("strings", 16, D2, 0.8); b.sing("shinobue", 16, pass % 2 ? oct(D2, 1) : HO2, 0.55); b.sing("horn", 16, U2, 0.65); b.sing("trombone", 12, "E3:9 B2:3 | G2:9 B2:3 | D3:9 F#3:3 | E3:6 D3:3 .:3", 0.5); b.sing("trombone", 16, "E3:9 E3:3 | D3:9 F#3:3 | C3:9 E3:3 | E3:6 F#3:3 .:3", 0.55);
    b.figure("shamisen", 1, 12, chD1, STRUM, 0.55); b.figure("shamisen", 1, 16, chD2, STRUM, 0.58); b.figure("cellospic", 0, 12, chD1, ROLL, 0.6); b.figure("cellospic", 0, 16, chD2, ROLL2, 0.62);
    b.held("bass", 3, 12, chD1, 0.58); b.held("bass", 3, 16, chD2, 0.6); b.held("pads", 2, 12, chD1, 0.55); b.held("pads", 2, 16, chD2, 0.6);
    // the theme again: strings and shamisen, trombones below for the first time
    b.sing("strings", 24, A1, 0.8); b.sing("strings", 28, A2, 0.84); b.sing("shamisen", 24, oct(A1 + " | " + A2, -1), 0.75); b.sing("horn", 24, K1, 0.6); b.sing("trombone", 28, oct(A2, -2), 0.6);
    b.sing("shinobue", 24, pass % 2 ? oct(A1, 1) : HA1, 0.62); b.sing("shinobue", 28, pass % 2 ? HA2 : oct(A2, 1), 0.62);
  }

  /* Four stumbles of three beats and one bar to stand still: the same for N2 and N1 */
  function stagger(b, bar, vel, second) {
    CELLS.forEach((c, i) => {
      const at = bar + i * 0.75, [r, f, o] = CHORD[c][0].split(" "), v = vel * (0.88 + i * 0.05);
      b.sing("cellospic", at, `${r}! . ${r}, ${f} . ${r}, ${o}! . .`, v); b.sing("bass", at, `${CHORD[c][3]}:8`, v * 0.85); b.sing("brass", at, `${["B2+F#3", "D3+A3", "E3+B3", "G3+D4"][i]}! .:5 ${["B2+F#3", "D3+A3", "E3+B3", "G3+D4"][i]}! . .`, v * 0.95);
      b.hit("odaiko", at, "X.....X.."); b.hit("taiko", at, ["X.ox.oX..", "X.ox.oX.x", "X.ox.xX.x", "XoxXoxX.X"][i]); b.hit("shime", at, ["x.ox.ox..", "x.ox.ox.o", "x.oxoox.x", "xooxoox.x"][i]); b.hit("kane", at, "X..x.oX..");
    });
    b.sing("strings", bar, STAGGER, vel, { cres: [0.88, 1.12] }); if (second) b.sing("second", bar, STAGGER_H, vel * 0.85, { cres: [0.88, 1.12] });
    b.sing("horn", bar, oct(STAGGER, -1), vel * 0.85); b.sing("shamisen", bar, oct(STAGGER, -1), vel);
    b.sing("cellospic", bar + 3, "C3! B2 A2 G2! F#2 E2 C2! .:5", vel); b.sing("brass", bar + 3, "C3+G3! . . C3+G3! . . C3+G3! .:5", vel); b.hit("odaiko", bar + 3, "X..X..X....."); b.hit("taiko", bar + 3, "XxxXxxX....."); b.hit("shime", bar + 3, "xxxxxxX....."); b.hic([bar + 3], 0.8);
  }

  /* ---------- N2: the king rises. Low brass on the theme, brass stamps; he sways, he staggers, and stands ---------- */
  function rises(S, pass) {
    const b = band(S, 124, 32, 0.85, { shinobue: 0.85, kane: 0.47, shime: 0.6, odaiko: 0.74, taiko: 0.66, nagado: 0.55, hyoshigi: 0.55, shamisen: 0.68, horn: 0.8, trombone: 0.95, brass: 0.75, cellospic: 0.66, bass: 0.6, cymbal: 0.45, pad: 0.36, strings: 0.95, second: 0.6 });
    b.cymbal.note([0, 12, 24], 0, "crash", 4, { vel: 0.65 }); b.cymbal.note([4], 0, "soft", 4, { vel: 0.7 }); b.swell(4, 0.45); b.swell(12, 0.5); b.swell(20, 0.5); b.swell(32, 0.55);
    // 0-3: he speaks, and nobody but the flute dares to answer
    b.hit("odaiko", 0, "X.....x..X..|X...........|X.....x..X..|X..X.xX....."); b.hit("taiko", 0, "X....ox..X..|X...o.oxo...|X....ox..X..|X..X.xX.xxXX"); b.hit("shime", 0, "o..o..o..o..|o..o.oo.ooxo|o..o..o..o.o|...x.xx.xxxx"); b.hit("kane", 0, "X.....X.....|X..x.oX..x.o|X.....X.....|X..X.xX.....");
    b.sing("trombone", 0, GROWL, 0.78); b.sing("horn", 0, oct(GROWL, 1), 0.55); b.sing("brass", 0, "B2! .:8 C3! .:2 | B2! .:11 | B2! .:8 F3! .:2 | C3 . . B2! . B2 B2! .:5", 0.68); b.sing("shinobue", 0, oct(MOCK, pass % 2), 0.62); b.figure("cellospic", 0, 0, chKing, STEP, 0.7); b.held("bass", 3, 0, chKing, 0.6);
    b.sing("shamisen", [1], ".:6 B3 D4 E4 F#4 A4 B4", 0.65);
    // 4-11: the theme from below
    for (const bar of [4, 8, 24, 28]) b.groove(bar, SWAGGER, bar < 28 ? 1 : 2);
    for (const [bar, ch, stab] of [[4, chA1, STAB1], [8, chA2, STAB2], [24, chA1, PUSH1], [28, chA2, PUSH2]]) { b.figure("cellospic", 0, bar, ch, WALK, 0.74); b.held("bass", 3, bar, ch, 0.6); b.sing("brass", bar, stab, 0.66); }
    b.sing("trombone", 4, oct(A1, -2), 0.92); b.sing("horn", 4, oct(A1, -1), 0.55); b.sing("shinobue", 4, HA1, 0.6); b.figure("shamisen", 1, 4, chA1, PLUCK, 0.58);
    if (pass % 2) { b.sing("horn", 8, oct(A2, -1), 0.8); b.sing("trombone", 8, oct(A2, -2), 0.85); b.sing("shinobue", 8, HA2, 0.62); } else { b.sing("strings", 8, A2, 0.82); b.sing("horn", 8, K2, 0.62); b.sing("shinobue", 8, pass ? oct(A2, 1) : HA2, 0.6); b.sing("trombone", 8, ".:7 F#3 E3 D3! . . | .:12 | .:7 E3 D3 C3! . . | .:3 B2! . B2 B2! .:5", 0.68); }
    b.figure("shamisen", 1, 8, chA2, PLUCK, 0.6);
    // 12-19: the drinking song, broad
    const quiet = pass === 3;                                                                                    // the last round begins almost alone
    b.groove(12, SWAY, quiet ? 0 : 1); b.groove(16, SWAY, 2); b.hit("taiko", 16, COME_BACK, { vel: 0.7 }); b.hit("hyoshigi", [12, 16], "...x.....x..|...x.....x..|...x.....x..|...x........", { vel: 0.8 });
    if (pass === 1) { b.sing("horn", 12, oct(D1, -1), 0.8); b.sing("strings", 12, oct(U1, 1), 0.6); } else { b.sing("strings", 12, D1, 0.8); b.sing("horn", 12, U1, 0.65); }
    b.sing("strings", 16, D2, 0.86); b.sing("horn", 16, pass === 3 ? oct(D2, -1) : U2, 0.7); b.sing("shinobue", 12, pass === 2 ? oct(D1, 1) : HO1, 0.58); b.sing("shinobue", 16, pass === 2 ? HO2 : oct(D2, 1), 0.6);
    if (!quiet) b.sing("trombone", 12, "E3:9 B2:3 | G2:9 B2:3 | D3:9 F#3:3 | E3:6 D3:3 .:3", 0.55); b.sing("trombone", 16, "E3:9 E3:3 | D3:9 F#3:3 | C3:9 E3:3 | E3:6 F#3:3 .:3", 0.6);
    b.figure("shamisen", 1, 12, chD1, STRUM, 0.58); b.figure("shamisen", 1, 16, chD2, STRUM, 0.6); b.figure("cellospic", 0, 12, chD1, ROLL2, 0.66); b.figure("cellospic", 0, 16, chD2, ROLL2, 0.7);
    b.held("bass", 3, 12, chD1, 0.62); b.held("bass", 3, 16, chD2, 0.65); if (!quiet) b.held("pads", 2, 12, chD1, 0.55); b.held("pads", 2, 16, chD2, 0.6);
    // 20-23, and home
    stagger(b, 20, 0.78);
    b.sing("strings", 24, A1 + " | " + A2, 0.86); b.sing("second", 28, H2, 0.72); b.sing("shamisen", 24, oct(A1 + " | " + A2, -1), 0.78); b.sing("trombone", 28, oct(A2, -2), 0.75); b.sing("horn", 24, K1 + " | " + K2, 0.68);
    b.sing("trombone", 24, ".:7 F#3 E3 D3! . . | .:3 B2! .:8 | .:7 B3 A3 G3! . . | .:3 B2! . B2 B2! .:5", 0.68); b.sing("shinobue", 24, pass % 2 ? oct(A1, 1) + " | " + HA2 : HA1 + " | " + oct(A2, 1), 0.68);
  }

  /* ---------- N1: the king dances, and the mountain with him ---------- */
  function dances(S, pass) {
    const b = band(S, 138, 36, 0.8, { shinobue: 0.92, kane: 0.5, shime: 0.64, odaiko: 0.84, taiko: 0.72, nagado: 0.6, hyoshigi: 0.6, shamisen: 0.68, horn: 0.85, trombone: 1.1, brass: 0.85, cellospic: 0.7, bass: 0.62, cymbal: 0.55, pad: 0.38, strings: 1.05, second: 0.7 });
    b.cymbal.note([0, 8, 20, 28, 32], 0, "crash", 4, { vel: 0.7 }); b.cymbal.note([4, 16], 0, "soft", 4, { vel: 0.7 }); b.swell(8, 0.5); b.swell(20, 0.6); b.swell(36, 0.6);
    // the theme, at the beginning and at the end
    for (const bar of [0, 4, 28, 32]) b.groove(bar, SWAGGER, bar ? 2 : 1);
    for (const [bar, ch, push] of [[0, chA1, PUSH1], [4, chA2, PUSH2], [28, chA1, PUSH1], [32, chA2, PUSH2]]) { b.figure("cellospic", 0, bar, ch, bar ? STAMP : WALK, 0.76); b.held("bass", 3, bar, ch, 0.65); b.sing("brass", bar, push, 0.7); }
    b.sing("trombone", 0, oct(A1, -2), 0.82); b.sing("trombone", 4, oct(A2, -2), 0.8); b.figure("shamisen", 1, 0, chA1, PLUCK, 0.7);
    if (pass % 2) { b.sing("horn", 0, oct(A1, -1), 0.75); b.sing("shinobue", 0, HA1, 0.72); } else { b.sing("strings", 0, A1, 0.8); b.sing("shinobue", 0, HA1, 0.68); b.sing("horn", 0, K1, 0.7); }
    b.sing("strings", 4, A2, 0.86); b.sing("second", 4, H2, 0.7); b.sing("horn", 4, K2, 0.7); b.sing("shamisen", 4, oct(A2, -1), 0.8); b.sing("shinobue", 4, pass === 2 ? oct(A2, 1) : HA2, 0.7);
    // 8-15: the drinking song, roared
    const quiet = pass === 3;
    b.groove(8, SWAY, quiet ? 0 : 2); b.groove(12, SWAY, 2); b.hit("taiko", 12, COME_BACK, { vel: 0.7 }); b.hit("hyoshigi", [8, 12], "...x.....x..|...x.....x..|...x.....x..|...x........", { vel: 0.85 });
    if (pass % 2) { b.sing("horn", 8, oct(D1, -1), 0.88); if (!quiet) b.sing("strings", 8, oct(U1, 1), 0.65); } else { b.sing("strings", 8, D1, 0.85); b.sing("horn", 8, U1, 0.72); }
    b.sing("strings", 12, D2, 0.9); b.sing("horn", 12, pass === 3 ? U2 : oct(D2, -1), 0.8); b.sing("shinobue", 8, pass === 2 ? oct(D1, 1) : HO1, 0.65); b.sing("shinobue", 12, pass === 2 ? HO2 : oct(D2, 1), 0.66);
    if (!quiet) b.sing("trombone", 8, "E3:9 B2:3 | G2:9 B2:3 | D3:9 F#3:3 | E3:6 D3:3 .:3", 0.62); b.sing("trombone", 12, "E3:9 E3:3 | D3:9 F#3:3 | C3:9 E3:3 | E3:6 F#3:3 .:3", 0.68);
    b.figure("shamisen", 1, 8, chD1, STRUM, 0.65); b.figure("shamisen", 1, 12, chD2, STRUM, 0.68); b.figure("cellospic", 0, 8, chD1, ROLL2, 0.7); b.figure("cellospic", 0, 12, chD2, ROLL2, 0.74);
    b.held("bass", 3, 8, chD1, 0.65); b.held("bass", 3, 12, chD2, 0.68); if (!quiet) b.held("pads", 2, 8, chD1, 0.6); b.held("pads", 2, 12, chD2, 0.65);
    // 16-19: only drums and hands, three-three-seven, a different joke in every hole
    b.hit("hyoshigi", 16, CLAP); b.hit("nagado", 16, CLAP); b.hit("odaiko", 16, "X..X..X.....|X..X..X.....|X..x..X..x..|X..X..X....."); b.hit("kane", 16, SWAY.kane[2]);
    b.hit("taiko", 16, pickOf(pass, "o..o..o..XxX|o..o..o.....|X.ox.oX.oxoo|X..X..X..XxX", "o..o..o.xXxX|o..o..o..X.X|X.oxooX.oxoo|X..X..X.....")); b.hit("shime", 16, pickOf(pass, "xooxoox.....|xooxoox..xxX|xooxooxooxoo|x..x..x..xxx", "xooxoox..xxx|xooxoox.....|xooxooxooxoo|x..x..x....."));
    b.sing("shamisen", 16, "B3! . . B3! . . B3! .:2 F#4 E4 D4 | B3! . . B3! . . B3! .:5 | D4! . D4 E4! . E4 F#4! . F#4 A4! . A4 | B4! . . C5! . . B4! .:5", 0.78); b.sing("brass", 18, "D3! . . E3! . . F#3! . . A3! . . | B3! . . C4! . . B3! .:5", 0.68); b.hic(pass % 2 ? [19] : [17], 0.8);
    // 20-23: he growls, half as fast, the small drums run round his feet
    b.hit("odaiko", 20, "X.....x..X..|X.......x...|X.....x..X..|X..X.xX....."); b.hit("taiko", 20, "X.....x..X..|X..o.oX.....|X.....x..X..|X..X.xX.xXxX"); b.hit("shime", 20, "o..x..o..x..|o..x.oo.oxxo|o..x..o..x.o|x..x.xx.xxxx"); b.hit("nagado", 20, "|....xoxxo...||"); b.hit("kane", 20, "X.....X.....|X..x.oX..x.o|X.....X.....|X..X.xX.....");
    b.sing("trombone", 20, GROWL, 0.88); b.sing("horn", 20, oct(GROWL, 1), 0.7); b.sing("brass", 20, "B2! .:8 C3! .:2 | B2! .:11 | B2! .:8 F3! .:2 | C3 . . B2! . B2 B2! .:5", 0.76); b.sing("shinobue", 20, oct(MOCK, 1), 0.75); b.sing("shamisen", 20, MOCK.replace(/([A-G]#?)5/g, "$14"), 0.75); b.figure("cellospic", 0, 20, chKing, STEP, 0.78); b.held("bass", 3, 20, chKing, 0.66);
    b.sing("strings", 20, "B4:12 | .:12 | B4:9 F5!~:3 | E5 D5 C5 B4! . B4 B4! .:5", 0.6);
    // 24-27: he staggers. 28-35: the whole band, in four octaves
    stagger(b, 24, 0.84, true); b.sing("trombone", 24, "B2:8 . D3:8 . E3:8 . G3:8 . C4! B3 A3 G3! F#3 E3 C3! .:5", 0.72);
    b.sing("strings", 28, A1 + " | " + A2, 0.92); b.sing("second", 28, H1 + " | " + H2, 0.78); b.sing("trombone", 28, oct(A1 + " | " + A2, -2), 0.82); b.sing("horn", 28, pass % 2 ? K1 + " | " + oct(A2, -1) : oct(A1, -1) + " | " + K2, 0.8);
    b.sing("shamisen", 28, oct(A1 + " | " + A2, -1), 0.85); b.sing("shinobue", 28, pass % 2 ? HA1 + " | " + oct(A2, 1) : oct(A1, 1) + " | " + HA2, 0.78);
  }

  defineSong("shuten", {
    title: "酒呑 · The Drunken King", space: { size: 1.9, bright: 0.6 },
    write(S, level, pass) { [afar, street, crowd, rises, dances][level](S, pass); },
  });
})();
