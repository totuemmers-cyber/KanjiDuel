/* ============================================================
   Kanji Duel — more N1 enemies: Fūjin, Tamamo-no-Mae, Shuten-dōji, Hōō
   draw and weapon are called with the Fighter as `this`; its brushes are in fighter.js.
   ============================================================ */
"use strict";

{
const lerp = (a, b, e) => a + (b - a) * e;
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const soft = (pts) => pts.slice(1).map((p, i) => (i === pts.length - 2 ? p : [...p, ...mid(p, pts[i + 2])]));
const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
/* the two sides of a tube along points, w = half width at each */
const sides = (pts, ws) => {
  const A = [], B = [], n = pts.length;
  for (let j = 0; j < n; j++) {
    const a = pts[Math.max(0, j - 1)], b = pts[Math.min(n - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / d * ws[j], y = (b[0] - a[0]) / d * ws[j];
    A.push([pts[j][0] - x, pts[j][1] - y]); B.push([pts[j][0] + x, pts[j][1] + y]);
  }
  return { A, B, all: (P, Q) => { const q = Q.slice().reverse(); return [P[0], ...soft(P), q[0], ...soft(q)]; } };
};
/* the falling body is turned; these two lead back to the ground's own frame */
const world = (f, c, S, draw) => { c.save(); c.rotate(-S.r.tilt); c.translate(-f.offset(S.r), -S.r.lift); draw(); c.restore(); };
const toWorld = (f, r, p) => { const k = Math.cos(r.tilt), s = Math.sin(r.tilt); return [f.offset(r) + p[0] * k - p[1] * s, r.lift + p[0] * s + p[1] * k]; };
/* wide sleeve over a finished arm; k = how far it hangs at the wrist. Returns the open end. */
const sleeve = (f, c, S, arm, w, k, fill) => {
  const { sh, el, h } = arm, g = [Math.sin(S.r.tilt), Math.cos(S.r.tilt)], L = Math.hypot(h[0] - el[0], h[1] - el[1]) || 1, u = [(h[0] - el[0]) / L, (h[1] - el[1]) / L];
  let o = [g[0] - Math.abs(u[1]) * 0.55 * g[1], g[1] + Math.abs(u[1]) * 0.55 * g[0]]; const ol = Math.hypot(o[0], o[1]); o = [o[0] / ol, o[1] / ol];
  const e = [h[0] - u[0] * 7, h[1] - u[1] * 7], a = [e[0] - o[0] * w * 0.55, e[1] - o[1] * w * 0.55], b = [e[0] + o[0] * k - u[0] * 5, e[1] + o[1] * k - u[1] * 5];
  f.shape(c, [[sh[0] - o[0] * w - u[0] * 4, sh[1] - o[1] * w - u[1] * 4], [el[0] - o[0] * w * 1.1, el[1] - o[1] * w * 1.1, a[0], a[1]], b,
    [el[0] + o[0] * k * 0.95, el[1] + o[1] * k * 0.95, sh[0] + o[0] * w * 1.25, sh[1] + o[1] * w * 1.25], [sh[0] - w, sh[1] + 2]], fill);
  return { a, b, o, u };
};
/* coloured bands at the open end of a sleeve, from the edge inwards */
const bands = (f, c, o, cols, w) => cols.forEach((col, i) => {
  const s = i * w, t = s + w, p = (q, d) => [q[0] - o.u[0] * d, q[1] - o.u[1] * d];
  f.shape(c, [p(o.a, s), p(o.b, s), p(o.b, t), p(o.a, t)], col, 2.4);
});
/* trail of a swung weapon */
const trail = (f, c, S, len, col, edge, wide) => {
  if (f.state !== "attack" || f.t < 0.2 || f.t > 0.42 || calm()) return;
  const r = S.r, sh = S.spine(6, S.B.spine - 7), tip = [r.wx + Math.cos(r.wa) * len, r.wy + Math.sin(r.wa) * len];
  const R = Math.hypot(tip[0] - sh[0], tip[1] - sh[1]), a1 = Math.atan2(tip[1] - sh[1], tip[0] - sh[0]), s = Math.max(-2.5, a1 - 2.6), a0 = s + (a1 - s) * clamp((f.t - 0.25) / 0.17, 0, 1);
  const out = [], inn = [], half = [], n = 20;
  for (let i = 0; i <= n; i++) {
    const e = i / n, a = a0 + (a1 - a0) * e, w = wide * Math.sin(e * 2.2), k = Math.cos(a), q = Math.sin(a);
    out.push([sh[0] + k * R, sh[1] + q * R]); inn.push([sh[0] + k * (R - w), sh[1] + q * (R - w)]); half.push([sh[0] + k * (R - w * 0.45), sh[1] + q * (R - w * 0.45)]);
  }
  f.flat(c, [...out, ...inn.reverse()], col); f.flat(c, [...out, ...half.reverse()], edge);
};
/* a gust as the old prints draw it: a tongue that ends in a curl; side -1 curls the other way */
const gust = (f, c, x, y, a, len, amp, side, fill, back, ink = 3.6) => f.at(c, x, y, a, () => {
  c.scale(1, side);
  const w = clamp(len * 0.14, 5, 13);
  f.shape(c, [[0, -2.4], [len * 0.5, -amp - w * 0.6, len, -amp], [len + w * 1.5, -amp + w * 0.1, len + w * 1.4, -amp + w * 1.3], [len + w * 1.1, -amp + w * 2.5, len - w * 0.2, -amp + w * 2.1], [len - w * 0.9, -amp + w * 1.5, len - w * 0.1, -amp + w * 1.2],
    [len + w * 0.5, -amp + w * 1.3, len + w * 0.5, -amp + w * 0.9], [len * 0.55, -amp + w * 0.5, 0, 2.4]], fill, ink);
  f.flat(c, [[len * 0.1, 0.6], [len * 0.55, -amp + w * 0.1, len + w * 0.6, -amp + w * 0.8], [len * 0.55, -amp + w * 0.5, 0, 2]], back);
});

/* ===== Fūjin: the bag of storms arched over his shoulders, running on a whirl of wind ===== */
defineFoe({
  id: "fujin", level: "n1", temper: "quick", name: "風神", sub: "FŪJIN · THE WIND GOD", call: "HIM", size: 1.12,
  intro: "The wind god has carried every storm in the world up to this summit in a single bag. He loosens the knot by a finger, and your certainties blow away.",
  colors: { foe: "#a3d944", deep: "#44701a", glow: "#efffc4", slab: "#46661c", under: "#0f1a12", name: "#fff6e4" },
  palette: { robe: "#7dbb4c", trim: "#f0b23c", skin: "#8cc453", helm: "#1f5560", crest: "#ffd45a", cloth: "#d9f3f0" },
  crest: [
    { fill: "#f7f3ea", stroke: "#1a1220", "stroke-width": "2.5", d: "M-6 52Q-14-18 50-20 114-18 106 52L98 62 92 50Q94 6 50 3 6 6 8 50L2 62Z" },
    { fill: "#a9bbd6", d: "M6 46Q5 0 50-3 95 0 94 46L92 50Q94 6 50 3 6 6 8 50Z" },
    { fill: "#b8431f", stroke: "#1a1220", "stroke-width": "2", d: "M24 72 6 82 13 66-2 64 12 52 4 40 17 38 14 22 28 26 32 8 43 18 50 4 57 18 68 8 72 26 86 22 83 38 96 40 88 52 102 64 87 66 94 82 76 72Z" },
    { fill: "#93cc57", d: "M24 42Q30 24 50 24 70 24 76 42L75 66Q66 90 50 91 34 90 25 66Z" },
    { fill: "#47802f", d: "M50 24Q70 24 76 42L75 66Q66 90 50 91Z", opacity: ".6" },
    { fill: "#7c2a14", d: "M22 36Q36 30 48 46L46 52Q36 42 24 45ZM78 36Q64 30 52 46L54 52Q64 42 76 45Z" },
    { fill: "#fffbe6", d: "M28 51Q37 44 46 53 40 63 30 59ZM72 51Q63 44 54 53 60 63 70 59Z" },
    { fill: "#17101f", d: "M36 50H42V57H36ZM58 50H64V57H58ZM42 63Q50 58 58 63L55 67H45Z" },
    { fill: "#3a1016", d: "M30 70Q50 66 70 70 66 86 50 86 34 86 30 70Z" },
    { fill: "#fffaf0", d: "M34 71Q50 68 66 71L64 75Q50 73 36 75ZM35 84 39 73 44 84ZM65 84 61 73 56 84Z" },
  ],
  build: { leg: [29, 31], arm: [29, 30], spine: 48, neck: 9, chains: [[1.12, -8, 8, 9, 1.05], [0.08, -12, 8, 10, 0.9]], gap: 162, size: 1, hop: 24 },
  poses: {
    idle:   pose(-6, -70, 0.24, -0.08, 48, -112, 0.1, 30, -34, -42, -24, -52, -118),
    coil:   pose(-20, -60, -0.2, 0.12, 24, -136, -0.5, 20, -28, -48, -14, -58, -96),
    dash:   pose(12, -76, 0.5, -0.25, 34, -124, 0, 40, -48, -52, -34, -44, -140),
    strike: pose(12, -60, 0.5, -0.28, 74, -86, 0.1, 48, -22, -58, -20, -34, -126),
    follow: pose(10, -58, 0.42, -0.24, 72, -82, 0.14, 48, -20, -58, -18, -38, -120),
    hit:    pose(-18, -68, -0.42, -0.3, 34, -128, -0.7, 34, -40, -38, -18, -58, -92),
    win:    pose(-4, -76, -0.04, -0.12, 44, -134, -0.5, 26, -42, -36, -24, -54, -132),
    fall:   pose(0, -56, 0, -0.15, 24, -70, 0, 18, -4, -4, 0, 28, -116),
  },
  draw(c, S) {
    const { r, P, B, spine } = S, dim = hexTint(P.skin, -0.36), gold = P.trim, white = "#fbf8f0", shade = "#a9b8d6", rust = "#b34722", now = calm() ? 0 : this.clock, atk = this.state === "attack" ? this.t : 0;
    const e = this.state === "defeat" ? clamp((this.t - 0.08) / 0.6, 0, 1) : 0, fallen = e * e, gone = 1 - clamp(e * 2.2, 0, 1);
    this.ribbon(c, S, 1, 10, 15, "#d8442c", "#8a1f22");
    const nearSh = spine(13, B.spine - 7), farSh = spine(-13, B.spine - 7);
    const reach = (s, x, y) => { const d = Math.hypot(x - s[0], y - s[1]), k = Math.min(1, (B.arm[0] + B.arm[1] - 0.5) / d); return [s[0] + (x - s[0]) * k, s[1] + (y - s[1]) * k]; };
    const F = reach(nearSh, r.wx, r.wy), K = reach(farSh, r.ox, r.oy);
    // the bag of winds, swelling before the blast and slack after it
    const swell = atk ? (atk < 0.19 ? 1 + 0.26 * clamp(atk / 0.1, 0, 1) : lerp(0.78, 1, clamp((atk - 0.36) / 0.3, 0, 1))) : 1 + Math.sin(now * 2.6) * 0.03, tall = 56 * swell;
    const pts = [], ws = [], top = [lerp(F[0], K[0], 0.5), Math.min(F[1], K[1])];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12, u = 1 - t, a = u * u * u, b = 3 * u * u * t, d = 3 * u * t * t, g = t * t * t;
      let p = [a * F[0] + b * (F[0] + 4 - r.torso * 14) + d * (K[0] - 8) + g * K[0], a * F[1] + b * (lerp(F[1], top[1], 0.6) - tall) + d * (lerp(K[1], top[1], 0.6) - tall) + g * K[1]];
      p = toWorld(this, r, p);
      if (fallen) p = [lerp(p[0], 16 + 92 * u, fallen), lerp(p[1], -9 - 5 * Math.sin(t * 7), fallen)];
      pts.push(p); ws.push((4.5 + 18.5 * Math.pow(Math.sin(Math.PI * t), 0.62) * swell) * (1 - fallen * 0.62));
    }
    const T = sides(pts, ws);
    world(this, c, S, () => {
      this.shape(c, T.all(T.A, T.B), white, 4.4);
      const M = pts.map((p, j) => [lerp(p[0], T.A[j][0], 0.25), lerp(p[1], T.A[j][1], 0.25)]);
      this.flat(c, T.all(T.A, M), shade);
      const O = (j, k) => [lerp(pts[j][0], T.B[j][0], k), lerp(pts[j][1], T.B[j][1], k)];
      for (const s of [1, -1]) for (const k of [0.45, -0.35]) { const j = (n) => (s > 0 ? n : 12 - n); this.line(c, [O(j(0), k), [...O(j(2), k * 1.3), ...O(j(3), k * 1.1)]], "#6d7ba6", 1.8); }
      if (!fallen) for (const j of [4, 6, 8]) { const p = O(j, 0.42), q = O(j + 1, 0.5), a = Math.atan2(p[1] - q[1], p[0] - q[0]); this.at(c, p[0], p[1], a, () => { this.line(c, [[-8, 1], [2, -6, 5, 0], [3, 5, -1, 1.5]], "#3a9fb0", 2.6); }); }
    });
    // blown hair
    this.ribbon(c, S, 0, 26, 5, rust, "#6e2414");
    // the whirl he runs on
    const whirl = (front) => { if (gone > 0) world(this, c, S, () => this.at(c, this.offset(r) + (r.fx + r.bx) / 2 + 2, r.lift * 0.6, 0, () => {
      c.scale(gone, gone);
      const w = (i) => Math.sin(now * 4 + i * 1.7) * 2.5, pale = "#e6fbf6", sea = "#6fc7c4";
      if (!front) {
        gust(this, c, 8, -10, Math.PI + 0.08, 50 + w(0), 9, -1, pale, sea);
        gust(this, c, -10, -14, -0.1, 42 + w(1), 8, 1, pale, sea);
      } else {
        this.shape(c, [[-40 + w(2), -7], [-26, -19, -8, -14], [10, -22, 26, -12], [40, -12, 41 + w(3), -5], [26, 3, 0, 2], [-30, 3, -40 + w(2), -7]], this.cel(0, -18, 0, 2, pale, sea, 0.6), 3.8);
        this.line(c, [[-28, -6], [-16, -13, -8, -7], [-8, -2, -14, -4]], "#2d7f8c", 2.2); this.line(c, [[2, -5], [12, -15, 22, -8], [22, -2, 15, -4]], "#2d7f8c", 2.2);
      }
    })); };
    whirl(false);
    // far arm
    const far = this.arm(c, S, -13, [r.ox, r.oy], 11.5, 8, dim, dim, r.ox < 0 ? -1 : 1);
    const ring = (arm, col, w) => this.limb(c, [lerp(arm.h[0], arm.el[0], 0.34), lerp(arm.h[1], arm.el[1], 0.34)], [lerp(arm.h[0], arm.el[0], 0.5), lerp(arm.h[1], arm.el[1], 0.5)], w, w + 0.5, col, 1);
    const mouth = (h, a, k) => this.at(c, h[0], h[1], a, () => {
      this.shape(c, [[2, -5 * k], [13, -11 * k], [18, -8 * k], [15, -3 * k], [20, 0], [15, 4 * k], [18, 9 * k], [12, 11 * k], [2, 5 * k]], this.cel(0, -9, 0, 10, white, shade, 0.55), 3.4);
      this.shape(c, [[4, -6 * k], [8.5, -7.5 * k], [8.5, 7.5 * k], [4, 6 * k]], "#d8442c", 2.6);
    });
    if (this.holds()) mouth(far.h, Math.PI / 2 + 0.5, 0.85);
    this.ball(c, far.h[0], far.h[1], 7.8, dim);
    ring(far, hexTint(gold, -0.3), 8.2);
    const leg = (fx, fy, skin, col, side) => {
      const hip = [r.hx + side * 7, r.hy], kn = joint(hip[0], hip[1], fx, fy - 8, B.leg[0], B.leg[1], -1), s = [kn[0] + (fx - kn[0]) * 0.22, kn[1] + (fy - 8 - kn[1]) * 0.22];
      this.limb(c, kn, [fx, fy - 8], 9.5, 6.4, skin, 1.35);
      this.at(c, fx, fy, side < 0 && r.by < -8 ? 0.32 : -0.06, () => {
        this.shape(c, [[-8, -9], [-9.5, 0], [15, 0], [15, -7, 5, -11]], skin);
        for (const x of [6, 10.5, 15]) this.flat(c, [[x - 2, -4], [x + 2.6, 0.4], [x - 2.6, 0.4]], "#fff3d6");
        this.shape(c, [[-8, -17], [8, -17], [8, -11.5], [-8, -11.5]], P.crest, 3);
      });
      this.limb(c, hip, s, 14.5, 12.5, col, 1.4);
      this.line(c, [[hip[0] + 3, hip[1] + 5], [kn[0] + 4, kn[1] - 3, s[0] + 3, s[1]]], tint(col, -0.5), 1.8);
      this.at(c, s[0], s[1], Math.atan2(fy - 8 - kn[1], fx - kn[0]) - Math.PI / 2, () => this.shape(c, [[-13, -3], [13, -3], [12, 4], [-12, 4]], side > 0 ? P.crest : tint(gold, -0.35), 3.2));
    };
    leg(r.bx, r.by, dim, hexTint(P.helm, -0.3), -1); leg(r.fx, r.fy, P.skin, "#2f7f8a", 1);
    whirl(true);
    this.at(c, r.hx, r.hy, r.torso, () => {
      const spot = (x, y, k) => { dot(this, c, x, y, 3.2 * k, "#4a2412"); dot(this, c, x + 0.4, y - 0.2, 1.4 * k, "#d98f2c"); };
      // leopard skin
      this.shape(c, [[-18, -8], [19, -8], [25, 12], [17, 10], [12, 24], [4, 15], [-3, 28], [-9, 14], [-17, 19], [-23, 8]], this.cel(-20, 0, 22, 0, tint(gold, -0.36), "#ffc94a", 0.4));
      for (const [x, y, k] of [[-14, 3, 1], [-7, 9, 0.9], [-13, 12, 0.7], [0, 3, 1], [-2, 17, 0.9], [7, 10, 1], [12, 2, 0.9], [18, 6, 0.8], [12, 17, 0.7]]) spot(x, y, k);
      // trunk
      this.shape(c, [[-14, -4], [-26, -26, -25, -45], [-10, -58, 13, -52], [32, -43, 25, -22], [19, -10, 16, -4], [0, 1, -14, -4]], this.cel(-24, -18, 28, -30, dim, P.skin, 0.42));
      this.flat(c, [[25, -43], [28, -34, 21, -20], [16, -9, 14, -5], [10, -5], [19, -25, 17, -48]], tint(P.skin, 0.4));
      const cut = tint(P.skin, -0.62);
      this.line(c, [[-6, -31], [6, -22, 23, -30]], cut, 2.6); this.line(c, [[9, -44], [10, -9]], cut, 2);
      this.line(c, [[1, -19], [9, -16, 18, -19]], cut, 2);
      // the skin's upper half, thrown over the far shoulder
      this.shape(c, [[-25, -46], [-15, -55], [-6, -53], [12, -14], [6, -6], [-6, -8], [-16, -24]], this.cel(-24, 0, 12, 0, tint(gold, -0.36), "#ffc94a", 0.5), 3.6);
      for (const [x, y, k] of [[-17, -44, 1], [-9, -46, 0.8], [-11, -34, 1], [-3, -35, 0.8], [-6, -22, 1], [3, -22, 0.9], [2, -12, 0.8]]) spot(x, y, k);
      this.shape(c, [[-17, -10], [17, -10], [18, -1], [-17, -1]], "#d8442c", 3.4);
      this.ball(c, 9, -5.5, 6, this.cel(0, -11, 0, 0, "#ffe27a", "#d8932a", 0.55), 3);
    });
    if (this.holds()) mouth(F, r.wa, atk > 0.19 && atk < 0.45 ? 1.35 : 1);
    const near = this.arm(c, S, 13, F, 13.5, 8.8, P.skin, P.skin);
    this.ball(c, near.h[0], near.h[1], 8.4, P.skin);
    this.line(c, [[near.h[0] - 3, near.h[1] + 3], [near.h[0] + 4, near.h[1] + 3]], tint(P.skin, -0.62), 1.8);
    ring(near, P.crest, 9);
    this.at(c, S.head[0] + 9, S.head[1] - 1, r.torso * 0.3 + r.head, () => {
      const blow = atk > 0.17 && atk < 0.46, hot = "#d8622e";
      this.shape(c, [[14, -9], [24, -15], [15, -20], [17, -32], [6, -25], [1, -39], [-7, -27], [-19, -37], [-19, -24], [-35, -26], [-27, -14], [-43, -8], [-28, -3], [-38, 9], [-23, 7], [-26, 20], [-10, 14]], this.cel(-36, -4, 18, -20, "#7c2a16", rust, 0.45));
      for (const l of [[[-12, -10], [-20, -15, -29, -20]], [[-6, -15], [-10, -22, -15, -30]], [[2, -15], [1, -24, 1, -31]], [[-14, -3], [-24, -5, -34, -7]], [[-13, 4], [-22, 4, -30, 6]], [[9, -14], [12, -20, 14, -27]]]) this.line(c, l, hot, 2.4);
      this.shape(c, [[-12, -8], [1, -19, 15, -10], [19, -4], [19, 8], [12, 19, 2, 18], [-11, 14, -12, -8]], this.cel(-12, 0, 18, -4, dim, P.skin, 0.38));
      this.shape(c, [[-10, -5], [-25, -10], [-13, 7]], dim, 3.2);
      this.ball(c, -14, 9, 3.4, P.crest, 2.6);
      // tufted brows, round staring eyes, broad nose
      if (this.state === "defeat" && this.t > 0.4) { this.line(c, [[-4, -1], [0, 2.4, 5, 0]], INK, 2.4); this.line(c, [[11, 0], [15, 2.4, 18, -1]], INK, 2.4); } else {
        this.flat(c, [[-5, -1.5], [1, -8, 6.6, -1], [3, 5, -2, 4]], "#fffbe6"); this.flat(c, [[18.6, -1.6], [14, -7.6, 10, -1], [13, 5, 17, 3.6]], "#fffbe6");
        dot(this, c, 2.4, -0.8, 2.3, INK); dot(this, c, 13.4, -0.8, 2.1, INK);
      }
      this.flat(c, [[-10, -11], [-2, -12, 7, -4.4], [6.4, -1], [0, -7, -8, -5.6]], "#7c2a16"); this.flat(c, [[22, -12], [16, -12, 9.6, -4.4], [10.2, -1], [15, -7, 20.6, -6]], "#7c2a16");
      this.line(c, [[5.4, 4.4], [8.6, 1, 12.4, 4.4]], tint(P.skin, -0.62), 2.2);
      if (blow) {                       // cheeks full of air
        this.shape(c, [[-9, 8], [-9, 0, -1, 3], [5, 8, 4, 13], [-2, 19, -9, 8]], P.skin, 2.4);
        this.ball(c, 13, 10.6, 5, "#c9684c", 2.8); dot(this, c, 14, 10.6, 2.6, "#3a1016");
      } else {
        this.flat(c, [[-7, 7], [6, 5.6, 18, 6.6], [16, 16, 6, 16], [-4, 15, -7, 7]], "#3a1016");
        this.flat(c, [[-5, 7.6], [6, 6.6, 16.4, 7.2], [15.6, 9.4], [6, 9.4, -4, 10]], "#fffaf0");
        this.flat(c, [[-3, 14.4], [-0.6, 5.4], [2.4, 15.4]], "#fffaf0"); this.flat(c, [[10.6, 15.2], [13.6, 5.4], [15.4, 13]], "#fffaf0");
      }
    });
    // the storm breaks out
    if (atk > 0.185 && atk < 0.48) {
      const g = clamp((atk - 0.185) / 0.05, 0.25, 1) * (1 - clamp((atk - 0.4) / 0.08, 0, 1)), x = F[0] + Math.cos(r.wa) * 18, y = F[1] + Math.sin(r.wa) * 18;
      this.at(c, x, y, r.wa, () => {       // a whirlwind lying on its side
        c.scale(g, g);
        const spin = calm() ? 0 : (this.clock * 5) % 1;
        if (this.mode === "ink") {
          c.globalAlpha = this.alpha * 0.8; this.flat(c, [[-2, -5], [40, -12, 88, -42], [104, -20, 100, 0], [104, 22, 86, 42], [40, 14, -2, 5]], "#c9f3ee"); c.globalAlpha = this.alpha;
        }
        for (let i = 3; i >= 0; i--) {
          const d = 10 + (i + spin) * 23, h = 5 + d * 0.4, w = 3 + d * 0.07;
          this.shape(c, [[d - h * 0.25, -h], [d + h * 0.62, -h * 0.9, d + h * 0.5, 0], [d + h * 0.4, h, d - h * 0.3, h], [d + h * 0.5 - w * 2, h * 0.7, d + h * 0.5 - w * 2.2, 0], [d + h * 0.5 - w * 1.6, -h * 0.6, d - h * 0.25, -h]], i % 2 ? "#8fdcd8" : "#fbfffe", 3.4);
        }
      });
      for (const [a, len, amp, s] of [[-0.74, 62, 12, -1], [0.74, 58, 12, 1], [-1.15, 30, 7, -1], [1.15, 28, 7, 1]]) gust(this, c, x + 6, y, r.wa + a, len * g, amp * g, s, "#fbfffe", "#5cc0c6", 4);
    }
  },
});

/* ===== Tamamo-no-Mae: twelve robes, nine tails, an iron fan ===== */
const foxfire = (f, c, x, y, k, i) => {
  const w = calm() ? 0 : Math.sin(f.clock * 8 + i * 2) * 2.2, v = calm() ? 0 : Math.sin(f.clock * 6 + i) * 2;
  if (k > 0.02) f.at(c, x, y, 0, () => {
    c.scale(k, k);
    if (f.mode === "ink") { c.globalAlpha = f.alpha * 0.22; dot(f, c, 0, -8, 23, "#58c4ff"); c.globalAlpha = f.alpha; }
    f.shape(c, [[0, 6], [-12, 5, -10, -7], [-9, -13, -6, -18 + v], [-4, -13, -2, -13], [-2, -24, 4 + w, -32 - v], [4, -22, 8, -15], [13, -6, 10, 1], [7, 6, 0, 6]], "#2a86ea", 3.4);
    f.flat(c, [[0, 4], [-8, 2, -5, -7], [0, -12, 2 + w * 0.6, -21], [3, -12, 6, -7], [8, 3, 0, 4]], "#8fe4ff");
    f.flat(c, [[0, 3], [-4, 1, -1, -4], [1, -7, 1, -11], [6, 0, 0, 3]], "#f6feff");
  });
};
defineFoe({
  id: "tamamo", level: "n1", temper: "steady", name: "玉藻", sub: "TAMAMO · THE NINE-TAILED FOX", call: "HER", size: 1.12,
  intro: "An emperor fell ill for love of her, and his whole court never noticed a single tail. At sunrise she shows you all nine, which is not a compliment.",
  colors: { foe: "#f583c4", deep: "#8c2468", glow: "#ffe3f2", slab: "#6e1f5c", under: "#1b0d26", name: "#ffe6a6" },
  palette: { robe: "#8238a6", trim: "#f2bc48", skin: "#fbe9dc", helm: "#1f1730", crest: "#ffd66b", cloth: "#f583c4" },
  crest: [
    { fill: "#fff3d2", stroke: "#1f1730", "stroke-width": "2.5", d: "M50 60Q-18 66-14 22 0 30 8 30-10 6 6-10 18 6 26 12 18-12 36-22 42-8 50 4 58-8 64-22 82-12 74 12 82 6 94-10 110 6 92 30 100 30 114 22 118 66 50 60Z" },
    { fill: "#f0b23c", d: "M-14 22Q-12 40-4 46L4 38 8 30Q0 30-14 22ZM6-10Q-2 0 2 14L12 10 20 10Q14 4 6-10ZM36-22Q26-14 27 0L36-2 44-4ZM64-22Q74-14 73 0L64-2 56-4ZM94-10Q102 0 98 14L88 10 80 10Q86 4 94-10ZM114 22Q112 40 104 46L96 38 92 30Q100 30 114 22Z" },
    { fill: "#1f1730", d: "M50 10Q82 10 82 44L90 100H10L18 44Q18 10 50 10Z" },
    { fill: "#fdeee2", d: "M50 24Q72 26 73 46 72 66 50 86 28 66 27 46 28 26 50 24Z" },
    { fill: "#dcb7c4", d: "M50 24Q72 26 73 46 72 66 50 86Z", opacity: ".6" },
    { fill: "#1f1730", d: "M50 20Q26 24 26 60 16 50 22 30 34 12 50 16 66 12 78 30 84 50 74 60 74 24 50 20Z" },
    { fill: "#e0315c", d: "M28 43Q40 43 48 55L36 58Q30 53 28 43ZM72 43Q60 43 52 55L64 58Q70 53 72 43Z" },
    { fill: "#1f1730", d: "M31 46Q40 46 46 54L37 56Q33 52 31 46ZM69 46Q60 46 54 54L63 56Q67 52 69 46Z" },
    { fill: "#ffd34a", d: "M37 49 42 52 39 54ZM63 49 58 52 61 54Z" },
    { fill: "#d11f4e", d: "M42 70Q50 74 58 70 54 79 50 79 46 79 42 70Z" },
    { fill: "#f6c04a", stroke: "#1f1730", "stroke-width": "2", d: "M24 22 28 4 38 14 50-6 62 14 72 4 76 22Q50 12 24 22Z" },
    { fill: "#e0315c", d: "M50 5A5 5 0 1 0 50 15 5 5 0 1 0 50 5Z" },
  ],
  build: { leg: [36, 36], arm: [26, 27], spine: 47, neck: 13, chains: [[1.16, -10, 11, 10, 0.07]], gap: 112, size: 1, hop: 14, drop: [40, -14, -0.35] },
  poses: {
    idle:   pose(-2, -66, 0.0, 0.03, 40, -92, -0.95, 26, 0, -30, 0, 26, -70),
    coil:   pose(-16, -58, -0.16, 0.12, -44, -112, -2.75, 28, 0, -42, 0, 44, -96),
    dash:   pose(12, -62, 0.42, -0.2, -14, -130, -2.7, 42, -8, -50, -8, 42, -88),
    strike: pose(14, -54, 0.46, -0.22, 64, -84, 0.06, 50, 0, -54, 0, -30, -96),
    follow: pose(14, -52, 0.52, -0.24, 54, -62, 0.55, 50, 0, -54, 0, -34, -90),
    hit:    pose(-14, -62, -0.36, -0.22, 26, -106, -1.6, 30, -4, -36, 0, -34, -100),
    win:    pose(-2, -68, -0.04, -0.03, 32, -112, -0.8, 24, 0, -28, 0, -36, -88),
    fall:   pose(0, -62, 0.02, -0.1, 22, -82, 0, 14, -4, -4, 0, 28, -112),
  },
  draw(c, S) {
    const { r, P, spine } = S, robe = P.robe, dark = hexTint(robe, -0.44), gold = P.trim, white = "#fff7ea", pale = "#c9afd2", pink = P.cloth, now = calm() ? 0 : this.clock;
    const down = clamp(-r.tilt / 1.4, 0, 1), atk = this.state === "attack" ? this.t : 0, held = this.holds();
    // nine tails, a halo behind her; they belong to the world and settle on the ground when she falls
    const root = spine(-8, 4), lean = clamp(r.torso, -0.4, 0.8), flare = atk ? clamp(Math.min((atk - 0.14) / 0.07, (0.62 - atk) / 0.16), 0, 1) : this.state === "win" ? 0.35 : 0;
    for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) {
      const wave = Math.sin(now * 1.7 + i * 1.1) * 0.05, a = lerp(4.02 + (i - 4) * (0.27 + flare * 0.03) + lean * 0.12 + wave, 3.02 + i * 0.075, down) - r.tilt;
      const L = lerp([84, 92, 98, 102, 104, 106, 106, 104, 100][i], 92, down) * (1 + flare * 0.06), curl = lerp((i - 3.6) * 0.075, 0.16, down) + wave, odd = i % 2;
      this.at(c, root[0], root[1], a, () => {
        const pts = [], ws = [3, 6, 9.5, 12.5, 13.5, 10.5, 0.6];
        for (let j = 0; j < 7; j++) { const t = j / 6; pts.push([L * t, L * curl * (1.9 * t * t - 0.9 * t)]); }
        const { A, B, all } = sides(pts, ws), body = all(A, B), m = pts.map((p, j) => mid(p, B[j]));
        this.shape(c, body, odd ? "#f3e2d4" : white);
        this.flat(c, all(m, B), odd ? "#c39fc0" : "#d9bfd4");
        this.flat(c, [A[4], ...soft([A[4], A[5], pts[6]]), ...soft([pts[6], B[5], B[4]]), [lerp(B[4][0], B[5][0], 0.8), lerp(B[4][1], pts[4][1], 0.45)], [pts[4][0] - 6, pts[4][1] + 2], [pts[4][0] + 9, lerp(A[4][1], pts[4][1], 0.5)]], odd ? "#e2962c" : "#f7bd45");
        this.line(c, [...body, A[0]], INK, 3.4);
      });
    }
    // foxfires; they rush into the fan at the blow
    const rush = atk ? clamp(Math.min((atk - 0.1) / 0.1, (0.6 - atk) / 0.16), 0, 1) : 0, tip = [r.wx + Math.cos(r.wa) * 46, r.wy + Math.sin(r.wa) * 46];
    const fires = () => [[58, -142, 0.82, 0, -30], [-68, -30, 0.7, 16, 4], [70, -44, 0.6, 2, 30]].forEach(([x, y, k, dx, dy], i) => {
      if (this.state === "defeat") k *= clamp(1 - this.t / 0.5, 0, 1);
      foxfire(this, c, lerp(x + Math.sin(now * 0.8 + i * 2) * 4, tip[0] + dx, rush), lerp(y + Math.sin(now * 1.5 + i * 2.2) * 5, tip[1] + dy, rush), k * (1 + rush * 0.45), i);
    });
    trail(this, c, S, 46, "#2a86ea", "#bdf0ff", 28);
    const layers = ["#fff7ea", pink, gold];
    const far = this.arm(c, S, -8, [r.ox, r.oy], 8, 4.6, dark, P.skin, r.ox < 0 ? -1 : 1);
    this.handOn(c, far.h, hexTint(P.skin, -0.14), 4.8);
    bands(this, c, sleeve(this, c, S, far, 9, 36, dark), [pale, hexTint(pink, -0.25), hexTint(gold, -0.25)], 4);
    this.ribbon(c, S, 0, 25, 30, P.helm, "#110b1d");
    // the robes: white below, over it violet with the edges of all the others
    this.at(c, r.hx, r.hy, 0, () => {
      const f = r.fx - r.hx + 17, b = r.bx - r.hx - 30, y = -r.hy + 1, T = Math.sin(r.torso) * 6;
      this.shape(c, [[-13 + T, -8], [b * 0.4, y * 0.4, b + 26, y - 2], [(b + f) / 2, y + 3, f, y - 2], [f + 5, y - 5, f - 3, y - 14], [f * 0.75, y * 0.4, 15 + T, -8]], this.cel(-20, 0, 40, 0, pale, white, 0.42));
      this.line(c, [[b + 30, y - 7], [(b + f) / 2, y - 3, f - 1, y - 7]], "#d6365e", 4.4);
      for (const [x, m] of [[f * 0.58, 0.44], [f * 0.72, 0.68]]) { for (let k = 0; k < 5; k++) dot(this, c, x + Math.cos(k * 1.257) * 3.2, y * m + Math.sin(k * 1.257) * 3.2, 2.2, gold); dot(this, c, x, y * m, 1.6, "#d6365e"); }
      [gold, "#fff7ea", pink, "#c06ad0", null].forEach((col, i) => this.shape(c, [[-15 + T, -8], [b * 0.62, y * 0.35, b + i * 3, y - i * 4.4], [(b + f) / 2 - 8, y + 5 - i * 4.4, f - 17 - i * 5.5, y - 1 - i * 4.4], [(f - i * 5.5) * 0.36, y * 0.5, 9 + T - i * 1.6, -8]],
        col || this.cel(-46, 0, 14, 0, dark, robe, 0.5), i === 4 ? 3.4 : 2.8));
      for (const [x, m] of [[b * 0.5, 0.52], [b * 0.12, 0.36], [b * 0.66, 0.74], [b * 0.1, 0.7]]) {
        for (let k = 0; k < 6; k++) dot(this, c, x + Math.cos(k * 1.047) * 4, y * m + Math.sin(k * 1.047) * 4, 2.1, gold);
        dot(this, c, x, y * m, 1.9, "#fff7ea");
      }
    });
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-15, -4], [-20, -26, -17, -43], [0, -52, 14, -43], [21, -26, 15, -4]], this.cel(-18, 0, 19, 0, dark, robe, 0.44));
      // the collars of twelve robes
      ["#fff7ea", pink, gold, "#fff7ea"].forEach((col, i) => this.shape(c, [[-11 + i * 3, -47], [12 - i * 1.4, -45], [17 - i * 2.4, -30 - i * 2], [8 - i * 0.6, -13 - i * 5], [-2 + i * 1.6, -26 - i * 3]], col, 2.2));
      this.flat(c, [[0, -47], [8, -46], [7, -36]], P.skin);
      this.shape(c, [[-16.5, -13], [16.5, -13], [17, -2], [-16.5, -2]], this.cel(-16, 0, 17, 0, tint(gold, -0.35), "#ffcf5e", 0.4), 3.4);
      this.line(c, [[-15, -7.5], [16, -7.5]], "#d6365e", 2.6);
      this.shape(c, [[6, -10], [13, -10], [15, 14], [10, 10], [5, 15]], "#d6365e", 2.8);
      this.ball(c, 9.6, -7.6, 5, white, 2.8); dot(this, c, 9.6, -7.6, 2.4, "#2a86ea");
    });
    this.at(c, S.head[0] + 3, S.head[1], r.torso * 0.35 + r.head, () => {
      const hair = P.helm, gleam = "#5a4690";
      this.shape(c, [[-6, 20], [-21, 16, -20, -5], [-17, -24, 3, -23], [18, -21, 16, -4], [14, 8, 6, 18]], this.cel(-20, 0, 14, 0, "#120c1f", hair, 0.4));
      this.shape(c, [[-7, -9], [3, -16, 13, -10], [16.5, -3], [15, 5], [12, 13, 7, 15.6], [-1, 14, -6, 6]], this.cel(-7, 0, 16, 0, "#d9b3bd", P.skin, 0.32), 3.2);
      // painted brows, long eyes, small mouth
      this.flat(c, [[-2, -10.6], [1, -13, 4, -11], [1, -8.6, -2, -10.6]], "#4a2f55"); this.flat(c, [[10.6, -11], [13, -12.6, 15, -10.6], [13, -9, 10.6, -11]], "#4a2f55");
      if (this.state === "defeat" && this.t > 0.4) { this.line(c, [[-3, -1], [2, 2, 6, 0]], INK, 2.2); this.line(c, [[10.6, 0], [13, 1.8, 15.6, -1]], INK, 2.2); } else {
        this.flat(c, [[-5.6, -6.4], [2, -6, 7, 1], [1, 3.4, -2.6, -0.6]], "#e0315c"); this.flat(c, [[18, -6], [13, -5.6, 10, 1], [14, 3, 16, -0.6]], "#e0315c");
        this.flat(c, [[-3, -4.4], [2.4, -4, 6, 0.8], [1, 2, -3, -4.4]], INK); this.flat(c, [[16.6, -4.4], [13, -3.6, 10.8, 0.8], [14, 1.8, 16.6, -4.4]], INK);
        this.flat(c, [[0, -2.8], [3.8, -1, 4.2, 0.8], [0.8, 0.8, 0, -2.8]], "#ffd34a"); this.flat(c, [[14.8, -2.8], [12.6, -1.4, 12.2, 0.8], [14.6, 0.6, 14.8, -2.8]], "#ffd34a");
      }
      this.line(c, [[9, 2], [10.6, 5.4], [8.4, 5.8]], "#b98a8c", 1.5);
      this.flat(c, [[4, 8.6], [8.6, 10.4, 13.4, 8], [10.4, 13, 8, 12.6], [5.4, 12, 4, 8.6]], "#d11f4e");
      // parted fringe and the long lock before the ear
      this.shape(c, [[8, -15], [16, -14, 17.6, 0], [19, -14, 12, -20], [-4, -25, -12, -10], [-13, 6, -10, 14], [-12, 26, -9, 37], [-3, 30, -3, 18], [-6, 4, -3, -6], [2, -12, 8, -15]], this.cel(-12, 0, 12, 0, "#120c1f", hair, 0.36), 3);
      this.line(c, [[-13, -12], [-6, -20, 4, -19]], gleam, 2.6); this.line(c, [[-7, 2], [-9, 16, -7, 28]], gleam, 1.8);
      // golden crown with hanging chains
      this.shape(c, [[-14, -15], [-19, -31], [-9, -24], [-6, -39], [2, -28], [9, -44], [13, -27], [21, -34], [19, -16], [4, -24, -14, -15]], this.cel(0, -42, 0, -15, "#ffe79a", gold, 0.55), 3.4);
      this.ball(c, 9, -25, 5.4, "#e0315c", 2.8); dot(this, c, 10.4, -26.6, 1.7, "#ffd9e2");
      dot(this, c, -7, -24, 2.2, "#2a86ea");
      const sw = Math.sin(now * 2.2) * 1.4;
      for (const [x, y, n] of [[-15, -14, 4], [-10.6, -17, 3]]) { this.line(c, [[x, y], [x - 1 + sw * 0.5, y + n * 5, x - 1 + sw, y + n * 6]], gold, 1.8); for (let k = 1; k <= n; k++) dot(this, c, x - 1 + sw * k / n, y + k * 6, 2.3, k % 2 ? "#ffe08a" : "#ff8fc0"); }
    });
    if (held) this.weapon(c, r.wx, r.wy, r.wa);
    const near = this.arm(c, S, 7, [r.wx, r.wy], 9, 4.8, robe, P.skin, r.wx < spine(7, 40)[0] ? -1 : 1);
    this.handOn(c, near.h, P.skin, 5.2);
    const hx = Math.round(near.h[0] / 4) * 4;       // whole steps: fills are kept
    bands(this, c, sleeve(this, c, S, near, 10, 44, this.cel(hx - 40, 0, hx + 4, 0, dark, robe, 0.36)), layers, 4.2);
    fires();
  },
  weapon(c, x, y, a) {
    const t = this.state === "attack" ? this.t : 1, open = t < 0.06 ? 1 - t / 0.06 * 0.9 : t < 0.16 ? 0.1 : t < 0.21 ? 0.1 + (t - 0.16) * 18 : 1, H = 0.1 + 0.92 * open, n = 8;
    this.at(c, x, y, a, () => {
      const P = (rad, k) => [Math.cos(k) * rad, Math.sin(k) * rad], at = (i) => -H + 2 * H * i / n;
      for (let i = 0; i <= n; i++) { const k = at(i), w = 0.07; this.shape(c, [P(36, k - w), P(49, k), P(36, k + w)], "#e8edf8", 3); }     // blades at the end of every rib
      const leaf = [P(13, -H)], back = []; for (let i = 0; i <= n; i++) { leaf.push(P(i % 2 ? 41 : 42.5, at(i))); back.push(P(13, at(n - i))); }
      this.shape(c, [...leaf, ...back], "#2c2744", 3.8);
      if (this.mode === "ink") {
        for (let i = 0; i < n; i += 2) this.flat(c, [P(14, at(i)), P(41, at(i)), P(40, at(i + 1)), P(14, at(i + 1))], "#443b68");
        if (open > 0.6) { dot(this, c, 28, 0, 9.4, "#f7c653"); dot(this, c, 28, 0, 7, "#e0315c"); }
        c.beginPath(); c.arc(0, 0, 39, -H, H); c.strokeStyle = "#f2bc48"; c.lineWidth = 2.6; c.stroke();
        for (let i = 0; i <= n; i++) this.line(c, [P(3, at(i)), P(16, at(i))], "#9aa3c4", 2);
      }
      this.shape(c, [P(-3, 0), P(17, -H - 0.06), P(17, H + 0.06)], "#8f98ba", 3);
      this.line(c, [[-2, 0], [-10, 6, -9, 16]], "#e0315c", 3); this.ball(c, 0, 0, 3.4, "#f2bc48", 2.6);
    });
  },
});

/* ===== Shuten-dōji: king of the oni, five golden horns, a cleaver with rings, sake never far ===== */
/* the gourd lies along +x: mouth at -25, waist at 0, bottom at 40 */
const gourd = (f, c, x, y, a) => f.at(c, x, y, a, () => {
  f.shape(c, [[-26, -4.4], [-20, -4], [-17, -12, -9, -11.5], [-3, -11, 0, -7.5], [5, -20, 21, -20], [41, -19, 41, 0], [41, 19, 21, 20], [5, 20, 0, 7.5], [-3, 11, -9, 11.5], [-17, 12, -20, 4], [-26, 4.4]], f.cel(0, -18, 0, 20, "#f0a233", "#a4561c", 0.55, "#ffd98a"), 4);
  f.shape(c, [[-31, -4], [-25, -4.6], [-25, 4.6], [-31, 4]], "#c22a3c", 3);
  f.ball(c, 22, 0, 11, "#231a2e", 2.6);
  if (f.mode === "ink") { f.line(c, [[15, -4], [22, -9, 29, -4]], "#ffd45a", 2.4); f.line(c, [[15, 3], [22, -2, 29, 3]], "#ffd45a", 2.4); f.line(c, [[17, 8], [22, 4, 27, 8]], "#ffd45a", 2.2); }
  f.shape(c, [[-3.4, -8.6], [3, -8.6], [3, 8.6], [-3.4, 8.6]], "#c22a3c", 3);
});
defineFoe({
  id: "shuten", level: "n1", temper: "heavy", name: "酒呑", sub: "SHUTEN · THE KING OF THE ONI", call: "HIM", size: 1.2,
  intro: "A hero once beat the king of the oni with poisoned sake. He remembers, roars with laughter and drinks on: this morning you will need better weapons.",
  colors: { foe: "#ff4b63", deep: "#86102f", glow: "#ffcfc0", slab: "#5e0c26", under: "#150a12", name: "#ffd36e" },
  palette: { robe: "#2c2440", trim: "#f0b23c", skin: "#eab08a", helm: "#241c34", crest: "#ffd45a", cloth: "#d41f3f" },
  crest: [
    { fill: "#c91d3c", d: "M50 16Q22 14 14 30L0 28 8 42-6 50 8 58-4 72 12 74 8 90 24 86 30 100 50 92 70 100 76 86 92 90 88 74 104 72 92 58 106 50 92 42 100 28 86 30Q78 14 50 16Z" },
    { fill: "#ffd45a", stroke: "#1f1428", "stroke-width": "2.4", d: "M18 34Q2 20 2 2 14 14 30 24ZM82 34Q98 20 98 2 86 14 70 24ZM30 27Q20 8 24-10 34 4 42 22ZM70 27Q80 8 76-10 66 4 58 22ZM41 24Q42-4 50-18 58-4 59 24Z" },
    { fill: "#eeb48e", d: "M24 40Q30 26 50 26 70 26 76 40L74 64Q66 84 50 86 34 84 26 64Z" },
    { fill: "#a85a52", d: "M50 26Q70 26 76 40L74 64Q66 84 50 86Z", opacity: ".6" },
    { fill: "#e8506a", d: "M27 56A7 6 0 1 0 41 56 7 6 0 1 0 27 56ZM59 56A7 6 0 1 0 73 56 7 6 0 1 0 59 56Z", opacity: ".7" },
    { fill: "#d9961f", d: "M20 32Q50 20 80 32L78 40Q50 28 22 40Z" },
    { fill: "#8a1029", d: "M24 40 46 47 46 53 25 47ZM76 40 54 47 54 53 75 47Z" },
    { fill: "#1f1020", d: "M29 55Q38 46 46 55 38 52 29 55ZM71 55Q62 46 54 55 62 52 71 55Z" },
    { fill: "#3d0a18", stroke: "#8a1029", "stroke-width": "3", d: "M29 63Q50 68 71 63 70 86 50 87 30 86 29 63Z" },
    { fill: "#fff6dc", d: "M33 66Q50 70 67 66L65 70Q50 73 35 70ZM36 66 39 77 43 68ZM64 66 61 77 57 68Z" },
    { fill: "#c91d3c", d: "M22 60Q28 82 42 87L50 98 58 87Q72 82 78 60L84 80 66 98 50 104 34 98 16 80Z" },
  ],
  build: { leg: [33, 34], arm: [34, 35], spine: 58, neck: 8, chains: [[1.08, -14, 9, 10, 0.55], [0.9, -24, 8, 13, 0.34]], gap: 160, size: 1, hop: 24, drop: [18, -13, 0.03] },
  poses: {
    idle:   pose(-8, -60, 0.02, -0.04, 52, -109, 1.44, 28, 0, -36, 0, -58, -100),
    coil:   pose(-24, -50, -0.24, 0.1, 6, -160, -2.5, 28, 0, -48, 0, -52, -78),
    dash:   pose(8, -64, 0.24, -0.08, 34, -170, -2.45, 42, -22, -44, -18, -62, -116),
    strike: pose(14, -48, 0.52, -0.3, 88, -80, 0.24, 54, 0, -54, 0, -46, -120),
    follow: pose(15, -43, 0.64, -0.36, 84, -54, 0.3, 54, 0, -54, 0, -50, -108),
    hit:    pose(-18, -56, -0.36, -0.28, 34, -122, -1.9, 28, -6, -42, 0, -58, -96),
    win:    pose(-6, -62, -0.12, -0.24, 52, -109, 1.46, 28, 0, -34, 0, 34, -146),
    fall:   pose(0, -58, 0, -0.1, 28, -78, 0, 18, -4, -8, 0, 32, -116),
  },
  draw(c, S) {
    const { r, P, B, spine } = S, skin = P.skin, dim = hexTint(skin, -0.36), black = P.robe, night = "#171122", gold = P.trim, hair = P.cloth, wine = "#8a1532", now = calm() ? 0 : this.clock;
    const held = this.holds(), drinks = this.state === "win";
    trail(this, c, S, 108, "#d41f3f", "#ffd9a8", 30);
    // robe flying behind, hemmed with gold
    const cape = this.ribbon(c, S, 1, 34, 62, black, night);
    world(this, c, S, () => {
      const n = cape.L.length, inn = (k) => [lerp(cape.L[n - 1][0], cape.L[n - 2][0], k), lerp(cape.L[n - 1][1], cape.L[n - 2][1], k)], out = (k) => [lerp(cape.R[n - 1][0], cape.R[n - 2][0], k), lerp(cape.R[n - 1][1], cape.R[n - 2][1], k)];
      this.line(c, [inn(0.28), out(0.28)], gold, 4.4); this.line(c, [inn(0.7), out(0.7)], wine, 3);
      for (const j of [3, 5]) { const p = mid(mid(cape.L[j], cape.R[j]), cape.L[j]); dot(this, c, p[0], p[1], 6, gold); dot(this, c, p[0], p[1], 4, black); dot(this, c, p[0], p[1], 1.9, gold); }
    });
    this.ribbon(c, S, 0, 46, 14, hair, "#7a0f2c", true);
    if (this.state === "defeat") world(this, c, S, () => {
      const q = clamp(this.t / 0.5, 0, 1); gourd(this, c, lerp(-52, 66, q), lerp(-96, -20, q * q) - Math.sin(q * Math.PI) * 30, 1.4 - q * 1.45 - (1 - q) * 5);
    });
    // far arm; the gourd hangs from it, at his victory it is at his lips
    const far = this.arm(c, S, -19, [r.ox, r.oy], 15, 10, night, dim, r.ox < 0 ? -1 : 1);
    const cup = (over) => {
      if (!held) return;
      const swing = Math.atan2(-(((this.cloth[0] || [])[3] || {}).vx || 0) * 0.0009, 1);
      if (drinks) gourd(this, c, far.h[0], far.h[1], -0.72); else gourd(this, c, far.h[0], far.h[1] + 2, Math.PI / 2 - clamp(swing, -0.7, 0.7) + Math.sin(now * 1.3) * 0.05 - r.tilt);
      this.ball(c, far.h[0], far.h[1], 9.6, over ? skin : dim);
      this.at(c, far.h[0], far.h[1], drinks ? 0.9 : 0, () => { for (const x of [-3.6, 0.4, 4.4]) this.line(c, [[x, -1], [x, 6.6]], tint(skin, -0.6), 1.7); });
    };
    const bracer = (arm, col, w) => this.limb(c, [lerp(arm.h[0], arm.el[0], 0.3), lerp(arm.h[1], arm.el[1], 0.3)], [lerp(arm.h[0], arm.el[0], 0.62), lerp(arm.h[1], arm.el[1], 0.62)], w, w + 1.4, col, 1);
    bracer(far, hexTint(gold, -0.36), 9.8);
    if (held) cup(false); else this.ball(c, far.h[0], far.h[1], 9.6, dim);
    // wide short sleeve: covers the upper arm and hangs from the elbow
    const cuffed = (arm, w, col) => {
      const g = [Math.sin(r.tilt), Math.cos(r.tilt)], { sh, el, h } = arm, L = Math.hypot(el[0] - sh[0], el[1] - sh[1]) || 1, u = [(el[0] - sh[0]) / L, (el[1] - sh[1]) / L], s = u[0] * g[1] - u[1] * g[0] < 0 ? -1 : 1, n = [-u[1] * s, u[0] * s];
      const e = [el[0] + u[0] * 5, el[1] + u[1] * 5], a = [e[0] - n[0] * w * 0.95, e[1] - n[1] * w * 0.95], b = [e[0] + n[0] * w * 0.7 + g[0] * 16, e[1] + n[1] * w * 0.7 + g[1] * 16];
      this.shape(c, [[sh[0] - n[0] * w - u[0] * 8, sh[1] - n[1] * w - u[1] * 8], a, b, [sh[0] + n[0] * w * 1.1 + g[0] * 6, sh[1] + n[1] * w * 1.1 + g[1] * 6], [sh[0] - u[0] * 18, sh[1] - u[1] * 18, sh[0] - n[0] * w - u[0] * 8, sh[1] - n[1] * w - u[1] * 8]], col);
      const p = (q, d) => [q[0] - u[0] * d, q[1] - u[1] * d];
      this.shape(c, [a, b, p(b, 6), p(a, 6)], gold, 3); this.line(c, [p(a, 10.5), p(b, 10.5)], wine, 3);
      const m = p(mid(a, b), 21); dot(this, c, m[0], m[1], 5.6, gold); dot(this, c, m[0], m[1], 3.7, black); dot(this, c, m[0], m[1], 1.7, gold);
    };
    cuffed(far, 17, night);
    // skirts of the robe behind the legs
    this.at(c, r.hx, r.hy, 0, () => {
      const f = r.fx - r.hx, b = r.bx - r.hx - 16, y = -r.hy - 14;
      this.shape(c, [[-22, -14], [b * 0.9, y * 0.4, b - 4, y - 2], [b * 0.5, y + 8, f * 0.35, y], [f * 0.3, y * 0.5, 14, -10]], this.cel(-44, 0, 12, 0, night, black, 0.5));
      this.line(c, [[b, y - 6], [b * 0.5, y + 3, f * 0.33, y - 5]], gold, 4.4); this.line(c, [[b + 2, y - 13], [b * 0.5, y - 4, f * 0.3, y - 12]], wine, 3);
    });
    const leg = (fx, fy, sk, col, metal, side) => {
      const hip = [r.hx + side * 10, r.hy], kn = joint(hip[0], hip[1], fx, fy - 8, B.leg[0], B.leg[1], -1), s = [lerp(kn[0], fx, 0.24), lerp(kn[1], fy - 8, 0.24)];
      this.limb(c, kn, [fx, fy - 8], 11.5, 8.4, metal, 1.2);
      this.line(c, [[lerp(kn[0], fx, 0.45) + 4, lerp(kn[1], fy - 8, 0.45)], [fx + 3, fy - 13]], tint(gold, 0.55), 2.4);
      this.shape(c, [[fx - 11, fy - 9], [fx - 12, fy], [fx + 17, fy], [fx + 17, fy - 8, fx + 6, fy - 12]], sk);
      for (const x of [6, 11.5, 17]) this.flat(c, [[fx + x - 2, fy - 4], [fx + x + 3, fy + 0.5], [fx + x - 3, fy + 0.5]], "#3a1626");
      this.line(c, [[fx - 11, fy - 5], [fx - 1, fy - 9]], "#c22a3c", 3.4);
      this.limb(c, hip, s, 17, 15.5, col, 1.34);
      this.line(c, [[hip[0] + 4, hip[1] + 6], [kn[0] + 7, kn[1] - 3, s[0] + 5, s[1]]], tint(col, -0.5), 2); this.line(c, [[hip[0] - 5, hip[1] + 8], [kn[0] - 4, kn[1], s[0] - 5, s[1]]], tint(col, -0.5), 2);
      this.at(c, s[0], s[1], Math.atan2(fy - 8 - kn[1], fx - kn[0]) - Math.PI / 2, () => this.shape(c, [[-15, -2], [15, -2], [14, 5], [-14, 5]], side > 0 ? "#c22a3c" : "#6d1230", 3.2));
    };
    leg(r.bx, r.by, dim, "#3f1a3a", hexTint(gold, -0.4), -1); leg(r.fx, r.fy, skin, "#6b2a56", gold, 1);
    this.at(c, r.hx, r.hy, r.torso, () => {
      const plates = this.cel(-34, 0, 36, 0, tint(gold, -0.45), "#e9a83a", 0.42);
      for (const [x, k] of [[-20, -0.3], [20, 0.3], [0, 0]]) this.at(c, x, -6, -k, () => {
        this.shape(c, [[-11, 0], [11, 0], [15, 26], [0, 31, -15, 26]], this.cel(-14, 0, 15, 0, tint(gold, -0.45), x < 0 ? "#b67a26" : "#e9a83a", 0.42));
        for (const y of [8, 15.5]) this.line(c, [[-11.6 - y * 0.12, y], [0, y + 4, 11.6 + y * 0.12, y]], "#c22a3c", 3);
        this.line(c, [[-14, 23], [0, 27.6, 14, 23]], "#5e0c26", 2);
      });
      this.shape(c, [[-24, 0], [-40, -28, -33, -53], [-12, -68, 16, -62], [41, -52, 36, -26], [32, -8, 25, 0]], plates);
      for (const y of [-18, -28, -38, -48]) { this.line(c, [[-30, y], [4, y + 9, 36, y]], "#c22a3c", 3); this.line(c, [[-30, y + 4], [4, y + 13, 36, y + 4]], "#6e3a10", 1.4); }
      this.shape(c, [[-6, -66], [24, -64], [19, -48], [10, -42], [0, -49]], this.cel(-6, 0, 24, 0, dim, skin, 0.4), 3);      // bare throat
      // robe, open over the armour
      this.shape(c, [[-28, 2], [-44, -28, -36, -56], [-20, -68, -8, -67], [2, -48, -8, -26], [-14, -12, -13, 4]], this.cel(-40, 0, -4, 0, night, black, 0.5));
      this.line(c, [[-10, -65], [-1, -47, -11, -26], [-17, -12, -16, 2]], gold, 4);
      this.shape(c, [[20, -65], [44, -54, 39, -26], [36, -10, 32, 3], [25, 3], [30, -28, 14, -62]], black);
      this.line(c, [[18, -61], [33, -30, 28, 1]], gold, 3.4);
      this.shape(c, [[-29, -11], [31, -11], [31, 1], [-29, 1]], this.cel(-28, 0, 31, 0, "#6d1230", "#d12a48", 0.42), 3.8);
      this.line(c, [[-27, -5], [29, -5]], "#ffb0a0", 1.8);
      this.shape(c, [[4, -14], [19, -14], [23, -5], [19, 4], [4, 4], [0, -5]], this.cel(0, -14, 0, 4, "#ffe594", gold, 0.5), 3.4);
      this.flat(c, [[7, -9], [10, -2], [11.5, -6], [13, -2], [16, -9], [15, 0], [8, 0]], "#5e0c26");
    });
    if (held) this.weapon(c, r.wx, r.wy, r.wa);
    const near = this.arm(c, S, 19, [r.wx, r.wy], 17, 11.6, black, skin);
    this.ball(c, near.h[0], near.h[1], 10.4, skin);
    if (held) this.at(c, near.h[0], near.h[1], r.wa, () => { for (const x of [-4.4, 0.4, 5.2]) this.line(c, [[x, -7], [x + 0.6, 1]], tint(skin, -0.6), 1.8); });
    bracer(near, gold, 11.4);
    cuffed(near, 19, black);
    this.at(c, S.head[0] + 12, S.head[1] - 1, r.torso * 0.3 + r.head, () => {
      const deep = "#8a1029", out = this.state === "defeat" && this.t > 0.4;
      // mane
      this.shape(c, [[14, -18], [-4, -27], [-20, -28], [-21, -19], [-35, -18], [-29, -9], [-42, -2], [-30, 3], [-40, 15], [-27, 15], [-33, 30], [-18, 26], [-16, 38], [-4, 24], [10, 10]], this.cel(-40, 4, 12, -8, deep, hair, 0.42));
      for (const l of [[[-14, -14], [-22, -17, -28, -15]], [[-16, -5], [-27, -6, -35, -2]], [[-17, 5], [-27, 8, -33, 13]], [[-15, 14], [-21, 20, -26, 26]]]) this.line(c, l, "#ff7a80", 2.4);
      const horn = (x, y, w, l, lean, col) => this.shape(c, [[x - w, y], [x - w * 0.9 + lean * 0.3, y - l * 0.55, x + lean, y - l], [x + w * 1.1 + lean * 0.6, y - l * 0.5, x + w, y]], this.cel(0, y - l, 0, y, "#fff0b8", col, 0.42), 3.6);
      horn(-14, -11, 5, 27, -21, "#d8921e"); horn(21, -11, 4.6, 25, 19, "#d8921e");
      this.shape(c, [[-15, -10], [2, -21, 20, -11], [24, -4], [22, 9], [15, 19, 3, 18], [-12, 14, -15, -10]], this.cel(-14, 0, 24, -4, dim, skin, 0.36));
      this.shape(c, [[-13, -6], [-29, -13], [-16, 8]], dim, 3.2); this.ball(c, -18, 9, 3.6, gold, 2.6);
      horn(-5.6, -15, 4.6, 34, -11, gold); horn(14.6, -15, 4.4, 33, 10, gold); horn(4.6, -15, 5.4, 41, 1, "#ffc94a");
      this.shape(c, [[-16, -11], [3, -23, 22, -12], [22, -5], [3, -14, -15, -4]], this.cel(-15, 0, 22, 0, tint(gold, -0.4), "#ffcb50", 0.4), 3.2);
      this.ball(c, 5, -14.4, 3.6, "#d41f3f", 2.6);
      // flushed with drink
      if (this.mode === "ink") { c.globalAlpha = this.alpha * 0.55; dot(this, c, -3, 6, 5, "#e0344e"); dot(this, c, 18.6, 5.6, 4, "#e0344e"); c.globalAlpha = this.alpha; }
      // beard round the jaw
      this.shape(c, [[-15, 2], [-9, 4, -7, 12], [4, 16, 17, 12], [20, 8, 23, 3], [27, 14], [21, 17], [22, 28], [14, 24], [9, 35], [2, 25], [-7, 31], [-7, 21], [-17, 20]], this.cel(-16, 10, 26, 8, deep, hair, 0.4), 3.4);
      // roar of laughter
      this.shape(c, [[-6, 5], [8, 8.6, 21, 4.6], [21, 19, 8, 20], [-5, 19, -6, 5]], "#4a0c1c", 2.6);
      this.flat(c, [[-4.4, 6.4], [8, 9.8, 19.6, 6], [18.8, 9], [8, 12.4, -3.6, 9.4]], "#fff6dc");
      this.flat(c, [[-2.4, 7], [2.8, 8], [0.6, 14.6]], "#fff6dc"); this.flat(c, [[13.6, 8], [18.4, 7], [16.2, 14]], "#fff6dc");
      this.flat(c, [[1, 18], [8, 11.6, 15, 17.6], [8, 20, 1, 18]], "#e8506a");
      if (out) { this.line(c, [[-5, -1], [0, 3, 5, 0.4]], INK, 2.4); this.line(c, [[12, 0.4], [16, 3, 20, -1]], INK, 2.4); }
      else if (drinks) { this.line(c, [[-5, 1], [0, -4, 5, 1]], INK, 2.8); this.line(c, [[12, 1], [16, -4, 20.6, 1]], INK, 2.8); }
      else {
        this.flat(c, [[-6, -3], [1, -3.6, 6.4, 1.6], [-1, 4.4, -6, -3]], "#ffe95c"); this.flat(c, [[21.6, -3], [15, -3.6, 11, 1.6], [17, 4.2, 21.6, -3]], "#ffe95c");
        dot(this, c, 0.8, -0.2, 2, INK); dot(this, c, 15.8, -0.2, 1.9, INK);
        this.line(c, [[-6.4, -3], [1, -4, 6.8, 1.6]], INK, 2); this.line(c, [[22, -3], [15, -4, 10.8, 1.6]], INK, 2);
      }
      this.flat(c, [[-11, -9], [-1, -11, 7.6, -3], [6.8, 0], [0, -5.6, -9, -4.4]], deep); this.flat(c, [[25.6, -9.6], [17, -11, 10, -3], [10.6, 0], [17, -5.6, 23.6, -4.6]], deep);
      this.line(c, [[7.6, 1], [12.4, 4, 7.4, 5]], tint(skin, -0.55), 2);
    });
    if (drinks) cup(true);
    // the sake flies when he swings
    if (this.state === "attack" && this.t > 0.05 && this.t < 0.44) for (let i = 0; i < 5; i++) {
      const q = clamp((this.t - 0.05 - i * 0.03) / 0.26, 0, 1); if (q > 0 && q < 1) this.ball(c, far.h[0] - 10 - i * 7 - q * 22, far.h[1] + 6 - Math.sin(q * 2.6) * (26 + i * 6) + q * q * 40, 3.6 - q * 1.8, "#dff4ff", 2.4);
    }
  },
  weapon(c, x, y, a) {
    this.at(c, x, y, a, () => {
      // broad cleaver, the back hung with rings
      for (const rx of [38, 56, 74]) { c.beginPath(); c.arc(rx, -15 - rx * 0.03, 5.4, 0, Math.PI * 2); if (this.mode === "ink") { c.strokeStyle = INK; c.lineWidth = 6.4; c.stroke(); c.strokeStyle = "#ffd45a"; c.lineWidth = 2.8; c.stroke(); } }
      this.shape(c, [[13, -8], [24, -12], [92, -16], [96, -24], [112, -14, 114, 3], [98, 17, 78, 17], [40, 17, 13, 8]], this.cel(0, -16, 0, 17, "#7d88ac", "#eef3fc", 0.46), 4);
      this.flat(c, [[14, -6.6], [24, -10.4], [92, -14], [97, -20], [102, -15, 104, -9], [60, -5, 14, -2]], "#3a3152");
      this.line(c, [[20, -3], [62, -5.6, 103, -9.4]], "#f0b23c", 2.6);
      this.line(c, [[24, 10], [60, 13.6, 80, 13.4], [94, 13, 107, 5]], "#aeb9d6", 2);
      for (const px of [34, 52, 70]) this.line(c, [[px, 5], [px + 5, -0.5, px + 10, 4], [px + 13, 6.4, px + 16, 3]], "#c22a3c", 2.4);
      this.shape(c, [[-22, -4.4], [12, -4.8], [12, 4.8], [-22, 4.4]], "#5e0c26", 3.6);
      if (this.mode === "ink") for (let i = -17; i < 8; i += 6) this.line(c, [[i, -3.4], [i + 4, 3.4]], "#ffd45a", 1.8);
      this.ball(c, -25, 0, 6, "#f0b23c", 3.4);
      this.shape(c, [[10, -11], [16, -12], [16, 12], [10, 11]], "#f0b23c", 3.4);
    });
  },
});

/* ===== Hōō: the phoenix, warrior of light, wings for blades ===== */
const quill = (f, c, x, y, a, len, w, col, tipCol, ink = 3.2) => f.at(c, x, y, a, () => {
  f.shape(c, [[0, -w * 0.4], [len * 0.4, -w * 1.15, len * 0.74, -w * 0.9], [len * 0.95, -w * 0.6, len, 0], [len * 0.9, w * 0.85, len * 0.66, w * 0.9], [len * 0.35, w, 0, w * 0.4]], col, ink);
  if (tipCol) f.flat(c, [[len * 0.7, -w * 0.72], [len * 0.93, -w * 0.5, len * 0.975, 0], [len * 0.88, w * 0.65, len * 0.62, w * 0.68], [len * 0.74, 0]], tipCol);
  f.line(c, [[2, 0], [len * 0.84, 0]], tipCol ? "#fff6d8" : "#b8301c", 1.5);
});
/* wing from shoulder over wrist to the primaries; the feathers trail downwards on whichever side that is */
const wing = (f, c, sh, wr, wa, spread, len, C) => {
  const q = (Math.cos(wa) * 0.95 + Math.sin(wa) * 0.3) * 3, k = q < 0 ? clamp(q, -1, -0.5) : clamp(q, 0.5, 1), d = Math.hypot(wr[0] - sh[0], wr[1] - sh[1]) || 1, arm = Math.atan2(wr[1] - sh[1], wr[0] - sh[0]);
  const el = joint(sh[0], sh[1], wr[0], wr[1], 31, 31, k >= 0 ? 1 : -1), inner = wa + k * spread * 6.4;
  let turn = arm + k * 1.75 - inner; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
  const on = (m) => (m < 0.5 ? [lerp(wr[0], el[0], m * 2), lerp(wr[1], el[1], m * 2)] : [lerp(el[0], sh[0], m * 2 - 1), lerp(el[1], sh[1], m * 2 - 1)]);
  for (let i = 4; i >= 0; i--) { const m = (i + 1) / 5.6, p = on(m); quill(f, c, p[0], p[1], inner + turn * m, len * (0.74 - i * 0.05), 8, C.sea, C.pale); }
  for (let i = 6; i >= 0; i--) quill(f, c, wr[0], wr[1], wa + k * i * spread, len * (1 - i * 0.036), 7.4, i % 2 ? C.sea2 : C.sea, C.pale);
  for (let i = 4; i >= 0; i--) { const m = i / 5.2, p = on(m); quill(f, c, p[0], p[1], inner + turn * m, len * 0.42, 7.4, C.gold, null, 2.8); }
  for (let i = 5; i >= 0; i--) quill(f, c, wr[0], wr[1], wa + k * i * spread * 1.12, len * (0.56 - i * 0.02), 6.6, C.gold, null, 2.8);
  for (let i = 3; i >= 0; i--) { const m = i / 4.4, p = on(m); quill(f, c, p[0], p[1], inner + turn * m, len * 0.24, 7, C.red, null, 2.6); }
  for (let i = 4; i >= 0; i--) quill(f, c, wr[0], wr[1], wa + k * i * spread * 1.2, len * 0.32, 5.6, C.red, null, 2.6);
  f.limb(c, el, wr, 8.4, 7, C.red, 1.05); f.limb(c, sh, el, 11, 8.6, C.red, 1.05);
  for (const [a, b, n] of [[el, wr, 3], [sh, el, 2]]) f.at(c, a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), () => {      // small feathers on the arm
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let i = 1; i <= n; i++) f.line(c, [[L * i / (n + 1) - 3, -5], [L * i / (n + 1) + 4, 0, L * i / (n + 1) - 3, 5]], tint(C.red, -0.5), 2);
  });
  return { sh, el, h: wr, d };
};
defineFoe({
  id: "hoo", level: "n1", temper: "steady", name: "鳳凰", sub: "HŌŌ · THE PHOENIX", call: "IT", size: 1.14,
  intro: "The phoenix shows itself only when a just ruler is born, or when someone claims to know every kanji. The sun rises behind its wings: it has come to check.",
  colors: { foe: "#ff8534", deep: "#a3300f", glow: "#fff0b8", slab: "#a5321a", under: "#0c3f48", name: "#fff0b8" },
  palette: { robe: "#e5452a", trim: "#ffc738", skin: "#ffc738", helm: "#17a3a6", crest: "#fff0b0", cloth: "#1fb8b4" },
  crest: [
    { fill: "#ffd45a", stroke: "#1a1220", "stroke-width": "2.4", d: "M50-20 58-6 74-16 76 0 94-2 90 14 108 20 98 34 112 48 98 58 104 76 86 78H14L-4 76 2 58-12 48 2 34-8 20 10 14 6-2 24 0 26-16 42-6Z" },
    { fill: "#fff7dc", d: "M50 0A44 44 0 0 0 10 62H90A44 44 0 0 0 50 0Z" },
    { fill: "#17a3a6", stroke: "#1a1220", "stroke-width": "2.2", d: "M46 30Q18 22 16-6 34 2 48 24ZM54 30Q82 22 84-6 66 2 52 24Z" },
    { fill: "#ffc738", stroke: "#1a1220", "stroke-width": "2.2", d: "M42 30Q34 4 50-16 66 4 58 30Z" },
    { fill: "#17a3a6", d: "M28 62 14 100H86L72 62Z" },
    { fill: "#e5452a", stroke: "#1a1220", "stroke-width": "2.2", d: "M50 20Q78 22 78 48 76 66 62 74H38Q24 66 22 48 22 22 50 20Z" },
    { fill: "#9c2413", d: "M50 21Q77 23 77 48 75 65 62 73H50Z", opacity: ".6" },
    { fill: "#fff7e6", d: "M24 48Q36 44 45 56L40 68Q26 62 24 48ZM76 48Q64 44 55 56L60 68Q74 62 76 48Z" },
    { fill: "#1a1220", d: "M24 38 47 50 45 58Q32 56 26 47ZM76 38 53 50 55 58Q68 56 74 47Z" },
    { fill: "#7ff5ec", d: "M32 47 43 52 41 55Q35 53 32 47ZM68 47 57 52 59 55Q65 53 68 47Z" },
    { fill: "#ffc738", stroke: "#1a1220", "stroke-width": "2.4", d: "M50 44Q62 50 61 64L50 90 39 64Q38 50 50 44Z" },
    { fill: "#c97a14", d: "M50 45Q61 51 60 64L50 88Z" },
    { fill: "#1a1220", d: "M45 60 47 65 44 65ZM55 60 53 65 56 65Z" },
  ],
  build: { leg: [30, 32], arm: [31, 31], spine: 46, neck: 20, chains: [[0, -13, 11, 10, 1.15], [0.04, -13, 11, 10, 0.85], [0.02, -12, 10, 10, 0.62]], gap: 136, size: 1, hop: 46 },
  poses: {
    idle:   pose(-4, -62, 0.1, 0.0, 32, -120, -0.95, 16, 0, -20, 0, -44, -130),
    coil:   pose(-18, -48, -0.1, 0.1, -18, -146, -2.25, 18, 0, -36, 0, -56, -112),
    dash:   pose(10, -72, 0.72, -0.4, -10, -140, -2.6, 38, -34, -34, -40, -40, -132),
    strike: pose(12, -58, 0.62, -0.35, 60, -88, 0.2, 48, -14, -46, -16, -40, -128),
    follow: pose(12, -50, 0.66, -0.36, 52, -62, 0.62, 48, 0, -48, 0, -48, -116),
    hit:    pose(-16, -58, -0.4, -0.3, 26, -128, -0.95, 28, -10, -28, -2, -56, -96),
    win:    pose(-2, -68, -0.04, -0.12, 38, -134, -1.0, 12, 0, -18, 0, -42, -138),
    fall:   pose(0, -58, 0.02, -0.15, 30, -78, 1.35, 14, -6, -4, 0, 4, -140),
  },
  draw(c, S) {
    const { r, P, B, spine } = S, now = calm() ? 0 : this.clock, atk = this.state === "attack" ? this.t : 0, gold = P.trim, red = P.robe, sea = P.helm, white = "#fff7e6";
    const C = { sea, sea2: "#0f8590", pale: "#e2fff6", gold, red }, D = { sea: hexTint(sea, -0.4), sea2: hexTint("#0f8590", -0.4), pale: "#9fc9cc", gold: hexTint(gold, -0.34), red: hexTint(red, -0.36) };
    const blade = atk ? clamp(Math.min((atk - 0.14) / 0.08, (0.56 - atk) / 0.14), 0, 1) : 0, gone = this.state === "defeat" ? clamp(1 - this.t / 0.55, 0, 1) : 1;
    // the risen sun behind its head
    if (gone > 0) { const o = spine(-8, B.spine + 12); this.at(c, o[0], o[1], 0, () => {
      c.scale(gone, gone);
      const n = 16, pts = []; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n + now * 0.12, q = i % 2 ? 36 : i % 4 ? 43 : 49; pts.push([Math.cos(a) * q, Math.sin(a) * q]); }
      this.shape(c, pts, gold, 3.8); dot(this, c, 0, 0, 33.4, INK); dot(this, c, 0, 0, 31.4, "#fffbe8"); dot(this, c, 0, 0, 25, "#ffe9a0");
    }); }
    // long tail feathers, each with an eye
    [[2, sea, D.sea2], [1, red, D.red], [0, gold, D.gold]].forEach(([i, col, back]) => {
      world(this, c, S, () => {
        const q = this.cloth[i].map((p) => [p.x, Math.min(p.y, -11 + i)]), n = q.length, T = sides(q, q.map((_, j) => 3 + 3.4 * j / (n - 1)));      // they glide over the ground
        this.shape(c, T.all(T.A, T.B), col); this.flat(c, T.all(q, T.A), back);
        const p = q[n - 1], o = q[n - 3], a = Math.atan2(p[1] - o[1], p[0] - o[0]);
        this.at(c, p[0], p[1], a, () => {
          this.shape(c, [[-20, 0], [-14, -14, 2, -14], [14, -12, 25, 0], [14, 12, 2, 14], [-14, 14, -20, 0]], col, 3.6);
          this.flat(c, [[-18, 1], [2, 5, 23, 0.6], [13, 11, 2, 12.4], [-13, 12, -18, 1]], back);
          dot(this, c, 2, 0, 8.6, INK); dot(this, c, 2, 0, 7, i === 2 ? gold : white); dot(this, c, 3, 0, 4.8, i === 0 ? red : sea); dot(this, c, 4, 0, 2.4, INK);
        });
      });
    });
    const root = spine(-8, 2), low = clamp(-r.tilt / 1.4, 0, 1);
    for (const i of [0, 4, 1, 3, 2]) quill(this, c, root[0], root[1], Math.PI - 0.2 - r.torso * 0.4 + (i - 2) * 0.24 - low * 0.4, 44 - Math.abs(i - 2) * 4, 8, i % 2 ? D.sea : D.red, i % 2 ? D.pale : D.gold);
    // far wing
    const reach = (sx, x, y) => { const s = spine(sx, B.spine - 7), d = Math.hypot(x - s[0], y - s[1]) || 1, k = Math.min(1, 61 / d); return [s, [s[0] + (x - s[0]) * k, s[1] + (y - s[1]) * k]]; };
    const [fs, fw] = reach(-9, r.ox, r.oy);
    wing(this, c, fs, fw, Math.atan2(fw[1] - fs[1], fw[0] - fs[0]) + 0.12 + Math.sin(now * 1.6) * 0.04, 0.2, 60, D);
    // legs
    const leg = (fx, fy, metal, plume, claw, side) => {
      const hip = [r.hx + side * 5, r.hy], air = fy < -8 ? 0.5 : 0, kn = joint(hip[0], hip[1], fx, fy - 6, B.leg[0], B.leg[1], 0.75);
      this.at(c, fx, fy - 4, air, () => {
        for (const [x, y] of [[-13, 3], [19, 3.4], [15, -2.6]]) { this.limb(c, [0, -2], [x * 0.8, y - 1], 3.8, 3, metal, 1); this.shape(c, [[x * 0.72, y - 4], [x * 1.2, y - 5, x * 1.36, y + 1.4], [x * 1.05, y + 0.4, x * 0.72, y + 1]], claw, 2.6); }
      });
      this.limb(c, kn, [fx, fy - 6], 5.6, 4.4, metal, 1);
      for (const m of [0.45, 0.68]) this.line(c, [[lerp(kn[0], fx, m) - 4, lerp(kn[1], fy - 6, m) - 1], [lerp(kn[0], fx, m) + 4, lerp(kn[1], fy - 6, m) + 1]], tint(gold, -0.5), 1.8);
      const a = Math.atan2(kn[1] - hip[1], kn[0] - hip[0]);
      for (const s of [-0.34, 0.34, 0]) quill(this, c, lerp(hip[0], kn[0], 0.5), lerp(hip[1], kn[1], 0.5), a + s, 25, 7.4, plume, null, 3);
      this.limb(c, hip, [lerp(hip[0], kn[0], 0.72), lerp(hip[1], kn[1], 0.72)], 13.5, 9.5, plume, 1.12);
    };
    leg(r.bx, r.by, D.gold, D.red, "#0f5a64", -1); leg(r.fx, r.fy, gold, red, "#1fc4c0", 1);
    this.at(c, r.hx, r.hy, r.torso, () => {
      // feathers for skirt plates
      for (const [x, a] of [[-13, 2.2], [14, 0.95], [-7, 1.85], [8, 1.3], [1, 1.57]]) quill(this, c, x, -5, a, 32, 8.4, x < 0 ? D.sea : sea, x < 0 ? D.pale : "#e2fff6");
      this.shape(c, [[-13, -2], [-22, -24, -15, -42], [0, -52, 14, -43], [29, -28, 14, -2], [0, 3, -13, -2]], this.cel(-18, 0, 24, 0, "#b9a9b4", white, 0.4));
      for (const [x, y] of [[4, -12], [13, -13], [-3, -19], [8, -20], [17, -21]]) this.line(c, [[x - 4, y], [x, y + 6, x + 4, y]], "#1a9ea3", 2.2);
      // breastplate with the sun
      this.shape(c, [[-17, -40], [0, -54, 16, -44], [27, -34, 22, -23], [8, -20, 4, -25], [-8, -24, -19, -28]], this.cel(-18, 0, 24, 0, tint(gold, -0.4), "#ffcf45", 0.4), 3.6);
      this.line(c, [[-15, -31], [6, -27, 22, -27]], red, 2.6);
      this.ball(c, 9, -36.5, 6.4, "#17a3a6", 3); dot(this, c, 10.6, -38.4, 2.2, "#dffff8");
      this.shape(c, [[-14, -8], [15, -8], [15, 0], [-14, 0]], this.cel(-14, 0, 15, 0, tint(gold, -0.4), "#ffcf45", 0.4), 3.4);
      this.ball(c, 7, -4, 4.6, red, 2.8);
    });
    // neck
    const hd = [S.head[0] + 5, S.head[1] - 3], nk = spine(0, B.spine - 6), bow = [lerp(nk[0], hd[0], 0.5) - 5, lerp(nk[1], hd[1], 0.5)];
    const N = sides([nk, bow, hd], [12, 9.4, 9]), nx = Math.round(nk[0] / 4) * 4;      // whole steps: fills are kept
    this.shape(c, N.all(N.A, N.B), this.cel(nx - 12, 0, nx + 12, 0, D.sea, sea, 0.42));
    for (const m of [0.3, 0.52, 0.74]) { const x = lerp(nk[0], hd[0], m) - 1, y = lerp(nk[1], hd[1], m); this.line(c, [[x - 5, y - 1], [x - 1, y + 5, x + 2, y], [x + 5, y + 4, x + 8, y - 1]], "#b9fff2", 1.8); }
    this.at(c, nk[0], nk[1], r.torso, () => this.shape(c, [[-13, -6], [0, 0, 13, -7], [15, 0, 12, 4], [0, 9, -14, 3]], this.cel(-12, 0, 14, 0, D.red, red, 0.4), 3.2));
    // near wing, folded to a blade at the blow
    trail(this, c, S, 70, "#ff9a2e", "#fffbe0", 34);
    const [ns, nw] = reach(9, r.wx, r.wy);
    const near = wing(this, c, ns, nw, r.wa + Math.sin(now * 1.6 + 0.6) * 0.03, lerp(0.2, 0.12, blade), lerp(62, 78, blade), C);
    this.plate(c, near, "#d98f1e", "#fff0b0", red, 0.98);
    this.at(c, hd[0], hd[1], r.torso * 0.25 + r.head, () => {
      const sw = Math.sin(now * 2.4) * 0.05;
      for (const [a, l, w, col, t] of [[-2.95, 34, 5, D.sea, D.pale], [-2.6, 42, 5.6, red, gold], [-2.2, 44, 6, sea, "#e2fff6"], [-1.75, 38, 5.6, gold, null]]) quill(this, c, -2, -7, a + sw, l, w, col, t, 3);
      this.shape(c, [[-9, 9], [-15, -4, -6, -12], [6, -18, 15, -8], [18, -2, 15, 6], [6, 14, -9, 9]], this.cel(-12, 0, 16, 0, D.red, red, 0.36));
      this.shape(c, [[8, 8], [14, 12, 12, 20], [6, 22, 4, 14]], "#d41f3f", 2.8);                       // wattle
      this.shape(c, [[10, 5], [18, 6, 24, 9], [18, 13, 9, 10]], tint(gold, -0.35), 2.8);
      this.shape(c, [[11, -7], [24, -9, 33, 3], [34, 9, 31, 13], [27, 6, 10, 6]], this.cel(0, -7, 0, 9, "#ffdf70", "#e2921c", 0.55), 3.4);
      this.line(c, [[18, -2.4], [21, -1.6]], INK, 1.8);
      this.flat(c, [[-8, 1], [2, -2, 10, 3], [8, 9, 0, 9], [-6, 8, -8, 1]], white);
      if (this.state === "defeat" && this.t > 0.4) this.line(c, [[0, -1], [4, 2, 9, -1]], INK, 2.4); else {
        this.flat(c, [[-6, -8], [6, -6, 12, -1], [7, 4, 1, 1.6], [-2, -2, -6, -8]], INK); this.flat(c, [[1, -3.6], [6, -3, 9.4, -0.6], [5, 2, 1, -3.6]], "#7ff5ec"); dot(this, c, 5.6, -1.5, 1.4, INK);
      }
      this.line(c, [[-7, -9.6], [5, -9, 12.6, -3]], gold, 2.8);
    });
  },
});
}
