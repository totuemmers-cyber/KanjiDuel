/* ============================================================
   Kanji Duel — more N5 enemies: Ittan-momen, Bake-zōri
   draw and weapon are called with the Fighter as `this`; its brushes are in fighter.js.
   ============================================================ */
"use strict";
{
const TAU = Math.PI * 2, HALF = Math.PI / 2;
const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, TAU); c.fillStyle = col; c.fill(); } };
const cross = (f, c, x, y, s, col, w) => { f.line(c, [[x - s, y - s], [x + s, y + s]], col, w); f.line(c, [[x + s, y - s], [x - s, y + s]], col, w); };
const soft = (l) => l.slice(1).map((p, j) => (j === l.length - 2 ? p : [p[0], p[1], (p[0] + l[j + 2][0]) / 2, (p[1] + l[j + 2][1]) / 2]));
/* the two sides of a strip along points; w = half width at each */
const along = (pts, w) => {
  const L = [], R = [], n = pts.length;
  for (let j = 0; j < n; j++) {
    const a = pts[Math.max(0, j - 1)], b = pts[Math.min(n - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / d * w[j], y = (b[0] - a[0]) / d * w[j];
    L.push([pts[j][0] + x, pts[j][1] + y]); R.push([pts[j][0] - x, pts[j][1] - y]);
  }
  return { L, R };
};
/* n points on a smooth curve through the given ones */
const spline = (k, n) => Array.from({ length: n }, (_, i) => {
  const s = i / (n - 1) * (k.length - 1), j = Math.min(k.length - 2, Math.floor(s)), t = s - j, a = k[Math.max(0, j - 1)], b = k[j], d = k[j + 1], e = k[Math.min(k.length - 1, j + 2)];
  return [0, 1].map((m) => 0.5 * (2 * b[m] + (d[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * d[m] - e[m]) * t * t + (3 * b[m] - a[m] - 3 * d[m] + e[m]) * t * t * t));
});
const relax = (p) => { for (let k = 0; k < 4; k++) p = p.map((q, j) => (j && j < p.length - 1 ? [0, 1].map((m) => (p[j - 1][m] + 2 * q[m] + p[j + 1][m]) / 4) : q)); return p; };
const blink = (f) => !calm() && f.state === "idle" && f.clock % 3.4 < 0.13;
/* star of short strokes where a blow lands */
const smack = (f, c, x, y, k, col) => {
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8 + 0.3, u = Math.cos(a), v = Math.sin(a), r0 = 24 + k * 14, r1 = r0 + (i % 2 ? 11 : 19) * (1 - k);
    f.line(c, [[x + u * r0, y + v * r0], [x + u * r1, y + v * r1]], INK, 7.5); f.line(c, [[x + u * r0, y + v * r0], [x + u * r1, y + v * r1]], col, 4);
  }
};

/* ===== Ittan-momen: a strip of cotton that never came back from the washing line ===== */
/* its body is a curve: head (hx, hy), then six points down to the hem · wide: how flat the cloth lies · wave: how much it ripples */
const strip = (head, body, near, far, wa, ha, o = {}) => {
  const p = { ...pose(head[0], head[1], 0, ha, near[0], near[1], wa, 10, 0, -50, 0, far[0], far[1]), wide: 1, wave: 1, ...o };
  body.forEach(([x, y], i) => { p["x" + i] = x; p["y" + i] = y; });
  return p;
};
defineFoe({
  id: "momen", level: "n5", temper: "quick", name: "木綿", sub: "ITTAN-MOMEN · THE FLYING CLOTH", call: "IT", size: 1.06,
  intro: "A strip of cotton slipped off the washing line one windy day and liked it. It wipes away whatever is not firmly learned.",
  colors: { foe: "#7fa8f0", deep: "#2b437f", glow: "#e2ecff", slab: "#22386f", under: "#0f1424", name: "#fff6e4" },
  palette: { robe: "#f6f1e4", trim: "#a9b6d6", skin: "#f6f1e4", helm: "#2f4f9c", crest: "#ffd257", cloth: "#7fa8f0" },
  crest: [
    { fill: "#2f4f9c", d: "M20 100 24 74H78L84 100Z" },
    { fill: "none", stroke: "#dfe9ff", "stroke-width": "3", d: "M26 96A12 12 0 0 1 50 96 12 12 0 0 1 74 96M38 84A12 12 0 0 1 62 84" },
    { fill: "#f6f1e4", stroke: "#140d1c", "stroke-width": "4", d: "M22 78Q8 48 18 20L4-14Q30 0 50 4 78 2 86 24 94 52 80 76 52 92 22 78Z" },
    { fill: "#a9b6d6", d: "M24 76Q12 48 21 20L9-9Q22 0 32 3 22 40 40 82 30 80 24 76Z" },
    { fill: "#2f4f9c", stroke: "#140d1c", "stroke-width": "3.6", d: "M36 2Q70-4 87 22L97 44Q58 38 36 2Z" },
    { fill: "none", stroke: "#dfe9ff", "stroke-width": "3", d: "M52 10Q70 10 80 26" },
    { fill: "#ffd257", stroke: "#140d1c", "stroke-width": "3.4", d: "M22 38Q38 34 47 47 44 60 33 59 22 54 22 38ZM84 42Q68 36 58 47 60 60 70 59 82 56 84 42Z" },
    { fill: "#140d1c", d: "M36 44H43V57H37ZM68 44H75V56H68ZM16 33 49 45 47 51 18 41ZM88 38 56 45 57 51 87 45Z" },
    { fill: "#22305e", stroke: "#140d1c", "stroke-width": "3", d: "M28 65Q52 76 82 62 76 82 54 81 36 80 28 65Z" },
    { fill: "#fff", d: "M66 69 75 66 72 77Z" },
  ],
  build: { leg: [10, 10], arm: [10, 10], spine: 10, neck: 10, chains: [], gap: 126, size: 1, hop: 10 },
  poses: {
    idle:   strip([20, -144], [[-18, -112], [6, -80], [-10, -46], [-48, -30], [-86, -46], [-112, -80]], [48, -100], [34, -92], 1.2, 0),
    coil:   strip([-16, -146], [[-46, -112], [-18, -84], [-32, -48], [-70, -38], [-96, -66], [-78, -100]], [24, -106], [8, -88], -0.5, -0.16, { wave: 0.4 }),
    dash:   strip([8, -150], [[-28, -122], [-30, -84], [-14, -48], [18, -30], [50, -30], [84, -44]], [42, -112], [28, -94], -0.4, 0.12, { wave: 0 }),
    strike: strip([-8, -148], [[-40, -114], [-28, -72], [16, -56], [62, -74], [104, -102], [142, -92]], [32, -112], [16, -96], -0.5, 0.14, { wave: 0 }),
    follow: strip([-4, -144], [[-38, -112], [-28, -70], [18, -56], [72, -84], [128, -104], [122, -60]], [36, -108], [20, -92], -0.2, 0.2, { wave: 0 }),
    hit:    strip([2, -138], [[-38, -122], [-56, -84], [-46, -48], [-68, -24], [-104, -30], [-130, -62]], [36, -92], [22, -74], -0.5, -0.42, { wave: 0.3 }),
    win:    strip([18, -156], [[-16, -126], [10, -92], [-4, -56], [-42, -40], [-76, -62], [-82, -106]], [46, -116], [-40, -92], -1.1, -0.12),
    fall:   strip([-116, -30], [[-82, -20], [-56, -34], [-32, -14], [-6, -28], [22, -11], [56, -12]], [-72, -10], [-94, -11], 0.1, -1.36, { wide: 0.62, wave: 0 }),
  },
  draw(c, S) {
    const { r, P } = S, holds = this.holds(), hurt = this.state === "hit" || !holds, still = calm(), now = this.clock, white = P.robe, grey = P.trim, blue = P.helm, navy = hexTint(blue, -0.42);
    const key = [[r.hx, r.hy]], live = still ? 0 : r.wave;
    for (let i = 0; i < 6; i++) { const s = Math.sin(now * 2.7 - i * 0.95) * live, k = i / 5; key.push([r["x" + i] + s * 4.5 * (1 - k * 0.6), r["y" + i] + s * (1 + 9 * k * k)]); }
    c.save();
    if (!holds) { c.rotate(-r.tilt); c.translate(0, -r.lift); }          // cloth does not topple over, it drops
    const N = 45, TURN = 23, pts = relax(spline(key, N)), half = pts.map((_, j) => { const q = (j - TURN) / 2.6; return (16.5 + 2.5 * j / N) * r.wide * (1 - 0.72 * Math.exp(-q * q)); });
    const { L, R } = along(pts, half), dir = (j) => { const a = pts[Math.max(0, j - 1)], b = pts[Math.min(N - 1, j + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
    // a fold that runs back and down lies in shade over its whole width: flat cloth, not a tube
    const across = (j, k) => [L[j][0] + (R[j][0] - L[j][0]) * k, L[j][1] + (R[j][1] - L[j][1]) * k], dusk = pts.map((_, j) => clamp(0.35 - Math.cos(dir(j) - 0.25) * 1.9, 0, 1));
    const range = (a, b, f) => Array.from({ length: b - a + 1 }, (_, i) => f(a + i));
    const piece = (a, b) => {                                             // drawn from the hem up, so that the cloth can lie over itself
      const e = Math.min(N - 1, b + 1), m = this.mode, back = a >= TURN, base = back ? blue : white;
      c.strokeStyle = m === "ink" ? INK : m === "rim" ? "#ffd48a" : "#ffffff"; c.lineWidth = 4.2;
      for (const side of [L, R]) { this.path(c, side.slice(a, b + 1), true); c.stroke(); }
      if (m === "rim") return;
      const body = [...L.slice(a, e + 1), ...R.slice(a, e + 1).reverse()];
      this.path(c, body); c.fillStyle = m === "ink" ? base : "#ffffff"; c.fill(); if (m !== "ink") return;
      if (!back) this.flat(c, [...L.slice(a, e + 1), ...range(a, e, (j) => across(j, dusk[j])).reverse()], grey);
      for (const k of [0.13, 0.87]) this.line(c, range(a, e, (j) => across(j, k)), back ? "#e4ecff" : blue, 1.8);
    };
    const arm = (from, to, a, col, shade) => {
      const el = [(from[0] + to[0]) / 2 - 3, Math.min((from[1] + to[1]) / 2 + 7, holds ? 0 : -5)], T = along(spline([from, el, to], 7), [1, 3.6, 4.8, 5.4, 6, 6.4, 6.6]), rr = T.R.slice().reverse();
      this.shape(c, [T.L[0], ...soft(T.L), rr[0], ...soft(rr)], col, 3.6);
      this.at(c, to[0], to[1], a, () => {                                // a hand made of cloth corners
        this.shape(c, [[-6, -7], [4, -9, 8, -7], [21, -6], [13, -1], [20, 5], [9, 5], [8, 13], [-1, 8], [-7, 6]], this.cel(0, -8, 0, 10, col, shade, 0.56), 3.6);
        this.line(c, [[3, -3], [9, -1.6]], shade, 1.8);
      });
    };
    const flap = still ? 0 : Math.sin(now * 2.6) * 0.14 * live;
    arm(pts[8], [r.ox, r.oy], r.wa + 0.25 - flap, grey, hexTint(grey, -0.25));
    // the hem with its fringe
    const la = dir(N - 1), hw = half[N - 1], tip = pts[N - 1];
    this.at(c, tip[0], tip[1], la, () => { for (let i = 0; i < 5; i++) { const y = -hw * 0.86 + i * hw * 0.43, s = (still ? 0 : Math.sin(now * 5 + i) * 1.6) * r.wave; this.shape(c, [[-3, y - hw * 0.16], [10, y - hw * 0.14 + s], [-3, y + hw * 0.16]], white, 3); } });
    for (let a = N - 5; a >= 0; a -= 4) {
      piece(a, a + 4);
      if (this.mode !== "ink" || a < TURN) continue;
      // waves in white, dyed into the blue side; each row lies over the one before
      const e = Math.min(N, a + 6);
      c.save(); this.path(c, [...L.slice(a, e), ...R.slice(a, e).reverse()]); c.clip(); c.strokeStyle = "#e4ecff"; c.lineWidth = 2;
      for (let j = a + 2; j < a + 9; j += 2) if (j > TURN + 6 && j < N - 2) this.at(c, pts[j][0], pts[j][1], dir(j), () => {
        c.scale(1, r.wide); c.fillStyle = blue;
        for (let y = j % 4 ? -18 : -27; y < 28; y += 18) { c.beginPath(); c.arc(0, y, 10, HALF, -HALF); c.fill(); c.stroke(); c.beginPath(); c.arc(0, y, 5, HALF, -HALF); c.stroke(); }
      });
      c.globalAlpha = this.alpha * 0.55;
      this.flat(c, [...L.slice(a, e), ...range(a, e - 1, (j) => across(j, clamp(0.2 + Math.cos(dir(j)) * 1.5, 0, 0.36))).reverse()], navy);
      this.flat(c, [...R.slice(a, e), ...range(a, e - 1, (j) => across(j, 1 - clamp(0.2 - Math.cos(dir(j)) * 1.5, 0, 0.36))).reverse()], navy);
      c.globalAlpha = this.alpha; c.restore();
    }
    this.flat(c, [L[N - 3], L[N - 1], R[N - 1], R[N - 3]], white); this.line(c, [L[N - 3], R[N - 3]], INK, 2.2);
    for (const j of [15, 17]) this.line(c, [across(j, 0.06), across(j, 0.94)], blue, j === 15 ? 4.4 : 2);
    // head: the upper end, folded like a napkin
    this.at(c, r.hx, r.hy, r.head, () => {
      c.scale(1.12, 1.12);
      this.shape(c, [[-25, 27], [-18, 2, -21, -22], [-31, -44], [-12, -35, 0, -34], [18, -34, 25, -18], [28, 4, 24, 14], [31, 27], [14, 21, 2, 25], [-10, 29, -25, 27]], this.cel(-24, 2, 26, -3, grey, white, 0.26), 4);
      const lid = blink(this);
      if (hurt) { cross(this, c, 0, -3, 5, INK, 3.4); cross(this, c, 18, -4, 4, INK, 3.4); }
      else if (lid) { this.line(c, [[-8, -3], [1, 1, 8, -2]], INK, 3); this.line(c, [[13, -2], [18, 0, 24, -4]], INK, 3); }
      else {
        this.shape(c, [[-9, -9], [0, -10, 8, -3], [6, 5, 0, 4.6], [-8, 3, -9, -9]], P.crest, 2.6); this.shape(c, [[25, -9], [18, -10, 12.6, -3], [14, 5, 18.4, 4.4], [24, 3, 25, -9]], P.crest, 2.6);
        this.flat(c, [[1, -5], [5.4, -3.4], [4.6, 3.4], [0.6, 3.6]], INK); this.flat(c, [[17.4, -5.6], [21.4, -6], [21, 2.6], [17.6, 3.4]], INK);
        const sly = this.state === "attack" ? 0 : 1;
        if (sly) { this.flat(c, [[-11.5, -11], [8, -11], [8, -2.6], [-11, -4.6]], white); this.flat(c, [[12, -11], [23, -11], [24, -5], [12.4, -2.6]], white); }
        this.line(c, sly ? [[-10, -5], [0, -4.6, 8.6, -2]] : [[-11, -10.4], [0, -9.4, 8.6, -3]], INK, 3.8); this.line(c, sly ? [[26, -5.4], [18, -5, 12.4, -2.4]] : [[27, -10.4], [18, -10, 12.4, -3.4]], INK, 3.8);
      }
      if (hurt) this.line(c, [[0, 14], [5, 9, 9, 13], [13, 17, 18, 11]], INK, 2.8);
      else {
        const g = this.state === "win" || this.state === "attack" ? 5 : 0;
        this.shape(c, [[-6, 9], [9, 15, 24, 6], [21, 17 + g, 9, 18 + g], [-2, 18 + g, -6, 9]], "#22305e", 2.8);
        this.flat(c, [[14, 12.4], [19.6, 10], [18, 17]], "#ffffff");
        if (g) this.flat(c, [[1, 19], [8, 14, 15, 19], [9, 23.6, 1, 19]], "#e8596a");
      }
      // the front corner hangs over the brow, blue side out
      this.at(c, -8, -34, flap * 0.5, () => {
        this.shape(c, [[-4, 1], [20, -8, 33, 14], [44, 27], [26, 27, 14, 18], [2, 10, -4, 1]], this.cel(0, 0, 18, 26, blue, navy, 0.72), 3.6);
        this.line(c, [[7, 3], [20, 4, 30, 16]], "#e4ecff", 2);
      });
    });
    arm(pts[9], [r.wx, r.wy], r.wa + flap, white, grey);
    // it is still wet
    if (!still && holds) {
      if (this.state === "idle") { const u = (now * 0.55) % 1, y = tip[1] + 22 + u * u * 70; if (y < -3) this.shape(c, [[tip[0], y - 7], [tip[0] + 6, y + 3, tip[0], y + 4], [tip[0] - 6, y + 3, tip[0], y - 7]], "#a9dcff", 2.4); }
      const k = (this.t - PACE.impact / 1000 + 0.02) / 0.22;
      if (this.state === "attack" && k > 0 && k < 1) {
        smack(this, c, 124, -88, k, "#ffffff");
        for (const [u, v, s] of [[-1, -0.8, 6], [0.3, -1.2, 5], [1.1, -0.5, 7], [0.9, 0.5, 5], [-0.7, 0.6, 5]]) { const x = 124 + u * (26 + k * 34), y = -88 + v * (26 + k * 30) + k * k * 26; this.shape(c, [[x, y - s * 1.3], [x + s, y + s * 0.6, x, y + s * 0.7], [x - s, y + s * 0.6, x, y - s * 1.3]], "#a9dcff", 2.6); }
      }
    }
    c.restore();
  },
});

/* ===== Bake-zōri: a straw sandal, looking for whoever lost it ===== */
const SOLE = [[0, 9], [25, 9, 25, -12], [21, -44, 30, -74], [36, -119, 1, -121], [-35, -119, -31, -74], [-22, -44, -25, -12], [-25, 9, 0, 9]];
const wideAt = (y) => (y > -44 ? 23 : 23 + 7.5 * Math.sin(clamp((-44 - y) / 44, 0, 1) * Math.PI / 2)) * Math.sqrt(1 - Math.pow(clamp((-88 - y) / 34, 0, 1), 2)) * (y > -6 ? 0.86 : 1);
defineFoe({
  id: "bakezori", level: "n5", temper: "quick", name: "草履", sub: "BAKE-ZŌRI · THE LOST SANDAL", call: "IT", size: 1.06,
  intro: "It lost its foot in a muddy puddle and has been jogging after it ever since. It reads footprints fluently. Your brushwork is another matter.",
  colors: { foe: "#e3b04b", deep: "#7a4a16", glow: "#ffeab4", slab: "#5a3512", under: "#150e08", name: "#fff6e4" },
  palette: { robe: "#e3b04b", trim: "#9a6424", skin: "#d98d62", helm: "#5c3512", crest: "#f7e2a0", cloth: "#d8303a" },
  crest: [
    { fill: "#9a6424", d: "M4 6-6-2 6-2 4-12 16-6 26-20 34-14H66L78-20 84-6 98-10 94 2 106 6 96 16 104 60 92 92H8L-4 60 4 20-6 14Z" },
    { fill: "#e3b04b", stroke: "#140d1c", "stroke-width": "4", d: "M50-16Q94-16 92 34 88 70 82 100H18Q12 70 8 34 6-16 50-16Z" },
    { fill: "none", stroke: "#a87428", "stroke-width": "3", d: "M22 4 30-2M36-4 44-8M58-8 66-4M72-2 80 6M14 24 20 16M80 16 86 24M14 44 22 38M78 38 86 44M18 70 26 64M74 64 82 70M22 90 30 84M72 84 80 90" },
    { fill: "none", stroke: "#140d1c", "stroke-width": "17", "stroke-linecap": "round", d: "M50-4Q20 18 14 62M50-4Q80 18 86 62" },
    { fill: "none", stroke: "#d8303a", "stroke-width": "10", "stroke-linecap": "round", d: "M50-4Q20 18 14 62M50-4Q80 18 86 62" },
    { fill: "#fffaf0", stroke: "#140d1c", "stroke-width": "4", d: "M50 14A21 21 0 1 0 50 56 21 21 0 1 0 50 14Z" },
    { fill: "#3f8f4a", d: "M54 23A12 12 0 1 0 54 47 12 12 0 1 0 54 23Z" },
    { fill: "#140d1c", d: "M55 28A7 7 0 1 0 55 42 7 7 0 1 0 55 28Z" },
    { fill: "#fff", d: "M59 27A3.4 3.4 0 1 0 59 34 3.4 3.4 0 1 0 59 27Z" },
    { fill: "#4a1018", stroke: "#140d1c", "stroke-width": "3.6", d: "M24 62Q50 72 76 62 74 90 50 90 26 90 24 62Z" },
    { fill: "#fffaf0", d: "M36 66 48 68V76H37ZM58 67 68 65 66 73H58Z" },
    { fill: "#f0607c", d: "M34 84Q50 72 66 84 58 90 50 89 42 90 34 84Z" },
  ],
  build: { leg: [27, 28], arm: [27, 28], spine: 60, neck: 30, chains: [], gap: 120, size: 1, hop: 40, drop: [44, -7, 0.05] },
  poses: {
    idle:   pose(-6, -54, 0.08, 0, 46, -78, -1.15, 12, 0, -22, 0, -48, -74),
    coil:   pose(-18, -40, -0.3, 0, 6, -142, -2.3, 14, 0, -38, 0, -56, -44),
    dash:   pose(2, -58, 0.3, 0, 46, -142, -1.9, 36, -22, -34, -26, -36, -104),
    strike: { ...pose(2, -54, 0.36, 0, 78, -104, 0.16, 34, -14, -44, -28, -42, -98), lift: -12 },
    follow: pose(6, -43, 0.42, 0, 76, -66, 0.62, 34, 0, -34, 0, -46, -84),
    hit:    pose(-18, -54, -0.42, 0, 26, -122, -1.7, 26, -20, -22, 0, -70, -104),
    win:    pose(-4, -54, -0.06, 0, 42, -144, -1.45, 12, 0, -20, 0, -60, -72),
    fall:   pose(28, -46, -0.12, 0, 60, -116, 0, 72, -26, 58, -2, 50, -70),
  },
  draw(c, S) {
    const { P, B } = S, r = { ...S.r }, straw = P.robe, brown = P.trim, skin = P.skin, dim = hexTint(skin, -0.34), holds = this.holds(), hurt = this.state === "hit" || !holds, still = calm(), now = this.clock;
    // always jogging; the steps fade in and out with the state
    const runs = this.state === "idle" || this.state === "win" ? clamp(this.t / 0.25, 0, 1) : this.state === "attack" ? clamp(1 - this.t / 0.07, 0, 1) : 0, jog = still ? 0 : runs, beat = now * 9.5, up = Math.sin(beat), bob = Math.abs(Math.cos(beat)) * 4 * jog;
    r.hy -= bob; r.wy -= bob * 0.6 + up * 3 * jog; r.oy += up * 7 * jog - bob * 0.5; r.wa += up * 0.07 * jog;
    const step = (s) => Math.max(0, up * s) * jog;
    const tilt = r.torso + up * 0.03 * jog, p = (x, y) => [r.hx + Math.cos(tilt) * x - Math.sin(tilt) * y, r.hy + Math.sin(tilt) * x + Math.cos(tilt) * y];
    const leg = (side, x, y, col) => {
      const k = step(side), hip = p(side * 10, 0), f = [x - k * 9, y - k * 17], kn = joint(hip[0], hip[1], f[0], f[1] - 6, B.leg[0], B.leg[1], -1), a = holds ? k * 0.5 + clamp(-y / 40, 0, 1) * (side < 0 ? 1.1 : -0.35) : side > 0 ? -0.9 : -0.3;
      this.limb(c, kn, [f[0], f[1] - 6], 5.6, 3.8, col, 1.25); this.limb(c, hip, kn, 6, 5.2, col);
      this.at(c, f[0], f[1] - 6, a, () => {
        this.shape(c, [[-5, -5], [-9, 0, -8, 6], [17, 6], [20, 2, 16, -1], [8, -2, 5, -6]], col, 3.6);
        this.line(c, [[12, 5], [12, 1]], tint(skin, -0.55), 1.6); this.line(c, [[16, 5], [15.6, 1.4]], tint(skin, -0.55), 1.6);
      });
      if (holds) for (const m of [0.35, 0.6]) { const q = [kn[0] + (f[0] - kn[0]) * m, kn[1] + (f[1] - 6 - kn[1]) * m]; this.line(c, [[q[0] - 2, q[1]], [q[0] - 4, q[1] + 3]], tint(skin, -0.6), 1.5); }
    };
    const arm = (from, to, bend, col) => {
      const L = Math.hypot(to[0] - from[0], to[1] - from[1]), k = Math.min(1, 54 / L), h = [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k], el = joint(from[0], from[1], h[0], h[1], B.arm[0], B.arm[1], bend);
      this.limb(c, el, h, 4.6, 3.6, col); this.limb(c, from, el, 5.2, 4.6, col);
      return h;
    };
    const fist = (h, col) => { this.ball(c, h[0], h[1], 6.6, col, 3.6); for (const k of [-2.2, 1.4]) this.line(c, [[h[0] + k, h[1] - 3.4], [h[0] + k + 0.8, h[1] + 3]], tint(skin, -0.55), 1.5); };
    const far = arm(p(-24, -50), [r.ox, r.oy], 1, dim); fist(far, dim);
    leg(-1, r.bx, r.by, dim); leg(1, r.fx, r.fy, skin);
    this.at(c, r.hx, r.hy, tilt, () => {
      // loose straws
      for (const [x, y, a, k] of [[-25, -4, 2.5, 1], [-6, 6, 1.8, 0.8], [15, 6, 1.1, 1], [-37, -78, 3.3, 0.8], [-26, -108, 3.9, 1], [-5, -119, 4.5, 0.8], [21, -112, 5.3, 1.1], [25, -30, 0.2, 0.9]]) this.at(c, x, y, a + (still ? 0 : Math.sin(now * 6 + x) * 0.09), () => {
        c.scale(k, k); this.shape(c, [[-7, -7], [4, -7, 12, -10], [6, -3], [18, -1], [7, 2], [13, 8], [2, 6, -7, 7]], straw, 3.4);
        this.line(c, [[-2, -2], [9, -1.4]], brown, 1.6);
      });
      // thickness of the sole, then its face
      c.save(); c.translate(-8, 1.5); this.shape(c, SOLE, brown, 4); c.restore();
      if (this.mode === "ink") { c.save(); c.translate(-4, 0.8); this.path(c, SOLE); c.strokeStyle = P.helm; c.lineWidth = 1.8; c.stroke(); c.restore(); }
      this.shape(c, SOLE, this.cel(-31, 0, 32, -8, "#b98232", straw, 0.3), 4);
      if (this.mode === "ink") {                                         // plaited straw, light and dark strands in one stroke each
        for (const [col, d, w] of [["#9a6424", 0, 1.8], ["#f9dc8c", 3, 1.8]]) {
          c.beginPath();
          for (let y = 1, n = 0; y > -114; y -= 9, n++) { const m = wideAt(y) - 5; for (let x = -m; x < m - 2; x += 9) { const s = n % 2 ? 1 : -1; c.moveTo(x + d, y - s * 3); c.lineTo(x + d + 5, y + s * 3); } }
          c.strokeStyle = col; c.lineWidth = w; c.stroke();
        }
      }
      // eye
      const ex = 3, ey = -72, lid = blink(this);
      if (hurt || lid) {
        this.ball(c, ex, ey, 16, hexTint(straw, -0.12), 3.6);
        if (hurt) cross(this, c, ex + 1, ey, 7.5, INK, 4.4); else this.line(c, [[ex - 13, ey + 1], [ex, ey + 9, ex + 14, ey + 1]], INK, 3.4);
      } else {
        const look = this.state === "idle" && !still ? Math.sin(now * 0.9) * 1.6 : 0;
        this.ball(c, ex, ey, 17, this.cel(-15, 0, 20, 0, "#d9cbb8", "#fffaf0", 0.26), 3.8);
        dot(this, c, ex + 5 + look, ey + 1, 9.4, "#3f8f4a"); dot(this, c, ex + 6 + look, ey + 1, 5.6, INK); dot(this, c, ex + 9 + look, ey - 3, 2.4, "#fff");
      }
      // mouth from edge to edge
      const g = this.state === "attack" || this.state === "win" ? 5 : 0;
      if (hurt) { this.shape(c, [[-13, -28], [-6, -38, 1, -32], [9, -38, 16, -29], [10, -20, 1, -23], [-8, -19, -13, -28]], "#4a1018", 3.2); this.flat(c, [[2, -24], [9, -30, 13, -26], [9, -21, 2, -24]], "#f0607c"); }
      else {
        this.shape(c, [[-18, -38], [2, -31, 21, -39], [21, -13 + g, 2, -13 + g], [-17, -13 + g, -18, -38]], "#4a1018", 3.4);
        this.flat(c, [[-11, -35.4], [-2, -34], [-2, -27], [-10, -28]], "#fffaf0"); this.flat(c, [[6, -34.4], [14, -36.4], [13, -29.4], [7, -28.4]], "#fffaf0");
        this.flat(c, [[-9, -20 + g], [2, -29 + g, 14, -20 + g], [8, -14.6 + g, 2, -14.6 + g], [-5, -14.6 + g, -9, -20 + g]], "#f0607c");
      }
      // thong
      for (const s of [-1, 1]) {
        const q = [[2, -103], [s * 21 + 3, -92, s * 25 + (s > 0 ? 1 : 0), -47]];
        this.path(c, q, true); c.strokeStyle = this.mode === "ink" ? INK : this.mode === "rim" ? "#ffd48a" : "#ffffff"; c.lineWidth = 12.6; c.stroke();
        this.line(c, q, s < 0 ? "#9c1f30" : P.cloth, 7.6); if (s > 0) this.line(c, [[9, -99], [22, -88, 24, -62]], "#ff8a80", 2);
      }
      this.shape(c, [[-5, -112], [2, -116, 9, -112], [10, -102, 7, -97], [2, -94, -3, -97], [-6, -102, -5, -112]], P.cloth, 3.4);
      this.line(c, [[-3, -105], [2, -102, 7, -105]], "#ff8a80", 2);
    });
    const to = [r.wx, r.wy], sh = p(24, -48), len = Math.hypot(to[0] - sh[0], to[1] - sh[1]), k = Math.min(1, 54 / len), h = [sh[0] + (to[0] - sh[0]) * k, sh[1] + (to[1] - sh[1]) * k];
    if (holds) this.weapon(c, h[0], h[1], r.wa);
    fist(arm(sh, to, 1, skin), skin);
    // the slap
    const e = (this.t - PACE.impact / 1000 + 0.02) / 0.24;
    if (this.state === "attack" && e > 0 && e < 1 && !still) smack(this, c, 118, -86, e, "#ffe27a");
  },
  /* its other half, held by the heel */
  weapon(c, x, y, a) {
    this.at(c, x, y, a, () => {
      if (this.state === "defeat") c.scale(1, 1 - 0.5 * clamp(this.t / 0.62, 0, 1));
      const sole = [[-9, 0], [-9, -11, 8, -11], [24, -9, 34, -13], [57, -16, 57, 0], [57, 16, 34, 13], [24, 9, 8, 11], [-9, 11, -9, 0]];
      c.save(); c.translate(-1, 4); this.shape(c, sole, this.palette.trim, 3.6); c.restore();
      this.shape(c, sole, this.cel(0, -14, 0, 14, this.palette.robe, "#b98232", 0.62), 3.6);
      for (let i = 0; i < 7; i++) this.line(c, [[-2 + i * 8, -7], [2 + i * 8, 0, -2 + i * 8, 7]], "#9a6424", 1.7);
      for (const s of [-1, 1]) { this.line(c, [[45, 0], [34, s * 11, 17, s * 9]], INK, 7); this.line(c, [[45, 0], [34, s * 11, 17, s * 9]], this.palette.cloth, 3.8); }
    });
  },
});
}
