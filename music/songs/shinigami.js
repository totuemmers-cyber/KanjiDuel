/* The Soul Reaper (死神): moonlight on snow, and a clock running out.
   One long lament in F# minor with the in-scale's cold G over F#. Its seed is a leap of a fifth and a sigh: F# C# - D C#.
   Under it ticks the koto: a high C# on every other beat that never changes, whatever the harmony does.
   One beat is a dotted quarter (12/8), so the same lament sways at N5 and gallops at N1.
     N5  snow: the clock, a flute from far away, the lament on a lonely violin
     N4  the sway: koto arpeggios, cello, a heartbeat; second theme on the flute
     N3  footsteps: low strings start to run, violin and cello sing in octaves, the seed climbs
     N2  the chase: horn and strings; in the middle everything stops, only clock and violin are left
     N1  the scythe: full gallop, lament in strings and horn, violin high above, seed upon seed up to its last return */
defineSong("shinigami", {
  title: "死神 · The Last Snow",
  space: { size: 2.8, bright: 0.6 },
  write(S, level, pass) {
    const T = 1 / 3, odd = pass % 2 === 1;

    /* ---- The melodies; one step is an eighth, four phrases of 12 to a line ---- */
    const A1 = "F#4:3 C#5!:6 D5:2 C#5:1 | B4:3 A4:2 B4:1 C#5:6 | E5!:3 D5:2 C#5:1 B4:4 A4:2 | G4!:6 F#4:6";
    const A2 = "F#4:3 C#5:3 F#5!:5 E5:1 | D5!:5 C#5:1 B4:6 | B4:3 C#5:2 D5:1 G4!:6 | F#4:9 .:3";
    const B1 = "A4:3 D5!:6 E5:2 F#5:1 | E5!:5 C#5:1 A4:6 | B4:3 F#5!:6 G5:2 F#5:1 | E5:3 D5:2 E5:1 C#5:6";
    const B2 = "D5:3 B5!:6 A5:2 G5:1 | G5!:3 F#5:2 E5:1 B4:6 | C#5:3 D5:2 E5:1 G5!:6 | F#5:6 E5:2 C#5:1 B4:2 A4:1";
    const C1 = "D5!:6 B4:3 D5:3 | C#5:9 F#4:3 | D5:3 G5!:6 F#5:2 D5:1 | F#5:6 D5:3 A4:3";
    const C2 = "G5!:6 F#5:2 E5:1 D5:3 | F#5:3 D5:3 B4:6 | C#5:3 E5:3 G5!:6 | B5:9 .:3";
    const CLIMB = "B4:3 F#5!:6 G5:2 F#5:1 | D5:3 A5!:6 B5:2 A5:1 | E5:3 B5!:6 C#6:2 B5:1 | G5:3 D6!:9";          // the seed, higher each bar
    // second voices: H under the lament, K above it, moving while the lament rests
    const H1 = "F#4:3 A4:9 | F#4:6 A4:6 | C#5:3 B4:2 A4:1 G4:4 E4:2 | D4:6 C#4:6", H2 = "F#4:3 A4:3 C#5:6 | A4:6 F#4:6 | G4:5 B4:1 D4:6 | C#4:9 .:3";
    const HB1 = "F#4:3 A4:8 D5:1 | C#5:5 A4:1 E4:6 | F#4:3 D5:6 B4:2 D5:1 | A4:12", HB2 = "B4:3 G5:6 D5:3 | E5:3 D5:2 B4:1 G4:6 | G4:5 C#5:1 E5:6 | C#5:6 .:6";
    const K1 = ".:3 F#5:3 A5:6 | D6:3 C#6:2 B5:1 A5:6 | C#6:3 B5:2 A5:1 G5:3 B5:3 | D6:5 B5:1 C#6:6", K2 = ".:3 A5:3 C#6:6 | B5:3 F#5:3 D6:3 C#6:2 B5:1 | B5:3 A5:2 B5:1 D6:6 | C#6:3 A5:3 F#5:3 .:3";
    const K2G = K2.replace("F#5:3 .:3", "D6:3 B5:3");                          // … over the turnaround G - F#
    const KB1 = "D6:9 B5:3 | C#6:3 E6:3 C#6:3 A5:3 | B5:3 D6:9 | C#6:9 B5:3", KB2 = "D6:9 B5:3 | E6:6 D6:3 B5:3 | E6:6 C#6:6 | C#6:3 A5:3 C#6:3 .:3";
    // the cello's own voice under the second theme
    const V1 = ".:3 A3:3 F#3:3 A3:3 | C#4:9 B3:3 | D4:6 B3:6 | A3:6 C#4:6", V2 = "B3:6 D4:6 | E4:9 D4:3 | E4:6 C#4:6 | C#4:3 A3:3 F#3:6";
    const UP = "C#4+A4 . F#4 A4 . F#4 G4 B4 D5 G5 B5 D6";                       // short strings: from the last F# up over the G and round again
    const oct = (text, n) => text.replace(/([A-G][#b]?)(\d)/g, (_, k, o) => k + (Number(o) + n));

    // a lone player bends into the long notes, as on a kokyu
    const weep = (text) => text.replace(/(C#\d)!:6/, "$1!~2:6").replace(/(G\d)!:6/, "$1!~:6");

    /* ---- The harmony: two chords a bar ---- */
    //        contrabass | low strings: root, fifth, neighbour | koto a-e | short strings a-c | held strings
    const CHORDS = {
      Fm: ["F#1", "F#2 C#3 D3", "F#3 C#4 F#4 A4 C#5", "C#4 F#4 A4", "A3+C#4+F#4"],
      Bm: ["B1", "B1 F#2 G2", "B2 F#3 B3 D4 F#4", "D4 F#4 B4", "B3+D4+F#4"],
      A: ["A1", "A2 E3 F#3", "A2 E3 A3 C#4 E4", "C#4 E4 A4", "A3+C#4+E4"],
      Em: ["E1", "E2 B2 C#3", "E3 B3 E4 G4 B4", "B3 E4 G4", "G3+B3+E4"],
      G: ["G1", "G2 D3 E3", "G3 D4 G4 B4 D5", "B3 D4 G4", "G3+B3+D4"],
      D: ["D2", "D2 A2 B2", "D3 A3 D4 F#4 A4", "D4 F#4 A4", "A3+D4+F#4"],
      Cd: ["C#2", "C#2 G2 E2", "C#3 G3 C#4 E4 G4", "C#4 E4 G4", "G3+C#4+E4"],
    };
    const bars = (text) => text.split(" | ").map((b) => b.split(" "));
    const chA = bars("Fm Fm | Bm Fm | A Em | G Fm | Fm Fm | D Bm | G Em | Fm Fm"), chTurn = [...chA.slice(0, 7), ["Fm", "G"]];     // G leads back to F#
    const chB = bars("D D | A A | Bm Bm | Fm Fm | G G | Em Em | Cd Cd | Fm Fm"), chC = bars("G G | Fm Fm | G G | D D | Em Em | Bm Bm | Cd Cd | G G");
    const chSeed = bars("Fm Fm | G Fm | Fm Fm | G Fm"), chClimb = bars("Bm Bm | D D | Em Em | G G"), still = bars("Fm Fm | Fm Fm | Bm Fm | G Fm");
    /* A figure of 12 steps, the letters a-e standing for the notes of the chord (second half: second chord); several figures take turns. */
    const figure = (part, column) => (from, chords, shapes, o = {}) => chords.forEach((pair, i) => {
      const text = [].concat(shapes)[i % [].concat(shapes).length].trim().split(/\s+/);
      part.play(from + i, text.map((w, k) => w.replace(/[a-e]/g, (x) => CHORDS[pair[k < 6 ? 0 : 1]][column].split(" ")["abcde".indexOf(x)])).join(" "), { step: T, vel: 0.65, ...o });
    });
    const held = (part, column) => (from, chords, o = {}) => chords.forEach(([x, y], i) => part.play(from + i, x === y ? `${CHORDS[x][column]}:12` : `${CHORDS[x][column]}:6 ${CHORDS[y][column]}:6`, { step: T, vel: 0.6, ...o }));
    const sing = (part, from, text, o = {}) => part.play(from, text, { step: T, vel: 0.7, ...o });
    const drum = (part, from, count, patterns, o = {}) => { for (let i = 0; i < count; i++) part.hits(from + i, patterns[i % patterns.length], { step: T, ...o }); };

    /* ---- The players ---- */
    /* A part is only opened with its first note, so that a level loads no instrument it does not play. */
    const make = (inst, vol, pan, echo, more) => { let p; const act = (how) => (...x) => (p = p || S.part(inst, { vol, pan, echo, ...more }))[how](...x); return { play: act("play"), hits: act("hits"), note: act("note") }; };
    const koto = make("koto", [0.8, 0.72, 0.65, 0.65, 0.62][level], -0.35, 0.35), arp = figure(koto, 2);
    const violin = make("violin", [0.8, 0.8, 0.85, 0.9, 0.95][level], 0.2, 0.42), flute = make("flute", [0.95, 0.85, 0.9, 0.95, 0.8][level], 0.45, 0.5);
    const cello = make("cello", [0.8, 0.9, 0.85, 0.85, 0.9][level], -0.12, 0.35, { attack: 0.06 });
    const pads = make("strings", [0.35, 0.36, 0.38, 0.4, 0.42][level], -0.2, 0.45, { attack: 0.25, release: 0.6 }), pad = held(pads, 4);
    const strings = make("strings", 1, -0.25, 0.4), second = make("strings", 0.62, 0.3, 0.4), horn = make("horn", 1, 0.12, 0.42);
    const low = make("cellospic", [0, 0, 0.58, 0.6, 0.66][level], -0.05, 0.2), run = figure(low, 1), short = make("stringspic", 0.58, 0.35, 0.28), chop = figure(short, 3);
    const bass = make("bass", 0.95, 0, 0.15), ground = held(bass, 0);
    const odaiko = make("odaiko", [0.65, 0.62, 0.6, 0.72, 0.78][level], 0, 0.3), taiko = make("taiko", [0, 0.65, 0.85, 0.95, 1][level], -0.25, 0.28), taikoHigh = make("taiko", 0.8, 0.35, 0.28, { tune: 5 });
    const shime = make("shime", [0, 0.4, 0.52, 0.65, 0.72][level], 0.4, 0.25);
    const bell = make("bell", 0.4, -0.45, 0.5, { tune: 0.2 }), bellHigh = make("bell", 0.25, 0.5, 0.5, { tune: 2.3 }), chime = make("chime", 1.1, 0.55, 0.5, { tune: -0.9 });   // tuned to C#, C#, F#
    const cymbal = make("cymbal", [0, 0.25, 0.38, 0.5, 0.6][level], 0.1, 0.35);
    const toll = (b, vel = 0.6) => bell.note(b, 0, "low", 4, { vel }), glint = (b, beat = 0, vel = 0.5) => chime.note(b, beat, null, 4, { vel }), ting = (b, beat, vel = 0.5) => bellHigh.note(b, beat, "high", 4, { vel });
    const swell = (bar, bpm, vel) => cymbal.note(0, bar * 4 - 2 * bpm / 60, "swell", 4, { vel });        // rises for two seconds into this bar
    /* The clock: low string, tick, tock, tick. */
    const CLOCK = ["a . . C#6 . . d . . C#6, . .", "a . . C#6 . . d . c C#6, . ."];

    if (level === 0) {
      S.tempo(76); S.meter(4); S.bars(16); S.volume(1);
      const middle = pass === 2 ? chC : chA;
      arp(0, still, CLOCK, { vel: 0.55 }); arp(4, middle, CLOCK, { vel: 0.6 });
      // the seed, from far away
      sing(flute, 1, "F#4,:3 C#5~:6 D5:2 C#5:1 | B4,^:9 .:3", { vel: 0.6 });
      // the lament
      if (pass === 0) { sing(violin, 4, weep(A1), { vel: 0.62 }); sing(violin, 8, weep(A2)); }
      if (pass === 1) { sing(flute, 4, weep(oct(A1, 1)), { vel: 0.55 }); sing(violin, 8, weep(A2)); }
      if (pass === 2) { sing(violin, 4, C1, { vel: 0.62 }); sing(violin, 8, C2.replace("B5:9 .:3", "G5:3 D5:3 B4:3 .:3"), { vel: 0.62 }); }
      if (pass === 3) { sing(cello, 4, weep(oct(A1, -1)), { vel: 0.7 }); sing(violin, 8, weep(A2), { vel: 0.62 }); }
      if (pass !== 1) sing(flute, 7, ".:7 A4,:1 B4,:1 C#5,~:3", { vel: 0.55 });
      // the cello holds the ground
      cello.play(0, "F#2+C#3:24 | B2:6 F#2:6 | G2+D3:6 F#2+C#3:6", { step: T, vel: 0.45 });
      if (pass === 2) sing(cello, 4, "G2+D3:12 | F#2+C#3:12 | G2+D3:12 | D3:12 | E2+B2:12 | B2:12 | C#3:12 | G2+D3:12", { vel: 0.5 });
      else { if (pass !== 3) sing(cello, 4, "F#2+C#3:12 | B2:6 F#2:6 | A2:6 E2:6 | G2:6 F#2+C#3:6", { vel: 0.5 }); sing(cello, 8, "F#2+C#3:12 | D3:6 B2:6 | G2:6 E2:6 | F#2+C#3:12", { vel: 0.5 }); }
      pad(8, middle.slice(4), { vel: 0.45 });
      // the koto alone, its two hands drawing together; the violin sighs G - F#
      koto.play(12, "F#3+C#6:2 A5:1 A3+F#5:3 B3+E5:2 D5:1 C#4+C#5:3 | G3+B4:2 D5:1 D4+G5:3 B3+F#5:2 D5:1 G3+B4:3 | E3+B4:2 C#5:1 G3+D5:3 B3+C#5:2 B4:1 E4+G4:3 | F#3+F#4:3 C#6,:3 A4,:3 C#6,:3", { step: T, vel: 0.6 });
      sing(violin, 14, odd ? ".:3 G5:9 | F#5:8 .:4" : ".:3 G4~:9 | F#4:8 .:4", { vel: 0.5 });
      sing(cello, 12, "F#2+C#3:12 | G2+D3:12 | E2+B2:12 | F#2+C#3:12", { vel: 0.42 });
      odaiko.hits(0, "x...........", { step: T }); odaiko.hits([4, 8, 12], "o.o.........", { step: T });
      toll([0, 8]); glint([4, 13], 0, 0.45); ting([3, 15], 2, 0.35);
    }

    if (level === 1) {
      S.tempo(88); S.meter(4); S.bars(24); S.volume(0.8);
      const SWAY = ["a . b C#6, . c d . c C#6, . b", "a . b C#6, . d e . d C#6, . c"], WAVE = ["a b c d . c e . d c . b", "a b c d . e d . c b . c"];
      arp(0, chA, SWAY, { vel: 0.6 }); arp(8, chB, WAVE, { vel: 0.6 }); arp(16, chTurn, odd ? WAVE : SWAY, { vel: 0.62 });
      // A: violin, the flute answering in its rests
      sing(violin, 0, weep(A1)); sing(violin, 4, weep(A2), { vel: 0.75 });
      sing(flute, 1, ".:7 E5,:1 F#5,:1 E5,:3 | .:12 | .:7 C#5,:1 D5,:1 C#5,:3", { vel: 0.6 });
      sing(flute, 7, ".:3 C#5,:3 D5,:2 C#5,:1 B4,:3", { vel: 0.6 });
      // B: the flute, in later rounds the violin first
      sing(odd ? violin : flute, 8, B1, { vel: 0.7 }); sing(pass === 2 ? violin : flute, 12, B2, { vel: 0.75 });
      sing(cello, 8, V1, { vel: 0.6 }); sing(cello, 12, V2, { vel: 0.6 });
      // A: together
      if (pass === 3) sing(cello, 16, oct(A1, -1), { vel: 0.8 }); else sing(violin, 16, weep(A1), { vel: 0.75 });
      sing(flute, 16, pass === 1 ? oct(A1, 1) : K1.replace(/D6:5 B5:1 C#6:6/, "B5:5 G5:1 A5:6"), { vel: 0.5 });
      sing(violin, 20, A2.replace("F#4:9 .:3", "F#4:6 .:6"), { vel: 0.8 }); sing(second, 20, H2.replace("C#4:9 .:3", "C#4:6 .:6"), { vel: 0.5 });
      sing(flute, 23, ".:6 B4,:2 D5,:1 C#5,:3", { vel: 0.6 });
      const root = "F#2:9 A2:3 | B2:6 F#2:6 | A2:6 E2:6 | G2:6 F#2:6", root2 = "F#2:9 E2:3 | D2:6 B2:6 | G2:6 E2:6 | F#2:6 ";
      if (pass !== 3) sing(cello, 16, root, { vel: 0.65 });
      sing(cello, 0, root, { vel: 0.6 }); sing(cello, 4, root2 + "C#3:6", { vel: 0.6 }); sing(cello, 20, root2 + "G2:6", { vel: 0.65 });
      pad(4, chA.slice(4), { vel: 0.5 }); pad(8, chB, { vel: 0.55 }); pad(16, chTurn.slice(0, 4), { vel: 0.6 });
      ground(8, chB, { vel: 0.5 }); ground(20, chTurn.slice(4), { vel: 0.5 });
      // a heartbeat, the shime like snow ticking on a window
      drum(odaiko, 0, 8, ["x.o.........", "o.o........."]); drum(odaiko, 8, 16, ["x.o...o.....", "x.o......o.o"]);
      drum(shime, 4, 4, ["...o.....o..", "...o.....o.o"]); drum(shime, 8, 15, ["o..x..o..x.o", "o..x.oo..x..", "o..x..o..x.o", "o..x.oo.ox.o"]);
      drum(taiko, 8, 8, ["......x..o..", "......x..o.o"]); drum(taiko, 16, 7, ["o.....x..o.o", "o..o..x..o.."]); taiko.hits(23, "x..o..x.ox.x", { step: T, cres: [0.6, 1.1] });
      toll([0, 16]); glint([8, 12], 0, 0.45); ting([7, 15], 2, 0.4); cymbal.note([8, 16], 0, "soft", 4, { vel: 0.5 }); swell(16, 88, 0.4);
    }

    if (level === 2) {
      S.tempo(104); S.meter(4); S.bars(24); S.volume(0.8);
      const STEP = ["a . . a . a b . . a . c", "a . . a . a b . c b . a"], TRIP = ["a . a b . a a . a c . b", "a . a b . a b . c b . a"];
      // the footsteps, and the seed calling from both sides
      run(0, chSeed, STEP, { vel: 0.6, cres: [0.85, 1.1] }); arp(0, chSeed, ["a . . C#6 . . d . c C#6 . ."], { vel: 0.6 });
      sing(odd ? flute : violin, 0, "F#4:3 C#5!~:6 D5:2 C#5:1 | B4:3 .:9"); sing(odd ? violin : flute, 1, ".:9 A4:3 | F#5:3 C#6~:6 D6:2 C#6:1 | B5:6 A5:3 .:3", { vel: 0.6 });
      pad(0, chSeed, { vel: 0.5 });
      // A: violin and cello in octaves
      run(4, chA, STEP, { vel: 0.65 }); arp(4, chA, ["a . b c . d e . d c . b", "a . b c . e d . c b . c"], { vel: 0.62 });
      sing(violin, 4, pass === 2 ? oct(A1, 1) : A1, { vel: 0.75 }); sing(cello, 4, oct(A1, -1), { vel: 0.65 });
      sing(violin, 8, A2, { vel: 0.8 }); sing(cello, 8, oct(A2, -1), { vel: 0.7 }); sing(second, 8, H2, { vel: 0.6 });
      sing(flute, 7, ".:6 C#5:2 D5:1 C#5:3", { vel: 0.6 }); sing(flute, 11, ".:3 C#5:2 D5:1 E5:2 F#5:1 A5:3", { vel: 0.6 });
      // B: the strings open up
      run(12, chB.slice(0, 4), STEP, { vel: 0.62 }); run(16, chB.slice(4), TRIP, { vel: 0.7 }); arp(12, chB, ["a b c d . c e . d c . b", "a b c e . d c . b d . c"], { vel: 0.6 });
      sing(strings, 12, B1, { vel: 0.72 }); sing(strings, 16, B2, { vel: 0.78 }); sing(cello, 12, V1); sing(cello, 16, V2);
      if (pass > 1) sing(flute, 12, oct(B1, 1), { vel: 0.5 }); else sing(violin, 16, KB2, { vel: 0.55 });
      // the seed climbs bar by bar, back to the footsteps
      run(20, chClimb, TRIP, { vel: 0.72 }); arp(20, chClimb, ["a b c d e d c d e d c b"], { vel: 0.6 }); chop(20, chClimb, [". . a+c . . a+c . . a+c . . a+c"], { vel: 0.5, cres: [0.8, 1.2] });
      sing(violin, 20, odd ? CLIMB : oct(CLIMB, -1).replace("G4:3 D5!:9", "G4:3 D5:3 G5!:6"), { vel: 0.75, cres: [0.85, 1.1] }); sing(horn, 20, "D4:12 | F#4:12 | G4:12 | B3:6 D4:6", { vel: 0.55, cres: [0.8, 1.2] });
      ground(0, [...chSeed, ...chA, ...chB, ...chClimb], { vel: 0.55 }); pad(12, [...chB, ...chClimb], { vel: 0.6 });
      drum(odaiko, 0, 4, ["X.o...o.....", "x.o...o..o.."]); drum(odaiko, 4, 20, ["X.....o..x..", "X.....x....."]);
      drum(shime, 0, 4, ["o..x..o..x.o"]); drum(shime, 4, 8, ["o.ox.oo.ox.o", "o.ox.ox..x.o", "o.ox.oo.ox.o", "x.ox.oo.xxoo"]); drum(shime, 12, 4, ["o..x..o..x.o"]); drum(shime, 16, 7, ["o.ox.oo.ox.o", "o.ox.ox..x.o", "o.ox.oo.ox.o", "x.ox.oo.xxoo"]);
      drum(taiko, 4, 8, ["x..o.ox..o..", "x..o.ox..x.o", "x..o.ox..o..", "x..o.oX.xx.x"], { vel: 0.9 }); drum(taiko, 12, 4, ["X.....x..o..", "X.....x..o.o"]); drum(taiko, 16, 4, ["X..o.ox.oo.x", "x..x.oX..o.x", "X..o.ox.oo.x", "x..x.oX.xxxx"]);
      drum(taiko, 20, 3, ["X.oo.ox.oo.o", "X.oo.ox.ox.x"]); taiko.hits(23, "X.xx.xx.xXxX", { step: T, cres: [0.7, 1.15] });
      toll([0, 4]); glint([2, 12, 16, 20]); ting([3, 11, 19], 2); cymbal.note([4], 0, "soft", 4, { vel: 0.6 }); cymbal.note([0, 12], 0, "crash", 4, { vel: 0.5 }); swell(12, 104, 0.5); swell(24, 104, 0.6);
    }

    if (level === 3) {
      S.tempo(124); S.meter(4); S.bars(32); S.volume(0.82);
      const RUN = ["a . a b . a a . a c . b", "a . a b . a b . c b . a", "a . a b . a a . a c . b", "a . a a b a c . b b a b"];
      const CHOP = ["a+b . . b+c . b+c . . b+c a+b . .", "a+b . . b+c . b+c . . b+c a+b b+c ."];
      // A: horn alone against the strings' run, then the strings take over
      run(0, chA, RUN, { vel: 0.7 }); chop(4, chA.slice(4), CHOP, { vel: 0.62 }); arp(0, chA, ["a . . C#6 . e d . . C#6 . .", "a . . C#6 . . d . e C#6 . ."], { vel: 0.7 });
      sing(horn, 0, oct(A1, -1), { vel: 0.75 }); sing(violin, 0, odd ? K1 : ".:12 | .:6 A5:2 B5:1 C#6:3 | .:12 | .:6 C#6:2 B5:1 A5:3", { vel: 0.6 });
      sing(strings, 4, A2, { vel: 0.75 }); sing(second, 4, H2, { vel: 0.6 }); sing(flute, 7, ".:3 C#5:2 D5:1 E5:2 F#5:1 A5:3", { vel: 0.65 }); pad(0, chA.slice(0, 4), { vel: 0.6 });
      // B: strings above, the cello's voice below
      run(8, chB, RUN, { vel: 0.7 }); chop(8, chB, CHOP, { vel: 0.6 }); arp(12, chB.slice(4), ["a b c d . c e . d c . b"], { vel: 0.65 });
      sing(strings, 8, B1, { vel: 0.78 }); sing(strings, 12, B2, { vel: 0.82 }); sing(cello, 8, V1, { vel: 0.8 }); sing(cello, 12, V2, { vel: 0.8 });
      sing(horn, 8, "F#3:12 | A3:6 C#4:6 | D4:12 | C#4:12", { vel: 0.5 }); sing(horn, 12, oct(B2, -1), { vel: 0.65 }); if (pass > 1) sing(flute, 8, oct(B1, 1), { vel: 0.55 });
      // the chase holds its breath: clock, heartbeat, one voice
      arp(16, chC, CLOCK, { vel: 0.7 }); const alone = pass === 1 ? flute : pass === 3 ? cello : violin, high = pass === 3 ? -1 : 0;
      sing(alone, 16, weep(oct(C1, high)), { vel: 0.72 }); sing(alone, 20, pass === 3 ? oct(C2, high).replace("B4:9", "G4:9") : C2, { vel: 0.8, cres: [0.9, 1.1] });
      pad(16, chC, { vel: 0.55 }); if (pass !== 3) sing(cello, 16, "G2+D3:12 | F#2+C#3:12 | G2+D3:12 | D3:12", { vel: 0.5 });
      run(20, chC.slice(4), ["a . . a . a a . . a . b", "a . a a . a b . a a . b", "a . a b . a b . c b . a", "a . a a a a b b b b b b"], { vel: 0.62, cres: [0.8, 1.1] }); sing(second, 20, "B4:12 | D5:12 | E5:12 | D5:6 G5:6", { vel: 0.6, cres: [0.6, 1.2] });
      // A: everyone, the violin above
      run(24, chTurn, RUN, { vel: 0.75 }); chop(24, chTurn.slice(0, 7), CHOP, { vel: 0.65 }); sing(short, 31, UP, { vel: 0.62, cres: [0.8, 1.15] }); arp(24, chTurn, ["a . . C#6 . e d . . C#6 . ."], { vel: 0.7 });
      const end = A2.replace("F#4:9 .:3", "F#4:6 .:6");
      sing(strings, 24, A1, { vel: 0.8 }); sing(strings, 28, end, { vel: 0.85 }); sing(horn, 24, oct(A1, -1), { vel: 0.7 }); sing(horn, 28, oct(end, -1), { vel: 0.75 });
      sing(violin, 24, pass === 2 ? oct(A1, 1) : K1, { vel: 0.68 }); sing(violin, 28, K2G, { vel: 0.72 });
      ground(0, [...chA, ...chB], { vel: 0.6 }); ground(20, [...chC.slice(4), ...chTurn], { vel: 0.62 });
      drum(odaiko, 0, 16, ["X.....x..o..", "X..o..x....."]); drum(odaiko, 16, 8, ["x.o.........", "o.o........."]); drum(odaiko, 24, 8, ["X.....x..o..", "X..o..x..x.."]);
      const ASK = ["X.ox.ox.oo.x", "X.ox.oo.....", "X.ox.ox.oo.x", "X.xx.ox....."], REPLY = ["............", ".......xx.xo", "............", ".......xxXxx"];
      for (const b of [0, 8, 24]) { drum(taiko, b, 8, ASK, { vel: b ? 1 : 0.9 }); drum(taikoHigh, b, 8, REPLY); }
      drum(taiko, 20, 2, ["o.....o..o..", "o..o..o..o.o"]); taiko.hits(22, "x..o.ox..x.x|x.xx.xxxxXXX", { step: T, cres: [0.7, 1.15] });
      drum(shime, 0, 16, ["o.xo.ox.oo.x", "o.xo.ox.xo.o"]); drum(shime, 21, 3, ["o..o..o..o.o", "o.oo.oo.oo.o", "o.xo.xoxoxxx"]); drum(shime, 24, 8, ["o.xo.ox.oo.x", "o.xo.ox.xo.o", "o.xo.ox.oo.x", "o.xo.oxoxxox"]);
      toll([0, 16, 20, 24], 0.7); glint([4, 12, 18, 28]); ting([17, 19], 2, 0.5); cymbal.note([0, 8, 24], 0, "crash", 4, { vel: 0.6 }); cymbal.note(16, 0, "soft", 4, { vel: 0.6 }); swell(8, 124, 0.5); swell(24, 124, 0.75); swell(32, 124, 0.5);
    }

    if (level === 4) {
      S.tempo(144); S.meter(4); S.bars(32); S.volume(0.73);
      const GALLOP = ["a . a a . a b . a c . b", "a . a a . a b . c b . a", "a . a a . a b . a c . b", "a . a a a a c . b b a b"], RIDE = ["a . a b . a a . a c . b", "a a a b . a b b c b . a"];
      const CHOP = ["a+c . b c . b a+c . b c . b", "a+c . b c . b c b a b . a"];
      const end = A2.replace("F#4:9 .:3", "F#4:6 .:6");
      // A: the lament at full height
      run(0, chA, GALLOP, { vel: 0.8 }); chop(0, chA, CHOP, { vel: 0.62 });
      if (pass === 3) sing(cello, 0, oct(A1, -1), { vel: 0.9 }); else sing(strings, 0, A1, { vel: 0.85 });
      sing(strings, 4, A2, { vel: 0.88 }); sing(second, 0, H1, { vel: 0.7 }); sing(second, 4, H2, { vel: 0.7 }); sing(horn, 0, oct(A1, -1), { vel: 0.8 }); sing(horn, 4, oct(A2, -1), { vel: 0.8 });
      sing(violin, 0, pass === 1 ? oct(A1, 1) : K1, { vel: 0.75 }); sing(violin, 4, K2, { vel: 0.78 });
      // B: horn and cello first, thinner; the strings lift it to the top
      run(8, chB, RIDE, { vel: 0.76 }); chop(12, chB.slice(4), [". . b+c . . b+c . . b+c . . b+c", ". . b+c . . b+c a b c b a b"], { vel: 0.6 }); arp(8, chB, ["a . . C#6 . e d . . C#6 . ."], { vel: 0.8 });
      sing(horn, 8, oct(B1, -1), { vel: 0.85 }); sing(odd ? flute : violin, 8, KB1, { vel: 0.65 }); pad(8, chB.slice(0, 4), { vel: 0.6 }); sing(cello, 8, V1, { vel: 0.7 });
      sing(strings, 12, B2, { vel: 0.88 }); sing(second, 12, HB2, { vel: 0.7 }); sing(horn, 12, oct(B2, -1), { vel: 0.75 }); sing(violin, 12, KB2, { vel: 0.72 }); sing(cello, 12, V2, { vel: 0.8 });
      // drums and bells; the seed is thrown from the horn to the violin …
      run(16, chSeed, ["a . . . . a a . a . . .", "a . . a . b a . a b . c"], { vel: 0.8 }); arp(16, chSeed, ["a . . C#6 . . d . e C#6 . ."], { vel: 0.8 });
      sing(horn, 16, "F#3!:3 C#4!:6 D4:2 C#4:1 | B3:3 .:9 | F#3!:3 C#4!:6 F#4:2 E4:1 | D4:6 C#4:3 .:3", { vel: 0.8 }); sing(pass === 2 ? flute : violin, 16, ".:12 | G5!~:6 F#5:3 C#5:3 | .:12 | B5!~:6 A5:3 F#5:3", { vel: 0.75 });
      // … and climbs
      run(20, chClimb, GALLOP, { vel: 0.8, cres: [0.9, 1.1] }); chop(20, chClimb, ["a . b c . b a . b c . b", "a . b c . b a b c a b c"], { vel: 0.62, cres: [0.8, 1.2] });
      sing(strings, 20, CLIMB, { vel: 0.85, cres: [0.88, 1.15] }); sing(second, 20, "D4+F#4:12 | F#4+A4:12 | G4+B4:12 | B4+D5:12", { vel: 0.75, cres: [0.85, 1.2] }); sing(horn, 20, "B3:12 | D4:12 | E4:12 | D4:6 G4:6", { vel: 0.7, cres: [0.8, 1.15] });
      // A: its last return, in octaves, then with the high voice
      run(24, chTurn, GALLOP, { vel: 0.85 }); chop(24, chTurn.slice(0, 7), CHOP, { vel: 0.65 }); sing(short, 31, UP, { vel: 0.68, cres: [0.8, 1.15] }); arp(24, chTurn, ["a . . C#6 . e d . . C#6 . ."], { vel: 0.8 });
      sing(strings, 24, A1, { vel: 0.9 }); sing(strings, 28, end, { vel: 0.92 }); sing(second, 24, H1, { vel: 0.75 }); sing(second, 28, H2.replace("C#4:9 .:3", "C#4:6 .:6"), { vel: 0.75 });
      sing(horn, 24, oct(A1, -1), { vel: 0.85 }); sing(horn, 28, oct(end, -1), { vel: 0.88 }); sing(violin, 24, oct(A1, 1), { vel: 0.8 }); sing(flute, 24, oct(A1, 1), { vel: 0.7 });
      sing(violin, 28, odd ? oct(end, 1).replace("F#6!:5", "C#6!:5") : K2G, { vel: 0.8 }); sing(flute, 28, K2G, { vel: 0.65 });
      ground(0, [...chA, ...chB, ...chSeed, ...chClimb, ...chTurn], { vel: 0.68 });
      drum(odaiko, 0, 16, ["X.....x..x..", "X..x..x....."]); drum(odaiko, 16, 4, ["X.....X.....", "X..o..x....."]); drum(odaiko, 20, 12, ["X.....x..x..", "X..x..x..o.."]);
      const ASK = ["X.oX.ox.ox.o", "X.oX.ox.....", "X.oX.ox.ox.o", "X.xX.ox....."], REPLY = ["............", "......x.xX.x", "............", "......xxxXxX"];
      drum(taiko, 0, 8, ASK); drum(taikoHigh, 0, 8, REPLY); drum(taiko, 8, 4, ["X..o.ox..o.o", "X..o.oX....."]); drum(taikoHigh, 8, 4, ["............", ".......xx.x."]); drum(taiko, 12, 4, ASK); drum(taikoHigh, 12, 4, REPLY);
      drum(taiko, 16, 4, ["X.xX.xX.....", "X.xX.x......"]); drum(taikoHigh, 16, 4, [".......xX.xx", "......X.xX.x"]);
      drum(taiko, 20, 3, ["X.oX.ox.xx.o", "X.oX.ox.xx.x", "X.xX.ox.xXxx"]); taiko.hits(23, "X.xX.xXxxXXX", { step: T, cres: [0.75, 1.1] }); drum(taiko, 24, 7, ASK); drum(taikoHigh, 24, 7, REPLY); taiko.hits(31, "X.xX.xXx.X.x", { step: T }); taikoHigh.hits(31, "........x.xX", { step: T });
      drum(shime, 0, 8, ["o.xo.xo.xo.x", "o.xo.xooxoox"]); drum(shime, 8, 4, ["o..x..o..x.o"]); drum(shime, 12, 4, ["o.xo.xo.xo.x"]); drum(shime, 16, 4, ["............", "o.oo.ox.xxox"]); drum(shime, 20, 12, ["o.xo.xo.xo.x", "o.xo.xooxoox", "o.xo.xo.xo.x", "xoxxoxxoxxxx"]);
      toll([0, 8, 16, 18, 24], 0.8); glint([4, 12, 17, 19, 28], 0, 0.7); ting([17, 19, 20, 21, 22, 23], 2, 0.6);
      cymbal.note([0, 12, 24], 0, "crash", 4, { vel: 0.7 }); cymbal.note([8, 16, 28], 0, "soft", 4, { vel: 0.7 }); swell(12, 144, 0.5); swell(24, 144, 0.8); swell(32, 144, 0.5);
    }
  },
});
