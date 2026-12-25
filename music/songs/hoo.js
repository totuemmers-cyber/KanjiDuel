/* 鳳凰, the phoenix. E-flat major without its fourth, A flat: where that note would stand there is a bright A natural, or nothing.
   One hymn, and in it one gesture: a short step and a wide leap that lands on the second beat, like a wing-beat. The wings open with every phrase:
   a sixth (Eb-C), a seventh (F-Eb), an octave (G-G); then the line glides home. The drums beat the same short-long.
     N5  ash: a cluster of high strings like a sho, the hymn on a lone harp, a small bird answering
     N4  ember: the horn takes the hymn, harp and koto glimmer round it, a slow wing-beat in the drums
     N3  flame: low strings begin to flicker, hymn in strings and horn, the C minor song like smoke between
     N2  the bird rises: spiccato above the flicker; in the middle nearly silence, and sixth upon sixth climbs out of it
     N1  full fire: galloping drums, the climb lifts the whole song a tone higher, last hymn in F; F is also the bright chord of E flat, so the way back is one step */
{
  /* ---------------- The hymn and what belongs to it; one step is an eighth ---------------- */
  const A1 = "Eb4 - C5! - - Bb4 G4 - | Bb4 - - - - - G4 - | F4 - Eb5! - - D5 Bb4 - | C5 - - - - Bb4 A4 -";       // sixth, seventh
  const A2 = "G4 - G5! - - F5 Eb5 - | D5 - - - - - Bb4 - | C5 - - Bb4 G4 - F4 - | Eb4 - - - - - . .";           // octave, and home
  const A2UP = "G4 - G5! - - F5 Eb5 - | D5 - - - - - Bb4 - | C5 - - D5 F5 - D5 - | Eb5! - - - - - - -";         // … home at the top
  const B1 = "Eb5 - - - - D5 C5 - | G5! - - - - - F5 - | Eb5 - - D5 C5 - Bb4 - | A4 - - - - - C5 -";            // smoke: long falling lines
  const B2 = "D5 - - - - C5 Bb4 - | F5! - - - - - Eb5 D5 | Eb5 - - F5 G5 - A5 - | Bb5! - - - - - . .";          // … and the rise through A natural
  const CALL = ["G3 - Eb4! - - D4 C4 -", "Bb3 - G4! - - F4 D4 -", "C4 - A4! - - G4 F4 -", "D4 - Bb4! - - A4 F4 -"];   // the climb: the wing-beat alone, higher each time
  // above the hymn: it moves where the hymn rests
  const K1 = "G5 - - - - - Eb5 - | D5 - F5 G5 Bb5 - - - | G5 - - - - F5 Eb5 - | F5 - - G5 A5 - C6 -";
  const K2 = "C6 - - - - Bb5 G5 - | F5 - G5 A5 Bb5 - F5 - | A5 - - - F5 - D5 - | Eb5 - G5 - Bb5 - - -";
  // below it, a second voice
  const S1 = "Bb3 - Eb4 - - - - - | D4 - - - - - Bb3 - | C4 - G4 - - F4 G4 - | F4 - - - - - - -";
  const S2 = "Eb4 - C5 - - - G4 - | Bb4 - - - - - G4 - | A4 - - F4 D4 - - - | Bb3 - - - - - . .";
  const S2LOW = "Eb4 - C4 - - - G3 - | Bb3 - - - - - G3 - | A3 - - C4 Bb3 - F3 - | G3 - - - - - . .";            // for the horn
  const S2UP = "Eb4 - C5 - - - G4 - | Bb4 - - - - - G4 - | A4 - - Bb4 Bb4 - F4 - | G4 - - - - - - -";
  // under the second song, for horn or cello; and high above it
  const V1 = "G3 - - - - - Eb3 - | D3 - - - Bb3 - - - | C4 - - - G3 - - - | F3 - - - A3 - C4 -", V2 = "Bb3 - - - - - G3 - | D4 - - - Bb3 - - - | G3 - - - A3 - C4 - | D4 - - - - - . .";
  const W1 = "G5 - - - - - - - | Bb5 - - - D6 - - - | C6 - - - G5 - - - | F5 - - G5 A5 - - -", W2 = "Bb5 - - - G5 - - - | D6 - - - Bb5 - - - | C6 - - - C6 - - - | D6 - - - - - . .";

  /* ---------------- The harmony ---------------- */
  const HA1 = "Eb Gd Cm F", HA2 = "Cm Gm F/Bb Eb", HB1 = "Cm Gm Cm F", HB2 = "Gm Bb Cm/F Bb", HC = "Cm Cm Gd Gd F F";
  //   harp and koto a-h | flicker of the low strings a-d | short strings a-c | held strings | low strings, held | bass a b | the sho
  const CHORDS = {
    Eb: ["Eb3 Bb3 Eb4 G4 Bb4 Eb5 G5 Bb5", "Eb3 Bb2 G3 F3", "Bb3 Eb4 G4", "G3+Bb3+Eb4", "Eb3+Bb3", "Eb2 Bb1", "F5+Bb5+C6"],
    Gd: ["D3 Bb3 D4 G4 Bb4 D5 G5 Bb5", "D3 Bb2 G3 F3", "Bb3 D4 G4", "G3+Bb3+D4", "D3+G3", "D2 G1", "F5+Bb5+D6"],       // G minor over D
    Gm: ["G2 D3 G3 Bb3 D4 G4 Bb4 D5", "G2 D3 Bb2 C3", "Bb3 D4 G4", "G3+Bb3+D4", "G2+D3", "G1 D2", "F5+Bb5+D6"],
    Cm: ["C3 G3 C4 Eb4 G4 C5 Eb5 G5", "C3 G2 Eb3 F3", "C4 Eb4 G4", "G3+C4+Eb4", "C3+G3", "C2 G1", "G5+Bb5+C6"],
    F: ["F3 C4 F4 A4 C5 F5 A5 C6", "F2 C3 A2 G2", "A3 C4 F4", "A3+C4+F4", "F2+C3", "F1 C2", "F5+G5+C6"],
    Fe: ["Eb3 C4 F4 A4 C5 F5 A5 C6", "Eb3 C3 A3 G3", "A3 C4 F4", "A3+C4+F4", "Eb3+C4", "Eb2 Eb2", "F5+G5+C6"],           // F over E flat: the gold of the dawn
    Bb: ["Bb2 F3 Bb3 D4 F4 Bb4 D5 F5", "Bb2 F2 D3 C3", "Bb3 D4 F4", "F3+Bb3+D4", "Bb2+F3", "Bb1 F1", "F5+Bb5+C6"],
  };
  const PLUCK = 0, FLICKER = 1, SPARK = 2, PAD = 3, LOW = 4, ROOT = 5, SHO = 6;
  // the flicker: low - high on the first two beats, like the hymn
  const FLAME = "a! b, c! b, d b, c b,", FLAME2 = "a! b, c! b, d b, a/a, b,", BLAZE = "a!/a, b, c!/c, b, d/d, b, c b,";
  const FIRE = "c! b, a, b, c! b, a, b, c b, a, b, c b, a, b,", FIRE2 = "a! b, c, b, a! b, c, b, a, b, c b, a, b, c! b,";      // 16ths, high strings
  const SPIN = [". b, c b, . b, c b,", ". b, c b, a b, c/b, a,"];                                                 // … and lighter, in eighths
  // harp runs in 16ths, one bar each, from the second beat: feathers in the long notes of the hymn
  const RUN = { Gd: ". . G4 Bb4 C5 D5 F5 G5 Bb5 C6 D6 F6 G6 - - -", F: ". . F4 G4 A4 C5 D5 F5 G5 A5 C6 D6 F6 - - -", Eb: ". . Eb4 F4 G4 Bb4 C5 Eb5 F5 G5 Bb5 C6 Eb6 - - -", fall: "Bb5! G5 F5 D5 C5 Bb4 G4 F4 G4 Bb4 C5 D5 F5 - - -", Cm: ". . C4 D4 Eb4 G4 Bb4 C5 D5 Eb5 G5 Bb5 C6 - - -" };

  /* ---------------- Helpers ---------------- */
  const oct = (text, n) => text.replace(/([A-G]b?)(\d)/g, (_, k, o) => k + (Number(o) + n));
  const cut = (text, from, to) => text.split(" | ").slice(from, to).join(" | ");
  const bend = (text) => text.replace(/(\S+ - [A-G]b?\d)(!? - - \S+ \S+ -)/g, "$1~$2");      // a lone singer slides into the leap
  /* A figure for each bar, the letters standing for the notes of its chord (X/Y: a chord for each half); several figures take turns. */
  const figure = (part, column, bar, harmony, shapes, o = {}) => harmony.split(" ").forEach((pair, i, all) => {
    const [x, y = x] = pair.split("/"), [from, to] = o.grow || [1, 1], list = [].concat(shapes), words = list[i % list.length].split(" ");
    if (x !== y && words[words.length / 2] === "-") words[words.length / 2] = "a";                          // a new chord is a new note
    part.play(bar + i, words.map((w, k) => w.replace(/[a-h]/g, (c) => CHORDS[k < words.length / 2 ? x : y][column].split(" ")["abcdefgh".indexOf(c)])).join(" "),
      { step: 4 / words.length, ...o, vel: (o.vel || 0.65) * (from + (to - from) * i / Math.max(1, all.length - 1)) });
  });
  const hold = (part, column, bar, harmony, o = {}) => harmony.split(" ").forEach((pair, i, all) => {
    const [from, to] = o.grow || [1, 1], cs = pair.split("/");
    part.play(bar + i, cs.map((c) => `${CHORDS[c][column]}:${4 / cs.length}`).join(" "), { step: 1, ...o, vel: (o.vel || 0.6) * (from + (to - from) * i / Math.max(1, all.length - 1)) });
  });
  /* The players of a level. A part is opened with its first note, so that no level loads an instrument it does not play. */
  const players = (S, book, tune = 0) => Object.fromEntries(Object.entries(book).map(([key, [inst, vol, pan, echo, more = {}]]) => {
    let p; const act = (how) => (...x) => (p = p || S.part(inst, { vol, pan, echo, ...more, tune: (more.tune || 0) + tune }))[how](...x);
    return [key, { play: act("play"), hits: act("hits"), note: act("note") }];
  }));
  const swellTo = (cymbal, bar, bpm, vel) => cymbal.note(0, bar * 4 - 2 * bpm / 60, "swell", 4, { vel });      // breaks on this bar line
  const HIGH = { tune: 5 }, G = { tune: 0.1 };                                                               // a smaller taiko; the chime on G

  /* ---------------- N5: ash ---------------- */
  const ash = (S, p) => {
    S.tempo(72); S.bars(20); S.volume(1.14);
    const { sho, harp, left, koto, bird, violin, cello, odaiko, chime } = players(S, {
      sho: ["strings", 0.3, 0.15, 0.5, { attack: 1.1, release: 1.6 }], harp: ["harp", 0.85, -0.2, 0.4], left: ["harp", 0.6, -0.25, 0.4], koto: ["koto", 0.6, 0.35, 0.4], bird: ["ocarina", 0.5, 0.4, 0.5],
      violin: ["violin", 0.52, 0.15, 0.5, { attack: 0.08 }], cello: ["cello", 0.42, -0.1, 0.45, { attack: 0.4, release: 1.1 }], odaiko: ["odaiko", 0.55, 0, 0.5], chime: ["chime", 0.7, 0.5, 0.5, G] });
    // the first light: a cluster, a drum far below, the leap of a sixth
    odaiko.hits(0, "X.........o.....", { vel: 0.8 }); odaiko.hits([6, 14], "x...o...........", { vel: 0.8 }); odaiko.hits(10, "x...............", { vel: 0.8 }); chime.note([0, 10], 0, null, 4, { vel: 0.5 }); chime.note(18, 2, null, 4, { vel: 0.4 });
    hold(sho, SHO, 0, "Eb Fe", { vel: 0.62 }); hold(sho, SHO, 4, "Cm F", { vel: 0.5 }); hold(sho, SHO, 8, "F/Bb Eb", { vel: 0.5 }); hold(sho, SHO, p % 2 ? 12 : 14, "Cm F", { vel: 0.5 }); hold(sho, SHO, 16, "F/Bb Eb Fe Bb", { vel: 0.6, grow: [0.85, 1] });
    harp.play(0, "Eb3 - Bb3 - Eb4 - C5 - | A4 - - - - - . .", { vel: 0.6 }); cello.play(0, "Eb2+Bb2:8 Eb2+C3:8", { vel: 0.55 });
    // the hymn on the harp; the bird answers from the rim of the valley
    const hands = ["a - - b - - . .", "a - b - . . c, -"], [first, second] = [[harp, violin], [violin, harp], [koto, violin], [harp, cello]][p];
    first.play(2, first === violin ? bend(A1) : A1, { vel: 0.7 }); second.play(6, second === violin ? bend(A2) : second === cello ? oct(A2, -1) : A2, { vel: second === cello ? 1 : 0.72 });
    figure(left, PLUCK, 2, `${HA1} ${HA2}`, hands, { vel: 0.58 }); if (second !== cello) hold(cello, LOW, 6, HA2, { vel: 0.55 });
    bird.play(3, ". . . . D5, F5, G5 - | . . . . . . . . | . . . . . . A5, C6,", { vel: 0.55 }); bird.play(7, ". . . . F5, G5, Bb5 - | . . . . . . . . | . . Eb5 - G5 F5 - -", { vel: 0.55 });
    // smoke: the second song, the koto's hands moving against each other
    (p % 2 ? violin : bird).play(10, B1, { vel: 0.68 }); hold(cello, LOW, 10, HB1, { vel: 0.6 });
    koto.play(10, "C3+G4 - . . G3+Eb4 - C4 - | G2+Bb4 - . . D3+G4 - G3+D4 - | C3+G4 - . . G3+Eb4 - C4 - | F3+C4 - A3 - C4 - F4 -", { vel: 0.6 });
    // the octave once more, harp and violin together, and back into the light
    harp.play(14, A2, { vel: 0.72 }); violin.play(14, p === 1 ? K2.replace("Eb5 - G5 - Bb5 - - -", "Eb5 - - - - - . .") : bend(A2), { vel: 0.6 }); figure(left, PLUCK, 14, HA2, hands, { vel: 0.6 }); hold(cello, LOW, 14, `${HA2} Fe Bb`, { vel: 0.58, grow: [1, 0.8] });
    bird.play(15, ". . . . F5, G5, Bb5 - | . . . . . . . . | . . . . G5, F5, G5 -", { vel: 0.55 });
    harp.play(18, "C5 - A4 - F4 - C4 - | D4 - - - F4, - Bb4, -", { vel: 0.55 }); if (p > 1) koto.play(18, ". . . . . . F5, G5, | F5, - D5, - Bb4, - . .", { vel: 0.55 });
  };

  /* ---------------- N4: ember ---------------- */
  const ember = (S, p) => {
    S.tempo(84); S.bars(24); S.volume(0.87);
    const { pad, line, harp, koto, bird, violin, horn, cello, bass, odaiko, taiko, small, chime, cymbal } = players(S, {
      pad: ["strings", 0.32, 0.2, 0.42, { attack: 0.3, release: 0.8 }], line: ["strings", 0.66, 0.1, 0.4, { attack: 0.08 }], harp: ["harp", 0.66, -0.35, 0.32], koto: ["koto", 0.5, 0.42, 0.32], bird: ["ocarina", 0.5, 0.45, 0.45], violin: ["violin", 0.62, 0.25, 0.45],
      horn: ["horn", 0.74, -0.15, 0.45], cello: ["cello", 0.45, -0.05, 0.35, { attack: 0.15, release: 0.6 }], bass: ["bass", 0.5, 0, 0.25, { attack: 0.06 }],
      odaiko: ["odaiko", 0.65, 0, 0.42], taiko: ["taiko", 0.55, -0.15, 0.38], small: ["taiko", 0.42, 0.3, 0.38, HIGH], chime: ["chime", 0.7, 0.5, 0.5, G], cymbal: ["cymbal", 0.25, 0.25, 0.4] });
    const thin = p === 2, harmony = `${HA1} ${HA2} ${HB1} ${HB2} ${HA1} Cm Gm F/Bb Eb/Fe`;
    odaiko.hits([0, 8, 16], "X.........o.....", { vel: 0.95 }); odaiko.hits([4, 12, 20], "x...............", { vel: 0.9 }); chime.note([0, 16], 0, null, 4, { vel: 0.6 }); chime.note([7, 15], 2, null, 4, { vel: 0.4 });
    // the wing-beat, short - long, and its answer
    taiko.hits(thin ? [4, 6, 12, 14, 16, 18, 20, 22] : [0, 2, 4, 6, 12, 14, 16, 18, 20, 22], "x...x...........", { vel: 0.85 }); taiko.hits([5, 13, 17, 19, 21], "x...x.....o.....", { vel: 0.85 }); taiko.hits([8, 10], "x...............", { vel: 0.8 });
    small.hits([5, 13, 17, 19, 21], "............o.x.", { vel: 0.85 }); small.hits([7, 11], "........o...x.oo", { vel: 0.85 }); small.hits([15, 23], "....o...o.x.x.xx", { vel: 0.9, cres: [0.6, 1.1] });
    // harp in rising and falling waves, bass and low strings under it
    figure(harp, PLUCK, 0, harmony, ["a b c d e, d c b,", "a b d e f, e d b,"], { vel: 0.6, grow: [0.92, 1.1] });
    hold(cello, LOW, 0, harmony, { vel: 0.58, grow: [0.9, 1.1] }); figure(bass, ROOT, 0, harmony, ["a - - - - - b -", "a - - - a - b -"], { vel: 0.64, grow: [0.9, 1.1] });
    hold(pad, PAD, 4, HA2, { vel: 0.52 }); hold(pad, PAD, 12, HB2, { vel: 0.6, grow: [0.8, 1.15] }); hold(pad, PAD, 16, `${HA1} Cm Gm F/Bb Eb/Fe`, { vel: 0.66 });
    // A: the horn, answered by the bird
    if (p === 1) { violin.play(0, bend(A1), { vel: 0.74 }); horn.play(4, oct(A2, -1), { vel: 0.78 }); } else if (p === 3) { horn.play(0, oct(A1, -1), { vel: 0.76 }); line.play(4, A2, { vel: 0.7 }); } else horn.play(0, `${oct(A1, -1)} | ${oct(A2, -1)}`, { vel: 0.78 });
    bird.play(1, ". . D5, F5, G5 - . . | . . . . . . . . | . . . . A5, G5, C6 -", { vel: 0.58 }); bird.play(5, ". . F5, G5, Bb5 - F5 - | . . . . . . . . | . . Eb5 F5 G5 - F5, -", { vel: 0.58 });
    // B: violin or bird, then the strings lift it
    (thin ? bird : p === 3 ? line : violin).play(8, B1, { vel: 0.72 }); line.play(12, B2, { vel: 0.72, cres: [0.88, 1.12] }); horn.play(8, `${V1} | ${V2}`, { vel: 0.55 });
    koto.play([9], ". . Bb4 D5 F5 - D5, -", { vel: 0.62 }); koto.play(11, ". . C5 F5 A5 - F5, -", { vel: 0.62 }); koto.play(13, ". . F5 D5 Bb4 - F4, -", { vel: 0.62 }); koto.play(15, ". . D5 F5 Bb5 - C6 -", { vel: 0.64 });
    // A: strings, the horn moving under them
    swellTo(cymbal, 16, 84, 0.55); cymbal.note(16, 0, "soft", 4, { vel: 0.65 });
    if (p === 1) { horn.play(16, oct(A1, -1), { vel: 0.82 }); violin.play(16, K1, { vel: 0.6 }); } else { line.play(16, A1, { vel: 0.74 }); horn.play(16, S1.replace("G4 - - F4 G4", "G3 - - - -"), { vel: 0.58 }); if (p === 3) violin.play(16, K1, { vel: 0.58 }); }
    line.play(20, A2, { vel: 0.78 }); horn.play(20, oct(A2, -1), { vel: 0.72 }); violin.play(20, K2.replace("Eb5 - G5 - Bb5 - - -", "Eb5 - G5 - F5 - - -"), { vel: 0.58 });
    koto.play([17], ". . D5 F5 G5 - . .", { vel: 0.64 }); koto.play(19, ". . . . A5 G5 F5 C5", { vel: 0.64 }); koto.play(21, ". . F5 G5 Bb5 - . .", { vel: 0.64 }); koto.play(23, "G5 - Bb5 - A5 F5 C5 A4", { vel: 0.6 });
  };

  /* ---------------- N3: flame ---------------- */
  const flame = (S, p) => {
    S.tempo(100); S.bars(28); S.volume(0.85);
    const { pad, line, second, harp, koto, bird, violin, horn, trombone, cello, bass, low, short, odaiko, taiko, small, chime, cymbal } = players(S, {
      pad: ["strings", 0.32, 0.25, 0.35, { attack: 0.18, release: 0.5 }], line: ["strings", 0.74, 0.1, 0.34, { attack: 0.04 }], second: ["strings", 0.5, 0.3, 0.36], harp: ["harp", 0.7, -0.38, 0.3], koto: ["koto", 0.6, 0.42, 0.28], bird: ["ocarina", 0.6, 0.45, 0.4], violin: ["violin", 0.72, 0.28, 0.38],
      horn: ["horn", 0.78, -0.18, 0.4], trombone: ["trombone", 0.36, -0.28, 0.4, { attack: 0.12, swell: true }], cello: ["cello", 0.45, -0.05, 0.3, { attack: 0.08 }], bass: ["bass", 0.55, 0, 0.2], low: ["cellospic", 0.62, -0.1, 0.22], short: ["stringspic", 0.45, 0.35, 0.28],
      odaiko: ["odaiko", 0.8, 0, 0.35], taiko: ["taiko", 0.8, -0.12, 0.3], small: ["taiko", 0.62, 0.32, 0.3, HIGH], chime: ["chime", 0.7, 0.5, 0.45, G], cymbal: ["cymbal", 0.32, 0.3, 0.35] });
    // two bars of flicker, A 2-9, B 10-17, A 18-25, two bars of dawn
    const last = `${HA1} Cm Gm F/Bb Eb`, all = `Eb Fe ${HA1} ${HA2} ${HB1} ${HB2} ${last} Fe Bb`;
    cymbal.note([0, 18], 0, "crash", 4, { vel: 0.55 }); chime.note([0, 10, 18, 26], 0, null, 4, { vel: 0.7 });
    odaiko.hits([0, 2, 4, 6, 8, 18, 20, 22, 24], "X.........x.....", { vel: 0.95 }); odaiko.hits([10, 12, 14, 16, 26], "X...............", { vel: 0.9 }); odaiko.hits([3, 7, 19, 23], "x.....o.........", { vel: 0.9 });
    const ask = p === 2 ? [6, 8, 18, 20, 22, 24] : [2, 4, 6, 8, 18, 20, 22, 24], tell = p === 2 ? [7, 19, 21, 23] : [3, 5, 7, 19, 21, 23];
    taiko.hits(ask, "X...X..o..x.o...", { vel: 0.92 }); taiko.hits(tell, "X...X.....o.....", { vel: 0.92 }); small.hits(ask, "..o...o.......x.", { vel: 0.85 }); small.hits(tell, "......x.x.oxx.x.", { vel: 0.9 });
    taiko.hits([0, 1, 26], "x...x...........", { vel: 0.85 }); small.hits([1, 26], "........o.x.x.xx", { vel: 0.85, cres: [0.6, 1.1] });
    taiko.hits([10, 12, 14, 16], "x...x.........o.", { vel: 0.8 }); small.hits([11, 13, 15], "....o.....o.x.o.", { vel: 0.8 }); taiko.hits([9, 25], "X...X..x..x.x.xx", { vel: 0.92 }); taiko.hits(17, "x...x...x.x.xxxx", { vel: 0.95, cres: [0.6, 1.1] }); small.hits(17, "..o...o...o.x.x.", { vel: 0.9, cres: [0.6, 1.1] }); taiko.hits(27, "x...x...x.o.x.xx", { vel: 0.9 });
    // the flicker; through B it sinks to embers
    figure(low, FLICKER, 0, `Eb Fe ${HA1} ${HA2}`, [FLAME, FLAME2], { vel: 0.62, grow: [0.85, 1.05] }); figure(low, FLICKER, 14, HB2, "a . . b, a . b, .", { vel: 0.6, grow: [0.85, 1.15] }); figure(low, FLICKER, 18, `${last} Fe Bb`, [FLAME, FLAME2], { vel: 0.68, grow: [1, 0.92] });
    figure(short, SPARK, 22, "Cm Gm F/Bb Eb", ". b, c b, . b, c b,", { vel: 0.6 });
    figure(bass, ROOT, 0, all, ["a - - - a - b -", "a - - a - - b -"], { vel: 0.7 }); hold(cello, LOW, 10, `${HB1} ${HB2} ${last}`, { vel: 0.6 });
    figure(harp, PLUCK, 2, `${HA1} ${HA2}`, ["a . c d e . d .", "a . d e f e d ."], { vel: 0.58 }); figure(harp, PLUCK, 10, `${HB1} ${HB2}`, ["a b c d e, d c b,", "a c d e f, e d c,"], { vel: 0.64 }); figure(harp, PLUCK, 18, last, ["a . c d e . d .", "a c d e f e d c,"], { vel: 0.66 });
    harp.play(0, "Eb3 - Bb3 - Eb4 G4 C5 - | A4 - F4 A4 C5 F5 A5 -", { vel: 0.66 }); harp.play(26, "Eb3 - C4 - F4 A4 C5 - | D5 - Bb4 D5 F5 Bb5 D6 -", { vel: 0.66 });
    koto.play([1], ". . . . C6 A5 F5 C5", { vel: 0.64 }); koto.play([3, 19], ". . D5 F5 G5 Bb5 - .", { vel: 0.66 }); koto.play([5, 21], ". . F5 A5 C6 A5 - .", { vel: 0.66 }); koto.play([7, 23], ". . Bb5 G5 F5 D5 - .", { vel: 0.66 }); koto.play([9, 25], ". . G5 F5 Eb5 C5 Bb4 -", { vel: 0.64 });
    hold(pad, PAD, 0, `Eb Fe ${HA1} ${HA2}`, { vel: 0.56 }); hold(pad, PAD, 14, HB2, { vel: 0.58, grow: [0.8, 1.15] }); hold(pad, PAD, 18, `${last} Fe Bb`, { vel: 0.64 });
    // A
    const [first, then] = [[horn, line], [line, horn], [violin, line], [horn, violin]][p], as = (who, t) => (who === horn ? oct(t, -1) : who === violin ? bend(t) : t);
    first.play(2, as(first, A1), { vel: 0.8 }); then.play(6, as(then, A2), { vel: 0.8 }); if (p === 2) horn.play(2, oct(A1, -1), { vel: 0.6 });
    if (p !== 2) bird.play(3, ". . D5, F5, G5 - Bb5 - | . . . . . . . . | . . . . A5, G5, C6 -", { vel: 0.6 }); (then === horn ? second : horn).play(6, then === horn ? S2 : S2LOW, { vel: 0.56 });
    // B: the bird alone above the harp, then strings and horn grow out of it
    (p % 2 ? violin : bird).play(10, B1, { vel: 0.76 }); horn.play(10, V1, { vel: 0.56 });
    line.play(14, B2, { vel: 0.76, cres: [0.88, 1.12] }); horn.play(14, V2, { vel: 0.68, cres: [0.85, 1.15] }); if (p > 1) violin.play(14, W2, { vel: 0.56 }); hold(trombone, LOW, 16, "Cm/F Bb", { vel: 0.62 });
    // A in octaves, the violin above
    swellTo(cymbal, 18, 100, 0.65); swellTo(cymbal, 28, 100, 0.45);
    line.play(18, `${A1} | ${A2UP}`, { vel: 0.8 }); horn.play(18, `${oct(A1, -1)} | ${oct(A2UP, -1)}`, { vel: 0.78 }); (p === 1 ? bird : violin).play(18, p === 1 ? K1 : `${K1} | ${K2}`, { vel: 0.64 }); hold(trombone, LOW, 22, "Cm Gm F/Bb Eb", { vel: 0.58 });
    horn.play(26, "Eb3 - C4 - - Bb3 A3 - | Bb3 - - - - - . .", { vel: 0.66 }); line.play(26, "A4+C5 - - - - - - - | Bb4+D5 - - - - - . .", { vel: 0.5 });
  };

  /* ---------------- N2: the bird rises ---------------- */
  const rise = (S, p) => {
    S.tempo(118); S.bars(32); S.volume(0.82);
    const { sho, pad, line, second, harp, koto, bird, violin, horn, trombone, cello, bass, low, short, odaiko, taiko, small, chime, cymbal } = players(S, {
      sho: ["strings", 0.3, 0.2, 0.45, { attack: 0.8, release: 1 }], pad: ["strings", 0.34, 0.25, 0.32, { attack: 0.1 }], line: ["strings", 0.86, 0.1, 0.32], second: ["strings", 0.58, 0.32, 0.34], harp: ["harp", 0.78, -0.4, 0.28], koto: ["koto", 0.66, 0.42, 0.26], bird: ["ocarina", 0.66, 0.45, 0.4], violin: ["violin", 0.8, 0.3, 0.36],
      horn: ["horn", 0.86, -0.2, 0.36], trombone: ["trombone", 0.52, -0.28, 0.34], cello: ["cello", 0.5, -0.05, 0.3], bass: ["bass", 0.58, 0, 0.18], low: ["cellospic", 0.68, -0.12, 0.2], short: ["stringspic", 0.52, 0.38, 0.26],
      odaiko: ["odaiko", 0.84, 0, 0.32], taiko: ["taiko", 0.9, -0.12, 0.26], small: ["taiko", 0.74, 0.34, 0.26, HIGH], chime: ["chime", 0.75, 0.5, 0.42, G], cymbal: ["cymbal", 0.36, 0.3, 0.32] });
    // A 0-7, B 8-15, the climb out of silence 16-23, A 24-31
    const last = `${HA1} Cm Gm F/Bb Eb/Fe`, climb = `${HC} Bb Bb`;
    cymbal.note([0, 8, 24], 0, "crash", 4, { vel: 0.62 }); cymbal.note(16, 0, "soft", 4, { vel: 0.6 }); chime.note([0, 16, 18, 20, 24], 0, null, 4, { vel: 0.8 });
    const ask = [0, 2, 4, 6, 12, 14, 24, 26, 28, 30], tell = [1, 3, 5, 13, 25, 27, 29], wide = [8, 10];
    odaiko.hits(ask, "X.......x.....x.", { vel: 0.92 }); odaiko.hits(tell, "X.........x.....", { vel: 0.9 }); odaiko.hits(wide, "X...X...........", { vel: 0.92 }); odaiko.hits([16, 18], "x...o...........", { vel: 0.85 });
    taiko.hits(ask, "X.ooX..oo.x.x.o.", { vel: 0.94 }); taiko.hits(tell, "X.ooX..o..o.....", { vel: 0.94 }); small.hits(ask, "......x.....o.xo", { vel: 0.85 }); small.hits(tell, "......x.x.xxo.xx", { vel: 0.92 });
    taiko.hits(wide, "X...X.......o.o.", { vel: 0.9 }); taiko.hits([9, 11], "x...x.....o.....", { vel: 0.9 }); small.hits([9, 11], "........o.x.x.xx", { vel: 0.9 }); taiko.hits([7, 15, 31], "X...X..x..x.X.xx", { vel: 0.96 }); small.hits([7, 15, 31], "..o...o.x..x.x..", { vel: 0.9 }); odaiko.hits([7, 15, 31], "X...X.......x...", { vel: 0.92 });
    // the drums gather under the climb
    taiko.hits([20, 21], "x...x.....o.o...", { vel: 0.75 }); small.hits([19], "............o.o.", { vel: 0.8 }); small.hits([20, 21], "......o.o.....oo", { vel: 0.85 }); taiko.hits(22, "x...x..o..x.o.o.|X...X...x.x.xxXX", { vel: 0.98, cres: [0.7, 1.05] }); small.hits(22, "..o...o.x.o.x.xo|..x...x..x.x.xxx", { vel: 0.95, cres: [0.6, 1.1] }); odaiko.hits([20, 22, 23], "X...X...........", { vel: 0.85 });
    // flicker below, spiccato above
    figure(low, FLICKER, 0, `${HA1} ${HA2}`, [FLAME2, BLAZE], { vel: 0.66 }); figure(low, FLICKER, 8, HB1, "a! . . b, a . b, .", { vel: 0.64 }); figure(low, FLICKER, 12, HB2, [FLAME, FLAME2], { vel: 0.66, grow: [0.9, 1.1] }); figure(low, FLICKER, 20, "F F Bb Bb", ["a! . . a, a . a, .", "a! a, a, a, a! a, a, a,"], { vel: 0.62, grow: [0.75, 1.15] }); figure(low, FLICKER, 24, last, [BLAZE, FLAME2], { vel: 0.72 });
    figure(short, SPARK, 4, HA2, SPIN, { vel: 0.62 }); figure(short, SPARK, 12, HB2, SPIN, { vel: 0.6, grow: [0.85, 1.12] }); figure(short, SPARK, 22, "Bb Bb", "a b, a, b, a b, a, b, a b, c b, a b, c b,", { vel: 0.55, grow: [0.8, 1.15] }); figure(short, SPARK, 24, `${HA1} Cm Gm`, ["c! b, a, b, c! b, a, b,", "c!/b, a, b, c, c/b, a, b, c,"], { vel: 0.62 }); figure(short, SPARK, 30, "F/Bb Eb/Fe", FIRE2, { vel: 0.6 });
    figure(bass, ROOT, 0, `${HA1} ${HA2} ${HB1} ${HB2}`, ["a - a - - a b -", "a - a - - - b a"], { vel: 0.72 }); figure(bass, ROOT, 16, HC, "a - - - - - - -", { vel: 0.62 }); figure(bass, ROOT, 22, `Bb Bb ${last}`, ["a - a - - a b -", "a - a - a - b a"], { vel: 0.76 });
    hold(cello, LOW, 8, `${HB1} ${HB2} ${climb} ${last}`, { vel: 0.62 }); hold(pad, PAD, 0, `${HA1} ${HA2} ${HB1} ${HB2}`, { vel: 0.56 }); hold(pad, PAD, 24, last, { vel: 0.64 });
    // feathers
    harp.play([1, 25], RUN.Gd, { step: 0.25, vel: 0.62, cres: [0.75, 1.15] }); harp.play([3, 27], RUN.F, { step: 0.25, vel: 0.62, cres: [0.75, 1.15] }); harp.play([5, 29], RUN.fall, { step: 0.25, vel: 0.62 }); figure(harp, PLUCK, 8, `${HB1} ${HB2}`, ["a c d e f, e d c,", "a d e f g, f e d,"], { vel: 0.68 });
    koto.play([0, 4, 24, 28], "Bb4! - . . G5 F5 Eb5 -", { vel: 0.66 }); koto.play([2, 26], "G4! - . . Bb5 G5 F5 -", { vel: 0.66 }); koto.play([7], ". . G5 F5 Eb5 C5 Bb4 -", { vel: 0.68 });
    // A
    const [first, then] = [[horn, line], [line, horn], [horn, violin], [trombone, line]][p], as = (who, t) => (who === horn || who === trombone ? oct(t, -1) : t);
    first.play(0, as(first, A1), { vel: first === trombone ? 0.95 : 0.82 }); if (p === 3) horn.play(0, oct(A1, -1), { vel: 0.66 }); then.play(4, as(then, A2), { vel: 0.82 }); if (p === 1) second.play(4, A2, { vel: 0.7 }); else horn.play(4, oct(A2, -1), { vel: 0.62 }); (then === violin ? bird : violin).play(p % 2 ? 0 : 4, p % 2 ? K1 : K2, { vel: 0.64 });
    // B: horn below, violin gliding above; then the strings
    if (p % 2) line.play(8, B1, { vel: 0.8 }); else horn.play(8, oct(B1, -1), { vel: 0.8 }); violin.play(8, W1, { vel: 0.66 }); if (p % 2) horn.play(8, V1, { vel: 0.64 });
    line.play(12, B2, { vel: 0.84, cres: [0.9, 1.1] }); horn.play(12, V2, { vel: 0.74 }); if (p > 1) violin.play(12, W2, { vel: 0.68 }); hold(trombone, LOW, 12, HB2, { vel: 0.56, grow: [0.85, 1.1] });
    // the still middle: the wing-beat alone, passed upward from voice to voice
    hold(sho, SHO, 16, `Cm Cm Gd Gd F F`, { vel: 0.6, grow: [0.7, 1.1] }); const [ground, sky] = [[cello, bird], [horn, violin], [cello, violin], [horn, bird]][p];
    [0, 1, 2].forEach((i) => { ground.play(16 + 2 * i, `${CALL[i]} | ${CALL[i].split(" ")[6]} - - - - - . .`, { vel: (ground === cello ? 0.95 : 0.7) + 0.04 * i }); sky.play(17 + 2 * i, oct(CALL[i], 1).replace("!", "~"), { vel: 0.7 + 0.04 * i }); });
    figure(harp, PLUCK, 16, HC, ["a - c d f - . .", "a - b c d - . ."], { vel: 0.68 }); koto.play(18, ". . . . . . D5, F5, | G5 - . . . . . . | . . . . . . F5, G5, | A5 - . . . . C5, F5,", { vel: 0.66 });
    horn.play(22, CALL[3], { vel: 0.8 }); line.play(23, oct(CALL[3], 1), { vel: 0.8 }); second.play(22, "Bb3+F4 - - - - - - - | D4+F4 - - - - - - -", { vel: 0.76, cres: [0.8, 1.2] }); hold(trombone, LOW, 22, "Bb Bb", { vel: 0.6, grow: [0.8, 1.15] });
    // A: strings and horn in octaves, home at the top
    swellTo(cymbal, 8, 118, 0.45); swellTo(cymbal, 24, 118, 0.8); swellTo(cymbal, 32, 118, 0.5);
    line.play(24, `${A1} | ${A2UP}`, { vel: 0.88 }); horn.play(24, `${oct(A1, -1)} | ${oct(A2UP, -1)}`, { vel: 0.86 }); violin.play(24, `${K1} | ${cut(K2, 0, 3)} | G5 - - - F5 - - -`, { vel: 0.74 }); if (p % 2) second.play(24, `${S1} | ${S2UP}`, { vel: 0.72 }); hold(trombone, LOW, 24, last, { vel: 0.6 });
    harp.play(31, RUN.Eb, { step: 0.25, vel: 0.6 });
  };

  /* ---------------- N1: full fire ---------------- */
  const sunrise = (S, p) => {
    S.tempo(136); S.bars(32); S.volume(0.64);
    const book = {
      pad: ["strings", 0.36, 0.25, 0.3], line: ["strings", 1.02, 0.1, 0.3], second: ["strings", 0.7, 0.34, 0.32], harp: ["harp", 0.95, -0.42, 0.26], koto: ["koto", 0.78, 0.44, 0.24], bird: ["ocarina", 0.75, 0.45, 0.36], violin: ["violin", 0.95, 0.3, 0.34],
      horn: ["horn", 0.98, -0.2, 0.34], horn2: ["horn", 0.6, -0.35, 0.38], trombone: ["trombone", 0.76, -0.25, 0.3], cello: ["cello", 0.52, -0.05, 0.25], bass: ["bass", 0.58, 0, 0.15], low: ["cellospic", 0.74, -0.12, 0.18], short: ["stringspic", 0.62, 0.38, 0.24],
      odaiko: ["odaiko", 0.94, 0, 0.3], taiko: ["taiko", 1.04, -0.12, 0.24], small: ["taiko", 0.9, 0.36, 0.24, HIGH], chime: ["chime", 0.8, 0.5, 0.4, G], cymbal: ["cymbal", 0.44, 0.3, 0.3] };
    const { pad, line, second, harp, koto, bird, violin, horn, trombone, cello, bass, low, short, odaiko, taiko, small, chime, cymbal } = players(S, book);
    const sun = players(S, book, 2);                             // the same orchestra a whole tone higher
    // A 0-7, B 8-15, the climb 16-23, the last hymn in F 24-31; its last two beats are B flat, and the circle closes
    cymbal.note([0, 12, 24, 28], 0, "crash", 4, { vel: 0.75 }); cymbal.note([8, 16], 0, "soft", 4, { vel: 0.7 }); chime.note([0, 8, 16, 18, 20], 0, null, 4, { vel: 0.9 }); sun.chime.note([24, 28], 0, null, 4, { vel: 0.9 });
    // the gallop, its first two beats the wing-beat; the small drum answers
    const ask = [0, 2, 4, 6, 12, 14, 24, 26, 28, 30], tell = [1, 3, 5, 13, 25, 27, 29];
    odaiko.hits(ask, "X...X.....x...x.", { vel: 0.95 }); odaiko.hits(tell, "X...X...........", { vel: 0.95 }); odaiko.hits([8, 9, 10, 11], "X.........x.....", { vel: 0.9 });
    taiko.hits(ask, "X.oxX.oxo.oxx.ox", { vel: 0.95 }); taiko.hits(tell, "X.oxX.ox........", { vel: 0.95 }); small.hits(ask, "......x...x...x.", { vel: 0.85 }); small.hits(tell, "........X.xxX.xx", { vel: 0.95 });
    taiko.hits([8, 10], "X...X..o..x.o...", { vel: 0.95 }); taiko.hits([9, 11], "X...X.....o.....", { vel: 0.95 }); small.hits([8, 10], "..o...x.....x.oo", { vel: 0.85 }); small.hits([9, 11], "..........xxx.xx", { vel: 0.9 });
    taiko.hits([7, 15, 31], "X.xxX.xxX...XxXX", { vel: 1 }); small.hits([7, 15, 31], "..o...o..xxx....", { vel: 1 }); odaiko.hits([7, 15, 31], "X...X...X...X...", { vel: 0.95 });
    // the climb: blow and answer, then everything runs
    taiko.hits([16, 18, 20], "X...X.......x.x.|X...X.oxX.x.....", { vel: 0.98 }); small.hits([16, 18, 20], "......x.x.xx....|..........xxX.xx", { vel: 0.95 }); odaiko.hits([16, 17, 18, 19, 20, 21], "X...X...........", { vel: 0.98 });
    taiko.hits(22, "X.oxX.oxX.oxX.xx|X.xxX.xxXxxxXXXX", { vel: 1, cres: [0.85, 1.05] }); small.hits(22, "..x...x...x...x.|..x...x...xxxxxx", { vel: 1, cres: [0.6, 1.1] }); odaiko.hits([22, 23], "X...X...X...X...", { vel: 0.95 });
    swellTo(cymbal, 12, 136, 0.5); swellTo(cymbal, 24, 136, 0.95); swellTo(cymbal, 32, 136, 0.6);
    // the fire
    figure(low, FLICKER, 0, HA1, [FLAME2, BLAZE], { vel: 0.72 }); figure(low, FLICKER, 4, HA2, BLAZE, { vel: 0.72 }); figure(low, FLICKER, 8, HB1, ["a! b, c! b, . b, c b,", "a! b, c! b, d b, ."], { vel: 0.66 }); figure(low, FLICKER, 12, HB2, BLAZE, { vel: 0.72 }); figure(low, FLICKER, 16, `${HC} Bb`, ["a! . a! . . a, a a,", "a!/a, a, a! . . a, b a,"], { vel: 0.7, grow: [0.92, 1.12] }); figure(sun.low, FLICKER, 23, `Bb ${HA1} Cm Gm F/Bb`, BLAZE, { vel: 0.78 }); figure(low, FLICKER, 31, "F/Bb", BLAZE, { vel: 0.76 });
    if (p !== 3) figure(short, SPARK, 0, HA1, SPIN, { vel: 0.62 }); figure(short, SPARK, 4, HA2, FIRE, { vel: 0.6 }); figure(short, SPARK, 12, HB2, SPIN, { vel: 0.64, grow: [0.9, 1.1] }); figure(short, SPARK, 20, "F F Bb", FIRE2, { vel: 0.6, grow: [0.85, 1.1] }); figure(sun.short, SPARK, 23, `Bb ${HA1} Cm Gm F/Bb`, [FIRE2, FIRE], { vel: 0.66 }); figure(short, SPARK, 31, "F/Bb", FIRE2, { vel: 0.64 });
    figure(short, SPARK, 8, HB1, ". . c b, . . c b,", { vel: 0.62 });
    const WALK = ["a - a - - a b a", "a - a - a - b a"];
    figure(bass, ROOT, 0, `${HA1} ${HA2} ${HB1} ${HB2} ${HC} Bb`, WALK, { vel: 0.78 }); figure(sun.bass, ROOT, 23, `Bb ${HA1} Cm Gm F/Bb`, WALK, { vel: 0.82 }); figure(bass, ROOT, 31, "F/Bb", "a - a - a - a b", { vel: 0.82 });
    hold(cello, LOW, 0, `${HA1} ${HA2} ${HB1} ${HB2} ${HC} Bb`, { vel: 0.66 }); hold(sun.cello, LOW, 23, `Bb ${HA1} Cm Gm F/Bb`, { vel: 0.72 }); hold(cello, LOW, 31, "F/Bb", { vel: 0.72 });
    hold(pad, PAD, 0, `${HA1} ${HA2}`, { vel: 0.6 }); hold(pad, PAD, 12, HB2, { vel: 0.6 }); hold(pad, PAD, 16, `${HC} Bb`, { vel: 0.62, grow: [0.65, 1.15] }); hold(sun.pad, PAD, 23, `Bb ${HA1} Cm Gm F/Bb`, { vel: 0.7 }); hold(pad, PAD, 31, "F/Bb", { vel: 0.7 });
    // A: hymn in octaves
    const brass = (who, bar, text, vel) => { who.horn.play(bar, oct(text, -1), { vel }); who.trombone.play(bar, oct(text, -1), { vel: vel * 0.8 }); }, now = { horn, trombone };
    if (p === 2) brass(now, 0, A1, 0.88); else { line.play(0, A1, { vel: 0.88 }); horn.play(0, oct(A1, -1), { vel: 0.84 }); } line.play(4, A2UP, { vel: 0.9 }); horn.play(4, oct(A2UP, -1), { vel: 0.86 }); second.play(4, S2UP, { vel: 0.7 }); hold(trombone, LOW, 4, HA2, { vel: 0.66 });
    if (p !== 1) violin.play(0, K1, { vel: 0.74 }); violin.play(4, K2, { vel: 0.76 });
    harp.play([1], RUN.Gd, { step: 0.25, vel: 0.72, cres: [0.75, 1.15] }); harp.play(3, RUN.F, { step: 0.25, vel: 0.72, cres: [0.75, 1.15] }); harp.play(5, RUN.fall, { step: 0.25, vel: 0.7 }); harp.play(7, RUN.Eb, { step: 0.25, vel: 0.72, cres: [0.75, 1.15] });
    koto.play([0, 4], "Bb4! - . . G5 F5 Eb5 -", { vel: 0.72 }); koto.play([2, 6], "G4! - . . Bb5 G5 F5 -", { vel: 0.72 });
    // B: more air; one voice, then the strings with everything
    const alone = [horn, line, violin, horn][p]; alone.play(8, alone === horn ? oct(B1, -1) : B1, { vel: 0.86 }); if (alone !== violin) (p % 2 ? bird : violin).play(8, W1, { vel: 0.72 }); if (alone !== horn) horn.play(8, V1, { vel: 0.72 });
    figure(harp, PLUCK, 8, `${HB1} ${HB2}`, ["a c d e f, e d c,", "a d e f g, f e d,"], { vel: 0.74 }); koto.play([9, 11], ". . . . F5 D5 C5 -", { vel: 0.72 });
    line.play(12, B2, { vel: 0.92, cres: [0.92, 1.08] }); violin.play(12, W2, { vel: 0.78 }); horn.play(12, V2, { vel: 0.82 }); hold(trombone, LOW, 12, HB2, { vel: 0.7, grow: [0.85, 1.1] });
    // the climb: brass calls, the high voices answer; the last step carries the song into F
    [0, 1, 2].forEach((i) => { const top = CALL[i].split(" ")[6]; horn.play(16 + 2 * i, `${CALL[i]} | ${top} - - - - - . .`, { vel: 0.84 + 0.03 * i }); trombone.play(16 + 2 * i, `${CALL[i].replace("A4", "F4")} | ${top} - - - - - . .`, { vel: 0.72 + 0.03 * i });
      (p % 2 ? violin : line).play(17 + 2 * i, oct(CALL[i], 1), { vel: 0.86 + 0.03 * i }); if (p > 1) bird.play(17 + 2 * i, oct(CALL[i], 1), { vel: 0.7 }); });
    harp.play(16, RUN.Cm, { step: 0.25, vel: 0.68 }); harp.play(18, RUN.Gd, { step: 0.25, vel: 0.7 }); harp.play(20, RUN.F, { step: 0.25, vel: 0.72 });
    horn.play(22, CALL[3], { vel: 0.92 }); line.play(22, oct(CALL[3], 1), { vel: 0.88 }); sun.horn.play(23, CALL[3], { vel: 0.96 }); sun.line.play(23, oct(CALL[3], 1), { vel: 0.94 }); hold(trombone, LOW, 22, "Bb", { vel: 0.74 }); hold(sun.trombone, LOW, 23, "Bb", { vel: 0.8 });
    // the sun
    sun.line.play(24, `${A1} | ${A2UP}`, { vel: 0.98 }); sun.horn.play(24, `${oct(A1, -1)} | ${oct(A2UP, -1)}`, { vel: 0.95 }); if (p % 2) hold(sun.horn2, PAD, 24, HA1, { vel: 0.75 }); sun.trombone.play(24, oct(A1, -1), { vel: 0.8 });
    hold(sun.trombone, LOW, 28, "Cm Gm F/Bb", { vel: 0.74 }); hold(trombone, LOW, 31, "F/Bb", { vel: 0.74 }); sun.second.play(24, `${S1} | ${cut(S2UP, 0, 3)}`, { vel: 0.78 }); second.play(31, "A4 - - - Bb4 - - -", { vel: 0.78 });
    sun.violin.play(24, `${K1} | ${cut(K2, 0, 3)}`, { vel: 0.84 }); violin.play(31, "A5 - - - Bb5 - - -", { vel: 0.8 }); if (p > 1) sun.bird.play(25, ". . F5 G5 Bb5 - - - | . . . . . . . . | . . F5 G5 A5 - C6 -", { vel: 0.72 });
    [0, 2].forEach((i) => { sun.harp.play(24 + i, oct(cut(A1, i, i + 1), 1), { vel: 0.8 }); sun.harp.play(28 + i, oct(cut(A2UP, i, i + 1), 1), { vel: 0.8 }); });      // the harp rings the hymn an octave higher
    sun.harp.play(25, RUN.Gd, { step: 0.25, vel: 0.76, cres: [0.75, 1.15] }); sun.harp.play(27, RUN.F, { step: 0.25, vel: 0.76, cres: [0.75, 1.15] }); sun.harp.play(29, RUN.fall, { step: 0.25, vel: 0.74 }); harp.play(31, "F6! D6 C6 A5 G5 F5 D5 C5 D5 F5 G5 Bb5 D6 - - -", { step: 0.25, vel: 0.74 });
    sun.koto.play([24, 28], "Bb4! - . . G5 F5 Eb5 -", { vel: 0.76 }); sun.koto.play([26, 30], "G4! - . . Bb5 G5 F5 -", { vel: 0.76 });
  };

  defineSong("hoo", { title: "鳳凰 · Wings of the Rising Sun", space: { size: 3, bright: 0.7 }, write(S, level, pass) { [ash, ember, flame, rise, sunrise][level](S, pass); } });
}
