/* 須佐之男, Susanoo, the storm god driven out of heaven: a rowing song in C# minor, five beats to the bar.
   The five are the swell of the sea, a heavy wave and a short one (3+2). Nobody counts them: the heavy wave is a half note and a
   step, the short one a dotted note that tips over into the next bar. The oars go with it: pull on one, pull on four.
   The song of the exile (A) climbs by wave to a crest, B4 first, E5 the second time, and comes down through a bright A#,
   the note that is not in the minor scale: a glint of hope before each landing.
     Harmony:  C#m | E | A-B | G#m  ‖  C#m | A | F#-B | C#m
   The song of home (B) is simple: three steps down, one long look back up (a fifth, a fifth, a sixth). It is in E major, and its
   last note is E, but the bass has gone to C# or A by then: he does not get there.
     Harmony:  E | F#m-A | E-C#m | B  ‖  C#m-G#m | F# | E-B | C#m (or A-B, back to the oars)
   The storm: C#m | C#m with A# | A | G#m-B, a voice inside that turns G# A# A G#. The climb: A | B | C#m | E-B, the first bar of A, higher each time.
     N5  exile on the empty shore: cello waves, a bell far off, a horn over the water, a clarinet thinks of home
     N4  the rowers: trumpet leads, the crew answers on the last two beats; timpani, frame drum and shamisen pull
     N3  open sea: sails up, the song of home wide in the strings, then the first climb
     N2  the storm: low strings run, the calls go from horn to trumpet; in its eye the clarinet alone
     N1  the storm breaker: everything, and at the end both songs at once, the exile's in the brass, home above it in the strings */
defineSong("susanoo", {
  title: "須佐 · The Exile's Sea",
  space: { size: 2.9, bright: 0.45 },
  write(S, level, pass) {
    const odd = pass % 2 === 1;

    /* ---- The melodies; one step is an eighth, ten to a bar ---- */
    const A1 = "C#4:4 E4:2 F#4:3 G#4:1 | B4!:6 G#4:4 | A4:4 C#5:2 B4:3 A4:1 | G#4:8 .:2";
    const A2 = "C#4:4 E4:2 F#4:3 G#4:1 | E5!:6 C#5:3 B4:1 | C#5:4 A#4:2 F#4:3 D#4:1 | C#4:8 .:2";
    const A2UP = "C#4:4 E4:2 F#4:3 G#4:1 | E5!:6 C#5:3 B4:1 | C#5:4 A#4:2 B4:3 D#5:1 | C#5!:8 .:2";              // … landing on top
    const B1 = "G#4:2 F#4:2 E4:2 B4:4 | A4:2 G#4:2 F#4:2 C#5:4 | B4:3 A4:1 G#4:2 E5:4 | D#5:4 C#5:2 B4:4";
    const B2 = "G#4:2 F#4:2 E4:2 B4:4 | A#4:2 G#4:2 F#4:2 C#5:4 | B4:3 A4:1 G#4:2 F#4:4 | E4:8 .:2";
    const CLIMB = "A4:4 C#5:2 E5:3 F#5:1 | B4:4 D#5:2 F#5:3 G#5:1 | C#5:4 E5:2 G#5:3 A#5:1 | B5!:6 F#5:4";
    // the song of home, bent so that it fits over the exile's
    const Q1 = "G#5:2 F#5:2 E5:2 B5:4 | B5:3 A5:1 G#5:2 C#6:4 | A5:2 G#5:2 F#5:2 B5:4 | G#5:4 F#5:2 D#5:4";
    const Q2 = "G#5:2 F#5:2 E5:2 B5:4 | A5:2 G#5:2 F#5:2 C#6:4 | A#5:2 G#5:2 F#5:2 B5:4 | G#5:2 F#5:2 E5:4 .:2";
    // second voices: H below the exile's song; K above it, moving while it rests; V below the song of home
    const H1 = "G#3:6 C#4:4 | G#4:6 E4:4 | E4:4 A4:2 F#4:4 | D#4:6 B3:2 D#4:2", H2 = "G#3:6 C#4:4 | A4:6 E4:4 | F#4:6 B3:4 | G#3:8 .:2", H2UP = "G#3:6 C#4:4 | A4:6 E4:4 | F#4:6 F#4:4 | G#4:8 .:2";
    const K1 = "E5:6 C#5:4 | .:2 E5:2 F#5:2 G#5:4 | A5:6 F#5:4 | .:2 D#5:2 F#5:2 G#5:4", K2 = "G#5:6 E5:4 | A5:6 B5:2 C#6:2 | A#5:6 B5:4 | .:2 G#5:2 B5:2 C#6:2 .:2";
    const V1 = "E3:6 G#3:2 B3:2 | C#4:6 A3:2 C#4:2 | B3:6 C#4:2 E4:2 | F#4:6 D#4:2 B3:2", V2 = "C#4:6 B3:2 D#4:2 | C#4:6 A#3:2 C#4:2 | B3:6 F#3:2 A3:2", HOME = " | G#3:8 .:2", AWAY = " | A3:6 B3:4";
    // the calls in the storm: one asks, the other goes higher
    const ASK = "C#4:4 E4:2 F#4:3 G#4:1 | A#4!:6 .:4", ANSWER = "E4:4 A4:2 B4:3 C#5:1 | D#5!:6 B4:4";
    const oct = (text, n) => text.replace(/([A-G]#?)(\d)/g, (_, k, o) => k + (Number(o) + n));

    /* ---- The harmony: a chord for the heavy wave, a chord for the short one ---- */
    //    contrabass | timpani | short low strings: root fifth octave neighbour | waves a-e | shamisen a-e | short strings a-c | held strings
    const CHORDS = {
      C: ["C#2", "C#3 G#2", "C#2 G#2 C#3 D#3", "C#2 G#2 C#3 E3 G#3", "C#3 G#3 C#4 E4 G#4", "G#4 C#5 E5", "G#3+C#4+E4"],
      S: ["C#2", "C#3 G#2", "C#2 G#2 C#3 A#2", "C#2 A#2 C#3 E3 A#3", "C#3 A#3 C#4 E4 A#4", "A#4 C#5 E5", "A#3+C#4+E4"],
      E: ["E2", "E3 B2", "E2 B2 E3 F#3", "E2 B2 E3 G#3 B3", "E3 B3 E4 G#4 B4", "G#4 B4 E5", "G#3+B3+E4"],
      e: ["G#1", "E3 B2", "G#2 B2 E3 F#3", "G#2 B2 E3 G#3 B3", "G#3 B3 E4 G#4 B4", "G#4 B4 E5", "G#3+B3+E4"],                // E over its third
      A: ["A1", "A2 E3", "A2 E3 A3 B3", "A2 E3 A3 C#4 E4", "A3 C#4 E4 A4 C#5", "A4 C#5 E5", "A3+C#4+E4"],
      B: ["B1", "B2 F#2", "B1 F#2 B2 C#3", "B1 F#2 B2 D#3 F#3", "B3 D#4 F#4 B4 D#5", "F#4 B4 D#5", "F#3+B3+D#4"],
      b: ["B1", "B2 F#2", "B1 F#2 B2 C#3", "B1 F#2 B2 C#3 F#3", "B3 C#4 F#4 B4 C#5", "F#4 B4 C#5", "F#3+B3+C#4"],               // no third: the song of home holds its E over it
      G: ["G#1", "G#2 D#3", "G#2 D#3 G#3 F#3", "G#2 D#3 G#3 B3 D#4", "G#3 D#4 G#4 B4 D#5", "G#4 B4 D#5", "G#3+B3+D#4"],
      m: ["F#1", "F#2 C#3", "F#2 C#3 F#3 E3", "F#2 C#3 F#3 A3 C#4", "F#3 C#4 F#4 A4 C#5", "A4 C#5 F#5", "A3+C#4+F#4"],          // F# minor
      F: ["F#1", "F#2 C#3", "F#2 C#3 F#3 E3", "F#2 C#3 F#3 A#3 C#4", "F#3 C#4 F#4 A#4 C#5", "A#4 C#5 F#5", "A#3+C#4+F#4"],       // … and its major
    };
    const bars = (text) => text.split(" ");
    const hA = bars("CC EE AB GG CC AA FB CC"), hTurn = [...hA.slice(0, 7), "CB"], hB = bars("EE mA eC BB CG FF eB CC"), hAway = [...hB.slice(0, 7), "Ab"];
    const hStorm = bars("CC SS AA GB"), hClimb = bars("AA BB CC EB");
    /* A figure of one bar; the letters a-e stand for the notes of the chord (last two beats: of the second chord). Several take turns. */
    const figure = (part, column) => (from, chords, shapes, o = {}) => chords.forEach((pair, i) => {
      const words = [].concat(shapes)[i % [].concat(shapes).length].replace(/\|/g, "").trim().split(/\s+/), n = words.length;
      part.play(from + i, words.map((w, k) => w.replace(/[a-e]/g, (x) => CHORDS[pair[k < n * 0.6 ? 0 : 1]][column].split(" ")["abcde".indexOf(x)])).join(" "), { step: 5 / n, vel: 0.65, ...o });
    });
    const held = (part, column) => (from, chords, o = {}) => chords.forEach(([x, y], i) => part.play(from + i, x === y ? `${CHORDS[x][column]}:10` : `${CHORDS[x][column]}:6 ${CHORDS[y][column]}:4`, { vel: 0.6, ...o }));
    const sing = (part, from, text, o = {}) => part.play(from, text, { vel: 0.7, ...o });
    const drum = (part, from, count, patterns, o = {}) => { for (let i = 0; i < count; i++) { const p = patterns[i % patterns.length]; part.hits(from + i, p, { step: 5 / p.replace(/\s/g, "").length, ...o }); } };

    /* ---- The players; a part is only opened with its first note, so that a level loads no instrument it does not play ---- */
    const make = (inst, vol, pan, echo, more) => { let p; const act = (how) => (...x) => (p = p || S.part(inst, { vol, pan, echo, ...more }))[how](...x); return { play: act("play"), hits: act("hits"), note: act("note") }; };
    const trumpet = make("trumpet", [0.6, 0.86, 0.9, 0.92, 0.98][level], 0.18, [0.7, 0.4, 0.4, 0.4, 0.38][level]), horn = make("horn", [0.95, 0.95, 1, 1.1, 1.12][level], -0.2, [0.55, 0.42, 0.42, 0.4, 0.4][level]);
    const clarinet = make("clarinet", [0.95, 1.1, 1.05, 1.2, 1.15][level], 0.3, 0.45), bassoon = make("bassoon", [0.6, 0.62, 0.62, 0.7, 0.7][level], 0.25, 0.3, { attack: 0.03 });
    const cello = make("cello", [0.7, 0.72, 0.75, 0.8, 0.85][level], -0.25, 0.35, { attack: 0.05 }), wave = figure(cello, 3), reed = figure(bassoon, 4);
    const strings = make("strings", [0.5, 0.6, 1.05, 1.08, 1.12][level], -0.12, 0.42), second = make("strings", 0.56, 0.3, 0.42);
    const pads = make("strings", [0.28, 0.28, 0.32, 0.33, 0.34][level], 0.05, 0.5, { attack: 0.3, release: 0.7 }), pad = held(pads, 6);
    const shamisen = make("shamisen", [0.55, 0.56, 0.54, 0.58, 0.6][level], 0.4, 0.25), pluck = figure(shamisen, 4);
    const low = make("cellospic", [0, 0, 0.55, 0.62, 0.66][level], -0.1, 0.18), run = figure(low, 2), short = make("stringspic", [0, 0, 0.45, 0.52, 0.55][level], -0.4, 0.28), chop = figure(short, 5);
    const bass = make("bass", [0, 0.8, 0.85, 0.9, 0.95][level], 0, 0.15), ground = held(bass, 0);
    const timpani = make("timpani", [0, 0.6, 0.65, 0.72, 0.78][level], -0.05, 0.3), oars = figure(timpani, 1);
    const frame = make("framedrum", [0.75, 0.75, 0.75, 0.8, 0.85][level], 0.2, 0.3), taiko = make("taiko", [0, 0, 0.75, 0.88, 0.95][level], -0.3, 0.28), taikoHigh = make("taiko", 0.75, 0.42, 0.28, { tune: 5 });
    const suzu = make("suzu", [0, 0, 0.3, 0.36, 0.45][level], 0.5, 0.35), cymbal = make("cymbal", [0, 0.25, 0.4, 0.5, 0.6][level], 0.1, 0.35);
    const tubular = make("tubular", [0.42, 0.34, 0.36, 0.4, 0.45][level], -0.5, 0.65), toll = (b, name, vel = 0.6, beat = 0) => tubular.note(b, beat, name, 5, { vel });
    const swell = (bar, bpm, vel) => cymbal.note(0, bar * 5 - 2 * bpm / 60, "swell", 5, { vel });        // rises for two seconds into this bar
    const spray = (b, vel = 0.6) => suzu.note(b, 3, "shake", 2, { vel });                                  // where the short wave breaks

    if (level === 0) {
      S.tempo(84); S.meter(5); S.bars(20); S.volume(1.2);
      // the sea: up the beach with the heavy wave, back with the short one
      const SWELL = ["a b, c d e d c, b, . .", "a b, c d e d c b, a, ."], CALM = ["a, - c, - d - e, - c, -", "a, - b, - d - c, - b, -"];
      const home = odd ? cello : clarinet, shift = odd ? -1 : 0;
      wave(0, bars("CC CC"), SWELL, { vel: 0.55 }); wave(2, hA, SWELL, { vel: 0.6 }); wave(18, bars("AA BB"), SWELL, { vel: 0.55 });
      if (!odd) wave(10, hB, CALM, { vel: 0.55 }); else reed(10, hB, ["a, - b, - c, - b, - a, -"], { vel: 0.5 });
      // the horn over the water; in later rounds others know the song too
      sing(pass === 1 ? trumpet : pass === 2 ? clarinet : horn, 2, A1, { vel: 0.62 }); sing(horn, 6, A2, { vel: 0.68 });
      sing(bassoon, 2, "C#3:10 | E3:10 | A3:6 B3:4 | G#3:6 B3:2 G#3:2", { vel: 0.45 }); sing(bassoon, 6, "C#3:10 | A3:10 | F#3:6 B3:4 | C#4:4 G#3:2 E3:4", { vel: 0.48 });
      if (pass === 3) sing(clarinet, 6, "G#5:6 E5:4 | A5:10 | A#5:6 B5:4 | .:2 G#5:2 E5:4 .:2", { vel: 0.4 });
      // the song of home
      sing(home, 10, oct(B1, shift), { vel: 0.62 }); sing(home, 14, oct(B2, shift), { vel: 0.66 });
      if (pass > 1) sing(horn, 14, "E4:6 D#4:4 | C#4:10 | B3:6 D#4:4 | C#4:8 .:2", { vel: 0.42 });
      pad(14, hB.slice(4), { vel: 0.5 }); pad(18, bars("AA BB"), { vel: 0.5 });
      // someone calls, very far away
      sing(trumpet, 18, ANSWER.replace("!", ""), { vel: 0.5 });
      shamisen.play(5, ".:6 B4 G#4 F#4 D#4", { vel: 0.5 }); shamisen.play(9, ".:6 G#4 F#4 E4 C#4", { vel: 0.5 }); pluck(10, hB, ["a . . . . . . c d .", "a . . . . . c . . ."], { vel: 0.55 }); if (pass !== 1) shamisen.play(0, "C#3+G#3:6 .:4 | .:4 E4:1 F#4:1 G#4:4", { vel: 0.5 });
      drum(frame, 0, 10, ["x.....o.o.", "x.....o..."], { vel: 0.8 }); drum(frame, 18, 2, ["x.....o.o.", "x...o.o.oo"], { vel: 0.8 });
      toll([0, 9], "C#5", 0.55); toll([5, 13], "G#4", 0.5); toll(17, "E4", 0.5);
    }

    if (level === 1) {
      S.tempo(98); S.meter(5); S.bars(22); S.volume(0.8);
      const PULL = ["a . c d c . | a c d .", "a . c d e d | c . b c"], ROLL = ["a, b c d e d | c b a, .", "a, b c d e c | d c b, ."], STROKE = ["a . . . . b | a . b .", "a . . . . b | a . a b"];
      // the oars, the riff
      pluck(0, bars("CC CC"), PULL, { vel: 0.68 }); wave(0, bars("CC CC"), ROLL, { vel: 0.6 }); oars(0, [...bars("CC CC"), ...hA], STROKE, { vel: 0.6 });
      // A: the trumpet leads, the crew answers
      pluck(2, hA, PULL, { vel: 0.62 }); wave(2, hA, ROLL, { vel: 0.6 }); ground(2, hA, { vel: 0.55 });
      sing(pass === 1 ? horn : trumpet, 2, A1, { vel: 0.7 }); sing(pass === 2 ? horn : trumpet, 6, A2, { vel: 0.74 });
      const HEAVE = [[3, "E3+B3:2 E4+G#3:2"], [5, "G#3+D#4:2 G#3+B3:2"], [7, "A3+E4:2 A3+C#4:2"], [9, "G#3+C#4:2 G#3+C#4:2"]];
      for (const [b, text] of HEAVE) for (const p of [horn, bassoon]) if (p === bassoon || !(pass === 1 && b < 6) && !(pass === 2 && b > 5)) p.play(b, ".:6 " + text, { vel: 0.6, len: 0.7 });
      if (pass === 3) sing(clarinet, 2, K1, { vel: 0.45 });
      pad(6, hA.slice(4), { vel: 0.5 });
      // B: oars up, the boat glides
      const singer = [clarinet, cello, clarinet, horn][pass], shift = pass === 1 ? -1 : 0;
      sing(singer, 10, oct(B1, shift), { vel: 0.68 }); sing(singer, 14, oct(B2, shift), { vel: 0.72 });
      if (pass === 1) reed(10, hAway, ["a, - b - c - | b - a, -"], { vel: 0.5 }); else sing(cello, 10, V1 + " | " + V2 + AWAY, { vel: 0.6 });
      pluck(10, hAway, ["a . b . d . | c . e .", "a . c . e . | d . b ."], { vel: 0.58 }); pad(10, hAway, { vel: 0.55 }); ground(10, hAway, { vel: 0.5 });
      if (pass > 1) sing(pass === 3 ? clarinet : horn, 14, "E4:6 D#4:4 | C#4:10 | B3:6 D#4:4 | C#4:6 B3:4", { vel: 0.42 });
      oars(14, hAway.slice(4), ["a . . . . . | b . . .", "a . . . . . | a . b ."], { vel: 0.5 });
      // A: all sing
      pluck(18, hTurn.slice(4), PULL, { vel: 0.68 }); wave(18, hTurn.slice(4), ROLL, { vel: 0.62 }); oars(18, hTurn.slice(4), STROKE, { vel: 0.68 }); ground(18, hTurn.slice(4), { vel: 0.6 }); pad(18, hTurn.slice(4), { vel: 0.6 });
      sing(trumpet, 18, odd ? A2 : A2UP, { vel: 0.76 }); sing(horn, 18, odd ? oct(A2, -1) : H2UP, { vel: 0.66 }); sing(bassoon, 18, "C#3:6 G#3:4 | A3:6 E3:4 | F#3:6 B3:4 | C#3:6 .:4", { vel: 0.6 });
      drum(frame, 0, 10, ["X...xoX.x.", "X...xoX.xo"], { vel: 0.9 }); drum(frame, 10, 4, ["o.....o.o.", "o...o.o..."]); drum(frame, 14, 4, ["x...o.x.o.", "x...oox.oo"]); drum(frame, 18, 4, ["X...xoX.x.", "X.o.xoX.xo"]);
      toll([0, 10], "C#5", 0.5); toll(14, "G#4", 0.5); toll([9, 21], "E4", 0.45); cymbal.note([2, 10], 0, "soft", 5, { vel: 0.5 }); swell(18, 98, 0.45);
    }

    if (level === 2) {
      S.tempo(114); S.meter(5); S.bars(26); S.volume(0.72);
      const ROW = ["a . a b c . | a . b c", "a . a b c b | a . c b"], ROLL = ["a, b c d e d | c d c b", "a, b c d e c | d e d b"], STROKE = ["a . . . a b | a . b .", "a . . . a b | a . a b"];
      const PULL = ["a . c c d . c . e . . . | a . c . d . . .", "a . c c d . e . d . . . | c . d c b . . ."];
      const all = [...bars("CC CC"), ...hA, ...hAway, ...hClimb, ...hTurn.slice(4)];
      ground(0, all, { vel: 0.6 }); run(0, all.slice(0, 10), ROW, { vel: 0.68 }); run(10, hAway, ["a . . b c . | a . b .", "a . . b c b | a . b c"], { vel: 0.62 }); run(18, hClimb, ["a . a a b . a . c . b . | a . a b c . b ."], { vel: 0.68, cres: [0.9, 1.1] }); run(22, all.slice(22), ROW, { vel: 0.75 });
      pluck(0, all.slice(0, 10), PULL, { vel: 0.62 }); pluck(18, all.slice(18), PULL, { vel: 0.66 });
      reed(0, bars("CC CC"), ROLL, { vel: 0.6 }); wave(2, hA, ROLL, { vel: 0.62 });
      sing(horn, 0, odd ? ".:10 | G#3:4 B3:2 C#4:4" : ".:10 | C#4:4 B3:2 G#3:4", { vel: 0.55 });
      // A: trumpet and horn, the strings on the waves above them
      sing(pass === 2 ? strings : trumpet, 2, A1, { vel: 0.74 }); sing(horn, 2, pass === 1 ? oct(A1, -1) : H1, { vel: 0.62 });
      sing(trumpet, 6, A2, { vel: 0.78 }); sing(horn, 6, oct(A2, -1), { vel: 0.7 }); sing(second, 6, K2, { vel: 0.62 }); if (pass !== 2) sing(second, 2, K1, { vel: 0.55 });
      pad(2, hA, { vel: 0.55 }); sing(bassoon, 5, ".:6 G#3:2 B3:2", { vel: 0.7 });
      // B: sails up
      const singer = pass === 1 ? clarinet : strings;
      sing(singer, 10, B1, { vel: 0.84 }); sing(strings, 14, B2, { vel: 0.88 }); sing(second, 14, oct(B2, 1).replace("E5:8 .:2", "E5:6 .:4"), { vel: pass > 1 ? 0.75 : 0.62 }); if (pass === 3) sing(clarinet, 10, B1, { vel: 0.6 });
      sing(cello, 10, V1 + " | " + V2 + AWAY, { vel: 0.7 }); pad(14, hAway.slice(4), { vel: 0.6 }); pluck(10, hAway, ["a . c . d . | e . d .", "a . d . e . | c . d ."], { vel: 0.6 });
      reed(10, hAway, [". b c b c b | . b c b"], { vel: 0.55 }); sing(horn, 14, "E4:6 D#4:4 | C#4:10 | B3:6 D#4:4 | C#4:6 B3:4", { vel: 0.5 });
      // the climb, and the song on top of the wave
      sing(strings, 18, CLIMB, { vel: 0.76, cres: [0.85, 1.1] }); sing(horn, 18, odd ? oct(CLIMB, -1) : "C#4:10 | D#4:10 | E4:10 | E4:6 D#4:4", { vel: 0.6, cres: [0.8, 1.2] }); pad(18, hClimb, { vel: 0.62 }); chop(18, hClimb, ["a . b . c . | b . c .", "a . b . c b | c . b c"], { vel: 0.6, cres: [0.8, 1.2] });
      sing(trumpet, 22, A2UP, { vel: 0.84 }); sing(horn, 22, oct(A2UP, -1), { vel: 0.74 }); sing(second, 22, K2, { vel: 0.7 }); wave(22, hTurn.slice(4), ROLL, { vel: 0.68 }); pad(22, hTurn.slice(4), { vel: 0.62 }); chop(22, hTurn.slice(4), [". . a+b . c . | a+b . c ."], { vel: 0.55 });
      oars(0, all.slice(0, 10), STROKE, { vel: 0.66 }); oars(10, hAway, ["a . . . . . | b . . .", "a . . . . b | a . b ."], { vel: 0.55 }); oars(18, all.slice(18), STROKE, { vel: 0.72 });
      const DECK = ["X...x...x.o.X...x.o.", "X...x...x.oxX...x.ox"];
      drum(frame, 0, 10, DECK, { vel: 0.85 }); drum(frame, 10, 8, ["x.....o.x...x...o.o.", "x.....o.x.o.x...o..."], { vel: 0.85 }); drum(frame, 18, 8, DECK, { vel: 0.95 });
      drum(taiko, 2, 8, ["X.....x...o.X...x...", "X.....x...o.X...x.oo"], { vel: 0.85 }); drum(taiko, 18, 3, ["X...o.x...o.X...x.o."], { vel: 0.85 }); taiko.hits(21, "X...x.x.o.x.X.x.xxXX", { cres: [0.75, 1.1] }); drum(taiko, 22, 4, ["X.....x...o.X...x.o.", "X...o.x.x.o.X.o.x.xx"]);
      spray([3, 5, 7, 9, 13, 17, 21, 23, 25]); toll([0, 10, 22], "C#5", 0.6); toll([14], "G#4", 0.55); toll([9], "E4", 0.5); cymbal.note([2, 10, 22], 0, "crash", 5, { vel: 0.5 }); swell(10, 114, 0.5); swell(22, 114, 0.7);
    }

    if (level === 3) {
      S.tempo(130); S.meter(5); S.bars(28); S.volume(0.69);
      const GUST = ["a . a b a . c . b . a b | a . c . b . a b", "a . a b c . b . a a b . | c . b a b . c b"], STROKE = ["a . . . a b | a . b .", "a . . b a b | a . a b"];
      const PULL = ["a . c c d . c . e d c . | a . c . d c b .", "a . c c d . e . d c b . | c . d . e d c ."], CHOP = ["a . b c b . a . b . c . | b . a . b c b .", "a . b c b . c . b . a . | b . c . b a b ."];
      // the storm breaks loose: calls from ship to ship
      run(0, hStorm, GUST, { vel: 0.75, cres: [0.9, 1.05] }); chop(0, hStorm, ["a . . . b . . . c . b . | a . . . b . c ."], { vel: 0.55 }); ground(0, hStorm, { vel: 0.62 }); pad(0, hStorm, { vel: 0.6 });
      sing(odd ? trumpet : horn, 0, ASK, { vel: 0.76 }); sing(odd ? horn : trumpet, 2, ANSWER, { vel: 0.8 }); sing(bassoon, 0, "G#3:10 | A#3:10 | A3:10 | G#3:6 F#3:4", { vel: 0.7 }); pluck(0, hStorm, PULL, { vel: 0.68 });
      // A
      run(4, hA, GUST, { vel: 0.72 }); chop(4, hA, CHOP, { vel: 0.55 }); ground(4, hA, { vel: 0.62 }); pluck(4, hA, PULL, { vel: 0.64 }); pad(4, hA, { vel: 0.55 });
      sing(trumpet, 4, A1, { vel: 0.8 }); sing(trumpet, 8, A2, { vel: 0.84 }); sing(horn, 4, pass === 2 ? H1 : oct(A1, -1), { vel: 0.76 }); sing(horn, 8, pass === 1 ? H2 : oct(A2, -1), { vel: 0.8 });
      sing(second, 4, K1, { vel: 0.75 }); sing(second, 8, K2, { vel: 0.8 }); sing(cello, 4, "C#3:6 G#3:4 | E3:6 B3:4 | A3:6 B3:4 | G#3:6 D#3:4 | C#3:6 G#3:4 | A3:6 E3:4 | F#3:6 B3:4 | C#3:10", { vel: 0.6 });
      // the eye: nothing but the sea and one voice, then the wind comes back
      const singer = [clarinet, cello, shamisen, horn][pass], shift = pass === 1 ? -1 : 0;
      sing(singer, 12, oct(B1, shift), { vel: pass === 2 ? 0.95 : 0.72 }); sing(pass === 2 ? clarinet : singer, 16, oct(B2, shift), { vel: 0.84, cres: [0.92, 1.12] });
      if (pass === 1) reed(12, hB, ["a, - b - c - | b - a, -"], { vel: 0.55 }); else wave(12, hB, ["a, b, c d e d | c, b, . ."], { vel: 0.6 });
      if (pass !== 2) pluck(12, hB.slice(0, 4), ["a . . . . . | . c d ."], { vel: 0.6 }); pad(12, hB, { vel: 0.5 }); ground(16, hB.slice(4), { vel: 0.5 });
      run(16, hB.slice(4), ["a . . . . . . . b . . . | a . . . b . . .", "a . . . a . . . b . a . | a . a . b . a .", "a . a . b . a . c . b . | a . a . b . c .", "a . a b a . c . b . a b | a . c . b . a b"], { vel: 0.62 });
      // the climb
      run(20, hClimb, GUST, { vel: 0.75, cres: [0.9, 1.1] }); chop(20, hClimb, CHOP, { vel: 0.6, cres: [0.8, 1.2] }); ground(20, hClimb, { vel: 0.65 }); pad(20, hClimb, { vel: 0.62 }); pluck(20, hClimb, PULL, { vel: 0.68 });
      sing(strings, 20, CLIMB, { vel: 0.78, cres: [0.85, 1.1] }); sing(horn, 20, oct(CLIMB, -1), { vel: 0.8, cres: [0.85, 1.15] }); sing(bassoon, 20, "C#4:10 | D#4:10 | E4:10 | E4:6 D#4:4", { vel: 0.65, cres: [0.8, 1.2] });
      // A, second half only, at the top of its voice
      run(24, hTurn.slice(4), GUST, { vel: 0.8 }); chop(24, hTurn.slice(4), CHOP, { vel: 0.6 }); ground(24, hTurn.slice(4), { vel: 0.65 }); pluck(24, hTurn.slice(4), PULL, { vel: 0.68 }); pad(24, hTurn.slice(4), { vel: 0.6 });
      sing(trumpet, 24, A2UP, { vel: 0.88 }); sing(strings, 24, A2UP, { vel: 0.7 }); sing(horn, 24, oct(A2UP, -1), { vel: 0.84 }); sing(second, 24, K2, { vel: 0.8 });
      oars(0, [...hStorm, ...hA], STROKE, { vel: 0.72 }); oars(16, hB.slice(4), ["a . . . . . | . . . .", "a . . . . . | b . . .", "a . . . . b | a . b .", "a . . b a b | a . a b"], { vel: 0.6 }); oars(20, [...hClimb, ...hTurn.slice(4)], STROKE, { vel: 0.76 });
      const DECK = ["X..ox.o.x.oo X..ox.o.", "X..ox.o.x.oo X.o.x.xo"], SEA = ["X.....x...o.X...x.o.", "X...o.x...o.X.......", "X.....x...o.X...x.o.", "X...o.x...x.X......."], FOAM = ["....................", "..............x.xxx.", "....................", "..............xxX.xx"];
      drum(frame, 0, 12, DECK, { vel: 0.9 }); drum(frame, 12, 4, ["o.....o...", "o........."]); drum(frame, 16, 4, ["x.....o...", "x...o.o.o.", "x.o.xoo.oo", "X..ox.o.x.ooX.ooxoxx"]); drum(frame, 20, 8, DECK, { vel: 0.95 });
      for (const [b, n] of [[0, 12], [24, 4]]) { drum(taiko, b, n, SEA, { vel: 0.95 }); drum(taikoHigh, b, n, FOAM); }
      drum(taiko, 20, 3, ["X.o.x.o.x.o.X.o.x.oo"], { vel: 0.9 }); taiko.hits(23, "X.o.x.x.X.xxX.xxXxXX", { cres: [0.75, 1.1] });
      spray([1, 3, 5, 7, 9, 11, 19, 21, 23, 25, 27], 0.7); toll([0, 4, 12, 24], "C#5", 0.65); toll([16], "G#4", 0.6); toll([19], "E4", 0.5); cymbal.note([0, 4, 20, 24], 0, "crash", 5, { vel: 0.55 }); cymbal.note(12, 0, "soft", 5, { vel: 0.6 }); swell(4, 130, 0.5); swell(20, 130, 0.6); swell(24, 130, 0.7);
    }

    if (level === 4) {
      S.tempo(146); S.meter(5); S.bars(34); S.volume(0.64);
      const GALE = ["a . a b a . c b a . a b | c . b a c . b a", "a . b a c . b a c . b a | b . c b d c b a"], STROKE = ["a . . b a b | a . b .", "a . . b a b | a . a b"];
      const PULL = ["a . c c d . c . e . . . | a . c . d . . .", "a . c c d . e . d . . . | c . d c b . . ."], CHOP = ["a . b . c . a . b . c . | b . a . b . c .", "a . b . c . b . a . b . | c . b . a . b ."];
      const GUSH = "a . b . c . a . b . c . | ", SPRAY = "C#4 D#4 E4 F#4 G#4 A#4 B4 C#5", hEnd = bars("AA BB");
      const storm = (from, chords, vel, o = {}) => { run(from, chords, GALE, { vel, ...o }); chop(from, chords, CHOP, { vel: vel * 0.75, ...o }); };
      // A: brass and strings against the gale
      run(0, hA, GALE, { vel: 0.8 }); pluck(0, hA, PULL, { vel: 0.72 }); chop(4, hA.slice(4, 7), CHOP, { vel: 0.6 }); chop(7, ["CC"], [GUSH + SPRAY], { vel: 0.62 }); pad(0, hA, { vel: 0.55 });
      sing(trumpet, 0, A1, { vel: 0.86 }); sing(trumpet, 4, A2, { vel: 0.9 }); sing(horn, 0, oct(A1, -1), { vel: 0.85 }); sing(horn, 4, oct(A2, -1), { vel: 0.88 }); sing(strings, 0, pass === 1 ? H1 : A1, { vel: 0.7 }); sing(strings, 4, pass === 1 ? H2 : A2, { vel: 0.72 });
      sing(second, 0, K1, { vel: 0.8 }); sing(second, 4, K2, { vel: 0.85 }); if (pass > 1) sing(clarinet, 0, K1 + " | " + K2, { vel: 0.6 });
      sing(cello, 0, "C#3:6 G#3:4 | E3:6 B3:4 | A3:6 B3:4 | G#3:6 D#3:4 | C#3:6 G#3:4 | A3:6 E3:4 | F#3:6 B3:4 | C#3:10", { vel: 0.65 });
      // the storm: drums and calls
      run(8, hStorm, ["a . . . a b a . c . b . | a . . . a b c b", "a . a b c . b . a . . . | c . b a b . a ."], { vel: 0.82 }); pluck(8, hStorm, PULL, { vel: 0.72 }); pad(8, hStorm, { vel: 0.6 }); chop(8, hStorm, ["a+b . . . . . c . b . . . | a+b . . . b . c ."], { vel: 0.6 });
      sing(odd ? trumpet : horn, 8, ASK, { vel: 0.98 }); sing(odd ? horn : trumpet, 10, ANSWER, { vel: 0.98 }); sing(cello, 8, oct(ASK + " | " + ANSWER, -1), { vel: 0.9 }); sing(strings, 8, ".:10 | .:6 E5:2 C#5:2 | .:10 | .:6 F#5:2 D#5:2", { vel: 0.7 }); sing(bassoon, 8, "G#3:10 | A#3:10 | A3:10 | G#3:6 F#3:4", { vel: 0.8 });
      // the song of home: one voice, then the strings lift it
      const singer = [clarinet, cello, trumpet, clarinet][pass], shift = pass === 1 ? -1 : 0;
      sing(singer, 12, oct(B1, shift), { vel: pass === 2 ? 0.68 : 0.8 }); if (pass === 1) reed(12, hB.slice(0, 4), [". b c b c b | . b c b"], { vel: 0.6 }); else wave(12, hB.slice(0, 4), ["a, b c d e d | c b a, ."], { vel: 0.65 });
      pad(12, hB, { vel: 0.55 }); pluck(12, hB, ["a . c . d . | e . d .", "a . d . e . | c . d ."], { vel: 0.68 }); run(12, hB.slice(0, 4), ["a . . . . . | b . . ."], { vel: 0.65 });
      sing(strings, 16, B2, { vel: 0.86 }); sing(second, 16, oct(B2, 1), { vel: 0.7 }); sing(cello, 16, V2 + HOME, { vel: 0.8 }); run(16, hB.slice(4), GALE, { vel: 0.7, cres: [0.85, 1.1] }); chop(16, hB.slice(4), [". . a . b . c . b . a . | . . a . b . c ."], { vel: 0.55 });
      sing(horn, 16, "E4:6 D#4:4 | C#4:10 | B3:6 D#4:4 | C#4:8 .:2", { vel: 0.65 }); reed(16, hB.slice(4), [". b c b c b | . b c b"], { vel: 0.65 });
      // the climb
      storm(20, hClimb, 0.8, { cres: [0.9, 1.1] }); pluck(20, hClimb, PULL, { vel: 0.7 }); pad(20, hClimb, { vel: 0.6 });
      sing(strings, 20, CLIMB, { vel: 0.84, cres: [0.88, 1.1] }); sing(trumpet, 20, CLIMB, { vel: 0.74, cres: [0.88, 1.12] }); sing(horn, 20, oct(CLIMB, -1), { vel: 0.88, cres: [0.88, 1.12] }); sing(bassoon, 20, "C#4:10 | D#4:10 | E4:10 | E4:6 D#4:4", { vel: 0.7 }); sing(cello, 20, "A3:10 | B3:10 | C#4:10 | B3:10", { vel: 0.7 });
      // both songs at once
      storm(24, hA.slice(0, 7), 0.82); run(31, ["CC"], GALE, { vel: 0.82 }); chop(31, ["CC"], [GUSH + SPRAY], { vel: 0.64 }); pad(24, hA, { vel: 0.58 });
      sing(trumpet, 24, A1, { vel: 0.9 }); sing(trumpet, 28, A2UP, { vel: 0.94 }); sing(horn, 24, oct(A1, -1), { vel: 0.9 }); sing(horn, 28, oct(A2UP, -1), { vel: 0.92 }); sing(cello, 24, oct(A1, -1), { vel: 0.75 }); sing(cello, 28, oct(A2, -1), { vel: 0.75 });
      sing(strings, 24, Q1, { vel: 0.88 }); sing(strings, 28, Q2, { vel: 0.9 }); sing(clarinet, 24, odd ? oct(Q1, -1) : Q1, { vel: 0.7 }); sing(clarinet, 28, odd ? oct(Q2, -1) : Q2, { vel: 0.7 });
      // out to sea again
      storm(32, hEnd, 0.82); pluck(32, hEnd, PULL, { vel: 0.72 }); pad(32, hEnd, { vel: 0.6 }); sing(odd ? horn : trumpet, 32, ANSWER, { vel: 0.86 }); sing(strings, 32, "C#5:6 E5:4 | F#5:6 .:4", { vel: 0.75 });
      const all = [...hA, ...hStorm, ...hB, ...hClimb, ...hA, ...hEnd]; ground(0, all, { vel: 0.68 });
      oars(0, all.slice(0, 12), STROKE, { vel: 0.78 }); oars(12, hB.slice(0, 4), ["a . . . . . | b . . ."], { vel: 0.6 }); oars(16, all.slice(16), STROKE, { vel: 0.8 });
      const DECK = ["X..ox.o.x.oo X..ox.o.", "X..ox.o.x.oo X.oox.xo"], SEA = ["X..ox.o.X.o.X..ox.o.", "X..ox.o.X.o.X.......", "X..ox.o.X.o.X..ox.o.", "X.x.x.o.X.x.X......."], FOAM = ["....................", "..............x.xXx.", "....................", "............x.xxXxXx"];
      drum(frame, 0, 12, DECK, { vel: 0.9 }); drum(frame, 12, 4, ["x.....o.o.", "x...o.o..."]); drum(frame, 16, 18, DECK, { vel: 0.95 });
      for (const [b, n] of [[0, 8], [24, 8], [32, 2]]) { drum(taiko, b, n, SEA); drum(taikoHigh, b, n, FOAM); }
      drum(taiko, 8, 4, ["X.xX..x.X...X.xX....", "X.xX..x.X...X......."]); drum(taikoHigh, 8, 4, ["......x...xx....x.xx", "......x...xx..xxX.Xx"]);
      drum(taiko, 16, 4, ["X.....x...o.X...x...", "X.....x...o.X...x.oo"], { vel: 0.85 }); drum(taiko, 20, 3, ["X.oox.o.X.ooX.oox.ox"]); taiko.hits(23, "X.oxX.oxX.xxX.xxXxXX", { cres: [0.8, 1.1] });
      spray([1, 3, 5, 7, 9, 11, 17, 19, 21, 23, 25, 27, 29, 31, 33], 0.75); drum(suzu, 0, 8, ["..x.......x.....x..."], { vel: 0.5 }); drum(suzu, 20, 14, ["..x.......x.....x..."], { vel: 0.55 });
      toll([0, 8, 24], "C#5", 0.75); toll([12, 28], "G#4", 0.65); toll([19, 31], "E4", 0.6); cymbal.note([0, 8, 24, 28], 0, "crash", 5, { vel: 0.62 }); cymbal.note([12, 16, 32], 0, "soft", 5, { vel: 0.65 }); swell(16, 146, 0.4); swell(24, 146, 0.75); swell(34, 146, 0.5);
    }
  },
});
