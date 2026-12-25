/* ============================================================
   Kanji Duel — the last N1 enemies: Amaterasu, Ashura
   draw and weapon are called with the Fighter as `this`; its brushes are in fighter.js.
   Ashura's poses carry extra numbers for his other arms.
   ============================================================ */
"use strict";

{
const lerp = (a, b, e) => a + (b - a) * e;
const ramp = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const soft = (pts) => pts.slice(1).map((p, i) => (i === pts.length - 2 ? p : [...p, ...mid(p, pts[i + 2])]));
const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
const lying = (r) => clamp(-r.tilt / 1.45, 0, 1);                    // 0 = upright, 1 = on the back
/* outline of a tube along points, w = half width at each */
const tube = (pts, ws) => {
  const A = [], B = [], n = pts.length;
  for (let j = 0; j < n; j++) {
    const a = pts[Math.max(0, j - 1)], b = pts[Math.min(n - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / d * ws[j], y = (b[0] - a[0]) / d * ws[j];
    A.push([pts[j][0] - x, pts[j][1] - y]); B.push([pts[j][0] + x, pts[j][1] + y]);
  }
  const all = (P, Q) => { const q = Q.slice().reverse(); return [P[0], ...soft(P), q[0], ...soft(q)]; };
  const U = pts[n - 1][0] < pts[0][0] ? A : B; return { all: all(A, B), under: all(pts.map((p, j) => mid(p, U[j])), U) };      // the shaded side is the lower one
};
/* the falling body is turned; these two lead back to the ground's own frame */
const world = (f, c, S, draw) => { c.save(); c.rotate(-S.r.tilt); c.translate(-f.offset(S.r), -S.r.lift); draw(); c.restore(); };
const toWorld = (f, r, p) => { const k = Math.cos(r.tilt), s = Math.sin(r.tilt); return [f.offset(r) + p[0] * k - p[1] * s, r.lift + p[0] * s + p[1] * k]; };
/* ribbon that comes to rest on the ground instead of sinking into it */
const trail = (f, c, S, i, ...brush) => {
  const pts = f.cloth[i];
  f.cloth[i] = pts.map((p) => (p.y > -9 ? { x: p.x, y: -9 + (p.y + 9) * 0.12, vx: p.vx } : p)); f.ribbon(c, S, i, ...brush); f.cloth[i] = pts;
};
/* wide sleeve over a finished arm; k = how far it hangs at the wrist. Returns the open end. */
const sleeve = (f, c, S, arm, w, k, fill) => {
  const { sh, el, h } = arm, g = [Math.sin(S.r.tilt), Math.cos(S.r.tilt)], L = Math.hypot(h[0] - el[0], h[1] - el[1]) || 1, u = [(h[0] - el[0]) / L, (h[1] - el[1]) / L];
  let o = [g[0] - Math.abs(u[1]) * 0.55 * g[1], g[1] + Math.abs(u[1]) * 0.55 * g[0]]; const ol = Math.hypot(o[0], o[1]); o = [o[0] / ol, o[1] / ol];
  const e = [h[0] - u[0] * 7, h[1] - u[1] * 7], a = [e[0] - o[0] * w * 0.55, e[1] - o[1] * w * 0.55], b = [e[0] + o[0] * k - u[0] * 5, e[1] + o[1] * k - u[1] * 5];
  f.shape(c, [[sh[0] - o[0] * w - u[0] * 4, sh[1] - o[1] * w - u[1] * 4], [el[0] - o[0] * w * 1.1, el[1] - o[1] * w * 1.1, a[0], a[1]], b,
    [(b[0] + el[0] + o[0] * k) / 2 + o[0] * 5, (b[1] + el[1] + o[1] * k) / 2 + o[1] * 5, el[0] + o[0] * k * 0.8 - u[0] * 4, el[1] + o[1] * k * 0.8 - u[1] * 4],
    [el[0] + o[0] * k * 0.3 - u[0] * 9, el[1] + o[1] * k * 0.3 - u[1] * 9, sh[0] + o[0] * w * 1.25, sh[1] + o[1] * w * 1.25], [sh[0] - w, sh[1] + 2]], fill);
  return { a, b, o, u };
};
/* coloured bands at the open end of a sleeve, from the edge inwards */
const bands = (f, c, o, cols, w) => cols.forEach((col, i) => {
  const s = i * w, t = s + w, p = (q, d) => [q[0] - o.u[0] * d, q[1] - o.u[1] * d];
  f.shape(c, [p(o.a, s), p(o.b, s), p(o.b, t), p(o.a, t)], col, 2.4);
});
/* n rays cut like a woodblock: long gold ones, short vermilion ones between them */
const rays = (f, c, n, r0, r1, turn, k, w, gold, red) => {
  for (const odd of [1, 0]) for (let i = odd; i < n; i += 2) {
    const a = turn + i * Math.PI * 2 / n, R = r0 + (r1 - r0) * k * (odd ? 0.7 : 1);
    if (R - r0 > 1.5) f.at(c, 0, 0, a, () => { f.shape(c, [[r0 - 3, -w], [R, 0], [r0 - 3, w]], odd ? red : gold, 3.4); f.flat(c, [[r0 - 3, 0], [R - 1, 0], [r0 - 3, w - 0.6]], odd ? "#a81f1c" : "#e88a12"); });
  }
};

/* ===== Amaterasu: the sun behind her head, and before it the bronze mirror with eight petals ===== */
const mirror = (f, c, x, y, a, sx, sy) => f.at(c, x, y, a, () => {
  c.scale(sx, sy);
  const petals = (R) => { const p = [[R, 0]]; for (let i = 0; i < 8; i++) { const m = (i + 0.5) * Math.PI / 4, e = (i + 1) * Math.PI / 4; p.push([Math.cos(m) * R * 1.24, Math.sin(m) * R * 1.24, Math.cos(e) * R, Math.sin(e) * R]); } return p; };
  f.shape(c, petals(37), f.cel(-26, -30, 26, 30, "#e2a03c", "#97571c", 0.56), 4.2);
  f.line(c, [...petals(33.5)], "#ffdf8a", 2);
  if (f.mode === "ink") for (let i = 0; i < 8; i++) dot(f, c, Math.cos((i + 0.5) * 0.7854) * 34, Math.sin((i + 0.5) * 0.7854) * 34, 2.3, "#5e2f10");
  f.ball(c, 0, 0, 29, f.cel(-20, -22, 20, 22, "#fff6d2", "#f3cf7c", 0.6), 3);
  f.flat(c, [[-22, -14], [-14, -23], [16, 21], [9, 25]], "#ffffff"); f.flat(c, [[-8, -26], [-3, -27], [23, 12], [21, 17]], "#ffffff");      // polish
});
/* solid sunlight from the mirror's face to where the opponent stands; it bursts there and thins out */
const beam = (f, c, m, t, X) => {
  if (calm() || t < 0.2 || t > 0.5) return;
  const go = ramp(t, 0.2, 0.232), thin = 1 - ramp(t, 0.38, 0.5), L = Math.hypot(X + 2 - m[0], -74 - m[1]) * go;
  if (thin > 0.02) f.at(c, m[0], m[1], Math.atan2(-74 - m[1], X + 2 - m[0]), () => {
    const band = (w0, w1, x) => [[2, -w0 * thin], [x, -w1 * thin], [x + 5, 0, x, w1 * thin], [2, w0 * thin], [-5, 0, 2, -w0 * thin]];
    f.shape(c, band(15, 27, L), "#e5392b", 4); f.flat(c, band(11.5, 20, L), "#ffc62e"); f.flat(c, band(6.5, 11, L), "#fffbe6");
    for (const [y, a, b] of [[-15.5, 0.3, 0.72], [15.5, 0.42, 0.86]]) f.flat(c, [[L * a, y * thin * 0.92], [L * b, y * thin * 1.02], [L * a, y * thin * 1.06]], "#fffbe6");
    if (go < 1) return;
    const star = (R, q, n, turn) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = turn + i * Math.PI / n, d = i % 2 ? q : R * (i % 4 ? 0.78 : 1); p.push([L + 2 + Math.cos(a) * d * thin, Math.sin(a) * d * thin]); } return p; }, w = Math.floor(t * 30) * 0.2;
    f.shape(c, star(47, 25, 10, w), "#e5392b", 4); f.flat(c, star(38, 21, 10, w), "#ffc62e"); f.flat(c, star(25, 13, 10, w), "#fffbe6");
  });
};
defineFoe({
  id: "amaterasu", level: "n1", temper: "steady", name: "天照", sub: "AMATERASU · THE SUN GODDESS", call: "HER", size: 1.14,
  intro: "When she sulked in her cave, a party and a mirror lured the sun back out. She kept the mirror. It shows every stroke you leave out.",
  colors: { foe: "#ffb700", deep: "#9c3312", glow: "#fff3c4", slab: "#8a2a14", under: "#200c12", name: "#ffe48a" },
  palette: { robe: "#fffaf0", trim: "#ffc233", skin: "#fdebd8", helm: "#1c1426", crest: "#ffcf3d", cloth: "#e5392b" },
  crest: [
    { fill: "#ffc62e", stroke: "#1c1426", "stroke-width": "2", d: "M50 48 38-22 50-24 62-22ZM50 48 4-8 14-16 24-20ZM50 48 96-8 86-16 76-20ZM50 48-10 30-10 42-8 54ZM50 48 110 30 110 42 108 54Z" },
    { fill: "#e5392b", stroke: "#1c1426", "stroke-width": "2", d: "M50 48 22-14 30-18 38-14ZM50 48 78-14 70-18 62-14ZM50 48-6 10-2 2 6-2ZM50 48 106 10 102 2 94-2Z" },
    { fill: "#fff0bd", stroke: "#1c1426", "stroke-width": "2.5", d: "M50 2A44 44 0 1 0 50 90 44 44 0 1 0 50 2Z" },
    { fill: "#1c1426", d: "M50 14Q82 14 82 48L88 100H12L18 48Q18 14 50 14Z" },
    { fill: "#fdeee0", d: "M50 28Q72 28 73 48 72 70 50 88 28 70 27 48 28 28 50 28Z" },
    { fill: "#e3b79c", d: "M50 28Q72 28 73 48 72 70 50 88Z", opacity: ".55" },
    { fill: "#1c1426", d: "M50 24Q26 24 25 62 16 50 22 34 34 18 50 20 66 18 78 34 84 50 75 62 74 24 50 24Z" },
    { fill: "#1c1426", d: "M28 50Q38 60 48 55L47 59Q37 64 29 55ZM72 50Q62 60 52 55L53 59Q63 64 71 55ZM30 44Q38 39 46 45L45 47Q38 42 31 46ZM70 44Q62 39 54 45L55 47Q62 42 69 46Z" },
    { fill: "#e5392b", d: "M50 36 54 43 50 50 46 43ZM42 72Q46 69 50 71 54 69 58 72 54 79 50 79 46 79 42 72Z" },
    { fill: "#ffcf3d", stroke: "#1c1426", "stroke-width": "2", d: "M22 32 14 8 29 20 30-4 41 15 50-18 59 15 70-4 71 20 86 8 78 32Q50 20 22 32Z" },
    { fill: "#e5392b", stroke: "#1c1426", "stroke-width": "2", d: "M50 10A7 7 0 1 0 50 24 7 7 0 1 0 50 10Z" },
  ],
  build: { leg: [36, 36], arm: [26, 27], spine: 46, neck: 13, chains: [[1.14, -8, 11, 10, 0.1], [0.62, -12, 12, 10, 1.0], [0.5, -10, 10, 10, 0.72]], gap: 178, size: 1, hop: 18 },
  poses: {
    idle:   pose(-4, -86, 0.02, 0.0, 46, -106, 0, 14, -23, -24, -21, -48, -92),
    coil:   pose(-16, -80, -0.16, 0.08, 22, -140, 0, 20, -20, -34, -18, 12, -134),
    dash:   pose(4, -80, 0.2, -0.1, 30, -134, 0, 10, -24, -44, -20, 18, -126),
    strike: pose(12, -80, 0.34, -0.2, 62, -108, 0, 26, -20, -48, -22, 46, -90),
    follow: pose(8, -78, 0.26, -0.14, 58, -106, 0, 26, -20, -46, -20, 42, -88),
    hit:    pose(-14, -80, -0.38, -0.26, 28, -118, 0, 22, -24, -22, -16, -52, -104),
    win:    pose(-4, -90, -0.05, -0.06, 42, -126, 0, 14, -25, -26, -22, -46, -112),
    fall:   pose(3, -70, 0.02, -0.1, 24, -84, 0, 14, -4, 4, 0, 28, -106),
  },
  draw(c, S) {
    const { r, P, spine } = S, gold = P.trim, red = P.cloth, white = P.robe, pale = "#d9bfc0", now = calm() ? 0 : this.clock, lie = lying(r), held = this.holds();
    const atk = this.state === "attack" ? this.t : 0, bob = Math.sin(now * 1.5) * 2.6 * (held ? 1 : clamp(1 - this.t / 0.2, 0, 1));
    const drift = clamp(-(((this.cloth[0] || [])[3] || {}).vx || 0) * 0.02, -14, 14);
    c.save(); c.translate(0, bob);
    // the mirror leaves its place behind her, turns over her head and stops before her hands
    const home = spine(-13, S.B.spine + 9), out = atk ? easeInOut(Math.min(ramp(atk, 0.02, 0.17), 1 - ramp(atk, 0.5, 0.74))) : 0;
    const turnFace = 1 - out * 0.52, power = !held ? 1 - ramp(this.t, 0.05, 0.4) : atk ? 0.62 + 0.6 * Math.min(ramp(atk, 0.17, 0.24), 1 - ramp(atk, 0.42, 0.6)) + 0.38 * Math.max(1 - ramp(atk, 0, 0.1), ramp(atk, 0.6, 0.8)) : this.state === "hit" ? lerp(0.45, 1, ramp(this.t, 0.15, 0.5)) : this.state === "win" ? 1.22 : 1;
    const drop = held ? 0 : ramp(this.t, 0.06, 0.62), big = 1.24 - out * 0.32;
    const place = () => {
      const h = toWorld(this, r, home), f = toWorld(this, r, [r.wx + 22, r.wy + 2]);
      if (drop) { const e = drop * drop, x = 1 - (1 - drop) * (1 - drop), hop = drop === 1 ? Math.sin(ramp(this.t, 0.62, 0.84) * Math.PI) * 7 : 0; return [lerp(h[0], 52, x), lerp(h[1], -11, e) - hop, (1 - drop) * -1.2, lerp(1.24, 0.98, e), lerp(1.24, 0.27, e)]; }
      return [lerp(h[0], f[0], out), lerp(h[1], f[1], out) - Math.sin(out * Math.PI) * 54, out * 0.12 + (atk ? 0 : Math.sin(now * 0.7) * 0.06), big * turnFace, big];
    };
    const m = place();
    world(this, c, S, () => {
      const h = toWorld(this, r, home);
      if (power > 0.03) this.at(c, h[0], h[1], 0, () => {
        rays(this, c, 20, 42, 80, -Math.PI / 2 + now * 0.05, power * (1 + Math.sin(now * 2.2) * 0.05), 7.2, "#ffc62e", red);
        c.scale(Math.min(1, power * 1.6), Math.min(1, power * 1.6)); this.ball(c, 0, 0, 41, this.cel(-24, -26, 24, 26, "#f2492f", "#b4231f", 0.6), 4);      // the sun itself
      });
      if (out < 0.72 && drop < 0.4) mirror(this, c, ...m);
    });
    trail(this, c, S, 2, 9, 15, "#d98a1c", "#a8590f");
    // far arm, its sleeve held out
    const far = this.arm(c, S, -8, [r.ox, r.oy], 8, 4.6, pale, P.skin, r.ox < 0 ? -1 : 1);
    this.handOn(c, far.h, hexTint(P.skin, -0.16), 4.8);
    bands(this, c, sleeve(this, c, S, far, 9, 40 * (1 - lie * 0.72), pale), [hexTint(red, -0.3), hexTint(gold, -0.3)], 4.6);
    trail(this, c, S, 1, 11, 18, gold, "#e88a12");
    trail(this, c, S, 0, 27, 24, P.helm, "#0e0916", true);
    // skirts: she never touches the ground, the train floats behind her
    this.at(c, r.hx, r.hy, 0, () => {
      const H = -r.hy + Math.max(r.fy, r.by) + 4, f = r.fx - r.hx + 13, flatten = Math.min(1, lie * 1.7), b = lerp(r.bx - r.hx - 8, -5, flatten), T = Math.sin(r.torso) * 6, w = Math.sin(now * 1.5) * 3, tail = (34 + drift) * (1 - flatten), up = (6 + w) * (1 - flatten);
      for (const [x, dark] of [[f - 23, 1], [f - 10, 0]]) this.shape(c, [[x - 6, H - 8], [x + 5, H - 8], [x + 8, H + 2, x + 14, H + 7], [x + 2, H + 8, x - 5, H + 2]], dark ? "#c98a1e" : gold, 3.2);     // pointed shoes
      this.shape(c, [[-13 + T, -8], [b * 0.6, H * 0.4, b, H - 8], [b * 0.6, H + 5, b * 0.35, H - 1], [(b + f) / 2 - 4, H + 6, (b + f) / 2 + 3, H - 1], [f - 14, H + 6, f - 8, H - 1], [f - 2, H + 3, f + 3, H - 3], [f * 0.92, H * 0.4, 15 + T, -8]], this.cel(-16, 0, 34, 0, "#a81f1c", red, 0.46));
      for (const [u, v] of [[f - 7, 12], [f - 17, 8], [f - 27, 5]]) this.line(c, [[v + T, 0], [(u + v) / 2 + 3, H * 0.4, u, H - 4]], "#8a1518", 2);
      this.line(c, [[b * 0.3, H - 7], [(b + f) / 2, H, f + 1, H - 8]], gold, 3);
      // white robe over it, open in front
      const edge = [f - lerp(26, 12, flatten), H - 2], tip = [b - tail, H - 4 - up], q = lerp(18, 6, flatten);
      this.shape(c, [[-16 + T, -8], [lerp(b * 0.9, -15, flatten), H * 0.42, tip[0] + lerp(10, -3, flatten), tip[1] - 9], [tip[0] + 2, tip[1] - 6, tip[0] - 5, tip[1] - 12], [tip[0] - 4, tip[1] + 6, tip[0] + q, H + 2], [b * 0.4, H + 9, edge[0] - q, H + 1], [edge[0] - 8, H + 5, ...edge], [lerp(6, 11, flatten), H * 0.5, 8 + T, -8]], this.cel(-44, 0, 14, 0, pale, white, 0.5));
      const hem = (d) => [[tip[0] + 1, tip[1] - 2 - d * 0.5], [tip[0] + 8, tip[1] + 3 - d, tip[0] + q + 2, H - 2 - d], [b * 0.4, H + 5 - d, edge[0] - q, H - 3 - d], [edge[0] - 8, H + 1 - d, edge[0] - 1 - d * 0.35, H - 6 - d]];
      this.line(c, hem(0), red, 5.4); this.line(c, hem(6), gold, 2.4);
      this.line(c, [[7 + T, -4], [lerp(4, 9, flatten), H * 0.5, edge[0] - 1, edge[1] - 3]], red, 4.6); this.line(c, [[3 + T, -4], [lerp(-1, 4, flatten), H * 0.5, edge[0] - 6, edge[1] - 8]], gold, 2);
      this.line(c, [[-9 + T, 2], [b * 0.5, H * 0.5, b * 0.7, H - 16]], "#b8979c", 1.8);
      for (const [x, y] of [[b * 0.55 - 3, H * 0.6], [b * 0.1 - 3, H * 0.42], [b * 0.06 - 3, H * 0.76]]) this.at(c, x + flatten * 3, y, 0, () => { if (this.mode !== "ink") return; for (let k = 0; k < 8; k++) this.at(c, 0, 0, k * 0.785, () => this.flat(c, [[3, -1.6], [7.4, 0], [3, 1.6]], gold)); dot(this, c, 0, 0, 3.4, red); });
    });
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-14, -4], [-19, -26, -16, -42], [0, -51, 13, -42], [20, -26, 14, -4]], this.cel(-17, 0, 18, 0, pale, white, 0.42));
      this.flat(c, [[-2, -48], [10, -46], [9, -33]], P.skin);
      this.line(c, [[-5, -47], [2, -36, 11, -30]], red, 5); this.line(c, [[13, -44], [11, -32, -3, -17]], red, 5); this.line(c, [[9.6, -44], [8, -33, -6, -21]], gold, 1.8);
      this.shape(c, [[-15.5, -17], [16, -17], [16.5, -3], [-15.5, -3]], this.cel(-15, 0, 16, 0, "#a81f1c", red, 0.4), 3.4);
      this.line(c, [[-14, -13], [15, -13]], gold, 2.2); this.line(c, [[-14, -7], [15, -7]], gold, 2.2);
      this.shape(c, [[4, -7], [11, -7], [15, 20], [9.4, 16], [4, 22]], gold, 2.8); this.shape(c, [[8, -7], [13, -8], [21, 11], [15.6, 10], [13, 14]], red, 2.8);
      this.ball(c, 9, -10, 5.4, this.cel(0, -14, 0, -4, "#ffe79a", gold, 0.5), 2.8);
      // necklace of curved jewels
      this.line(c, [[-9, -45], [3, -22, 14, -43]], "#fff6d2", 2);
      for (const [x, y, a] of [[-6.4, -38.6, 0.5], [-1, -34, 0.25], [5, -32.6, 0], [10.6, -36.6, -0.4]]) this.at(c, x, y, a, () => this.shape(c, [[-2.6, -2], [0, -5, 3, -2], [4, 3, -2, 6.4], [1, 2, -2.6, -2]], "#25b38a", 2));
    });
    this.at(c, S.head[0] + 2, S.head[1], r.torso * 0.35 + r.head, () => {
      const hair = P.helm, black = "#0e0916", gleam = "#5b4a86", skin = P.skin;
      c.scale(1.08, 1.08);
      this.shape(c, [[-7, 20], [-22, 16, -20, -5], [-17, -23, 3, -22], [18, -20, 16, -3], [14, 8, 6, 18]], this.cel(-20, 0, 14, 0, black, hair, 0.4));
      this.shape(c, [[-7, -9], [3, -16, 13, -10], [16.5, -3], [15, 5], [12, 13, 7, 15.6], [-1, 14, -6, 6]], this.cel(-7, 0, 16, 0, "#e0b59c", skin, 0.32), 3.2);
      const stern = atk > 0.03 && atk < 0.6, hurt = this.state === "hit" && this.t < 0.34;
      if (stern) { this.line(c, [[-3, -9], [6.4, -4.4]], hair, 2.4); this.line(c, [[16, -8.6], [10.8, -4.6]], hair, 2.4); } else { this.line(c, [[-3.4, -6.6], [0.6, -10.4, 5.4, -9.4]], hair, 1.8); this.line(c, [[11.4, -9.4], [14, -10, 16, -6.6]], hair, 1.8); }
      if (hurt) { this.line(c, [[-4, -4], [6, -0.6], [-2.6, 2]], INK, 2.3); this.line(c, [[16.6, -4], [10.4, -0.6], [15.6, 1.6]], INK, 2.3); } else if (!held && this.t > 0.35) { this.line(c, [[-3, -1], [2, 3, 6, 0.6]], INK, 2.2); this.line(c, [[10.6, 0.6], [13, 2.6, 15.6, -1]], INK, 2.2); } else {
        this.flat(c, [[-3.6, -2.6], [2, -5.4, 7, 0.4], [2, 3.6, -3.6, -2.6]], "#fffdf6"); this.flat(c, [[16.2, -2.6], [13, -5, 10.4, 0.4], [14, 3, 16.2, -2.6]], "#fffdf6");
        this.flat(c, [[0.6, -3.4], [4.8, -2.4], [4.6, 1.6], [1.4, 1.4]], "#c8501a"); this.flat(c, [[14.8, -3.4], [11.8, -2.4], [12, 1.4], [14.4, 1]], "#c8501a"); dot(this, c, 3, -0.8, 1.3, INK); dot(this, c, 13.2, -0.8, 1.2, INK);
        const shut = !calm() && this.state === "idle" && now % 3.7 < 0.13;
        if (shut) { this.flat(c, [[-4, -3], [2, -5.6, 7.4, 0.4], [2, 4, -4, -3]], skin); this.flat(c, [[16.4, -3], [13, -5.4, 10, 0.4], [14, 3.6, 16.4, -3]], skin); }
        const q = shut ? 3.4 : 0, y = stern ? 0.8 : -1.6; this.line(c, [[-5, stern ? -3 : -0.8], [1.6, (stern ? -6 : -5.6) + q * 2, 7.2, y]], INK, 2.4); this.line(c, [[17, stern ? -3 : -0.8], [13.4, (stern ? -5.6 : -5.4) + q * 2, 10, y]], INK, 2.4);      // heavy lashes
        this.line(c, [[-4.6, -3], [-1, -1.4]], red, 1.8);
      }
      this.line(c, [[9, 2.4], [10.6, 5.6], [8.4, 6]], "#c08a72", 1.5);
      if (stern) this.flat(c, [[4.6, 9.4], [8.6, 7.6, 12.8, 9], [9.6, 12.6, 4.6, 9.4]], "#c4201f"); else this.flat(c, [[4.6, 8.6], [8.6, 10, 13, 8], [10, 12.4, 8, 12], [5.6, 11.6, 4.6, 8.6]], "#d22a26");
      // hair parted over the brow, locks tied with vermilion cord
      this.shape(c, [[8, -15], [16, -14, 17.6, 0], [19, -14, 12, -20], [-4, -25, -12, -10], [-13, 6, -10, 14], [-12, 26, -8, 38], [-3, 30, -3, 18], [-6, 4, -3, -6], [2, -12, 8, -15]], this.cel(-12, 0, 12, 0, black, hair, 0.36), 3);
      this.line(c, [[-7, 2], [-9, 18, -7, 30]], gleam, 1.8); this.shape(c, [[-12, 17], [-2.6, 17], [-2.6, 22], [-11.6, 22]], red, 2.4);
      this.flat(c, [[8, -13.4], [10.6, -10], [8.6, -6.4], [6, -10]], red);
      // crown: seven golden rays and a small red sun
      for (const [a, l] of [[-0.8, 20], [0.8, 18], [-0.4, 25], [0.4, 23], [0, 33]]) this.at(c, 3 + a * 16, -14 + Math.abs(a) * 6, a, () => { this.shape(c, [[-3.8, 2], [-2.6, -l * 0.6], [0, -l], [2.6, -l * 0.6], [3.8, 2]], "#ffe27a", 3); this.flat(c, [[-2.8, 1], [-1.8, -l * 0.6], [0, -l + 2], [0, 1]], "#f0a21e"); });
      this.shape(c, [[-14.6, -9], [3, -24, 18, -10], [17.4, -5], [3, -17, -14, -3]], this.cel(-14, 0, 18, 0, "#c9861c", "#ffd24a", 0.36), 3.2);
      this.ball(c, 6, -17.4, 5.2, "#f2492f", 2.8); dot(this, c, 4.6, -19, 1.5, "#ffd9b0");
      const sw = Math.sin(now * 2.2) * 1.4 - drift * 0.2;
      for (const [x, y, n] of [[-14, -4, 4]]) { this.line(c, [[x, y], [x - 1 + sw * 0.5, y + n * 5, x - 1 + sw, y + n * 6]], gold, 1.8); for (let k = 1; k <= n; k++) dot(this, c, x - 1 + sw * k / n, y + k * 6, 2.4, k % 2 ? "#ffe08a" : "#25b38a"); }
    });
    // a little sun of her own above the open hand
    const near = this.arm(c, { ...S, B: { ...S.B, spine: S.B.spine - 5 } }, 6, [r.wx, r.wy], 8.4, 4.8, white, P.skin, 1), orb = held && !out ? (this.state === "win" ? 1.35 : 1) * (atk ? 1 - ramp(atk, 0, 0.02) : 1) : 0;
    if (orb > 0.05) this.at(c, near.h[0] + 7, near.h[1] - 19 * orb - Math.sin(now * 2) * 1.5, now * 0.5, () => { c.scale(orb, orb); rays(this, c, 12, 8, 16, 0, 1, 3.4, "#ffc62e", red); this.ball(c, 0, 0, 8.4, "#fff3c0", 3); });
    const hx = Math.round(near.h[0] / 4) * 4;       // whole steps: fills are kept
    const cuff = sleeve(this, c, S, near, 8.6, 48 * (1 - lie * 0.66), this.cel(hx - 42, 0, hx + 4, 0, pale, white, 0.36));
    bands(this, c, cuff, [red, gold], 5);
    this.shape(c, [[near.h[0] - 4, near.h[1] - 4], [near.h[0] + 5, near.h[1] - 6, near.h[0] + 11, near.h[1] - 5], [near.h[0] + 8, near.h[1] + 4, near.h[0] - 1, near.h[1] + 5]], P.skin, 3.2);
    if (out >= 0.72) world(this, c, S, () => { mirror(this, c, ...m); beam(this, c, m, atk, this.reach + S.B.gap); });
    if (drop >= 0.4) world(this, c, S, () => mirror(this, c, ...m));
    c.restore();
  },
});

/* ===== Ashura: three faces, six arms. Two hands pray without a pause while the other four do the work. ===== */
/* A = near sword (the engine's w), B = second near sword, C = far vajra, o = far bow */
const six = (p, bx2, by2, ba, cx, cy, ca, oa) => Object.assign(p, { ux: bx2, uy: by2, ua: ba, vx: cx, vy: cy, va: ca, oa });
/* straight temple sword along +x */
const ken = (f, c, x, y, a, len, light, dark, tassel) => f.at(c, x, y, a, () => {
  f.shape(c, [[9, -4], [len * 0.55, -4.6], [len * 0.8, -6.6], [len, 0], [len * 0.8, 6.6], [len * 0.55, 4.6], [9, 4]], light, 3.6);
  f.flat(c, [[9, 0], [len - 2, 0], [len * 0.8, 5.4], [len * 0.55, 3.6], [9, 3]], dark); f.line(c, [[13, -0.4], [len * 0.84, -0.4]], "#ffffff", 1.5);
  f.shape(c, [[-13, -3], [6, -3], [6, 3], [-13, 3]], tassel, 3.2);
  f.shape(c, [[5, -10], [9, -5], [14, -4.6], [14, 4.6], [9, 5], [5, 10], [3, 0]], "#ffc93d", 3); f.ball(c, -15, 0, 4.2, "#ffc93d", 2.8);
});
/* long thunderbolt sceptre: three claws in front, three behind */
const vajra = (f, c, x, y, a) => f.at(c, x, y, a, () => {
  const g = f.cel(0, -8, 0, 8, "#ffe07a", "#d98a1c", 0.52);
  f.shape(c, [[-20, -3], [30, -3], [30, 3], [-20, 3]], "#a02a1c", 3.2);
  for (const [s, k, w] of [[1, 30, 1], [-1, -20, 0.62]]) f.at(c, k, 0, 0, () => {
    c.scale(s * w, w);
    f.shape(c, [[2, -5], [12, -17, 30, -11], [38, -7, 40, 0], [30, -5, 22, -6], [12, -7, 8, 0], [12, 7, 22, 6], [30, 5, 40, 0], [38, 7, 30, 11], [12, 17, 2, 5]], g, 3.6);
    f.shape(c, [[4, -3.4], [30, -3], [49, 0], [30, 3], [4, 3.4]], g, 3.2); f.shape(c, [[-3, -7], [5, -7], [5, 7], [-3, 7]], "#ffd95e", 3);
  });
  f.shape(c, [[3, -4.6], [8, -4.6], [8, 4.6], [3, 4.6]], "#ffd95e", 2.4);
});
const bow = (f, c, x, y, a) => f.at(c, x, y, a, () => {
  const p = [[-13, -52], [-3, -45], [7, -28], [5, -10], [0, 0], [5, 10], [7, 28], [-3, 45], [-13, 52]], T = tube(p, [1.4, 2.6, 3.8, 3.8, 4.2, 3.8, 3.8, 2.6, 1.4]);
  f.line(c, [[-12, -51], [-12, 51]], INK, 3.4); f.line(c, [[-12, -51], [-12, 51]], "#fff3d6", 1.4);
  f.shape(c, T.all, "#12988f", 3.6); f.flat(c, T.under, "#0a5f63");
  for (const s of [-1, 1]) { f.line(c, [[3, s * 25], [11, s * 25]], "#ffc93d", 3.6); f.line(c, [[2, s * 14], [9.6, s * 14]], "#ffc93d", 2.6); f.ball(c, -13, s * 52, 3, "#ffc93d", 2.6); }
  f.shape(c, [[-4.6, -8], [5, -8], [5, 8], [-4.6, 8]], "#a02a1c", 3);
});
/* arc that a weapon has cut: from a0 round the shoulder to where its tip is now; q runs 0-1 while it fades */
const arc = (f, c, sh, tip, a0, q, wide, col, edge) => {
  if (calm() || q <= 0 || q >= 1) return;
  const R = Math.hypot(tip[0] - sh[0], tip[1] - sh[1]), a1 = Math.atan2(tip[1] - sh[1], tip[0] - sh[0]), s = a0 + (a1 - a0) * q * q, out = [], inn = [], half = [], n = 18;
  for (let i = 0; i <= n; i++) {
    const e = i / n, a = s + (a1 - s) * e, w = wide * Math.sin(e * 2.3), k = Math.cos(a), z = Math.sin(a);
    out.push([sh[0] + k * R, sh[1] + z * R]); inn.push([sh[0] + k * (R - w), sh[1] + z * (R - w)]); half.push([sh[0] + k * (R - w * 0.45), sh[1] + z * (R - w * 0.45)]);
  }
  f.flat(c, [...out, ...inn.reverse()], col); f.flat(c, [...out, ...half.reverse()], edge);
};
defineFoe({
  id: "ashura", level: "n1", temper: "steady", name: "阿修", sub: "ASHURA · THE SIX-ARMED", call: "HIM", size: 1.14,
  intro: "Two hands pray, four do not. One face asks you for the reading, one for the meaning, and the third already knows that you are guessing.",
  colors: { foe: "#ff4f3f", deep: "#8c1620", glow: "#ffd9c4", slab: "#7a1420", under: "#1a0a12", name: "#7ff0dc" },
  palette: { robe: "#12a79a", trim: "#ffc93d", skin: "#d8353a", helm: "#1c1024", crest: "#ffc93d", cloth: "#1fc4b2" },
  crest: [
    { fill: "#1c1024", d: "M40 14Q30-4 42-14 50-24 58-14 70-4 60 14Z" },
    { fill: "#ffc93d", stroke: "#1c1024", "stroke-width": "2", d: "M36 4H64V14H36Z" },
    { fill: "#8f1c2c", stroke: "#1c1024", "stroke-width": "2.5", d: "M38 24Q12 16 6 34L7 41-8 53 3 56 1 61 6 64 2 69 9 73 10 81Q22 90 40 84ZM62 24Q88 16 94 34L93 41 108 53 97 56 99 61 94 64 98 69 91 73 90 81Q78 90 60 84Z" },
    { fill: "#fff3d6", d: "M7 45 27 48 12 55ZM93 45 73 48 88 55Z" },
    { fill: "#1c1024", d: "M5 37 28 44 28 49 7 44ZM95 37 72 44 72 49 93 44ZM5 65 24 69 10 73ZM95 65 76 69 90 73ZM12 47H17V53H12ZM83 47H88V53H83ZM38 22Q14 10 4 32 22 26 34 40ZM62 22Q86 10 96 32 78 26 66 40Z" },
    { fill: "#e23b3f", stroke: "#1c1024", "stroke-width": "2.5", d: "M28 40Q30 18 50 18 70 18 72 40L71 68Q64 92 50 94 36 92 29 68Z" },
    { fill: "#96192b", d: "M50 20Q69 19 71 40L70 68Q63 91 50 92Z", opacity: ".6" },
    { fill: "#1c1024", d: "M27 42Q27 14 50 14 73 14 73 42 65 28 50 30 35 28 27 42Z" },
    { fill: "#ffc93d", stroke: "#1c1024", "stroke-width": "2", d: "M22 34 26 16 38 24 50 4 62 24 74 16 78 34Q50 20 22 34Z" },
    { fill: "#1fc4b2", stroke: "#1c1024", "stroke-width": "2", d: "M50 13A6 6 0 1 0 50 25 6 6 0 1 0 50 13Z" },
    { fill: "#1c1024", d: "M29 42 47 51 47 56 29 48ZM71 42 53 51 53 56 71 48Z" },
    { fill: "#fff3d6", d: "M32 52 46 57 40 62 33 59ZM68 52 54 57 60 62 67 59Z" },
    { fill: "#1c1024", d: "M39 55H43V61H39ZM57 55H61V61H57ZM38 78Q50 71 62 78L60 82Q50 77 40 82Z" },
  ],
  build: { leg: [35, 35], arm: [32, 32], spine: 49, neck: 17, chains: [[0.98, -8, 12, 10, 1.05], [0.94, -12, 10, 10, 0.75], [0.04, -10, 7, 9, 0.8]], gap: 140, size: 1.02, hop: 38, drop: [26, -6, 0.02] },
  poses: {
    idle:   six(pose(-6, -61, 0.05, 0.0, 62, -138, -1.2, 32, 0, -36, 0, -70, -92), 66, -92, -0.3, -62, -142, -1.95, 0.12),
    coil:   six(pose(-18, -51, -0.16, 0.1, 42, -146, -2.35, 30, 0, -46, 0, -78, -88), 52, -106, -1.75, -70, -136, -2.6, 0.3),
    dash:   six(pose(12, -66, 0.3, -0.2, 58, -160, -2.1, 44, -30, -42, -22, -54, -112), 74, -128, -1.6, -20, -176, -2.3, 0.1),
    strike: six(pose(10, -52, 0.34, -0.24, 82, -58, 0.44, 54, 0, -54, 0, -48, -104), 90, -86, 0.12, 60, -146, 0.3, -0.1),
    follow: six(pose(11, -50, 0.38, -0.28, 78, -50, 0.5, 54, 0, -54, 0, -46, -98), 88, -80, 0.16, 64, -138, 0.34, -0.15),
    hit:    six(pose(-14, -56, -0.36, -0.3, 42, -140, -1.7, 32, -6, -38, 0, -78, -78), 50, -104, -0.9, -76, -128, -2.7, 0.5),
    win:    six(pose(-4, -66, -0.03, -0.08, 60, -152, -1.4, 24, 0, -28, 0, -72, -106), 66, -112, -0.75, -54, -162, -1.75, 0.1),
    fall:   six(pose(2, -60, 0.02, -0.08, 34, -148, 0, 16, -4, 2, -5, -8, -52), 34, -62, 0, -12, -172, 0, 0),
  },
  draw(c, S) {
    const { r, P, B, spine } = S, skin = P.skin, dim = hexTint(skin, -0.4), gold = P.trim, teal = P.robe, now = calm() ? 0 : this.clock, held = this.holds(), lie = lying(r), atk = this.state === "attack" ? this.t : 0;
    // every arm follows a moment after the one before: the same movement, read a little earlier
    const lag = (d) => {
      const moving = this.state === "attack" ? 1 - ramp(this.t, 0.55, 0.8) : this.state === "hit" ? 1 - ramp(this.t, 0.25, 0.5) : this.state === "defeat" ? 1 - ramp(this.t, 0.4, 0.8) : 0;
      const q = moving ? this.rig(Math.max(0, this.t - d * moving)) : r; return { q, dx: r.hx - q.hx + (Math.sin(r.torso) - Math.sin(q.torso)) * 42, dy: r.hy - q.hy - (Math.cos(r.torso) - Math.cos(q.torso)) * 42 };
    };
    const live = (i) => (this.state === "idle" || this.state === "win" ? [Math.cos(now * 1.3 + i * 1.6) * 1.8, Math.sin(now * 1.6 + i * 1.6) * 2.6] : [0, 0]);
    const LB = lag(0.045), LC = lag(0.09), LO = lag(0.05), lb = live(1), lc = live(2), lo = live(3);
    const hb = [LB.q.ux + LB.dx + lb[0], LB.q.uy + LB.dy + lb[1]], hc = [LC.q.vx + LC.dx + lc[0], LC.q.vy + LC.dy + lc[1]], ho = [LO.q.ox + LO.dx + lo[0], LO.q.oy + LO.dy + lo[1]];
    const reach = (sh, to, l1, l2, bend) => { const d = Math.hypot(to[0] - sh[0], to[1] - sh[1]), k = Math.min(1, (l1 + l2 - 0.5) / (d || 1)), h = [sh[0] + (to[0] - sh[0]) * k, sh[1] + (to[1] - sh[1]) * k]; return { sh, h, el: joint(sh[0], sh[1], h[0], h[1], l1, l2, bend) }; };
    const along = (a, b, e) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e)];
    const ring = (p, to, w, metal) => this.at(c, p[0], p[1], Math.atan2(to[1] - p[1], to[0] - p[0]), () => { this.shape(c, [[-2.6, -w], [2.6, -w], [4.2, 0, 2.6, w], [-2.6, w], [-1, 0, -2.6, -w]], metal, 2.8); });
    const flesh = (m, col, metal, w = 1) => {
      const T = tube([along(m.sh, m.el, -0.2), along(m.sh, m.el, 0.08), along(m.sh, m.el, 0.5), along(m.sh, m.el, 0.9), along(m.el, m.h, 0.12), along(m.el, m.h, 0.45), m.h], [4.6, 8.2, 8.4, 6.6, 6.6, 7.2, 4.4].map((v) => v * w));
      this.shape(c, T.all, col); this.flat(c, T.under, tint(col, -0.4)); this.line(c, [...T.all, T.all[0]], INK, 1.6);
      ring(along(m.sh, m.el, 0.42), m.el, 9.2 * w, metal); ring(along(m.h, m.el, 0.26), m.el, 6.8 * w, metal);
    };
    const fist = (h, col) => { this.ball(c, h[0], h[1], 6.6, col, 3.6); for (const k of [-2.4, 0.6, 3.4]) this.line(c, [[h[0] + k, h[1] - 0.6], [h[0] + k * 0.9, h[1] + 3.6]], tint(skin, -0.56), 1.4); };
    const dimGold = hexTint(gold, -0.32), dimTeal = hexTint(teal, -0.4);
    trail(this, c, S, 1, 9, 15, dimTeal, null); trail(this, c, S, 0, 10, 17, P.cloth, hexTint(P.cloth, -0.36));
    // weapons that fell from the far hands
    const fell = held ? 0 : ramp(this.t, 0.08, 0.6), lost = (from, x, y, a, spin, draw) => world(this, c, S, () => { const p = toWorld(this, r, from), e = fell; draw(lerp(p[0], x, e), lerp(p[1], y, e * e) - Math.sin(e * Math.PI) * 26, a - (1 - e) * spin); });
    // far side: bow and sceptre
    const armO = reach(spine(-13, 35), ho, ...B.arm, -1), armC = reach(spine(-11, 42), hc, ...B.arm, hc[0] < spine(0, 40)[0] ? -1 : 1);
    if (held) bow(this, c, armO.h[0], armO.h[1], Math.PI + LO.q.oa + r.torso * 0.4); else lost(ho, -96, -13, -1.62, 3, (x, y, a) => bow(this, c, x, y, a));
    flesh(armO, dim, dimGold); fist(armO.h, dim);
    if (held) vajra(this, c, armC.h[0], armC.h[1], LC.q.va); else lost(hc, 62, -13, 0.03, 6, (x, y, a) => vajra(this, c, x, y, a));
    flesh(armC, dim, dimGold); fist(armC.h, dim);
    // legs in sandals
    const leg = (fx, fy, col, metal, side) => {
      const hip = [r.hx + side * 6, r.hy], kn = joint(hip[0], hip[1], fx, fy - 9, B.leg[0], B.leg[1], -1);
      this.shape(c, [[fx - 10, fy - 3.6], [fx + 16, fy - 3.6], [fx + 16, fy], [fx - 10, fy]], "#5a2f1c", 3.4);
      this.limb(c, kn, [fx, fy - 9], 8, 5.2, col, 1.25);
      this.shape(c, [[fx - 7, fy - 11], [fx - 8.5, fy - 3.4], [fx + 14.5, fy - 3.4], [fx + 14, fy - 8, fx + 5, fy - 12]], col, 3.4);
      this.line(c, [[fx + 2, fy - 11], [fx + 9, fy - 4]], metal, 2.6); this.line(c, [[fx + 8, fy - 9], [fx + 3, fy - 4]], metal, 2.6);
      ring(along([fx, fy - 9], kn, 0.18), kn, 7.4, metal);
      this.limb(c, hip, kn, 11, 8.6, col, 1.16); return kn;
    };
    const kb = leg(r.bx, r.by, dim, dimGold, -1), kf = leg(r.fx, r.fy, skin, gold, 1);
    // temple skirt from hip to below the knee, folds gathered in the middle
    this.at(c, r.hx, r.hy, 0, () => {
      const a = [kf[0] - r.hx, kf[1] - r.hy], b = [kb[0] - r.hx, kb[1] - r.hy], T = Math.sin(r.torso) * 5, sw = Math.sin(now * 1.8) * 2, bx = lerp(b[0] - 13, Math.max(b[0] - 9, -10), lie);
      const F = [a[0] + 9, a[1] + 11], K = [bx, b[1] + 13], M = [(F[0] + K[0]) / 2 + 2, Math.max(F[1], K[1]) + 1 + sw * 0.4];
      this.shape(c, [[-13 + T, -7], [bx * 0.9 - 4, b[1] * 0.4, ...K], [(K[0] + M[0]) / 2 - 2, K[1] + 7, M[0] - 6, M[1] - 3], [M[0], M[1] + 5, M[0] + 6, M[1] - 3], [(F[0] + M[0]) / 2 + 4, F[1] + 7, ...F], [a[0] + 11, a[1] * 0.35, 14 + T, -7]], this.cel(-26, 0, 30, 0, dimTeal, teal, 0.46));
      this.line(c, [[K[0] + 1, K[1] - 4], [(K[0] + M[0]) / 2 - 2, K[1] + 3, M[0] - 6, M[1] - 7], [M[0], M[1] + 1, M[0] + 6, M[1] - 7], [(F[0] + M[0]) / 2 + 4, F[1] + 3, F[0] - 1, F[1] - 4]], gold, 4);
      for (const [x, e] of [[-6, 0.24], [0, 0.42], [6, 0.62], [10, 0.82]]) this.line(c, [[x + T, -2], [lerp(K[0], F[0], e) * 0.8, M[1] * 0.45, lerp(K[0], F[0], e), lerp(K[1], F[1], e) - 7]], tint(teal, -0.56), 1.9);
      // front panel in red and gold, and the knot
      this.shape(c, [[-1 + T, -6], [13 + T, -6], [17 + sw * 0.3, 20], [15 + sw, 40], [7 + sw, 34], [0 + sw, 41], [1, 18]], this.cel(0, 0, 18, 0, dimGold, gold, 0.36), 3.4);
      this.line(c, [[5 + T, -2], [6, 18], [5 + sw, 33]], "#c22a2c", 2.4); this.line(c, [[10 + T, -2], [12, 18], [11.6 + sw, 34]], "#c22a2c", 2.4);
    });
    // praying arms, elbows wide
    const palms = spine(3, 24 + (held ? Math.sin(now * 2.6) * 0.5 : 0));
    this.at(c, r.hx, r.hy, r.torso, () => {
      const cut = tint(skin, -0.6);
      this.shape(c, [[-12, -3], [-14, -22, -21, -40], [-15, -53, 2, -51], [19, -53, 24, -40], [17, -22, 14, -3], [1, 1, -12, -3]], this.cel(-20, 0, 24, 0, dim, skin, 0.42));
      this.flat(c, [[20, -41], [16, -22, 12.6, -5], [9.4, -5], [13, -22, 14, -45]], tint(skin, 0.3));
      this.line(c, [[-11, -30], [4, -22, 18, -31]], cut, 2.4); this.line(c, [[4, -24], [4.6, -7]], cut, 1.9); this.line(c, [[-4, -16], [4, -14, 12, -16]], cut, 1.9);
      this.shape(c, [[-13.6, -8], [15, -8], [16, 0], [-14, 0]], this.cel(-14, 0, 16, 0, "#8a1a22", "#c22a2c", 0.42), 3.4); this.ball(c, 6, -4, 5.6, this.cel(0, -9, 0, 1, "#ffe27a", "#d98a1c", 0.55), 3); dot(this, c, 6, -4, 2.2, P.cloth);
      // sash over the shoulder, broad collar of gold and turquoise
      this.shape(c, [[-19, -46], [-10, -51], [14, -10], [10, -5], [4, -7]], this.cel(-18, 0, 14, 0, dimTeal, P.cloth, 0.45), 3.2);
      this.shape(c, [[-15, -49], [3, -30, 19, -49], [13, -53], [3, -40, -9, -53]], this.cel(-14, 0, 18, 0, dimGold, gold, 0.4), 3.2);
      for (const [x, y] of [[-7, -45], [-1, -41], [6, -41], [12, -45]]) dot(this, c, x, y, 1.8, "#12988f");
    });
    // neck and the three heads
    this.at(c, S.head[0], S.head[1], r.torso * 0.4 + r.head, () => {
      const hair = P.helm, cut = tint(skin, -0.62), shut = !held && this.t > 0.35, shout = atk > 0.12 && atk < 0.55, hurt = this.state === "hit" && this.t < 0.34, blink = this.state === "idle" && now % 4.1 < 0.12;
      this.shape(c, [[-7, 6], [8, 6], [9, 21], [-8, 21]], dim, 3.4);
      // topknot
      this.shape(c, [[-6, -24], [-14, -33, -7, -41], [-2, -47, 1, -53], [5, -47, 10, -41], [16, -33, 8, -24]], this.cel(-9, 0, 11, 0, "#0e0714", hair, 0.42), 3.6);
      this.line(c, [[2, -46], [9, -37, 5, -29]], "#5d3f78", 2); this.line(c, [[0, -45], [-6, -37, -2, -29]], "#3d2a52", 1.8);
      // a face in profile; k = where it looks
      const side = (k, col, light, mood) => { c.save(); c.scale(k, 1); c.translate(4.5, 0);
        this.shape(c, [[4, -17], [17, -19, 21, -9], [21.5, -5], [28, 2.6], [23, 4], [24.6, 7], [22.4, 9], [23, 14, 17, 17], [9, 18, 4, 14]], col, 3.4);
        if (light) this.flat(c, [[19, -9], [20, -5], [26, 2], [21.6, 3], [22.6, 7], [20.6, 9], [21, 13, 17, 15.4], [19, 8, 16, -8]], light);
        this.shape(c, [[2, -20], [16, -23, 21.4, -10], [14, -13, 11, -3], [9, 6, 3, 8]], hair, 3);
        this.line(c, [[14, -9.4], [21, mood ? -4.4 : -7.4]], INK, 2.8);
        if (shut || (!mood && !shout)) this.line(c, [[14, -2], [17, 0.6, 20, -1.4]], INK, 2); else { this.flat(c, [[13, -4.6], [20.6, -1.4], [15.4, 1.4]], "#fff3d6"); dot(this, c, 18, -1.6, 1.5, INK); }
        if (mood && !shut) { this.flat(c, [[13, 5.6], [24, 6.4], [21, 12.6], [14, 10.6]], "#3a0a14"); this.flat(c, [[17, 6], [23, 6.6], [22, 9]], "#fff3d6"); } else this.line(c, [[16.6, 9.4], [20, 10.4, 23, 7.8]], cut, 2);
        c.restore(); };
      side(-1, dim, null, false); side(1, hexTint(skin, -0.14), skin, true);
      this.shape(c, [[-13, 6], [-9, 6], [-8, 16], [-13, 17]], gold, 2.6);        // long earrings
      this.shape(c, [[14, 6], [18, 6], [18, 17], [13.6, 16]], gold, 2.6);
      // the front face, brows knit
      this.shape(c, [[-12, -10], [2, -20, 15, -10], [17, -3], [15.6, 7], [12, 17, 3.6, 18], [-6, 16, -10.6, 6]], this.cel(-12, 0, 17, 0, dim, skin, 0.36), 3.6);
      this.flat(c, [[13, -9], [15.6, -3], [14.4, 6], [11, 12], [13, 2]], tint(skin, 0.3));
      if (hurt || shut) { this.line(c, [[-6, -1], [-1.6, 2.4, 2, 0.4]], INK, 2.3); this.line(c, [[7, 0.4], [10, 2.4, 13.6, -1]], INK, 2.3); this.line(c, [[-6.4, -8], [2, -4.6]], INK, 2.8); this.line(c, [[14.4, -8], [7, -4.6]], INK, 2.8); } else {
        this.flat(c, [[-6.6, -3.4], [2.4, 0], [-2, 3], [-5.6, 1.4]], "#fff3d6"); this.flat(c, [[14.6, -3.4], [6.6, 0], [10, 3], [13.8, 1.4]], "#fff3d6");
        if (blink) { this.flat(c, [[-7, -3.6], [2.6, 0], [-2, 3.4], [-6, 1.6]], skin); this.flat(c, [[15, -3.6], [6.4, 0], [10, 3.4], [14, 1.6]], skin); this.line(c, [[-6, 1], [1.6, 1]], INK, 2); this.line(c, [[7, 1], [14, 1]], INK, 2); } else { dot(this, c, -1.6, 0.2, 1.8, INK); dot(this, c, 10.4, 0.2, 1.8, INK); }
        this.flat(c, [[-9, -10], [2.8, -3.4], [2.2, 0.4], [-8, -4.6]], INK); this.flat(c, [[16.6, -10], [6, -3.4], [6.6, 0.4], [15.8, -4.6]], INK);
      }
      this.line(c, [[3.4, -7], [4.4, -4]], cut, 1.6); this.line(c, [[5.4, 1], [8.4, 6], [3.4, 6.6]], cut, 1.9);
      if (shout) { this.shape(c, [[-2, 9.4], [5, 7.4, 12, 9.4], [11, 15.6, 5, 15.8], [-1, 15.4, -2, 9.4]], "#3a0a14", 2.2); this.flat(c, [[-0.4, 9.4], [5, 8.2, 10.6, 9.4], [10, 11.4], [0, 11.4]], "#fff3d6"); } else this.line(c, [[-0.6, 12], [5, 9.4, 10.6, 12]], INK, 2.4);
      // hairline and golden band with a turquoise stone
      this.shape(c, [[-16, -6], [-15, -23, 3, -23], [18, -23, 19, -6], [14, -13, 3, -13], [-8, -13, -16, -6]], this.cel(-14, 0, 16, 0, "#0e0714", hair, 0.4), 3.2);
      this.shape(c, [[-15, -12], [-16, -23], [-8, -20], [-3, -28], [3, -24], [10, -28], [13, -20], [20, -22], [17.6, -12], [3, -19, -15, -12]], this.cel(0, -28, 0, -12, "#ffe27a", gold, 0.5), 3.2);
      this.ball(c, 3.4, -19, 3.8, P.cloth, 2.6);
      this.shape(c, [[-9, -28], [11, -28], [10, -23], [-8, -23]], gold, 3);
    });
    // near side: two swords
    const armB = reach(spine(16, 38), hb, ...B.arm, 1), armA = reach(spine(15, 41), [r.wx, r.wy], ...B.arm, 1);
    const cutAt = (m, a, len) => [m.h[0] + Math.cos(a) * len, m.h[1] + Math.sin(a) * len], t0 = 0.2;
    arc(this, c, armC.sh, cutAt(armC, LC.q.va, 78), -2.5, ramp(atk, t0 + 0.1, 0.5), 24, "#e88a12", "#ffe27a");
    arc(this, c, armB.sh, cutAt(armB, LB.q.ua, 76), -2.4, ramp(atk, t0 + 0.05, 0.45), 24, "#0f8f88", "#8ff5e4");
    if (held) ken(this, c, armB.h[0], armB.h[1], LB.q.ua, 76, "#d8fff6", "#5fbfb8", "#a02a1c"); else lost(hb, -22, -6, 3.12, 5, (x, y, a) => ken(this, c, x, y, a, 76, "#d8fff6", "#5fbfb8", "#a02a1c"));
    flesh(armB, skin, gold); fist(armB.h, skin);
    arc(this, c, armA.sh, cutAt(armA, r.wa, 84), -2.3, ramp(atk, t0, 0.4), 28, "#c22a2c", "#fff3d6");
    if (held) this.weapon(c, armA.h[0], armA.h[1], r.wa);
    flesh(armA, skin, gold); fist(armA.h, skin);
    // the hands that never stop praying
    this.at(c, palms[0], palms[1], r.torso, () => {
      const fold = (s, col, metal) => {      // upper arm down to the elbow, forearm back up to the palm
        const T = tube([[s * 12, -15], [s * 17, -7], [s * 24, 5], [s * 25, 8.4], [s * 21.5, 9.4], [s * 12, 7], [s * 4, 3]], [4, 5.6, 4.8, 4.4, 4.6, 4.8, 3.4]);
        this.shape(c, T.all, col); this.flat(c, tube([[s * 24, 11], [s * 12, 9.6], [s * 4, 5]], [1.6, 2.2, 1.4]).all, tint(col, -0.4)); this.line(c, [...T.all, T.all[0]], INK, 1.6);
        ring([s * 9.6, 6], [0, 1.6], 5.6, metal);
      };
      fold(-1, dim, dimGold); fold(1, skin, gold); const lit = hexTint(skin, 0.16);
      this.shape(c, [[-5, 7], [-8, 0, -6.4, -8], [-4.6, -19, -1.6, -24], [0.4, -25], [0.6, 7]], hexTint(skin, -0.2), 3); this.shape(c, [[0.6, 7], [0.4, -25], [3, -24], [6, -18, 7.4, -8], [9, 0, 6, 7]], lit, 3);
      this.line(c, [[7, -8], [3, -8.6, 2.6, -2]], tint(skin, -0.6), 1.8); this.line(c, [[4.6, -20], [5, -14]], tint(skin, -0.5), 1.3);      // thumb and fingers
    });
  },
  weapon(c, x, y, a) { ken(this, c, x, y, a, 84, "#f4f8ff", "#9fb0cc", "#12988f"); },
});
}
