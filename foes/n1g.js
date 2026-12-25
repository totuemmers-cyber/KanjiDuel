/* ============================================================
   Kanji Duel — the two final N1 enemies: Tenjin, Tsukuyomi
   draw and weapon are called with the Fighter as `this`; its brushes are in fighter.js.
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
  return { A, B, all: all(A, B), half: (k) => all(pts.map((p, j) => [lerp(p[0], B[j][0], k), lerp(p[1], B[j][1], k)]), B) };
};
/* the falling body is turned; these two lead back to the ground's own frame */
const world = (f, c, S, draw) => { c.save(); c.rotate(-S.r.tilt); c.translate(-f.offset(S.r), -S.r.lift); draw(); c.restore(); };
const toWorld = (f, r, p) => { const k = Math.cos(r.tilt), s = Math.sin(r.tilt); return [f.offset(r) + p[0] * k - p[1] * s, r.lift + p[0] * s + p[1] * k]; };
/* ribbon that comes to rest on the ground instead of sinking into it */
const trail = (f, c, S, i, low, ...brush) => {
  const pts = f.cloth[i];
  f.cloth[i] = pts.map((p) => (p.y > -low ? { x: p.x, y: -low + (p.y + low) * 0.08, vx: p.vx } : p)); const e = f.ribbon(c, S, i, ...brush); f.cloth[i] = pts; return e;
};
/* wide sleeve over a finished arm; k = how far it hangs at the wrist. Returns the open end. */
const sleeve = (f, c, S, arm, w, k, fill) => {
  const { sh, el, h } = arm, g = [Math.sin(S.r.tilt), Math.cos(S.r.tilt)], L = Math.hypot(h[0] - el[0], h[1] - el[1]) || 1, u = [(h[0] - el[0]) / L, (h[1] - el[1]) / L];
  let o = [g[0] - Math.abs(u[1]) * 0.55 * g[1], g[1] + Math.abs(u[1]) * 0.55 * g[0]]; const ol = Math.hypot(o[0], o[1]); o = [o[0] / ol, o[1] / ol];
  const e = [h[0] - u[0] * 7, h[1] - u[1] * 7], a = [e[0] - o[0] * w * 0.55, e[1] - o[1] * w * 0.55], b = [e[0] + o[0] * k - u[0] * 5, e[1] + o[1] * k - u[1] * 5];
  f.shape(c, [[sh[0] - o[0] * w - u[0] * 4, sh[1] - o[1] * w - u[1] * 4], [el[0] - o[0] * w * 1.1, el[1] - o[1] * w * 1.1, a[0], a[1]], b,
    [(b[0] + el[0] + o[0] * k) / 2 + o[0] * 5, (b[1] + el[1] + o[1] * k) / 2 + o[1] * 5, el[0] + o[0] * k * 0.8 - u[0] * 4, el[1] + o[1] * k * 0.8 - u[1] * 4],
    [el[0] + o[0] * k * 0.3 - u[0] * 9, el[1] + o[1] * k * 0.3 - u[1] * 9, sh[0] + o[0] * w * 1.25, sh[1] + o[1] * w * 1.25], [sh[0] - w, sh[1] + 2]], fill);
  return { a, b, o, u, at: (q, d) => [lerp(a[0], b[0], q) - u[0] * d, lerp(a[1], b[1], q) - u[1] * d] };
};
/* coloured bands at the open end of a sleeve, from the edge inwards */
const bands = (f, c, o, cols, w) => cols.forEach((col, i) => {
  const s = i * w, t = s + w, p = (q, d) => [q[0] - o.u[0] * d, q[1] - o.u[1] * d];
  f.shape(c, [p(o.a, s), p(o.b, s), p(o.b, t), p(o.a, t)], col, 2.4);
});

/* ===== Tenjin: black court robe, a plum in blossom at his back, a brush as tall as a man ===== */
const plum = (f, c, x, y, R, a, col, dark) => f.at(c, x, y, a, () => {
  const p = [[R * 0.5, 0]]; for (let i = 0; i < 5; i++) { const m = (i + 0.5) * 1.2566, e = (i + 1) * 1.2566; p.push([Math.cos(m - 0.42) * R * 1.32, Math.sin(m - 0.42) * R * 1.32, Math.cos(m) * R, Math.sin(m) * R], [Math.cos(m + 0.42) * R * 1.32, Math.sin(m + 0.42) * R * 1.32, Math.cos(e) * R * 0.5, Math.sin(e) * R * 0.5]); }
  f.shape(c, p, col, 3);
  if (f.mode !== "ink") return;
  dot(f, c, 0, 0, R * 0.46, dark); for (let i = 0; i < 5; i++) dot(f, c, Math.cos(i * 1.2566) * R * 0.5, Math.sin(i * 1.2566) * R * 0.5, R * 0.13, "#ffd66b"); dot(f, c, 0, 0, R * 0.2, "#ffd66b");
});
/* his crest: five dots round one */
const umebachi = (f, c, x, y, R, col) => { if (f.mode !== "ink") return; for (let i = 0; i < 5; i++) dot(f, c, x + Math.cos(i * 1.2566 - 1.57) * R, y + Math.sin(i * 1.2566 - 1.57) * R, R * 0.5, col); dot(f, c, x, y, R * 0.3, col); };
const petal = (f, c, x, y, a, k, col) => f.at(c, x, y, a, () => { f.shape(c, [[-4 * k, 0], [-1 * k, -4.4 * k, 4 * k, -1.8 * k], [2.6 * k, 0], [4 * k, 1.8 * k], [-1 * k, 4.4 * k, -4 * k, 0]], col, 2.2); });
/* hard-edged flash, from its tip upwards */
const flash = (f, c, x, y, a, k) => f.at(c, x, y, a, () => { c.scale(k, k); f.shape(c, [[0, 0], [5, -23], [-3, -20], [6, -48], [18, -48], [9, -28], [16, -31]], "#ffe97a", 3); f.flat(c, [[2.4, -8], [7, -26], [1, -23], [9, -46], [13, -46], [6, -25], [12, -27]], "#fffdf0"); });
/* the one great stroke: a harai from high above, through the opponent and out behind him */
const stroke = (f, c, X, t) => {
  if (calm() || t < 0.19 || t > 0.58) return;
  const g = ramp(t, 0.19, 0.236), from = ramp(t, 0.36, 0.58); if (g - from < 0.06) return;
  const at = (e, o) => {                       // point on the stroke, o to its side
    const q = 1 - e, dx = 2 * q * 32 + 2 * e * 114, dy = 2 * q * 100 + 2 * e * 88, d = Math.hypot(dx, dy); return [X - 62 * q * q - 60 * q * e + 84 * e * e - dy / d * o, -204 * q * q - 208 * q * e - 16 * e * e + dx / d * o]; };
  const thin = 1 - from * 0.5, wide = (e) => (e < 0.14 ? 17 - e * 28 : 13 + 9 * Math.sin((e - 0.14) / 0.86 * 2.7)) * thin;
  const hair = (a, b, o0, o1, w, col, ink) => {      // one bundle of bristles
    a = Math.max(a, from); b = Math.min(b, g); if (b - a < 0.05) return; const pts = [], ws = [];
    for (let i = 0; i <= 8; i++) { const e = lerp(a, b, i / 8); pts.push(at(e, lerp(o0, o1, i / 8) * wide(e) / 20)); ws.push(Math.max(0.3, w * Math.sin(Math.min(1, i / 8 * 1.5 + 0.35) * 1.571) * (1 - (i / 8) ** 3))); }
    const T = tube(pts, ws).all; if (ink) f.shape(c, T, col, ink); else f.flat(c, T, col); };
  const ink = "#17101f", gold = "#ffc93d";
  for (const [b, o0, o1, w] of [[1, 4, 0, 10], [0.93, 14, 15, 6], [0.86, -13, -17, 6], [0.97, -6, -9, 5]]) hair(0.5, b, o0, o1, w, ink, 5);
  const L = [], R = [], n = 14, end = Math.min(g, 0.8); if (end - from < 0.05) return;
  for (let i = 0; i <= n; i++) { const e = lerp(from, end, i / n), rough = from ? 0 : ((i * 7) % 5) * 0.5, w = wide(e) * (g < 1 && i === n ? 0.4 : 1); L.push(at(e, w + rough)); R.push(at(e, -w - ((i * 5) % 4) * 0.5)); }
  const press = from < 0.02 ? [at(-0.05, -14), [...at(-0.13, -2), ...at(-0.09, 10)], [...at(-0.03, 25), ...at(0.06, 21)]] : [], rr = R.slice().reverse();
  f.shape(c, [L[1], ...soft(L.slice(1)), rr[0], ...soft(rr), ...press], ink, 5);
  for (const [b, o0, o1, w] of [[1, 4, 0, 10], [0.93, 14, 15, 6], [0.86, -13, -17, 6], [0.97, -6, -9, 5]]) hair(0.5, b, o0, o1, w, ink);
  // gold runs along one edge; the drying hairs leave light between them
  hair(0.02, 0.99, 14, 14, 4.2, gold); hair(0.4, 0.93, 6, 6, 1.5, gold);
  hair(0.3, 0.9, -2, -4, 1.6, "#5a4c86"); hair(0.12, 0.7, -11, -12, 2, "#5a4c86"); hair(0.62, 0.97, 1, 0, 1.2, "#8d7cc4");
  if (g === 1) for (const [x, y, r] of [[-72, -168, 4], [44, -128, 5], [70, -98, 3.4], [-8, -36, 4.4], [108, -36, 3.6], [34, -6, 3], [-46, -92, 3]]) { const e = ramp(t, 0.235, 0.5); f.ball(c, X + x * (1 + e * 0.25), y + e * e * 22, r * (1 - e * 0.8), ink, 2.4); }
};
defineFoe({
  id: "tenjin", level: "n1", temper: "steady", name: "天神", sub: "TENJIN · THE GOD OF LEARNING", call: "HIM", size: 1.14,
  intro: "Before every exam, students hang a wooden prayer at his shrine. He reads them all, corrects the handwriting, and has come to hold the oral in person.",
  colors: { foe: "#ff5d8f", deep: "#7d1740", glow: "#ffe0ea", slab: "#3a1238", under: "#120a1c", name: "#ffd98a" },
  palette: { robe: "#2f2a4e", trim: "#e9b542", skin: "#f3d6b8", helm: "#1c172c", crest: "#ffcf5a", cloth: "#d42a58" },
  crest: [
    { fill: "#1c172c", stroke: "#e9b542", "stroke-width": "2", d: "M60 14Q62-18 74-22 86-18 82 2L76 24Z" },
    { fill: "#1c172c", d: "M22 34H78L82 58 74 66H26L18 58Z" },
    { fill: "#f3d6b8", d: "M26 32H74L75 56Q70 74 50 84 30 74 25 56Z" },
    { fill: "#c08f78", d: "M50 32H74L75 56Q70 74 50 84Z", opacity: ".55" },
    { fill: "#1c172c", d: "M24 40 46 47 46 53 26 46ZM76 40 54 47 54 53 74 46Z" },
    { fill: "#fffbe0", d: "M29 50 46 55 40 60 32 58ZM71 50 54 55 60 60 68 58Z" },
    { fill: "#d42a58", d: "M37 52 43 54 41 59 37 58ZM63 52 57 54 59 59 63 58Z" },
    { fill: "#1c172c", d: "M49 67Q36 66 27 80 38 73 50 72 62 73 73 80 64 66 51 67ZM43 77Q50 80 57 77 58 92 50 108 42 92 43 77Z" },
    { fill: "#1c172c", stroke: "#e9b542", "stroke-width": "2.4", d: "M20 36 22 12Q24 4 34 4H66Q76 4 78 12L80 36Q50 26 20 36Z" },
    { fill: "#ff5d8f", stroke: "#1c172c", "stroke-width": "2", d: "M50 4Q59 4 56 12 65 11 65 18 62 25 56 22 57 30 50 31 43 30 44 22 38 25 35 18 35 11 44 12 41 4 50 4Z" },
    { fill: "#ffd66b", d: "M50 13A5 5 0 1 0 50 23 5 5 0 1 0 50 13Z" },
  ],
  build: { leg: [36, 36], arm: [29, 30], spine: 50, neck: 16, chains: [[0.06, -14, 11, 11, 0.5]], gap: 164, size: 1, hop: 12, drop: [26, -8, 0.02] },
  poses: {
    idle:   pose(-4, -70, 0.02, 0.0, 55, -90, 0.95, 24, 0, -26, 0, -50, -88),
    coil:   pose(-18, -64, -0.16, 0.1, -16, -160, -2.3, 24, 0, -40, 0, 42, -112),
    dash:   pose(8, -66, 0.24, -0.1, 14, -168, -2.0, 38, -8, -46, -6, 36, -104),
    strike: pose(14, -58, 0.42, -0.24, 92, -96, 0.34, 50, 0, -50, 0, -34, -100),
    follow: pose(14, -56, 0.48, -0.26, 90, -80, 0.42, 50, 0, -50, 0, -38, -94),
    hit:    pose(-14, -66, -0.36, -0.24, 34, -116, 0.3, 28, -4, -34, 0, -50, -102),
    win:    pose(-4, -73, -0.06, -0.08, 55, -90, 0.95, 22, 0, -24, 0, 52, -138),
    fall:   pose(0, -64, 0.02, -0.1, 28, -78, 0, 14, -4, 4, 0, 26, -112),
  },
  draw(c, S) {
    const { r, P, spine } = S, robe = P.robe, dark = "#1b162c", gold = P.trim, red = P.cloth, white = "#fbf4ea", pale = "#cdbfcb", now = calm() ? 0 : this.clock, lie = lying(r), held = this.holds();
    const atk = this.state === "attack" ? this.t : 0, sway = Math.sin(now * 1.3), fallen = held ? 0 : this.t;
    // the plum tree at his back; it lets go of its blossoms when he falls
    const grow = 1 - ramp(fallen, 0.08, 0.5), base = spine(-10, 24);
    if (grow > 0.04) this.at(c, base[0], base[1], r.torso * 0.6 + sway * 0.012, () => {
      c.scale(grow, grow);
      const twig = (pts, ws) => { const t = tube(pts, ws); this.shape(c, t.all, "#6b4552", 3.8); this.flat(c, t.half(0.1), "#432a3a"); };
      twig([[-28, -16], [-46, -20], [-62, -14], [-76, -20]], [4, 3.4, 2.6, 1]);
      twig([[-47, -50], [-62, -58], [-68, -72], [-82, -80]], [4, 3.4, 2.6, 1]);
      twig([[-40, -80], [-54, -92], [-56, -106]], [3.6, 2.6, 1]);
      twig([[4, 14], [-22, -8], [-44, -34], [-48, -58], [-36, -84], [-14, -98], [8, -106]], [8, 7.6, 6.6, 5.6, 4.6, 3, 1]);
      for (const [x, y, R, k] of [[-76, -22, 8, 0], [-54, -14, 6.4, 1], [-84, -82, 8.4, 1], [-64, -60, 7, 0], [-57, -107, 7.6, 0], [-42, -36, 7, 0], [-38, -84, 8.6, 1], [-14, -99, 7.4, 0], [9, -106, 7, 1]]) plum(this, c, x, y, R, x * 0.7 + sway * 0.05, k ? "#ff7fa6" : "#e23360", k ? "#d42a58" : "#8d1638");
      for (const [x, y] of [[-68, -76], [-26, -94], [-66, -12]]) this.ball(c, x, y, 3, "#ff9dbb", 2.4);
    });
    // now and then a small flash: the thunder has not quite left him
    const wink = (now + 1.3) % 4.6;
    if (!calm() && held && !atk && this.state !== "hit" && (wink < 0.09 || (wink > 0.15 && wink < 0.26))) flash(this, c, ...(now % 9.2 < 4.6 ? [-88, -118, 0.3, 0.9] : [48, -146, -0.25, 0.8]));
    trail(this, c, S, 0, lerp(20, 13, lie), 26, lerp(40, 26, lie), red, "#8d1638");
    world(this, c, S, () => { const p = this.cloth[0]; for (const j of [3, 6, 9]) umebachi(this, c, p[j].x, Math.min(p[j].y, -lerp(20, 13, lie)) - 3, 5, "#ffc9d8"); });
    // far arm; after a victory it holds up your paper, marked in red
    const far = this.arm(c, S, -10, [r.ox, r.oy], 10, 5, dark, P.skin, r.ox < 0 ? -1 : 1);
    if (this.state === "win") this.at(c, far.h[0] + 2, far.h[1] - 4, -0.12 + sway * 0.02, () => {
      const k = easeOut(ramp(this.t, 0.05, 0.3)); c.scale(k, k);
      this.shape(c, [[-13, -44], [21, -44], [20, 2], [4, 5, -13, 2]], this.cel(0, -44, 0, 6, "#fff8e4", "#e4cfa6", 0.8), 3.4);
      if (this.mode === "ink") for (const [x, y] of [[-8, -37], [-8, -24], [-8, -11], [7, -37], [7, -24], [7, -11]]) { this.line(c, [[x, y], [x + 8, y]], INK, 1.8); this.line(c, [[x + 4, y - 3], [x + 4, y + 6]], INK, 1.8); this.line(c, [[x + 1, y + 5], [x + 7, y + 5]], INK, 1.6); }
      this.line(c, [[-10, -26], [-5, -18], [6, -35]], "#e0234f", 3.2); this.line(c, [[4, -12], [9, -5], [18, -20]], "#e0234f", 3.2);
    });
    this.handOn(c, far.h, hexTint(P.skin, -0.18), 5.4);
    bands(this, c, sleeve(this, c, S, far, 11, 52 * (1 - lie * 0.72), dark), [pale, hexTint(red, -0.3), pale], 4);
    // lacquered shoes, white trousers, the robe with its crimson lining
    for (const [fx, fy] of [[r.bx, r.by], [r.fx, r.fy]]) { this.shape(c, [[fx - 11, fy - 9], [fx - 11, fy], [fx + 15, fy], [fx + 23, fy - 5, fx + 18, fy - 12], [fx + 12, fy - 8, fx + 5, fy - 11]], "#1d182c"); this.line(c, [[fx + 6, fy - 6], [fx + 13, fy - 5, fx + 17, fy - 8]], "#6a5f98", 1.8); }
    this.at(c, r.hx, r.hy, 0, () => {
      const H = -r.hy - 8, f = r.fx - r.hx + 11, b = lerp(r.bx - r.hx - 11, -9, lie), T = Math.sin(r.torso) * 6, m = (b + f) / 2, w = (1 - lie) * 6, sw = sway * 1.2 * (1 - lie);
      this.shape(c, [[-14 + T, -4], [b - 2 - w * 0.6, H * 0.6, b, H], [b + 8, H + 4, m - 2, H - 1], [m, H - 14], [m + 3, H - 1], [f - 8, H + 4, f, H], [f + 4 + w * 0.6, H * 0.6, 16 + T, -4]], this.cel(-30, 0, 34, 0, pale, white, 0.42));
      if (lie < 0.5) this.line(c, [[b + 2, H - 5], [b + 9, H - 1, m - 3, H - 5]], red, 3.4); this.line(c, [[m + 4, H - 5], [f - 8, H - 1, f - 1, H - 5]], red, 3.4);
      this.line(c, [[f - 10, H - 8], [f - 8, H * 0.7, f - 12, H * 0.5]], "#b9a6b8", 1.8); this.line(c, [[b + 10, H - 8], [b + 8, H * 0.7, b + 12, H * 0.5]], "#a18fa6", 1.8);
      const coat = (d) => [[-19 + T, -6], [b - 4 - w * 0.7, H * 0.4, b - w - d * 0.3, H * 0.72 + d], [m, H * 0.78 + d, f + w * 0.5 + d * 0.3, H * 0.58 + d + sw], [f + w * 0.6, H * 0.3, 19 + T, -6]];
      this.shape(c, coat(5), red); this.shape(c, coat(0), this.cel(-36, 0, 40, 0, dark, robe, 0.46), 3.4);
      this.line(c, [[b - w + 2, H * 0.72 - 7], [m, H * 0.78 - 7, f + w * 0.5 - 1, H * 0.58 - 7 + sw]], gold, 2.4);
      this.line(c, [[-10 + T, 0], [b * 0.7, H * 0.4, b * 0.6, H * 0.55]], "#0f0b1b", 2.2);
      if (lie < 0.5) umebachi(this, c, b * 0.62 - 3, H * 0.42, 5.4, gold); umebachi(this, c, f * 0.86, H * 0.36, 4.4, gold);
    });
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-17, -2], [-25, -28, -19, -47], [-2, -58, 16, -49], [25, -30, 18, -2]], this.cel(-22, 0, 24, 0, dark, robe, 0.42));
      this.flat(c, [[15, -47], [22.6, -30, 16.4, -10], [12, -10], [19, -30, 10, -49]], "#4a4376");
      // the round court collar over white and crimson
      this.shape(c, [[-9, -52], [3, -43, 15, -50], [13, -57], [3, -51, -7, -58]], white, 3); this.line(c, [[-7, -54.5], [3, -47, 13, -53]], red, 2.6);
      this.line(c, [[12, -48], [15, -30, 10, -13]], "#0f0b1b", 2); this.ball(c, 13.4, -45, 2.8, gold, 2.2);
      umebachi(this, c, 2, -30, 5.6, gold);
      // belt with jade plaques
      this.shape(c, [[-19, -13], [19, -13], [19.5, -2], [-18.5, -2]], "#15101f", 3.4);
      for (const x of [-14, -3, 15]) this.shape(c, [[x - 4, -11], [x + 4, -11], [x + 4, -4], [x - 4, -4]], gold, 2.2);
      // broad woven sash that hangs in front
      const g = clamp(-r.torso * 0.8, -0.3, 0.3) * (1 - lie);
      this.at(c, 7, -9, g, () => {
        this.shape(c, [[-6, 0], [7, 0], [9, 38], [-7, 38]], this.cel(-7, 0, 9, 0, "#8d1638", red, 0.4), 3.2);
        this.line(c, [[-3.4, 1], [-4, 37]], gold, 1.8); this.line(c, [[4.6, 1], [6, 37]], gold, 1.8); umebachi(this, c, 0.8, 12, 3.4, "#ffe2a0"); umebachi(this, c, 1, 27, 3.4, "#ffe2a0");
        for (const x of [-6, -2, 2, 6]) this.line(c, [[x * 1.05 + 0.8, 38], [x * 1.15 + 0.8, 44]], gold, 2.6);
      });
      // wooden prayer tablets at the belt
      for (const [x, l, k, s] of [[-13, 15, 0.9, 0.4], [-6, 9, 1, 0]]) this.at(c, x + lie * 12, -4, (g + Math.sin(now * 1.7 + s) * 0.05) * (1 - lie), () => {
        c.scale(k, k); this.line(c, [[0, 0], [-3, l], [3, l], [0, 0]], red, 2);
        this.shape(c, [[-10, l + 5], [0, l - 1], [10, l + 5], [9, l + 19], [-9, l + 19]], this.cel(0, l, 0, l + 20, "#f0c98c", "#c18f4e", 0.7), 3);
        this.line(c, [[-9, l + 6], [0, l + 1], [9, l + 6]], "#8a5a2c", 1.8); this.line(c, [[-5, l + 9], [5, l + 9]], INK, 1.7); this.line(c, [[0, l + 6], [0, l + 16]], INK, 1.7); this.line(c, [[-5, l + 16], [-1, l + 11]], INK, 1.6); this.line(c, [[5, l + 16], [1, l + 11]], INK, 1.6);
      });
    });
    if (held) {
      if (!atk && this.state !== "hit") world(this, c, S, () => { const p = toWorld(this, r, [r.wx + Math.cos(r.wa) * 104, 0]); this.flat(c, [[p[0] - 17, -1], [p[0] - 8, -5, p[0] + 2, -3.4], [p[0] + 14, -4, p[0] + 17, 0], [p[0] + 6, 5, p[0] - 4, 3], [p[0] - 14, 4, p[0] - 17, -1]], "#17101f"); });
      this.weapon(c, r.wx, r.wy, r.wa);
      if (atk > 0.05 && atk < 0.17 && !calm() && Math.floor(atk * 60) % 4 < 3) flash(this, c, r.wx + Math.cos(r.wa) * 88, r.wy + Math.sin(r.wa) * 88 + 8, 0.3, 1.1);
    }
    // the near arm first: beard and face stay free
    {
      const hand = [r.wx, r.wy], near = this.arm(c, { ...S, B: { ...S.B, spine: S.B.spine - 3 } }, 9, hand, 10.4, 5.6, robe, P.skin, hand[0] < spine(9, 43)[0] ? -1 : 1);
      this.handOn(c, near.h, P.skin, 6);
      if (held) this.at(c, near.h[0], near.h[1], r.wa, () => { for (const x of [-2.6, 1, 4]) this.line(c, [[x, -1], [x + 0.4, 4.6]], "#a8755e", 1.5); });
      const hx = Math.round(near.h[0] / 4) * 4, o = sleeve(this, c, S, near, 12, 60 * (1 - lie * 0.7), this.cel(hx - 46, 0, hx + 4, 0, dark, robe, 0.36));       // whole steps: fills are kept
      bands(this, c, o, [white, red, white], 4.2);
      if (lie < 0.6) { const p = o.at(0.62, 27); umebachi(this, c, p[0], p[1], 5.8, gold); }
    }
    this.at(c, S.head[0] + 2, S.head[1], r.torso * 0.35 + r.head, () => {
      const hair = P.helm, black = "#0f0b1b", gleam = "#5f5490", skin = P.skin, angry = atk > 0.03 && atk < 0.6, hurt = this.state === "hit" && this.t < 0.34, off = !held && this.t > 0.22;
      c.scale(1.22, 1.22);
      if (!off) tail(this, c);
      this.shape(c, [[-6, 10], [-15, 8, -14, -6], [-12, -17, 2, -17], [6, -8, 0, 6]], this.cel(-14, 0, 4, 0, black, hair, 0.4), 3.2);
      this.shape(c, [[-7, -10], [3, -14, 14, -10], [17, -3], [15.4, 6], [13.6, 12.6, 9, 16.4], [2, 15, -5.6, 7]], this.cel(-7, 0, 17, 0, "#cf9f86", skin, 0.32), 3.2);
      this.shape(c, [[-5, -3], [-11, -5, -10.4, 1], [-9, 6, -4.6, 4]], "#e2b399", 2.6);
      this.flat(c, [[-7, -11], [0, -11], [-1.6, -3], [-3, 3], [-5.4, -3]], hair);
      // beard and long thin moustache
      this.shape(c, [[2.4, 12.4], [7.6, 14.6, 13, 11.4], [14, 20, 10, 34], [4, 25, 2.4, 12.4]], this.cel(2, 0, 13, 0, "#241d3a", "#4f4672", 0.4), 2.8); this.line(c, [[8.6, 16], [10, 22, 9.6, 28]], "#8478b4", 1.4);
      if (hurt) this.flat(c, [[5, 10.4], [9, 8.8, 13, 10], [11, 14, 7, 14], [5, 10.4]], "#6b1226"); else this.line(c, [[5.8, 11.2], [9, this.state === "win" ? 12.8 : 10.4, 12.6, this.state === "win" ? 10 : 11]], "#8a3a3a", 1.9);
      this.flat(c, [[9.6, 7], [2, 5.8, -3.6, 15.6], [2, 10.4, 9.4, 9]], black); this.flat(c, [[10.2, 7], [15, 6, 18.6, 14], [14.4, 9.8, 10.2, 9]], black);
      // eyes: they light up when he writes
      if (hurt) { this.line(c, [[-3.6, -4.4], [5.4, -1.4], [-2.4, 1.2]], INK, 2.3); this.line(c, [[16.4, -4.4], [11, -1.4], [15.6, 1]], INK, 2.3); }
      else if (!held && this.t > 0.35) { this.line(c, [[-3, -2], [1.6, 1.4, 6, -0.6]], INK, 2.2); this.line(c, [[11, -0.6], [13.4, 1.4, 16, -2]], INK, 2.2); }
      else {
        const shut = !calm() && !atk && now % 4.1 < 0.13;
        if (angry) { this.flat(c, [[-4.4, -4.4], [2, -4, 7.2, -0.4], [3, 3.4, -3.6, 1.4]], "#fff7a8"); this.flat(c, [[17, -4.4], [13.4, -4, 10.8, -0.6], [13, 3, 16.6, 1]], "#fff7a8"); this.flat(c, [[-1, -4], [-12, -8.6, -28, -8.4], [-12, -4, -1.6, 1]], "#ffe97a"); dot(this, c, 2.6, -0.8, 1.7, "#ffffff"); dot(this, c, 13.6, -0.9, 1.4, "#ffffff"); }
        else if (!shut) {
          this.flat(c, [[-3.6, -3.4], [2, -4.6, 6.8, -0.8], [2, 1.8, -2.6, 0.4]], "#fffdf6"); this.flat(c, [[16.4, -3.6], [13.4, -4, 11, -0.8], [13.6, 1.4, 16, 0]], "#fffdf6");
          dot(this, c, 3, -1.4, 2.1, "#a81f48"); dot(this, c, 3.2, -1.4, 1.1, INK); dot(this, c, 13.4, -1.5, 1.8, "#a81f48"); dot(this, c, 13.6, -1.5, 1, INK);
        }
        if (!angry) { this.line(c, [[-4.4, shut ? -1 : -3.6], [1.6, shut ? 1 : -4.8, 7, -0.8]], INK, 2.1); this.line(c, [[16.8, shut ? -1 : -3.8], [13.4, shut ? 0.8 : -4.2, 10.8, -0.8]], INK, 2.1); }
      }
      const by = angry ? 0.6 : hurt ? -1.4 : 0;
      this.flat(c, [[-5, -9.4], [1, -9.6, 7.4, -4.6 + by], [7, -2.4 + by], [1, -6.4, -5, -9.4]], hair); this.flat(c, [[17.2, -9], [13.6, -8.6, 10.6, -4.8 + by], [11, -2.6 + by], [14, -6, 17.2, -9]], hair);
      this.line(c, [[9.6, -2], [12, 4.4], [9.4, 5.4]], "#a8755e", 1.6);
      if (off) this.shape(c, [[-13, -7], [-11, -18, 2, -18], [14, -17, 16, -8], [4, -13, -7, -9], [-9, -2, -12, 1]], this.cel(-12, 0, 14, 0, black, hair, 0.4), 3);
      if (off) { this.shape(c, [[-4, -16], [-9, -20, -7, -27], [-1, -30, 3, -24], [4, -19, 2, -16]], hair, 3); this.line(c, [[-4.6, -17.6], [2.6, -17.6]], red, 2.4); }
      else cap(this, c, 0);
      if (!off) { this.line(c, [[-6, -8], [-6, 6, 3, 13.4]], red, 2); }
    });
    // petals in the wind; at the end they cover him
    world(this, c, S, () => {
      [[-96, 0.0, 34], [-30, 0.23, -20], [40, 0.42, 30], [84, 0.6, -26], [-64, 0.78, 24], [14, 0.9, -34]].forEach(([x, q, d], i) => {
        const e = (q + now * 0.11) % 1, col = i % 2 ? "#ff7fa6" : "#e23360", s = Math.min(1, e * 8, (1 - e) * 8) * (1 - ramp(fallen, 0, 0.3));
        if (s > 0.4) petal(this, c, this.offset(r) + x + d * e + Math.sin(e * 14 + i) * 7, lerp(-196, -8, e), e * 9 + i, s * 1.1, col);
      });
      if (!held) [[-22, -31], [-46, -39], [-60, -44], [-84, -47], [-102, -44], [-10, -4], [-150, -5], [-124, -4], [24, -4], [-70, -4], [-34, -4]].forEach(([x, y], i) => { const e = ramp(this.t, 0.16 + i * 0.03, 0.72 + (i % 4) * 0.07); if (e > 0) petal(this, c, x + (1 - e) * 26 + Math.sin(e * 9 + i) * 7 * (1 - e), lerp(-165 + (i * 23) % 40, y, e), i * 1.3 + (1 - e) * 5, 1.15, i % 2 ? "#ff7fa6" : "#e23360"); });
      if (!held && this.t > 0.22) { const e = ramp(this.t, 0.22, 0.75), h = Math.sin(e * Math.PI) * 26; this.at(c, lerp(-60, -160, e), lerp(-120, -24, e * e) - h, lerp(-0.6, -1.48, e), () => { c.scale(1.22, 1.22); cap(this, c, 1); }); }
      if (atk) stroke(this, c, this.reach + S.B.gap, atk);
    });
  },
  weapon(c, x, y, a) {
    const lost = this.state === "defeat", part = (butt) => {
      if (butt) {
        this.shape(c, [[-34, -3], [lost ? 15 : 60, -3.4], ...(lost ? [[10, -1], [18, 1]] : []), [lost ? 12 : 60, 3.4], [-34, 3]], this.cel(0, -4, 0, 4, "#4a3f70", "#1d172e", 0.45), 3.6);
        for (const u of [-28, -10]) this.shape(c, [[u - 2.6, -4.6], [u + 2.6, -4.6], [u + 2.6, 4.6], [u - 2.6, 4.6]], "#e9b542", 2.6);
        this.line(c, [[-38, 0], [-45, 5, -41, 12]], "#d42a58", 3); this.ball(c, -37, 0, 4.6, "#e9b542", 3);
        return;
      }
      this.shape(c, [[lost ? 17 : 40, -3.2], [62, -3.6], [62, 3.6], [lost ? 23 : 40, 3.2], ...(lost ? [[15, 1]] : [])], this.cel(0, -4, 0, 4, "#4a3f70", "#1d172e", 0.45), 3.6);
      this.shape(c, [[38, -4.8], [43, -4.8], [43, 4.8], [38, 4.8]], "#e9b542", 2.6);
      // long ivory hair, the point soaked with ink
      this.shape(c, [[66, -7], [78, -14, 89, -9], [98, -5, 110, 1], [98, 8, 88, 10], [76, 13, 66, 7]], this.cel(0, -12, 0, 12, "#fff3dc", "#d3b48e", 0.55));
      this.flat(c, [[80, -10.6], [90, -9, 108, 1], [96, 7, 88, 8.8], [82, 9.6, 78, 9.4], [84, 5], [76, 2], [85, -2], [77, -6]], "#17101f"); this.line(c, [[88, -5], [96, -2.4, 101, 0]], "#7a69b4", 2.2);
      this.shape(c, [[56, -5.6], [67, -8.6], [67, 8.6], [56, 5.6]], this.cel(0, -8, 0, 8, "#ffe08a", "#c98a1e", 0.5), 3.2); this.line(c, [[62, -6], [62, 6]], "#8a5a16", 1.6);
    };
    this.at(c, x, y, a, () => {
      if (!lost) { part(1); part(0); }
      else { const e = ramp(this.t, 0.15, 0.6); this.at(c, -4 * e, 2.6 * e, 0.03 * e, () => part(1)); this.at(c, 6 * e, 5 * e, -0.11 * e, () => part(0)); }
      // a drop forms at the point and falls
      const d = calm() || lost || this.state !== "idle" ? 0 : (this.clock % 1.9) / 1.9;
      if (d > 0.3 && this.mode === "ink") this.at(c, 92, 8, -a, () => { const y2 = Math.max(0, d - 0.6) * 60; if (y2 < 13) this.flat(c, [[0, y2 - 5], [3.4, y2 + 1, 0, y2 + 3], [-3.4, y2 + 1, 0, y2 - 5]], "#17101f"); });
    });
  },
});
/* the court cap without its tail; lost = with it, lying about */
function tail(f, c) {      // stiff black gauze
  f.shape(c, [[-13, -18], [-23, -30, -21, -50], [-20, -62, -12, -60], [-7, -58, -10, -46], [-13, -34, -5, -24]], f.cel(-21, 0, -8, 0, "#1c172c", "#483e70", 0.4), 3.2);
  for (const y of [-54, -48, -42, -36]) f.line(c, [[-18, y], [-12.6, y + 1.4]], "#8478b4", 1.2);
}
function cap(f, c, lost) {
  if (lost) tail(f, c);
  f.shape(c, [[-13, -18], [-13.4, -31], [-8, -35, -1, -32.6], [0, -18]], f.cel(-14, 0, -1, 0, "#0f0b1b", "#2b2445", 0.4), 3.2);
  f.shape(c, [[-13, -7], [-16, -22, -4, -23], [10, -25, 16, -18], [17.6, -12, 16.6, -8], [4, -13, -13, -7]], f.cel(-14, 0, 17, 0, "#0f0b1b", "#2f274b", 0.4), 3.2);
  f.line(c, [[-12, -10], [4, -15.6, 16, -10.6]], "#e9b542", 2.2); f.line(c, [[-10, -20], [2, -22.6, 10, -20.6]], "#6a5f98", 1.8);
  f.shape(c, [[-19, -26.6], [5, -27.8], [5, -24.8], [-19, -23.4]], "#e9b542", 2.4);
  umebachi(f, c, 8, -17, 2.7, "#ffcf5a");
}

/* ===== Tsukuyomi: the crescent behind him waxes, wanes, and comes down as a sickle ===== */
/* moon of radius R, lit towards +x; k 1 = new, 0 = half, -1 = full */
const lune = (c, R, k, k2) => { c.beginPath(); if (k2 === undefined) c.arc(0, 0, R, -Math.PI / 2, Math.PI / 2); else c.ellipse(0, 0, R * Math.abs(k2), R, 0, k2 < 0 ? Math.PI * 1.5 : -Math.PI / 2, Math.PI / 2, k2 < 0); c.ellipse(0, 0, Math.max(0.01, R * Math.abs(k)), R, 0, Math.PI / 2, k > 0 ? -Math.PI / 2 : Math.PI * 1.5, k > 0); c.closePath(); };
const moon = (f, c, x, y, a, R, k, ink = 4, dim = 0) => f.at(c, x, y, a, () => {
  lune(c, R, k); f.shape(c, null, "#fbfdff", ink);
  if (f.mode !== "ink") return;
  lune(c, R, k, lerp(k, 1, 0.34)); c.fillStyle = "#a5dcec"; c.fill();
  if (R > 30 && k < 0.7) { const u = (q) => lerp(k, 1, q) * R; for (const [q, v, s] of [[0.62, 0.12, 5], [0.74, -0.24, 3.2], [0.6, -0.42, 4], [0.66, 0.46, 3.4]]) dot(f, c, u(q) * Math.sqrt(1 - v * v), v * R, Math.min(s, (1 - k) * R * 0.14), "#cfe9f4"); }
  if (dim > 0) { c.globalAlpha = f.alpha * dim; lune(c, R, k); c.fillStyle = "#46538c"; c.fill(); lune(c, R, k, lerp(k, 1, 0.34)); c.fillStyle = "#2f3a6c"; c.fill(); c.globalAlpha = f.alpha; }
});
const star = (f, c, x, y, R, col, ink) => { const p = [[x + R, y]]; for (let i = 0; i < 4; i++) { const e = (i + 1) * Math.PI / 2; p.push([x, y, x + Math.cos(e) * R, y + Math.sin(e) * R]); } if (ink) f.shape(c, p, col, ink); else f.flat(c, p, col); };
const magatama = (f, c, x, y, a, k, col) => f.at(c, x, y, a, () => { c.scale(k, k); f.shape(c, [[-3, -1.6], [-2.4, -5, 0.6, -5], [4, -4, 3.6, 0], [3, 5, -2.6, 7], [0.6, 2.6, -1, 1.6], [-3, 1, -3, -1.6]], col, 2.2); dot(f, c, 0.4, -2, 1, "#26306e"); });
defineFoe({
  id: "tsukuyomi", level: "n1", temper: "quick", name: "月読", sub: "TSUKUYOMI · THE MOON GOD", call: "HIM", size: 1.14,
  intro: "His sister wakes the world. He keeps company with whoever is still studying at midnight, and he has counted every time you peeked at the answer.",
  colors: { foe: "#8fd3ff", deep: "#26306e", glow: "#e6f7ff", slab: "#1a2358", under: "#090c22", name: "#dff2ff" },
  palette: { robe: "#2c3a86", trim: "#8fe6e4", skin: "#fbe2de", helm: "#e8edfb", crest: "#dff2ff", cloth: "#5a78d6" },
  crest: [
    { fill: "#fbfdff", stroke: "#1a2358", "stroke-width": "2.5", d: "M18-10A56 56 0 1 1 88 80 64 64 0 0 0 18-10Z" },
    { fill: "#9fdcec", d: "M18-10A60 60 0 0 1 88 80 64 64 0 0 0 18-10Z" },
    { fill: "#c3cdec", stroke: "#1a2358", "stroke-width": "2", d: "M50 14Q80 14 80 44L84 104H16L20 44Q20 14 50 14Z" },
    { fill: "#fbe4e0", d: "M50 28Q71 28 72 48 70 70 50 88 30 70 28 48 29 28 50 28Z" },
    { fill: "#b48fb8", d: "M50 28Q71 28 72 48 70 70 50 88Z", opacity: ".55" },
    { fill: "#f4f7ff", stroke: "#1a2358", "stroke-width": "2", d: "M50 24Q28 26 27 54 18 48 20 32 28 12 50 14 72 12 80 32 82 48 73 54 72 26 50 24Z" },
    { fill: "#f4f7ff", stroke: "#1a2358", "stroke-width": "2.4", d: "M22 48Q6 52 8 70 12 88 22 86 32 82 30 66 30 52 22 48ZM78 48Q94 52 92 70 88 88 78 86 68 82 70 66 70 52 78 48Z" },
    { fill: "#3fc3c8", stroke: "#1a2358", "stroke-width": "1.6", d: "M8 62H31V69H8ZM69 62H92V69H69Z" },
    { fill: "#1a2358", d: "M30 48Q40 45 48 55L46 58Q38 52 31 53ZM70 48Q60 45 52 55L54 58Q62 52 69 53ZM31 42Q38 38 46 43L45 45Q38 41 32 44ZM69 42Q62 38 54 43L55 45Q62 41 68 44Z" },
    { fill: "#3fc3c8", d: "M36 53Q40 52 43 56 40 60 37 57ZM64 53Q60 52 57 56 60 60 63 57ZM50 28Q56 32 53 38 50 42 46 42 50 38 47 35 46 30 50 28Z" },
    { fill: "#8a7fb4", d: "M43 73Q50 75 57 73 53 78 50 78 47 78 43 73Z" },
  ],
  build: { leg: [36, 36], arm: [26, 27], spine: 45, neck: 13, chains: [[1.16, -9, 12, 10.5, 0.16], [0.1, -10, 11, 10, 0.62]], gap: 152, size: 1, hop: 20 },
  poses: {
    idle:   pose(-2, -90, 0.02, 0.02, 54, -106, 0.3, 10, -20, -14, -26, -40, -104),
    coil:   pose(-16, -84, -0.2, 0.12, -30, -166, -2.4, 16, -18, -30, -28, 38, -118),
    dash:   pose(6, -84, 0.3, -0.12, 6, -172, -2.0, 4, -22, -46, -34, 34, -108),
    strike: pose(14, -80, 0.46, -0.26, 82, -100, 0.08, 14, -16, -48, -34, -34, -118),
    follow: pose(12, -78, 0.5, -0.26, 78, -82, 0.36, 14, -16, -48, -32, -38, -112),
    hit:    pose(-14, -84, -0.38, -0.26, 28, -122, 0.3, 16, -24, -18, -18, -46, -112),
    win:    pose(-2, -95, -0.05, -0.08, 50, -124, 0.36, 8, -24, -12, -32, -44, -116),
    fall:   pose(2, -68, 0.02, -0.12, 26, -82, 0, 10, -4, 4, 0, 26, -106),
  },
  draw(c, S) {
    const { r, P, spine } = S, robe = P.robe, night = "#1a2258", white = "#f6f8ff", pale = "#b4c0e6", teal = "#3fc3c8", hairD = "#a3b0dc", now = calm() ? 0 : this.clock, lie = lying(r), held = this.holds();
    const atk = this.state === "attack" ? this.t : 0, fallen = held ? 0 : this.t, bob = Math.sin(now * 1.4) * 2.8 * (held ? 1 : 1 - ramp(fallen, 0, 0.2));
    c.save(); c.translate(0, bob);
    // the great crescent: behind him, in his hand, or dark on the ground like a boat
    const out = atk ? easeInOut(Math.min(ramp(atk, 0.01, 0.12), 1 - ramp(atk, 0.46, 0.72))) : 0, drop = held ? 0 : ramp(this.t, 0.08, 0.66), home = toWorld(this, r, spine(-14, S.B.spine + 6)), hand = toWorld(this, r, [r.wx, r.wy]);
    const wane = this.state === "win" ? 0.12 : 0.44 - Math.sin(now * 0.55) * 0.34, k = drop ? lerp(0.44, 0.56, drop) : lerp(wane, 0.6, out);
    const big = () => {
      const R = lerp(58, 64, out), cw = Math.cos(r.wa), sw = Math.sin(r.wa), g = [hand[0] + cw * R * 0.985 - sw * R * 0.12, hand[1] + sw * R * 0.985 + cw * R * 0.12];
      if (drop) { const e = drop * drop, hop = drop === 1 ? Math.sin(ramp(this.t, 0.66, 0.86) * Math.PI) * 4 : 0; return [lerp(home[0], -64, drop), lerp(home[1], -75, e) - hop, lerp(-2.75, -4.712, drop) + (drop === 1 ? Math.sin(ramp(this.t, 0.66, 0.95) * Math.PI * 2) * 0.05 : 0), lerp(58, 76, drop), k, 4.2, ramp(this.t, 0.3, 0.75)]; }
      return [lerp(home[0], g[0], out), lerp(home[1], g[1], out), lerp(-2.75 + Math.sin(now * 0.7) * 0.05, r.wa - Math.PI / 2, out), R, k, 4.2];
    }, m = big();
    if (out < 0.5) world(this, c, S, () => {
      if (this.mode === "rim" && held && !out) { c.globalAlpha = this.alpha * 0.5; c.beginPath(); c.arc(m[0] - 2, m[1] + 2, 57, 0, Math.PI * 2); c.fillStyle = "#1a2258"; c.fill(); c.globalAlpha = this.alpha; }      // the dark of the moon, under every outline
      if (held && !out) { for (const [x, y, s] of [[-14, -34, 4], [-34, 14, 3], [16, -20, 2.6], [-8, 30, 3.4]]) star(this, c, m[0] + x, m[1] + y, s * (0.8 + 0.3 * Math.sin(now * 2.6 + x)), "#bfeaf6"); }
      moon(this, c, ...m);
    });
    // the cloak: its hem comes apart into night sky
    trail(this, c, S, 1, lerp(20, 13, lie), 24, lerp(44, 26, lie), robe, night, true);
    world(this, c, S, () => {
      const p = this.cloth[1], n = p.length - 1, ux = p[n].x - p[n - 2].x, uy = p[n].y - p[n - 2].y, d = Math.hypot(ux, uy) || 1, Y = (y) => (y > -14 ? -14 + (y + 14) * 0.1 : y);
      for (const [j, o, s] of [[3, -4, 2.6], [5, 6, 3.6], [6, -8, 2.4], [7, 3, 3], [8, -11, 4.2], [8, 12, 2.6], [9, 1, 3.4], [10, -8, 3]]) star(this, c, p[j].x - uy / d * o * (1 - lie * 0.6), Y(p[j].y) + ux / d * o * (1 - lie * 0.6), s * (0.75 + 0.35 * Math.sin(now * 3 + j * 2 + o)), "#eafaff");
      for (const [l, o, s] of [[12, -15, 6], [15, 13, 5], [24, 0, 5.4], [31, -13, 3.8], [35, 11, 3.4]]) { const x = p[n].x + ux / d * l - uy / d * o, y = Math.min(-5, Y(p[n].y) + uy / d * l + ux / d * o) + Math.sin(now * 1.8 + l) * 2; star(this, c, x, y, s * (0.85 + 0.2 * Math.sin(now * 2.4 + l)), l % 2 ? "#dff6ff" : P.cloth, 2.2); }
    });
    const far = this.arm(c, S, -8, [r.ox, r.oy], 8, 4.6, night, P.skin, r.ox < 0 ? -1 : 1);
    this.handOn(c, far.h, "#c9c3dc", 4.8);
    bands(this, c, sleeve(this, c, S, far, 9, 36 * (1 - lie * 0.7), night), ["#8fa0d4", "#2a8f9c"], 4.4);
    // loose silver hair
    { const { L, R } = trail(this, c, S, 0, 9, 24, 13, P.helm, hairD, true); world(this, c, S, () => { for (const [k, a, b, w] of [[0.3, 1, 9, 1.8], [0.55, 2, 11, 1.8], [0.14, 5, 11, 1.4]]) { const l = []; for (let j = a; j <= b; j++) l.push(mid(mid(L[j], L[j]), [lerp(L[j][0], R[j][0], k * 2), lerp(L[j][1], R[j][1], k * 2)])); this.line(c, [l[0], ...soft(l)], "#8896c8", w); } }); }
    // hakama tied at the knees; the feet never touch the ground
    const leg = (fx, fy, col, side) => {
      const hip = [r.hx + side * 5, r.hy], kn = joint(hip[0], hip[1], fx, fy - 6, 36, 36, -1), an = [fx, fy - 7], u = Math.atan2(an[1] - kn[1], an[0] - kn[0]);
      this.at(c, fx, fy - 5, lerp(0.75, 0, Math.min(1, -lie + 1 ? 0.2 : 1)) + lie * 0.2, () => { this.shape(c, [[-6, -4], [4, -5], [12, 0, 17, 5], [8, 7, -5, 5]], "#26306e", 3.4); this.line(c, [[-4, 2.6], [5, 4.4, 13, 4.2]], teal, 1.8); });
      this.at(c, kn[0], kn[1], u, () => { const L = Math.hypot(an[0] - kn[0], an[1] - kn[1]); this.shape(c, [[0, -7], [L * 0.6, -11, L + 1, -10], [L + 3, 0, L + 1, 9], [L * 0.6, 10, 0, 7]], this.cel(0, -10, 0, 10, col, side > 0 ? pale : "#8492c4", 0.56), 3.6); this.line(c, [[7, 0], [L * 0.6, 1, L - 1, 0]], "#8b98c8", 1.7); this.line(c, [[L - 1.6, -8], [L, 0, L - 1.6, 7.4]], teal, 2.2); });
      this.at(c, hip[0], hip[1], Math.atan2(kn[1] - hip[1], kn[0] - hip[0]), () => { this.shape(c, [[-6, -11], [14, -17, 34, -12], [40, 0, 34, 12], [14, 16, -6, 11]], this.cel(0, -12, 0, 12, col, side > 0 ? pale : "#8492c4", 0.56), 4); this.line(c, [[8, -4], [22, -6, 33, -3]], "#8b98c8", 1.7); this.line(c, [[12, 4], [22, 4, 33, 3]], "#7a88bc", 1.7); });
      this.at(c, kn[0], kn[1], u, () => { this.shape(c, [[-2.6, -10], [2.6, -10], [2.6, 10], [-2.6, 10]], teal, 2.8); this.line(c, [[3, -7], [9, -8, 13, -5]], teal, 2.2); this.line(c, [[3, -6], [8, -4, 11, 0]], teal, 2.2); dot(this, c, 1, -7, 2.4, "#d8fbfa"); });
    };
    leg(r.bx, r.by, "#c9d2ee", -1); leg(r.fx, r.fy, white, 1);
    // skirt of the coat, open at the side
    this.at(c, r.hx, r.hy, r.torso * 0.45, () => {
      const w = Math.sin(now * 1.4) * 2 * (1 - lie), q = 1 - lie;
      this.shape(c, [[-15, -8], [-20 - 4 * q, 8, lerp(-15, -27, q), 30 + w], [-8, 38, 4, 33], [1, 14, 4, -8]], this.cel(-26, 0, 8, 0, night, robe, 0.44)); this.line(c, [[lerp(-13, -24, q), 25 + w], [-8, 32, 2, 28]], P.trim, 2.6);
      this.shape(c, [[-3, -8], [-3, 12, 0, 32], [10, 38, 21 + 2 * q, 29 - w], [21, 8, 16, -8]], this.cel(-4, 0, 24, 0, pale, white, 0.3)); this.line(c, [[1, 28], [10, 33, 20, 25 - w]], robe, 4); this.line(c, [[0.4, 22], [10, 27, 19.6, 19 - w]], teal, 1.8);
      for (const [x, y, s] of [[-14, 14, 3], [-19, 22, 2.4], [-8, 20, 3.4], [-10, 4, 2.2]]) star(this, c, x, y, s * (0.8 + 0.25 * Math.sin(now * 2.8 + y)), "#eafaff");
    });
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-13, -4], [-18, -26, -15, -41], [0, -50, 12, -41], [19, -26, 14, -4]], this.cel(-16, 0, 18, 0, pale, white, 0.42));
      this.flat(c, [[-2, -47], [9, -45], [8, -35]], P.skin);
      this.line(c, [[-5, -46], [1, -36, 10, -30]], robe, 5.4); this.line(c, [[12, -43], [10, -32, -4, -17]], robe, 5.4); this.line(c, [[8.6, -43], [7, -33, -7, -21]], teal, 1.8);
      this.shape(c, [[-14.5, -15], [15.5, -15], [16, -4], [-14.5, -4]], this.cel(-14, 0, 16, 0, night, robe, 0.4), 3.4); this.line(c, [[-13, -9.6], [14.6, -9.6]], P.trim, 2.4);
      this.at(c, 8, -9, -r.torso * 0.6 * (1 - lie), () => { this.shape(c, [[-3, 0], [3, 0], [6, 25], [1.6, 21], [-3, 26]], P.trim, 2.8); this.shape(c, [[1, 0], [6, 0], [13, 17], [8, 16], [6, 20]], teal, 2.6); });
      this.ball(c, 9, -9.6, 4.6, "#fbfdff", 2.8);
      this.line(c, [[-9, -44], [3, -20, 13, -42]], "#dfe8ff", 1.8);
      for (const [x, y, a, col] of [[-3.4, -33, 0.4, "#8fe6e4"], [2, -29.4, 0.15, "#fbfdff"], [7, -30.6, -0.2, "#3fc3c8"], [11.2, -35.4, -0.5, "#fbfdff"]]) magatama(this, c, x, y, a, 1, col);
    });
    {
      // a bow of thin moonlight in the hand; it goes out when the great one comes
      const near = this.arm(c, S, 6, [r.wx, r.wy], 8.4, 4.8, robe, P.skin, r.wx < spine(6, 38)[0] ? -1 : 1), bow = held ? (atk ? Math.max(1 - ramp(atk, 0, 0.05), ramp(atk, 0.66, 0.8)) : 1) : 1 - ramp(fallen, 0, 0.16);
      if (bow > 0.05) this.at(c, near.h[0], near.h[1], r.wa, () => { c.scale(bow, bow); this.line(c, [[-26, -29], [-26, 29]], "#c9fbff", 1.6); moon(this, c, -26.6, 0, 0, 30.5, 0.77, 3.4); });
      if (out >= 0.5) world(this, c, S, () => { sweep(this, c, S, atk, hand); moon(this, c, ...m); });
      this.handOn(c, near.h, P.skin, 5.4);
      const hx = Math.round(near.h[0] / 4) * 4, cuff = sleeve(this, c, S, near, 9.4, 42 * (1 - lie * 0.66), this.cel(hx - 40, 0, hx + 4, 0, night, robe, 0.36));       // whole steps: fills are kept
      bands(this, c, cuff, [white, teal], 4.6);
      if (lie < 0.6) for (const [q, d, s] of [[0.42, 16, 2.6], [0.72, 14, 3.6], [0.6, 25, 2.6], [0.84, 24, 2.4]]) { const p = cuff.at(q, d); star(this, c, p[0], p[1], s * (0.8 + 0.25 * Math.sin(now * 3 + d)), "#eafaff"); }
    }
    this.at(c, S.head[0] + 2, S.head[1], r.torso * 0.35 + r.head, () => {
      const hair = P.helm, skin = P.skin, stern = atk > 0.03 && atk < 0.6, hurt = this.state === "hit" && this.t < 0.34;
      c.scale(1.12, 1.12);
      const loop = (x, y, s, dim) => this.at(c, x, y, (dim ? -0.1 : 0.06) + (Math.sin(now * 1.9 + x) * 0.05 - r.torso * 0.4) * (1 - lie), () => {      // mizura: hair looped up beside the ear
        c.scale(s, s); this.shape(c, [[-3, -3], [-10, 3, -9, 14], [-8, 25, 0, 25], [8, 25, 8, 14], [9, 3, 3, -3]], this.cel(-9, 0, 9, 0, hairD, dim ? "#c3cdec" : "#fafcff", 0.36), 3);
        this.line(c, [[-3, 4], [-4.6, 12, -2.6, 20]], hairD, 1.7); this.line(c, [[2.6, 4], [4.4, 12, 2.8, 20]], "#8896c8", 1.7);
        this.shape(c, [[-9.6, 9], [9.4, 9], [9, 14.4], [-9.4, 14.4]], teal, 2.6); this.line(c, [[-7, 11.6], [7, 11.6]], "#d8fbfa", 1.4);
      });
      loop(17.4, 0, 0.72, 1);
      this.shape(c, [[-7, 18], [-20, 14, -18, -5], [-15, -21, 3, -20.6], [17, -19, 16, -3], [13, 8, 5, 15]], this.cel(-18, 0, 12, 0, hairD, hair, 0.42));
      this.shape(c, [[-6.6, -9], [3, -15, 13, -10], [16, -3], [14.6, 5], [12, 12, 7.4, 16], [0, 13.4, -5.6, 6]], this.cel(-7, 0, 16, 0, "#c9a5c4", skin, 0.32), 3.2);
      this.line(c, [[-3.4, -7.6 + (stern ? 1 : 0)], [1, -9.6 + (stern ? 0.8 : 0), 6, -7 + (stern ? 2.6 : 0)]], "#5a68a4", 1.9); this.line(c, [[16, -7.8 + (stern ? 1 : 0)], [13.4, -9, 11, -7 + (stern ? 2.6 : 0)]], "#5a68a4", 1.9);
      if (hurt) { this.line(c, [[-3.6, -4], [6, -0.8], [-2.4, 2]], INK, 2.2); this.line(c, [[16, -4], [10.8, -0.8], [15.4, 1.6]], INK, 2.2); }
      else if (!held && this.t > 0.35) { this.line(c, [[-3, -1], [2, 2.6, 6, 0.4]], INK, 2.1); this.line(c, [[10.8, 0.4], [13, 2.4, 15.4, -1]], INK, 2.1); }
      else {
        const shut = !calm() && !atk && now % 4.7 < 0.14;
        if (!shut) {
          this.flat(c, [[-3.4, -2], [2, -4.6, 6.8, 0.6], [2, 3.2, -3.4, -2]], stern ? "#e2fffb" : "#ffffff"); this.flat(c, [[16, -2], [13, -4.4, 10.6, 0.6], [13.8, 2.8, 16, -2]], stern ? "#e2fffb" : "#ffffff");
          dot(this, c, 2.6, -0.5, 2.3, stern ? "#7ff5ea" : "#35a9c4"); dot(this, c, 13.2, -0.5, 1.9, stern ? "#7ff5ea" : "#35a9c4"); if (!stern) { dot(this, c, 2.8, -0.4, 1.1, INK); dot(this, c, 13.4, -0.4, 0.9, INK); }
        }
        const y = shut ? 2.6 : -4.8; this.line(c, [[-4.6, shut ? -0.4 : -1.6], [1.6, y, 7, 0.4]], INK, 2.3); this.line(c, [[16.8, shut ? -0.4 : -1.6], [13.4, y + 0.2, 10.4, 0.4]], INK, 2.3);
      }
      this.line(c, [[9, 2.4], [10.6, 5.6], [8.6, 6]], "#a07ba6", 1.4);
      if (hurt) this.flat(c, [[6, 9.4], [9, 8, 12, 9.2], [10, 12.6, 8, 12.4], [6, 9.4]], "#6a4f86"); else this.line(c, [[5.8, 9.8], [9, this.state === "win" ? 11.6 : 10.2, 12.4, this.state === "win" ? 8.8 : 9.6]], "#8a6a9e", 1.9);
      // parted silver hair, a thin circlet with one jewel
      this.shape(c, [[8, -14], [15, -13, 16.6, -1], [19.4, -13, 12, -19.4], [-3, -25, -12, -12], [-15, -4, -11, 4], [-7, 4, -5.6, -4], [0, -12, 8, -14]], this.cel(-12, 0, 14, 0, hairD, "#fafcff", 0.34), 3);
      this.line(c, [[-9.6, -11], [-3, -18.4, 6, -18]], "#ffffff", 2); this.line(c, [[8.4, -20.4], [9, -17, 8, -14]], "#8896c8", 1.6);
      for (const l of [[[7, -19.4], [-3, -19, -8, -9]], [[7.4, -17], [0, -16, -5, -8]], [[-8.6, -17], [-13.6, -10, -11.4, -1]], [[9.4, -19], [14.6, -15, 15.6, -8]]]) this.line(c, l, "#8896c8", 1.5);
      this.line(c, [[-0.6, -12.6], [4, -10, 8, -10.4], [12, -10, 15, -11.6]], teal, 1.6); magatama(this, c, 8, -8.4, 0.1, 0.8, "#8fe6e4");
      loop(-9.6, 2, 1, 0);
      const veil = ramp(fallen, 0.3, 0.7);
      if (veil > 0) { this.shape(c, [[-9, -13], [4, -20, 14, -14], [19, -4 * veil, 16 * veil, 9 * veil], [13, 0, 11, -4], [12, 6, 6 * veil, 13 * veil], [6, 2, 3, -4], [2, 6, -5, 8 * veil], [-9, 0, -9, -13]], this.cel(-8, 0, 16, 0, hairD, "#f4f7ff", 0.36), 2.8); this.line(c, [[4, -13], [8, -5, 7, 5]], "#8896c8", 1.5); this.line(c, [[9, -13], [15, -5, 15, 3]], "#8896c8", 1.5); this.line(c, [[-2, -12], [0, -5, -3, 3]], "#8896c8", 1.5); }
    });
    c.restore();
  },
});
/* the cold arc behind the sickle, and the phases of the moon that follow it */
function sweep(f, c, S, t, hand) {
  if (calm() || t < 0.185 || t > 0.5) return;
  const r = S.r, q = [hand[0] - 40, hand[1] + 6], tip = [hand[0] + Math.cos(r.wa) * 120, hand[1] + Math.sin(r.wa) * 120], R = Math.hypot(tip[0] - q[0], tip[1] - q[1]), a1 = Math.atan2(tip[1] - q[1], tip[0] - q[0]), a0 = lerp(Math.max(-2.3, a1 - 2.5), a1, ramp(t, 0.29, 0.42)), out = [], inn = [], half = [];
  for (let i = 0; i <= 22; i++) { const e = i / 22, a = lerp(a0, a1, e), w = 21 * Math.sin(e * 3), p = (d) => [q[0] + Math.cos(a) * (R - d), q[1] + Math.sin(a) * (R - d)]; out.push(p(0)); inn.push(p(w)); half.push(p(w * 0.42)); }
  f.flat(c, [...out, ...inn.reverse()], "#5a9be0"); f.flat(c, [...out, ...half.reverse()], "#f2fdff");
  for (let i = 0; i < 5; i++) { const s = Math.min(ramp(t, 0.19 + i * 0.008, 0.225 + i * 0.008), 1 - ramp(t, 0.36 + (4 - i) * 0.02, 0.42 + (4 - i) * 0.02)), a = lerp(Math.max(-2.3, a1 - 2.5), a1, 0.06 + i * 0.17); if (s > 0.05) { const x = q[0] + Math.cos(a) * (R - 40), y = q[1] + Math.sin(a) * (R - 40); f.ball(c, x, y, 9.6 * s, "#26306e", 3); moon(f, c, x, y, -0.4, 9.6 * s, 0.8 - i * 0.44, 1.6); } }
}
}
