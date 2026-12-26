/* 雷神, the Thunder God. Wild, quick, playful, dangerous: he beats a ring of drums.
   Idea: everything grows out of three strokes, 3+3+2. The theme knocks twice and leaps (don-don DAN), its first half
   ends with the thunderbolt, B - F - E, struck by everyone together. The drums talk: a deep one asks, small ones answer,
   and runs go round the ring from left to right. E miyako-bushi (E F A B C), opened by G and D in the second tune.
   Harmony of the theme: E | G | A F G-A | B F E ‖ E | C-G | A G F | E.    Second tune: C | G | C | D | F | E | F | B.
   N5 a storm far away, N4 first dance, N3 the ring closes, N2 the god arrives, N1 the full storm. */
"use strict";
(() => {
  /* ---------- Motifs ---------- */
  const oct = (text, n) => text.replace(/([A-G][#b]?)(\d)/g, (_, k, o) => k + (Number(o) + n));
  const ASK = "E4! E4 . B4! - . A4 B4 | D5! - . B4 - - A4 G4 | A4! A4 . C5! - . B4 A4 | B4! - . F4! - - E4! -";
  const REPLY = "E4! E4 . B4! - . A4 B4 | E5! - . D5 - - B4 A4 | C5! C5 . B4! - . A4 F4 | E4! - - - - . . .";
  const REPLY_HIGH = "E5! E5 . B5! - . A5 B5 | D6! - . C6 - - B5 A5 | C6! C6 . B5! - . A5 F5 | E5! - - - - . . .";
  const COUNTER = "B5 - - - G5 - - - | D5 - - - G5 - - - | E5 - - - F5 - - - | B5! - . F5! - - E5! -";            // falls while the theme climbs
  const COUNTER2 = "G5 - - - E5 - - - | G5 - - - - - E5 - | E5 - - D5 - - C5 - | B4 - - - - . . .";
  const SONG = "E5! - - - - D5 B4 D5 | B4 - - - - - A4 B4 | G4 - - - A4 - B4 - | A4 - - - - - - - |"             // the second tune, long breaths
    + " C5! - - - - B4 A4 C5 | B4 - - - - - A4 G4 | A4 - - - F4 - A4 - | B4 - - - - - - .";
  const UNDER_SONG = "G3 - - - - - E3 G3 | D4 - - - - - B3 - | E4 - - - D4 - - - | A3 - - - D4 - - - |"
    + " A3 - - - - - C4 - | G3 - - - B3 - - - | C4 - - - A3 - - - | B3 - - - - - - .";

  const sing = (text) => text.replace(/(B\d)! -/g, "$1~! -");                                                         // the flute slides up into the leap

  /* The shamisen riff, 3+3+3+3+4 sixteenths, one bar for every chord */
  const R = {
    E: "E3! . B3 E4! . B3 F4! . E4 B3! . A3 C4! . B3 .", e: "E3! . B3 E4! . B3 D4! . B3 A3! . G3 A3! F3 E3 .",
    G: "G3! . D4 G4! . D4 A4! . G4 D4! . B3 D4! . B3 .", C: "C3! . G3 C4! . G3 E4! . D4 B3! . G3 A3! . B3 .",
    D: "D3! . A3 D4! . A3 E4! . D4 A3! . G3 A3! . B3 .", F: "F3! . C4 F4! . C4 G4! . F4 C4! . A3 C4! . A3 .",
    up: "A3! . E4 A4! . E4 F4! . C4 A3! . C4 G4! . A4 .", down: "A3! . E4 A4! . E4 G4! . D4 B3! . D4 F4! . C4 .",
    bolt: "B3+B4! . . . . . F3+F4! . . . . . E3+E4! . . .", B: "B3! . E4 F4! . E4 B3! . E4 F4! . E4 B4! B4, B4 B4!",
  };
  const riff = (names) => names.split(" ").map((n) => R[n]).join(" | ");
  const UNDER_THEME = "E G up bolt E C down e", UNDER_TUNE = "C G C D F e F B";

  /* The low strings gallop in eighths over the same harmony */
  const run = (r, f, o, next) => `${r}! ${r}, ${f}, ${o}! ${f}, ${r}, ${r}! ${next}`;
  const LOW_THEME = [run("E2", "B2", "E3", "B2"), run("G2", "D3", "G3", "D3"), "A2! A2, E3, F2! F2, C3, G2! A2", "B2! . . F2! . . E2! .",
    run("E2", "B2", "E3", "D2"), "C2! C2, G2, C3! G2, C2, G2! G2", "A2! A2, E3, G2! G2, D3, F2! F2", run("E2", "B2", "E3", "D2")].join(" | ");
  const LOW_TUNE = [run("C2", "G2", "C3", "G2"), run("G2", "D3", "G3", "D3"), run("C2", "G2", "C3", "C2"), run("D2", "A2", "D3", "E2"),
    run("F2", "C3", "F3", "F2"), run("E2", "B2", "E3", "E2"), run("F2", "C3", "F3", "A2"), "B2! B2, B2, B2! B2, B2, B2! B2!"].join(" | ");
  const LOW_E = `${run("E2", "B2", "E3", "B2")} | ${run("E2", "B2", "E3", "D2")}`;
  const thin = (text) => text.replace(/\S+,/g, ".");                                                                  // only the accents: 3+3+2

  /* High spiccato: broken chords with the same accents, in sixteenths (3+3+3+3+4) or eighths (3+3+2) */
  const s16 = (a, b, c) => `${a}! ${b}, ${c}, ${a}! ${b}, ${c}, ${a}! ${b}, ${c}, ${a}! ${b}, ${c}, ${a}! ${b}, ${c} ${b}`;
  const s8 = (a, b, c) => `${a}! ${b}, ${c}, ${a}! ${b}, ${c}, ${a}! ${b}`;
  const spic = (f, chords) => chords.map((c) => f(...c.split(" "))).join(" | ");
  const EM = "B4 G4 E4", GM = "D5 B4 G4", AM = "E5 C5 A4", CM = "E5 C5 G4", DM = "D5 A4 F4", FM = "C5 A4 F4", BS = "B4 F4 E4";
  const HIGH_TUNE = [CM, GM, CM, DM, FM, EM, FM, BS];

  /* Brass: lightning in the two holes of the theme, and the bolt */
  const ZAP = ". . E3+B3! . . E3+B3! . .", ZAP_A = ". . A2+E3! . . C3+F3! . .", BOLT = "B2+B3! . . F2+F3! . . E2+E3+B3! .";

  /* ---------- The players and their places ---------- */
  const SEAT = {
    odaiko: { pan: 0, echo: 0.3 }, taiko: { pan: -0.15, echo: 0.22 }, nagado: { pan: 0.25, echo: 0.2 }, shime: { pan: 0.4, echo: 0.14 },
    rim: { pan: -0.5, echo: 0.2 }, wood: { pan: 0.55, echo: 0.3 }, cymbal: { pan: 0.1, echo: 0.3 }, shamisen: { pan: -0.3, echo: 0.2 },
    flute: { pan: 0.25, echo: 0.4 }, cello: { pan: 0.1, echo: 0.3 }, cellospic: { pan: 0.15, echo: 0.18 }, stringspic: { pan: 0.35, echo: 0.2 },
    strings: { pan: -0.2, echo: 0.3, attack: 0.03 }, brass: { pan: -0.35, echo: 0.25 }, trombone: { pan: 0.2, echo: 0.28 },
  };
  function seat(S, bpm, vols) {
    const b = { bpm };
    for (const [inst, vol] of Object.entries(vols)) if (SEAT[inst]) b[inst] = S.part(inst, { ...SEAT[inst], vol });
    // the ring: five middle drums from left to right, the smallest outside
    if (vols.ring) {
      const drums = [[-0.6, 5], [-0.3, 2], [0, -2], [0.3, 1], [0.6, 4]].map(([pan, tune]) => S.part("nagado", { vol: vols.ring, pan, tune, echo: 0.2 }));
      b.circle = (bars, beat, n, from, to, step = 0.25) => { for (let i = 0; i < n; i++) drums[i % 5].note(bars, beat + i * step, null, step, { vel: from + (to - from) * i / (n - 1) }); };
    }
    // the small drums step forward when they answer
    if (vols.solo) {
      const skin = S.part("shime", { vol: vols.solo, pan: 0.35, echo: 0.2 }), body = S.part("nagado", { vol: vols.solo * 0.55, pan: 0.3, tune: 5, echo: 0.2 }), edge = S.part("rim", { vol: vols.solo * 0.7, pan: -0.45, echo: 0.25 });
      b.little = (bar, text) => { skin.hits(bar, text); body.hits(bar, text); edge.hits(bar, text.replace(/[xo]/g, ".")); };
    }
    b.big = (bar, text) => { b.odaiko.hits(bar, text); b.taiko.hits(bar, text); };
    b.swellTo = (bar, vel) => b.cymbal.note(0, bar * 4 - 2 * bpm / 60, "swell", 4, { vel });                          // two seconds of rising, then the stroke
    return b;
  }
  const seq = (from, n, step = 1) => Array.from({ length: n }, (_, i) => from + i * step);
  const pickOf = (pass, ...choices) => choices[pass % choices.length];

  /* ---------- N5: far thunder, rain on wood, a shamisen under the roof; a flute remembers the theme at half speed ---------- */
  function far(S, pass) {
    S.tempo(88); S.bars(24); S.volume(1.48);
    const b = seat(S, 88, { wood: 0.6, rim: 0.45, shamisen: 0.72, flute: 0.62, cello: 0.45, cymbal: 0.35 });
    const thunder = S.part("odaiko", { vol: 0.9, echo: 0.5, tone: 1400 }), shime = S.part("shime", { vol: 0.42, pan: 0.45, echo: 0.35 });
    thunder.hits([0, 16], "X...o..o.o.oo.o.|o..o....o.......", { vel: 0.9 }).hits(8, "x.....o..oo.o...|o.......", { vel: 0.9 }).hits([4, 12, 20], "x.....o.........", { vel: 0.8 });
    thunder.hits([7, 15], "........oooooooo", { vel: 1, cres: [0.4, 1.1] }).hits(23, "....o.oooooooooo", { vel: 1.1, cres: [0.4, 1.3] });
    b.cymbal.note([0, 16], 0, "soft", 4, { vel: 0.5 });
    // rain: drops that never fall twice the same way
    const drops = ["o.....o.........|..o.xo..........|......o.....o...|....o.x.........", "..o.......x.o...|......o.........|o..o........o...|......oxo......."];
    const drops2 = ["...........o....|......o........o|o.........o.x...|.............oo.", "o.......o.......|..........oo....|......x.........|..o.........o..."];
    b.wood.hits([0, 8, 16], drops[pass % 2], { vel: 1.1 }).hits([4, 12, 20], drops[(pass + 1) % 2], { vel: 1.1 });
    b.rim.hits([0, 12, 16], drops2[pass % 2], { vel: 1.1 }).hits([4, 8, 20], drops2[(pass + 1) % 2], { vel: 1.1 });
    shime.hits([17, 19, 21], "x.....o.....o.o.").hits([18, 22], "x.....o...ooo...");
    b.cello.play(0, "E2+B2 - | - - | E2+B2 - | A2+E3 E2+B2 | E2+B2 - | G2+D3 - | A2+E3 F2+C3 | B2+E3 E2+B2 |"
      + " E2+B2 - | - - | G2+D3 - | - - | A2+E3 - | F2+C3 G2+D3 | B2+E3 B2 | F2+C3 E2+B2 |"
      + " E2+B2 - | G2+D3 - | A2+E3 F2+C3 | B2+E3 E2+B2 | E2+B2 - | C2+G2 - | A2+E3 F2+C3 | E2+B2 -", { step: 2, vel: 0.55 });
    // 0-3: the riff in fragments; 4-7: the call and its answer
    b.shamisen.play(0, "E3! . . B3 . . E4! . | F4 E4 . B3 . . . . | E3! . . B3 . . D4! . | B3 A3 . F3 . . E3 .", { vel: 0.6 });
    if (pass !== 2) b.flute.play(4, "E4 E4 . B4~! - - A4 B4 | D5! - - - B4^ - . .", { vel: 0.6 });
    else b.shamisen.play(4, "E4! E4 . B4! . . A4 B4 | D5! . . . . . . .", { vel: 0.5 });
    b.shamisen.play(6, "A3! A3 . C4! . . B3 A3 | B3! . . F3! . . E3 .", { vel: 0.6 });
    // 8-15: the first half of the theme, twice as slow
    const slow = "E4 E4 . B4~! | - . A4 B4 | D5! - . B4 | - - A4 G4 | A4 A4 . C5~! | - . B4 A4 | B4! - . F4 | - - E4 -";
    if (pass % 2) S.part("cello", { vol: 0.7, pan: -0.15, echo: 0.35 }).play(8, oct(slow, -1), { step: 1, vel: 0.7 });
    else b.flute.play(8, slow, { step: 1, vel: 0.62 });
    if (pass === 3) b.flute.play(12, "E5~2 - | D5 - | B4 - | . .", { step: 2, vel: 0.45 });
    b.shamisen.play(8, "E3 . . . . . B3 . | . . . E4 . B3 . . | G3 . . . . . D4 . | . . . G4 . D4 . . | A3 . . . . . E4 . | F3 . . C4 . A3 . . | E3 . . . . . . . | . . . . . . E3 E3", { vel: 0.45 });
    // 16-23: the whole theme at its own speed, shared
    const [first, second] = pickOf(pass, [b.shamisen, b.flute], [b.flute, b.shamisen]);
    first.play(16, first === b.flute ? sing(ASK) : ASK, { vel: 0.6 }); second.play(20, second === b.flute ? sing(REPLY) : REPLY, { vel: 0.6 });
    if (first === b.flute) b.shamisen.play(16, "E3 . . . . . B3 . | G3 . . . . . D4 . | A3 . . F3 . . G3 A3 | . . . . . . . .", { vel: 0.42 });
    b.shamisen.play(23, ". . . . . B3, C4, B3", { vel: 0.5 });
  }

  /* ---------- N4: the first dance; riff and theme at full speed, a light kit that asks and answers ---------- */
  function dance(S, pass) {
    S.tempo(106); S.bars(24); S.volume(0.92);
    const b = seat(S, 106, { odaiko: 0.85, taiko: 0.68, nagado: 0.6, shime: 0.5, rim: 0.5, wood: 0.6, cymbal: 0.4, shamisen: 0.75, flute: 0.9, cello: 0.4, cellospic: 0.42, ring: 0.6, solo: 0.8 });
    b.cymbal.note(0, 0, "soft", 4, { vel: 0.7 }); b.swellTo(16, 0.4); b.swellTo(24, 0.5);
    b.odaiko.hits([0, 4, 8, 16, 20], "X.........o.....").hits([2, 6, 10, 18, 22], "x.....o.........");
    const groove = [0, 2, 4, 8, 16, 18, 20], turn = [1, 3, 5, 9, 17, 21];
    b.taiko.hits(groove, "X.....x.....x...").hits(turn, "X.....x...o.x.x.").hits([6, 10, 22], "X.....X.....x.x.");
    b.nagado.hits([...groove, 6, 10, 22], "...o.o...o....oo").hits(turn, "...o.o..xo....xo");
    b.shime.hits(seq(4, 3), "x...o.oox...o.o.").hits([8, 9, 10], "x...o.oox...o.oo").hits(seq(16, 3), "x.ooo.oox.ooo.oo").hits([20, 21, 22], "x.ooo.oox.ooo.oo", { vel: 1.1 });
    b.wood.hits([1, 3, 5, 9, 17, 21], "....x.x.....x.oo").hits([2, 6, 10, 18, 22], "....x.......x...");
    // the bolt, a stroke of everyone, and the drums that run on after the phrase
    for (const d of [b.odaiko, b.taiko]) d.hits([7, 19], "X.....X.....X...");
    b.shime.hits([7, 19], "..oo....oo......"); b.taiko.hits(11, "X.....x........."); b.circle(11, 2, 8, 0.4, 0.8); b.taiko.hits(23, "X.....x...x.x.xx"); b.circle(23, 2, 8, 0.4, 0.85);
    // 12-15: talk. The big drum asks, wood and rim laugh; then the other way round
    const deep = (bar, t) => { b.odaiko.hits(bar, t); b.nagado.hits(bar, t, { vel: 0.8 }); }, small = (bar, t) => { b.little(bar, t); b.wood.hits(bar, t); };
    if (pass % 2) { small(12, "x.xxx..x..x.X..."); deep(13, "X..X..X.x.x.X..."); small(14, "xx.xx.xx.x..X..."); } else { deep(12, "X...x..X..x.X..."); small(13, "x.xxx.x..xx.X..."); deep(14, "X..X..X.x.x.X..."); }
    b.shime.hits(15, "o.o.o.o.oooxxxxX", { cres: [0.7, 1.3] }); b.taiko.hits(15, "X.....X.....X.x.");
    b.shamisen.play([12, 14], ". . . . . . . . . . . . E3! . . .", { step: 0.25, vel: 0.65 }).play([13], ". . . . . . . . . . . . F3! . E3 .", { step: 0.25, vel: 0.65 }).play(15, "E3! . B3 E4! . B3 F4! . E4 F4! . E4 B4! . B3 .", { step: 0.25, vel: 0.65 });
    // low strings: three strokes a bar
    b.cellospic.play([0, 2], thin(LOW_E), { vel: 0.6 }).play([4, 16], thin(LOW_THEME), { vel: 0.65 });
    b.cello.play(16, "E2+B2 - | G2+D3 - | A2+E3 F2+C3 | B2+E3 E2+B2 | E2+B2 - | C2+G2 - | A2+E3 F2+C3 | E2+B2 -", { step: 2, vel: 0.6 });
    // tunes
    b.shamisen.play([0, 2], riff("E e"), { step: 0.25, vel: 0.68 });
    if (pass % 2) { b.shamisen.play(4, ASK, { vel: 0.72 }).play(8, riff("E C down e"), { step: 0.25, vel: 0.5 }); b.flute.play(8, sing(oct(REPLY, 1)), { vel: 0.6 }); }
    else { b.shamisen.play(4, riff(UNDER_THEME), { step: 0.25, vel: 0.5 }); b.flute.play(4, sing(ASK + " | " + REPLY), { vel: 0.7 }); }
    if (pass === 3) { b.shamisen.play(16, riff(UNDER_THEME), { step: 0.25, vel: 0.55 }); b.flute.play(16, sing(oct(ASK, 1)) + " | " + sing(REPLY), { vel: 0.68 }); }
    else b.shamisen.play(16, ASK + " | " + REPLY, { vel: 0.75 });
    if (pass === 3) b.cello.play(20, oct(REPLY, -1), { vel: 0.8 }); else if (pass !== 2) b.flute.play(16, COUNTER + " | " + COUNTER2, { vel: 0.55 }); else b.flute.play(20, sing(oct(REPLY, 1)), { vel: 0.6 });
  }

  /* ---------- N3: the ring closes; string section on the theme, spiccato, the open second tune, drum break ---------- */
  function ring(S, pass) {
    S.tempo(122); S.bars(32); S.volume(0.95);
    const b = seat(S, 122, { odaiko: 0.88, taiko: 0.72, nagado: 0.6, shime: 0.52, rim: 0.52, wood: 0.6, cymbal: 0.45, shamisen: 0.68, flute: 0.8, cellospic: 0.45, stringspic: 0.42, strings: 0.88, brass: 0.7, cello: 0.45, ring: 0.65, solo: 1 });
    b.cymbal.note([0, 24], 0, "crash", 4, { vel: 0.6 }).note([12], 0, "soft", 4, { vel: 0.7 }); b.swellTo(4, 0.4); b.swellTo(24, 0.6); b.swellTo(32, 0.6);
    const A = [4, 6, 8, 10, 24, 26, 28, 30];
    b.odaiko.hits([0, 2, 4, 8, 24, 28, 12, 14, 16, 18], "X...........o...").hits([1, 3, 5, 9, 25, 29], "x.....X.........");
    b.taiko.hits([0, 2, ...A], "X..x..X...x.X.o.").hits([1, 5, 9, 25, 29], "X..x..X.x.x.X.xo").hits(3, "X..x..X...X.X.X.");
    b.nagado.hits([4, 6, 8, 10, 24, 26, 28, 30], "..o.o...xo.o..oo").hits([5, 9, 25, 29], "..o.o...xo.o.xox");
    b.shime.hits([4, 5, 6, 8, 9, 10, 24, 25, 26, 28, 29, 30], "Xooxo.Xooxo.Xoxo").hits([12, 14, 16, 18], "x...o.o.x...o.oo").hits([13, 15, 17], "x...o.oox.o.o.o.");
    b.wood.hits([0, 1, 2, 13, 15, 17], "....x.x.....x.xo"); b.rim.hits([12, 14, 16, 18], "......x......xo.");
    for (const d of [b.odaiko, b.taiko]) d.hits([7, 27], "X.....X.....X...");
    b.shime.hits([7, 27], "..xx....xx....oo"); b.circle([11, 31], 2, 8, 0.45, 0.9); b.shime.hits([11, 31], "Xooxo.X........."); b.taiko.hits([11, 31], "X..x..X.......xx"); b.odaiko.hits(31, "X.....x.........");
    b.taiko.hits([12, 14, 16, 18], "x...........o...").hits([13, 15, 17], "x.....o.........").hits(19, "X.....X...X.X.XX", { cres: [0.7, 1] }); b.shime.hits(19, "ooooooooxxxxXXXX", { cres: [0.6, 1] });
    // 20-23: the break. Question, answer, once round the ring, and all together
    const ask = pickOf(pass, "X...X..X..X.X...", "X..X..X...X.X..."), say = pickOf(pass, "x.xxx.xx.xx.X...", "xxoxxoxxX.x.X...");
    b.taiko.hits(20, ask); b.odaiko.hits(20, ask, { vel: 0.8 }); b.little(21, say); b.wood.hits(21, say);
    b.circle(22, 0, 12, 0.75, 1); b.odaiko.hits(22, "X.....x.....X..."); b.taiko.hits(23, "X..X..X.xxxxXXXX", { cres: [0.8, 1] }); b.shime.hits(23, "x..x..x.ooxxxXXX"); b.odaiko.hits(23, "X.....X.....X...");
    b.shamisen.play([20, 21], ". . . . . . E3+E4! .", { vel: 0.7 }).play(22, ". . . . . . F3+F4! .", { vel: 0.7 }).play(23, "E3+E4! . . B3! . . B3+B4! .", { vel: 0.7 });
    // strings
    b.cellospic.play([0, 2], LOW_E, { vel: 0.62 }).play([4, 24], LOW_THEME, { vel: 0.7 }).play(12, thin(LOW_TUNE), { vel: 0.6 }).play(23, "E2! . . E2! . . B2! B2", { vel: 0.7 });
    b.stringspic.play(2, spic(s8, [EM, EM]), { vel: 0.5, cres: [0.7, 1.1] }).play(12, spic(s8, HIGH_TUNE), { vel: 0.5 });
    b.stringspic.play([4, 24], spic(s8, [EM, GM, AM]), { vel: 0.5 }).play([8, 28], spic(s8, [EM, CM, AM, EM]), { vel: 0.5 });
    b.cello.play(12, "C3+G3 | G2+D3 | C3+G3 | D3+A3 | F2+C3 | E2+B2 | F2+C3 | B2+E3", { step: 4, vel: 0.6 });
    b.brass.play([7, 27], BOLT, { vel: 0.6 }).play([24, 28], ZAP, { vel: 0.5 }).play([26, 30], ZAP_A, { vel: 0.5 });
    // tunes
    b.shamisen.play([0, 2], riff("E e"), { step: 0.25, vel: 0.7 });
    const [one, two] = pickOf(pass, [b.strings, b.strings], [b.shamisen, b.strings], [b.strings, b.shamisen]);
    one.play(4, ASK, { vel: 0.72 }); two.play(8, REPLY, { vel: 0.75 });
    if (one === b.strings) b.shamisen.play(4, riff("E G up bolt"), { step: 0.25, vel: 0.5 }); else b.flute.play(4, COUNTER, { vel: 0.55 });
    if (two === b.strings) b.shamisen.play(8, riff("E C down e"), { step: 0.25, vel: 0.5 }); else b.flute.play(8, COUNTER2, { vel: 0.55 });
    if (pass % 2) b.strings.play(12, SONG, { vel: 0.68 }); if (pass !== 1) b.flute.play(12, oct(SONG, 1), { vel: 0.65 });
    b.strings.play(24, ASK + " | " + REPLY, { vel: 0.8 }); b.shamisen.play(24, ASK + " | " + REPLY, { vel: 0.72 });
    b.flute.play(24, COUNTER + " | " + COUNTER2, { vel: 0.65 });
  }

  /* ---------- N2: the god arrives; trombones take the theme, brass flashes, the second tune in half time ---------- */
  function god(S, pass) {
    S.tempo(138); S.bars(32); S.volume(0.86);
    const b = seat(S, 138, { odaiko: 0.85, taiko: 0.75, nagado: 0.6, shime: 0.55, rim: 0.56, cymbal: 0.5, shamisen: 0.65, flute: 0.7, cellospic: 0.5, stringspic: 0.45, strings: 1, brass: 0.78, trombone: 1.1, ring: 0.7, solo: 1.2 });
    b.cymbal.note([0, 4, 16, 24], 0, "crash", 4, { vel: 0.65 }); b.swellTo(4, 0.5); b.swellTo(16, 0.6); b.swellTo(24, 0.6); b.swellTo(32, 0.7);
    // 0-3 entrance: three strokes and the riff
    b.odaiko.hits([0, 2], "X.....X.....X...").hits([1, 3], "X..............."); b.taiko.hits([0, 2], "X.....X.....X.xx").hits(1, "X..o..x...o.x.x.").hits(3, "X..x..X.xxxxXXXX", { cres: [0.7, 1] });
    b.shime.hits([1, 2], "x.oox.oox.oox.oo").hits(3, "x.oox.ooxoxoxxxx"); b.brass.play([0, 2], "E2+E3! . . E2+E3! . . F2+F3! .", { vel: 0.62 });
    // theme groove: big drum on the three strokes, taiko talks across the bar with the middle drum
    const g1 = [4, 6, 8, 10, 24, 26, 28, 30], g2 = [5, 9, 25, 29];
    b.odaiko.hits([4, 6, 8, 10, 24, 26, 28, 30], "X.....x.........").hits(g2, "X.....X.....x...");
    b.taiko.hits(g1, "X.ox..X.ox..X.xo").hits(g2, "X.ox..X.oxx.X.xx"); b.nagado.hits(g1, "..o.xo..o.xo..o.").hits(g2, "..o.xo..o.xoxxxx");
    b.shime.hits([4, 5, 6, 8, 9, 10], "XooxooXooxooXoxo").hits([24, 25, 26, 28, 29, 30], "XoxxooXoxxooXoxx");
    b.rim.hits([5, 9, 25, 29], "....x.......x.x.");
    for (const d of [b.odaiko, b.taiko]) d.hits([7, 27], "X.....X.....X...");
    b.shime.hits([7, 27], "..xxx...xxx...xx"); b.circle([7, 27], 3.25, 3, 0.6, 0.8);
    // 12-15: the fight of the drums, half a bar each; the second time the ring begins
    const { big, little } = b;
    if (pass % 2) { b.circle([12, 13], 0, 8, 0.65, 0.85); big([12, 13], "........X..X..X."); } else { big([12, 13], "X..X..X........."); little([12], "........xxoxxoX."); little([13], "........x.xxX.X."); }
    big(14, "X.X....."); little(14, "....xxX."); big(14, "........X.X....."); b.circle(14, 3, 4, 0.6, 0.9);
    b.taiko.hits(15, "X..X..X.xxxxXXXX", { cres: [0.8, 1] }); b.odaiko.hits(15, "X.....X.....X..."); b.shime.hits(15, "o.o.o.o.xxxxXXXX"); b.circle([11, 31], 2, 8, 0.5, 0.95); big([11, 31], "X..X..X.........");
    b.brass.play(12, ". . . . . . . . | . . . . . . . . | E2+E3! . . . F2+F3! . . . | E2+E3! . . F2+F3! . . B2+B3! B2+B3!", { vel: 0.6 });
    // 16-23: half time under the second tune, only the small drum hurries
    b.odaiko.hits([16, 18, 20, 22], "X.........x.....").hits([17, 19, 21], "X.....x........."); b.taiko.hits([16, 18, 20, 22], "x.......X.....o.").hits([17, 19, 21], "x.......X...o.xo"); b.nagado.hits([17, 19, 21], "......o....o....");
    b.shime.hits(seq(16, 7), "x.oox.oox.oox.oo", { vel: 0.9 }); b.taiko.hits(23, "X.......X.x.xXXX", { cres: [0.7, 1] }); b.shime.hits(23, "ooooooooxxxxXXXX", { cres: [0.6, 1] }); b.odaiko.hits(23, "X.......X...X...");
    // strings, brass
    b.cellospic.play([0, 2], "E2! E2, B2, E3! B2, E2, F2! F2 | E2! E2, B2, E3! B2, E2, E2! D2", { vel: 0.68 }).play([4, 24], LOW_THEME, { vel: 0.72 }).play(16, LOW_TUNE, { vel: 0.66 }).play(14, "E2! . . . F2! . . . | E2! . . F2! . . B2! B2", { vel: 0.7 });
    b.stringspic.play(4, spic(s16, [EM, GM, AM]), { step: 0.25, vel: 0.5 }).play(8, spic(s16, [EM, CM, AM, EM]), { step: 0.25, vel: 0.5 }).play(16, spic(s8, HIGH_TUNE), { vel: 0.5 });
    b.stringspic.play(24, spic(s8, [EM, GM, AM]), { vel: 0.55 }).play(28, spic(s8, [EM, CM, AM, EM]), { vel: 0.55 });
    b.brass.play([7, 27], BOLT, { vel: 0.66 }).play([24, 28], ZAP, { vel: 0.58 }).play([26, 30], ZAP_A, { vel: 0.58 });
    // tunes
    b.shamisen.play([0, 2], riff("E e"), { step: 0.25, vel: 0.75 }).play(23, R.B, { step: 0.25, vel: 0.6 });
    b.trombone.play(4, oct(ASK, -1), { vel: 0.72 });
    if (pass % 2) { b.strings.play(8, REPLY, { vel: 0.8 }); b.shamisen.play(8, REPLY, { vel: 0.7 }); } else b.trombone.play(8, oct(REPLY, -1), { vel: 0.72 });
    if (pass === 2) b.flute.play(16, oct(SONG, 1), { vel: 0.75 }); else b.strings.play(16, SONG, { vel: 0.8 });
    if (pass === 3) b.flute.play(16, oct(SONG, 1), { vel: 0.6 });
    b.trombone.play(16, UNDER_SONG, { vel: 0.5 });
    b.strings.play(24, ASK + " | " + REPLY, { vel: 0.85 }); b.shamisen.play(24, ASK + " | " + REPLY, { vel: 0.75 });
    b.flute.play(24, COUNTER + " | " + COUNTER2, { vel: 0.75 });
    b.trombone.play(24, "E3+B3 - | G3+D4 - | A3+E4 F3+C4 | . . | E3+B3 - | C3+G3 - | A3+E4 G3+D4 | E3+B3 -", { step: 2, vel: 0.48 });
  }

  /* ---------- N1: the full storm; the theme from the first stroke, and at the end in three octaves ---------- */
  function storm(S, pass) {
    S.tempo(154); S.bars(32); S.volume(0.83);
    const b = seat(S, 154, { odaiko: 0.98, taiko: 0.76, nagado: 0.62, shime: 0.62, rim: 0.62, cymbal: 0.6, shamisen: 0.68, flute: 0.75, cellospic: 0.55, stringspic: 0.45, strings: 1.1, brass: 0.88, trombone: 1.15, ring: 0.7, solo: 1.4 });
    b.cymbal.note([0, 8, 12, 24, 28], 0, "crash", 4, { vel: 0.75 }); b.swellTo(12, 0.6); b.swellTo(24, 0.75); b.swellTo(32, 0.75);
    const { big, little } = b;
    // theme groove: gallop (don-doko) against the three strokes
    const g1 = [0, 2, 4, 6, 24, 26, 28, 30], g2 = [1, 5, 25, 29];
    b.odaiko.hits(g1, "X.....X.....x...").hits(g2, "X.....X.....X.x.");
    b.taiko.hits(g1, "X.xoX.xoX.xoX.xx").hits(g2, "X.xoX.xoX.xxX.XX"); b.nagado.hits(g1, "..o...x..o..x.oo").hits(g2, "..o...x..o.xxxxx");
    b.shime.hits([0, 1, 2, 4, 5, 6], "XooxooXooxooXoxo").hits([24, 25, 26, 28, 29, 30], "XoxxoxXoxxoxXoxx"); b.rim.hits([...g2, 9, 11], "....x.......x.x.");
    for (const d of [b.odaiko, b.taiko]) d.hits([3, 27], "X.....X.....X...");
    b.shime.hits([3, 27], "..xxxx..xxxx..xx"); b.circle([3, 27], 3.25, 3, 0.7, 0.9); b.circle([7, 31], 2, 8, 0.6, 1); big([7, 31], "X..X..X.........");
    // 8-11: shamisen and drums alone, the hook in the clear
    b.odaiko.hits([8, 10], "X...........x...").hits(9, "x.....x........."); b.taiko.hits([8, 10], "x..o..x..o..x.o.").hits(9, "o..o..x..o..x.xo"); b.shime.hits([8, 9, 10], "x.oox.oox.oox.oo");
    b.odaiko.hits(11, "X.....X.....X..."); b.taiko.hits(11, "X..x..X.xxxxXXXX", { cres: [0.7, 1] }); b.shime.hits(11, "ooooooooxxxxXXXX", { cres: [0.6, 1] });
    // 12-19: wide half time
    b.odaiko.hits([12, 14, 16, 18], "X.........X.....").hits([13, 15, 17], "X.....x.....x..."); b.taiko.hits([12, 14], "o.......X.......").hits([13, 15], "o.......X...o.xo").hits([16, 18], "x..o..o.X..o..o.").hits(17, "x..o..o.X..o.xxx"); b.nagado.hits([13, 15, 17], "......o....o....");
    b.shime.hits(seq(12, 4), "x.o.x.o.X.o.x.oo").hits(seq(16, 3), "x.oox.ooX.oox.oo"); b.taiko.hits(19, "X.....X.....X..."); b.odaiko.hits(19, "X.....X.....X..."); b.shime.hits(19, "..xxxx..xxxx....");
    // 20-23: the ring of drums: question and answer, faster and faster
    if (pass % 2) { little([20], "xxoxxoX."); big(20, "........X..X..X."); b.circle(21, 0, 8, 0.7, 0.9); big(21, "........X.X..XX."); } else { big(20, "X..X..X........."); little(20, "........xxoxxoX."); big(21, "X.X..XX........."); b.circle(21, 2, 8, 0.7, 0.95); }
    big(22, "X.X.....X.X....."); little(22, "....xxX....."); b.circle(22, 3, 4, 0.7, 1);
    b.taiko.hits(23, "X..X..X.xxxxXXXX", { cres: [0.85, 1] }); b.odaiko.hits(23, "X..X..X.....X..."); b.shime.hits(23, "x..x..x.xxxxXXXX"); b.circle(23, 2, 8, 0.6, 1);
    b.brass.play(20, ". . . . . . . . | . . . . . . . . | E2+E3! . . . F2+F3! . . . | E2+E3! . . F2+F3! . . B2+B3! B2+B3!", { vel: 0.7 });
    // low and high strings
    b.cellospic.play([0, 24], LOW_THEME, { vel: 0.75 }).play(8, pass % 2 ? thin(LOW_THEME).split(" | ").slice(4).join(" | ") : thin(LOW_E + " | " + LOW_E), { vel: 0.7 }).play(12, LOW_TUNE, { vel: 0.7 }).play(22, "E2! . . . F2! . . . | E2! . . F2! . . B2! B2", { vel: 0.75 });
    b.stringspic.play([0, 24], spic(s16, [EM, GM, AM]), { step: 0.25, vel: 0.52 }).play([4, 28], spic(s16, [EM, CM, AM, EM]), { step: 0.25, vel: 0.52 }).play(12, spic(s8, HIGH_TUNE), { vel: 0.55 });
    b.brass.play([3, 27], BOLT, { vel: 0.74 }).play([0, 4, 24, 28], ZAP, { vel: 0.66 }).play([2, 6, 26, 30], ZAP_A, { vel: 0.66 });
    // tunes
    b.shamisen.play(8, riff(pickOf(pass, "E e E B", "E C down B")), { step: 0.25, vel: 0.85 }).play([0, 24], ASK + " | " + REPLY, { vel: 0.8 });
    if (pass === 1 || pass === 2) { b.strings.play(0, ASK, { vel: 0.85 }); b.flute.play(0, COUNTER, { vel: 0.8 }); } else { b.trombone.play(0, oct(ASK, -1), { vel: 0.75 }); b.strings.play(0, COUNTER, { vel: 0.6 }); }
    b.trombone.play(4, oct(REPLY, -1), { vel: 0.75 }); b.strings.play(4, REPLY, { vel: 0.82 });
    b.strings.play(12, SONG, { vel: 0.85 }); if (pass % 2 === 0) b.flute.play(12, oct(SONG, 1), { vel: 0.6 });
    b.trombone.play(12, UNDER_SONG, { vel: 0.6 });
    b.strings.play(24, oct(ASK, 1) + " | " + REPLY_HIGH, { vel: 0.85 }).play(24, ASK + " | " + REPLY, { vel: 0.7 });
    // the trombones hold against it, then join in (every other time the other way round)
    if (pass % 2) b.trombone.play(24, oct(ASK, -1), { vel: 0.72 }).play(28, oct(COUNTER2, -2).replace("B2", "B2+B3"), { vel: 0.72 });
    else b.trombone.play(24, oct(COUNTER, -2), { vel: 0.72 }).play(28, oct(REPLY, -1), { vel: 0.75 });
  }

  defineSong("raijin", {
    title: "雷神 · The Ring of Drums", space: { size: 1.7, bright: 0.62 },
    write(S, level, pass) { S.meter(4); [far, dance, ring, god, storm][level](S, pass); },
  });
})();
