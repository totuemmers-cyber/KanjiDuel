/* ============================================================
   Kanji Duel — more N3 enemies: Kaguya, Tsurube-otoshi
   Both fall in their own way: in defeat they are drawn in the ground's frame, not in the turned one.
   ============================================================ */
"use strict";
{
const more = (extra, ...n) => ({ ...pose(...n), ...extra });
const lerp = (a, b, e) => a + (b - a) * e;
const lerp2 = (a, b, e) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e)];
const step = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const soft = (l) => l.slice(1).map((p, j) => (j === l.length - 2 ? p : [p[0], p[1], (p[0] + l[j + 2][0]) / 2, (p[1] + l[j + 2][1]) / 2]));
const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
/* undo the turn of the falling body, keep its place */
const upright = (f, c, r, draw) => { c.save(); if (f.state === "defeat") { c.rotate(-r.tilt); c.translate(0, -r.lift); } draw(); c.restore(); };
/* a band along points with a half width for each; cut: the end is ragged */
const band = (f, c, pts, ws, fill, ink = 4, cut) => {
  const n = pts.length, side = (k) => pts.map((p, j) => {
    const a = pts[Math.max(0, j - 1)], b = pts[Math.min(n - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [p[0] - (b[1] - a[1]) / d * ws[j] * k, p[1] + (b[0] - a[0]) / d * ws[j] * k];
  });
  const L = side(1), R = side(-1).reverse();
  const e = L[n - 1], g = R[0], bx = (pts[n - 1][0] - pts[n - 2][0]) * 0.16, by = (pts[n - 1][1] - pts[n - 2][1]) * 0.16, end = cut ? [0.22, 0.34, 0.56, 0.66, 0.84].map((k, i) => [lerp(e[0], g[0], k) + bx * (i % 2 ? -0.7 : 0.8), lerp(e[1], g[1], k) + by * (i % 2 ? -0.7 : 0.8)]) : [];      // hair ends in points
  f.shape(c, [L[0], ...soft(L), ...end, g, ...soft(R)], fill, ink);
  return { L, R: R.reverse() };
};
const leaf = (f, c, x, y, a, s, col) => f.at(c, x, y, a, () => {
  c.scale(s, s);
  f.shape(c, [[-11, 0], [-2, -6, 13, 0], [-2, 5, -11, 0]], col, 2.8); f.line(c, [[-8, 0], [8, 0]], "#1d5f49", 1.2);
});

/* ===== Kaguya: the moon princess in twelve robes, a folding fan that cuts with moonlight ===== */
const LAYERS = ["#fff6da", "#e2f0b4", "#a6d98f", "#5bb277", "#2b8059", "#175040"];       // from the innermost robe out
defineFoe({
  id: "kaguya", level: "n3", temper: "steady", name: "輝夜", sub: "KAGUYA · THE BAMBOO PRINCESS", call: "HER", size: 1.06,
  intro: "Five princes failed her impossible errands; the emperor got a polite letter. You she asks for a single reading, and she already looks unconvinced.",
  colors: { foe: "#9be8a0", deep: "#1f6a4c", glow: "#f2ffdc", slab: "#1b5a44", under: "#101c26", name: "#fff8dc" },
  palette: { robe: "#93e29b", trim: "#f0d88a", skin: "#fdf3ea", helm: "#191527", crest: "#f3e2a0", cloth: "#dfe8f5" },
  crest: [
    { fill: "#191527", d: "M50 4Q90 4 88 46L96 100H4L12 46Q10 4 50 4Z" },
    { fill: "#fdf3ea", d: "M27 42Q28 20 50 20 72 20 73 42 73 66 50 86 27 66 27 42Z" },
    { fill: "#c9d3dc", d: "M50 20Q72 20 73 42 73 66 50 86Z", opacity: ".65" },
    { fill: "#191527", d: "M50 14Q22 16 20 50L22 74H32Q28 44 50 20 72 44 68 74H78L80 50Q78 16 50 14Z" },
    { fill: "#4b4358", d: "M34 34Q39 29 45 34 40 39 34 34ZM66 34Q61 29 55 34 60 39 66 34Z" },
    { fill: "#191527", d: "M31 48Q40 45 47 52L46 55Q38 57 33 52ZM69 48Q60 45 53 52L54 55Q62 57 67 52Z" },
    { fill: "#58c47c", d: "M38 49.5H43V54H38ZM57 49.5H62V54H57Z" },
    { fill: "#d3264a", d: "M43 69Q47 66 50 68 53 66 57 69 54 75 50 75 46 75 43 69Z" },
    { fill: "#f0d88a", stroke: "#191527", "stroke-width": "2", d: "M18 24Q50 4 82 24L80 31Q50 12 20 31Z" },
    { fill: "#eef4ff", stroke: "#191527", "stroke-width": "2.6", d: "M24-18Q26 14 50 14 74 14 76-18 70 1 50 1 30 1 24-18Z" },
    { fill: "#fff0b0", stroke: "#191527", "stroke-width": "2.4", d: "M50-20A9 9 0 1 0 50-2 9 9 0 1 0 50-20Z" },
  ],
  build: { leg: [35, 35], arm: [26, 27], spine: 44, neck: 13, chains: [[0.8, -8, 6, 9, 0.5]], gap: 140, size: 1.04, hop: 10, drop: [58, -5, -0.4] },
  // f, b: the two ends of the hem, a finger above the ground
  poses: {
    idle:   pose(-4, -70, 0.03, 0.03, 38, -86, -0.95, 50, -14, -76, -13, 34, -92),
    coil:   pose(-16, -65, -0.14, 0.14, 40, -140, -1.95, 42, -14, -84, -13, 32, -88),
    dash:   pose(8, -67, 0.24, -0.1, 42, -146, -1.5, 38, -20, -100, -15, 48, -90),
    strike: pose(16, -62, 0.36, -0.2, 80, -84, 0.02, 60, -14, -94, -13, -36, -108),
    follow: pose(17, -60, 0.42, -0.22, 78, -66, 0.42, 60, -14, -96, -13, -40, -98),
    hit:    pose(-18, -68, -0.32, -0.2, 22, -104, -1.7, 40, -18, -76, -13, 24, -70),
    win:    pose(-4, -73, -0.04, 0, 35, -83, -1.62, 50, -15, -76, -14, 34, -92),
    fall:   pose(-16, -15, -1.47, -0.05, -20, -8, 0, 48, -42, 41, -1, -92, -8),
  },
  draw(c, S) { upright(this, c, S.r, () => {
    const { r, P, spine } = S, now = calm() ? 0 : this.clock, lie = clamp(-r.tilt / 1.45, 0, 1), t = this.state === "attack" ? this.t : -1, coat = P.robe, dim = "#4da274";
    const wind = lie > 0 ? 0 : clamp(-(((this.cloth[0] || [])[3] || {}).vx || 0) * 0.0016, -0.4, 1), low = (p) => (lie ? p.map((v, i) => (i % 2 ? Math.min(v, -2) : v)) : p);
    const breeze = Math.sin(now * 1.6) * 1.6 * (1 - lie);
    // the wisp of moonlight that carries her
    if (lie < 0.6) {
      const m = (r.fx + r.bx) / 2, w = ((r.fx - r.bx) / 2 + 12) * (1 - lie);
      if (this.mode === "ink") { c.globalAlpha = this.alpha * (0.3 + 0.06 * Math.sin(now * 2.1)); c.beginPath(); c.ellipse(m, -2, w + 13, 9, 0, 0, Math.PI * 2); c.fillStyle = "#e9ffe2"; c.fill(); c.globalAlpha = this.alpha; }
      for (const [u, l, h, k] of [[-0.86, 26, -6, 0], [-0.3, 34, -2.4, 2], [0.42, 38, -4.4, 4], [1.02, 22, -8, 1], [-1.2, 13, -11, 3]]) {
        const p = m + w * u + Math.sin(now * 0.9 + k) * 5, v = h + Math.sin(now * 1.5 + k) * 1.2, g = l * (1 - lie);
        this.flat(c, [[p - g, v], [p, v - 3.6, p + g, v], [p, v + 3, p - g, v]], k % 2 ? "#d9f7d2" : "#ffffff");
      }
    }
    /* wide sleeve: every robe shows its edge at the opening */
    const sleeve = (sx, to, len, cols, hand) => {
      const sh = spine(sx, 35), d = Math.hypot(to[0] - sh[0], to[1] - sh[1]), k = Math.min(1, 52.4 / (d || 1)), h = lerp2(sh, to, k), el = joint(sh[0], sh[1], h[0], h[1], 26, 27, h[0] < sh[0] ? -1 : 1);
      const l = Math.hypot(h[0] - el[0], h[1] - el[1]) || 1, u = [(h[0] - el[0]) / l, (h[1] - el[1]) / l], s = u[0] < 0 ? -1 : 1, n = [u[1] * s, -u[0] * s], e = lerp2(el, h, 0.74);
      const hang = len * (1 - lie * 0.55), back = -wind * 16 + breeze;
      cols.forEach((col, i) => {
        const j = cols.length - 1 - i, o = j * 3, top = [e[0] + n[0] * 8 + u[0] * o, e[1] + n[1] * 8 + u[1] * o], a = [e[0] + u[0] * o * 0.8 + back - 2 * s, e[1] + hang + o], b = [el[0] * 0.7 + sh[0] * 0.3 - s * (7 + j * 0.6) + back * 1.2, el[1] * 0.7 + sh[1] * 0.3 + hang * 0.92 + o];
        const pts = [[sh[0] - 9 * s, sh[1] - 1], [el[0] + n[0] * 11, el[1] + n[1] * 11, ...top], [(top[0] + a[0]) / 2 + 3 * s, (top[1] + a[1]) / 2, a[0], a[1] - 7], [a[0], a[1], a[0] - 7 * s, a[1]], [(a[0] + b[0]) / 2, a[1] + 4, b[0] + 6 * s, b[1]], [b[0], b[1], b[0] - s, b[1] - 8], [lerp(b[0], sh[0], 0.6) - 5 * s, lerp(b[1], sh[1], 0.6), sh[0] - 11 * s, sh[1] + 10]].map(low);
        this.shape(c, pts, col, j ? 2.6 : 3.8);
        if (!j) {
          this.flat(c, [[sh[0] - 9 * s, sh[1] + 9], [el[0] - 2 * s, el[1] + 14, lerp(e[0], a[0], 0.62), lerp(e[1], a[1], 0.62)], [a[0] - 2 * s, a[1] - 8], [a[0] - 2 * s, a[1] - 2, a[0] - 8 * s, a[1] - 1.6], [(a[0] + b[0]) / 2, a[1] + 2, b[0] + 6 * s, b[1] - 1.6], [lerp(b[0], sh[0], 0.6) - 3 * s, lerp(b[1], sh[1], 0.6), sh[0] - 9 * s, sh[1] + 9]].map(low), hand ? dim : "#1c5a47");
          if (hand) sprig((a[0] + b[0]) / 2 + 3 * s, (e[1] + a[1]) / 2 + 8, 0.9, "#d6f7c8");
        }
      });
      return h;
    };
    /* the pattern: three bamboo leaves under a small moon */
    const sprig = (x, y, k, col) => { if (lie > 0.5) y = Math.min(y, -14); for (const a of [0.5, 1.45, 2.4]) this.at(c, x, y, a, () => this.flat(c, [[2 * k, 0], [6 * k, -3.6 * k, 13 * k, 0], [6 * k, 3 * k, 2 * k, 0]], col)); dot(this, c, x, y - 4 * k, 2.2 * k, P.trim); };
    sleeve(-4, [r.ox, r.oy], 44, ["#d8d3b8", "#87b381", "#2b8059", "#34805f"], false);

    // twelve robes, one over the other, in a wide bell
    const A = [r.fx, r.fy], Z = [r.bx - wind * 12, r.by], sF = spine(15, 38), sB = spine(-14, 40), m = lerp2(A, Z, 0.5), q = lerp2(sF, sB, 0.5), nl = Math.hypot(q[0] - m[0], q[1] - m[1]) || 1, zl = Math.hypot(Z[0] - A[0], Z[1] - A[1]) || 1;
    const n = [(q[0] - m[0]) / nl, (q[1] - m[1]) / nl], z = [(Z[0] - A[0]) / zl, (Z[1] - A[1]) / zl], inn = Math.min(6.4, zl * 0.055);
    this.at(c, r.hx, 0, 0, () => {
      const own = (p) => low(p).map((v, i) => (i % 2 ? v : v - r.hx));
      for (let k = 0; k <= 6; k++) {
        const a = [A[0] + n[0] * 5 * k + z[0] * inn * k, A[1] + n[1] * 5 * k + z[1] * inn * k], b = [Z[0] + n[0] * 5 * k - z[0] * inn * 0.55 * k, Z[1] + n[1] * 5 * k - z[1] * inn * 0.55 * k], f = spine(15 - k * 2.7, 38 + Math.min(k, 3)), hem = [];
        for (let i = 1; i <= 5; i++) { const g = lerp2(a, b, (i - 0.5) / 5), e = lerp2(a, b, i / 5), w = i === 5 ? 0 : 2; hem.push([g[0] - n[0] * 7, g[1] - n[1] * 7, e[0] + n[0] * w, e[1] + n[1] * w]); }
        const cf = lerp2(f, a, 0.52), cb = lerp2(sB, b, 0.56), g = lerp(-9, 11, lie), gb = lerp(-15, 0, lie);
        this.shape(c, [f, [cf[0] - z[0] * g, cf[1] - z[1] * g, a[0], a[1]], ...hem, [cb[0] + z[0] * gb, cb[1] + z[1] * gb, sB[0], sB[1]], spine(-6, 46)].map(own), k < 6 ? LAYERS[k] : this.cel(-46, 0, 30, 0, dim, coat, 0.4), k < 6 ? 2.6 : 4);
        if (k === 6) {
          for (const [u, w] of [[0.34, 2.2], [0.66, 2.2]]) { const e = lerp2(a, b, u), s0 = lerp2(f, sB, u); this.line(c, [lerp2(s0, e, 0.4), [lerp(s0[0], e[0], 0.75), lerp(s0[1], e[1], 0.7), e[0] - n[0] * 2, e[1] - n[1] * 2]].map(own), dim, w); }
          const p1 = lerp2(lerp2(f, sB, 0.2), lerp2(a, b, 0.17), 0.72), p2 = lerp2(lerp2(f, sB, 0.5), lerp2(a, b, 0.5), 0.8); c.save(); c.translate(-r.hx, 0); sprig(p1[0], p1[1], 1, "#e9ffd8"); sprig(p2[0], p2[1], 0.9, "#e9ffd8"); c.restore();
        }
      }
    });
    // neck and the stacked collars
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-5, 40], [8, 40], [7, 54], [-4, 54]].map(([x, y]) => [x, -y]), "#d5c0c4", 3);
      this.flat(c, [[-3, -46], [11, -44], [10, -34]], P.skin);
      ["#175040", "#5bb277", "#e2f0b4", "#fff6da"].forEach((col, i) => this.shape(c, [[-9 + i * 2.5, -48], [-5 + i * 2.5, -50], [13 - i * 0.4, -33 - i * 2.6], [11 - i * 0.6, -29 - i * 2.6]], col, 1.8));
      this.shape(c, [[14, -45], [17, -42], [12, -31], [9.6, -34]], "#5bb277", 1.8);
    });

    // floor-long hair, tied once with white paper
    const H = S.head, sway = Math.sin(now * 1.3) * 2 * (1 - lie), back = lerp2(sB, Z, 0.5);
    const long = lie > 0 ? [[H[0] - 2, H[1] - 6 * (1 - lie)], lerp2([sB[0] - 2, sB[1]], [H[0] - 26, -9], lie), lerp2([back[0] - 4, back[1]], [H[0] - 46, -10], lie), lerp2(lerp2(sB, Z, 0.8), [H[0] - 66, -9], lie), lerp2([Z[0] - 4, Z[1] - 6], [H[0] - 88, -8], lie)]
      : [[H[0] - 4, H[1] - 6], [sB[0] + 2 - wind * 8, sB[1] + 2], [lerp(sB[0], Z[0], 0.27) + 5 - wind * 34 + sway * 0.4, lerp(sB[1], Z[1], 0.4) - wind * 14], [lerp(sB[0], Z[0], 0.5) + 7 - wind * 58 + sway, lerp(sB[1], Z[1], 0.72) - wind * 34], [lerp(sB[0], Z[0], 0.82) + 6 - wind * 70 + sway * 2, lerp(sB[1], Z[1], 0.96) - wind * 62]].map(([a, b]) => [a, Math.min(b, -11)]);
    const g = band(this, c, long, [9, 11, 13, 15, 14].map((w) => w * (1 - lie * 0.42)), P.helm, 3.8, true);
    if (this.mode === "ink") { for (const k of [0.3, 0.68]) { const s = long.map((p, i) => lerp2(g.L[i], g.R[i], k)); this.line(c, [s[1], ...soft(s.slice(1))], "#4a4270", 1.7); } }
    this.shape(c, [lerp2(g.L[2], g.L[3], 0.2), lerp2(g.R[2], g.R[3], 0.2), lerp2(g.R[2], g.R[3], 0.42), lerp2(g.L[2], g.L[3], 0.42)], "#f4fbff", 2.8);

    this.at(c, H[0] + 2, H[1], r.torso * lerp(0.35, 1, lie) + r.head, () => {
      const hair = P.helm; c.scale(1.14, 1.14);
      this.shape(c, [[-6, 18], [-19, 14, -19, -5], [-16, -23, 2, -22], [17, -20, 15, -4], [13, 8, 5, 16]], hair, 3.6);
      this.shape(c, [[-7, -9], [3, -17, 13, -10], [16, -3], [15, 5], [12, 12.4, 7, 14.4], [-1, 13, -6, 6]], this.cel(-7, 0, 16, 0, "#cbb8c8", P.skin, 0.3), 3.2);
      // brows painted high on the forehead, lowered lids, a very small smile
      this.flat(c, [[-2.4, -6.6], [0.6, -10.4, 5, -7.6], [1.6, -4.4, -2.4, -6.6]], "#6a5f7c"); this.flat(c, [[9.8, -7.8], [12.6, -10.4, 15, -7.4], [12.4, -4.8, 9.8, -7.8]], "#6a5f7c");
      const shut = lie > 0.4 || this.state === "hit" || (now % 4.1) > 3.96;
      if (shut) { this.line(c, [[-2.6, 1.4], [2, 4.4, 6.4, 1.8]], INK, 2.1); this.line(c, [[10.4, 1.8], [13, 4, 15.4, 1.4]], INK, 2); }
      else {
        this.flat(c, [[-2.8, 0.6], [2, -2.6, 6.8, 1], [2, 5, -2.8, 0.6]], "#fff"); this.flat(c, [[15.6, 0.6], [13, -2.4, 10, 1], [13, 4.6, 15.6, 0.6]], "#fff");
        dot(this, c, 3, 1.2, 2, "#2b8059"); dot(this, c, 13.2, 1.2, 1.8, "#2b8059"); dot(this, c, 3.2, 1.3, 1, INK); dot(this, c, 13.4, 1.3, 0.9, INK);
        this.line(c, [[-4.6, 2], [-2.8, 0.4], [2, -2.8, 6.6, -0.2]], INK, 1.9); this.line(c, [[10.2, -0.2], [13, -2.8, 15.8, 1.6]], INK, 1.8);
      }
      this.line(c, [[9, 3.6], [10.2, 6.4], [8.4, 6.8]], "#c09a9c", 1.4);
      this.flat(c, [[5.8, 9.6], [7.4, 8.4, 8.8, 9.2], [10.4, 8.2, 12, 9.2], [10.6, 12, 8.8, 11.8], [6.8, 11.8, 5.8, 9.6]], "#cf2247"); this.line(c, [[4.8, 9], [8.8, 10.8, 12.8, 8.6]], "#7a1230", 1.1);
      // parted hair, the lock before the ear cut straight
      this.shape(c, [[7, -20], [-9, -24, -13, -7], [-14, 6, -11, 21], [-3.4, 21], [-5, 6, -4, -4], [-2, -11, 8, -17], [15, -12, 15.4, 0], [18.6, -15, 7, -20.6]], this.cel(-13, 0, 10, 0, "#0e0b18", hair, 0.3), 3.2);
      this.line(c, [[-10, -9], [-5, -17, 3, -18.6]], "#5a5288", 2.4); this.line(c, [[-8.6, 4], [-9, 12, -7.8, 18]], "#4a4270", 1.6);
      // the moon in its diadem
      this.shape(c, [[-13, -12], [0, -23, 16, -13], [16, -9.6], [0, -19, -13, -8]], P.trim, 2.8);
      this.shape(c, [[-10, -36], [-10, -17, 5, -16.4], [20, -17, 21, -35], [17, -24, 5.4, -24], [-5, -24, -10, -36]], this.cel(-10, 0, 21, 0, "#a9b9d6", "#f4f9ff", 0.36), 3.2);
      this.ball(c, 5.6, -31.6, 6, "#fff0b0", 3); this.flat(c, [[2, -28], [6, -25.6, 9.6, -28.6], [6, -28, 2, -28]], "#d9b85a");
      for (const [x, y, k] of [[-13, -10, 3], [-10, -11, 2]]) { const w = sway * 0.4; this.line(c, [[x, y], [x - 1 + w, y + k * 6]], P.trim, 1.5); for (let i = 1; i <= k; i++) dot(this, c, x - 1 + w * i / k, y + i * 6, 2, i % 2 ? "#fff0b0" : "#dfe8f5"); }
    });
    const near = spine(2, 35), reach = Math.min(1, 52.4 / (Math.hypot(r.wx - near[0], r.wy - near[1]) || 1)), hand = lerp2(near, [r.wx, r.wy], reach);
    if (this.holds()) this.weapon(c, hand[0], hand[1], r.wa);
    this.handOn(c, sleeve(2, [r.wx, r.wy], 54, ["#fff6da", "#c5e6a0", "#5bb277", "#175040", coat], true), P.skin, 5);

    // the crescent leaves the fan, bamboo leaves whirl after it
    if (t > 0.17 && t < 0.52 && !calm()) {
      const grow = step(t, 0.17, 0.235), go = step(t, 0.235, 0.5), R = 60, from = -1.75, to = lerp(from + 0.4, 1.2, grow), O = [], I = [], M = [], N = 16;
      for (let i = 0; i <= N; i++) { const e = i / N, a = lerp(from, to, e) + 0.1, w = 27 * Math.sin(e * Math.PI) * (1 - go * 0.7), k = Math.cos(a), s = Math.sin(a), x = hand[0] - 2 + go * 14, y = hand[1]; O.push([x + k * R, y + s * R * 1.12]); I.push([x + k * (R - w), y + s * (R - w) * 1.12]); M.push([x + k * (R - w * 0.5), y + s * (R - w * 0.5) * 1.12]); }
      c.globalAlpha = this.alpha * (1 - go * go);
      this.shape(c, [...O, ...I.reverse()], "#c9f3c4", 3); this.flat(c, [...O, ...M.reverse()], "#ffffff");
      c.globalAlpha = this.alpha;
    }
    if (t > 0.14 && t < 0.62 && !calm()) [[30, -166, 150, 40, 3], [40, -26, 170, -40, 5], [64, -130, 130, -70, -4], [10, -52, 210, 20, 6], [80, -40, 70, -110, 3], [30, -100, 230, 90, -5]].forEach(([x, y, vx, vy, spin], i) => {
      const s = t - 0.14, k = Math.min(1, s / 0.05, (0.62 - t) / 0.12); leaf(this, c, x + vx * s * (1.6 - s), y + vy * s + 60 * s * s, i + spin * s * 2, k * (0.8 + (i % 3) * 0.16), i % 2 ? "#5bb277" : "#b9ec9c");
    });
  }); },
  weapon(c, x, y, a) {
    const s = this.state, t = this.t, open = s === "attack" ? Math.min(step(t, 0.15, 0.2), 1 - step(t, 0.6, 0.72)) : s === "win" ? step(t, 0.05, 0.3) : s === "defeat" ? 0.36 : 0, H = 0.07 + 0.88 * open, n = 8;
    this.at(c, x, y, a, () => {
      const P = (q, k) => [Math.cos(k) * q, Math.sin(k) * q], at = (i) => -H + 2 * H * i / n, face = [P(10, -H)], back = [];
      for (let i = 0; i <= n; i++) { face.push(P(46, at(i))); if (i < n) face.push(P(47.5, at(i + 0.5))); back.push(P(10, at(n - i))); }
      if (s !== "defeat") for (const [k, col] of [[-1, "#d3264a"], [1, this.palette.trim], [0, "#5bb277"]]) this.at(c, -3, 0, -a, () => this.line(c, [[0, 0], [k * 3 - 4, 10, k * 4 - 2, 22]], col, 2.4));
      this.shape(c, [P(-6, 0), P(12, -H - 0.12), P(12, H + 0.12)], "#d9b85a", 3);
      this.shape(c, [...face, ...back], "#fff6da", 3.8);
      if (this.mode === "ink") {
        for (let i = 0; i < n; i += 2) this.flat(c, [P(11, at(i)), P(45.6, at(i)), P(45.6, at(i + 1)), P(11, at(i + 1))], "#e2f0b4");
        if (open > 0.3) { const w = open; c.beginPath(); c.arc(...P(31, -H * 0.3), 8.6 * w, 0, Math.PI * 2); c.fillStyle = "#f0c95a"; c.fill(); this.flat(c, [P(16, H * 0.98), P(30, H * 0.3), P(24, H * 0.75), P(41, H * 0.5), P(28, H * 0.98)], "#2b8059"); }
        c.beginPath(); c.arc(0, 0, 44, -H, H); c.strokeStyle = "#2b8059"; c.lineWidth = 3; c.stroke();
        for (let i = 1; i < n; i++) this.line(c, [P(11, at(i)), P(45, at(i))], "#b99a58", 1.1);
      }
      this.ball(c, 0, 0, 2.8, "#f0d88a", 2.4);
    });
  },
});

/* ===== Tsurube-otoshi: a giant's head on a well rope, let down on whoever forgets to look up ===== */
defineFoe({
  id: "tsurube", level: "n3", temper: "heavy", name: "釣瓶", sub: "TSURUBE-OTOSHI · THE DROP HEAD", call: "IT", size: 1.08,
  intro: "Leaves fall quietly. This does not. It hangs above the path and waits for somebody too deep in their kanji to look up. It has seldom waited long.",
  colors: { foe: "#e0603a", deep: "#7a2412", glow: "#ffd9a8", slab: "#7c2614", under: "#17111f", name: "#fff0d6" },
  palette: { robe: "#b8431f", trim: "#ff9a4a", skin: "#f0946a", helm: "#5a1a18", crest: "#ffc25a", cloth: "#dcbf86" },
  crest: [
    { fill: "#dcbf86", stroke: "#3a1410", "stroke-width": "3", d: "M44-30H56V6H44Z" },
    { fill: "#8a2c18", d: "M50 100 36 92 24 98 24 84 8 84 14 70-6 62 8 52-10 36 8 32-6 12 14 14 8-8 28 2 34-14 44 0H56L66-14 72 2 92-8 86 14 106 12 92 32 110 36 92 52 106 62 86 70 92 84 76 84 76 98 64 92Z" },
    { fill: "#d9582a", d: "M50 92 34 84 24 82 22 68 10 58 18 46 8 32 22 26 20 8 36 12 50 2 64 12 80 8 78 26 92 32 82 46 90 58 78 68 76 82 66 84Z" },
    { fill: "#f0946a", d: "M20 42Q22 14 50 14 78 14 80 42 82 70 66 80 50 88 34 80 18 70 20 42Z" },
    { fill: "#a8452e", d: "M50 14Q78 14 80 42 82 70 66 80 58 85 50 85Z", opacity: ".5" },
    { fill: "#fffbe8", stroke: "#1c0f18", "stroke-width": "3", d: "M34 26A12 12 0 1 0 34 50 12 12 0 1 0 34 26ZM66 28A10.5 10.5 0 1 0 66 49 10.5 10.5 0 1 0 66 28Z" },
    { fill: "#1c0f18", d: "M37 35A4 4 0 1 0 37 43 4 4 0 1 0 37 35ZM63 35A3.6 3.6 0 1 0 63 42.4 3.6 3.6 0 1 0 63 35Z" },
    { fill: "#4a1412", d: "M12 16 30 18 48 32 46 37 32 27 16 26ZM88 16 70 18 52 32 54 37 68 27 84 26Z" },
    { fill: "#d8663f", stroke: "#1c0f18", "stroke-width": "2.4", d: "M43 48Q50 40 57 48 64 56 55 58H45Q36 56 43 48Z" },
    { fill: "#fff3d2", stroke: "#1c0f18", "stroke-width": "3.4", d: "M18 56Q50 66 82 56 78 82 50 82 22 82 18 56Z" },
    { fill: "#1c0f18", d: "M20 66Q50 74 80 66L79 69Q50 77 21 69ZM33 60H35.6L36.6 79H34ZM48.8 62H51.2V82H48.8ZM64.4 60H67L66 79H63.4Z" },
  ],
  build: { leg: [20, 20], arm: [20, 20], spine: 20, neck: 10, chains: [], gap: 76, size: 1.06, hop: 1 },
  // h: middle of the head · torso: its turn · jaw 0-1 · sq: squashed · slack: rope hangs loose · f, b: only for the shadow
  poses: {
    idle:   more({ jaw: 0.06, sq: 1, slack: 0 }, -8, -88, 0.03, 0, 30, -60, 0, 22, 0, -38, 0, 0, 0),
    coil:   more({ jaw: 0, sq: 0.93, slack: 0 }, -18, -140, 0.26, 0, 30, -60, 0, 0, 0, -30, 0, 0, 0),
    dash:   more({ jaw: 0.7, sq: 0.9, slack: 0 }, 12, -178, 0.1, 0, 30, -60, 0, 20, 0, -10, 0, 0, 0),
    strike: more({ jaw: 1, sq: 0.97, slack: 0.4 }, 28, -100, -0.34, 0, 30, -60, 0, 50, 0, -10, 0, 0, 0),
    follow: more({ jaw: 0.12, sq: 1.13, slack: 1 }, 10, -66, -0.12, 0, 30, -60, 0, 54, 0, -14, 0, 0, 0),
    hit:    more({ jaw: 0.5, sq: 0.96, slack: 0 }, -28, -92, -0.42, 0, 30, -60, 0, 0, 0, -54, 0, 0, 0),
    win:    more({ jaw: 0.55, sq: 1, slack: 0 }, -6, -92, -0.1, 0, 30, -60, 0, 24, 0, -36, 0, 0, 0),
    fall:   more({ jaw: 0.3, sq: 1, slack: 0 }, -20, -50, -1.3, 0, 30, -60, 0, 32, 0, -26, 0, 0, 0),
  },
  draw(c, S) { upright(this, c, S.r, () => {
    const { r, P } = S, now = calm() ? 0 : this.clock, dead = this.state === "defeat", t = this.t, hair = P.robe, night = P.helm, fire = P.trim, skin = P.skin, sdim = hexTint(skin, -0.38), hurt = this.state === "hit" || (dead && t > 0.1);
    const free = this.state === "idle" || this.state === "win", sw = Math.sin(now * 1.35) * (free ? step(t, 0, 0.6) : 1 - step(t, 0, 0.08)), laugh = this.state === "win" ? Math.abs(Math.sin(now * 6)) * step(t, 0, 0.3) : 0;
    let x = r.hx + sw * 7, y = r.hy - laugh * 4, a = r.torso - sw * 0.06, sq = r.sq, jaw = clamp(r.jaw + laugh * 0.3 + (free ? 0.02 * Math.sin(now * 2.6) : 0), 0, 1);
    if (dead) {                                 // the rope snaps, the head drops, bounces once and rolls over
      const d = step(t, 0.12, 0.3), b = step(t, 0.3, 0.5), e = easeInOut(step(t, 0.26, 0.86)), rock = Math.sin(step(t, 0.8, 0.95) * Math.PI) * 0.07;
      x = lerp(-22, -74, e); y = lerp(lerp(-92, -64, d * d), -53, e) - Math.sin(b * Math.PI) * 15; a = lerp(-0.3, -1.42, e) + rock; sq = 1 + Math.sin(step(t, 0.27, 0.38) * Math.PI) * 0.16; jaw = 0.42;
    }
    const cs = Math.cos(a), sn = Math.sin(a), out = (p) => [x + p[0] * sq * cs - p[1] / sq * sn, y + p[0] * sq * sn + p[1] / sq * cs];
    /* hair that would reach into the ground spreads on it instead */
    const floor = (p) => { const w = out(p); if (w[1] <= -3) return p; const u = w[0] - x + (w[0] < x ? -1 : 1) * (w[1] + 3) * 0.5, v = -3 - y; return [(u * cs + v * sn) / sq, (v * cs - u * sn) * sq]; };
    /* locks like single brush strokes, from angle a0 to a1; each one bent */
    const locks = (cx, cy, rx, ry, n, a0, a1, len, bend, seed) => {
      const at = (q, d) => floor([cx + Math.cos(q) * (rx + d), cy + Math.sin(q) * (ry + d)]), pts = [at(a0, 0)], s = (a1 - a0) / n;
      for (let i = 0; i < n; i++) {
        const q = a0 + s * i, l = len * (0.78 + 0.3 * Math.sin(i * 2.7 + seed) + 0.05 * Math.sin(now * 2.2 + i * 1.3 + seed)), w = bend + 0.03 * Math.sin(now * 1.7 + i + seed);
        pts.push([...at(q + s * 0.1 + w * 0.1, l * 0.62), ...at(q + s * 0.6 + w, l)], [...at(q + s * 0.95 + w * 0.4, l * 0.42), ...at(q + s, 0)]);
      }
      return pts;
    };
    // the rope: up into the dark between the stalks. It swings along when the head flies at the samurai
    const knot = out([-7, -72]), cord = (pts) => {
      this.path(c, pts, true); c.strokeStyle = this.mode === "ink" ? INK : this.mode === "rim" ? "#ffd48a" : "#ffffff"; c.lineWidth = 13; c.stroke();
      this.line(c, pts, "#a07a44", 7.6); if (this.mode === "ink") { c.save(); c.translate(0.9, 0); this.line(c, pts, P.cloth, 4.6); c.restore(); }
    };
    const twist = (p, q) => {                  // turns of the strands between two points
      if (this.mode !== "ink") return; const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.floor(L / 11), ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L;
      c.beginPath(); for (let i = 1; i < n; i++) { const m = [p[0] + ux * i * 11, p[1] + uy * i * 11]; c.moveTo(m[0] - uy * 3.6 - ux * 3, m[1] + ux * 3.6 - uy * 3); c.lineTo(m[0] + uy * 3.6 + ux * 3, m[1] - ux * 3.6 + uy * 3); } c.strokeStyle = "#6e4a26"; c.lineWidth = 2; c.stroke();
    };
    const top = [-this.offset(r) * 0.4 - 6, -660];
    if (!dead || t < 0.12) {
      const j = lerp2(knot, top, 0.3), k = r.slack * 26 * (1 + 0.2 * Math.sin(now * 9));
      if (k > 1) cord([knot, [knot[0] - k, knot[1] - 50, lerp(knot[0], j[0], 0.5), lerp(knot[1], j[1], 0.5)], [j[0] + k, lerp(knot[1], j[1], 0.8), ...j], top]); else { cord([knot, top]); }
      twist(k > 1 ? j : knot, top);
    } else if (t < 0.42) { const e = step(t, 0.12, 0.42), lo = [-8 + Math.sin(t * 40) * 12, -186 - e * e * 480]; cord([lo, [lo[0] + 14, lo[1] - 40, -6, lo[1] - 90], top]); }
    if (dead && t >= 0.12) {
      const e = step(t, 0.3, 0.8), end = lerp2([knot[0] - 6, knot[1] - 40], [knot[0] - 40, -7], e), m = lerp2([knot[0] + 6, knot[1] - 20], [knot[0] - 20, -4], e); cord([knot, [...m, ...end]]); twist(m, end);
      for (const k of [-0.5, 0, 0.5]) this.line(c, [end, [end[0] - 9 * e + k * 10 * (1 - e), end[1] - 8 * (1 - e) + k * 9 * e - 1]], P.cloth, 2.4);
    }
    // dust where it lands
    const land = this.state === "attack" ? step(t, 0.27, 0.56) : dead ? step(t, 0.3, 0.6) : 0;
    if (land > 0 && land < 1 && !calm()) for (const [k, q, h] of [[-1, 13, 7], [1, 11, 8], [-0.62, 9, 16], [0.7, 8, 17], [-1.25, 7, 3], [1.3, 7, 4]]) { c.globalAlpha = this.alpha * (1 - land); this.ball(c, x + k * (40 + land * 44), -4 - h * land * 1.6, q * (0.6 + land * 0.7), "#d9b08c", 2.6); }
    c.globalAlpha = this.alpha;

    this.at(c, x, y, a, () => {
      c.scale(sq, 1 / sq);
      const open = jaw * 0.62, J = [-30, 6], turn = (p) => { const k = Math.cos(open), s = Math.sin(open), o = []; for (let i = 0; i < p.length; i += 2) { const u = p[i] - J[0], v = p[i + 1] - J[1]; o.push(J[0] + u * k - v * s, J[1] + u * s + v * k + jaw * 5); } return o; };
      // the mane, in three strokes of ink: dark, red-brown, fire
      this.shape(c, locks(-5, -6, 47, 45, 13, -0.62, -4.25, 40, -0.2, 1), night, 4.6);
      this.shape(c, locks(-3, -5, 42, 41, 12, -0.7, -4.1, 32, -0.16, 4), hair, 3.4);
      this.flat(c, locks(-2, -4, 40, 39, 11, -0.85, -3.7, 19, -0.14, 7), "#dc5c26");
      // topknot, bound with the rope
      this.shape(c, [[-20, -44], [-16, -58, -12, -62], [-18, -76, -28, -80], [-14, -82, -7, -74], [-6, -86, 2, -92], [2, -80, 0, -72], [8, -80, 18, -80], [6, -72, 0, -60], [4, -54, 10, -46]], hair, 3.6);
      for (const [k, q] of [[-66, 0], [-59.5, 0.6], [-53, 1.4]]) this.shape(c, [[-14 - q, k - 2.4], [-6, k + 1.4, 3 + q, k - 3.4], [4 + q, k + 2], [-6, k + 6.6, -14 - q, k + 3.4]], P.cloth, 2.6);
      // beard and lower jaw move together
      const beard = (list) => list.map((p) => floor(turn(p)));
      const fix = (list) => list.map((p) => { const o = []; for (let i = 0; i < p.length; i += 2) o.push(...floor(turn([p[i], p[i + 1]]))); return o; });
      const brush = (rx, ry, n, a0, a1, len, bend, seed) => { const at = (q, d) => [2 + Math.cos(q) * (rx + d), 8 + Math.sin(q) * (ry + d)], s = (a1 - a0) / n, pts = [at(a0, 0)]; for (let i = 0; i < n; i++) { const q = a0 + s * i, l = len * (0.8 + 0.28 * Math.sin(i * 2.3 + seed) + 0.05 * Math.sin(now * 2 + i + seed)); pts.push([...at(q + s * 0.1, l * 0.6), ...at(q + s * 0.6 + bend, l)], [...at(q + s * 0.95, l * 0.4), ...at(q + s, 0)]); } return pts; };
      this.shape(c, fix(brush(42, 36, 9, 2.95, 0.12, 30, 0.12, 2)), night, 4.4);
      this.shape(c, fix(brush(40, 34, 8, 2.8, 0.2, 22, 0.1, 5)), hair, 3);
      this.shape(c, [turn([-36, 4]), turn([-38, 40, 0, 45]), turn([38, 48, 46, 12]), turn([8, 24, -36, 4])], sdim, 3.6);
      this.flat(c, [turn([-26, 26]), turn([-4, 43, 20, 39]), turn([40, 35, 44.6, 14]), turn([10, 26, -26, 26])], skin);
      // mouth
      const lip = (u) => lerp(-31, 47, u), roof = (u) => 7 + Math.sin(u * Math.PI) * 9 - u * 3, bed = (u) => 9 + Math.sin(u * Math.PI) * 22 - u * 2, N = 7;
      const up = [], dn = []; for (let i = 0; i <= 8; i++) { up.push([lip(i / 8), roof(i / 8)]); dn.push(turn([lip(i / 8), bed(i / 8)])); }
      const front = up[8], chin = dn[8]; this.shape(c, [...up, [lerp(front[0], chin[0], 0.5) - 7 * jaw, lerp(front[1], chin[1], 0.5), ...chin], ...dn.slice(0, 8).reverse()], "#5e0f14", 3.4);
      if (jaw > 0.2) this.shape(c, [turn([-14, 26]), turn([-8, 12 - jaw * 4, 14, 14 - jaw * 4]), turn([36, 12, 34, 20]), turn([10, 30, -14, 26])], "#e2546a", 2.6);
      const row = (edge, tip, map) => { const p = []; for (let i = 0; i < N; i++) { const u0 = (i + 0.5) / (N + 1), u1 = (i + 1.44) / (N + 1); p.push([map([lip(u0), edge(u0)]), map([lip(u0) + 1, tip(u0, i)]), map([lip(u1) - 1, tip(u1, i)]), map([lip(u1), edge(u1)])]); } for (const q of p) this.shape(c, q, "#fff3d2", 2.4); };
      row(bed, (u) => bed(u) - (bed(u) - roof(u)) * 0.52, turn);
      // ear with a ring
      this.shape(c, [[-30, -10], [-46, -26, dead ? -49 : -58, -24], [dead ? -48 : -54, -10, -46, 0], [-38, 10, -29, 6]], sdim, 3.6); this.line(c, [[-34, -7], [-44, -16, -50, -18]], tint(skin, -0.62), 2.2);
      if (this.mode === "ink") { c.beginPath(); c.arc(-42, 9, 5.4, 0, Math.PI * 2); c.strokeStyle = INK; c.lineWidth = 5.8; c.stroke(); c.strokeStyle = P.crest; c.lineWidth = 3; c.stroke(); }
      // skull
      const lipline = up.slice().reverse();
      this.shape(c, [[-36, 6], [-45, -16, -32, -34], [-16, -51, 12, -49], [40, -46, 45, -20], [51, -6, 48, 4], ...lipline], this.cel(-38, 6, 44, -10, sdim, skin, 0.33), 4);
      row(roof, (u, i) => roof(u) + (bed(u) - roof(u)) * 0.52, (p) => p);
      this.line(c, [[-36, 6], ...soft(up)], INK, 3);
      this.flat(c, [[14, -46], [36, -42, 41, -24], [32, -36, 14, -46]], tint(skin, 0.42));
      for (const [k, w] of [[-38, 12], [-32, 15]]) this.line(c, [[8 - w, k + 1], [10, k - 4, 9 + w, k + 1]], tint(skin, -0.5), 2.2);
      this.line(c, [[-28, 4], [-22, -2, -20, -8]], tint(skin, -0.5), 2.4); this.line(c, [[45, 2], [42, -3, 42, -8]], tint(skin, -0.5), 2.2);
      // tusks from below
      for (const [u, k] of [[-22, 1], [38, 1]]) this.shape(c, [turn([u - 4, 21]), turn([u - 4, 8, u + 1, -4 * k]), turn([u + 5, 8, u + 4.4, 21])], "#fffbe8", 2.8);
      // eyes, starting out of the skull
      const blink = !hurt && (now % 3.7) > 3.56, look = this.state === "attack" ? 2.4 : 1.2 * Math.sin(now * 0.9);
      for (const [u, v, q] of [[-7, -14, 14], [29, -15, 12]]) {
        this.ball(c, u, v, q, "#fffbe8", 3.8);
        if (this.mode === "ink") { c.beginPath(); c.arc(u, v, q - 2, 0.9, 2.9); c.strokeStyle = "#e9b3a0"; c.lineWidth = 3; c.stroke(); }
        if (hurt && !dead && u < 0) { dot(this, c, u + 1, v - 1, 2.6, INK); continue; }
        if (hurt) { for (const k of [-1, 1]) this.line(c, [[u - 6, v - 6 * k], [u + 6, v + 6 * k]], INK, 3.8); continue; }
        for (const [p, s] of [[-1, 0.4], [-0.9, -0.3]]) this.line(c, [[u + p * (q - 2), v + s * 8], [u + p * 6, v + s * 5]], "#d23a2a", 1.3);
        if (blink) { this.ball(c, u, v, q - 0.4, skin, 2); this.line(c, [[u - q + 2, v + 1], [u, v + 6, u + q - 2, v + 1]], INK, 2.8); }
        else { dot(this, c, u + 3 + look, v + 1.4, 5.4, "#e89a1e"); dot(this, c, u + 3.4 + look, v + 1.6, 3.2, INK); dot(this, c, u + 5 + look, v - 0.4, 1.3, "#fff"); }
      }
      // nose and brows
      this.shape(c, [[7, -12], [5, -4, -1, 0], [-6, 8, 5, 9], [12, 13, 20, 9], [29, 7, 23, -1], [18, -5, 17, -12]], this.cel(-3, 0, 25, 0, tint(skin, -0.25), "#e4714a", 0.4), 3);
      this.flat(c, [[2, 7], [6, 3, 10, 7], [6, 9, 2, 7]], INK); this.flat(c, [[14, 7.4], [18, 3.6, 21.6, 7], [18, 9, 14, 7.4]], INK); this.line(c, [[17, -7], [21, -4, 22, 0]], "#ffc09a", 2);
      const f = hurt ? 6 : 0;
      this.shape(c, [[9, -19 - f], [-2, -31, -16, -30 + f], [-24, -29, -32, -20 + f], [-29, -32, -34, -36], [-24, -35, -19, -39], [-10, -45, -8, -46], [-7, -38, -1, -36], [8, -33, 9, -19 - f]], night, 3); this.shape(c, [[16, -19 - f], [23, -31, 33, -28 + f], [39, -26, 47, -18 + f], [45, -29, 51, -33], [42, -33, 39, -38], [34, -43, 31, -45], [30, -37, 25, -35], [17, -32, 16, -19 - f]], night, 3);
      this.line(c, [[4, -26 - f * 0.5], [-6, -36, -18, -34]], "#dc5c26", 2.4); this.line(c, [[20, -26 - f * 0.5], [27, -36, 37, -32]], "#dc5c26", 2.4);
      // a thread of drool
      if (!dead && this.state !== "hit") { const k = (now * 0.45) % 1, p = turn([40, 22]); this.line(c, [p, [p[0], p[1] + 5 + k * 7]], "#d8f0ff", 2.4); dot(this, c, p[0], p[1] + 6 + k * 8, 2.4 * (1 - k * 0.4), "#d8f0ff"); }
      // bamboo leaves it picked up on the way down
      leaf(this, c, -40, -42, 0.7, 0.9, "#7fc46a"); leaf(this, c, -34, -50, 1.5, 0.75, "#4f9a56");
    });
  }); },
});
}
