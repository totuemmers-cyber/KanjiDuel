/* ============================================================
   Kanji Duel — more N1 enemies: Izanami, queen of the land of the dead, and Fudō Myōō, whom nothing moves
   draw and weapon are called with the Fighter as `this`; its brushes are in fighter.js.
   Izanami's poses carry the angle of her torch (ta).
   ============================================================ */
"use strict";

{
const more = (p, extra) => Object.assign(p, extra);
const lerp = (a, b, e) => a + (b - a) * e;
const ramp = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const mid = (a, b, e = 0.5) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e)];
const soft = (pts) => pts.slice(1).map((p, i) => (i === pts.length - 2 ? p : [...p, ...mid(p, pts[i + 2])]));
const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
const wave = (f, speed, shift = 0) => (calm() ? 0 : Math.sin(f.clock * speed + shift));
const lying = (r) => clamp(-r.tilt / 1.45, 0, 1);
/* the falling body is turned; these two lead back to the ground's own frame */
const world = (f, c, S, draw) => { c.save(); c.rotate(-S.r.tilt); c.translate(-f.offset(S.r), -S.r.lift); draw(); c.restore(); };
const toWorld = (f, r, p) => { const k = Math.cos(r.tilt), s = Math.sin(r.tilt); return [f.offset(r) + p[0] * k - p[1] * s, r.lift + p[0] * s + p[1] * k]; };
/* tube along points [x, y, half width]; band(k0, k1) = a strip of it lengthways, hard = with corners */
const tube = (pts, hard) => {
  const A = [], B = [], n = pts.length;
  for (let j = 0; j < n; j++) {
    const a = pts[Math.max(0, j - 1)], b = pts[Math.min(n - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / d * pts[j][2], y = (b[0] - a[0]) / d * pts[j][2];
    A.push([pts[j][0] - x, pts[j][1] - y]); B.push([pts[j][0] + x, pts[j][1] + y]);
  }
  const join = (P, Q) => { const q = Q.slice().reverse(); return hard ? [...P, ...q] : [P[0], ...soft(P), q[0], ...soft(q)]; };
  return { A, B, all: join(A, B), band: (k0, k1) => join(A.map((p, j) => mid(p, B[j], k0)), A.map((p, j) => mid(p, B[j], k1))) };
};
/* wide sleeve over a finished arm; k = how far it hangs at the wrist. Returns the open end. */
const sleeve = (f, c, S, arm, w, k, fill) => {
  const { sh, el, h } = arm, g = [Math.sin(S.r.tilt), Math.cos(S.r.tilt)], L = Math.hypot(h[0] - el[0], h[1] - el[1]) || 1, u = [(h[0] - el[0]) / L, (h[1] - el[1]) / L];
  let o = [g[0] - Math.abs(u[1]) * 0.55 * g[1], g[1] + Math.abs(u[1]) * 0.55 * g[0]]; const ol = Math.hypot(o[0], o[1]); o = [o[0] / ol, o[1] / ol];
  const e = [h[0] - u[0] * 7, h[1] - u[1] * 7], a = [e[0] - o[0] * w * 0.55, e[1] - o[1] * w * 0.55], b = [e[0] + o[0] * k - u[0] * 5, e[1] + o[1] * k - u[1] * 5];
  const q = [el[0] + o[0] * k * 0.86 - u[0] * 4, el[1] + o[1] * k * 0.86 - u[1] * 4], z = (m, d) => { const p = mid(b, q, m); return [p[0] + o[0] * d, p[1] + o[1] * d]; };
  f.shape(c, [[sh[0] - o[0] * w - u[0] * 4, sh[1] - o[1] * w - u[1] * 4], [el[0] - o[0] * w * 1.1, el[1] - o[1] * w * 1.1, a[0], a[1]], b, z(0.2, -5), z(0.36, 5), z(0.55, -6), z(0.72, 3), q,
    [el[0] + o[0] * k * 0.3 - u[0] * 9, el[1] + o[1] * k * 0.3 - u[1] * 9, sh[0] + o[0] * w * 1.25, sh[1] + o[1] * w * 1.25], [sh[0] - w, sh[1] + 2]], fill);
  return { a, b, o, u, z, q };
};

/* ===== Izanami: half a face, eight thunders, hair that drifts as if under water ===== */
const YOMI = "#c6f04a", PALE = "#f4ffcf", BONE = "#f0e8dc", ASH = "#b9a3bd", MAUVE = "#7d5c96", DUSK = "#4a3160", SOIL = "#2a1a3a";
/* one of the eight thunders: a snake that is a bolt of lightning. From x, y along a; k flips its zigzag */
const thunder = (f, c, x, y, a, len, k, w = 3.4, n = 4) => f.at(c, x, y, a, () => {
  const p = []; for (let i = 0; i < n; i++) p.push([len * i / n, i ? (i % 2 ? 1 : -1) * k * 5.6 : 0, w * (0.35 + 0.65 * i / (n - 1))]);
  const s = (n % 2 ? 1 : -1) * k; p.push([len, s * 1.5, w * 0.9]);
  f.shape(c, tube(p, true).all, YOMI, 3); f.line(c, p.map((q) => [q[0], q[1]]), PALE, 1.5);
  f.at(c, len, s * 1.5, -s * 0.15, () => {
    f.line(c, [[9, 0], [14, 0], [17, -2.4]], "#ff5a8a", 1.5); f.line(c, [[14, 0], [17, 2.2]], "#ff5a8a", 1.5);
    f.shape(c, [[-3, -2.6], [2, -5.4], [7, -3.4], [11, 0], [7, 3.4], [2, 5.4], [-3, 2.6]], YOMI, 2.8); f.flat(c, [[-2, -1.6], [2, -4], [6, -2.4], [8, -0.6], [0, 0]], PALE);
    dot(f, c, 4, -2, 1.3, INK); dot(f, c, 4, 2.2, 1.3, INK);
  });
});
/* its body wound round an arm between p and q */
const coil = (f, c, p, q, w, at) => { if (f.mode === "rim") return; const a = Math.atan2(q[1] - p[1], q[0] - p[0]); for (const k of at) { const m = mid(p, q, k); f.at(c, m[0], m[1], a, () => { f.shape(c, [[-4, -w - 1], [0.6, -w - 1.6], [5, w + 1], [0.4, w + 1.6]], YOMI, 2.6); f.line(c, [[-1.4, -w], [2.6, w]], PALE, 1.3); }); } };
/* tongue of smoke that ends in a curl */
const curl = (f, c, x, y, a, len, w, side, fill, lit) => f.at(c, x, y, a, () => {
  c.scale(1, side);
  f.shape(c, [[0, -w * 0.7], [len * 0.5, -w * 1.7, len, -w], [len + w * 1.6, -w * 0.8, len + w * 1.4, w * 0.5], [len + w, w * 1.7, len - w * 0.3, w * 1.2], [len - w * 0.8, w * 0.6, len, w * 0.3], [len + w * 0.6, w * 0.3, len + w * 0.4, -w * 0.05], [len * 0.55, -w * 0.4, 0, w * 0.7]], fill, 3.2);
  f.line(c, [[len * 0.15, -w * 0.4], [len * 0.55, -w * 1.15, len * 0.95, -w * 0.62]], lit, 1.8);
});
const flame = (f, c, k, t) => {      // sulphur-green, always upright; k = size
  const a = t ? Math.sin(t * 9) * 2.4 : 0, b = t ? Math.sin(t * 12 + 1) * 2 : 0; c.scale(k, k);
  if (f.mode === "ink") { c.globalAlpha = f.alpha * 0.16; dot(f, c, 0, -12, 23, YOMI); c.globalAlpha = f.alpha; }
  f.shape(c, [[-8, 3], [-13, -7, -7 + b, -16], [-6, -11, -3, -11], [-6, -22, 3 + a, -33], [2, -22, 7, -17], [9, -20, 9 + b, -24], [14, -10, 8, 3], [0, 8, -8, 3]], "#7fbf2a", 3.4);
  f.flat(c, [[-5, 2], [-8, -6, -3, -11], [-2, -17, 2 + a * 0.7, -24], [2, -15, 6, -10], [8, -4, 5, 2], [0, 5, -5, 2]], YOMI); f.flat(c, [[-3, 2], [-4, -5, 0, -9], [4, -5, 3, 2], [0, 4, -3, 2]], PALE);
};
/* bare branches with three wilted flowers; the brow is at 0, 0 */
const TWIGS = [[-13, 0, -1.12, 27], [16, 0, 1.02, 24], [-8, -3, -0.6, 32], [11, -3, 0.55, 30], [2, -4, -0.06, 34]];
const wilted = (f, c, x, y, a, k) => f.at(c, x, y, a, () => {
  c.scale(k, k);
  for (const [b, l] of [[-1.25, 9], [1.25, 9], [-0.6, 12], [0.6, 12], [0, 13]]) f.at(c, 0, 0, b, () => f.shape(c, [[-1.6, 0], [-5.4, l * 0.6, -1.4, l], [1.6, l - 2.4], [5, l * 0.5, 1.6, 0]], Math.abs(b) > 1 ? "#6a4884" : "#a47abd", 2.6));
  f.shape(c, [[-3.6, 1.6], [-3.6, -4, 0, -4.4], [3.6, -4, 3.6, 1.6], [0, 3.6, -3.6, 1.6]], "#8a7a4a", 2.6);
});
const branches = (f, c, sway) => {
  for (const [x, y, a, l] of TWIGS) f.at(c, x, y, a + sway * a, () => {
    if (a < 0) c.scale(-1, 1);
    f.shape(c, [[-2.4, 2], [-1.6, -l * 0.42], [-9, -l * 0.7], [-8, -l * 0.76], [-0.8, -l * 0.6], [2, -l * 1.04], [3, -l * 0.7], [11, -l * 0.86], [11.4, -l * 0.8], [3, -l * 0.54], [2.6, 2]], "#d6c5ca", 2.8);
    f.flat(c, [[0.8, 1], [0.8, -l * 0.5], [2, -l * 0.9], [2.4, -l * 0.62], [9, -l * 0.8], [2.4, -l * 0.5], [2.2, 1]], "#8b7088");
  });
  f.shape(c, [[-17, 1], [-8, -7, 3, -7], [14, -7, 20, 1], [18, 4], [4, -3, -16, 4.6]], f.cel(-16, 0, 19, 0, "#8b7088", "#d8c6cc", 0.42), 3);
  f.line(c, [[-13, 0.4], [-5, -5, 4, -4.4]], "#5e4664", 1.6); f.line(c, [[4, -5.6], [12, -5, 17, 1]], "#5e4664", 1.6);
  if (f.mode === "rim") return;
  wilted(f, c, -12, -5, 0.5 + sway, 0.95); wilted(f, c, 17, -3, -0.4 + sway, 0.66); wilted(f, c, 5, -22, -0.2 - sway, 0.6);
};
/* the claw her hair becomes: from the head x0, y0 over her arm to the opponent at X; e = how far out, q = how far closed */
const claw = (f, c, x0, y0, X, e, q, flip) => {
  const top = y0 - 30, W = [X - 54, -122], on = (u) => { const v = 1 - u; return [v * v * x0 + 2 * v * u * lerp(x0, W[0], 0.5) + u * u * W[0], v * v * y0 + 2 * v * u * top + u * u * W[1]]; };
  const arm = []; for (let j = 0; j <= 7; j++) { const u = e * j / 7; arm.push([...on(u), lerp(13, 9.5, j / 7) + Math.sin(j * 1.9 + f.t * 26) * 1.4]); }
  const a = on(e), b = on(e - 0.06), k = 0.45 + 0.55 * e, fade = (pts, d) => pts.map(([x, y, w]) => [x, y, w + d]);
  const both = (pts) => { f.shape(c, tube(fade(pts, 2.6)).all, YOMI, 3.6); const T = tube(pts); f.flat(c, T.all, "#1b1028"); f.flat(c, T.band(0.14, 0.3), "#54407a"); };
  for (const [s, d] of [[-1, 0.8], [1, 1]]) { const p = arm.slice(0, 7).map(([x, y], j) => [x, y + s * (6 + j * 1.9) * Math.sin(j * 0.55), j === 6 ? 0.4 : 5 * d]); both(p); }      // loose strands along it
  both(arm);
  f.at(c, a[0], a[1], Math.atan2(a[1] - b[1], a[0] - b[0]) * 0.6, () => {
    c.scale(k, k);
    const finger = (x, y, d, l, bend) => { const p = [[x, y, 6.6]]; let g = d; for (const [m, w, t] of [[0.48, 6.4, bend], [0.36, 5, bend * 0.8], [0.46, 0.3, 0]]) { const z = p[p.length - 1]; p.push([z[0] + Math.cos(g) * l * m, z[1] + Math.sin(g) * l * m, w]); g += t; } const T = tube(p, true); f.shape(c, tube(fade(p, 2.4), true).all, YOMI, 3.4); f.flat(c, T.all, "#1b1028"); f.flat(c, T.band(0.16, 0.36), "#54407a"); };
    finger(-2, 12, lerp(1.0, 1.35, q), 44, lerp(-0.1, -0.5, q));
    finger(12, 8, lerp(0.55, 0.72, q), 52, lerp(0.1, 0.42, q)); finger(15, -1, lerp(0.05, 0.2, q), 58, lerp(0.3, 0.72, q)); finger(10, -10, lerp(-0.5, -0.4, q), 58, lerp(0.42, 0.95, q));
    f.shape(c, [[-12, -13], [4, -19, 16, -10], [22, 2, 14, 13], [2, 20, -12, 13]], YOMI, 0.1); f.flat(c, [[-16, -10], [3, -16, 14, -8], [19, 2, 12, 11], [2, 17, -16, 10]], "#1b1028"); f.line(c, [[-10, -7], [4, -12, 12, -5]], "#54407a", 3);
  });
  for (const [u, g, l, i] of [[0.45, -0.75, 26, 1], [0.72, -0.5, 26, 2], [0.86, 1.2, 28, 0]]) if (e > u) { const p = on(u * e); thunder(f, c, p[0], p[1], g, l, flip(i), 3); }
};
/* the stone that closes the road to Yomi, hung with a straw rope */
const boulder = (f, c) => {
  f.shape(c, [[-27, 0], [-34, -14, -28, -30], [-22, -47, -4, -50], [17, -53, 27, -36], [36, -20, 29, 0]], f.cel(-30, -20, 32, -34, "#5d5468", "#a197a8", 0.42));
  f.flat(c, [[-6, -46], [12, -49, 22, -36], [8, -41, -6, -46]], "#cfc6d2"); f.line(c, [[-16, -8], [-10, -14], [-14, -19]], "#3c3448", 2); f.line(c, [[14, -7], [20, -12]], "#3c3448", 2);
  f.shape(c, [[-31, -28], [0, -18, 32, -30], [32, -23], [0, -10, -32, -21]], "#d8c088", 3); for (const x of [-22, -12, -2, 8, 18]) f.line(c, [[x, -25 + (x > 8 ? -0.6 : 1.4) + Math.abs(x) * -0.06], [x + 5, -16 - Math.abs(x) * 0.12]], "#8a6a3a", 1.6);
  for (const x of [-15, 14]) f.shape(c, [[x - 3, -18], [x + 3, -18], [x + 1, -12], [x + 5, -12], [x + 2, -4], [x - 3, -8], [x - 1, -12], [x - 5, -12]], "#fffaf0", 2.4);
};
defineFoe({
  id: "izanami", level: "n1", temper: "steady", name: "黄泉", sub: "IZANAMI · THE QUEEN OF YOMI", call: "HER", size: 1.14,
  intro: "Her husband broke his promise, lit a tooth of his comb and looked. She kept the torch. Look at the kanji, please, and only at the kanji.",
  colors: { foe: "#c6f04a", deep: "#4c611c", glow: "#f2ffd0", slab: "#3b2452", under: "#140b1e", name: "#dcf88a" },
  palette: { robe: "#f0e8dc", trim: "#7d5c96", skin: "#fbeeea", helm: "#1d1428", crest: "#c6f04a", cloth: "#7d5c96" },
  crest: [
    { fill: "#c3aeb8", stroke: "#140d1c", "stroke-width": "2.4", d: "M44 18 40-2 28-12 41-9 47-24 50-4 62-14 55 2 57 18ZM28 24 18 6 2 2 15-3 10-16 23-2 34-10 28 6 38 20ZM72 24 82 6 98 2 85-3 90-16 77-2 66-10 72 6 62 20Z" },
    { fill: "#1d1428", stroke: "#140d1c", "stroke-width": "2", d: "M50 12Q86 12 86 46 88 70 104 84 92 88 82 82 88 94 84 102H16Q12 94 18 82 8 88-4 84 12 70 14 46 14 12 50 12Z" },
    { fill: "#a58cb8", stroke: "#140d1c", "stroke-width": "2", d: "M54 12Q90 12 90 48L98 100H76Q84 60 72 34 66 20 54 12Z" },
    { fill: "#fbeeea", d: "M50 24Q74 26 74 48 72 70 50 88 28 70 26 48 26 26 50 24Z" },
    { fill: "#2c1a42", d: "M46 18Q74 22 75 48 72 70 50 88 56 72 50 58 56 44 46 18Z" },
    { fill: "#1d1428", d: "M56 18Q32 26 26 60 16 44 24 30 34 14 56 18Z" },
    { fill: "#1d1428", d: "M27 51Q36 41 47 52L46 55Q38 50 30 55ZM29 44Q36 38 46 43L45 46Q37 42 31 47Z" },
    { fill: "#8a5cae", d: "M35 50H42V56Q38 58 35 55Z" },
    { fill: "#c6f04a", d: "M53 54Q58 42 73 45 72 58 62 60 55 60 53 54Z" },
    { fill: "#f8ffe0", d: "M57 53Q62 47 69 48 67 55 62 56Z" },
    { fill: "#7c2c5c", d: "M39 72Q45 68 50 70L51 78Q43 79 39 72Z" },
    { fill: "#8b7088", stroke: "#140d1c", "stroke-width": "2", d: "M22 32Q34 14 50 14 66 14 78 32L74 36Q62 22 50 22 38 22 26 36Z" },
    { fill: "#a47abd", stroke: "#140d1c", "stroke-width": "2", d: "M24 20 12 22 16 30 10 38 21 37 24 46 29 37 38 36 32 29 36 20Z" },
  ],
  build: { leg: [36, 36], arm: [29, 31], spine: 47, neck: 14, chains: [], gap: 176, size: 1, hop: 10, drop: [-74, -12, 0.2] },
  poses: {
    idle:   more(pose(-6, -77, 0.03, 0.02, 47, -94, 0.1, 25, 0, -38, 0, -50, -117), { ta: -1.66 }),
    coil:   more(pose(-18, -73, -0.14, 0.1, 25, -128, -0.9, 20, 0, -48, 0, -58, -113), { ta: -1.95 }),
    dash:   more(pose(4, -75, 0.14, -0.04, 40, -122, -0.4, 30, 0, -52, 0, -52, -117), { ta: -1.9 }),
    strike: more(pose(8, -73, 0.2, -0.1, 67, -108, 0.1, 36, 0, -54, 0, -48, -118), { ta: -2.0 }),
    follow: more(pose(8, -72, 0.22, -0.1, 66, -104, 0.14, 36, 0, -54, 0, -50, -114), { ta: -2.0 }),
    hit:    more(pose(-16, -73, -0.32, -0.22, 30, -108, -0.6, 20, 0, -44, 0, -62, -98), { ta: -2.3 }),
    win:    more(pose(-6, -81, -0.03, -0.05, 43, -110, -0.2, 23, 0, -38, 0, -46, -136), { ta: -1.6 }),
    fall:   more(pose(5, -76, 0, -0.06, 17, -62, 1.5, 12, -2, -4, 0, 14, -70), { ta: 0 }),
  },
  draw(c, S) {
    const { r, P, B, spine } = S, now = calm() ? 0 : this.clock, lie = lying(r), held = this.holds(), atk = this.state === "attack" ? this.t : 0, still = calm();
    const beat = still ? 0 : Math.floor(now * 7), flip = (i) => ((beat + i * 3) % 4 < 2 ? 1 : -1), gone = held ? 0 : ramp(this.t, 0.05, 0.4), skin = P.skin, dim = "#c9b0cc", hair = P.helm;
    const go = atk ? Math.min(ramp(atk, 0.12, 0.22), 1 - ramp(atk, 0.42, 0.62)) : 0, flat = Math.min(1, lie * 1.6);
    const head = toWorld(this, r, S.head);
    // smoke and hair, both in the ground's frame
    world(this, c, S, () => {
      const X = this.offset(r), s = 1 - flat;
      if (s > 0.05) for (const [x, a, l, w, k] of [[r.bx - 8, -2.85, 40, 8, -1], [r.bx + 6, -2.4, 34, 6.5, -1], [r.fx + 4, -0.3, 30, 7.5, 1]]) curl(this, c, X + x, -6, a + wave(this, 0.9, x) * 0.12, (l + wave(this, 1.3, x) * 5) * s, w * s, k, "#8b7a9c", "#c3b3cf");
      [[-2.0, 62, -0.7, 12, 3.4], [-2.45, 88, -0.6, 14, 3.3], [3.5, 96, 0.3, 15, 3.2], [3.12, 104, 0.45, 15, 3.0], [2.76, 108, 0.5, 15, 0.2], [2.36, 108, 0.7, 14, 0.35], [1.95, 104, 0.6, 12, 0.5]].forEach(([a0, L, bend, w, low], i) => {
        const pts = [], n = 7, len = L * (1 - lie * 0.45) * (1 - go * (i < 4 ? 0.5 : 0.1)); let x = head[0] - 6 * (1 - lie), y = head[1] - 2;
        for (let j = 0; j <= n; j++) {
          const k = j / n, sw = Math.sin(now * 1.15 - k * 5.4 + i * 0.7) * 0.85 * k * (1 - lie), a = lerp(a0 + bend * k + sw, low, flat), h = w * (0.75 + 0.5 * Math.sin(Math.min(1, k * 1.5) * Math.PI)) * (1 - k * k * 0.72) * (j === n ? 0.1 : 1);
          y = Math.min(y, lie > 0.1 ? -h * 0.9 - 1 : -14); pts.push([x, y, h]); x += Math.cos(a) * len / n; y += Math.sin(a) * len / n;
        }
        const T = tube(pts); this.shape(c, T.all, i % 2 ? hair : "#271a36"); this.flat(c, T.band(0.18, 0.36), i % 2 ? "#54407a" : "#6d5290"); this.flat(c, T.band(0.62, 0.7), "#3c2a52");
      });
    });
    if (go > 0.02 && !still) claw(this, c, S.head[0] - 14, S.head[1] - 2, this.reach * (1 - r.dash) + B.gap - r.px, easeOut(go), ramp(atk, 0.2, 0.27), flip);
    // far arm with the torch
    const far = this.arm(c, S, -8, [r.ox, r.oy], 8, 4.4, ASH, dim, r.ox < 0 ? -1 : 1);
    if (held) this.weapon(c, far.h[0], far.h[1], r.ta);
    this.handOn(c, far.h, dim, 5); if (held) this.at(c, far.h[0], far.h[1], r.ta, () => { for (const x of [-3, 0.4, 3.6]) this.line(c, [[x, -3.6], [x + 1, 3.6]], "#7a5c86", 1.5); });
    const cuff = (arm, w, k, fill, lining, soil) => {
      const o = sleeve(this, c, S, arm, w, k, fill), p = (q, d) => [q[0] - o.u[0] * d, q[1] - o.u[1] * d];
      this.flat(c, [mid(o.b, o.a, 0.04), o.z(0.2, -6.5), o.z(0.36, 3), o.z(0.55, -7.5), o.z(0.72, 1.4), o.q, o.z(0.86, -17), o.z(0.72, -9), o.z(0.56, -25), o.z(0.38, -11), o.z(0.22, -21), mid(o.b, o.a, 0.26)], soil);      // the grave creeps up the cloth
      if (this.mode !== "rim") this.shape(c, [o.a, o.b, p(o.b, 5), p(o.a, 5)], lining, 2.6);
    };
    cuff(far, 9, 38 * (1 - lie * 0.9), ASH, DUSK, "#6d5290");
    if (!gone) { coil(this, c, far.el, far.h, 6, [0.66]); }
    if (!gone) { const f2 = far.sh; thunder(this, c, far.h[0] - 4, far.h[1] + 6, 2.5 + wave(this, 1.2, 2) * 0.12, 24, flip(2), 3); thunder(this, c, f2[0] - 6, f2[1] + 26, 2.75 + wave(this, 1.5, 3) * 0.12, 30, flip(3), 3); }
    // roots: what is left of the hem reaches for the ground
    const X0 = this.offset(r), root = (u, dx, lift, w, i) => world(this, c, S, () => {
      const s = toWorld(this, r, [lerp(r.bx, r.fx, u) + (0.5 - u) * 14 * flat, r.hy + (-r.hy) * lerp(0.74, 0.86, lie)]), gx = lerp(X0 + lerp(r.bx, r.fx, u) + dx, X0 + 12 + Math.abs(dx) * 0.5, flat), q = wave(this, 1.1, i * 1.7) * 2 * (1 - lie), rise = lift * (1 - lie * 0.8);
      const d = Math.sign(dx), k = 1 - lie * 0.4, e = (u, y, h) => [lerp(s[0], gx, u), Math.min(-h * 0.8, y), h];
      const p = [[s[0], s[1], w], e(0.12, lerp(s[1], -5, 0.45), w), e(0.45, lerp(s[1], -4, 0.8), w * 0.86), e(0.8, -w * 0.6 - 1, w * 0.66), [gx + d * 9 * k, -4.4 - q * 0.3, w * 0.42], [gx + d * 24 * k, -2 , 0.4]];
      if (lift > 5) this.shape(c, tube([[p[3][0], p[3][1] - 1, w * 0.42], [gx + d * 6, -9 - lift * 0.3 + q, w * 0.36], [gx + d * 14, -10 - rise * 0.9 + q * 1.6, 0.4]]).all, i % 2 ? "#3a2650" : SOIL, 3);
      const T = tube(p); this.shape(c, T.all, i % 2 ? "#3a2650" : SOIL, 3.4); this.flat(c, T.band(d > 0 ? 0.16 : 0.62, d > 0 ? 0.38 : 0.84), "#7d5c96");
    });
    root(0.06, -26, 12, 7, 0); root(0.94, 20, 12, 6.6, 1);
    this.at(c, r.hx, r.hy, 0, () => {
      const H = -r.hy, f = lerp(r.fx - r.hx + 5, 19, flat), b = lerp(r.bx - r.hx - 6, -9, flat), T = Math.sin(r.torso) * 6, sw = wave(this, 1.2) * 2 * (1 - lie), cs = Math.cos(r.tilt), sn = Math.sin(r.tilt);
      const low = (u, y) => { const x = lerp(b, f, u) + sw * (y - 0.6) * 2; return [x, lie > 0.05 && cs > 0.25 ? Math.min(H * y, (-2 - r.lift - (x + r.hx) * sn) / cs - r.hy) : H * y]; };      // never below the ground while she falls
      this.shape(c, [[-13 + T, -8], [b * 0.55, H * 0.34, ...low(0, 0.84)], low(0.07, 0.94), low(0.13, 0.84), low(0.22, 0.98), low(0.31, 0.86), low(0.42, 0.97), low(0.5, 0.87), low(0.6, 0.98), low(0.7, 0.86), low(0.8, 0.96), low(0.88, 0.85), low(0.95, 0.93), low(1, 0.83), [f * 0.72, H * 0.32, 14 + T, -8]], this.cel(-34, 0, 26, 0, ASH, P.robe, 0.36));
      // under-robe where it opens, the wrong way round, as for the dead
      this.flat(c, [[4 + T, -4], [f * 0.42, H * 0.4, ...low(0.6, 0.94)], low(0.7, 0.86), low(0.8, 0.95), [f * 0.68, H * 0.4, 10 + T, -4]], MAUVE); this.line(c, [[4 + T, -4], [f * 0.42, H * 0.4, ...low(0.6, 0.94)]], INK, 2.4); this.line(c, [[10 + T, -4], [f * 0.68, H * 0.4, ...low(0.8, 0.9)]], INK, 2.4);
      for (const [u, y0] of [[0.2, 0.2], [0.42, 0.14], [0.93, 0.24]]) this.line(c, [[lerp(-10, 12, u) + T, H * y0], [lerp(b, f, u) * 0.66, H * 0.45, ...low(u, 0.72)]], "#9d86a6", 1.8);
      // the soil climbs the cloth in two steps
      this.flat(c, [low(0, 0.82), low(0.05, 0.6), low(0.11, 0.7), low(0.2, 0.46), low(0.28, 0.68), low(0.36, 0.55), low(0.44, 0.72), low(0.52, 0.5), low(0.6, 0.7), low(0.7, 0.58), low(0.78, 0.7), low(0.87, 0.48), low(0.94, 0.66), low(1, 0.62), low(1, 0.82), low(0.95, 0.92), low(0.88, 0.84), low(0.8, 0.95), low(0.7, 0.85), low(0.6, 0.97), low(0.5, 0.86), low(0.42, 0.96), low(0.31, 0.85), low(0.22, 0.97), low(0.13, 0.83), low(0.07, 0.93)], MAUVE);
      this.flat(c, [low(0, 0.83), low(0.04, 0.74), low(0.11, 0.8), low(0.19, 0.64), low(0.28, 0.8), low(0.37, 0.7), low(0.45, 0.82), low(0.53, 0.66), low(0.61, 0.8), low(0.7, 0.72), low(0.79, 0.8), low(0.87, 0.63), low(0.95, 0.77), low(1, 0.74), low(1, 0.82), low(0.95, 0.92), low(0.88, 0.84), low(0.8, 0.95), low(0.7, 0.85), low(0.6, 0.97), low(0.5, 0.86), low(0.42, 0.96), low(0.31, 0.85), low(0.22, 0.97), low(0.13, 0.83), low(0.07, 0.93)], SOIL);
    });
    root(0.24, -20, 3, 7, 4); root(0.8, 12, 3, 6.6, 5); root(0.52, -7, 0, 6.6, 6);
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-13, -2], [-18, -26, -16, -42], [0, -52, 14, -42], [20, -26, 14, -2]], this.cel(-17, 0, 18, 0, ASH, P.robe, 0.4));
      if (this.mode === "rim") return;
      this.flat(c, [[-3, -49], [11, -45], [4, -30]], skin); this.flat(c, [[-3, -49], [3, -47], [4, -30]], dim);
      this.line(c, [[-7, -46], [-1, -34, 5, -27]], INK, 7); this.line(c, [[-7, -46], [-1, -34, 5, -27]], MAUVE, 4);
      this.line(c, [[13, -44], [9, -32, -8, -20]], INK, 8.4); this.line(c, [[13, -44], [9, -32, -8, -20]], BONE, 5.4); this.line(c, [[10.4, -43], [6.6, -32, -9, -22]], MAUVE, 2);
      this.shape(c, [[-15, -20], [15.5, -20], [16, -2], [-15, -2]], this.cel(-15, 0, 16, 0, DUSK, MAUVE, 0.4), 3.4);
      this.line(c, [[-14, -15], [15, -15]], "#b796c8", 1.6); this.line(c, [[-14, -7], [15, -7]], "#b796c8", 1.6);
      // straw cord, knotted
      const w = wave(this, 1.4) * 2; for (const [x, l] of [[-3, 34], [4, 28]]) this.shape(c, [[-1, -11], [3, -11], [x + 4 + w, l * 0.5], [x + 4 + w, l], [x + w, l + 4], [x - 1 + w, l * 0.5]], "#c9b27a", 2.6);
      this.shape(c, [[-14.6, -13], [15.4, -13], [15.4, -9], [-14.6, -9]], "#c9b27a", 2.6); this.ball(c, 1.6, -11, 4.6, "#ddc890", 2.8);
    });
    // head
    const lost = held ? 0 : ramp(this.t, 0.06, 0.5);
    this.at(c, S.head[0] + 1, S.head[1] - 1, r.torso * 0.35 + r.head, () => {
      c.scale(1.14, 1.14);
      const shut = !held && this.t > 0.3, hurt = this.state === "hit" && this.t < 0.34, wild = atk > 0.03 && atk < 0.6, veil = "#a58cb8", w = wave(this, 1.1) * 2 * (1 - lie);
      if (this.mode !== "rim") this.shape(c, [[-1, 8], [8, 8], [9, 21], [-3, 21]], dim, 3);
      this.shape(c, [[-10, 16], [-19, 10, -17, -6], [-15, -21, 4, -21], [19, -20, 18, -4], [17, 8, 14, 14]], hair);
      this.shape(c, [[-9, -8], [3, -17, 14, -9], [17, -3], [15.6, 5], [12, 12.6, 6, 16.4], [-2, 14, -7.6, 6]], skin, 3.2);
      // the half nobody should have looked at
      this.flat(c, [[5, -16], [8, -9], [4, -2], [6.4, 4], [3.4, 9], [6, 16], [-2, 14, -7.6, 6], [-9, -8, 5, -16]], "#2c1a42");
      this.line(c, [[7.4, -10], [4, -2], [6.4, 4]], INK, 1.8);
      if (shut) { this.line(c, [[8.4, -0.6], [12, 2, 16, -1.4]], INK, 2.3); this.line(c, [[-6, -2], [-2, 2, 3, 0.4]], ASH, 2); }
      else {
        // living eye: heavy lid, looking down on you
        if (hurt) { this.line(c, [[16, -4], [9.6, -0.6], [15.4, 1.6]], INK, 2.2); } else {
          this.flat(c, [[8, 0.4], [11, -4.4, 16, -2], [14, 2.6, 8, 0.4]], "#fffdf6"); this.flat(c, [[10.6, -3.4], [14, -3], [14, 0.6], [12, 1.4, 10.6, 0.4]], "#8a5cae"); dot(this, c, 12.4, -1, 1.2, INK);
          const nap = held && this.state === "idle" && now % 4.3 < 0.14; if (nap) this.flat(c, [[7.4, 0.4], [11, -5, 16.6, -2.4], [14, 3, 7.4, 0.4]], skin);
          this.line(c, [[7.4, nap ? 1 : 0.2], [11, nap ? 1.8 : -5.2, 17, nap ? 0 : -3]], INK, 2.3);
        }
        this.line(c, wild || hurt ? [[7.6, -5], [12, -8, 15.8, -9.4]] : [[7.6, -7.6], [11, -10.4, 15.4, -6.6]], hair, 1.8);
        // dead eye: only a light
        const g = (wild ? 1.35 : hurt ? 0.6 : 1) * (1 + wave(this, 3.1) * 0.06);
        this.at(c, -2, -1.4, 0.16, () => { c.scale(g, g); this.flat(c, [[5.4, 1.6], [0, -5.4, -6, -2.6], [-3, 4.4, 5.4, 1.6]], YOMI); this.flat(c, [[2.6, 0.8], [0, -2.6, -3.6, -1.4], [-1.6, 2, 2.6, 0.8]], "#fbffe8");
          this.line(c, [[-6, -3], [-9, -6 - w, -8.4, -10]], YOMI, 1.6); });
      }
      this.line(c, [[8.4, 2.6], [10.6, 6], [8.6, 6.8]], "#b98a9c", 1.5);
      if (wild) { this.flat(c, [[4.4, 9.4], [8.6, 7.6, 12.6, 9], [11.6, 14, 8.4, 14], [5, 13.4, 4.4, 9.4]], "#4a1230"); this.line(c, [[4.4, 9.4], [8.6, 7.6, 12.6, 9]], "#8c3468", 1.8); } else this.flat(c, [[4.8, 10], [8.8, 8.2, 12.8, this.state === "win" ? 8 : 10], [9.6, 13.6, 4.8, 10]], "#8c3468");
      if (this.mode !== "rim" || lie) this.shape(c, [[8, -17], [2, -11, -3, -8], [-9, -4, -8, 8], [-9, 16, -6, 24], [-14, 16, -14, 2], [-14, -18, 8, -20]], hair, 2.8);
      // hair over the brow, long lock on the lit side
      this.shape(c, [[7, -16], [15, -14, 16.6, -4], [18, 8, 15 + w * 0.5, 22], [20, 26, 19 + w, 38], [25, 22, 22, 6], [22, -16, 7, -20]], hair, 2.8);
      this.line(c, [[-3, -12], [-11, -6, -10.6, 8]], "#6d5290", 1.6);
      // veil: from the crown over the back of the head, down past the shoulder
      const T = lerp(0, 1, flat);
      this.shape(c, [[4, -20], [-10, -20, -12, -4], [-11, 10, -14 - w * 0.4, 24], [-12 - w, 40, lerp(-17, -10, T) - w, 58], [lerp(-24, -13, T) - w, 52], [lerp(-29, -15, T) - w * 1.3, 62], [lerp(-34, -17, T) - w, 52], [lerp(-30, -20, T), 20, -22, -4], [-19, -24, 4, -25]], this.cel(-30, 0, -8, 0, "#6d5290", veil, 0.45), 3.2);
      this.line(c, [[-14, -14], [-19, 6, -21 - w, 48]], "#d3c1de", 1.8); this.line(c, [[-10, -17], [-15, 4, -16 - w, 44]], "#d3c1de", 1.5);
      if (lost > 0.5) {      // it has slipped over her face
        const V = [[-12, -20], [4, -25, 17, -14], [21, -4, 19.4, 5], [18, 15, 10, 21], [13, 30, 9, 44], [4, 38], [-3, 47], [-12, 40], [-15, 8, -12, -20]];
        if (this.mode === "ink") { c.globalAlpha = this.alpha * 0.62; this.flat(c, V, "#cdbbe0"); c.globalAlpha = this.alpha; this.line(c, [...V, V[0]], INK, 3); }
        this.line(c, [[-6, -16], [-10, 4, -7, 36]], "#f6eefb", 1.8); this.line(c, [[15, 10], [6, 20, 5, 34]], "#8d74aa", 1.8); this.line(c, [[2, 18], [0, 26, 1, 38]], "#8d74aa", 1.5);
      }
      if (lost < 0.05) this.at(c, 2, -15, 0, () => branches(this, c, wave(this, 0.8) * 0.03));
    });
    // near arm: it only has to point
    const near = this.arm(c, { ...S, B: { ...B, spine: B.spine - 5 } }, 7, [r.wx, r.wy], 8.8, 4.6, P.robe, skin), a = Math.atan2(near.h[1] - near.el[1], near.h[0] - near.el[0]) * 0.5 + r.wa * 0.5;
    if (!gone) thunder(this, c, near.sh[0] - 9, near.sh[1] + 1, -2.75 + wave(this, 1.3) * 0.1, 28, flip(1));
    cuff(near, 9.6, 50 * (1 - lie * 0.9), this.cel(-14, 0, 40, 0, ASH, P.robe, 0.24), MAUVE, "#9a7bb0");
    if (flat > 0.7) this.at(c, near.h[0], near.h[1], a, () => {      // folded on her breast
      this.shape(c, [[-6, -4.4], [4, -5.4], [14, -3], [16, 0.6], [12, 3.6], [-6, 4]], skin, 3); this.line(c, [[4, -2.4], [14, -0.6]], "#b98a9c", 1.4); this.line(c, [[4, 0.8], [13, 1.8]], "#b98a9c", 1.4);
    }); else this.at(c, near.h[0], near.h[1], a, () => {
      const p = clamp(Math.min(ramp(atk, 0.14, 0.2), 1 - ramp(atk, 0.5, 0.65)), 0, 1), nail = "#3a2650";
      const finger = (y, b, l, k) => { const m = [5 + Math.cos(b) * l * 0.55, y + Math.sin(b) * l * 0.55], e = [m[0] + Math.cos(b + k) * l * 0.5, m[1] + Math.sin(b + k) * l * 0.5]; this.shape(c, tube([[2, y, 2.1], [...m, 1.9], [...e, 0.7]]).all, skin, 2.8); this.line(c, [mid(m, e, 0.62), e], nail, 1.8); };
      finger(3, lerp(0.5, 1.3, p), 12, lerp(-0.7, 1.2, p)); finger(1.4, lerp(0.22, 1, p), 14, lerp(-0.6, 1.4, p)); finger(-0.6, lerp(-0.04, 0.6, p), 15, lerp(-0.5, 1.6, p)); finger(-2.4, lerp(-0.32, -0.03, p), lerp(14, 18, p), lerp(-0.4, 0.05, p));
      this.shape(c, [[-5, -4], [4, -4.6], [7, 0], [4, 4.6], [-5, 3.6]], skin, 2.8); this.line(c, [[-3, -3.6], [2, -6.4], [6, -7.6]], INK, 5); this.line(c, [[-3, -3.6], [2, -6.2], [6, -7.4]], skin, 2.6);
    });
    if (!gone) {
      coil(this, c, near.h, near.el, 6.4, [0.12, 0.34]);
      thunder(this, c, near.h[0] - 7, near.h[1] - 6, -1.15 + wave(this, 1.7, 1) * 0.12, 25, flip(0), 3.2);
    }
    if (!held) world(this, c, S, () => {
      const e = ramp(this.t, 0.06, 0.55), hop = e === 1 ? Math.sin(ramp(this.t, 0.55, 0.72) * Math.PI) * 5 : 0, h = toWorld(this, this.rig(0.05), [0, -160]);
      const z = ramp(this.t, 0.42, 0.72), bump = z === 1 ? Math.sin(ramp(this.t, 0.72, 0.84) * Math.PI) * 3 : 0;
      if (z > 0) this.at(c, 66, -190 * (1 - z * z) - bump, (1 - z) * 0.7, () => boulder(this, c));
      if (z === 1 && this.t < 1.1 && !still) for (const [x, k] of [[36, -1], [98, 1]]) { const g = ramp(this.t, 0.72, 1.1); this.ball(c, x + k * g * 12, -5 - g * 6, 6 * (1 - g) + 0.5, "#a197a8", 2.8); }
      this.at(c, lerp(h[0], 14, e), lerp(h[1], -4, e * e) - Math.sin(e * Math.PI) * 24 - hop, (1 - e) * -5 + 0.12, () => { c.scale(1, lerp(1, 0.86, e)); branches(this, c, 0); });
    });
  },
  weapon(c, x, y, a) {
    this.at(c, x, y, a, () => {
      // the comb it was broken from: a curved back and the stumps of its teeth
      for (const [q, l] of [[-10, 9], [-5.4, 5], [5.4, 7], [10, 4]]) this.shape(c, [[-17, q - 1.7], [-17 + l, q - 1], [-15.6 + l, q + 1], [-17, q + 1.7]], "#c98a44", 2.6);
      this.shape(c, [[-16, -14.6], [-26, -10, -26, 0], [-26, 10, -16, 14.6]], this.cel(-26, 0, -14, 0, "#9a5c26", "#e8b566", 0.4), 3.2); this.line(c, [[-19, -9], [-22.4, 0, -19, 9]], "#7a3a1e", 1.6);
      this.shape(c, [[-17, -3], [20, -3.4], [42, -1.6], [42, 1.6], [20, 3.4], [-17, 3]], this.cel(0, -3, 0, 3, "#e8b566", "#9a5c26", 0.5), 3.2);
    });
    const lit = this.holds() ? 1 : 1 - ramp(this.t, 0.3, 0.7), p = [x + Math.cos(a) * 42, y + Math.sin(a) * 42]; if (lit > 0.05) this.at(c, p[0], p[1], 0, () => flame(this, c, lit, calm() ? 0 : this.clock));
  },
});

/* ===== Fudō Myōō: he does not move. Everything behind him does. ===== */
const FIRE = "#f0401a", AMBER = "#ff8a1f", GLOW = "#ffc53d", HAIR = "#8a3a1c", CORD = "#f3dcae", STEEL = "#e9f1fb";
/* the halo: tongues of flame that climb both sides of an oval and melt into the peak. All edges hard, like carved wood. */
const halo = (cx, cy, rx, ry, len, go, n) => {
  const at = (u, k) => { const a = lerp(1.0, -Math.PI / 2, clamp(u, 0, 1)); return [Math.cos(a) * (rx + k), Math.sin(a) * (ry + k)]; }, side = (s) => {
    const p = [], shift = go + (s > 0 ? 0 : 0.5), ph = shift - Math.floor(shift);
    for (let i = -1; i < n; i++) {
      const u = (i + ph) / n, id = ((i - Math.floor(shift)) % 5 + 5) % 5, l = len * Math.pow(Math.max(0, Math.sin(clamp(u + 0.06, 0, 1) * Math.PI)), 0.6) * [1, 0.62, 0.86, 0.55, 0.94][id], d = 1 / n;
      if (u + d * 0.5 <= 0) continue;
      p.push([at(u, 0), at(u + d * 0.12, l * 0.95), at(u + d * 1.35, l * 1.12)], [null, at(u + d * 0.62, l * 0.5), at(u + d, 0)]);
    }
    return p.map((q) => q.map((z) => z && [cx + z[0] * s, cy + z[1]]));
  };
  const out = [[cx, cy + ry * 0.86]], R = side(1), L = side(-1), w = Math.sin(go * 9) * 5;
  for (const [a, b, t] of R) { if (a) out.push(a); out.push([...b, ...t]); }
  out.push([cx + rx * 0.24, cy - ry - len * 0.5, cx + w, cy - ry - len * 1.25], [cx - rx * 0.12 + w * 0.4, cy - ry - len * 0.55, cx - rx * 0.2, cy - ry + 1]);
  for (let i = L.length - 1; i >= 0; i -= 2) { const [, b1, t1] = L[i], [a0, b0, t0] = L[i - 1]; out.push(t1, [...b1, ...t0], [...b0, ...a0]); }
  return out;
};
/* one small hard flame, foot at 0, 0 */
const lick = (f, c, x, y, k, t) => f.at(c, x, y, 0, () => { c.scale(k, k); const a = Math.sin(t * 8 + x) * 2.4;
  f.shape(c, [[-9, 1], [-15, -8, -8, -18], [-7, -11, -3, -11], [-6, -22, 2 + a, -32], [2, -20, 7, -15], [9, -17, 9 + a, -22], [15, -9, 9, 1]], FIRE, 3.4 / Math.max(k, 0.5));
  f.flat(c, [[-6, 0], [-9, -7, -3, -10], [-2, -16, 2 + a, -21], [2, -13, 6, -8], [8, -4, 6, 0]], AMBER); f.flat(c, [[-3, 0], [-4, -5, 1, -11], [5, -5, 3, 0]], GLOW); });
/* rope along points; twisted strands */
const cord = (f, c, pts, w = 3.6) => {
  f.path(c, pts, true); c.strokeStyle = f.mode === "ink" ? INK : f.mode === "rim" ? "#ffd48a" : "#ffffff"; c.lineWidth = w + 3.4; c.stroke();
  if (f.mode === "ink") { c.strokeStyle = CORD; c.lineWidth = w; c.stroke(); c.lineCap = "butt"; c.setLineDash([2.4, 4]); c.strokeStyle = "#b8562a"; c.stroke(); c.setLineDash([]); c.lineCap = "round"; }
};
const weight = (f, c, x, y, a) => f.at(c, x, y, a, () => { f.shape(c, [[-3, 0], [-5.4, 5], [-4, 12], [0, 16], [4, 12], [5.4, 5], [3, 0]], f.cel(-5, 0, 5, 0, "#c9861c", "#ffd95e", 0.4), 3); f.line(c, [[-4.6, 6], [4.6, 6]], "#8a4a12", 1.6); });
/* his seat: a block of cut stone that slides when he has to go somewhere */
const seat = (f, c, split) => {
  const lit = "#8b97ba", face = "#5f6a8e", dark = "#39405f";
  f.shape(c, [[-62, 0], [-56, -11], [-46, -14], [40, -14], [54, -10], [61, 0]], f.cel(-60, 0, 60, 0, dark, face, 0.4));
  f.shape(c, [[-53, -10], [-47, -25], [44, -25], [50, -11], [30, -8], [16, -12], [-6, -7], [-28, -12]], f.cel(-52, 0, 50, 0, dark, face, 0.36));
  f.flat(c, [[-46, -23.4], [43, -23.4], [45, -19], [20, -20.4], [2, -18], [-24, -20.6], [-47.6, -18.6]], lit); f.flat(c, [[30, -9], [47, -11.6], [44, -18], [33, -18]], lit); f.flat(c, [[40, -2], [56, -2], [51, -8.6], [43, -7]], lit);
  for (const l of [[[-28, -12], [-32, -20]], [[16, -12], [12, -19]], [[-22, -10], [-26, -1]], [[8, -8], [12, -1]], [[-44, -12], [-46, -2]]]) f.line(c, l, INK, 2.2);
  if (split) f.line(c, [[-10, -25], [-5, -19], [-12, -13], [-4, -8], [-9, 0]].slice(0, 2 + Math.round(split * 3)), INK, 4);
};
defineFoe({
  id: "fudo", level: "n1", temper: "heavy", name: "不動", sub: "FUDŌ · THE IMMOVABLE", call: "HIM", size: 1.16,
  intro: "No one has ever moved him an inch, and his name says so: 不動. Those two kanji you get for free. He expects the rest from memory.",
  colors: { foe: "#ff6a1a", deep: "#8a2410", glow: "#ffe3b8", slab: "#16265a", under: "#080c1e", name: "#ffb85c" },
  palette: { robe: "#2b4788", trim: "#ffc93d", skin: "#2b4788", helm: "#8a3a1c", crest: "#ff9a2a", cloth: "#f0401a" },
  crest: [
    { fill: "#f0401a", stroke: "#140d1c", "stroke-width": "2.4", d: "M50 96 14 84Q-6 72-2 50-10 46-10 34-2 40 2 36-4 20 8 8 8 18 16 18 14 0 30-8 28 2 36 4 40-14 56-24 52-10 62 2 72-2 70-12 86-2 82 16 92 18 92 8 104 22 96 34 100 40 110 34 110 50 102 48 106 72 86 84Z" },
    { fill: "#ff8a1f", d: "M50 90 18 78Q4 66 8 46 2 30 14 20 20 26 24 20 24 8 36 6 44 2 50-8 56 2 66 6 76 8 76 20 82 26 88 20 98 32 92 46 96 66 82 78Z" },
    { fill: "#8a3a1c", stroke: "#140d1c", "stroke-width": "2.4", d: "M36 8Q34-6 50-6 66-6 64 8 82 14 80 40L84 52 90 66 84 80 88 92 78 100 70 88 74 74H22L20 40Q18 14 36 8Z" },
    { fill: "#c23a22", stroke: "#140d1c", "stroke-width": "2", d: "M44 2Q28 0 28-12 42-12 48 0ZM56 2Q72 0 72-12 58-12 52 0Z" },
    { fill: "#ffc93d", stroke: "#140d1c", "stroke-width": "2", d: "M46 3Q32-8 38-18 50-12 50 0 50-12 62-18 68-8 54 3ZM50 4Q40-10 50-24 60-10 50 4ZM34 2H66V9H34ZM72 66 88 62 90 69 74 73Z" },
    { fill: "#3a5ca8", stroke: "#140d1c", "stroke-width": "2.4", d: "M24 34Q26 20 50 20 74 20 76 34L78 58Q72 82 50 84 28 82 22 58Z" },
    { fill: "#1c2d60", d: "M50 20Q74 20 76 34L78 58Q72 82 50 84Z", opacity: ".7" },
    { fill: "none", stroke: "#111a3e", "stroke-width": "2.6", d: "M36 27Q43 23 50 27 57 31 64 27" },
    { fill: "#8a3a1c", stroke: "#140d1c", "stroke-width": "1.6", d: "M21 36 33 31 48 43 46 50 34 40 23 42ZM79 38 66 34 52 43 54 50 66 44 78 46Z" },
    { fill: "#fff3d0", stroke: "#140d1c", "stroke-width": "2", d: "M34.5 41A8 8 0 1 0 34.5 57 8 8 0 1 0 34.5 41Z" },
    { fill: "#fff3d0", stroke: "#140d1c", "stroke-width": "2", d: "M56 53Q66 47 76 51 68 57 56 53Z" },
    { fill: "#d8261a", d: "M35.5 43A3.6 3.6 0 1 0 35.5 50.2 3.6 3.6 0 1 0 35.5 43ZM64 50H69V54.6H64Z" },
    { fill: "#111a3e", d: "M44 56 40 63H48L50 65 52 63H60L56 56 54 60H46ZM30 70Q50 62 70 70L68 77Q50 72 32 77Z" },
    { fill: "#fffaf0", d: "M34 70Q50 65 66 70V72.4Q50 68 34 72.4ZM33 78 37 63 41.6 75ZM59 68 63.6 83 67 70Z" },
  ],
  build: { leg: [28, 29], arm: [28, 29], spine: 46, neck: 14, chains: [], gap: 156, size: 1, hop: 0, drop: [41, -101, 1.6] },
  poses: {
    idle:   pose(0, -79, 0.02, 0.0, 55, -94, -1.4, 26, -25, -30, -25, -53, -90),
    coil:   pose(-3, -74, -0.1, 0.06, 26, -164, -2.1, 26, -25, -30, -25, 34, -96),
    dash:   pose(0, -77, 0.06, -0.04, 30, -164, -2.2, 26, -25, -30, -25, 30, -88),
    strike: pose(6, -70, 0.3, -0.18, 75, -92, 0.26, 26, -25, -30, -25, -14, -78),
    follow: pose(6, -68, 0.34, -0.2, 74, -84, 0.34, 26, -25, -30, -25, -20, -78),
    hit:    pose(-4, -76, -0.2, -0.24, 48, -108, -1.95, 26, -25, -30, -25, -54, -104),
    win:    pose(0, -81, -0.03, -0.06, 54, -112, -1.5, 26, -25, -30, -25, -52, -98),
    fall:   pose(0, -60, 0.1, 0, 20, -74, 0, 66, 0, 66, 0, 24, -112),      // feet: only where the engine puts the shadow
    kneel:  pose(-13, -56, 0.2, 0.3, 40, -99, 0, 20, -25, -42, -25, -52, -48),
  },
  draw(c, S0) {
    const K = this.foe.poses, B = S0.B, P = this.palette, still = calm(), now = still ? 0 : this.clock, atk = this.state === "attack" ? this.t : 0, held = this.holds(), gone = held ? 0 : ramp(this.t, 0.08, 0.6);
    c.save();
    // he never jumps, hardly breathes, and does not fall over: the engine's hop, sway and tumble are taken back
    let r = { ...S0.r };
    if (!held) { c.rotate(-r.tilt); c.translate(-this.offset(r), -r.lift); if (this.t > 0.1) r = mix(K.hit, K.kneel, easeInOut(ramp(this.t, 0.1, 0.58))); r.px = r.dash = r.lift = r.tilt = 0; } else { c.translate(0, -r.lift); r.lift = 0; }
    if (this.state === "idle" && !still) { const k = 0.8 * ramp(this.t, 0.16, 0.4), b = Math.sin(now * 2.6) * k, s = Math.sin(now * 1.3) * k; r.hy -= b * 1.3; r.wy -= b * 2.4 + s; r.wx -= s * 1.5; r.oy -= b * 2; r.hx -= s * 1.6; r.torso -= b * 0.018; r.head += b * 0.02; r.wa -= s * 0.035; }
    const spine = (x, up) => [r.hx + Math.sin(r.torso) * up + Math.cos(r.torso) * x, r.hy - Math.cos(r.torso) * up + Math.sin(r.torso) * x], S = { ...S0, r, spine }, hd = [spine(2, B.spine + B.neck)[0] + Math.sin(r.head) * 8, spine(2, B.spine + B.neck)[1]];
    const skin = P.skin, dim = "#1a2a5c", cut = "#0f1838", hot = "#ff8a3a", gold = P.trim, dimGold = "#b8761c", ochre = "#dd9a35", brown = "#8c561c";
    // the wall of fire
    const slide = atk > 0.087 && atk < 0.24 ? 1 : atk > 0.5 && atk < 0.74 ? 0.7 : 0, lean = slide === 1 ? -12 : 0, k = (1 - gone) * (this.state === "win" ? 1.06 : this.state === "hit" ? lerp(0.8, 1, ramp(this.t, 0.1, 0.5)) : 1), go = now * 0.42;
    if (k > 0.16) this.at(c, 0, -22, 0, () => {
      c.transform(k, 0, 0, k, 0, 0);
      this.shape(c, halo(lean * 0.4, -72, 60, 74, 25, go, 6), FIRE, 4.2); this.flat(c, halo(lean * 0.2, -68, 50, 64, 18, go + 0.3, 6), AMBER); this.flat(c, halo(0, -64, 40, 54, 12, go + 0.6, 5), GLOW);
    });
    if (held && !still && this.mode === "ink") for (let i = 0; i < 6; i++) { const e = (now * 0.34 + i * 0.173) % 1, x = [-66, 58, -40, 70, -74, 34][i] + Math.sin(e * 7 + i) * 6, z = 4.4 * Math.sin(e * 3.14); this.flat(c, [[x, -70 - e * 125 - z * 1.3], [x + z * 0.8, -70 - e * 125], [x, -70 - e * 125 + z * 1.3], [x - z * 0.8, -70 - e * 125]], i % 2 ? GLOW : AMBER); }
    if (gone > 0.55) { const g = ramp(gone, 0.55, 0.9); lick(this, c, -52, -8, g * 0.62, now); lick(this, c, -34, -24, g * 0.85, now + 1); lick(this, c, 47, -14, g * 0.55, now + 2); }
    c.save(); if (slide && !still) c.translate(0, Math.sin(this.t * 95) * 1.1); seat(this, c, gone); c.restore();
    const ring = (p, to, w, metal) => this.at(c, p[0], p[1], Math.atan2(to[1] - p[1], to[0] - p[0]), () => { this.shape(c, [[-3, -w], [3, -w], [4.4, 0, 3, w], [-3, w], [-1.4, 0, -3, -w]], metal, 2.8); });
    const fist = (h, col) => { this.ball(c, h[0], h[1], 8, col, 3.6); for (const q of [-3, 0.4, 3.8]) this.line(c, [[h[0] + q, h[1] - 1], [h[0] + q * 0.9, h[1] + 4.4]], cut, 1.6); };
    const muscle = (m, col, metal) => { this.limb(c, m.el, m.h, 9.4, 7.4, col, 1.2); this.limb(c, m.sh, m.el, 13, 9.8, col, 1.16); ring(mid(m.sh, m.el, 0.5), m.el, 12.6, metal); ring(mid(m.h, m.el, 0.3), m.el, 9.4, metal); };
    // left arm and the rope: a coil at rest, a line to the opponent in the attack
    const X = this.reach * (1 - r.dash) + B.gap - r.px + 48 * ramp(atk, 0.23, 0.3), out = atk ? Math.min(easeOut(ramp(atk, 0.05, 0.16)), 1 - ramp(atk, 0.46, 0.62)) : 0, thrown = out > 0.01 && !still;
    const reach = (sh, to) => { const [l1, l2] = B.arm, d = Math.hypot(to[0] - sh[0], to[1] - sh[1]), z = Math.min(1, (l1 + l2 - 0.5) / (d || 1)), h = [sh[0] + (to[0] - sh[0]) * z, sh[1] + (to[1] - sh[1]) * z]; return { sh, h, el: joint(sh[0], sh[1], h[0], h[1], l1, l2, to[0] < sh[0] - 6 ? -1 : 1) }; }, far = reach(spine(-20, B.spine - 11), [r.ox, r.oy]), near = reach(spine(22, B.spine - 11), [r.wx, r.wy]);
    const farArm = () => {
      const h = far.h, w = Math.sin(now * 1.6) * 1.5;
      if (held && !thrown) { cord(this, c, [[h[0] - 2, h[1]], [h[0] - 21, h[1] + 22, h[0] - 7, h[1] + 34], [h[0] + 8, h[1] + 34, h[0] + 2, h[1]]]); cord(this, c, [[h[0], h[1]], [h[0] - 11, h[1] + 16, h[0] - 1, h[1] + 25], [h[0] + 13, h[1] + 22, h[0] + 3, h[1]]]); }
      if (held && !thrown) { cord(this, c, [[h[0], h[1]], [h[0] - 17, h[1] + 8, h[0] - 19 + w, h[1] + 34]], 3.2); weight(this, c, h[0] - 19 + w, h[1] + 33, 0); }
      if (!held) { const q = ramp(this.t, 0, 0.3), g = (x, y) => [lerp(h[0] - 12, x, q), lerp(h[1] + 26, y, q * q)]; cord(this, c, [[h[0] - 2, h[1] + 2], [...g(-50, -8), ...g(-62, -5)], [...g(-78, -1), ...g(-82, -8)], [...g(-84, -14), ...g(-74, -12)], [...g(-60, -6), ...g(-88, -3)]], 3.2); weight(this, c, ...g(-88, -5), 1.35 * q); }
      muscle(far, dim, dimGold); fist(h, dim);
    };
    const front = r.ox > -4 && held; if (!front) farArm();
    // legs: planted
    const leg = (fx, fy, col, metal, side, down) => {
      const hip = [r.hx + side * 8, r.hy], kn = joint(hip[0], hip[1], fx, fy - 9, B.leg[0], B.leg[1], -1);
      this.limb(c, kn, [fx, fy - 9], 11, 8, col, 1.25);
      if (down) this.shape(c, [[fx + 5, fy - 13], [fx - 8, fy - 12, fx - 13, fy - 1], [fx - 8, fy], [fx + 5, fy - 3]], col, 3.4);
      else { this.shape(c, [[fx - 9, fy - 11], [fx - 11, fy], [fx + 18, fy], [fx + 18, fy - 7, fx + 7, fy - 12]], col, 3.6); for (const x of [7, 11.4, 15]) this.line(c, [[fx + x, fy - 4.4], [fx + x + 0.6, fy - 0.6]], cut, 1.7); }
      ring(mid([fx, fy - 9], kn, 0.12), kn, 9.8, metal); return kn;
    };
    const kb = leg(r.bx, r.by, dim, dimGold, -1, gone > 0.5), kf = leg(r.fx, r.fy, skin, gold, 1);
    this.at(c, r.hx, r.hy, 0, () => {
      const T = Math.sin(r.torso) * 5, a = [kf[0] - r.hx, kf[1] - r.hy], b = [kb[0] - r.hx, kb[1] - r.hy], F = [a[0] + 14, Math.min(a[1] + 8, -r.hy - 32)], G = [b[0] - 15, Math.min(b[1] + 9, -r.hy - 32)], M = [(F[0] + G[0]) / 2 + 1, Math.min(Math.max(F[1], G[1]) + 3, -r.hy - 31)];
      this.shape(c, [[-18 + T, -7], [G[0] - 3, b[1] * 0.4, ...G], [(G[0] * 2 + M[0]) / 3, G[1] + 6, ...mid(G, M, 0.66)], [M[0], M[1] + 6, ...mid(M, F, 0.34)], [(F[0] * 2 + M[0]) / 3, F[1] + 6, ...F], [F[0] + 2, a[1] * 0.3, 19 + T, -7]], this.cel(-30, 0, 34, 0, brown, ochre, 0.4));
      if (this.mode === "rim") return;
      const hem = (d) => [[G[0] + 1, G[1] - 4 - d], [(G[0] * 2 + M[0]) / 3, G[1] + 2 - d, ...mid(G, M, 0.66).map((v, i) => v - (i ? 4 + d : 0))], [M[0], M[1] + 2 - d, ...mid(M, F, 0.34).map((v, i) => v - (i ? 4 + d : 0))], [(F[0] * 2 + M[0]) / 3, F[1] + 2 - d, F[0] - 1, F[1] - 4 - d]];
      this.line(c, hem(0), "#a8281a", 6); this.line(c, hem(5.6), "#ffe08a", 1.8);
      for (const [x, e] of [[-9, 0.16], [-4, 0.36], [8, 0.68], [13, 0.88]]) this.line(c, [[x + T, 2], [lerp(G[0], F[0], e) * 0.8, M[1] * 0.45, lerp(G[0], F[0], e), lerp(G[1], F[1], e) - 9]], "#6a3c14", 2);
      // cloth folded over the belt, knot and ends
      this.shape(c, [[-20 + T, -8], [20 + T, -8], [27, 7], [17, 14], [11, 7], [3, 17], [-6, 8], [-15, 15], [-26, 7]], this.cel(-22, 0, 24, 0, "#6e1c18", "#c23a22", 0.4), 3.4); this.line(c, [[-23, 5], [-15, 11], [-6, 4], [3, 13], [11, 3], [17, 10], [24, 4]], "#ffc93d", 1.8);
      this.shape(c, [[-1 + T, -6], [9 + T, -6], [12, 20], [8, 31], [3, 25], [-3, 30], [-3, 14]], this.cel(-3, 0, 11, 0, "#c9b184", "#f6e6c0", 0.36), 3); this.line(c, [[4 + T, -2], [4, 22]], "#a8855a", 1.6);
    });
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-17, -2], [-24, -14, -25, -26], [-31, -36, -27, -46], [-16, -57, 2, -54], [23, -58, 29, -45], [33, -34, 26, -25], [26, -12, 18, -2], [0, 2, -17, -2]], this.cel(-28, -14, 30, -26, dim, skin, 0.4));
      this.flat(c, [[27, -45], [30.6, -34, 23.6, -25], [24, -12, 16.6, -4], [14, -4], [20, -14, 20, -26], [26, -36, 22, -49]], hot);      // lit by his own fire
      this.line(c, [[-20, -30], [-6, -20, 4, -29], [14, -20, 25, -30]], cut, 2.6); this.line(c, [[4, -44], [4, -29]], cut, 2.2); this.line(c, [[-10, -14], [4, -8, 18, -14]], cut, 2); dot(this, c, 4, -11.6, 1.6, cut);
      this.flat(c, [[8, -46], [18, -49, 21, -42], [15, -45, 8, -42]], "#5b80cc");
      if (this.mode === "rim") return;
      // monk's sash, collar of gold
      this.shape(c, [[-25, -49], [-13, -55], [22, -12], [19, -4], [9, -4]], this.cel(-22, 0, 20, 0, "#a88a5c", "#f6e6c0", 0.42), 3.4); this.line(c, [[-19, -48], [14, -7]], "#c8542a", 2.2);
      this.shape(c, [[-13, -53], [5, -32, 21, -53], [15, -56], [5, -42, -7, -56]], this.cel(-12, 0, 20, 0, dimGold, gold, 0.4), 3); for (const [x, y] of [[-4, -46.4], [4.6, -42.6], [13, -46.6]]) dot(this, c, x, y, 2, "#e8402a");
      this.shape(c, [[-18, -8], [18, -8], [19, 0], [-18, 0]], this.cel(-18, 0, 19, 0, dimGold, gold, 0.4), 3.2);
    });
    if (front) farArm();
    // the sword arm
    if (atk > 0.2 && atk < 0.44 && !still) {
      const s0 = spine(12, B.spine - 7), tip = [r.wx + Math.cos(r.wa) * 92, r.wy + Math.sin(r.wa) * 92], Rr = Math.hypot(tip[0] - s0[0], tip[1] - s0[1]), a1 = Math.atan2(tip[1] - s0[1], tip[0] - s0[0]), a0 = lerp(Math.max(-2.3, a1 - 2.4), a1, Math.pow(ramp(atk, 0.27, 0.44), 1.4)), n = 14, arc = (q, z) => Array.from({ length: n + 1 }, (_, i) => { const e = i / n, a = lerp(a0, a1, e), w = Rr + (z && i % 2 ? z * Math.sin(e * 2.6) : 0) - q * Math.sin(e * 2.3); return [s0[0] + Math.cos(a) * w, s0[1] + Math.sin(a) * w]; });
      this.flat(c, [...arc(0, 13), ...arc(34, 0).reverse()], FIRE); this.flat(c, [...arc(3, 6), ...arc(23, 0).reverse()], AMBER); this.flat(c, [...arc(6, 0), ...arc(15, 0).reverse()], "#fff0b0");
    }
    // the rope goes out and closes round the opponent
    if (thrown) {
      const e = [lerp(far.h[0], X - 20, out), lerp(far.h[1], -76, out)], z = (1 - ramp(atk, 0.12, 0.2)) * 26 * out + ramp(atk, 0.44, 0.6) * 18, m = mid(far.h, e), D = [e[0] - far.h[0], e[1] - far.h[1]];
      cord(this, c, [far.h, [far.h[0] + D[0] * 0.25, far.h[1] + D[1] * 0.25 - z, ...m], [far.h[0] + D[0] * 0.75, far.h[1] + D[1] * 0.75 + z, ...e]]); fist(far.h, front ? skin : dim);
      if (out <= 0.96) weight(this, c, e[0], e[1], Math.atan2(D[1], D[0]) - Math.PI / 2);
    }
    if (held) this.weapon(c, near.h[0], near.h[1], r.wa);
    muscle(near, skin, gold); fist(near.h, skin);
    // head
    this.at(c, hd[0], hd[1], r.torso * 0.35 + r.head, () => {
      c.scale(1.16, 1.16);
      const hurt = this.state === "hit" && this.t < 0.34, shut = !held && this.t > 0.3, roar = atk > 0.1 && atk < 0.52, blink = held && this.state === "idle" && now % 5.3 < 0.13;
      this.shape(c, [[-9, 6], [4, 6], [3, 18], [-11, 18]], dim, 3.2);
      // hair combed back in strands, a lotus on the crown of the head
      this.shape(c, [[-15, 8], [-23, 2, -20, -10], [-18, -24, 2, -25], [21, -25, 21, -9], [19, -2], [-8, 0]], this.cel(-20, 0, 20, 0, "#54200f", HAIR, 0.4));
      this.shape(c, [[-7, -22], [-11, -34, 3, -35], [16, -34, 12, -22]], this.cel(-9, 0, 13, 0, "#54200f", HAIR, 0.4), 3.4); this.line(c, [[-1, -33], [-4, -28, -2, -23]], "#d0733a", 1.6); this.line(c, [[7, -33], [10, -28, 7, -23]], "#d0733a", 1.6);
      for (const [a, l] of [[-0.95, 11], [0.95, 11], [-0.45, 13], [0.45, 13], [0, 14]]) this.at(c, 3, -32, a, () => this.shape(c, [[-1.6, 0], [-5, -l * 0.55, 0, -l], [5, -l * 0.55, 1.6, 0]], Math.abs(a) > 0.9 ? "#c23a22" : "#ffd95e", 2.6));
      this.shape(c, [[-14, -4], [-22, -7, -20, 3], [-20, 9, -17, 15], [-12, 14, -12, 6]], dim, 3.2); this.ball(c, -17, 15, 3.6, gold, 2.6);      // long ear
      this.shape(c, [[-13, -9], [3, -19, 17, -9], [19, -2], [18, 8], [13, 17.6, 4, 18.4], [-8, 17, -13, 6]], this.cel(-13, 0, 19, 0, dim, skin, 0.34), 3.6);
      this.flat(c, [[15.4, -8.4], [17.4, -2], [16.4, 7], [13, 13], [15, 2]], hot);
      this.line(c, [[-6, -12], [-1, -15, 3, -12.6], [8, -10.4, 13, -13]], cut, 1.7);      // brow furrowed like water
      if (shut) { this.line(c, [[-9, 0], [-4, 3.4, 1, 1.4]], INK, 2.5); this.line(c, [[7.4, 1.4], [11, 3.4, 16, 0]], INK, 2.5); } else if (hurt) { this.line(c, [[-9, -3], [0, 0.6], [-8, 3]], INK, 2.5); this.line(c, [[16.6, -3], [8, 0.6], [15.6, 3]], INK, 2.5); } else {
        // one eye on heaven, one on earth
        this.at(c, 12, -0.4, 0, () => { if (this.mode !== "ink") return; c.beginPath(); c.ellipse(0, 0, 4.7, blink ? 0.8 : roar ? 5.6 : 5, 0, 0, 7); c.fillStyle = "#fff3d0"; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke(); if (!blink) { dot(this, c, 0.8, -1, 2.4, "#d8261a"); dot(this, c, 0.8, -1, 1.1, INK); } });
        this.flat(c, [[-10, -1.4], [-4, -4, 2.4, 1.4], [-4, 4, -10, -1.4]], "#fff3d0"); dot(this, c, -3, 0.8, 1.9, "#d8261a"); this.line(c, [[-11, -1.8], [-4, -3.4, 3, 1.4]], INK, 2.6); this.line(c, [[-9, 1.4], [-4, 4.4, 1.6, 2.6]], INK, 1.6);
      }
      this.flat(c, [[-13, -7], [-8, -9.6], [3.6, -2.6], [3, 1.4], [-5, -4.6], [-12, -3.6]], "#c2562a"); this.flat(c, roar || hurt ? [[18, -11], [13, -11.4], [6, -4], [6.8, -0.4], [12, -6.8], [17.6, -7]] : [[18.4, -9.4], [13, -10.4], [6, -3.4], [6.8, 0], [12, -6.4], [18, -6]], "#c2562a");
      this.line(c, [[6.4, 0.6], [10.4, 5.4, 8.6, 7.6], [6, 8.6, 3.4, 7.2]], cut, 2.2); this.line(c, [[1.8, 8], [-1.4, 6.4, 1.4, 4]], cut, 2);
      if (roar) { this.flat(c, [[-6, 9.4], [4, 6.8, 15, 9], [14, 16, 5, 17], [-4, 16.4, -6, 9.4]], "#3a0a14"); this.flat(c, [[-4.6, 9.6], [4, 7.6, 13.8, 9.2], [13, 11.4], [4, 10, -4, 11.8]], "#fffaf0"); } else {
        this.flat(c, [[-7, 13], [-4, 9.4, 4, 9.6], [12, 9.4, 15, 12.4], [14, 14.4], [4, 12, -5.6, 15.4]], "#0c1230"); this.flat(c, [[-3, 11], [4, 10, 12, 10.8], [12, 12.4], [4, 11.4, -3, 12.8]], "#fffaf0"); this.line(c, [[-2, 16], [4, 14.6, 9, 15.6]], cut, 1.6);
      }
      this.shape(c, [[-5.4, 14.6], [-4, 6.6], [-0.6, 13.4]], "#fffaf0", 1.8); this.shape(c, [[10, 10.4], [12.6, 17.6], [14, 10.2]], "#fffaf0", 1.8);      // one fang up, one down
      // hairline
      this.shape(c, [[-15, -3], [-16, -16, -6, -19], [4, -23, 14, -18], [20, -14, 19.4, -6], [15, -12, 4, -14.6], [-8, -14, -15, -3]], this.cel(-15, 0, 18, 0, "#6e2a14", "#a34a22", 0.36), 3); for (const [x, y, q] of [[-9, -11, -10], [-2, -14.4, -4], [5, -15, 4], [12, -13, 11]]) this.line(c, [[x, y], [q, -20]], "#54200f", 1.6);
      this.shape(c, [[-10, -21], [16, -21], [15, -25], [-9, -25]], gold, 2.8);
      // the braid over his left shoulder
      const sw = Math.sin(now * 1.2) * 0.05; this.at(c, -15, 6, -r.head * 0.7 - r.torso * 0.3 + sw + 0.16, () => { for (let i = 0; i < 5; i++) this.shape(c, [[-5 + i * 0.4, 3 + i * 8], [-8 + i * 0.5, 7 + i * 8, -4 + i * 0.4, 12 + i * 8], [4 - i * 0.4, 12 + i * 8], [8 - i * 0.5, 7 + i * 8, 5 - i * 0.4, 3 + i * 8]], i % 2 ? HAIR : "#a34a22", 2.8); this.shape(c, [[-4, 42], [4, 42], [5, 47], [-5, 47]], gold, 2.6); this.shape(c, [[-4, 47], [4, 47], [6, 54], [0, 60], [-6, 54]], HAIR, 2.8); });
    });
    if (thrown && out > 0.96) { for (const y of [-84, -74, -64]) cord(this, c, [[X - 21, y - 2], [X, y + 8, X + 20, y - 3]]); cord(this, c, [[X - 4, -60], [X - 8, -52, X - 5, -44]], 3.2); weight(this, c, X - 5, -45, 0.1); }
    // stone on stone
    if (slide && !still) for (const [x, q, i] of [[-60, 1, 0], [-48, 0.6, 1], [62, 0.8, 2], [50, 0.5, 3]]) { const e = (this.t * 7 + i * 0.27) % 1; this.ball(c, x - e * 26 * (atk < 0.3 ? 1 : -1), -4 - e * 12, (1 - e) * 8 * q + 0.6, "#b9a08c", 2.8); }
    c.restore();
  },
  /* Kurikara: straight, two edges, a dragon wound round it */
  weapon(c, x, y, a) {
    const now = calm() ? 0 : this.clock, fire = this.holds() ? (this.state === "attack" ? 1.5 : 1) : 1 - ramp(this.t, 0.2, 0.6), stuck = !this.holds() && this.t > 0.6;
    if (stuck) { c.save(); c.beginPath(); c.rect(-400, -500, 800, 478); c.clip(); }
    this.at(c, x, y, a, () => {
      if (fire > 0.05) for (const [q, l, s, i] of [[34, 15, -1, 0], [54, 17, -1, 1], [74, 15, -1, 2], [44, 12, 1, 3], [66, 13, 1, 4]]) { const w = l * fire * (0.85 + 0.2 * Math.sin(now * 9 + i * 2)); this.shape(c, [[q - 8, s * 2], [q - 2, s * (4 + w * 0.5), q + 14, s * (4 + w)], [q + 8, s * (3 + w * 0.3), q + 10, s * 2]], i % 2 ? AMBER : FIRE, 2.8); }
      const L = 92;
      this.shape(c, [[10, -5], [L - 18, -5.6], [L - 12, -7], [L, 0], [L - 12, 7], [L - 18, 5.6], [10, 5]], STEEL, 3.6); this.flat(c, [[10, 0.6], [L - 2, 0.4], [L - 12, 5.6], [L - 18, 4.2], [10, 3.6]], "#93a4c6"); this.line(c, [[14, 0], [L - 14, 0]], "#ffffff", 1.5);
      // dragon
      const g = "#17966a", lit = "#6fe0a4";
      for (const q of [24, 38, 52]) { this.shape(c, [[q - 5, 8], [q - 2, 9.4], [q + 9, -7], [q + 4, -9]], g, 2.8); this.line(c, [[q, 5], [q + 5, -5]], lit, 1.5); }
      this.shape(c, [[19, 7], [13, 13, 8, 10], [13, 9, 15, 4]], g, 2.6);
      this.shape(c, [[60, 8], [64, 11, 69, 6], [70, -4], [66, -9], [72, -8], [75, -4], [83, -3], [84, 1], [77, 2], [82, 5], [75, 7], [68, 13, 60, 12]], g, 2.8); dot(this, c, 74.6, -1.4, 1.5, "#ffe95c"); this.line(c, [[72, 9], [64, 10]], lit, 1.5);
      // three-pronged grip
      this.shape(c, [[-15, -3.6], [6, -3.6], [6, 3.6], [-15, 3.6]], "#7a2a1c", 3.2);
      const m = this.cel(0, -9, 0, 9, "#ffe07a", "#d98a1c", 0.52); this.shape(c, [[4, -11], [9, -7], [14, -7], [14, 7], [9, 7], [4, 11], [6, 0]], m, 3); this.shape(c, [[-13, -7], [-25, -8, -29, -2], [-23, -3], [-31, 0], [-23, 3], [-29, 2], [-25, 8, -13, 7]], m, 3);
    });
    if (stuck) { c.restore(); this.line(c, [[x - 11, -21], [x - 4, -23], [x + 3, -20]], INK, 3); }
    if (!this.holds() && this.t > 0.56) { this.ball(c, x, y + 1, 8, this.palette.skin, 3.6); for (const q of [-3, 0.4, 3.8]) this.line(c, [[x - 4, y + q], [x + 4, y + q + 1]], "#0f1838", 1.6); }      // he leans on it
  },
});
}
