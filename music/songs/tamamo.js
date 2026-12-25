/* Tamamo-no-Mae (玉藻前), the nine-tailed fox at the emperor's court: a lantern dance in G minor that shows its teeth.
   The theme is a hunting fox. She creeps round one note (D C# D Eb D), pounces (up to G), freezes - and slinks off down the scale.
   The second time she pounces higher, and the cadence tricks us: the leading tone F# goes to G, but Eb is waiting under it.
   The measure is a mask too: six eighths, now heard as two threes (6/8), now as three twos (3/4), in turn.
   THE TAILS: creep and pounce wander from player to player, each a step higher, and land in the theme, which is itself the last tail.
     N5  lanterns:   1 tail.   Koto and ocarina, pizzicato like paws, long pauses
     N4  the dance:  3 tails.  Harp and shime, a solo violin; the court is charmed
     N3  the shadow: 5 tails.  Something runs in the low strings, the shamisen laughs
     N2  the hunt:   7 tails.  The dance turns into a fast 6/8; one last sweet song before the teeth
     N1  nine tails: 9 tails.  The whirl: theme in horn and strings, violin round it, brass snapping into the pauses */
(() => {
  /* ---- Melodies: one string a measure, six eighths ---- */
  const CREEP = "D5:2 C#5 D5 Eb5 D5";
  const ASK = [CREEP, "G5!:3 .:2 D5,", "Ab5!:2 G5 Eb5 D5 C5", "Bb4:3 G4:2 ."];
  const TRICK = [CREEP, "Bb5!:3 .:2 G5,", "F#5!:2 Eb5 D5 C5 F#4", "G4:3 .:3"];
  const THEME = [...ASK, ...TRICK];
  const ORNATE = ["D5/Eb5 D5 C#5 D5 Eb5 D5", "G5!:2 F#5/G5 .:2 D5,", "Ab5!/Bb5 Ab5 G5 Eb5 D5 C5", "Bb4/C5 Bb4 Ab4 G4:2 .", "D5/Eb5 D5 C#5 D5 Eb5 D5", "Bb5!:2 A5/Bb5 .:2 G5,", "F#5!/G5 F#5 Eb5 D5 C5 F#4", "G4:3 .:3"];
  const SONG = ["G5:3 Ab5 G5 Eb5", "F5:5 D5", "Eb5:3 F5 Eb5 C5", "D5:5 .", "C5:2 Eb5 Ab5:2 C6", "Bb5:3 G5:2 Eb5", "C5:2 D5 Eb5:2 F#5", "G5:2 F#5 Eb5:2 ."];    // the sweet one; ends on a held breath
  const UNDER_SONG = ["Bb3:3 Eb4:3", "D4:2 F4 Eb4 D4:2", "C4:3 Eb4:3", "Bb3:2 D4 C4 Bb3:2", "Ab3:3 C4:3", "Bb3:3 Eb4:3", "C4:3 Eb4:3", "D4:4 .:2"];                        // moves while the song holds
  const COUNTER = ["Bb5:6", "Eb6:3 D6 Bb5 G5", "C6:3 Eb6:3", "D6:3 Bb5 C6 D6", "Bb5:6", "Eb6:3 D6 C6 Bb5", "C6:3 Eb6:2 C6", "Bb5:3 G5 Bb5 D6"];                            // above the theme, moves in its pauses
  const SECOND = ["Bb4:2 A4 Bb4 C5 Bb4", "Eb5:3 D5 C5 Bb4", "C5:2 Bb4 C5 Bb4 Ab4", "G4:3 D4:3", "Bb4:2 A4 Bb4 C5 Bb4", "G5:3 F5 Eb5 D5", "D5:2 C5 C5 F#4 Eb4", "D4:3 .:3"];
  const LAUGH = ["G5! D5, . Eb5 D5 .", "C#5! D5 . Bb4 G4 .", "Ab5! Eb5, . F5 Eb5 .", "D5! C5 . Bb4 G4 .", "C5! G4, . Ab4 G4 .", "Eb5! D5 . C5 G4 .", "F#5! D5, . Eb5 D5 .", "C5!:2 F#4!:2 D5!:2"];
  const WHIRL = ["D6 C#6 D6 Eb6 D6 Bb5", "G5 Bb5 Eb6! D6 Bb5 G5", "Ab5 C6 Eb6! C6 Ab5 Eb5", "D5 G5 Bb5! D6/C6 Bb5/Ab5 G5", "G5 D5 G5 Bb5! D6 Bb5", "C6 G5 C6 Eb6! D6 C6", "C6 D6 Eb6! C6 F#5 D5", "G5/Ab5 Bb5/C6 D6! Eb6 D6 Bb5"];
  const PEAK = [CREEP, "D6!:3 .:2 Bb5,", "C6!:2 Ab5 F#5 Eb5 C5", "D5:3 Bb4:2 .", ...TRICK];                                // the last dance: this pounce goes highest
  /* The tails: creep, landing of the pounce in the next measure. The ninth is the theme. */
  const TAILS = [["D4:2 C#4 D4 Eb4 D4", "G4"], ["Eb4:2 D4 Eb4 F4 Eb4", "Ab4"], ["F4:2 E4 F4 G4 F4", "Bb4"], ["G4:2 F#4 G4 Ab4 G4", "C5"], ["Ab4:2 G4 Ab4 Bb4 Ab4", "D5"], ["Bb4:2 A4 Bb4 C5 Bb4", "Eb5"], ["C5:2 B4 C5 D5 C5", "F5"], ["D5 C#5 D5 F#5!:3"]];
  const UNFOLD = ["G3+Bb3:6", "Bb3+G4:6", "Ab3+C4:6", "D4+Bb4:6", "Eb4+C5:6", "F4+D5:6", "Eb4+G4:6", "Bb3+Bb4:6"];                                 // held under the tails: each pounce stays in the air

  /* ---- Harmony. x contrabass, r q low strings, n the note above the root, a-d plucked, h held, s stabs of the brass ---- */
  const CHORDS = {
    G: "G1 G2 D3 Ab2 G3 Bb3 D4 G4 Bb3+G4 G2+D3+Bb3", Eb: "Eb2 Eb2 Bb2 F2 G3 Bb3 Eb4 G4 Bb3+Eb4+G4 Eb3+Bb3+G4", Ab: "Ab1 Ab2 Eb3 Bb2 Ab3 C4 Eb4 Ab4 C4+Eb4+Ab4 Ab2+Eb3+C4",
    C: "C2 C2 G2 Eb2 G3 C4 Eb4 G4 C4+Eb4+G4 C3+G3+Eb4", D: "D2 D2 C3 F#2 F#3 C4 D4 F#4 C4+F#4 D3+F#3+C4", Bb: "Bb1 Bb2 F3 C3 F3 Bb3 D4 F4 Bb3+D4+F4 Bb2+F3+D4",
    F: "F1 F2 C3 G2 F3 Ab3 C4 F4 Ab3+C4+F4 F2+C3+Ab3", K: "Ab1 Ab2 Eb3 Bb2 Ab3 C4 Eb4 F#4 C4+Eb4+F#4 Ab2+F#3+C4", N: "D2 D2 D3 Eb2 D3 Bb3 D4 Bb4 D4+Bb4 D3+D4",       // K: the sly chord, Ab7, falls to D or to G
  };
  const A = "G Eb Ab G G C D Eb", HOME = "G Eb Ab G G C D G", B = "Eb Bb C G Ab Eb K D", C = "G G Ab G C C D D", LAST = "G G K G G C D G", UP = "G Eb F G Ab Bb C N";

  /* ---- Tools ---- */
  const up = (lines, n) => lines.map((l) => l.replace(/([A-G][#b]?)(\d)/g, (_, k, o) => k + (Number(o) + n)));
  const but = (lines, i, line) => lines.map((l, k) => (k === (i + lines.length) % lines.length ? line : l));                                                            // the same with another measure i
  const cut = (chords, from, to) => chords.split(" ").slice(from, to).join(" ");
  const fig = (chords, ...shapes) => chords.split(" ").map((c, i) => shapes[i % shapes.length].replace(/([a-z])([!,]?)/g, (_, k, end) => CHORDS[c].split(" ")["xrqnabcdhs".indexOf(k)].split("+").map((n) => n + end).join("+")));
  const DANCE = ["r! . b, q . b+d,", "r! . b+c, . b+c, ."], HARP = ["q a b c d c", "q . b c . d"], RUN = ["r! r, n r! . q", "r! r, q! . q! r,"], ROUND = ["a b d b a d", "a c b d b c"];

  defineSong("tamamo", {
    title: "玉藻 · Nine Tails", space: { size: 2.3, bright: 0.6 },
    write(S, level, pass) {
      const M = level > 2 ? 2 : 1, bpm = [84, 100, 116, 134, 150][level], odd = pass % 2 === 1;                                    // from N2 on a bar holds two measures; we go on counting measures
      S.tempo(bpm); S.meter(3 * M);
      const at = (m) => [].concat(m).map((x) => x / M), lined = (lines) => lines.map((l, i) => (i && i % M === 0 ? "| " : "") + l).join(" ");
      const make = (inst, vol, pan, echo, more) => { let p; const f = (how) => (...x) => (p = p || S.part(inst, { vol, pan, echo, ...more }))[how](...x); return { play: f("play"), hits: f("hits"), note: f("note") }; };      // opened with its first note
      const say = (part, m, lines, o) => part.play(at(m), lined(lines), o);
      const drum = (part, m, count, lines, o) => { for (let i = 0; i < count; i++) { const l = lines[i % lines.length]; part.hits(at(m + i), l, { step: 3 / l.length, ...o }); } };
      const koto = make("koto", 0.8, -0.3, 0.32), koto2 = make("koto", 0.6, 0.35, 0.38), harp = make("harp", [0.6, 0.5, 0.5, 0.5, 0.5][level], 0.42, 0.42), pizz = make("pizz", [0.75, 0.75, 0.7, 0.7, 0.7][level], 0.1, 0.28);
      const ocarina = make("ocarina", [0.72, 1, 1, 1, 1][level], 0.28, 0.48), violin = make("violin", 0.8, -0.18, 0.4), shami = make("shamisen", 0.85, 0.3, 0.22);
      const strings = make("strings", 0.85, -0.22, 0.38), second = make("strings", 0.65, 0.28, 0.4), pad = make("strings", 0.42, 0.05, 0.45, { attack: 0.25, release: 0.5 });
      const low = make("cellospic", 0.7, -0.08, 0.2), bass = make("bass", 0.85, 0, 0.15), horn = make("horn", [0, 0, 0.8, 0.9, 1][level], -0.3, 0.42), brass = make("brass", 0.7, 0.24, 0.32);
      const deep = make("taiko", [0.5, 0.5, 0.6, 0.72, 0.82][level], 0, 0.32, { tune: -6 }), taiko = make("taiko", [0.4, 0.45, 0.5, 0.55, 0.6][level], -0.25, 0.26, { tune: 1 });
      const shime = make("shime", 0.5, 0.4, 0.22), wood = make("wood", 0.4, -0.45, 0.35), cymbal = make("cymbal", 0.45, 0.12, 0.38);
      const swell = (m, vel) => cymbal.note(0, m * 3 - 2 * bpm / 60, "swell", 4, { vel });      // rises for two seconds and breaks on this measure
      /* The tails from the given one on; the players take turns, each may bring a list of players and an octave. */
      const tails = (m, first, players, o = {}) => TAILS.slice(first).forEach(([creep, land], i, all) => {
        const loud = 0.6 + 0.25 * (i + 1) / all.length;
        for (const [who, oct = 0] of [].concat(players[i % players.length]).map((p) => (Array.isArray(p) ? p : [p]))) say(who, m + i, up(land ? [creep, `${land}!:${i === all.length - 2 ? 2 : 4} .:${i === all.length - 2 ? 4 : 2}`] : [creep], oct), { vel: loud, ...o });
      });

      if (level === 0) {                                                              // lanterns
        S.bars(28); S.volume(1.15);
        deep.note([0, 12], 0, null, 2, { vel: 0.7 }); deep.note([4, 20], 0, null, 2, { vel: 0.5 }); deep.note(16, 0, null, 2, { vel: 0.4 }); wood.note([1, 3, 19], 0, null, 1, { vel: 0.6 }); wood.note([3, 11, 19], 1, null, 1, { vel: 0.4 });
        // paws in the dark; twice she creeps, twice nothing happens
        say(pizz, 0, ["G2! .:2 D3 . Bb3,", "G3, .:5", "G2! .:2 D3 . Bb3,", "F#3, . Ab3, .:3"], { vel: 0.7 }); say(harp, 0, ["G2+D3:2 G3 Bb3 D4 G4", "Bb4:6"], { vel: 0.6 });
        say(koto, 1, [".:2 C#5, D5 Eb5, D5"], { vel: 0.6 }); say(koto, 3, [".:2 C#5, D5 Eb5, D5"], { vel: 0.65 }); say(ocarina, 2, [".:3 G5,~ F#5, G5,"], { vel: 0.45 });
        // the theme, up to the false ending
        const [tune, reply] = odd ? [ocarina, koto] : [koto, ocarina];
        say(tune, 4, THEME, { vel: 0.72 }); say(pizz, 4, fig(A, "r . . c, . b,", "r . b, . . ."), { vel: 0.6 }); say(harp, 4, fig(A, "q+a:6", ".:3 b, c, d"), { vel: 0.55 });
        say(reply, 7, [".:3 C#5, D5, G5,"], { vel: 0.5 }); say(reply, 11, [".:3 Bb5, G5, Eb5,"], { vel: 0.55 });
        // the song
        say(pass === 2 ? koto : ocarina, 12, pass === 2 ? SONG : SONG.map((l) => l.replace(/^(G5|F5|D5|Bb5):(3|5)/, "$1~:$2")), { vel: 0.68 });
        say(harp, 12, fig(B, "q . b c d .", "q . c . b ."), { vel: 0.55 }); say(pizz, 12, but(fig(B, "r:3 .:3"), -1, "D3, .:2 F#3, .:2"), { vel: 0.6 }); say(pad, 16, but(fig(cut(B, 4, 8), "h:6"), -1, "C4+F#4:4 .:2"), { vel: 0.42, cres: [0.6, 1] });
        // the theme comes home on tiptoe
        say(koto, 20, pass > 1 ? ORNATE.slice(0, 4) : ASK, { vel: 0.72 }); say(ocarina, 24, TRICK, { vel: 0.68 }); say(koto2, 24, fig("G C D", "a . b . c .", "a . b . . ."), { vel: 0.6 }); say(koto, 27, [".:3 D5, C#5, D5,"], { vel: 0.5 });
        say(pizz, 20, but(fig(HOME, "r . . c, . b,", "r . b, . . ."), -1, "G2 . . D3, . F#3,"), { vel: 0.62 }); say(harp, 20, fig(cut(HOME, 0, 7), "q+a:6", ".:3 b, c, d"), { vel: 0.55 });
      }

      if (level === 1) {                                                              // the dance
        S.bars(32); S.volume(0.8);
        const lead = [koto, violin, koto, ocarina][pass], song = [ocarina, violin, violin, koto][pass];
        cymbal.note([0, 16], 0, "soft", 4, { vel: 0.55 }); swell(24, 0.35);
        drum(deep, 0, 16, ["X.....", "x..o..", "X.....", "x...o."], { vel: 0.8 }); drum(deep, 16, 6, ["x....."], { vel: 0.7 }); drum(deep, 24, 7, ["X.....", "x..o..", "X.....", "x..oo."], { vel: 0.85 });
        drum(shime, 0, 16, ["..o..x", "..o.x.", "..o..x", "..x.oo"], { vel: 0.9 }); drum(shime, 16, 8, ["..o..o", "....o."], { vel: 0.8 }); drum(shime, 24, 7, ["..o.ox", "..oox.", "..o.ox", "..x.oo"], { vel: 0.95 });
        drum(wood, 8, 8, ["x.....", "...x.o", "x.....", "x.x.x."], { vel: 0.8 }); drum(wood, 24, 7, ["x.....", "...x.o", "x.....", "x.x.x."], { vel: 0.85 }); wood.hits(31, "...xxx", { step: 0.5, vel: 0.8, cres: [0.6, 1] });
        // A: koto over dancing paws, the ocarina answers into the pauses
        say(lead, 0, lead === koto ? ORNATE : THEME, { vel: 0.75 }); say(pizz, [0, 8], fig(A, ...DANCE), { vel: 0.66 });
        say(odd ? koto2 : ocarina, 1, [".:3 Bb4, C5, D5,", ".:6", ".:3 C#5, D5, G5,", ".:6", ".:3 C5, D5, Eb5,", ".:6", ".:3 Bb5 G5, Eb5,"], { vel: 0.62 });
        // A': the violin, harp and held strings
        say(odd ? koto : violin, 8, odd ? ORNATE : THEME.map((l) => l.replace(/^(G5|Bb5)!/, "$1!~")), { vel: 0.74 }); say(harp, 8, fig(A, ...HARP), { vel: 0.6 }); say(pad, 12, fig(cut(A, 4, 8), "h:6"), { vel: 0.55, cres: [0.7, 1] });
        say(ocarina, 9, [".:3 Bb5, G5, .", ".:6", ".:3 C#5, D5, G5,", ".:6", ".:3 C5, D5, Eb5,"], { vel: 0.55 });
        // B: the song over the harp, then the first tails
        say(song, 16, SONG.slice(0, 6), { vel: 0.78 }); say(harp, 16, fig(cut(B, 0, 6) + " C", ...HARP), { vel: 0.6 }); say(koto2, 16, fig(cut(B, 0, 6), ".:2 c, d . b,", ". . b, . c, ."), { vel: 0.62 });
        say(pizz, 16, fig(cut(B, 0, 6) + " C N", "r! . . q . ."), { vel: 0.66 }); say(pad, 16, fig(cut(B, 0, 6), "h:6"), { vel: 0.55 }); tails(22, 6, [koto, pass === 0 ? violin : ocarina]);
        // A'': together, and a real ending - almost
        say(koto, 24, ORNATE, { vel: 0.78 }); say(pass === 2 ? ocarina : violin, 24, pass === 2 ? THEME : COUNTER, { vel: pass === 2 ? 0.66 : 0.52 }); say(pizz, 24, but(fig(HOME, ...DANCE), -1, "G2! . . D3 Eb3 F#3"), { vel: 0.7 });
        say(harp, 24, fig(cut(HOME, 0, 7), ...HARP), { vel: 0.6 }); say(pad, 24, fig(cut(HOME, 0, 7), "h:6"), { vel: 0.62 });
      }

      if (level === 2) {                                                              // the shadow
        S.bars(32); S.volume(0.81);
        cymbal.note([0, 24], 0, "crash", 4, { vel: 0.55 }); cymbal.note([4, 12], 0, "soft", 4, { vel: 0.6 }); swell(12, 0.4); swell(24, 0.6);
        drum(deep, 0, 12, ["X..o..", "x..x..", "X..o..", "x.x.x."], { vel: 0.85 }); drum(deep, 12, 8, ["X.....", "x..o.."], { vel: 0.8 }); drum(deep, 20, 4, ["X..o..", "X..x..", "X..x.o", "X.x.x."], { vel: 0.85, cres: [0.8, 1] }); drum(deep, 24, 8, ["X..o..", "x..x..", "X..o..", "x.x.x."], { vel: 0.95 });
        const beat = ["..o.x.....x.", "..o.x...x.oo"], end = "x...x.x.xoxx";
        drum(taiko, 0, 11, beat, { vel: 0.85 }); drum(taiko, 11, 1, [end]); drum(taiko, 16, 4, ["....x.....o.", "....x...o.oo"], { vel: 0.8 }); taiko.hits(20, "o.....o.....|o..o..o..o..|x.o.x.x.o.x.|x.oox.oxxxxx", { step: 0.25, vel: 0.95, cres: [0.5, 1.1] }); drum(taiko, 24, 7, beat, { vel: 0.95 }); drum(taiko, 31, 1, [end]);
        drum(shime, 0, 12, ["x.o...x.o.o.", "x...x.o.x.oo"], { vel: 0.85 }); drum(shime, 12, 8, ["..o.o...o.o.", "..o.o.o.x.oo"], { vel: 0.8 }); drum(shime, 24, 8, ["x.o.o.x.o.o.", "x.o.x.o.x.oo"], { vel: 0.9 });
        drum(wood, 4, 8, ["x.....", "...x.x", "x.....", "x.x.x."], { vel: 0.8 }); drum(wood, 24, 8, ["x..x..", "...x.x", "x..x..", "x.x.x."], { vel: 0.8 });
        // the shadow behind the screen: low strings run, the shamisen laughs
        say(low, 0, but(fig("G G Ab D", ...RUN), -1, "D2! D2, D3 Eb3 F#3 D3"), { vel: 0.66, cres: [0.85, 1.05] }); say(shami, 0, [...LAUGH.slice(0, 3), LAUGH[7]], { vel: 0.75 }); say(horn, 0, ["G3:6", "G3:6", "Ab3:6", "F#3:4 .:2"], { vel: 0.5 });
        // A: violin and shamisen on the theme
        say(low, 4, fig(A, ...RUN), { vel: 0.66 }); say(pizz, 4, fig(A, "r! . b, . . b+d,", "r! . b+c, . b+c, ."), { vel: 0.68 }); say(pad, 4, fig(A, "h:6"), { vel: 0.55 });
        say(odd ? ocarina : violin, 4, THEME, { vel: 0.8 }); say(shami, 4, odd ? ORNATE : up(THEME, -1), { vel: 0.72 }); say(koto, 5, [".:3 Bb5 G5, .", ".:6", ".:3 C#5 D5, G5,", ".:6", ".:3 G5 Eb5, C5,", ".:6", ".:3 Bb5 G5, Eb5,"], { vel: 0.72 });
        // B: the whole string section sings, horn beneath
        say(pass === 2 ? violin : strings, 12, SONG, { vel: 0.74 }); say(horn, 12, UNDER_SONG, { vel: 0.6 }); say(harp, 12, fig(B, ...HARP), { vel: 0.72 }); say(pizz, 12, fig(B, "r! . . q . .", "r! . . q . r,"), { vel: 0.7 });
        if (pass !== 1) say(koto2, 12, fig(B, ". . c d, . b", ". c . d, c, ."), { vel: 0.7 }); else say(ocarina, 13, [".:2 Bb5, Ab5 F5, .", ".:6", ".:2 G5, Bb5 D6, .", ".:6", ".:6", ".:6", ".:4 Eb5, D5,"], { vel: 0.6 });
        // five tails
        tails(20, 4, [pizz, koto, ocarina, violin]); say(low, 20, fig(cut(UP, 4, 8), "r! r, r, r! r, r,", "r! r, r, r! q r,"), { vel: 0.7, cres: [0.7, 1.1] }); say(pad, 20, UNFOLD.slice(4), { vel: 0.6, cres: [0.7, 1.2] });
        // A'': strings, violin above
        say(strings, 24, but(THEME, -1, "G4:3 Bb4:3"), { vel: 0.78 }); say(violin, 24, but(COUNTER, -1, "Bb5:3 .:3"), { vel: 0.68 }); say(horn, 24, but(up(SECOND, -1), -1, "D3:3 .:3"), { vel: 0.58 }); say(low, 24, but(fig(HOME, ...RUN), -1, "G2! G2, D3 Eb3 F#3 D3"), { vel: 0.72 });
        say(pizz, 24, fig(HOME, "r! . b, . . b+d,", "r! . b+c, . b+c, ."), { vel: 0.7 }); say(koto, 24, pass > 1 ? ORNATE : fig(HOME, ...ROUND), { vel: 0.7 });
      }

      /* What the last two levels share: the brass snaps into the pauses of the theme. */
      const SNAP = [".:6", ". . . s! . s,", ".:6", ". . . s . s!", ".:6", ". . . s! . s,", "s! . . s . .", "s! . s! . . ."];
      const GRIP = ["r! r, r n! r, r", "r! r, q! r, n! r,"], WALK = ["x:3 x:3", "x:3 x:2 x"];

      if (level === 3) {                                                              // the hunt
        S.bars(22); S.volume(0.82);
        const beat = ["X.....x.o.x.", "X...x...X.oo", "X.....x.o.x.", "X..oX...x.xx"], end = "X.xxX.x.XxXx", roll = ["x.o.o.x.o.oo", "x.o.x.o.x.o."];
        cymbal.note(at([0, 16, 36]), 0, "crash", 4, { vel: 0.65 }); cymbal.note(at([8, 24]), 0, "soft", 4, { vel: 0.7 }); swell(8, 0.45); swell(24, 0.5); swell(36, 0.75);
        for (const m of [0, 8, 36]) { drum(taiko, m, 7, beat, { vel: 0.9 }); drum(taiko, m + 7, 1, [m === 8 ? "X..........." : end]); drum(deep, m, 7, ["X..x..", "X....x", "X..x..", "X.x.x."], { vel: 0.95 }); drum(deep, m + 7, 1, [m === 8 ? "X....." : "X.x.x."]); drum(shime, m, m === 8 ? 7 : 8, roll, { vel: 0.85 }); drum(wood, m, 7, ["..x..x", "..x.x.", "..x..x", "x.x.x."], { vel: 0.75 }); }
        // A: horn; the koto dances round it
        say(low, 0, fig(A, ...GRIP), { vel: 0.74 }); say(bass, [0, 8], fig(A, ...WALK), { vel: 0.62 }); say(horn, 0, up(THEME, -1), { vel: 0.82 }); if (pass === 3) say(strings, 4, TRICK, { vel: 0.74 }); say(koto, 0, odd ? ORNATE : up(fig(A, ...ROUND), 1), { vel: 0.72 }); say(brass, 0, fig(A, ...SNAP), { vel: 0.68 }); say(pad, 0, up(fig(A, "h:6"), 1), { vel: 0.5 });
        // A': strings in two voices, shamisen
        say(low, 8, but(fig(A, ...RUN), -1, "Eb2! .:5"), { vel: 0.74 }); say(koto, 15, [".:3 C#5, D5 G5,"], { vel: 0.7 }); say(pass === 2 ? violin : strings, 8, THEME, { vel: 0.82 }); say(second, 8, SECOND, { vel: 0.68 }); say(shami, 8, ORNATE, { vel: 0.75 }); say(pizz, 8, fig(A, ". . b, . . b+d", ". . b+c . b+c ."), { vel: 0.7 }); if (odd) say(violin, 8, COUNTER, { vel: 0.66 });
        // B: the lanterns once more: one voice, paws, harp
        say([violin, ocarina, violin, koto][pass], 16, SONG, { vel: 0.78 }); say(harp, 16, fig(B, ...HARP), { vel: 0.75 }); say(pizz, 16, fig(B, "r! . c, q . b,", "r! . b, . c, ."), { vel: 0.74 }); say(pad, 16, fig(B, "h:6"), { vel: 0.6 }); say(horn, 20, UNDER_SONG.slice(4), { vel: 0.6, cres: [0.7, 1.1] });
        drum(deep, 16, 8, ["X.....", "o..o.."], { vel: 0.8 }); drum(shime, 16, 7, ["..o.o...o.o.", "..o.o.o.x.oo"], { vel: 0.8 }); drum(wood, 23, 1, ["....xx"], { vel: 0.9 });
        // teeth: shamisen and brass snap at each other
        const teeth = cut(C, 0, 4) + " D D";
        say(shami, 24, [...LAUGH.slice(0, 4), ...LAUGH.slice(6)], { vel: 0.85 }); say(pass > 1 ? violin : koto, 24, [...LAUGH.slice(0, 4), ...LAUGH.slice(6)], { vel: 0.7 }); say(brass, 24, fig(teeth, ". . s! . . s", ". . s! . . s!", ". . s! . . s", ". . s! . . s", ". . s! . . s", "s! . s! . s! ."), { vel: 0.74 }); say(low, 24, fig(teeth, ...GRIP), { vel: 0.76 }); say(bass, 24, fig(teeth, ...WALK), { vel: 0.62 });
        drum(taiko, 24, 6, ["X.....x.X...", "x.o.x.o.x.xx", "X.....x.X...", "x.oox.o.X.xx", "X.....x.X...", "X...X...X..."], { vel: 0.95 }); drum(deep, 24, 6, ["X..x..", "x....."], { vel: 0.9 }); drum(shime, 24, 5, ["..x.oo..x.oo", "..x.o...x.xo"], { vel: 0.85 });
        // seven tails
        tails(30, 2, [horn, shami, second, koto, [violin, [horn, -1]], [strings, koto]]); say(low, 30, fig(cut(UP, 2, 8), "r! r, r, r! r, r,", "r! r, r, r! q r,"), { vel: 0.76, cres: [0.65, 1.1] }); say(bass, 30, fig(cut(UP, 2, 8), "x:6"), { vel: 0.6 }); say(pad, 30, UNFOLD.slice(2), { vel: 0.65, cres: [0.7, 1.25] });
        drum(deep, 30, 6, ["X.....", "x.....", "X..o..", "x..x..", "X..x..", "X.x.x."], { vel: 0.9 }); taiko.hits(at(32), "o.....o.....o..o..o..o..|x.o.x.x.o.x.x.oox.oxXxXx", { step: 0.25, vel: 1, cres: [0.5, 1.05] }); drum(shime, 32, 4, ["o..o..o..o..", "o.o.o.o.o.o.", "x.o.ooo.x.oo", "x.oox.oxxxxx"], { vel: 0.85 });
        // A'': everyone
        say(strings, 36, THEME, { vel: 0.86 }); say(horn, 36, up(THEME, -1), { vel: 0.78 }); say(violin, 36, pass === 2 ? WHIRL : COUNTER, { vel: 0.74 }); say(second, 36, SECOND, { vel: 0.7 }); say(low, 36, but(fig(HOME, ...GRIP), -1, "G2! G2, D3 Eb3 F#3 D3"), { vel: 0.78 }); say(bass, 36, fig(HOME, ...WALK), { vel: 0.66 }); say(brass, 36, fig(HOME, ...SNAP), { vel: 0.7 }); say(shami, 36, odd ? ORNATE : up(fig(HOME, ...ROUND), 1), { vel: 0.74 });
      }

      if (level === 4) {                                                              // nine tails
        S.bars(28); S.volume(0.83);
        const beat = ["X...x.X..ox.", "X...X.o.X.xx", "X...x.X..ox.", "X..oX.x.X.xx"], end = "X.xxX.xxXxXX", roll = ["x.o.o.x.o.oo", "x.o.x.o.x.oo", "x.o.o.x.o.oo", "x.oox.o.xoxo"], low8 = ["X..X..", "X..x.x", "X..X..", "X.X.X."];
        cymbal.note(at([0, 40, 48]), 0, "crash", 4, { vel: 0.75 }); cymbal.note(at([8, 16, 24, 32]), 0, "soft", 4, { vel: 0.8 }); swell(24, 0.6); swell(40, 0.9); swell(56, 0.5);
        for (const m of [0, 8, 40, 48]) { const stop = m === 40; drum(taiko, m, 7, beat, { vel: 0.95 }); drum(taiko, m + 7, 1, [stop ? "X..........." : end]); drum(deep, m, 7, low8); drum(deep, m + 7, 1, [stop ? "X....." : "X.X.X."]); drum(shime, m, stop ? 7 : 8, roll, { vel: 0.85 }); }
        for (const m of [8, 48]) drum(wood, m, 8, ["..x..x", "..x.x.", "..x..x", "x.x.x."], { vel: 0.85 });
        // A: the mask is off: horn and strings, brass in the pauses; every other time the horn begins alone
        say(low, 0, fig(A, ...GRIP), { vel: 0.76 }); say(bass, [0, 8], fig(A, ...WALK), { vel: 0.7 }); say(horn, 0, up(THEME, -1), { vel: 0.9 }); say(strings, odd ? 4 : 0, odd ? TRICK : THEME, { vel: 0.95 }); say(second, odd ? 4 : 0, odd ? SECOND.slice(4) : SECOND, { vel: 0.7 }); if (odd) say(violin, 0, COUNTER.slice(0, 4), { vel: 0.75 }); say(brass, 0, fig(A, ...SNAP), { vel: 0.78 });
        // A': the whirl: a violin circles the theme
        say(low, 8, fig(A, ...RUN), { vel: 0.78 }); say(violin, 8, WHIRL, { vel: 0.68 }); say(koto, 8, ORNATE, { vel: 0.85 }); say(pass === 2 ? horn : strings, 8, pass === 2 ? up(THEME, -1) : THEME, { vel: 0.8 }); say(pizz, 8, fig(A, ". . b, . . b+d", ". . b+c . b+c ."), { vel: 0.75 }); say(pad, 12, fig(cut(A, 4, 8), "h:6"), { vel: 0.65 });
        // teeth: shamisen against brass, with holes between the bites
        say(shami, 16, LAUGH, { vel: 0.9 }); say(odd ? koto : strings, 20, LAUGH.slice(4), { vel: 0.74 }); say(brass, 16, fig(C, ". . s! . . s", ". . s! . . s!", ". . s! . . s", ". . s! . . s", ". . s! . . s", ". . s! . . s!", ". . s! . . s", "s! . s! . s! ."), { vel: 0.8 }); say(low, 16, fig(C, ...GRIP), { vel: 0.8, cres: [0.85, 1.1] }); say(bass, 20, fig(cut(C, 4, 8), ...WALK), { vel: 0.68 });
        drum(taiko, 16, 8, ["X.....x.....", "x.o.x...x.xx", "X.....x.....", "x.oox.o.XxXx", "X.....x.X...", "x.oox.o.x.xx", "X.oxX.oxX.ox", "X...X...X..."]); drum(deep, 16, 7, ["X..X..", "x....."]); drum(deep, 23, 1, ["X.X.X."]); drum(shime, 20, 3, ["..x.oo..x.oo", "..x.ooo.x.xo"], { vel: 0.85 });
        // B: the song, high in the strings, the drums at half pace
        say([violin, ocarina, violin, koto][pass], 24, SONG.slice(0, 4), { vel: 0.85 }); say(strings, 28, SONG.slice(4), { vel: 0.85 }); if (!odd) say(violin, 28, SONG.slice(4), { vel: 0.7 }); say(horn, 24, UNDER_SONG, { vel: 0.7, cres: [0.75, 1.1] }); say(harp, 24, fig(B, ...HARP), { vel: 0.85 }); say(pizz, 24, fig(B, "r! . c, q . b,", "r! . b, . c, ."), { vel: 0.8 }); say(pad, 24, fig(B, "h:6"), { vel: 0.65, cres: [0.75, 1.1] }); say(bass, 24, but(fig(B, "x:6"), -1, "D2:4 .:2"), { vel: 0.62 });
        drum(deep, 24, 8, ["X.....", "x..x..", "X.....", "x..xx."], { vel: 0.95 }); drum(taiko, 28, 3, ["....x.....o.", "....x...x.oo"], { vel: 0.85 }); drum(shime, 24, 7, ["..o.o...o.o.", "..o.o.o.x.oo"], { vel: 0.8 }); drum(taiko, 31, 1, ["X...x......."]);
        // nine tails, one after the other
        tails(32, 0, [[horn, shami], [second, koto], [horn, shami], [strings, koto], [horn, shami], [violin, koto], [strings, shami], [strings, violin, [horn, -1]]]);
        say(low, 32, fig(UP, "r! r, r, r! r, r,", "r! r, r, r! q r,"), { vel: 0.8, cres: [0.65, 1.1] }); say(bass, 32, fig(UP, "x:6"), { vel: 0.65 }); say(pad, 32, UNFOLD, { vel: 0.7, cres: [0.6, 1.25] }); say(brass, 36, fig(cut(UP, 4, 8), "s! .:5", "s! . . s . .", "s! . . s . .", ". . . D3+F#3+C4! . D3+F#3+C4!"), { vel: 0.76 });
        drum(deep, 32, 8, ["X.....", "x.....", "X..o..", "x..x..", "X..x..", "X..x..", "X..X..", "X.X.X."], { vel: 0.95 }); taiko.hits(at(34), "o.....o.....o.....o.....|o..o..o..o..o.o.o.o.o.o.|x.oox.oox.ooXxXxXxXxXXXX", { step: 0.25, cres: [0.6, 1.05] }); drum(shime, 34, 6, ["o..o..o..o..", "o..o..o..o..", "o.o.o.o.o.o.", "x.o.ooo.x.oo", "x.oox.oox.oo", "xooxooxxxxxx"], { vel: 0.9 });
        // A'': all of them, straight into the trap: everything stops on Eb, one koto looks back
        const trap = (lines, hit) => but(lines, -1, hit);
        say(strings, 40, trap(THEME, "G4!:2 .:4"), { vel: 0.9 }); say(horn, 40, trap(up(THEME, -1), "G3!:2 .:4"), { vel: 0.88 }); say(violin, 40, trap(odd ? WHIRL : COUNTER, "Bb5!:2 .:4"), { vel: 0.8 }); say(second, 40, trap(SECOND, "Bb3!:2 .:4"), { vel: 0.74 }); say(shami, 40, trap(ORNATE, "G4! .:5"), { vel: 0.8 });
        say(low, 40, trap(fig(A, ...GRIP), "Eb2! .:5"), { vel: 0.82 }); say(bass, 40, trap(fig(A, ...WALK), "Eb2:2 .:4"), { vel: 0.72 }); say(brass, 40, trap(fig(A, ...SNAP), "Eb3+Bb3+G4! .:5"), { vel: 0.82 }); say(koto, 47, [".:3 C#5, D5 G5,"], { vel: 0.8 });
        // the last pounce goes highest, and the dance spins back to its beginning
        say(strings, 48, PEAK, { vel: 0.92 }); say(horn, 48, up(PEAK, -1), { vel: 0.88 }); say(violin, 48, but(odd ? COUNTER : WHIRL, 1, odd ? "G5:3 Bb5 G5 D5" : "G5 Bb5 D6! G5 Bb5 G5"), { vel: 0.8 }); say(low, 48, but(fig(LAST, ...GRIP), -1, "G2! G2, D3! Eb3 F#3! D3"), { vel: 0.84 }); say(bass, 48, fig(LAST, ...WALK), { vel: 0.72 }); say(brass, 48, fig(LAST, ...SNAP), { vel: 0.84 }); say(koto, 48, up(fig(LAST, ...ROUND), 1), { vel: 0.8 }); say(pad, 48, fig(LAST, "h:6"), { vel: 0.75 });
      }
    },
  });
})();
