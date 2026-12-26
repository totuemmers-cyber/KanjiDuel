"use strict";
module.exports = ({ test, makePage, mark, read, root, fs, path }) => {
/* --- music --- */
test("every N1 boss has a song that grows from N5 to N1", (ok, is) => {
  const { Music, SONGS, FOES } = makePage();
  for (const { id } of FOES.filter((f) => f.level === "n1")) {
    if (!SONGS[id]) { ok(false, `no song for ${id}`); continue; }
    let before = { bpm: 0, busy: 0 };
    for (let l = 0; l < 5; l++) {
      const passes = [0, 1, 2, 3].map((p) => Music.compose(id, l, p)), sec = passes.reduce((t, s) => t + s.beats * 60 / s.bpm, 0);
      const now = { bpm: passes[0].bpm, busy: passes.reduce((t, s) => t + s.events.length, 0) / sec };
      ok(passes.every((s) => s.beats * 60 / s.bpm > 30 && s.beats * 60 / s.bpm < 90), `${id} ${l}: loop too short or too long`);
      ok(now.bpm >= before.bpm, `${id} ${l}: slower than the level before`); ok(now.busy > before.busy, `${id} ${l}: no more notes than the level before`);
      for (const i of Music.instruments(id, l)) ok(fs.existsSync(path.join(root, `music/bank/${i}.js`)), `${id} ${l}: no recording of ${i}`);
      before = now;
    }
  }
});
test("the music follows the run, bar lines, mute and defeat", async (ok) => {
  const settle = () => new Promise((r) => setImmediate(r));
  const p = makePage(), { Music, SoundBank } = p, boss = p.G.lineup[4].id;
  for (const l of [0, 1, 2, 3, 4]) for (const i of Music.instruments(boss, l)) new Function("SoundBank", read(`music/bank/${i}.js`))(SoundBank);
  for (const b of Object.values(SoundBank)) b.notes.forEach((n) => (n.d = ""));
  p.begin(); for (let i = 0; i < 40; i++) await settle();
  const ac = p.audio(), run = (sec, step = 0.05) => { const from = ac.started.length; for (let t = 0; t < sec; t += step) { ac.currentTime += step; Music.tick(); } return ac.started.length - from; };
  ok(Music.playing() && Music.playing().id === boss, `the song of ${boss} should play, not ${JSON.stringify(Music.playing())}`);
  ok(run(20) > 5, "no notes in 20 seconds");
  ok(ac.started.every((t) => Number.isFinite(t)), "a note without a time");
  let from = ac.started.length; ac.currentTime += 60; Music.tick(); ok(ac.started.length - from < 25, `${ac.started.length - from} notes at once after a stall`);
  p.beatEnemy(); run(9); ok(Music.playing().level === 1, "the second enemy brings the second level");
  Music.level(4); run(0.2); ok(Music.playing().level === 1, "the level changes at a bar line, not at once"); run(6); ok(Music.playing().level === 4, "level 4 reached");
  run(200, 0.2); ok(Music.playing().pass >= 1, "the loop goes round");
  p.click(p.D.muteBtn); ok(run(10) === 0, "notes although muted"); p.click(p.D.muteBtn); ok(run(10) > 5, "no notes after unmuting");
  while (p.G.scene !== "gameover") { p.wrong(); if (p.G.scene === "lesson") p.goOn(); }
  ok(!Music.playing() && run(5) === 0, "the music ends with the duel");
  p.wait(4000); p.click(p.D.msgBtn); for (let i = 0; i < 40; i++) await settle();
  ok(Music.playing() && Music.playing().id === p.G.lineup[4].id && Music.playing().level === 0, "the next run starts with the song of its own boss");
});
/* a page whose instruments come over a line that can break; come() = the script that was held arrives */
function withLine(o) {
  const p = makePage(o), line = { up: true, asked: [] };
  p.doc.head = { appendChild(s) {
    const name = /bank\/(\w+)\.js\?b=\d+$/.exec(s.src)[1]; line.asked.push(name); s.remove = () => {};
    if (!line.up || (line.lost && line.lost(name))) return s.onerror();
    const come = () => { p.SoundBank[name] = { sus: false, notes: [{ m: /taiko|odaiko|gong|bell|rim|shime|wood|cymbal|kane|chime|hyoshigi|nagado/.test(name) ? undefined : 60, v: 0.8, d: "" }] }; s.onload(); };
    if (line.hold && line.hold(name)) line.come = come; else come();
  } };
  return { p, line, settle: async () => { for (let i = 0; i < 60; i++) await new Promise((r) => setImmediate(r)); } };
}
test("the title theme waits for the first tap, gives way to the boss's song and comes back", async (ok, is) => {
  const { p, line, settle } = withLine({ sound: "held" }), { Music, Audio0, D } = p, ac = p.audio(), run = (sec) => { const from = ac.started.length; for (let t = 0; t < sec; t += 0.05) { if (ac.state === "running") ac.currentTime += 0.05; Music.tick(); } return ac.started.length - from; };
  Music.prepare("title", p.G.lineup[4].id); await settle();
  const boss = p.G.lineup[4].id, needs = new Set([...Music.instruments("title", 0), ...Music.instruments(boss, 0)]);
  ok([...needs].every((n) => Music.sounds[n]), "the theme and the first level of the coming song are loaded"); ok(Object.keys(Music.sounds).every((n) => needs.has(n)), "and nothing else");
  p.toTitle(); await settle(); is(Music.playing() && Music.playing().id, "title", "song on the title"); ok(D.muteBtn.classList.contains("calls"), "the note button glows");
  run(20); is(ac.currentTime, 0, "the clock stands still"); const first = ac.started.length; ok(first < 12, first + " notes wait at the start");
  p.fire(D.muteBtn, "click"); is(Audio0.muted, false, "the tap that starts the music does not mute it"); ok(!D.muteBtn.classList.contains("calls"), "no more glow"); ok(run(20) > 20, "the theme plays");
  p.wait(1000); p.click(D.muteBtn); is(Audio0.muted, true, "the next one mutes"); is(run(8), 0, "notes although muted"); p.click(D.muteBtn); ok(run(8) > 5, "and back");
  const next = p.G.lineup[4].id; p.begin(); await settle(); is(Music.playing().id, next, "the duel has the boss's song"); ok([0, 1, 2, 3, 4].every((l) => Music.instruments(next, l).every((n) => Music.sounds[n])), "all its levels are loaded now");
  p.toTitle(); await settle(); is(Music.playing().id, "title", "back on the title");
});
test("no two passes of a level are the same, and no recording lies idle", (ok) => {
  const { Music, SONGS } = makePage(), played = new Set();
  for (const id of Object.keys(SONGS)) for (let l = 0; l < (SONGS[id].levels || 5); l++) {
    const seen = {};
    for (const p of [0, 1, 2, 3]) { const text = JSON.stringify(Music.compose(id, l, p).events); if (seen[text]) ok(false, `${id} ${l}: pass ${p} repeats pass ${seen[text] - 1}`); seen[text] = p + 1; }
    Music.instruments(id, l).forEach((n) => played.add(n));
  }
  for (const f of fs.readdirSync(path.join(root, "music/bank"))) ok(played.has(f.slice(0, -3)), `no song plays ${f}`);
});
test("a repeated note keeps its recording, and bells shake only when told to", async (ok, is) => {
  const { p, settle } = withLine(), { Music, SONGS, SoundBank } = p, ac = new p.win.AudioContext(), played = [], source = ac.createBufferSource;
  ac.createBufferSource = () => { const n = source.call(ac); n.start = () => played.push(n.buffer); return n; };
  SONGS.probe = { id: "probe", write(S) { S.bars(8); S.part("horn").play(0, "G4 . G4 . G4 . G4 . | G4 . G4 . G4 . G4 ."); S.part("suzu").hits([0, 1, 2, 3], "x.x.x.x.x.x.x.x."); S.part("suzu").note(7, 0, "shake", 4); } };
  // the horn has nothing between C4 and D5; two recordings of one pitch still take turns
  const note = (m, k) => ({ m, k, v: 0.8, d: "" }); SoundBank.horn = { sus: false, notes: [note(59.96), note(60.02), note(74.04)] }; SoundBank.suzu = { sus: false, notes: ["hit", "hit2", "shake"].map((k) => note(undefined, k)) };
  Music.start(ac, "probe"); await settle(); for (let t = 0; t < 20; t += 0.05) { ac.currentTime += 0.05; Music.tick(); }
  const times = (n) => Music.sounds[n].map((x) => played.filter((b) => b === x.buffer).length), horn = times("horn"), suzu = times("suzu");
  ok(horn[0] && horn[1] && !horn[2], `horn recordings played ${horn} times`); ok(suzu[0] && suzu[1], `suzu ${suzu}`); is(suzu[2], 1, "shakes");
});
test("a level called for in the last moment of the loop is not lost", async (ok, is) => {
  const { p, settle } = withLine(), { Music } = p, s = Music.compose("raijin", 0, 0), end = 0.15 + s.beats * 60 / s.bpm, bar = s.meter * 60 / s.bpm, lost = [];
  for (let before = 0.6; before > -0.1; before -= 0.05) {
    const ac = new p.win.AudioContext(), to = (t, step) => { while (ac.currentTime < t) { ac.currentTime += step; Music.tick(); } };
    Music.start(ac, "raijin"); await settle(); to(end - 1, 0.3); to(end - before, 0.02); Music.level(1); to(end + 2 * bar, 0.05);
    if (Music.playing().level !== 1) lost.push(before.toFixed(2));
  }
  is(lost.join(), "", "seconds before the end at which it is lost");
});
test("a song that dies away gives way to the mute button and to the next song", async (ok, is) => {
  const { p, settle } = withLine(), { Music } = p, ac = new p.win.AudioContext(), moves = [], gain = ac.createGain;
  ac.createGain = () => { const g = gain.call(ac); g.gain.setTargetAtTime = (v, t, soft) => moves.push([v, soft]); return g; };
  Music.start(ac, "raijin"); await settle(); Music.stop(4); is(JSON.stringify(moves), "[[0,1]]", "the slow end"); moves.length = 0;
  Music.mute(true); ok(moves.length === 1 && moves[0][0] === 0 && moves[0][1] < 0.1, "muted at once: " + JSON.stringify(moves)); moves.length = 0; Music.mute(false); is(moves.length, 0, "and it stays silent");
  Music.start(ac, "enma"); await settle(); ok(moves.length === 1 && moves[0][0] === 0 && moves[0][1] < 0.1, "the next song ends it: " + JSON.stringify(moves));
});
test("the title theme is long, calm and has all its recordings", (ok) => {
  const { Music } = makePage(), bad = Music.instruments("title", 0).filter((i) => !fs.existsSync(path.join(root, `music/bank/${i}.js`))); ok(!bad.length, "no recording of " + bad);
  for (const p of [0, 1, 2, 3]) { const s = Music.compose("title", 0, p), sec = s.beats * 60 / s.bpm; ok(sec > 150 && sec < 200, `${sec} seconds`); ok(s.bpm <= 80 && s.events.length / sec < 12, "too busy for a menu"); }
});
test("only instruments that play are waited for", (ok) => {
  const { Music, SONGS } = makePage();
  for (const id of Object.keys(SONGS)) for (let l = 0; l < 5; l++) {
    const play = new Set([0, 1, 2, 3].flatMap((x) => Music.compose(id, l, x).events.map((e) => e.part.inst))), list = Music.instruments(id, l);
    ok(list.length === play.size && list.every((n) => play.has(n)), `${id} ${l}: waits for ${list.filter((n) => !play.has(n))}`);
  }
  ok(Music.instruments("enma", 0).length < Music.instruments("enma", 4).length, "Enma begins with fewer instruments");
});
test("instruments lost with the connection are loaded later", async (ok, is) => {
  const { p, line, settle } = withLine(), { Music } = p, ac = new p.win.AudioContext(), all = (id) => [0, 1, 2, 3, 4].flatMap((l) => Music.instruments(id, l)).every((n) => Music.sounds[n]);
  line.lost = (n) => n === "koto"; Music.start(ac, "enma"); await settle();
  ok(Music.playing(), "the song plays without the lost one"); ok(!Music.sounds.koto, "koto should be missing");
  line.lost = null; Music.start(ac, "enma"); await settle(); ok(all("enma"), "the next start of the same song tries again");
  line.up = false; Music.prepare("raijin"); await settle(); ok(!all("raijin"), "raijin should lack something");
  line.up = true; Music.prepare("raijin"); await settle(); ok(all("raijin"), "preparing it again completes it");
  const once = line.asked.length; Music.prepare("raijin"); await settle(); is(line.asked.length, once, "scripts asked for once everything is there");
  const keep = new Set([0, 1, 2, 3, 4].flatMap((l) => Music.instruments("raijin", l)));
  ok([...Object.keys(Music.sounds), ...Object.keys(p.SoundBank)].every((n) => keep.has(n)), "sounds of the old song are let go");
});
test("the connection coming back is enough to load what is missing", async (ok) => {
  const on = {}, asked = [];
  const { Music } = new Function("window", "document", read("music/engine.js") + read("music/songs/raijin.js") + "return { Music };")({ addEventListener: (type, f) => (on[type] = f) },
    { createElement: () => ({ remove() {} }), head: { appendChild(s) { asked.push(s.src); s.onerror(); } } });
  const settle = async () => { for (let i = 0; i < 60; i++) await new Promise((r) => setImmediate(r)); };
  on.online(); ok(!asked.length, "no song is wanted yet");
  Music.prepare("raijin"); await settle(); const before = asked.length; on.online(); await settle();
  ok(before > 0 && asked.length === 2 * before, `${before} asked for, then ${asked.length - before}`);
});
test("on a slow line the song begins with half, the others join at a bar line", async (ok) => {
  const { p, line, settle } = withLine(), { Music } = p, ac = new p.win.AudioContext(), first = Music.instruments("raijin", 0);
  const late = "wood", played = [], source = ac.createBufferSource; ok(first.includes(late), "the test needs an instrument Raijin begins with");
  ac.createBufferSource = () => { const n = source.call(ac); n.start = (t) => played.push([n.buffer, t]); return n; };
  line.hold = (n) => n === late; Music.start(ac, "raijin"); await settle(); p.wait(3000); ok(!Music.playing(), "waits a moment for all");
  p.wait(2000); ok(Music.playing(), "then begins without " + late);
  const s = Music.compose("raijin", 0, 0), bar = 60 / s.bpm * s.meter, from = ac.currentTime + 0.15, run = (to) => { while (ac.currentTime < to) { ac.currentTime += 0.05; Music.tick(); } };
  run(from + bar * 2.2); line.hold = null; ok(!Music.sounds[late], late + " is there too early");
  line.come(); await settle(); run(from + bar * 9);
  const mine = played.filter(([b]) => b === Music.sounds[late][0].buffer).map(([, t]) => (t - from) / bar);
  ok(mine.length && mine[0] > 2.99, `${late} joins at bar ${mine[0]}, not at a bar line`);
  ok(s.events.some((e) => e.part.inst === late && e.beat / s.meter > 2.4 && e.beat / s.meter < 3), `the test proves nothing: ${late} has no note in that bar`);
  const bare = withLine(); bare.line.hold = (n) => n !== first[0]; bare.p.Music.start(new bare.p.win.AudioContext(), "raijin"); await bare.settle(); bare.p.wait(9000); ok(!bare.p.Music.playing(), "one instrument alone is no song");
});
test("the music steps back for right and wrong, whatever else happens to it", async (ok, is) => {
  const { p, settle } = withLine(), { Music, Audio0 } = p; Audio0.init(); const ac = Audio0.ctx, moves = [], gain = ac.createGain;
  ac.createGain = () => { const g = gain.call(ac), n = { g }; g.gain.setTargetAtTime = (v, t) => { moves.push([v, t]); g.gain.value = v; }; return g; };
  Music.duck(0.5); is(moves.length, 0, "no song, nothing to do");
  Music.start(ac, "raijin"); await settle(); ac.currentTime = 10;
  for (const f of ["correct", "wrong"]) { moves.length = 0; Audio0[f](); ok(moves.length === 2 && moves[0][0] < 0.5 && moves[0][1] === 10 && moves[1][0] === 1 && moves[1][1] > 10.3 && moves[1][1] < 11, `${f}: ${JSON.stringify(moves)}`); }
  moves.length = 0; Music.mute(true); Music.duck(0.5); is(moves[0][0], 0, "muted"); is(moves[2][0], 1, "only its own knob comes back"); is(moves.length, 3, "moves");
});
};
