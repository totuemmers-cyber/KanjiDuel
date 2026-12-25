/* 八咫烏, the three-legged crow of the sun. A crooked folk dance in 9/8: three quick steps and the long hop on the third leg, 2+2+2+3.
   The theme hops up the chord, two taps on every step (E E, G# G#, B B), and lands on the long leg, D - C#. Two bars later the same
   hops come with G natural: major and minor are the crow's two faces, and it changes them whenever we think we know it.
   In the long notes the crows caw at each other: short calls that slide in and fall off.
   Harmony of the dance:  E | A-E | G | F#m-Bm ‖ E | A-D | G | D-E          (the second chord comes with the third leg)
   The dark song (E dorian) turns the step round: first the long note, then three quick ones:  Em | G | D | Bm ‖ Em | A | D | Bm
   The flight: the crooked bar relaxes into 3+3+3, wing-beats that rise in fifths into the light:  G | D | A | E ‖ C | G/B | D/F# | B sus
     N5  one crow at dawn on a bare branch: kalimba, plucked basses, a clarinet that caws; far away another one answers
     N4  it shows the way: the clarinet dances ahead, a violin sings the dark song, a first look over the mountains
     N3  the dance: shamisen and trumpet, clapping; then the game: the crow calls, the crowd repeats it with the wrong face,
         the crow is always one step ahead, and at last it leaves everybody standing in silence
     N2  over the mountains: the long flight, first a violin alone in thin air, then the whole flock
     N1  in the face of the sun: everything; bells for the sun; in the last dance the flight soars above the hops              */
(() => {
  /* ---- The dance; one step is an eighth, nine to a bar ---- */
  const A1 = "E4! E4 G#4 G#4 B4 B4 D5!:2 C#5 | B4 C#5 B4 A4 G#4 A4 B4!:3 | E4! E4 G4 G4 B4 B4 E5!:2 D5 | C#5 D5 C#5 A4 F#4 A4 B4!:3";
  const A2 = "E4! E4 G#4 G#4 B4 B4 D5!:2 C#5 | E5! E5 C#5 C#5 A4 A4 F#4!:2 A4 | G4! G4 B4 B4 D5 D5 G5!:2 F#5 | E5 D5 B4 A4 F#4 G#4 E4!:3";
  const O1 = "E4!/F#4 E4 G#4/A4 G#4 B4/C#5 B4 D5!:2 C#5 | B4/D5 C#5 B4/C#5 A4 G#4/B4 A4 B4!:3 | E4!/F#4 E4 G4/A4 G4 B4/C#5 B4 E5!:2 D5 | C#5/E5 D5 C#5/D5 A4 F#4/B4 A4 B4!:3";     // with trills
  const O2 = "E4!/F#4 E4 G#4/A4 G#4 B4/C#5 B4 D5!:2 C#5 | E5!/F#5 E5 C#5/D5 C#5 A4/B4 A4 F#4!:2 A4 | G4!/A4 G4 B4/C#5 B4 D5/E5 D5 G5!:2 F#5 | E5/F#5 D5 B4/C#5 A4 F#4/A4 G#4 E4!:3";
  // the second dancer, below
  const H1 = "B3 B3 E4 E4 G#4 G#4 B4:2 G#4 | E4 E4 E4 C#4 E4 E4 G#4:3 | B3 B3 E4 E4 G4 G4 B4:2 B4 | A4 B4 A4 F#4 C#4 F#4 F#4:3";
  const H2 = "B3 B3 E4 E4 G#4 G#4 B4:2 G#4 | C#5 C#5 A4 A4 E4 E4 D4:2 F#4 | D4 D4 G4 G4 B4 B4 D5:2 D5 | B4 A4 F#4 F#4 D4 E4 B3:3";
  // the flight above the dance: threes against the twos
  const D1 = "E5:3 G#5:3 B5:3 | C#6:6 B5:3 | B5:3 D6!:6 | C#6:3 A5:3 B5:3", D2 = "G#5:3 B5:3 E6!:3 | C#6:6 A5:3 | D6!:6 B5:3 | A5:6 G#5:3";
  const BASS_A1 = "E2:2 B1:2 E2:2 E2:2 C#2 | A1:2 A1:2 E2:2 E1:2 F#1 | G1:2 D2:2 G1:2 B1:2 G1 | F#1:2 C#2:2 F#1:2 B1:2 D2", BASS_A2 = "E2:2 B1:2 E2:2 D2:2 B1 | A1:2 E2:2 A1:2 D2:2 A1 | G1:2 D2:2 G1:2 B1:2 A1 | D2:2 A1:2 D2:2 E2:2 B1";
  const CAW = [".:7 E5!~2^:2", ".:7 F#5!^ D5^", ".:7 B4!^ E5!^"];                       // in the holds of bar 1, 3 and 7
  /* ---- The dark song ---- */
  const B1 = "B4!:4 A4:2 B4 C#5 D5 | E5!:2 D5:4 B4 A4 G4 | A4!:4 F#4:2 A4 B4 C#5 | D5!:2 B4:5 .:2", B2 = "E5!:4 D5:2 E5 F#5 G5 | A5!:2 G5:2 E5:2 C#5 D5 E5 | F#5!:4 D5:2 B4 C#5 D5 | C#5!:2 B4:5 .:2";
  const V1 = "E3:2 G3 A3 B3:2 G3:3 | D3:2 G3 A3 B3:2 D4:3 | D3:2 E3 F#3 A3:2 F#3:3 | B2:2 D3 E3 F#3:2 B3:3", V2 = "E3:2 G3 A3 B3:2 E4:3 | C#4:2 B3 A3 G3:2 E3:3 | D3:2 E3 F#3 A3:2 B3:3 | F#3:2 E3 D3 C#3:2 B2:3";    // moves while the song holds
  const BASS_B = "E2:6 B1 A1 B1 | G1:6 D2:2 E2 | D2:6 D2 B1 A1 | B1:6 B1 D2 F#2 | E2:6 E2 D2 B1 | A1:6 A1 B1 C#2 | D2:6 B1 A1 F#1 | B1:6 F#1 A1 B1";
  /* ---- The flight ---- */
  const C1 = "B4!:3 D5:3 G5:3 | F#5!:5 E5 D5:3 | C#5:3 E5:3 A5:3 | G#5!:6 F#5:2 E5", C2 = "E5:3 G5:3 C6!:3 | B5!:5 A5 G5:3 | A5!:3 F#5:3 A5:3 | B5!:7 .:2";
  const U1 = "G4:3 B4:3 D5:3 | A4:6 F#4:3 | A4:3 C#5:3 E5:3 | E5:6 B4:3", U2 = "C5:3 E5:3 G5:3 | D5:6 B4:3 | F#5:3 D5:3 F#5:3 | E5:6 D5:3";              // its wing-man
  const BASS_C1 = "G1:6 B1:3 | D2:6 A1:3 | A1:6 C#2:3 | E2:6 D2:3", BASS_C2 = "C2:6 E2:3 | B1:6 G1:3 | F#1:6 A1:3 | B1:6 B1:3";
  /* The climb: hops from E, G, A, B. */
  const CLIMB = "E4! E4 G4 G4 B4 B4 E5!:2 D5 | G4! G4 B4 B4 D5 D5 G5!:2 F#5 | A4! A4 C#5 C#5 E5 E5 A5!:2 G5 | B4! B4 D5 D5 F#5 F#5 B5!:3";
  const CLIMB_H = "B3 B3 E4 E4 G4 G4 B4:2 B4 | D4 D4 G4 G4 B4 B4 D5:2 D5 | E4 E4 A4 A4 C#5 C#5 E5:2 E5 | F#4 F#4 B4 B4 D5 D5 F#5:3";
  const BASS_CLIMB = "E1:2 B1:2 E2:2 E1:2 F#1 | G1:2 D2:2 G1:2 G1:2 G1 | A1:2 E2:2 A1:2 A1:2 A1 | B1:2 F#2:2 B1:2 B1 B1 B1";

  /* ---- The chords ----  offbeats of the pizzicato a-c | shamisen a-d | kalimba a-f | koto a-f | held notes */
  const hA1 = "E A/E G F/B", hA2 = "E A/D G D/E", hA = `${hA1} ${hA2}`, hB = "Em G D B Em A D B", hC1 = "G D A E", hC2 = "C G D Bs", hC = `${hC1} ${hC2}`, hS = "Em G A B";
  const PZ = 0, SH = 1, KA = 2, KO = 3, PD = 4;
  const CHORDS = {
    E: ["G#3 B3 E4", "E3 B3 E4 G#4", "E4 G#4 B4 D5 E5 G#5", "E3 B3 E4 G#4 B4 E5", "B3+E4+G#4"],
    Em: ["G3 B3 E4", "E3 B3 E4 G4", "E4 G4 B4 D5 E5 G5", "E3 B3 E4 G4 B4 E5", "B3+E4+G4"],
    A: ["A3 C#4 E4", "A3 E4 A4 C#5", "E4 A4 C#5 E5 A5 E5", "A3 C#4 E4 A4 C#5 E5", "A3+C#4+E4"],
    G: ["G3 B3 D4", "G3 D4 G4 B4", "D4 G4 B4 D5 E5 G5", "G3 B3 D4 G4 B4 D5", "B3+D4+G4"],
    F: ["C#3 F#3 A3", "F#3 C#4 F#4 A4", "C#4 F#4 A4 C#5 F#5 A5", "F#3 A3 C#4 F#4 A4 C#5", "A3+C#4+F#4"],                       // F sharp minor
    B: ["F#3 B3 D4", "B3 F#4 B4 D5", "D4 F#4 B4 D5 F#5 B5", "B3 D4 F#4 B4 D5 F#5", "B3+D4+F#4"],                              // B minor
    D: ["A3 F#3 D4", "D3 A3 D4 F#4", "D4 F#4 A4 D5 F#5 A5", "D3 A3 D4 F#4 A4 D5", "A3+D4+F#4"],
    C: ["G3 C4 E4", "C3 G3 C4 E4", "E4 G4 C5 D5 E5 G5", "C3 G3 C4 E4 G4 C5", "C4+E4+G4"],
    Bs: ["F#3 A3 E4", "B3 F#4 A4 E4", "E4 F#4 A4 B4 E5 F#5", "B3 E4 F#4 A4 B4 E5", "B3+E4+F#4"],
    N: ["E3 B3 E4", "E3 B3 E4 D4", "E4 B4 D5 E5 B5 E5", "E3 B3 E4 B4 D5 E5", "B3+E4"],                                         // no third: both faces fit
  };

  const oct = (text, n) => text.replace(/([A-G][#b]?)(\d)/g, (_, k, o) => k + (Number(o) + n));
  const bent = (text) => text.replace(/!:([4-7])/g, "!~:$1");                               // a singer slides into the long notes

defineSong("yatagarasu", {
  title: "八咫 · The Third Leg",
  space: { size: 1.9, bright: 0.65 },
  write(S, level, pass) {
    const odd = pass % 2 === 1, by = (...x) => x[level], turn = (...x) => x[pass % x.length];
    /* ---- Tools. A part is only opened with its first note, so that a level loads no instrument it does not play. ---- */
    const make = (inst, vol, pan, echo, more) => { let p; const act = (how) => (...x) => (p = p || S.part(inst, { vol, pan, echo, ...more }))[how](...x); return { play: act("play"), hits: act("hits"), note: act("note") }; };
    /* A figure for every bar; the letters stand for the notes of the chord, from the third leg on of the second chord. */
    const fig = (part, column, from, chords, shapes, o = {}) => chords.split(" ").forEach((bar, i) => {
      const [x, y = x] = bar.split("/"), step = o.step || 0.5; let at = 0;
      part.play(from + i, [].concat(shapes)[i % [].concat(shapes).length].trim().split(/\s+/).map((w) => {
        const notes = CHORDS[at * step >= 3 ? y : x][column].split(" "); at += Number(w.split(":")[1] || 1);
        return w.replace(/[a-f]/g, (c) => notes["abcdef".indexOf(c)]);
      }).join(" "), { vel: 0.6, ...o, step });
    });
    const held = (part, from, chords, o) => chords.split(" ").forEach((bar, i) => { const [x, y] = bar.split("/"); part.play(from + i, y ? `${CHORDS[x][PD]}:6 ${CHORDS[y][PD]}:3` : `${CHORDS[x][PD]}:9`, { vel: 0.55, ...o }); });
    const beat = (part, from, count, patterns, o = {}) => { const all = [].concat(patterns); for (let i = 0; i < count; i++) { const p = all[i % all.length].replace(/ /g, ""); part.hits(from + i, p, { step: 4.5 / p.length, ...o }); } };
    const caws = (part, from, o) => [1, 3, 7].forEach((b, i) => part.play(from + b, CAW[i], { vel: 0.6, ...o }));

    /* ---- The players: a village band ---- */
    const crisp = { release: 0.1 }, lead = { release: 0.12, role: "tune" };
    const clar = make("clarinet", by(0.85, 1.25, 1.2, 1.2, 1.2), -0.2, 0.32, lead), clarB = make("clarinet", 0.8, -0.45, 0.35, crisp), reeds = make("clarinet", by(0.3, 0.32, 0.34, 0.36, 0.4), -0.3, 0.4, { attack: 0.12, release: 0.4 });
    const trump = make("trumpet", by(0.4, 0.6, 0.68, 0.72, 0.76), 0.22, by(0.7, 0.55, 0.32, 0.32, 0.3), { ...lead, tone: 3000 }), crow = make("trumpet", by(0.3, 0.36, 0.5, 0.55, 0.6), 0.6, by(0.8, 0.6, 0.4, 0.4, 0.4), { release: 0.16 });
    const violin = make("violin", by(0.65, 1.0, 1.05, 1.05, 1.05), 0.35, 0.42, { role: "tune", tone: 3000 }), high = make("violin", by(0.5, 0.55, 0.65, 0.75, 0.75), 0.45, 0.45, { tone: 3000 });
    const bassoon = make("bassoon", by(0.6, 0.85, 1.05, 1.3, 1.45), -0.1, 0.25, { release: 0.15 });
    const kalimba = make("kalimba", by(1.1, 0.7, 0.75, 0.75, 0.6), 0.15, 0.35, { damp: true, release: 0.4, ...(level ? {} : { role: "tune" }) });
    const sham = make("shamisen", by(0.7, 0.85, 0.85, 0.82, 0.84), -0.05, 0.22, { role: "tune", tone: 3400 }), strum = make("shamisen", by(0.5, 0.5, 0.52, 0.52, 0.54), -0.5, 0.2, { tone: 2400 });
    const koto = make("koto", by(0.5, 0.55, 0.6, 0.65, 0.7), 0.5, 0.3, { damp: true, release: 0.35 });
    const pizz = make("pizz", by(0.9, 0.72, 0.9, 0.85, 0.85), -0.15, 0.25), off = make("pizz", by(0.4, 0.55, 0.62, 0.64, 0.66), 0.3, 0.2);
    const bass = make("bass", by(0, 1.05, 1.25, 1.35, 1.45), 0, 0.12, { release: 0.14 });
    const frame = make("framedrum", by(0.6, 0.65, 0.72, 0.78, 0.8), -0.1, 0.25), shime = make("shime", by(0, 0.36, 0.45, 0.5, 0.55), 0.4, 0.2), taiko = make("taiko", by(0, 0, 0.95, 1.05, 1.15), 0.1, 0.25);
    const clap = make("hyoshigi", by(0.25, 0.3, 0.4, 0.42, 0.42), -0.35, 0.35), clap2 = make("hyoshigi", by(0, 0.2, 0.3, 0.32, 0.32), 0.45, 0.35, { tune: -3 });
    const bell = make("tubular", by(0.42, 0.42, 0.45, 0.5, 0.6), 0.1, 0.5), cymbal = make("cymbal", by(0, 0.25, 0.35, 0.45, 0.5), -0.2, 0.35), glock = make("glock", by(0.22, 0.2, 0.2, 0.22, 0.24), 0.6, 0.5);
    const sun = (bars, note, vel = 0.6) => bell.note(bars, 0, note, 4, { vel }), crash = (bars, vel = 0.6, kind = "crash") => cymbal.note(bars, 0, kind, 4, { vel });
    const swell = (bar, bpm, vel) => cymbal.note(0, bar * 4.5 - 2 * bpm / 60, "swell", 4, { vel });      // rises for two seconds into this bar
    const oom = (part, from, text, o) => part.play(from, text, { vel: 0.7, ...o });

    if (level === 0) {
      S.tempo(104); S.meter(4.5); S.bars(24); S.volume(0.93);
      // dawn: a bell, a crow, another crow; then the first hops
      sun([0, 12], "E4", 0.55); sun(20, "B3", 0.5);
      clar.play(0, ".:4 E5!~2^:2 .:3 | . . E5~2^:2 D5!~2^:3 .:2", { vel: 0.55 }); crow.play(1, ".:9 | . D5!~2^:2 . D5^:2 .:3", { vel: 0.7 });
      pizz.play(0, "E2:6 B2:3 | E2:9 | E2:6 B2:3 | E2:4 B2:2 E2:2 B2", { vel: 0.55 });
      kalimba.play(2, odd ? "E4 . G4 . B4 . D5:3 | E4 . G#4 . B4 . E5:3" : "E4 . G#4 . B4 . D5:3 | E4 . G4 . B4 . E5:3", { vel: 0.5 });
      // the dance on tiptoe
      const first = turn(kalimba, clar, kalimba, pizz), v = turn(0.68, 0.55, 0.68, 0.72);
      first.play(4, pass === 1 ? oct(A1, -1) : A1, { vel: v }); (pass === 1 ? kalimba : first).play(8, pass === 2 ? O2 : A2, { vel: pass === 1 ? 0.7 : v });
      if (pass === 3) kalimba.play(4, ".:9 | .:6 G#4, B4, E5, | .:9 | .:6 F#4, B4, D5,", { vel: 0.6 });
      caws(pass === 1 ? crow : clar, 4, { vel: 0.5 }); if (!odd) crow.play(9, ".:6 . . F#5^", { vel: 0.6 });
      pizz.play(4, "E2:4 B2:2 E2:3 | A2:4 E3:2 E2:3 | G2:4 D3:2 G2:3 | F#2:4 C#3:2 B2:3 | E2:4 B2:2 D3:3 | A2:4 E3:2 D3:3 | G2:4 D3:2 G2:2 B2 | D3:4 A2:2 E2:3", { vel: 0.6 });
      beat(frame, 8, 4, ["x.....o..", "x...o.o.."]);
      // the dark song
      const singer = turn(clar, violin, clar, violin);
      singer.play(12, bent(B1), { vel: 0.58 }); singer.play(16, bent(B2), { vel: 0.66 });
      fig(kalimba, KA, 12, hB, [". . c . b . . . .", ". . b . c . . . d"], { vel: 0.42, len: 1 });
      pizz.play(12, "E2:6 B2:3 | G2:6 D3:3 | D3:6 A2:3 | B2:6 F#2:3 | E2:6 E3 D3 B2 | A2:6 E3:3 | D3:6 B2:3 | B2:4 A2:2 F#2:3", { vel: 0.55 });
      bassoon.play(16, "G3:9 | A3:6 G3:3 | A3:6 F#3:3 | F#3:9", { vel: 0.4 }); (singer === clar ? crow : clar).play(15, ".:7 F#5^ D5^", { vel: 0.5 });
      beat(frame, 12, 8, ["x...o....", "o...o.o.."]);
      // it hops from branch to branch: which face was it?
      pizz.play(20, "E4! E4 G#4 G#4 .:5 | .:9 | E4! E4 G4 G4 B4 B4 .:3 | E2:6 B2:3", { vel: 0.6 });
      kalimba.play(21, "E4! E4 G4 G4 .:5 | .:9 | . . . . . . B4, C#5, D5,", { vel: 0.6 });
      clar.play(20, ".:6 E5!~2^:2 . | .:9 | .:6 D5!~2^:3 | .:9", { vel: 0.5 }); crow.play(21, ".:6 D5~2^:2 .", { vel: 0.7 }); glock.note([4, 20], 0, "E6", 2, { vel: 0.4 });
      beat(frame, 20, 4, ["x.....o..", ".........", "x.....o..", "o.o.o.x.."]);
    }

    if (level === 1) {
      S.tempo(120); S.meter(4.5); S.bars(28); S.volume(0.74);
      const OFF = [". b . c . b . b+c .", ". b . c . b . c b,"];
      // the clarinet hops ahead
      const ahead = turn(clar, sham, clar, clar);
      ahead.play(0, A1, { vel: 0.74 }); ahead.play(4, pass > 1 ? O2 : A2, { vel: 0.78 }); caws(crow, 0, { vel: 0.7 });
      oom(pizz, 0, oct(BASS_A1, 1), { vel: 0.65 }); oom(pizz, 4, oct(BASS_A2, 1), { vel: 0.68 }); fig(off, PZ, 0, hA, OFF, { vel: 0.55 });
      fig(kalimba, KA, 4, hA2, ["c . d . e . d . c", "e . d . c . b . c"], { vel: 0.5, len: 1 });
      beat(frame, 0, 8, ["X...x.x.o", "X.o...x.o"]); beat(shime, 4, 4, ["..o...o...o.x..o..", "..o...o...o.x.o.x."]); beat(clap, 7, 1, "x.x.x.X..");
      // the violin sings the dark song, the bassoon moves below
      const song = turn(violin, violin, clar, trump);
      song.play(8, bent(B1), { vel: 0.72 }); (pass === 1 ? clar : song).play(12, bent(B2), { vel: 0.74 }); bassoon.play(8, V1, { vel: 0.55 }); bassoon.play(12, V2, { vel: 0.6 });
      bass.play(8, BASS_B, { vel: 0.55 }); fig(koto, KO, 8, hB, ["b . d . e . . . c", "b . c . d . . . e"], { vel: 0.55, len: 1 }); fig(off, PZ, 12, hB.slice(-10), [". . . b+c . b+c . . ."], { vel: 0.5 });
      beat(frame, 8, 8, ["X...o.x..", "x...o.x.o"]); beat(shime, 8, 8, ["....o...o...x..o..", "....o...o...x.o.o."]);
      // a first look over the mountains
      (pass === 2 ? violin : clar).play(16, C1, { vel: 0.7, cres: [0.9, 1.15] }); (pass === 2 ? clarB : high).play(16, U1, { vel: 0.6 });
      fig(kalimba, KA, 16, hC1, ["a c d e d c e d c", "b c d f d c e d c"], { vel: 0.55, len: 1 }); bass.play(16, BASS_C1, { vel: 0.55 }); sun(16, "G4", 0.5); sun(19, "E4", 0.5); glock.note(18, 3, "A5", 2, { vel: 0.5 });
      beat(frame, 16, 4, ["x..o..o..", "x..o..o.o"]); swell(20, 120, 0.4);
      // everyone follows
      const pair = turn(sham, clar, sham, violin);
      pair.play(20, A1, { vel: 0.72 }); pair.play(24, A2, { vel: 0.78 }); (pair === clar ? sham : clar).play(20, odd ? A1 : O1, { vel: 0.62 }); clarB.play(24, H2, { vel: 0.62 });
      bass.play(20, BASS_A1, { vel: 0.62 }); bass.play(24, BASS_A2, { vel: 0.66 }); fig(off, PZ, 20, hA, OFF, { vel: 0.62 });
      fig(koto, KO, 20, hA, ["d . . . f . . . e", "f . . . e . . . d"], { vel: 0.55, len: 1 }); caws(crow, 20, { vel: 0.75 });
      beat(frame, 20, 8, ["X.o.x.X.o", "X.o...x.o"]); beat(shime, 20, 7, ["..o...o...o.x..o..", "..o...o...o.x.o.x."]); shime.hits(27, "..o.o.o.o.oox.xxxx", { cres: [0.7, 1.2] }); beat(clap, 23, 1, "x.x.x.X.."); beat(clap, 27, 1, "x.x.x.X..");
      crash([8], 0.4, "soft"); crash([20], 0.5, "soft"); sun(20, "E4", 0.5);
    }

    if (level === 2) {
      S.tempo(138); S.meter(4.5); S.bars(32); S.volume(0.68);
      const OFF = [". b+c . c . b+c . c .", ". b+c . c . b+c . b c"], RIFF = ["a! . b, c b! . a! c, b,", "a! . b, c b! . a! b, ."];
      const DAVUL = ["X.o.x.X.o", "X...x.Xoo"], TICK = ["..x...x...x.xoo.x.", "..x...x...x.x.o.xo"], CLAP = ["....x.X..", "x.x.x.X.."];
      // the dance
      sham.play(0, odd ? O1 : A1, { vel: 0.8 }); sham.play(4, odd ? O2 : A2, { vel: 0.84 }); trump.play(0, A1, { vel: 0.62 }); trump.play(4, A2, { vel: 0.68 }); clarB.play(4, H2, { vel: 0.66 });
      caws(crow, 0, { vel: 0.72 }); clarB.play(1, ".:6 . B5^ B5^ | .:9 | .:6 . . F#5^", { vel: 0.7 });
      bass.play(0, BASS_A1, { vel: 0.66 }); bass.play(4, BASS_A2, { vel: 0.68 }); fig(off, PZ, 0, hA, OFF, { vel: 0.66 }); fig(koto, KO, 0, hA, ["d . . . f . . . e", "f . . . e . . c d"], { vel: 0.62, len: 1 });
      beat(frame, 0, 8, DAVUL); beat(shime, 0, 8, TICK); beat(clap, 0, 8, [".........", ...CLAP]); beat(clap2, 1, 1, "x.x.x.X.."); beat(clap2, 3, 1, "x.x.x.X.."); beat(clap2, 7, 1, "x.x.x.X.."); beat(taiko, 0, 8, ["x...o.x..", "x...o.x.o"]);
      // the dark song, the shamisen grumbling
      const song = turn(clar, violin, trump, clar);
      song.play(8, bent(B1), { vel: 0.92 }); song.play(12, bent(B2), { vel: 0.86 }); if (song !== violin) violin.play(12, bent(B2), { vel: 0.62 }); else clar.play(12, oct(B2, -1), { vel: 0.7 });
      bassoon.play(8, V1, { vel: 0.66 }); bassoon.play(12, V2, { vel: 0.7 }); bass.play(8, BASS_B, { vel: 0.62 }); fig(strum, SH, 8, hB, RIFF, { vel: 0.58 }); fig(kalimba, KA, 8, hB, ["c . . . e . d . .", "e . . . c . b . ."], { vel: 0.6, len: 1 });
      beat(frame, 8, 8, ["X...o.o.o", "x...o.xoo"]); beat(shime, 8, 8, ["..x...x...x.o.o...", "..x...x...x.o.oox."]); beat(taiko, 8, 8, ["x.....o..", "x...o.x.."]);
      crow.play(11, ".:7 F#5!^ D5^", { vel: 0.7 });
      // the game: the crow calls, the crowd repeats it with the wrong face …
      const caller = turn(trump, clar, trump, violin), crowd = [sham, pass === 1 ? trump : clar], all = (bar, text, o) => crowd.forEach((p) => p.play(bar, text, { vel: 0.68, ...o }));
      caller.play(16, "E4! E4 G#4 G#4 B4 B4 D5!:2 C#5^", { vel: 0.8 }); all(17, "E4! E4 G4 G4 B4 B4 D5!:2 E5^");
      caller.play(18, "B4! B4 D5 D5 E5 E5 G5!:2 E5^", { vel: 0.82 }); all(19, "B4! B4 D5 D5 E5 E5 G#5!:2 E5^");
      // … it is one step ahead, then two, and then it is gone
      caller.play(20, "B4! B4 . . D5! D5 . . . | E5! E5 . . . . E5!~2^:3", { vel: 0.84 }); all(20, ". . B4 B4 . . D5! D5 . | . . E5 E5 . . .:3");
      caller.play(22, ".:4 E5!~2^:2 .:3", { vel: 0.8 }); crow.play(22, ".:9 | . E5~2^:2 .:6", { vel: 0.7 });
      bass.play(16, "E2:2 B1:2 E2:2 E2:3 | E2:2 B1:2 E2:2 E2:3 | E2:2 B1:2 E2:2 E2:3 | E2:2 B1:2 E2:2 E2:3 | E2:2 E2:2 E2:2 E2:3 | E2:2 E2:2 E2:2 .:3", { vel: 0.6 });
      fig(off, PZ, 16, "N N N N", OFF, { vel: 0.55 }); beat(clap, 16, 5, "X.X.X.X.."); beat(clap2, 17, 1, "x.x.x.X.."); beat(clap2, 19, 3, "x.x.x.X.."); beat(clap, 21, 1, "X.X.X....");
      beat(frame, 16, 6, ["X.o.x.X.o", "X.oox.Xoo"]); beat(shime, 16, 5, ["....x...x...x.....", "....x...x...x.o.x."]); beat(taiko, 17, 1, "x.x.x.X.."); beat(taiko, 19, 1, "x.x.x.X..");
      (odd ? sham : koto).play(23, ".:9 B3 C#4 D4 E4 F#4 G4 A4 B4 C#5", { step: 0.25, vel: 0.8, cres: [0.75, 1.1] }); shime.hits(23, "............xoxxXX", { cres: [0.7, 1.1] });
      // the dance again, all of them, the flight for a moment above it
      const two = turn(clar, violin, clar, violin);
      trump.play(24, A1, { vel: 0.74 }); trump.play(28, A2, { vel: 0.78 }); sham.play(24, O1, { vel: 0.82 }); sham.play(28, O2, { vel: 0.86 }); (two === clar ? clar : clarB).play(24, H1, { vel: 0.62 }); clarB.play(28, H2, { vel: 0.7 }); high.play(28, D2, { vel: 0.75 }); if (odd) high.play(24, D1, { vel: 0.65 });
      bass.play(24, BASS_A1, { vel: 0.7 }); bass.play(28, BASS_A2, { vel: 0.72 }); fig(off, PZ, 24, hA, OFF, { vel: 0.7 }); fig(koto, KO, 24, hA, ["d . . . f . . . e", "f . . . e . . c d"], { vel: 0.64, len: 1 });
      caws(crow, 24, { vel: 0.8 }); beat(frame, 24, 8, DAVUL); beat(shime, 24, 7, TICK); shime.hits(31, "o.x.o.x.oox.xxxXxX", { cres: [0.8, 1.15] }); beat(clap, 24, 8, CLAP); beat(clap2, 27, 1, "x.x.x.X.."); beat(clap2, 31, 1, "x.x.x.X.."); beat(taiko, 24, 7, ["X...o.x.o", "x.o.o.x.."]); beat(taiko, 31, 1, "X.x.x.Xxx");
      sun([0, 24], "E4", 0.6); sun(16, "B3", 0.5); crash([0, 24], 0.55); crash([8, 28], 0.45, "soft"); glock.note([12, 28], 0, "B5", 2, { vel: 0.5 }); swell(8, 138, 0.35);
    }

    if (level === 3) {
      S.tempo(156); S.meter(4.5); S.bars(36); S.volume(0.66);
      const OFF = [". b+c . c . b+c . b c"], RIFF = ["a! . b, c b! . a! c, b,", "a! . b, c b! . a! b, ."], DRIVE = ["a! . c b . b c! . b,", "a! . c b . c a! b, ."];
      const DAVUL = ["X.o.x.X.o", "X.o.x.Xoo"], TICK = ["o.x.o.x.o.x.xoo.x.", "o.x.o.x.o.x.x.oxx."], RING = ["X.....x.o...X..o..", "X.....x.o.o.X.o.x."];
      const WAVE = ["a c d e d c f d c", "b c d f d c e d b"];
      // the flock gathers: calls from left and right over the drums
      trump.play(0, "E4! E4 G4 G4 B4 B4 D5!~2^:3 | .:9 | E4! E4 G#4 G#4 B4 B4 E5!~2^:3 | .:9", { vel: 0.8 }); (odd ? violin : clar).play(1, "B4! B4 D5 D5 E5 E5 G5!~2^:3 | .:9 | B4! B4 D5 D5 E5 E5 A5!~2^:3", { vel: 0.76 }); crow.play(0, ".:9 | .:3 E5!^ .:2 E5^ .:2 | .:9 | . E5^ . D5^ . E5^ .:3", { vel: 0.75 });
      fig(strum, SH, 0, "N N N N", DRIVE, { vel: 0.72 }); bass.play(0, "E2:2 E2:2 E2:2 E2:3 | E2:2 D2:2 B1:2 E2:3 | E2:2 E2:2 E2:2 E2:3 | E2:2 D2:2 B1:2 D2:2 B1", { vel: 0.66 }); beat(frame, 0, 4, DAVUL); beat(taiko, 0, 4, RING); beat(shime, 0, 4, TICK); beat(clap, 0, 4, "x.x.x.X.."); beat(clap2, 1, 1, "x.x.x.X.."); beat(clap2, 3, 1, "x.x.x.X..");
      // the dance
      const front = turn(trump, clar, trump, trump), beside = front === trump ? clar : trump;
      front.play(4, A1, { vel: 0.8 }); front.play(8, A2, { vel: 0.84 }); sham.play(4, odd ? O1 : A1, { vel: 0.8 }); sham.play(8, O2, { vel: 0.84 }); beside.play(4, H1, { vel: 0.62 }); beside.play(8, H2, { vel: 0.66 }); if (pass > 1) high.play(8, D2, { vel: 0.7 });
      caws(crow, 4, { vel: 0.8 }); bass.play(4, BASS_A1, { vel: 0.7 }); bass.play(8, BASS_A2, { vel: 0.72 }); fig(off, PZ, 4, hA, OFF, { vel: 0.72 });
      beat(frame, 4, 8, DAVUL); beat(taiko, 4, 8, RING); beat(shime, 4, 8, TICK); beat(clap, 4, 8, [".........", "x.x.x.X.."]);
      // the dark song: mountains, seen from below
      const song = turn(violin, trump, violin, clar);
      song.play(12, bent(B1), { vel: 0.94 }); song.play(16, bent(B2), { vel: 0.92 }); (song === clar ? violin : clar).play(12, oct(B1, song === clar ? 0 : -1), { vel: 0.7 }); (song === clar ? violin : clar).play(16, oct(B2, song === clar ? 0 : -1), { vel: 0.74 });
      bassoon.play(12, V1, { vel: 0.72 }); bassoon.play(16, V2, { vel: 0.76 }); bass.play(12, BASS_B, { vel: 0.68 }); fig(strum, SH, 12, hB, DRIVE, { vel: 0.6 }); fig(off, PZ, 12, hB, [". . . b+c . b+c . . .", ". . . b+c . b+c . a+c a+c"], { vel: 0.66 }); fig(koto, KO, 16, hB.slice(-8), ["d . e . f . e . d"], { vel: 0.6, len: 1 });
      crow.play(15, ".:7 F#5!^ D5^", { vel: 0.8 }); beat(frame, 12, 8, ["X...x.X.o", "X..ox.Xoo"]); beat(taiko, 12, 7, ["X.......o...x.o.x.", "X.......o...x.oox."]); taiko.hits(19, "x...x...x...x.xxXX", { cres: [0.8, 1.1] }); beat(shime, 12, 7, ["o...x...o.x.o.o.x.", "o...x...o.x.o.oox."]);
      // up: the ground falls away, one voice in thin air …
      const flyer = turn(violin, clar, violin, trump);
      flyer.play(20, bent(C1), { vel: 0.74, cres: [0.9, 1.1] }); fig(kalimba, KA, 20, hC1, WAVE, { vel: 0.66, len: 1 }); fig(koto, KO, 22, "A E", ["a . . d . . e . ."], { vel: 0.55, len: 1.5 }); held(reeds, 20, hC1, { vel: 0.5 }); bass.play(20, BASS_C1, { vel: 0.56 });
      sun(20, "G4", 0.6); sun(21, "D4", 0.45); sun(22, "A4", 0.5); sun(23, "E4", 0.6); beat(frame, 20, 4, ["o.....o..", "o..o..o..", "x..o..o..", "x..o..x.o"]); glock.play(23, ".:3 E6:3 B5:3", { vel: 0.5 });
      // … then the whole flock
      violin.play(24, C2, { vel: 0.86 }); (flyer === violin ? trump : flyer).play(24, oct(C2, -1), { vel: 0.7 }); if (flyer !== trump) clar.play(24, U2, { vel: 0.66 }); else clarB.play(24, U2, { vel: 0.75 });
      fig(kalimba, KA, 24, hC2, WAVE, { vel: 0.7, len: 1 }); fig(koto, KO, 24, hC2, ["a . . e . . f . d"], { vel: 0.62, len: 1 }); held(reeds, 24, hC2, { vel: 0.62 }); bass.play(24, BASS_C2, { vel: 0.7 }); bassoon.play(24, "C3:3 E3:3 G3:3 | B2:3 D3:3 G3:3 | F#2:3 A2:3 D3:3 | B2:3 E3:3 F#3:3", { vel: 0.66 });
      beat(frame, 24, 4, ["X..x..x.o", "X..x..xoo"]); beat(taiko, 24, 3, ["X.....o...o.x.o..."]); taiko.hits(27, "X.....x..o..x.xxXX", { cres: [0.85, 1.1] }); beat(shime, 24, 3, "x...x.o...x.o.oox."); shime.hits(27, "o.oox.o.oox.xxxxXX", { cres: [0.8, 1.2] }); crow.play(27, ".:7 F#5!^ B4!^", { vel: 0.8 });
      // the dance on the other side of the mountains
      trump.play(28, A1, { vel: 0.84 }); trump.play(32, A2, { vel: 0.88 }); sham.play(28, O1, { vel: 0.84 }); sham.play(32, O2, { vel: 0.88 }); clar.play(28, H1, { vel: 0.68 }); clar.play(32, H2, { vel: 0.72 }); high.play(28, D1, { vel: 0.8 }); high.play(32, D2, { vel: 0.85 });
      caws(crow, 28, { vel: 0.85 }); bass.play(28, BASS_A1, { vel: 0.72 }); bass.play(32, BASS_A2, { vel: 0.74 }); fig(off, PZ, 28, hA, OFF, { vel: 0.72 }); fig(strum, SH, 28, hA, RIFF, { vel: 0.7 });
      beat(frame, 28, 8, DAVUL); beat(taiko, 28, 7, RING); taiko.hits(35, "X.x.x.x.x.x.X.xxXX"); beat(shime, 28, 8, TICK); beat(clap, 28, 8, [".........", "x.x.x.X.."]); beat(clap2, 31, 1, "x.x.x.X.."); beat(clap2, 35, 1, "x.x.x.X..");
      sun([4, 28], "E4", 0.65); sun(24, "C5", 0.55); crash([4, 24, 28], 0.6); crash([0, 12, 20, 32], 0.5, "soft"); swell(24, 156, 0.5); swell(28, 156, 0.5); glock.note([28, 32], 0, "E6", 2, { vel: 0.5 });
    }

    if (level === 4) {
      S.tempo(172); S.meter(4.5); S.bars(40); S.volume(0.645);
      const OFF = [". b+c . c . b+c . b c"], RIFF = ["a! . b, c b! . a! c, b,", "a! . b, c b! . a! b, ."], DRIVE = ["a! a, c b . b c! . b,", "a! a, c b . c a! b, ."];
      const DAVUL = ["X.o.x.X.o", "X.o.x.Xoo"], TICK = ["o.x.o.xoo.x.x.o.x.", "o.x.o.xoo.x.x.oxx."], RING = ["X..o..x.o...X..o..", "X..o..x.o.x.X.o.x."], LEGS = "x.x.x.X..";
      const WAVE = ["a c d e d c f d c", "b c d f d c e d b"];
      const dance = (bar, o1, o2, v) => { sham.play(bar, o1, { vel: v }); sham.play(bar + 4, o2, { vel: v + 0.03 }); bass.play(bar, BASS_A1, { vel: 0.76 }); bass.play(bar + 4, BASS_A2, { vel: 0.78 }); fig(off, PZ, bar, hA, OFF, { vel: 0.74 }); if (bar) fig(strum, SH, bar, hA, RIFF, { vel: 0.72 }); caws(crow, bar, { vel: 0.85 });
        beat(frame, bar, 8, DAVUL); beat(taiko, bar, 7, RING); taiko.hits(bar + 7, "X.x.x.x.x.x.X.xxXX"); beat(shime, bar, 8, TICK); beat(clap, bar, 8, [".........", LEGS]); beat(clap2, bar + 3, 1, LEGS); beat(clap2, bar + 7, 1, LEGS); };
      // the dance, blinding
      const front = turn(trump, trump, clar, trump), beside = front === trump ? clar : trump;
      dance(0, A1, O2, 0.86); front.play(0, A1, { vel: 0.86 }); front.play(4, A2, { vel: 0.88 }); beside.play(0, H1, { vel: 0.7 }); beside.play(4, H2, { vel: 0.72 }); violin.play(4, D2, { vel: 0.72 }); if (odd) violin.play(0, D1, { vel: 0.68 }); bassoon.play(4, oct(H2, -1), { vel: 0.62 });
      // the dark song at a run
      const song = turn(violin, violin, trump, violin), shadow = song === trump ? violin : trump;
      song.play(8, B1, { vel: 1 }); song.play(12, B2, { vel: 0.96 }); if (odd) clar.play(8, oct(B1, -1), { vel: 0.8 }); else shadow.play(8, ".:9 | .:9 | .:9 | .:6 F#4 A4 B4", { vel: 0.7 }); clarB.play(8, ".:9 | .:9 | .:9 | .:6 D4 F#4 A4", { vel: 0.7 }); shadow.play(12, B2, { vel: 0.66 }); clar.play(12, oct(B2, -1), { vel: 0.8 });
      bassoon.play(8, V1, { vel: 0.78 }); bassoon.play(12, V2, { vel: 0.8 }); bass.play(8, BASS_B, { vel: 0.74 }); fig(strum, SH, 8, hB, DRIVE, { vel: 0.66 }); fig(off, PZ, 8, hB, [". . . b+c . b+c . . .", ". . . b+c . b+c . a+c a+c"], { vel: 0.72 });
      crow.play(11, ".:7 F#5!^ D5^", { vel: 0.85 }); beat(frame, 8, 8, ["X...x.X.o", "X..ox.Xoo"]); beat(taiko, 8, 7, ["X...o...x.o.X.o.x.", "X...o...x.o.X.oox."]); beat(taiko, 15, 1, "X.X.X.X.."); beat(shime, 8, 7, ["o...x.o.x...x.o.x.", "o...x.o.x.o.x.oxx."]); beat(shime, 15, 1, LEGS);
      // the sun looks at the crow; only the steps go on
      sun(16, "E4", 0.75); sun(18, "B4", 0.65); beat(clap, 16, 4, LEGS); beat(frame, 16, 4, ["x...o.o..", "o...o.x.o"]); fig(kalimba, KA, 16, "N N N N", ["a . b . c . d . .", "a . b . d . c . ."], { vel: 0.75, len: 1 }); pizz.play(16, "E2:2 B2:2 E2:2 E2:3 | E2:2 B2:2 E2:2 D3:3 | E2:2 B2:2 E2:2 E2:3 | D3:2 D3:2 D3:2 D3 C#3 A2", { vel: 0.7 });
      const caller = turn(trump, violin); caller.play(16, ".:4 E5!~2^:2 .:3 | . . D5~2^:2 E5!~2^:3 .:2 | E4! E4 G4 G4 B4 B4 D5!~2^:3 | E4! E4 G#4 G#4 B4 B4 D5 E5 F#5", { vel: 0.9 }); crow.play(17, ".:6 . D5^ D5^ | .:9 | .:9", { vel: 0.8 }); shime.hits(19, "............o.x.xx");
      // it flies straight at it
      violin.play(20, C1, { vel: 0.92 }); violin.play(24, C2, { vel: 0.95 }); trump.play(20, pass === 2 ? U1 : oct(C1, -1).replace("B3!", "B3"), { vel: 0.74 }); trump.play(24, oct(C2, -1), { vel: 0.8 }); clar.play(20, pass === 2 ? C1 : U1, { vel: 0.72 }); clar.play(24, U2, { vel: 0.74 });
      held(reeds, 20, hC, { vel: 0.66 }); fig(kalimba, KA, 20, hC, WAVE, { vel: 0.8, len: 1 }); fig(koto, KO, 20, hC, ["a . d e . . f . d", "a . c e . . d . c"], { vel: 0.7, len: 1 }); bass.play(20, BASS_C1, { vel: 0.76 }); bass.play(24, BASS_C2, { vel: 0.78 }); bassoon.play(20, "G2:3 B2:3 D3:3 | D3:3 F#3:3 A3:3 | A2:3 C#3:3 E3:3 | E3:3 G#3:3 B3:3 | C3:3 E3:3 G3:3 | B2:3 D3:3 G3:3 | F#2:3 A2:3 D3:3 | B2:3 E3:3 F#3:3", { vel: 0.72 });
      sun(20, "G4", 0.7); sun(21, "D5", 0.55); sun(22, "A4", 0.6); sun(23, "E5", 0.65); sun(24, "C5", 0.7); sun(25, "G4", 0.6); sun(26, "D5", 0.6); sun(27, "B4", 0.7);
      beat(frame, 20, 8, ["X..x..x.o", "X..x..xoo"]); beat(taiko, 20, 7, ["X.....x...o.x.o...", "X.....x.o.o.x...o."]); taiko.hits(27, "X.....x..o..x.xxXX"); beat(shime, 20, 7, ["x...x.o.o.x.o.o.x."]); shime.hits(27, "x.oox.o.oox.xxxxXX"); crow.play(27, ".:7 F#5!^ B4!^", { vel: 0.85 });
      // hop upon hop, up from the dark face
      trump.play(28, CLIMB, { vel: 0.94, cres: [0.92, 1.1] }); sham.play(28, CLIMB.replace("F#5 F#5 B5", "F#5 F#5 B4"), { vel: 0.85 }); clar.play(28, CLIMB_H, { vel: 0.74, cres: [0.85, 1.1] }); bassoon.play(28, oct(CLIMB_H, -1), { vel: 0.7 }); violin.play(28, "B4:9 | D5:9 | E5:9 | F#5:6 A5:3", { vel: 0.82, cres: [0.7, 1.2] });
      bass.play(28, BASS_CLIMB, { vel: 0.76 }); fig(strum, SH, 28, hS, DRIVE, { vel: 0.62 }); fig(off, PZ, 28, hS, OFF, { vel: 0.72 }); beat(frame, 28, 4, ["X.x.x.X.o", "X.x.x.Xoo"]); beat(taiko, 28, 3, ["X...x...x...X...x.", "X...x...x...X.x.x."]); taiko.hits(31, "X.x.x.x.x.x.X.X.X."); beat(shime, 28, 3, TICK); shime.hits(31, "x.xxx.xxx.xxX.X.X."); beat(clap, 28, 4, LEGS); beat(clap2, 28, 4, LEGS);
      // the last dance, and above it the flight
      dance(32, O1, O2, 0.88); trump.play(32, A1, { vel: 0.9 }); trump.play(36, A2, { vel: 0.94 }); clar.play(32, H1, { vel: 0.76 }); clar.play(36, H2, { vel: 0.78 }); violin.play(32, D1, { vel: 0.9 }); violin.play(36, D2, { vel: 0.95 }); bassoon.play(32, oct(H1, -1), { vel: 0.7 }); bassoon.play(36, oct(H2, -1), { vel: 0.7 }); if (odd) held(reeds, 32, hA, { vel: 0.6 }); if (pass === 2) fig(koto, KO, 32, hA, ["d . f . e . f d e"], { vel: 0.7, len: 1 });
      sun([0, 32], "E4", 0.75); sun(36, "B4", 0.7); crash([0, 20, 24, 32], 0.7); crash([8, 28, 36], 0.55, "soft"); swell(20, 172, 0.7); swell(32, 172, 0.7); glock.note([32, 36], 0, "E6", 2, { vel: 0.6 }); glock.note(24, 0, "C6", 2, { vel: 0.6 });
    }
  },
});
})();
