/* 龍王, the Dragon Lord. D minor with the falling semitones of the Japanese scales (Bb-A, Eb-D), opening to Bb, F and C.
   One theme of fifths and octaves in the rhythm 3+3+1+1: it climbs D-A-D, and the last bar falls A-D, the first leap upside down.
   Everything grows out of it: the great drums, the ostinato and the bass all walk in 3+3+2, the dragon's step.
     N5  mist on the summit: a lone koto, a shakuhachi, far drums        N4  the gate opens: a horn, warm strings, a slow heartbeat
     N3  the armour: ostinato and drums find the dragon's step           N2  flight: horns and strings together, koto in the still middle
     N1  the procession that turns to storm                                                                                        */
{
  /* ---------------- The theme and what belongs to it ---------------- */
  const T1 = "D4 - - A4 - - Bb4 A4 | D5 - - - - - C5 - | G4 - - D5 - - Eb5 D5 | C5 - - A4 - - - -";       // the call
  const T2 = "D4 - - A4 - - Bb4 A4 | F5 - - - - - C5 - | Bb4 - - D5 - - C5 G4 | A4 - - - D4 - - -";      // the answer, home
  const T2UP = "D4 - - A4 - - Bb4 A4 | F5 - - - - - C5 - | Bb4 - - D5 - - C5 G4 | D5 - - - - - - -";     // the answer, ending on the summit
  const B1 = "D5 - - C5 Bb4 - F5 - | E5 - - - - - C5 - | C5 - - Bb4 A4 - F5 - | D5 - - - A4 - - -";      // the noble second theme
  const B2 = "D5 - - C5 Bb4 - F5 - | G5 - - - E5 - C5 - | F5 - - Eb5 D5 - Bb4 - | A4 - - - - - - -";
  const K1 = "A5 - - - - - - - | F5 - D5 E5 F5 - A5 - | Bb5 - - - - - - - | A5 - C6 Bb5 A5 - F5 -";      // counter-melody: it moves where the theme rests
  const K2 = "A5 - - - - - - - | A5 - F5 G5 A5 - C6 - | Bb5 - - - G5 - E5 - | F5 - - E5 D5 - - -";
  const WINGS = "F5 - - - - - Bb5 - | G5 - - - - - - - | F5 - - - - - A5 - | F5 - - - D5 - - - | F5 - - - - - Bb5 - | C6 - - - G5 - - - | Bb5 - - - - - G5 - | E5 - - - - - . .";      // the same for the second theme
  const A1H = "Dm Bb Gm F", A2H = "Dm F Bb/C Dm", A2BIG = "BM F Gm/C Dm", B1H = "Bb C F Dm", B2H = "Bb C Gm As/A";
  const BA1 = "D2 - - D2 - - F2 C2 | Bb1 - - Bb1 - - F1 F1 | G1 - - G1 - - Bb1 A1 | F1 - - F1 - - A1 C2";
  const BA2 = "D2 - - D2 - - C2 G1 | F1 - - F1 - - G1 A1 | Bb1 - - Bb1 C2 - - C2 | D2 - - D2 - - A1 C2";
  const BA2BIG = "Bb1 - - Bb1 - - D2 D2 | F1 - - F1 - - G1 A1 | G1 - - G1 C2 - - C2 | D2 - - D2 - - A1 C2";
  const BB1 = "Bb1 - - Bb1 - - F1 Bb1 | C2 - - C2 - - G1 C2 | A1 - - A1 - - F1 A1 | D2 - - D2 - - A1 C2";
  const BB2 = "Bb1 - - Bb1 - - F1 Bb1 | C2 - - C2 - - G1 C2 | G1 - - G1 - - D2 G1 | A1 - - A1 - - E1 A1";

  /* ---------------- The chords, as each group of instruments plays them; BM is Bb with an A, EM is Eb with a D: the golden light on the theme ---------------- */
  const PAD = { Dm: "A3 D4 F4", EM: "Bb3 D4 G4", BM: "A3 D4 F4", Bb: "Bb3 D4 F4", Gm: "Bb3 D4 G4", F: "A3 C4 F4", C: "G3 C4 E4", As: "A3 D4 E4", A: "A3 C#4 E4", Eb: "Bb3 Eb4 G4", D: "A3 D4" };
  const LOW = { Dm: "D3 A3", EM: "Eb3 Bb3", BM: "Bb2 F3", Bb: "Bb2 F3", Gm: "G2 D3", F: "F2 C3", C: "C3 G3", As: "A2 E3", A: "A2 E3", Eb: "Eb3 Bb3", D: "D2 A2" };
  const ROOT = { Dm: "D2", BM: "Bb1", Bb: "Bb1", Gm: "G1", F: "F1", C: "C2", As: "A1", A: "A1", Eb: "Eb2", D: "D2" };
  const KOTO = {
    Dm: "D3 . A3 D4, . A3, F4 E4", Bb: "Bb2 . F3 Bb3, . F3, D4 F4", BM: "Bb2 . F3 A3, . F3, D4 F4", Gm: "G2 . D3 G3, . D3, Bb3 D4", F: "A2 . F3 C4, . F3, A3 C4",
    C: "C3 . G3 C4, . G3, E4 D4", As: "A2 . E3 A3, . E3, D4 E4", A: "A2 . E3 A3, . E3, E4 A3", Eb: "Eb3 . Bb3 Eb4, . Bb3, G4 Eb4" };
  const STEP = {                                                // the ostinato: 3+3+2
    EM: "Eb3! Eb3, Bb2, Eb3! Eb3, Bb2, G3! F3", Dm: "D3! D3, A2, D3! D3, A2, F3! E3", Bb: "Bb2! Bb2, F2, Bb2! Bb2, F2, D3! C3", BM: "Bb2! Bb2, F2, Bb2! Bb2, F2, D3! C3", Gm: "G2! G2, D3, G2! G2, D3, Bb2! A2", F: "F2! F2, C3, F2! F2, C3, A2! C3",
    C: "C3! C3, G2, C3! C3, G2, E3! D3", As: "A2! A2, E3, A2! A2, E3, G3! E3", A: "A2! A2, E3, A2! A2, E3, G3! E3", Eb: "Eb3! Eb3, Bb2, Eb3! Eb3, Bb2, G3! F3" };
  const wave = (a, b, c) => `${a}! ${b}, ${c}, ${a}! ${b}, ${c}, ${b}! ${c},`;
  const HIGH = { Dm: wave("A4", "F4", "D4"), EM: "G4! D4, Bb3, G4! D4, Bb3, Bb3! G4,", BM: wave("A4", "F4", "D4"), Bb: wave("Bb4", "F4", "D4"), Gm: "G4! D4, Bb3, G4! D4, Bb3, Bb3! G4,", F: wave("A4", "F4", "C4"), C: wave("G4", "E4", "C4"),
    As: wave("A4", "E4", "D4"), A: wave("A4", "E4", "C#4"), Eb: wave("G4", "Eb4", "Bb3") };
  /* Koto runs in 16ths, one bar each, along the scale D E F A Bb. */
  const RISE = "D4 E4 F4 A4 Bb4 A4 Bb4 D5 E5 F5 A5! - - - . .", FALL = "A5! F5 E5 D5 E5 D5 Bb4 A4 Bb4 A4 F4 E4 D4 - - -", TURN = "D5! - A4 Bb4 D5 E5 F5 E5 D5 Bb4 A4 - F4, A4, D5 -";

  /* ---------------- Helpers ---------------- */
  const up = (text, n) => text.replace(/([A-G][#b]?)(\d)/g, (_, a, d) => a + (Number(d) + n));
  const cut = (text, from, to) => text.split("|").slice(from, to).join("|");
  const twice = (text) => text.split(" ").map((w, i) => (i % 3 === 1 || w === "." ? w : `${w}/${w.replace("!", "").replace(",", "")},`)).join(" ");      // some eighths become two 16ths
  const eachChord = (bar, line, o, f) => { const w = line.split(" "), [a, b] = o.grow || [1, 1];
    w.forEach((x, i) => f(bar + i, x.split("/"), { ...o, vel: (o.vel || 0.7) * (a + (b - a) * (w.length > 1 ? i / (w.length - 1) : 1)) })); };
  const figure = (part, book, bar, line, o = {}) => eachChord(bar, line, o, (b, cs, x) => part.play(b, cs.map((c) => { const t = book[c].split(" ").slice(0, 8 / cs.length).join(" "); return o.gallop ? twice(t) : t; }).join(" "), x));
  const hold = (part, book, bar, line, o = {}) => eachChord(bar, line, o, (b, cs, x) => cs.forEach((c, j) => book[c].split(" ").forEach((n) => part.note(b, j * 4 / cs.length, n, 4 / cs.length, x))));
  const swellTo = (cym, bar, bpm, vel, key = "swell") => cym.note(0, bar * 4 - (key === "swell" ? 2 : 4) * bpm / 60, key, 4, { vel });      // a cymbal roll that breaks on this bar line
  const parts = (S, book) => Object.fromEntries(Object.entries(book).map(([k, [inst, vol, pan, echo, more]]) => [k, S.part(inst, { vol, pan, echo, ...more })]));

  /* ---------------- N5: mist ---------------- */
  const mist = (S, p) => {
    S.tempo(72); S.bars(20); S.volume(1.17);
    const { koto, left, flute, strings, cello, bass, odaiko, gong } = parts(S, {
      koto: ["koto", 0.95, -0.2, 0.4], left: ["koto", 0.6, -0.3, 0.4], flute: ["flute", 0.62, 0.3, 0.5], strings: ["strings", 0.3, 0.1, 0.5, { attack: 0.5, release: 1.2, tone: 2600 }],
      cello: ["cello", 0.36, 0.2, 0.45, { attack: 0.4, release: 1 }], bass: ["bass", 0.4, 0, 0.3, { attack: 0.3, release: 0.9 }], odaiko: ["odaiko", 0.65, 0, 0.5], gong: ["gong", 0.3, 0.15, 0.5] });
    gong.note(0, 0, null, 4, { vel: 0.5 }); odaiko.hits(0, "X.........o.....", { vel: 0.75 }); odaiko.hits([6, 14], "x.........o.....", { vel: 0.75 }); odaiko.hits([10, 18], "x...............", { vel: 0.7 });
    hold(cello, LOW, 0, "D D D Bb", { vel: 0.62, grow: [1, 0.55] }); bass.note(0, 0, "D2", 8, { vel: 0.6 });
    koto.play(0, p % 2 ? "D3 - A3 - E4 - D4, - | A4 - - - . . A4, Bb4, " : "D3 - A3 - D4 - E4, - | A4 - - - - - - -", { vel: 0.6 });
    // the call: the koto alone, its left hand answering in the long notes
    const call = "D4 - - A4 - - Bb4 A4 | D5! - - - - - C5 - | G4 - - D5 - - Eb5 D5 | C5 - - A4 - - - -";
    if (p === 1) { flute.play(2, "D4~2 - - A4 - - Bb4 A4 | D5~ - - - - - C5 - | G4 - - D5 - - Eb5 D5 | C5 - - A4~2 - - - .", { vel: 0.72 }); }
    else koto.play(2, call, { vel: 0.68 });
    left.play(2, "D3 - - - - - . . | . . Bb2 - F3 - Bb3, - | G2 - - - - - . . | . . . . F3 - C4, -", { vel: 0.6 });
    if (p === 3) flute.play(3, ". . . . . . . . | . . . . . . . . | . . . . E5~, - D5, -", { vel: 0.55 });
    // the answer: the shakuhachi, and the low strings wake
    const answer = "D4~2 - - A4 - - Bb4 A4 | F5~ - - - - - C5 - | Bb4 - - D5 - - C5 G4 | A4~ - - - D4 - - .";
    if (p === 1) koto.play(6, T2, { vel: 0.68 }); else if (p === 2) S.part("cello", { vol: 0.7, pan: -0.15, echo: 0.45 }).play(6, up(T2, -1), { vel: 0.7 }); else flute.play(6, answer, { vel: 0.72 });
    hold(cello, LOW, 6, A2H, { vel: 0.55 }); hold(bass, ROOT, 6, A2H, { vel: 0.55 });
    left.play(6, ". . D3 - A3 - . . | . . A2 - F3 - C4, - | Bb2 - - - C3 - - - | . . A3, - . . A3, C4,", { vel: 0.55 });
    // a glimpse of gold: Bb, C, F
    gong.note(10, 0, null, 4, { vel: 0.3 });
    hold(cello, LOW, 10, "Bb C F As", { vel: 0.6 }); hold(bass, ROOT, 10, "Bb C F As", { vel: 0.6 }); hold(strings, PAD, 10, "Bb C F As", { vel: 0.6, grow: [0.8, 1.15] });
    if (p % 2) { koto.play(10, B1, { vel: 0.62 }); flute.play(11, ". . . . G5~, - E5, - | . . . . . . . . | . . . . . . . .", { vel: 0.5 }); }
    else { flute.play(10, B1.replace("F5 -", "F5~ -"), { vel: 0.68 }); koto.play(10, ". . F3 Bb3 D4 - . . | . . G3 C4 E4 - G4, - | . . F3 A3 C4 - . . | . . E3 A3 D4 - E4 -", { vel: 0.55 }); }
    // both together, the flute a breath above the koto, and back into the mist
    koto.play(14, T2, { vel: 0.7 });
    flute.play(14, p === 2 ? answer : "A4~2 - - - - - - . | A4 - F4 G4 A4 - C5 - | D5 - - - E5~ - - - | F5 - - E5 D5 - - .", { vel: 0.64 });
    hold(cello, LOW, 14, A2H + " D D", { vel: 0.6, grow: [1, 0.75] }); hold(bass, ROOT, 14, A2H, { vel: 0.6 }); hold(strings, PAD, 14, A2H, { vel: 0.55, grow: [1, 0.6] });
    left.play(17, ". . . . . . D3, - | D3 - A3 - . . . . | . . . . . . . .", { vel: 0.55 });
    koto.play(18, ". . . . . . Bb4, A4, | D4, - - - . . A3, C4,", { vel: 0.62 });
  };

  /* ---------------- N4: the gate opens ---------------- */
  const gate = (S, p) => {
    S.tempo(84); S.bars(24); S.volume(1);
    const { koto, flute, horn, strings, line, cello, bass, odaiko, taiko, gong, cymbal } = parts(S, {
      koto: ["koto", 0.62, -0.35, 0.3], flute: ["flute", 0.69, 0.35, 0.45], horn: ["horn", 0.74, -0.1, 0.45], strings: ["strings", 0.3, 0.15, 0.4, { attack: 0.25, release: 0.8 }], line: ["strings", 0.68, 0.05, 0.4, { attack: 0.08 }],
      cello: ["cello", 0.34, 0.25, 0.35, { attack: 0.15, release: 0.6 }], bass: ["bass", 0.5, 0, 0.25, { attack: 0.06 }], odaiko: ["odaiko", 0.77, 0, 0.45], taiko: ["taiko", 0.58, 0.15, 0.4], gong: ["gong", 0.32, 0.2, 0.5], cymbal: ["cymbal", 0.25, 0.25, 0.4] });
    const thin = p === 2, harmony = `${A1H} ${A2H} ${B1H} ${B2H} ${A1H} ${A2BIG}`;
    gong.note(0, 0, null, 4, { vel: 0.7 }); odaiko.hits([0, 16], "X.........x.....", { vel: 0.9 }); odaiko.hits([4, 8, 12, 20], "x.........o.....", { vel: 0.9 });
    // heartbeat, with an answer every second bar
    taiko.hits(thin ? [8, 10, 12, 14] : [0, 2, 4, 6, 8, 10, 12, 14], "x.....o.........", { vel: 0.8 }); taiko.hits(thin ? [9, 11, 13] : [1, 3, 5, 9, 11, 13], "x.....o.....o.o.", { vel: 0.8 });
    taiko.hits([16, 18, 20, 22], "X.....x.....o.o.", { vel: 0.8 }); taiko.hits([17, 19, 21], "x...o.x.....x.o.", { vel: 0.8 }); taiko.hits([7, 15], "x.....o...o.x.xx", { vel: 0.8, cres: [0.7, 1.1] }); taiko.hits(23, "x.....o.........", { vel: 0.8 });
    // the koto walks through the harmony; the strings breathe under it
    figure(koto, KOTO, 0, harmony, { vel: 0.62, grow: [0.92, 1.1] });
    hold(cello, LOW, 0, harmony, { vel: 0.62 });
    bass.play(0, "D2 - - - - - F2 - | Bb1 - - - - - F1 - | G1 - - - - - G1 - | F1 - - - - - A1 - | D2 - - - - - D2 - | F1 - - - - - A1 - | Bb1 - - - C2 - - - | D2 - - - A1 - - -", { vel: 0.66 });
    bass.play(8, "Bb1 - - - - - F1 - | C2 - - - - - G1 - | A1 - - - - - F1 - | D2 - - - - - A1 - | Bb1 - - - - - F1 - | C2 - - - - - G1 - | G1 - - - - - G1 - | A1 - - - - - A1 C2", { vel: 0.7 });
    bass.play(16, "D2 - - - - - F2 - | Bb1 - - - - - F1 - | G1 - - - - - G1 - | F1 - - - - - A1 - | Bb1 - - - - - D2 - | F1 - - - - - A1 - | G1 - - - C2 - - - | D2 - - - A1 - C2 -", { vel: 0.74 });
    hold(strings, PAD, 4, A2H, { vel: 0.55, grow: [0.7, 1] }); hold(strings, PAD, 8, B1H + " " + B2H, { vel: 0.6, grow: [0.85, 1.1] }); hold(strings, PAD, 16, `${A1H} ${A2BIG}`, { vel: 0.66, grow: [1, 1.1] });
    // A: the call from far, the horn answers
    if (p === 1) horn.play(0, up(T1, -1), { vel: 0.72 }); else flute.play(0, T1.replace("D5 -", "D5~ -"), { vel: 0.74 });
    if (p === 1) line.play(4, T2, { vel: 0.66 }); else if (p === 3) S.part("cello", { vol: 0.75, pan: -0.1, echo: 0.4 }).play(4, up(T2, -1), { vel: 0.74 }); else horn.play(4, up(T2, -1), { vel: 0.74 });
    // B: the strings sing, flute and horn answer at the ends of the lines
    if (thin) flute.play(8, B1, { vel: 0.72 }); else line.play(8, B1, { vel: 0.68 });
    line.play(12, B2, { vel: 0.72, cres: [0.9, 1.1] });
    if (!thin) flute.play([9], ". . . . G5~ - - E5 | F5 - - - . . . . | . . . . . . . . ", { vel: 0.52 });
    horn.play(11, ". . . . D3 - F3 - | F3 - - - - - - - | G3 - - - - - - - | Bb3 - - - - - G3 - | A3 - - - - - . .", { vel: 0.6 });
    // A': the horn carries the theme, the flute flies above
    swellTo(cymbal, 16, 84, 0.6); cymbal.note(16, 0, "soft", 4, { vel: 0.7 });
    horn.play(16, up(T1, -1), { vel: 0.82 }); (p === 3 ? line : flute).play(16, p === 3 ? up(K1, -1) : K1, { vel: 0.56 });
    line.play(20, T2, { vel: 0.74 }); horn.play(20, up(K2, -2).replace("F3 - - E3 D3 - - -", "A3 - - - D3 - - -"), { vel: 0.66 });
    flute.play(21, ". . . . . . . . | . . . . . . . . | . . . . A5~ - F5, E5,", { vel: 0.5 });
  };

  /* ---------------- N3: the armour ---------------- */
  const armour = (S, p) => {
    S.tempo(100); S.bars(28); S.volume(0.98);
    const { koto, flute, horn, strings, line, spic, cello, bass, trombone, odaiko, taiko, nagado, shime, gong, cymbal } = parts(S, {
      koto: ["koto", 0.71, -0.4, 0.28], flute: ["flute", 0.63, 0.4, 0.4], horn: ["horn", 0.78, -0.15, 0.4], strings: ["strings", 0.33, 0.2, 0.35, { attack: 0.15, release: 0.5 }], line: ["strings", 0.72, 0.1, 0.35, { attack: 0.04 }],
      spic: ["cellospic", 0.63, 0.2, 0.22], cello: ["cello", 0.36, 0.25, 0.3, { attack: 0.1 }], bass: ["bass", 0.55, 0, 0.2], trombone: ["trombone", 0.36, -0.25, 0.4, { attack: 0.15, swell: true }],
      odaiko: ["odaiko", 0.94, 0, 0.35], taiko: ["taiko", 0.87, 0.12, 0.3], nagado: ["nagado", 0.89, -0.25, 0.3], shime: ["shime", 0.61, 0.35, 0.25], gong: ["gong", 0.39, 0.2, 0.45], cymbal: ["cymbal", 0.34, 0.3, 0.35] });
    // two bars of drums and ostinato, A, B, A', two bars of drums
    gong.note(0, 0, null, 4, { vel: 0.85 }); cymbal.note([0, 18], 0, "crash", 4, { vel: 0.6 });
    odaiko.hits([0, 2, 6, 18, 22, 26], "X.........x.....", { vel: 0.95 }); odaiko.hits([4, 8, 20, 24], "X.....x.........", { vel: 0.85 }); odaiko.hits([10, 14], "x...............", { vel: 0.9 });
    const groove = p === 2 ? [0, 1, 18, 20, 22, 24] : [0, 2, 4, 6, 8, 18, 20, 22, 24], reply = p === 2 ? [19, 21, 23] : [1, 3, 5, 7, 19, 21, 23];
    taiko.hits(groove, "X..o..x..o..x.x.", { vel: 0.9 }); taiko.hits(reply, "X..o..x...o.....", { vel: 0.9 }); nagado.hits(reply, "..........x.xoxx", { vel: 0.9 }); nagado.hits(groove, "....o.......o...", { vel: 0.9 });
    taiko.hits([10, 12, 14], "x.....o.....o.o.", { vel: 0.85 }); nagado.hits([11, 13, 15], "......o...o.x.o.", { vel: 0.8 }); taiko.hits([11, 13, 15], "x...............", { vel: 0.85 });
    taiko.hits([9, 25], "X..o..x..x..x.xx", { vel: 0.95 }); nagado.hits(16, "x...o...x...o.o.", { vel: 0.8 }); taiko.hits(17, "x...x...x.x.xxxx", { vel: 0.95, cres: [0.55, 1.1] }); nagado.hits(17, "..o...o...o.o.o.", { vel: 0.9, cres: [0.6, 1.1] });
    taiko.hits(26, "X..o..x..o..x.x.|X.....x.........", { vel: 0.95 }); nagado.hits(26, "....o.x.....x.o.|..x.xx..x.xxx.o.", { vel: 0.9 });
    shime.hits(p === 2 ? [18, 20, 22, 24] : [2, 4, 6, 8, 18, 20, 22, 24], "..o...o...o.x.o.", { vel: 0.8 }); shime.hits([19, 21, 23, 25], "..o.x.o...o.xoo.", { vel: 0.8 });
    const harmony = `Dm Dm ${A1H} ${A2H} ${B1H} ${B2H} ${A1H} ${A2BIG} Dm Dm`;
    figure(spic, STEP, 0, `Dm Dm ${A1H} ${A2H}`, { vel: 0.62, grow: [0.9, 1.05] }); figure(spic, STEP, 18, `${A1H} ${A2BIG} Dm Dm`, { vel: 0.68 });
    hold(cello, LOW, 10, `${B1H} ${B2H} ${A1H} ${A2BIG}`, { vel: 0.64, grow: [0.9, 1.1] });
    bass.play(0, `D2 - - D2 - - A1 C2 | D2 - - D2 - - A1 C2 | ${BA1} | ${BA2}`, { vel: 0.7 }); bass.play(10, `${BB1} | ${BB2}`, { vel: 0.68 }); bass.play(18, `${BA1} | ${BA2BIG} | D2 - - D2 - - A1 C2 | D2 - - - A1 - C2 -`, { vel: 0.74 });
    // the koto answers in the gaps of the theme, and walks through B
    koto.play([0, 26], "D4! - A4 - . . . . | . . D5 Bb4 A4 - F4 E4", { vel: 0.68 }); if (p !== 2) koto.play(3, ". . F4 Bb4 D5 F5 - . | . . . . . . . . | . . F4 A4 C5 F5 - .", { vel: 0.6 }); koto.play(7, ". . F4 A4 C5 F5 - . | . . . . . . . . | . . . . D5, Bb4, A4, F4,", { vel: 0.6 });
    figure(koto, KOTO, 10, `${B1H} ${B2H}`, { vel: 0.72 }); koto.play(18, "D5! - A4 - . . . . | . . F4 Bb4 D5 F5 - . | G5 - D5 - . . . . | . . F4 A4 C5 F5 - . | D5 - A4 - . . . . | . . F4 A4 C5 F5 A5 -", { vel: 0.66 });
    hold(strings, PAD, 2, `${A1H} ${A2H}`, { vel: 0.5, grow: [0.8, 1.1] }); hold(strings, PAD, 10, `${B1H} ${B2H}`, { vel: 0.55 });
    // A
    if (p === 1) { line.play(2, T1, { vel: 0.72 }); horn.play(6, up(T2, -1), { vel: 0.78 }); } else if (p === 3) { flute.play(2, T1, { vel: 0.85 }); horn.play(2, up(T1, -1), { vel: 0.66 }); line.play(6, T2, { vel: 0.74 }); } else if (p === 2) { koto.play(2, T1, { vel: 0.85 }); flute.play(2, T1, { vel: 0.6 }); horn.play(6, up(T2, -1), { vel: 0.8 }); } else horn.play(2, `${up(T1, -1)} | ${up(T2, -1)}`, { vel: 0.8 });
    // B: strings, with the horn a sixth below at the end; the trombones open like a gate
    if (p % 2) flute.play(10, B1, { vel: 0.8 }); else line.play(10, B1, { vel: 0.7 });
    line.play(14, B2, { vel: 0.76, cres: [0.9, 1.15] }); horn.play(14, "F3 - - - - - Bb3 - | C4 - - - G3 - - - | Bb3 - - - - - G3 - | A3 - - - - - - -", { vel: 0.68, cres: [0.85, 1.15] });
    hold(trombone, LOW, 16, "Gm A", { vel: 0.66 });
    // A': the full body, the flute or the high strings above
    swellTo(cymbal, 18, 100, 0.7); swellTo(cymbal, 28, 100, 0.5);
    line.play(18, `${T1} | ${T2}`, { vel: 0.78 }); horn.play(18, `${up(T1, -1)} | ${up(T2, -1)}`, { vel: 0.78 }); hold(trombone, LOW, 22, A2BIG, { vel: 0.6 });
    flute.play(18, `${K1} | ${K2}`, { vel: 0.66 });
    horn.play(26, "D3 - - A3 - - - - | - - - - - - . .", { vel: 0.66 });
  };

  /* ---------------- N2: flight ---------------- */
  const flight = (S, p) => {
    S.tempo(116); S.bars(32); S.volume(0.92);
    const { koto, flute, horn, strings, line, spic, high, cello, bass, trombone, odaiko, taiko, nagado, shime, gong, cymbal } = parts(S, {
      koto: ["koto", 0.72, -0.4, 0.26], flute: ["flute", 0.66, 0.4, 0.38], horn: ["horn", 0.85, -0.2, 0.36], strings: ["strings", 0.34, 0.25, 0.32, { attack: 0.1 }], line: ["strings", 0.85, 0.1, 0.32],
      spic: ["cellospic", 0.7, 0.2, 0.2], high: ["stringspic", 0.48, 0.4, 0.28], cello: ["cello", 0.38, 0.25, 0.3], bass: ["bass", 0.58, 0, 0.18], trombone: ["trombone", 0.55, -0.25, 0.34],
      odaiko: ["odaiko", 0.9, 0, 0.32], taiko: ["taiko", 0.9, 0.12, 0.26], nagado: ["nagado", 0.99, -0.28, 0.26], shime: ["shime", 0.68, 0.38, 0.22], gong: ["gong", 0.41, 0.2, 0.42], cymbal: ["cymbal", 0.38, 0.3, 0.32] });
    // 0-3 entrance, 4-11 A, 12-19 B, 20-23 the still middle, 24-31 A'
    gong.note([0, 20], 0, null, 4, { vel: 0.8 }); cymbal.note([0, 12, 24], 0, "crash", 4, { vel: 0.68 });
    const run = [0, 2, 4, 6, 8, 10, 24, 26, 28, 30], back = [1, 5, 7, 9, 25, 27, 29], wide = [12, 14, 16, 18];
    odaiko.hits(run, "X.....x.....x...", { vel: 0.95 }); odaiko.hits(back, "X.........x.....", { vel: 0.9 }); odaiko.hits(wide, "X...............", { vel: 0.95 });
    taiko.hits(run, "X.oxo.X.ox..X.x.", { vel: 0.92 }); taiko.hits(back, "X.oxo.x.........", { vel: 0.92 }); nagado.hits(back, "........x.xxo.xx", { vel: 0.95 }); nagado.hits(run, "....x.......x..o", { vel: 0.85 });
    taiko.hits(wide, "X.....x.....x...", { vel: 0.9 }); taiko.hits([13, 15, 17], "x.....o.........", { vel: 0.9 }); nagado.hits([13, 15, 17], "..........x.x.xx", { vel: 0.9 });
    taiko.hits([3, 11, 31], "X..x..X..x..X.xx", { vel: 0.98 }); nagado.hits([3, 11], "..o..o..o..o.x..", { vel: 0.9 }); nagado.hits(31, "....x.xx....xxxx", { vel: 0.95 }); taiko.hits(19, "X.....x.....x.x.", { vel: 0.9 });
    shime.hits(p === 2 ? [...run.slice(5)] : run, "x.oox.o.x.oox.o.", { vel: 0.8 }); shime.hits(back, "x.oox.o.x.o.xoxo", { vel: 0.8 }); shime.hits([16, 17, 18], "x...o...x...o.o.", { vel: 0.75 });
    const head = "D3 - - A3 - - Bb3 A3", harm1 = `Dm Dm Bb As ${A1H} ${A2H}`;
    figure(spic, STEP, 0, harm1, { vel: 0.66 }); figure(spic, STEP, 24, `${A1H} ${A2BIG}`, { vel: 0.72, gallop: true }); figure(spic, STEP, 16, B2H, { vel: 0.55, grow: [0.8, 1.15] });
    bass.play(0, `D2 - - D2 - - F2 C2 | D2 - - D2 - - C2 A1 | Bb1 - - Bb1 - - F1 Bb1 | A1 - - A1 - - A1 C2 | ${BA1} | ${BA2} | ${BB1} | ${BB2}`, { vel: 0.72 });
    bass.play(24, `${BA1} | ${BA2BIG}`, { vel: 0.78 });
    hold(cello, LOW, 12, `${B1H} ${B2H} Gm F Eb As/A ${A1H} ${A2BIG}`, { vel: 0.66 });
    // entrance: trombones throw the head of the theme, the koto throws it back
    trombone.play(0, `${head} | D4 - - - - - . .`, { vel: 0.72 }); horn.play(2, "F3 - - Bb3 - - C4 D4 | E4 - - - - - - -", { vel: 0.76 });
    koto.play(1, p % 2 ? FALL : TURN, { step: 0.25, vel: 0.68 }); koto.play(3, ". . A4 E5 D5 - A4 -", { vel: 0.7 });
    // A
    const [first, second] = [[horn, line], [line, horn], [trombone, line], [line, horn]][p], low = (who, t) => (who !== line ? up(t, -1) : t);
    first.play(4, low(first, T1), { vel: 0.8 }); if (p === 3) flute.play(4, up(T1, 1), { vel: 0.5 }); second.play(8, low(second, T2), { vel: 0.8 }); first.play(8, low(first, up(K2, -1)), { vel: 0.62 });
    hold(strings, PAD, 4, `${A1H} ${A2H}`, { vel: 0.52 }); figure(high, HIGH, 8, A2H, { vel: 0.6 });
    koto.play([5, 9], ". . F4 A4 D5 F5 A5 -", { vel: 0.62 }); koto.play([7, 11], ". . . . F5 D5 A4 -", { vel: 0.6 });
    // B: wide wings, long notes, half the drums
    line.play(12, B1, { vel: 0.8 }); line.play(16, B2, { vel: 0.84, cres: [0.92, 1.1] }); if (p % 2) flute.play(12, WINGS, { vel: 0.68 }); horn.play(12, up(B1, -1), { vel: p % 2 ? 0.5 : 0.66 });
    horn.play(16, "F3 - - - - - Bb3 - | C4 - - - G3 - C4 - | D4 - - - Bb3 - G3 - | A3 - - - - - . .", { vel: 0.76 });
    hold(strings, PAD, 12, `${B1H} ${B2H}`, { vel: 0.56 }); figure(koto, KOTO, 12, B1H, { vel: 0.74 }); figure(high, HIGH, 16, B2H, { vel: 0.6, grow: [0.85, 1.1] }); hold(trombone, LOW, 16, B2H, { vel: 0.5, grow: [0.85, 1.1] });
    // the still middle: koto and shakuhachi as on the first morning, the drums gather
    koto.play(20, "G4 - - D5 - - Eb5 D5 | C5 - - A4 - - . . | Bb4 - - Eb5 - - F5 Eb5 | D5 - - - E5 - A4 -", { vel: 0.8 });
    flute.play(20, p === 2 ? "D5~2 - - - - - - - | F5 - - - E5~ - C5 - | Eb5 - - - - - G5 - | A5~ - - - - - - ." : ". . . . . . . . | . . . . F5~2 - G5 - | G5 - - - - - Bb5 - | A5~ - - - - - - .", { vel: 0.7 });
    hold(strings, PAD, 20, "Gm F Eb As/A", { vel: 0.6, grow: [0.6, 1.2] }); bass.play(20, "G1 - - - - - - - | F1 - - - - - - - | Eb2 - - - - - - - | A1 - - - A1 - A1 -", { vel: 0.68 });
    odaiko.hits([20, 21, 22], "x.........o.....", { vel: 0.85 }); nagado.hits(22, "o...o...o...o.o.|x.o.x.o.x.oox.xx", { vel: 0.95, cres: [0.5, 1.1] }); taiko.hits(23, "x.....x...x.X.X.", { vel: 0.95, cres: [0.6, 1.05] }); swellTo(cymbal, 24, 116, 0.8, "longswell");
    // A': everyone; the harmony of the answer turns to gold
    line.play(24, `${T1} | ${T2UP}`, { vel: 0.86 }); horn.play(24, `${up(T1, -1)} | ${up(T2UP, -1)}`, { vel: 0.86 }); (p % 2 ? flute : S.part("strings", { vol: 0.5, pan: 0.35, echo: 0.35 })).play(24, `${K1} | ${cut(K2, 0, 3)} | F5 - - - A5 - - -`, { vel: 0.76 });
    hold(trombone, LOW, 24, `${A1H} ${A2BIG}`, { vel: 0.6 }); figure(high, HIGH, 28, A2BIG, { vel: 0.62 });
    koto.play([25, 29], RISE, { step: 0.25, vel: 0.66 }); koto.play([27, 31], FALL, { step: 0.25, vel: 0.62 }); swellTo(cymbal, 32, 116, 0.6);
  };

  /* ---------------- N1: procession and storm ---------------- */
  const storm = (S, p) => {
    S.tempo(132); S.bars(32); S.volume(0.72);
    const { koto, flute, horn, horn2, strings, line, counter, spic, high, cello, bass, trombone, chords, odaiko, taiko, nagado, shime, gong, cymbal } = parts(S, {
      koto: ["koto", 0.78, -0.42, 0.24], flute: ["flute", 0.72, 0.45, 0.36], horn: ["horn", 0.95, -0.2, 0.34], horn2: ["horn", 0.6, -0.35, 0.4], strings: ["strings", 0.37, 0.25, 0.3], line: ["strings", 1.03, 0.1, 0.3], counter: ["strings", 0.78, 0.38, 0.34],
      spic: ["cellospic", 0.73, 0.2, 0.18], high: ["stringspic", 0.6, 0.42, 0.25], cello: ["cello", 0.42, 0.25, 0.25], bass: ["bass", 0.55, 0, 0.15], trombone: ["trombone", 0.88, -0.12, 0.3], chords: ["trombone", 0.45, -0.3, 0.34],
      odaiko: ["odaiko", 1.03, 0, 0.3], taiko: ["taiko", 1.12, 0.12, 0.24], nagado: ["nagado", 1.17, -0.3, 0.24], shime: ["shime", 0.81, 0.4, 0.2], gong: ["gong", 0.48, 0.2, 0.4], cymbal: ["cymbal", 0.46, 0.3, 0.3] });
    // 0-7 procession, 8-15 storm (B), 16-23 the dragon calls from four heights, 24-31 the theme at its grandest
    gong.note([0, 24], 0, null, 4, { vel: 1 }); gong.note(8, 0, null, 4, { vel: 0.6 }); cymbal.note([0, 8, 16, 24, 28], 0, "crash", 4, { vel: 0.78 });
    // procession: the great drums tread, the others answer
    odaiko.hits([0, 2, 4, 6], "X.......X.......", { vel: 1 }); odaiko.hits([1, 3, 5], "X.....X.....x...", { vel: 0.95 }); taiko.hits([0, 2, 4, 6], "X.....X.....X.X.", { vel: 0.95 }); taiko.hits([1, 3, 5], "X.....x..xx.....", { vel: 0.95 });
    nagado.hits([1, 3, 5], "............xxxx", { vel: 1, cres: [0.7, 1] }); nagado.hits([0, 2, 4, 6], "....o.......o...", { vel: 0.9 }); shime.hits([2, 3, 4, 5, 6], "....x.o.....x.oo", { vel: 0.8 });
    taiko.hits(7, "X..x..X..x..XxXX", { vel: 1 }); odaiko.hits(7, "X.....X.....X...", { vel: 1 }); nagado.hits(7, ".xx.xx.xx.xx....", { vel: 0.9 });
    // storm and finale: two patterns that speak to each other
    const ask = [12, 14, 24, 26, 28, 30], tell = [13, 25, 27, 29];
    odaiko.hits([8, 10], "X...........x...", { vel: 0.95 }); odaiko.hits([9, 11], "X.......x.......", { vel: 0.9 }); taiko.hits([8, 10], "X.....x..o..x.x.", { vel: 0.92 }); taiko.hits([9, 11], "x.o...x...o.....", { vel: 0.92 }); nagado.hits([9, 11], "..........x.x.xx", { vel: 0.95 });
    odaiko.hits(ask, "X.....X.....X...", { vel: 0.98 }); odaiko.hits([...tell, 15], "X.........X.....", { vel: 0.92 });
    taiko.hits(ask, "X.oxX.oxX.o.X.x.", { vel: 0.95 }); taiko.hits(tell, "X.oxX.x...o.....", { vel: 0.95 }); nagado.hits(tell, "........x.xxXoxx", { vel: 0.98 }); nagado.hits(ask, "..x...x...xx..o.", { vel: 0.8 });
    shime.hits(p === 2 ? [24, 26, 28, 30] : [8, 10, 24, 26, 28, 30], "x.o.xoo.x.o.xoo.", { vel: 0.85 }); shime.hits([9, 11, 25, 27, 29], "x.o.xoo.x.oxo.xo", { vel: 0.85 }); shime.hits([12, 13, 14], "x...o...x...o.o.", { vel: 0.8 }); taiko.hits([15, 31], "X..x..X.X.x.XxXX", { vel: 1 }); nagado.hits([15, 31], ".oo.oo...x.x....", { vel: 0.95 }); odaiko.hits(31, "X.....X.X...X...", { vel: 1 });
    // the calls: a blow on the theme's rhythm, then drums alone
    taiko.hits([16, 18, 20], "X.....X.....X.X.|X...x.xoX.xox.xx", { vel: 0.98 }); odaiko.hits([16, 18, 20], "X.....X.....X...|X.......X.......", { vel: 0.95 }); nagado.hits([17, 19, 21], "..xx..x...xx.x..", { vel: 0.9 });
    taiko.hits(22, "X.....X.....X.X.|X...........XxXX", { vel: 1 }); odaiko.hits(22, "X.....X.....X...|X...........X...", { vel: 1 }); nagado.hits(23, "........x.xxxxxx", { vel: 1, cres: [0.45, 1] }); shime.hits([17, 19, 21], "x.o.x.o.x.o.x.oo", { vel: 0.8 });
    swellTo(cymbal, 8, 132, 0.7); swellTo(cymbal, 24, 132, 0.95); swellTo(cymbal, 32, 132, 0.8);
    // the ground: ostinato, bass, low strings
    const calls = "Dm Dm F F Gm Eb As", grand = `Dm Bb EM F ${A2BIG}`;
    figure(spic, STEP, 0, `${A1H} ${A2H}`, { vel: 0.68 }); figure(spic, STEP, 8, `${B1H} ${B2H}`, { vel: 0.7, gallop: true }); ["Dm", "F", "Gm", "As"].forEach((c, i) => figure(spic, STEP, 16 + 2 * i, c, { vel: 0.66 + 0.03 * i })); ["D3", "F2", "Eb3"].forEach((n, i) => spic.play(17 + 2 * i, `${n}! . . ${n} . . . .`, { vel: 0.7 })); figure(spic, STEP, 24, grand, { vel: 0.75, gallop: true });
    spic.play(23, "A2! . . . . . . .", { vel: 0.8 });
    bass.play(0, `${BA1} | ${BA2} | ${BB1} | ${BB2}`, { vel: 0.78 }); bass.play(16, "D2 - - D2 - - F2 C2 | D2 - - D2 - - E2 E2 | F2 - - F2 - - D2 C2 | F2 - - F2 - - F2 F2 | G2 - - G2 - - Bb2 F2 | Eb2 - - Eb2 - - Bb1 Bb1 | A1 - - A1 - - A1 A1 | A1 - . . . . . .", { vel: 0.78 });
    bass.play(24, `${BA1.replace(/G1 - - G1.*?\|/, "Eb2 - - Eb2 - - Bb1 G1 |")} | ${BA2BIG}`, { vel: 0.84 });
    hold(cello, LOW, 0, `${A1H} ${A2H} ${B1H} ${B2H} ${calls}`, { vel: 0.66 }); hold(cello, LOW, 24, grand, { vel: 0.74 });
    // procession
    const brass = (bar, text, vel) => { horn.play(bar, text, { vel }); trombone.play(bar, text, { vel: vel * 0.88 }); };
    brass(0, up(T1, -1), 0.84); if (p === 1 || p === 3) { line.play(4, T2, { vel: 0.8 }); horn.play(4, up(T2, -1), { vel: 0.8 }); hold(chords, LOW, 4, A2H, { vel: 0.7 }); } else brass(4, up(T2, -1), 0.86);
    hold(strings, PAD, 0, `${A1H} ${A2H}`, { vel: 0.62 }); if (p !== 1) counter.play(4, K2, { vel: 0.62 });
    koto.play([1, 5], RISE, { step: 0.25, vel: 0.7 }); koto.play([3], TURN.replace(/Bb4/g, "C5"), { step: 0.25, vel: 0.66 });
    // storm: the strings soar, the koto runs above
    if (p === 2) brass(8, up(B1, -1), 0.84); else line.play(8, B1, { vel: 0.86 });
    line.play(12, B2, { vel: 0.9 }); (p % 2 ? flute : counter).play(8, WINGS, { vel: 0.72 });
    if (p !== 2) horn.play(8, "Bb3 - - - - - D4 - | C4 - - - - - G3 - | A3 - - - - - C4 - | D4 - - - A3 - - -", { vel: 0.78 });
    horn.play(12, "Bb3 - - - - - D4 - | E4 - - - C4 - - - | D4 - - - Bb3 - G3 - | A3 - - - - - . .", { vel: 0.78 }); hold(chords, LOW, 12, B2H, { vel: 0.68, grow: [0.85, 1.1] });
    figure(high, HIGH, 12, B2H, { vel: 0.66 }); koto.play([9, 13], ". . . . G4 A4 C5 D5 E5! - D5 C5 G4 - - -", { step: 0.25, vel: 0.72 }); koto.play(11, FALL, { step: 0.25, vel: 0.7 });
    // four calls, rising; the answers above
    brass(16, "D3 - - A3 - - Bb3 A3 | D4! - - - - - . . | F3 - - C4 - - D4 C4 | F4! - - - - - . . | G3 - - D4 - - Eb4 D4 | G4! - - - - - . .", 0.88); trombone.play(22, "A3 - - E4 - - F4 E4 | E4! - . . . . . .", { vel: 0.8 }); horn.play(22, "A3 - - E4 - - F4 E4 | A4! - . . . . . .", { vel: 0.9 });
    ["Dm", "F", "Gm", "As"].forEach((c, i) => hold(strings, PAD, 16 + 2 * i, c, { vel: 0.6 + 0.05 * i })); strings.play(23, "A3+E4+A4! - . . . . . .", { vel: 0.8 });
    if (p === 3) line.play(16, "D4 - - A4 - - Bb4 A4 | D5! - - - - - . . | F4 - - C5 - - D5 C5 | F5! - - - - - . . | G4 - - D5 - - Eb5 D5 | G5! - - - - - . .", { vel: 0.78 });
    koto.play(17, FALL, { step: 0.25, vel: 0.76 }); koto.play(19, "C5! - A4 C5 D5 F5 A5 F5 D5 C5 A4 - F4, A4, C5 -", { step: 0.25, vel: 0.76 }); koto.play(21, "G5! - Eb5 D5 Bb4 D5 Eb5 G5 Bb5! - G5 - Eb5 - D5 -", { step: 0.25, vel: 0.78 });
    (p % 2 ? flute : counter).play(17, ". . . . A5 - F5 - | . . . . . . . . | . . . . C6 - A5 - | . . . . . . . . | . . . . Bb5 - G5 - | A5 - - - - - - - ", { vel: 0.76 });
    // the summit: Eb under the third bar, the horns an octave higher, gold under the second call
    brass(24, up(T1, -1), 0.92); brass(28, up(T2UP, -1), 0.95); line.play(24, `${T1} | ${T2UP}`, { vel: 0.95 }); counter.play(24, `${K1} | ${cut(K2, 0, 3)} | F5 - - - A5 - - -`, { vel: 0.86 });
    if (p % 2) flute.play(28, up(T2UP, 1), { vel: 0.52 });
    horn2.play(24, T1, { vel: 0.85 }); hold(horn2, PAD, 28, A2BIG, { vel: 0.7 }); hold(strings, PAD, 24, grand, { vel: 0.7 }); figure(high, HIGH, 24, grand, { vel: 0.68, gallop: p % 2 === 1 });
    koto.play([25, 29], RISE, { step: 0.25, vel: 0.8 }); koto.play([27, 31], FALL, { step: 0.25, vel: 0.76 });
  };

  defineSong("dragon", { title: "龍王 · The Summit", space: { size: 3.2, bright: 0.55 }, write(S, level, pass) { [mist, gate, armour, flight, storm][level](S, pass); } });
}
