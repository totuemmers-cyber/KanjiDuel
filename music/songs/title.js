/* 門前, before the gate: the theme of the title screen. Evening, the red gate, a road that has not begun yet. Wide and calm, E minor, four slow beats.
   THE GATE (the tune)   a leap of a fifth, a long note, one step back. It asks three times, each time from higher up: E-B, G-D, A-E; the last answer
              rests on F, the cold second step of the old Japanese scale, and on B, the door ajar. The second time it climbs through to the high G and comes home.
              Em D/F# G C | Am Em/G F B        Em D/F# G C | Am Bm C-D Em
   THE ROAD (the contrast)   starts after the beat and strides upwards over C D Bm Em, the chords that Japan calls ōdō shinkō, the royal road.
   Unlike the songs of the bosses it has one level only, three minutes long, in seven scenes of eight bars; the four passes change the soloists:
      0 mist       a temple bell, the great drum far away, the flute tries the leap in the old scale E F A B C
      8 the gate   one voice alone with the koto            16 the gate again, a second voice, strings, the heart begins to beat
     24 the road   the strings set out, the horn beside them, a long swell
     32 the gate stands open: strings, horn, bamboo flute above, harp and great drum            40 through to the high G, and home
     48 the road from afar, the first leap once more, and the bell is heard again */
"use strict";
(() => {
  /* ---------------- Tunes; one step is an eighth, eight to a bar ---------------- */
  const GATE1 = "E4:2 B4!:5 A4 | A4:3 G4 F#4:2 D4:2 | G4:2 D5!:5 C5 | B4:3 A4 G4:2 E4:2 | A4:2 E5!:5 D5 | B4:3 D5 B4:2 G4:2 | A4:4 C5:2 A4:2 | B4:7 .";
  const GATE2 = "E4:2 B4!:5 A4 | A4:3 B4 D5:2 F#5:2 | G5!:5 F#5 D5:2 | E5:3 D5 B4:2 G4:2 | A4:2 C5:2 E5!:3 D5 | D5:3 B4 F#4:2 A4:2 | G4:3 B4 A4:3 F#4 | E4:7 .";
  const ROAD = ". G4 C5 D5 E5!:3 D5 | F#5:3 E5 D5:2 A4:2 | . F#4 A4 B4 D5!:3 B4 | B4:4 G4:2 B4:2 | . G4 C5 D5 E5!:3 G5 | A5!:3 G5 F#5:2 D5:2 | G5:5 F#5 D5:2 | E5:4 D#5:4";
  /* second voices: slow, and moving where the tune stands still */
  const LOW1 = "B3:8 | A3:4 D4:4 | B3:4 D4:4 | E4:8 | C4:4 E4:4 | D4:4 B3:4 | C4:4 A3:4 | E4:4 D#4:4";
  const LOW2 = "B3:4 G3:4 | A3:4 D4:4 | D4:4 B3:4 | E4:4 G4:4 | E4:4 C4:4 | D4:4 F#4:4 | E4:4 D4:4 | B3:7 .";
  const LOWR = "E4:4 G4:4 | F#4:4 A4:4 | D4:4 F#4:4 | G4:4 E4:4 | E4:4 G4:4 | A4:4 F#4:4 | D4:4 B3:4 | C4:4 B3:4";
  const HIGH1 = ".:4 E5 F#5 G5 B5 | A5:7 . | .:4 G5 A5 B5 D6 | B5:7 . | .:4 A5 C6 D6 E6 | D6:4 B5:4 | C6:4 A5:4 | B5:7 .";
  const HIGH2 = ".:4 E5 F#5 G5 B5 | A5:4 D6:4 | B5:5 A5 G5:2 | G5:7 . | .:4 C6:2 A5:2 | B5:4 F#5:4 | G5:4 A5:4 | B5:7 .";
  const oct = (t, n) => t.replace(/([A-G][#b]?)(\d)/g, (_, a, o) => a + (Number(o) + n));
  const cut = (t, a, z) => t.split("|").slice(a, z).join("|");

  /* ---------------- Harmony: a b c d e f, from below, for koto and harp; the pad; the bass ---------------- */
  const H = {
    Em: ["E3 B3 E4 G4 B4 E5", "G3+B3+E4", "E2"], DF: ["F#3 A3 D4 F#4 A4 D5", "F#3+A3+D4", "F#2"], G: ["G3 B3 D4 G4 B4 D5", "G3+B3+D4", "G2"], C: ["C3 G3 D4 E4 G4 D5", "G3+D4+E4", "C2"],
    Am: ["A2 E3 A3 C4 E4 A4", "A3+C4+E4", "A1"], EG: ["G3 B3 E4 G4 B4 E5", "G3+B3+E4", "G1"], F: ["F3 A3 C4 F4 A4 C5", "A3+C4+F4", "F1"], Bs: ["B2 F#3 B3 E4 F#4 B4", "F#3+B3+E4", "B1"], B: ["B2 F#3 B3 D#4 F#4 B4", "F#3+B3+D#4", "B1"],
    Bm: ["B2 F#3 B3 D4 F#4 A4", "F#3+B3+D4", "B1"], D: ["D3 A3 D4 F#4 A4 D5", "A3+D4+F#4", "D2"], GB: ["B2 G3 B3 D4 G4 D5", "G3+B3+D4", "B1"],
  };
  const HG1 = "Em DF G C Am EG F Bs/B", HG2 = "Em DF G C Am Bm C/D Em", HR = "C D Bm Em C D GB Am/B", HEND = "C D Bm Em C Am F Bs";
  const bars = (h) => h.split(" ").map((b) => b.split("/"));
  /* a figure over the chords: letters are chord notes, one word per step; two chords share a bar */
  const fig = (part, bar, h, pats, o) => bars(h).forEach((two, i, all) => {
    const w = pats[i % pats.length].split(" "), grow = o.grow ? o.grow[0] + (o.grow[1] - o.grow[0]) * i / Math.max(1, all.length - 1) : 1;
    const note = (x, k) => x.replace(/[a-f]/g, (l) => H[two[two.length > 1 && k >= w.length / 2 ? 1 : 0]][0].split(" ")["abcdef".indexOf(l)]);
    part.play(bar + i, w.map(note).join(" "), { step: 4 / w.length, vel: o.vel * grow });
  });
  const pads = (part, bar, h, o) => part.play(bar, bars(h).map((two) => two.map((x) => H[x][1] + (two.length > 1 ? ":4" : ":8")).join(" ")).join(" | "), o);
  const ground = (part, bar, h, o, up = 0) => part.play(bar, bars(h).map((two) => two.map((x) => oct(H[x][2], up) + (two.length > 1 ? ":4" : ":8")).join(" ")).join(" | "), o);
  const roll = (part, bar, n, from, to) => { for (let i = 0; i < n * 16; i++) part.note(bar, i / 4, null, 0.25, { vel: from + (to - from) * i / (n * 16 - 1) }); };

  const write = (S, level, p) => {
    S.tempo(76); S.meter(4); S.bars(56); S.volume(0.74);
    const flute = S.part("flute", { vol: 0.95, pan: 0.16, echo: 0.55 }), cello = S.part("cello", { vol: 1.05, pan: -0.14, echo: 0.42 }), horn = S.part("horn", { vol: 0.95, pan: -0.24, echo: 0.48 }), bue = S.part("shinobue", { vol: 0.6, pan: 0.3, echo: 0.55, tone: 5200 });
    const koto = S.part("koto", { vol: 0.62, pan: -0.32, echo: 0.36 }), solo = S.part("koto", { vol: 0.95, pan: -0.1, echo: 0.42 }), harp = S.part("harp", { vol: 0.5, pan: 0.38, echo: 0.36 });
    const pad = S.part("strings", { vol: 0.42, pan: 0.05, echo: 0.45, attack: 0.5, release: 1 }), line = S.part("strings", { vol: 1, pan: 0.12, echo: 0.42, attack: 0.05, release: 0.4 }), sho = S.part("sho", { vol: 0.26, pan: 0.24, echo: 0.6, attack: 1.4, release: 1.6 });
    const bass = S.part("bass", { vol: 0.75, echo: 0.24, attack: 0.08, release: 0.5 }), drone = S.part("cello", { vol: 0.42, pan: -0.05, echo: 0.45, attack: 0.9, release: 1.2 });
    const odaiko = S.part("odaiko", { vol: 0.85, echo: 0.55 }), frame = S.part("framedrum", { vol: 0.62, pan: 0.15, echo: 0.36 }), timp = S.part("timpani", { vol: 0.5, pan: -0.1, echo: 0.42 }), bell = S.part("bell", { vol: 0.42, pan: 0.35, echo: 0.65, tune: -1.85 }), suzu = S.part("suzu", { vol: 0.2, pan: -0.45, echo: 0.55 }), cymbal = S.part("cymbal", { vol: 0.3, pan: 0.2, echo: 0.5 });

    /* 0 mist */
    bell.note([0, 4], 0, "low", 4, { vel: 0.8 }); odaiko.note([0, 4], 0, null, 4, { vel: 0.72 }); odaiko.note([2, 6], 0, null, 2, { vel: 0.4 }); odaiko.note([2, 6], 0.75, null, 2, { vel: 0.28 }); suzu.note([1, 5], 2, "shake", 2, { vel: 0.4 });
    drone.play(0, "E2+B2:30 .:2 | E2+B2:15 . | F2+C3:8 | E2+B2:7 .", { vel: 0.6 }); bass.play(0, "E2:30 .:2 | E2:16 | F1:8 | E2:7 .", { vel: 0.42 }); sho.play(0, "B4+E5+A5:15 . | A4+B4+E5:15 . | B4+E5+A5:15 . | A4+C5+F5:8 | B4+E5:7 .", { vel: 0.5 });
    const call = p === 2 ? cello : flute, k = p === 2 ? -1 : 0;
    call.play(0, oct("E4:2 B4~:6 | C5 B4:5 .:2 | A4:3 B4 F4:4 | E4:6 .:2 | B4:2 E5~:6 | F5 E5:4 C5:3 | A4:3 C5 F4:4 | E4:7 .", k), { vel: 0.72 });
    koto.play([1], ".:5 B4, E5 F5", { vel: 0.62 }); koto.play(3, p % 2 ? ".:2 B3 C4 E4 F4 A4 B4" : ".:2 E4 F4 A4 B4 C5 E5", { vel: 0.62, cres: [0.7, 1.1] }); koto.play(5, ".:5 E5, B4 C5", { vel: 0.55 });
    pads(pad, 6, "F Em", { vel: 0.45, cres: [0.7, 1] }); koto.play(7, ".:8 E3 F#3 G3 A3 B3 D4 E4 F#4", { step: 0.25, vel: 0.62, cres: [0.5, 1] });

    /* 8 the gate: one voice and the koto; 16 the second voice, strings, a slow heartbeat */
    const who = [[cello, flute, horn], [horn, cello, flute], [flute, horn, cello], [solo, flute, cello]][p], at = (x) => (x === cello || x === horn ? -1 : 0);
    who[0].play(8, oct(GATE1, at(who[0])), { vel: 0.82 }); if (who[0] === solo) cello.play(8, oct(LOW1, -1), { vel: 0.5 });
    fig(koto, 8, HG1, ["a b d e f e d b", "a b c d e d c b"], { vel: who[0] === solo ? 0.42 : 0.56 }); ground(bass, 8, HG1, { vel: 0.5 }); pads(pad, 12, "Am EG F Bs/B", { vel: 0.42, cres: [0.6, 1.1] }); suzu.note([8, 12], 0, "shake", 2, { vel: 0.3 });
    who[1].play(16, oct(GATE2, at(who[1])), { vel: 0.88 }); who[2].play(16, who[2] === horn ? LOW2 : oct(LOW2, who[2] === flute ? 1 : -1), { vel: who[2] === flute ? 0.48 : 0.52 });
    fig(koto, 16, HG2, ["a c d e f e d c", "a c e d f d e c"], { vel: 0.6 }); fig(harp, 20, "Am Bm C/D Em", [". . e f . . f e", ". . f e . . e f"], { vel: 0.5 }); ground(bass, 16, HG2, { vel: 0.58 }); pads(pad, 16, HG2, { vel: 0.52 });
    frame.hits([16, 18, 20, 22], "X.....o.x.......", { vel: 0.62 }); frame.hits([17, 19, 21, 23], "X.....o.x...o.o.", { vel: 0.62 }); odaiko.note([16, 20], 0, null, 4, { vel: 0.45 });

    /* 24 the road: strings set out, horn beside them, and a long swell */
    line.play(24, ROAD, { vel: 0.79, cres: [0.85, 1.15] }); (p % 2 ? cello : horn).play(24, p % 2 ? oct(LOWR, -1) : LOWR, { vel: 0.58, cres: [0.85, 1.2] }); if (p > 1) flute.play(24, ROAD, { vel: 0.5 });
    fig(harp, 24, HR, ["a b c d e d c b c d e f e d c b", "a b c d e f e d c d e f e d c b"], { vel: 0.5, grow: [0.85, 1.2] }); fig(koto, 24, HR, ["a . d . e . f .", "a . d e . d f ."], { vel: 0.6 }); ground(bass, 24, HR, { vel: 0.64 }); pads(pad, 24, HR, { vel: 0.6, cres: [0.85, 1.2] });
    frame.hits([24, 26, 28], "X.....x.x...o...", { vel: 0.72 }); frame.hits([25, 27, 29], "X.....x.x...o.oo", { vel: 0.74 }); frame.hits(30, "X..ox.o.X..ox.oo|x.o.x.o.x.x.X.X.", { vel: 0.8, cres: [0.85, 1.1] }); odaiko.note([24, 28], 0, null, 4, { vel: 0.6 }); odaiko.note([26, 30], 0, null, 4, { vel: 0.5 });
    timp.play(28, "C3:8 | D3:8 | B2:8 | A2:4 B2:4", { vel: 0.42, cres: [0.8, 1.2] }); roll(odaiko, 31, 1, 0.12, 0.5); cymbal.note(31, 1, "swell", 3, { vel: 0.7 });

    /* 32 the gate stands open; 40 through it, and home */
    cymbal.note(32, 0, "crash", 4, { vel: 0.62 }); cymbal.note(40, 0, "soft", 4, { vel: 0.7 }); bell.note([32, 40], 0, "low", 4, { vel: 0.75 });
    line.play(32, GATE1, { vel: 0.88 }); horn.play(32, oct(GATE1, -1), { vel: 0.78 }); bue.play(32, p % 2 ? HIGH1 : oct(GATE1, 1), { vel: 0.78 }); flute.play(32, p % 2 ? oct(GATE1, 1).replace("E6!:5", "E6:5") : HIGH1, { vel: 0.66 }); cello.play(32, oct(LOW1, -1), { vel: 0.72 });
    line.play(40, GATE2, { vel: 1 }); horn.play(40, oct(GATE2, -1), { vel: 0.92 }); bue.play(40, HIGH2, { vel: 0.74 }); flute.play(40, GATE2, { vel: 0.7 }); cello.play(40, oct(LOW2, -1), { vel: 0.76 });
    fig(harp, 32, `${HG1} ${HG2}`, ["a b c d e f e d c d e f e d c b", "a c b d c e d f e d f e d c b c"], { vel: 0.58, grow: [0.86, 1.1] }); fig(koto, 32, `${HG1} ${HG2}`, ["a . d e f . e d", "a . e d f . d e"], { vel: 0.68, grow: [0.86, 1.08] }); ground(bass, 32, `${HG1} ${HG2}`, { vel: 0.76, cres: [0.9, 1.05] }); pads(pad, 32, `${HG1} ${HG2}`, { vel: 0.7, cres: [0.85, 1.12] });
    timp.play(32, "E2:6 E2:2 | F#2:8 | G2:6 G2:2 | C3:8 | A2:6 A2:2 | G2:8 | F2:6 F2:2 | B2:4 B2:4 | E2:6 E2:2 | F#2:8 | G2:6 G2:2 | C3:8 | A2:6 A2:2 | B2:8 | C3:4 D3:4 | E2:8", { vel: 0.56 });
    odaiko.hits([32, 36, 40, 44], "X.....x.x.......", { vel: 0.84 }); odaiko.hits([33, 35, 37, 41, 43, 45], "X.........x.x...", { vel: 0.7 }); odaiko.hits([34, 38, 42, 46], "X.....x.x.......", { vel: 0.76 }); odaiko.hits(39, "X...x...x.x.xxxx", { vel: 0.8, cres: [0.8, 1.1] }); odaiko.note(47, 0, null, 4, { vel: 0.9 });
    frame.hits([32, 33, 34, 35, 36, 37, 38, 40, 41, 42, 43, 44, 45], "..o.x.o...o.x.oo", { vel: 0.72 }); frame.hits([46], "..o.x.o...o.x...", { vel: 0.7 });

    /* 48 the road from afar; the first leap once more; the bell of the beginning is near */
    const far = [solo, flute, solo, cello][p], answer = [flute, solo, cello, flute][p];
    far.play(48, far === cello ? oct(cut(ROAD, 0, 4), -1) : cut(ROAD, 0, 4), { vel: 0.72, cres: [1.05, 0.85] }); (far === cello ? horn : cello).play(48, oct(cut(LOWR, 0, 4), -1), { vel: 0.5, cres: [1.05, 0.85] });
    const last = "E4:2 B4:6 | A4:2 E5:5 . | F5 E5:3 C5:4 | B4:7 ."; answer.play(52, answer === cello ? oct(last, -1) : last, { vel: 0.68, cres: [1, 0.8] });
    fig(harp, 48, HEND, [". . b c d e d c", ". . c d e f e d"], { vel: 0.46, grow: [1.05, 0.7] }); fig(koto, 52, "C Am F Bs", ["a . . . e . . .", "a . . . d . . ."], { vel: 0.5, grow: [1, 0.7] }); ground(bass, 48, HEND, { vel: 0.5, cres: [1.1, 0.7] }); pads(pad, 48, HEND, { vel: 0.5, cres: [1.1, 0.65] });
    odaiko.note([48, 52], 0, null, 4, { vel: 0.45 }); odaiko.note([54], 0, null, 2, { vel: 0.32 }); odaiko.note([54], 0.75, null, 2, { vel: 0.24 }); suzu.note([51, 55], 2, "shake", 2, { vel: 0.35 }); sho.play(54, "A4+C5+F5:8 | B4+E5:7 .", { vel: 0.42 });
  };
  defineSong("title", { title: "門前 · Before the Gate", levels: 1, space: { size: 3.4, bright: 0.5 }, write });
})();
