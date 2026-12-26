"use strict";
module.exports = ({ test, makePage, mark, read, root, fs, path }) => {
/* --- the enemies --- */
test("every level has enemies enough, each complete", (ok, is) => {
  const p = makePage(), hex = /^#[0-9a-f]{6}$/i, poses = ["idle", "coil", "dash", "strike", "follow", "hit", "win", "fall"];
  for (const l of p.LEVELS) ok(p.FOES.filter((f) => f.level === l.id).length >= 24, `${l.id}: fewer than 24 enemies`);
  for (const what of ["id", "name", "sub", "intro"]) is(new Set(p.FOES.map((f) => f[what])).size, p.FOES.length, "different " + what);
  for (const f of p.FOES) {
    ok(p.TEMPER[f.temper] && ["HIM", "HER", "IT"].includes(f.call) && f.size >= 0.8 && f.size <= 1.25, `${f.id}: temper, call or size`);
    ok(f.name.length <= 2 && f.sub.length <= 30 && / · /.test(f.sub) && f.intro.length <= 175, `${f.id}: a text is too long`);
    ok(["foe", "deep", "glow", "slab", "under", "name"].every((k) => hex.test(f.colors[k])) && f.crest.length >= 5, `${f.id}: colours or crest`);
    ok(f.crest.every((c) => /^M[MLHVCSQTAZ\d\s,.e-]+$/i.test(c.d)), `${f.id}: a crest path with a slip`);
    ok(poses.every((k) => p.POSES[f.id][k] && Object.values(p.POSES[f.id][k]).every(Number.isFinite)), `${f.id}: a pose is missing or broken`);
  }
});
test("a run meets one random enemy per level, N5 to N1, and other ones next time", (ok, is) => {
  const met = new Set(), storage = {}; let before = [];
  for (let seed = 1; seed <= 40; seed++) {        // forty visits, one after the other
    const p = makePage({ seed: seed * 7919, storage }), ids = p.G.lineup.map((f) => f.id);
    is(p.G.lineup.map((f) => f.level).join(), "n5,n4,n3,n2,n1", "levels in order");
    ok(!ids.some((x) => before.includes(x)), `${ids} follows ${before}`); before = ids; ids.forEach((x) => met.add(x)); p.begin();
  }
  const long = makePage({ seed: 11 }); for (let i = 0; i < 300; i++) { long.startGame(); long.G.lineup.forEach((f) => met.add(f.id)); }      // and one long evening
  is(met.size, long.FOES.length, "enemies met in 340 runs");
  const p = makePage({ seed: 5 }), first = p.G.lineup; p.begin(); is(p.G.lineup, first, "the enemy on the title screen is the first one");
  while (p.G.scene === "duel") { p.wrong(); p.goOn(); } p.face(); ok(first.every((f, i) => f.id !== p.G.lineup[i].id), "the next run draws again");
});
test("every enemy stands, strikes, is hit, wins and falls without breaking the drawing", (ok) => {
  const p = makePage({ record: true }); p.begin();
  for (const foe of p.FOES) {
    const f = new p.Fighter("R"), n = p.calls.length = 0; f.foe = foe; f.palette = foe.palette;
    for (const [state, t] of [["idle", 1], ["attack", 0.9], ["hit", 0.6], ["win", 1], ["defeat", 1.2]]) { f.trigger(state); for (let k = 0; k < t * 20; k++) { f.update(0.05); f.draw(p.D.app.getContext("2d"), 800, 600); } }
    f.trigger("idle"); const m = p.calls.length; f.draw(p.D.app.getContext("2d"), 800, 600);
    ok(p.calls.slice(m).filter((c) => c[0] === "fill").length >= 15, `${foe.id}: hardly anything is drawn`);
    const bad = p.calls.slice(n).find((c) => c.slice(1).some((x) => typeof x === "number" && !Number.isFinite(x)));
    ok(!bad, `${foe.id}: ${bad}`);
    const depth = p.calls.slice(n).reduce((d, c) => d + (c[0] === "save") - (c[0] === "restore"), 0); ok(depth === 0, `${foe.id}: save without restore`);
  }
});

/* what shrinks or fades while falling depends on breath and wind, so one fall is not enough */
test("no enemy breaks the drawing while it falls, however the wind blows", (ok) => {
  const p = makePage(), c = p.D.app.getContext("2d");
  for (const foe of p.FOES) for (let i = 0; i < 12; i++) {
    const f = new p.Fighter("R"); f.foe = foe; f.palette = foe.palette; f.trigger("defeat"); f.clock = i * 0.53; f.update(0.3 + i * 0.003);
    for (let k = 0; k < 16; k++) { f.update(0.025); f.draw(c, 800, 600); }
  }
  ok(true, "");
});

/* --- drawing --- */
test("beaten fighters fall backwards", (ok) => {
  const p = makePage();
  for (const side of ["L", "R"]) {
    const f = new p.Fighter(side); f.trigger("defeat"); f.t = f.dur;
    ok(f.rig().tilt < -1, `${side}: leans ${f.rig().tilt}; draw() mirrors it for the enemy`);
  }
});
test("fighters grow with the screen", (ok) => {
  const p = makePage(); p.wait(40); ok(p.player.scale > 1.3 && p.enemy.scale > 1.3, `scale ${p.player.scale} at 1180x820`);
});

test("the scarf trails behind and never curls round to the front", (ok) => {
  const p = makePage(); p.begin(); let front = -99, frames = 0;
  const look = () => p.player.cloth.forEach((pts) => pts.forEach((q, i) => { if (i) front = Math.max(front, q.x - pts[0].x); }));
  for (const good of [true, false]) { p.click(p.button(good)); for (let i = 0; i < 90; i++) { p.wait(20); look(); frames++; } if (!good) p.goOn(); }
  p.player.trigger("win"); for (let i = 0; i < 60; i++) { p.wait(20); look(); frames++; }
  ok(front < 22, `reaches ${front.toFixed(1)} units past the neck in ${frames} frames`);
});
test("each enemy has a place of its own, and its light follows the hits", (ok, is) => {
  const p = makePage(); p.begin(); const places = [], first = p.World.layers;
  for (let i = 0; i < 5; i++) {
    places.push(p.World.layers.p); const before = p.World.light; p.right(); p.wait(3000 - p.PACE.right);
    ok(before < 0.05 && p.World.light > 0.1, `enemy ${i + 1}: light ${before} -> ${p.World.light}`);
    if (p.G.scene === "lesson") p.goOn(); if (i < 4) p.beatEnemy();
  }
  is(new Set(places).size, 5, "different places"); is(first.sky.c.width, 0, "memory of the first place is given back");
});
test("the bars show one segment per hit, the flame counts the streak", (ok, is) => {
  const p = makePage(); p.begin();
  is(p.D.enemyCuts.children.length, p.G.lineup[0].hits, "segments"); ok(!p.D.streak.classList.contains("on"), "no flame at the start");
  p.right(); p.right(); ok(p.D.streak.classList.contains("on"), "flame from two on"); is(p.D.streakNum.textContent, "2", "number");
  p.click(p.button(false)); p.wait(p.PACE.impact + 40); ok(!p.D.streak.classList.contains("on"), "gone after a miss");
  is(p.D.flash.style.left, "27%", "the word stands above the one who was hit");
});
};
