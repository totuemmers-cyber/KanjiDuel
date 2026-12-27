/* 月読, Tsukuyomi, god of the moon. He quarrelled with the sun, his sister, and since then the two have never met: day and night.
   A nocturne that becomes a tide. D flat major with a raised fourth, G, for the moonlight; B flat minor for the far side. Cool, wide, weightless.
   THE LEAP: the tune reaches from A flat for the octave and misses it. First it lands a semitone short, on the G; the second time a step too far,
   on B flat; only then does it sink onto the A flat it was looking for. After every leap it glides down in long notes.
   EBB AND FLOOD: under the tune the bass goes out, down the whole scale, and turns:  Db Db | C C | Bb Ab | Gb F ‖ Gb G | Ab Bb | Eb Ab | Db
     Harmony:  Db9 Eb/Db | Ab/C Fm/C | Bbm7 Bbm7/Ab | Gbmaj7#11 Fm7 ‖ Gb6/9 Eb7/G | Db/Ab Bbm7 | Ebm7 Ab9sus | Db
     The flood is a bridge of four bars, crest upon crest, over a bass that only climbs:  Gb | G | Ab Bb | C  … Db
   THE FAR SIDE (second tune): the moon always shows us the same face, so one note, D flat, stays in every chord, and the tune circles round it
     (Db C Db - F, Db C Db - Ab):  Bbm7 | Gb | Ebm7 | Amaj7 ‖ Bbm7 | Gm7b5 | Gb | Ab9sus Ab7.    In N2 the first tune comes back there note for note,
     lit from behind:  Bbm7 Eb7/Bb | Gbmaj7#11 | Ebm7 | Fm7 ‖ Bbm7 Gm7b5 | Gb | Ebm7 F7sus | Bbm7
   THREE AGAINST FOUR: the tune walks in even notes, the water always moves in threes: triplets, or sixteenths bundled by three that cross the bar lines.
     N5  new moon: single notes in the dark, somebody tries the leap        N4  crescent: triplets, the cello hands the tune to the viola
     N3  half moon: the tide begins to run, first flood        N2  the far side: a drone, a pulse under the ice, a lonely muted trumpet
     N1  full moon: at the end the tune at half its speed, as slow as in N5, broad over the racing water */
"use strict";
(() => {
  /* ---------------- The tunes; one step is an eighth ---------------- */
  const A1 = "Ab4 - - - G5! - - - | F5 - - Eb5 C5 - - - | Bb4 - - C5 Db5 - - Eb5 | C5 - - - - - . .";         // short of the octave
  const A2 = "Ab4 - - - Bb5! - - - | Ab5 - - F5 Eb5 - - - | Db5 - - C5 Bb4 - Eb5 - | Db5 - - - - - . .";       // beyond it, and home
  const B1 = ". . Db5 - - C5 Db5 F5! | - - - - Db5 - . . | . . Db5 - - C5 Db5 Ab5! | - - - - E5 - Db5 -";
  const B2 = ". . Db5 - - C5 Db5 F5! | - - - - Db5 - Bb4 - | . . Bb4 - - Ab4 Bb4 Db5! | - - - - C5 - . .", B2D = B2.replace("- - - - C5 - . .", "- - - - - - . .");
  const BN = `${B1.split(" | ").slice(0, 3).join(" | ")} | - - - - Gb5 - Eb5 -`;                                    // N5: a glimpse of it, and back
  const FLOOD = "Bb4 - Db5 - F5! - - - | Bb4 - Eb5 - G5! - - - | Db5 - Eb5 - Ab5! - - F5 | Eb5 - Ab5 - Bb5! - - -";
  // second voices: under the first tune, under the far side, under the flood
  const C1 = "F3 - Ab3 - Bb3 - - G3 | Ab3 - - - - - C4 - | Db4 - - - Bb3 - Ab3 - | Bb3 - - - Ab3 - Eb4 -", C2 = "Db4 - - - Eb4 - Db4 - | F4 - - - Db4 - - - | Bb3 - - - Gb3 - - - | F3 - - - Gb3 - . .";
  const V1 = "F3 - - - Ab3 - - - | Bb3 - - - - - Ab3 - | Gb3 - - - Bb3 - - - | Db4 - - - - - - -", V2 = "F3 - - - Ab3 - - - | Bb3 - - - - - Db4 - | Bb3 - - - - - Ab3 - | Gb3 - - - - - - -";
  const F1 = "Bb3 - - - Db4 - - - | Db4 - - - Eb4 - - - | Eb4 - - - F4 - - - | Ab4 - - - Eb4 - - -";
  const oct = (text, n) => text.replace(/([A-G]b?)(\d)/g, (_, k, o) => k + (Number(o) + n));

  /* ---------------- The harmony, two chords to a bar ---------------- */
  //        left hand, wide | right hand a-f | held, three voices that move by step | sparks | contrabass: root, other | timpani
  const CHORDS = Object.fromEntries(Object.entries({
    D: "Db2 Ab2 F3 | Ab3 Db4 F4 Ab4 Eb5 F5 | Ab3 Db4 F4 | F5 Ab5 Db6 | Db2 Ab1 | Db3 Ab2",         ED: "Db2 Bb2 G3 | Bb3 Db4 G4 Bb4 Eb5 G5 | Bb3 Db4 G4 | G5 Bb5 Db6 | Db2 Bb1 | Db3 Bb2",
    AC: "C2 Ab2 Eb3 | Ab3 C4 Eb4 Ab4 C5 Eb5 | Ab3 C4 Eb4 | Eb5 Ab5 C6 | C2 Ab1 | C3 Ab2",           FC: "C2 Ab2 F3 | Ab3 C4 F4 Ab4 C5 F5 | Ab3 C4 F4 | F5 Ab5 C6 | C2 F1 | C3 F2",
    BM: "Bb1 F2 Db3 | Bb3 Db4 F4 Ab4 Db5 F5 | Ab3 Db4 F4 | F5 Ab5 Bb5 | Bb1 F1 | Bb2 F2",           BA: "Ab1 F2 Db3 | Ab3 Db4 F4 Bb4 Db5 F5 | Bb3 Db4 F4 | F5 Bb5 Db6 | Ab1 F1 | Ab2 F2",
    GL: "Gb2 Bb3 F4 | Bb3 C4 F4 Bb4 C5 F5 | Bb3 C4 F4 | F5 Bb5 C6 | Gb1 Bb1 | Gb2 Bb2",             FM: "F2 C3 Ab3 | Ab3 C4 Eb4 Ab4 C5 Eb5 | Ab3 C4 Eb4 | Eb5 Ab5 C6 | F1 C2 | F2 C3",
    GB: "Gb2 Db3 Bb3 | Bb3 Db4 Eb4 Ab4 Db5 Eb5 | Bb3 Db4 F4 | Eb5 Ab5 Db6 | Gb1 Db2 | Gb2 Db3",     EG: "G2 Eb3 Bb3 | Bb3 Db4 Eb4 G4 Bb4 Eb5 | Bb3 Db4 Eb4 | Eb5 Bb5 Db6 | G1 Eb2 | G2 Eb3",
    DA: "Ab2 F3 Db4 | Ab3 Db4 F4 Ab4 Db5 F5 | Ab3 Db4 F4 | F5 Ab5 Db6 | Ab1 Db2 | Ab2 Db3",         EM: "Eb2 Bb2 Gb3 | Bb3 Db4 Eb4 Gb4 Bb4 Db5 | Bb3 Db4 Gb4 | Eb5 Gb5 Bb5 | Eb2 Bb1 | Eb3 Bb2",
    AS: "Ab1 Eb2 Bb2 | Ab3 Db4 Eb4 Gb4 Bb4 Eb5 | Bb3 Db4 Gb4 | Gb5 Bb5 Db6 | Ab1 Eb2 | Ab2 Eb3",   A7: "Ab1 Eb2 Gb3 | Ab3 C4 Eb4 Gb4 C5 Eb5 | Ab3 C4 Gb4 | Gb5 Ab5 C6 | Ab1 Eb2 | Ab2 Eb3",
    AM: "A1 E2 C#3 | G#3 C#4 E4 G#4 C#5 E5 | G#3 C#4 E4 | E5 G#5 C#6 | A1 E2 | A2 E3",               GH: "G2 F3 Bb3 | Bb3 Db4 F4 Bb4 Db5 F5 | Bb3 Db4 F4 | F5 Bb5 Db6 | G1 Db2 | G2 Db3",
    EB: "Bb1 G2 Db3 | Bb3 Db4 Eb4 G4 Bb4 Eb5 | Bb3 Db4 G4 | G5 Bb5 Db6 | Bb1 Eb2 | Bb2 Eb3",         FS: "F2 C3 Bb3 | Bb3 C4 Eb4 F4 Bb4 Eb5 | Bb3 C4 Eb4 | Eb5 Bb5 C6 | F1 C2 | F2 C3",
  }).map(([k, t]) => [k, t.split(" | ").map((x) => x.split(" "))]));
  const LEFT = 0, RIGHT = 1, HELD = 2, SPARK = 3, ROOT = 4, KETTLE = 5;
  const HA1 = "D ED AC FC BM BA GL FM", HA2 = "GB EG DA BM EM AS D", HB1 = "BM BM GB GB EM EM AM AM", HB2 = "BM BM GH GH GB GB AS A7", HB2D = HB2.replace("A7", "AS"), HF = "GB GB EG EG AS BM AC AC";
  const HM1 = "BM EB GL GL EM EM FM FM", HM2 = "BM GH GB GB EM FS BM BM", twice = (seq) => seq.replace(/\w+/g, "$& $&");

  /* The water: a row of letters (notes of the chord, . rest, ! loud) goes round and round while the chords pass by underneath, two beats each.
     Every note rings until the harmony changes, as with a pedal; close: only until the next one; up: octaves higher. The whole breathes in waves of four bars. */
  const tide = (part, column, bar, seq, letters, { step = 0.25, vel = 0.6, close = false, up = 0, grow = [1, 1], wave = 0.1 } = {}) => {
    const row = seq.split(" "), word = letters.split(" "), n = Math.round(row.length * 2 / step), chord = (i) => Math.floor((i * step + 1e-6) / 2);
    for (let i = 0; i < n; i++) {
      const w = word[i % word.length], t = i * step; if (w === ".") continue;
      let c = chord(i), end = (c + 1) * 2, k = i + 1;
      while (row[++c] === row[chord(i)] && end < t + 4) end += 2;
      if (close) { while (k < n && word[k % word.length] === ".") k++; end = Math.min(end, k * step); }
      part.note(bar, t, oct(CHORDS[row[chord(i)]][column]["abcdef".indexOf(w[0])], up), end - t, { vel: vel * (w[1] ? 1.25 : 1) * (1 - wave * Math.cos(Math.PI * t / 8)) * (grow[0] + (grow[1] - grow[0]) * i / n) });
    }
  };
  /* Held chords: a voice that keeps its note is not struck again (for two bars at most). */
  const hold = (part, bar, seq, { vel = 0.55, grow = [1, 1] } = {}) => {
    const row = seq.split(" ");
    for (let v = 0; v < 3; v++) for (let i = 0; i < row.length;) { const m = CHORDS[row[i]][HELD][v]; let k = i + 1; while (k < row.length && k < i + 4 && CHORDS[row[k]][HELD][v] === m) k++; part.note(bar, i * 2, m, (k - i) * 2, { vel: vel * (grow[0] + (grow[1] - grow[0]) * i / row.length) }); i = k; }
  };
  /* A part is only opened with its first note, so that a level loads no instrument it does not play. */
  const players = (S, list) => Object.fromEntries(Object.entries(list).map(([name, [inst, vol, pan, echo, more]]) => { let p; const act = (how) => (...x) => (p = p || S.part(inst, { vol, pan, echo, ...more }))[how](...x); return [name, { play: act("play"), hits: act("hits"), note: act("note") }]; }));
  const PEDAL = { damp: true, release: 0.45 }, SURF = { damp: true, attack: 2.2, release: 3 };
  const FAR = { tone: 1300 };                                   // the muted trumpet is nearly all edge: heard over the water, most of it is gone
  /* The sea: rises for two seconds and sinks for three; the crest falls on these bars. */
  const surf = (part, bpm, bars, vel) => bars.forEach((b, i) => part.note(0, Math.max(0, b * 4 - 2.2 * bpm / 60), i % 2 ? "wave2" : "wave", 3.4 * bpm / 60, { vel }));

  /* ---------------- N5: new moon ---------------- */
  const newMoon = (S, p) => {
    S.tempo(66); S.bars(16); S.volume(0.9);
    const { left, tune, bells, ghost, cello, bass, koto, sea, triangle, marks } = players(S, {
      left: ["piano", 0.62, -0.25, 0.4, PEDAL], tune: ["piano", 1, 0.12, 0.42, PEDAL], bells: ["handchime", 0.8, 0.35, 0.5], ghost: ["bowvibes", 0.34, -0.1, 0.5, { release: 1 }], cello: ["cello", 0.72, -0.15, 0.45, { attack: 0.08 }], bass: ["bass", 0.9, 0, 0.2, { attack: 0.1, release: 0.5 }],
      koto: ["koto", 0.5, 0.5, 0.55], sea: ["sea", 0.12, 0, 0.3, SURF], triangle: ["triangle", 0.25, 0.5, 0.5], marks: ["marktree", 0.2, 0.4, 0.5] });
    const intro = "D D D ED GB EG AS AS", glimpse = "BM BM GB GB EM EM AS AS";
    surf(sea, 66, [0, 2, 4, 6, 8, 10, 12, 14], 0.65); triangle.note([1, 4, 8, 12], 0, "open", 4, { vel: 0.5 }); marks.note(11, 2, "up", 4, { vel: 0.5 }); marks.note(15, 2, "down", 4, { vel: 0.4 });
    // the left hand in threes, with pauses to listen
    tide(left, LEFT, 0, intro, "a b c a b c a b c a . .", { step: 2 / 3, vel: 0.68 }); tide(left, LEFT, 4, `${HA1} ${HA2} AS`, "a b c a b c a b c a c b", { step: 2 / 3, vel: 0.6 }); tide(left, LEFT, 12, glimpse, "a b c b c . a b c . . .", { step: 2 / 3, vel: 0.56 });
    hold(ghost, 2, "GB EG AS AS", { vel: 0.5 }); hold(ghost, 6, "BM BA GL FM", { vel: 0.5 }); hold(ghost, 8, `${HA2} AS`, { vel: 0.55 }); hold(ghost, 12, glimpse, { vel: 0.55 });
    tide(bass, ROOT, 8, `${HA2} AS ${glimpse}`, "a", { step: 2, vel: 0.5, close: true });
    // somebody tries the leap
    (p === 2 ? koto : bells).play(1, "Ab4 - - - G5 - - - | Ab4 - - - Bb5 - - - | . . . . . . Eb5, -", { vel: 0.6 });
    // the tune
    const low = p > 1 ? cello : null;
    if (low) low.play(4, oct(A1, -1), { vel: 0.72 }); else (p ? bells : tune).play(4, A1, { vel: 0.74 });
    tune.play(8, A2, { vel: 0.78 }); cello.play(8, C2, { vel: 0.5 }); if (!low) cello.play(6, "F3 - - - - - Ab3 - | Bb3 - - - Ab3 - - -", { vel: 0.42 });
    // a glimpse of the far side
    if (p === 0) cello.play(12, oct(BN, -1), { vel: 0.7 }); else (p === 2 ? bells : tune).play(12, BN, { vel: 0.68 });
    koto.play(3, ". . Bb5, . Db6, . . .", { vel: 0.6 }); koto.play(7, ". . . . . . Eb5, Ab5,", { vel: 0.6 }); koto.play(11, ". . . . Eb5, Bb5, . Db6,", { vel: 0.6 }); koto.play(13, ". . . . . . Ab5, Db6,", { vel: 0.55 });
    bells.play(5, ". . . . . . Ab5, -", { vel: 0.5 }); if (p !== 2) bells.play(9, ". . . . . . F5, Ab5,", { vel: 0.5 });
  };

  /* ---------------- N4: crescent ---------------- */
  const crescent = (S, p) => {
    S.tempo(78); S.bars(20); S.volume(0.83);
    const { left, right, tune, bells, ghost, vibes, cello, viola, trumpet, koto, bass, timpani, sea, triangle, marks } = players(S, {
      left: ["piano", 0.55, -0.3, 0.35, PEDAL], right: ["piano", 0.42, 0.25, 0.35, PEDAL], tune: ["piano", 0.9, 0.05, 0.4, PEDAL], bells: ["handchime", 0.6, 0.4, 0.5], ghost: ["bowvibes", 0.32, -0.1, 0.5, { release: 0.9 }], vibes: ["vibes", 0.8, 0.35, 0.45],
      cello: ["cello", 0.85, -0.15, 0.4, { attack: 0.06 }], viola: ["viola", 0.85, 0.15, 0.42, { attack: 0.06 }], trumpet: ["mutetrumpet", 1.6, -0.35, 0.55, FAR], koto: ["koto", 0.45, 0.5, 0.5], bass: ["bass", 1, 0, 0.15, { attack: 0.05 }], timpani: ["timpani", 0.4, 0.1, 0.35],
      sea: ["sea", 0.2, 0, 0.3, SURF], triangle: ["triangle", 0.25, 0.5, 0.45], marks: ["marktree", 0.2, 0.4, 0.5] });
    const first = `${HA1} ${HA2} AS`, last = `${HA2} AS`;
    surf(sea, 78, [0, 4, 8, 10, 12, 14, 16], 0.6); triangle.note([0, 4, 8, 10, 12, 14, 16], 0, "open", 4, { vel: 0.5 }); marks.note([7, 15], 2, "up", 4, { vel: 0.55 }); marks.note(19, 2, "down", 4, { vel: 0.4 });
    // triplets
    tide(right, RIGHT, 0, first, "a c d f e d b d e f d c", { step: 1 / 3, vel: 0.6 }); tide(right, RIGHT, 8, `${HB1} ${HB2}`, "f d c e c b d b a . . .", { step: 1 / 3, vel: 0.56 }); tide(right, RIGHT, 16, last, "a c d f e d b d e f d c", { step: 1 / 3, vel: 0.64 });
    tide(left, LEFT, 0, first, "a b c b", { step: 0.5, vel: 0.6 }); tide(left, LEFT, 8, `${HB1} ${HB2}`, "a . b c", { step: 0.5, vel: 0.58 }); tide(left, LEFT, 16, last, "a b c b", { step: 0.5, vel: 0.62 });
    hold(ghost, 0, first, { vel: 0.5 }); hold(ghost, 8, `${HB1} ${HB2} ${last}`, { vel: 0.58 }); tide(bass, ROOT, 4, `${last} ${HB1} ${HB2} ${last}`, "a", { step: 2, vel: 0.55, close: true });
    timpani.note([0, 16], 0, "Db3", 2, { vel: 0.45 }); timpani.note([8, 12], 0, "Bb2", 2, { vel: 0.45 }); timpani.play(15, ". . . . . . Ab2, Ab2,", { vel: 0.5 }); timpani.play(19, ". . . . Ab2, . Ab2, Eb3,", { vel: 0.5 });
    // the cello begins, the viola takes over; each has a second voice while the other sings
    if (p === 1) { viola.play(0, A1, { vel: 0.74 }); cello.play(0, C1, { vel: 0.5 }); } else if (p === 2) { tune.play(0, A1, { vel: 0.8 }); bells.play(0, A1, { vel: 0.6 }); viola.play(0, C1, { vel: 0.45 }); } else { cello.play(0, oct(A1, -1), { vel: 0.98 }); viola.play(2, ". . . . F4 - Ab4 - | F4 - - - Eb4 - . .", { vel: 0.42 }); }
    viola.play(4, A2, { vel: 0.76 }); cello.play(4, C2, { vel: 0.55 });
    // the far side: bells of metal first, then the trumpet, very far away
    const [one, two] = [[vibes, trumpet], [trumpet, vibes], [viola, trumpet], [vibes, viola]][p];
    one.play(8, B1, { vel: 0.78 }); two.play(12, B2, { vel: 0.78 }); cello.play(8, `${V1} | ${V2}`, { vel: 0.5 });
    viola.play(16, A2, { vel: 0.8 }); cello.play(16, C2, { vel: 0.6 }); bells.play(16, A2, { vel: 0.5 });
    // answers in the pauses
    vibes.play(3, ". . . . . . Eb5, Ab5, | . . . . . . . . | . . . . . . Ab5, F5, | . . . . . . . . | . . . . Eb5, Gb5, Bb5, Db6,", { vel: 0.62 }); vibes.play(19, ". . . . Db6, Bb5, Gb5, Eb5,", { vel: 0.6 });
    bells.play(1, ". . . . . . Ab5, -", { vel: 0.55 }); tide(koto, SPARK, 9, "GB GB", ". . . . . . . . . . b c", { step: 1 / 3, vel: 0.6 }); tide(koto, SPARK, 13, "GH GH", ". . . . . . . . . . b c", { step: 1 / 3, vel: 0.6 }); koto.play([2, 18], ". . . . Bb5, . Db6, .", { vel: 0.55 }); koto.play(17, ". . . . . . F5, Bb5,", { vel: 0.55 });
  };

  /* ---------------- N3: half moon ---------------- */
  const halfMoon = (S, p) => {
    S.tempo(92); S.bars(24); S.volume(0.77);
    const { left, right, tune, bells, ghost, vibes, cello, viola, under, trumpet, koto, bass, timpani, frame, sea, triangle, suzu, marks } = players(S, {
      left: ["piano", 0.55, -0.35, 0.28, PEDAL], right: ["piano", 0.42, 0.25, 0.3, PEDAL], tune: ["piano", 0.85, 0.05, 0.35, PEDAL], bells: ["handchime", 0.55, 0.45, 0.45], ghost: ["bowvibes", 0.3, -0.1, 0.45, { release: 0.7 }], vibes: ["vibes", 0.55, 0.45, 0.4, PEDAL],
      cello: ["cello", 0.85, -0.18, 0.36, { attack: 0.04 }], viola: ["viola", 1, 0.12, 0.38, { attack: 0.04 }], under: ["viola", 0.5, -0.3, 0.38, { attack: 0.1 }], trumpet: ["mutetrumpet", 2.4, -0.3, 0.5, FAR], koto: ["koto", 0.5, 0.5, 0.45], bass: ["bass", 1.35, 0, 0.12, { attack: 0.03 }],
      timpani: ["timpani", 0.7, 0.1, 0.3], frame: ["framedrum", 0.95, -0.15, 0.28], sea: ["sea", 0.17, 0, 0.3, SURF], triangle: ["triangle", 0.24, 0.5, 0.4], suzu: ["suzu", 0.2, -0.5, 0.4], marks: ["marktree", 0.22, 0.4, 0.45] });
    const first = `${HA1} ${HA2} AS`, far = `${HB1} ${HB2}`, last = `${HF} ${HA2} AS`;
    surf(sea, 92, [0, 4, 8, 10, 12, 14, 16, 18, 20], 0.65); triangle.note([0, 4, 8, 12, 16, 20], 0, "open", 4, { vel: 0.6 }); marks.note([7, 15, 19], 2, "up", 4, { vel: 0.6 }); marks.note(23, 2, "down", 4, { vel: 0.45 });
    // sixteenths in threes; on the far side the water draws back and leaves pools
    tide(right, RIGHT, 0, first, "a! c e b! d f", { vel: 0.58, wave: 0.14 }); tide(right, RIGHT, 8, far, "f! d c . . . e! c b . . .", { vel: 0.56 }); tide(right, RIGHT, 16, HF, "a! c e b! d f c! e f b! d f", { vel: 0.6, grow: [0.9, 1.15] }); tide(right, RIGHT, 20, `${HA2} AS`, "a! c e b! d f", { vel: 0.64 });
    tide(left, LEFT, 0, first, "a . . b . . c .", { vel: 0.62 }); tide(left, LEFT, 8, far, "a . . . . . c . . . b . c . . .", { vel: 0.58 }); tide(left, LEFT, 16, last, "a . . b . . c b", { vel: 0.64 });
    tide(bass, ROOT, 0, first, "a . . .", { step: 0.5, vel: 0.58, close: true }); tide(bass, ROOT, 8, far, "a . . . . . b . a . . . . . . .", { vel: 0.56, close: true }); tide(bass, ROOT, 16, last, "a . . a . . b .", { vel: 0.62, close: true });
    tide(vibes, RIGHT, 0, `${HA1} ${HA2}`, "f . . d . . e . . c . .", { step: 0.5, vel: 0.6 }); tide(vibes, RIGHT, 16, `${HF} ${HA2} AS`, "f . . d e . . c f . . e", { step: 0.25, vel: 0.52 });
    hold(ghost, 0, first, { vel: 0.5 }); hold(ghost, 8, far, { vel: 0.62 }); hold(under, 16, HF, { vel: 0.55, grow: [0.8, 1.2] }); hold(under, 20, `${HA2} AS`, { vel: 0.55 });
    // drums as quiet as water against a boat
    frame.hits([0, 2, 4, 6, 20, 22], "x..o..o..o..o.o.", { vel: 0.8 }); frame.hits([1, 3, 5, 21], "x..o..o..o......", { vel: 0.8 }); frame.hits([9, 11, 13], "x.........o..o..", { vel: 0.7 }); frame.hits([16, 17, 18], "x..o..x..o..x.o.", { vel: 0.8 }); frame.hits([7, 15, 23], "o..o..o..o..x.x.", { vel: 0.8 }); frame.hits(19, "x..x..x..x..x.xx", { vel: 0.95, cres: [0.7, 1.1] });
    [1, 3, 5, 17, 18, 21, 22].forEach((b) => [1.5, 3].forEach((t) => triangle.note(b, t, "mute", 0.5, { vel: 0.45 }))); suzu.note([0, 8, 16, 20], 0, "shake", 2, { vel: 0.5 }); suzu.note([2, 6, 17, 19, 22], 2, "hit", 1, { vel: 0.5 });
    tide(timpani, KETTLE, 0, first, "a . . . . . . . . . . . a . b .", { vel: 0.42 }); tide(timpani, KETTLE, 16, HF, "a . . a . . b .", { vel: 0.48, grow: [0.75, 1.25] }); tide(timpani, KETTLE, 20, `${HA2} AS`, "a . . . . . . . a . . b . . . .", { vel: 0.5 }); timpani.note([8, 12], 0, "Bb2", 2, { vel: 0.5 });
    // the tune: viola and cello an octave apart, then each on its own way
    if (p === 2) { tune.play(0, A1, { vel: 0.8 }); bells.play(0, A1, { vel: 0.7 }); cello.play(0, C1, { vel: 0.6 }); } else { viola.play(0, A1, { vel: 0.76 }); cello.play(0, p === 1 ? C1 : oct(A1, -1), { vel: 0.62 }); }
    viola.play(4, A2, { vel: 0.8 }); cello.play(4, C2, { vel: 0.62 });
    // the far side
    const [one, two] = [[trumpet, vibes], [vibes, trumpet], [trumpet, viola], [viola, trumpet]][p];
    one.play(8, B1, { vel: one === vibes ? 0.95 : 0.8 }); two.play(12, B2, { vel: two === vibes ? 0.95 : 0.8 }); cello.play(8, `${V1} | ${V2}`, { vel: 0.6 });
    tide(koto, SPARK, 9, "GB GB", ". . . . . . . . . . . . a b c .", { vel: 0.62 }); tide(koto, SPARK, 11, "AM AM", ". . . a b c . . . . . . . . . .", { vel: 0.6 }); tide(koto, SPARK, 13, "GH GH", ". . . . . . . . . . . . a b c .", { vel: 0.62 }); tide(koto, SPARK, 15, "AS A7", ". . . . . . . . . a b c a b c .", { vel: 0.62 });
    bells.play([8, 12], "F5, - . . . . . .", { vel: 0.6 }); bells.play(10, "Gb5, - . . . . . .", { vel: 0.6 }); bells.play(14, "Ab5, - . . . . . .", { vel: 0.6 });
    // the flood, and the leap from its crest
    viola.play(16, FLOOD, { vel: 0.8, cres: [0.88, 1.08] }); cello.play(16, F1, { vel: 0.68, cres: [0.85, 1.1] }); if (p % 2) bells.play(16, FLOOD, { vel: 0.6 });
    viola.play(20, A2, { vel: 0.86 }); cello.play(20, C2, { vel: 0.7 }); bells.play(20, A2, { vel: 0.68 }); koto.play([3], ". . . . Eb5, Ab5, C6, .", { vel: 0.6 }); koto.play(23, ". . . . Eb5, Gb5, Bb5, Db6,", { vel: 0.6 });
  };

  /* ---------------- N2: the far side ---------------- */
  const farSide = (S, p) => {
    S.tempo(108); S.bars(32); S.volume(0.76);
    const { left, right, tune, bells, ghost, vibes, cello, viola, under, trumpet, koto, bass, timpani, frame, didge, sea, triangle, suzu, marks } = players(S, {
      left: ["piano", 0.6, -0.35, 0.25, PEDAL], right: ["piano", 0.42, 0.25, 0.28, PEDAL], tune: ["piano", 0.9, 0.05, 0.4, PEDAL], bells: ["handchime", 0.6, 0.45, 0.45], ghost: ["bowvibes", 0.36, -0.1, 0.48, { release: 0.7 }], vibes: ["vibes", 0.5, 0.45, 0.4, PEDAL],
      cello: ["cello", 0.9, -0.18, 0.34, { attack: 0.03 }], viola: ["viola", 1.05, 0.12, 0.36, { attack: 0.03, tone: 3000 }], under: ["viola", 0.5, -0.3, 0.36, { attack: 0.08 }], trumpet: ["mutetrumpet", 2.6, -0.2, 0.5, FAR], koto: ["koto", 0.55, 0.5, 0.42], bass: ["bass", 1.6, 0, 0.1, { attack: 0.02 }],
      timpani: ["timpani", 0.9, 0.1, 0.28], frame: ["framedrum", 0.8, -0.15, 0.25], didge: ["didge", 0.62, 0, 0.25, { damp: true, attack: 0.3, release: 1 }], sea: ["sea", 0.17, 0, 0.3, SURF], triangle: ["triangle", 0.25, 0.5, 0.4], suzu: ["suzu", 0.24, -0.5, 0.35], marks: ["marktree", 0.24, 0.4, 0.45] });
    const dark = `${HB1} ${HB2D}`, behind = `${HM1} ${HM2}`, still = "D ED D ED GB ED AS AS", far = `${HB1} ${HB2}`, flood = HF.replace("AC AC", "FM FM");
    didge.note([0, 3], 0, "drone", 12, { vel: 0.75 }); didge.note(6, 0, "drone", 8, { vel: 0.7 }); didge.note(16, 0, "drone", 12, { vel: 0.7 }); didge.note(19, 0, "drone", 4, { vel: 0.6 });
    surf(sea, 108, [0, 4, 8, 12, 16, 18, 20, 24, 28, 30], 0.65); triangle.note([0, 2, 4, 6, 8, 12, 16, 18, 20, 24, 28], 0, "open", 4, { vel: 0.6 }); marks.note([7, 27], 2, "up", 4, { vel: 0.6 }); marks.note([15, 31], 2, "down", 4, { vel: 0.5 });
    // under the ice: a pulse in triplets, no bass, only the drone
    tide(timpani, KETTLE, 0, dark, "a! . a a . . b . a a . .", { step: 1 / 3, vel: 0.46 }); tide(left, LEFT, 0, dark, "b . c b . c", { step: 1 / 3, vel: 0.52 }); tide(vibes, RIGHT, 0, dark, "f d e c d b", { step: 1 / 3, vel: 0.5, wave: 0.18 }); hold(ghost, 0, dark, { vel: 0.62 });
    for (let b = 0; b < 8; b++) frame.hits(b, b % 2 ? "o.o......o.o" : "o.o...o.....", { step: 1 / 3, vel: 0.8 }); tide(koto, SPARK, 0, dark, ". . . . . . . . . . . . . . . . . . . . . a b c", { step: 1 / 3, vel: 0.62 });
    // the first tune from behind: same notes, other light
    tide(right, RIGHT, 8, behind, "a! c e b! d f", { vel: 0.62, wave: 0.14 }); tide(left, LEFT, 8, behind, "a . . b . . c b", { vel: 0.64 }); tide(vibes, RIGHT, 8, behind, "f . . d e . . c", { vel: 0.55 }); tide(bass, ROOT, 8, behind, "a . . a . . b .", { vel: 0.64, close: true }); hold(under, 8, behind, { vel: 0.55 });
    tide(timpani, KETTLE, 8, behind, "a . . . . . a . . b . . . . . .", { vel: 0.5 }); frame.hits([8, 10, 12, 14], "X..o..x..o..x.o.", { vel: 0.85 }); frame.hits([9, 11, 13], "x..o..x..o..o.oo", { vel: 0.85 }); frame.hits(15, "x..o..o.........", { vel: 0.8 });
    // the ice opens: the leap, alone, in moonlight
    hold(ghost, 16, still, { vel: 0.62 }); tide(right, RIGHT, 16, still, "c e f . . . . . .", { step: 1 / 3, vel: 0.52 }); tide(vibes, RIGHT, 18, "GB ED AS AS", ". . . f d b . . .", { step: 1 / 3, vel: 0.5 }); timpani.play(19, "Ab2, . . Ab2, . . Ab2, Ab2, Ab2, Ab2, Ab2, Ab2,", { step: 1 / 3, vel: 0.62, cres: [0.7, 1.2] });
    // the far side in full, then the flood
    tide(right, RIGHT, 20, far, "f! d c e! c b d! b a e! c b", { vel: 0.62, wave: 0.14 }); tide(right, RIGHT, 28, flood, "a! c e b! d f c! e f b! d f", { vel: 0.64, grow: [0.9, 1.15] }); tide(left, LEFT, 20, `${far} ${flood}`, "a . . b . . c b", { vel: 0.66 }); tide(vibes, RIGHT, 20, `${far} ${flood}`, "f . . d e . . c", { vel: 0.55 });
    tide(bass, ROOT, 20, far, "a . . a . . b . a . . . . . b .", { vel: 0.66, close: true }); tide(bass, ROOT, 28, flood, "a . a a . a a .", { vel: 0.66, close: true, grow: [0.9, 1.1] }); hold(under, 20, `${far} ${flood}`, { vel: 0.6 }); hold(ghost, 20, far, { vel: 0.5 });
    tide(timpani, KETTLE, 20, far, "a . . a . . . . . b . . a . b .", { vel: 0.52 }); tide(timpani, KETTLE, 28, flood, "a . . a . . b b", { vel: 0.54, grow: [0.75, 1.25] }); frame.hits([20, 22, 24, 26, 28, 29, 30], "X..o..x..o..x.oo", { vel: 0.9 }); frame.hits([21, 23, 25], "x..o..X..o..o.oo", { vel: 0.9 }); frame.hits([27, 31], "x..x..x..x..x.xx", { vel: 1, cres: [0.7, 1.1] });
    [8, 10, 12, 14, 20, 22, 24, 26, 28, 30].forEach((b) => { suzu.note(b, 1, "hit", 1, { vel: 0.5 }); suzu.note(b, 3, "hit2", 1, { vel: 0.55 }); triangle.note(b, 2.25, "mute", 0.5, { vel: 0.5 }); }); suzu.note([8, 20, 28], 0, "shake", 2, { vel: 0.6 });
    tide(koto, SPARK, 21, "GB GB EM EM AM AM BM BM GH GH GB GB", ". . . . . . . . . . c b a . . . . . . . . . . . . . . . . . . .", { vel: 0.66 }); tide(koto, SPARK, 28, flood, "a . . b . . c .", { vel: 0.55 });
    // voices
    const [one, two] = [[trumpet, trumpet], [trumpet, vibes], [viola, trumpet], [trumpet, viola]][p], loud = (who) => (who === vibes ? 1 : who === viola ? 0.7 : 0.82);
    one.play(0, B1, { vel: loud(one) }); two.play(4, B2D, { vel: loud(two) }); cello.play(0, `${V1} | ${V2}`, { vel: 0.55 }); if (two === vibes) bells.play(4, B2D, { vel: 0.7 });
    if (p === 1) { trumpet.play(8, A1, { vel: 0.84 }); under.play(8, A1, { vel: 0.7 }); } else viola.play(8, A1, { vel: 0.8 });
    cello.play(8, oct(A1, -1), { vel: 0.7 }); viola.play(12, A2, { vel: 0.84 }); bells.play(12, A2, { vel: 0.6 }); cello.play(12, "F3 - - - - - G3 - | Bb3 - - - - - Ab3 - | Gb3 - - - F3 - - - | F3 - - - - - . .", { vel: 0.7 });
    (p === 2 ? viola : p === 3 ? trumpet : tune).play(16, "Ab4 - - - G5! - - - | F5 - - - Eb5 - . . | Ab4 - - - Bb5! - - - | Ab5 - - - Gb5 - Eb5 -", { vel: 0.8 }); bells.play(16, "Ab4 - - - G5 - - - | . . . . . . . . | Ab4 - - - Bb5 - - -", { vel: 0.6 });
    viola.play(20, `${B1} | ${B2}`, { vel: 0.86 }); cello.play(20, `${V1} | ${V2}`, { vel: 0.74 }); (p % 2 ? bells : trumpet).play(20, "Bb4 - . . . . . . | . . . . . . F5 Ab5 | Gb5 - . . . . . . | . . . . . . Ab5 E5 | F5 - . . . . . . | . . . . . . F5 G5 | F5 - . . . . . . | . . . . . . Eb5 Gb5", { vel: 0.62 });
    viola.play(28, FLOOD, { vel: 0.86, cres: [0.9, 1.08] }); cello.play(28, F1.replace("Ab4 - - - Eb4", "Eb4 - - - C4"), { vel: 0.75, cres: [0.85, 1.1] }); trumpet.play(28, FLOOD, { vel: 0.6, cres: [0.85, 1.1] });
  };

  /* ---------------- N1: full moon ---------------- */
  const fullMoon = (S, p) => {
    S.tempo(124); S.bars(36); S.volume(0.73);
    const { left, right, tune, bells, ghost, vibes, cello, viola, under, trumpet, koto, bass, timpani, frame, didge, sea, triangle, suzu, marks } = players(S, {
      left: ["piano", 0.62, -0.38, 0.22, PEDAL], right: ["piano", 0.44, 0.28, 0.25, PEDAL], tune: ["piano", 0.85, 0.05, 0.35, PEDAL], bells: ["handchime", 0.62, 0.45, 0.42], ghost: ["bowvibes", 0.32, -0.1, 0.45, { release: 0.6 }], vibes: ["vibes", 0.5, 0.48, 0.34, PEDAL],
      cello: ["cello", 1, -0.18, 0.32, { attack: 0.02 }], viola: ["viola", 1.2, 0.1, 0.36, { attack: 0.03, tone: 3000 }], under: ["viola", 0.5, -0.32, 0.34, { attack: 0.06 }], trumpet: ["mutetrumpet", 2.6, -0.25, 0.45, FAR], koto: ["koto", 0.55, 0.52, 0.36], bass: ["bass", 1.75, 0, 0.1, { attack: 0.02 }],
      timpani: ["timpani", 1, 0.1, 0.25], frame: ["framedrum", 0.85, -0.15, 0.22], didge: ["didge", 0.62, 0, 0.25, { damp: true, attack: 0.3, release: 0.8 }], sea: ["sea", 0.2, 0, 0.3, SURF], triangle: ["triangle", 0.26, 0.5, 0.36], suzu: ["suzu", 0.28, -0.5, 0.3], marks: ["marktree", 0.28, 0.4, 0.4] });
    const first = `${HA1} ${HA2} AS`, broad = twice(first), RISE = "a! c e b! d f", CREST = "a! c e b! d f c! e f b! d f";
    surf(sea, 124, [0, 4, 8, 10, 12, 16, 20, 24, 28, 32], 0.75); triangle.note([0, 4, 8, 12, 16, 20, 24, 28, 32], 0, "open", 4, { vel: 0.65 }); marks.note([7, 15, 19, 27], 2, "up", 4, { vel: 0.65 }); marks.note(35, 2, "down", 4, { vel: 0.5 });
    didge.note(8, 0, "drone", 12, { vel: 0.7 }); didge.note(11, 0, "drone", 8, { vel: 0.7 });
    // the water: both hands; triplets where the far side shows once more
    tide(right, RIGHT, 0, first, RISE, { vel: 0.58, wave: 0.14 }); tide(right, RIGHT, 8, HB1, "f d e c d b", { step: 1 / 3, vel: 0.56 }); tide(right, RIGHT, 12, HB2, "f! d c e! c b d! b a e! c b", { vel: 0.62 }); tide(right, RIGHT, 16, HF, CREST, { vel: 0.66, grow: [0.9, 1.15] }); tide(right, RIGHT, 20, broad, CREST, { vel: 0.68, wave: 0.16 });
    tide(left, LEFT, 0, first, "a . b c . b c b", { vel: 0.6 }); tide(left, LEFT, 8, HB1, "a . b c . b", { step: 1 / 3, vel: 0.58 }); tide(left, LEFT, 12, `${HB2} ${HF}`, "a . b c . b c b", { vel: 0.66 }); tide(left, LEFT, 20, broad, "a . b c . b a . c b . c a . b c", { vel: 0.68 });
    tide(vibes, RIGHT, 0, first, "f . . d e . . c", { vel: 0.55 }); tide(vibes, RIGHT, 12, `${HB2} ${HF}`, "f . . d e . . c", { vel: 0.55 }); tide(vibes, RIGHT, 20, twice(HA1), "f . d e . c", { vel: 0.56 }); tide(vibes, RIGHT, 28, twice(`${HA2} AS`), "f . d e . c", { vel: 0.52, up: 1 });
    tide(bass, ROOT, 0, first, "a . . a . . b .", { vel: 0.6, close: true }); tide(bass, ROOT, 12, HB2, "a . . a . . b . a . . . . . b .", { vel: 0.66, close: true }); tide(bass, ROOT, 16, HF, "a . a a . a a .", { vel: 0.68, close: true, grow: [0.9, 1.1] }); tide(bass, ROOT, 20, broad, "a . . a . . a . . a . . b . a .", { vel: 0.7, close: true });
    hold(under, 0, first, { vel: 0.6 }); hold(ghost, 8, HB1, { vel: 0.7 }); hold(under, 12, `${HB2} ${HF}`, { vel: 0.6 }); hold(under, 20, broad, { vel: 0.66 }); hold(ghost, 20, broad, { vel: 0.6 });
    tide(timpani, KETTLE, 0, first, "a . . a . . b . . . . . a . b .", { vel: 0.48 }); tide(timpani, KETTLE, 8, HB1, "a! . a a . . b . a a . .", { step: 1 / 3, vel: 0.46 }); tide(timpani, KETTLE, 12, HB2, "a . . a . . . . . b . . a . b .", { vel: 0.52 }); tide(timpani, KETTLE, 16, HF, "a . . a . . b b", { vel: 0.58, grow: [0.75, 1.25] }); tide(timpani, KETTLE, 20, broad, "a! . . a . . b . . a . . a . b .", { vel: 0.58 });
    const DEEP = "X..o..x..o..x..o", ANSWER = "x..o..X..o..x.xo", LEAD = "x..x..x..x..X.xx";
    frame.hits([0, 2, 4, 6, 12, 14, 16, 17, 18], DEEP, { vel: 0.8 }); frame.hits([1, 3, 5, 13], ANSWER, { vel: 0.78 }); frame.hits([7, 15, 19, 27, 35], LEAD, { vel: 1, cres: [0.75, 1.1] }); for (const b of [20, 22, 24, 26, 28, 30, 32, 34]) { frame.hits(b, DEEP, { vel: 1 }); if (b % 8 !== 2) frame.hits(b + 1, ANSWER, { vel: 0.98 }); }
    [0, 1, 2, 3, 4, 5, 6, 12, 13, 14, 16, 17, 18, 20, 21, 22, 23, 24, 25, 26, 28, 29, 30, 31, 32, 33, 34].forEach((b) => { suzu.note(b, 1, "hit", 1, { vel: 0.55 }); suzu.note(b, 3, "hit2", 1, { vel: 0.6 }); [0.75, 2.25].forEach((t) => triangle.note(b, t, "mute", 0.5, { vel: 0.5 })); }); suzu.note([0, 16, 20, 28], 0, "shake", 2, { vel: 0.7 });
    // sparks: a bell on every third eighth, against everything else
    tide(koto, SPARK, 0, first, ". . . . . . . . . . a b c . . .", { vel: 0.64 }); tide(koto, SPARK, 9, "GB GB EM EM AM AM", ". . . . . . . . . a b c", { step: 1 / 3, vel: 0.62 }); tide(koto, SPARK, 16, HF, "a . . b . . c .", { vel: 0.6 }); tide(koto, SPARK, 20, broad, "a . . b . . c . . b . .", { vel: 0.58 }); tide(bells, SPARK, 20, broad, "c . . a . . b . .", { step: 0.5, vel: 0.62 });
    // the tune as we know it, viola above, cello an octave below
    if (p === 1) { trumpet.play(0, A1, { vel: 0.88 }); under.play(0, A1, { vel: 0.75 }); } else viola.play(0, A1, { vel: 0.78 });
    cello.play(0, oct(A1, -1), { vel: 0.78 }); viola.play(4, A2, { vel: 0.82 }); cello.play(4, C2, { vel: 0.74 }); (p === 2 ? tune : bells).play(0, `${A1} | ${A2}`, { vel: 0.68 });
    // the far side
    (p % 2 ? viola : trumpet).play(8, B1, { vel: p % 2 ? 0.74 : 0.88 }); cello.play(8, `${V1} | ${V2}`, { vel: 0.72 }); viola.play(12, B2, { vel: 0.84 }); trumpet.play(12, "Bb4 - . . . . . . | . . . . . . F5 G5 | F5 - . . . . . . | . . . . . . Eb5 Gb5", { vel: 0.7 });
    // the flood
    viola.play(16, FLOOD, { vel: 0.86, cres: [0.9, 1.1] }); cello.play(16, F1, { vel: 0.8, cres: [0.85, 1.1] }); trumpet.play(16, FLOOD, { vel: 0.62, cres: [0.85, 1.1] });
    // full moon: the tune at half its speed
    viola.play(20, `${A1} | ${A2.replace("Db5 - - - - - . .", "Db5 - - - - - - -")}`, { step: 1, vel: 0.92, cres: [0.94, 1.04] }); cello.play(20, p === 3 ? C1 : oct(A1, -1), { step: 1, vel: 0.9 }); cello.play(28, C2, { step: 1, vel: 0.9 });
    (p === 2 ? trumpet : tune).play(28, A2, { step: 1, vel: 0.8 }); if (p % 2) trumpet.play(20, A1, { step: 1, vel: 0.7 });
  };

  defineSong("tsukuyomi", {
    title: "月読 · The Far Side of the Moon",
    space: { size: 3.2, bright: 0.45 },
    write(S, level, pass) { S.meter(4); [newMoon, crescent, halfMoon, farSide, fullMoon][level](S, pass); },
  });
})();
