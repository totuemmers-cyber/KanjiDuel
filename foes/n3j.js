/* ============================================================
   Kanji Duel — more N3 enemies: Fuguruma-yōhi, the letter wraith in her book cart, and the Deer King of the grove
   Both fall in their own way: in defeat they are drawn in the ground's frame, not in the turned one.
   Their poses carry extra numbers of their own; the engine blends them like the usual ones.
   ============================================================ */
"use strict";
{
const more = (extra, ...n) => ({ ...pose(...n), ...extra });
const num = (v, d) => (v === undefined || v !== v ? d : v);          // an extra number is missing while blending from another enemy
const lerp = (a, b, e) => a + (b - a) * e;
const lerp2 = (a, b, e) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e)];
const step = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const wave = (f, speed, shift = 0) => (calm() ? 0 : Math.sin(f.clock * speed + shift));
const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
const soft = (l) => l.slice(1).map((p, j) => (j === l.length - 2 ? p : [p[0], p[1], (p[0] + l[j + 2][0]) / 2, (p[1] + l[j + 2][1]) / 2]));
const loop = (A, B) => { const q = B.slice().reverse(); return [A[0], ...soft(A), q[0], ...soft(q)]; };
/* undo the turn of the falling body, keep its place */
const upright = (f, c, r, draw) => {
  c.save();
  if (f.state === "defeat") { c.rotate(-r.tilt); c.translate(0, -r.lift); c.beginPath(); c.rect(-400, -500, 800, 502); c.clip(); }      // hair and paper lie on the ground, not in it
  draw(); c.restore();
};
/* n points on a curve that leaves p in direction a and arrives at q in direction b */
const bend = (p, a, q, b, n, k0 = 0.45, k1 = 0.45) => {
  const d = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [p[0] + Math.cos(a) * d * k0, p[1] + Math.sin(a) * d * k0], v = [q[0] - Math.cos(b) * d * k1, q[1] - Math.sin(b) * d * k1];
  return Array.from({ length: n }, (_, i) => { const t = i / (n - 1), s = 1 - t; return [0, 1].map((j) => s * s * s * p[j] + 3 * s * s * t * u[j] + 3 * s * t * t * v[j] + t * t * t * q[j]); });
};
/* side(k) of a bent tube: -1 = left of its direction, 1 = right, 0 = the middle; ws = half widths */
const tube = (pts, ws) => {
  const n = pts.length, N = pts.map((p, j) => { const a = pts[Math.max(0, j - 1)], b = pts[Math.min(n - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; });
  return (k, extra = 0) => pts.map((p, j) => { const w = (typeof ws === "number" ? ws : ws[j]) * k + extra; return [p[0] + N[j][0] * w, p[1] + N[j][1] * w]; });
};
/* several outlines as one: ink only round the whole */
const union = (f, c, loops, fill, ink) => {
  c.beginPath();
  for (const pts of loops) { c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length > 2) c.quadraticCurveTo(p[0], p[1], p[2], p[3]); else c.lineTo(p[0], p[1]); } c.closePath(); }
  f.shape(c, null, fill, ink);
};

/* ===== Fuguruma-yōhi: old love letters that were never thrown away, and what became of them ===== */
const SUMI = "#33203a", PAPER = "#f6e6c6", AGED = "#cfae90", ROSE = "#e0608f", PLUM = "#8f2f5c";
/* columns of handwriting across a strip of paper: all ticks in one stroke */
const script = (f, c, T, n, from = 1, w = 1.7) => {
  if (f.mode !== "ink") return;
  const A = T(-0.66), B = T(0.66), row = (i, u, k0, k1) => { const p = lerp2(A[i], A[i + 1], u), q = lerp2(B[i], B[i + 1], u), s = lerp2(p, q, k0), e = lerp2(p, q, k1); c.moveTo(s[0], s[1]); c.lineTo(e[0], e[1]); };
  c.beginPath();
  for (let i = from; i < n - 1; i++) { row(i, 0.1, 0, 0.3 + (i % 3) * 0.12); row(i, 0.1, 0.62 + (i % 2) * 0.1, 0.95); row(i, 0.6, 0.06, 0.2); row(i, 0.6, 0.36, 0.7 + (i % 3) * 0.1); }
  c.strokeStyle = SUMI; c.lineWidth = w; c.stroke();
};
const paper = (f, c, pts, w, col = PAPER, ink = 3, from = 1) => {
  const T = tube(pts, pts.map((p, i) => Math.min(typeof w === "number" ? w : w[i], Math.max(2.4, -p[1])))); f.shape(c, loop(T(-1), T(1)), col, ink);      // flat where it lies on the ground
  f.flat(c, loop(T(0.62), T(1)), col === PAPER ? "#e2c6a4" : "#a98a78"); script(f, c, T, pts.length, from); return T;
};
/* a single sheet, lying or flying: x, y, angle, size, how flat it is seen */
const sheet = (f, c, x, y, a, k, flat = 1, col = PAPER) => f.at(c, x, y, a, () => {
  c.scale(k, k * flat);
  f.shape(c, [[-13, -8], [0, -10, 13, -8], [12, 0, 14, 8], [0, 6, -13, 8]], col, 2.8);
  if (f.mode === "ink") { c.beginPath(); for (let i = -9; i <= 9; i += 4.5) { c.moveTo(i, -5.4); c.lineTo(i, -0.6); c.moveTo(i + 0.4, 1.2); c.lineTo(i + 0.4, 1.4 + (i + 9) % 4 + 1.6); } c.strokeStyle = SUMI; c.lineWidth = 1.5; c.stroke(); }
});
/* a rolled scroll, seen from the side, along +x */
const roll = (f, c, x, y, a, l, w, cord = ROSE) => f.at(c, x, y, a, () => {
  f.shape(c, [[-l - 5, -w * 0.45], [l + 5, -w * 0.45], [l + 5, w * 0.45], [-l - 5, w * 0.45]], "#5a2b3f", 3);
  f.shape(c, [[-l, -w], [l, -w], [l + 1.6, 0, l, w], [-l, w], [-l - 1.6, 0, -l, -w]], f.cel(0, -w, 0, w, PAPER, AGED, 0.55), 3);
  f.shape(c, [[-2.4, -w], [2.4, -w], [2.4, w], [-2.4, w]], cord, 1.8);
});
/* scroll seen from its end */
const coilEnd = (f, c, x, y, rad, ink = 3) => { f.ball(c, x, y, rad, PAPER, ink); if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad * 0.58, 0.4, 5.6); c.strokeStyle = "#a97f6a"; c.lineWidth = 1.5; c.stroke(); } dot(f, c, x, y, rad * 0.24, "#5a2b3f"); };
/* a hand whose fingers were dipped in ink */
const inky = (f, c, h, a, grip) => f.at(c, h[0], h[1], a, () => {
  const skin = f.palette.skin;
  for (const [y, q, l] of grip ? [[-3.4, 0.1, 7], [0.2, 0.2, 7.4], [3.6, 0.3, 6.6]] : [[-4.4, -0.62, 12], [-1.8, -0.2, 14.5], [1.4, 0.14, 14], [4.4, 0.56, 11]]) f.at(c, 2, y, q, () => {
    f.limb(c, [0, 0], [l, 0], 2.9, 1.9, skin, 1); f.flat(c, [[l * 0.42, -2.6], [l * 0.56, 0], [l * 0.42, 2.6], [l, 1.9], [l + 1.9, 0], [l, -1.9]], SUMI);
  });
  f.ball(c, 0, 0, 5.6, skin, 3); dot(f, c, 1.4, 0.6, 2.9, skin);
});
const wheel = (f, c, x, y, R, turn, dim) => f.at(c, x, y, turn, () => {
  const wood = dim ? "#4a2a3e" : "#8d4a52", dark = dim ? "#2c1a2c" : "#5e2c40", gold = dim ? "#94713a" : f.palette.trim;
  f.ball(c, 0, 0, R, dark, 4);
  if (f.mode === "ink") {
    c.beginPath(); c.arc(0, 0, R - 2.4, 0, Math.PI * 2); c.strokeStyle = wood; c.lineWidth = 4.2; c.stroke();
    dot(f, c, 0, 0, R - 5, "#20121f");
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4, k = [Math.cos(a) * (R - 4), Math.sin(a) * (R - 4)]; f.line(c, [[-k[0], -k[1]], k], wood, 3); }
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; c.beginPath(); c.arc(0, 0, R - 2.2, a, a + 0.34); c.strokeStyle = gold; c.lineWidth = 4.6; c.stroke(); }
  }
  f.ball(c, 0, 0, 4.4, gold, 2.6);
});
defineFoe({
  id: "fuguruma", level: "n3", temper: "steady", name: "文車", sub: "FUGURUMA-YŌHI · LETTER WRAITH", call: "HER", size: 1.08,
  intro: "A hundred love letters, never answered and never thrown away. She is still waiting for a reply. Yours had better be legible.",
  colors: { foe: "#ff86b8", deep: "#7c2850", glow: "#ffe3e6", slab: "#6f2347", under: "#170f20", name: "#fff0dc" },
  palette: { robe: "#f6e6c6", trim: "#e0a94a", skin: "#fbeae2", helm: "#1d1524", crest: "#e0608f", cloth: "#ff86b8" },
  crest: [
    { fill: "#1d1524", d: "M50 0Q72-4 78 10L90 8 86 22 98 34 92 44 104 60 86 60 86 96H14L14 60-4 60 8 44 2 34 14 22 10 8 22 10Q28-4 50 0Z" },
    { fill: "#f6e6c6", stroke: "#1d1524", "stroke-width": "3", d: "M-10 2Q0-6 10-2 4 22 16 44L18 66 0 62Q-14 30-10 2ZM110 2Q100-6 90-2 96 22 84 44L82 66 100 62Q114 30 110 2Z" },
    { fill: "none", stroke: "#33203a", "stroke-width": "3.4", d: "M-5 8H5M-5 17H3M-4 26H5M-2 35H8M1 44H11M95 8H105M97 17H105M95 26H104M92 35H102M89 44H99" },
    { fill: "#fbeae2", d: "M23 42Q24 18 50 18 76 18 77 42 77 70 50 94 23 70 23 42Z" },
    { fill: "#d9aebb", d: "M50 18Q76 18 77 42 77 70 50 94Z", opacity: ".75" },
    { fill: "#f7e3bb", stroke: "#1d1524", "stroke-width": "2.8", d: "M27 18Q18 2 22-17 38-8 41 11ZM73 18Q82 2 78-17 62-8 59 11Z" },
    { fill: "#1d1524", d: "M50 8Q26 10 20 30L18 62Q26 40 40 26L44 33 50 23 56 33 60 26Q74 40 82 62L80 30Q74 10 50 8Z" },
    { fill: "#1d1524", d: "M25 47 45 36 47 42 27 52ZM75 47 55 36 53 42 73 52Z" },
    { fill: "#1d1524", d: "M25 53Q36 43 47 57 36 64 25 53ZM75 53Q64 43 53 57 64 64 75 53Z" },
    { fill: "#ff5f9f", d: "M31 53Q38 48 43 56 36 60 31 53ZM69 53Q62 48 57 56 64 60 69 53Z" },
    { fill: "#33203a", d: "M31 59H37L36 76 33.5 81 31 76ZM69 59H63L64 76 66.5 81 69 76Z" },
    { fill: "#33203a", d: "M50 67Q63 66 63 76 62 83 57 84L56 94 53.5 87 51 100 48 86 45 92 43 84Q38 83 37 76 37 66 50 67Z" },
    { fill: "#ff86b8", d: "M42 76Q50 70 58 76 56 81 50 81 44 81 42 76Z" },
  ],
  build: { leg: [30, 30], arm: [26, 27], spine: 40, neck: 13, chains: [], gap: 152, size: 1, hop: 7, drop: [62, -5, 0.05] },
  // hx = middle of the cart, hy = height of her waist; ct: tilt of the cart, wd: wind, hg: how far the letter hangs open
  poses: {
    idle:   more({ ct: 0, wd: 0.05, hg: 1 }, -14, -78, 0.16, 0.02, 37, -90, 0.1, 26, 0, -54, 0, 38, -120),
    coil:   more({ ct: -0.16, wd: 0.05, hg: 0 }, -28, -80, -0.3, 0.2, -84, -108, -2.9, 14, 0, -66, 0, 28, -116),
    dash:   more({ ct: 0.07, wd: 1, hg: 0 }, -4, -78, 0.42, -0.16, -40, -124, -2.4, 36, 0, -44, 0, 48, -92),
    strike: more({ ct: 0.13, wd: 0.5, hg: 0 }, 8, -78, 0.58, -0.3, 66, -98, 0.05, 48, 0, -32, 0, -28, -116),
    follow: more({ ct: 0.08, wd: 0.1, hg: 0 }, 8, -77, 0.62, -0.34, 66, -84, 0.4, 48, 0, -32, 0, -34, -108),
    hit:    more({ ct: -0.24, wd: -0.3, hg: 0 }, -26, -76, -0.42, -0.2, 14, -112, -0.9, 14, -3, -66, 0, 2, -136),
    win:    more({ ct: 0, wd: 0.05, hg: 1 }, -14, -82, -0.08, -0.1, 38, -104, -0.1, 26, 0, -54, 0, 26, -154),
    fall:   more({ ct: -1.41, wd: 0, hg: 0 }, 22, -78, -2.4, 0.6, -80, -4, 2.6, 18, 0, 0, 0, -146, -6),
  },
  draw(c, S) { upright(this, c, S.r, () => {
    const { r: raw, P } = S, K = POSES.fuguruma.idle, v = (k) => num(raw[k], K[k]), over = this.state === "defeat", lie = over ? clamp(-raw.tilt / 1.45, 0, 1) : 0, now = calm() ? 0 : this.clock, t = this.state === "attack" ? this.t : -1;
    const ct = v("ct") + wave(this, 1.3) * 0.008 * (1 - lie), wd = v("wd"), lacquer = "#2b1d36", black = "#1a1122", gold = P.trim, R = 17;
    // the cart rests on whatever is lowest: a wheel, or in the end the eave
    const cs = Math.cos(ct), sn = Math.sin(ct), low = Math.max(...[[-31, -R, R], [31, -R, R], [-57, -68, 2], [-39, -26, 0]].map(([x, y, q]) => x * sn + y * cs + q)), X = raw.hx, on = (x, y) => [X + x * cs - y * sn, x * sn + y * cs - low];
    const cart = (draw) => this.at(c, X, -low, ct, draw), spin = (this.offset(raw) + X) / R + wave(this, 1.3) * 0.05;
    const w0 = on(0, raw.hy), r = { ...raw, hx: w0[0], hy: w0[1], tilt: 0 }, spine = (x, up) => [r.hx + Math.sin(r.torso) * up + Math.cos(r.torso) * x, r.hy - Math.cos(r.torso) * up + Math.sin(r.torso) * x], S2 = { ...S, r, spine, B: { ...S.B, spine: 37 } };
    const nk = spine(3, 56), H = [nk[0] + Math.sin(r.head) * 8, nk[1]], floor = (p) => [p[0], Math.min(p[1], -3)];
    /* a long letter in the air: from p, hanging at first, streaming in the wind */
    const stream = (p, a, n, seg, seed, amp = 4) => { const d = lerp(a, Math.PI + 0.05, clamp(wd, 0, 1)) - Math.min(0, wd) * -0.9, out = [p]; let q = p; for (let j = 1; j < n; j++) { const b = d + Math.sin(now * 2.6 - j * 0.75 + seed) * 0.1 * amp * (0.4 + j / n) * (1 - lie) - (1 - wd) * j * 0.05 * (1 - lie); q = floor([q[0] + Math.cos(b) * seg, q[1] + Math.sin(b) * seg]); out.push(q); } return out; };

    // letters on the ground, more and more of them while she falls
    if (over) [[34, -3, 0.1, 1, 0.1], [-26, -3, -0.12, 1.1, 0.35], [58, -4, -0.2, 0.9, 0.5], [-160, -3, 0.15, 1, 0.55]].forEach(([x, y, a, k, at], i) => { const e = step(lie, at, at + 0.4); if (e > 0) sheet(this, c, x, lerp(-90, y, e * e), a + (1 - e) * 3, k, lerp(1, 0.42, e), i % 2 ? "#f3c9cf" : PAPER); });
    // far strips from the far sleeve and the wild hair behind everything
    const hairMass = () => {
      const s = lerp(0, 1, lie), root = [H[0] - 4, H[1] - 6], locks = [];
      for (const [a, l, w, k] of [[2.75, 40, 9, 0], [2.35, 58, 10, 1], [1.98, 64, 11, 2], [1.66, 50, 9, 3], [3.2, 30, 7, 4]]) {
        const d = lerp(lerp(a, 3.1 + (a - 2.3) * 0.25, clamp(wd, 0, 1)), 3.0 + (k - 2) * 0.09, s) - Math.min(0, wd) * -1.2, z = wave(this, 2.2, k * 1.3) * 0.14, pts = bend(root, d + 0.35 * (1 - s), floor([root[0] + Math.cos(d + z) * l, root[1] + Math.sin(d + z) * l + s * 10]), d + z - 0.75 * (1 - s), 8);
        const T = tube(pts, [w, w * 1.1, w * 1.1, w, w * 0.84, w * 0.62, w * 0.36, 0.5]); locks.push(loop(T(-1), T(1)));
      }
      union(this, c, locks.map((l) => l.map((p) => p.map((q, i) => (i % 2 ? Math.min(q, -1) : q)))), P.helm, 4);
      if (this.mode === "ink" && !lie) for (const d of [2.5, 2.1, 1.8]) { const e = lerp(d, 3.05, clamp(wd, 0, 1)); this.line(c, bend(root, e + 0.3, [root[0] + Math.cos(e) * 46, root[1] + Math.sin(e) * 46], e - 0.6, 6), "#57426a", 1.8); }
    };
    // trailing letter behind the cart
    if (!over) { const e = on(-36, -34); paper(this, c, [e, [e[0] - 12, e[1] + 6 - wd * 8], [e[0] - 19 - wd * 12, lerp(e[1] + 20, e[1] - 4, wd * 0.6)], [e[0] - 25 - wd * 18, -9 - wd * 22 + Math.sin(now * 2) * wd * 4], [e[0] - 37 - wd * 14, -4 - wd * 26], [e[0] - 50 - wd * 12, -7 - wd * 20 + Math.sin(now * 1.7)], [e[0] - 58 - wd * 10, -13 - wd * 22 + Math.sin(now * 1.7) * 2]], 7, "#e9cdb0", 3); }
    cart(() => { wheel(this, c, -24, -R - 1, R - 1, spin, true); wheel(this, c, 37, -R - 1, R - 1, spin, true); });

    cart(() => {
      // shafts to pull it by; nobody does any more
      this.shape(c, [[34, -30], [66, -37], [69, -36, 67, -32], [34, -24]], this.cel(0, -36, 0, -24, "#6d3a4c", black, 0.5), 3.4); this.shape(c, [[63, -41], [68, -41], [68, -28], [63, -28]], gold, 2.6);
      // box
      this.shape(c, [[-39, -68], [39, -68], [38, -25], [-38, -25]], this.cel(-34, 0, 34, 0, black, lacquer, 0.4));
      // open front: dark red inside, scrolls to the roof
      this.shape(c, [[-25, -63], [25, -63], [25, -28], [-25, -28]], "#6b1c40", 2.8);
      this.line(c, [[-24, -45.4], [24, -45.4]], "#3c1230", 2.6);
      for (const [x, y, q] of [[-13, -34, 5.4], [-2, -34.4, 5.8], [9.6, -34, 5.4], [-11, -51.6, 5.2], [-1, -52, 5.4], [9, -51.4, 5], [4, -60, 4.4], [-6, -60, 4.4]]) coilEnd(this, c, x, y, q, 2.4);
      // doors, flung open
      for (const s of [-1, 1]) {
        this.shape(c, [[s * 25, -64], [s * 44, -69], [s * 44, -23], [s * 25, -27]], this.cel(-44, 0, 44, 0, "#4a2740", "#743657", 0.5), 3.2);
        this.line(c, [[s * 28, -60], [s * 41, -63.6], [s * 41, -28], [s * 28, -31], [s * 28, -60]], gold, 1.6);
        dot(this, c, s * 34.5, -49, 4.2, gold); dot(this, c, s * 36, -50.2, 3.5, s < 0 ? "#4a2740" : "#743657");
      }
      // roof with turned-up corners, broken open in the middle
      this.shape(c, [[-59, -78], [-46, -68, -26, -73], [0, -78, 26, -73], [46, -68, 59, -78], [54, -63, 40, -63], [0, -69, -40, -63], [-54, -63, -59, -78]], this.cel(0, -78, 0, -63, "#5a4172", lacquer, 0.45));
      this.shape(c, [[-51, -75], [-30, -78, -22, -92], [-17, -87], [-14, -95], [-8, -84], [8, -84], [13, -95], [17, -88], [22, -92], [30, -78, 51, -75], [0, -81, -51, -75]], this.cel(-40, 0, 40, 0, black, "#4a3560", 0.42), 3.6);
      for (const x of [-38, -29, 29, 38]) this.line(c, [[x, -76.4], [x * 0.74, -84 + (Math.abs(x) > 30 ? 3 : 0)]], "#7d63a0", 1.8);
      for (const s of [-1, 1]) this.shape(c, [[s * 59, -79], [s * 50, -73], [s * 48, -65], [s * 56, -66]], gold, 2.4);
    });
    // letters pouring out of the doors, more than they can hold
    [[-19, -56, 1.9, 0.76, 1], [20, -55, 1.2, 0.8, 0], [-13, -35, 1.3, 0.9, 0], [14, -36, 1.8, 0.92, 2], [2, -31, 1.5, 0.9, 1], [-11, -23, 1.86, 0.84, 2], [12, -23, 1.2, 0.84, 0], [1, -17, 1.62, 0.8, 0]].forEach(([x, y, a, k, col], i) => { const p = on(x, y); sheet(this, c, p[0], p[1], a + ct + wave(this, 1.8, i) * 0.04 + wd * 0.2, k, 1, [PAPER, "#f3c9cf", "#e9cdb0"][col]); });
    if (lie >= 0.6) { const s = on(4, -38); paper(this, c, [[s[0] - 4, s[1] - 6], [s[0] + 2, s[1] + 8], [s[0] - 2, -14], [s[0] + 6, -4], [s[0] + 24, -4], [s[0] + 40, -5]], 7.4, PAPER, 3); }
    cart(() => { wheel(this, c, -31, -R, R, spin); wheel(this, c, 31, -R, R, spin); });

    /* the wraith */
    if (!lie) for (const [x, u, a, m, col, k] of [[-10, 16, 3.0, 8, "#e9cdb0", 0], [-10, 4, 2.55, 7, "#f3c9cf", 2]]) paper(this, c, stream(spine(x, u), a, m, 9.4, k, 5), 5.4, col, 2.8);      // loose strips behind her
    hairMass();
    const reachTo = (sx, to) => { const s = spine(sx, 30), d = Math.hypot(to[0] - s[0], to[1] - s[1]) || 1, k = Math.min(1, 52 / d); return lerp2(s, to, k); };
    const sleeve = (arm, w, len, near) => {
      const { sh, el, h } = arm, l = Math.hypot(h[0] - el[0], h[1] - el[1]) || 1, u = [(h[0] - el[0]) / l, (h[1] - el[1]) / l], n = [u[1] * w, -u[0] * w], s = n[1] > 0 ? -1 : 1, a = lerp2(el, h, 0.8), k = 1 - lie * 0.6, back = -wd * 20 - 3;
      const top = [a[0] + n[0] * s, a[1] + n[1] * s], p = floor([a[0] + u[0] * 2 + back, a[1] + len * k]), q = floor([el[0] - 7 + back * 1.1, el[1] + len * 0.94 * k]), e0 = lerp2([el[0] + n[0] * s, el[1] + n[1] * s], lerp2(sh, top, 0.55), 0.5);
      // strips of paper stream out of the opening
      if (!near || wd > 0.1) for (const [i, d, m, col] of near ? [[1, 2.1, 5, "#f3c9cf"]] : [[2, 2.2, 7, "#e9cdb0"], [3, 1.9, 6, "#dba9b6"]]) paper(this, c, stream([lerp(p[0], q[0], 0.3 + i % 2 * 0.4), lerp(p[1], q[1], 0.4) - 6], lie ? 2.9 : d, m, near ? 9 * clamp(wd * 2 - 0.2, 0.05, 1) : 8.4, i * 1.9), 4.6, col, 2.6, 1);
      const body = [[sh[0] - 4, sh[1] - 3], [e0[0], e0[1], top[0], top[1]], [(top[0] + p[0]) / 2 + 3, (top[1] + p[1]) / 2, p[0], p[1] - 4], [p[0], p[1] + 1, p[0] - 6, p[1] + 1], [q[0] + 4, q[1] + 2], [q[0] - 2, q[1], q[0], q[1] - 8], [sh[0] - 8, sh[1] + 8]].map((m) => m.map((z, i) => (i % 2 ? Math.min(z, -2) : z)));
      this.shape(c, body, near ? PAPER : AGED, 3.8);
      this.flat(c, [[el[0], el[1] + 5], [q[0] + 1, q[1] - 7], [q[0] + 5, q[1]], [lerp(q[0], p[0], 0.5), q[1] - 1], [lerp(el[0], h[0], 0.3), el[1] + 9]].map(floor), near ? "#e2c6a4" : "#a98a78");
      if (this.mode === "ink") { c.beginPath(); for (let i = 0; i < 4; i++) { const g = lerp2(el, a, 0.02 + i * 0.27), b = lerp2(q, p, 0.12 + i * 0.25); for (const [m0, m1] of [[0.3, 0.46], [0.54, 0.62 + (i % 2) * 0.1], [0.78, 0.9]]) { const x = lerp2(g, b, m0), y = lerp2(g, b, m1); c.moveTo(x[0], x[1]); c.lineTo(y[0], y[1]); } } c.strokeStyle = SUMI; c.lineWidth = 1.8; c.stroke(); }
      this.line(c, [[top[0], top[1]], [(top[0] + p[0]) / 2 + 3, (top[1] + p[1]) / 2, p[0] - 0.6, p[1] - 4], [p[0], p[1] + 1, p[0] - 6, p[1]], [q[0] + 4, q[1] + 0.6]].map((m) => m.map((z, i) => (i % 2 ? Math.min(z, -2) : z))), near ? ROSE : PLUM, 3.4);
    };
    const farTo = reachTo(-8, [r.ox, r.oy]), far = this.arm(c, S2, -8, farTo, 8.4, 4.8, AGED, tint(P.skin, -0.25), r.ox < r.hx ? -1 : 1);
    sleeve(far, 7.4, 30, false); inky(this, c, far.h, Math.atan2(far.h[1] - far.el[1], far.h[0] - far.el[0]) + (over ? 0 : wave(this, 1.7) * 0.08));
    // skirt of overlapping letters that bursts through the roof
    const hem = (list, col, ink) => list.forEach(([x, y, a, k]) => { const p = on(x, y); sheet(this, c, p[0], p[1], a + ct, k, 1, col[Math.abs(x) % col.length] || PAPER); });
    hem([[-19, -82, 1.9, 0.86], [20, -82, 1.24, 0.86]], ["#e9cdb0", "#f3c9cf", PAPER]);
    this.at(c, r.hx, r.hy, lerp(r.torso * 0.3, ct * 0.9, lie), () => {
      this.shape(c, [[-11, -8], [11, -8], [16, 2, 23, 9], [17, 8], [16, 17], [9, 10], [5, 21], [-1, 11], [-7, 20], [-11, 10], [-18, 15], [-17, 7], [-23, 8], [-15, 0, -11, -8]], this.cel(-20, 0, 20, 0, AGED, PAPER, 0.42));
      if (this.mode === "ink") { c.beginPath(); for (const [x, y, l] of [[-9, 0, 5], [-10, 7, 3], [-3, -1, 7], [-3, 9, 4], [3, 0, 4], [4, 7, 7], [9, 0, 7], [13, 6, 4]]) { c.moveTo(x, y); c.lineTo(x * 1.1, y + l); } c.strokeStyle = SUMI; c.lineWidth = 1.7; c.stroke(); }
    });
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-3, -36], [8, -36], [8, -55], [-3, -55]], tint(P.skin, -0.25), 3);                      // neck
      this.shape(c, [[-11, 2], [-15, -20, -15, -37], [0, -46, 13, -37], [17, -22, 11, 2]], this.cel(-15, 0, 16, 0, AGED, PAPER, 0.4));
      if (this.mode === "ink") { c.beginPath(); for (const [x, y, l] of [[-11, -34, 6], [-11, -25, 4], [-10.6, -18, 3], [-6.4, -35, 4], [-6, -28, 7], [-1.6, -26, 4], [12.4, -30, 5], [12.6, -22, 5]]) { c.moveTo(x, y); c.lineTo(x + 0.4, y + l); } c.strokeStyle = SUMI; c.lineWidth = 1.7; c.stroke(); }
      this.flat(c, [[2, -43], [13, -38], [8, -26]], P.skin);
      for (const [o, col, w] of [[0, PLUM, 5.6], [0, ROSE, 3.4]]) { this.line(c, [[0, -43], [8, -25], [-7, -12]], col, w); this.line(c, [[13.6, -38], [8, -25]], col, w); }
      this.shape(c, [[-12.6, -13], [13, -13], [12, 0], [-12, 0]], this.cel(-12, 0, 13, 0, PLUM, ROSE, 0.42), 3.4);
      this.line(c, [[-11.6, -6.6], [12, -6.6]], "#ffe3b4", 2);
      // a folded letter tucked into the sash: the one she still hopes about
      this.shape(c, [[1, -19], [8, -20], [9, -4], [2, -3]], "#fff6e2", 2.4); this.shape(c, [[0.6, -13], [9.6, -14], [9.8, -10.6], [1, -9.6]], "#c62f3c", 1.6);
    });
    const head = () => this.at(c, H[0] + 1, H[1] - 1 - lie * 4, r.torso * lerp(0.4, 0.8, lie) + r.head, () => {
      c.scale(1.26, 1.26);
      const hair = this.cel(-8, -24, 6, 2, "#403050", P.helm, 0.3), z = wave(this, 2.4) * 1.4, shut = lie > 0.3 || this.state === "hit" || (now % 3.7) > 3.57, wail = this.state !== "idle" && !over;
      // wild outline, strands on end
      this.shape(c, [[4, 17], [-4, 25 + z, -13, 25], [-10, 19], [-23, 21 + z], [-16, 11], [-29, 9 - z], [-19, 2], [-30, -9 + z], [-18, -8], [-25, -19 - z], [-13, -17], [-13, -25 + z], [-4, -21], [4, -26 - z], [8, -20], [19, -20 + z], [16, -12], [23, -8], [16, -2]], hair, 3.8);
      // small horns
      for (const [x, y, a, k] of [[11.6, -17, 0.1, 0.86], [-3.4, -18, -0.1, -1]]) this.at(c, x, y, a, () => { c.scale(k, Math.abs(k)); this.shape(c, [[-3, 3], [-1.6, -6, 7.6, -17], [6.8, -5, 3.4, 3]], this.cel(-3, 0, 6, 0, "#a87b58", "#f7e3bb", 0.36), 2.8); this.line(c, [[-1.4, -2], [1, -0.6, 4, -2]], "#8d6248", 1.4); this.line(c, [[0, -5.4], [2.4, -4.2, 5, -5.6]], "#8d6248", 1.4); });
      this.shape(c, [[-6, -11], [10, -12], [14.6, -4], [14.2, 4], [12.6, 11, 9.6, 15], [8, 16.6, 6, 15], [-5, 10, -6, -11]], this.cel(-7, 0, 14, -2, "#d3a9b6", P.skin, 0.34), 3.4);
      // brows: grief on the inside, rage underneath
      this.flat(c, [[-3.4, -3.4], [1.4, -8, 7.4, -9.6], [7.6, -6.6], [2, -5.8, -3, -1.4]], INK); this.flat(c, [[15.2, -4], [13.4, -8.4, 10.2, -9.6], [10.2, -6.8], [13, -6, 14.8, -2.2]], INK);
      if (shut) { this.flat(c, [[-1.8, -0.6], [3, -5, 7.2, 0], [3, 2.6, -1.8, -0.6]], "#e3b3c0"); this.flat(c, [[10.6, 0], [12.6, -3.6, 14.6, -0.6], [12.6, 2, 10.6, 0]], "#d59fb0"); this.line(c, [[-1.8, -0.6], [3, 2.6, 7.2, 0]], INK, 2.1); this.line(c, [[10.6, 0], [12.6, 2, 14.6, -0.6]], INK, 1.9); for (const [x, y, d] of [[0.4, 0.6, -1.4], [3, 1.2, -0.4], [12.8, 0.9, 0.5]]) this.line(c, [[x, y], [x + d, y + 2.6]], INK, 1.3); }
      else {
        this.flat(c, [[-2.6, -1.2], [3, -6.6, 8.2, 0.4], [3.4, 4.4, -2.6, -1.2]], INK); this.flat(c, [[14.8, -1.6], [12.4, -5, 10.2, 0.2], [12.6, 3.2, 14.8, -1.6]], INK);
        this.flat(c, [[-0.4, -1], [3.2, -4, 6.8, 0], [3.4, 2.4, -0.4, -1]], "#fff4ea"); this.flat(c, [[14.2, -1.4], [12.4, -3.2, 11, 0], [12.6, 1.8, 14.2, -1.4]], "#fff4ea");
        dot(this, c, 4.2, -0.8, 1.9, "#e23a78"); dot(this, c, 12.9, -0.9, 1.4, "#e23a78"); dot(this, c, 4.4, -0.8, 0.8, INK); dot(this, c, 13, -0.9, 0.7, INK);
      }
      // tears of ink
      this.line(c, [[-2.6, -1.4], [-5, -2.6]], INK, 1.6); this.flat(c, [[0.8, 1.6], [2.6, 2.4], [2, 8.4 + z * 0.4], [1.2, 9.6 + z * 0.4], [0.7, 8]], SUMI); this.flat(c, [[12.8, 1.8], [14, 1.4], [13.6, 5.6], [13.1, 6.6], [12.7, 5.4]], SUMI);
      this.flat(c, [[-3.4, 3.4], [0, 2.6, 0.2, 5], [-1.4, 6.6, -3.4, 3.4]], "#f0a3b4"); this.flat(c, [[4, 3.6], [6.6, 3.2, 6.6, 5], [4.6, 6, 4, 3.6]], "#f0a3b4");
      this.line(c, [[9.6, 2.4], [10.8, 4.8], [9.2, 5.4]], "#a97a86", 1.3);
      // the mouth that licked too many brushes
      if (wail) { this.flat(c, [[4.6, 8.4], [9, 5.6, 13, 8], [13.4, 14.4, 9.4, 15], [4.4, 14.4, 4.6, 8.4]], SUMI); this.flat(c, [[6.4, 11.8], [9, 9.4, 11.8, 11.6], [11, 13.8, 9, 13.8], [7, 13.8, 6.4, 11.8]], "#c62f62"); }
      else { this.flat(c, [[3.2, 9.4], [6.6, 7.6, 8.6, 8.4], [10, 7.6, 12.6, 9.4], [10.8, 12, 8.4, 12], [6, 12, 3.2, 9.4]], SUMI); this.flat(c, [[6, 9.6], [8.6, 8.8, 11, 9.7], [8.6, 11.4, 6, 9.6]], "#e23a78"); this.line(c, [[4.4, 10], [2.6, 11.6]], SUMI, 1.4); }
      const drip = wail ? 14 : 11; this.flat(c, [[7.4, drip - 0.6], [9, drip - 0.6], [8.6, drip + 5 + z * 0.4], [8, drip + 6.4 + z * 0.4], [7.6, drip + 5 + z * 0.4]], SUMI);
      // torn fringe, long strands before the ear
      this.shape(c, [[-10, -13], [0, -25, 14, -13], [17, -5], [13.8, -10.4], [12.4, -8.4], [9, -13.4], [6, -10.6], [3, -13.4], [-1.4, -8.4], [-4.8, 4, -3.4, 18], [-7, 13], [-8, 29 + z], [-12, 17], [-17, 23 - z], [-18, 2, -10, -13]], hair, 3.2);
      this.line(c, [[-10, -6], [-12, 6, -9, 18]], "#6a5480", 1.8); this.line(c, [[-3, -14], [4, -18, 10, -14]], "#6a5480", 1.8);
    });

    if (lie < 0.4) head();

    /* the letter as a weapon: it shoots out of the roll like a wave */
    const hand = reachTo(7, [r.wx, r.wy]), out = t < 0 ? 0 : Math.min(step(t, 0.172, 0.228), 1 - step(t, 0.48, 0.62));
    if (out > 0.02) {
      const far0 = 146 + Math.min(0, 0), len = (far0 - hand[0]) * out, crest = 1 - step(t, 0.23, 0.42) * 0.7, path = (dy, k, q, n = 12) => Array.from({ length: n }, (_, i) => { const e = i / (n - 1); return [hand[0] + 6 + len * k * e, Math.min(-4, lerp(hand[1], -76 + dy, e) - Math.sin(e * Math.PI) * 24 * crest * q + Math.sin(e * 8 - (calm() ? 0 : t * 26)) * 6 * e)]; });
      if (t < 0.52) { const m = 1 - step(t, 0.42, 0.52) * 0.96; paper(this, c, path(-44, 0.8 * m, 1.3), 5.4, "#f3c9cf", 3); paper(this, c, path(40, 0.84 * m, -0.5), 5.4, "#e9cdb0", 3); }
      const main = path(0, 1, 1, 14); paper(this, c, main, [8, 9, 10, 11, 12, 13, 13.6, 14, 14, 14, 14, 13.6, 13, 12.4], PAPER, 3.8);
      const e = main[13]; coilEnd(this, c, e[0] + 1, e[1] - 9, 7.4, 3.4);
    }
    const near = this.arm(c, S2, 7, hand, 9.4, 4.8, PAPER, P.skin, r.wx < r.hx ? -1 : 1);
    if (this.holds()) this.weapon(c, near.h[0], near.h[1], r.wa);
    sleeve(near, 8, 34, true); inky(this, c, near.h, over ? 2.9 : r.wa, !over);
    if (lie >= 0.4) head();                                                        // the fallen arm lies behind her face

    // seals and ink where the letter lands
    if (t > 0.2 && t < 0.62 && !calm()) {
      const s = t - 0.2, k = Math.min(1, s / 0.03, (0.62 - t) / 0.14);
      [[60, -190, 0.4], [96, -60, 2], [20, -240, 1], [74, 30, 3], [-30, -170, 5]].forEach(([vx, vy, q], i) => {
        const x = 138 + vx * s * 1.5, y = -84 + vy * s + 330 * s * s;
        if (i < 3) this.at(c, x, y, q + s * 9, () => { c.scale(k, k); this.shape(c, [[-5.6, -5.6], [5.6, -5.6], [5.6, 5.6], [-5.6, 5.6]], "#d8343f", 2.6); this.line(c, [[-3, -2.6], [3, -2.6], [3, 2.8]], "#ffe9d8", 1.5); this.line(c, [[-3, 0.4], [-3, 3], [0.4, 3]], "#ffe9d8", 1.5); });
        else sheet(this, c, x, y, q + s * 6, 0.6 * k + 0.01);
      });
      [[110, -120, 4], [130, -20, 3], [50, -160, 3.4], [10, -90, 4.4], [100, 60, 3], [-40, -60, 2.6]].forEach(([vx, vy, q]) => { const x = 136 + vx * s, y = -80 + vy * s + 260 * s * s, a = Math.atan2(vy + 520 * s, vx); this.at(c, x, y, a, () => this.flat(c, [[-q * 3.2 * k, 0], [0, -q * k, q * k, 0], [0, q * k, -q * 3.2 * k, 0]], "#1c1022")); });
    }
    // ink drips from her fingers
    if (this.mode === "ink" && !over && t < 0) for (const [p, q] of [[near.h, 0], [far.h, 0.55]]) { const e = calm() ? 0.25 : (now * 0.7 + q) % 1, y = p[1] + 7 + e * e * 46; c.globalAlpha = this.alpha * (1 - e * e); this.flat(c, [[p[0] + 7, y - 5], [p[0] + 10.4, y + 2, p[0] + 7, y + 3], [p[0] + 3.6, y + 2, p[0] + 7, y - 5]], SUMI); c.globalAlpha = this.alpha; }
  }); },
  weapon(c, x, y, a) {
    const over = this.state === "defeat", r = this.rig(), hg = over ? 0 : num(r.hg, 1), now = calm() ? 0 : this.clock;
    if (over) { if (this.t > 0.5) paper(this, c, [[x - 4, y + 1], [x - 16, y + 2], [x - 26, y], [x - 36, y + 2]], 5, PAPER, 2.8); roll(this, c, x, y, a, 11, 6); return; }
    if (hg > 0.05) {                                                               // the letter hangs open down to the ground
      const g = Math.max(0, -6 - y), l = g * hg, n = 9, pts = Array.from({ length: n }, (_, i) => { const e = i / (n - 1); return [x + 6 + Math.sin(e * 3.4 + 0.2) * 7 + Math.sin(now * 1.9 - e * 4) * 2.4 * e, y + 2 + l * e]; });
      if (hg > 0.8) { const e = pts[n - 1]; pts.push([e[0] + 7, -4], [e[0] + 17, -4], [e[0] + 24, -8]); }
      paper(this, c, pts, 9, PAPER, 3.4);
    }
    roll(this, c, x, y, a, 13, 6.4);
  },
});

/* ===== Rokuō, the Deer King: the grove grew on its head, and it never minded ===== */
const ANTLER = [ // tines of one side, growing towards +x: root, direction, tip, direction, width
  [[0, 4], -0.42, [20, -56], -2.15, 5.8, 9, 0.52, 0.5], [[8, -3], -0.9, [11, -18], -2.0, 4, 6], [[20, -11], -0.05, [47, -23], -1.35, 4.4, 6], [[28, -26], -0.25, [54, -43], -1.4, 4.4, 6], [[27, -41], -0.75, [41, -59], -1.55, 3.6, 6],
];
/* a cloud of circles in one colour */
const cloud = (f, c, x, y, k, col, list) => { if (f.mode !== "ink") return; c.beginPath(); for (const [u, w, q] of list) { c.moveTo(x + u * k + q * k, y + w * k); c.arc(x + u * k, y + w * k, q * k, 0, Math.PI * 2); } c.fillStyle = col; c.fill(); };
const antlerPaths = () => ANTLER.map(([p, a, q, b, w, n, k0 = 0.45, k1 = 0.45]) => { const m = bend(p, a, q, b, n, k0, k1); return { m, T: tube(m, m.map((_, i) => lerp(w, 0.7, Math.pow(i / (n - 1), 1.5)))) }; });
const star = (f, c, x, y, k, col) => f.flat(c, [[x, y - k], [x + k * 0.22, y - k * 0.22], [x + k, y], [x + k * 0.22, y + k * 0.22], [x, y + k], [x - k * 0.22, y + k * 0.22], [x - k, y], [x - k * 0.22, y - k * 0.22]], col);
const fern = (f, c, x, y, a, k, side, col = "#4fae5c") => f.at(c, x, y, a, () => {
  c.scale(k, k * side);
  const p = [[0, 0], [9, -2], [17, 0], [23, 5]], T = [];
  for (let i = 0; i < 5; i++) { const e = 0.16 + i * 0.19, x = 23 * e, y = -2.4 * Math.sin(e * 2.6) + e * e * e * 5, l = 8.4 * (1.05 - e * 0.75); for (const s of [-1, 1]) T.push([[x - 1.4, y], [x + 1.6, y + s * l * 0.9, x + 4, y + s * l], [x + 4, y + s * l * 0.3, x + 1.8, y]].slice(0, 3)); }
  T.push([[0, -1.2], [10, -3.6, 24, 5.6], [10, -0.6, 0, 1.2]]);
  union(f, c, T.map((t, i) => (i % 2 === 0 && i < 10 ? t : t)), col, 2.6); f.line(c, p, "#c9f59a", 1.1);
});
const shide = (f, c, x, y, a, k) => f.at(c, x, y, a, () => { c.scale(k, k); f.shape(c, [[-2.4, 0], [3.4, 0], [3.4, 6], [7, 6], [3, 13], [6.6, 13], [0.6, 22], [1.2, 15.4], [-3, 15.4], [0.4, 8.6], [-3.6, 8.6]], "#ffffff", 2.4); f.flat(c, [[-2.4, 0], [0, 0], [0, 6], [-3, 8.6]], "#c5d3e4"); });
const hoofLeaf = (f, c, x, y, a, k, col) => f.at(c, x, y, a, () => { c.scale(k, k); f.shape(c, [[-11, 0], [-2, -5.6, 13, 0], [-2, 5, -11, 0]], col, 2.8); f.line(c, [[-8, 0], [8, 0]], "#1d5f49", 1.2); });
const glowfly = (f, c, x, y, k, a) => { if (f.mode !== "ink" || a <= 0.02) return; c.globalAlpha = f.alpha * a * 0.28; dot(f, c, x, y, 7.4 * k, "#d8ff8a"); c.globalAlpha = f.alpha * a; dot(f, c, x, y, 2.6 * k, "#f6ffc4"); c.globalAlpha = f.alpha; };
/* the head from three quarters: nose towards the opponent, near eye left and large, far eye at the edge */
const deerHead = (f, c, { lit, pitch, swing, asleep, hurt, glad, now }) => {
  const P = f.palette, coat = P.robe, dark = P.helm, pale = P.skin, A = antlerPaths(), down = [Math.sin(pitch - swing), Math.cos(pitch - swing)], hang = Math.atan2(down[1], down[0]) - Math.PI / 2;
  const sides = [[13, -14, 0.9, 1], [-3, -13, -1, 1]];
  c.scale(1.06, 1.06);
  // light around the antlers
  if (f.mode === "ink" && lit > 0.02) for (const [w, a] of [[21, 0.1], [12, 0.17]]) { c.globalAlpha = f.alpha * a * lit; for (const [x, y, sx, sy] of sides) { c.save(); c.translate(x, y); c.scale(sx, sy); for (const { m } of A) f.line(c, m, "#a6ffb4", w); c.restore(); } c.globalAlpha = f.alpha; }
  for (const [x, y, sx, sy] of sides) {
    c.save(); c.translate(x, y); c.scale(sx, sy);
    const loops = A.map(({ T }) => loop(T(-1), T(1)));
    union(f, c, loops, lit > 0.5 ? (sx > 0 ? "#93e7a0" : "#a9f5b0") : (sx > 0 ? "#7d8f8b" : "#8fa19b"), 3.8);
    if (lit > 0.5) for (const { T } of A) f.flat(c, loop(T(-0.95), T(-0.1)), "#eaffdf"); else for (const { T } of A) f.flat(c, loop(T(-0.95), T(-0.2)), "#b4c2ba");
    // moss in the forks, a fern in the first one
    fern(f, c, 25, -12, -1.35, 0.8, -1);
    for (const l of [[[7, -3], [12, -11, 20, -11], [27, -13, 31, -8], [27, -6], [25, 0], [21, -5], [18, 3], [14, -3], [11, 2]], [[25, -30], [30, -34, 36, -31], [39, -28, 35, -26], [32, -20], [29, -25]]]) { f.shape(c, l, "#3f8d4d", 2.8); f.flat(c, [l[0], l[1], l[2], [(l[0][0] + l[2][0]) / 2, l[2][1] + 3]], "#6fc268"); }
    c.restore();
  }
  // ears
  const flick = !asleep && wave(f, 1.15) > 0.95 ? 0.3 * wave(f, 22) : 0;
  f.at(c, 17, -9, -0.42 + (asleep || hurt ? 0.7 : 0), () => { f.shape(c, [[-2, -5], [10, -10, 20, -1], [10, 7, -2, 5]], dark, 3.2); f.flat(c, [[3, -1], [10, -5, 16, -1], [9, 3, 3, 1]], "#c78fa0"); });
  f.at(c, -9, -8, Math.PI + 0.22 + flick + (asleep ? 0.62 : hurt ? -0.3 : 0), () => { f.shape(c, [[-2, -6], [13, -9, 28, 1], [13, 12, -2, 6]], coat, 3.4); f.flat(c, [[4, 0], [13, -4, 22, 1.4], [12, 8, 4, 4]], "#d9a2ae"); f.flat(c, [[2, 4], [8, 2, 13, 5], [8, 8, 2, 6]], pale); });
  // long white beard under the chin
  f.shape(c, [[4, 24], [2, 34, 6, 42], [8, 37], [11, 50], [14, 38], [18, 43], [20, 33, 19, 25]], f.cel(3, 0, 20, 0, "#a9b7cb", pale, 0.42), 3.2);
  // skull and long muzzle
  f.shape(c, [[-9, -15], [3, -22, 15, -15], [21, -9, 20.4, 0], [18.4, 12, 20.4, 22], [21.6, 32, 13, 33.6], [4, 34, 3.4, 26], [2, 15, -8, 9], [-17, 3, -14.6, -7], [-13.6, -12.6, -9, -15]], f.cel(-16, 6, 19, -3, dark, coat, 0.36), 3.8);
  f.flat(c, [[4.4, 25], [8, 19, 13, 19], [17, 18.6, 19.6, 21], [20.8, 31, 13, 32], [4.8, 32.6, 4.4, 25]], pale); f.flat(c, [[4.4, 25], [6, 21.6, 8.6, 20], [7, 27, 10, 32], [4.8, 31.6, 4.4, 25]], "#a9b7cb");
  f.flat(c, [[7, 22.6], [13.4, 19.6, 19, 22.4], [18.4, 27.4, 13.6, 28], [8.4, 27.6, 7, 22.6]], INK); f.flat(c, [[9.4, 23], [12, 21.8, 14.4, 22.4], [12, 23.6, 9.4, 23]], "#7787a8");
  f.line(c, [[13.6, 27.6], [13.4, 29.8]], INK, 1.7); f.line(c, [[7.4, 29.4], [11, 31.4, 13.4, 29.8], [16, 31, 18.6, 28.6]], INK, 1.7);
  // moonlit blaze down the nose
  f.flat(c, [[6, -17], [9.6, -9], [11.6, 6], [12.4, 16], [9.6, 8], [5, -6], [3.4, -10]], pale);
  // eyes: half closed, older than the grove
  const g = lit > 0.5 ? "#b6ffb9" : "#93a7a0";
  if (asleep || glad || hurt) { f.line(c, hurt ? [[-10, -5], [-1.6, -1], [-9, 3.4]] : [[-11, -1.4], [-5, 4.4, 1, 0.4]], INK, 2.7); f.line(c, hurt ? [[19, -4.6], [14, -1], [18.6, 2.6]] : [[13.4, 0.2], [17, 3.4, 19.6, -1.6]], INK, 2.4); if (!hurt) { f.line(c, [[-9, 0.6], [-11.4, 3]], INK, 1.7); f.line(c, [[-5.4, 2.4], [-6.4, 5]], INK, 1.7); } }
  else {
    f.flat(c, [[-12.4, -2.4], [-5, -9, 2, 1.4], [-5, 6, -12.4, -2.4]], INK); f.flat(c, [[12.6, 0.8], [16.6, -7.4, 20, -2], [17.6, 4, 12.6, 0.8]], INK);
    f.flat(c, [[-9.8, -1.6], [-5, -4, 0, 1], [-5, 4, -9.8, -1.6]], g); f.flat(c, [[14, 0.4], [16.6, -4, 19, -1.4], [17.2, 2.4, 14, 0.4]], g);
    f.flat(c, [[-7.4, -1.8], [-3, -1.8], [-3, 1.8], [-7.4, 1]], "#1d4a3a"); f.flat(c, [[15.6, -1.8], [18, -1.8], [17.8, 1], [15.6, 1]], "#1d4a3a"); dot(f, c, -6.2, -1, 0.9, "#fff");
  }
  // white brows
  f.shape(c, [[2, -4.6], [-4, -12, -12, -8.6], [-19, -6.6, -23, 0], [-15, -4, -11, -3.8], [-5, -6.4, 2, -4.6]], pale, 2.4); f.shape(c, [[12.4, -5], [15, -10.6, 19, -9], [23, -7.6, 24.6, -3], [21, -5, 19, -5], [16, -7, 12.4, -5]], pale, 2.2);
  // shrine rope from antler to antler; paper streamers hang from it whichever way the head turns
  const a = [-32, -40], b = [41, -40], sag = 9, n = 9, R = Array.from({ length: n }, (_, i) => { const e = i / (n - 1), s = 4 * e * (1 - e) * sag; return [lerp(a[0], b[0], e) + down[0] * s, lerp(a[1], b[1], e) + down[1] * s]; });
  for (const i of [2, 6]) shide(f, c, R[i][0], R[i][1], hang + (now ? Math.sin(now * 1.7 + i) * 0.09 : 0), 0.94);
  const T = tube(R, [1.8, 2.1, 2.5, 2.9, 3.1, 2.9, 2.5, 2.1, 1.8]); f.shape(c, loop(T(-1), T(1)), P.trim, 3);
  if (f.mode === "ink") { c.beginPath(); const u = T(-0.9), w = T(0.9); for (let i = 0; i < n - 1; i++) { c.moveTo(u[i][0], u[i][1]); c.lineTo(w[i + 1][0], w[i + 1][1]); } c.strokeStyle = "#a57f45"; c.lineWidth = 1.6; c.stroke(); }
  for (const [p, s] of [[a, -1], [b, 1]]) f.shape(c, [[p[0] - 5.4, p[1] - 2.6], [p[0], p[1] - 4, p[0] + 5.4, p[1] - 2.6], [p[0] + 5.4, p[1] + 2.4], [p[0], p[1] + 1, p[0] - 5.4, p[1] + 2.4]], P.trim, 2.4);
};
defineFoe({
  id: "shika", level: "n3", temper: "heavy", name: "鹿王", sub: "ROKUŌ · THE DEER KING", call: "IT", size: 1.1,
  intro: "The grove falls silent when it passes. 鹿 has eleven strokes, and it will stand there, breathing softly, until you have found them all.",
  colors: { foe: "#7be08a", deep: "#1f6446", glow: "#e2ffdc", slab: "#1d5040", under: "#0e1826", name: "#f1ffe9" },
  palette: { robe: "#64769f", trim: "#f0deae", skin: "#eaf0f4", helm: "#3d4a70", crest: "#7be08a", cloth: "#a6ffb4" },
  crest: [
    { fill: "none", stroke: "#140d1c", "stroke-width": "11", "stroke-linecap": "round", d: "M40 32Q4 26 16-14M24 24Q14 26-4 12M15 8Q4 8-6-8M32 28Q34 16 30 8M60 32Q96 26 84-14M76 24Q86 26 104 12M85 8Q96 8 106-8M68 28Q66 16 70 8" },
    { fill: "none", stroke: "#a9f5b0", "stroke-width": "6", "stroke-linecap": "round", d: "M40 32Q4 26 16-14M24 24Q14 26-4 12M15 8Q4 8-6-8M32 28Q34 16 30 8M60 32Q96 26 84-14M76 24Q86 26 104 12M85 8Q96 8 106-8M68 28Q66 16 70 8" },
    { fill: "#64769f", stroke: "#140d1c", "stroke-width": "2.4", d: "M32 40Q14 30-2 42 12 54 32 50ZM68 40Q86 30 102 42 88 54 68 50Z" },
    { fill: "#eaf0f4", stroke: "#140d1c", "stroke-width": "2.4", d: "M36 74 30 92 38 90 42 104 50 96 58 104 62 90 70 92 64 74Z" },
    { fill: "#64769f", stroke: "#140d1c", "stroke-width": "2.6", d: "M50 26Q72 26 73 46 72 58 64 66L63 84Q60 93 50 93 40 93 37 84L36 66Q28 58 27 46 28 26 50 26Z" },
    { fill: "#3d4a70", d: "M50 27Q71 27 72 46 71 58 63 66L62 84Q59 92 50 92Z", opacity: ".7" },
    { fill: "#eaf0f4", d: "M50 27 55 42 53 66H47L45 42ZM38 82Q38 74 50 74 62 74 62 82 61 91 50 91 39 91 38 82Z" },
    { fill: "#140d1c", d: "M42 76Q50 72 58 76 57 83 50 84 43 83 42 76ZM28 52Q36 44 45 56 36 62 28 52ZM72 52Q64 44 55 56 64 62 72 52Z" },
    { fill: "#b6ffb9", d: "M32 53Q37 50 42 56 36 59 32 53ZM68 53Q63 50 58 56 64 59 68 53Z" },
    { fill: "#eaf0f4", stroke: "#140d1c", "stroke-width": "1.6", d: "M46 48Q36 38 26 44L18 54Q28 48 34 48 40 46 46 52ZM54 48Q64 38 74 44L82 54Q72 48 66 48 60 46 54 52Z" },
    { fill: "none", stroke: "#140d1c", "stroke-width": "8", d: "M16 4Q50 34 84 4" },
    { fill: "none", stroke: "#f0deae", "stroke-width": "4.4", d: "M16 4Q50 34 84 4" },
    { fill: "#ffffff", stroke: "#140d1c", "stroke-width": "1.4", d: "M32 15H38V21H42L36 32 37 24H31ZM62 14H68V20H72L66 31 67 23H61Z" },
  ],
  build: { leg: [35, 28], arm: [35, 33], spine: 60, neck: 20, chains: [], gap: 142, size: 1, hop: 12 },
  // torso: pitch of the back, 0 = level; k: head from the base of the neck; g, q: the far hooves in front and behind
  poses: {
    idle:   more({ kx: 27, ky: -31, gx: 34, gy: -2, qx: -34, qy: -2 }, -44, -80, -0.03, 0.02, 0, 0, 0, 16, -2, -54, -2, 0, 0),
    coil:   more({ kx: 34, ky: 2, gx: 26, gy: -2, qx: -52, qy: -2 }, -58, -74, 0.08, 0.95, 0, 0, 0, 30, -20, -74, -2, 0, 0),
    dash:   more({ kx: 34, ky: 14, gx: 58, gy: -36, qx: -78, qy: -26 }, -34, -82, 0.02, 1.3, 0, 0, 0, 74, -28, -92, -16, 0, 0),
    strike: more({ kx: 27, ky: 16, gx: 34, gy: -2, qx: -58, qy: -2 }, -26, -74, 0.1, 1.26, 0, 0, 0, 60, -2, -78, -2, 0, 0),
    follow: more({ kx: 34, ky: -25, gx: 66, gy: -40, qx: -34, qy: -2 }, -24, -76, -0.4, 0.42, 0, 0, 0, 54, -26, -56, -2, 0, 0),
    hit:    more({ kx: 8, ky: -33, gx: 28, gy: -14, qx: -46, qy: -2 }, -54, -76, -0.16, -0.36, 0, 0, 0, 12, -2, -68, -2, 0, 0),
    win:    more({ kx: 24, ky: -33, gx: 34, gy: -2, qx: -36, qy: -2 }, -44, -81, -0.07, -0.1, 0, 0, 0, 34, -30, -56, -2, 0, 0),
    fall:   more({ kx: 44, ky: 12, gx: 0, gy: -2, qx: -90, qy: -2 }, -104, -25, 0.02, -0.92, 0, 0, 0, 30, -2, -8, -2, 0, 0),
  },
  draw(c, S) { upright(this, c, S.r, () => {
    const { r, P, B } = S, K = POSES.shika.idle, v = (k) => num(r[k], K[k]), over = this.state === "defeat", lie = over ? clamp(-r.tilt / 1.45, 0, 1) : 0, asleep = lie > 0.6, now = calm() ? 0 : this.clock, t = this.state === "attack" ? this.t : -1;
    const coat = P.robe, dark = P.helm, far = "#465378", farDark = "#2e3857", pale = P.skin, cs = Math.cos(r.torso), sn = Math.sin(r.torso), on = (x, y) => [r.hx + x * cs - y * sn, r.hy + x * sn + y * cs];
    const lit = over ? clamp(1 - lie * 1.5, 0, 1) : 1, fly = this.state === "attack" && t > 0.1 && t < 0.5 ? 1 : 0;
    /* legs: one outline from hip to fetlock, slender below, a cloven hoof under it */
    const leg = (root, p, L, back, dim, lay) => {
      const col = dim ? far : coat, low = dim ? farDark : dark; let kn, an;
      if (back) { const f = clamp((-p[1] - 4) / 26, 0, 1), up = lerp(-1.78, Math.atan2(p[1] - root[1], p[0] - root[0]) - Math.PI, f); an = [p[0] + Math.cos(up) * 27, p[1] - 4 + Math.sin(up) * 27]; kn = joint(root[0], root[1], an[0], an[1], L[0], L[1], -1); }
      else { const d = Math.hypot(p[0] - root[0], p[1] - 5 - root[1]), sum = L[0] + L[1], k = lerp(1, Math.max(1, d * 1.012) / sum, step(d / sum, 0.8, 0.9)); an = joint(root[0], root[1], p[0], p[1] - 5, L[0] * k, L[1] * k, -1); kn = lerp2(root, an, 0.5); }
      kn = lerp2(kn, lay[0], lie); an = lerp2(an, lay[1], lie); const q = lerp2(p, lay[2], lie), a = (Math.atan2(q[1] - an[1], q[0] - an[0]) - Math.PI / 2) * lerp(p[1] < -8 ? 1 : 0.5, 0.6, lie), end = [q[0] + Math.sin(a) * 8, q[1] - Math.cos(a) * 8];
      this.at(c, q[0], q[1], a, () => { this.shape(c, [[-4.6, -9], [-7, 2], [10, 2], [7, -4, 4.4, -9]], this.cel(-7, 0, 9, 0, "#171221", dim ? "#2b2540" : "#453b5e", 0.4), 3.2); this.line(c, [[3.2, -7], [5, 2]], INK, 1.8); });
      const pts = back ? [root, lerp2(root, kn, 0.5), kn, lerp2(kn, an, 0.5), an, lerp2(an, end, 0.5), end] : [root, lerp2(root, an, 0.45), lerp2(root, an, 0.86), an, lerp2(an, end, 0.16), lerp2(an, end, 0.6), end];
      const T = tube(pts, back ? [17, 16.6, 11, 7, 5.6, 4, 4.8] : [12.6, 10.4, 6.8, 6.2, 5.2, 3.9, 4.8]);
      this.shape(c, loop(T(-1), T(1)), col); dot(this, c, root[0], root[1], back ? 16.4 : 12, col); this.flat(c, loop(T(0.2), T(1)), low);
      const f = T(-0.98), e = T(0.98); if (lie < 0.6) this.shape(c, [f[5], [f[6][0], f[6][1]], [e[6][0], e[6][1]], e[5], lerp2(f[5], e[5], 0.5).map((x, i) => x - (i ? 4 : 0))], dim ? "#93a0b8" : pale, 2.2);      // white sock
    };
    const hip = on(1, 2), hip2 = on(9, 0), sh = on(60, 8), sh2 = on(67, 6);
    // dust and leaves of the charge, behind it
    if (fly && !calm()) [[-20, 14, 0], [-46, 10, 0.05], [-74, 8, 0.1]].forEach(([x, k, d]) => { const e = step(t - d, 0.12, 0.36); if (e > 0 && e < 1 && this.mode === "ink") { c.globalAlpha = this.alpha * (1 - e) * 0.8; cloud(this, c, x - e * 20, -4 - e * 12, k * (0.6 + e * 0.6), "#c9d6e0", [[-0.8, 0.1, 0.7], [0, -0.2, 1], [0.9, 0.1, 0.74]]); c.globalAlpha = this.alpha; } });
    // tail: short, white underneath
    const root = on(-16, -12); this.at(c, root[0], root[1], r.torso + 2.2 + wave(this, 2.1) * 0.12 + (this.state === "hit" || fly ? 0.7 : 0) + lie * 0.35, () => { this.shape(c, [[0, -6], [14, -10, 26, 0], [16, 4], [20, 9], [9, 7], [0, 6]], pale, 3.2); this.flat(c, [[0, -5], [14, -8.6, 24, -0.6], [12, -2, 0, 1]], coat); });
    leg(hip2, [v("qx"), v("qy")], B.leg, true, true, [[hip2[0] + 26, -15], [hip2[0], -8], [hip2[0] + 30, -3]]);
    leg(sh2, [v("gx"), v("gy")], B.arm, false, true, [[sh2[0] + 12, -13], [sh2[0] + 30, -9], [sh2[0] + 8, -3]]);
    /* body: deep in the chest, narrow at the loin */
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-19, -2], [-20, -20, -4, -24], [22, -19, 46, -27], [66, -34, 78, -16], [86, 4, 74, 20], [56, 32, 32, 23], [12, 15, -2, 18], [-18, 18, -19, -2]], this.cel(10, -28, 6, 26, coat, dark, 0.62));
      this.flat(c, [[-17, -6], [-17, -20, -4, -22.6], [22, -17.4, 46, -25.4], [58, -29, 66, -24], [46, -20, 22, -12], [0, -18, -17, -6]], "#8496bd");
      // a piece of night sky on its flank
      for (const [x, y, k] of [[-6, -14, 4.4], [26, -11, 5.4], [35, 4, 6.4 + wave(this, 2.3) * 1.2], [44, -13, 5], [27, 11, 4]]) star(this, c, x, y, k, "#ffffff");
      for (const [x, y, k] of [[12, -15, 1.7], [35, -13, 1.5], [26, 1, 1.6], [42, 15, 1.5], [36, 18, 1.2]]) dot(this, c, x, y, k, "#dfe9f7");
    });
    leg(hip, [r.bx, r.by], B.leg, true, false, [[hip[0] + 26, -21], [hip[0] - 3, -9], [hip[0] + 22, -3]]);
    leg(sh, [r.fx, r.fy], B.arm, false, false, [[sh[0] + 12, -15], [sh[0] + 28, -9], [sh[0] + 2, -3]]);
    for (const [x, y, k] of [[-5, -4, 5.4], [6, 7, 4]]) { const p = on(x, y); star(this, c, p[0], p[1], k, "#ffffff"); } for (const [x, y] of [[5, -6], [-7, 7], [-1, 15]]) { const p = on(x, y); dot(this, c, p[0], p[1], 1.6, "#dfe9f7"); }
    /* neck, and the pale mane that hides it */
    const base = on(62, -10), hd = [base[0] + v("kx"), base[1] + v("ky") + wave(this, 1.3) * 0.7 * (1 - lie)], p0 = on(56, -3), dir = Math.atan2(hd[1] - p0[1], hd[0] - p0[0]), N = bend(p0, dir - 0.4, hd, dir + 0.42, 8), U = tube(N, [24, 23, 21, 19, 17, 15, 14, 13]), wind = fly ? 1 : 0;
    const L = U(-1), F = U(1), M = [L[7]], sway = wave(this, 1.8) * 1.5, tuft = (a, b, d, l) => { const m = lerp2(a, b, 0.62); return [[lerp(a[0], m[0], 0.5) + d[0] * l * 0.45, lerp(a[1], m[1], 0.5) + d[1] * l * 0.45, m[0] + d[0] * l, Math.min(-1, m[1] + d[1] * l)], b]; };
    for (let i = 7; i > 0; i--) { const e = [L[i - 1][0] - L[i][0], L[i - 1][1] - L[i][1]], n = [L[i][0] - N[i][0], L[i][1] - N[i][1]], l = Math.hypot(...e) || 1, m = Math.hypot(...n) || 1; M.push(...tuft(L[i], L[i - 1], [e[0] / l * 0.8 + n[0] / m * 0.7, e[1] / l * 0.8 + n[1] / m * 0.7], 9 + (i % 2) * 4 + wind * 4)); }
    const bk = [N[0][0] - N[1][0], N[0][1] - N[1][1]], bl = Math.hypot(...bk) || 1, g = [bk[0] / bl * 0.8 + 0.1, Math.max(bk[1] / bl, 0.1) + 0.35 * (1 - lie)];
    let q = L[0]; for (const [k, l] of [[-0.55, 11], [-0.1, 14], [0.35, 18], [0.75, 22], [1.05, 20]]) { const e = U(k)[0]; M.push(...tuft(q, e, [g[0] + sway * 0.03, g[1]], l * (1 - lie * 0.4))); q = e; }
    for (let i = 1; i < 8; i++) M.push(...tuft(F[i - 1], F[i], [lerp(0.25, -0.5, wind), lerp(1, 0.4, lie)], (i < 6 ? 15 : 8) * (1 - lie * 0.5)));
    this.shape(c, M, pale, 3.8);
    if (this.mode === "ink") {                                                         // locks, darker towards the throat
      const D = U(0.35), E = U(0.98); for (let i = 0; i < 7; i++) this.flat(c, [D[i], [lerp(D[i][0], E[i][0], 0.7), lerp(D[i][1], E[i][1], 0.7) + 6, E[i][0], Math.min(-2, E[i][1] + 9 * (1 - lie * 0.6))], E[i + 1], [D[i + 1][0], D[i + 1][1]]], "#b4c2d6");
      const Q = U(-0.35); for (let i = 1; i < 7; i++) this.line(c, [Q[i], [Q[i][0] - 5, Q[i][1] + 2, lerp(Q[i][0], Q[i - 1][0], 0.9) - 3, lerp(Q[i][1], Q[i - 1][1], 0.9) + 5]], "#8fa0ba", 1.9);
    }
    // collar rope and the shrine bell
    const ra = U(-1.04)[2], rb = U(1.06)[2], rm = lerp2(N[1], N[2], 0.55), C = bend(ra, Math.atan2(rm[1] - ra[1], rm[0] - ra[0]) + 0.1, rb, Math.atan2(rb[1] - rm[1], rb[0] - rm[0]) - 0.1, 8), CT = tube(C, 4);
    this.shape(c, loop(CT(-1), CT(1)), "#e0453f", 3); if (this.mode === "ink") { c.beginPath(); const u = CT(-0.85), w = CT(0.85); for (let i = 0; i < 7; i++) { c.moveTo(u[i][0], u[i][1]); c.lineTo(w[i + 1][0], w[i + 1][1]); } c.strokeStyle = "#ffe9d2"; c.lineWidth = 2; c.stroke(); }
    const bell = [lerp(C[6][0], C[7][0], 0.3), Math.min(-9, lerp(C[6][1], C[7][1], 0.3) + 11)];
    this.at(c, bell[0], bell[1], wave(this, 1.9) * 0.12 + (fly ? 0.7 : 0), () => { this.shape(c, [[-2.6, -12], [2.6, -12], [2.6, -6], [-2.6, -6]], "#b97a22", 2.4); this.ball(c, 0, 0, 8.6, "#f2bd45", 3.4); this.flat(c, [[-8, 1], [0, 4, 8, 1], [5, 8.4, 0, 8.2], [-5, 8.4, -8, 1]], "#c4842a"); this.line(c, [[-8, 1], [0, 4, 8, 1]], INK, 1.8); this.line(c, [[0, 3.4], [0, 7.6]], INK, 2.2); dot(this, c, -3, -3.6, 1.9, "#fff3c4"); });
    this.at(c, hd[0], hd[1], r.head, () => deerHead(this, c, { lit, pitch: r.head, swing: wave(this, 1.5) * 0.06 + (t > 0.12 && t < 0.24 ? 0.5 : 0) - (t > 0.24 && t < 0.5 ? 0.5 : 0), asleep, hurt: this.state === "hit" || (over && !asleep), glad: this.state === "win", now }));

    // breath in the cold night air
    if (this.mode === "ink" && (this.state === "idle" || this.state === "win")) for (const k of [0, 0.5]) {
      const e = calm() ? 0.4 : (now * 0.36 + k) % 1, x = hd[0] + 20 + e * 26, y = hd[1] + 28 + e * 4; c.globalAlpha = this.alpha * Math.sin(e * Math.PI) * 0.42;
      cloud(this, c, x, y, 0.5 + e * 0.8, "#eaf6ff", [[-7, 1, 4], [0, -1.6, 5.8], [7.6, 0.6, 4.4], [13, 2, 2.6]]); c.globalAlpha = this.alpha;
    }
    // fireflies that live in the moss
    const o = [hd[0] + Math.sin(r.head) * 50, hd[1] - Math.cos(r.head) * 50];
    [[-52, 6, 0], [50, 22, 1.7], [4, -22, 3.1], [-30, -30, 4.4], [58, -14, 5.6]].forEach(([x, y, k], i) => { const a = (0.6 + 0.4 * wave(this, 2.2 + i * 0.3, k * 2)) * (over ? 1 - lie * (i ? 1 : 0.35) : 1); glowfly(this, c, o[0] + x + wave(this, 0.8, k) * 7, o[1] + y + wave(this, 1.1, k * 1.7) * 6 - lie * 14, i % 2 ? 0.8 : 1, a); });

    // the scoop: an arc of light upwards, leaves tossed after it
    if (t > 0.2 && t < 0.52 && !calm()) {
      const up = step(t, 0.2, 0.36), go = step(t, 0.34, 0.52), O = [], I = [], n = 14, a0 = 1.0, a1 = lerp(0.7, -1.25, up);
      for (let i = 0; i <= n; i++) { const e = i / n, a = lerp(a0, a1, e), w = 17 * Math.sin(e * Math.PI) * (1 - go), k = Math.cos(a), s = Math.sin(a); O.push([72 + k * 84, -78 + s * 78]); I.push([72 + k * (84 - w), -78 + s * (78 - w)]); }
      c.globalAlpha = this.alpha * (1 - go); this.shape(c, [...O, ...I.slice().reverse()], "#8df29b", 3); this.flat(c, [...O, ...I.map((p, i) => lerp2(p, O[i], 0.5)).reverse()], "#ffffff"); c.globalAlpha = this.alpha;
    }
    if (t > 0.19 && t < 0.66 && !calm()) [[128, -30, 60, -330, 3], [140, -50, 90, -230, 5], [112, -20, 10, -280, -4], [150, -70, 130, -150, 6], [120, -60, -50, -210, -5], [134, -14, 160, -190, 4]].forEach(([x, y, vx, vy, spin], i) => {
      const s = t - 0.19, k = Math.min(1, s / 0.04, (0.66 - t) / 0.14); hoofLeaf(this, c, x + vx * s, y + vy * s + 330 * s * s, i + spin * s * 2, k * (0.7 + (i % 3) * 0.14), i % 2 ? "#4fae5c" : "#b9ec9c");
    });
  }); },
});
}
