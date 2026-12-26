/* 鵺, the Nue: monkey, tanuki, tiger and snake in one skin. It sits on the palace roof in a black cloud and sends the emperor bad dreams.
   A jazz waltz in G sharp minor, swung throughout: one step is a third of a beat, nine to the bar.
   THE CRY: a falling minor third, B - G#, thin and high on the kokyu. The theme begins with it, and so does its answer, higher: F#-D#.
   THE CLOUD: under the theme the bass sinks by semitones, one a bar: G# G F# F-E D# D C# B; the second ending climbs home again, E F# G G#.
     Theme:  G#m6 | D#7/G | G#m7/F# | C#9/F C#m/E ‖ G#m/D# | A#9/D | whole-tone cloud over C# | G#m6/B     second ending: E | B/F# | D#7#5/G | G#m
     The cloud is the whole-tone scale G A B C# D# F: every chord on D# or A lives in it, and since it holds no minor third, it swallows the cry.
   THE DREAM (second tune): rising arpeggios that sigh, in fifths through E F#13 D#m7 G#m9 C#m7 F#7 B6 and back to D#7#5; its answer climbs instead.
   THE HUNT: the tiger's pounce D#-F-G#, lurching from G#m to A7 and back.
   THE FOUR: monkey, chattering marimba; tanuki, a bassoon on tiptoe; tiger, a slide and a pounce in the brass; snake, a clarinet that writhes.
     N5  the cry over the sleeping palace: vibes and glass, one tune in the dark
     N4  steps on the roof: walking bass, wood and rim; the four come out in turn
     N3  the cloud comes down in whole-tone thirds; strings; in the middle only the cry and the glass
     N2  the hunt with lamps: trumpet and brass; then the lamps go out, and cry and beast answer each other
     N1  the whirl: hunt, a last short dream, the four pile up one on another, and the theme with everything */
(() => {
  const T = 1 / 3;
  const oct = (text, n) => text.replace(/([A-G][#b]?)(\d)/g, (_, k, o) => k + (Number(o) + n));
  const cut = (text, from, to) => text.split(" | ").slice(from, to).join(" | ");

  /* ---------------- The tunes, four or eight bars each ---------------- */
  const A1 = "B4!:6 G#4:3 | A#4:5 G4 D#4:3 | G#4:2 A#4 B4:2 C#5 D#5:3 | F5!:6 E5:3";
  const A2 = "F#5!:6 D#5:3 | F5:5 D5 A#4:3 | C#5:2 B4 A4:2 G4 F4:2 D#4 | G#4:6 .:3";              // … slithers down through the cloud
  const A3 = "G#5!:6 E5:3 | F#5:5 D#5 B4:3 | C#5:2 D#5 B4:2 A4 G4:3 | G#4:6 .:3";                 // … and the second ending
  const A3UP = "G#5!:6 E5:3 | F#5:5 D#5 B4:3 | B4:2 C#5 D#5:2 F5 G5:3 | G#5!:6 .:3";
  const B1 = "G#4:3 B4:3 D#5:3 | D#5!:5 E5 C#5:3 | F#4:3 A#4:3 C#5:3 | C#5!:5 D#5 B4:3 | E4:3 G#4:3 B4:3 | E5!:6 C#5:3 | D#5:6 B4:3 | A4:5 B4 G4:3";
  const B2 = "G#4:3 B4:3 D#5:3 | G#5!:5 F#5 D#5:3 | A#4:3 C#5:3 F#5:3 | B5!:5 A#5 F#5:3 | E5:3 G#5:3 B5:3 | A#5!:5 G#5 D5:3 | C#5:3 D#5:3 G5:3 | B5!:6 G5:3";
  const HUNT = "D#4~2:2 F4 G#4!:5 . | D#4~2:2 F4 B4!:5 A#4 | D#4~2:2 F4 A4!:5 . | D#4~2:2 F4 C#5!:5 B4 | D#5~2:2 F5 G#5!:5 . | F#5:2 E5 D#5:3 B4:3 | D5!:2 B4 G#4:3 E4:3 | G4:2 A#4 C#5:3 D#5:3";
  const GROWL = "D#3:2 F3 G#3!:5 . | D#3:2 F3 B3!:5 A#3 | D#3:2 F3 A3!:5 . | D#3:2 F3 C#4!:5 B3 | B3:2 C#4 D#4!:5 . | F#4:2 E4 D#4:3 B3:3 | D4!:2 B3 G#3:3 E3:3 | G3:2 A#3 C#4:3 D#4:3";       // the hunt in the brass
  // above the theme: it climbs while the bass sinks.   Below it: a tenor, moving where the theme rests
  const K1 = "D#5:3 F5:6 | G5:9 | F#5:6 G#5:3 | B5:6 G#5:3", K2 = "B5:9 | D6:6 C6:3 | C#6:3 B5:3 A5:3 | G#5:6 .:3", K3 = "B5:9 | B5:6 F#5:3 | G5:3 A5:3 B5:3 | B5:6 .:3";
  const V1 = "D#4:6 B3:3 | C#4:9 | B3:3 C#4:3 D#4:3 | B3:6 C#4:3", V2 = "B3:9 | G#3:3 A#3:3 D4:3 | C#4:3 B3:3 A3:3 | G#3:6 .:3", V3 = "B3:6 G#3:3 | D#4:6 B3:3 | C#4:3 B3:3 G3:3 | G#3:6 .:3";
  const VB = "B3:6 G#3:3 | A#3:6 E4:3 | C#4:6 A#3:3 | D#4:6 B3:3 | B3:3 G#3:3 E4:3 | A#3:6 C#4:3 | D#4:3 F#4:3 D#4:3 | C#4:3 B3:3 G3:3";
  /* The four, each with a face for G# minor and one for the cloud. */
  const MONKEY = ["D#5 B4 D#5! . B4 D#5 F5 . .", "D#5 B4 D#5! . B4 C#5 F5 . ."], TANUKI = ["G#2!:2 . D#3:2 G#3 F3:2 .", "G2!:2 . D#3:2 G3 F3:2 ."];
  const TIGER = ["D#4~2:2 F4 G#4!:5 .", "D#4~2:2 F4 A4!:5 ."], SNAKE = ["B4 C5 B4 A#4 A4 A#4 B4 C#5 D#5", "B4 A4 G4 A4 B4 C#5 B4 C#5 D#5"];
  /* The cry of the still middle, over HS; the cloud (last two bars) swallows it. */
  const CRY = ["B5!~:5 G#5^:4", "D6!~:5 B5^:4", "F#6!~:5 D#6^:4 | B5~:5 G#5^:4"];

  /* ---------------- Harmony, a chord a bar; X/Y: Y comes on the third beat ---------------- */
  const HA1 = "Gm D7 G7 C9/Cm", HA2 = "Gd As Wt Gb", HA3 = "E Bf Dw Gm", HB1 = "E F13 Dm G9 C7 F7 B6 Dw", HB2 = "E F13 Dm G9 C7 As N7 Dw";
  const HH = "Gm Gm N7 N7 Gm G7 E7 D7", HI = "Gm Gm E7 E7/D7", HW = "Gm Gm Wt Dw", HS = "Gm Gm E7 D7 G7 C9 Wt Dw", HP = "Gm Wt Gm Wt Gm Wt Gm Dw";
  //        vibes and brass | strings | glass | broken chord a-f
  const CHORDS = {
    Gm: ["F3 B3 D#4", "B3 D#4 F4", "G#5 B5", "G#3 B3 D#4 F4 G#4 B4"],
    D7: ["G3 A#3 C#4", "A#3 C#4 D#4", "G5 A#5", "G3 A#3 C#4 D#4 G4 A#4"],
    G7: ["F#3 B3 D#4", "B3 D#4 F#4", "G#5 B5", "F#3 B3 D#4 F#4 G#4 B4"],
    C9: ["F3 B3 D#4", "G#3 B3 F4", "G#5 B5", "F3 G#3 B3 D#4 F4 G#4"],
    Cm: ["E3 G#3 C#4", "G#3 C#4 E4", "G#5 B5", "E3 G#3 C#4 E4 G#4 B4"],
    Gd: ["D#3 F#3 B3", "G#3 B3 F#4", "G#5 B5", "D#3 G#3 B3 D#4 F#4 G#4"],
    As: ["D3 G#3 C4", "G#3 D4 F4", "G#5 C6", "D3 G#3 A#3 D4 F4 A#4"],
    Wt: ["G3 B3 C#4", "G3 C#4 F4", "G5 C#6", "G3 B3 C#4 F4 A4 B4"],
    Dw: ["G3 B3 C#4", "B3 C#4 G4", "G5 C#6", "G3 B3 C#4 D#4 G4 B4"],
    Gb: ["F3 G#3 D#4", "G#3 D#4 F4", "G#5 B5", "D#3 G#3 B3 D#4 F4 G#4"],
    E: ["G#3 B3 F#4", "G#3 B3 F#4", "G#5 B5", "E3 G#3 B3 F#4 G#4 B4"],
    Bf: ["F#3 B3 D#4", "B3 D#4 F#4", "F#5 B5", "F#3 B3 D#4 F#4 B4 D#5"],
    F13: ["E3 A#3 C#4", "A#3 C#4 F#4", "F#5 A#5", "E3 A#3 C#4 F#4 A#4 C#5"],
    Dm: ["F#3 A#3 C#4", "A#3 C#4 F#4", "F#5 A#5", "F#3 A#3 C#4 D#4 F#4 A#4"],
    G9: ["F#3 B3 D#4", "B3 D#4 F#4", "F#5 B5", "F#3 B3 D#4 F#4 A#4 D#5"],
    C7: ["E3 G#3 B3", "G#3 B3 E4", "E5 B5", "E3 G#3 B3 E4 G#4 B4"],
    F7: ["E3 A#3 C#4", "A#3 C#4 E4", "E5 A#5", "E3 A#3 C#4 E4 F#4 A#4"],
    B6: ["F#3 G#3 D#4", "B3 D#4 F#4", "D#5 G#5", "D#3 G#3 B3 D#4 F#4 G#4"],
    N7: ["G3 C#4 D#4", "G3 C#4 D#4", "G5 C#6", "G3 C#4 D#4 G4 A4 C#5"],
    E7: ["D3 G#3 B3", "G#3 B3 D4", "G#5 B5", "D3 G#3 B3 D4 E4 G#4"],
  };
  const COMP = 0, PAD = 1, GLASS = 2, ARP = 3;
  /* The walking bass, three quarters a bar; the shapes below thin it out or let it skip. */
  const WA1 = "G#2 D#3 G#2 | G2 A#2 G2 | F#2 B2 F#2 | F2 C#3 E2", WA2 = "D#2 G#2 D#2 | D2 A#2 D2 | C#2 G2 C#2 | B1 D#2 F2", WA3 = "E2 B2 E2 | F#2 B2 F#2 | G2 D#2 G2 | G#2 D#2 B1";
  const WB1 = "E2 B2 G#2 | F#2 C#3 E2 | D#2 A#2 F#2 | G#2 D#2 B1 | C#2 G#2 E2 | F#2 C#2 A#2 | B2 F#2 D#2 | D#2 A2 G2", WB2 = `${cut(WB1, 0, 4)} | C#2 G#2 B2 | A#2 F2 D2 | A2 C#3 F2 | D#2 A2 G2`;
  const WH = "G#2 D#2 F2 | G#2 B2 G#2 | A2 D#2 F2 | A2 C#3 A2 | G#2 D#2 F2 | G#2 D#2 F#2 | E2 B2 E2 | D#2 A#2 G2", WI = "G#2 D#3 B2 | G#2 D#2 F2 | E2 B2 G#2 | E2 B2 D#2", WW = "G#2 D#3 B2 | G#2 D#2 G#2 | A2 C#3 F2 | D#2 A2 G2";
  const WS = "G#2 D#3 B2 | G#2 D#2 F2 | E2 B2 G#2 | D#2 A#2 G2 | F#2 B2 D#3 | F2 C#3 G#2 | A2 C#3 F2 | D#2 A2 G2", WC = "D#2 A2 G2 | D#2 F2 A2 | D#2 A2 G2 | D#2 F2 G2", WP = "G#2 D#3 G#2 | A2 C#3 A2 | G#2 D#2 F2 | A2 D#2 F2 | G#2 D#3 G#2 | A2 C#3 A2 | G#2 D#2 F2 | D#2 A2 G2";

  /* ---------------- Helpers ---------------- */
  const chords = (column, harmony) => harmony.split(" ").map((pair) => { const [x, y = x] = pair.split("/"); return [CHORDS[x][column].split(" "), CHORDS[y][column].split(" "), x !== y]; });
  const line = (text) => text.split(" | ").map((bar) => { const n = bar.split(" "); return [n, n]; });
  /* A figure for each bar: letters stand for the notes of its chord, @ for all of them; several figures take turns. */
  const weave = (part, bar, cells, shapes, o = {}) => cells.forEach((cell, i) => {
    const list = [].concat(shapes), [from, to] = o.grow || [1, 1]; let at = 0;
    const text = list[i % list.length].split(" ").map((w) => { const set = cell[at < 6 ? 0 : 1]; at += Number(w.split(":")[1] || 1); return w.replace(/@([!,]?)/, (_, e) => set.map((n) => n + e).join("+")).replace(/[a-g]/g, (c) => set["abcdefg".indexOf(c)]); }).join(" ");
    part.play(bar + i, text, { ...o, vel: (o.vel || 0.6) * (from + (to - from) * i / Math.max(1, cells.length - 1)) });
  });
  const hold = (part, column, bar, harmony, o = {}) => chords(column, harmony).forEach((cell, i, all) => { const [from, to] = o.grow || [1, 1]; weave(part, bar + i, [cell], cell[2] ? "@:6 @:3" : "@:9", { ...o, grow: null, vel: (o.vel || 0.5) * (from + (to - from) * i / Math.max(1, all.length - 1)) }); });
  /* The players of a level. A part is opened with its first note, so that no level loads an instrument it does not play. */
  const players = (S, book) => Object.fromEntries(Object.entries(book).map(([key, [inst, vol, pan, echo, more = {}]]) => {
    let p; const act = (how) => (a, b, o = {}, ...x) => (p = p || S.part(inst, { vol, pan, echo, ...more }))[how](a, b, how === "note" ? o : { step: T, ...o }, ...x);
    return [key, { play: act("play"), hits: act("hits"), note: act("note") }];
  }));
  const from = (a, n, step = 1) => Array.from({ length: n }, (_, i) => a + i * step);              // a list of bars
  const swellTo = (cymbal, bar, bpm, vel) => cymbal.note(0, bar * 3 - 2 * bpm / 60, "swell", 3, { vel });         // breaks on this bar line
  const SOFT = { damp: true, release: 0.5 }, SLOW = { attack: 0.5, release: 1.2 };
  const STROLL = ["a:3 b:3 c:3", "a:3 b:3 c:2 b,"], SKIP = ["a!:2 a, b:3 c:2 b,", "a!:3 b:2 a, c:3"];

  /* ---------------- N5: the cry over the sleeping palace ---------------- */
  const asleep = (S, p) => {
    S.tempo(92); S.bars(32); S.volume(1.02);
    const { vibes, comp, clarinet, glass, kokyu, bassoon, pizz, drum, rim } = players(S, {
      vibes: ["vibes", 0.95, -0.1, 0.45, SOFT], comp: ["vibes", 0.5, -0.25, 0.45, SOFT], clarinet: ["clarinet", 0.72, 0.2, 0.42, { attack: 0.05 }], glass: ["glass", 0.3, 0.3, 0.55, SLOW], kokyu: ["kokyu", 0.42, 0.45, 0.65, { attack: 0.08, release: 0.6 }],
      bassoon: ["bassoon", 0.55, -0.35, 0.4, { attack: 0.04 }], pizz: ["pizz", 0.76, 0, 0.3], drum: ["framedrum", 0.55, 0.05, 0.4], rim: ["rim", 0.5, 0.4, 0.4] });
    // intro 0-3, theme 4-19, dream 20-27, and four bars in which something moves on the roof
    hold(glass, GLASS, 0, `${HI} ${HA1} ${HA2}`, { vel: 0.55 }); hold(glass, GLASS, 16, HA3, { vel: 0.55 }); hold(glass, GLASS, 20, HB1, { vel: 0.5 }); hold(glass, GLASS, 28, HW, { vel: 0.6 });
    kokyu.play(0, ".:3 B5~:6 | G#5^:6 .:3 | .:3 D6~:6 | B5^:6 .:3", { vel: 0.7 }); kokyu.play(11, ".:5 B5,~ G#5,^:3", { vel: 0.65 }); if (p !== 1) kokyu.play(28, ".:3 F#6,~:6 | D#6,^:6 .:3", { vel: 0.62 });
    weave(pizz, 0, line(WI), ["a:9", ".:9"], { vel: 0.55 }); weave(pizz, 4, line(`${WA1} | ${WA2} | ${WA1} | ${WA3}`), ["a:6 c,:3", "a:9"], { vel: 0.62 }); weave(pizz, 20, line(WB1), ["a:3 b,:3 c,:3", "a:6 c,:3"], { vel: 0.6 }); weave(pizz, 28, line(WW), ["a:9", "a:6 c,:3"], { vel: 0.55 });
    comp.play(2, ".:3 D4+G#4:3 B4,:3 | .:6 C#4+G4:3", { vel: 0.5 });
    // the theme
    const [first, then] = [[vibes, clarinet], [clarinet, vibes], [vibes, bassoon], [clarinet, clarinet]][p], as = (who, t) => (who === bassoon ? oct(t, -1) : t);
    first.play(4, `${A1} | ${A2}`, { vel: 0.72 }); then.play(12, as(then, `${A1} | ${A3}`), { vel: then === bassoon ? 0.95 : 0.76 });
    weave(comp, 4, chords(COMP, `${HA1} ${HA2}`), first === vibes ? ".:9" : ".:3 @:3 b+c,:3", { vel: 0.5 }); weave(comp, 12, chords(COMP, `${HA1} ${HA3}`), then === vibes ? ".:9" : [".:3 @:3 b+c,:3", ".:3 @:5 ."], { vel: 0.52 });
    if (first === vibes) clarinet.play(4, `${cut(V1, 0, 3)} | B3:6 E4:3 | ${V2}`, { vel: 0.48 }); else bassoon.play(4, `${V1} | ${V2}`, { vel: 0.5 });
    if (then !== bassoon) bassoon.play(12, `${V1} | ${V3}`, { vel: 0.55 });
    // the dream
    (p % 2 ? vibes : clarinet).play(20, B1, { vel: 0.74 }); weave(comp, 20, chords(ARP, HB1), p % 2 ? ".:3 b,:3 c,:3" : ["a:2 b, c:2 d, e,:3", "a:2 c, d:2 e, d,:3"], { vel: 0.5 }); if (p > 1) bassoon.play(20, VB, { vel: 0.5 });
    // tiptoe
    bassoon.play(28, TANUKI[0], { vel: 0.62 }); clarinet.play(p % 2 ? 29 : 30, SNAKE[p % 2 ? 0 : 1], { vel: 0.5 }); vibes.play(p % 2 ? 30 : 29, p % 2 ? MONKEY[1] : MONKEY[0], { vel: 0.5 }); vibes.play(31, "G4:3 B4:3 C#5:3", { vel: 0.5 });
    drum.hits(from(4, 12, 2), "x.......o", { vel: 0.7 }); drum.hits([0, 2, 28], "x........", { vel: 0.7 }); rim.hits(from(5, 11, 2), "...o..o..", { vel: 0.9 }); rim.hits([29, 31], "o.o...o..", { vel: 0.9 });
  };

  /* ---------------- N4: steps on the roof ---------------- */
  const steps = (S, p) => {
    S.tempo(112); S.bars(40); S.volume(0.85);
    const { vibes, comp, clarinet, glass, kokyu, bassoon, marimba, pizz, drum, rim, wood, shime } = players(S, {
      vibes: ["vibes", 1.1, -0.1, 0.36, SOFT], comp: ["vibes", 0.5, -0.3, 0.34, SOFT], clarinet: ["clarinet", 0.96, 0.18, 0.34], glass: ["glass", 0.26, 0.3, 0.5, SLOW], kokyu: ["kokyu", 0.4, 0.45, 0.6, { release: 0.5 }],
      bassoon: ["bassoon", 0.62, -0.3, 0.32], marimba: ["marimba", 0.62, 0.38, 0.32], pizz: ["pizz", 0.76, 0, 0.22], drum: ["framedrum", 0.7, 0.05, 0.32], rim: ["rim", 0.46, 0.42, 0.3], wood: ["wood", 0.5, -0.45, 0.35], shime: ["shime", 0.5, 0.25, 0.28] });
    // steps 0-3, theme 4-19, dream 20-27, the four in turn 28-31, theme 32-39
    const all = `${HW} ${HA1} ${HA2} ${HA1} ${HA3} ${HB1} ${HW} ${HA1} ${HA3}`;
    weave(pizz, 0, line(`${WW} | ${WA1} | ${WA2} | ${WA1} | ${WA3}`), ["a:3 b:3 c:3", "a:3 b:3 c:2 b,"], { vel: 0.66 }); weave(pizz, 20, line(WB1), ["a:6 c:3", "a:3 b:3 c:3"], { vel: 0.64 }); weave(pizz, 28, line(`${WW} | ${WA1} | ${WA3}`), STROLL, { vel: 0.7 });
    hold(glass, GLASS, 4, `${HA1} ${HA2}`, { vel: 0.5 }); hold(glass, GLASS, 20, HB1, { vel: 0.55 }); hold(glass, GLASS, 32, `${HA1} ${HA3}`, { vel: 0.5 });
    bassoon.play([0], `${TANUKI[0]} | .:9 | ${TANUKI[1]} | .:9`, { vel: 0.7 }); marimba.play(0, `.:9 | ${MONKEY[0]} | .:9 | ${MONKEY[1]}`, { vel: 0.62 });
    // the theme
    const [first, then, last] = [[clarinet, vibes, clarinet], [vibes, clarinet, vibes], [bassoon, clarinet, vibes], [vibes, vibes, clarinet]][p], as = (who, t) => (who === bassoon ? oct(t, -1) : t), v = (who) => (who === bassoon ? 0.95 : 0.76);
    first.play(4, as(first, `${A1} | ${A2}`), { vel: v(first) }); then.play(12, `${A1} | ${A3}`, { vel: 0.78 }); last.play(32, `${A1} | ${A3}`, { vel: 0.82 }); if (p === 3) marimba.play(32, `${A1} | ${A3}`, { vel: 0.55 });
    [[4, first], [12, then], [32, last]].forEach(([b, who]) => { weave(comp, b, chords(COMP, `${HA1} ${b === 4 ? HA2 : HA3}`), who === vibes ? ".:5 @,:4" : [".:3 @:2 b, .:3", ".:5 @,:4"], { vel: 0.54 }); if (who !== bassoon) (who === vibes && b > 4 ? clarinet : bassoon).play(b, `${V1} | ${b === 4 ? V2 : V3}`, { vel: 0.54 }); });
    // the monkey laughs into the long notes
    marimba.play([7, 15], ". . . B4 G#4 B4! . C#5, .", { vel: 0.58 }); marimba.play([5, 13], ". . . . . . C#5, A#4, C#5", { vel: 0.55 }); marimba.play([11, 19], ". . . D#5 B4 D#5! . F5, .", { vel: 0.6 }); kokyu.play([19, 39], ".:3 B5,~:3 G#5,^:3", { vel: 0.62 });
    // the dream
    (p % 2 ? clarinet : vibes).play(20, B1, { vel: 0.8 }); weave(marimba, 20, chords(ARP, HB1), ["a:2 b, c:2 d, e:2 d,", "a:2 c, d:2 e, f:2 e,"], { vel: 0.5 }); bassoon.play(20, VB, { vel: 0.55 }); if (p > 1) kokyu.play(25, "E6,~:6 C#6,^:3", { vel: 0.6 });
    // the four in turn; the tiger still sleeps, so the bassoon growls for it
    const turn = p % 2 ? [1, 0] : [0, 1]; marimba.play(28 + turn[0], MONKEY[0], { vel: 0.7 }); bassoon.play(28 + turn[1], TANUKI[0], { vel: 0.8 }); clarinet.play(30, SNAKE[1], { vel: 0.66 }); bassoon.play(31, oct(TIGER[1], -1), { vel: 0.85 });
    // brushes
    shime.hits(from(4, 24), "x..o.o...", { vel: 0.8 }); shime.hits(from(32, 8), "x..o.ox..", { vel: 0.8 }); rim.hits(from(4, 12, 2), "...x.....", { vel: 0.85 }); rim.hits(from(5, 12, 2), "...x....o", { vel: 0.85 }); rim.hits(from(32, 8), "...x..x..", { vel: 0.85 });
    wood.hits([0, 2, 28, 30], "x..o.o...", { vel: 0.9 }); wood.hits([1, 3, 29, 31], "x..x..o.o", { vel: 0.9 }); wood.hits([11, 19, 39], "x.oo.ox..", { vel: 0.85 }); drum.hits(from(0, 20, 2), "x.....o..", { vel: 0.8 }); drum.hits(from(1, 20, 2), "x........", { vel: 0.8 });
  };

  /* ---------------- N3: the cloud comes down ---------------- */
  const cloud = (S, p) => {
    S.tempo(134); S.bars(48); S.volume(0.84);
    const { vibes, comp, clarinet, glass, kokyu, bassoon, marimba, strings, pad, trem, brass, pizz, drum, rim, wood, shime, cymbal } = players(S, {
      vibes: ["vibes", 1.15, -0.12, 0.32, SOFT], comp: ["vibes", 0.52, -0.32, 0.3, SOFT], clarinet: ["clarinet", 1.02, 0.18, 0.3], glass: ["glass", 0.3, 0.3, 0.5, SLOW], kokyu: ["kokyu", 0.46, 0.45, 0.55, { release: 0.5 }],
      bassoon: ["bassoon", 0.66, -0.3, 0.28], marimba: ["marimba", 0.66, 0.4, 0.26], strings: ["strings", 1.02, 0.08, 0.32, { attack: 0.04 }], pad: ["strings", 0.32, 0.2, 0.36, { attack: 0.15, release: 0.5 }], trem: ["stringtrem", 0.5, -0.2, 0.36, { attack: 0.1, release: 0.5 }], brass: ["brass", 0.55, -0.15, 0.3],
      pizz: ["pizz", 0.78, 0, 0.18], drum: ["framedrum", 0.7, 0.05, 0.28], rim: ["rim", 0.5, 0.42, 0.26], wood: ["wood", 0.5, -0.45, 0.3], shime: ["shime", 0.58, 0.25, 0.22], cymbal: ["cymbal", 0.28, 0.25, 0.4] });
    // the cloud 0-7, theme 8-23, dream 24-31, the cry 32-39, theme 40-47
    trem.play(0, "B4+D#5:9 | A4+C#5:9 | G4+B4:9 | F4+A4:9 | D#4+G4:9 | C#4+F4:9 | B3+D#4:9 | B3+D#4+G4:9", { vel: 0.75, cres: [0.85, 1.1] }); weave(pizz, 0, line(`${WC} | ${WC}`), ["a:3 b,:3 c,:3", "a:3 b:3 c:2 b,"], { vel: 0.66, grow: [0.85, 1.1] });
    const four = [marimba, bassoon, brass, clarinet], faces = [`${MONKEY[1]} | .:3 F5!:2 .:4`, `${TANUKI[1]} | G2!:3 .:6`, "D#3~2:2 F3 G3!:5 . | .:3 G3+C#4!:2 .:4", `${SNAKE[1]} | .:3 D#5!:2 .:4`], order = [[0, 1, 2, 3], [3, 0, 1, 2], [1, 3, 0, 2], [0, 3, 2, 1]][p];
    order.forEach((a, i) => four[a].play(2 * i, faces[a], { vel: 0.73 }));
    weave(comp, 0, chords(COMP, "Wt Wt Wt Wt Dw Dw Dw Dw"), [".:9", ".:3 @:2 @, .:3"], { vel: 0.5 });
    // the theme
    const [first, then, last] = [[clarinet, strings, strings], [vibes, strings, strings], [strings, clarinet, strings], [bassoon, strings, strings]][p], as = (who, t) => (who === bassoon ? oct(t, -1) : t);
    first.play(8, as(first, `${A1} | ${A2}`), { vel: first === bassoon ? 1 : 0.8 }); then.play(16, `${A1} | ${A3}`, { vel: 0.8 }); last.play(40, `${A1} | ${A3}`, { vel: 0.86 }); clarinet.play(40, `${A1} | ${A3}`, { vel: 0.7 });
    if (first !== bassoon) bassoon.play(8, `${V1} | ${V2}`, { vel: 0.62 }); bassoon.play([16, 40], `${V1} | ${V3}`, { vel: 0.66 }); (p % 2 ? clarinet : kokyu).play(then === clarinet ? 40 : 16, `${K1} | ${K3}`, { vel: 0.52 });
    const theme = `${HA1} ${HA2} ${HA1} ${HA3}`;
    weave(pizz, 8, line(`${WA1} | ${WA2} | ${WA1} | ${WA3}`), STROLL, { vel: 0.74 }); weave(comp, 8, chords(COMP, theme), first === vibes ? ".:5 @,:4" : [".:5 @:3 .", ".:3 @:2 b, .:3"], { vel: 0.56 }); hold(pad, PAD, 16, `${HA1} ${HA3}`, { vel: 0.55 }); hold(pad, PAD, 40, `${HA1} ${HA3}`, { vel: 0.62 });
    marimba.play([11, 19, 43], ". . . B4 G#4 B4! . C#5, .", { vel: 0.66 }); marimba.play([9, 17, 41], ". . . . . . C#5, A#4, C#5", { vel: 0.62 }); marimba.play([15, 23], ". . . D#5 B4 D#5! . F5, .", { vel: 0.68 }); weave(marimba, 16, chords(ARP, HA1).slice(0, 1), "a . c, d . c, e, . d,", { vel: 0.55 }); weave(marimba, 20, chords(ARP, "E Bf Dw"), "a . c, d . c, e, . d,", { vel: 0.58 });
    weave(brass, 40, chords(COMP, `${HA1} ${HA3}`), [".:5 @! .:3", "@:1 .:8"], { vel: 0.62 }); weave(comp, 40, chords(COMP, `${HA1} ${HA3}`), [".:5 @:3 .", ".:3 @:2 b, .:3"], { vel: 0.6 }); weave(pizz, 40, line(`${WA1} | ${WA3}`), SKIP, { vel: 0.78 }); weave(marimba, 44, chords(ARP, "E Bf Dw"), "a . c, d . c, e, . d,", { vel: 0.62 });
    // the dream
    (p % 2 ? vibes : clarinet).play(24, B1, { vel: 0.82 }); if (p > 1) strings.play(24, B1, { vel: 0.6 }); weave(marimba, 24, chords(ARP, HB1), ["a b, c d, e d, c b, c,", "a c, d e, f e, d c, d,"], { vel: 0.5 }); bassoon.play(24, VB, { vel: 0.6 }); weave(pizz, 24, line(WB1), ["a:3 b:3 c:3", "a:6 c:2 b,"], { vel: 0.7 }); hold(pad, PAD, 24, HB1, { vel: 0.55 });
    // only the cry
    hold(glass, GLASS, 32, HS, { vel: 0.65 }); weave(pizz, 32, line(WS), ["a:9", "a:6 c,:3"], { vel: 0.62 }); CRY.forEach((c, i) => kokyu.play(32 + 2 * i, c, { vel: 0.8 })); weave(vibes, 32, chords(ARP, HS), [".:2 c, d:2 f, e,:3", "b:3 d,:3 e,:3"], { vel: 0.5 });
    if (p % 2) bassoon.play(33, TANUKI[0], { vel: 0.6 }); else marimba.play(33, MONKEY[0], { vel: 0.5 }); clarinet.play(p < 2 ? 35 : 38, p < 2 ? "A#4 A4 G4 A4 A#4 C#5 A#4 C#5 D#5" : SNAKE[1], { vel: 0.55 }); trem.play(38, "G3+C#4+F4:9 | G3+C#4+D#4:9", { vel: 0.7, cres: [0.7, 1.15] }); swellTo(cymbal, 40, 134, 0.6); cymbal.note([8, 40], 0, "soft", 3, { vel: 0.6 });
    // brushes, wood and rim
    shime.hits([...from(8, 23), ...from(40, 8)], "x..x.ox..", { vel: 0.85 }); rim.hits([...from(8, 12, 2), ...from(40, 4, 2)], "...x..o..", { vel: 0.9 }); rim.hits([...from(9, 11, 2), ...from(41, 3, 2)], "...x..x..", { vel: 0.9 }); rim.hits([32, 34, 36, 38], "o..o..o..", { vel: 0.75 });
    drum.hits([...from(0, 32, 2).filter((b) => b < 32), ...from(40, 4, 2)], "X.....o.o", { vel: 0.85 }); drum.hits([...from(1, 16, 2), ...from(41, 4, 2)], "x....ox..", { vel: 0.85 }); drum.hits([32, 34, 36], "o........", { vel: 0.9 }); wood.hits(from(0, 4, 2), "x..o.ox..", { vel: 0.85 }); wood.hits([15, 23, 31, 47], "x.ox.ox.o", { vel: 0.9 });
    shime.hits([31, 39], "x.ox.oxxx", { vel: 0.95, cres: [0.5, 1] });
  };

  /* ---------------- N2: the hunt with lamps ---------------- */
  const hunt = (S, p) => {
    S.tempo(158); S.bars(56); S.volume(0.7);
    const { vibes, comp, clarinet, glass, kokyu, bassoon, marimba, trumpet, strings, high, pad, trem, brass, pizz, drum, rim, wood, shime, cymbal } = players(S, {
      vibes: ["vibes", 1.25, -0.12, 0.28, SOFT], comp: ["vibes", 0.58, -0.34, 0.26, SOFT], clarinet: ["clarinet", 1.12, 0.2, 0.26], glass: ["glass", 0.32, 0.3, 0.5, SLOW], kokyu: ["kokyu", 0.52, 0.45, 0.5, { release: 0.5 }],
      bassoon: ["bassoon", 0.76, -0.3, 0.24], marimba: ["marimba", 0.62, 0.42, 0.22], trumpet: ["trumpet", 1.05, 0.05, 0.3], strings: ["strings", 1.22, 0.1, 0.28], high: ["strings", 0.6, 0.3, 0.32], pad: ["strings", 0.34, 0.25, 0.3, { attack: 0.1, release: 0.4 }], trem: ["stringtrem", 0.52, -0.22, 0.3, { attack: 0.06 }], brass: ["brass", 0.62, -0.15, 0.26],
      pizz: ["pizz", 0.8, 0, 0.15], drum: ["framedrum", 0.78, 0.05, 0.24], rim: ["rim", 0.55, 0.42, 0.22], wood: ["wood", 0.52, -0.45, 0.26], shime: ["shime", 0.7, 0.25, 0.2], cymbal: ["cymbal", 0.4, 0.25, 0.34] });
    // theme 0-15, hunt 16-23, dream 24-31, the lamps go out 32-39, the dream climbs 40-47, theme 48-55
    const [first, then, last] = [[clarinet, trumpet, strings], [strings, trumpet, trumpet], [vibes, strings, trumpet], [trumpet, strings, strings]][p], end = `${HA1} ${HA3}`;
    first.play(0, `${A1} | ${A2}`, { vel: 0.84 }); then.play(8, `${A1} | ${A3}`, { vel: 0.84 }); last.play(48, `${A1} | ${A3UP}`, { vel: 0.9 }); clarinet.play(48, `${A1} | ${A3UP}`, { vel: 0.72 }); if (first === vibes) clarinet.play(0, `${A1} | ${A2}`, { vel: 0.6 });
    bassoon.play(0, `${V1} | ${V2} | ${V1} | ${V3}`, { vel: 0.68 }); bassoon.play(48, `${V1} | ${V3}`, { vel: 0.72 }); high.play(8, `${K1} | ${K3}`, { vel: 0.62 }); if (last !== strings || p === 0) high.play(48, `${K1} | ${cut(K3, 0, 3)} | .:9`, { vel: 0.66 });
    weave(pizz, 0, line(`${WA1} | ${WA2} | ${WA1} | ${WA3} | ${WH}`), SKIP, { vel: 0.8 }); weave(pizz, 24, line(WB1), STROLL, { vel: 0.74 }); weave(pizz, 32, line(WS), ["a:9", "a:6 c,:3"], { vel: 0.68 }); weave(pizz, 40, line(`${WB2} | ${WA1} | ${WA3}`), SKIP, { vel: 0.84 });
    weave(comp, 0, chords(COMP, `${HA1} ${HA2} ${end}`), first === vibes ? [".:5 @,:4", ".:3 @:2 @, .:3"] : [".:5 @:3 .", ".:3 @:2 b, .:3"], { vel: 0.6 }); weave(comp, 48, chords(COMP, end), ["a+b,:2 . .:2 @:3 .", ".:3 @:2 b, .:3"], { vel: 0.66 });
    hold(pad, PAD, 8, end, { vel: 0.6 }); hold(trem, PAD, 48, end, { vel: 0.7 }); weave(brass, 8, chords(COMP, end), [".:5 @! .:3", ".:9"], { vel: 0.66 }); weave(brass, 48, chords(COMP, end), ["a+c! .:4 @! .:3", ".:6 b+c .:2"], { vel: 0.74 });
    // monkey and snake take the long notes
    const SPIN = ["a . c, d . c, e, . d,", "a:2 c, e:2 d, c:2 b,"]; weave(marimba, 0, chords(ARP, `${HA1} ${HA2} ${end}`), SPIN, { vel: 0.6 }); weave(marimba, 48, chords(ARP, end), ["a . c, d e d, c . b,", "a c, d f . d, c . b,"], { vel: 0.68 }); if (first !== clarinet && first !== vibes) clarinet.play(7, SNAKE[0], { vel: 0.7 }); if (p !== 1) clarinet.play(15, ".:3 G#4 A#4 B4 C#5 D#5 F5", { vel: 0.7 });
    // the hunt: the tiger springs, the others scatter
    const chase = p % 2 ? strings : trumpet; chase.play(16, HUNT, { vel: 0.86 }); (p % 2 ? trumpet : strings).play(20, cut(HUNT, 4, 8), { vel: 0.72 }); brass.play(16, GROWL, { vel: 0.8 }); hold(trem, PAD, 16, HH, { vel: 0.68, grow: [0.85, 1.1] });
    marimba.play([17], "D#5 B4 D#5 . F5, D#5, B4 . .", { vel: 0.72 }); marimba.play(19, "D#5 C#5 D#5 . G5, D#5, C#5 . .", { vel: 0.72 }); weave(marimba, 20, chords(ARP, "Gm G7 E7 D7"), "a c, d e . c, e . c,", { vel: 0.64 }); weave(comp, 16, chords(COMP, HH), [".:3 @:2 b, .:3", ".:6 @:3"], { vel: 0.6 }); clarinet.play(18, ".:3 A4 B4 C#5 D#5 F5 G5", { vel: 0.7 });
    // the dream
    const dream = [vibes, clarinet, strings, clarinet][p]; dream.play(24, B1, { vel: 0.86 }); if (dream !== clarinet) clarinet.play(24, VB, { vel: 0.5 }); else bassoon.play(24, VB, { vel: 0.66 }); hold(glass, GLASS, 24, HB1, { vel: 0.6 }); hold(pad, PAD, 24, HB1, { vel: 0.6 }); weave(marimba, 24, chords(ARP, HB1), ["a b, c d, e d, c b, c,", "a c, d e, f e, d c, d,"], { vel: 0.56 });
    // the lamps go out: the cry, and each time another beast answers
    hold(glass, GLASS, 32, HS, { vel: 0.7 }); CRY.forEach((c, i) => kokyu.play(32 + 2 * i, i === 2 ? cut(c, 0, 1) : c, { vel: 0.86 })); marimba.play(33, MONKEY[0], { vel: 0.7 }); bassoon.play(35, "G2!:2 . D#3:2 G3 A#3:2 .", { vel: 0.85 }); (p % 2 ? trumpet : brass).play(37, p % 2 ? TIGER[0] : oct(TIGER[0], -1), { vel: 0.7 }); clarinet.play(38, `${SNAKE[1]} | B4 A4 G4 A4 B4 C#5 D#5 F5 G5`, { vel: 0.72, cres: [0.8, 1.1] });
    weave(comp, 32, chords(ARP, HS), [".:2 c, d:2 f, e,:3", ".:9"], { vel: 0.56 }); trem.play(38, "G3+C#4+F4:9 | G3+C#4+D#4+G4:9", { vel: 0.74, cres: [0.7, 1.2] }); swellTo(cymbal, 40, 158, 0.7);
    // the dream climbs back
    strings.play(40, B2, { vel: 0.88, cres: [0.92, 1.08] }); if (p > 1) trumpet.play(40, B2, { vel: 0.7 }); else clarinet.play(40, B2, { vel: 0.7 }); bassoon.play(40, `B3:6 G#3:3 | A#3:6 C#4:3 | ${cut(VB, 2, 5)} | A#3:6 D4:3 | C#4:3 D#4:3 A3:3 | B3:6 G3:3`, { vel: 0.72 }); hold(trem, PAD, 40, HB2, { vel: 0.66, grow: [0.85, 1.12] }); weave(marimba, 40, chords(ARP, HB2), ["a b, c d e, d, c . c,", "a c, d e f, e, d . b,"], { vel: 0.64 }); weave(comp, 40, chords(COMP, HB2), ".:6 @:3", { vel: 0.6 });
    cymbal.note([8, 24], 0, "soft", 3, { vel: 0.65 }); cymbal.note([16, 48], 0, "crash", 3, { vel: 0.6 }); swellTo(cymbal, 16, 158, 0.5); swellTo(cymbal, 48, 158, 0.7);
    // drums
    const run = [...from(0, 24), ...from(40, 15)], even = run.filter((b) => b % 2 === 0), odds = run.filter((b) => b % 2 === 1);
    shime.hits(even, "X..x.ox..", { vel: 0.88 }); shime.hits(odds, "x..x.ox.o", { vel: 0.88 }); shime.hits([...from(24, 8), 55], "x..o.oo..", { vel: 0.9 }); kokyu.play(55, "B5!~:5 G#5^:4", { vel: 0.9 }); rim.hits(even, "...x.....", { vel: 0.95 }); rim.hits(odds, "...x..x..", { vel: 0.95 }); rim.hits(from(24, 8), "...o..o..", { vel: 0.95 }); rim.hits(from(32, 4, 2), "o..o..o..", { vel: 0.85 });
    drum.hits(even, "X.....x..", { vel: 0.92 }); drum.hits(odds, "X....x..", { vel: 0.92 }); drum.hits(from(24, 8), "x.....o..", { vel: 0.9 }); drum.hits([32, 34, 36, 38], "x........", { vel: 0.85 }); drum.hits(39, "x..x..xxx", { vel: 0.95, cres: [0.6, 1.1] }); shime.hits(39, "o.oo.oxxx", { vel: 1, cres: [0.6, 1.1] });
    wood.hits([1, 3, 5, 7, 9, 11, 13, 15, 47, 49, 51, 53, 55], "..o..ox..", { vel: 0.8 }); wood.hits([17, 19, 21, 23], "x.ox.ox.o", { vel: 0.95 });
  };

  /* ---------------- N1: the whirl of the chimera ---------------- */
  const whirl = (S, p) => {
    S.tempo(184); S.bars(64); S.volume(0.625);
    const { vibes, comp, clarinet, glass, kokyu, bassoon, marimba, trumpet, strings, high, pad, trem, brass, pizz, drum, rim, wood, shime, cymbal } = players(S, {
      vibes: ["vibes", 1.35, -0.12, 0.24, SOFT], comp: ["vibes", 0.52, -0.36, 0.22, SOFT], clarinet: ["clarinet", 1.15, 0.2, 0.22], glass: ["glass", 0.36, 0.3, 0.45, SLOW], kokyu: ["kokyu", 0.66, 0.45, 0.45, { release: 0.4 }],
      bassoon: ["bassoon", 0.84, -0.3, 0.2], marimba: ["marimba", 0.64, 0.42, 0.2], trumpet: ["trumpet", 1.18, 0.02, 0.26], strings: ["strings", 1.4, 0.12, 0.26], high: ["strings", 0.74, 0.32, 0.28], pad: ["strings", 0.36, 0.25, 0.28, { attack: 0.08 }], trem: ["stringtrem", 0.56, -0.24, 0.28, { attack: 0.05 }], brass: ["brass", 0.74, -0.15, 0.22],
      pizz: ["pizz", 0.86, 0, 0.12], drum: ["framedrum", 0.84, 0.05, 0.2], rim: ["rim", 0.6, 0.42, 0.2], wood: ["wood", 0.56, -0.45, 0.22], shime: ["shime", 0.78, 0.25, 0.18], cymbal: ["cymbal", 0.46, 0.25, 0.3] });
    // theme 0-15, hunt 16-23, a short dream 24-31, the four pile up 32-39, the dream climbs 40-47, theme 48-63
    const once = `${HA1} ${HA2}`, end = `${HA1} ${HA3}`, both = `${once} ${end}`, WALK = `${WA1} | ${WA2} | ${WA1} | ${WA3}`;
    const [first, then] = [[trumpet, strings], [strings, trumpet], [clarinet, trumpet], [strings, strings]][p];
    first.play(0, `${A1} | ${A2}`, { vel: 0.9 }); if (first !== clarinet) clarinet.play(0, `${A1} | ${A2}`, { vel: 0.66 }); then.play(8, `${A1} | ${A3}`, { vel: 0.9 }); clarinet.play(8, `${A1} | ${A3}`, { vel: 0.7 }); high.play(8, `${K1} | ${K3}`, { vel: 0.68 });
    trumpet.play(48, `${A1} | ${A2} | ${A1} | ${A3UP}`, { vel: 0.92 }); strings.play(48, `${A1} | ${A2} | ${A1} | ${A3UP}`, { vel: 0.92 }); marimba.play(56, oct(`${A1} | ${A3UP}`, 1), { vel: 0.7 }); high.play(48, `${K1} | ${K2} | ${K1} | ${cut(K3, 0, 3)} | .:9`, { vel: 0.74 });
    bassoon.play([0, 48], `${V1} | ${V2} | ${V1} | ${V3}`, { vel: 0.76 });
    weave(pizz, 0, line(`${WALK} | ${WH}`), SKIP, { vel: 0.86 }); weave(pizz, 24, line(WB1), ["a:6 c,:3", "a:3 b:3 c:3"], { vel: 0.74 }); weave(pizz, 32, line(`${WP} | ${WB2} | ${WALK}`), SKIP, { vel: 0.88 });
    const COMPS = [".:5 @:3 .", ".:3 @:2 b, .:3"], TURN = ["a . c, d e d, c . b,", "a:2 c, e:2 d, c:2 b,"], WHIRL = ["a c, d e d, c, e . c,", "a c, d f e, d, c . b,"]; weave(comp, 0, chords(COMP, `${both} ${HH}`), COMPS, { vel: 0.64 }); weave(comp, 40, chords(COMP, `${HB2} ${both}`), COMPS, { vel: 0.68 });
    weave(marimba, 0, chords(ARP, once), "a:2 c, d:2 e, c,:3", { vel: 0.6 }); weave(marimba, 8, chords(ARP, end), TURN, { vel: 0.66 }); weave(marimba, 48, chords(ARP, once), WHIRL, { vel: 0.7 }); hold(pad, PAD, 4, HA2, { vel: 0.6 }); hold(trem, PAD, 8, end, { vel: 0.7 }); hold(trem, PAD, 48, both, { vel: 0.76, grow: [0.92, 1.08] });
    const STAB = [".:5 @! .:3", ".:9"]; weave(brass, 8, chords(COMP, end), STAB, { vel: 0.7 }); weave(brass, 48, chords(COMP, both), ["@! .:5 @! .:2", ".:3 @! .:5"], { vel: 0.8 });             // at last in twos across the bars: the floor turns
    // the hunt
    const chase = p % 2 ? strings : trumpet; chase.play(16, HUNT, { vel: 0.92 }); (p % 2 ? trumpet : strings).play(20, cut(HUNT, 4, 8), { vel: 0.8 }); brass.play(16, GROWL, { vel: 0.86 }); hold(trem, PAD, 16, HH, { vel: 0.74, grow: [0.85, 1.1] });
    marimba.play(17, "D#5 B4 D#5 . F5, D#5, B4 . .", { vel: 0.8 }); marimba.play(19, "D#5 C#5 D#5 . G5, D#5, C#5 . .", { vel: 0.8 }); weave(marimba, 20, chords(ARP, "Gm G7 E7 D7"), WHIRL, { vel: 0.7 }); clarinet.play(16, SNAKE[0], { vel: 0.72 }); clarinet.play([18, 19], SNAKE[1], { vel: 0.72 }); bassoon.play([16, 17], TANUKI[0], { vel: 0.76 }); bassoon.play([18, 19], "A2!:2 . D#3:2 A3 G3:2 .", { vel: 0.76 });
    // the eye: a dream, and the cry in it
    const dream = [clarinet, vibes, clarinet, vibes][p]; dream.play(24, B1, { vel: 0.9 }); hold(glass, GLASS, 24, HB1, { vel: 0.7 }); weave(comp, 24, chords(ARP, HB1), dream === vibes ? ".:3 b,:3 c,:3" : ["a:2 b, c:2 d, e,:3", "a:2 c, d:2 e, d,:3"], { vel: 0.58 }); if (dream === vibes) clarinet.play(24, VB, { vel: 0.5 }); kokyu.play(29, "E6!~:5 C#6^:4", { vel: 0.85 }); kokyu.play(25, "C#6~:5 A#5^:4", { vel: 0.75 });
    // the four, two bars each, and none of them stops
    const faces = [[marimba, MONKEY, 0.78], [bassoon, TANUKI, 0.92], [clarinet, SNAKE, 0.8], [trumpet, TIGER, 0.84]], order = [[0, 1, 2, 3], [2, 0, 1, 3], [1, 0, 2, 3], [1, 2, 0, 3]][p];
    order.forEach((a, i) => { const [who, face, vel] = faces[a]; for (let b = 2 * i; b < 8; b++) who.play(32 + b, face[b % 2], { vel: vel * (0.88 + 0.02 * b) }); });
    brass.play([36, 38], "F3+B3+D#4! .:5 F3+B3+D#4 .:2", { vel: 0.76 }); brass.play([37, 39], "G3+B3+C#4! .:2 G3+B3+C#4 .:2 G3+B3+C#4! .:2", { vel: 0.8 }); hold(trem, PAD, 34, "Gm Wt Gm Wt Gm Dw", { vel: 0.72, grow: [0.7, 1.15] }); kokyu.play([32, 36], "B5!~:5 G#5^:4", { vel: 0.85 }); weave(comp, 36, chords(COMP, "Gm Wt Gm Dw"), COMPS, { vel: 0.62 });
    // the dream climbs
    strings.play(40, B2, { vel: 0.94, cres: [0.94, 1.06] }); (p % 2 ? clarinet : trumpet).play(40, B2, { vel: 0.78 }); bassoon.play(40, `B3:6 G#3:3 | A#3:6 C#4:3 | ${cut(VB, 2, 5)} | A#3:6 D4:3 | C#4:3 D#4:3 A3:3 | B3:6 G3:3`, { vel: 0.8 }); hold(trem, PAD, 40, HB2, { vel: 0.72, grow: [0.88, 1.1] }); weave(marimba, 40, chords(ARP, HB2), WHIRL, { vel: 0.7 }); weave(brass, 40, chords(COMP, HB2), ["@! .:8", ".:9"], { vel: 0.78 });
    // cymbals and drums
    cymbal.note([0, 40, 56], 0, "crash", 3, { vel: 0.62 }); cymbal.note([16, 48], 0, "crash", 3, { vel: 0.75 }); cymbal.note([8, 24], 0, "soft", 3, { vel: 0.7 }); swellTo(cymbal, 16, 184, 0.6); swellTo(cymbal, 40, 184, 0.75); swellTo(cymbal, 48, 184, 0.85); kokyu.play(63, "B5!~:5 G#5^:4", { vel: 0.95 });                 // … and the cry, as at the beginning
    const run = [...from(8, 16), ...from(36, 27)], even = run.filter((b) => b % 2 === 0), odds = run.filter((b) => b % 2 === 1);
    shime.hits(even, "X..x.ox.o", { vel: 0.9 }); shime.hits(odds, "x.ox.oxox", { vel: 0.92 }); shime.hits(from(0, 8), "x..x.ox.o", { vel: 0.82 }); rim.hits(from(1, 4, 2), "...x..o..", { vel: 0.9 }); drum.hits(from(0, 8), "X.....x..", { vel: 0.85 }); shime.hits([...from(24, 12), 63], "x..o.oo..", { vel: 0.9 }); rim.hits(even, "...x..o..", { vel: 1 }); rim.hits(odds, "...x..x..", { vel: 1 }); rim.hits(from(24, 12), "...o..o..", { vel: 1 });
    drum.hits(even, "X.....x..", { vel: 0.95 }); drum.hits(odds, "X..x..x..", { vel: 0.95 }); drum.hits([24, 26, 28, 30], "x........", { vel: 0.9 }); drum.hits(from(32, 4), "X.....x..", { vel: 0.9 }); wood.hits([...from(1, 8, 2), ...from(33, 3, 2), ...from(41, 12, 2)], "..o...x..", { vel: 0.85 }); wood.hits([17, 19, 21, 23, 39], "x.ox.ox.o", { vel: 1 });
    shime.hits([31], "o.oo.oxxx", { vel: 1, cres: [0.6, 1.1] });
  };

  defineSong("nue", { title: "鵺 · Waltz of the Black Cloud", space: { size: 2.4, bright: 0.4 }, write(S, level, pass) { S.meter(3); [asleep, steps, cloud, hunt, whirl][level](S, pass); } });
})();
