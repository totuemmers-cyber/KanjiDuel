/* Enma, judge of the dead: a passacaglia in C phrygian, three beats to the bar.
   The ground, C Bb Ab G F Eb Db C, takes one step down the scale in every bar and never stops: the verdict.
   Above it the chords climb while it falls, so that the two draw apart like the jaws of a gate.
   Everything grows out of one rhythm, long-short-long (3+1+2 eighths): the theme, the riff, the clappers, the drums.
   Each level is a row of 8-bar statements of the ground:  A  the theme over the ground;  A' a variation;
   B  the court falls silent, the ground moves to F minor and ends on an open G major;  A'' the theme at its fullest.
     N5  the gate:       koto and temple bell, ground falling, answers rising; the theme only half remembered
     N4  the procession: a slow drum, koto theme, horn from far away
     N3  the hearing:    the low strings take up the rhythm, violins answer
     N2  the accusation: trombone; the ground doubles its pace in A' (two steps a bar, a chase)
     N1  the sentence:   everything */
(() => {
  /* ---- Motifs: one string a bar, eighths ---- */
  const THEME = ["C4:3 Eb4 G4:2", "F4:4 Db4:2", "Eb4:3 Ab4 C5:2", "Bb4:4 G4:2", "Ab4:3 C5 F5:2", "Eb5:4 C5:2", "Ab4:3 Db5 Bb4:2", "C5:6"];
  const SUNG = THEME.map((bar) => bar.replace(/^(Bb4|Eb5):4/, "$1~2:4"));          // the theme for a player alone, with bent notes
  const SECOND = ["G4:3 C5 Eb5:2", "Db5:4 Bb4:2", "Ab4:3 Eb5 Ab5:2", "G5:4 Eb5:2", "F5:3 Ab5 C6:2", "C6:4 G5:2", "F5:3 Ab5 F5:2", "Eb5:6"];   // second voice of the chorale, over the theme an octave below
  const LAMENT = ["Eb5:6", "Eb5:2 Db5:4", "Db5:2 C5:4", "C5:2 Bb4:4", "Bb4:2 Ab4:4", "Ab4:2 G4:2 C5:2", "F5:4 Bb4:2", "C5:6"];               // sighs that hang over every bar line
  const HOLLOW = ["G3+C4:6", "Bb3+F4:6", "Eb4+Ab4:6", "Eb3+Eb4:6", "C4+F4:6", "C4+Eb4:6", "Db4+F4:6", "Eb4+G4:6"];                                             // held notes that leave the sighs their place
  const FLAMES = ["C5:2 G4 Ab4 G4 Eb4", "F4:2 Db4 Eb4 F4:2", "Eb5:2 C5 Db5 C5 Ab4", "Bb4:2 G4 Ab4 Bb4:2", "C5 Db5 C5 Ab4 F4 Ab4", "Eb4:2 C5:2 Eb5:2", "F5 Eb5 Db5 C5 Bb4 Ab4", "G4:2 C5:4"];
  const PLEA = ["Ab4:3 Bb4 C5:2", "G4:4 Bb4:2", "F4:3 G4 Ab4:2", "Eb4:6", "F4:3 Ab4 Db5:2", "C5:4 F5:2", "D5:3 Eb5 D5:2", "B4:6"];               // the tune of B
  const CHASE = ["Eb5:2 G5 Db5:2 F5", "C5:2 Eb5 Bb4:2 G4", "Ab4:2 C5 C5:2 Eb5", "F5:2 Db5 C5:3", "Eb5:2 G5 Db5:2 F5", "C5:2 Eb5 Bb4:2 G4", "Ab4:2 C5 C5:2 G5", "F5:2 Bb5 G5:3"];
  /* ---- Harmony, bar by bar: r the ground, d the contrabass, m t riff notes, abc the three upper voices ---- */
  const w = (s) => s.split(" ");
  const A = { r: w("C3 Bb2 Ab2 G2 F2 Eb2 Db2 C2"), d: w("C2 Bb1 Ab1 G1 F1 Eb2 Db2 C2"), m: w("G3 F3 Eb3 Eb3 C3 C3 Bb2 G2"), t: w("Eb3 Db3 C3 Bb2 F3 Eb3 Db3 C3"),
    a: w("G3 Bb3 C4 Bb3 C4 C4 Db4 Eb4"), b: w("C4 Db4 Eb4 Eb4 F4 G4 F4 G4"), c: w("Eb4 F4 Ab4 Bb4 Ab4 C5 Bb4 C5") };
  const B = { r: w("F3 Eb3 Db3 C3 Bb2 Ab2 G2 G2"), d: w("F2 Eb2 Db2 C2 Bb1 Ab1 G1 G1"), m: w("C4 Bb3 Ab3 Ab3 F3 F3 D3 D3"), t: w("Ab3 G3 F3 Eb3 Db3 C3 B2 F3"),
    a: w("Ab3 Bb3 Ab3 Ab3 Bb3 C4 B3 B3"), b: w("C4 Eb4 Db4 Eb4 Db4 F4 D4 F4"), c: w("F4 G4 F4 Ab4 F4 Ab4 G4 G4") };
  /* The ground at double pace: two chords a bar, eight bars = twice through. */
  const twice = (s) => [...w(s), ...w(s)];
  const FAST = { r: twice("C3 Ab2 F2 Db2"), s: twice("Bb2 G2 Eb2 C2"), d: twice("C2 Ab1 F1 Db2"), e: twice("Bb1 G1 Eb2 C2"),
    a: twice("C4 Eb4 F4 F4"), c: twice("Eb4 Ab4 Ab4 Bb4"), g: twice("Db4 Eb4 G4 G4"), h: twice("F4 Bb4 C5 C5") };

  /* ---- Tools ---- */
  const up = (x, n) => x.map((bar) => bar.replace(/([A-G][#b]?)(\d)/g, (_, a, o) => a + (Number(o) + n)));
  const fig = (H, ...shapes) => A.r.map((_, i) => shapes[i % shapes.length].replace(/[a-z]/g, (k) => H[k][i]));       // "r:3 m t:2" -> the notes of each bar
  const say = (part, bar, lines, o) => part.play(bar, lines.join(" | "), o);
  const drum = (part, bar, lines, o) => part.hits(bar, lines.join("|"), { step: lines[0].replace(/\s/g, "").length > 6 ? 0.25 : 0.5, ...o });
  const last = (x, bar) => [...x.slice(0, -1), bar];
  const GROUND = last(fig(A, "r:6"), "C2:4 G2:2"), GROUND_B = fig(B, "r:6"), WALK = last(fig(A, "r:3 r, r:2"), "C2:3 C2, G2:2");
  const DOWN = "C2! C2, C2, F2 Eb2 Db2!";                       // the end of the ground in small, back to its first note

  defineSong("enma", {
    title: "閻魔 · The Sentence", space: { size: 3.2, bright: 0.3 },
    write(S, level, pass) {
      S.meter(3);
      const odd = pass % 2 === 1, P = {};
      const part = (name, inst, o) => (P[name] = S.part(inst, o));
      part("koto", "koto", { vol: 0.8, pan: -0.3, echo: 0.35 });
      part("koto2", "koto", { vol: 0.55, pan: 0.35, echo: 0.4 });
      part("trem", "kototrem", { vol: 0.45, pan: 0.3, echo: 0.45, attack: 0.08 });
      part("cello", "cello", { vol: 0.75, pan: 0.15, echo: 0.3 });
      part("ground", "cello", { vol: 0.7, pan: 0.05, echo: 0.25 });
      part("spic", "cellospic", { vol: 0.7, pan: 0.12, echo: 0.2 });
      part("bass", "bass", { vol: 0.6, echo: 0.15 });
      part("horn", "horn", { vol: 0.7, pan: -0.25, echo: 0.45 });
      part("bone", "trombone", { vol: 0.6, pan: 0.2, echo: 0.35 });
      part("strings", "strings", { vol: 0.75, pan: -0.15, echo: 0.35 });
      part("mist", "stringtrem", { vol: 0.4, pan: 0.05, echo: 0.45, attack: 0.3, swell: true });
      part("bell", "bell", { vol: 0.6, pan: 0.1, echo: 0.5, tune: -24.7 });             // the small bell slowed down to a temple bell on C4
      part("chant", "bell", { vol: 0.3, pan: -0.4, echo: 0.5, tune: -12.7 });           // and a lighter one on C5
      part("gong", "gong", { vol: 0.6, echo: 0.4, tune: -4.8 });
      part("clap", "hyoshigi", { vol: 0.4, pan: -0.45, echo: 0.5 });
      part("odaiko", "odaiko", { vol: 0.62, echo: 0.3 });
      part("taiko", "taiko", { vol: 0.55, pan: -0.12, echo: 0.25 });
      part("shime", "shime", { vol: 0.6, pan: 0.4, echo: 0.2 });
      const { koto, koto2, trem, cello, ground, spic, bass, horn, bone, strings, mist, bell, chant, gong, clap, odaiko, taiko, shime } = P;
      const clapsIn = (bar, vel) => drum(clap, bar, ["X.....x.....", "x...x..x.xxx"], { vel, cres: [0.6, 1] });       // the clappers of the court, faster and faster

      if (level === 0) {                                                                // the gate
        S.tempo(72); S.bars(24); S.volume(1.4);
        gong.note(0, 0, null, 6, { vel: 0.45 }); odaiko.note([0, 8, 16], 0, null, 3, { vel: 0.6 }); odaiko.note([3, 11, 19], 2, null, 1, { vel: 0.35 });
        bell.note([0, 8, 16], 0, "low", 6, { vel: 0.7 }); bell.note([4, 12, 20], 0, "low", 6, { vel: 0.5 });
        clap.note(7, 1, null, 1, { vel: 0.5 }); clap.note(15, 1, null, 1, { vel: 0.5 }); clapsIn(22, 0.5);
        // the ground falls in the left hand, the right hand climbs
        say(koto, 0, ["C3+C4:4 Eb4:2", "Bb3:4 F4:2", "Ab3:3 Eb4, Ab4:2", "G3:4 Bb4:2", "F3:4 Ab4:2", "Eb3:3 G4, C5:2", odd ? "Db3:2 F5, Db5, Bb4:2" : "Db3:3 F4, Bb4:2", "C3:2 C5:4"], { vel: 0.7 });
        say(ground, 4, GROUND.slice(4), { vel: 0.4, cres: [0.6, 1] });
        // the first half of the theme, sung from the dark; the koto finishes it
        say(odd ? horn : cello, 8, up((odd ? THEME : SUNG).slice(0, 4), -1), { vel: odd ? 0.5 : 0.62, cres: [0.8, 1.05] });
        say(koto2, 8, ["C4:4 G4,:2", "Bb3:4 F4,:2", "Ab3:4 Eb4,:2", "G3:4 .:2"], { vel: 0.7 });
        say(koto, 12, pass === 2 ? FLAMES.slice(4) : SUNG.slice(4), { vel: 0.68 });
        say(bass, 8, last(fig(A, "d:6"), "C2:5 ."), { vel: 0.5 });
        // the theme whole, over the ground
        say(koto, 16, pass === 3 ? [...FLAMES.slice(0, 4), ...SUNG.slice(4)] : SUNG, { vel: 0.72 });
        say(ground, 16, GROUND, { vel: 0.5 }); say(koto2, 16, fig(A, ".:4 a,:2"), { vel: 0.6 });
        say(mist, 20, ["C5:6", "C5:6", "Bb4:6", "G4:4 .:2"], { vel: 0.4 });
        if (pass === 2) say(trem, 16, ["G4:6", "F4:6", "Ab4:6", "Bb4:6"], { vel: 0.4 });
      }

      if (level === 1) {                                                                // the procession
        S.tempo(84); S.bars(32); S.volume(1.12);
        gong.note(0, 0, null, 6, { vel: 0.6 }); bell.note([0, 8, 16, 20, 24], 0, "low", 6, { vel: 0.7 }); chant.note([3, 7, 11, 27], 2, "low", 3, { vel: 0.6 });
        const step = ["X..o..", "x..oo.", "X..o..", "x..xo."];
        drum(odaiko, [0, 4, 8, 12, 24, 28], step, { vel: 0.7 }); drum(odaiko, 16, ["X.....", "......", "x.....", "......", "X.....", "......"], { vel: 0.6 });
        drum(taiko, [8, 24], ["...xx.", "......", "...xx.", "....oo", "...xx.", "......", "...xx.", "x..xxx"], { vel: 0.7 });
        clap.note([0, 8, 24], 0, null, 1, { vel: 0.8 }); clapsIn(22, 0.75); clap.note([18, 20], 1.5, null, 1, { vel: 0.45 });
        // A: koto theme over the walking ground
        say(koto, 0, SUNG, { vel: 0.78 }); say(koto2, 0, fig(A, ".:2 a, b, .:2"), { vel: 0.65 });
        say(ground, [0, 8, 24], WALK, { vel: 0.62 }); say(bass, [0, 8, 24], fig(A, "d:5 ."), { vel: 0.55 });
        // A': the horn from far away, the koto in broken chords
        say(odd ? cello : horn, 8, up(THEME, -1), { vel: 0.66 }); say(koto, 8, fig(A, "a b c, a, c b,", "a c b, c b, a,"), { vel: 0.6 });
        say(mist, 8, fig(A, "c:6"), { vel: 0.42 });
        // B: silence in the court, the plea
        say(cello, 16, up(PLEA, -1), { vel: 0.68 }); say(bass, 16, fig(B, "d:6"), { vel: 0.5 }); say(ground, 16, GROUND_B.slice(0, 4), { vel: 0.35 });
        if (odd) say(koto2, 16, fig(B, ".:2 b, c:3"), { vel: 0.7 }); if (pass !== 1) say(trem, 16, fig(B, "c:6"), { vel: 0.42, cres: [0.7, 1.2] });
        // A'': the koto takes fire over horns
        say(koto, 24, pass === 2 ? SUNG : FLAMES, { vel: 0.8 }); say(horn, 24, HOLLOW, { vel: 0.5, cres: [0.8, 1.15] });
        say(koto2, 24, fig(A, ".:4 a b"), { vel: 0.65 }); say(strings, 24, LAMENT, { vel: 0.42, cres: [0.7, 1.1] });
      }

      if (level === 2) {                                                                // the hearing
        S.tempo(98); S.bars(32); S.volume(1.12);
        gong.note(0, 0, null, 6, { vel: 0.75 }); gong.note(24, 0, null, 6, { vel: 0.5 }); bell.note([0, 8, 16, 18, 20, 24], 0, "low", 6, { vel: 0.75 });
        drum(odaiko, [0, 4, 8, 12, 24, 28], ["X.....", "x...x.", "X.....", "x..x.."], { vel: 0.75 }); drum(odaiko, 16, ["X.....", "......", "x.....", "......", "X.....", "x.....", "X..x..", "X..xx."], { vel: 0.7 });
        const beat = ["X.....x.x...", "x.o...x.x.o.", "X.....x.x...", "x.o.o.x.xoxx"];
        drum(taiko, [0, 8, 24, 28], beat, { vel: 0.8 }); drum(taiko, [4, 12], [beat[0], beat[1], beat[0], "x..x..x.xxxx"], { vel: 0.8 }); drum(taiko, 22, ["o...o.o.o.o.", "x.o.x.x.xxxx"], { vel: 0.8, cres: [0.6, 1] });
        drum(shime, [8, 12, 24, 28], ["..o...o...o.", "..o.o.o...oo", "..o...o...o.", "..o.o.x.o.oo"], { vel: 0.8 });
        drum(clap, [0, 8, 24], ["X..xx."], { vel: 0.8 }); clapsIn(22, 0.8);
        // A: the riff of the low strings, theme in horn and cello
        say(spic, [0, 8], fig(A, "r! .  r, m r .", "r! .  r, m t r,"), { vel: 0.68 }); say(spic, 24, last(fig(A, "r! r, r, m r r,", "r! r, r, m t r,"), DOWN), { vel: 0.7 });
        say(bass, [0, 8, 24], fig(A, "d:6"), { vel: 0.62 });
        say(horn, 0, up(THEME, -1), { vel: 0.74 }); if (pass !== 1) say(cello, 0, up(THEME, -1), { vel: 0.55 }); say(koto2, 0, fig(A, ".:4 b c", ".:2 c b a:2"), { vel: 0.75 });
        // A': violins, the koto running against them
        say(strings, 8, odd ? LAMENT : FLAMES, { vel: 0.66 }); say(koto, 8, odd ? FLAMES : fig(A, "a b c b c a", "c b a b c b"), { vel: odd ? 0.8 : 0.58 }); say(horn, 8, HOLLOW, { vel: 0.5 });
        // B: the plea on the koto, cello underneath
        say(pass === 2 ? cello : koto, 16, pass === 2 ? up(PLEA, -1) : PLEA, { vel: 0.8 }); say(ground, 16, GROUND_B, { vel: 0.55, cres: [0.8, 1.2] }); say(bass, 16, fig(B, "d:6"), { vel: 0.55 });
        say(mist, 16, fig(B, "a+c:6"), { vel: 0.5, cres: [0.6, 1.3] }); say(trem, 20, PLEA.slice(4), { vel: 0.5 });
        // A'': the first trombone under it all
        say(strings, 24, THEME, { vel: 0.72 }); say(horn, 24, up(SECOND, -1), { vel: 0.62 }); say(bone, 24, ["C3:6", "Bb2:6", "Ab2:6", "G2:6", "F2:6", "Eb2:6", "Db3:6", "C3:5 ."], { vel: 0.5 });
        say(koto, 24, fig(A, ".:2 c b a b", ".:2 a b c:2"), { vel: 0.7 }); say(ground, 24, WALK, { vel: 0.55 });
      }

      const chase = (bar, lead, vel) => {                                               // the ground at double pace, brass climbing in dotted quarters
        say(spic, bar, fig(FAST, "r! r, r, s! s, s,"), { vel: 0.72 }); say(bass, bar, fig(FAST, "d:3 e:3"), { vel: 0.65 });
        say(horn, bar, fig(FAST, "a+c:3 g+h:3"), { vel: 0.62, cres: [0.85, 1.1] }); if (lead) say(lead, bar, CHASE, { vel });
      };

      if (level === 3) {                                                                // the accusation
        S.tempo(112); S.bars(32); S.volume(1.08);
        gong.note(0, 0, null, 6, { vel: 0.9 }); gong.note(24, 0, null, 6, { vel: 0.7 }); bell.note([0, 8, 16, 18, 20, 22, 24], 0, "low", 6, { vel: 0.8 });
        drum(odaiko, [0, 4, 24, 28], ["X.....", "X...x.", "X.....", "X..xx."], { vel: 0.85 }); drum(odaiko, 8, ["X..x..", "X..x..", "X..x..", "X..xx.", "X..x..", "X..x..", "X..x..", "X.xxXx"], { vel: 0.8 });
        drum(odaiko, 16, ["X.....", "......", "x..x..", "......", "X.....", "x..x..", "X..x..", "X.x.xx"], { vel: 0.8 });
        const beat = ["X..o..x.X.o.", "x.oo..x.x.oo", "X..o..x.X.o.", "x.oox.x.xoxo"], fill = "X..x.oX.xxXx";
        drum(taiko, [0, 24], beat, { vel: 0.85 }); drum(taiko, [4, 28], [beat[0], beat[1], beat[0], fill], { vel: 0.85 });
        drum(taiko, 8, ["x.ooo.x.ooo.", "x.o.oox.o.oo", "x.ooo.x.ooo.", "x.oox.x.xoxx", "x.ooo.x.ooo.", "x.o.oox.o.oo", "x.oox.x.oox.", fill], { vel: 0.75 });
        drum(taiko, 21, ["o.....o.....", "o..o..o..o..", "x.oox.oxxxxx"], { vel: 0.8, cres: [0.6, 1.1] });
        drum(shime, [0, 4, 24, 28], ["..x.o...x.oo", "..x.o.x.xoxo", "..x.o...x.oo", "..xoo.x.oxxo"], { vel: 0.8 }); drum(shime, 8, ["..xo..xo..xo", "..xo..xoo.xo", "..xo..xo..xo", "..xo.oxoxoxo", "..xo..xo..xo", "..xo..xoo.xo"], { vel: 0.75 });
        drum(clap, [0, 24], ["X..xx."], { vel: 0.9 }); clapsIn(22, 0.9);
        // A: trombone and horn, the low strings never resting
        say(spic, [0, 24], last(fig(A, "r! r, r, m! t r,"), DOWN), { vel: 0.74 }); say(bass, [0, 24], fig(A, "d:3 d d:2"), { vel: 0.66 });
        say(bone, 0, up(THEME, -1), { vel: 0.72 }); say(horn, 0, up(SECOND, -1), { vel: 0.66 }); say(mist, 0, up(fig(A, "a+b:6"), 1), { vel: 0.5 }); if (odd) say(trem, 4, THEME.slice(4), { vel: 0.6 });
        // A': the chase
        chase(8, odd ? trem : strings, 0.74); if (!odd) say(koto, 8, up(fig(FAST, "a c, a g h, g"), 1), { vel: 0.7 }); else say(mist, 8, fig(FAST, "c:3 h:3"), { vel: 0.6 });
        // B: the plea, almost alone, then the walls close in
        say(pass > 1 ? koto : cello, 16, up(PLEA, pass > 1 ? 0 : -1), { vel: 0.8 }); say(ground, 16, GROUND_B, { vel: 0.6, cres: [0.7, 1.2] }); say(bass, 16, fig(B, "d:6"), { vel: 0.55 });
        say(mist, 16, fig(B, "b+c:6"), { vel: 0.6, cres: [0.6, 1.3] }); say(trem, 20, PLEA.slice(4), { vel: 0.6, cres: [0.7, 1.1] }); say(spic, 20, fig(B, "r! r, r, r! r, r,").slice(4), { vel: 0.7, cres: [0.5, 1] });
        // A'': strings above, brass below
        say(strings, 24, THEME, { vel: 0.8 }); say(bone, 24, up(THEME, -1), { vel: 0.66 }); say(horn, 24, HOLLOW, { vel: 0.62 });
        say(mist, 24, LAMENT, { vel: 0.7 }); say(koto, 24, fig(A, "c b a b c b"), { vel: 0.62 }); say(ground, 24, last(WALK, "C2:6"), { vel: 0.6 });
      }

      if (level === 4) {                                                                // the sentence
        S.tempo(126); S.bars(32); S.volume(1);
        gong.note(0, 0, null, 6, { vel: 1 }); gong.note([8, 24], 0, null, 6, { vel: 0.8 }); bell.note([0, 4, 8, 16, 18, 20, 21, 22, 23, 24, 28], 0, "low", 6, { vel: 0.85 });
        const call = ["X.oox.X.X.oo", "x.oox.x.....", "X.oox.X.X.oo", "x.oox.xxXxxx"], fill = "X.xxX.xxXxXx";
        drum(odaiko, [0, 4, 24, 28], ["X.....X.X...", "X.......x.x.", "X.....X.X...", "X.....X.X.X."], { vel: 0.95 });
        drum(odaiko, 8, ["X..x..", "X..x..", "X..x..", "X..xx.", "X..x..", "X..x..", "X..x..", "X.xxXx"], { vel: 0.9 }); drum(odaiko, 16, ["X.....", "......", "x..xx.", "......", "X..x..", "x..x..", "X..xx.", "X....."], { vel: 0.9 });
        drum(taiko, [0, 24], call, { vel: 0.95 }); drum(taiko, [4, 28], [call[0], call[1], call[0], fill], { vel: 0.95 });
        drum(taiko, 8, ["X.ooo.X.ooo.", "x.oox.x.oox.", "X.ooo.X.ooo.", "x.oox.x.xoxx", "X.ooo.X.ooo.", "x.oox.x.oox.", "X.oxX.oxX.ox", fill], { vel: 0.85 });
        drum(taiko, 20, ["o.....o.....", "o..o..o..oo.", "x.xox.xxXxXx", "X..........."], { vel: 0.95, cres: [0.55, 1.1] });
        drum(shime, [0, 4, 24, 28], ["..x.o.x...oo", "x.xoxoxoxoxo", "..x.o.x...oo", "x.xoxoxxoxxo"], { vel: 0.9 }); drum(shime, 8, ["..xo..xo..xo", "..xo..xoxoxo", "..xo..xo..xo", "x.xo..xoxxoo", "..xo..xo..xo", "..xo..xoxoxo", "..xo..xo..xo"], { vel: 0.85 });
        drum(clap, [0, 8, 24], ["X..xx."], { vel: 1 }); clapsIn(21, 0.9); clap.note(23, 2, null, 1, { vel: 1 });
        // A: the chorale of the brass over pounding strings
        const pound = last(fig(A, "r!/r, r, r! m! t! r,", "r! r, r!/r, m! t! r,"), DOWN);
        say(spic, [0, 24], pound, { vel: 0.78 }); say(bass, [0, 24], fig(A, "d:3 d d:2"), { vel: 0.72 }); say(ground, [0, 24], last(WALK, "C2:6"), { vel: 0.66 });
        say(bone, 0, up(THEME, -1), { vel: 0.84 }); say(horn, 0, up(SECOND, -1), { vel: 0.78 }); say(mist, 4, up(fig(A, "a+b:6"), 1).slice(4), { vel: 0.66 });
        if (odd) say(strings, 4, FLAMES.slice(4), { vel: 0.75 }); else say(trem, 4, THEME.slice(4), { vel: 0.75 });
        // A': the chase; later passes give it to the koto, or begin with brass and drums alone
        chase(8, [strings, trem, null, strings][pass], 0.8); if (pass !== 2) say(koto, 8, up(fig(FAST, "a c, a g h, g"), 1), { vel: 0.75 }); else say(strings, 12, CHASE.slice(4), { vel: 0.85 });
        say(bone, 12, ["C3:3 Bb2:3", "Ab2:3 G2:3", "F2:3 Eb2:3", "Db3:3 C3:3"], { vel: 0.7 });
        // B: the hall holds its breath; at the end everything stops, one clap, and then
        say(odd ? koto : cello, 16, up(last(PLEA, "B4:3 .:3"), odd ? 0 : -1), { vel: 0.85 }); say(ground, 16, last(GROUND_B, "G2:3 .:3"), { vel: 0.66, cres: [0.7, 1.2] }); say(bass, 16, last(fig(B, "d:6"), "G1:3 .:3"), { vel: 0.6 });
        say(trem, 16, last(fig(B, "c:6"), "G4:3 .:3"), { vel: 0.6, cres: [0.7, 1.3] }); say(mist, 16, last(fig(B, "a+c:6"), "B3+G4:3 .:3"), { vel: 0.66, cres: [0.6, 1.3] });
        say(spic, 20, last(fig(B, "r! r, r, r! r, r,"), "G2! .:5").slice(4), { vel: 0.8, cres: [0.5, 1] }); say(horn, 20, ["Bb3+Db4:6", "C4+F4:6", "D4+G4:6", "D4+F4:3 .:3"], { vel: 0.7, cres: [0.6, 1.1] }); say(strings, 20, last(PLEA, "B4:3 .:3").slice(4), { vel: 0.75, cres: [0.7, 1.1] });
        // A'': the sentence
        say(bone, 24, up(THEME, -1), { vel: 0.86 }); say(horn, 24, up(SECOND, -1), { vel: 0.8 }); say(strings, 24, THEME, { vel: 0.85 }); say(strings, 24, SECOND, { vel: 0.85 });
        say(mist, 24, LAMENT, { vel: 0.9 }); say(trem, 24, THEME, { vel: 0.75 }); if (odd) say(koto, 24, fig(A, "c b a b c b"), { vel: 0.8 });
      }
    },
  });
})();
