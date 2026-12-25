/* 麒麟, the kirin: the holy beast walks on the clouds so as not to bend one blade of grass. The one gentle song: a dance in 6/8.
   G major, nearly always its yo pentatonic (G A B D E). Every phrase springs up and then stays in the air on a C sharp, the magic note, over a G that has
   not moved (A/G); it comes down on the D, light as a hoof. Three ideas, and all levels are made of them:
     THE STEP   two dotted steps up, a leap, a long note: G A B D | C#, A B C# E | D.   Harmony: G A/G A/G D/F# | Em C-G/B Am-D G ‖ G A/G A7 D | Em C-G/B Am-D G
     THE VALLEY long note first, then falling, no dots: B flat, then E flat. The bass walks down a whole octave twice, Bb A G F Eb D C F and Eb D C Bb A G F# D
     THE STREAM clarinet and oboe or flute call to each other in the rests, no drum, the water runs in the harp
   THE HOOVES: long-short long-short (x.xx.x) on kalimba, then marimba and frame drum; walking in eighths up to N3, flying in sixteenths from N2.
   Thunder is only heard behind the hills (odaiko, timpani), until one bar of N1.
     N5  dew: kalimba, vibes, harp; clarinet and flute share the tune, a drop falls from a leaf now and then
     N4  the walk: oboe, marimba and frame drum, pizzicato; horn from the next hill
     N3  the stream: the harp begins to run, in the middle the calls across the water, then the valley opens in the strings
     N2  the gallop: horn on the tune, the hooves in sixteenths; the stream again, now in the air, and the last climb home
     N1  over the clouds: at the height of the flight it lifts to E flat and floats without a sound of drums; far thunder rolls nearer, one breath, and there it is */
"use strict";
(() => {
  /* ---------------- Tunes; one step is an eighth, six to a bar ---------------- */
  const A1 = "G4:1.5 A4:.5 B4 D5!:3 | C#5:5 B4 | A4:1.5 B4:.5 C#5 E5!:3 | D5:6 | E5:1.5 D5:.5 B4 G5!:3 | E5:3 D5:2 B4 | A4:2 D5 B4:2 A4 | G4:5 .";
  const A2 = "G4:1.5 A4:.5 B4 D5!:3 | C#5:5 B4 | A4:1.5 C#5:.5 E5 G5!:3 | F#5:4 D5:2 | G5:1.5 F#5:.5 E5 B5!:3 | G5:3 E5:2 D5 | A4:2 D5 B4:2 A4 | G4:5 .";
  const B1 = "F5!:5 G5 | F5:2 D5 C5:3 | D5:5 C5 | Bb4:6 | G4:2 Bb4 Eb5!:3 | F5:2 D5 Bb4:3 | C5:2 D5 Eb5:2 G5 | F5:6";
  const B2 = "Bb4!:5 C5 | Bb4:2 G4 F4:3 | G4:2 C5 Eb5!:3 | D5:2 Bb4 G4:3 | A4:1.5 B4:.5 C#5 E5!:3 | G5:5 E5 | D5:2 E5 F#5:2 A5 | A5:6";
  // second voice below the step; and one above it, that moves while the tune hangs in the air
  const S1 = "D4:1.5 E4:.5 G4 B4:3 | A4:5 G4 | E4:1.5 G4:.5 A4 C#5:3 | A4:3 F#4:3 | G4:1.5 E4:.5 G4 B4:3 | C5:3 B4:2 G4 | E4:3 F#4:3 | D4:5 .";
  const S2 = "D4:1.5 E4:.5 G4 B4:3 | A4:5 G4 | E4:1.5 A4:.5 C#5 E5:3 | D5:4 A4:2 | B4:1.5 A4:.5 G4 G5:3 | E5:3 B4:3 | E4:3 F#4:3 | D4:5 .";
  const K1 = "B5:6 | A5:2 E5 A5:2 B5 | C#6:6 | A5:2 F#5 A5:2 B5 | B5:6 | G5:2 A5 B5:3 | C6:3 A5:3 | G5:1.5 A5:.5 B5 D6:3";
  const K2 = "B5:6 | A5:2 E5 A5:2 B5 | C#6:6 | D6:3 A5:3 | B5:3 D6:3 | E6:3 D6:2 B5 | C6:3 A5:2 F#5 | G5:1.5 A5:.5 B5 D6:3";
  // under the valley, and above it
  const V1 = "D4:6 | F4:3 A4:3 | Bb4:3 G4:3 | F4:2 G4 F4:2 D4 | Eb4:6 | D4:3 F4:3 | G4:6 | F4:2 G4 A4:3", V2 = "G4:6 | D4:6 | Eb4:3 G4:3 | D4:6 | C#4:3 E4:3 | A4:3 C#5:3 | D5:3 A4:3 | F#4:3 A4:3";
  const W1 = "Bb5:6 | A5:6 | Bb5:3 D6:3 | D6:2 C6 Bb5:3 | Bb5:3 G5:3 | Bb5:3 D6:3 | Eb6:3 C6:3 | A5:3 C6:3", W2 = "G5:6 | F5:2 G5 Bb5:3 | C6:6 | Bb5:3 D6:3 | C#6:6 | E6:3 C#6:3 | D6:6 | D6:6";
  // the calls across the stream
  const CALL = "G4:1.5 A4:.5 B4 D5!:2 . | .:6 | B4:1.5 A4:.5 G4 E5!:2 . | .:6 | E5:1.5 D5:.5 B4 G5!:3 | E5:6 | C5:2 D5 E5:3 | D5:4 .:2";
  const BACK = ".:6 | A5:1.5 B5:.5 C#6 E6!:2 . | .:6 | C#6:1.5 B5:.5 A5 E5!:2 . | .:3 B5:3 | G5:2 A5 G5:3 | A5:3 C6:3 | A5:4 .:2";
  const CLIMB = "A4:1.5 B4:.5 C#5 E5!:3 | C#5:1.5 D5:.5 E5 G5!:3 | D5:1.5 E5:.5 F#5 A5!:3 | A5:6";                              // the step, higher every bar
  const ECHO = "G5:1.5 A5:.5 B5 D6:3";

  /* ---------------- Harmony; X/Y are two chords in one bar ---------------- */
  const HA1 = "G AG AG DF Em C/GB Am/D G", HA2 = "G AG A7 D Em C/GB Am/D G", HB1 = "Bb FA Gm BF Eb BD Cm F", HB2 = "Eb BD Cm GmB A AG DF D", HC = "G AG G AG Em C Am D", HOME = "Em C/GB Am/D G";
  //   a-h: harp, marimba, kalimba, from the bass note up | r s contrabass, root and its partner | t u timpani | held strings
  const CHORDS = {
    G: ["G2 D3 G3 B3 D4 G4 B4 D5 G1 D2 G2 D3", "B3+D4+G4"], AG: ["G2 E3 A3 C#4 E4 A4 C#5 E5 G1 E2 G2 A2", "A3+C#4+E4"], DF: ["F#2 D3 A3 D4 F#4 A4 D5 F#5 F#1 D2 F#2 D3", "A3+D4+F#4"],
    Em: ["E2 B2 G3 B3 E4 G4 B4 E5 E1 B1 E2 B2", "G3+B3+E4"], C: ["C3 E3 G3 C4 E4 G4 C5 E5 C2 G1 C3 G2", "G3+C4+E4"], GB: ["B2 D3 G3 B3 D4 G4 B4 D5 B1 D2 B2 G2", "G3+B3+D4"],
    Am: ["A2 E3 A3 C4 E4 A4 C5 E5 A1 E2 A2 E3", "A3+C4+E4"], D: ["D3 F#3 A3 D4 F#4 A4 D5 F#5 D2 A1 D3 A2", "A3+D4+F#4"], A7: ["C#3 E3 A3 C#4 E4 G4 C#5 E5 C#2 E2 A2 E3", "G3+C#4+E4"], A: ["A2 E3 A3 C#4 E4 A4 C#5 E5 A1 E2 A2 E3", "A3+C#4+E4"],
    Bb: ["Bb2 F3 Bb3 D4 F4 Bb4 D5 F5 Bb1 F2 Bb2 F2", "Bb3+D4+F4"], FA: ["A2 F3 A3 C4 F4 A4 C5 F5 A1 C2 A2 F2", "A3+C4+F4"], Gm: ["G2 D3 Bb3 D4 G4 Bb4 D5 G5 G1 D2 G2 D3", "Bb3+D4+G4"], BF: ["F2 D3 F3 Bb3 D4 F4 Bb4 D5 F1 Bb1 F2 Bb2", "Bb3+D4+F4"],
    Eb: ["Eb3 G3 Bb3 Eb4 G4 Bb4 Eb5 G5 Eb2 Bb1 Eb3 Bb2", "G3+Bb3+Eb4"], BD: ["D3 F3 Bb3 D4 F4 Bb4 D5 F5 D2 Bb1 D3 Bb2", "F3+Bb3+D4"], Cm: ["C3 G3 C4 Eb4 G4 C5 Eb5 G5 C2 G1 C3 G2", "G3+C4+Eb4"], F: ["F2 C3 A3 C4 F4 A4 C5 F5 F1 C2 F2 C3", "A3+C4+F4"], GmB: ["Bb2 D3 G3 Bb3 D4 G4 Bb4 D5 Bb1 D2 Bb2 G2", "G3+Bb3+D4"],
  };
  for (const c of Object.values(CHORDS)) c[0] = c[0].split(" ");
  const SIXTEENTH = { step: 0.25 };
  // harp runs, sixteenths, one bar: up through the long notes of the tune
  const RUN = { AG: "A3 C#4 E4 A4 B4 C#5 E5 A5 B5 C#6 E6 -", D: "D4 F#4 A4 D5 E5 F#5 A5 D6 E6 F#6 A6 -", G: "G3 B3 D4 G4 A4 B4 D5 G5 A5 B5 D6 -", DOWN: "D6 B5 A5 G5 E5 D5 B4 A4 G4 E4 D4 -" };

  /* ---------------- Helpers ---------------- */
  const oct = (text, n) => text.replace(/([A-G][#b]?)(\d)/g, (_, k, o) => k + (Number(o) + n));
  const cut = (text, from, to) => text.split(" | ").slice(from, to).join(" | ");
  const sing = (text) => text.replace(/C#5:5/g, "C#5~:5").replace(/F5!:5/, "F5!~2:5");                      // a lone player slides up to the magic note
  /* One figure to a bar, the letters standing for the notes of its chord; several figures take turns. With two chords in a bar the bass keeps to the roots. */
  const fig = (part, bar, harmony, shapes, o = {}) => harmony.split(" ").forEach((pair, i, all) => {
    const [x, y] = pair.split("/"), [from, to] = o.grow || [1, 1], list = [].concat(shapes), step = o.step || 0.5; let at = 0;
    const read = (word, name) => word.replace(/[a-hr-u]/g, (c) => CHORDS[name][0]["abcdefghrstu".indexOf(y ? { s: "r", u: "t" }[c] || c : c)]);
    const text = list[i % list.length].split(" ").map((word) => {
      const [body, n = 1] = word.split(":"), half = (1.5 - at) / step; at += step * n;
      if (y && half > 0.01 && n > half + 0.01) return `${read(body, x)}:${half} ${read(body, y)}:${n - half}`;               // the second chord strikes again
      return read(word, y && half < 0.01 ? y : x);
    }).join(" ");
    part.play(bar + i, text, { ...o, vel: (o.vel || 0.65) * (from + (to - from) * i / Math.max(1, all.length - 1)) });
  });
  const hold = (part, bar, harmony, o = {}) => harmony.split(" ").forEach((pair, i, all) => {
    const [from, to] = o.grow || [1, 1], cs = pair.split("/");
    part.play(bar + i, cs.map((c) => `${CHORDS[c][1]}:${6 / cs.length}`).join(" "), { ...o, vel: (o.vel || 0.6) * (from + (to - from) * i / Math.max(1, all.length - 1)) });
  });
  /* A part is opened with its first note, so that no level loads an instrument it does not play. */
  const players = (S, book, tune = 0) => Object.fromEntries(Object.entries(book).map(([key, [inst, vol, pan, echo, more = {}]]) => {
    let p; const act = (how) => (...x) => (p = p || S.part(inst, { vol, pan, echo, ...more, tune: (more.tune || 0) + tune }))[how](...x);
    return [key, { play: act("play"), hits: act("hits"), note: act("note") }];
  }));
  const drum = (part, bar, count, patterns, o = {}) => { for (let i = 0; i < count; i++) part.hits(bar + i, [].concat(patterns)[i % [].concat(patterns).length], { step: 0.25, ...o }); };
  const swellTo = (cymbal, bar, bpm, vel) => cymbal.note(0, bar * 3 - 2 * bpm / 60, "swell", 3, { vel });           // rises for two seconds into this bar
  /* Thunder behind the hills: a roll that comes and goes over some bars. */
  const thunder = (part, bar, bars, step, from, to) => { const n = bars * 3 / step; for (let i = 0; i < n; i++) { const x = i / (n - 1); part.note(bar, i * step, null, 1, { vel: (from + (to - from) * x) * (i % 3 ? 0.85 : 1) }); } };
  const roll = (timp, bar, note, bars, step, from, to) => timp.play(bar, Array(Math.round(bars * 3 / step)).fill(note).join(" "), { step, vel: 1, cres: [from, to] });
  const SMALL = { tune: 5 };

  /* ---------------- N5: dew ---------------- */
  const dew = (S, p) => {
    S.tempo(87); S.meter(3); S.bars(32); S.volume(1.04);
    const { hooves, vibes, harp, clar, flute, drop, pad, odaiko } = players(S, {
      hooves: ["kalimba", 0.6, 0.3, 0.35], vibes: ["vibes", 0.45, -0.3, 0.4], harp: ["harp", 0.6, -0.2, 0.35], clar: ["clarinet", 0.8, 0.08, 0.4], flute: ["flute", 0.7, 0.2, 0.45],
      drop: ["glock", 0.3, 0.5, 0.55], pad: ["strings", 0.3, -0.1, 0.45, { attack: 0.5, release: 1 }], odaiko: ["odaiko", 0.5, 0, 0.6] });
    const WALK = ["d . f e . f", "d . f e . g"], LEFT = ["a:6", "a:3 b:3"], RING = "c+g:6", RING2 = "e:3 f:3";
    // the first steps through the wet grass
    fig(hooves, 0, "G AG G AG", WALK, { vel: 0.6, grow: [0.8, 1] }); fig(vibes, 0, "G AG G AG", RING, { vel: 0.5 }); harp.play([0, 2], "G2:3 D3:3 | G2:3 E3:3", { vel: 0.5 });
    drop.note(1, 0, "C#6", 3, { vel: 0.45 }); drop.note(3, 1.5, "E6", 3, { vel: 0.4 }); (p % 2 ? clar : flute).play(2, p % 2 ? ".:3 D5,:3 | C#5,:5 ." : ".:3 D5,:3 | E5,:5 .", { vel: 0.6 });
    // the step: clarinet, then flute; others in the repeats
    const [one, two, three] = [[clar, flute, flute], [flute, clar, clar], [hooves, flute, clar], [clar, hooves, flute]][p], loud = (who, v) => (who === hooves ? 0.95 : v), voice = (who, t) => (who === hooves ? t : sing(t));
    one.play(4, voice(one, A1), { vel: loud(one, 0.72) }); two.play(12, voice(two, A2), { vel: loud(two, 0.74) });
    if (one !== hooves) fig(hooves, 4, HA1, WALK, { vel: 0.55 }); if (two !== hooves) fig(hooves, 12, HA2, WALK, { vel: 0.58 });
    [[one, A1, HA1, 4], [two, A2, HA2, 12]].forEach(([who, tune, harmony, bar]) => { if (who === hooves) { vibes.play(bar, tune, { vel: 0.72 }); hold(pad, bar, harmony, { vel: 0.5 }); } else fig(vibes, bar, harmony, ["c+g:6", ".:3 e:3"], { vel: 0.48 }); }); fig(harp, 4, `${HA1} ${HA2}`, LEFT, { vel: 0.55 });
    if (two !== hooves) hold(pad, 16, HOME, { vel: 0.5 }); if (two === flute) clar.play(12, S2, { vel: 0.45 });
    drop.note([5, 13], 1.5, "E6", 3, { vel: 0.42 }); drop.note(7, 1.5, "A6", 3, { vel: 0.35 }); drop.play(11, `.:3 ${"B5:1 D6:2"}`, { vel: 0.4 });
    // the valley: no hooves; harp and vibes only, a cloud passes
    three.play(20, `${sing(cut(B1, 0, 7))} | F#5:6`, { vel: 0.72 }); fig(harp, 20, "Bb FA Gm BF Eb BD Cm D", ["a:2 c e:3", "a:2 c f e:2"], { vel: 0.55 }); fig(vibes, 20, "Bb FA Gm BF Eb BD Cm D", ".:3 d+f:3", { vel: 0.45 }); fig(pad, 24, "Eb BD Cm D", "c+e:6", { vel: 0.5 });
    drop.note(23, 1.5, "D6", 3, { vel: 0.4 }); thunder(odaiko, 27, 1, 0.125, 0.16, 0.32); odaiko.note(0, 0, null, 3, { vel: 0.5 });
    // and home
    flute.play(28, cut(A2, 4, 8), { vel: 0.72 }); clar.play(28, cut(S2, 4, 8), { vel: 0.55 }); fig(hooves, 28, HOME, WALK, { vel: 0.58 }); fig(vibes, 28, HOME, RING2, { vel: 0.48 }); fig(harp, 28, HOME, LEFT, { vel: 0.55 }); hold(pad, 28, HOME, { vel: 0.5, grow: [1, 0.8] }); drop.note(31, 1.5, "D6", 3, { vel: 0.38 });
  };

  /* ---------------- N4: the walk ---------------- */
  const walk = (S, p) => {
    S.tempo(102); S.meter(3); S.bars(36); S.volume(1);
    const { hooves, mar, vibes, harp, oboe, clar, flute, horn, pad, line, pizz, bass, frame, small, odaiko, drop } = players(S, {
      hooves: ["kalimba", 0.5, 0.4, 0.3], mar: ["marimba", 0.52, 0.25, 0.28], vibes: ["vibes", 0.42, -0.35, 0.4], harp: ["harp", 0.5, -0.3, 0.32], oboe: ["oboe", 0.7, 0.05, 0.4], clar: ["clarinet", 0.7, -0.1, 0.38], flute: ["flute", 0.74, 0.2, 0.42], horn: ["horn", 0.65, -0.2, 0.5],
      pad: ["strings", 0.28, -0.1, 0.42, { attack: 0.3, release: 0.8 }], line: ["strings", 0.6, 0.1, 0.4, { attack: 0.08 }], pizz: ["pizz", 0.6, 0.1, 0.25], bass: ["bass", 0.75, 0, 0.2, { attack: 0.05 }], frame: ["framedrum", 0.6, 0, 0.3], small: ["framedrum", 0.4, 0.35, 0.3, SMALL], odaiko: ["odaiko", 0.5, 0, 0.55], drop: ["glock", 0.28, 0.5, 0.5] });
    const HOOF = ["c . e d . e", "c . f e . d"], LOW = ["a:3 b:3", "a:6"], all = `G AG G AG ${HA1} ${HA2} ${HB1} ${HB2}`;
    // it comes over the hill
    fig(mar, 0, `G AG G AG ${HA1} ${HA2}`, HOOF, { vel: 0.62 }); fig(pizz, 0, all, LOW, { vel: 0.62 }); fig(bass, 4, `${HA1} ${HA2} ${HB1} ${HB2}`, "r:5 s", { vel: 0.55 });
    drum(frame, 0, 20, ["x...o.o.....", "x.....o...o."], { vel: 0.95 }); drum(small, 4, 16, ["............", "....o...x.o."], { vel: 0.8 }); horn.play(2, "D4:3 G4:3 | A4:5 .", { vel: 0.55 }); if (p % 2) flute.play(1, "E5,:1.5 B5,:.5 C#6, E6,:3", { vel: 0.5 });
    // the step
    const [one, two] = [[oboe, flute], [flute, oboe], [clar, oboe], [oboe, clar]][p];
    one.play(4, sing(A1), { vel: 0.74 }); two.play(12, sing(A2), { vel: 0.76 }); if (two === clar) horn.play(12, oct(S2, -1), { vel: 0.48 }); else clar.play(12, S2, { vel: 0.48 });
    if (one !== clar) clar.play(8, cut(S1, 4, 8), { vel: 0.46 }); vibes.play([11, 19], ECHO, { vel: 0.5 }); fig(vibes, 4, "G AG AG DF Em", ".:3 g:3", { vel: 0.45 });
    fig(harp, 12, HA2, [".:3 e f g", ".:3 g f e"], { vel: 0.5 }); fig(pad, 4, HA1, "c+e:6", { vel: 0.5 }); hold(pad, 12, HA2, { vel: 0.52 }); drop.note([5, 13], 1.5, "E6", 3, { vel: 0.4 }); drop.note([9, 17], 1.5, "D6", 3, { vel: 0.35 });
    // the valley: warm strings, then the horn below; the kalimba takes the steps
    const [low, high] = [[line, line], [clar, line], [line, flute], [flute, line]][p];
    low.play(20, low === line ? B1 : sing(B1), { vel: 0.7 }); horn.play(20, V1, { vel: 0.48 }); (p % 2 ? clar : horn).play(28, p % 2 ? V2 : cut(V2, 0, 8), { vel: 0.5 }); high.play(28, B2, { vel: 0.74 }); if (p > 1) vibes.play(28, W2.replace("E6:3 C#6:3", "E6:6"), { vel: 0.45 });
    fig(harp, 20, `${HB1} ${HB2}`, ["a:2 c d f e", "a:2 c e g f"], { vel: 0.56 }); fig(hooves, 20, HB1, ["d:2 f:3 .", "e:2 g:3 ."], { vel: 0.55 }); fig(mar, 28, HB2, "c:2 e d:3", { vel: 0.6, grow: [0.85, 1.1] }); hold(pad, 20, `${HB1} ${HB2}`, { vel: 0.5 });
    drum(frame, 20, 8, ["x...........", "x.....o...o."], { vel: 0.85 }); drum(frame, 28, 7, ["x...o.o.....", "x...o.o...o."], { vel: 0.95 }); frame.hits(35, "x...o.x.o.oo", { cres: [0.8, 1] }); drum(small, 28, 8, ["............", "....o...x.o."], { vel: 0.8 });
    odaiko.note([0, 20, 28], 0, null, 3, { vel: 0.5 }); thunder(odaiko, 27, 1, 0.125, 0.18, 0.36); thunder(odaiko, 34, 1, 0.125, 0.3, 0.16);
  };

  /* ---------------- N3: the stream ---------------- */
  const stream = (S, p) => {
    S.tempo(120); S.meter(3); S.bars(40); S.volume(0.94);
    const { hooves, mar, vibes, harp, oboe, clar, flute, horn, pad, line, second, pizz, bass, frame, small, odaiko, timp, drop } = players(S, {
      hooves: ["kalimba", 0.5, 0.4, 0.3], mar: ["marimba", 0.46, 0.3, 0.25], vibes: ["vibes", 0.42, -0.4, 0.36], harp: ["harp", 0.47, -0.35, 0.28], oboe: ["oboe", 0.8, 0.05, 0.36], clar: ["clarinet", 0.85, -0.12, 0.34], flute: ["flute", 0.88, 0.22, 0.38], horn: ["horn", 0.62, -0.2, 0.42],
      pad: ["strings", 0.3, -0.1, 0.36, { attack: 0.2, release: 0.6 }], line: ["strings", 0.72, 0.1, 0.34, { attack: 0.05 }], second: ["strings", 0.46, 0.3, 0.36, { attack: 0.06 }], pizz: ["pizz", 0.62, 0.12, 0.22], bass: ["bass", 0.9, 0, 0.18], frame: ["framedrum", 0.7, 0, 0.28], small: ["framedrum", 0.5, 0.38, 0.28, SMALL], odaiko: ["odaiko", 0.6, 0, 0.5], timp: ["timpani", 0.4, -0.05, 0.45], drop: ["glock", 0.28, 0.5, 0.45] });
    const HOOF = ["b . d c . d", "b . e d . c"], WATER = ["a . c d e f g f e d c d", "a . c e f g h g f e d c"];
    // the step, clarinet or oboe over the marimba, then flute and strings together
    fig(mar, 0, `${HA1} ${HA2}`, HOOF, { vel: 0.64 }); fig(pizz, 0, `${HA1} ${HA2}`, ["a:3 c:3", "a:3 b:2 c"], { vel: 0.6 }); fig(bass, 0, `${HA1} ${HA2}`, ["r:5 s", "r:3 s:3"], { vel: 0.6 }); hold(pad, 0, `${HA1} ${HA2}`, { vel: 0.54 });
    drum(frame, 0, 15, ["X...o.x...o.", "X...o.x...oo"], { vel: 0.8 }); drum(small, 0, 15, ["........o...", "..o.o...x.o."], { vel: 0.8 }); frame.hits(15, "X...o.x.....", { vel: 0.9 });
    const [one, two] = [[oboe, flute], [clar, oboe], [flute, oboe], [oboe, clar]][p];
    one.play(0, sing(A1), { vel: 0.76 }); (one === clar ? horn : clar).play(0, S1, { vel: 0.48 }); vibes.play(7, ECHO, { vel: 0.55 }); fig(harp, 0, HA1, [".:3 e f g", ".:3 g f e"], { vel: 0.55 });
    two.play(8, A2, { vel: 0.74 }); line.play(8, A2, { vel: 0.6 }); horn.play(8, S2.replace("G5:3 | E5:3", "G4:3 | C4:3"), { vel: 0.5 }); fig(harp, 8, HA2, ["a:2 c e f g", "a:2 c g f e"], { vel: 0.56 }); if (p > 1) vibes.play(8, K2, { vel: 0.48 }); else vibes.play(15, ECHO, { vel: 0.55 });
    drop.note([1, 9], 1.5, "E6", 3, { vel: 0.42 }); drop.note([4, 12], 1.5, "B6", 3, { vel: 0.32 });
    // calls across the water, no drum
    const [near, far] = [[clar, flute], [clar, oboe], [oboe, flute], [clar, flute]][p], reach = far === oboe ? BACK.replace("E6!", "A5!") : BACK;
    near.play(16, CALL, { vel: 0.72 }); far.play(16, reach, { vel: 0.66 }); fig(harp, 16, HC, WATER, { ...SIXTEENTH, vel: 0.55 }); fig(vibes, 16, HC, "c+g:6", { vel: 0.5 }); fig(hooves, 16, HC, ["d:2 f:3 .", "d:2 g:3 ."], { vel: 0.55 });
    bass.play(16, "G1:24", { vel: 0.45 }); fig(bass, 20, "Em C Am D", "r:6", { vel: 0.5 }); hold(pad, 20, "Em C Am D", { vel: 0.5, grow: [0.8, 1.1] }); drop.note([17, 19], 1.5, "C#7", 3, { vel: 0.3 }); roll(timp, 22, "D3", 2, 0.125, 0.16, 0.42);
    // the valley opens: strings, horn under them; at the end it climbs back to the meadow
    const top = p === 1 ? clar : line; top.play(24, B1, { vel: 0.84 }); horn.play(24, V1, { vel: 0.56 }); if (p === 2) flute.play(24, W1, { vel: 0.5 });
    line.play(32, B2, { vel: 0.9, cres: [0.92, 1.1] }); horn.play(32, V2, { vel: 0.58, cres: [0.9, 1.15] }); (p === 3 ? oboe : flute).play(32, p === 3 ? W2.replace("E6:3 C#6:3", "C#6:6") : W2, { vel: 0.52 }); second.play(36, "C#4+E4:6 | A4+C#5:6 | F#4+D5:6 | F#4+D5:6", { vel: 0.55, cres: [0.85, 1.15] });
    fig(harp, 24, `${HB1} ${HB2}`, ["a . c . d e f . e . d .", "a . c . e f g . f . e ."], { ...SIXTEENTH, vel: 0.58, grow: [0.9, 1.08] }); fig(pizz, 24, `${HB1} ${HB2}`, ["a:6", "a:3 b:3"], { vel: 0.6 }); fig(bass, 24, `${HB1} ${HB2}`, ["r:5 s", "r:3 s:3"], { vel: 0.62 }); fig(mar, 32, HB2, "b:2 d c:3", { vel: 0.64, grow: [0.85, 1.1] }); hold(pad, 24, `${HB1} ${HB2}`, { vel: 0.54, grow: [0.9, 1.1] });
    drum(frame, 24, 8, ["X.....x.....", "X.....x...o."], { vel: 0.85 }); drum(frame, 32, 8, ["X...o.x...o.", "X...o.x...oo"], { vel: 0.92 }); drum(small, 32, 8, ["........o...", "..o.o...x.o."], { vel: 0.85 });
    odaiko.note([0, 8, 24, 32], 0, null, 3, { vel: 0.62 }); fig(timp, 32, HB2, ["t:6", "t:3 u:3"], { vel: 0.5 }); thunder(odaiko, 38, 2, 0.125, 0.18, 0.42);
  };

  /* ---------------- N2: the gallop ---------------- */
  const gallop = (S, p) => {
    S.tempo(139.5); S.meter(3); S.bars(48); S.volume(0.86);
    const { hooves, mar, vibes, harp, oboe, clar, flute, horn, lead, pad, line, second, pizz, bass, frame, small, odaiko, timp, drop, cymbal } = players(S, {
      hooves: ["kalimba", 0.55, 0.4, 0.3], mar: ["marimba", 0.48, 0.32, 0.22], vibes: ["vibes", 0.42, -0.42, 0.34], harp: ["harp", 0.5, -0.38, 0.25], oboe: ["oboe", 0.7, 0.05, 0.34], clar: ["clarinet", 0.8, -0.12, 0.32], flute: ["flute", 0.85, 0.25, 0.36], horn: ["horn", 0.9, -0.18, 0.36], lead: ["horn", 1.25, -0.05, 0.36],
      pad: ["strings", 0.3, -0.1, 0.32, { attack: 0.12, release: 0.5 }], line: ["strings", 0.85, 0.1, 0.32], second: ["strings", 0.52, 0.32, 0.34], pizz: ["pizz", 0.58, 0.12, 0.2], bass: ["bass", 1, 0, 0.16], frame: ["framedrum", 0.8, -0.05, 0.24], small: ["framedrum", 0.6, 0.38, 0.25, SMALL], odaiko: ["odaiko", 0.65, 0, 0.42], timp: ["timpani", 0.5, -0.05, 0.36], drop: ["glock", 0.26, 0.5, 0.42], cymbal: ["cymbal", 0.24, 0.25, 0.4] });
    const FLY = ["b . d c . d e . d c . d", "b . d c . d f . e d . c"], RIPPLE = ["a:2 c e g f", "a:2 d f h g"], STEP = ["a:2 c b:3", "a:3 c:2 b"], RIDE = ["r:3 s:3", "r:3 s:2 r"];
    const A = `${HA1} ${HA2}`, B = `${HB1} ${HB2}`, DRUM = ["X.oo.ox...o.", "X.oo.ox.o..o"], REPLY = ["............", "....o...x.oo"];
    // off it goes: horn first, then strings with the horn below
    fig(mar, 0, `${A} ${B}`, FLY, { ...SIXTEENTH, vel: 0.62 }); fig(pizz, 0, `${A} ${B}`, STEP, { vel: 0.62 }); fig(bass, 0, `${A} ${B}`, RIDE, { vel: 0.66 }); hold(pad, 0, `${A} ${B}`, { vel: 0.56 });
    drum(frame, 0, 31, DRUM, { vel: 0.92 }); drum(small, 0, 31, REPLY, { vel: 0.85 }); fig(timp, 0, `${A} ${B}`, "t:6", { vel: 0.55 }); odaiko.note([0, 8, 16, 24, 40], 0, null, 3, { vel: 0.68 });
    const [one, over] = [[lead, flute], [line, oboe], [lead, oboe], [clar, flute]][p];
    one.play(0, one === lead ? oct(A1, -1) : A1, { vel: 0.84 }); if (one === clar) horn.play(0, oct(A1, -1), { vel: 0.55 }); over.play(0, over === oboe ? K1.replace("D6:3", "B5:3") : K1, { vel: 0.52 }); if (one !== clar) clar.play(0, S1, { vel: 0.5 });
    line.play(8, A2, { vel: 0.8 }); horn.play(8, oct(A2, -1), { vel: 0.68 }); (p % 2 ? oboe : flute).play(8, p % 2 ? A2 : K2, { vel: p % 2 ? 0.6 : 0.6 }); clar.play(8, S2, { vel: 0.54 });
    fig(harp, 0, HA1, [".:3 e f g", ".:3 g f e"], { vel: 0.55 }); fig(harp, 8, HA2, RIPPLE, { vel: 0.6 }); harp.play([9], RUN.AG, { ...SIXTEENTH, vel: 0.5, cres: [0.7, 1.05] }); drop.note([1, 9], 1.5, "E6", 3, { vel: 0.45 }); drop.note([4, 12], 1.5, "B6", 3, { vel: 0.35 }); vibes.play([15], ECHO, { vel: 0.55 });
    // the valley from above
    const sky = [flute, flute, oboe, flute][p], deep = [line, lead, clar, line][p]; deep.play(16, deep === lead ? oct(B1, -1) : B1, { vel: 0.8 }); if (deep === clar) second.play(16, B1, { vel: 0.6 }); (deep === lead ? clar : horn).play(16, V1, { vel: 0.62 }); sky.play(16, sky === oboe ? W1.replace(/D6/g, "Bb5").replace("Bb5:2 C6 Bb5:3", "Bb5:6") : W1, { vel: 0.55 });
    line.play(24, B2, { vel: 0.84, cres: [0.92, 1.1] }); horn.play(24, V2, { vel: 0.68, cres: [0.9, 1.15] }); flute.play(24, W2, { vel: 0.6 }); second.play(28, "C#4+E4:6 | A4+C#5:6 | F#4+D5:6 | F#4+D5:6", { vel: 0.62, cres: [0.85, 1.15] }); clar.play(28, CLIMB.replace("A5:6", "D5:6").replace("A5!:3", "D5:3"), { vel: 0.5 });
    fig(harp, 16, B, RIPPLE, { vel: 0.64, grow: [0.9, 1.08] }); cymbal.note([16, 40], 0, "soft", 3, { vel: 0.6 });
    // it hangs in the air: hooves of glass, the calls, thunder far behind
    frame.hits(31, "X.ooxoX.....", { vel: 0.9 }); const [near, far] = [[oboe, flute], [clar, oboe], [lead, flute], [clar, flute]][p];
    near.play(32, near === lead ? oct(CALL, -1) : CALL, { vel: 0.74 }); far.play(32, far === oboe ? BACK.replace("E6!", "A5!") : BACK, { vel: 0.68 }); fig(hooves, 32, HC, ["e . g f . g h . g f . g", "e . f g . h g . f e . f"], { ...SIXTEENTH, vel: 0.55 }); fig(vibes, 32, HC, "c+g:6", { vel: 0.52 }); fig(harp, 32, HC, ["a:3 c:3", "a:3 b:3"], { vel: 0.55 });
    drop.note([33, 35], 1.5, "C#7", 3, { vel: 0.32 }); drop.note(36, 1.5, "B6", 3, { vel: 0.32 }); bass.play(32, "G1:24", { vel: 0.45 }); fig(bass, 36, "Em C Am D", ["r:6", "r:6", "r:3 r:3", "r:2 r r:2 r"], { vel: 0.58, grow: [0.85, 1.1] }); hold(pad, 36, "Em C Am D", { vel: 0.56, grow: [0.8, 1.2] });
    thunder(odaiko, 34, 1, 0.25, 0.22, 0.36); thunder(odaiko, 35, 1, 0.25, 0.34, 0.18); roll(timp, 38, "D3", 2, 0.125, 0.18, 0.55); drum(frame, 38, 2, ["o.....o...o.", "o.oo.ox.xxxx"], { vel: 0.9 }); swellTo(cymbal, 40, 139.5, 0.6);
    // the second half of the step once more, all together
    fig(mar, 40, HA2, FLY, { ...SIXTEENTH, vel: 0.68 }); fig(pizz, 40, HA2, STEP, { vel: 0.66 }); fig(bass, 40, HA2, RIDE, { vel: 0.72 }); hold(pad, 40, HA2, { vel: 0.62 }); fig(harp, 40, HA2, RIPPLE, { vel: 0.66 }); fig(timp, 40, HA2, ["t:3 u:3", "t:2 t u:3"], { vel: 0.62 });
    drum(frame, 40, 8, DRUM, { vel: 0.98 }); drum(small, 40, 8, REPLY, { vel: 0.95 }); line.play(40, A2, { vel: 0.88 }); horn.play(40, oct(A2, -1), { vel: 0.8 }); flute.play(40, K2, { vel: 0.68 }); clar.play(40, S2, { vel: 0.6 }); if (p > 1) oboe.play(40, A2, { vel: 0.6 }); harp.play(41, RUN.AG, { ...SIXTEENTH, vel: 0.55, cres: [0.7, 1.05] }); harp.play(43, RUN.D, { ...SIXTEENTH, vel: 0.55, cres: [0.7, 1.05] }); drop.note([41, 44], 1.5, "E6", 3, { vel: 0.45 }); vibes.play(47, ECHO, { vel: 0.6 });
  };

  /* ---------------- N1: over the clouds ---------------- */
  const clouds = (S, p) => {
    S.tempo(159); S.meter(3); S.bars(60); S.volume(0.79);
    const book = {
      hooves: ["kalimba", 0.6, 0.4, 0.32], mar: ["marimba", 0.46, 0.34, 0.2], mar2: ["marimba", 0.58, -0.32, 0.2], vibes: ["vibes", 0.45, -0.42, 0.34], harp: ["harp", 0.52, -0.38, 0.24], oboe: ["oboe", 0.75, 0.05, 0.32], clar: ["clarinet", 0.8, -0.12, 0.3], flute: ["flute", 0.9, 0.25, 0.34], horn: ["horn", 1.1, -0.18, 0.34],
      pad: ["strings", 0.32, -0.1, 0.3, { attack: 0.1, release: 0.5 }], line: ["strings", 1.15, 0.1, 0.3], second: ["strings", 0.62, 0.32, 0.32], pizz: ["pizz", 0.6, 0.12, 0.18], bass: ["bass", 1.15, 0, 0.15], frame: ["framedrum", 0.8, -0.05, 0.22], small: ["framedrum", 0.68, 0.38, 0.22, SMALL], odaiko: ["odaiko", 0.85, 0, 0.38], timp: ["timpani", 0.62, -0.05, 0.32], drop: ["glock", 0.28, 0.5, 0.4], cymbal: ["cymbal", 0.34, 0.25, 0.36] };
    const { mar, mar2, vibes, harp, oboe, clar, flute, horn, pad, line, second, pizz, bass, frame, small, odaiko, timp, drop, cymbal } = players(S, book), up = players(S, book, -4);      // up: E flat, above the clouds
    const FLY = ["b . d c . d e . d c . d", "b . d c . d f . e d . c"], FLY2 = ["b c d c e d f e d c e d", "b c d e f e d c d e d c"], ANSWER = [".:4 g .:3 f .:3", ".:4 f .:3 g .:3"], RIPPLE = ["a c e g f e", "a d f h g f"], STEP = ["a . c b . c", "a . d c . b"], RIDE = ["r:2 r s:3", "r:2 r s:2 r"], KNOCK = ["t:6", "t:3 u:3"];
    const DRUM = ["X.oo.ox.oo.o", "X.oo.ox.ox.o", "X.oo.ox.oo.o", "X.ox.ox.oxoo"], REPLY = ["........o...", "....o...x.oo"];
    // the step in full flight: strings and horn
    fig(mar, 0, `${HA1} ${HA2}`, FLY, { ...SIXTEENTH, vel: 0.66 }); fig(pizz, 0, `${HA1} ${HA2}`, ["a:3 c:3", "a:3 b:2 c"], { vel: 0.64 }); fig(bass, 0, `${HA1} ${HA2}`, ["r:3 s:3", "r:2 r s:3"], { vel: 0.7 }); hold(pad, 0, `${HA1} ${HA2}`, { vel: 0.6 }); fig(timp, 0, `${HA1} ${HA2}`, KNOCK, { vel: 0.56 });
    drum(frame, 0, 16, DRUM, { vel: 0.84 }); drum(small, 0, 16, REPLY, { vel: 0.8 }); odaiko.hits([0, 4, 8, 12], "x...........", { vel: 0.95 }); odaiko.hits([2, 6, 10, 14], "o.....o.....", { vel: 1 });
    const one = [line, horn, line, line][p]; line.play(0, A1, { vel: one === line ? 0.78 : 0.48 }); horn.play(0, oct(A1, -1), { vel: one === horn ? 0.88 : 0.6 }); (p === 3 ? oboe : flute).play(0, p === 3 ? A1 : K1, { vel: 0.64 }); clar.play(0, S1, { vel: 0.58 });
    line.play(8, A2, { vel: 0.8 }); horn.play(8, oct(A2, -1), { vel: 0.7 }); flute.play(8, K2, { vel: 0.62 }); clar.play(8, S2, { vel: 0.6 }); if (p % 2) oboe.play(8, A2, { vel: 0.62 });
    fig(harp, 0, "G", RIPPLE, { vel: 0.66 }); harp.play([1, 9], RUN.AG, { ...SIXTEENTH, vel: 0.62, cres: [0.75, 1.1] }); fig(harp, 2, "AG DF Em C/GB Am/D", [".:3 e f g", ".:3 g f e"], { vel: 0.68 }); harp.play(7, RUN.G, { ...SIXTEENTH, vel: 0.62, cres: [0.75, 1.1] }); fig(harp, 8, "G", RIPPLE, { vel: 0.66 }); fig(harp, 10, "A7", RIPPLE, { vel: 0.66 }); harp.play(11, RUN.D, { ...SIXTEENTH, vel: 0.62, cres: [0.75, 1.1] }); fig(harp, 12, HOME, RIPPLE, { vel: 0.66 });
    drop.note([1, 9], 1.5, "E6", 3, { vel: 0.5 }); drop.note([4, 12], 1.5, "B6", 3, { vel: 0.4 }); cymbal.note([0, 16], 0, "soft", 3, { vel: 0.7 });
    // the valley far below; the horn leads, the strings lift it
    const deep = [horn, clar, horn, oboe][p]; deep.play(16, deep === horn ? oct(B1, -1) : B1, { vel: 0.86 }); if (p === 1) second.play(16, B1, { vel: 0.7 }); if (deep !== horn) horn.play(16, V1, { vel: 0.68 }); else clar.play(16, V1, { vel: 0.6 }); (p === 2 ? line : flute).play(16, p === 2 ? B1 : W1, { vel: p === 2 ? 0.6 : 0.64 });
    line.play(24, B2, { vel: 0.9, cres: [0.92, 1.08] }); horn.play(24, V2, { vel: 0.78, cres: [0.92, 1.12] }); flute.play(24, W2, { vel: 0.7 }); second.play(24, "G4:6 | D4+F4:6 | Eb4+G4:6 | D4+G4:6 | C#4+E4:6 | A4+C#5:6 | F#4+D5:6 | F#4+D5:6", { vel: 0.66, cres: [0.85, 1.15] }); if (p > 1) oboe.play(28, CLIMB, { vel: 0.62 });
    fig(mar, 16, `${HB1} ${HB2}`, FLY, { ...SIXTEENTH, vel: 0.66 }); fig(harp, 16, `${HB1} ${HB2}`, RIPPLE, { vel: 0.68 }); fig(pizz, 16, `${HB1} ${HB2}`, STEP, { vel: 0.64 }); fig(bass, 16, `${HB1} ${HB2}`, RIDE, { vel: 0.72 }); hold(pad, 16, `${HB1} ${HB2}`, { vel: 0.6 }); fig(timp, 16, `${HB1} ${HB2}`, KNOCK, { vel: 0.58, grow: [0.9, 1.1] });
    drum(frame, 16, 8, ["X..o..x..o..", "X..o..x.oo.o"], { vel: 0.92 }); drum(frame, 24, 7, DRUM, { vel: 0.95 }); frame.hits(31, "X.ox.oX.....", { vel: 0.95 }); drum(small, 24, 7, REPLY, { vel: 0.88 }); odaiko.hits([16, 20, 24, 28], "x...........", { vel: 0.95 }); odaiko.hits([18, 22, 26, 30], "o.....o.....", { vel: 1 });
    // above the clouds: the step in E flat, one voice, hooves that touch nothing
    const [here, there] = [[up.oboe, up.oboe], [up.flute, up.oboe], [up.clar, up.flute], [up.oboe, up.clar]][p];
    here.play(32, sing(oct(cut(A1, 0, 4), p === 1 ? 1 : 0)), { vel: p === 1 ? 0.86 : 0.96 }); there.play(36, cut(A1, 4, 8), { vel: 0.96 });
    fig(up.hooves, 32, HA1, ["e . g f . g h . g f . g", "e . f g . h g . f e . f"], { ...SIXTEENTH, vel: 0.62 }); fig(up.vibes, 32, HA1, "e+g:6", { vel: 0.5 }); fig(up.harp, 32, HA1, ["b:2 c e:3", "b:2 d g:3"], { vel: 0.56 }); fig(up.pad, 32, HA1, "d+f:6", { vel: 0.52 }); bass.play(32, "Eb2:18 D2:6 | C2:6 | Ab1:3 G1:3 | F1:3 Bb1:3 | G1:6", { vel: 0.5 });
    drop.note(33, 1.5, "A6", 3, { vel: 0.34 }); drop.note(35, 1.5, "F6", 3, { vel: 0.34 }); drop.note(37, 1.5, "Bb6", 3, { vel: 0.32 }); if (p === 1) up.clar.play(36, cut(S1, 4, 8), { vel: 0.5 });
    // thunder: behind the hills, then nearer; the step climbs towards it … one breath
    thunder(odaiko, 34, 1, 0.25, 0.2, 0.32); thunder(odaiko, 35, 1, 0.25, 0.3, 0.16); thunder(odaiko, 38, 2, 0.25, 0.2, 0.36);
    clar.play(40, CLIMB.replace("A5:6", "A5:4 .:2"), { vel: 0.8, cres: [0.95, 1.1] }); horn.play(40, oct(CLIMB, -1).replace("A4:6", "A4:4 .:2"), { vel: 0.86, cres: [0.92, 1.12] }); line.play(41, cut(CLIMB, 1, 4).replace("A5:6", "A5:4 .:2"), { vel: 0.8, cres: [0.88, 1.18] }); second.play(40, "C#4+E4:6 | E4+G4:6 | F#4+A4:6 | F#4+D5:4 .:2", { vel: 0.66, cres: [0.7, 1.25] });
    bass.play(40, "A1:6 | C#2:6 | D2:3 D2:3 | D2 D2 D2 D2 .:2", { vel: 0.7, cres: [0.85, 1.1] }); fig(mar, 40, "A A7 D", FLY2, { ...SIXTEENTH, vel: 0.62, grow: [0.8, 1.15] }); mar.play(43, "D4 F#4 A4 D5 F#5 A5 D6 - .:4", { ...SIXTEENTH, vel: 0.7 }); fig(harp, 40, "A A7 D", RIPPLE, { vel: 0.68, grow: [0.85, 1.1] });
    thunder(odaiko, 40, 3, 0.25, 0.32, 0.6); odaiko.hits(43, "xxxxxxX.....", { vel: 0.92 }); roll(timp, 40, "A2", 2, 0.25, 0.3, 0.55); roll(timp, 42, "D3", 1, 0.25, 0.55, 0.75); timp.play(43, "D3 D3 D3 D3 D3 D3 D3! .:5", { ...SIXTEENTH, vel: 0.75 }); drum(frame, 41, 2, ["x.....x.o.o.", "X.ox.ox.oxoo"], { vel: 0.95 }); frame.hits(43, "XxXxXxX.....", { cres: [0.8, 1.1] }); swellTo(cymbal, 43.6, 159, 0.85);
    // there it is: thunder and light, and the whole meadow at once
    cymbal.note(44, 0, "crash", 3, { vel: 0.95 }); cymbal.note([52], 0, "crash", 3, { vel: 0.7 }); odaiko.hits(44, "X.xoooX.oooo", { vel: 1.05 }); odaiko.hits([46, 48, 50, 52, 54, 56, 58], "X.....x.....", { vel: 0.95 }); odaiko.hits([45, 47, 49, 51, 53, 55, 57], "x...........", { vel: 0.95 }); timp.note(44, 0, "G2", 3, { vel: 1 });
    fig(timp, 44, `${HA1} ${HA2}`, KNOCK, { vel: 0.72 }); drum(frame, 44, 16, DRUM, { vel: 1 }); drum(small, 44, 16, REPLY, { vel: 1 });
    fig(mar, 44, HA1, FLY, { ...SIXTEENTH, vel: 0.74 }); fig(mar, 52, HA2, FLY2, { ...SIXTEENTH, vel: 0.72 }); fig(mar2, 44, `${HA1} ${HA2}`, ANSWER, { ...SIXTEENTH, vel: 0.66 }); fig(pizz, 44, `${HA1} ${HA2}`, STEP, { vel: 0.72 }); fig(bass, 44, `${HA1} ${HA2}`, RIDE, { vel: 0.84 }); hold(pad, 44, `${HA1} ${HA2}`, { vel: 0.7 });
    line.play(44, A1, { vel: 0.95 }); horn.play(44, oct(A1, -1), { vel: 0.9 }); second.play(44, S1, { vel: 0.74 }); flute.play(44, K1, { vel: 0.76 }); oboe.play(44, p % 2 ? K1.replace("C#6:6", "A5:6").replace("D6:3", "B5:3") : A1, { vel: 0.62 });
    line.play(52, A2, { vel: 0.98 }); horn.play(52, oct(A2, -1), { vel: 0.92 }); second.play(52, S2, { vel: 0.76 }); flute.play(52, K2, { vel: 0.8 }); oboe.play(52, A2, { vel: 0.64 });
    harp.play([44, 51], RUN.G, { ...SIXTEENTH, vel: 0.72, cres: [0.75, 1.1] }); harp.play([45, 53], RUN.AG, { ...SIXTEENTH, vel: 0.72, cres: [0.75, 1.1] }); fig(harp, 46, "AG DF Em C/GB Am/D", RIPPLE, { vel: 0.74 }); fig(harp, 52, "G", RIPPLE, { vel: 0.74 }); fig(harp, 54, "A7", RIPPLE, { vel: 0.74 }); harp.play(55, RUN.D, { ...SIXTEENTH, vel: 0.72, cres: [0.75, 1.1] }); fig(harp, 56, "Em C/GB Am/D", RIPPLE, { vel: 0.74 }); harp.play(59, RUN.DOWN, { ...SIXTEENTH, vel: 0.68 });
    drop.note([45, 53], 1.5, "E6", 3, { vel: 0.55 }); drop.note([48, 56], 1.5, "B6", 3, { vel: 0.45 }); vibes.play([51], ECHO, { vel: 0.65 });
  };

  defineSong("kirin", { title: "麒麟 · Not One Blade of Grass", space: { size: 2.6, bright: 0.65 }, write(S, level, pass) { [dew, walk, stream, gallop, clouds][level](S, pass); } });
})();
