/* ============================================================
   Kanji Duel — two final bosses for the summit at sunrise: Genbu and Shishi
   Genbu's poses carry extra numbers of its own; the engine blends them like the usual ones.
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
/* a small puff of snow or dust, by age 0-1 */
const puff = (f, c, x, y, e, k, col) => {
  if (f.mode !== "ink" || e <= 0 || e >= 1) return;
  c.globalAlpha = f.alpha * (1 - e) * 0.85;
  for (const [u, v, q] of [[-9, 0, 6], [0, -4, 8], [9, 0, 6]]) dot(f, c, x + u * k * (0.6 + e), y + v * k - e * 9 * k, q * k * (0.7 + e * 0.5), col);
  c.globalAlpha = f.alpha;
};
/* the falling body is turned; this leads back to the ground's own frame */
const world = (f, c, r, draw) => { c.save(); c.rotate(-r.tilt); c.translate(-f.offset(r), -r.lift); draw(); c.restore(); };
const toWorld = (f, r, p) => { const k = Math.cos(r.tilt), s = Math.sin(r.tilt); return [f.offset(r) + p[0] * k - p[1] * s, r.lift + p[0] * s + p[1] * k]; };

/* ===== Genbu: a mountain with four legs, and the snake that lives round it =====
   Of a pose it uses: hx, hy = middle of the shell's rim, torso = its slope, f and w = near and far forefoot, b and o = near and far hind foot,
   k… = the tortoise's head (x, y, pitch, jaw), s… = the snake's head, sn = direction in which its neck leaves the shell, tuck = drawn in. */
const JADE = "#1d8a70", DEEP = "#0f4a48", HIDE = "#86b3a2", HIDEDIM = "#3e6a68", GOLD = "#f6c44c", SNOW = "#f4fcff", SHADE = "#a9cfe6", ICE = "#a6ecff";
/* the shell's plates: hexagons laid over a dome once and for all */
const onDome = (u, v) => { const a = clip(v, 0, 1) * Math.PI / 2, b = clip(u, -1, 1) * Math.PI / 2; return [-4 * Math.sin(a) + 72 * Math.pow(Math.cos(a), 0.7) * Math.sin(b), -8 - 98 * Math.sin(a) + 15 * Math.cos(b) * Math.cos(a)]; };
const clip = (v, a, b) => Math.max(a, Math.min(b, v));
const PLATES = [];
for (let row = 0; row < 4; row++) for (let i = -3; i <= 3; i++) {
  const du = 0.46, h = 0.2, u = (i + (row % 2) / 2) * du + 0.06, v = 0.12 + row * 0.29;
  if (u < -1.1 || u > 1.1) continue;
  const mid = onDome(clip(u, -0.93, 0.93), v), ring = [[0, h], [du / 2, h / 2], [du / 2, -h / 2], [0, -h], [-du / 2, -h / 2], [-du / 2, h / 2]].map(([a, b]) => lerp2(mid, onDome(u + a, v + b), 0.87));
  if (row === 0 && u < 0) continue;                                    // the snake lies over these
  PLATES.push({ u, row, mid: [mid[0] + 1.5, mid[1] - 2.5], ring, inner: ring.map((p) => lerp2(mid, p, 0.52)) });
}
const DOME = [[-76, -6], [-82, -28, -70, -46], [-62, -60], [-54, -78, -40, -88], [-28, -102, -6, -107], [16, -104, 32, -89], [46, -78, 54, -62], [62, -52, 70, -42], [80, -26, 76, -6]];
const DIPPER = [[-64, -31], [-53, -42], [-40, -46], [-27, -45], [-19, -34], [2, -42], [-3, -57]];
const turtle = (hx, hy, slope, w, f, b, o, k, s, tuck = 0) => more(pose(hx, hy, slope, 0, w[0], w[1], 0, f[0], f[1], b[0], b[1], o[0], o[1]),
  { kx: k[0], ky: k[1], ka: k[2], kj: k[3], sx: s[0], sy: s[1], sa: s[2], sj: s[3], sn: s[4], tuck });

const genbuHead = (f, c, x, y, a, jaw, mood) => f.at(c, x, y, a, () => {
  c.scale(1.16, 1.16);
  const j = jaw * 0.5, rim = f.mode === "rim", sway = wave(f, 1.7) * 2, down = (u, v, l, k) => [u + Math.sin(a) * l + Math.cos(a) * k, v + Math.cos(a) * l - Math.sin(a) * k];
  const m = (u, v) => [2 + (u - 2) * Math.cos(j) - (v - 6) * Math.sin(j), 6 + (u - 2) * Math.sin(j) + (v - 6) * Math.cos(j)];
  const horn = (dx, k, col, low) => f.at(c, dx, -15, 0, () => {
    c.scale(k, k);
    f.shape(c, [[7, 2], [7, -9, 0, -15], [6, -21, 7, -31], [-3, -26, -7, -18], [-16, -23, -19, -37], [-29, -22, -15, -8], [-8, -3, -6, 5]], col, 3.4);
    f.flat(c, [[0, 3], [-3, -8, -13, -14], [-21, -20, -20.4, -30], [-26, -20, -14, -9], [-7, -3, -5, 4]], low);
  });
  horn(8, 0.92, "#a8772c", "#7a4f1c");
  // the beard hangs straight down however the head is held, and is never longer than there is room
  const room = clamp((-y / 1.16 - 16) / 52, 0.3, 1);
  if (!rim || f.state !== "defeat") for (const [u, v, l, k, w, col] of [[-6, 11, 34, -12, 9, SHADE], [25, 13, 30, 6, 7, SHADE], [10, 14, 52, -3, 14, SNOW]]) {
    const p = m(u, v), at = (n, o) => down(p[0], p[1], n * l * room, o + k * n + sway * n * n), z = l > 40 ? [at(0.62, -w * 0.62), at(0.8, -w * 0.5 - 5), at(0.72, -w * 0.1)] : [];
    f.shape(c, [at(-0.12, w), [...at(0.42, w * 1.25), ...at(0.66, w * 0.45)], [...at(0.86, w * 0.1), ...at(1, w * 0.5)], [...at(0.86, -w * 0.5), ...(z[2] || at(0.6, -w * 0.5))], ...(z.length ? [[...at(0.76, -w * 0.4), ...z[1]], [...at(0.6, -w * 0.8), ...z[0]]] : []), [...at(0.4, -w * 1.2), ...at(-0.12, -w)]], col, 3);
    if (col === SNOW) for (const o of [-6, 0, 6]) f.line(c, [at(0.1, o), [...at(0.35, o * 1.4), ...at(0.62, o * 0.5)]], "#7fa9c6", 1.7);
  }
  // mouth and lower jaw
  if (!rim) f.shape(c, [[0, 0], [36, 4], m(31, 8), m(0, 13)], "#5a1430", 3);
  f.flat(c, [m(8, 6), [...m(18, -1), ...m(29, 6)], m(28, 9), m(8, 10)], "#e8627a");
  f.shape(c, [m(-12, 4), m(6, 7), m(27, 6), [...m(36, 5), ...m(34, 11)], [...m(28, 18), ...m(12, 19)], [...m(-4, 19), ...m(-13, 13)]], f.cel(-10, 4, 0, 20, HIDE, HIDEDIM, 0.42), 3.6);
  f.flat(c, [m(22, 7), m(25.5, -3), m(28.6, 7)], "#fffbe6"); f.line(c, [m(22, 7), m(25.5, -3), m(28.6, 7)], INK, 1.4);
  // skull with a hooked beak
  f.shape(c, [[-17, 9], [-25, -6, -14, -17], [0, -26, 14, -18], [21, -13, 29, -14], [42, -14, 45, -3], [46, 5, 41, 14], [37, 6, 29, 5], [17, 4, 8, 8], [-4, 16, -17, 9]], f.cel(-4, -20, 2, 13, HIDE, HIDEDIM, 0.66), 3.8);
  f.flat(c, [[27, -12.6], [40, -13, 43, -4], [44, 3, 41, 10], [38, 3, 30, 1], [25, -4, 27, -12.6]], "#e9dcae"); f.flat(c, [[30, 1], [38, 3, 41, 10], [37, 5.6, 29, 4.6]], "#b99f62"); f.line(c, [[27, -12.6], [24.6, -4, 29.6, 1.4]], INK, 2);
  f.line(c, [[40.6, 12.6], [37, 6, 29, 5], [17, 4, 8, 8], [3, 10.4, -3, 8]], INK, 2.4);
  f.flat(c, [[35, -7.6], [39.4, -7.4, 38.6, -3.6], [35, -4.2, 35, -7.6]], INK);
  const old = "#2f5557";
  for (const l of [[[-2, 4], [6, 6.4, 13, 2.6]], [[-4, 7.4], [-10, 3, -9, -3]], [[-8, 10], [-15, 4, -14, -3]], [[19, -9], [21, -5, 19, -1]], [[23, -10], [25, -5, 22.6, 0]]]) f.line(c, l, old, 1.9);
  for (const [u, v] of [[-10, -12], [-4, -16], [3, -18.6]]) f.line(c, [[u - 3, v - 2], [u, v + 2.6, u + 3, v - 2]], old, 1.8);
  // eye deep under the brow
  f.flat(c, [[-3, -7], [6, -14, 18, -6], [14, 3.6, 4, 2.6], [-2, 0, -3, -7]], "#16323a");
  if (mood === "shut" || mood === "hurt") f.line(c, mood === "hurt" ? [[3, -8], [12, -3], [3, 1]] : [[1, -4], [7, 1, 15, -4]], ICE, 2.6);
  else {
    if (f.mode === "ink") { c.globalAlpha = f.alpha * (0.3 + wave(f, 2.1) * 0.1); dot(f, c, 8, -3, 11, ICE); c.globalAlpha = f.alpha; }
    f.flat(c, [[1, -6], [9, -8, 15.6, -4], [12, 1.6, 6, 1], [1, -1, 1, -6]], ICE); f.flat(c, [[6.4, -6.6], [12, -6, 13, -3.6], [10.6, 0, 7, -0.6]], "#ffffff"); f.line(c, [[10, -6.4], [9.8, -0.4]], INK, 2.4);
  }
  horn(-3, 1.06, GOLD, "#c98a26");
  // eyebrow, long as the winter
  if (!rim) f.shape(c, [[20, -6], [11, -17, -1, -14], [-13, -14 + sway * 0.3, -25, -3 + sway], [-17, -3, -14, -3], [-19, 1, -20, 6 + sway], [-7, 1, -3, -6], [8, -10.6, 20, -6]], SNOW, 2.8);
  f.line(c, [[12, -11], [-2, -11, -13, -4]], "#7fa9c6", 1.6);
  // whisker
  const w = [[38, 5], [50, 5 + sway, ...down(44, 6, 22, 8 + sway * 0.6)], [...down(44, 6, 33, 9 + sway), ...down(44, 6, 36, -1 + sway * 1.4)]]; f.line(c, w, INK, 5); f.line(c, w, GOLD, 2.4);
});
const genbuSnake = (f, c, x, y, a, open, mood) => f.at(c, x, y, a, () => {
  c.scale(1.2, 1.2);
  const m = open * 0.62, still = calm(), flick = still ? 0.8 : clamp(Math.sin(f.clock * 6.4) * 1.7 + 0.4, 0, 1), out = mood === "out", green = "#1fb573", low = "#0f7a5c";
  if (!out) { const l = 15 + flick * 12, t = [[12, 3], [l + 6, 4 + m * 7]]; f.line(c, [...t, [l + 13, m * 7 - 1]], INK, 5); f.line(c, [t[1], [l + 13, 9 + m * 7]], INK, 5); f.line(c, [...t, [l + 13, m * 7 - 1]], "#ff3f5e", 2.6); f.line(c, [t[1], [l + 13, 9 + m * 7]], "#ff3f5e", 2.6); }
  else f.shape(c, [[14, 3], [24, 2, 30, 8], [35, 13, 30, 14], [24, 13, 20, 8], [14, 7]], "#ff5a74", 2.6);
  f.at(c, 0, 2, m, () => { f.shape(c, [[-8, 0], [6, -1], [22, 0], [27, 2, 23, 6], [8, 11, -8, 8]], f.cel(0, 0, 0, 9, "#f2fff6", "#a9d8cc", 0.5), 3.4); f.flat(c, [[2, -0.4], [22, 0.6], [20, 3], [4, 4]], "#c23a52"); });
  f.at(c, 0, 0, -m * 0.6, () => {
    f.flat(c, [[4, 1], [22, 3], [18, 7], [5, 6]], "#8a1f3e");
    // feathered cheek
    f.shape(c, [[-3, -9], [-15, -20, -25, -17], [-19, -12], [-29, -7], [-19, -4], [-25, 4], [-6, 4]], f.cel(-28, 0, -4, 0, GOLD, green, 0.5), 3);
    f.shape(c, [[-9, 6], [-15, -2, -9, -10], [-2, -16, 7, -12], [18, -10, 27, -3], [31, 1, 26, 4], [12, 5, 2, 6]], f.cel(0, -12, 0, 6, "#f2fff6", "#a9d8cc", 0.78), 3.6);
    f.flat(c, [[-10, -8], [-2, -15, 7, -11], [17, -9.4, 25, -3.6], [16, -6, 10, -8], [2, -9, -3, -3], [-8, 0, -11.6, -2]], green); f.flat(c, [[-10, -8], [-7, -11], [-1, -7], [-5, -1], [-11.6, -2]], low);
    f.flat(c, [[16, 4], [18.6, 4 + 11 * clamp(m * 2.4, 0.2, 1)], [21.4, 4]], "#fffaf0"); f.flat(c, [[22, 4], [23.8, 4 + 7 * clamp(m * 2.4, 0.2, 1)], [25.6, 3.4]], "#fffaf0");
    dot(f, c, 25, -1, 1.1, INK);
    if (out) { f.line(c, [[4, -8], [11, -1]], INK, 2.6); f.line(c, [[11, -8], [4, -1]], INK, 2.6); }
    else { f.flat(c, [[2, -8.6], [11, -8, 15, -2.4], [7, 1.4, 2, -8.6]], INK); f.flat(c, [[4, -7], [10, -6, 12.8, -2.6], [7, -0.4, 4, -7]], "#ff4a3c"); f.line(c, [[8.4, -6], [8.6, -2]], "#ffe27a", 1.8); }
  });
});
/* a splinter of ice that has shot out of the ground */
const spike = (f, c, x, h, w, a) => f.at(c, x, 3, a, () => {
  f.shape(c, [[-w, 0], [-w * 0.7, -h * 0.62], [0, -h], [w * 0.75, -h * 0.5], [w, 0]], ICE, 3.6);
  f.flat(c, [[-w, 0], [-w * 0.7, -h * 0.62], [0, -h], [-w * 0.1, -h * 0.5], [-w * 0.2, 0]], "#ffffff"); f.flat(c, [[w * 0.4, 0], [w * 0.3, -h * 0.46], [0, -h], [w * 0.75, -h * 0.5], [w, 0]], "#4fb4e0");
});

defineFoe({
  id: "genbu", level: "n1", temper: "heavy", name: "玄武", sub: "GENBU · THE BLACK TORTOISE", call: "IT", size: 1.14,
  intro: "It guards the north and the winter. The tortoise thinks for a century, the snake bites at once. About your handwriting they agree for the first time.",
  colors: { foe: "#35d6a6", deep: "#0f5a50", glow: "#d6fbff", slab: "#0c423f", under: "#0a1a24", name: "#ffe9a8" },
  palette: { robe: "#1d8a70", trim: "#f6c44c", skin: "#86b3a2", helm: "#0f4a48", crest: "#a6ecff", cloth: "#35d6a6" },
  crest: [
    { fill: "#1d8a70", stroke: "#140d1c", "stroke-width": "3", d: "M-6 66Q-10 22 24 6 50-6 76 6 110 22 106 66L84 78H16Z" },
    { fill: "#2fbd95", d: "M38 6H62L68 20 58 32H42L32 20ZM8 28 22 16 30 28 24 44 8 46 0 40ZM92 28 78 16 70 28 76 44 92 46 100 40Z" },
    { fill: "#f2fff6", stroke: "#140d1c", "stroke-width": "3", d: "M104 50Q112 8 84-8 64-18 40-14L26-20Q8-22 0-10-4-2 6 0L28 0Q34 4 44 0 66-2 78 10 88 22 84 44Z" },
    { fill: "#1fb573", d: "M102 46Q109 10 83-7 64-16 40-13L26-19Q14-20 6-15 22-14 30-9 56-12 74-3 96 10 94 46Z" },
    { fill: "#f6c44c", stroke: "#140d1c", "stroke-width": "2.4", d: "M30-22 50-16 42-8 52-2 40 2 42 10 28 4Z" },
    { fill: "#ff4a3c", stroke: "#140d1c", "stroke-width": "2", d: "M10-15 23-12 20-6ZM4 0-4 6-12 4-7 9-10 15 0 10 8 1Z" },
    { fill: "#f6c44c", stroke: "#140d1c", "stroke-width": "2.4", d: "M36 38Q20 34 18 20L8 26 6 8Q24 14 32 18 42 24 45 34ZM64 38Q80 34 82 20L92 26 94 8Q76 14 68 18 58 24 55 34Z" },
    { fill: "#f4fcff", stroke: "#140d1c", "stroke-width": "2.4", d: "M20 62 14 84 26 82 30 96 40 90 50 108 60 90 70 96 74 82 86 84 80 62Z" },
    { fill: "#86b3a2", stroke: "#140d1c", "stroke-width": "2.8", d: "M50 26Q76 26 80 46 84 60 78 72 66 82 50 82 34 82 22 72 16 60 20 46 24 26 50 26Z" },
    { fill: "#3e6a68", d: "M50 27Q75 27 79 46 83 60 77 71 66 81 50 81Z", opacity: ".6" },
    { fill: "#16323a", d: "M22 45 45 53 42 62 26 60ZM78 45 55 53 58 62 74 60Z" },
    { fill: "#a6ecff", d: "M28 50 42 55 39 60 30 59ZM72 50 58 55 61 60 70 59Z" },
    { fill: "#f4fcff", stroke: "#140d1c", "stroke-width": "2", d: "M47 51Q36 38 18 42L2 60 14 57 12 68Q26 50 45 56ZM53 51Q64 38 82 42L98 60 86 57 88 68Q74 50 55 56Z" },
    { fill: "#e9dcae", stroke: "#140d1c", "stroke-width": "2.4", d: "M36 62Q50 54 64 62 74 68 74 76 62 72 55 74L50 82 45 74Q38 72 26 76 26 68 36 62Z" },
    { fill: "#140d1c", d: "M40 65 46 66 43 69ZM60 65 54 66 57 69Z" },
  ],
  build: { leg: [27, 27], arm: [20, 20], spine: 40, neck: 10, chains: [], gap: 164, size: 1, hop: 5 },
  poses: {
    //                hx, hy, slope   far front   near front  near hind  far hind   head                    snake
    idle:   turtle(-34, -40, 0,     [30, 0],    [8, 0],     [-78, 0],  [-58, 0],  [56, -84, 0.04, 0.12],  [52, -164, 0.12, 0.45, -2.0]),
    coil:   turtle(-34, -64, -0.5,  [40, -62],  [26, -48],  [-76, 0],  [-56, 0],  [46, -138, -0.3, 0.3],  [-2, -180, -0.1, 0.3, -1.9]),
    dash:   turtle(-12, -66, -0.56, [70, -86],  [56, -70],  [-54, 0],  [-32, 0],  [74, -142, -0.3, 0.9],  [40, -184, 0.1, 0.8, -1.7]),
    strike: turtle(6, -36, 0.08,    [82, 0],    [60, 0],    [-46, 0],  [-24, 0],  [100, -56, 0.14, 0.95], [132, -116, 0.42, 1, -1.3]),
    follow: turtle(6, -33, 0.1,     [82, 0],    [60, 0],    [-46, 0],  [-24, 0],  [100, -48, 0.2, 0.4],   [136, -98, 0.5, 0.35, -1.2]),
    hit:    turtle(-32, -42, -0.14, [36, -8],   [14, -4],   [-76, 0],  [-54, 0],  [50, -96, -0.5, 0.85],  [10, -166, -0.6, 0.9, -2.2]),
    win:    turtle(-34, -44, -0.08, [32, 0],    [10, 0],    [-78, 0],  [-58, 0],  [54, -100, -0.36, 0.8], [50, -184, -0.12, 0.7, -2.1]),
    fall:   turtle(-58, -11, 0,      [40, -8],   [60, 0],    [-28, 0],  [-60, 0],  [-30, -16, 0, 0.1],     [48, -11, 0.06, 0.35, 0.35], 1),
  },
  draw(c, S) {
    const { r } = S, K = POSES.genbu, t = this.t, over = this.state === "defeat", atk = this.state === "attack", still = calm(), q = (k) => num(r[k], K.idle[k]);
    const tuck = clamp(q("tuck"), 0, 1), rest = this.state === "idle" || this.state === "win" ? 1 : 0.3 * (1 - tuck), cs = Math.cos(r.torso), sn = Math.sin(r.torso);
    const L = (x, y) => [r.hx + x * cs - y * sn, r.hy + x * sn + y * cs];                     // from the shell's frame
    c.save(); if (over) c.rotate(-r.tilt); c.translate(0, -r.lift);                           // a mountain neither topples nor hops
    /* legs like pillars */
    const leg = (hip, fx, fy, near) => {
      const col = near ? HIDE : HIDEDIM, low = near ? HIDEDIM : "#24464b", h = L(...hip), air = clamp(-fy / 30, 0, 1), an = [fx - 3, Math.min(fy - 13, -10)], kn = joint(h[0], h[1], an[0], an[1], 27, 27, hip[0] > 0 ? -1 : 1);
      const reach = Math.hypot(an[0] - h[0], an[1] - h[1]);
      if (tuck > 0.6) return;
      if (over) { kn[1] = Math.min(kn[1], -19); an[1] = Math.min(an[1], -13); h[1] = Math.min(h[1], -22); }
      this.limb(c, reach > 53 ? lerp2(h, an, 0.5) : kn, an, 17, 15, col, 1.05);
      this.at(c, fx, fy, air * 0.5, () => {
        this.shape(c, [[-19, -14], [-21, -2, -18, 1], [15, 1], [22, -2, 18, -11], [12, -19, -2, -19], [-14, -20, -19, -14]], this.cel(0, -18, 0, 2, col, low, 0.62), 3.8);
        for (const x of [-9, 3, 14]) this.shape(c, [[x - 5, -7], [x + 2, -10, x + 6, -4], [x + 9, 0, x + 9, 3], [x, 4, x - 5, -1]], near ? "#fff3cf" : "#c9bd96", 2.8);
      });
      this.limb(c, h, reach > 53 ? lerp2(h, an, 0.5) : kn, 19, 17, col, 1.05);
      // folds and a plate of jade on the shin
      const ink = tint(low, -0.3), z = lerp2(kn, an, 0.5); this.line(c, [[z[0] - 13, z[1] - 5], [z[0], z[1] + 1, z[0] + 13, z[1] - 5]], ink, 2); this.line(c, [[an[0] - 13, an[1] - 5], [an[0], an[1], an[0] + 13, an[1] - 5]], ink, 2);
      if (near) this.at(c, kn[0] + 5, kn[1] + 1, Math.atan2(an[1] - kn[1], an[0] - kn[0]) - Math.PI / 2, () => { this.shape(c, [[-9, -6], [0, -13], [9, -6], [8, 6], [0, 13], [-8, 6]], this.cel(-8, 0, 8, 0, DEEP, JADE, 0.4), 2.8); this.line(c, [[-5, -4], [0, -8.4], [5, -4], [4.6, 4], [0, 8], [-4.6, 4], [-5, -4]], GOLD, 1.6); });
    };
    leg([-34, -6], r.ox, r.oy, false); leg([50, -8], r.wx, r.wy, false);
    // stump of a tail
    const tl = L(-70, -6), tw = wave(this, 1.4) * 3 * rest;
    if (tuck < 0.8) this.at(c, tl[0], tl[1], r.torso, () => { this.shape(c, [[4, -10], [-18, -8, -34 + tw, 12 + tw], [-14, 12, 6, 10]], this.cel(0, -8, 0, 12, HIDE, HIDEDIM, 0.4), 3.6); for (const x of [-8, -18]) this.line(c, [[x, -5 + (-x) * 0.35], [x - 2, 7]], HIDEDIM, 2); });

    /* the snake: white, with an emerald back. open = no line where a piece passes behind the shell */
    const body = (pts, ws, open) => {
      const T = tube(pts, ws), A = T(-1), B = T(1), n = pts.length;
      if (this.mode !== "ink" || !open) this.shape(c, loop(A, B), "#f2fff6", 4); else { this.line(c, [A[0], ...soft(A)], INK, 4); this.line(c, [B[0], ...soft(B)], INK, 4); this.flat(c, loop(A, B), "#f2fff6"); }
      this.flat(c, loop(T(0.42), B), "#a9d8cc"); this.flat(c, loop(A, T(-0.42)), "#1fb573");
      const m = T(0.12), e = T(-0.44), g = T(-0.98), u = T(0.5), v = T(0.94);
      for (let i = 1; i < n - 1; i++) { if (i % 2) this.flat(c, [e[i - 1], m[i], e[i + 1], g[i]], "#1fb573"); else this.flat(c, [lerp2(g[i], g[i - 1], 0.4), e[i], lerp2(g[i], g[i + 1], 0.4)], "#0f7a5c"); this.line(c, [u[i], v[i]], "#5fa89a", 1.6); }
    };
    const sway = wave(this, 1.15) * 6 * rest, bob = wave(this, 1.9, 1) * 3.4 * rest, sh = [q("sx") + sway, Math.min(q("sy") + bob, -10)], sa = q("sa") + wave(this, 0.9) * 0.07 * rest;
    const root = L(24, -66), neck = bend(root, q("sn") + r.torso * 0.5, [sh[0] - Math.cos(sa) * 6, sh[1] - Math.sin(sa) * 6 + 1], sa + (tuck > 0.5 ? 0 : 0.15), 10, lerp(0.75, 0.9, tuck), lerp(0.7, 0.75, tuck)).map((p) => [p[0], Math.min(p[1], -10)]);
    body(neck, neck.map((_, i) => lerp(12, 8.6, i / 9)));

    /* neck and head of the tortoise */
    const nod = wave(this, 0.8) * 2.4 * rest, hd = [q("kx") + nod, q("ky") + wave(this, 1.3, 2) * 1.6 * rest], ka = q("ka");
    if (tuck < 0.9) {
      const nb = L(48, -14), np = bend(nb, r.torso - 0.2, [hd[0] - 6, hd[1] + 3], ka - 0.5, 8, 0.4, 0.45), N = tube(np, [23, 23, 22, 21, 20, 19, 18, 17]);
      this.shape(c, loop(N(-1), N(1)), HIDE, 4); this.flat(c, loop(N(0.2), N(1)), HIDEDIM);
      const a = N(-0.86), b = N(0.1), d = N(0.9); for (let i = 1; i < 7; i++) this.line(c, [a[i], [...lerp2(b[i], b[Math.min(7, i + 1)], 0.8), ...d[i]]], "#2f5557", 2);
      const blink = this.state === "idle" && !still && this.clock % 5.1 < 0.2;
      genbuHead(this, c, hd[0], hd[1], ka, clamp(q("kj") + (this.state === "win" ? Math.abs(wave(this, 5)) * 0.2 : 0), 0, 1), this.state === "hit" || (over && t > 0.08) ? "hurt" : blink ? "shut" : "");
    }
    leg([-48, -4], r.bx, r.by, true); leg([42, -4], r.fx, r.fy, true);

    /* the shell */
    const slide = over ? clamp((t - 0.42) / 0.4, 0, 1) : 0, charge = atk ? clamp(t / 0.1, 0, 1) * clamp((0.5 - t) / 0.2, 0, 1) : 0;
    const fir = (x, y, k, a) => this.at(c, x, y, a, () => {
      c.scale(k, k); this.shape(c, [[-2, 3], [-2, -6], [2, -6], [2, 3]], "#5a4030", 3);
      this.shape(c, [[0, -34], [7, -23], [4, -23], [11, -12], [6, -12], [13, -2], [-13, -2], [-6, -12], [-11, -12], [-4, -23], [-7, -23]], "#1c7a62", 3.2);
      if (slide < 0.3) { this.flat(c, [[0, -32.6], [5.6, -24], [1, -26], [-3, -23], [-5.6, -24]], SNOW); this.flat(c, [[-3, -21], [4, -21], [9, -13], [3, -16], [-3, -13], [-8.6, -13]], SNOW); }
    });
    this.at(c, r.hx, r.hy, r.torso, () => {
      // belly plate and icicles under the rim
      const low = clamp((-r.hy - 14) / 20, 0, 1); if (low > 0.1) this.shape(c, [[-66, -2], [66, -2], [56, 12 * low], [0, 8 + 12 * low, -58, 12 * low]], this.cel(-60, 0, 60, 0, "#8f7a45", "#dcc98a", 0.4), 3.8);
      const ice = 1 - clamp(tuck * 3, 0, 1);
      if (ice > 0) for (const [x, l, y] of [[-72, 17, 1], [-58, 11, 5], [-44, 21, 8], [-28, 12, 10], [-12, 17, 11], [4, 11, 11], [19, 20, 10], [34, 12, 8], [50, 18, 5], [65, 12, 1]]) this.shape(c, [[x - 4.6, y], [x + 4.6, y], [x + 0.6, y + l * ice]], x % 4 ? ICE : "#e6fbff", 2.6);
      // dome
      this.shape(c, [...DOME, [0, 14, -76, -6]], DEEP, 4.6);
      c.save(); this.path(c, [...DOME, [0, 14, -76, -6]]); c.clip();
      if (this.mode === "ink") for (const p of PLATES) {
        if (p.row === 3 && slide < 0.1) continue;                                               // under the snow
        const lit = p.u > -0.25;
        this.flat(c, p.ring, lit ? JADE : "#166658");
        this.flat(c, [p.ring[0], p.ring[1], p.ring[2], p.mid], lit ? "#2fbd95" : "#1d8a70"); this.flat(c, [p.ring[3], p.ring[4], p.ring[5], p.mid], lit ? "#166658" : "#115350");
        this.line(c, [p.ring[5], p.ring[0], p.ring[1]], lit ? "#7ff0cb" : "#35b592", 1.8); if (lit) this.line(c, [...p.inner, p.inner[0]], "#125a50", 1.6);
      }
      c.restore();
      // the seven stars of the north, inlaid in gold
      if (this.mode === "ink") {
        this.line(c, DIPPER, INK, 5); this.line(c, [DIPPER[6], DIPPER[3]], INK, 5); this.line(c, DIPPER, GOLD, 2.4); this.line(c, [DIPPER[6], DIPPER[3]], GOLD, 2.4);
        DIPPER.forEach(([x, y], i) => {
          const g = still ? 0.3 : Math.max(charge, 0.3 + 0.3 * Math.sin(this.clock * 1.8 - i * 0.8)) * (1 - tuck);
          if (g > 0) { c.globalAlpha = this.alpha * g * 0.55; dot(this, c, x, y, 7 + charge * 2, ICE); c.globalAlpha = this.alpha; }
          dot(this, c, x, y, 4.6, INK); dot(this, c, x, y, 3.2, g > 0.4 ? "#ffffff" : "#ffe08a");
        });
      }
      // rim of small plates
      this.shape(c, [[-79, -19], [0, 6, 79, -19], [88, -3], [0, 24, -88, -3]], this.cel(-84, 0, 84, 0, "#0f4a48", "#1d8a70", 0.42), 4.2);
      this.line(c, [[-81, -14], [0, 11, 81, -14]], GOLD, 2.4);
      for (const x of [-64, -47, -29, -10, 10, 29, 47, 64]) { const k = 1 - (x / 84) * (x / 84); this.line(c, [[x * 0.96, -13 + k * 13.6], [x * 1.05, -2 + k * 12]], INK, 2.2); }
    });
    // the coil in front of the shell
    const band = [[-96, -84], [-103, -72], [-98, -57], [-91, -44], [-82, -31], [-66, -21], [-46, -17], [-24, -17], [0, -21], [22, -30], [42, -44], [58, -60]].map(([x, y], i) => { const k = Math.max(0, 4 - i) / 4, p = L(x + wave(this, 1.6) * 5 * k * rest, y + tuck * k * 34); return [p[0], Math.min(p[1], -4)]; });
    body(band, [0.6, 3.4, 6, 8, 9.6, 10.6, 11, 11, 11, 11, 10.6, 10], true);
    this.at(c, r.hx, r.hy, r.torso, () => {
      const cap = [[-53, -74], [-46, -90, -29, -101], [-8, -114, 14, -105], [32, -98, 43, -78], [36, -68], [29, -77], [20, -60], [12, -73], [3, -58], [-7, -72], [-17, -61], [-25, -73], [-35, -58], [-41, -72], [-49, -63]];
      fir(-36, -90, 0.95, -0.28 + slide * 0.2); fir(18, -98, 0.72, 0.16);
      if (slide < 0.94) this.at(c, -slide * slide * 54, slide * slide * 58, -slide * 0.35, () => { c.translate(0, -58); c.scale(1, 1 - slide * slide * 0.45); c.translate(0, 58); this.shape(c, cap, this.cel(-50, -80, 40, -96, SHADE, SNOW, 0.34), 3.8); this.flat(c, [[-49, -63], [-41, -72], [-35, -58], [-25, -73], [-17, -61], [-7, -72], [3, -58], [12, -73], [20, -60], [29, -77], [36, -68], [30, -82], [20, -70], [11, -80], [3, -67], [-7, -79], [-17, -69], [-26, -80], [-35, -67], [-41, -79], [-48, -72]], SHADE); });
      // somebody has to visit it now and then
      this.at(c, -9, -105, slide * 0.32, () => {
        const red = "#f0402f", low = "#a81f24";
        for (const k of [-1, 1]) this.shape(c, [[k * 9.4, 3], [k * 8, -20], [k * 4.6, -20], [k * 5.4, 3]], k < 0 ? low : red, 2.8);
        this.shape(c, [[-11, -14], [11, -14], [11, -10.6], [-11, -10.6]], red, 2.4);
        this.shape(c, [[-16, -25], [0, -20, 16, -25], [14.6, -18.4], [0, -15.6, -14.6, -18.4]], red, 3); this.flat(c, slide < 0.3 ? [[-15.6, -25], [0, -20, 15.6, -25], [15, -21.6], [0, -17.6, -15, -21.6]] : [[0, 0]], SNOW);
        this.shape(c, [[-2.4, -17], [2.4, -17], [2.4, -11], [-2.4, -11]], GOLD, 1.8);
      });
    });
    /* defeat: at home, but not receiving visitors */
    if (tuck > 0.62) this.at(c, r.hx, r.hy, r.torso, () => {
      const k = clamp((tuck - 0.55) / 0.3, 0, 1); c.translate(47, -4); c.scale(k, k);
      this.shape(c, [[-24, 9], [-27, -20, 0, -24], [25, -21, 24, 9]], "#08181f", 4.2); this.line(c, [[-21, 7], [-23, -17, 0, -20.6], [21, -18, 21, 7]], GOLD, 2.2);
      this.line(c, [[-14, -7], [-9, -2.6, -4, -6]], ICE, 2.6); this.line(c, [[4, -6], [9, -2.6, 14, -7]], ICE, 2.6);
      for (const [x, l] of [[-9, 14], [9, 15], [0, 20]]) this.shape(c, [[x - 6, 0], [x, -4, x + 6, 0], [x + 5, 8, x + l * 0.5, 11], [x - 2, 12, x - 6, 0]], x ? SHADE : SNOW, 2.6);
    });
    if (tuck > 0.6) for (const x of [-46, 14]) for (const d of [0, 10, 20]) this.at(c, r.hx + x + d - 16, 0, 0, () => this.shape(c, [[-4, -8], [2, -11, 5, -4], [8, 0, 7, 3], [0, 4, -5, 0]], "#fff3cf", 2.6));
    if (slide > 0.72) {                                                                          // the snow lies beside it
      const k = clamp((slide - 0.72) / 0.22, 0, 1), x = r.hx - 88;
      this.at(c, x, 2, 0, () => { c.scale(k, k); this.shape(c, [[-46, 2], [-44, -10, -28, -12], [-20, -27, -2, -24], [14, -30, 24, -14], [42, -12, 44, 2]], this.cel(0, -26, 0, 2, SNOW, SHADE, 0.58), 3.8); this.line(c, [[-22, -9], [-14, -15, -6, -11]], "#7fa9c6", 1.8); });
      if (!still) for (const [d, z] of [[-30, 1.2], [20, 1.4]]) puff(this, c, x + d, -14, (t - 0.76) / 0.4, z, SNOW);
    }
    genbuSnake(this, c, sh[0], sh[1], sa, clamp(q("sj") + Math.max(0, wave(this, 0.7)) * 0.3 * rest, 0, 1), this.state === "hit" || (over && t > 0.08) ? "out" : "");

    if (!still && this.mode === "ink" && !over) {                                               // its breath freezes
      const e = (this.clock * 0.32) % 1; if (this.state === "idle") for (const k of [0, 0.16]) { const z = clamp((e - k) / 0.6, 0, 1); if (z > 0 && z < 1) { c.globalAlpha = this.alpha * (1 - z) * 0.7; dot(this, c, hd[0] + 56 + z * 22 + k * 40, hd[1] + 2 - z * 12, 3 + z * 6, "#e6fbff"); c.globalAlpha = this.alpha; } }
    }
    /* the ice bursts up where the forefeet came down, and stays there when it steps back */
    if (atk && !still && t > 0.18 && t < 0.72) {
      const at = this.offset({ dash: 1, px: 0 }) - this.offset(r), gone = clamp((t - 0.56) / 0.16, 0, 1);
      for (const [x, h, w, a, d] of [[114, 34, 8, -0.3, 0], [200, 48, 9, 0.42, 0.05], [134, 62, 10, -0.16, 0.015], [182, 76, 11, 0.24, 0.04], [159, 94, 13, 0.03, 0.025], [146, 30, 8, -0.34, 0.03], [174, 34, 8, 0.3, 0.05]]) {
        const e = clamp((t - 0.195 - d) / 0.05, 0, 1), up = (1 - (1 - e) * (1 - e)) * (1 - gone * gone); if (up > 0.02) spike(this, c, at + x, h * up, w * (0.6 + 0.4 * up), a);
      }
      for (const [x, d, k] of [[70, 0.2, 1.7], [104, 0.21, 1.5], [150, 0.23, 1.7], [192, 0.25, 1.4], [44, 0.21, 1.3]]) puff(this, c, at + x, -5, (t - d) / 0.26, k, SNOW);
    }
    c.restore();
  },
});

/* ===== Shishi: the lion of the stone bridge, danced by somebody who has not been himself since =====
   The mane is a chain of angles worked out from the moment alone; every link follows the head a little later than the one before. */
const PI = Math.PI, N = 12;
const keyed = (t, keys) => { for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const e = (t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]); return lerp(keys[i - 1][1], keys[i][1], e); } return keys[keys.length - 1][1]; };
/* direction of the mane at the head while it is thrown round: up over the back, over the top, down through the enemy, home along the ground */
const WHIRL = [[0, 3.3], [0.07, 3.4], [0.11, 4.1], [0.145, 5.1], [0.18, 6.2], [0.23, 6.76], [0.3, 6.95], [0.4, 7.4], [0.5, 8.4], [0.6, 9.2], [0.7, 9.6]];
const hanging = (u) => (u < 0.1 ? 3.75 - u * 5 : u < 0.36 ? lerp(3.25, 1.8, (u - 0.1) / 0.26) : u < 0.7 ? 1.8 : lerp(1.8, 2.6, (u - 0.7) / 0.3));
const maneAngles = (f, lag) => {
  const t = f.t, st = f.state, a = [], still = calm();
  for (let j = 0; j < N; j++) {
    const u = j / (N - 1), air = still ? 0 : Math.sin(f.clock * 1.7 - u * 3.4) * 0.16 * u; let v = hanging(u) + air;
    if (st === "attack" && !still) { const on = clamp(t / 0.07, 0, 1) * clamp((0.84 - t) / 0.24, 0, 1), home = t > 0.4 ? 2 * PI : 0; v = lerp(v + home, keyed(Math.max(0, t - lag * u), WHIRL), on); }
    else if (st === "hit") v -= Math.sin(clamp(t / f.dur, 0, 1) * PI) * 1.0 * u - Math.sin(clamp(t / f.dur, 0, 1) * PI) * 0.5 * (1 - u);
    else if (st === "win" && !still) { const go = Math.max(0, t - 0.12); v = lerp(v, 3.3 + go * 6.6 - Math.min(go * 6.6, 1.9) * u - lag * 3 * u, clamp(t / 0.25, 0, 1)); }
    else if (st === "defeat") v = lerp(v, 2.45, clamp((t - 0.25) / 0.5, 0, 1));
    a.push(v);
  }
  return a;
};
/* from the head along those angles; on the ground it lies flat */
const maneLine = (from, angles, long, up, thick) => {
  const pts = [from], seg = long / (N - 1);
  for (let j = 1; j < N; j++) {
    const a = angles[j - 1], p = pts[j - 1], low = -(3 + thick * 0.62); let x = Math.cos(a) * seg, y = Math.sin(a) * seg * (Math.sin(a) < 0 ? up : 1);
    if (p[1] + y > low) { const left = Math.sqrt(Math.max(0, seg * seg - (low - p[1]) * (low - p[1]))); y = low - p[1]; x = left * clamp(Math.cos(a) * 3, -1, 1); }
    pts.push([p[0] + x, p[1] + y]);
  }
  return pts;
};
/* a mass of hair in hard-edged strands */
const RED = "#ff2e4c", BLOOD = "#b3123a", NIGHT = "#5c0a2a", FLAME = "#ff7a68";
const hairMass = (f, c, pts, w0, w1, col, low, lit, side) => {
  const n = pts.length, ws = pts.map((_, j) => { const u = j / (n - 1); return u < 0.4 ? lerp(w0, w1, u / 0.4) : lerp(w1, w1 * 0.8, (u - 0.4) / 0.6); }), T = tube(pts, ws), dir = (j) => { const a = pts[j - 1], b = pts[j], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
  const edge = (k, at) => { const E = T(k), o = [E[0]]; for (let j = 1; j < n; j++) { if (at.includes(j)) { const d = dir(j), q = T(k * 1.24)[j]; o.push(E[j], [q[0] + d[0] * 11, Math.min(q[1] + d[1] * 11, 3)], lerp2(E[j], E[Math.min(n - 1, j + 1)], 0.3)); } else o.push(E[j]); } return o; };
  const A = edge(-1, [3, 5, 8, 10]), B = edge(1, [2, 5, 7, 10]), d = dir(n - 1), e = n - 1, tip = [];
  [[-0.72, 26], [-0.5, 4], [-0.28, 34], [0, 6], [0.24, 38], [0.48, 5], [0.76, 24]].forEach(([k, l]) => { const q = T(k)[e]; tip.push([q[0] + d[0] * l, Math.min(q[1] + d[1] * l, 4)]); });
  f.shape(c, [...A, ...tip, ...B.reverse()], col, 4.2);
  const S1 = T(side * 0.24), S2 = T(side * 0.98); f.flat(c, loop(S1, S2), low);
  for (const [k, from, to] of [[side * -0.72, 1, 7], [side * -0.42, 2, n - 1]]) f.line(c, ((l) => [l[0], ...soft(l)])(T(k).slice(from, to)), lit, 3);
  for (const [k, from, to] of [[side * -0.12, 1, n], [side * 0.3, 2, n], [side * 0.66, 1, n - 1], [side * -0.56, 6, n]]) f.line(c, ((l) => [l[0], ...soft(l)])(T(k).slice(from, to)), k === side * -0.12 ? BLOOD : NIGHT, 2.2);
};
/* a peony: three rounds of ruffled petals and a heart of gold */
const RUFFLE = [22, 15, 9].map((R, i) => { const m = 7 - i, o = []; for (let k = 0; k <= m; k++) { const a = k / m * 2 * PI + i * 0.5, b = (k - 0.5) / m * 2 * PI + i * 0.5; if (!k) o.push([Math.cos(a) * R * 0.84, Math.sin(a) * R * 0.84]); else o.push([Math.cos(b) * R * 1.3, Math.sin(b) * R * 1.3, Math.cos(a) * R * 0.84, Math.sin(a) * R * 0.84]); } return o; });
const peony = (f, c, x, y, a, k, white) => f.at(c, x, y, a, () => {
  c.scale(k, k);
  const [q1, q2, q3] = white ? ["#ffd9dd", "#fff1ee", "#ffffff"] : ["#c4173c", "#f2355a", "#ff8a98"];
  f.shape(c, RUFFLE[0], q1, 3.4 / Math.sqrt(k)); f.flat(c, RUFFLE[1], q2); f.line(c, RUFFLE[1], white ? "#f09aa8" : "#8f0f2e", 1.8); f.flat(c, RUFFLE[2], q3); f.line(c, RUFFLE[2], white ? "#f09aa8" : "#8f0f2e", 1.6);
  dot(f, c, 0, 0, 5, "#ffcf4a"); dot(f, c, 1.4, 1, 2, "#c9781e");
});
/* the same as a woven pattern */
const woven = (f, c, x, y, k, col = "#e0203f") => { if (f.mode !== "ink") return; c.save(); c.translate(x, y); c.scale(k, k); f.flat(c, RUFFLE[1], col); f.flat(c, RUFFLE[2], "#ffb0ae"); dot(f, c, 0, 0, 4.6, "#ffcf4a"); c.restore(); };
const leaf = (f, c, x, y, a, k) => f.at(c, x, y, a, () => { c.scale(k, k); f.shape(c, [[0, 0], [8, -9, 17, -6], [22, -10], [23, -3], [31, 0], [22, 4], [20, 9], [13, 6], [6, 7, 0, 0]], "#2f9a55", 2.8); f.line(c, [[2, 0], [24, 0]], "#12502f", 1.6); });
const butterfly = (f, c, x, y, a, k, open) => f.at(c, x, y, a, () => {
  c.scale(k, k); f.line(c, [[-1, -8], [-3, -14, -8, -17]], INK, 1.8); f.line(c, [[1, -8], [3, -14, 8, -17]], INK, 1.8);
  for (const s of [-1, 1]) { c.save(); c.scale(s * (0.25 + 0.75 * open), 1);
    f.shape(c, [[1, 0], [8, 0, 14, 5], [13, 15, 6, 14], [2, 10, 1, 0]], "#f09a24", 2.6); f.shape(c, [[1, 1], [2, -14, 17, -16], [23, -14, 18, -3], [12, 4, 1, 1]], s > 0 ? "#ffcf4a" : "#f4b52e", 2.6);
    f.flat(c, [[6, -4], [9, -11, 17, -12], [17, -6, 6, -4]], "#fff3c4"); dot(f, c, 8, 8, 2, "#fff3c4"); c.restore(); }
  f.shape(c, [[-2, -7], [0, -10, 2, -7], [2.4, 4, 0, 11], [-2.4, 4, -2, -7]], "#4a2414", 1.8);
});
/* wide sleeve over a finished arm; k = how far it hangs at the wrist */
const sleeve = (f, c, S, arm, w, k, fill) => {
  const { sh, el, h } = arm, g = [Math.sin(S.r.tilt), Math.cos(S.r.tilt)], len = Math.hypot(h[0] - el[0], h[1] - el[1]) || 1, u = [(h[0] - el[0]) / len, (h[1] - el[1]) / len];
  let o = [g[0] - Math.abs(u[1]) * 0.55 * g[1], g[1] + Math.abs(u[1]) * 0.55 * g[0]]; const ol = Math.hypot(o[0], o[1]); o = [o[0] / ol, o[1] / ol];
  const e = [h[0] - u[0] * 7, h[1] - u[1] * 7], a = [e[0] - o[0] * w * 0.6, e[1] - o[1] * w * 0.6], b = [e[0] + o[0] * k - u[0] * 4, e[1] + o[1] * k - u[1] * 4], p = (q, d) => [q[0] - u[0] * d, q[1] - u[1] * d];
  f.shape(c, [[sh[0] - w * 0.9, sh[1] + 3], [sh[0] - o[0] * w * 0.7 - u[0] * 8, sh[1] - o[1] * w * 0.7 - u[1] * 8, sh[0] - o[0] * w * 0.62 + u[0] * 5, sh[1] - o[1] * w * 0.62 + u[1] * 5], [el[0] - o[0] * w * 1.1, el[1] - o[1] * w * 1.1, a[0], a[1]], b, [el[0] + o[0] * k, el[1] + o[1] * k, sh[0] + o[0] * w * 1.25, sh[1] + o[1] * w * 1.25]], fill);
  f.shape(c, [a, b, p(b, 6), p(a, 6)], RED, 2.6); f.shape(c, [p(a, 6), p(b, 6), p(b, 11), p(a, 11)], "#f2b632", 2.4);
  return { a, b, o, u, m: [(e[0] - u[0] * 10 + el[0]) / 2 + o[0] * k * 0.56, (e[1] - u[1] * 10 + el[1]) / 2 + o[1] * k * 0.56] };
};
defineFoe({
  id: "shishi", level: "n1", temper: "quick", name: "獅子", sub: "SHISHI · THE LION DANCER", call: "HIM", size: 1.14,
  intro: "He danced the lion so well that the lion stayed. Each whirl of the mane is one enormous red brushstroke. Kindly do not stand where it ends.",
  colors: { foe: "#ff2e4c", deep: "#8f0f2e", glow: "#ffe0c4", slab: "#8a0d2c", under: "#2a1608", name: "#ffe9a8" },
  palette: { robe: "#fff3dc", trim: "#f2b632", skin: "#fff8f0", helm: "#ff2e4c", crest: "#ffcf4a", cloth: "#e0203f" },
  crest: [
    { fill: "#ff2e4c", stroke: "#140d1c", "stroke-width": "2.8", d: "M50-20 40-10 26-18 22-4 4-8 6 8-10 14 0 26-14 38-2 48-12 62 2 68-4 88 12 84 16 104 30 90H70L84 104 88 84 104 88 98 68 112 62 102 48 114 38 100 26 110 14 94 8 96-8 78-4 74-18 60-10Z" },
    { fill: "#b3123a", d: "M50 6 26 14 14 34 18 62 28 86 40 92H60L72 86 82 62 86 34 74 14Z" },
    { fill: "#fff8f0", stroke: "#140d1c", "stroke-width": "2.8", d: "M50 20Q76 18 78 44 78 66 66 78L50 90 34 78Q22 66 22 44 24 18 50 20Z" },
    { fill: "#dcc6d6", d: "M50 21Q75 19 77 44 77 66 65 77L50 88Z", opacity: ".75" },
    { fill: "#ff2e4c", stroke: "#140d1c", "stroke-width": "2.4", d: "M50 28 42 12 30 20 24 10 16 30 20 44Q32 24 50 28ZM50 28 58 12 70 20 76 10 84 30 80 44Q68 24 50 28Z" },
    { fill: "#e0203f", d: "M47 46Q40 34 26 30 30 38 24 40 38 42 46 52ZM53 46Q60 34 74 30 70 38 76 40 62 42 54 52Z" },
    { fill: "#140d1c", d: "M26 49Q36 43 46 54 36 62 26 49ZM74 49Q64 43 54 54 64 62 74 49Z" },
    { fill: "#ffcf4a", d: "M31 50Q37 47 42 54 36 57 31 50ZM69 50Q63 47 58 54 64 57 69 50Z" },
    { fill: "#140d1c", d: "M38 49.6A2.6 2.6 0 1 0 38 54.8 2.6 2.6 0 1 0 38 49.6ZM62 49.6A2.6 2.6 0 1 0 62 54.8 2.6 2.6 0 1 0 62 49.6Z" },
    { fill: "#e0203f", d: "M25 56Q36 62 42 74L38 77Q34 68 24 64ZM75 56Q64 62 58 74L62 77Q66 68 76 64ZM46 60 50 57 54 60 52 65H48Z" },
    { fill: "#140d1c", d: "M38 78Q50 66 62 78L58 76Q50 72 42 76Z" },
    { fill: "#e0203f", stroke: "#140d1c", "stroke-width": "2", d: "M41 77Q50 71 59 77 50 84 41 77Z" },
    { fill: "#ff2e4c", stroke: "#140d1c", "stroke-width": "2.6", d: "M22 12Q2-4 6-24 28-20 38 2ZM78 12Q98-4 94-24 72-20 62 2Z" },
    { fill: "#ffcf4a", d: "M23 6Q11-6 12-17 25-13 32 0ZM77 6Q89-6 88-17 75-13 68 0Z" },
    { fill: "#ffcf4a", stroke: "#140d1c", "stroke-width": "2.4", d: "M20 26Q30 10 46 8L50-10 54 8Q70 10 80 26L74 32Q64 20 50 20 36 20 26 32Z" },
    { fill: "#ff2e4c", stroke: "#140d1c", "stroke-width": "2", d: "M50 6A6 6 0 1 0 50 18 6 6 0 1 0 50 6Z" },
  ],
  build: { leg: [31, 31], arm: [28, 29], spine: 48, neck: 19, chains: [], gap: 140, size: 1, hop: 20, drop: [34, -9, 0.06] },
  poses: {
    idle:   pose(-6, -60, 0.05, 0, 50, -84, -1.12, 34, 0, -38, 0, -54, -112),
    coil:   pose(-18, -48, -0.3, -0.22, 26, -78, -0.5, 26, 0, -50, 0, -58, -92),
    dash:   pose(4, -60, 0.05, -0.12, 30, -70, -0.35, 46, -30, -40, -12, -46, -122),
    strike: pose(10, -46, 0.52, 0.16, 44, -58, 0.5, 54, 0, -56, 0, -40, -118),
    follow: pose(12, -42, 0.66, 0.26, 40, -48, 0.7, 54, 0, -56, 0, -44, -108),
    hit:    pose(-18, -56, -0.42, -0.3, 34, -112, -1.7, 28, -6, -44, 0, -56, -112),
    win:    pose(-4, -58, -0.03, -0.04, 46, -112, -1.2, 32, 0, -36, 0, -54, -116),
    fall:   pose(20, -60, 0, -0.06, 48, -86, 0, 38, -3, 14, 0, 42, -124),
  },
  draw(c, S) {
    const { r, P } = S, t = this.t, st = this.state, still = calm(), white = P.robe, cream = "#d9bfa6", gold = P.trim, atk = st === "attack", over = st === "defeat", face = [S.head[0] + 8, S.head[1] - 2], turn = r.torso * 0.35 + r.head;
    const e = over ? clamp((t - 0.45) / 0.5, 0, 1) : 0, stamp = st === "idle" && !still ? clamp((this.clock % 4.6 - 4.1) / 0.16, 0, 1) * clamp((4.6 - this.clock % 4.6) / 0.09, 0, 1) : 0;
    /* the mane swings in the ground's frame */
    const crown = [face[0] + Math.sin(turn) * 26 - Math.cos(turn) * 12, face[1] - Math.cos(turn) * 26 - Math.sin(turn) * 12], from = toWorld(this, r, crown);
    const main = maneAngles(this, 0.05), back = maneAngles(this, 0.07).map((v, j) => v + 0.2 * j / N);
    if (this.maneOf !== st) { this.maneFrom = this.maneLast; this.maneOf = st; }              // a new state starts from where the hair is
    const ease = clamp(t / 0.2, 0, 1);
    if (this.maneFrom && ease < 1) for (const [now, old] of [[main, this.maneFrom[0]], [back, this.maneFrom[1]]]) { const off = Math.round((now[0] - old[0]) / (2 * PI)) * 2 * PI; now.forEach((v, j) => { now[j] = lerp(old[j] + off, v, ease); }); }
    this.maneLast = [main, back];
    const fly = atk && !still ? clamp(t / 0.12, 0, 1) * clamp((0.8 - t) / 0.25, 0, 1) : st === "win" && !still ? clamp(t / 0.25, 0, 1) : 0, long = lerp(over ? lerp(196, 120, e) : 196, 158, fly), up = lerp(1, 0.6, st === "win" ? fly : 0);
    const ahead = atk && !still && t > 0.165 && t < 0.42, side = fly > 0.5 ? 1 : -1;
    const mane = () => world(this, c, r, () => {
      hairMass(this, c, maneLine([from[0] - 3, from[1] + 5], back, long * 0.9, up, 22), 20, 27, "#d11a40", "#7d0d30", "#ee3a54", side);
      hairMass(this, c, maneLine(from, main, long, up, 25), 18, 28, RED, BLOOD, FLAME, side);
    });
    /* the arc it has cut */
    if (atk && !still && t > 0.17 && t < 0.4 && this.mode === "ink") world(this, c, r, () => {
      const a1 = Math.min(6.75, keyed(t - 0.04, WHIRL)), a0 = lerp(4.3, a1, clamp((t - 0.23) / 0.16, 0, 1)), arc = (R, n = 18) => Array.from({ length: n }, (_, i) => { const a = lerp(a0, a1, i / (n - 1)); return [from[0] - 6 + Math.cos(a) * R, from[1] + 6 + Math.sin(a) * R * 0.82]; });
      const taper = (R, w) => arc(R).map((p, i) => { const q = arc(R - w)[i], k = Math.sin(i / 17 * 1.75); return lerp2(p, q, k); }).reverse();
      c.globalAlpha = this.alpha * clamp((0.4 - t) / 0.1, 0, 1);
      this.flat(c, [...arc(158), ...taper(158, 50)], "#d11a40"); this.flat(c, [...arc(153), ...taper(153, 18)], "#ff8a78"); this.flat(c, [...arc(124), ...taper(124, 8)], "#ffd9a8");
      c.globalAlpha = this.alpha;
    });
    /* fallen, he lies on it as on a red carpet */
    if (over && e > 0) world(this, c, r, () => {
      const x = this.offset(r) - 74, k = 0.35 + 0.65 * e;
      this.at(c, x, 0, 0, () => {
        c.scale(k, Math.min(1, e * 1.6));
        this.shape(c, [[-118, -6], [-140, -7], [-128, -2], [-152, 1], [-126, 4], [-138, 10], [-108, 8], [-92, 13], [-70, 9], [-40, 14], [-10, 10], [22, 14], [50, 9], [82, 13], [96, 7], [122, 9], [106, 3], [128, -1], [104, -3], [112, -8], [84, -7], [40, -9], [-20, -10], [-80, -9]], this.cel(0, -9, 0, 13, RED, BLOOD, 0.6), 4);
        for (const l of [[[-112, -1], [-60, -5, 0, -3]], [[-120, 4], [-50, 7, 20, 4]], [[30, -3], [70, -4, 100, 0]], [[40, 7], [70, 8, 96, 4]]]) this.line(c, l, NIGHT, 2.2);
        this.line(c, [[-100, 1], [-70, 0, -40, 1]], FLAME, 2.6);
      });
    });
    if (!ahead) mane();

    /* far arm: an open hand, thrown back */
    const arm = (sx, to, w, skin, b) => { const sh = S.spine(sx, 38), [l1, l2] = S.B.arm, d = Math.hypot(to[0] - sh[0], to[1] - sh[1]) || 1, h = lerp2(sh, to, Math.min(1, (l1 + l2 - 0.5) / d)), el = joint(sh[0], sh[1], h[0], h[1], l1, l2, b); this.limb(c, el, h, w, w * 0.8, skin); return { sh, el, h }; };
    const far = arm(-15, [r.ox, r.oy], 7.4, BLOOD, r.ox < 0 ? -1 : 1), fa = Math.atan2(far.h[1] - far.el[1], far.h[0] - far.el[0]);
    this.at(c, far.h[0], far.h[1], fa, () => {
      for (const [a, l] of [[-0.6, 15], [-0.2, 17], [0.2, 17], [0.6, 14]]) this.at(c, 3, 0, a, () => this.shape(c, [[0, -2.6], [l, -2], [l + 2, 0, l, 2], [0, 2.6]], P.skin, 2.8));
      this.at(c, 0, 0, 1.5, () => this.shape(c, [[0, -2.6], [11, -2], [12.6, 0, 11, 2], [0, 2.6]], P.skin, 2.8)); this.ball(c, 1, 0, 6.6, P.skin, 3);
    });
    const fs = sleeve(this, c, S, far, 13, 44, cream); woven(this, c, fs.m[0], fs.m[1], 0.6, "#b3123a");

    /* trousers as stiff as boards, bare feet */
    const leg = (fx, fy, s) => {
      const near = s > 0, hip = [r.hx + s * 7, r.hy], kn = joint(hip[0], hip[1], fx, fy - 9, S.B.leg[0], S.B.leg[1], -1), col = near ? "#fffaf0" : "#e6d6cc", low = near ? "#d8c4cc" : "#a8909f", hem = fy - 13;
      this.shape(c, [[fx - 9, fy - 14], [fx - 11, fy - 1], [fx + 17, fy], [fx + 21, fy - 5, fx + 15, fy - 8], [fx + 9, fy - 15]], near ? P.skin : "#d9c3cf", 3.6);
      for (const x of [9, 13, 17]) this.line(c, [[fx + x, fy - 6 + (x - 9) * 0.2], [fx + x + 0.6, fy - 1]], INK, 1.6);
      const A = [hip[0] + 13, hip[1] - 6], C = [fx + 27, hem + 1], D = [fx - 28, hem - 1], F = [hip[0] - 15, hip[1] - 6], B = [(A[0] + C[0]) / 2 + (near ? 9 : 5), (A[1] + C[1]) / 2 - 4], E = [(F[0] + D[0]) / 2 - (near ? 4 : 9), (F[1] + D[1]) / 2 - 4];
      this.at(c, fx, hem, 0, () => { const o = ([x, y]) => [x - fx, y - hem]; this.shape(c, [o(A), o(B), o(C), [0, 6], o(D), o(E), o(F)], this.cel(-28, 0, 28, 0, low, col, near ? 0.36 : 0.5), 4); });
      // hem and lattice in gold thread
      const q = (a, b, k) => lerp2(a, b, k), h1 = q(C, B, 0.16), h2 = q(D, E, 0.16); this.flat(c, [C, [fx, hem + 6], D, h2, [fx, hem + 0.5], h1], near ? gold : "#b98030"); this.line(c, [h1, [fx, hem + 0.5], h2], INK, 2);
      const g = near ? "#e0a030" : "#a87838"; for (const k of [0.2, 0.42, 0.64, 0.86]) this.line(c, [q(F, A, k), q(E, B, k), q(h2, h1, k)], k === 0.42 ? tint(low, -0.35) : g, k === 0.42 ? 2.4 : 1.8);
      if (near) { woven(this, c, ...q(q(E, B, 0.72), q(D, C, 0.72), 0.3), 0.62); woven(this, c, ...q(q(E, B, 0.2), q(D, C, 0.2), 0.55), 0.5, "#f2b632"); }
    };
    leg(r.bx, r.by, -1); leg(r.fx, r.fy - stamp * 11, 1);

    this.at(c, r.hx, r.hy, r.torso, () => {
      // short skirts of the coat
      for (const [x, a, col, low] of [[-15, 0.3, cream, "#b0907c"], [15, -0.26, white, cream]]) this.at(c, x, -7, a, () => {
        this.shape(c, [[-14, 0], [13, 0], [19, 24], [-19, 24]], this.cel(-16, 0, 18, 0, low, col, 0.36), 3.8); this.flat(c, [[-18, 18.6], [18, 18.6], [19, 24], [-19, 24]], RED); this.line(c, [[-17.6, 17], [17.6, 17]], gold, 2.8);
        woven(this, c, 1, 8, 0.44, x > 0 ? "#e0203f" : "#b3123a");
      });
      // brocade coat with wide shoulders
      this.shape(c, [[-20, -4], [-27, -24, -31, -41], [-22, -53, -8, -55], [8, -56, 21, -52], [33, -46, 30, -34], [25, -18, 22, -4], [0, 3, -20, -4]], this.cel(-28, 0, 30, 0, cream, white, 0.36), 4);
      woven(this, c, -17, -27, 0.72, "#b3123a"); woven(this, c, 22, -24, 0.6);
      for (const [x, y] of [[-24, -42], [-10, -13], [25, -40]]) this.flat(c, [[x - 5, y], [x, y - 5], [x + 5, y], [x, y + 5]], gold);
      // layered collar
      this.shape(c, [[-9, -56], [14, -56], [17, -48], [9, -20], [3, -20]], RED, 3); this.shape(c, [[-1, -56], [12, -56], [9, -36]], P.skin, 2.6);
      this.shape(c, [[-13, -56], [-5, -57], [12, -22], [8, -10], [2, -12]], gold, 3.2); this.line(c, [[-8, -54], [6, -20]], "#b3123a", 1.8);
      this.shape(c, [[13, -56], [21, -54], [13, -24], [8, -20], [9, -30]], gold, 3.2);
      // sash, tied like a gift
      this.shape(c, [[-23, -13], [0, -7, 24, -13], [25, 1], [0, 7, -23, 1]], this.cel(-22, 0, 24, 0, BLOOD, RED, 0.36), 3.8); this.line(c, [[-22, -6], [0, 0, 24, -6]], P.crest, 2.6);
      this.shape(c, [[10, -4], [2, 8, 4, 22], [10, 19], [13, 25], [18, 10, 15, -4]], RED, 3); this.shape(c, [[11, -6], [-2, -16, -4, -4], [-2, 5, 11, -3]], RED, 3); this.shape(c, [[13, -6], [24, -17, 27, -5], [26, 4, 13, -3]], RED, 3); this.ball(c, 12, -4.6, 4.6, P.crest, 2.8);
    });
    if (ahead) mane();

    /* the head under its mountain of hair */
    const w1 = wave(this, 2.2) * 1.4, dead = over && t > 0.38;
    this.at(c, face[0], face[1], turn, () => {
      const sag = over ? clamp(-r.tilt / 1.45, 0, 1) : 0;
      c.scale(1.2, 1.2);
      const ear = (x, a, k) => this.at(c, x, -36, a + (st === "idle" && wave(this, 1.3, x) > 0.95 ? 0.16 : 0), () => { c.scale(k, 1); this.shape(c, [[-9, 6], [-12, -10, -3, -21], [8, -14, 10, 4]], RED, 3.6); this.flat(c, [[-5, 3], [-7, -7, -2, -14], [5, -9, 6, 2]], P.crest); });
      ear(24, 0.5, 0.8);
      this.shape(c, [[14, 12], [26, 21], [23, 8], [35, 10], [28, -2], [41, -8], [31, -15], [40, -29], [28, -29], [30, -45], [18, -40], [12, -56], [2, -45], [-10, -59], [-16, -44], [-31, -50], [-30, -35], [-46, -33], [-36, -20], [-51, -11], [-37, -5], [-47, 9], [-33, 9], [-37, 25], [-24, 19], [-18, 31], [-8, 16]], this.cel(-46, 0, 36, 0, BLOOD, RED, 0.3), 4);
      ear(-26, -0.55, 1);
      for (const l of [[[-14, -24], [-22, -32, -23, -39]], [[-20, -14], [-32, -20, -37, -27]], [[-20, -2], [-32, -6, -41, -10]], [[-19, 6], [-27, 10, -30, 18]], [[0, -36], [-3, -42, -9, -52]], [[23, -14], [28, -21, 32, -26]]]) this.line(c, l, NIGHT, 2.4);
      for (const l of [[[-8, -35], [-13, -40, -15, -40]], [[8, -36], [10, -43, 11, -49]], [[18, -33], [22, -37, 26, -40]]]) this.line(c, l, FLAME, 3);
      // face like porcelain
      this.shape(c, [[-13, -10], [2, -22, 17, -12], [21, -4], [19, 7], [14, 17, 4, 20], [-8, 17, -13, 6], [-14, -2, -13, -10]], this.cel(-14, 0, 20, -3, "#d2b6c6", P.skin, 0.27), 3.8);
      // kumadori: the lion's sinews in red, edged with gold
      const red = "#e0203f";
      this.flat(c, [[7, -2], [2, -9, -11, -14], [-9, -9], [-14, -7], [-2, -7, 5, 2]], red); this.flat(c, [[10.6, -2], [14, -8, 20, -11], [18.6, -7], [21, -5], [15, -5, 11.4, 2]], red);
      this.flat(c, [[-13, 1], [-4, 4, -2, 14], [-5, 15], [-7, 8, -13.6, 6]], red); this.flat(c, [[20.4, 1], [16, 4, 15.6, 12], [17.4, 11], [17.6, 7, 20, 5]], red);
      this.line(c, [[-12, -16], [0, -13, 7, -6]], gold, 1.8); this.line(c, [[19, -14], [14, -11, 10.6, -6]], gold, 1.8);
      this.flat(c, [[7, -18], [9, -21], [11, -18], [9, -9]], red);
      if (dead) { this.line(c, [[-7, -1], [-1, 3, 4.6, 1]], INK, 2.8); this.line(c, [[12, 1], [15, 3, 19, -0.6]], INK, 2.8); }
      else if (st === "hit") { this.line(c, [[-6, -4], [3, 0.6], [-5, 3]], INK, 2.8); this.line(c, [[19, -4], [12.6, 0.6], [18, 3]], INK, 2.6); }
      else if (st === "idle" && !still && this.clock % 3.7 < 0.13) { this.line(c, [[-7, 0], [-1, 3, 5, 1.4]], INK, 2.8); this.line(c, [[12, 1.4], [16, 2.6, 19.6, 0]], INK, 2.8); }
      else {                                                         // a glare that is held until the clappers stop
        this.flat(c, [[-9, -4.6], [0, -9, 6.4, 1], [0, 6, -7, 1.6]], INK); this.flat(c, [[20.6, -4.6], [15, -8, 11, 1], [15, 5, 19.6, 1.4]], INK);
        this.flat(c, [[-6, -2.8], [-0.6, -5.4, 4, 0.6], [-0.6, 3, -5, 0.6]], "#ffffff"); this.flat(c, [[19, -2.6], [15.6, -5, 12.6, 0.6], [15.6, 2.6, 18.4, 0.6]], "#ffffff");
        dot(this, c, 0, -1, 2.9, gold); dot(this, c, 0.5, -0.9, 1.6, INK); dot(this, c, 15.4, -1, 2.5, gold); dot(this, c, 15.2, -0.9, 1.4, INK);
      }
      this.line(c, [[8.4, 1], [12, 6, 8, 6.6], [6.4, 6.4]], "#a87f92", 1.9);
      if (st === "win" || (atk && t > 0.13 && t < 0.5)) { this.shape(c, [[-1, 10], [8, 7.6, 16, 10], [15, 17, 7.6, 17.4], [0, 17, -1, 10]], "#5a0a1c", 2.6); this.flat(c, [[1.4, 10.4], [8, 9.4, 14, 10.4], [13.4, 12], [8, 11.4, 2, 12.2]], "#fffaf0"); this.line(c, [[-2, 9.6], [8, 6.6, 17, 9.6]], red, 2.2); }
      else { this.flat(c, [[-1, 13.6], [3, 9, 7.6, 10.4], [12, 9, 16, 13], [8, 17, -1, 13.6]], red); this.line(c, [[-2, 14.4], [4, 10.6, 8, 12.4], [12, 10.6, 17, 13.6]], INK, 2.4); }
      // fringe parted in the middle, falling past the cheeks
      const fall = (x, k) => sag ? [x - 4 * sag, k * (1 - sag * 0.45)] : [x + w1 * k * 0.03, k];
      this.shape(c, [[9, -30], [4, -18, -8, -13], [-10, -6], [-13, -2], [-12, 10], [-16, 16], fall(-14, 30), [-20, 26], fall(-22, 46), [-25, 30], fall(-31, 36), [-30, 14], [-36, 6], [-28, -10], [-26, -26, -10, -34]], this.cel(-34, 0, 6, 0, BLOOD, RED, 0.4), 3.6);
      this.shape(c, [[8, -30], [13, -19, 19, -14], [21, -6], [22.4, 4], [20, 14], fall(25, 27), [27, 16], fall(33, 22), [30, 4], [34, -6], [28, -18], [24, -31, 12, -34]], RED, 3.6);
      for (const l of [[[-2, -24], [-18, -16, -20, 2], [-20, 16]], [[-8, -26], [-25, -16, -27, 6]]]) this.line(c, l, NIGHT, 2.2); this.line(c, [[14, -26], [25, -16, 26, 4]], NIGHT, 2.2); this.line(c, [[2, -26], [-12, -20, -15, -6]], FLAME, 2.8);
      // golden band with a peony over the brow
      this.shape(c, [[-22, -23], [-6, -34, 9, -34], [22, -33, 29, -22], [28, -16], [20, -26, 9, -27], [-6, -27, -20, -16]], this.cel(-20, 0, 28, 0, "#c47f1c", P.crest, 0.34), 3.4);
      this.shape(c, [[9, -44], [17, -35, 15, -27], [9, -20, 3, -27], [1, -35, 9, -44]], P.crest, 3); this.ball(c, 9, -30, 4, RED, 2.4);
    });
    /* near arm with the branch */
    if (this.holds()) this.weapon(c, r.wx, r.wy, r.wa);
    const near = arm(17, [r.wx, r.wy], 7.8, RED, 1), ns = sleeve(this, c, S, near, 13, 46, white);
    woven(this, c, ns.m[0], ns.m[1], 0.72); this.flat(c, [[near.sh[0] - 5, near.sh[1] + 5], [near.sh[0], near.sh[1]], [near.sh[0] + 5, near.sh[1] + 5], [near.sh[0], near.sh[1] + 10]], gold);
    this.ball(c, near.h[0], near.h[1], 7.2, P.skin, 3.6); this.line(c, [[near.h[0] + 1, near.h[1] - 3], [near.h[0] + 6, near.h[1] - 2]], INK, 1.7); this.line(c, [[near.h[0] + 1, near.h[1] + 1.6], [near.h[0] + 6, near.h[1] + 1.8]], INK, 1.7);

    /* everything that belongs to the air and the ground */
    world(this, c, r, () => {
      const late = atk && !still ? this.offset(this.rig(Math.max(0, t - 0.1))) : this.offset(r), now = still ? 0.7 : this.clock, flap = (k) => (still ? 0.8 : 0.25 + 0.75 * Math.abs(Math.sin(now * 7 + k)));
      if (stamp > 0 || (st === "idle" && !still)) puff(this, c, this.offset(r) + r.fx + 6, -4, (this.clock % 4.6) / 0.35, 1, "#ffe6c0");
      const settle = clamp((t - 0.55) / 0.4, 0, 1), lift = atk ? clamp(t / 0.15, 0, 1) * clamp((0.86 - t) / 0.3, 0, 1) : 0, one = [late + 86 - lift * 40 + Math.sin(now * 1.1) * 12, -132 - lift * 62 + Math.sin(now * 2.3) * 9], two = [late - 78 + Math.sin(now * 0.9 + 2) * 12, -158 + Math.sin(now * 1.9 + 1) * 9];
      if (over) { const toe = toWorld(this, r, [r.fx + 18, r.fy - 6]), a = lerp2(one, [toe[0], toe[1] - 2], settle), b = lerp2(two, [late - 104 + Math.sin(now * 1.1) * 8, -88 + Math.sin(now * 2.1) * 5], settle); butterfly(this, c, a[0], a[1], -0.2, 0.86, settle < 1 ? flap(0) : 0.6 + wave(this, 1.6) * 0.3); butterfly(this, c, b[0], b[1], 0.1, 0.8, flap(1)); }
      else { butterfly(this, c, one[0], one[1], -0.45 + Math.sin(now * 1.1) * 0.2, 0.9, flap(0)); butterfly(this, c, two[0], two[1], 0.4, 0.84, flap(1)); }
      if (over && t > 0.45) for (const [x, y, a, k, w, d] of [[46, -4, 0.4, 0.5, false, 0], [-158, 4, 0.9, 0.62, true, 0.1], [-24, 8, 0.2, 0.42, false, 0.16]]) { const q = clamp((t - 0.45 - d) / 0.22, 0, 1); if (q > 0) this.at(c, this.offset(r) + x, y - (1 - q * q) * 60, a * q, () => { c.scale(1, 0.72); peony(this, c, 0, -8, a, k, w); }); }
      if (atk && !still && t > 0.2 && t < 0.52 && this.mode !== "rim") {              // petals torn loose by the blow
        const q = (t - 0.2) / 0.32, x0 = this.offset({ dash: 1, px: 0 }) + 138; c.globalAlpha = this.alpha * clamp((1 - q) * 2.4, 0, 1);
        for (const [x, y, u, v, k] of [[-10, -84, -46, -50, 1.1], [6, -70, 40, -36, 1.3], [0, -92, 6, -66, 1], [10, -50, 52, 10, 1.2], [-14, -56, -44, 6, 1], [4, -104, 34, -64, 0.9]]) this.at(c, x0 + x + u * q, y + v * q + q * q * 46, q * 5 + k * 3, () => { c.scale(k, k); this.shape(c, [[-7, 0], [-3, -8, 6, -5], [9, 1, 5, 5], [-3, 7, -7, 0]], k > 1.05 ? "#ff8a98" : "#fff1ee", 2.4); });
        c.globalAlpha = this.alpha;
      }
    });
  },
  weapon(c, x, y, a) {
    this.at(c, x, y, a, () => {
      this.shape(c, [[-24, -1], [8, -3.4, 44, -2], [44, 2], [8, 1.4, -25, 3]], "#6b4a2a", 3); this.shape(c, [[16, -1], [28, 6, 34, 16], [31, 18], [24, 8, 13, 2]], "#6b4a2a", 2.8);
      leaf(this, c, 14, -2, -0.9, 0.9); leaf(this, c, 30, 14, 1.2, 0.72); leaf(this, c, 40, -2, -1.2, 0.8); leaf(this, c, 2, 1, 1.9, 0.7);
      peony(this, c, 35, 19, 0.4, 0.66, true); peony(this, c, 54, -3, 0, 0.9, false);
    });
  },
});
}
