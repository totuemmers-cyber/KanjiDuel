/* What reaches the speakers. */
"use strict";
module.exports = ({ open, check, sleep, jobs, sizes }) => {
  jobs.push(async () => {
    // listen in on everything that reaches the speakers
    const p = await open(1180, 820, { before: `const join = AudioNode.prototype.connect; AudioNode.prototype.connect = function (to, ...a) {
      if (to === this.context.destination && this.context instanceof AudioContext) { if (!window.ear) { window.ear = this.context.createAnalyser(); ear.fftSize = 32768; } join.call(this, ear); } return join.call(this, to, ...a); };
      window.loud = () => { const x = new Float32Array(ear.fftSize); ear.getFloatTimeDomainData(x); return Math.sqrt(x.reduce((t, v) => t + v * v, 0) / x.length); };` });
    check("the note button glows while the title theme waits for a tap", await p.eval("Audio0.waiting() && D.muteBtn.classList.contains('calls')"));
    await p.until("Music.playing()", 20000); await p.click("#muteBtn");
    await p.until("loud() > 0.004", 6000).catch(() => {}); check("the first tap, even on the note button, starts the title theme", await p.eval("Music.playing().id === 'title' && !Audio0.muted && loud() > 0.004 && !D.muteBtn.classList.contains('calls')"), await p.eval("Audio0.ctx.state + ' ' + loud()"));
    const boss = await p.eval("G.lineup[4].id"); await p.begin();
    await p.until("Music.playing() && Music.playing().id !== 'title'"); check("the song of the run's boss plays", await p.eval(`Music.playing().id === ${JSON.stringify(boss)}`));
    const bad = [];
    for (const id of await p.eval("FOES.filter((f) => f.level === 'n1').map((f) => f.id)")) {
      await p.eval(`Music.start(Audio0.ctx, ${JSON.stringify(id)}); Music.level(4)`);
      await p.until("Music.playing() && Music.instruments(Music.playing().id, 4).every((n) => Music.sounds[n])", 20000);
      if (!(await p.eval(`[0,1,2,3,4].every((l) => Music.instruments(${JSON.stringify(id)}, l).every((n) => Music.sounds[n]))`))) bad.push(id + " lacks an instrument");
      await p.until("Music.playing().level === 4 && loud() > 0.02", 12000).catch(() => bad.push(id + " is silent"));
    }
    check("every song loads its instruments and is heard", !bad.length, bad.join(", "));
    check("the effects have their recordings, whatever was played before", await p.eval("Object.values(EFFECTS).flat().every(([name, { notes = [0] }]) => notes.every((i) => Music.clips[name][i]))"));
    await p.eval("Audio0.gong()"); await p.click("#muteBtn"); await sleep(1200); check("mute silences the music and an effect that still rings", await p.eval("loud() < 0.0005"));
    await p.eval("Music.setVolume(0)"); await p.click("#muteBtn"); await p.eval("Audio0.gong()"); await sleep(600); const only = await p.eval("loud()");
    await p.eval("Audio0.setVolume(0); Music.setVolume(1)"); await sleep(3000); const other = await p.eval("loud()"); await p.eval("Music.setVolume(0)"); await sleep(1200);
    check("music and effects have a volume each, and 0 is silent", only > 0.004 && other > 0.004 && await p.eval("loud() < 0.0005"), `effect ${only}, music ${other}, both at 0 ${await p.eval("loud()")}`);
  });

  /* The same code on a silent, faster-than-real context: each song at its fullest with the loudest effects on top. */
  jobs.push(async () => {
    const p = await open(1180, 820, { before: `const R = 44100;
      window.record = async (id, sec, effects, music = true) => {
        const ac = new OfflineAudioContext(2, sec * R, R); Audio0.ctx = ac; Audio0.muted = false; Audio0.connect();
        if (music) { Music.start(ac, id); Music.level(4); await Music.loaded(); for (let i = 0; i < 200 && !Music.playing(); i++) await new Promise((r) => setTimeout(r, 20)); }
        for (let k = 0; k < sec * 20; k++) ac.suspend(k / 20).then(() => { if (music) Music.tick(); effects.forEach(([t, f]) => { if (Math.round(t * 20) === k) f(); }); ac.resume(); });
        const b = await ac.startRendering(); if (music) Music.stop(0.01); return b;
      };
      window.peak = (b) => Math.max(...[0, 1].map((c) => b.getChannelData(c).reduce((m, v) => Math.max(m, Math.abs(v)), 0)));
      // loudness of a stretch between two frequencies, in dB
      window.loudIn = async (b, from, sec, low, high) => {
        const ac = new OfflineAudioContext(1, sec * R, R), s = ac.createBufferSource(); s.buffer = b; let x = s;
        for (const [type, f] of [["highpass", low], ["highpass", low], ["lowpass", high], ["lowpass", high]]) { const q = ac.createBiquadFilter(); q.type = type; q.frequency.value = f; x = x.connect(q); }
        x.connect(ac.destination); s.start(0, from); const d = (await ac.startRendering()).getChannelData(0); return 10 * Math.log10(d.reduce((t, v) => t + v * v, 0) / d.length + 1e-12);
      };
      window.blows = [2, 5, 8, 11].flatMap((t, i) => [[t, () => (i % 2 ? Audio0.wrong() : Audio0.correct())], [t + 0.25, () => Audio0.blow(i % 2 === 1)]]);` });
    await p.eval("Music.keep(Object.values(EFFECTS))");
    const loud = [], ids = await p.eval("Object.keys(SONGS)");
    for (const id of ids) { const v = await p.eval(`record("${id}", 13, [...blows, [11.6, () => Audio0.win()]]).then(peak)`); if (!(v > 0.2 && v < 0.95)) loud.push(`${id} ${v.toFixed(2)}`); }
    check("effects and music together never clip", !loud.length, loud.join(", "));
    // what matters on a small speaker lies above 300 Hz
    const id = ids[Math.floor(Math.random() * ids.length)], faint = [];
    await p.eval(`(async () => { window.fx = await record("", 13, blows, false); window.dipped = await record("${id}", 13, [2, 5, 8, 11].flatMap((t) => [[t, () => Music.duck(0.5)], [t + 0.25, () => Music.duck(0.4)]]));
      const alone = (f) => record("", 13, [2, 5, 8, 11].map((t) => [t, f]), false);
      window.made = await alone(() => { Audio0.slash(); Audio0.hit(); }); window.gong = await alone(() => Audio0.gong()); window.under = await record("${id}", 13, [2, 5, 8, 11].map((t) => [t, () => Music.duck(0.8)])); })()`);
    for (const [name, a, b, low, high] of [["right", 2, 8, 450, 3500], ["wrong", 5, 11, 300, 2500]]) {
      const [e1, e2, m1, m2] = await p.eval(`Promise.all([loudIn(fx, ${a}.03, 0.2, ${low}, ${high}), loudIn(fx, ${b}.03, 0.2, ${low}, ${high}), loudIn(dipped, ${a}.03, 0.2, ${low}, ${high}), loudIn(dipped, ${b}.03, 0.2, ${low}, ${high})])`);
      if ((e1 + e2) / 2 < (m1 + m2) / 2 + 3) faint.push(`${name} in ${id}: ${((e1 + e2) / 2).toFixed(1)} dB against ${((m1 + m2) / 2).toFixed(1)} dB of music`);
    }
    check("right and wrong are heard above the fullest music", !faint.length, faint.join("; "));
    // what a small speaker can play of a blow and of the gong, in the mean of several
    const mean = (b, times, sec, low, high) => p.eval(`Promise.all(${JSON.stringify(times)}.map((t) => loudIn(${b}, t, ${sec}, ${low}, ${high}))).then((x) => x.reduce((s, v) => s + v, 0) / x.length)`), SMALL = [250, 5000];
    const [enemy, hurt, before, chime] = [await mean("fx", [2.25, 8.25], 0.2, ...SMALL), await mean("fx", [5.25, 11.25], 0.2, ...SMALL), await mean("made", [2, 5, 8, 11], 0.2, ...SMALL), await mean("fx", [2, 8], 0.2, ...SMALL)];
    const music = await mean("dipped", [2.27, 5.27, 8.27, 11.27], 0.2, ...SMALL), show = (...x) => x.map((v) => v.toFixed(1)).join(", ");
    check("a blow is heard above the fullest music, also on a small speaker", Math.min(enemy, hurt) > music + 6 && Math.min(enemy, hurt) > before + 6, `${id}: ${show(enemy, hurt)}; music ${show(music)}, made without recordings ${show(before)}`);
    check("and leaves the chime of a right answer its place", enemy < chime + 5, show(enemy, chime));
    const steel = [await mean("fx", [2.25, 8.25], 0.2, 3500, 16000), await mean("fx", [5.25, 11.25], 0.2, 3500, 16000)]; check("a blow on the player is duller than one on the enemy", steel[0] > steel[1] + 6, show(...steel));
    const rung = [await mean("gong", [2, 5, 8, 11], 0.8, ...SMALL), await mean("under", [2, 5, 8, 11], 0.8, ...SMALL)]; check("the gong is heard without its bass", rung[0] > rung[1] + 3, `${id}: ${show(...rung)}`);
    const tone = await p.eval("Promise.all([2, 5].map(async (t) => await loudIn(fx, t, 0.23, 800, 6000) - await loudIn(fx, t, 0.23, 60, 600)))");
    check("right is bright, wrong is dark", tone[0] > 10 && tone[1] < -6, tone.map((x) => x.toFixed(1)).join(" and "));
  });
};
