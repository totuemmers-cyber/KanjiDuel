/* 天神, Tenjin: Sugawara no Michizane, scholar and poet, banished by a lie. His plum tree flew after him through the night; he came back as a thunderstorm,
   and now students pray to him before their exams. For the god of learning the learned form: a fugue in F minor.
   THE SUBJECT   leaps up a fifth, sighs (C Db C) and comes down in petals, one step up and a third down: F - C - - Db C Bb | Ab Bb G Ab F G E F.
     Its four half bars fit on top of each other over Fm C | Fm C. So it can chase itself at half a bar (stretto, N1), and entering one beat early it stands
     over itself at half speed (augmentation, N1). The answer in C minor is tonal: it leaps a fourth, C - F, and only then turns to the new key.
   ITS COMPANIONS   C1, the countersubject: quick where the subject waits, slow where it runs. C2, a slow line. B, a bass. All four are written in invertible
     counterpoint: each may lie on top or in the middle, all but C2 also at the bottom. The voices change places in every entry.
     Every entry ends on the dominant and opens four doors:   home | the minor on it (C7 to Cm) | up a step, deceived (C7 to Db, G7 to Ab, Eb7 to Fm) | the minor a fifth up (F7 to Fm)
     so the entries can follow each other without a seam:   F minor, C minor, A flat, F minor, D flat, B flat minor.
   THE POEM   he wrote it to the tree when he had to leave: "When the east wind blows, send me your fragrance, plum blossoms; though your master is gone, do not
     forget the spring." The second tune has one note for each of its 5 + 7 + 5 + 7 + 7 syllables, two bars a line: Ab | Ab, Eb | Db | Bbm, Ab | Fm, C.
   BETWEEN   the falling petals: a chain of sevenths, the petals wander from voice to voice; it leads from F minor to A flat.
     N5  a lone brush: the subject alone, white paper, one answer; then the poem      N4  the study at night: two voices, a harpsichord by candlelight
     N3  the plum tree flies: three voices, petals in sixteenths, the whole poem in the wind      N2  exile: four voices come in from below, thunder far away
     N1  the storm over the palace: entry upon entry; one look at the tree; stretto over the organ's pedal; the subject in the bass, twice as slow; the way home */
"use strict";
(() => {
  /* ---------------- The voices; one step is an eighth. The entries stand here in F, m minor, t the tonal answer, M major ---------------- */
  const PETALS = "Ab4 Bb4 G4 Ab4 F4 G4 E4 F4", C1 = ". C5/Bb4 Ab4 C5/Bb4 Ab4 F4 E4 G4 | F4:2 E4:2 Ab4:2 G4:2", C2 = "Ab4:2 F4:4 G4:2 | C5:6 Bb4:2", B = "F3:3 G3 Ab3:2 C3 E3 | F3:2 C3:2 F3:2 C3:2";
  const major = (text) => text.replace(/Ab/g, "A").replace(/Db/g, "D");
  const TEXT = {
    m: { S: `F4!:2 C5!:3 Db5 C5 Bb4 | ${PETALS}`, C1, C2, B, chords: "Fm Fm Fm C7 Fm C Fm C7" },
    t: { S: `F4!:2 Bb4!:3 Db5 C5 Bb4 | ${PETALS}`, C1: C1.replace("C5/Bb4 Ab4 C5/Bb4 Ab4", "F4/Eb4 Db4 F4/Eb4 Db4"), C2: "Ab4:2 F4:3 Bb4 G4:2 | C5:6 Bb4:2", B: "F3 C3 Db3:3 Bb2 C3 E3 | F3:2 C3:2 F3:2 C3:2", chords: "Fm Bbm Bbm C7 Fm C Fm C7" },
    M: { S: major(`F4!:2 C5!:3 Db5 C5 Bb4 | ${PETALS}`), C1: major(C1), C2: major(C2), B: major(B), chords: "F F F C7 F C F C7" },
    // the falling petals, F minor to the dominant of A flat
    fall: { V1: "Ab5 Bb5 G5 Ab5 Ab5:4 | G5 Ab5 F5 G5 G5:4 | F5 G5 Eb5 F5 F5:4 | F5 G5 Ab5:4 G5:2", V2: "C5:4 Db5 Eb5 C5 Db5 | Db5:4 C5 Db5 Bb4 C5 | C5:4 Bb4 C5 Ab4 Bb4 | Db5:8",
      T: "C4:4 Bb3:2 C4:2 | Bb3:4 Ab3:2 Bb3:2 | Ab3:4 G3:2 Ab3:2 | Bb3:8", B: "F3:2 Eb3:2 Bb2:2 Ab2:2 | Eb3:2 Db3:2 Ab2:2 G2:2 | Db3:2 C3:2 G2:2 F2:2 | Db3:2 Bb2:2 Eb3:2 Eb2:2", chords: "Fm Cm Bbm7 Ab Eb7 Db Ab Eb Db Ab Gd Fm Bbm Bbm7 Eb7 Eb7" },
    // two bars from C minor back to the dominant of F; two bars from C minor to the dominant of A flat; two bars over a C that does not move
    link: { V1: "Eb5 F5 D5 Eb5 Eb5:4 | Db5 Eb5 F5:4 E5:2", V2: "G4:4 Ab4 Bb4 G4 Ab4 | Bb4:8", B: "C3:2 Bb2:2 F3:2 Eb3:2 | Bb2:2 G2:2 C3:2 C3:2", chords: "Cm Gm Fm7 Eb Bbm Gd C7 C7" },
    turn: { V1: "C5:6 Bb4 C5 | Db5:6 . .", V2: "Eb4:8 | G4:6 Eb4:2", B: "C3:8 | Eb3:4 Eb2:4", chords: "Cm Cm Cm Cm Eb7 Eb7 Eb7 Eb7" },
    rest: { V1: "Ab5 Bb5 G5 Ab5 F5 G5 E5 F5 | Db5 C5 Bb4 Ab4 G4:4", V2: "F5 G5 E5 F5 Db5 Eb5 C5 Db5 | Bb4 Ab4 G4 F4 E4:4", T: "C4:16", B: "C3:16", chords: "Fm C Db C Bbm C7 C C" },
    // the poem: tune, second voice, bass
    poemA: { P: "Eb5:2 F5:2 Eb5:4 | C5:4 Bb4:4 | C5:2 Eb5:2 F5:2 Ab5!:2 | G5:2 F5:2 Eb5:4", V: "C4:2 Db4:2 C4 Db4 Bb3 C4 | Ab3:4 Eb4 F4 Db4 Eb4 | Eb4:2 C4:2 Db4 Eb4 F4:2 | Bb3:4 C4 Db4 Bb3 C4",
      B: "Ab2:4 C3:4 | F3:4 G2:4 | Ab2:4 Db3:4 | Eb3:4 C3:4", chords: "Ab Ab Ab Ab Fm Fm Eb Eb Ab Ab Db Db Eb Eb Cm Cm" },
    poemB: { P: "F5:2 Ab5:2 Bb5!:4 | Ab5:4 F5:4 | F5:2 Eb5:2 Db5:2 F5:2 | Eb5:2 Db5:2 C5:4 | Ab4:2 Bb4:2 C5:2 Db5:2 | C5:2 Bb4:2 G4:4", V: "F4:4 Db4:4 | F4:4 Db4:2 Bb3 C4 | Db4:4 Bb3:4 | G3:4 C4 Db4 Bb3 C4 | C4:4 F4:4 | E4:8",
      B: "Db3:4 Gb2:4 | F2:4 Bb2:4 | Bb2:4 Db3:4 | Eb3:4 Ab2:4 | F2:4 Ab2:2 Bb2:2 | C3:8", chords: "Db Db Gb Gb Db Db Bbm Bbm Bbm Bbm Bbm Bbm Eb7 Eb7 Ab Ab Fm Fm Fm Bbm C7 C7 C C" },
    // the subject chases itself, a new voice every half bar; the last beat already belongs to what follows
    chase: { chords: "Fm C Fm C Fm C Fm C Fm C Fm C Fm C Fm Fm" },
    // the subject at half speed in the bass, the subject above it
    great: { S: "C6!:3 Db6 C6 Bb5 Ab5 Bb5 | G5 Ab5 F5 G5 E5 F5 G5 Bb5 | C6:2 Db6!:2 Bb5:2 C6:2 | Db6!:4 C6:4", A: "Ab4:4 G4:2 F4:2 | E4:2 F4:2 G4:2 E4:2 | F4 Ab4 F4 Bb4 E4 G4 F4 Ab4 | Ab4:2 Bb4:4 Ab4:2",
      T: "C4:4 E4:2 C4:2 | C4:2 Ab3:2 C4:4 | C4:2 Bb3:2 C4:4 | F4:4 G4:2 F4:2", B: "F2!:4 C3!:4 | C3:2 Db3!:2 C3:2 Bb2:2 | Ab2:2 Bb2:2 G2:2 Ab2:2 | F2:2 G2:2 E2:2 F2:2", chords: "Fm Fm C Fm C Db C C7 Fm Bbm C7 Fm Db Gd C7 Fm" },
  };
  { const [a, b, c, d] = ["F4!:2 C5!:2", "C5 Db5 C5 Bb4", "Ab4 Bb4 G4 Ab4", "F4 G4 E4 F4"], no = ". . . .";
    Object.assign(TEXT.chase, { T: `${a} ${b} | ${c} ${d} | ${a} ${b} | ${c} F4:2 . .`, A: `${no} ${a} | ${b} ${c} | ${d} ${a} | ${b} C5:2 . .`, S: `${no} ${no} | ${a} ${b} | ${c} ${d} | ${a} Ab4:2 F4!:2`, B: `${no} ${no} | ${no} ${a} | ${b} ${c} | ${d} F4:2 . .` }); }
  const ENTRY = { f: ["m", 0], c: ["t", 7], Ab: ["M", 3], Db: ["M", 8], bb: ["m", 5] };        // the keys of the entries, in semitones above F

  /* ---------------- Tools ---------------- */
  const NAMES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"], pc = (name) => NAMES.indexOf(name), name = (m) => NAMES[m % 12] + (Math.floor(m / 12) - 1);
  const up = (text, n) => text.replace(/([A-G]b?)(\d)/g, (_, k, o) => name(pc(k) + 12 * (Number(o) + 1) + n));
  const KIND = { "": [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], d: [0, 3, 6] };
  const chord = (text, n = 0) => { const [, root, kind] = /^([A-G]b?)(.*)$/.exec(text); return KIND[kind].map((x) => (x + pc(root) + n) % 12); };
  const STOP = { damp: true, release: 0.16 };                   // the keys let go of the string: two voices on a harpsichord must stay two voices
  /* A level. rows: one line for each section, "f S+1:oboe,harpsi C1:viola|bassoon": the entry in F minor, the subject an octave up on oboe and harpsichord,
     its companion on the viola, in the next pass on the bassoon. book: the instruments, [name, volume, pan, echo, more]. */
  const LOUD = { S: 0.8, C1: 0.62, C2: 0.56, B: 0.62, V1: 0.7, V2: 0.66, T: 0.55, A: 0.62, P: 0.88, V: 0.58 };
  const stage = (S, pass, book, rows) => {
    const parts = {}, part = (key) => (parts[key] = parts[key] || S.part(book[key][0], { vol: book[key][1], pan: book[key][2], echo: book[key][3], ...book[key][4] }));
    const harmony = [], sounding = []; let bar = 0;               // the chord of every beat; the notes of the voices in every sixteenth
    const note = (text, from) => { let t = from * 16; for (const w of text.split(/\s+/)) { if (w === "|") continue; const [body, n = 1] = w.split(":"), bits = body.split("/"); bits.forEach((b) => { for (let i = 0; i < 2 * n / bits.length; i++, t++) if (b !== ".") (sounding[t] = sounding[t] || new Set()).add(pc(/^[A-G]b?/.exec(b)[0])); }); } };
    const clear = (x, t, n = 1) => { for (let i = t; i < t + n; i++) for (const y of sounding[i] || []) if ((x - y + 12) % 12 === 1 || (y - x + 12) % 12 === 1) return false; return true; };
    const sing = (from, text, players, vel) => { note(text, from); for (const who of players.split("|")[pass % players.split("|").length].split(",")) { const [, key, o = 0] = /^([a-z]+)([+-]\d)?$/i.exec(who); part(key).play(from, up(text, 12 * o), { vel }); } };
    for (const row of rows) {
      const [what, ...voices] = row.trim().split(/\s+/), [section, loud = 1] = what.split("*"), [kind, key] = ENTRY[section] || [section, 0];
      if (kind === "white") { bar += 2; harmony.push(...Array(8).fill([5, 8, 0])); continue; }
      harmony.push(...TEXT[kind].chords.split(" ").map((c) => chord(c, key)));
      voices.forEach((v) => { if (v === ".") return; const [, role, o = 0, players] = /^([A-Z]\d?)([+-]\d)?:(.*)$/.exec(v); sing(bar, up(TEXT[kind][role], key + 12 * o), players, LOUD[role] * loud); });
      bar += TEXT[kind].chords.split(" ").length / 4;
    }
    const ladder = (beat, low) => { const all = []; for (let m = low; all.length < 9; m++) if (harmony[beat].includes(m % 12)) all.push(m); return all; };
    return {
      part, sing,
      /* Broken chords in sixteenths, one word a beat, a the lowest note of the chord from `low` on. They listen to the voices and step aside where they would rub. */
      run(key, from, bars, shapes, low, vel, o = {}) {
        const words = shapes.split(" "); let text = "";
        for (let b = 0; b < bars * 4; b++) for (let i = 0; i < 4; i++) {
          const c = words[b % words.length][i], beat = from * 4 + b, all = ladder(beat, name2midi(low)); let k = "abcdefgh".indexOf(c);
          if (k >= 0 && !clear(all[k] % 12, beat * 4 + i)) k = [k - 1, k + 1, k + 2, k - 2].find((x) => x >= 0 && clear(all[x] % 12, beat * 4 + i)) ?? -1;
          text += k < 0 ? " ." : " " + name(all[k]) + (i ? "" : o.beat || "");
        }
        part(key).play(from, text, { step: 0.25, vel, ...o });
      },
      /* Held chords, three notes from `low` up, without those that rub against a voice. */
      hold(key, from, bars, low, vel) {
        for (let b = from * 4; b < (from + bars) * 4;) {
          let n = 1; while (b + n < (from + bars) * 4 && (b + n) % 4 && String(harmony[b + n]) === String(harmony[b])) n++;
          for (const m of ladder(b, name2midi(low)).slice(0, 3)) if (clear(m % 12, b * 4, n * 4)) part(key).note(Math.floor(b / 4), b % 4, name(m), n, { vel });
          b += n;
        }
      },
      /* Kettledrums on the root of the chord of the moment, one sign a sixteenth. */
      drum(bars, text, vel = 1) {
        for (const from of [].concat(bars)) [...text.replace(/[\s|]/g, "")].forEach((c, i) => { if (c === ".") return; const beat = from * 4 + Math.floor((i + 1) / 4), root = (harmony[beat] || harmony[0])[0]; part("timpani").note(from + Math.floor(i / 16), i % 16 / 4, name(root + (root < 5 ? 48 : 36)), 1, { vel: vel * { X: 1, x: 0.7, o: 0.45 }[c] }); });
      },
      thunder(from, beat, beats, pitch, [soft, loud], step = 0.25) { const n = Math.round(beats / step); for (let i = 0; i < n; i++) part("timpani").note(from, beat + i * step, pitch, step * 2, { vel: soft + (loud - soft) * i / n }); },
    };
  };
  const name2midi = (n) => pc(n.slice(0, -1)) + 12 * (Number(n.slice(-1)) + 1);
  /* ---------------- N5: a lone brush ---------------- */
  const brush = (S, p) => {
    S.tempo(72); S.bars(20); S.volume(0.89);
    const { part, sing, run, hold } = stage(S, p, {
      viola: ["viola", 0.8, -0.2, 0.45, { attack: 0.05 }], recorder: ["recorder", 0.62, 0.25, 0.45], oboe: ["oboe", 0.56, 0.25, 0.45], cello: ["cello", 0.95, -0.05, 0.4, { attack: 0.1 }], harpsi: ["harpsi", 0.5, -0.3, 0.35, STOP], piano: ["piano", 0.7, 0.05, 0.4, STOP],
      koto: ["koto", 0.55, 0.35, 0.45], organ: ["organ", 0.36, 0, 0.45, { attack: 0.3, release: 0.6 }], bell: ["tubular", 0.4, -0.4, 0.55] }, [
      "f . S:viola|recorder|oboe|viola", "white", "c S:recorder|viola|recorder|oboe C1-1:viola|cello|cello|viola", "turn*.85 V1:recorder|viola|recorder|oboe V2-1:viola|cello|cello|viola B:cello|piano|piano|cello",
      "poemA P:recorder|recorder|oboe|recorder V:viola B:cello", "poemB P:recorder|oboe|oboe|recorder V:viola B:cello,piano", "rest*.8 V1:harpsi,recorder|harpsi,viola V2-1:viola|cello . B:piano,cello|piano"]);
    // the last note dries on the paper; a bell; petals
    sing(2, "F4:6", "viola|recorder|oboe|viola", 0.6);
    part("bell").note([2, 8, 18], 0, "C5", 4, { vel: 0.55 }).note(14, 0, "F4", 4, { vel: 0.5 });
    part("koto").play(3, ["C6 . Ab5 Bb5 G5 Ab5 . .", ". C6 Ab5 . F5 G5 . C5", "Ab5 Bb5 G5 Ab5 F5 . . .", "C5 . F5 G5 Ab5 . C6 ."][p], { vel: 0.5 });
    part("piano").note(2, 2, "F2", 4, { vel: 0.45 });
    run("koto", 6, 2, "...c .e.d", "G4", 0.45); run("koto", 8, 4, p % 2 ? "a.b. ..c." : "a.c. ..b.", "Eb4", 0.5); run("koto", 12, 5, p % 2 ? "b.c. d.c." : "a.c. d.b.", "Eb4", 0.52); run("koto", 17, 1, "a.b. c.d. e... ....", "G4", 0.5);
    hold("organ", 12, 8, "C4", 0.5);
    part("koto").play(19, ". . . . . C5, E5, G5,", { vel: 0.5 });
  };

  /* ---------------- N4: the study at night ---------------- */
  const study = (S, p) => {
    S.tempo(84); S.bars(24); S.volume(0.72);
    const { part, run, hold, drum } = stage(S, p, {
      viola: ["viola", 0.9, -0.25, 0.36, { attack: 0.03 }], oboe: ["oboe", 0.8, 0.28, 0.36], recorder: ["recorder", 0.78, 0.28, 0.38], bassoon: ["bassoon", 0.95, -0.2, 0.34], cello: ["cello", 1.1, 0, 0.3, { attack: 0.05 }], harpsi: ["harpsi", 0.5, -0.3, 0.28, STOP],
      night: ["harpsi", 0.4, 0.3, 0.3, STOP], piano: ["piano", 0.75, 0.05, 0.3, STOP], koto: ["koto", 0.62, 0.42, 0.36], organ: ["organ", 0.28, 0, 0.4, { attack: 0.2, release: 0.5 }], bell: ["tubular", 0.36, -0.4, 0.5], timpani: ["timpani", 0.8, 0, 0.4] }, [
      "f . S:viola,harpsi|bassoon,harpsi", "c S:oboe,harpsi|recorder,harpsi C1-1:viola|bassoon", "link V1:oboe|recorder V2-1:viola|bassoon B:piano", "f C1+1:recorder|oboe S:viola,harpsi|bassoon,harpsi B-1:cello,piano",
      "fall V1:oboe|recorder V2-1:viola|bassoon B:cello", "Ab S:recorder|oboe C1-1:bassoon|viola B-1:cello", "f C1+1:oboe|recorder S:bassoon,harpsi|viola,harpsi B-1:cello,piano",
      "poemB P:recorder|oboe V:viola B:cello", "rest V1:oboe,harpsi|recorder,harpsi V2:viola . B-1:cello,piano"]);
    // the clock on the desk, the candle
    part("piano").play([0, 1], "F2 . C4, . F3, . C4, .", { vel: 0.5 }).play(2, "C3 . . . F2 . G2 . | C3 . G2 . C3 . G2 .", { vel: 0.5 });
    part("bell").note([0, 16], 0, "F4", 4, { vel: 0.5 }).note(8, 0, "C5", 4, { vel: 0.45 }).note(22, 0, "C5", 4, { vel: 0.5 });
    run("night", 2, 2, "..b. .c.b", "F4", 0.55); run("night", 4, 2, "a.cb d.cb", "C4", 0.55); run("night", 6, 2, "..cb d.cb", "C4", 0.6); run("night", 8, 4, p % 2 ? "abcd cbdb" : "dcbc dbcb", "C4", 0.6); run("night", 12, 4, "a.cb d.bc", "C4", 0.6);
    run("night", 16, 6, p > 1 ? "abcd edcb" : "acbd cedb", "C4", 0.6); run("koto", 16, 5, "a..c ..e.", "Ab4", 0.55); run("koto", 8, 4, "..c. ..d.", "Ab4", 0.5); run("koto", 12, 4, "a... ..d.", "Ab4", 0.5);
    part("koto").play(23, ". . . . C5 E5 G5 C6", { vel: 0.5 }); hold("organ", 8, 4, "C4", 0.5); hold("organ", 16, 8, "C4", 0.55);
    drum([12, 14], "x............... | x...........o...", 0.8); drum([16, 18, 20], "o............... | ................", 0.9);
  };

  /* ---------------- N3: the plum tree flies ---------------- */
  const flight = (S, p) => {
    S.tempo(96); S.bars(28); S.volume(0.7);
    const { part, run, hold, drum, thunder } = stage(S, p, {
      oboe: ["oboe", 0.95, 0.22, 0.34], recorder: ["recorder", 0.98, 0.3, 0.36], viola: ["viola", 1.1, -0.25, 0.32, { attack: 0.03 }], bassoon: ["bassoon", 1.15, -0.12, 0.3], cello: ["cello", 1.25, 0, 0.28, { attack: 0.04 }], harpsi: ["harpsi", 0.52, -0.32, 0.25, STOP],
      wind: ["harpsi", 0.4, -0.4, 0.26, STOP], koto: ["koto", 0.6, 0.42, 0.3], piano: ["piano", 0.85, 0.05, 0.26, STOP], organ: ["organ", 0.32, 0, 0.36, { attack: 0.15, release: 0.4 }], bell: ["tubular", 0.4, -0.4, 0.45], timpani: ["timpani", 0.95, 0, 0.34], shime: ["shime", 0.6, 0.35, 0.3] }, [
      "f S:oboe,harpsi|recorder,harpsi", "c C1:oboe|recorder S-1:viola,harpsi", "link V1:oboe|recorder V2-1:viola B:cello", "f C2+1:recorder|oboe C1:viola S-2:bassoon,piano",
      "fall V1:oboe|recorder V2-1:viola . B:cello", "Ab C2:recorder|oboe S-1:viola,harpsi C1-2:cello,piano", "poemA P:recorder|oboe|recorder|oboe V:viola B:cello", "poemB P:oboe,recorder V:viola B:cello,piano",
      "f S+1:oboe,recorder C2:viola C1-2:bassoon,cello", "rest V1:oboe,harpsi|recorder,harpsi V2:viola . B-1:cello,organ"]);
    // the wind: harpsichord to the left, koto with the blossoms to the right
    part("piano").note([0, 1], 0, "F2", 2, { vel: 0.7 }).note([2], 0, "C3", 2, { vel: 0.6 }).note([3], 0, "C3", 2, { vel: 0.6 });
    run("wind", 0, 4, "abcd ecdb", "C4", 0.62); run("wind", 4, 4, "acbd cbdb", "C4", 0.62); run("wind", 8, 6, "abcb dbcb", "C4", 0.62); run("wind", 14, 10, p % 2 ? "abcd cbdc" : "abcd edcb", "C4", 0.62, { cres: [0.9, 1.1] }); run("wind", 24, 3, "abcd ecdb", "C4", 0.66); run("wind", 27, 1, "edcb a... .... ....", "C4", 0.6);
    run("koto", 0, 2, ".... ..dc", "Ab4", 0.55); run("koto", 2, 6, "..c. ..d.", "Ab4", 0.55); run("koto", 8, 4, p % 2 ? "d.c. ..c." : "b.c. ..d.", "Ab4", 0.58); run("koto", 14, 10, p > 1 ? "a.c. d.b." : "d..c b..d", "Ab4", 0.6); run("koto", 24, 2, "edcb d.b.", "F4", 0.6);
    part("koto").play(27, "Db6/C6 Ab5/G5 F5/E5 Db5/C5 G5 . C5 .", { vel: 0.55 });
    hold("organ", 8, 4, "C4", 0.55); hold("organ", 14, 12, "C4", 0.6);
    drum([0], "X............... | x...............", 0.9); drum([6, 12, 24], "X...........x... | x...o...x...o...", 0.9); drum([14, 16, 18, 20], "x............... | o.......o.......", 0.9); drum(22, "x.......x...x... | x...o...x..xx.x.", 0.9); thunder(27, 0, 4, "C3", [0.25, 0.6]);
    part("shime").hits([8, 9, 10, 12, 13, 24, 25], "..o...o...o...o.", {}).hits([14, 15, 16, 17, 18, 19, 20, 21, 22], "o.x...o.o.x...oo", {}).hits([11, 23], "o.xo.oxoxoxoxxxx", { cres: [0.7, 1.1] });
    part("bell").note([0, 14], 0, "C5", 4, { vel: 0.6 }).note([6, 24], 0, "F4", 4, { vel: 0.6 }).note(18, 0, "F5", 4, { vel: 0.5 });
  };

  /* ---------------- N2: exile ---------------- */
  const exile = (S, p) => {
    S.tempo(110); S.bars(32); S.volume(0.76);
    const { part, run, hold, drum, thunder } = stage(S, p, {
      oboe: ["oboe", 1.05, 0.2, 0.32], recorder: ["recorder", 1.08, 0.32, 0.34], viola: ["viola", 1.15, -0.22, 0.3, { attack: 0.02 }], bassoon: ["bassoon", 1.4, -0.08, 0.28], cello: ["cello", 1.3, 0, 0.26, { attack: 0.03 }], tuba: ["tuba", 1.1, 0.08, 0.26], harpsi: ["harpsi", 0.62, -0.32, 0.22, STOP],
      wind: ["harpsi", 0.5, -0.4, 0.24, STOP], koto: ["koto", 0.62, 0.42, 0.26], piano: ["piano", 0.8, 0.05, 0.24, STOP], organ: ["organ", 0.36, 0, 0.34, { attack: 0.12, release: 0.35 }], bell: ["tubular", 0.45, -0.4, 0.42], timpani: ["timpani", 1, 0, 0.36], shime: ["shime", 0.75, 0.35, 0.28] }, [
      "f*.82 . . . S-2:cello,bassoon,piano", "c*.9 . . S-1:viola,harpsi|bassoon,harpsi C1-2:cello,piano", "link . . V2-1:viola|bassoon B:cello,piano", "f . S:recorder,harpsi|oboe,harpsi C2-1:viola|bassoon C1-2:cello,piano", "c S:oboe,harpsi C1-1:viola C2-2:bassoon B-1:cello,tuba",
      "Ab C2:oboe B+1:recorder S-1:viola,harpsi C1-2:cello,piano", "f S+1:oboe,recorder B+1:viola C2-1:bassoon C1-2:cello,piano", "poemB P:recorder|viola|oboe|recorder . V:viola|bassoon|viola|bassoon B:cello",
      "fall V1-1:oboe V2-1:viola T:bassoon B:cello", "f C1:oboe B+1:viola C2-1:bassoon S-2:tuba,piano", "Db S:oboe,recorder|oboe,harpsi B:viola|bassoon C2-2:bassoon|viola C1-3:cello,piano", "bb C1:oboe C2-1:viola B:bassoon S-2:tuba,piano", "f S+1:oboe,recorder,harpsi B+1:viola C2-1:bassoon C1-2:cello,piano"]);
    // thunder behind the mountains, rain on the roof
    thunder(0, 0, 4, "F2", [0.5, 0.2]); thunder(5, 0, 4, "C3", [0.15, 0.45]); thunder(13, 0, 4, "C3", [0.25, 0.7]); thunder(15, 2, 2, "F2", [0.35, 0.15]); thunder(19, 0, 4, "C3", [0.15, 0.4]); thunder(23, 0, 4, "Eb3", [0.3, 0.75]); thunder(31, 0, 4, "C3", [0.4, 0.8], 1 / 3);
    drum([6, 8, 10, 12], "X...........x... | x...o...x...o...", 0.85); drum([24, 26, 28], "X..xX.......x... | x...o...x..xx..o", 0.95); drum(30, "X..xX.......x... | ................", 0.95);
    const rain = part("shime"); rain.hits([2, 3, 4, 5], "o...o.o.o...o.oo", {}).hits([6, 7, 8, 9, 10, 11, 12, 13], "o...x.o.o.o.x.oo", {}).hits([20, 21, 22], "o...o.o.o.o.o.oo", {}).hits([24, 25, 26, 27, 28, 29, 30], "o.xo..x.o.xo..xo", {}).hits([23, 31], "ooxoxoxoxxoxxxxx", { cres: [0.6, 1.1] });
    run("wind", 4, 2, "..c. b.c.", "C4", 0.6); run("wind", 6, 8, "a.cb d.cb", "C4", 0.62); run("wind", 20, 4, "abcd cbdb", "C4", 0.62, { cres: [0.8, 1.1] }); run("wind", 24, 8, p % 2 ? "acbd cedb" : "abcd ecdb", "C4", 0.66);
    run("koto", 10, 4, "..d. c.b.", "Ab4", 0.58); run("koto", 14, 5, p % 2 ? "a..c ..d." : "..c. e..d", "Ab4", 0.62); run("koto", 20, 4, "..d. c.d.", "Ab4", 0.58); run("koto", 24, 8, "e.c. ..d.", "F4", 0.6);
    part("koto").play(19, ". . G5 . E5 . C5 .", { vel: 0.6 });
    hold("organ", 8, 6, "C4", 0.55); hold("organ", 14, 6, "Ab3", 0.6); hold("organ", 20, 12, "C4", 0.62);
    part("bell").note([0, 6, 24], 0, "F4", 4, { vel: 0.6 }).note(14, 0, "F5", 4, { vel: 0.5 }).note([2, 18, 20], 0, "C5", 4, { vel: 0.55 }).note([26], 0, "Ab4", 4, { vel: 0.6 }).note(28, 0, "Bb4", 4, { vel: 0.6 }).note(30, 0, "C5", 4, { vel: 0.65 });
  };

  /* ---------------- N1: the storm over the palace ---------------- */
  const storm = (S, p) => {
    S.tempo(126); S.bars(36); S.volume(0.68);
    const { part, run, hold, drum, thunder } = stage(S, p, {
      oboe: ["oboe", 1.12, 0.2, 0.3], recorder: ["recorder", 1.05, 0.32, 0.32], viola: ["viola", 1.2, -0.22, 0.28, { attack: 0.02 }], bassoon: ["bassoon", 1.45, -0.1, 0.26], cello: ["cello", 1.4, 0, 0.24, { attack: 0.02 }], tuba: ["tuba", 1.5, 0.08, 0.24], harpsi: ["harpsi", 0.74, -0.3, 0.2, STOP],
      wind: ["harpsi", 0.64, -0.42, 0.22, STOP], koto: ["koto", 0.62, 0.42, 0.24], piano: ["piano", 0.85, 0.05, 0.22, STOP], organ: ["organ", 0.34, 0, 0.32, { attack: 0.06, release: 0.3 }], pedal: ["organ", 1.4, 0, 0.3, { attack: 0.04 }], bell: ["tubular", 0.5, -0.4, 0.4], timpani: ["timpani", 0.95, 0, 0.32], shime: ["shime", 0.55, 0.35, 0.25] }, [
      "f S+1:oboe,recorder|oboe,harpsi B+1:viola C2-1:bassoon C1-2:cello,piano", "c C1:oboe|recorder S-1:viola,harpsi|bassoon,harpsi C2-2:bassoon|viola B-1:tuba,piano", "Ab S:oboe,recorder B+1:viola C2-1:bassoon C1-2:cello,piano", "f C1:oboe B+1:viola C2-1:bassoon S-2:tuba,piano,pedal",
      "poemB P:oboe|recorder|viola|oboe,recorder . V:viola|viola|bassoon|viola B:cello", "chase*.88 S+1:oboe,recorder A:viola,harpsi T-1:bassoon,harpsi B-2:tuba,piano", "great S:oboe,recorder A:viola T:bassoon B:tuba,cello,piano,pedal",
      "fall*.9 V1:oboe,recorder V2:viola T:bassoon B:tuba,cello", "Ab C1:oboe B+1:viola C2-1:bassoon S-2:tuba,cello,piano", "f S+1:oboe,recorder B+1:viola C2-1:bassoon C1-2:cello,piano", "Db C2:oboe,recorder S-1:viola,harpsi|bassoon,harpsi B:bassoon|viola C1-3:cello,piano",
      "bb C1:oboe B+1:viola C2-1:bassoon S-2:tuba,piano,pedal", "rest V1:oboe,recorder V2:viola T:bassoon B-1:cello,pedal"]);
    // thunder: strokes on the entries, rolls where the harmony waits
    drum([0, 2, 4, 6, 26, 28, 30, 32], "X..xX...X...X... | X...x...X...X..x"); drum([22, 24], "X..xX..xX..xX... | X..xX..xX..xX..x", 0.95); drum(18, "X..xX...X...X... | X...X...X...X...", 1); drum(20, "X..xX..xX..xX..x | X..xX..xX..xX..x");
    thunder(8, 0, 3, "Db3", [0.6, 0.15]); thunder(13, 0, 4, "C3", [0.12, 0.5]); thunder(14, 0, 8, "C3", [0.35, 0.7]); thunder(16, 0, 6, "C3", [0.7, 1], 0.25); thunder(17, 3, 1, "F2", [0.8, 1], 1 / 8); thunder(34, 0, 8, "C3", [0.55, 1], 0.25);
    const rain = part("shime"); rain.hits([0, 1, 2, 3, 4, 5, 6, 26, 27, 28, 29, 30, 31, 32, 33], "x..oX.o.x..oX.x.", {}).hits([7, 17], "x.xoX.xoX.xoXxXx", {}).hits([14, 15, 16], "o.x.o.x.o.x.o.xo", { cres: [0.7, 1] }).hits([18, 19, 20, 21, 22, 23, 24, 25], "X.oxo.x.X.oxo.x.", {}).hits([34, 35], "x.x.x.x.XoxoXxXx", { cres: [0.6, 1.1] });
    run("wind", 0, 8, "abcd ecdb", "C4", 0.66); run("wind", 8, 5, "..c. b...", "C4", 0.55); run("wind", 14, 4, "..cb ..cb", "G4", 0.6, { cres: [0.8, 1.1] }); run("wind", 18, 8, p % 2 ? "edcb cdec" : "abcd edcb", "C4", 0.68); run("wind", 26, 9, "abcd ecdb", "C4", 0.68); run("wind", 35, 1, "edcb dcba cbab abcd", "C4", 0.66);
    run("koto", 0, 8, "e..d c...", "F4", 0.64); run("koto", 8, 5, p % 2 ? "a..c ..d." : "..c. e..d", "Ab4", 0.62); run("koto", 18, 4, "e..d c..b", "F4", 0.66); run("koto", 26, 8, "e..d c...", "F4", 0.66); run("koto", 34, 1, "edcb edcb", "F4", 0.6);
    hold("organ", 0, 8, "C4", 0.6); hold("organ", 8, 6, "Ab3", 0.6); hold("organ", 18, 16, "C4", 0.66); hold("organ", 34, 2, "C4", 0.66);
    part("pedal").note(14, 0, "C2", 14, { vel: 0.7 });
    part("bell").note([0, 6, 18, 28], 0, "F4", 4, { vel: 0.75 }).note([2, 14, 34], 0, "C5", 4, { vel: 0.75 }).note([4, 22, 26], 0, "Ab4", 4, { vel: 0.7 }).note(8, 0, "F5", 4, { vel: 0.5 }).note(30, 0, "Ab4", 4, { vel: 0.7 }).note(32, 0, "Bb4", 4, { vel: 0.7 });
  };

  defineSong("tenjin", {
    title: "天神 · The Flying Plum Tree",
    space: { size: 2.6, bright: 0.55 },
    write(S, level, pass) { S.meter(4); [brush, study, flight, exile, storm][level](S, pass); },
  });
})();
