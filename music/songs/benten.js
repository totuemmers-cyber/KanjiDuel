/* 弁天, Benzaiten, goddess of everything that flows: water, time, words, music. She plays the biwa on her island in the lake, a white snake listens.
   A river waltz in F sharp major, straight eighths, six to the bar. The tune lives on the black keys alone (F# G# A# C# D#), but for one white key: a D.
   THE RIVER (the tune)   a long note and a ripple, 5 - 6 5 | 3 - 1. Phrases of 4+3+4+3 bars, as water finds its way. At its height the D sinks to C#, over B minor:
        F# D#m7 G#m7 C#4-C#7 | F#/A# B6 A#m7 | G#m7 F#/A# Bm6 F#/C# | D#m7 G#m7-C#7 F#      the bass climbs under the third phrase, G# A# B C# D#
   THE BROOK (N5, N4)     starts after the beat and skips upwards, 3+3+2 bars:  B6 F#/A# G#m7 | B6 D#m7 C#4-C#7 | D#m7 C#7
   THE SNAKE (from N3)    D sharp minor, a coil round one note, 4+4+3 bars:  D#m /C# G#m/B D#m/A# | A#7/D D#m B A#7 | G#m/B A#7 D#m
        Here the same white key is the leading note: it does not sink, it climbs to D#. So the D is the door between river and snake; at N2 the tune falls through it.
   THE WATER never stops: an eighth-note figure, handed on from level to level like the solo. B and E# are only heard inside the chords, on the way to a cadence.
     N5  the spring: drops on the psaltery become a tune, the harp begins to run
     N4  the brook: recorder; the psaltery is the water, a soft hand drum, the biwa (shamisen on the harp's low strings) strums
     N3  the river: viola and clarinet in duet over the piano; something moves on the ground, dark and quiet
     N2  the rapids: the snake, piano and biwa over the marimba; the river falls through the D; one place where only the biwa is left
     N1  the river meets the sea: harpsichord, snake, a climb over the C#; then the tune twice as broad in strings and horn, over whirling thirds */
{
  /* ---------------- The tunes; one step is an eighth, six to a bar ---------------- */
  const A1 = "C#5!:4 D#5 C#5 | A#4:4 F#4:2 | G#4:2 A#4:2 C#5:2 | G#4:6", A2 = "C#5!:4 D#5 C#5 | F#5:4 D#5:2 | C#5:6";
  const A3 = "D#5:2 F#5:2 G#5:2 | A#5!:4 G#5 F#5 | F#5:4 D5:2 | C#5:6", A4 = "D#5:4 C#5 A#4 | G#4:4 A#4 G#4 | F#4:6";
  const A4UP = "D#5:2 F#5:2 G#5:2 | A#5!:4 G#5:2 | F#5:6", FALL = "D#5:2 F#5:2 G#5:2 | A#5!:4 G#5 F#5 | F#5:4 D5!:2 | D#5!:6";       // home at the top; the D that climbs
  const C1 = ". G#4 A#4 C#5 D#5:2 | F#5:4 D#5 C#5 | D#5:5 .", C2 = ". G#4 A#4 C#5 D#5:2 | F#5:2 G#5:2 A#5:2 | G#5:5 .", C3 = "F#5:3 D#5 C#5 A#4 | G#4:5 .";
  const S1 = "A#4!:3 B4 A#4 G#4 | F#4:4 D#4:2 | B4!:3 C#5 B4 A#4 | A#4:4 F#4:2", S2 = "D5!:3 D#5 F5 D5 | D#5:4 A#4:2 | F#5!:3 G#5 F#5 D#5 | F5:3 D#5 D5:2", S3 = "D#5!:3 F5 D#5 C#5 | A#4:3 G#4 F4:2 | D#4:6";
  // above the river, moving where it stands still; the same livelier, for the duet; below it, a tenor
  const K1 = "F#5:6 | .:2 A#5:2 F#5:2 | D#5:6 | C#5:2 D#5:2 F5:2", K2 = "F#5:4 G#5:2 | C#6:4 G#5:2 | G#5:2 A#5:2 C#6:2", K3 = ".:6 | .:6 | .:6 | F#5:2 A#5:2 C#6:2", K4 = "A#5:4 F#5:2 | D#5:4 F5:2 | F#5:6";
  const D1 = "F#5:6 | .:2 A#5 G#5 F#5:2 | D#5:6 | C#5 D#5 F#5 D#5 F5:2", D2 = "F#5:4 G#5:2 | C#6:4 G#5:2 | G#5 A#5 C#6 A#5 G#5:2", D3 = "F#5:4 G#5:2 | A#5:4 C#6:2 | B5:6 | A#5 G#5 F#5 G#5 A#5:2";
  const V1 = "A#3:6 | F#3:2 A#3:2 D#4:2 | D#4:4 C#4:2 | D#4:2 F#4:2 F4:2", V2 = "F#4:6 | D#4:4 F#4:2 | G#4:2 F4:2 C#4:2", V3 = "B3:4 D#4:2 | C#4:4 D#4:2 | D4:4 B3:2 | A#3:2 C#4:2 F#4:2", V4 = "F#4:4 D#4:2 | D#4:4 C#4:2 | A#3:6";
  const V4UP = "B3:2 D#4:2 D#4:2 | F#4:4 F4:2 | C#4:6", VC = "D#4:4 F#4:2 | C#4:6 | B3:4 D#4:2 | D#4:4 F#4:2 | A#3:4 C#4:2 | F#4:4 F4:2 | D#4:4 A#3:2 | C#4:5 .";
  // under the snake: it uncoils downwards;  above it
  const W1 = "F#4:6 | A#3:4 F#3:2 | D#4:6 | D#4:4 A#3:2", W2 = "G#3:4 A#3:2 | F#3:4 F#4:2 | D#4:6 | D4:4 G#3:2", W3 = "B3:4 G#3:2 | D4:4 G#3:2 | F#3:6";
  const RISE = "C#5!:4 D#5 C#5 | D#5!:4 F5 D#5 | F5!:4 G#5 F5 | G#5!:2 A#5:2 B5:2", COIL = "A#4!:3 B4 A#4 G#4 | D5!:3 D#5 D5 A#4 | F5!:3 F#5 F5 D5 | G#5!:2 A#5:2 D6:2";      // the ripple climbs: to the sea; round the snake

  /* ---------------- Harmony, a chord a bar; X/Y: Y comes on the third beat ---------------- */
  const HA1 = "Fs Ds Gs Cq/C7", HA2 = "FA B Am", HA3 = "Gm FA Bm FC", HA4 = "Ds Gm/C7 Fs", HUP = "Gm Cq/C7 Fs", HF = "Gm FA Ax Dm", HC = "B FA Gm B Ds Cq/C7 Ds C7";
  const HA = `${HA1} ${HA2} ${HA3} ${HA4}`, HS1 = "Dm DC GB DA", HS2 = "AD Dm Bj A7", HS3 = "GB A7 Dm", HS = `${HS1} ${HS2} ${HS3}`;
  const BROAD = "Fs Fs Ds Ds Gs Gs Cq C7 FA FA B B Am Am Gm Gm FA FA Bm Bm FC FC Gm Gm Cq C7 Fs Fs";
  //   a-h broken chord from the bass | j-q the black keys above, bent to the chord | r s contrabass | held | the biwa
  const BLACK = "F#4 G#4 A#4 C#5 D#5 F#5 G#5 A#5", LEAD = "F4 G#4 A#4 C#5 D#5 F5 G#5 A#5";
  const CHORDS = {
    Fs: ["F#2 C#3 F#3 A#3 C#4 F#4 A#4 C#5", BLACK, "F#1 C#2", "A#3+C#4+F#4", "C#3 F#3 A#3 C#4 F#4"], FA: ["A#2 C#3 F#3 A#3 C#4 F#4 A#4 C#5", BLACK, "A#1 C#2", "A#3+C#4+F#4", "C#3 A#3 C#4 F#4"],
    FC: ["C#3 F#3 A#3 C#4 D#4 F#4 A#4 C#5", BLACK, "C#2 F#2", "A#3+C#4+F#4", "C#3 F#3 A#3 C#4 F#4"], Ds: ["D#3 F#3 A#3 C#4 D#4 F#4 A#4 C#5", BLACK, "D#2 A#1", "A#3+D#4+F#4", "D#3 A#3 D#4 F#4"],
    B: ["B2 F#3 G#3 C#4 D#4 F#4 G#4 C#5", BLACK, "B1 F#1", "G#3+D#4+F#4", "B2 F#3 C#4 D#4"], Gm: ["G#2 D#3 G#3 B3 D#4 F#4 G#4 D#5", BLACK, "G#1 D#2", "G#3+D#4+F#4", "D#3 G#3 D#4 F#4"],
    Gs: ["G#2 D#3 G#3 C#4 D#4 F#4 G#4 D#5", BLACK, "G#1 D#2", "G#3+D#4+F#4", "D#3 G#3 D#4 F#4"],
    Am: ["A#2 F3 G#3 C#4 F4 G#4 C#5 D#5", LEAD, "A#1 F1", "G#3+C#4+F4", "C#3 G#3 C#4 F4"], Bm: ["B2 F#3 B3 D4 F#4 G#4 B4 D5", "F#4 G#4 B4 D5 F#5 G#5 B5 D6", "B1 F#1", "B3+D4+F#4", "B2 F#3 B3 D4"],
    Cq: ["C#3 G#3 C#4 D#4 F#4 G#4 C#5 D#5", BLACK, "C#2 G#1", "G#3+C#4+F#4", "C#3 G#3 C#4 F#4"], C7: ["C#3 G#3 B3 C#4 F4 G#4 C#5 F5", LEAD, "C#2 G#1", "G#3+C#4+F4", "C#3 G#3 B3 F4"],
    Dm: ["D#3 F#3 A#3 D#4 F#4 A#4 D#5 F#5", BLACK, "D#2 A#1", "A#3+D#4+F#4", "D#3 A#3 D#4 F#4"], DC: ["C#3 F#3 A#3 D#4 F#4 A#4 D#5 F#5", BLACK, "C#2 C#2", "A#3+D#4+F#4", "C#3 A#3 D#4 F#4"], DA: ["A#2 F#3 A#3 D#4 F#4 A#4 D#5 F#5", BLACK, "A#1 D#2", "A#3+D#4+F#4", "D#3 A#3 D#4 F#4"],
    GB: ["B2 G#3 B3 D#4 G#4 B4 D#5 G#5", BLACK, "B1 G#1", "B3+D#4+G#4", "B2 G#3 B3 D#4 G#4"], Bj: ["B2 F#3 B3 D#4 F#4 B4 D#5 F#5", BLACK, "B1 F#1", "B3+D#4+F#4", "B2 F#3 B3 D#4"],
    A7: ["A#2 F3 G#3 A#3 D4 G#4 A#4 D5", "F4 G#4 A#4 D5 F5 G#5 A#5 D6", "A#1 F1", "A#3+D4+G#4", "F3 A#3 D4 G#4"], AD: ["D3 F3 G#3 A#3 D4 G#4 A#4 D5", "F4 G#4 A#4 D5 F5 G#5 A#5 D6", "D2 A#1", "A#3+D4+G#4", "D3 A#3 D4 G#4"], Ax: ["A#2 F#3 G#3 A#3 D4 F#4 A#4 D5", "F#4 G#4 A#4 D5 F#5 G#5 A#5 D6", "A#1 D2", "A#3+D4+F#4", "F#3 A#3 D4 F#4"],
  };
  const KEYS = {}; for (const [c, [low, high, bass]] of Object.entries(CHORDS)) KEYS[c] = Object.fromEntries([..."abcdefgh"].map((x, i) => [x, low.split(" ")[i]]).concat([..."jklmnopq"].map((x, i) => [x, high.split(" ")[i]]), [..."rs"].map((x, i) => [x, bass.split(" ")[i]])));
  // a hand over the black keys, one bar; bent to C#7 and A#m
  const UP = "F#3 G#3 A#3 C#4 D#4 F#4 G#4 A#4 C#5 D#5 F#5 G#5", DOWN = "A#5 G#5 F#5 D#5 C#5 A#4 G#4 F#4 D#4 C#4 A#3 G#3", SPRAY = "F#4 G#4 A#4 C#5 D#5 F#5 G#5 A#5 C#6 D#6 F#6 .", BENT = UP.replace(/F#/g, "F"), RUN = { step: 0.25, vel: 0.6, cres: [0.7, 1.15] };

  /* ---------------- Helpers ---------------- */
  const oct = (text, n) => text.replace(/([A-G]#?)(\d)/g, (_, k, o) => k + (Number(o) + n));
  const join = (...tunes) => tunes.join(" | ");
  const loud = (o, i, n) => { const [from, to] = o.grow || [1, 1]; return (o.vel || 0.6) * (from + (to - from) * i / Math.max(1, n - 1)); };
  /* One figure to a bar, the letters standing for the notes of its chord; several figures take turns. */
  const fig = (part, bar, harmony, shapes, o = {}) => harmony.split(" ").forEach((pair, i, all) => {
    const [x, y = x] = pair.split("/"), list = [].concat(shapes), words = list[i % list.length].split(" "), step = 3 / words.length;
    part.play(bar + i, words.map((w, k) => w.replace(/[a-hj-s]/g, (c) => KEYS[k * step < 1.99 ? x : y][c])).join(" "), { step, ...o, vel: loud(o, i, all.length) });
  });
  const hold = (part, bar, harmony, o = {}) => harmony.split(" ").forEach((pair, i, all) => {
    if (all[i - 1] === pair) return;                              // two bars of one chord are one long note
    const [x, y] = pair.split("/"); part.play(bar + i, all[i + 1] === pair ? `${CHORDS[x][3]}:6` : y ? `${CHORDS[x][3]}:2 ${CHORDS[y][3]}` : `${CHORDS[x][3]}:3`, { step: 1, vel: loud(o, i, all.length) });
  });
  /* The plectrum across the strings of the biwa: beats lists where; the harp lends the body. */
  const strum = (part, bar, harmony, beats, o = {}) => harmony.split(" ").forEach((pair, i, all) => {
    const list = Array.isArray(beats[0]) ? beats[i % beats.length] : beats;
    for (const beat of list) { const [x, y = x] = pair.split("/"), strings = CHORDS[beat < 1.99 ? x : y][4].split(" "); strings.forEach((s, k) => part.note(bar + i, beat + k * (o.spread || 0.06), s, 1.5, { vel: loud(o, i, all.length) * (beat % 3 ? 0.8 : 1) * (0.72 + 0.28 * k / (strings.length - 1)) })); }
  });
  /* A part is opened with its first note, so that no level loads an instrument it does not play. */
  const players = (S, book) => Object.fromEntries(Object.entries(book).map(([key, [inst, vol, pan, echo, more]]) => {
    let p; const act = (how) => (...x) => (p = p || S.part(inst, { vol, pan, echo, ...more }))[how](...x);
    return [key, { play: act("play"), hits: act("hits"), note: act("note") }];
  }));
  const range = (a, z, by = 1) => Array.from({ length: Math.ceil((z - a) / by) }, (_, i) => a + i * by);

  /* ---------------- N5: the spring.  drops 0-3, river 4-17, brook 18-25, the river's second half 26-32, 33 ---------------- */
  const spring = (S, p) => {
    S.tempo(88); S.bars(34); S.volume(0.83);
    const { drop, tune, harp, biwa, recorder, viola, low, triangle, sea, tree } = players(S, {
      drop: ["psaltery", 0.5, 0.35, 0.5], tune: ["psaltery", 0.9, 0.1, 0.42], harp: ["harp", 0.6, -0.25, 0.4], biwa: ["shamisen", 0.6, -0.1, 0.4, { tone: 3000 }], recorder: ["recorder", 0.88, 0.2, 0.45], viola: ["viola", 0.75, -0.1, 0.42, { attack: 0.06 }],
      low: ["viola", 0.36, -0.2, 0.45, { attack: 0.35, release: 0.9 }], triangle: ["triangle", 0.22, 0.5, 0.5], sea: ["sea", 0.16, 0, 0.3], tree: ["marktree", 0.16, 0.4, 0.5] });
    // the tune is already there, drop by drop
    tune.play(0, "C#6:5 . | . . A#5:3 F#5, | G#5:2 A#5,:2 C#6,:2 | G#5:4 . .", { vel: 0.62 }); drop.play(0, ".:4 C#5, . | . . . . . . | .:5 F#5, | . . D#5, . F5, .", { vel: 0.6 });
    harp.play(0, "F#2+C#3:6 | D#3+A#3:6 | G#2+D#3:6 | C#3+G#3:4 F4,:2", { vel: 0.55 }); sea.note(0, 0, "wave", 9, { vel: 0.6 }); sea.note(p % 2 ? 17 : 25, 0, "wave2", 9, { vel: 0.5 }); triangle.note([0, 18], 0, "open", 3, { vel: 0.5 }); triangle.note([10, 17, 32], 1, "open", 3, { vel: 0.4 });
    // the harp begins to run
    fig(harp, 4, HA, ["a c d e d c", "a - d f e c"], { vel: 0.54, grow: [0.85, 1.08] }); fig(harp, 18, HC, ["a - e d c -", "a - d f d -"], { vel: 0.55 }); fig(harp, 26, `${HA3} ${HA4}`, ["a c d e d c", "a - d f e c"], { vel: 0.58 }); fig(harp, 33, "Cq/C7", "a c d e e d", { vel: 0.5 });
    // river
    const [first, then, brook, last] = [[tune, recorder, tune, recorder], [recorder, tune, recorder, viola], [viola, recorder, tune, tune], [tune, viola, recorder, tune]][p], own = (who, t) => (who === viola ? oct(t, -1) : t);
    first.play(4, own(first, join(A1, A2)), { vel: 0.72 }); then.play(11, own(then, join(A3, A4)), { vel: 0.74 }); brook.play(18, join(C1, C2, C3), { vel: 0.7 }); last.play(26, own(last, join(A3, A4)), { vel: 0.78 }); if (last !== tune) tune.play(30, A4, { vel: 0.5 }); else recorder.play(30, oct(V4, 1), { vel: 0.36 });
    // drops in its rests
    drop.play([7], ". . D#5, . F5, .", { vel: 0.62 }); drop.play([10], ". . G#5, . C#6, .", { vel: 0.62 }); drop.play([14, 29], ". . A#5, . F#5, .", { vel: 0.62 }); drop.play([17], ". . C#5, F#5, A#5, C#6,", { vel: 0.62 }); drop.play([20], ". . G#5, . A#5, .", { vel: 0.6 }); drop.play([23], ". . D#5, . F5, .", { vel: 0.6 }); drop.play(32, ". . C#5, F#5, A#5, C#6,", { vel: 0.6 }); drop.play(33, "D#6, . . G#5, . F5,", { vel: 0.55 });
    // the ground, and once at every bend one stroke of the biwa
    if (first !== viola) hold({ play: (b, t, o) => low.play(b, t.replace(/\+[A-G]#?\d\+/g, "+").replace(/\+F#4|\+F4/g, ""), o) }, 8, HA2, { vel: 0.5 });
    if (then !== viola) low.play(11, V3, { vel: 0.6 }); low.play(15, V4, { vel: 0.55 }); low.play(18, VC, { vel: 0.58 }); if (last !== viola) low.play(26, join(V3, V4), { vel: 0.64 });
    for (const [b, h] of [[4, "Fs"], [8, "FA"], [18, "B"], [21, "B"], [26, "Gm"], [32, "Fs"]]) strum(biwa, b, h, [0], { vel: 0.6, spread: 0.09 }); tree.note(25, 0, "up", 3, { vel: 0.5 });
  };

  /* ---------------- N4: the brook.  0-1, river 2-15, brook 16-23, river 24-37, 38-39 ---------------- */
  const brook = (S, p) => {
    S.tempo(108); S.bars(40); S.volume(0.87);
    const { water, harp, left, biwa, solo, second, recorder, viola, tenor, piano, triangle, drum, tree, sea } = players(S, {
      water: ["psaltery", 0.36, 0.4, 0.32], solo: ["psaltery", 0.8, 0.15, 0.36], harp: ["harp", 0.6, -0.35, 0.32], left: ["harp", 0.5, -0.1, 0.3], biwa: ["shamisen", 0.5, -0.15, 0.32, { tone: 3600 }], second: ["shamisen", 1, 0.05, 0.34, { tone: 4200 }], recorder: ["recorder", 1, 0.1, 0.4], viola: ["viola", 0.85, -0.1, 0.38, { attack: 0.05 }],
      tenor: ["viola", 0.5, -0.25, 0.4, { attack: 0.12, release: 0.5 }], piano: ["piano", 0.78, -0.05, 0.25], triangle: ["triangle", 0.22, 0.5, 0.4], drum: ["darbuka", 0.62, 0.2, 0.3], tree: ["marktree", 0.2, 0.4, 0.45], sea: ["sea", 0.14, 0, 0.3] });
    const last = `${HA1} ${HA2} ${HA3} ${p % 2 ? HA4 : HUP} Gs Cq/C7`, all = `Fs Fs ${HA} ${HC} ${last}`;
    fig(water, 0, "Fs Fs", ["k m n o n m", "m n o p n m"], { vel: 0.58 }); fig(water, 2, HA, ["k . n o . m", ". o p . n m"], { vel: 0.52 }); fig(water, 16, HC, ". . o . n .", { vel: 0.55 }); fig(water, 24, last, ["k . n o . m", ". o p . n m"], { vel: 0.55 });
    fig(harp, 2, HA, ["b d e d", "c d f d"].map((x) => `. ${x} .`), { vel: 0.55 }); fig(harp, 16, HC, [". d e f e d", ". d e f d ."], { vel: 0.6 }); fig(harp, 24, last, [". d e f e d", ". d f g f d"], { vel: 0.58, grow: [0.9, 1.1] });
    fig(left, 0, all, "a - - - - -", { vel: 0.66 }); fig(piano, 8, `${HA2.replace("FA B Am", "Am")} ${HA3} ${HA4} ${HC} ${last}`, ["r - - . s -", "r - - - . ."], { vel: 0.56, grow: [0.85, 1.1] });
    // river: recorder, the biwa strums at the bends
    const [a, b, c, d, e] = [[recorder, recorder, second, recorder, solo], [solo, recorder, recorder, viola, recorder], [recorder, viola, solo, solo, recorder], [second, recorder, second, recorder, recorder]][p], own = (who, t) => (who === viola ? oct(t, -1) : t);
    a.play(2, own(a, join(A1, A2)), { vel: 0.74 }); b.play(9, own(b, join(A3, A4)), { vel: 0.77 }); d.play(24, own(d, join(A1, A2)), { vel: 0.78 }); e.play(31, own(e, join(A3, p % 2 ? A4 : A4UP)).replace("F#5:6", "F#5:5 .").replace("F#4:6", "F#4:5 ."), { vel: 0.8 });
    if (b !== viola) tenor.play(9, join(V3, V4), { vel: 0.62 }); if (d !== viola) tenor.play(24, join(V1, V2), { vel: 0.62 }); tenor.play(31, join(V3, p % 2 ? V4 : V4UP), { vel: 0.66 });
    if (d === viola) recorder.play(24, join(D1, D2), { vel: 0.6 }); else if (d === recorder) solo.play(24, join(K1, K2), { vel: 0.44 }); if (e === solo) recorder.play(34, ".:2 F#5, A#5, C#6,:2", { vel: 0.6 });
    if (a !== recorder) { recorder.play(5, ". . D#5, F#5, F5,:2", { vel: 0.6 }); recorder.play(8, ".:2 G#5, A#5, C#6,:2", { vel: 0.6 }); }
    // brook: calls and answers
    c.play(16, join(C1, C2, C3), { vel: 0.8 }); const back = c === recorder ? solo : recorder; back.play(18, ". . D#5, F#5, G#5,:2", { vel: 0.68 }); back.play(21, ". . F#5, D#5, F5,:2", { vel: 0.68 }); back.play(23, ". . C#5, D#5, F5, G#5,", { vel: 0.68 }); tenor.play(16, VC, { vel: 0.6 });
    strum(biwa, 0, "Fs Fs", [[0, 1.5], [0]], { vel: 0.72, spread: 0.07 }); if (a !== second) strum(biwa, 2, HA, [[0], [], [], []], { vel: 0.58, spread: 0.07 }); if (c !== second) strum(biwa, 16, HC, [[0], [], [0]], { vel: 0.6 }); strum(biwa, 24, last, [[0], [], [0], [2]], { vel: 0.62, spread: 0.07 });
    drum.hits(range(2, 16, 2), "x.....o...o.", { vel: 0.8 }); drum.hits(range(3, 16, 2), "x...o.....o.", { vel: 0.8 }); drum.hits(range(16, 23), "x..o..x.o...", { vel: 0.8 }); drum.hits([23, 39], "x...o.o.oxox", { vel: 0.85 }); drum.hits(range(24, 39, 2), "x...o.o...o.", { vel: 0.88 }); drum.hits(range(25, 39, 2), "x..oo.x...o.", { vel: 0.88 });
    triangle.note([0, 9, 24, 31], 0, "open", 3, { vel: 0.5 }); triangle.note([...range(17, 23, 2), ...range(25, 38, 2)], 2, "mute", 1, { vel: 0.4 }); tree.note([23], 0, "up", 3, { vel: 0.5 }); sea.note(p % 2 ? 0 : 14, 0, "wave", 9, { vel: 0.5 });
  };

  /* ---------------- N3: the river.  0-1, river 2-15, the snake on the ground 16-26, 27, river 28-41, 42-43 ---------------- */
  const river = (S, p) => {
    S.tempo(130); S.bars(44); S.volume(0.85);
    const { water, left, harp, spark, biwa, viola, tenor, clarinet, dark, recorder, pad, bass, triangle, drum, tree, sea } = players(S, {
      water: ["piano", 0.5, -0.2, 0.25], left: ["piano", 0.55, -0.05, 0.22], harp: ["harp", 0.56, -0.42, 0.28], spark: ["psaltery", 0.42, 0.42, 0.32], biwa: ["shamisen", 0.6, 0.25, 0.28, { tone: 4500 }], viola: ["viola", 0.95, -0.12, 0.34, { attack: 0.04 }], tenor: ["viola", 0.6, -0.25, 0.36, { attack: 0.08 }],
      clarinet: ["clarinet", 0.9, 0.2, 0.36], dark: ["clarinet", 0.95, 0.1, 0.36], recorder: ["recorder", 0.62, 0.35, 0.38], pad: ["strings", 0.3, 0.2, 0.38, { attack: 0.2, release: 0.5 }], bass: ["bass", 1.5, 0, 0.18, { attack: 0.05 }], triangle: ["triangle", 0.24, 0.5, 0.35], drum: ["darbuka", 0.6, 0.18, 0.26], tree: ["marktree", 0.24, 0.4, 0.4], sea: ["sea", 0.15, 0, 0.3] });
    const flood = `${HA1} ${HA2} ${HA3} ${HUP} Gs Cq/C7`;
    // two hands of the piano
    fig(water, 0, "Fs Fs", ["c e f g f e", "d f g h g f"], { vel: 0.72 }); fig(water, 2, HA, ["c e f g f e", "d f g - g f"], { vel: 0.57 }); fig(water, 16, HS, ["c d f d c d", "c e d f d c"], { vel: 0.5 }); fig(water, 27, "C7", "c d e f g h", { vel: 0.56, cres: [0.8, 1.2] }); fig(water, 28, flood, ["c e f g f e", "d f g - g f"], { vel: 0.62 });
    fig(left, 0, `Fs Fs ${HA}`, ["a - - b - -", "a - - - b -"], { vel: 0.64 }); fig(left, 16, `${HS} C7`, "a - - - - -", { vel: 0.6 }); fig(left, 28, flood, ["a - - b - -", "a - - - b -"], { vel: 0.68 });
    fig(harp, 9, `${HA3} ${HA4}`, ". d . f . d", { vel: 0.6 }); fig(harp, 28, flood, [". d . f . d", ". e . g . e"], { vel: 0.58, grow: [0.9, 1.1] });
    bass.play(0, "F#1:12", { vel: 0.62 }); tenor.play(0, "F#3:6 | A#3:4 C#4:2", { vel: 0.7, cres: [0.8, 1.1] }); fig(bass, 2, HA, "r - - - - -", { vel: 0.56 }); fig(bass, 16, `${HS} C7`, "r - - - - -", { vel: 0.55 }); fig(bass, 28, flood, ["r - - - s -", "r - - - r -"], { vel: 0.64 });
    // the duet: the viola sings, the clarinet moves where she rests; then they change
    const twist = p % 2 === 1;
    if (twist) { clarinet.play(2, join(A1, A2, A3, A4), { vel: 0.76 }); tenor.play(2, join(V1, V2, V3, V4), { vel: 0.72 }); } else { viola.play(2, oct(join(A1, A2, A3, A4), -1), { vel: 0.78 }); clarinet.play(2, join(D1, D2, D3, K4), { vel: 0.62 }); }
    if (twist) viola.play(28, oct(join(A1, A2), -1), { vel: 0.82 }); else clarinet.play(28, join(A1, A2), { vel: 0.8 });
    if (twist) clarinet.play(28, join(D1, D2), { vel: 0.64 }); else tenor.play(28, join(V1, V2), { vel: 0.74 });
    const top = p === 2 ? clarinet : viola; top.play(35, join(A3, A4UP), { vel: 0.8 }); if (top !== clarinet) clarinet.play(35, oct(join(A3, A4UP), -1), { vel: 0.66 }); tenor.play(35, join(V3, V4UP), { vel: 0.72 });
    if (p > 1) recorder.play(28, join(K1, K2), { vel: 0.58 }); recorder.play(38, ".:2 F#5 A#5 C#6:2", { vel: 0.62 });
    // the snake: low clarinet, the biwa close by
    const crawl = p === 3 ? viola : dark; crawl.play(16, oct(join(S1, S2, S3), -1), { vel: 0.74 }); crawl === dark ? tenor.play(24, W3, { vel: 0.62 }) : dark.play(16, join(W1, W2, W3), { vel: 0.5 });
    strum(biwa, 16, HS, [0], { vel: 0.66 }); strum(biwa, 0, "Fs Fs", [[0, 1, 2], [0, 2]], { vel: 0.8 }); strum(biwa, 28, flood, [[0], [], [0], []], { vel: 0.6 }); if (p === 2) biwa.play(2, join(A1, A2), { vel: 0.5 });
    hold(pad, 9, `${HA3} ${HA4}`, { vel: 0.5 }); hold(pad, 20, `${HS2} ${HS3} C7`, { vel: 0.5, grow: [0.8, 1.1] }); hold(pad, 28, flood, { vel: 0.62 });
    spark.play([5, 31], ". . D#5 F#5 G#5 .", { vel: 0.6 }); spark.play([8, 34], ". . C#6 A#5 G#5 F5", { vel: 0.6 }); spark.play(12, ". F#5 A#5 C#6 F#5 A#5", { vel: 0.58 }); fig(spark, 35, `${HA3} ${HUP}`, [". n . o . p", ". p . n . m"], { vel: 0.5 }); spark.play(42, `${SPRAY.replace("F#6 .", "C#6 A#5")} | A#5 G#5 F#5 D#5 C#5 A#4 G#4 F#4 . . . .`, { ...RUN, cres: [0.9, 0.9] });
    drum.hits(range(0, 16, 2), "x...o.x.o.o.", { vel: 0.9 }); drum.hits(range(1, 16, 2), "x..oo.x...oo", { vel: 0.9 }); drum.hits(range(16, 27), "x.......o...", { vel: 0.75 }); drum.hits([27, 43], "x.o.x.ooxoxx", { vel: 0.95, cres: [0.7, 1.1] }); drum.hits(range(28, 43, 2), "X...x.o.x.o.", { vel: 0.85 }); drum.hits(range(29, 43, 2), "X.o.x.o.x.oo", { vel: 0.85 });
    triangle.note([0, 28, 35], 0, "open", 3, { vel: 0.55 }); triangle.note([...range(3, 16, 2), ...range(29, 42)], 1, "mute", 1, { vel: 0.42 }); triangle.note(range(29, 42), 2, "mute", 1, { vel: 0.32 }); tree.note([27], 0, "up", 3, { vel: 0.6 }); tree.note(15, 0, "down", 3, { vel: 0.5 }); sea.note([26], 0, "wave", 9, { vel: 0.6 });
  };

  /* ---------------- N2: the rapids.  0-3, snake 4-14, 15, river 16-26 falls through the D, the biwa alone 27-30, snake 31-37, coil 38-41, snake 42-48 ---------------- */
  const rapids = (S, p) => {
    S.tempo(152); S.bars(49); S.volume(0.72);
    const { water, right, left, harp, biwa, pluck, viola, tenor, clarinet, line, pad, horn, bass, spark, triangle, drum, deep, tree, sea } = players(S, {
      water: ["marimba", 0.62, 0.3, 0.22], right: ["piano", 0.88, -0.1, 0.24], left: ["piano", 0.5, -0.15, 0.2], harp: ["harp", 0.6, -0.42, 0.26], biwa: ["shamisen", 0.8, 0.2, 0.24], pluck: ["shamisen", 0.95, 0.08, 0.28], viola: ["viola", 0.95, -0.2, 0.3], tenor: ["viola", 0.66, -0.3, 0.32], clarinet: ["clarinet", 0.8, 0.25, 0.32], line: ["strings", 1.05, 0.1, 0.32, { attack: 0.04 }],
      pad: ["strings", 0.34, 0.25, 0.32, { attack: 0.1 }], horn: ["horn", 0.6, -0.1, 0.36], bass: ["bass", 1.9, 0, 0.16], spark: ["psaltery", 0.5, 0.42, 0.3], triangle: ["triangle", 0.26, 0.5, 0.3], drum: ["darbuka", 0.66, 0.15, 0.22], deep: ["darbuka", 1.7, -0.1, 0.25, { tune: -7 }], tree: ["marktree", 0.28, 0.4, 0.36], sea: ["sea", 0.16, 0, 0.3] });
    const S23 = `${HS2} ${HS3}`, S13 = `${HS1} ${HS3}`, fallH = `${HA1} ${HA2} ${HF}`, coil = "A7 A7 A7 A7";
    // the water on wood
    const FAST = ["c - e d e - d - f e d -", "c - e d f - d e f - d -"], WAVE = ["c - e f g - f - e - d -", "d - f g h - g - f - e -"];
    fig(water, 0, `Dm DC GB A7 ${HS} C7`, FAST, { vel: 0.56 }); fig(water, 16, fallH, WAVE, { vel: 0.54, grow: [0.9, 1.1] }); fig(water, 27, HS1, "c . e . d .", { vel: 0.42 }); fig(water, 31, S23, FAST, { vel: 0.56, grow: [0.8, 1.1] }); fig(water, 38, coil, "c - e d e - c - f e d -", { vel: 0.62 }); fig(water, 42, S13, FAST, { vel: 0.62 });
    fig(left, 0, `Dm DC GB A7 ${HS} C7`, ["a - - - b -", "a - b - a -"], { vel: 0.66 }); fig(left, 16, fallH, "a - b - c -", { vel: 0.64 }); fig(left, 31, `${S23} ${coil} ${S13}`, ["a - - - b -", "a - b - a -"], { vel: 0.68, grow: [0.9, 1.1] });
    fig(bass, 0, `Dm DC GB A7 ${HS} C7`, "r - - - r -", { vel: 0.62 }); fig(bass, 16, fallH, "r - - - s -", { vel: 0.66 }); fig(bass, 27, HS1, "r - - - - -", { vel: 0.42 }); fig(bass, 31, `${S23} ${coil} ${S13}`, "r - - - r -", { vel: 0.66, grow: [0.9, 1.1] });
    // the snake: biwa strokes, piano in octaves
    const both = (part, bar, text, vel) => { part.play(bar, text, { vel }); part.play(bar, oct(text, -1), { vel: vel * 0.68 }); };
    strum(biwa, 0, "Dm DC GB A7", [[0, 1, 2], [0, 2]], { vel: 0.8 }); pluck.play(0, ".:6 | .:3 A#4 G#4 F#4 | .:6 | .:2 G#4 F4 D4:2", { vel: 0.7 });
    if (p === 1) { pluck.play(4, join(S1, S2, S3), { vel: 0.85 }); viola.play(4, oct(join(S1, S2, S3), -1), { vel: 0.7 }); } else { both(right, 4, join(S1, S2, S3), 0.8); strum(biwa, 4, HS, [[0], [2]], { vel: 0.68 }); }
    if (p > 1) clarinet.play(4, join(W1, W2, W3), { vel: 0.6 }); else tenor.play(8, join(W2, W3), { vel: 0.66 }); hold(pad, 10, `${HS3.replace("GB", "Bj A7 GB")} C7`, { vel: 0.5 }); right.play(15, "C#4 G#4 C#5 F5 G#5 C#6", { vel: 0.7, cres: [0.7, 1.1] });
    // the river, and its fall
    const run = p === 2 ? viola : line; run.play(16, join(A1, A2, FALL), { vel: 0.82 }); if (p !== 3) clarinet.play(16, oct(join(A1, A2, FALL), -1), { vel: 0.66 }); else horn.play(16, oct(join(A1, A2, FALL), -1), { vel: 0.8 });
    tenor.play(16, join(V1, V2, "B3:4 D#4:2 | C#4:4 D#4:2 | D4:6 | D#4:4 A#3:2"), { vel: 0.7 }); if (p !== 3) horn.play(23, "D#4:6 | C#4:6 | D4:6 | D#4:5 .", { vel: 0.66 }); harp.play([19], BENT, RUN); harp.play(22, DOWN.replace(/F#/g, "F"), RUN); fig(harp, 23, HF, ". d . f . d", { vel: 0.6 }); fig(spark, 16, fallH, ["k . n . . o", ". . o . n ."], { vel: 0.55 });
    // one breath: the biwa alone, the snake listens
    (p % 2 ? right : pluck).play(27, S1, { vel: 0.78 }); strum(p % 2 ? pluck : biwa, 27, HS1, [0], { vel: 0.56, spread: 0.12 }); spark.note(42, 0, "D#6", 3, { vel: 0.8 }); spark.play([28, 30], ".:3 D#5, F#5, A#5,", { vel: 0.55 });
    // it wakes, it coils, it strikes
    (p % 2 ? viola : clarinet).play(31, S2, { vel: 0.78 }); both(right, 31, join(S2, S3), 0.74); if (p % 2) viola.play(35, S3, { vel: 0.8 }); else clarinet.play(35, S3, { vel: 0.8 }); tenor.play(31, join(W2, W3), { vel: 0.7, cres: [0.85, 1.1] }); hold(pad, 31, `${S23} ${coil}`, { vel: 0.52, grow: [0.8, 1.25] });
    line.play(38, COIL, { vel: 0.8, cres: [0.85, 1.1] }); both(right, 38, COIL, 0.7); horn.play(38, "A#3:6 | D4:6 | F4:6 | D4:6", { vel: 0.72, cres: [0.85, 1.15] }); strum(biwa, 31, `${S23} ${coil}`, [[0], [2]], { vel: 0.7, grow: [0.9, 1.1] });
    line.play(42, join(S1, S3), { vel: 0.88 }); both(right, 42, join(S1, S3), 0.8); horn.play(42, oct(join(S1, S3), -1), { vel: 0.8 }); if (p > 1) clarinet.play(42, "D#5:6 | A#4:6 | G#4:6 | F#4:6 | B4:6 | D5:4 G#4:2 | F#4:6", { vel: 0.62 }); tenor.play(42, join(W1, W3), { vel: 0.72 }); strum(biwa, 42, S13, [[0, 2], [0]], { vel: 0.84 }); hold(pad, 42, S13, { vel: 0.6 });
    // hands on the drum: 3+3 against the waltz
    const a = [...range(0, 15), ...range(31, 38), ...range(42, 48)]; drum.hits(a.filter((x) => x % 2 === 0), "X.o.x.X...o.", { vel: 0.84 }); drum.hits(a.filter((x) => x % 2), "X...x.X.x.x.", { vel: 0.84 }); deep.hits([...a, 38, 39, 40], "X.....x.....", { vel: 0.8 }); drum.hits([15, 26, 48], "X.oxX.oxxxXx", { vel: 0.9 }); drum.hits(range(16, 26), "X...x.o.x.o.", { vel: 0.8 }); deep.hits(range(16, 27), "X...........", { vel: 0.8 });
    drum.hits([27, 29], "x.......o...", { vel: 0.6 }); drum.hits(38, "X.oxX.oxo.xo|X.oxX.oxo.xo|X.oxX.oxxoxo|X.xxX.xxXxXX", { vel: 0.92, cres: [0.75, 1.1] });
    triangle.note([0, 16, 27, 42], 0, "open", 3, { vel: 0.6 }); triangle.note([...range(5, 15, 2), ...range(17, 27), ...range(43, 48)], 2, "mute", 1, { vel: 0.45 }); triangle.note(40, 0, "roll", 4, { vel: 0.5 }); tree.note(15, 0, "up", 3, { vel: 0.7 }); tree.note([26], 0, "down", 3, { vel: 0.7 }); sea.note([12, 37], 0, "wave", 9, { vel: 0.7 });
  };

  /* ---------------- N1: the river meets the sea.  0-1, river 2-15, snake 16-26, 27, climb 28-31, the broad river 32-59 ---------------- */
  const mouth = (S, p) => {
    S.tempo(174); S.bars(60); S.volume(0.64);
    const { solo, whirl, thirds, right, left, harp, water, biwa, line, over, pad, viola, tenor, clarinet, recorder, horn, bass, triangle, drum, deep, tree, sea } = players(S, {
      solo: ["harpsi", 0.85, 0.05, 0.24], whirl: ["harpsi", 0.42, 0.42, 0.22], thirds: ["psaltery", 0.5, -0.42, 0.26], right: ["piano", 0.85, -0.2, 0.22], left: ["piano", 0.72, -0.1, 0.18], harp: ["harp", 0.66, -0.45, 0.24], water: ["marimba", 0.55, 0.35, 0.2], biwa: ["shamisen", 0.85, 0.2, 0.22],
      line: ["strings", 1.4, 0.1, 0.32], over: ["strings", 0.6, 0.32, 0.34], pad: ["strings", 0.4, -0.25, 0.3, { attack: 0.08 }], viola: ["viola", 1, -0.2, 0.3], tenor: ["viola", 0.76, -0.3, 0.3], clarinet: ["clarinet", 0.72, 0.28, 0.3], recorder: ["recorder", 0.72, 0.38, 0.34], horn: ["horn", 1.3, -0.12, 0.34],
      bass: ["bass", 1.3, 0, 0.14], triangle: ["triangle", 0.28, 0.5, 0.28], drum: ["darbuka", 0.95, 0.15, 0.2], deep: ["darbuka", 1.15, -0.1, 0.24, { tune: -8 }], tree: ["marktree", 0.32, 0.4, 0.34], sea: ["sea", 0.26, 0, 0.3] });
    const quick = `Fs Fs ${HA1} ${HA2} ${HA3} ${HUP}`, climb = "Cq C7 C7 C7", tune = join(A1, A2, A3, A4UP);
    // the gate opens
    harp.play(0, `${UP} | ${DOWN}`, { ...RUN, cres: [0.9, 1.1] }); line.play(0, "F#5+C#5:10 .:2", { vel: 0.62 }); horn.play(0, "F#3+C#4:10 .:2", { vel: 0.75 }); strum(biwa, 0, "Fs Fs", [[0, 1.5, 2.5], [0, 1.5]], { vel: 0.88 });
    // the quick river on the harpsichord, in thirds and sixths; an echo of the brook in the bass
    solo.play(2, tune, { vel: 0.85 }); const with1 = [recorder, viola, clarinet, recorder][p]; with1.play(2, with1 === viola ? oct(tune, -1) : tune, { vel: with1 === viola ? 0.8 : 0.7 }); tenor.play(2, join(V1, V2, V3, V4UP), { vel: 0.72 }); if (p % 2) clarinet.play(2, join(K1, K2), { vel: 0.6 }); line.play(9, join(A3, A4UP), { vel: 0.62 });
    fig(water, 0, quick, ["c e f g f e", "d f g h g f"], { vel: 0.6 }); fig(left, 0, quick, ["a - b - c -", "a - - b - -"], { vel: 0.68 }); fig(bass, 0, quick, "r - - - s -", { vel: 0.66 }); hold(pad, 2, quick.slice(6), { vel: 0.5 }); strum(biwa, 2, quick.slice(6), [[0], [], [0], [2]], { vel: 0.7 });
    // the snake in the mouth of the river
    const low = [right, horn, right, clarinet][p]; fig(water, 16, `${HS} C7`, ["c - e d e - d - f e d -", "c - e d f - d e f - d -"], { vel: 0.6 }); fig(left, 16, `${HS} C7`, ["a - - - b -", "a - b - a -"], { vel: 0.72 }); fig(bass, 16, `${HS} C7`, "r - - - r -", { vel: 0.68 });
    right.play(16, join(S1, S2, S3), { vel: 0.8 }); low.play(16, oct(join(S1, S2, S3), -1), { vel: 0.74 }); if (p % 2 === 0) viola.play(20, join(S2, S3), { vel: 0.72 }); else line.play(20, join(S2, S3), { vel: 0.62 }); tenor.play(16, join(W1, W2, W3), { vel: 0.72 }); strum(biwa, 16, HS, [[0, 2], []], { vel: 0.84 });
    // the climb: B and E sharp push towards the light
    fig(water, 28, climb, "c e f g f e", { vel: 0.64, grow: [0.9, 1.15] }); fig(left, 28, climb, "a - a a - a", { vel: 0.72, grow: [0.9, 1.12] }); fig(bass, 28, climb, "r - r - r -", { vel: 0.68, grow: [0.9, 1.12] }); hold(pad, 27, `C7 ${climb}`, { vel: 0.6, grow: [0.7, 1.2] });
    line.play(28, RISE, { vel: 0.74, cres: [0.85, 1.1] }); right.play(28, RISE, { vel: 0.8, cres: [0.85, 1.1] }); horn.play(28, "C#4:6 | F4:6 | G#4:6 | F4:5 .", { vel: 0.8, cres: [0.85, 1.12] }); fig(whirl, 28, climb, "k m l n m o", { vel: 0.6 }); strum(biwa, 28, climb, [0], { vel: 0.8, grow: [0.9, 1.15] }); harp.play(31, BENT, RUN);
    // the broad river: one step is now a quarter
    const wide = (part, bar, text, vel, o) => part.play(bar, text, { step: 1, vel, ...o }), lead = p === 2 ? viola : line;
    wide(line, 32, tune, 0.92); wide(horn, 32, oct(tune, -1), 0.86); if (p === 2) wide(lead, 32, tune, 0.7); wide(tenor, 32, join(V1.replace("D#4:2 F#4:2 F4:2", "D#4:3 F4:3"), V2, V3, V4UP.replace("F#4:4 F4:2", "F#4:3 F4:3")), 0.8);
    const sky = join(K1.replace("F#5:6", "A#5:6").replace("C#5:2 D#5:2 F5:2", "D#5:3 F5:3"), K2, K3, "B4:2 D#5:4 | F#5:3 F5:3 | A#5:5 ."); wide(p % 2 ? recorder : over, 32, sky, 0.7); if (p > 1) wide(clarinet, 32, sky, 0.62);
    // whirling thirds, from one side to the other
    const T1 = ["k m l n m o", "n p o m n l"], T2 = ["m o n p o q", "p n q o p n"]; fig(whirl, 32, BROAD, T2, { vel: 0.6 }); fig(thirds, 32, BROAD, T1, { vel: 0.6 });
    fig(water, 32, BROAD, [". . e . f .", ". . f . e ."], { vel: 0.6 }); fig(left, 32, BROAD, "a - b - c -", { vel: 0.76 }); fig(bass, 32, BROAD, ["r - - - - -", "r - - - s -"], { vel: 0.74 }); hold(pad, 32, BROAD, { vel: 0.66 });
    strum(biwa, 32, BROAD, [[0], []], { vel: 0.8 }); harp.play([39, 45, 57], BENT, RUN); harp.play([33, 43, 47], UP, RUN); harp.play(59, UP, RUN);
    // drum, bells, surf
    const gallop = [...range(2, 16), ...range(32, 59)].filter((x) => x !== 15); drum.hits(gallop.filter((x) => x % 2 === 0), "X...x.o.x.o.", { vel: 0.85 }); drum.hits(gallop.filter((x) => x % 2), "X.o.x.x.x.ox", { vel: 0.85 }); drum.hits(range(16, 27), "X.o.x.X.o.o.", { vel: 0.85 }); drum.hits([1, 15, 27, 59], "X.oxX.oxxxXx", { vel: 0.92 });
    drum.hits(28, "X.o.X.o.X.o.|X.oxX.o.X.ox|X.xxX.xxX.xx|XxxxXxxxXXXX", { vel: 0.95, cres: [0.75, 1.1] }); deep.hits(range(0, 16), "X...........", { vel: 0.65 }); deep.hits(range(33, 60, 2), "X...........", { vel: 0.85 }); deep.hits(range(16, 27), "X.....x.....", { vel: 0.85 }); deep.hits([28, 29, 30, 31], "X.....X.....", { vel: 0.85 }); deep.hits(range(32, 60, 2), "X.......x...", { vel: 0.95 });
    triangle.note([0, 9, 32, 40, 46, 54], 0, "open", 3, { vel: 0.7 }); triangle.note([...range(3, 15), ...range(33, 59)], 2, "mute", 1, { vel: 0.42 }); triangle.note(30, 0, "roll", 6, { vel: 0.6 });
    tree.note([31, 53], 0, "up", 3, { vel: 0.8 }); tree.note([0, 32], 0, "down", 3, { vel: 0.7 }); sea.note([30, 57], 0, "wave", 12, { vel: 0.85 }); sea.note(44, 0, "wave2", 12, { vel: 0.8 });
  };

  defineSong("benten", {
    title: "弁天 · Everything That Flows",
    space: { size: 2.9, bright: 0.65 },
    write(S, level, pass) { S.meter(3); [spring, brook, river, rapids, mouth][level](S, pass); },
  });
}
