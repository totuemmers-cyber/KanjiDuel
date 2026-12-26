/* ============================================================
   Kanji Duel — more N5 enemies: Daruma, Chōchin-obake, Hitotsume-kozō, Yamauba
   ============================================================ */
"use strict";
{
/* a soft tapering shape along a row of points; w = half widths */
const along = (pts, w) => {
  const L = [], R = [], n = pts.length;
  for (let j = 0; j < n; j++) {
    const a = pts[Math.max(0, j - 1)], b = pts[Math.min(n - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / d * w[j], ny = (b[0] - a[0]) / d * w[j];
    L.push([pts[j][0] + nx, pts[j][1] + ny]); R.push([pts[j][0] - nx, pts[j][1] - ny]);
  }
  return { L, R };
};
const soft = (list) => list.slice(1).map((p, j) => (j === list.length - 2 ? p : [p[0], p[1], (p[0] + list[j + 2][0]) / 2, (p[1] + list[j + 2][1]) / 2]));
const cross = (f, c, x, y, s, col, w) => { f.line(c, [[x - s, y - s], [x + s, y + s]], col, w); f.line(c, [[x + s, y - s], [x - s, y + s]], col, w); };
const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
const toward = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
/* long robe from the hips to just above the feet */
const skirt = (f, c, S, col, len, w) => {
  const { r, B, spine } = S, kn = joint(r.hx + 5, r.hy, r.fx, r.fy - 7, B.leg[0], B.leg[1], -1), kb = joint(r.hx - 5, r.hy, r.bx, r.by - 7, B.leg[0], B.leg[1], -1);
  const F = [r.fx + w * 0.8, r.fy - len], K = [r.bx - w, r.by - len], m = [(F[0] + K[0]) / 2, (F[1] + K[1]) / 2];
  const ink = tint(col, -0.6), a = spine(-w - 1, 6), b = spine(w + 1, 6);
  f.shape(c, [a, [kb[0] - w * 1.1, kb[1], K[0], K[1]], [toward(K, m, 0.5)[0], K[1] + 6, m[0], m[1] - 2], [toward(F, m, 0.5)[0], F[1] + 6, F[0], F[1]], [kn[0] + w * 1.15, kn[1], b[0], b[1]]],
    f.cel(-30, 0, 30, 0, tint(col, -0.36), col, 0.46));
  f.line(c, [spine(-4, 0), [kb[0] + 2, kb[1], K[0] + w * 0.8, K[1] + 1]], ink, 1.8);
  f.line(c, [spine(3, 0), [(kn[0] + kb[0]) / 2, kn[1], m[0], m[1] - 3]], ink, 1.8);
  f.line(c, [spine(9, 0), [kn[0] + 3, kn[1], F[0] - w * 0.8, F[1] + 2]], ink, 1.8);
  return { F, K, m };
};
/* arm in a wide hanging sleeve */
const sleeve = (f, c, S, sx, to, w, drop, col, skin, line) => {
  const { B, spine } = S, sh = spine(sx, B.spine - 7), [l1, l2] = B.arm, d = Math.hypot(to[0] - sh[0], to[1] - sh[1]), h = toward(sh, to, Math.min(1, (l1 + l2 - 0.5) / (d || 1)));
  const el = joint(sh[0], sh[1], h[0], h[1], l1, l2, 1), cuff = toward(el, h, 0.62);
  f.limb(c, el, h, w * 0.62, w * 0.48, skin);
  f.limb(c, sh, el, w, w * 0.95, col);
  const n = Math.hypot(h[0] - el[0], h[1] - el[1]) || 1, ux = (h[0] - el[0]) / n, uy = (h[1] - el[1]) / n, k = ux < 0 ? -1 : 1, nx = -uy * k, ny = ux * k;     // n = the underside
  const down = S.r.tilt < -0.6 ? [-1, 0.2] : [0, 1], e0 = [el[0] - nx * w - ux * 3, el[1] - ny * w - uy * 3], e1 = [cuff[0] - nx * w * 0.86, cuff[1] - ny * w * 0.86];
  const g0 = [el[0] + nx * w * 0.9 - ux * 6, el[1] + ny * w * 0.9 - uy * 6], g1 = [cuff[0] + ux * 3 + nx * w * 0.7 + down[0] * drop, cuff[1] + uy * 3 + ny * w * 0.7 + down[1] * drop];
  const own = (list) => list.map((p) => p.map((v, i) => v - el[i % 2]));
  f.at(c, el[0], el[1], 0, () => f.shape(c, own([e0, e1, [cuff[0] + ux * 5, cuff[1] + uy * 5, g1[0], g1[1]], [(g0[0] + g1[0]) / 2 + down[0] * drop * 0.35, (g0[1] + g1[1]) / 2 + down[1] * drop * 0.35, g0[0], g0[1]], [el[0] - ux * (w + 3), el[1] - uy * (w + 3), e0[0], e0[1]]]),
    f.cel(-10, 10, 12, -8, tint(col, -0.36), col, 0.42)));
  if (line) f.line(c, [toward(e1, g1, 0.08), toward(e1, g1, 0.92)], line, 2.6);
  return { sh, el, h };
};

/* ===== Daruma: papier-mâché that rolls ===== */
defineFoe({
  id: "daruma", level: "n5", temper: "heavy", name: "達磨", sub: "DARUMA · THE UNTOPPLED", call: "IT", size: 1.06,
  intro: "Seven times down, eight times up. Someone painted one eye, made a wish and never came back to paint the other. It has rolled up the pass to ask why.",
  colors: { foe: "#f6c63c", deep: "#8c5a10", glow: "#fff0b8", slab: "#b3182b", under: "#e0a52c", name: "#fff6e4" },
  palette: { robe: "#d3202f", trim: "#f3c13d", skin: "#e9cf9c", helm: "#1a1018", crest: "#f3c13d", cloth: "#d3202f" },
  crest: [
    { fill: "#c91d2d", d: "M50-4Q92-2 98 44 100 84 72 94H28Q0 84 2 44 8-2 50-4Z" },
    { fill: "#7d0f22", d: "M50-4Q92-2 98 44 100 84 72 94H50Z", opacity: ".55" },
    { fill: "#f3c13d", d: "M50 14Q86 12 88 44 86 74 50 76 14 74 12 44 14 12 50 14Z" },
    { fill: "#fbe3ba", d: "M50 19Q80 18 82 44 80 69 50 70 20 69 18 44 20 18 50 19Z" },
    { fill: "#1a1018", d: "M46 34Q34 14 12 26 24 28 24 38 34 30 46 40ZM54 34Q66 14 88 26 76 28 76 38 66 30 54 40Z" },
    { fill: "#fff", stroke: "#1a1018", "stroke-width": "3", d: "M33 37A10 10 0 1 0 33 57 10 10 0 1 0 33 37ZM67 37A10 10 0 1 0 67 57 10 10 0 1 0 67 37Z" },
    { fill: "#1a1018", d: "M65 42A5.6 5.6 0 1 0 65 53.2 5.6 5.6 0 1 0 65 42Z" },
    { fill: "#1a1018", d: "M50 58Q36 52 20 60 26 62 24 70 36 64 50 68 64 64 76 70 74 62 80 60 64 52 50 58Z" },
    { fill: "#a01525", d: "M38 68Q50 64 62 68 58 75 50 75 42 75 38 68Z" },
    { fill: "none", stroke: "#f3c13d", "stroke-width": "4", d: "M20 88Q24 76 36 82M80 88Q76 76 64 82M50 80V92" },
  ],
  build: { leg: [17, 18], arm: [25, 26], spine: 7, neck: 0, chains: [], gap: 92, size: 1.06, hop: 20 },
  // hx, hy: middle of the ball · w and o: the fists seen from there, turning with the ball · head: 1 = limbs drawn in · wa: squash
  poses: {
    idle:   pose(-14, -80, 0.04, 0, 34, 34, 0, 16, 0, -44, 0, 68, 0, 0),
    coil:   pose(-26, -72, -0.62, 0, 16, 40, 0.05, 6, 0, -48, 0, 56, -26, 0),
    dash:   pose(4, -66, 4.3, 1, 4, 24, -0.06, 22, -6, -22, -6, 46, 6, 0),
    strike: pose(18, -72, 6.72, 0.5, 10, 38, 0.11, 34, -6, -38, 0, 40, 40, 0),
    follow: pose(12, -74, 6.62, 0, 0, 44, 0.02, 34, 0, -40, 0, 36, 46, 0),
    hit:    pose(-22, -78, -0.5, 0, -2, 58, 0.03, 18, -8, -46, 0, 62, -34, 0),
    win:    pose(-8, -86, -0.1, 0, 22, 42, -0.02, 20, 0, -38, 0, 58, -46, 0),
    fall:   pose(43, -84, -0.06, 0, 8, 56, 0, 62, -14, 22, -8, 78, 22, 0),
  },
  draw(c, S) {
    const { r, P, B } = S, red = P.robe, dim = hexTint(red, -0.42), gold = P.trim, paper = P.skin, shade = hexTint(paper, -0.34), hurt = this.state === "hit" || !this.holds();
    const a = calm() ? Math.min(r.torso, 0.45) : r.torso, sin = Math.sin(a), cos = Math.cos(a), tuck = clamp(Math.max(r.head, (1 - cos) * 1.8 - 0.35), 0, 1);
    const on = (x, y) => [r.hx + cos * x - sin * y, r.hy + sin * x + cos * y];
    const leg = (fx, fy, col, side) => {
      if (tuck > 0.85) return;
      const hip = on(side * 23 - 2, 42), f = toward([fx, fy - 8], on(side * 23, 46), tuck), kn = joint(hip[0], hip[1], f[0], f[1], B.leg[0], B.leg[1], -1);
      this.limb(c, hip, kn, 13, 11, col); this.limb(c, kn, f, 11, 9, col, 1.1);
      this.shape(c, [[f[0] - 11, f[1] - 2], [f[0] - 12, f[1] + 8], [f[0] + 19, f[1] + 8], [f[0] + 20, f[1] - 3, f[0] + 7, f[1] - 6]], col);
      for (const x of [8, 14]) this.line(c, [[f[0] + x, f[1] + 7], [f[0] + x - 1, f[1] + 2]], tint(paper, -0.6), 1.8);
    };
    const arm = (x, y, to, col) => {
      const sh = on(x, y); if (tuck > 0.85) return null;
      const t = toward(on(to[0], to[1]), sh, tuck), d = Math.hypot(t[0] - sh[0], t[1] - sh[1]), h = toward(sh, t, Math.min(1, 50 / (d || 1))), el = joint(sh[0], sh[1], h[0], h[1], B.arm[0], B.arm[1], 1);
      this.limb(c, sh, el, 11, 9.5, col); this.limb(c, el, h, 11, 8, col, 1.2);
      const q = toward(el, h, 0.62), p = toward(el, h, 0.8);
      this.limb(c, q, p, 9.6, 9.2, gold, 1);
      this.ball(c, h[0], h[1], 11, col);
      const v = Math.atan2(h[1] - el[1], h[0] - el[0]);
      this.at(c, h[0], h[1], v, () => { for (const k of [-4.6, 0, 4.6]) this.line(c, [[3, k], [8.5, k * 0.9]], tint(paper, -0.6), 1.9); });
    };
    /* where a limb has burst through the shell */
    const hole = (x, y, s) => {
      const ring = (q, j) => Array.from({ length: 12 }, (_, i) => { const b = i * Math.PI / 6 + 0.2, l = s * q * (i % 2 ? 1 : j); return [x + Math.cos(b) * l, y + Math.sin(b) * l]; });
      this.shape(c, ring(1.28, 0.72), "#fff0cf", 2.8); this.flat(c, ring(0.92, 0.8), "#3a0b16");
    };
    arm(40, 6, [r.ox, r.oy], shade);
    leg(r.bx, r.by, shade, -1); leg(r.fx, r.fy, paper, 1);
    this.at(c, r.hx, r.hy, a, () => {
      c.scale(1 - r.wa, 1 + r.wa);
      const shell = [[-38, 50], [-66, 34, -61, -8], [-55, -60, 2, -63], [58, -60, 62, -8], [66, 34, 40, 50], [0, 60, -38, 50]];
      this.shape(c, shell, this.cel(-60, 14, 60, -14, dim, red, 0.36), 5);
      this.flat(c, [[-30, -48], [-14, -59, 6, -58], [-12, -53, -26, -42]], tint(red, 0.42));
      this.flat(c, [[57, -4], [61, 30, 38, 46], [52, 24, 51, -2]], tint(red, 0.22));
      // gold brushwork
      for (const [x, y, k] of [[-40, -28, 1], [-48, 2, 1]]) this.line(c, [[x + 14, y - 12], [x - 6, y - 14, x - 5, y + 2], [x - 2, y + 12, x + 7, y + 6], [x + 11, y - 2, x + 3, y - 3]], tint(gold, -0.12), 3.4 * k);
      this.line(c, [[-44, 40], [-8, 50, 8, 38]], gold, 3.4);
      this.line(c, [[52, 28], [44, 48, 30, 38], [26, 30, 34, 27], [42, 28, 38, 34]], gold, 3.4);
      this.line(c, [[14, 26], [15, 51]], gold, 3.2); this.line(c, [[22, 26], [24, 50]], gold, 3.2);
      // face
      this.shape(c, [[-23, -14], [-24, -48, 17, -49], [57, -48, 58, -15], [58, 21, 18, 22], [-22, 21, -23, -14]], this.cel(-23, 0, 58, 0, "#b97a1e", gold, 0.3), 3.6);
      this.shape(c, [[-17, -14], [-18, -42, 17, -43], [51, -42, 52, -15], [52, 15, 18, 16], [-16, 15, -17, -14]], this.cel(-17, 0, 52, 0, "#d9a878", "#fde6bf", 0.28), 2.8);
      const eye = (x, y, w, h) => { c.beginPath(); c.ellipse(x, y, w, h, 0, 0, Math.PI * 2); this.shape(c, null, "#fffdf4", 3); };
      eye(3, -14, 11.5, 11.5); eye(36, -14, 10, 11);
      if (hurt) cross(this, c, 3, -14, 5, INK, 3.4); else { dot(this, c, 7, -13, 6.4, INK); dot(this, c, 9, -15.6, 1.9, "#fff"); }
      this.line(c, [[31, -10], [36, -6, 41, -10]], "#cbb9a0", 1.6);
      // brows like cranes
      this.flat(c, [[18, -20], [4, -38, -15, -35], [-20, -30, -16, -25], [-14, -29, -8, -28], [-10, -25, -10, -21], [2, -31, 16, -14]], INK);
      this.flat(c, [[22, -20], [33, -38, 48, -34], [53, -28, 50, -24], [48, -28, 43, -28], [45, -24, 45, -21], [34, -30, 23, -14]], INK);
      // nose, mouth, whiskers
      this.line(c, [[16, -8], [13, -1, 20, 0], [27, 0, 24, -7]], "#8c4a26", 2.6);
      this.shape(c, [[6, 7], [19, 1, 33, 7], [30, 15, 19, 15], [8, 15, 6, 7]], "#7d1020", 2.6);
      this.flat(c, [[10, 6.6], [19, 3.4, 29, 6.6], [27, 9.4], [12, 9.4]], "#fffdf4");
      this.flat(c, [[18, 3], [4, -3, -9, 0], [-17, 2, -15, 9], [-12, 5, -7, 7], [-10, 11, -5, 14], [-3, 5, 7, 8], [12, 4, 18, 3]], INK);
      this.flat(c, [[21, 3], [34, -3, 44, 0], [52, 2, 49, 9], [47, 5, 43, 7], [45, 11, 40, 14], [39, 5, 32, 8], [26, 4, 21, 3]], INK);
      // cracks
      this.line(c, [[-20, -56], [-24, -46], [-18, -42], [-23, -36]], "#5a0a1a", 2.2);
      hole(-28, 18, 15);
    });
    arm(-28, 18, [r.wx, r.wy], paper);
  },
});

/* ===== Chōchin-obake: an old lantern flung from its broken pole ===== */
defineFoe({
  id: "chochin", level: "n5", temper: "quick", name: "提灯", sub: "CHŌCHIN · THE HUNGRY LANTERN", call: "IT", size: 1.05,
  intro: "It lit this pass for ninety-nine years, and nobody ever thanked it. On the hundredth night the old paper lantern tore itself a mouth. It is starving.",
  colors: { foe: "#ff8f2e", deep: "#8a3a08", glow: "#ffe0a6", slab: "#2b2320", under: "#d9661a", name: "#ffd58a" },
  palette: { robe: "#ff9d3a", trim: "#fff0b4", skin: "#ffc468", helm: "#241820", crest: "#ffd45a", cloth: "#e2436b" },
  crest: [
    { fill: "#ffd45a", d: "M50-14Q36-4 38 8H62Q66-4 56-8 56-2 52-2 54-8 50-14Z" },
    { fill: "#241820", d: "M30 4H70V16H30ZM32 88H68V98H32Z" },
    { fill: "#fff0b4", d: "M14 44H86V74H14Z" },
    { fill: "#ffa443", d: "M30 14H70Q92 28 90 54L82 48 74 60 66 48 58 62 50 49 42 62 34 48 26 60 18 48 10 54Q8 28 30 14Z" },
    { fill: "#b5480f", d: "M50 14H70Q92 28 90 54L82 48 74 60 66 48 58 62 50 49Z", opacity: ".5" },
    { fill: "#e07a22", d: "M12 66 20 74 28 66 36 76 44 70H58L66 76 74 66 80 74 88 66Q86 84 68 90H32Q14 84 12 66Z" },
    { fill: "#fffaf0", stroke: "#241820", "stroke-width": "3", d: "M32 22A11 11 0 1 0 32 44 11 11 0 1 0 32 22ZM69 25A8.6 8.6 0 1 0 69 42 8.6 8.6 0 1 0 69 25Z" },
    { fill: "#241820", d: "M35 28A5 5 0 1 0 35 38 5 5 0 1 0 35 28ZM66 30A4 4 0 1 0 66 38 4 4 0 1 0 66 30ZM16 18 46 28 45 33 16 24ZM84 20 56 28 57 33 84 26Z" },
    { fill: "#e2436b", stroke: "#241820", "stroke-width": "2.6", d: "M42 58H60Q60 78 68 88 66 104 52 100 40 92 42 58Z" },
  ],
  build: { leg: [20, 20], arm: [20, 20], spine: 40, neck: 0, chains: [[0, -8, 7, 9, 0.75]], gap: 118, size: 1.02, hop: 34 },
  // h: ring of the lantern, torso: its tilt · w: tip of the pole, wa: its bend · b: foot of the pole · f: only for the shadow · head: direction of the tongue · ox: how far open 0-100 · oy: length of the tongue
  poses: {
    idle:   pose(6, -142, 0.04, 0.95, -8, -166, -12, 6, 0, -44, 0, 34, 42, 0),
    coil:   pose(-54, -128, 0.62, 1.3, -62, -152, 34, -20, 0, -34, 0, 8, 14, 0),
    dash:   pose(10, -166, 0.3, 0.6, -14, -176, -44, 20, -26, -22, -26, 70, 30, 0),
    strike: pose(66, -134, 0.12, 0.15, 24, -150, -34, 50, 0, -26, 0, 100, 48, 0),
    follow: pose(68, -122, 0.34, 0.5, 26, -138, -26, 50, 0, -26, 0, 14, 40, 0),
    hit:    pose(-34, -148, 0.42, -0.5, -30, -168, 14, -4, 0, -42, 0, 80, 40, 0),
    win:    pose(8, -148, -0.16, 0.2, -6, -168, -10, 6, 0, -38, 0, 70, 50, 0),
    fall:   pose(32, -140, -0.1, 0.1, 18, -166, -14, 10, 0, -2, -4, 46, 44, 0),
  },
  draw(c, S) {
    const { r, P } = S, holds = this.holds(), hurt = this.state === "hit" || !holds, still = calm(), lit = holds, open = clamp(r.ox / 100, 0, 1) * 0.62;
    const paper = lit ? P.skin : "#b98f62", dim = lit ? "#d2661e" : "#6d4a3a", cap = P.helm, a = r.torso, sin = Math.sin(a), cos = Math.cos(a), flick = still ? 0 : Math.sin(this.clock * 9) * 2 + Math.sin(this.clock * 5.3) * 1.5;
    const world = (x, y) => [r.hx + cos * x - sin * y, r.hy + sin * x + cos * y];
    // the pole, snapped off at the foot
    const foot = [r.bx, r.by], tip = [r.wx, r.wy], bend = [r.bx + r.wa, r.by + (r.wy - r.by) * 1.12], pts = [], w = [];
    for (let i = 0; i <= 9; i++) { const t = i / 9, u = 1 - t; pts.push([0, 1].map((k) => u * u * foot[k] + 2 * u * t * bend[k] + t * t * tip[k])); w.push(5.4 - 2.6 * t); }
    if (this.mode === "ink" && lit) { const m = world(2, 48); for (const [rad, al] of [[74, 0.12], [56, 0.16]]) { c.globalAlpha = this.alpha * al; dot(this, c, m[0], m[1], rad, "#ffd873"); } c.globalAlpha = this.alpha; }
    this.ribbon(c, S, 0, 9, 13, "#3d5a80", "#22345a", true);
    const Q = along(pts, w), back = Q.R.slice().reverse();
    this.shape(c, [Q.L[0], ...soft(Q.L), back[0], ...soft(back), [foot[0] + 9, foot[1] - 6], [foot[0] + 4, foot[1] - 5], [foot[0] + 1, foot[1]], [foot[0] - 3, foot[1] - 7], [foot[0] - 8, foot[1] - 3]], this.cel(-60, 0, 30, 0, "#6d4526", "#a8743c", 0.4), 3.8);
    for (const i of [2, 4, 6, 8]) this.line(c, [Q.L[i], Q.R[i]], "#4a2c18", 2.6);
    this.line(c, [Q.L[3], Q.R[3]], "#efe0b4", 4.4); this.line(c, [toward(Q.L[3], Q.L[4], 0.3), toward(Q.R[3], Q.R[4], 0.3)], "#efe0b4", 3);
    // the cord
    const ring = world(0, -9), sag = Math.max(0, 14 - Math.hypot(ring[0] - tip[0], ring[1] - tip[1]) * 0.3);
    const cord = [tip, [(ring[0] + tip[0]) / 2, (ring[1] + tip[1]) / 2 + sag, ring[0], ring[1]]];
    this.path(c, cord, true); c.strokeStyle = this.mode === "ink" ? INK : this.mode === "rim" ? "#ffd48a" : "#ffffff"; c.lineWidth = 6; c.stroke(); this.line(c, cord, "#efe0b4", 2.4);
    this.ball(c, tip[0], tip[1], 4, "#efe0b4", 3);
    const gape = open * 14, jaw = (x, y) => { const s = Math.sin(open), k = Math.cos(open); return [-33 + (x + 33) * k - (y - 50) * s, 50 + gape + (x + 33) * s + (y - 50) * k]; };
    this.at(c, r.hx, r.hy, a, () => {
      // flame above, light within
      if (lit) {
        this.shape(c, [[-13, 6], [-24, -8, -15 - flick, -26], [-9, -16, -5, -18], [-6, -30, 5 - flick, -40 - flick], [4, -24, 11, -20], [14, -24, 15 - flick * 0.6, -28], [22, -10, 13, 6]], "#ff7a1f", 3.4);
        this.flat(c, [[-8, 6], [-13, -8, -5, -12], [0, -14, 2 - flick * 0.5, -24], [6, -12, 9, -10], [12, -2, 8, 6]], "#ffe07a");
      }
      this.shape(c, [[-9, 0], [-9, -11, 0, -11], [9, -11, 9, 0], [5, 0], [5, -7, 0, -7], [-5, -7, -5, 0]], "#6f6580", 2.6);
      this.shape(c, [[-30, 40], [32, 38], jaw(32, 60), jaw(-28, 62)], lit ? "#6e1420" : "#3a2226", 3.4);
      if (lit) this.flat(c, [[-28, 44], [-10, 46], jaw(-10, 58), jaw(-28, 60)], "#ffb52e");
    });
    // lower half
    this.at(c, ...world(-33, 50 + gape), a + open, () => {
      c.translate(33, -50);
      this.line(c, [[0, 98], [0, 106]], INK, 5);
      this.shape(c, [[-5, 104], [5, 104], [8, 122], [3, 119], [0, 124], [-3, 119], [-8, 122]], P.cloth, 3);
      this.shape(c, [[-33, 50], [-27, 45], [-20, 54], [-12, 45], [-4, 55], [5, 46], [13, 55], [21, 46], [28, 54], [34, 47], [36, 78, 17, 91], [-17, 91], [-35, 80, -33, 50]], this.cel(-33, 0, 34, 0, dim, paper, 0.36), 4);
      for (const y of [62, 71, 80]) this.line(c, [[-33 + (y - 60) * 0.32, y], [0, y + 6, 33 - (y - 60) * 0.3, y]], tint(dim, -0.3), 1.9);
      this.shape(c, [[-18, 89], [0, 94, 18, 89], [18, 98], [0, 103, -18, 98]], cap, 3.6);
    });
    // tongue
    const m0 = world(-4, 60), wag = still || !holds ? 0 : Math.sin(this.clock * 3.3) * 0.12, len = r.oy + 24, a0 = a + 0.25 + open * 0.4, a1 = r.head + wag;
    const p1 = [m0[0] + Math.cos(a0) * len * 0.55, m0[1] + Math.sin(a0) * len * 0.55], end = [p1[0] + Math.cos(a1) * len * 0.62, p1[1] + Math.sin(a1) * len * 0.62], T = [], tw = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8, u = 1 - t; T.push([0, 1].map((k) => u * u * m0[k] + 2 * u * t * p1[k] + t * t * end[k])); tw.push(6 + 3 * t - (i === 8 ? 3.4 : 0)); }
    const E = along(T, tw), er = E.R.slice().reverse(), nib = [end[0] + Math.cos(a1) * 9, end[1] + Math.sin(a1) * 9];
    this.shape(c, [E.L[0], ...soft(E.L), [nib[0], nib[1], ...er[0]], ...soft(er)], P.cloth, 3.6);
    this.line(c, [T[1], ...soft(T.slice(1, 8))], "#8a1c44", 2);
    // upper half with the face
    this.at(c, r.hx, r.hy, a, () => {
      this.shape(c, [[-17, 8], [-37, 22, -34, 50], [-26, 45], [-19, 57], [-11, 46], [-3, 59], [5, 47], [13, 60], [20, 47], [27, 57], [35, 47], [37, 20, 17, 8]], this.cel(-34, 0, 35, 0, dim, paper, 0.36), 4);
      this.flat(c, [[20, 12], [34, 24, 32.6, 44], [28, 46], [28, 24, 14, 12]], tint(paper, 0.45));
      for (const y of [17, 26, 35, 43]) this.line(c, [[-25 - (y - 17) * 0.32, y], [0, y + 6, 26 + (y - 17) * 0.3, y]], tint(dim, -0.3), 1.9);
      // a burnt hole and a patch
      this.shape(c, [[-27, 28], [-18, 26], [-17, 36], [-26, 38]], "#e9d2a0", 2.4);
      this.shape(c, [[-19, 0], [0, 5, 19, 0], [19, 9], [0, 15, -19, 9]], cap, 3.6);
      this.line(c, [[-16, 5], [0, 10, 16, 5]], "#6f5a78", 2);
      if (hurt) { cross(this, c, 4, 30, 6, INK, 3.6); cross(this, c, 25, 29, 4.6, INK, 3.4); }
      else {
        this.ball(c, 3, 30, 10.5, "#fffaf0", 3.2); this.ball(c, 25, 29, 7.6, "#fffaf0", 3);
        dot(this, c, 7, 31, 5.8, "#c22338"); dot(this, c, 8, 31, 3.4, INK); dot(this, c, 27, 30, 4.4, "#c22338"); dot(this, c, 28, 30, 2.6, INK); dot(this, c, 9, 29, 1.3, "#fff");
        this.shape(c, [[-10, 21], [2, 15, 16, 27], [6, 23, -10, 26]], dim, 2.8); this.shape(c, [[34, 21], [25, 17, 18, 27], [25, 24, 34, 25]], dim, 2.8);
      }
    });
  },
});

/* ===== Hitotsume-kozō: the one-eyed novice and his broom ===== */
defineFoe({
  id: "kozo", level: "n5", temper: "steady", name: "小僧", sub: "KOZŌ · THE ONE-EYED NOVICE", call: "HIM", size: 1.08,
  intro: "They only sent him out for tofu. One great eye, one borrowed broom and no wish to go home: the smallest monk of the pass sweeps travellers right off it.",
  colors: { foe: "#4cc6d6", deep: "#17636f", glow: "#d2f8fb", slab: "#0f5560", under: "#e39a2e", name: "#fff6e4" },
  palette: { robe: "#2f95a3", trim: "#e8a63a", skin: "#f3cca0", helm: "#143c48", crest: "#e8a63a", cloth: "#e8a63a" },
  crest: [
    { fill: "#d9b066", d: "M50-14 112 46Q50 24-12 46Z" },
    { fill: "#8f6a33", d: "M50-14 112 46Q82 36 50 35Z", opacity: ".6" },
    { fill: "#2f95a3", d: "M4 100 24 80Q50 92 76 80L96 100Z" },
    { fill: "#f3cca0", d: "M10 54Q4 44 12 42 14 14 50 12 86 14 88 42 96 44 90 54 92 58 86 60 80 88 50 90 20 88 14 60 8 58 10 54Z" },
    { fill: "#a9bcc2", d: "M14 38Q18 12 50 11 82 12 86 38 70 24 50 24 30 24 14 38Z" },
    { fill: "#fffdf4", stroke: "#140d1c", "stroke-width": "4", d: "M50 28A19 19 0 1 0 50 66 19 19 0 1 0 50 28Z" },
    { fill: "#1f7f92", d: "M50 35A12 12 0 1 0 50 59 12 12 0 1 0 50 35Z" },
    { fill: "#140d1c", d: "M50 40A7 7 0 1 0 50 54 7 7 0 1 0 50 40ZM24 32Q50 14 76 32L72 38Q50 24 28 38Z" },
    { fill: "#fff", d: "M55 39A3.4 3.4 0 1 0 55 46 3.4 3.4 0 1 0 55 39Z" },
    { fill: "#5a1520", stroke: "#140d1c", "stroke-width": "2.6", d: "M28 68Q50 76 72 68 68 84 50 84 32 84 28 68Z" },
    { fill: "#f0607c", d: "M48 78Q58 72 66 77L66 88Q58 96 51 88Z" },
  ],
  build: { leg: [21, 22], arm: [23, 24], spine: 36, neck: 19, chains: [], gap: 122, size: 1.08, hop: 22, drop: [34, -10, 0.03] },
  // ox: how far along the broom the other hand holds it
  poses: {
    idle:   pose(-10, -38, 0.12, 0.02, 12, -62, 0.42, 18, 0, -34, 0, 24, 0),
    coil:   pose(-18, -31, -0.05, 0.12, -10, -48, 2.72, 20, 0, -40, 0, 16, 0),
    dash:   pose(8, -40, 0.5, -0.2, -4, -56, 2.5, 36, -14, -36, -14, 14, 0),
    strike: pose(10, -34, 0.3, -0.1, 32, -58, -0.12, 38, 0, -40, 0, 20, 0),
    follow: pose(8, -36, 0.05, -0.12, 32, -66, -0.8, 38, 0, -38, 0, 18, 0),
    hit:    pose(-18, -38, -0.45, -0.3, 6, -76, -0.4, 20, -8, -36, 0, 18, 0),
    win:    pose(-6, -42, -0.06, -0.08, -4, -64, -2.2, 14, 0, -24, 0, 34, -72),
    fall:   pose(32, -46, 0.02, -0.05, 37, -66, 0, 34, -8, 18, -2, 44, -96),
  },
  draw(c, S) {
    const { r, P, B, spine } = S, robe = P.robe, dark = hexTint(robe, -0.36), skin = P.skin, dim = hexTint(skin, -0.32), holds = this.holds(), hurt = this.state === "hit" || !holds, won = this.state === "win";
    const shin = (fx, fy, col, side) => {
      const hip = [r.hx + side * 5, r.hy], kn = joint(hip[0], hip[1], fx, fy - 9, B.leg[0], B.leg[1], -1);
      this.limb(c, kn, [fx, fy - 9], 6.4, 4.6, col, 1.15);
      this.shape(c, [[fx - 7, fy - 12], [fx - 8, fy - 6], [fx + 13, fy - 6], [fx + 13, fy - 11, fx + 4, fy - 14]], "#f4ead2", 3.2);
      for (const x of [-6, 6]) this.shape(c, [[fx + x, fy - 4], [fx + x + 5, fy - 4], [fx + x + 5, fy], [fx + x, fy]], "#7a4a2a", 2.8);
      this.shape(c, [[fx - 11, fy - 7], [fx + 16, fy - 7], [fx + 15, fy - 3], [fx - 10, fy - 3]], "#c98f52", 3);
    };
    const low = Math.asin(clamp((-r.wy - r.lift - 14) / 108, 0.1, 0.98));
    if (holds && !won && Math.sin(r.wa) > Math.sin(low)) r.wa = Math.cos(r.wa) > 0 ? low : Math.PI - low;      // the bristles sweep the ground, not through it
    const far = won || !holds ? [r.ox, r.oy] : [r.wx + Math.cos(r.wa) * r.ox, r.wy + Math.sin(r.wa) * r.ox];
    // the great straw hat on his back
    this.at(c, ...spine(-15, 25), r.torso + 0.12, () => {
      this.shape(c, [[4, -37], [-14, -26, -35, -4], [-37, 2, -33, 6], [-14, 26, 6, 36], [12, 0, 4, -37]], this.cel(-20, 26, -8, -20, "#96702f", "#e0ba70", 0.45), 4);
      this.line(c, [[0, -33], [7, 0, 2, 32]], "#8a6230", 2);
      for (const [x, y] of [[-1, -24], [2, -10], [3, 6], [1, 22]]) this.line(c, [[-34, 1], [x, y]], "#8a6230", 1.6);
    });
    const fa = sleeve(this, c, S, -5, far, 8.5, 15, dark, dim, tint(P.trim, -0.35));
    if (won || !holds) this.handOn(c, fa.h, dim, 5.4);
    if (won) this.at(c, fa.h[0] + 6, fa.h[1] - 6, 0, () => {          // the errand
      this.shape(c, [[-9, -15], [9, -15], [9, -1], [-9, -1]], this.cel(-9, 0, 9, 0, "#d9cdb8", "#fffaf0", 0.35), 3);
      this.flat(c, [[0, -14], [1.7, -10.4], [6.6, -11.2], [4.4, -8.2], [5.6, -4.8], [0, -6], [-5.6, -4.8], [-4.4, -8.2], [-6.6, -11.2], [-1.7, -10.4]], "#d8432f"); this.line(c, [[0, -8], [0.8, -3]], "#d8432f", 1.5);      // stamped with a maple leaf
      this.shape(c, [[-17, -2], [17, -2], [15, 4], [-15, 4]], "#8f1f2a", 3.2);
    });
    shin(r.bx, r.by, dim, -1); shin(r.fx, r.fy, skin, 1);
    skirt(this, c, S, robe, 17, 15);
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-16, 5], [-20, -20, -15, -34], [0, -42, 14, -33], [21, -16, 16, 5], [0, 10, -16, 5]], this.cel(-17, 0, 19, 0, dark, robe, 0.42));
      this.flat(c, [[-6, -39], [3, -26], [12, -36], [15, -31], [5, -17], [-9, -34]], "#fff6e0");
      this.line(c, [[14, -32], [4, -18], [0, -10]], INK, 2);
      // stole over one shoulder
      this.shape(c, [[-13, -35], [-4, -37], [17, -7], [15, 3], [8, 4]], this.cel(-10, -10, 10, -20, tint(P.trim, -0.3), P.trim, 0.4), 3.2);
      this.line(c, [[-7, -29], [11, -3]], "#9a5f18", 1.8);
      this.shape(c, [[-17, -5], [17, -5], [17, 2], [-17, 2]], "#fff0cf", 3);
    });
    if (holds && !won) this.weapon(c, r.wx, r.wy, r.wa);
    if (holds && !won) this.handOn(c, fa.h, dim, 5.6);
    if (won) this.weapon(c, r.wx, r.wy, r.wa);
    this.at(c, S.head[0] + 3, S.head[1], r.torso * 0.35 + r.head, () => {
      // a big shaved head
      this.shape(c, [[-26, -2], [-27, -29, 2, -30], [30, -29, 29, -2], [32, 6, 27, 10], [22, 24, 4, 24], [-20, 22, -26, -2]], this.cel(-26, 4, 29, -4, dim, skin, 0.32), 4.2);
      this.flat(c, [[-24.4, -5], [-25, -27.6, 2, -28], [28, -27.6, 27.4, -6], [22, -20, 6, -20], [-8, -20, -13, -7], [-18, -3, -24.4, -5]], this.cel(-24, 0, 28, 0, "#6f8792", "#adc0c4", 0.32));
      this.flat(c, [[12, -26], [21, -23, 24, -15], [18, -20, 11, -22]], "#dbe8e8");
      this.shape(c, [[-17, -3], [-28, -8, -27, 3], [-25, 12, -15, 8]], dim, 3.2); this.line(c, [[-23, 0], [-19, 2, -21, 6]], tint(skin, -0.6), 1.8);
      // the eye
      if (hurt) {
        this.shape(c, [[-5, -3], [10, -19, 25, -3], [10, 11, -5, -3]], hexTint(skin, -0.12), 3); this.line(c, [[1, -8], [15, -3], [1, 3]], INK, 3.4);
      } else {
        this.ball(c, 10, -3, 13.4, "#fffdf4", 3.8);
        dot(this, c, 14, -2.4, 8.4, "#1f7f92"); dot(this, c, 15, -2.4, 5, INK); dot(this, c, 17.4, -5.4, 2.1, "#fff"); dot(this, c, 12, 1, 1.2, "#fff");
        this.shape(c, [[-6, -9], [6, -20, 27, -10], [25, -5], [9, -13, -4, -4]], skin, 2.8);
        this.line(c, [[-6, -20], [8, -25, 26, -14]], INK, 4.2);
      }
      this.flat(c, [[-10, 8], [-5, 5, -1, 8], [-5, 13, -10, 8]], "#e88a72"); this.flat(c, [[24, 7], [27, 4.6, 28, 7], [26, 11, 24, 7]], "#e88a72");
      if (hurt) this.shape(c, [[5, 16], [12, 11, 19, 16], [12, 21, 5, 16]], "#5a1520", 2.6);
      else {
        this.shape(c, [[0, 11], [12, 16, 24, 10], [23, 21, 12, 21.5], [2, 21, 0, 11]], "#5a1520", 2.8);
        this.flat(c, [[3, 12.6], [12, 16.4, 22, 11.8], [21, 15], [12, 18.6, 4.4, 15.4]], "#fffdf4"); this.line(c, [[14, 14], [14.4, 17.4]], INK, 2.6);
        if (this.state !== "attack") this.shape(c, [[11, 18.6], [16, 16, 20, 17.6], [22, 26, 16.6, 27], [11, 26, 11, 18.6]], "#f0607c", 2.4);
      }
    });
    const near = sleeve(this, c, S, 6, [r.wx, r.wy], 9.5, 18, robe, skin, P.trim);
    this.handOn(c, near.h, skin, 5.8);
  },
  weapon(c, x, y, a) {
    this.at(c, x, y, a, () => {
      this.shape(c, [[-30, -3], [64, -3], [64, 3], [-30, 3]], this.cel(0, -3, 0, 3, "#d9bd62", "#94742a", 0.5), 3.4);
      for (const k of [-18, 8, 38]) this.line(c, [[k, -3], [k, 3]], "#6d5220", 2.2);
      this.shape(c, [[54, -6], [70, -9], [92, -19, 110, -22], [105, -14], [114, -11], [107, -5], [116, 0], [107, 5], [114, 12], [104, 13], [109, 22], [90, 18, 70, 9], [54, 6]], this.cel(0, -20, 0, 20, "#b07a3a", "#6b4320", 0.5), 3.8);
      for (const [p, q] of [[-7, -15], [-3.5, -7], [0, 1], [3.5, 8], [7, 15]]) this.line(c, [[68, p], [86, p * 1.3, 103, q]], "#4a2c16", 1.7);
      this.shape(c, [[57, -7.4], [62, -8], [62, 8], [57, 7.4]], "#e8a63a", 2.6); this.shape(c, [[67, -9.6], [72, -10.6], [72, 10.6], [67, 9.6]], "#e8a63a", 2.6);
    });
  },
});

/* ===== Yamauba: white mane, firewood and a kitchen cleaver ===== */
defineFoe({
  id: "yamauba", level: "n5", temper: "steady", name: "山姥", sub: "YAMAUBA · THE MOUNTAIN HAG", call: "HER", size: 1.06,
  intro: "She gathers firewood where no path goes and offers lost travellers a warm hut for the night. The pot is always on. The cleaver has never been idle.",
  colors: { foe: "#f07fa6", deep: "#7a2350", glow: "#ffdbe6", slab: "#5c1b3e", under: "#130b12", name: "#fff6e4" },
  palette: { robe: "#a23a62", trim: "#d8c08a", skin: "#d9ac84", helm: "#efeae6", crest: "#ffd45a", cloth: "#efeae6" },
  crest: [
    { fill: "#e9e4e4", d: "M50-10Q72-16 88 4 112 18 104 46L112 70 96 66 98 92 78 80 68 96H32L22 80 2 92 4 66-12 70-4 46Q-12 18 12 4 28-16 50-10Z" },
    { fill: "#a79bb0", d: "M50-10Q72-16 88 4 112 18 104 46L112 70 96 66 98 92 78 80 68 96H50Z", opacity: ".6" },
    { fill: "#d9ac84", d: "M22 40Q24 14 50 12 76 14 78 40 78 62 64 80L50 90 36 80Q22 62 22 40Z" },
    { fill: "#8f5a4a", d: "M50 12Q76 14 78 40 78 62 64 80L50 90Z", opacity: ".45" },
    { fill: "#f6f1ec", d: "M50 14Q40 26 22 34L18 12 50 2 82 12 78 34Q60 26 50 14ZM24 38 46 46 45 52 24 45ZM76 38 54 46 55 52 76 45Z" },
    { fill: "#ffd45a", stroke: "#140d1c", "stroke-width": "2.4", d: "M26 48 45 54Q38 62 29 57ZM74 48 55 54Q62 62 71 57Z" },
    { fill: "#140d1c", d: "M37 52H41V58H36ZM63 52H59V58H64Z" },
    { fill: "#b8775c", d: "M46 50H54L59 66Q50 72 41 66Z" },
    { fill: "#4a0f22", stroke: "#140d1c", "stroke-width": "2.4", d: "M28 66Q50 76 72 66 68 84 50 86 32 84 28 66Z" },
    { fill: "#fff6dc", d: "M32 68 40 71 38 78ZM68 68 60 71 62 78ZM46 85 48 77 53 77 54 85Z" },
  ],
  build: { leg: [33, 34], arm: [30, 31], spine: 52, neck: 9, chains: [[1.12, -10, 9, 10, 0.8], [1.02, -14, 8, 9.5, 0.55]], gap: 134, size: 1.02, hop: 30, drop: [40, -16, 0.05] },
  poses: {
    idle:   pose(-14, -56, 0.42, -0.12, 32, -62, 0.3, 24, 0, -42, 0, 46, -98),
    coil:   pose(-24, -46, 0.16, 0.1, -34, -128, -2.6, 24, 0, -50, 0, 48, -88),
    dash:   pose(8, -60, 0.6, -0.3, 2, -146, -2.3, 40, -22, -48, -20, 56, -96),
    strike: pose(10, -46, 0.66, -0.35, 86, -72, 0.06, 50, 0, -52, 0, -26, -74),
    follow: pose(12, -43, 0.82, -0.4, 84, -46, 0.2, 50, 0, -54, 0, -30, -84),
    hit:    pose(-18, -54, -0.32, -0.3, 22, -110, -1.7, 26, -7, -44, 0, 18, -124),
    win:    pose(-8, -62, 0.1, -0.16, 54, -86, -1.25, 20, 0, -34, 0, 38, -58),
    fall:   pose(39, -60, 0.04, -0.1, 52, -70, 0, 42, -10, 24, -4, 52, -112),
  },
  draw(c, S) {
    const { r, P, B, spine } = S, robe = P.robe, dark = hexTint(robe, -0.4), skin = P.skin, dim = hexTint(skin, -0.34), hair = P.helm, grey = "#a79bb0", holds = this.holds(), hurt = this.state === "hit" || !holds;
    const foot = (fx, fy, col, side) => {
      const hip = [r.hx + side * 6, r.hy], kn = joint(hip[0], hip[1], fx, fy - 7, B.leg[0], B.leg[1], -1);
      this.limb(c, kn, [fx, fy - 7], 7.6, 5, col, 1.15);
      const q = toward(kn, [fx, fy - 7], 0.62); this.limb(c, q, [fx, fy - 10], 7, 6.2, "#d8cba8", 1);
      this.shape(c, [[fx - 8, fy - 9], [fx - 9, fy], [fx + 18, fy], [fx + 17, fy - 6, fx + 5, fy - 11]], col, 3.6);
      for (const x of [9, 13.6]) this.line(c, [[fx + x, fy - 0.6], [fx + x - 1, fy - 4]], tint(skin, -0.6), 1.6);
    };
    const claw = (h, el, col) => {
      const v = Math.atan2(h[1] - el[1], h[0] - el[0]);
      this.at(c, h[0], h[1], v, () => {
        for (const k of [0.75, 0.25, -0.25, -0.75]) this.shape(c, [[2, k * 6 - 2.4], [13 - Math.abs(k) * 3, k * 13 - 1.6], [20 - Math.abs(k) * 4, k * 13 + 4], [11 - Math.abs(k) * 3, k * 13 + 2.6], [2, k * 6 + 2.4]], col, 2.8);
      });
      this.ball(c, h[0], h[1], 6.6, col, 3.4);
    };
    // firewood on the back
    this.at(c, ...spine(-27, 27), r.torso * 0.9 - 0.12, () => {
      const log = (x, y, l, w, k, col) => this.at(c, x, y, k, () => {
        this.shape(c, [[-w, -l], [w, -l], [w, l], [-w, l]], this.cel(-w, 0, w, 0, tint(col, -0.4), col, 0.45), 3.4);
        c.beginPath(); c.ellipse(0, -l, w, w * 0.55, 0, 0, Math.PI * 2); this.shape(c, null, "#e8c48c", 2.8);
        this.line(c, [[-w * 0.3, -l * 0.6], [-w * 0.1, l * 0.5]], tint(col, -0.6), 1.6);
      });
      log(-17, 2, 36, 5.4, -0.1, "#7a5030"); log(4, -4, 44, 5.6, 0.1, "#7a5030"); log(-7, -6, 46, 5, 0.02, "#8f6238"); log(-12, 4, 40, 6, -0.2, "#9a6b3e"); log(-1, 0, 42, 6.4, -0.04, "#a87848"); log(9, 4, 36, 5.6, 0.12, "#8f6238");
      for (const y of [-19, 18]) this.shape(c, [[-23, y - 3], [-4, y + 4, 17, y - 3], [17, y + 3], [-4, y + 10, -23, y + 3]], P.trim, 3);
    });
    this.ribbon(c, S, 1, 26, 8, grey, "#75687f", true);
    const free = this.arm(c, S, -9, [r.ox, r.oy], 9.5, 6.6, dark, dim, 1);
    claw(free.h, free.el, dim);
    foot(r.bx, r.by, dim, -1); foot(r.fx, r.fy, skin, 1);
    const hem = skirt(this, c, S, robe, 24, 16);
    // patches
    const p = toward(spine(6, 0), hem.F, 0.6), q = toward(spine(-8, 0), hem.K, 0.62);
    const patch = (x, y, k, s, col) => this.at(c, x, y, k, () => { this.shape(c, [[-s, -s], [s, -s * 0.9], [s * 0.9, s], [-s, s * 0.9]], col, 2.4); for (const d of [-0.5, 0.4]) { this.line(c, [[s * d, -s - 2], [s * d, -s + 2.4]], "#fff0cf", 1.6); this.line(c, [[s * d, s - 2.4], [s * d, s + 2]], "#fff0cf", 1.6); } });
    patch(p[0], p[1], 0.2, 7, "#5f7f5a"); patch(q[0], q[1], 0.4, 6, "#47506e");
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-17, 6], [-23, -26, -18, -50], [0, -58, 15, -48], [23, -26, 17, 6], [0, 11, -17, 6]], this.cel(-20, 0, 21, 0, dark, robe, 0.42));
      this.shape(c, [[2, -53], [13, -49], [15, -43], [6, -24], [0, -10], [-4, -16], [5, -36]], "#e8d9b4", 2.6);
      this.flat(c, [[14, -47], [17, -40, 14, -32], [9, -28], [12, -40]], skin);
      // straps of the load, rope belt
      this.line(c, [[-10, -54], [2, -34], [-8, -8]], INK, 7); this.line(c, [[-10, -54], [2, -34], [-8, -8]], P.trim, 3.4);
      this.shape(c, [[-19, -7], [0, -2, 19, -7], [19, 2], [0, 7, -19, 2]], "#47506e", 3.4);
      this.shape(c, [[8, -3], [15, -4], [19, 14], [12, 17], [10, 8], [5, 15], [3, 4]], "#5d688a", 2.8);
    });
    this.ribbon(c, S, 0, 34, 10, hair, grey, true);
    if (holds) this.weapon(c, r.wx, r.wy, r.wa);
    this.at(c, S.head[0] + 9, S.head[1] - 2, r.torso * 0.3 + r.head, () => {
      c.scale(1.1, 1.1);
      // the mane
      this.shape(c, [[4, -27], [-8, -38, -20, -28], [-26, -32], [-27, -22], [-38, -20], [-32, -10], [-42, -2], [-32, 2], [-38, 14], [-26, 12], [-26, 24], [-14, 17], [-8, 24], [4, 0]], this.cel(-40, 6, 4, -14, grey, hair, 0.42), 4);
      for (const s of [[[-14, -24], [-26, -16, -31, -6]], [[-12, -14], [-24, -6, -28, 6]], [[-10, -4], [-18, 4, -20, 14]]]) this.line(c, s, "#8a7c94", 1.8);
      // ear, face with a long chin
      this.shape(c, [[-13, -12], [0, -24, 16, -15], [21, -8], [20, 4], [21, 14, 14, 23], [8, 26, 2, 20], [-10, 14, -13, -12]], this.cel(-13, 0, 20, -2, dim, skin, 0.36), 3.8);
      this.shape(c, [[-9, -3], [-21, -9], [-17, 5], [-9, 8]], dim, 3);
      const cut = tint(skin, -0.6);
      this.line(c, [[-4, 5], [-1, 10, -3, 15]], cut, 1.9); this.line(c, [[-7, 1], [-5, 4]], cut, 1.8); this.line(c, [[3, -15], [9, -17, 15, -14]], cut, 1.7);
      if (hurt) { cross(this, c, 1, -4, 4, INK, 3); cross(this, c, 16, -5, 3.2, INK, 3); }
      else {
        this.ball(c, 1, -4, 5.6, "#ffd45a", 2.6); this.ball(c, 16, -5, 4.4, "#ffd45a", 2.4); dot(this, c, 3, -3.6, 2.2, INK); dot(this, c, 17.4, -4.6, 1.9, INK);
        this.shape(c, [[-9, -9], [0, -14, 9, -5], [0, -8, -7, -5]], hair, 2.4); this.shape(c, [[23, -11], [17, -13, 11, -5], [17, -8, 22, -7]], hair, 2.4);
      }
      // grin
      this.shape(c, [[-4, 7], [8, 12, 21, 6], [20, 18, 9, 19], [-1, 18, -4, 7]], "#4a0f22", 2.8);
      this.flat(c, [[-1, 9], [3.4, 10.4], [2.4, 15]], "#fff6dc"); this.flat(c, [[14, 10], [18.6, 8], [17.6, 14]], "#fff6dc"); this.flat(c, [[7, 18.4], [7.4, 13.6], [11, 13.6], [11.4, 18.2]], "#fff6dc");
      // hooked nose
      this.shape(c, [[8, -5], [15, -6, 24, 3], [27, 8, 21, 9], [14, 9, 8, 5]], this.cel(8, 9, 20, -3, "#a86a50", hexTint(skin, 0.12), 0.4), 2.8); dot(this, c, 17, 3, 1.5, "#7a3f30");
      // hair falling over the brow
      this.shape(c, [[14, -24], [4, -32, -12, -26], [-24, -16, -17, 2], [-13, -6], [-9, 0], [-7, -11], [-1, -9], [4, -18], [9, -13], [13, -19], [19, -12], [21, -20]], hair, 3);
    });
    const near = this.arm(c, S, 9, [r.wx, r.wy], 11.5, 7, robe, skin, r.wx < 8 && r.wy < -98 ? -1 : 1);
    this.shape(c, [[near.el[0] - 8, near.el[1] - 4], toward(near.el, near.h, 0.25).map((v, i) => v + (i ? -8 : 2)), toward(near.el, near.h, 0.3).map((v, i) => v + (i ? 9 : 4)), [near.el[0] + 1, near.el[1] + 13], [near.el[0] - 4, near.el[1] + 9], [near.el[0] - 9, near.el[1] + 12]], robe, 3.2);
    this.handOn(c, near.h, skin, 7);
  },
  weapon(c, x, y, a) {
    this.at(c, x, y, a, () => {
      this.shape(c, [[-20, -4.4], [16, -4], [16, 4], [-20, 5]], this.cel(0, -4, 0, 4, "#8a5a34", "#54321e", 0.5), 3.6);
      for (const k of [-14, -6, 2]) this.line(c, [[k, -3.6], [k + 4, 4]], "#e8d9b4", 2.2);
      this.shape(c, [[14, -9], [70, -13], [80, -10, 79, 4], [76, 26], [60, 27], [57, 22], [53, 27], [36, 25], [33, 20], [30, 24], [17, 20]], this.cel(0, -12, 0, 27, "#8d97ab", "#eef4fa", 0.52), 4);
      this.line(c, [[19, 13], [48, 17, 76, 16]], "#5f6a82", 1.8);
      this.ball(c, 69, -3, 4, "#2a2036", 2.6);
      this.shape(c, [[12, -8], [19, -8], [19, 8], [12, 8]], "#454160", 3);
    });
  },
});
}
