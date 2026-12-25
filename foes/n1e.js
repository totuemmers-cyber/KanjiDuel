/* ============================================================
   Kanji Duel — two final bosses for the summit at sunrise: Yamata no Orochi and the Kirin
   Their poses carry extra numbers of their own; the engine blends them like the usual ones.
   ============================================================ */
"use strict";
{
const lerp = (a, b, e) => a + (b - a) * e;
const lerp2 = (a, b, e) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e)];
const more = (p, extra) => Object.assign(p, extra);
const num = (v, d) => (v === undefined || v !== v ? d : v);          // an extra number is missing while blending from another enemy
const wave = (f, speed, shift = 0) => (calm() ? 0 : Math.sin(f.clock * speed + shift));
const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
const soft = (l) => l.slice(1).map((p, j) => (j === l.length - 2 ? p : [p[0], p[1], (p[0] + l[j + 2][0]) / 2, (p[1] + l[j + 2][1]) / 2]));
const loop = (A, B) => { const q = B.slice().reverse(); return [A[0], ...soft(A), q[0], ...soft(q)]; };
/* n points on a curve that leaves p in direction a and arrives at q in direction b */
const bend = (p, a, q, b, n, k0 = 0.45, k1 = 0.45) => {
  const d = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [p[0] + Math.cos(a) * d * k0, p[1] + Math.sin(a) * d * k0], v = [q[0] - Math.cos(b) * d * k1, q[1] - Math.sin(b) * d * k1];
  return Array.from({ length: n }, (_, i) => { const t = i / (n - 1), s = 1 - t; return [0, 1].map((j) => s * s * s * p[j] + 3 * s * s * t * u[j] + 3 * s * t * t * v[j] + t * t * t * q[j]); });
};
/* side(k) of a bent tube: -1 = left of its direction, 1 = right, 0 = the middle; ws = half widths */
const tube = (pts, ws) => {
  const n = pts.length, N = pts.map((p, j) => { const a = pts[Math.max(0, j - 1)], b = pts[Math.min(n - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; });
  return (k, extra = 0) => pts.map((p, j) => { const w = ws[j] * k + extra; return [p[0] + N[j][0] * w, p[1] + N[j][1] * w]; });
};
/* a small puff of dust or cloud, by age 0-1 */
const puff = (f, c, x, y, e, k, col) => {
  if (f.mode !== "ink" || e <= 0 || e >= 1) return;
  c.globalAlpha = f.alpha * (1 - e) * 0.85;
  for (const [u, v, q] of [[-9, 0, 6], [0, -4, 8], [9, 0, 6]]) dot(f, c, x + u * k * (0.6 + e), y + v * k - e * 9 * k, q * k * (0.7 + e * 0.5), col);
  c.globalAlpha = f.alpha;
};

/* ===== Yamata no Orochi: one mountain of a body, eight necks =====
   Heads 0-4 stand behind, dark and simple; 5 is drunk, 6 is sly, 7 roars. Each pose lists for every head: x, y, pitch, jaw.
   hy = how high the body stands, nk = how much the necks are arched. */
const NECKS = [ // root on the body, direction there, the same when it has collapsed, facing, moment of the collapse, pace of the sway
  { p: [-14, -56], a: -2.6, z: 2.9, side: -1, at: 0.2, s: 1.1 }, { p: [-4, -62], a: -2.1, z: -2.7, side: 1, at: 0.42, s: 1.35 },
  { p: [12, -60], a: -1.6, z: -2.2, side: 1, at: 0.3, s: 0.95 }, { p: [26, -56], a: -1.2, z: -0.6, side: 1, at: 0.5, s: 1.25 },
  { p: [36, -48], a: -0.7, z: -0.3, side: 1, at: 0.14, s: 1.5 },
  { p: [4, -54], a: -1.8, z: -2.6, side: 1, at: 0.36, s: 0.8 }, { p: [22, -46], a: -1.5, z: -1.7, side: 1, at: 0.58, s: 1.15 }, { p: [40, -34], a: -0.9, z: -0.6, side: 1, at: 0.24, s: 1.4 },
];
const heads = (nk, list) => list.reduce((o, [x, y, a, j], i) => more(o, { ["x" + i]: x, ["y" + i]: y, ["a" + i]: a, ["j" + i]: j }), { nk });
const orochi = (hx, hy, lean, fx, bx, nk, list) => more(pose(hx, hy, lean, 0, 20, -60, 0, fx, 0, bx, 0, 0, 0), heads(nk, list));
const fir = (f, c, x, y, k, a) => f.at(c, x, y, a, () => {
  c.scale(k, k);
  f.shape(c, [[-2.4, 3], [-2.4, -8], [2.4, -8], [2.4, 3]], "#6b4426", 3);
  f.shape(c, [[0, -40], [8, -27], [4.6, -27], [11, -16], [6.4, -16], [14, -4], [-14, -4], [-6.4, -16], [-11, -16], [-4.6, -27], [-8, -27]], "#1f7a52", 3.4);
  f.flat(c, [[0, -38], [6, -28], [2, -28], [8.6, -17], [3, -17], [11, -5.4], [-1, -5.4], [1, -16], [-2, -27]], "#3fae6c");
});
const orochiHead = (f, c, x, y, side, a, jaw, mood, dead) => f.at(c, x, y, 0, () => {
  c.scale(side * 0.9, 0.9); c.rotate(a);
  const rim = f.mode === "rim", drunk = mood === "drunk", sly = mood === "sly", P = f.palette, green = P.robe, dark = "#168a47", j = jaw * 0.72, now = calm() ? 0 : f.clock;
  const m = (u, v) => [2 + (u - 2) * Math.cos(j) - (v - 6) * Math.sin(j), 6 + (u - 2) * Math.sin(j) + (v - 6) * Math.cos(j)];
  // horns, fin on the cheek
  const horn = (dx, col, k) => f.shape(c, [[dx + 3, -11], [dx - 9, -17, dx - 13, -36 * k], [dx - 27, -20, dx - 11, -4]], col, 3.4);
  if (!drunk) { horn(6, "#b98a4a", 1); }
  f.shape(c, [[-3, -6], [-27, -13], [-18, -3], [-32, 3], [-18, 7], [-25, 18], [-3, 13]], f.cel(-32, 0, -4, 0, "#ffb347", "#d8452e", 0.45), 3.4);
  f.line(c, [[-22, -10], [-8, -2]], "#8c1f1c", 1.8); f.line(c, [[-25, 3], [-9, 4]], "#8c1f1c", 1.8);
  // throat, tongue, lower jaw
  if (!rim) f.shape(c, [[0, 0], [33, 2], m(31, 7), m(0, 12)], "#6d1030", 3);
  if (dead || drunk) { const w = dead ? 0 : Math.sin(now * 2.2) * 2; f.shape(c, [m(12, 5), [m(26, 2)[0], m(26, 2)[1], m(35, 9)[0] + 3, m(35, 9)[1] + 3 + w], [m(38, 15)[0] + 3, m(38, 15)[1] + w * 1.4], [m(31, 15)[0], m(31, 15)[1] + w], [m(24, 9)[0], m(24, 9)[1], m(12, 9)[0], m(12, 9)[1]]], "#ff7fa0", 2.8); }
  else {
    const w = Math.sin(now * (sly ? 9 : 6)) * 2.4, q = m(30, 0), l = sly ? 15 : 9 + jaw * 6;
    f.shape(c, [m(8, 3), [m(20, -3)[0], m(20, -3)[1], q[0], q[1]], [q[0] + l * 0.5, q[1] + 2 + w * 0.4], [q[0] + l, q[1] - 3 + w], [q[0] + l * 0.6, q[1] + 4 + w * 0.6], [q[0] + l * 0.95, q[1] + 8 + w], [q[0] + l * 0.3, q[1] + 5 + w * 0.4], [m(20, 5)[0], m(20, 5)[1], m(8, 8)[0], m(8, 8)[1]]], "#ff4a6e", 2.4);
  }
  f.shape(c, [m(-9, 3), m(6, 6), m(30, 5), m(34, 7), [m(33, 13)[0], m(33, 13)[1], m(20, 15)[0], m(20, 15)[1]], [m(2, 19)[0], m(2, 19)[1], m(-10, 13)[0], m(-10, 13)[1]]], P.skin, 3.4);
  f.flat(c, [m(-8, 4), m(6, 7), m(30, 6.2), m(33, 7.6), m(22, 10), m(4, 12), m(-9, 9)], dark);
  for (const u of [12, 19, 26]) f.flat(c, [m(u - 2.6, 6.6), m(u, u > 24 ? -4 : 0.6), m(u + 2.6, 6.4)], "#fffbe6");
  if (!rim) f.shape(c, dead ? [m(4, 14), m(-6, 17), m(6, 17), m(14, 18), m(22, 13)] : [m(4, 16), m(2, 29), m(9, 22), m(12, 33), m(16, 21), m(20, 25), m(20, 14)], "#8fce5a", 2.8);        // mossy beard
  // skull and snout
  f.shape(c, [[-14, 9], [-21, -6, -10, -14], [2, -21, 13, -12], [19, -8, 26, -11], [35, -13, 38, -5], [40, 2, 34, 5], [20, 3, 8, 7], [-3, 15, -14, 9]], f.cel(-4, -16, 2, 10, green, dark, 0.62), 3.8);
  f.flat(c, [[-10, -11], [2, -18, 12, -11], [4, -13, -8, -7]], "#a6f59b"); f.flat(c, [[25, -9.6], [33, -11.4, 36, -5], [31, -8, 25, -7.4]], "#a6f59b");
  f.line(c, [[33.5, 4.6], [20, 3, 8, 7], [2, 10, -4, 8]], INK, 2.2);
  f.flat(c, [[33, 3], [31, 17], [27, 3.6]], "#fffbe6"); f.line(c, [[33.4, 4], [31, 17], [27, 4.2]], INK, 1.6); f.flat(c, [[20, 3.4], [18, 11], [15, 4.4]], "#fffbe6");
  f.flat(c, [[32, -6], [36, -5, 35, -1.6], [32, -2, 32, -6]], INK);
  for (const u of [18, 23]) f.line(c, [[u, -8], [u + 3, -4]], tint(dark, -0.5), 1.8);
  if (drunk) {
    dot(f, c, 9, 2, 5, "#ff8a9a"); f.line(c, [[6, 3.6], [8, 0]], "#c8374f", 1.4); f.line(c, [[10, 3.6], [12, 0]], "#c8374f", 1.4);
    if (dead) f.line(c, [[-2, -5], [4, 0, 11, -5]], INK, 3);
    else { f.flat(c, [[-3, -7], [6, -10, 13, -5], [7, 1, -1, -2]], INK); f.flat(c, [[-1, -5], [5, -4.4, 11, -4.4], [6, -0.6, 0.4, -2.6]], "#ffd9a0"); dot(f, c, 5, -3.6, 1.7, "#c3201c"); }
    f.line(c, [[-4, -10], [4, -14, 11, -10]], "#8fce5a", 3.2);
    // it wears the barrel it has emptied
    f.at(c, -5, -15, -0.32, () => {
      f.shape(c, [[-13, 2], [-17, -11, -13, -25], [0, -28, 13, -25], [17, -11, 13, 2], [0, 6, -13, 2]], f.cel(-15, 0, 15, 0, "#c79245", "#f4d892", 0.42), 3.6);
      f.line(c, [[-15, -19], [0, -15, 15, -19]], "#8a5a26", 2.6); f.line(c, [[-15, -3], [0, 1, 15, -3]], "#8a5a26", 2.6);
      dot(f, c, 3, -10, 6.4, "#d8322a"); f.line(c, [[0, -12], [6, -12]], "#fff3d0", 1.6); f.line(c, [[3, -13], [3, -6]], "#fff3d0", 1.6); f.line(c, [[0.4, -8], [5.6, -8]], "#fff3d0", 1.6);
    });
  } else {
    horn(-3, "#f2d9a0", 1.12); f.line(c, [[-9, -11], [-16, -20, -17, -32]], "#b98a4a", 1.8);
    f.flat(c, [[-8, -9], [5, -10, 17, -2.6], [12, 4, 2, 1.4], [-4, -1, -8, -9]], INK);
    if (dead) f.line(c, [[-3, -5], [4, 0.6, 12, -2]], "#8fce5a", 2.6);
    else {
      if (f.mode === "ink") { c.globalAlpha = f.alpha * (0.3 + wave(f, 3.4, x) * 0.08); dot(f, c, 5, -4, 11, "#ff3b22"); c.globalAlpha = f.alpha; }
      f.flat(c, sly ? [[-2, -5], [6, -5.4, 13, -1.8], [8, 1, 2, -1]] : [[-4, -7], [5, -8, 14, -2], [9, 2, 2, 0]], "#ff4326");
      f.flat(c, sly ? [[3, -4.6], [8, -4, 9, -1.4], [6, -0.6, 4, -1.6]] : [[3, -6.4], [9, -5.4, 10, -1.4], [6, -0.2, 3, -1.4]], "#ffe27a"); f.line(c, [[7, sly ? -4.4 : -6], [6.4, -0.8]], INK, 1.8);
    }
    if (!rim) f.shape(c, [[-10, -13], [3, -15, 18, -5], [20, -1], [8, -8, -8, -7]], "#8fce5a", 2.6);                     // mossy brow
  }
});
/* the heads behind: a shape, a horn, a burning eye */
const farHead = (f, c, x, y, side, a, jaw, k, dead) => f.at(c, x, y, 0, () => {
  c.scale(side * k, k); c.rotate(a);
  const j = jaw * 0.6, m = (u, v) => [2 + (u - 2) * Math.cos(j) - (v - 5) * Math.sin(j), 5 + (u - 2) * Math.sin(j) + (v - 5) * Math.cos(j)];
  f.shape(c, [[6, -10], [-7, -17, -10, -34], [-25, -18, -10, -3]], "#8d6a4c", 4.6);
  f.shape(c, [[-3, -5], [-25, -10], [-17, 0], [-28, 8], [-3, 12]], "#96342f", 4.6);
  if (f.mode !== "rim") f.shape(c, [[0, 0], [31, 1], m(29, 6), m(0, 10)], "#4a0c28", 4);
  if (dead) f.shape(c, [m(14, 4), [m(28, 3)[0], m(28, 3)[1], m(38, 12)[0], m(38, 12)[1]], m(30, 13), m(14, 9)], "#c25478", 3.4);
  f.shape(c, [m(-9, 3), m(6, 6), m(31, 5), [m(30, 13)[0], m(30, 13)[1], m(18, 14)[0], m(18, 14)[1]], [m(0, 17)[0], m(0, 17)[1], m(-10, 10)[0], m(-10, 10)[1]]], "#8f2230", 4.4);
  f.shape(c, [[-14, 8], [-20, -7, -9, -14], [3, -20, 13, -11], [20, -8, 26, -11], [36, -11, 37, -3], [38, 4, 33, 5], [20, 3, 8, 7], [-3, 14, -14, 8]], f.cel(0, -16, 4, 10, "#1f7f52", "#125a41", 0.5), 4.8);
  f.flat(c, [[32, 4], [30, 14], [26, 4]], "#e6dcb8"); f.flat(c, [[18, 4], [16, 10], [13, 5]], "#e6dcb8");
  f.flat(c, [[-6, -8], [6, -8, 16, -2], [8, 3, -6, -8]], INK);
  if (dead) f.line(c, [[-2, -4], [5, 0, 11, -3]], "#4c9a6a", 2.8); else f.flat(c, [[-2, -6], [6, -6, 13, -2], [7, 1, -2, -6]], "#ff5230");
});

defineFoe({
  id: "orochi", level: "n1", temper: "heavy", name: "大蛇", sub: "OROCHI · THE EIGHT-HEADED", call: "IT", size: 1.14,
  intro: "Eight heads, eight valleys long, firs on its back. Seven of them have read this kanji. The eighth found the sake, and is the most confident of all.",
  colors: { foe: "#3ddc55", deep: "#0f6a34", glow: "#d8ffc0", slab: "#0d5136", under: "#7c1424", name: "#e9ffc8" },
  palette: { robe: "#3ddc55", trim: "#f2d9a0", skin: "#d8303a", helm: "#0f5a3c", crest: "#ff4326", cloth: "#8fce5a" },
  crest: [
    { fill: "#ff9a3c", d: "M22 46-2 34 10 52-6 62 12 70 6 86 28 78ZM78 46 102 34 90 52 106 62 88 70 94 86 72 78Z" },
    { fill: "#f2d9a0", stroke: "#140d1c", "stroke-width": "2.4", d: "M38 24Q14 18 16-18 26 0 48 10ZM62 24Q86 18 84-18 74 0 52 10Z" },
    { fill: "#3ddc55", stroke: "#140d1c", "stroke-width": "2.6", d: "M50 4Q78 8 80 36 80 52 70 62L64 86 50 96 36 86 30 62Q20 52 20 36 22 8 50 4Z" },
    { fill: "#168a47", d: "M50 6Q77 9 79 36 79 52 69 62L63 85 50 94Z" },
    { fill: "#8fce5a", stroke: "#140d1c", "stroke-width": "2", d: "M16 26 34 28 48 44 46 52 30 42ZM84 26 66 28 52 44 54 52 70 42Z" },
    { fill: "#140d1c", d: "M20 38 47 53 43 65 27 58ZM80 38 53 53 57 65 73 58Z" },
    { fill: "#ff4326", d: "M25 45 44 55 41 62 30 56ZM75 45 56 55 59 62 70 56Z" },
    { fill: "#ffe27a", d: "M34 50 40 53 38 59 35 57ZM66 50 60 53 62 59 65 57Z" },
    { fill: "#140d1c", d: "M40 68 46 72 42 74ZM60 68 54 72 58 74Z" },
    { fill: "#6d1030", d: "M32 72 50 79 68 72 62 87 50 95 38 87Z" },
    { fill: "#fffbe6", d: "M35 74 43 77 40 90ZM65 74 57 77 60 90Z" },
    { fill: "#ff4a6e", d: "M47 84H53V94L59 103 50 98 41 103 47 94Z" },
  ],
  build: { leg: [30, 30], arm: [20, 20], spine: 40, neck: 10, chains: [], gap: 146, size: 1, hop: 5 },
  poses: {
    idle:   orochi(-16, -60, 0, 44, -84, 0.9, [[-90, -112, 0.1, 0.25], [-60, -154, 0.12, 0.3], [-10, -172, 0.05, 0.15], [44, -166, 0.2, 0.4], [92, -126, 0.3, 0.2], [-20, -120, 0.1, 0.4], [40, -128, 0.2, 0.05], [76, -76, 0.02, 0.8]]),
    coil:   orochi(-24, -54, -0.1, 38, -92, 1.3, [[-104, -96, 0, 0.4], [-84, -138, 0.1, 0.5], [-38, -164, 0.15, 0.4], [12, -166, 0.25, 0.6], [54, -142, 0.25, 0.6], [-52, -104, 0.05, 0.4], [0, -126, 0.2, 0.35], [38, -88, 0.15, 0.5]]),
    dash:   orochi(-10, -56, 0.12, 52, -84, 0.5, [[-94, -110, 0, 0.4], [-60, -148, 0.1, 0.6], [-6, -168, 0.2, 0.5], [42, -162, 0.2, 0.8], [80, -146, 0.2, 1], [-20, -120, 0.1, 0.5], [60, -118, 0.1, 1], [76, -76, 0, 1]]),
    strike: orochi(-4, -56, 0.16, 58, -80, 0.3, [[-86, -114, 0.1, 0.5], [-46, -154, 0.2, 0.7], [8, -174, 0.3, 0.6], [56, -170, 0.35, 0.8], [98, -150, 0.5, 1], [-10, -122, 0.15, 0.7], [106, -108, 0.25, 0.95], [112, -64, -0.02, 0.95]]),
    follow: orochi(-4, -54, 0.18, 58, -80, 0.35, [[-86, -112, 0.1, 0.3], [-46, -150, 0.2, 0.3], [8, -170, 0.3, 0.3], [56, -164, 0.4, 0.4], [102, -138, 0.6, 0.1], [-10, -118, 0.15, 0.4], [108, -98, 0.35, 0.08], [114, -57, 0.05, 0.06]]),
    hit:    orochi(-28, -56, -0.14, 34, -94, 1.2, [[-112, -96, -0.5, 0.8], [-92, -140, -0.7, 0.8], [-48, -168, -0.7, 0.9], [2, -166, -0.6, 0.9], [52, -138, -0.7, 0.9], [-56, -108, -0.5, 0.9], [0, -124, -0.6, 0.8], [42, -80, -0.7, 0.9]]),
    win:    orochi(-16, -64, -0.04, 44, -84, 0.9, [[-92, -118, -0.4, 0.8], [-62, -160, -0.4, 0.8], [-12, -178, -0.35, 0.7], [42, -174, -0.3, 0.8], [92, -142, -0.35, 0.7], [-24, -124, -0.35, 0.9], [38, -130, 0.1, 0.25], [76, -88, -0.45, 0.9]]),
    fall:   orochi(-64, -46, 0, 86, -14, 0, [[-142, -12, 0.02, 0.3], [-118, -28, 0.3, 0.4], [-80, -66, 0.35, 0.4], [24, -26, 0.35, 0.4], [62, -12, 0.02, 0.3], [-106, -16, 0.02, 0.3], [-34, -16, 0.03, 0.3], [32, -16, 0, 0.36]]),
  },
  draw(c, S) {
    const { r, P } = S, K = POSES.orochi, t = this.t, over = this.state === "defeat", dark = "#168a47", deep = P.helm, moss = P.cloth;
    const alive = this.state === "idle" || this.state === "win" ? 1 : 0.35, e = (at, len) => (over ? clamp((t - at) / len, 0, 1) : 0);
    c.save();
    if (over) c.rotate(-r.tilt);                                                      // the mountain does not topple, only its necks do
    c.translate(0, -r.lift);                                                          // and it does not hop either
    const sink = e(0.3, 0.6), hx = over ? lerp(r.hx, K.fall.hx, sink * 0.6) : r.hx, tall = lerp(over ? 58 : -r.hy, 46, sink * sink) / 60, lean = over ? lerp(r.torso, 0, sink) : r.torso;
    const onBody = ([x, y]) => [hx + x - y * lean * 0.9, y * tall];
    const H = NECKS.map((n, i) => {
      const k = (o, d) => ["x", "y", "a", "j"].map((q) => num(o[q + i], K.idle[q + i])), go = e(n.at, 0.32), f = go * go, back = go >= 1 ? Math.sin(clamp((t - n.at - 0.32) / 0.12, 0, 1) * Math.PI) * 5 : 0;
      let h = k(r);
      if (over) { const a = k(K.hit), b = k(K.fall), w = clamp((t - 0.1) / 0.08, 0, 1); h = h.map((v, q) => lerp(v, lerp(a[q], b[q], f), w)); h[1] -= back; }
      const s = alive * (1 - f);
      return { n, i, f, go, x: h[0] + wave(this, n.s, i * 1.9) * 4 * s, y: h[1] + wave(this, n.s * 1.6, i * 2.7) * 3 * s, a: h[2] + wave(this, n.s * 1.3, i) * 0.07 * s, j: clamp(h[3] + wave(this, n.s * 2, i * 1.3) * 0.08 * s, 0, 1), dead: go >= 1 };
    });
    const neck = ({ n, i, f, x, y, a }, w0, w1) => {
      const from = onBody(n.p), arch = num(r.nk, 0.9) * (i === 7 ? 0.35 : 1) * (1 - f), aim = n.side > 0 ? a - arch : Math.PI - a + arch, back = [x - Math.cos(aim) * 5, y - Math.sin(aim) * 5 + 2];
      let da = n.z - n.a; da = Math.atan2(Math.sin(da), Math.cos(da));
      const N = i > 4 ? 10 : 7, pts = bend(from, n.a + lean + da * f, back, aim, N, 0.5, 0.42);
      return tube(pts, pts.map((_, j) => lerp(w0, w1, Math.pow(j / (N - 1), 0.7))));
    };
    if (this.state === "attack" && !calm()) for (const [x, d] of [[-84, 0.1], [-100, 0.14], [66, 0.16], [80, 0.2], [-116, 0.2]]) puff(this, c, x, -6, (t - d) / 0.22, 1.4, "#e8c9a0");
    /* tail, then the five necks behind */
    const tw = wave(this, 1.6) * 5 * (1 - sink), tail = tube(bend([hx - 30, -14], Math.PI, [hx - 84 + tw, lerp(-66, -6, sink)], lerp(-1.1, -2.9, sink), 9, 0.9, 0.7), [16, 16, 15, 14, 12, 10, 8, 5, 0.8]);
    this.shape(c, loop(tail(-1), tail(1)), dark); this.flat(c, loop(tail(-1), tail(-0.2)), P.skin);
    for (const h of [H[2], H[1], H[3], H[0], H[4]]) {
      const T = neck(h, 12.5, 7.6), s = h.n.side;
      this.shape(c, loop(T(-1), T(1)), "#17694a"); this.flat(c, loop(T(s * 0.3), T(s)), "#7c2030");
      const A = T(s * 0.3), B = T(s * 0.96); for (let j = 1; j < A.length; j++) this.line(c, [A[j], B[j]], "#3d0f22", 1.8);
      farHead(this, c, h.x, h.y, s, h.a, h.j, 0.78, h.dead);
    }
    /* the mountain */
    this.at(c, hx, 0, 0, () => {
      c.transform(1, 0, -lean * 0.9, tall, 0, 0);
      const nod = lean * 0.8 + sink * 0.12;
      this.shape(c, [[-66, 0], [-92, -30, -70, -56], [-54, -82, -26, -78], [16, -74, 44, -48], [62, -22, 56, 0]], this.cel(0, -78, 0, 0, dark, deep, 0.66), 4.4);
      this.flat(c, [[46, -44], [59, -22, 54, -2], [24, -2], [42, -24, 28, -58], [38, -56, 46, -44]], P.skin);
      for (const y of [-42, -32, -22]) this.line(c, [[36 + (y + 42) * 0.1, y - 2], [48, y + 4, 55 + (y + 42) * 0.1, y]], "#7a1020", 2);
      for (const [x, y] of [[-62, -32], [-46, -34], [-30, -36], [-14, -36], [2, -38], [18, -38]]) this.line(c, [[x - 7, y - 3], [x, y + 8, x + 7, y - 3]], "#2fb75a", 2.4);
      if (this.mode !== "rim") this.shape(c, [[-74, -44], [-72, -58, -58, -68], [-46, -80, -26, -78], [4, -76, 30, -61], [24, -48], [16, -58], [6, -44], [-4, -58], [-16, -44], [-24, -56], [-34, -40], [-44, -54], [-52, -36], [-60, -48], [-70, -32]], this.cel(0, -78, 0, -36, moss, "#5fa544", 0.5), 3.2);
      for (const [x, y, k] of [[-28, -74, 0.9], [-70, -52, 0.85], [-52, -66, 1.15]]) fir(this, c, x, y, k, -nod - (x + 40) * 0.003);
      // somebody once built a shrine up there
      if (this.mode !== "rim") this.at(c, -33, -57, -nod - 0.05, () => {
        for (const q of [-1, 1]) this.shape(c, [[q * 7.4, 1], [q * 6, -14], [q * 3, -14], [q * 3.6, 1]], "#e2382c", 2.6);
        this.line(c, [[-8, -8.4], [8, -8.4]], INK, 5); this.line(c, [[-8, -8.4], [8, -8.4]], "#e2382c", 2.4);
        this.shape(c, [[-12, -19], [0, -15, 12, -19], [11, -14], [0, -11.4, -11, -14]], "#ff5a3c", 2.6);
      });
    });
    /* the coil it lies on */
    this.at(c, hx, 0, 0, () => {
      const w = lean * 14;
      this.shape(c, [[-76, -15], [-82, -38, -58, -34], [-6, -20, 40 + w, -32], [74 + w, -39, 76 + w, -16], [75 + w, 0, 54 + w, 0], [-54, 0], [-74, 1, -76, -15]], this.cel(0, -34, 0, 0, P.robe, dark, 0.5), 4.4);
      this.flat(c, [[-73, -13], [-56, -13], [-4, -4, 42 + w, -12], [66 + w, -16, 73 + w, -12], [72 + w, -1.6, 54 + w, -1.6], [-54, -1.6], [-70, -1, -73, -13]], P.skin);
      for (let x = -62, k; x < 70; x += 12) { k = Math.pow((x + 4) / 66, 2); this.line(c, [[x + w * 0.5, -7 - k * 5], [x - 3 + w * 0.5, -1.6]], "#7a1020", 1.8); }
      for (let x = -62, k = 0, y; x < 66; x += 13, k++) { y = (k % 2 ? -18.5 : -14) - Math.pow((x + 4) / 66, 2) * 8; this.line(c, [[x - 6 + w * 0.5, y - 3], [x + w * 0.5, y + 6, x + 6 + w * 0.5, y - 3]], "#0f7a3e", 2.2); }
      this.line(c, [[-66, -30], [-20, -21, 10, -23.6]], "#a6f59b", 2.4);
    });
    /* the three in front */
    if (!calm()) for (const h of H) if (over && h.go >= 1) puff(this, c, h.x + 30, -4, (t - h.n.at - 0.32) / 0.3, 1.4, "#e8c9a0");
    for (const h of over ? [H[7], H[5], H[6]] : [H[5], H[6], H[7]]) {
      const w0 = h.i === 7 ? 17 : 15.5, T = neck(h, w0, 10), L = T(-1, -1), fin = [];
      const crest = T(-1, -8); for (let j = 1; j < L.length - 1; j++) fin.push(L[j], lerp2(crest[j], crest[Math.max(0, j - 1)], 0.45));
      this.shape(c, [L[0], ...fin, L[L.length - 1], ...T(0).reverse()], "#ff9a3c", 3);
      this.shape(c, loop(T(-1), T(1)), P.robe); this.flat(c, loop(T(-0.1), T(0.5)), dark); this.flat(c, loop(T(0.38), T(1)), P.skin);
      const A = T(0.38), B = T(0.97), M = T(-0.55), Q = T(0.12); this.line(c, [A[0], ...soft(A)], INK, 2);
      for (let j = 1; j < A.length; j++) this.line(c, [A[j], B[j]], "#7a1020", 2);
      for (let j = 1; j < A.length - 1; j++) if (j % 2) this.line(c, [M[j], lerp2(M[j + 1], Q[j + 1], 0.45), Q[j]], "#0f7a3e", 2.2);
      // a collar of moss where the neck grows out of the mountain
      if (this.mode === "rim") { orochiHead(this, c, h.x, h.y, 1, h.a, h.j, h.i === 5 ? "drunk" : h.i === 6 ? "sly" : "roar", h.dead || this.state === "hit"); continue; }
      const root = onBody(h.n.p); this.at(c, root[0], root[1], (h.n.a + Math.PI / 2) * 0.6 + lean, () => this.shape(c, [[-19, -3], [-9, -9, 0, -7], [10, -9, 19, -3], [22, 9], [14, 6], [11, 18], [3, 9], [-3, 20], [-9, 9], [-16, 15], [-22, 6]], this.cel(0, -9, 0, 18, moss, "#5fa544", 0.5), 3.2));
      orochiHead(this, c, h.x, h.y, 1, h.a, h.j, h.i === 5 ? "drunk" : h.i === 6 ? "sly" : "roar", h.dead || this.state === "hit");
    }
    if (this.mode === "ink" && !calm()) {
      if (!over) for (const k of [0, 0.5]) {                                          // hiccups
        const q = (this.clock * 0.45 + k) % 1, h = H[5]; c.globalAlpha = this.alpha * (1 - q);
        c.beginPath(); c.arc(h.x + 38 + Math.sin(q * 9) * 3, h.y - 8 - q * 26, 2 + q * 2.6, 0, Math.PI * 2); c.strokeStyle = "#fff3d0"; c.lineWidth = 1.8; c.stroke();
        c.globalAlpha = this.alpha;
      }
      if (this.state === "attack" && t > 0.1 && t < 0.42) {
        if (t > 0.2) {                                                                  // poison flies from the jaws
          const q = clamp((t - 0.2) / 0.2, 0, 1); c.globalAlpha = this.alpha * (1 - q);
          for (const [x, y, u, v] of [[132, -60, 30, 24], [136, -78, 40, -10], [128, -100, 26, -34], [122, -122, 12, -44], [120, -46, 10, 40], [140, -92, 46, 6]]) this.ball(c, x + u * q, y + v * q + q * q * 20, 4.6 - q * 2, "#c8ff4a", 2.4);
          c.globalAlpha = this.alpha;
        }
      }
    }
    c.restore();
  },
});

/* ===== Kirin: the gentle holy beast; its hooves never touch the ground =====
   The numbers of a pose mean here: f = near front hoof, w = far front hoof, b = near hind hoof, o = far hind hoof, torso = the back (1.57 = level),
   head = pitch of the skull; kx, ky = the head seen from the withers, tl = angle of the tail, go = mane blown back, ring = the thunder ring. */
const beast = (extra, ...n) => more(pose(...n), extra);
/* one tongue of stylised flame that ends in a curl, along +x */
const flame = (f, c, x, y, a, l, w, col, lite, side = 1) => f.at(c, x, y, a, () => {
  c.scale(1, side);
  f.shape(c, [[0, -w], [l * 0.45, -w * 1.5, l * 0.78, -w * 0.3], [l * 1.02, w * 0.5, l, -w * 1.1], [l * 1.24, w * 0.5, l * 0.94, w * 1.3], [l * 0.5, w * 2, 0, w], [-w * 1.5, 0, 0, -w]], col, 3.2);
  if (lite) f.flat(c, [[0, -w * 0.5], [l * 0.42, -w * 0.9, l * 0.74, w * 0.2], [l * 0.9, w * 0.7, l, w * 0.2], [l * 0.92, w * 1.2, l * 0.7, w * 0.9], [l * 0.4, w * 0.4, 0, w * 0.2]], lite);
});
/* the little swirling cloud under a hoof */
const cloud = (f, c, x, y, k, turn) => f.at(c, x, y, 0, () => {
  c.scale(k, Math.abs(k));
  f.shape(c, [[-12, 6], [-19, 5, -18, -1], [-16, -7, -9, -4], [-6, -10, 2, -7], [9, -10, 12, -3], [19, -4, 18, 2], [17, 7, 10, 6]], "#eafff6", 3);
  f.flat(c, [[-15, 2], [0, 6, 16, 1], [16, 6, 10, 5], [-12, 5]], "#9fe6d2");
  f.line(c, [[-13, 1], [-13, -4, -8, -2], [-5, 1, -9, 2]], "#4fc3a6", 1.8); f.line(c, [[4, 2], [4, -5, 10, -3], [14, 1 + turn, 9, 2]], "#4fc3a6", 1.8);
});
const tomoe = (f, c, x, y, a, k) => f.at(c, x, y, a, () => {
  c.scale(k, k);
  f.shape(c, [[-6, 0], [-6, -7, 1, -7], [8, -6, 8, 2], [7, 12, -5, 15], [2, 9, 1, 6], [-6, 6, -6, 0]], "#ffd34d", 3.4); dot(f, c, 1, -0.6, 2.4, "#fffbe0");
});
/* its head: half dragon, half deer, facing +x */
const kirinHead = (f, c, { asleep, z, go, hurt, glad }) => {
  const P = f.palette, pearl = P.robe, shade = P.skin, gold = P.trim, coral = P.cloth, mint = P.crest;
  const antler = (dx, col, low, k) => f.at(c, dx, -11, 0, () => {
    c.scale(k, k);
    const horn = (p, a, q, b, w) => { const T = tube(bend(p, a, q, b, 6), [w, w * 0.96, w * 0.86, w * 0.7, w * 0.5, 0.4]); f.shape(c, loop(T(-1), T(1)), col, 3.2); f.flat(c, loop(T(-0.15), T(-1)), low); };
    horn([-6, -12], -0.6, [9, -33], -2.0, 3.2); horn([-17, -25], -1.2, [-13, -48], -1.9, 3.2); horn([0, 3], -1.7, [-44, -40], -1.9, 4.6);
    f.ball(c, 0, 1, 4.6, low, 3);
  });
  antler(6, "#c98f35", "#94631f", 0.94);
  // beard and jaw
  const s = z * 0.05;
  for (const [x, y, a, l] of [[0, 11, 2.1, 20], [8, 12, 1.8, 24], [15, 12, 1.45, 19]]) flame(f, c, x, asleep ? 9 : y, asleep ? 3.0 - x * 0.012 : a + s, l, 3.8, x === 8 ? coral : "#e85a3a", x === 8 ? "#ffc08a" : null, -1);
  f.shape(c, [[-6, 5], [10, 8, 30, 5], [33, 9, 27, 12], [12, 16, -4, 13]], shade, 3.4);
  // ear
  f.at(c, -7, -8, -2.75 + (asleep || hurt ? -0.3 : wave(f, 1.1) > 0.94 ? 0.3 : 0), () => { f.shape(c, [[0, -5], [14, -9, 24, 0], [12, 7, 0, 5]], pearl, 3.2); f.flat(c, [[3, -1], [13, -4, 19, 0], [11, 4, 3, 2]], "#ff9d8a"); });
  // skull and muzzle
  f.shape(c, [[-13, 9], [-17, -5, -8, -13], [2, -18, 12, -11], [20, -6, 26, -8], [34, -11, 38, -4], [41, 3, 34, 6], [22, 6, 10, 9], [-2, 15, -13, 9]], f.cel(-2, -16, 4, 14, pearl, shade, 0.66), 3.8);
  f.shape(c, [[24, -8], [31, -14, 37, -6], [31, -5, 24, -8]], mint, 2.6);
  f.flat(c, [[33, -3.6], [37, -3, 36, 0.4], [32.6, 0, 33, -3.6]], INK);
  f.line(c, [[34, 5.6], [22, 6, 12, 8.4], [8, 8, 6, 4.6]], INK, 2.2);
  for (const [x, y] of [[-8, 4], [-2, 7], [-10, -3], [-4, 1]]) f.line(c, [[x - 3, y - 2], [x, y + 3, x + 3, y - 2]], "#3cc7a4", 2);
  // calm eye under long lashes
  if (asleep || hurt || glad) { f.line(c, hurt ? [[1, -6], [9, -2], [2, 1]] : [[0, -4], [6, 2, 13, -3]], INK, 2.8); if (!hurt) { f.line(c, [[0, -4], [-3, -2]], INK, 1.8); f.line(c, [[2.4, -1.4], [0.4, 1]], INK, 1.8); } }
  else {
    f.flat(c, [[-5, -3], [4, -14, 16, -2], [9, 7, -5, -3]], INK); f.flat(c, [[-2, -3], [5, -9, 14, -2], [8, 4.4, -2, -3]], "#fffdf0");
    dot(f, c, 7, -2.6, 4.4, "#1c8f7c"); dot(f, c, 7.4, -2.4, 2.4, INK); dot(f, c, 5.6, -4.4, 1.3, "#ffffff");
    f.flat(c, [[-5, -3.4], [4, -14, 16, -2.6], [6, -9.6, -5, -3.4]], "#7fd9c0"); f.line(c, [[-5, -3], [5, -9.4, 15.6, -2.4]], INK, 2.4); f.line(c, [[-4, -4.4], [-8, -5]], INK, 1.8);
  }
  // brow flame, forehead jewel, near antler, forelock
  
  antler(-1, "#ffe07a", "#eda62c", 1.08);
  flame(f, c, -4, -12, 3.0 + s, 21, 4.4, coral, "#ffc08a", -1); flame(f, c, 4, -13, 3.35 + s, 17, 3.8, "#e85a3a", null, -1);
  // whiskers
  const w = asleep ? [[33, 3], [40, 11, 50, 9], [53, 8, 51, 3]] : [[33, 2], [44, 6 + z, 42 - go * 8, 17 + z * 2], [40 - go * 12, 28 + z * 2, 49 - go * 30, 31 + z * 2]]; f.line(c, w, INK, 4.4); f.line(c, w, gold, 2.2);
};
defineFoe({
  id: "kirin", level: "n1", temper: "quick", name: "麒麟", sub: "KIRIN · THE GENTLE THUNDER", call: "IT", size: 1.14,
  intro: "It walks on small clouds so as not to bend a single blade of grass. You are not grass. It is sorry about that, and lowers its antlers.",
  colors: { foe: "#5fe3c0", deep: "#1b7d6c", glow: "#fff3cf", slab: "#176358", under: "#a83c3a", name: "#fff3cf" },
  palette: { robe: "#fff4df", trim: "#ffc93f", skin: "#d9c6d6", helm: "#1c8f7c", crest: "#5fe3c0", cloth: "#ff7a5c" },
  crest: [
    { fill: "#ff7a5c", stroke: "#140d1c", "stroke-width": "2.4", d: "M50 6Q26-2 18 16 6 16 4 30 10 26 14 30 0 42 4 58 10 50 16 52 8 70 18 82 22 70 30 74H70Q78 70 82 82 92 70 84 52 90 50 96 58 100 42 86 30 90 26 96 30 94 16 82 16 74-2 50 6Z" },
    { fill: "none", stroke: "#140d1c", "stroke-width": "9", "stroke-linecap": "round", d: "M40 18Q34 0 20-14M35 4Q24 4 14 0M60 18Q66 0 80-14M65 4Q76 4 86 0" },
    { fill: "none", stroke: "#ffc93f", "stroke-width": "5", "stroke-linecap": "round", d: "M40 18Q34 0 20-14M35 4Q24 4 14 0M60 18Q66 0 80-14M65 4Q76 4 86 0" },
    { fill: "#fff4df", stroke: "#140d1c", "stroke-width": "2.4", d: "M50 14Q74 14 76 38 76 50 68 58L66 78Q62 92 50 92 38 92 34 78L32 58Q24 50 24 38 26 14 50 14Z" },
    { fill: "#d9c6d6", d: "M50 15Q73 15 75 38 75 50 67 58L65 78Q61 91 50 91Z" },
    { fill: "#5fe3c0", stroke: "#140d1c", "stroke-width": "1.8", d: "M50 18 60 30 50 46 40 30Z" },
    { fill: "#ff7a5c", stroke: "#140d1c", "stroke-width": "1.8", d: "M44 46Q34 34 20 34 26 38 26 43 36 42 44 50ZM56 46Q66 34 80 34 74 38 74 43 64 42 56 50Z" },
    { fill: "#140d1c", d: "M27 49Q36 45 45 55 36 61 27 49ZM73 49Q64 45 55 55 64 61 73 49Z" },
    { fill: "#5fe3c0", d: "M32 51Q38 50 41 55 36 57 32 51ZM68 51Q62 50 59 55 64 57 68 51Z" },
    { fill: "#5fe3c0", stroke: "#140d1c", "stroke-width": "1.8", d: "M34 70Q36 58 50 60 64 58 66 70 60 78 50 72 40 78 34 70Z" },
    { fill: "#140d1c", d: "M39 66 46 68 41 71ZM61 66 54 68 59 71Z" },
    { fill: "none", stroke: "#140d1c", "stroke-width": "2.4", "stroke-linecap": "round", d: "M42 83Q50 87 58 83" },
    { fill: "#ff7a5c", stroke: "#140d1c", "stroke-width": "1.8", d: "M42 90Q50 94 58 90L55 100 50 106 45 100Z" },
  ],
  build: { leg: [34, 33], arm: [35, 36], spine: 66, neck: 20, chains: [], gap: 128, size: 1, hop: 30 },
  poses: {
    idle:   beast({ kx: 31, ky: -46, tl: 2.5, go: 0, ring: 0 }, -44, -82, 1.42, 0.3, 20, -13, 0, 52, -38, -66, -13, -34, -13),
    coil:   beast({ kx: 14, ky: -42, tl: 2.2, go: 0.2, ring: 0.5 }, -40, -64, 0.76, 0.62, 48, -96, 0, 36, -64, -46, -13, -18, -13),
    dash:   beast({ kx: 40, ky: -26, tl: 3.2, go: 1, ring: 1 }, -34, -86, 1.5, 0.7, 94, -84, 0, 100, -62, -108, -52, -96, -32),
    strike: beast({ kx: 34, ky: -20, tl: 3.0, go: 0.9, ring: 1 }, -30, -80, 1.2, 1.2, 104, -88, 0, 103, -58, -84, -32, -58, -16),
    follow: beast({ kx: 36, ky: -10, tl: 2.8, go: 0.7, ring: 0.8 }, -28, -74, 1.36, 1.3, 102, -64, 0, 94, -36, -78, -20, -54, -13),
    hit:    beast({ kx: 2, ky: -46, tl: 2.3, go: 0.1, ring: 0 }, -48, -72, 1.02, -0.35, 44, -60, 0, 24, -30, -62, -13, -36, -13),
    win:    beast({ kx: 22, ky: -51, tl: 2.4, go: 0, ring: 0.9 }, -44, -82, 1.32, 0.1, 20, -13, 0, 50, -54, -62, -13, -34, -13),
    fall:   beast({ kx: 44, ky: 25, tl: 3.12, go: 0, ring: 0 }, -96, -22, 1.34, 0.05, -4, -5, 0, 32, -5, 12, -5, -50, -5),
  },
  draw(c, S) {
    const { r, P, B, spine } = S, K = POSES.kirin.idle, over = this.state === "defeat", lie = over ? clamp(-r.tilt / 1.45, 0, 1) : 0, asleep = lie > 0.8, pearl = P.robe, shade = P.skin, far = "#c3aec6", farDark = "#a08aa8", mint = P.crest, sea = P.helm, gold = P.trim, coral = P.cloth, hot = "#ffc08a";
    const v = (k) => num(r[k], K[k]), go = v("go"), ring = v("ring"), z = wave(this, 2.2), now = calm() ? 0 : this.clock;
    // grass it would never step on; it stays where it is when the beast flies off
    c.save(); c.rotate(-r.tilt); c.translate(-this.offset(r), -r.lift);
    for (const [x, a, k] of [[56, 0, 0.9], [61, 0.35, 0.72], [51, -0.35, 0.64]]) this.at(c, x, 0, a + z * 0.05, () => this.shape(c, [[-2.2 * k, 1], [-2, -9, 1.5 * k, -17 * k], [3 * k, -8, 2.2 * k, 1]], "#7fd04e", 2.6));
    this.ball(c, 57 + z * 0.6, -17, 3.3, "#fffdf0", 2.6); dot(this, c, 57 + z * 0.6, -17, 1.4, gold);
    c.restore();
    c.save();
    if (over) { c.rotate(-r.tilt); c.translate(0, -r.lift * lie); }
    // ring of light with thunder commas
    if (ring > 0.02) {
      const o = spine(0, 34), k = 0.6 + ring * 0.4;
      this.at(c, o[0], o[1], 0, () => {
        c.scale(k, k);
        if (this.mode === "ink") {
          c.globalAlpha = this.alpha * ring * 0.22; dot(this, c, 0, 0, 80, "#fff3b0"); dot(this, c, 0, 0, 62, "#fff3b0"); c.globalAlpha = this.alpha * ring;
          for (const [w, col] of [[7, "#ffd34d"], [2.6, "#fffdf0"]]) { c.beginPath(); c.arc(0, 0, 80, 0, Math.PI * 2); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
        }
        c.globalAlpha = this.alpha * Math.min(1, ring * 1.2);
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + now * 1.4; tomoe(this, c, Math.cos(a) * 80, Math.sin(a) * 80, a + 0.4, 1.05); }
        c.globalAlpha = this.alpha;
      });
    }
    /* legs: thigh, shin, cannon bone, golden hoof on its cloud */
    const hoof = (p, a, dim) => {
      if (lie < 0.5) cloud(this, c, p[0] + 1, p[1] + 7, dim ? 0.8 : 0.94, z);
      this.at(c, p[0], p[1], a, () => {
        this.shape(c, [[-5, -9], [-8, 2], [10, 2], [8, -3, 4, -9]], this.cel(-8, 0, 9, 0, dim ? "#a8772a" : "#d8952a", dim ? "#c9973c" : gold, 0.4), 3.2);
        this.line(c, [[3, -8], [3.6, 2]], INK, 1.8);
      });
    };
    const leg = (root, p, L, back, dim, lay) => {
      const col = dim ? far : pearl, low = dim ? farDark : shade, a0 = Math.atan2(p[1] - root[1], p[0] - root[0]);
      let kn, an;
      if (back) { const t = clamp((-p[1] - 14) / 26, 0, 1), up = lerp(-1.75, a0 - Math.PI, t); an = [p[0] + Math.cos(up) * 25, p[1] + Math.sin(up) * 25]; kn = joint(root[0], root[1], an[0], an[1], L[0], L[1] * 0.86, -1); }
      else { an = joint(root[0], root[1], p[0], p[1] - 5, L[0], L[1], -1); kn = lerp2(root, an, 0.5); }
      kn = lerp2(kn, lay[0], lie); an = lerp2(an, lay[1], lie); const q = lerp2(p, lay[2], lie), a = (Math.atan2(q[1] - an[1], q[0] - an[0]) - Math.PI / 2) * lerp(0.9, 0.5, lie), end = [q[0] + Math.sin(a) * 7, q[1] - Math.cos(a) * 7];
      hoof(q, a, dim);
      flame(this, c, lerp(an[0], end[0], 0.55), lerp(an[1], end[1], 0.55), Math.atan2(end[1] - an[1], end[0] - an[0]) + (back ? 1.1 : 1.0) + z * 0.05, 13, 3, dim ? "#b8503f" : coral, null, -1);
      // one outline from hip to fetlock
      const pts = back ? [root, lerp2(root, kn, 0.5), kn, lerp2(kn, an, 0.5), an, lerp2(an, end, 0.5), end] : [root, lerp2(root, an, 0.45), lerp2(root, an, 0.86), an, lerp2(an, end, 0.16), lerp2(an, end, 0.6), end];
      const T = tube(pts, back ? [14, 14, 9.4, 6.6, 5.4, 3.9, 4.4] : [11.5, 10, 6.6, 6, 5.2, 3.9, 4.4]), A = T(-1), Z = T(1), M = T(0.25);
      this.shape(c, loop(A, Z), col); dot(this, c, root[0], root[1], back ? 13.4 : 10.8, col); this.flat(c, loop(M, Z), low);
    };
    // tail: a slim stem, then flames
    const root = spine(-9, 0), ta = v("tl") + z * 0.07, stem = bend(root, ta - 0.5, [root[0] + Math.cos(ta) * 32, root[1] + Math.sin(ta) * 32 * (1 - lie * 0.4)], ta + 0.5, 7), T = tube(stem, [6, 5.4, 4.8, 4.2, 3.8, 3.4, 3]), e = stem[6];
    for (const [d, l, w, col, s] of [[-0.62, 30, 5.6, "#d9502f", 1], [0.72, 28, 5.4, "#d9502f", -1], [-0.28, 40, 6.6, coral, 1], [0.34, 37, 6.2, coral, -1], [0.03, 48, 6.4, coral, 1]]) flame(this, c, e[0], e[1], ta + 0.35 * (1 - go) * (1 - lie * 1.3) + d * (1 - go * 0.45) + wave(this, 3, d * 4) * 0.07, l, w, col, col === coral ? hot : null, s);
    this.shape(c, loop(T(-1), T(1)), pearl); this.flat(c, loop(T(0.1), T(1)), shade); this.ball(c, e[0], e[1], 4.6, gold, 3);
    const g = [r.hx, r.hy], w0 = spine(4, 59), w1 = spine(8, 56);
    leg(spine(3, 5), [r.ox, r.oy], B.leg, true, true, [[g[0] + 22, -14], [g[0] - 2, -8], [g[0] + 26, -4]]);
    leg(w0, [r.wx, r.wy], B.arm, false, true, [[w0[0] + 16, -14], [w0[0] + 38, -9], [w0[0] + 12, -5]]);
    /* body: x = towards the belly, -y = towards the head */
    this.at(c, r.hx, r.hy, r.torso, () => {
      const back = [[-10, 11], [-19, 0, -14, -20], [-10, -38, -14, -58]];
      this.shape(c, [...back, [-18, -78, -4, -82], [17, -84, 21, -66], [22, -48, 11, -30], [7, -16, 12, 0], [9, 14, -10, 11]], this.cel(-16, 0, 20, 0, pearl, shade, 0.55));
      if (this.mode === "ink") {                                                       // scales over back and flank
        c.save(); this.path(c, [...back, [-17, -76, -4, -80], [9, -72, 5, -56], [0, -40, 5, -24], [8, -8, 0, 4], [-3, 12, -10, 11]]); c.clip(); c.fillStyle = mint; c.fill();
        for (let y = 8, k = 0; y > -86; y -= 7.4, k++) for (let x = -20 + (k % 2) * 4.6; x < 12; x += 9.2) { c.beginPath(); c.arc(x, y, 5, 0.2, Math.PI + 0.2, true); c.strokeStyle = k % 3 ? sea : "#fff0a8"; c.lineWidth = 2; c.stroke(); }
        c.restore();
      }
      this.line(c, [[-4, -80], [9, -72, 5, -56], [0, -40, 5, -24], [6, -8, 0, 4], [-3, 12, -10, 11]], gold, 2.8);
      for (const y of [-60, -50, -40]) this.line(c, [[12 - (y + 60) * 0.1, y], [17 - (y + 60) * 0.3, y + 3]], "#a98fae", 2);
    });
    leg(spine(2, 3), [r.bx, r.by], B.leg, true, false, [[g[0] + 30, -17], [g[0] + 2, -7], [g[0] + 34, -5]]);
    this.at(c, r.hx, r.hy, r.torso, () => { flame(this, c, 4, -4, 1.9, 20, 4.4, mint, null, -1); flame(this, c, -1, 3, 2.0, 16, 3.6, gold, null, -1); });
    /* neck and mane */
    const base = spine(-1, 66), hd = [base[0] + v("kx"), base[1] + v("ky") + z * 0.8], pitch = r.head + z * 0.02;
    const up = lerp(-1.05, -0.5, clamp(go + lie, 0, 1)) + lie * -0.5, turn = clamp(pitch - 0.75, -1.3, 0.8), N = bend([base[0] + 2, base[1] + 6], up, [hd[0] - Math.cos(pitch) * 5, hd[1] - Math.sin(pitch) * 5 + 2], turn + lie * 1.1, 9, 0.5, 0.4), U = tube(N, [13, 16.4, 14.8, 13, 11.8, 11, 10.4, 10, 9.6]), M = U(-0.7);
    for (let i = 0; i < 8; i++) {
      const p = M[i], q = M[i + 1], d = Math.atan2(q[1] - p[1], q[0] - p[0]);
      flame(this, c, p[0], p[1], lerp(d - 2.35, Math.PI + 0.12, go * 0.7) + wave(this, 2.8, i * 0.9) * 0.08, 24 + (i % 2) * 7 + (i > 2 && i < 7 ? 5 : 0), 5.4, i % 2 ? coral : "#e85a3a", i % 2 ? hot : null, i % 2 ? 1 : -1);
    }
    this.shape(c, loop(U(-1), U(1)), pearl); this.flat(c, loop(U(0.2), U(1)), shade);
    const G = U(0.42), Q = U(0.96); for (let i = 1; i < 9; i++) this.line(c, [G[i], Q[i]], "#a98fae", 2);
    for (let i = 1; i < 6; i++) { const p = U(-0.42)[i], d = U(0.1)[i]; this.line(c, [lerp2(p, d, 0.1), [p[0] + (N[i + 1][0] - N[i][0]) * 0.8, p[1] + (N[i + 1][1] - N[i][1]) * 0.8, d[0], d[1]]], "#3cc7a4", 2.2); }
    { const p = U(-0.8)[0]; flame(this, c, p[0] + 3, p[1] - 5, lerp(2.5, Math.PI, go) - lie * 0.4 + z * 0.05, 30, 6, coral, hot, -1); }
    leg(w1, [r.fx, r.fy], B.arm, false, false, [[w1[0] + 12, -16], [w1[0] + 26, -9], [w1[0], -5]]);
    this.at(c, w1[0], w1[1], r.torso - 1.42, () => { flame(this, c, -2, -2, 2.75, 22, 5, mint, "#c9ffe9", -1); flame(this, c, 0, 5, 2.4, 17, 4, gold, null, -1); });
    this.at(c, hd[0], hd[1], pitch, () => kirinHead(this, c, { asleep, z, go, hurt: this.state === "hit" || (over && !asleep), glad: this.state === "win" }));
    if (this.state === "attack" && this.t > 0.19 && this.t < 0.38 && this.mode === "ink" && !calm()) {      // small thunder where hooves and antlers land
      c.globalAlpha = this.alpha * clamp((0.38 - this.t) / 0.1, 0, 1);
      for (const [x, y, a] of [[116, -96, -0.7], [122, -74, 0], [114, -50, 0.7]]) this.at(c, x, y, a, () => { const b = [[0, 0], [9, -6], [11, 2], [24, -4]]; this.line(c, b, INK, 6.4); this.line(c, b, gold, 4); this.line(c, b, "#fffdf0", 1.6); });
      c.globalAlpha = this.alpha;
    }
    c.restore();
  },
});
}
