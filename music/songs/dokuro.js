/* 髑髏, Gashadokuro, the giant skeleton made of the bones of all who starved. It wanders at midnight: first a ringing in the ears, then the clatter
   of its teeth, and then, because the dead have manners, it asks for a dance. A danse macabre as a tango in A harmonic minor, four beats to the bar.
   THE INVITATION (A)  waits for the first beat to pass, climbs, holds, bows: . A B C  E - D# | E C A.  It asks on Am, on E7 (up to the F), on A7;
              then the Neapolitan B flat, and G# and B close round the A like a hand:  F D Bb  G# - B | A.   The second time it climbs on to the high A.
              Am Am/C E7/B E7 | A7 Dm Bb-E7 Am
   THE SIGH (B)        starts on the beat and falls through the fifths:  Dm G7 C F Bb E7 Am B7-E7;   its second half rises instead:  … Bb Am/E Bm7b5-E7 Am
   THE DEVIL'S FIDDLE (C)   a run, then a slide into D# and the fall of a tritone to A. That fall lives in F7 and in B7, and both want to go to E7.
   THE MEMORY (trio)   A major. It begins with the notes of the invitation, but the bass walks down like somebody going home; D minor is where it remembers the end.
   Under it all: the habanera (long, short, even, even), the marcato in four, the sincopa (short long short), and at N2 and N1 the 3+3+2.
     N5  midnight: twelve strokes of the bell on E, a few knuckles, the harmonica hums the invitation far away, the clarinet sighs
     N4  the first dance step: habanera, clappers, invitation, sigh, invitation
     N3  the bones assemble, joint by joint; full tango; the sigh begins almost alone
     N2  the tango in threes breaks off: the skeleton remembers being alive; then it remembers what it is
     N1  the whole graveyard: invitation, fiddle and xylophone in a chase, the sigh, the invitation at full height; it does not end, it falls into F,
         gathers itself for a grand last phrase and the two last chords of every tango, and slides back to the beginning */
"use strict";
{
  /* ---------------- The tunes; one step is an eighth, eight to a bar ---------------- */
  const HEAD = ". A4 B4 C5 E5!:3 D#5 | E5:2 C5:2 A4:3 . | . G#4 B4 D5 F5!:3 E5 | D5:2 B4:2 G#4:3 .";
  const A1 = `${HEAD} | . A4 C#5 E5 G5!:3 E5 | F5:2 D5:2 A4:3 . | F5!:2 D5 Bb4 G#4:3 B4 | A4:4 .:4`;
  const A2 = `${HEAD} | . A4 C#5 E5 A5!:3 G5 | F5:2 D5:2 A5:3 . | Bb5!:2 F5 D5 G#5:3 B5 | A5:4 .:4`;
  const B1 = "F5!:3 E5 D5:2 A5:2 | G5:5 F5 E5 D5 | E5!:3 D5 C5:2 G5:2 | F5:5 E5 D5 C5 | D5!:3 C5 Bb4:2 F5:2 | E5:5 F5 D5 B4 | C5!:3 B4 A4:2 E5:2 | D#5!:4 E5:3 .";
  const B2 = "F5!:3 E5 D5:2 A5:2 | B5:5 A5 G5 F5 | G5!:3 F5 E5:2 C6:2 | A5:5 G5 F5 E5 | D5!:3 F5 Bb5:4 | A5!:4 E5:2 C5:2 | B4:2 D5 F5 E5:2 G#4:2 | A4:5 .:3";
  const C = "A4/B4 C5/E5 A5! E5 . A5/B5 C6/B5 A5/E5 | D#5!~2:3 A4 . C5/D#5 F5/D#5 C5/A4 | A4/B4 C5/E5 A5! E5 . A5/B5 C6/B5 A5/E5 | D#5!~2:3 A4 . B4/D#5 F#5/D#5 B4/A4";
  const C2 = "D5/E5 F5/A5 D6! A5 . D6/C6 Bb5/A5 G5/F5 | E5!:3 C5 . A5/G#5 A5/B5 C6/A5 | D#6!~2:3 A5 . C6/A5 F5/D#5 C5/A4 | G#4/B4 D5/F5 E5:2 G#5/B5 D6/B5 G#5 E5";
  const T1 = ". A4 B4 C#5 E5:4 | G#5:5 F#5 E5:2 | . F#4 A4 C#5 F#5:4 | E5:5 D5 C#5:2 | . D5 E5 F#5 A5:4 | A5:3 G#5 E5:2 C#5:2 | D5:3 C#5 B4:2 F#5:2 | E5:4 D5:2 B4:2";
  const T2 = ". A4 B4 C#5 E5:4 | G#5:5 F#5 E5:2 | . F#5 G#5 A5 C#6:4 | A5:5 G5 E5:2 | F#5!:3 E5 D5:2 A5:2 | F5:5 E5 D5:2 | E5:3 C#5 B4:2 D5:2 | C#5:4 .:4";
  const CODA = "Bb5!:3 A5 F5:2 D5:2 | C6!:3 B5 A5:2 E5:2 | D5/F5 A5/B5 D6!:2 B5:2 E5 G#5";
  // tenors: they move while the tune holds
  const VA = "E4:4 C4:4 | A3:4 C4 D4 E4:2 | D4:6 B3:2 | B3:4 D4 E4 F4:2", VA1 = `${VA} | E4:6 C#4:2 | D4:4 A3 D4 F4:2 | F4:4 E4:2 D4:2 | C4:4 A3:2 .:2`, VA2 = `${VA} | G4:4 E4:4 | F4:4 D4 F4 A4:2 | F4:4 D4:4 | C4:4 .:4`;
  const VB1 = "D4:4 A3:4 | B3 C4 D4 F4 D4:4 | C4:4 G3:4 | A3 Bb3 C4 F4 C4:4 | Bb3:4 D4:4 | G#3 A3 B3 D4 B3:4 | A3:4 C4:4 | A3:4 G#3:3 .";
  const VB2 = "D4:4 A3:4 | D4 E4 F4 D4 B3:4 | C4:4 E4:4 | C4 D4 F4 C4 A3:4 | Bb3:4 D4:4 | C4:4 A3:4 | F4:4 D4:4 | C4:5 .:3";
  const VC = "E4:8 | D#4:6 C4:2 | C4:4 E4:4 | D#4:6 F#4:2 | F4:8 | E4:6 C4:2 | D#4:4 A4:4 | G#4:4 B3:4";                                                       // the chase has a lament under it
  const VT1 = "C#4:8 | B3:4 E4:4 | A3:4 C#4:4 | C#4:4 A3:4 | D4:4 F#4:4 | E4:8 | D4:4 B3:4 | B3:4 G#3:4", VT2 = "C#4:8 | B3:4 E4:4 | A3:4 F#4:4 | G4:4 E4:4 | F#4:4 D4:4 | F4:4 B3:4 | C#4:4 B3:4 | A3:4 G#3:4";
  // above: long notes, and a turn where the tune bows
  const K1 = "C6:8 | A5:4 . A5/B5 C6:2 | B5:8 | G#5:4 . B4/E5 G#5:2 | C#6:6 A5:2 | D6:4 . F5/A5 D6:2 | D6:4 B5:4 | C6:4 .:4";
  const K2 = "C6:8 | A5:4 . A5/B5 C6:2 | B5:8 | G#5:4 . B4/E5 G#5:2 | C#6:8 | D6:4 . F5/A5 D6:2 | D6:4 D6:4 | C6:4 .:4", KB = "A5:8 | D6:6 B5:2 | C6:8 | C6:6 A5:2 | Bb5:4 D6:4 | C6:8 | A5:4 B5:4 | A5:5 .:3";
  // what answers the bow, bars 2 4 6 8: knuckles, or the shamisen with the flat second of the old scale
  const KNUCKLE = ".:8 | .:4 A5/G#5 A5/E5 C5 . | .:8 | .:4 G#5/F5 D5/B4 G#4 . | .:8 | .:4 F5/E5 F5/D5 A4 . | .:8 | .:4 A5/G#5 A5/E5 C5/E5 A5";
  const SAMI = ".:8 | .:4 E5! F5/E5 C5 A4 | .:8 | .:4 B4! D5/B4 G#4 E4 | .:8 | .:4 A4! Bb4/A4 F4 D4 | .:8 | .:4 A4! Bb4/A4 E4 A4";
  const UP = ".:4 E4/F4 G#4/B4 D5/F5 G#5/B5", SLIDE = ".:4 E5/F5 G#5/A5 B5/C6 D6/B5";                   // over E7, back into the dance

  /* ---------------- The harmony; X/Y: a chord for each half of the bar ---------------- */
  const HA = "Am AmC E7B E7 A7 Dm Bb/E7 Am", HAT = "Am AmC E7B E7 A7 Dm Bb/E7 Am/E7", HAF = "Am AmC E7B E7 A7 Dm Bb/E7 F", HB1 = "Dm G7 C F Bb E7 Am B7/E7", HB2 = "Dm G7 C F Bb AmE Hd/E7 Am";
  const HC = "Am F7 Am B7 Dm Am F7 E7", HI = "Am F7 Am B7/E7", HT1 = "A EG Fs AE D AC Bm E7", HT2 = "A EG Fs A7G D Ds AE/E7 A/E7";
  //   bass a b c | the chord in the hand | broken chord a-f
  const CHORDS = {
    Am: ["A1 E2 C2", "E3 A3 C4", "A3 C4 E4 A4 C5 E5"], AmC: ["C2 E2 A1", "E3 A3 C4", "A3 C4 E4 A4 C5 E5"], AmE: ["E2 A1 C2", "E3 A3 C4", "A3 C4 E4 A4 C5 E5"],
    E7: ["E2 B1 G#1", "G#3 B3 D4", "G#3 B3 D4 G#4 B4 D5"], E7B: ["B1 D2 G#1", "G#3 B3 D4", "G#3 B3 D4 G#4 B4 D5"], A7: ["A1 E2 C#2", "G3 A3 C#4", "A3 C#4 E4 G4 A4 C#5"],
    Dm: ["D2 A1 F2", "F3 A3 D4", "A3 D4 F4 A4 D5 F5"], Bb: ["Bb1 F2 D2", "F3 Bb3 D4", "Bb3 D4 F4 Bb4 D5 F5"], G7: ["G1 D2 B1", "F3 B3 D4", "B3 D4 G4 B4 D5 G5"],
    C: ["C2 G1 E2", "E3 G3 C4", "C4 E4 G4 C5 E5 G5"], F: ["F1 C2 A1", "F3 A3 C4", "A3 C4 F4 A4 C5 F5"], F7: ["F1 C2 A1", "F3 A3 D#4", "A3 C4 D#4 F4 A4 C5"],
    B7: ["B1 F#2 D#2", "F#3 A3 D#4", "A3 B3 D#4 F#4 A4 B4"], Hd: ["B1 F2 D2", "F3 A3 D4", "A3 B3 D4 F4 A4 B4"],
    A: ["A1 E2 C#2", "E3 A3 C#4", "A3 C#4 E4 A4 C#5 E5"], EG: ["G#1 E2 B1", "E3 B3 E4", "G#3 B3 E4 G#4 B4 E5"], Fs: ["F#1 C#2 A1", "F#3 A3 C#4", "A3 C#4 F#4 A4 C#5 F#5"], AE: ["E2 A1 C#2", "E3 A3 C#4", "A3 C#4 E4 A4 C#5 E5"],
    D: ["D2 A1 F#2", "F#3 A3 D4", "A3 D4 F#4 A4 D5 F#5"], AC: ["C#2 E2 A1", "E3 A3 E4", "A3 C#4 E4 A4 C#5 E5"], Bm: ["B1 F#2 D2", "F#3 A3 D4", "B3 D4 F#4 A4 B4 D5"], A7G: ["G1 E2 C#2", "E3 A3 C#4", "G3 C#4 E4 G4 A4 C#5"], Ds: ["D2 A1 F2", "F3 B3 D4", "B3 D4 F4 A4 B4 D5"],
  };
  const BASS = 0, HAND = 1, BROKEN = 2;
  // the steps: words are eighths; a-f notes of the chord, @ all of them
  const HABANERA = "a!:1.5 b,:.5 d b, a:1.5 b,:.5 d d,", STROLL = "a!:3 b, d:2 b,:2", WALK = "a!:2 b:2 c:2 b:2", THREES = "a!:3 b!:3 c:2", GROUND = "a:8", OFFBASS = ". d . b . d . b";
  const MARCATO = "@!:2 @:2 @!:2 @:2", OFF = ".:2 @:2 .:2 @:2", SINCOPA = "@ @!:2 @ @:2 @:2", TANGO = "@!:3 @!:3 @:2", RATTLE = "d/f e c e d/f e c e", BONES = ". e/f d e . e/f d e";
  const RIPPLE = "a c d a e d c b", STREAM = "a/c d/e f/e d/c a/c d/e f/e d/c";

  /* ---------------- Helpers ---------------- */
  const oct = (text, n) => text.replace(/([A-G][#b]?)(\d)/g, (_, k, o) => k + (Number(o) + n));
  const cut = (text, from, to) => text.split(" | ").slice(from, to).join(" | "), few = (harmony, from, to) => harmony.split(" ").slice(from, to).join(" ");
  const weep = (text) => text.replace(/([EFGA]5)!:3/g, "$1!~:3").replace(/ A4:3/g, " A4^:3");                       // a lone player slides into the long note and lets the bow fall
  const rows = (a, n, step = 1) => Array.from({ length: n }, (_, i) => a + i * step);
  /* A figure for each bar of a harmony; several figures take turns. In the bass d is a, an octave up where that is not too high. up: octaves higher, both: in octaves, deep: false keeps the tuba in its range. */
  const fig = (part, column, bar, harmony, shapes, { up = 0, both, deep = true, grow = [1, 1], vel = 0.6, ...o } = {}) => harmony.split(" ").forEach((pair, i, all) => {
    const [x, y = x] = pair.split("/"), list = [].concat(shapes), set = [x, y].map((c) => oct(CHORDS[c][column], up).split(" ")).map((s) => (column === BASS ? [...s, oct(s[0], /[DE]2/.test(s[0]) ? 0 : 1)] : s).map((n) => (deep ? n : n.replace(/(F#?)1/, "$12")))); let shape = list[i % list.length], at = 0;
    const size = (w) => Number(w.split(":")[1] || 1), starts = shape.split(" ").map((w) => { const s = at; at += size(w); return s; });
    if (x !== y && !starts.includes(4)) shape = shape.includes("@") ? MARCATO : shape === GROUND ? "a:4 a:4" : "a!:3 b, a!:3 c,";                       // a new chord is a new step
    at = 0;
    part.play(bar + i, shape.split(" ").map((w) => {
      const s = set[at < 4 ? 0 : 1]; at += size(w);
      return w.replace(/([a-f@])([!,~]*)/g, (_, c, end) => (c === "@" ? s : [s["abcdef".indexOf(c)]]).flatMap((n) => (both ? [n, oct(n, 1)] : [n])).map((n) => n + end).join("+"));
    }).join(" "), { ...o, vel: vel * (grow[0] + (grow[1] - grow[0]) * i / Math.max(1, all.length - 1)) });
  });
  const hold = (part, bar, harmony, o = {}) => harmony.split(" ").forEach((pair, i) => fig(part, HAND, bar + i, pair, pair.includes("/") ? "@:4 @:4" : "@:8", { vel: 0.5, ...o }));
  /* The players of a level. A part is opened with its first note, so that no level loads an instrument it does not play. */
  const players = (S, book) => Object.fromEntries(Object.entries(book).map(([key, [inst, vol, pan, echo, more = {}]]) => {
    let p; const act = (how) => (...x) => (p = p || S.part(inst, { vol, pan, echo, ...more }))[how](...x);
    return [key, { play: act("play"), hits: act("hits"), note: act("note") }];
  }));
  const SHORT = { damp: true, release: 0.12 }, SOFT = { damp: true, release: 0.4 }, PAD = { attack: 0.25, release: 0.6 };

  /* ---------------- N5: midnight ---------------- */
  const midnight = (S, p) => {
    S.tempo(80); S.bars(20); S.volume(1);
    const { bell, ring, far, clarinet, piano, low, pizz, xylo, hyoshigi, ratchet } = players(S, {
      bell: ["tubular", 0.6, 0.1, 0.6], ring: ["violin", 0.24, 0.4, 0.6, { attack: 1.8, release: 1.8 }], far: ["harmonica", 0.92, -0.2, 0.55, { attack: 0.05, tone: 2200 }], clarinet: ["clarinet", 0.76, 0.2, 0.42, { attack: 0.05 }],
      piano: ["piano", 0.5, -0.1, 0.4], low: ["piano", 0.68, -0.05, 0.35, SOFT], pizz: ["pizz", 0.98, 0.05, 0.35], xylo: ["xylo", 0.45, 0.45, 0.5], hyoshigi: ["hyoshigi", 0.52, -0.45, 0.6], ratchet: ["ratchet", 0.16, 0.5, 0.5] });
    // twelve strokes: eight in the empty street, four into the tune. E belongs to all these chords
    rows(0, 4).forEach((b) => { bell.note(b, 0, "E4", 4, { vel: 0.72 }); bell.note(b, 2, "E4", 4, { vel: 0.6 }); bell.note(b + 4, 0, "E4", 4, { vel: 0.5 - 0.06 * b }); });
    ring.play(0, "E6:32", { vel: 0.6 }); fig(low, BASS, 0, "Am AmC F E7", ["a:8", "a:6 b,:2"], { both: true, vel: 0.55 });
    // knuckles
    xylo.play(1, ".:5 D#5! A4 . | .:8 | .:3 D#5! A4 . G#4, B4,", { vel: 0.6 }); hyoshigi.hits([0, 2], "............x.o.", { vel: 0.8 }); hyoshigi.hits([1, 3], "......x.........", { vel: 0.8 });
    // the invitation, two streets away
    (p === 2 ? clarinet : far).play(4, A1, { vel: 0.66 }); fig(pizz, BASS, 4, HA, [STROLL, "a!:3 b, c:4"], { up: 1, vel: 0.55 }); fig(piano, HAND, 5, few(HA, 1, 8), ".:2 @,:2 .:2 @,:2", { vel: 0.5 });
    xylo.play(4, p % 2 ? SAMI.replace("G#4 E4", "G#4 B4").replace("F4 D4", "F5 D5").replace("A4 E4 A4", "A4 C5 A4") : KNUCKLE, { vel: 0.42 }); (p === 2 ? far : clarinet).play(8, cut(VA1, 4, 8), { vel: 0.45 }); ratchet.note(11, 2.5, "crank", 1, { vel: 0.5 });
    // the sigh
    (p === 1 || p === 2 ? far : clarinet).play(12, B1, { vel: 0.7 }); (p === 1 || p === 2 ? clarinet : far).play(12, VB1, { vel: 0.42 });
    fig(low, BASS, 12, HB1, ["a:5 b,:3", "a:3 b, c:4"], { up: 1, vel: 0.52 }); fig(piano, BROKEN, 12, HB1, [". b, c, d . d, c, b,", ". c, d, e . e, d, c,"], { vel: 0.5, grow: [0.9, 1.1] });
    fig(pizz, BASS, 16, "Bb E7 Am B7/E7", STROLL, { up: 1, vel: 0.5 }); hyoshigi.hits([13, 15, 17], "............x.o.", { vel: 0.7 }); if (p % 2) xylo.play(13, ".:5 B5, G5, . | .:8 | .:5 A5, F5, .", { vel: 0.4 }); xylo.play(19, ".:5 E5, G#5, B5,", { vel: 0.4 });
  };

  /* ---------------- N4: the first dance step ---------------- */
  const step = (S, p) => {
    S.tempo(92); S.bars(24); S.volume(0.78);
    const { bell, box, tune, violin, clarinet, viola, piano, low, pizz, bass, xylo, sami, hyoshigi, ratchet } = players(S, {
      bell: ["tubular", 0.48, 0.1, 0.5], tune: ["harmonica", 1.13, -0.15, 0.38, { tone: 2300 }], box: ["harmonica", 0.37, -0.4, 0.3, { tone: 2200 }], violin: ["violin", 0.83, 0.25, 0.42, { tone: 2700 }], clarinet: ["clarinet", 0.96, 0.2, 0.36], viola: ["viola", 0.42, 0.35, 0.4, PAD],
      piano: ["piano", 0.47, -0.1, 0.28, SHORT], low: ["piano", 0.5, -0.05, 0.25, SOFT], pizz: ["pizz", 0.82, 0.05, 0.28], bass: ["bass", 0.95, 0, 0.18], xylo: ["xylo", 0.42, 0.45, 0.4], sami: ["shamisen", 0.5, 0.5, 0.35], hyoshigi: ["hyoshigi", 0.51, -0.45, 0.45], ratchet: ["ratchet", 0.16, 0.5, 0.45] });
    // invitation 0-7, sigh 8-15, invitation 16-23
    const all = `${HA} ${HB1} ${HAT}`; bell.note([0, 16], 0, "E4", 4, { vel: 0.7 }); ratchet.note([7, 23], 2, "crank", 1, { vel: 0.55 });
    fig(bass, BASS, 0, all, [STROLL, "a!:3 b, c:3 b,"], { vel: 0.6 }); fig(pizz, BASS, 0, HA, HABANERA, { up: 1, vel: 0.55 }); fig(pizz, BASS, 16, HAT, HABANERA, { up: 1, vel: 0.6 });
    fig(piano, HAND, 0, HA, [".:3 @ .:2 @:2", OFF], { vel: 0.52 }); fig(piano, HAND, 16, HAT, [SINCOPA, OFF], { vel: 0.55 }); fig(low, BROKEN, 8, HB1, RIPPLE, { vel: 0.5, grow: [0.85, 1.15] });
    hyoshigi.hits(rows(0, 8), "X..xx.o.........", { vel: 0.8 }); hyoshigi.hits(rows(16, 7), "X..xx.o.x.......", { vel: 0.85 }); hyoshigi.hits([9, 11, 13, 15], "............x.o.", { vel: 0.75 });
    const [first, sigh, sings] = [[tune, clarinet, violin], [violin, tune, tune], [clarinet, violin, tune], [tune, violin, clarinet]][p], as = (who, t) => (who === violin ? weep(t) : t);
    first.play(0, as(first, A1), { vel: 0.74 }); xylo.play(0, p % 2 ? cut(KNUCKLE, 0, 4) : KNUCKLE, { vel: 0.5 }); if (p % 2) sami.play(4, cut(SAMI, 4, 8), { vel: 0.6 });
    (first === clarinet ? tune : clarinet).play(4, cut(VA1, 4, 8), { vel: 0.46 });
    // the sigh; the viola comes in under it
    sigh.play(8, B1, { vel: 0.74, cres: [0.92, 1.1] }); viola.play(8, VB1, { vel: 0.62 }); if (sigh !== tune) hold(box, 12, "Bb E7 Am B7/E7", { vel: 0.5, grow: [0.8, 1.1] });
    // again, higher
    sings.play(16, as(sings, A2), { vel: 0.8 }); viola.play(16, VA2, { vel: 0.66 }); if (p % 2) sami.play(16, cut(SAMI, 0, 7), { vel: 0.62 }); else xylo.play(16, cut(KNUCKLE, 0, 7), { vel: 0.52 }); if (sings !== tune) fig(box, HAND, 16, HAT, [".:3 @:3 @:2", OFF], { vel: 0.6, len: 0.4 });
    piano.play(23, UP, { vel: 0.5, cres: [0.7, 1.1] }); (p % 2 ? sami : xylo).play(15, ".:4 G#4 B4 D5/B4 G#4", { vel: 0.5 });
  };

  /* ---------------- N3: the bones assemble ---------------- */
  const bones = (S, p) => {
    S.tempo(104); S.bars(28); S.volume(0.75);
    const { bell, tune, box, violin, clarinet, viola, line, trumpet, piano, right, low, pizz, bass, tuba, xylo, balafon, sami, hyoshigi, snare, ratchet } = players(S, {
      bell: ["tubular", 0.56, 0.1, 0.45], tune: ["harmonica", 1.16, -0.15, 0.32, { tone: 2300 }], box: ["harmonica", 0.44, -0.4, 0.25, { tone: 2200 }], violin: ["violin", 0.84, 0.25, 0.36, { tone: 2700 }], clarinet: ["clarinet", 0.98, 0.2, 0.32], viola: ["viola", 0.42, 0.35, 0.36, { attack: 0.12, release: 0.4 }], line: ["viola", 0.98, 0.1, 0.34], trumpet: ["mutetrumpet", 0.81, -0.3, 0.36, { tone: 3500 }],
      piano: ["piano", 0.46, -0.1, 0.22, SHORT], right: ["piano", 0.55, 0.1, 0.25], low: ["piano", 0.46, -0.05, 0.2, SHORT], pizz: ["pizz", 0.87, 0.05, 0.24], bass: ["bass", 1.1, 0, 0.15], tuba: ["tuba", 0.72, 0, 0.2], xylo: ["xylo", 0.44, 0.45, 0.34], balafon: ["balafon", 0.6, -0.5, 0.28], sami: ["shamisen", 0.55, 0.5, 0.3], hyoshigi: ["hyoshigi", 0.54, -0.45, 0.4], snare: ["snare", 0.62, 0.15, 0.3], ratchet: ["ratchet", 0.18, 0.5, 0.4] });
    // joint by joint 0-3, invitation 4-11, sigh 12-19, invitation 20-27
    bell.note([0, 20], 0, "E4", 4, { vel: 0.75 }); ratchet.note([0, 19], 3, "crank", 1, { vel: 0.6 }); ratchet.note(2, 3, "fast", 1, { vel: 0.5 });
    (p % 2 ? clarinet : violin).play(0, cut(C, 0, 2), { vel: 0.72 }); xylo.play(2, "A4/B4 C5/E5 A5! E5 . A5/B5 C6/B5 A5/E5 | D#5!:3 A4 . G#4/B4 D5/F5 E5/D5", { vel: 0.7 }); balafon.play(2, "A4/B4 C5/E5 A5! E5 . A5/B5 C6/B5 A5/E5 | D#5!:3 A4 .:4", { vel: 0.7 });
    fig(low, BASS, 0, HI, [STROLL, WALK], { both: true, vel: 0.6 }); fig(piano, HAND, 1, "F7 Am B7/E7", [SINCOPA, MARCATO], { vel: 0.55, grow: [0.85, 1.1] });
    hyoshigi.hits(rows(0, 27), "X..xx.o.........", { vel: 0.8 }); hyoshigi.hits(rows(4, 8), "........x.......", { vel: 0.7 }); snare.hits(1, "............o.oo|x...o...x..oo.oo|x..oo.o.x.oooooo", { vel: 0.8 });
    // the full tango
    for (const [b, h] of [[4, HA], [20, HAT]]) {
      const v = b > 4 ? 1.07 : 1; fig(low, BASS, b, h, WALK, { up: 1, vel: 0.62 * v }); fig(piano, HAND, b, h, [SINCOPA, OFF], { vel: 0.56 * v }); fig(pizz, BASS, b, h, HABANERA, { up: 1, vel: 0.55 * v }); fig(bass, BASS, b, h, STROLL, { vel: 0.66 * v });
      fig(balafon, BROKEN, b, h, [". e/f d e . e/f d e", ". f/e d e . . . ."], { vel: 0.5 * v }); snare.hits(rows(b, 7), "x...o.o.x..o..oo", { vel: 0.85 * v }); snare.hits(b + 7, "x..oo.o.x.ooxxxX", { vel: 0.9 * v, cres: [0.7, 1.1] });
    }
    fig(tuba, BASS, 20, HAT, "a!:3 . a:3 .", { deep: false, vel: 0.65 });
    const [first, sigh, sings] = [[tune, violin, line], [line, clarinet, tune], [trumpet, tune, violin], [violin, trumpet, line]][p], as = (who, t) => (who === violin ? weep(t) : t);
    first.play(4, as(first, A1), { vel: 0.8 }); xylo.play(4, KNUCKLE, { vel: 0.58 }); (first === violin ? clarinet : viola).play(4, VA1, { vel: 0.62 });
    // the sigh, almost alone; then it opens
    sigh.play(12, B2, { vel: sigh === clarinet ? 0.95 : 0.8, cres: [0.88, 1.12] }); fig(pizz, BASS, 12, HB2, [STROLL, HABANERA], { up: 1, vel: 0.55, grow: [0.85, 1.15] }); fig(right, BROKEN, 12, "Dm G7 C F", RIPPLE, { vel: 0.5 }); fig(right, BROKEN, 16, "Bb AmE Hd/E7 Am", STREAM, { vel: 0.52, grow: [0.85, 1.1] });
    fig(bass, BASS, 14, few(HB2, 2, 8), [GROUND, STROLL], { vel: 0.55 }); (sigh === clarinet ? viola : clarinet).play(12, VB2, { vel: 0.55 }); hold(viola, 16, "Bb AmE Hd/E7 Am", { vel: 0.6, grow: [0.8, 1.1] }); fig(low, BASS, 16, "Bb AmE Hd/E7 Am", STROLL, { both: true, vel: 0.55, grow: [0.85, 1.1] });
    snare.hits(16, "............o.oo|....o.......o.oo|x..oo.o.x..oo.oo|x..oo.o.x.ooxxxX", { vel: 0.8, cres: [0.6, 1.1] }); xylo.play(19, ".:5 A5/G#5 A5/E5 C5/E5", { vel: 0.55 });
    // at full height
    sings.play(20, as(sings, A2), { vel: 0.86 }); if (sings === line) tune.play(20, A2, { vel: 0.62 }); else line.play(20, oct(A2, -1), { vel: 0.68 }); clarinet.play(20, VA2, { vel: 0.6 }); if (sings !== violin) violin.play(20, K2, { vel: 0.56 });
    (p % 2 ? sami : xylo).play(20, cut(p % 2 ? SAMI : KNUCKLE, 0, 7), { vel: 0.66 }); right.play(27, UP, { vel: 0.6, cres: [0.75, 1.15] });
  };

  /* ---------------- N2: the memory ---------------- */
  const memory = (S, p) => {
    S.tempo(118); S.bars(32); S.volume(0.79);
    const { bell, tune, box, violin, clarinet, viola, line, trumpet, piano, right, low, pizz, bass, tuba, xylo, balafon, sami, hyoshigi, snare, ratchet } = players(S, {
      bell: ["tubular", 0.6, 0.1, 0.42], tune: ["harmonica", 1.2, -0.15, 0.32, { tone: 2300 }], box: ["harmonica", 0.46, -0.4, 0.22, { tone: 2200 }], violin: ["violin", 0.88, 0.25, 0.36, { tone: 2700 }], clarinet: ["clarinet", 0.98, 0.2, 0.32], viola: ["viola", 0.45, 0.35, 0.36, { attack: 0.15, release: 0.45 }], line: ["viola", 1.1, 0.1, 0.32], trumpet: ["mutetrumpet", 0.98, -0.3, 0.32, { tone: 3500 }],
      piano: ["piano", 0.48, -0.1, 0.18, SHORT], right: ["piano", 0.55, 0.1, 0.28], low: ["piano", 0.49, -0.05, 0.16, SHORT], pizz: ["pizz", 0.99, 0.05, 0.22], bass: ["bass", 1.3, 0, 0.14], tuba: ["tuba", 0.83, 0, 0.16], xylo: ["xylo", 0.44, 0.45, 0.3], balafon: ["balafon", 0.69, -0.5, 0.24], sami: ["shamisen", 0.6, 0.5, 0.26], hyoshigi: ["hyoshigi", 0.58, -0.45, 0.34], snare: ["snare", 0.7, 0.15, 0.26], ratchet: ["ratchet", 0.2, 0.5, 0.35] });
    // invitation 0-7, memory 8-23, invitation 24-31
    bell.note([0, 24], 0, "E4", 4, { vel: 0.8 }); bell.note([8, 16], 0, "E4", 4, { vel: 0.5 }); ratchet.note([7, 23], 2, "fast", 1, { vel: 0.6 });
    for (const [b, h] of [[0, HA], [24, HAT]]) {
      const v = b ? 1.06 : 1, n = b ? 8 : 7;                      // the first time the dance breaks off in its last bar
      const hh = few(h, 0, n);
      fig(low, BASS, b, hh, [THREES, WALK], { both: true, vel: 0.66 * v }); fig(piano, HAND, b, hh, [TANGO, SINCOPA], { vel: 0.6 * v }); fig(bass, BASS, b, hh, [THREES, HABANERA], { vel: 0.7 * v, len: 0.9 }); fig(tuba, BASS, b, hh, THREES, { deep: false, vel: 0.66 * v, len: 0.7 });
      fig(balafon, BROKEN, b, hh, [RATTLE, BONES], { vel: 0.5 * v }); fig(viola, HAND, b, hh, TANGO, { vel: 0.62 * v, len: 0.5 });
      snare.hits(rows(b, n - 1), "X..o..X..o..X.oo", { vel: 0.85 * v }); hyoshigi.hits(rows(b, n), "X..xx.o.........", { vel: 0.85 }); if (!b || p % 2 === 0) xylo.play(b, cut(KNUCKLE, 0, 7), { vel: 0.68 * v }); if (!b) snare.hits(6, "X.ooX.ooX.xxxxXX", { vel: 0.9, cres: [0.75, 1.1] });
    }
    snare.hits(30, "X.ooX.ooX.ooX.oo|X..oo.o.X.xxxxXX", { vel: 0.92, cres: [0.8, 1.1] });
    const [first, sings] = [[line, violin], [tune, line], [violin, tune], [trumpet, line]][p], as = (who, t) => (who === violin ? weep(t) : t);
    first.play(0, as(first, A1), { vel: 0.86 }); if (first !== tune) tune.play(4, cut(A1, 4, 8), { vel: 0.6 }); clarinet.play(0, VA1, { vel: 0.6 });
    low.play(7, "A1+A2!:2 .:6", { vel: 0.7 }); piano.play(7, "E3+A3+C4!:2 .:6", { vel: 0.66 }); bass.play(7, "A1!:2 .:6", { vel: 0.75 }); snare.hits(7, "X...............", { vel: 0.9 }); right.play(7, ".:4 E4, A4, B4, C#5,", { vel: 0.6 });
    // it remembers being alive
    const [remembers, then] = [[tune, violin], [clarinet, tune], [violin, tune], [line, violin]][p];
    remembers.play(8, T1, { vel: 0.72 }); then.play(16, T2, { vel: 0.82, cres: [0.9, 1.08] }); (remembers === clarinet ? line : clarinet).play(8, VT1, { vel: 0.5 }); line.play(16, VT2, { vel: 0.58 }); if (then !== tune) hold(box, 20, "D Ds AE/E7 A/E7", { vel: 0.5 }); else clarinet.play(16, oct(VT2, 1), { vel: 0.42 });
    fig(right, BROKEN, 8, HT1, [RIPPLE, "a c d f e d c d"], { vel: 0.5 }); fig(right, BROKEN, 16, HT2, [RIPPLE, STREAM], { vel: 0.52, grow: [0.85, 1.12] }); fig(pizz, BASS, 8, `${HT1} ${HT2}`, [STROLL, HABANERA], { up: 1, vel: 0.52, grow: [0.9, 1.1] }); fig(bass, BASS, 10, "Fs AE D AC Bm E7", GROUND, { vel: 0.5 }); fig(bass, BASS, 16, HT2, STROLL, { vel: 0.6 });
    hold(viola, 16, HT2, { vel: 0.5 }); hyoshigi.hits(rows(17, 4, 2), "............x.o.", { vel: 0.6 });
    // and then it remembers what it is
    snare.hits(22, "............o.oo|x..oo.o.x.oxxxXX", { vel: 0.85, cres: [0.5, 1.1] }); xylo.play(23, ".:4 G#5/A5 B5/G#5 F5/E5 D5/B4", { vel: 0.7 }); balafon.play(23, ".:4 G#4/A4 B4/G#4 F4/E4 D4/B3", { vel: 0.7 });
    sings.play(24, as(sings, A2), { vel: 0.92 }); if (sings !== line) line.play(24, oct(A2, -1), { vel: 0.8 }); if (sings !== tune) tune.play(24, A2, { vel: 0.7 }); clarinet.play(24, VA2, { vel: 0.66 }); if (sings !== violin) violin.play(24, K2, { vel: 0.7 });
    if (p % 2) sami.play(24, cut(SAMI, 0, 7), { vel: 0.7 }); right.play(31, UP, { vel: 0.7, cres: [0.8, 1.15] });
  };

  /* ---------------- N1: the whole graveyard ---------------- */
  const graveyard = (S, p) => {
    S.tempo(132); S.bars(36); S.volume(0.68);
    const { bell, tune, box, violin, clarinet, viola, line, trumpet, piano, right, low, pizz, bass, tuba, xylo, balafon, sami, hyoshigi, snare, ratchet } = players(S, {
      bell: ["tubular", 0.62, 0.1, 0.4], tune: ["harmonica", 1.26, -0.15, 0.28, { tone: 2300 }], box: ["harmonica", 0.44, -0.4, 0.2, { tone: 2200 }], violin: ["violin", 1.01, 0.25, 0.32, { tone: 2700 }], clarinet: ["clarinet", 1.12, 0.2, 0.28], viola: ["viola", 0.5, 0.35, 0.28], line: ["viola", 1.21, 0.1, 0.3], trumpet: ["mutetrumpet", 0.65, -0.3, 0.28, { tone: 3500 }],
      piano: ["piano", 0.44, -0.1, 0.15, SHORT], right: ["piano", 0.6, 0.1, 0.22], low: ["piano", 0.52, -0.05, 0.14, SHORT], pizz: ["pizz", 0.98, 0.05, 0.2], bass: ["bass", 1.6, 0, 0.12], tuba: ["tuba", 0.99, 0, 0.14], xylo: ["xylo", 0.47, 0.45, 0.26], balafon: ["balafon", 0.78, -0.5, 0.2], sami: ["shamisen", 0.65, 0.5, 0.22], hyoshigi: ["hyoshigi", 0.61, -0.45, 0.3], snare: ["snare", 0.8, 0.15, 0.24], ratchet: ["ratchet", 0.22, 0.5, 0.3] });
    // invitation 0-7, chase 8-15, sigh 16-23, invitation 24-31, the grand last phrase 32-35
    const HE = "Bb AmE Hd/E7"; bell.note([0, 24], 0, "E4", 4, { vel: 0.9 }); bell.note([8, 33], 0, "A4", 4, { vel: 0.7 }); ratchet.note([7, 15, 23], 2, "fast", 1, { vel: 0.7 });
    for (const [b, h] of [[0, HA], [24, HAF]]) {
      const v = b ? 1.05 : 1;
      fig(low, BASS, b, h, [THREES, WALK], { both: true, vel: 0.72 * v }); fig(piano, HAND, b, h, [TANGO, SINCOPA], { vel: 0.64 * v }); fig(bass, BASS, b, h, [HABANERA, WALK], { vel: 0.74 * v, len: 0.8 }); fig(tuba, BASS, b, h, [THREES, WALK], { deep: false, vel: 0.7 * v, len: 0.6 });
      fig(balafon, BROKEN, b, h, [RATTLE, BONES], { vel: 0.56 * v }); fig(viola, HAND, b, h, TANGO, { vel: 0.62 * v, len: 0.4 }); snare.hits(rows(b, 7), "X.oo..X.o.o.X.oo", { vel: 0.9 * v }); snare.hits(b + 7, "X.ooX.ooX.xxxxXX", { vel: 0.95, cres: [0.8, 1.1] });
      hyoshigi.hits(rows(b, 8), "X..xx.o.........", { vel: 0.85 }); clarinet.play(b, b ? VA2.replace("C4:4 .:4", "C4:4 A3:4") : VA1, { vel: 0.7 }); if (p % 2 === (b ? 1 : 0)) xylo.play(b, b ? KNUCKLE.replace("A5/G#5 A5/E5 C5/E5 A5", "A5/E5 F5/C5 A4/C5 F5") : KNUCKLE, { vel: 0.72 });
    }
    const [first, sigh] = [[line, violin], [violin, tune], [tune, clarinet], [line, tune]][p];
    first.play(0, first === violin ? weep(A1) : A1, { vel: 0.92 }); if (first !== tune) tune.play(0, A1, { vel: 0.72 }); if (first !== violin) violin.play(0, K1, { vel: 0.68 }); if (p % 2) sami.play(0, SAMI, { vel: 0.7 });
    // the chase: fiddle, xylophone, fiddle, both; under it a lament
    const hunts = p % 2 ? clarinet : violin; hunts.play(8, cut(C, 0, 2), { vel: 1 }); xylo.play(10, cut(C, 2, 4).replace("~2", ""), { vel: 0.85 }); balafon.play(10, cut(C, 2, 4).replace("~2", ""), { vel: 0.8 }); hunts.play(12, C2, { vel: 1 }); xylo.play(14, cut(C2, 2, 4).replace("~2", "").replace("D#6", "D#5").replace("A5 .", "A4 ."), { vel: 0.8 });
    line.play(8, VC, { vel: 0.78 }); tune.play(8, VC, { vel: 0.56 }); (p % 2 ? violin : clarinet).play(10, ".:4 A5:4 | A5:4 F#5:4", { vel: 0.5 });
    fig(low, BASS, 8, HC, WALK, { both: true, vel: 0.68 }); fig(piano, HAND, 8, HC, [OFF, SINCOPA], { vel: 0.6 }); fig(bass, BASS, 8, HC, HABANERA, { vel: 0.7, len: 0.8 }); fig(tuba, BASS, 8, HC, "a!:2 .:2 b:2 .:2", { deep: false, vel: 0.62 }); fig(pizz, BASS, 8, HC, OFFBASS, { up: 1, vel: 0.62 });
    snare.hits(rows(8, 7), "x..oo.x.o.ooX.oo", { vel: 0.85 }); snare.hits(15, "X.ooX...x.......", { vel: 0.9 }); hyoshigi.hits(rows(8, 8), "X..xx.o.........", { vel: 0.85 });
    // the sigh: for four bars the graves are quiet
    sigh.play(16, B2, { vel: 0.88, cres: [0.88, 1.1] }); fig(right, BROKEN, 16, HB2, [RIPPLE, STREAM], { vel: 0.56, grow: [0.85, 1.15] }); fig(pizz, BASS, 16, HB2, [STROLL, HABANERA], { up: 1, vel: 0.6, grow: [0.9, 1.1] }); fig(bass, BASS, 16, HB2, [STROLL, HABANERA], { vel: 0.64, grow: [0.85, 1.15] }); line.play(16, VB2, { vel: 0.66, cres: [0.85, 1.15] });
    const HG = "Bb AmE Hd/E7 Am"; fig(low, BASS, 20, HG, THREES, { both: true, vel: 0.68 }); fig(tuba, BASS, 20, HG, THREES, { deep: false, vel: 0.64, len: 0.6 }); fig(piano, HAND, 20, HG, [TANGO, SINCOPA], { vel: 0.6, grow: [0.85, 1.1] }); if (sigh !== tune) tune.play(20, cut(B2, 4, 8), { vel: 0.7 }); if (sigh !== violin) violin.play(20, cut(KB, 4, 8), { vel: 0.7 }); fig(viola, HAND, 20, HG, TANGO, { vel: 0.6, len: 0.4, grow: [0.8, 1.1] });
    snare.hits(18, "............o.oo|....o.......o.oo|x..oo.o.x..oo.oo|x..oo.x.x..oo.xo|X.ooo.X.oo..X.oo|X.ooX.ooX.xxxxXX", { vel: 0.92, cres: [0.55, 1.05] }); hyoshigi.hits(rows(20, 4), "X..xx.o.........", { vel: 0.85 }); xylo.play(17, ".:5 B5/A5 G5/F5 D5 | .:8 | .:5 A5/G5 F5/C5 A4", { vel: 0.6 }); balafon.play(23, ".:4 A4/G#4 A4/E4 C5/E5 A4", { vel: 0.75 });
    // full height: the tune in octaves, the fiddle over it
    line.play(24, A2, { vel: 1 }); tune.play(24, oct(A2, -1), { vel: 0.85 }); violin.play(24, p === 1 ? weep(A2) : K2, { vel: 0.8 }); if (p % 2) trumpet.play(24, VA2.replace("C4:4 .:4", "C4:4 A3:4"), { vel: 0.66 }); if (p % 2 === 0) sami.play(24, SAMI.replace("A4! Bb4/A4 E4 A4", "A4! C5/A4 F4 A4"), { vel: 0.8 });
    // it falls into F instead of ending, and draws the last line
    line.play(32, CODA.replace("C6!", "A5!").replace("B5 A5:2 E5", "G#5 A5:2 E5").replace("D6!", "B5!"), { vel: 0.95 }); tune.play(32, CODA, { vel: 0.85 }); violin.play(32, "D6:6 Bb5:2 | C6!:3 B5 A5:2 C6:2 | D6:4 B5:4", { vel: 0.8 }); clarinet.play(32, "F4:4 Bb4:4 | A4:4 C5:4 | B4:4 G#4:4", { vel: 0.72 }); trumpet.play(32, "D5:4 F5:4 | E5:8 | F5:4 D5:4", { vel: 0.6 });
    fig(low, BASS, 32, HE, WALK, { both: true, vel: 0.76 }); fig(piano, HAND, 32, HE, MARCATO, { vel: 0.7 }); fig(bass, BASS, 32, HE, "a!:4 a:4", { vel: 0.76 }); fig(tuba, BASS, 32, HE, "a!:4 a:4", { deep: false, vel: 0.72 }); fig(right, BROKEN, 32, HE, STREAM, { vel: 0.6 });
    snare.hits(32, "X...oo..X...oo..|X...oo..X...oooo|X.ooX.ooX.xxxxXX", { vel: 0.95, cres: [0.85, 1.05] }); hyoshigi.hits(32, "X.......X.......|X.......X.......|X...X...X...X...", { vel: 0.8 });
    // chan - chan. And round again
    [[low, "E2+E3! A1+A2!"], [piano, "G#3+B3+D4! E3+A3+C4!"], [bass, "E2! A1!"], [tuba, "E2! A1!"], [box, "G#3+B3+D4! E3+A3+C4!"], [line, "G#4+D5! A4+C5!"], [xylo, "E5+G#5! E5+A5!"], [balafon, "D5! C5!"], [tune, "G#5! A5!"]].forEach(([who, t]) => who.play(35, t.split(" ").map((x) => x + ":2").join(" ") + " .:4", { vel: 0.85, len: 0.45 }));
    snare.hits(35, "X...X.......ooxx", { vel: 0.95 }); (p % 2 ? clarinet : violin).play(35, SLIDE, { vel: 0.85, cres: [0.8, 1.1] }); right.play(35, UP, { vel: 0.7, cres: [0.8, 1.2] }); bass.play(35, ".:6 E2~2:2", { vel: 0.7 }); (p > 1 ? sami : xylo).play(35, ".:4 E5/F5 E5/D5 B4/D5 B4/G#4", { vel: 0.7 });
  };

  defineSong("dokuro", { title: "髑髏 · Bone Tango", space: { size: 2.2, bright: 0.45 }, write(S, level, pass) { S.meter(4); [midnight, step, bones, memory, graveyard][level](S, pass); } });
}
