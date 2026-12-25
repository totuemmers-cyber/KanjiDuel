/* 乙姫, Otohime, princess of the palace under the sea. Urashima Taro feasts with her for three days; above, three hundred years go by.
   The Ryukyu scale on F: F A Bb C E, no G anywhere. Its two half steps, E-F and A-Bb, make it bright and wistful at once.
   From outside comes only a cold current: D in the sixth bar of the dance (and once, as a tear, in the farewell), Eb where the water carries us back.
   Two tunes that belong together.
     THE DANCE, a kachashi: every beat is long-short, and the claps fall on the short. It climbs the whole scale, F A Bb C - E | F, and trips down again.
     THE FAREWELL: a wide leap up, C - F A, and a sigh, E - C; the second time it reaches the high C, and D weeps on the way home.
   Sung at half its speed the farewell fits exactly over the dance, note for note: he danced to the song of parting all the time.
   Harmony of both:  F | F Bb | Am | C | F Am | Dm Am | Bb C | F.    The chorus (call and answer):  Am | Dm | C | F | Am | F Dm | Bb C | C.
     N5  sinking: light falls through the water in the harp, the dance is only dreamed by a thumb piano, then the farewell
     N4  the turtle: marimba paddles, sanshin and ocarina ride; the chorus comes into sight at the end
     N3  the feast: sho and strings light the palace, sanshin, claps, finger whistles, calls from all sides
     N2  the box: the feast has a tick in it; under the slow farewell the years run in triplets; the lid opens and the dance is in F minor
     N1  three hundred years: dance, chorus, a moment of still deep water, then the dance twice round with the farewell broad above it */
{
  const T = 1 / 3;
  /* ---------------- The tunes: eight words a bar, sung long-short ---------------- */
  const A1 = "F4! - A4 Bb4 C5! - - E5 | F5! - E5 C5 Bb4! - C5 - | A4! - Bb4 C5 E5! - C5 Bb4 | C5! - - Bb4 C5 - . .";
  const A2 = "F4! - A4 Bb4 C5! - - E5 | F5! - A5 F5 E5! - C5 - | Bb4! - C5 E5 C5! - Bb4 A4 | F4! - - - - - . .";
  const A = `${A1} | ${A2}`;
  // the same as the sanshin plays it: the open string sounds between the notes
  const P1 = "F4! C4, A4 Bb4 C5! C4, C5 E5 | F5! F4, E5 C5 Bb4! F4, C5 F4, | A4! E4, Bb4 C5 E5! A4, C5 Bb4 | C5! C4, C5 Bb4 C5! C4, E4, C4,";
  const P2 = "F4! C4, A4 Bb4 C5! C4, C5 E5 | F5! A4, A5 F5 E5! A4, C5 A4, | Bb4! F4, C5 E5 C5! C4, Bb4 A4 | F4! C4, F4 A4 F4! - . .";
  const P = `${P1} | ${P2}`;
  // above the dance, long notes; and a second voice below it
  const K = "A5 - - - C6 - - - | A5 - - - F5 - - - | E5 - - - A5 - - - | E5 - - - - - . . | C6 - - - A5 - - - | D6 - - - C6 - - - | Bb5 - - - C6 - Bb5 - | A5 - - - - - . .";
  const L = "A3 - C4 F4 A4 - - C5 | C5 - C5 A4 F4 - F4 - | E4 - E4 A4 C5 - A4 E4 | E4 - - E4 E4 - . . | A3 - C4 F4 A4 - - C5 | A4 - D5 A4 C5 - A4 - | F4 - F4 Bb4 E4 - E4 E4 | A3 - - - - - . .";
  // the chorus, the calls that answer it, the voice below it
  const B = ". A4 C5 - E5! - C5 - | F5! - - - - - . . | . Bb4 C5 - E5! - C5 Bb4 | A4! - - - - - . . | . A4 C5 - E5! - F5 - | A5! - - - F5 - E5 C5 | Bb4! - - C5 E5 - F5 E5 | C5! - - - - - . .";
  const CALL = [". . . A5 D6! - A5 .", ". . . C5 F5! - C5 .", ". . . Bb5 C6! - E5 ."];
  const V = "C4 - - - E4 - - - | F4 - - - A4 - - - | E4 - - - C4 - - - | C4 - - - F4 - - - | C4 - - - A4 - - - | C5 - - - A4 - - - | F4 - - - C5 - - - | E4 - - - C5 - . .";
  // the farewell, and its second voice
  const S1 = "C5 - - F5 A5 - F5 - | E5 - - - C5 - - - | A4 - - C5 F5 - E5 - | Bb4 - C5 - A4 - - -", S2 = "C5 - - F5 A5 - Bb5 - | C6 - - A5 E5 - - - | F5 - - E5 D5 - C5 - | Bb4 - E5 - F5 - - .";
  const U1 = "F4 - - A4 C5 - Bb4 - | C5 - - - E4 - - - | F4 - - F4 A4 - C5 - | F4 - E4 - F4 - - -", U2 = "F4 - - A4 C5 - F5 - | E5 - - C5 C5 - - - | A4 - - C5 F4 - E4 - | F4 - C5 - A4 - - .";

  /* ---------------- The harmony ---------------- */
  const HA1 = "F F/Bb Am C", HA2 = "F/F/F/Am Dm/Am Bb/C F", HA = `${HA1} ${HA2}`, HB2 = "Am/Am/Am/F F/Dm Bb/C C", HB = `Am Dm C F ${HB2}`, HM = "Fm Fm/Bbm Ab C Fm Db/Ab Bbm/C Fm";
  const HS1 = "F/F/F/Bb Am/C F/F/Dm/Am Bb/C/F/F", HS = `${HS1} ${HS1}`;
  //    waves a-h | bass a b c | held strings | sho | glass
  const CHORDS = {
    F: ["F2 C3 F3 A3 C4 F4 A4 C5", "F1 C2 F2", "A3+C4+F4", "F4+C5+F5", "F5+C6"],
    Bb: ["Bb2 F3 Bb3 C4 F4 Bb4 C5 F5", "Bb1 F2 Bb2", "F3+Bb3+C4", "F4+Bb4+F5", "F5+Bb5"],
    Am: ["A2 E3 A3 C4 E4 A4 C5 E5", "A1 E2 A2", "A3+C4+E4", "E4+A4+E5", "E5+C6"],
    C: ["C3 E3 Bb3 C4 E4 C5 E5 C6", "C2 E2 C3", "Bb3+C4+E4", "E4+C5+E5", "E5+C6"],
    Dm: ["D3 A3 D4 F4 A4 D5 F5 A5", "D2 A1 D2", "A3+D4+F4", "F4+A4+F5", "F5+D6"],
    Eb: ["Eb3 Bb3 Eb4 F4 Bb4 Eb5 F5 Bb5", "Eb2 Bb1 Eb2", "F3+Bb3+Eb4", "F4+Bb4+F5", "Eb5+Bb5"],
    Fm: ["F2 C3 F3 Ab3 C4 F4 Ab4 C5", "F1 C2 F2", "Ab3+C4+F4", "F4+C5+F5", "F5+C6"],
    Bbm: ["Bb2 F3 Bb3 Db4 F4 Bb4 Db5 F5", "Bb1 F2 Bb2", "F3+Bb3+Db4", "F4+Bb4+F5", "F5+Bb5"],
    Ab: ["Ab2 Eb3 Ab3 C4 Eb4 Ab4 C5 Eb5", "Ab1 Eb2 Ab2", "Ab3+C4+Eb4", "Eb4+Ab4+Eb5", "Eb5+C6"],
    Db: ["Db3 Ab3 Db4 F4 Ab4 Db5 F5 Ab5", "Db2 Ab1 Db2", "Ab3+Db4+F4", "F4+Ab4+F5", "F5+Db6"],
  };
  const WAVE = 0, ROOT = 1, PAD = 2, SHO = 3, GLASS = 4;

  /* ---------------- Helpers ---------------- */
  const oct = (text, n) => text.replace(/([A-G]b?)(\d)/g, (_, k, o) => k + (Number(o) + n));
  const cut = (text, from, to) => text.split(" | ").slice(from, to).join(" | ");
  const lilt = (text) => text.split(" | ").map((bar) => bar.split(" ").flatMap((w, i) => (i % 2 ? [w] : w === "-" ? ["-", "-"] : w === "." ? [".", "."] : [w, "-"])).join(" ")).join(" | ");
  const bend = (text) => text.replace(/A5 - (F5|Bb5) -/g, "A5~ - $1 -").replace(/D5 - C5/g, "D5~ - C5");       // a lone singer slides into the leap and the tear
  // the lid is open: A and D sink by a half step, E too, except where it leads to F
  const dark = (text) => text.split(" | ").map((bar, i) => bar.replace(/([AD])(\d)/g, "$1b$2").replace(/E(\d)/g, [1, 2, 5].includes(i) ? "Eb$1" : "E$1")).join(" | ");
  /* A figure for each bar, letters for the notes of its chord (X/Y: two or four chords in a bar); 8 words long-short, 12 words even. Several take turns. */
  const figure = (part, column, bar, harmony, shapes, o = {}) => harmony.split(" ").forEach((pair, i, all) => {
    const cs = pair.split("/"), list = [].concat(shapes), words = list[i % list.length].split(" "), [from, to] = o.grow || [1, 1], at = (k) => cs[Math.floor(k * cs.length / words.length)];
    const text = words.map((w, k) => (w === "-" && k && at(k) !== at(k - 1) ? "a" : w).replace(/[a-h]/g, (c) => CHORDS[at(k)][column].split(" ")["abcdefgh".indexOf(c)])).join(" ");
    part.play(bar + i, words.length === 8 ? lilt(text) : text, { step: T, ...o, vel: (o.vel || 0.6) * (from + (to - from) * i / Math.max(1, all.length - 1)) });
  });
  const hold = (part, column, bar, harmony, o = {}) => harmony.split(" ").forEach((pair, i, all) => {
    const [from, to] = o.grow || [1, 1], cs = pair.split("/"), words = [];
    cs.forEach((c, k) => { if (k && c === cs[k - 1]) words[words.length - 1][1]++; else words.push([CHORDS[c][column], 1]); });
    part.play(bar + i, words.map(([c, n]) => `${c}:${n * 4 / cs.length}`).join(" "), { ...o, step: 1, vel: (o.vel || 0.55) * (from + (to - from) * i / Math.max(1, all.length - 1)) });
  });
  /* The players of a level; a part is opened with its first note, so that no level loads an instrument it does not play.
     sing: the lilt.  broad: at half speed, a word is a beat.  beat: twelve strokes a bar, patterns in turn over a number of bars. */
  const players = (S, book) => Object.fromEntries(Object.entries(book).map(([key, [inst, vol, pan, echo, more = {}]]) => {
    let p; const act = (how) => (...x) => (p = p || S.part(inst, { vol, pan, echo, ...more }))[how](...x), play = act("play"), hits = act("hits");
    return [key, { play, hits, note: act("note"), sing: (bar, text, o) => play(bar, lilt(text), { step: T, ...o }), broad: (bar, text, o) => play(bar, text, { step: 1, ...o }),
      beat: (bar, count, patterns, o = {}) => { for (let i = 0; i < count; i++) hits(bar + i, patterns[i % patterns.length], { step: T, ...o }); } }];
  }));
  const HIGH = { tune: 7 }, SOFT = { attack: 0.35, release: 0.9 };                                                // the small hand drum of the dancers; slow water

  /* ---------------- N5: sinking ---------------- */
  const sinking = (S, p) => {
    S.tempo(78); S.bars(22); S.volume(0.96);
    const { harp, kalimba, vibes, glass, kokyu, ocarina, bass, odaiko, drum, suzu } = players(S, {
      harp: ["harp", 0.79, -0.25, 0.5], kalimba: ["kalimba", 0.89, 0.15, 0.45], vibes: ["vibes", 0.85, 0.35, 0.5], glass: ["glass", 0.44, -0.4, 0.6, { attack: 0.9, release: 1.6 }], kokyu: ["kokyu", 1.9, 0.12, 0.55, { attack: 0.12, tone: 1500 }],
      ocarina: ["ocarina", 0.93, 0.3, 0.55, { attack: 0.06 }], bass: ["bass", 0.89, 0, 0.35, { attack: 0.35, release: 0.9 }], odaiko: ["odaiko", 0.63, 0, 0.5], drum: ["framedrum", 0.67, -0.15, 0.45], suzu: ["suzu", 0.42, 0.5, 0.55] });
    // light from above, falling and falling; the deep below
    const down = "F6 - C6 A5 F5 - C5 - | A5 - F5 D5 A4 - - - | C6 - Bb5 F5 C5 - Bb4 - | E5 - C5 Bb4 E4 - C4 -";
    harp.sing(0, down, { vel: 0.62 }); hold(glass, GLASS, 0, "F Dm Bb C", { vel: 0.6 }); figure(bass, ROOT, 0, "F Dm Bb C", "a - - - - - - -", { vel: 0.5 });
    kalimba.sing(p % 2 ? 0 : 1, p % 2 ? ". . . . . F4, A4, C5," : ". . . . . D4, F4, A4,", { vel: 0.55 }); vibes.sing(3, ". . . . . Bb4, C5, E5,", { vel: 0.6 });
    odaiko.hits([0, 2, 12, 20], "x...........", { step: T }); suzu.note([0, 12], 0, "hit", 3, { vel: 0.4 }); suzu.note(20, 0, "shake", 3, { vel: 0.35 });
    // the dance, dreamed
    const [first, then] = [[kalimba, kalimba], [vibes, kalimba], [kalimba, ocarina], [harp, vibes]][p], up = (who) => (who === harp ? 1 : 0);
    first.sing(4, oct(A1, up(first)), { vel: 0.72 }); then.sing(8, A2, { vel: 0.74 });
    figure(harp, WAVE, 4, HA, ["a - - c - d - -", "a - b - c - - d"], { vel: 0.52 }); figure(bass, ROOT, 4, HA, "a - - - - - - -", { vel: 0.5 });
    (then === ocarina ? kokyu : ocarina).sing(7, ". . . . . E5, C6 -", { vel: 0.5 }); (then === vibes ? kalimba : vibes).sing(11, ". . . C5, F5 - A5 C6", { vel: 0.58 });
    if (p > 1) kokyu.sing(4, cut(K, 0, 2), { vel: 0.42 });
    drum.beat(4, 8, ["x....o......", "x.....o....o"], { vel: 0.8 });
    // the farewell
    const [one, two] = [[kokyu, kokyu], [ocarina, kokyu], [kokyu, ocarina], [vibes, kokyu]][p];
    one.sing(12, one === vibes ? S1 : bend(S1), { vel: 0.68 }); two.sing(16, bend(S2), { vel: 0.72 });
    figure(harp, WAVE, 12, HS, ["a - c d e - d -", "a - c d a - d e", "a - c d a - a d", "a - a - a c d -"], { vel: 0.56, grow: [0.9, 1.08] }); figure(bass, ROOT, 12, HS, "a - - - - - - -", { vel: 0.52 });
    hold(glass, GLASS, 16, HS1, { vel: 0.5 }); const drop = one === vibes ? kalimba : vibes;
    drop.sing(13, ". . . . . . E5, C6", { vel: 0.5 }); drop.sing(15, ". . . . . C5, F5, A5", { vel: 0.5 }); kalimba.sing(17, ". . . . . Bb4, C5, E5", { vel: 0.5 }); vibes.sing(19, ". . . . . . C5, A4", { vel: 0.5 });
    // a cold current carries us round
    harp.sing(20, "Bb5 - F5 Eb5 Bb4 - F4 - | C5 - Bb4 E4 C4 - - -", { vel: 0.55 }); hold(glass, GLASS, 20, "Eb C", { vel: 0.55 }); figure(bass, ROOT, 20, "Eb C", "a - - - - - - -", { vel: 0.5 });
    (two === ocarina ? kokyu : ocarina).sing(20, ". . . . Bb5 - F5 - | E5 - - - - - . .", { vel: 0.5 });
  };

  /* ---------------- N4: the turtle ---------------- */
  const turtle = (S, p) => {
    S.tempo(92); S.bars(26); S.volume(0.92);
    const { marimba, sanshin, kalimba, vibes, harp, glass, kokyu, ocarina, strings, bass, odaiko, drum, small, kane, suzu } = players(S, {
      marimba: ["marimba", 0.62, -0.3, 0.3], sanshin: ["shamisen", 0.8, 0.08, 0.35], kalimba: ["kalimba", 0.95, 0.4, 0.4], vibes: ["vibes", 0.59, 0.35, 0.45], harp: ["harp", 0.57, -0.4, 0.42], glass: ["glass", 0.4, -0.45, 0.55, { attack: 0.8, release: 1.4 }],
      kokyu: ["kokyu", 1.9, 0.15, 0.5, { attack: 0.08, tone: 1500 }], ocarina: ["ocarina", 0.66, 0.28, 0.45], strings: ["strings", 0.36, -0.1, 0.42, SOFT], bass: ["bass", 0.9, 0, 0.25, { attack: 0.06 }],
      odaiko: ["odaiko", 0.62, 0, 0.4], drum: ["framedrum", 0.8, -0.12, 0.35], small: ["framedrum", 0.5, 0.35, 0.35, HIGH], kane: ["kane", 0.3, 0.5, 0.4], suzu: ["suzu", 0.48, 0.5, 0.45] });
    // four flippers: a stroke, a glide
    const PADDLE = ["a - . c d - . c", "a - . d c - b c", "a - . c d - . d", "a . c d . c d -"];
    figure(marimba, WAVE, 0, `F F ${HA}`, PADDLE, { vel: 0.62 }); figure(marimba, WAVE, 18, HB, PADDLE, { vel: 0.64, grow: [0.95, 1.1] });
    const SWIM = ["a - - . a - - b", "a - - . a - b -"];
    figure(bass, ROOT, 0, `F F ${HA}`, SWIM, { vel: 0.6 }); figure(bass, ROOT, 10, HS, "a - - - - - - -", { vel: 0.55 }); figure(bass, ROOT, 18, HB, SWIM, { vel: 0.66 });
    drum.beat(0, 10, ["x....o..o..o", "x....ox..o.."], { vel: 0.85 }); drum.beat(18, 8, ["x....ox.o..o", "x..o.ox..o.o"], { vel: 0.95 }); small.beat(4, 6, ["........x..o", ".....o..x..."], { vel: 0.8 }); small.beat(18, 8, ["..o.....x..o", "..o..o..x.ox"], { vel: 0.9 });
    kane.beat(18, 8, ["..o..x..o..x"]); odaiko.hits([0, 2, 6, 10, 14, 18, 22], "x...........", { step: T }); suzu.note([2, 6, 10, 18], 0, "hit", 3, { vel: 0.45 });
    harp.sing(0, ". . . . F5 E5 C5 A4 | . . . . C5 A4 F4 C4", { vel: 0.5 });
    // the dance: sanshin; the ocarina answers
    const [first, then] = [[sanshin, sanshin], [ocarina, sanshin], [sanshin, sanshin], [kalimba, ocarina]][p], other = then === ocarina ? kokyu : ocarina;
    first.sing(2, p === 2 ? P1 : A1, { vel: 0.74 }); then.sing(6, p === 2 ? P2 : A2, { vel: 0.76 }); if (first === kalimba) sanshin.sing(2, oct(A1, -1), { vel: 0.55 });
    other.sing(5, ". . . . . E5, C6! Bb5,", { vel: 0.56 }); other.sing(9, ". . . C5 F5 - A5 -", { vel: 0.58 });
    if (first !== kalimba) figure(kalimba, WAVE, 2, HA1, ". e . f . g . e", { vel: 0.5 }); figure(kalimba, WAVE, 6, HA2, ". e . f . g . e", { vel: 0.52 });
    hold(strings, PAD, 6, HA2, { vel: 0.5 }); if (p % 2) kokyu.sing(6, cut(K, 4, 6), { vel: 0.42 });
    // the farewell: he looks back once
    const [one, two] = [[kokyu, kokyu], [kokyu, ocarina], [ocarina, kokyu], [kokyu, kokyu]][p];
    one.sing(10, bend(S1), { vel: 0.72 }); two.sing(14, bend(S2), { vel: 0.78 }); strings.sing(14, U2, { vel: 0.62 }); hold(glass, GLASS, 10, HS1, { vel: 0.55 });
    figure(harp, WAVE, 10, HS, ["a b c d e d", "a c d e d c", "a b c d a c", "a c a c d e"].map((x) => x.split(" ").join(" . ") + " ."), { vel: 0.58, grow: [0.9, 1.1] });
    figure(vibes, WAVE, 10, HS, ". f . . . f . e", { vel: 0.46 }); kalimba.sing(11, ". . . . . Bb4 C5 E5", { vel: 0.55 }); kalimba.sing(13, ". . . . . C5 F5 A5", { vel: 0.55 }); kalimba.sing(15, ". . . . . Bb4 C5 E5", { vel: 0.55 }); if (p === 3) sanshin.sing(14, oct(S2, -1), { vel: 0.5 });
    drum.beat(10, 8, ["x.....o....."], { vel: 0.8 }); drum.hits(17, "......o..o.x", { step: T });
    // the chorus: the palace comes into sight
    const lead = [ocarina, sanshin, ocarina, kokyu][p], back = lead === sanshin ? ocarina : sanshin;
    lead.sing(18, B, { vel: 0.78 }); [CALL[0], CALL[1]].forEach((c, i) => back.sing(19 + 2 * i, back === sanshin ? oct(c, i ? 0 : -1) : c, { vel: 0.64 }));
    hold(strings, PAD, 18, HB, { vel: 0.56, grow: [0.85, 1.15] }); figure(vibes, WAVE, 18, HB, ". e . f . e . d", { vel: 0.46 }); figure(harp, WAVE, 22, "Am F/Dm Bb/C", "a c d e f e", { vel: 0.5, step: 2 * T }); back.sing(25, ". . . . . C5 E5 C5", { vel: 0.6 });
  };

  /* ---------------- N3: the feast ---------------- */
  const CLAP = ["..x..x..x..x", "o.x..x..x.ox"], HOP = ["X..o.xX.ox.o", "X..o.xX.ox.x"], TIP = ["..x..o..x.ox", "..x..x..x..o"];
  const WHISTLE = ". . . . . C6~4 . C6~4", WHISTLE2 = oct(WHISTLE, 1).replace(/C7/g, "F6");                                                                    // two fingers in the mouth
  const feast = (S, p) => {
    S.tempo(108); S.bars(32); S.volume(0.76);
    const { marimba, sanshin, sanshin2, kalimba, vibes, harp, sho, kokyu, ocarina, whistle, line, second, pad, bass, odaiko, drum, small, kane, suzu } = players(S, {
      marimba: ["marimba", 0.53, -0.35, 0.25], sanshin: ["shamisen", 0.9, 0.05, 0.28], sanshin2: ["shamisen", 0.53, -0.3, 0.3], kalimba: ["kalimba", 0.76, 0.45, 0.35], vibes: ["vibes", 0.5, 0.38, 0.38], harp: ["harp", 0.59, -0.42, 0.36], sho: ["sho", 0.38, 0.3, 0.45, { attack: 0.5, release: 1 }],
      kokyu: ["kokyu", 2.5, 0.2, 0.45, { attack: 0.06, tone: 1500 }], ocarina: ["ocarina", 0.86, 0.3, 0.4], whistle: ["shinobue", 0.82, 0.55, 0.5], line: ["strings", 0.74, 0.1, 0.35, { attack: 0.05 }], second: ["strings", 0.64, -0.25, 0.38, { attack: 0.06 }], pad: ["strings", 0.32, -0.15, 0.38, { attack: 0.2, release: 0.6 }],
      bass: ["bass", 0.93, 0, 0.18], odaiko: ["odaiko", 0.7, 0, 0.32], drum: ["framedrum", 0.57, -0.12, 0.28], small: ["framedrum", 0.62, 0.35, 0.28, HIGH], kane: ["kane", 0.38, 0.5, 0.32], suzu: ["suzu", 0.44, 0.5, 0.4] });
    // hands, hips, claps on the short
    const dance = [0, 24]; dance.forEach((b) => { drum.beat(b, 8, HOP); small.beat(b, 8, TIP); kane.beat(b, 8, CLAP); });
    drum.beat(8, 8, ["X....xx..o.o", "X..o.xx.o..."]); small.beat(8, 8, [".....o..x..o", "..o..x.xx.xx"]); kane.beat(8, 8, ["..x..x..x..x"]);
    odaiko.hits([0, 2, 4, 6, 8, 10, 12, 14, 24, 26, 28, 30], "X.......x...", { step: T, vel: 0.95 }); odaiko.hits([7, 15, 31], "X.....x.....", { step: T }); drum.beat(16, 7, ["x.....o....o"], { vel: 0.8 }); drum.hits(23, "x..o..x.ox.x", { step: T, cres: [0.6, 1.1] }); small.hits(23, ".......x.xxx", { step: T, cres: [0.6, 1.1] });
    suzu.note([0, 8, 16, 24], 0, "hit", 3, { vel: 0.6 }); suzu.note(23, 1, "shake", 3, { vel: 0.5 });
    const BOUNCE = ["a - . a b - . a", "a - . b a - c b"];
    figure(bass, ROOT, 0, `${HA} ${HB}`, BOUNCE, { vel: 0.68 }); figure(bass, ROOT, 16, HS, "a - - - - - - -", { vel: 0.58 }); figure(bass, ROOT, 24, HA, BOUNCE, { vel: 0.72 });
    figure(marimba, WAVE, 0, `${HA} ${HB}`, ["a d . c e - . d", "a d . c d - e d"], { vel: 0.6 }); figure(marimba, WAVE, 24, HA, ["a c d c b c d e", "a c d c a c d e"], { vel: 0.64 });
    // the dance: sanshin first, the ocarina joins for the answer
    const [first, then] = [[sanshin, ocarina], [sanshin, line], [ocarina, sanshin], [line, sanshin]][p];
    sanshin.sing(0, P, { vel: first === sanshin ? 0.78 : 0.6 }); if (first !== sanshin) first.sing(0, A1, { vel: 0.7 }); if (then !== sanshin) then.sing(4, A2, { vel: 0.68 });
    whistle.sing([3, 27], WHISTLE, { vel: 0.6 }); (first === ocarina ? kokyu : ocarina).sing(3, ". . . . . E5 C6! Bb5", { vel: 0.6 }); kalimba.sing([7, 31], ". . . C5 F5 A5 C6 A5", { vel: 0.66 });
    figure(kalimba, WAVE, 0, "F F/Bb Am", ". e . f . g . e", { vel: 0.52 }); figure(vibes, WAVE, 4, HA2, ". e . f . e . d", { vel: 0.5 }); hold(sho, SHO, 0, HA, { vel: 0.55 }); hold(pad, PAD, 4, HA2, { vel: 0.55 });
    // the chorus: one calls, all answer
    const lead = [line, ocarina, line, kokyu][p]; lead.sing(8, B, { vel: 0.76 }); if (lead !== line) line.sing(12, cut(B, 4, 8), { vel: 0.66 }); second.sing(8, V, { vel: 0.6 });
    [0, 1, 2].forEach((i) => { const b = [9, 11, 15][i]; sanshin.sing(b, CALL[i].replace(/([ABCD]b?)[56]/g, (x, k) => k + (Number(x.slice(-1)) - (i === 1 ? 0 : 1))).replace("E5", "E4"), { vel: 0.74 }); if (lead !== ocarina) ocarina.sing(b, CALL[i], { vel: 0.6 }); });
    sanshin2.sing([8, 12], ". E4 A4 E4 . E4 A4 C5", { vel: 0.6 }); sanshin2.sing(10, ". C4 E4 C4 . C4 E4 C4", { vel: 0.6 }); figure(harp, WAVE, 8, HB, ["a c e f e c", "a d e g e d"], { vel: 0.56, step: 2 * T }); whistle.sing([11, 15], WHISTLE, { vel: 0.55 }); hold(sho, SHO, 12, HB2, { vel: 0.55 });
    // the farewell: for a moment the hall is quiet
    const [one, two] = [[kokyu, kokyu], [ocarina, kokyu], [kokyu, ocarina], [kokyu, kokyu]][p];
    one.sing(16, bend(S1), { vel: 0.84 }); two.sing(20, bend(S2), { vel: 0.8 }); second.sing(p % 2 ? 16 : 20, p % 2 ? `${U1} | ${U2}` : U2, { vel: 0.6 }); hold(sho, SHO, 16, HS, { vel: 0.5 });
    figure(harp, WAVE, 16, HS, ["a c d e f e d e d a c d", "a c d f e d a c d e d c", "a c d e d c a c d a c d", "a c d a c d a c d e d c"], { vel: 0.5, grow: [0.9, 1.15] }); vibes.sing([17, 21], ". . . . . . E5 C6", { vel: 0.5 }); vibes.sing([19], ". . . . . C5 F5 A5", { vel: 0.5 });
    if (p === 2) sanshin.sing(20, oct(S2, -1), { vel: 0.5 });
    // and everyone dances again
    line.sing(24, A, { vel: 0.8 }); sanshin.sing(24, P, { vel: 0.76 }); second.sing(24, L, { vel: 0.6 }); (p % 2 ? ocarina : kokyu).sing(24, K, { vel: 0.56 }); hold(sho, SHO, 24, HA, { vel: 0.6 }); figure(harp, WAVE, 24, HA, ["a . . d . . f . . e . .", "a . . e . . g . . f . ."], { vel: 0.56 });
  };

  /* ---------------- N2: the box ---------------- */
  const box = (S, p) => {
    S.tempo(124); S.bars(36); S.volume(0.75);
    const { marimba, tick, sanshin, vibes, harp, glass, sho, kokyu, ocarina, whistle, line, second, pad, bass, odaiko, drum, small, kane, suzu } = players(S, {
      marimba: ["marimba", 0.55, -0.32, 0.25], tick: ["kalimba", 0.99, 0.45, 0.35], sanshin: ["shamisen", 0.94, 0.05, 0.25], vibes: ["vibes", 0.5, 0.38, 0.35], harp: ["harp", 0.7, -0.42, 0.34], glass: ["glass", 0.54, -0.45, 0.5, { attack: 0.7, release: 1.2 }], sho: ["sho", 0.37, 0.3, 0.42, { attack: 0.4, release: 0.9 }],
      kokyu: ["kokyu", 2.7, 0.18, 0.42, { attack: 0.05, tone: 1500 }], ocarina: ["ocarina", 0.95, 0.3, 0.38], whistle: ["shinobue", 1, 0.55, 0.45], line: ["strings", 0.96, 0.1, 0.32, { attack: 0.04 }], second: ["strings", 0.69, -0.28, 0.35, { attack: 0.05 }], pad: ["strings", 0.36, -0.15, 0.35, { attack: 0.15, release: 0.5 }],
      bass: ["bass", 0.96, 0, 0.15], odaiko: ["odaiko", 0.72, 0, 0.3], drum: ["framedrum", 0.59, -0.12, 0.25], small: ["framedrum", 0.67, 0.36, 0.25, HIGH], kane: ["kane", 0.48, 0.5, 0.28], suzu: ["suzu", 0.4, 0.5, 0.35] });
    // the feast, with a tick in it
    drum.beat(0, 8, HOP); small.beat(0, 8, TIP); kane.beat(0, 8, CLAP); odaiko.beat(0, 8, ["X.......x...", "X....x......"]); tick.sing([0, 1, 2, 3, 4, 5, 6, 7], "C6 . C5 . C6 . C5 .", { vel: 0.52 });
    const BOUNCE = ["a - . a b - a -", "a - a b a - c b"], ROLL = ["a c d c b c d e", "a c d e d c d e"];
    figure(bass, ROOT, 0, HA, BOUNCE, { vel: 0.72 }); figure(marimba, WAVE, 0, HA, ROLL, { vel: 0.64 }); hold(sho, SHO, 0, HA, { vel: 0.58 }); hold(pad, PAD, 0, HA1, { vel: 0.55 }); second.sing(4, cut(L, 4, 8), { vel: 0.62 });
    sanshin.sing(0, P, { vel: 0.8 }); [line, ocarina, line, line][p].sing(0, A1, { vel: 0.7 }); line.sing(4, A2, { vel: 0.76 }); (p === 1 ? kokyu : ocarina).sing(4, cut(K, 4, 8), { vel: 0.56 }); whistle.sing([3], WHISTLE, { vel: 0.6 }); figure(vibes, WAVE, 0, HA, ". e . f . e . d", { vel: 0.5 });
    // the farewell at half its speed; under it the years run
    const YEARS = ["a c d e d c d e f e d e", "a d e f e d c d e f e d"], long = `${HA} ${HA}`;
    figure(marimba, WAVE, 8, long, YEARS, { vel: 0.44, grow: [0.85, 1.25] }); tick.sing([8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23], "C6 . . . C5 . . .", { vel: 0.5 }); kane.beat(8, 16, ["o.....o....."]);
    figure(bass, ROOT, 8, HA, "a - - - - - - -", { vel: 0.6 }); figure(bass, ROOT, 16, HA, "a - - - a - - b", { vel: 0.64, grow: [0.95, 1.12] }); hold(glass, GLASS, 8, HA, { vel: 0.55 }); hold(pad, PAD, 16, HA, { vel: 0.55, grow: [0.85, 1.2] }); figure(harp, WAVE, 8, long, ["a - c - e - f -", "a - d - e - g -"], { vel: 0.55 });
    const [one, two] = [[kokyu, line], [ocarina, kokyu], [kokyu, ocarina], [sanshin, line]][p];
    one.broad(8, S1, { vel: 0.88 }); if (one === sanshin) kokyu.broad(8, S1, { vel: 0.8 }); two.broad(16, S2, { vel: 0.8 }); if (two !== kokyu) kokyu.broad(16, S2, { vel: 0.66 }); second.broad(16, U2, { vel: 0.62 });
    drum.beat(8, 8, ["x.....o.....", "x..........o"], { vel: 0.8 }); drum.beat(16, 6, ["x....oo....o", "x....ox..o.o"], { vel: 0.95 }); drum.beat(22, 2, ["x..o.ox.oo.x", "X.xX.xXxxXxX"], { cres: [0.75, 1.1] }); small.beat(20, 4, [".....o..o...", "..o..o..o.oo", "..x..o..x.xo", ".o.xo.xo.xxx"]); odaiko.hits([8, 12, 16, 18, 20, 22], "x...........", { step: T }); odaiko.hits(23, "X.....x..x..", { step: T });
    suzu.note([0, 8, 16, 24, 28], 0, "hit", 3, { vel: 0.65 }); suzu.note(23, 1, "shake", 3, { vel: 0.7 }); harp.play(23, "F3 A3 C4 E4 F4 A4 C5 E5 F5 A5 C6 E6", { step: T, vel: 0.6, cres: [0.7, 1.15] });
    // the lid is open: F minor
    drum.beat(24, 8, ["X.oX.xX.ox.x", "X.oX.xX.oxxo"]); small.beat(24, 8, ["..x..x..x.xx", "..x..xx.x..x"]); odaiko.beat(24, 8, ["X....x..X...", "X....x.....x"]); kane.beat(24, 8, CLAP);
    figure(bass, ROOT, 24, HM, ["a - a b a - a b", "a - a b a - c b"], { vel: 0.8 }); figure(marimba, WAVE, 24, HM, YEARS, { vel: 0.62 }); hold(sho, SHO, 24, HM, { vel: 0.62 }); hold(pad, PAD, 24, HM, { vel: 0.62 });
    const high = p % 2 ? ocarina : kokyu; line.sing(24, dark(A), { vel: 0.84 }); sanshin.sing(24, dark(P), { vel: 0.8 }); second.sing(24, dark(L), { vel: 0.64 }); high.sing(24, dark(K), { vel: 0.66 }); figure(harp, WAVE, 24, HM, "a . d . e . f . e . d .", { vel: 0.6 }); whistle.sing([27, 31], WHISTLE, { vel: 0.55 });
    // smoke rises from the box, higher each bar; with A natural the light comes back
    const SMOKE = ". Ab4 C5 - F5! - C5 - | . Bb4 Eb5 - F5! - Eb5 - | . C5 E5 - C6! - Bb5 - | C6! - - Bb5 A5 F5 E5 C5", turn = "Db Eb C C/C/F/C";
    line.sing(32, SMOKE, { vel: 0.84, cres: [0.9, 1.1] }); (p % 2 ? kokyu : ocarina).sing(32, SMOKE, { vel: 0.6 }); second.sing(32, "F4 - - - Ab4 - - - | Bb4 - - - - - - - | C5 - - - E5 - - - | E5 - - - C5 - . .", { vel: 0.66 }); figure(marimba, WAVE, 32, turn, YEARS, { vel: 0.62 }); figure(bass, ROOT, 32, turn, ["a - a b a - a b"], { vel: 0.8 }); hold(pad, PAD, 32, turn, { vel: 0.64 }); hold(sho, SHO, 32, turn, { vel: 0.62 });
    sanshin.sing(32, "Ab4! Db4, F4 Ab4 Db5! Ab4, F4 Ab4 | Bb4! Eb4, F4 Bb4 Eb5! Bb4, F4 Bb4 | C5! C4, E4 C5 E5! C5, Bb4 C5 | E5! C5, Bb4 C4 A4! F4, E4 C4", { vel: 0.72 });
    drum.beat(32, 3, ["X.oX.xX.ox.x"]); drum.hits(35, "X.xX.xXxxXxX", { step: T }); small.beat(32, 4, ["..x..x..x.xx", "..x..x..x.xx", "..x..xx.xxxx", ".x..x..x.xxx"]); odaiko.beat(32, 4, ["X.....x.....", "X.....x.....", "X..x..X..x..", "X..X..X..X.."]); kane.beat(32, 4, CLAP);
  };

  /* ---------------- N1: three hundred years ---------------- */
  const years = (S, p) => {
    S.tempo(140); S.bars(40); S.volume(0.71);
    const { marimba, sanshin, sanshin2, kalimba, vibes, harp, glass, sho, kokyu, ocarina, whistle, line, low, second, pad, bass, odaiko, drum, small, kane, suzu } = players(S, {
      marimba: ["marimba", 0.57, -0.32, 0.22], sanshin: ["shamisen", 0.98, 0.05, 0.22], sanshin2: ["shamisen", 0.6, -0.4, 0.25], kalimba: ["kalimba", 0.88, 0.45, 0.3], vibes: ["vibes", 0.52, 0.38, 0.32], harp: ["harp", 0.64, -0.42, 0.32], glass: ["glass", 0.53, -0.45, 0.5, { attack: 0.6, release: 1.2 }], sho: ["sho", 0.45, 0.3, 0.4, { attack: 0.3, release: 0.8 }],
      kokyu: ["kokyu", 2.3, 0.18, 0.38, { attack: 0.04, tone: 1500 }], ocarina: ["ocarina", 0.88, 0.3, 0.35], whistle: ["shinobue", 1.3, 0.55, 0.4], line: ["strings", 1.1, 0.1, 0.3, { attack: 0.03 }], low: ["strings", 0.75, -0.1, 0.3, { attack: 0.04 }], second: ["strings", 0.78, -0.28, 0.32, { attack: 0.04 }], pad: ["strings", 0.38, -0.15, 0.32, { attack: 0.1, release: 0.4 }],
      bass: ["bass", 1, 0, 0.12], odaiko: ["odaiko", 0.69, 0, 0.28], drum: ["framedrum", 0.54, -0.12, 0.22], small: ["framedrum", 0.76, 0.36, 0.22, HIGH], kane: ["kane", 0.51, 0.5, 0.25], suzu: ["suzu", 0.45, 0.5, 0.32] });
    const end = "F/F/F/Am Dm/Am Bb/C F/F/F/C", last = `${HA} ${HA1} ${end}`;
    // drums: a ring of dancers, the claps on the short
    const WILD = ["X.oX.xXoox.x", "X.oX.xX.oxxo", "X.oX.xXoox.x", "X.xXoxX.xXxx"], RING = ["..x..x..x.xx", "..x..xx.x..x", "..x..x..x.xx", ".x..x..x.xxx"], DEEP = ["X....x..X...", "X....x.....x"];
    [[0, 8, 0.86], [24, 8, 0.93], [32, 8, 1]].forEach(([b, n, vel]) => { drum.beat(b, n, b ? WILD : HOP, { vel }); small.beat(b, n, b ? RING : TIP, { vel }); odaiko.beat(b, n, DEEP, { vel }); kane.beat(b, n, b ? ["o.xo.xo.xo.x"] : CLAP, { vel }); });
    drum.beat(8, 8, ["X....xX..o.o", "X..x.xX.ox.x"]); small.beat(8, 8, [".....x..x..o", "..x..xxxx.xx"]); odaiko.beat(8, 8, ["X.....x.....", "X....x..X..."]); kane.beat(8, 8, ["..x..x..x..x"]);
    odaiko.hits([16, 18, 20], "X...........", { step: T, vel: 0.85 }); drum.beat(17, 4, ["......o....o", "x...........", "......o....o", "x....o......"], { vel: 0.9 }); drum.beat(21, 3, ["x.....x..o..", "x..x.ox.ox.x", "X.xX.xXxXXxX"]); small.beat(22, 2, ["..o..o..x.oo", ".x..x.xxxxxx"]); odaiko.beat(22, 2, ["X.....x.....", "X..x..X..X.."]);
    suzu.note([0, 8, 16, 24, 32], 0, "hit", 3, { vel: 0.8 }); suzu.note([7, 23, 31], 1, "shake", 3, { vel: 0.75 });
    const STEP = ["a - a b a - a b", "a - a b a - c b"], TURN = ["a c d e d c d e f e d e", "a d e f e d c d e f e d"];
    figure(bass, ROOT, 0, `${HA} ${HB}`, STEP, { vel: 0.82 }); figure(bass, ROOT, 16, HA1, "a - - - - - - -", { vel: 0.66 }); figure(bass, ROOT, 20, HA2, "a - - - a - - b", { vel: 0.7, grow: [0.9, 1.15] }); figure(bass, ROOT, 24, last, STEP, { vel: 0.86 });
    figure(marimba, WAVE, 0, HA, TURN, { vel: 0.62 }); figure(marimba, WAVE, 8, HB, ["a c d c b c d c", "a c d e d c d e"], { vel: 0.68 }); figure(marimba, WAVE, 24, last, TURN, { vel: 0.68 });
    // the dance
    const first = [line, ocarina, line, line][p]; sanshin.sing(0, P, { vel: 0.86 }); first.sing(0, A1, { vel: 0.78 }); line.sing(4, A2, { vel: 0.84 }); low.sing(4, oct(A2, -1), { vel: 0.7 }); second.sing(0, L, { vel: 0.66 }); (p === 2 ? ocarina : kokyu).sing(0, K, { vel: 0.66 }); hold(sho, SHO, 0, HA, { vel: 0.62 }); hold(pad, PAD, 0, HA, { vel: 0.6 }); whistle.sing(3, WHISTLE, { vel: 0.6 }); whistle.sing(7, WHISTLE2, { vel: 0.55 }); figure(vibes, WAVE, 0, HA, ". e . f . e . d", { vel: 0.55 });
    // the chorus
    const lead = [line, kokyu, ocarina, line][p]; lead.sing(8, B, { vel: 0.84 }); if (lead === line) low.sing(12, oct(cut(B, 4, 8), -1), { vel: 0.7 }); else line.sing(12, cut(B, 4, 8), { vel: 0.8 }); second.sing(8, V, { vel: 0.7 }); hold(pad, PAD, 8, HB, { vel: 0.6 });
    [0, 1, 2].forEach((i) => { const b = [9, 11, 15][i]; [sanshin, sanshin2].forEach((who) => who.sing(b, i === 1 ? CALL[1] : oct(CALL[i], -1), { vel: 0.84 })); (lead === ocarina ? kokyu : ocarina).sing(b, CALL[i], { vel: 0.7 }); });
    sanshin2.sing([8, 12], "A4! E4, A4 E4 C5! E4, A4 C5", { vel: 0.7 }); sanshin2.sing(10, "C5! C4, E4 C4 E5! C4, E4 C4", { vel: 0.7 }); figure(harp, WAVE, 8, HB, "a . d . e . f . g . e .", { vel: 0.62 }); whistle.sing([11, 15], WHISTLE, { vel: 0.6 }); figure(kalimba, WAVE, 8, HB, ". e . f . g . e", { vel: 0.6 });
    // still water: only the farewell
    const alone = [kokyu, ocarina, kokyu, ocarina][p]; alone.broad(16, S1, { vel: alone === kokyu ? 0.95 : 0.8 }); hold(glass, GLASS, 16, HA, { vel: 0.62 }); hold(sho, SHO, 16, HA, { vel: 0.55, grow: [0.8, 1.15] }); figure(harp, WAVE, 16, HA, ["a . c . d . e . f . e .", "a . d . e . f . g . e ."], { vel: 0.55, grow: [0.85, 1.15] }); second.broad(20, cut(U1, 2, 4).replace("F4 A4", "E4 A4"), { vel: 0.62 }); if (p > 1) vibes.broad(16, S1, { vel: 0.5 });
    kalimba.sing([17, 19], ". . . . . C5 E5 C6", { vel: 0.55 }); kalimba.sing(21, ". . . . . A4 C5 E5", { vel: 0.55 }); harp.play(23, "F3 A3 C4 E4 F4 A4 C5 E5 F5 A5 C6 E6", { step: T, vel: 0.66, cres: [0.7, 1.15] });
    // the dance twice round, and above it, in broad notes, the old song
    const top = p % 2 ? ocarina : kokyu;
    line.broad(24, `${S1} | ${S2}`, { vel: 0.95 }); top.broad(24, `${S1} | ${S2}`, { vel: 0.8 }); low.broad(24, oct(`${S1} | ${S2}`, -1), { vel: 0.8 }); second.broad(32, U2, { vel: 0.74 }); if (p > 1) whistle.broad(32, cut(S2, 0, 3), { vel: 0.6 });
    sanshin.sing(24, `${P} | ${P}`, { vel: 0.86 }); sanshin2.sing(24, oct(A, -1), { vel: 0.7 }); sanshin2.sing(32, oct(A, -1), { vel: 0.75 }); hold(sho, SHO, 24, last, { vel: 0.66 }); hold(pad, PAD, 24, last, { vel: 0.64 }); figure(harp, WAVE, 24, last, "a . d . e . f . g . e .", { vel: 0.64 });
    whistle.sing([27, 35], WHISTLE, { vel: 0.6 }); whistle.sing(31, WHISTLE2, { vel: 0.55 });
  };

  defineSong("otohime", { title: "乙姫 · Three Hundred Years", space: { size: 3.2, bright: 0.45 }, write(S, level, pass) { [sinking, turtle, feast, box, years][level](S, pass); } });
}
