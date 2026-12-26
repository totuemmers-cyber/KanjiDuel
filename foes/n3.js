/* ============================================================
   Kanji Duel — more N3 enemies: Tengu, Yuki-onna, Bakeneko, Kumo
   They haunt a moonlit bamboo grove. Some poses carry extra numbers of their own (wing, ax, ay).
   ============================================================ */
"use strict";
{
const more = (p, extra) => Object.assign(p, extra);
const lerp = (a, b, e) => a + (b - a) * e;
const lying = (r) => clamp(-r.tilt / 1.45, 0, 1);                    // 0 = upright, 1 = on its back
const down = (r) => [Math.sin(r.tilt), Math.cos(r.tilt)];            // where cloth hangs, seen from the turned body
const drift = (f) => clamp(-(((f.cloth[0] || [])[3] || {}).vx || 0) * 0.02, -16, 16);
/* draw in the space of the cloth chains */
const inCloth = (f, c, r, draw) => { c.save(); c.rotate(-r.tilt); c.translate(-f.offset(r), -r.lift); draw(); c.restore(); };
/* ribbon that comes to rest on the ground instead of sinking into it; returns its last point */
const trail = (f, c, S, i, ...brush) => {
  const pts = f.cloth[i], own = pts.map((p) => (p.y > -10 ? { x: p.x, y: -10 + (p.y + 10) * 0.12 } : p));
  f.cloth[i] = own; f.ribbon(c, S, i, ...brush); f.cloth[i] = pts;
  return own[own.length - 1];
};
/* limb with a shadow colour of its own */
const tube = (f, c, a, b, w0, w1, col, dark, bulge = 1.12) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(w0, w1) * bulge;
  f.at(c, a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
    c.beginPath(); c.arc(0, 0, w0, Math.PI / 2, -Math.PI / 2); c.quadraticCurveTo(L * 0.4, -m, L, -w1); c.arc(L, 0, w1, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(L * 0.4, m, 0, w0); c.closePath();
    f.shape(c, null, f.cel(0, -w0, 0, w0, col, dark, 0.6));
  });
};
/* arm in a wide kimono sleeve that hangs from the forearm */
const sleeve = (f, c, S, sx, to, o) => {
  const { r, B } = S, sh = S.spine(sx, B.spine - 6), [l1, l2] = B.arm, d = Math.hypot(to[0] - sh[0], to[1] - sh[1]), k = Math.min(1, (l1 + l2 - 0.5) / (d || 1));
  const h = [sh[0] + (to[0] - sh[0]) * k, sh[1] + (to[1] - sh[1]) * k], el = joint(sh[0], sh[1], h[0], h[1], l1, l2, 1);
  const g = down(r), w = drift(f), on = (p, a, b) => [p[0] + g[0] * a + g[1] * b, p[1] + g[1] * a - g[0] * b];
  const cuff = [lerp(el[0], h[0], 0.84), lerp(el[1], h[1], 0.84)], fall = o.fall * (1 - lying(r) * 0.6);
  f.limb(c, el, h, 5.4, 4.2, o.skin);
  const a = on(cuff, fall, -4 - w), b = on(el, fall * 0.92, -9 - w * 1.2), m = on(cuff, fall * 0.5, 3 - w * 0.3), n = on(el, fall * 0.4, -12 - w * 0.5);
  f.shape(c, [sh, cuff, [m[0], m[1], a[0], a[1]], [(a[0] + b[0]) / 2 + g[0] * 5, (a[1] + b[1]) / 2 + g[1] * 5, b[0], b[1]], [n[0], n[1], sh[0], sh[1]]], o.dark);
  if (o.mark) o.mark(cuff, a, b, el);
  f.line(c, [cuff, [m[0], m[1], a[0], a[1]], [(a[0] + b[0]) / 2 + g[0] * 5, (a[1] + b[1]) / 2 + g[1] * 5, b[0], b[1]]], o.trim, 2.6);
  tube(f, c, el, cuff, 8.4, 7.4, o.col, o.col);
  f.flat(c, [on(cuff, 1, 6), on(el, 1, 0), on(n, 0, 3), on(m, 0, -2)], o.dark === o.shade ? o.dark : o.col);      // forearm and hanging sleeve are one cloth
  tube(f, c, sh, el, 9.5, 8.8, o.col, o.shade);
  return { sh, el, h, cuff };
};

/* ===== Tengu: red face, long nose, black wings, ringed staff and feather fan ===== */
defineFoe({
  id: "tengu", level: "n3", temper: "steady", name: "天狗", sub: "TENGU · THE MOUNTAIN GOBLIN", call: "HIM", size: 1.04,
  intro: "A long-nosed goblin drops out of the bamboo on black wings. He has taught swordsmen for a thousand years, and he has never once praised a pupil.",
  colors: { foe: "#f5842c", deep: "#a3420f", glow: "#ffd9a0", slab: "#8a3410", under: "#17111f", name: "#fff6e4" },
  palette: { robe: "#e08a26", trim: "#f6ead0", skin: "#d23a2a", helm: "#2e2a4e", crest: "#f2bd4a" },
  crest: [
    { fill: "#221e3c", d: "M50 34Q20-14-14-8L-2 4-12 12 4 20-6 32 12 36 4 50 30 60H70L96 50 88 36 106 32 96 20 112 12 102 4 114-8Q80-14 50 34Z" },
    { fill: "#f7f1e4", d: "M24 26 14 22 20 36 10 40 20 48 12 58 24 62 22 74 32 76 38 90 44 84 50 100 56 84 62 90 68 76 78 74 76 62 88 58 80 48 90 40 80 36 86 22 76 26Z" },
    { fill: "#d63c2b", d: "M23 40Q26 14 50 14 74 14 77 40L74 60Q66 74 50 74 34 74 26 60Z" },
    { fill: "#8f1a20", d: "M50 14Q74 14 77 40L74 60Q66 74 50 74Z", opacity: ".6" },
    { fill: "#1a1020", d: "M27 31 48 39 46 49 31 47ZM73 31 52 39 54 49 69 47Z" },
    { fill: "#ffd94a", d: "M31 36 45 41 43 46 33 44.5ZM69 36 55 41 57 46 67 44.5Z" },
    { fill: "#f7f1e4", d: "M48 37 38 23 18 20 27 27 22 32ZM52 37 62 23 82 20 73 27 78 32Z" },
    { fill: "#f7f1e4", d: "M50 62Q36 58 26 70 40 68 42 76L50 98 58 76Q60 68 74 70 64 58 50 62Z" },
    { fill: "#f2603f", stroke: "#1a1020", "stroke-width": "3.5", d: "M44 50Q50 44 56 50 62 66 48 67 24 66 0 50-12 40-3 33 8 32 18 43 30 51 44 50Z" },
    { fill: "#15101f", d: "M39 18 37 2 50-5 63 2 61 18 50 22Z" },
  ],
  build: { leg: [31, 31], arm: [27, 28], spine: 48, neck: 16, chains: [], gap: 130, size: 1.03, hop: 74, drop: [50, -70, -1.24] },
  poses: {
    idle:   more(pose(-6, -68, 0.08, 0, 46, -78, -1.32, 20, 0, -30, 0, -8, -84), { wing: 0.2 }),
    coil:   more(pose(-14, -54, 0.3, -0.1, 2, -122, -2.5, 24, 0, -38, 0, 34, -96), { wing: 0.9 }),
    dash:   more(pose(4, -66, 0.75, -0.4, 14, -140, -2.1, 26, -26, -40, -40, -44, -104), { wing: 1 }),
    strike: more(pose(8, -52, 0.62, -0.38, 72, -72, 0.3, 48, 0, -44, 0, -20, -134), { wing: 0.85 }),
    follow: more(pose(10, -48, 0.76, -0.42, 70, -58, 0.4, 48, 0, -46, 0, -22, -126), { wing: 0.6 }),
    hit:    more(pose(-16, -62, -0.42, -0.2, 24, -98, -1.9, 28, -6, -36, 0, -38, -118), { wing: 0.7 }),
    win:    more(pose(-4, -70, -0.04, -0.1, 40, -92, -1.42, 16, 0, -22, 0, -48, -98), { wing: 0.95 }),
    fall:   more(pose(0, -66, 0.02, -0.1, 24, -78, 0, 12, -4, 0, 0, 22, -122), { wing: 0 }),
  },
  draw(c, S) {
    const { r, P, B } = S, lie = lying(r), white = "#f7f1e4", grey = "#b9b3cc", robeDark = hexTint(P.robe, -0.36), pants = "#f0e4c6";
    const flap = calm() ? 0 : Math.sin(this.clock * 2.6) * 0.05, open = clamp((r.wing || 0) + flap, 0, 1.1);
    const wing = (far) => this.at(c, r.hx, r.hy, r.torso, () => {
      const col = far ? hexTint(P.helm, -0.3) : P.helm, hi = far ? hexTint(P.helm, -0.05) : "#4d4880";
      const root = [lerp(far ? 0 : -8, -6, lie), -40], wrist = [lerp(lerp(far ? -10 : -27, far ? -2 : -40, open), far ? 6 : -8, lie), lerp(lerp(-74, -82, open), -52, lie)];
      const feather = (x, y, a, L, w, fill) => this.at(c, x, y, a, () => {
        this.shape(c, [[0, -w * 0.6], [L * 0.6, -w * 1.25, L * 0.94, -w * 0.5], [L + 3, w * 0.2], [L * 0.8, w * 1.15, L * 0.4, w], [0, w * 0.6]], this.cel(0, -w, 0, w, fill, tint(fill, -0.4), 0.52), 3.4);
        this.line(c, [[6, 0], [L * 0.9, 0]], tint(fill, 0.28), 1.3);
      });
      const row = (n, L0, L1, w, fill, spreadBy) => { for (let i = n - 1; i >= 0; i--) {
        const u = i / (n - 1), k = Math.pow(u, 1.3) * 0.9, a = lerp(lerp(2.02 - u * 0.34 - (far ? 0.1 : 0), (far ? 4.7 : 4.0) - u * spreadBy, open), far ? 0.8 + u * 0.5 : 1.62 - u * 0.1, lie);
        feather(lerp(wrist[0], root[0], k), lerp(wrist[1], root[1], k), a, lerp(L0, L1, u) * lerp(lerp(0.98, 1.08, open), far ? 0.72 : 0.9, lie), w, fill);
      } };
      row(7, 88, 52, 8.5, col, 1.9); row(5, 46, 30, 7.5, hi, 1.7);
      this.limb(c, root, wrist, 8, 7, hi, 1.1);
    });
    const leg = (fx, fy, side) => {
      const k = side > 0 ? 0 : -0.24, hip = [r.hx + side * 6, r.hy], an = [fx, fy - 17], kn = joint(hip[0], hip[1], an[0], an[1], B.leg[0], B.leg[1], -1), toe = clamp(-r.lift / 74, 0, 1) * 0.6;
      this.at(c, fx, fy - 12, toe, () => {
        this.shape(c, [[-3, 1], [4, 1], [3.4, 12], [-2.4, 12]], "#7a4526", 3.2);                       // the single tooth
        this.shape(c, [[-13, -2], [15, -2], [15, 2.4], [-13, 2.4]], side > 0 ? "#a4612f" : "#7a4526", 3.2);
        this.shape(c, [[-8, -9], [4, -10], [14, -5, 13, -1], [-9, -1]], side > 0 ? white : grey, 3.2);
        this.line(c, [[3, -8], [8, -2]], "#c22a2a", 2.4);
      });
      this.limb(c, kn, an, 8, 5.6, hexTint("#3d3862", k), 1.15);
      if (this.mode === "ink") for (const e of [0.35, 0.62]) this.line(c, [[lerp(kn[0], an[0], e) - 6, lerp(kn[1], an[1], e) + 2], [lerp(kn[0], an[0], e) + 6, lerp(kn[1], an[1], e) - 2]], P.trim, 1.6);
      this.limb(c, hip, kn, 14, 13, hexTint(pants, k), 1.25);
      this.line(c, [[hip[0] + 3, hip[1] + 6], [lerp(hip[0], kn[0], 0.6) + 2, lerp(hip[1], kn[1], 0.6) + 2, kn[0] + 2, kn[1] + 6]], "#a8946a", 1.6);
    };
    wing(true); wing(false);
    // fan of feathers in the far hand
    const far = this.arm(c, S, -10, [r.ox, r.oy], 10.5, 6, robeDark, hexTint(P.skin, -0.3));
    this.at(c, far.h[0], far.h[1], lerp(-1.4 + 0.7 * (far.h[0] - far.el[0]) / B.arm[1], -0.2, lie), () => {
      this.shape(c, [[-9, -2.4], [12, -2.4], [12, 2.4], [-9, 2.4]], "#7a2f22", 3.2);
      for (const a of [-1.15, 1.15, -0.76, 0.76, -0.38, 0.38, 0]) this.at(c, 9, 0, a, () => {
        this.shape(c, [[0, -3], [20, -8, 31, -3], [35, 0], [31, 4, 20, 7], [0, 3]], this.cel(0, -6, 0, 6, white, grey, 0.55), 3);
        this.flat(c, [[25, -5.4], [31, -3], [34.4, 0], [31, 3.6], [25, 4.6]], "#c5362a");
      });
      this.ball(c, 10, 0, 5, P.crest, 3);
    });
    this.handOn(c, far.h, tint(P.skin, -0.3), 5.6);
    leg(r.bx, r.by, -1); leg(r.fx, r.fy, 1);
    this.at(c, r.hx, r.hy, r.torso, () => {
      for (const [x, a] of [[-11, 0.2], [11, -0.2], [0, 0]]) this.at(c, x, -5, a, () => this.shape(c, [[-9, 0], [9, 0], [12, 19], [0, 23, -12, 19]], this.cel(-10, 0, 12, 0, robeDark, P.robe, 0.42)));
      this.shape(c, [[-15, -2], [-21, -30, -18, -45], [0, -53, 17, -44], [24, -24, 15, -2]], this.cel(-18, 0, 21, 0, robeDark, P.robe, 0.42));
      this.flat(c, [[15, -44], [4, -26], [-3, -4], [4, -4], [11, -26, 20, -38]], white);
      this.line(c, [[15, -44], [4, -26], [-3, -4]], "#8a4a14", 2);
      this.shape(c, [[-16, -8], [16, -8], [16, 0], [-16, 0]], "#3d3862", 3.4);
      // sash with pompoms
      this.shape(c, [[-12, -48], [-6, -50], [-1, -26], [1, -9], [-6, -9], [-7, -26]], "#5a2030", 3);
      this.ball(c, -6, -36, 5.6, "#fff6e4", 3); this.ball(c, -2, -20, 5.6, "#fff6e4", 3);
      this.ball(c, 14, -33, 5.6, "#fff6e4", 3); this.ball(c, 11, -17, 5.6, "#fff6e4", 3);
    });
    if (this.holds()) this.weapon(c, r.wx, r.wy, r.wa);
    const near = this.arm(c, S, 9, [r.wx, r.wy], 11.5, 6.4, P.robe, P.skin);
    this.handOn(c, near.h, P.skin, 6.2);
    this.at(c, S.head[0] + 5, S.head[1] - 3, r.torso * 0.35 + r.head, () => {
      c.scale(1.14, 1.14);
      const face = P.skin, dim = hexTint(face, -0.34);
      this.shape(c, [[8, -18], [-2, -24], [-8, -19], [-19, -25], [-17, -14], [-30, -13], [-21, -4], [-33, 3], [-21, 6], [-30, 17], [-17, 15], [-20, 27], [-6, 18], [4, 0]], this.cel(-30, 0, 4, 0, grey, white, 0.42));
      this.shape(c, [[-11, -12], [1, -20, 12, -13], [16, -3], [13, 9], [6, 14], [-9, 11]], this.cel(-11, 0, 15, 0, dim, face, 0.4));
      this.shape(c, [[-10, -5], [-17, -9], [-14, 2], [-9, 4]], dim, 3);
      this.shape(c, [[-11, 3], [-17, 17], [-10, 15], [-12, 30], [-3, 22], [1, 39], [7, 23], [15, 29], [15, 9], [4, 6]], this.cel(-14, 0, 14, 4, grey, white, 0.42));
      this.line(c, [[-4, 12], [-3, 21]], grey, 1.8); this.line(c, [[4, 12], [3, 26]], grey, 1.8); this.line(c, [[10, 12], [11, 21]], grey, 1.8);
      this.shape(c, [[2, 8], [7, 3, 15, 5], [24, 8, 25, 17], [15, 12, 10, 12], [2, 12, -5, 18], [-5, 11, 2, 8]], white, 3);
      if (lie > 0.4) { this.line(c, [[-3.6, -3.4], [1, 0.6, 5.2, -2]], "#ffe14d", 1.8); }
      else {
        this.flat(c, [[-6, -8], [7, -5], [5, 2.4], [-4, 1.6]], INK); this.flat(c, [[-3.4, -6], [5.4, -4], [3.8, 1], [-2.4, 0.4]], "#ffe14d"); this.flat(c, [[1.2, -5], [4, -4.4], [3.2, 0.8], [1, 0.4]], INK);
        this.flat(c, [[16, -6], [11, -5], [12, -1], [16, -2]], "#ffe14d");
      }
      this.shape(c, [[7, -6], [22, -12, 36, -14], [44, -14, 43, -7], [41, -1, 30, 1], [18, 5, 8, 4], [5, -1, 7, -6]], this.cel(0, -14, 0, 5, "#ea5238", hexTint(face, -0.2), 0.62), 3.4);
      this.line(c, [[20, -8], [36, -10.4]], "#ff9a78", 2.2);
      this.shape(c, [[8, -5], [4, -12], [-5, -12], [-14, -18], [-10, -8], [0, -7]], white, 2.8); this.shape(c, [[10, -8], [13, -14], [20, -17], [18, -10], [14, -7]], white, 2.8);
      this.line(c, [[-10, -11], [2, -20, 12, -15]], "#5a2030", 2.6);
      this.shape(c, [[-4, -18], [-3, -28], [4, -32], [11, -28], [13, -17], [5, -15]], this.cel(-4, 0, 12, 0, "#0f0b18", "#3a3458", 0.5), 3.4);
    });
  },
  weapon(c, x, y, a) {
    this.at(c, x, y, a, () => {
      this.shape(c, [[-76, -2.8], [58, -2.8], [58, 2.8], [-76, 2.8]], this.cel(0, -3, 0, 3, "#a03a2a", "#5a1c1c", 0.5), 3.6);
      this.shape(c, [[-80, -4], [-70, -4], [-70, 4], [-80, 4]], this.palette.crest, 3.2);
      this.shape(c, [[48, -4.4], [58, -4.4], [58, 4.4], [48, 4.4]], this.palette.crest, 3.2);
      const g = this.cel(0, -13, 0, 13, "#ffe08a", "#d08f22", 0.55);
      this.shape(c, [[58, -3], [58, -16, 74, -15], [86, -13, 88, -3], [100, 0], [88, 3], [86, 13, 74, 15], [58, 16, 58, 3]], g, 3.6);
      this.shape(c, [[64, -2.4], [66, -9, 74, -9], [81, -8, 82, 0], [81, 8, 74, 9], [66, 9, 64, 2.4]], "#4a2436", 2.8);
      this.line(c, [[60, 0], [88, 0]], "#e8ae3c", 3.4);
      if (this.mode === "ink") for (const [rx, ry] of [[68, -17], [79, -16], [68, 17], [79, 16]]) { c.beginPath(); c.arc(rx, ry, 5, 0, Math.PI * 2); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); c.strokeStyle = "#ffe08a"; c.lineWidth = 2.2; c.stroke(); }
    });
  },
});

/* ===== Yuki-onna: floats, black hair to the ground, a lance of ice ===== */
defineFoe({
  id: "yukionna", level: "n3", temper: "steady", name: "雪女", sub: "YUKI-ONNA · THE SNOW WOMAN", call: "HER", size: 1.04,
  intro: "Snow falls between the lanterns, though it is midsummer. A pale woman glides closer without leaving footprints. Do not let your answer freeze on your lips.",
  colors: { foe: "#7fd4f7", deep: "#2a6d9c", glow: "#eafaff", slab: "#1d5279", under: "#0c1626", name: "#f2fbff" },
  palette: { robe: "#e6f2fb", trim: "#2f64b0", skin: "#f4f3fa", helm: "#1a1734", crest: "#8fe0ff" },
  crest: [
    { fill: "#161330", d: "M50 6Q14 6 14 50L6 100H94L86 50Q86 6 50 6Z" },
    { fill: "#3c4480", d: "M24 40Q26 16 44 12 32 24 30 46L22 92H14Z" },
    { fill: "#f1f3fb", d: "M27 42Q28 24 50 24 72 24 73 42 73 66 50 86 27 66 27 42Z" },
    { fill: "#a9c6ea", d: "M50 24Q72 24 73 42 73 66 50 86Z", opacity: ".6" },
    { fill: "#161330", d: "M50 16Q24 18 24 50L34 40Q46 34 50 22 54 34 66 40L76 50Q76 18 50 16Z" },
    { fill: "#161330", d: "M31 48Q40 44 47 52L46 55 32 52ZM69 48Q60 44 53 52L54 55 68 52Z" },
    { fill: "#38b6f2", d: "M34 52 46 55 43 59 36 58ZM66 52 54 55 57 59 64 58Z" },
    { fill: "#2f64b0", d: "M43 71Q47 68 50 70 53 68 57 71 50 77 43 71Z" },
    { fill: "#dff7ff", stroke: "#2a6d9c", "stroke-width": "2", d: "M50 20 42 2 50-16 58 2ZM34 22 20 8 20-8 34 4ZM66 22 80 8 80-8 66 4Z" },
  ],
  build: { leg: [35, 35], arm: [25, 26], spine: 44, neck: 13, chains: [[1.34, 0, 11, 11.5, 0.34], [1.42, 0, 9, 11.5, 0.55], [0.2, -10, 7, 10, 0.8]], gap: 128, size: 1.04, hop: 16, drop: [54, -92, 1.7] },
  poses: {
    idle:   pose(-6, -86, 0.04, 0.02, 30, -96, 1.12, 20, -16, -34, -10, 14, -118),
    coil:   pose(-18, -80, -0.12, 0.1, -20, -104, -0.06, 26, -12, -28, -8, 18, -102),
    dash:   pose(10, -78, 0.55, -0.25, -8, -100, 0.0, -8, -24, -62, -26, 34, -98),
    strike: pose(18, -76, 0.6, -0.35, 66, -92, 0.1, 2, -16, -62, -14, 38, -96),
    follow: pose(20, -74, 0.66, -0.4, 68, -88, 0.13, 4, -14, -60, -12, 40, -92),
    hit:    pose(-14, -84, -0.42, -0.25, 22, -108, 0.7, 26, -20, -14, -10, -34, -122),
    win:    pose(-4, -92, -0.06, -0.1, 34, -120, -1.35, 20, -18, -36, -12, -36, -100),
    fall:   pose(0, -76, 0.02, -0.1, 24, -92, 0, 16, -4, 0, 4, 22, -128),
  },
  draw(c, S) {
    const { r, P } = S, blue = "#a3c8ea", deep = "#6f9fd2", hair = P.helm, w = drift(this), still = calm(), lie = lying(r);
    const flake = (x, y, s, col) => { for (const a of [0, 1.047, 2.094]) this.line(c, [[x - Math.cos(a) * s, y - Math.sin(a) * s], [x + Math.cos(a) * s, y + Math.sin(a) * s]], col, 1.5); };
    trail(this, c, S, 2, 8, 17, P.trim, tint(P.trim, -0.4));
    trail(this, c, S, 0, 34, 12, hair, "#0d0a1c", true);
    trail(this, c, S, 1, 20, 5, "#2c2a58", hair);
    const far = sleeve(this, c, S, -8, [r.ox, r.oy], { fall: 40, col: blue, dark: deep, skin: hexTint(P.skin, -0.2), trim: P.trim, shade: deep });
    this.handOn(c, far.h, tint(P.skin, -0.14), 4.6);
    // the kimono ends in splinters of ice instead of feet
    const h = [r.hx, r.hy], F = [r.fx, r.fy], K = [r.bx, r.by], hem = (u, d) => [lerp(F[0], K[0], u) - d * lie * 0.2, lerp(F[1], K[1], u) + d * (1 - lie * 0.6)];
    c.globalAlpha = this.alpha * 0.82;
    [[0.08, 13, 5], [0.3, 17, 6], [0.55, 14, 6], [0.8, 18, 6], [1, 9, 4]].forEach(([u, L, k], i) => {
      const p = hem(u, 0), bob = still ? 0 : Math.sin(this.clock * 2 + i * 2) * 1.6, g = hem(u, L * 0.5 + bob);
      this.shape(c, [[p[0] - k, p[1] - 8], [p[0] + k, p[1] - 8], [g[0] + 1 - w * 0.2, g[1]]], i % 2 ? "#c9f0ff" : "#7fd0f5", 3);
    });
    c.globalAlpha = this.alpha;
    const front = [lerp(h[0] + 17, F[0] + 12, 0.45), lerp(h[1], F[1], 0.42)], back = [lerp(h[0] - 17, K[0], 0.35), lerp(h[1], K[1], 0.5)];
    const a = hem(0, -4), z = hem(1, -2), zig = [0.14, 0.28, 0.42, 0.56, 0.7, 0.85].map((u, i) => hem(u, i % 2 ? 4 : -6));
    this.path(c, [[h[0] + 14, h[1] - 5], [front[0] + 6, front[1], a[0] + 8, a[1]], ...zig, [z[0] - 5, z[1]], [back[0] - 4, back[1], h[0] - 14, h[1] - 4]]);
    this.at(c, h[0], 0, 0, () => this.shape(c, null, this.cel(-24, 0, 22, 0, blue, P.robe, 0.42)));      // she always sways: a fill at her place would be a new one every frame
    this.flat(c, [[a[0] + 6, a[1] - 1], ...zig, [z[0] - 2, z[1] - 1], hem(0.9, -17), hem(0.72, -12), hem(0.5, -22), hem(0.3, -13), hem(0.12, -22)], "#6fc3ee");
    this.flat(c, [[a[0] + 5, a[1]], ...zig, [z[0] - 2, z[1]], hem(0.86, -9), hem(0.66, -5), hem(0.46, -12), hem(0.24, -5)], "#d9f5ff");
    this.line(c, [[h[0] + 5, h[1]], [front[0] - 9, front[1], hem(0.3, -14)[0], hem(0.3, -14)[1]]], P.trim, 2.4);
    this.line(c, [[h[0] - 5, h[1]], [back[0] + 6, back[1], hem(0.74, -14)[0], hem(0.74, -14)[1]]], deep, 1.8);
    flake(lerp(h[0], a[0], 0.5) + 6, lerp(h[1], a[1], 0.46), 5, P.trim); flake(lerp(h[0], z[0], 0.42), lerp(h[1], z[1], 0.6), 4.4, "#ffffff");
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-12, 2], [-17, -26, -15, -41], [0, -49, 13, -40], [19, -22, 13, 2]], this.cel(-15, 0, 17, 0, blue, P.robe, 0.42));
      this.flat(c, [[4, -46], [12, -41], [6, -28]], P.skin);
      this.line(c, [[12, -42], [4, -28], [-7, -18]], P.trim, 3); this.line(c, [[1, -46], [4, -34], [7, -27]], P.trim, 2.4);
      this.shape(c, [[-14, -19], [15, -19], [15, -3], [-14, -3]], this.cel(-14, 0, 16, 0, tint(P.trim, -0.35), P.trim, 0.42), 3.4);
      this.line(c, [[-13, -11], [15, -11]], P.crest, 2.6); flake(4, -11, 5.4, "#ffffff");
    });
    this.at(c, S.head[0], S.head[1] - 2, r.torso * 0.4 + r.head, () => {
      this.shape(c, [[-3, 6], [6, 6], [6, 18], [-4, 18]], "#a9c0e4", 3);
      c.scale(1.12, 1.12);
      this.shape(c, [[9, -20], [-6, -25, -15, -12], [-19, 6, -15, 26], [-3, 22], [2, 0]], this.cel(-16, 0, 2, 0, "#0d0a1c", hair, 0.42));
      this.shape(c, [[-7, -12], [11, -13], [13, -2], [12, 7, 4, 13], [-3, 11, -7, 4]], this.cel(-8, 0, 13, 0, "#a9c0e4", P.skin, 0.36), 3.6);
      if (lie > 0.4) { this.line(c, [[-3, -2], [1.4, 1.6, 5.4, -1]], INK, 2.2); this.line(c, [[8.6, -1.2], [10.8, 0.8, 13, -2]], INK, 2); }
      else {
        this.flat(c, [[-3, -3], [4, -3.4], [5.4, -0.6], [0, 0.8]], "#38b6f2"); this.flat(c, [[8.4, -3.4], [12.6, -4], [12.4, -0.6], [9, -0.4]], "#38b6f2");
        this.line(c, [[-4, -3], [1, -5.4, 6, -1.6]], INK, 2.2); this.line(c, [[8, -2], [10, -5, 13.4, -4]], INK, 2);
        this.flat(c, [[1.4, -3], [3.2, -3], [3, 0], [1.4, 0]], INK); this.flat(c, [[10, -3.4], [11.6, -3.6], [11.4, -0.6], [10.2, -0.6]], INK);
      }
      this.flat(c, [[4, 6.6], [7, 5.2], [10, 6.2], [7, 8.6]], P.trim);
      // parted hair falling on both sides of the face
      this.shape(c, [[7, -21], [-10, -25, -14, -6], [-15, 14, -11, 27], [-6, 14, -6, 0], [-2, -8, 7, -14], [11, -10, 14, -4], [17, -17, 7, -21]], this.cel(-8, -22, 6, -4, "#34316a", hair, 0.36), 3.4);
      this.shape(c, [[12, -9], [16, -4], [16, 12, 12, 22], [11, 8, 12, -9]], hair, 2.8);
      // crown of ice
      for (const [x, y, a2, L] of [[-9, -19, -0.55, 15], [11, -18, 0.42, 14], [1, -22, -0.06, 21]]) this.at(c, x, y, a2, () => this.shape(c, [[-4, 2], [-5, -L * 0.45], [0, -L], [5, -L * 0.45], [4, 2]], this.cel(-5, 0, 5, 0, "#7fd0f5", "#eafaff", 0.45), 3));
    });
    if (this.holds()) this.weapon(c, r.wx, r.wy, r.wa);
    const near = sleeve(this, c, S, 7, [r.wx, r.wy], { fall: 46, col: P.robe, dark: P.robe, shade: blue, skin: P.skin, trim: P.trim, mark: (q, m, n) => {
      this.flat(c, [[lerp(q[0], m[0], 0.62), lerp(q[1], m[1], 0.62)], m, n, [lerp(q[0], n[0], 0.7), lerp(q[1], n[1], 0.7)]], "#8fc9ee");
      flake((q[0] + m[0] + n[0]) / 3, (q[1] + m[1] + n[1]) / 3, 5, P.trim); } });
    this.handOn(c, near.h, P.skin, 5);
  },
  weapon(c, x, y, a) {
    this.at(c, x, y, a, () => {
      if (this.mode === "ink") for (const [lw, al] of [[20, 0.12], [11, 0.2]]) { c.globalAlpha = this.alpha * al; this.line(c, [[10, 0], [92, 0]], "#8fe0ff", lw); c.globalAlpha = this.alpha; }
      this.shape(c, [[-44, 0], [-34, -3.4], [44, -3], [44, 3], [-34, 3.4]], this.cel(0, -3, 0, 3, "#d9f5ff", "#6fb6e6", 0.5), 3.4);
      this.shape(c, [[36, 0], [28, -13], [46, -6], [52, -11], [70, -8], [102, 0], [70, 8], [52, 11], [46, 6], [28, 13]], this.cel(0, -9, 0, 9, "#f4fdff", "#62b9ec", 0.5), 3.6);
      this.line(c, [[46, 0], [96, 0]], "#ffffff", 2); this.line(c, [[54, -9], [60, 0], [54, 9]], "#a8e2fb", 1.8);
    });
  },
});

/* ===== Bakeneko: calico cat on two legs, towel on its head, two burning tails ===== */
defineFoe({
  id: "bakeneko", level: "n3", temper: "quick", name: "化猫", sub: "BAKENEKO · THE MONSTER CAT", call: "IT", size: 1.12,
  intro: "Old cats learn to walk upright, to dance, and at last to talk. This one waves you closer with a friendly paw. Count the claws before you accept.",
  colors: { foe: "#3ccf9c", deep: "#0f7a62", glow: "#c9ffe4", slab: "#0c5a4c", under: "#1b1020", name: "#fff6e4" },
  palette: { robe: "#1f9c80", trim: "#f3d98a", skin: "#f6e6c6", helm: "#2c2236", crest: "#e98a2c", cloth: "#7fe9ff" },
  crest: [
    { fill: "#f6e6c6", d: "M22 46 12 4 40 20 60 20 74 12 78 20 84 8 90 6 78 46 90 60 76 62 84 74 70 72Q62 88 50 88 38 88 30 72L16 74 24 62 10 60Z" },
    { fill: "#e98a2c", d: "M22 46 12 4 40 20 46 20Q46 40 24 52Z" },
    { fill: "#2c2236", d: "M78 46 90 6 84 8 78 20 74 12 58 20Q56 42 78 54Z" },
    { fill: "#f4a9a0", d: "M20 18 34 25 25 34ZM82 20 69 26 76 34Z" },
    { fill: "#fbfbf4", d: "M28 30Q50 12 72 30L69 36Q50 24 31 36Z" },
    { fill: "#1f9c80", d: "M38 23 44 21 44 28 38 30ZM56 21 62 23 62 30 56 28Z" },
    { fill: "#17101f", d: "M24 40 48 50 45 60 32 60ZM76 40 52 50 55 60 68 60Z" },
    { fill: "#ffe24a", d: "M29 46 46 52 43 58 34 58ZM71 46 54 52 57 58 66 58Z" },
    { fill: "#17101f", d: "M38 48 41 49 40 58 37 58ZM62 48 59 49 60 58 63 58Z" },
    { fill: "#7a1f2c", d: "M28 66Q40 70 50 65 60 70 72 66 66 84 50 84 34 84 28 66Z" },
    { fill: "#fffdf2", d: "M32 68 40 69 37 77ZM68 68 60 69 63 77ZM42 83 46 76 50 84 54 76 58 83Z" },
    { fill: "#e0605c", d: "M45 60H55L50 66Z" },
  ],
  build: { leg: [23, 21], arm: [26, 28], spine: 38, neck: 14, chains: [[0.12, -13, 8, 9.2, 1.6], [0.08, -10, 8, 8.4, 1.1]], gap: 98, size: 1.08, hop: 46 },
  poses: {
    idle:   pose(-10, -44, 0.42, -0.12, 56, -84, -1.45, 20, 0, -28, 0, 32, -50),
    coil:   pose(-20, -28, 0.95, -0.5, 26, -20, 0.5, 22, 0, -42, 0, 40, -30),
    dash:   pose(8, -48, 0.6, -0.4, 66, -112, -0.9, 26, -30, -46, -14, 52, -122),
    strike: pose(18, -42, 0.76, -0.38, 82, -66, 0.55, 42, 0, -44, 0, 74, -88),
    follow: pose(18, -36, 0.9, -0.42, 70, -34, 1.15, 42, 0, -46, 0, 74, -60),
    hit:    pose(-16, -46, -0.38, -0.2, 34, -96, -0.5, 26, -8, -32, 0, -44, -104),
    win:    pose(-8, -50, 0.1, -0.12, 52, -84, -1.15, 16, 0, -22, 0, -46, -112),
    fall:   pose(8, -48, 0.04, -0.05, 42, -70, 0, 32, -14, 16, -4, 36, -108),
  },
  draw(c, S) {
    const { r, P, B } = S, fur = P.skin, dim = hexTint(fur, -0.32), or = P.crest, black = P.helm, robe = P.robe, dark = hexTint(robe, -0.38), lie = lying(r);
    const tail = (i, col, back, w0) => {
      const e = trail(this, c, S, i, w0, 7, col, back), flick = calm() ? 0 : Math.sin(this.clock * 9 + i * 2) * 2;
      inCloth(this, c, r, () => {                                                                   // a ghost light at the tip
        const k = 1 - lie; if (k < 0.15) return;                                                   // it goes out with its owner
        const p = (x, y) => [e.x + x * k, e.y + y * k], q = (a, b, x, y) => [...p(a, b), ...p(x, y)];
        this.shape(c, [p(0, 9), q(12, 9, 11, -3), p(15, -11), q(8, -9, 7, -13), q(6, -20, flick - 1, -27), q(-1, -17, -5, -13), p(-10, -19), q(-10, -9, -11, -3), q(-12, 9, 0, 9)], "#2fa9e8", 3);
        this.flat(c, [p(0, 6), q(7, 6, 6, -2), q(3, -8, flick * 0.5 - 1, -16), q(-1, -9, -5, -5), q(-8, 5, 0, 6)], "#bff4ff");
      });
    };
    tail(1, black, "#171022", 12); tail(0, or, tint(or, -0.4), 13);
    const leg = (fx, fy, side, col, spot) => {
      const hip = [r.hx + side * 7, r.hy + 1], hock = [fx - 11, fy - 15], kn = joint(hip[0], hip[1], hock[0], hock[1], B.leg[0], B.leg[1], -1);
      this.limb(c, hock, [fx, fy - 6], 5.4, 6, col); this.limb(c, kn, hock, 9, 5.6, col, 1.2);
      this.limb(c, hip, kn, 14, 10, spot, 1.15);
      this.shape(c, [[fx - 7, fy - 9], [fx - 7, fy], [fx + 13, fy], [fx + 15, fy - 9, fx + 4, fy - 12]], col, 3.6);
      for (const x of [5, 10, 15]) this.shape(c, [[fx + x - 2, fy - 4.4], [fx + x + 5, fy - 1.6, fx + x + 4, fy + 1.4], [fx + x - 2, fy]], "#fffdf2", 2);
    };
    const paw = (p, a, col) => this.at(c, p[0], p[1], a, () => {
      for (const [y, k] of [[-7, -0.36], [7, 0.36], [0, 0]]) this.at(c, 5, y * 0.8, k, () => this.shape(c, [[0, -3.2], [12, -5, 20, 3.4], [10, 3.4, 0, 3.2]], this.cel(0, -4, 0, 4, "#fffdf2", "#c9bfa6", 0.6), 2.8));
      this.ball(c, 0, 0, 8.6, col, 3.6);
      this.line(c, [[4, -4], [7.4, -3.4]], tint(col, -0.5), 1.6); this.line(c, [[4, 3], [7.4, 2.6]], tint(col, -0.5), 1.6);
    });
    const cuff = (arm, col, lace) => {                                                               // the short wide sleeve
      const g = down(r), e = arm.el, s = arm.sh, m = [lerp(e[0], arm.h[0], 0.24), lerp(e[1], arm.h[1], 0.24)], w = drift(this);
      this.shape(c, [s, m, [m[0] + g[0] * 20 - w * 0.7, m[1] + g[1] * 20], [e[0] + g[0] * 22 - 11 * g[1] - w, e[1] + g[1] * 22]], col, 3.6);
      this.line(c, [m, [m[0] + g[0] * 20 - w * 0.7, m[1] + g[1] * 20], [e[0] + g[0] * 22 - 11 * g[1] - w, e[1] + g[1] * 22]], lace, 2.4);
      this.limb(c, s, m, 9.2, 8.4, col);
    };
    const far = this.arm(c, S, -9, [r.ox, r.oy], 8.5, 6.4, dark, dim);
    cuff(far, dark, tint(P.trim, -0.3));
    paw(far.h, Math.atan2(far.h[1] - far.el[1], far.h[0] - far.el[0]) + 0.3, dim);
    leg(r.bx, r.by, -1, dim, hexTint(or, -0.3)); leg(r.fx, r.fy, 1, fur, fur);
    this.at(c, r.hx, r.hy, r.torso, () => {
      // haori over the furry belly
      this.shape(c, [[-15, 9], [-24, -14, -18, -34], [0, -44, 16, -33], [22, -14, 14, 6]], this.cel(-20, 0, 18, 0, dim, fur, 0.4));
      this.line(c, [[7, -12], [11, -9]], tint(fur, -0.4), 1.8); this.line(c, [[6, -4], [10, -1]], tint(fur, -0.4), 1.8);
      this.shape(c, [[9, -37], [1, -20, 2, 13], [-12, 19, -24, 13], [-29, -14, -18, -36], [-5, -45, 9, -37]], this.cel(-26, 0, 6, 0, dark, robe, 0.46));
      if (this.mode === "ink") for (const [x, y] of [[-15, -24], [-6, -12], [-19, -8], [-9, 5]]) { c.beginPath(); c.arc(x, y, 4.4, 0, Math.PI * 2); c.strokeStyle = P.trim; c.lineWidth = 1.8; c.stroke(); c.beginPath(); c.arc(x, y, 1.6, 0, Math.PI * 2); c.fillStyle = P.trim; c.fill(); }
      this.line(c, [[9, -37], [1, -20, 2, 13]], P.trim, 3.2);
      this.shape(c, [[16, -33], [22, -16, 16, 10], [11, 11], [15, -14, 9, -35]], robe, 3.2);
    });
    this.at(c, S.head[0] + 9, S.head[1] - 6, r.torso * 0.3 + r.head, () => {
      this.shape(c, [[-20, -9], [-25, -36], [-17, -31], [-14, -34], [-3, -19]], this.cel(-22, 0, -4, 0, "#a85c1c", or, 0.4));       // the torn ear
      this.flat(c, [[-17, -14], [-19, -27], [-8, -18]], "#e8938a");
      this.shape(c, [[7, -19], [21, -39], [23, -10]], black); this.flat(c, [[12, -19], [19, -31], [20, -13]], "#e8938a");
      this.shape(c, [[-20, -12], [0, -28, 21, -13], [27, -2], [32, 6], [24, 7], [27, 15], [18, 14], [8, 24, -8, 19], [-16, 18], [-28, 20], [-23, 11], [-32, 7], [-24, 0]], this.cel(-24, 0, 27, 0, dim, fur, 0.34));
      this.flat(c, [[-19, -11], [-6, -21], [-2, -8], [-12, 3], [-23, 0]], "#c9702a"); this.flat(c, [[10, -20], [20, -12], [25, -2], [16, -4], [9, -11]], black);
      // towel tied under the chin
      this.shape(c, [[-21, -10], [-2, -31, 22, -12], [20, -5], [0, -20, -19, -3]], this.cel(-20, 0, 16, 0, "#b8c4d4", "#fbfbf4", 0.36), 3.6);
      for (const [x, y, k] of [[-13, -13, -0.5], [-2, -20, -0.1], [10, -18, 0.3]]) this.at(c, x, y, k, () => this.flat(c, [[-2.6, -3.6], [2.6, -3.6], [2.6, 5], [-2.6, 5]], "#1f7fb0"));
      // eyes, muzzle, grin
      if (lie > 0.4) { this.line(c, [[-8, -1], [-1, 5, 5, 0]], INK, 3); this.line(c, [[12, 0], [17, 5, 23, -1]], INK, 3); }
      else {
        this.flat(c, [[-9, -9], [5, -2], [4, 5], [-5, 5]], INK); this.flat(c, [[24, -9], [12, -2], [12, 5], [20, 5]], INK);
        this.flat(c, [[-6, -5.4], [3.6, -0.6], [2, 3.6], [-3.6, 3.4]], "#ffe24a"); this.flat(c, [[21.6, -5.4], [13.6, -0.6], [14, 3.6], [19, 3.4]], "#ffe24a");
        this.flat(c, [[-1, -3], [1.4, -1.8], [0.6, 3.6], [-1.4, 3.6]], INK); this.flat(c, [[16.4, -2.2], [18.6, -3.4], [18, 3.6], [16.2, 3.6]], INK);
      }
      this.flat(c, [[6, 4], [12, 4], [9, 7.6]], "#e0605c");
      this.shape(c, [[-7, 9], [3, 11, 9, 8.4], [16, 11, 22, 8], [20, 20, 9, 20], [-3, 20, -7, 9]], "#7a1f2c", 2.6);
      this.flat(c, [[-4, 10.4], [1, 10.6], [-0.6, 16]], "#fffdf2"); this.flat(c, [[19.6, 9.6], [15, 10.4], [17, 15.6]], "#fffdf2"); this.flat(c, [[4, 19], [6, 15.4], [8, 19], [10, 15.4], [12, 19]], "#fffdf2");
      this.line(c, [[-10, 8], [-22, 5]], "#fffdf2", 1.6); this.line(c, [[-10, 12], [-21, 13]], "#fffdf2", 1.6); this.line(c, [[24, 9], [36, 5]], "#fffdf2", 1.6); this.line(c, [[24, 12], [35, 12]], "#fffdf2", 1.6);
      this.shape(c, [[-6, 20], [-15, 25], [-14, 32], [-5, 26], [-3, 35], [4, 33], [1, 22]], "#fbfbf4", 3);
    });
    // the claws tear three bright lines
    if (this.state === "attack" && this.t > 0.19 && this.t < 0.36 && this.mode === "ink") {
      c.globalAlpha = this.alpha * clamp((0.36 - this.t) / 0.1, 0, 1);
      for (const k of [0, 1, 2]) this.flat(c, [[84 - k * 11, -134 + k * 6], [138 - k * 12, -92 + k * 8, 100 - k * 12, -22 + k * 3], [124 - k * 12, -90 + k * 8, 84 - k * 11, -134 + k * 6]], k === 1 ? "#ffffff" : "#c9ffe4");
      c.globalAlpha = this.alpha;
    }
    const near = this.arm(c, S, 8, [r.wx, r.wy], 10, 7.4, robe, fur);
    cuff(near, robe, P.trim);
    paw(near.h, lerp(r.wa, -0.2, lie) + (this.state === "idle" && !calm() ? Math.sin(this.clock * 2.6) * 0.14 : 0), fur);
  },
});

/* ===== Kumo: a lady above, a spider below ===== */
defineFoe({
  id: "kumo", level: "n3", temper: "heavy", name: "蜘蛛", sub: "KUMO · THE SPIDER WOMAN", call: "HER", size: 1.06,
  intro: "A lady in dark silk plays the lute among the bamboo, and every thread in the grove leads to her. She bows politely. Her other eight legs do not.",
  colors: { foe: "#b67cf2", deep: "#5a2b96", glow: "#ecd6ff", slab: "#43206f", under: "#120a18", name: "#ffe9b0" },
  palette: { robe: "#6b35a0", trim: "#edb944", skin: "#f3dfd0", helm: "#1a1226", crest: "#edb944", cloth: "#c22b52" },
  crest: [
    { fill: "none", stroke: "#9a62dc", "stroke-width": "6", d: "M30 58 4 30-6 52M30 50 14 6-8 14M70 58 96 30 106 52M70 50 86 6 108 14" },
    { fill: "none", stroke: "#edb944", "stroke-width": "4", d: "M36 26 12-6M42 20 30-14M64 26 88-6M58 20 70-14" },
    { fill: "#1a1226", d: "M50-4Q34-6 30 8 16 14 20 34 14 52 26 68L36 78H64L74 68Q86 52 80 34 84 14 70 8 66-6 50-4Z" },
    { fill: "#f3dfd0", d: "M29 42Q32 28 50 26 68 28 71 42 71 64 50 86 29 64 29 42Z" },
    { fill: "#b88aa8", d: "M50 26Q68 28 71 42 71 64 50 86Z", opacity: ".55" },
    { fill: "#1a1226", d: "M31 46 47 52 46 58 34 55ZM69 46 53 52 54 58 66 55Z" },
    { fill: "#ff3d4f", d: "M35 50 46 54 43 57 37 55ZM65 50 54 54 57 57 63 55ZM42 36 46 40 42 43 39 40ZM58 36 54 40 58 43 61 40Z" },
    { fill: "#c22b52", d: "M42 70Q46 67 50 69 54 67 58 70 50 77 42 70Z" },
    { fill: "#edb944", d: "M50 2 60 12 50 22 40 12Z" },
  ],
  build: { leg: [54, 88], arm: [23, 24], spine: 44, neck: 11, chains: [[0.36, -14, 5, 9.5, 0.9]], gap: 118, size: 1.02, hop: 10 },
  poses: {
    idle:   more(pose(-4, -70, 0.02, 0.02, 62, -30, 0, 46, 0, -72, 0, 74, -58), { ax: 21, ay: -27, kx: 50, ky: -104, jx: 42, jy: -120 }),
    coil:   more(pose(-14, -80, -0.2, 0.2, 60, -160, 0, 40, 0, -72, 0, 34, -176), { ax: 23, ay: -14, kx: 42, ky: -98, jx: 32, jy: -114 }),
    dash:   more(pose(8, -74, 0.2, 0, 94, -150, 0, 50, -4, -68, -4, 80, -168), { ax: -8, ay: -4, kx: 60, ky: -104, jx: 56, jy: -120 }),
    strike: more(pose(16, -62, 0.42, -0.25, 126, -64, 0, 54, 0, -62, 0, 126, -90), { ax: -12, ay: -4, kx: 72, ky: -98, jx: 80, jy: -118 }),
    follow: more(pose(18, -58, 0.5, -0.3, 126, -50, 0, 56, 0, -62, 0, 124, -76), { ax: -12, ay: -4, kx: 74, ky: -86, jx: 82, jy: -106 }),
    hit:    more(pose(-16, -68, -0.36, -0.3, 66, -134, 0, 44, -4, -72, 0, 36, -160), { ax: 26, ay: -40, kx: 42, ky: -84, jx: 32, jy: -104 }),
    win:    more(pose(-4, -78, -0.06, -0.08, 72, -168, 0, 42, 0, -70, 0, 46, -182), { ax: 22, ay: -30, kx: 50, ky: -106, jx: 42, jy: -122 }),
    fall:   more(pose(0, -64, 0.02, -0.1, 34, -40, 0, 40, -20, 30, -24, 30, -58), { ax: 18, ay: -34, kx: 66, ky: -84, jx: 62, jy: -100 }),
  },
  draw(c, S) {
    const { r, P } = S, gold = P.trim, robe = P.robe, dark = hexTint(robe, -0.4), shell = "#392a4c", lie = lying(r), run = this.state === "attack" && !calm() ? Math.sin(this.t * 55) * 7 * clamp(r.dash * (1 - r.dash) * 4, 0, 1) : 0;
    const base = [r.hx, r.hy + 8], num = (v, d) => (v === undefined || v !== v ? d : v);
    const legs = (a, kn, f, w, col, lance) => {
      tube(this, c, kn, f, w * 0.8, 0.7, col, tint(col, -0.5), 1.05); tube(this, c, a, kn, w * 0.95, w * 0.8, col, tint(col, -0.5), 1.2);
      const ring = (p, q, e, half) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, x = lerp(p[0], q[0], e), y = lerp(p[1], q[1], e), nx = -(q[1] - p[1]) / L * half, ny = (q[0] - p[0]) / L * half; this.line(c, [[x - nx, y - ny], [x + nx, y + ny]], col === shell ? gold : tint(gold, -0.35), 3.4); };
      ring(kn, f, 0.24, w * 0.56); ring(kn, f, 0.36, w * 0.46); if (lance) { ring(kn, f, 0.48, w * 0.36); ring(a, kn, 0.62, w * 0.9); }
      this.ball(c, kn[0], kn[1], w * 0.86, col === shell ? gold : hexTint(gold, -0.35), 3);
    };
    // walking leg: planted foot, high knee; dead legs curl up over the belly
    const leg = (rx, foot, l1, l2, w, col, deadKnee, deadFoot) => {
      const a = [base[0] + rx, base[1]], kn = joint(a[0], a[1], foot[0], foot[1], l1, l2, foot[0] > a[0] ? -1 : 1), p = (u, v) => [lerp(u[0], v[0], lie), lerp(u[1], v[1], lie)];
      legs(a, p(kn, deadKnee), p(foot, deadFoot), w, col);
    };
    const F = r.fx, K = r.bx, farCol = hexTint(shell, -0.4);
    leg(-12, [K + 14, r.by], 58, 100, 5.6, farCol, [58, -18], [34, -34]); leg(-4, [K + 46 - run, r.by], 40, 76, 5.4, farCol, [68, -36], [38, -40]); leg(8, [F - 14 + run, r.fy], 40, 80, 5.4, farCol, [70, -62], [38, -46]);
    legs([base[0] + 6, base[1] - 4], [num(r.jx, 42), num(r.jy, -120)], [r.ox, r.oy], 6.4, farCol, true);
    trail(this, c, S, 0, 9, 17, P.cloth, tint(P.cloth, -0.4));
    // abdomen
    this.at(c, lerp(base[0] - 38, base[0] + 15, lie), lerp(base[1] - 6, base[1] + 30, lie), lerp(-0.28 + r.torso * 0.3, 1.5, lie), () => {
      this.shape(c, [[24, -8], [14, -30, -10, -29], [-36, -25, -38, 0], [-36, 22, -10, 23], [14, 22, 24, 8]], this.cel(-8, -28, 4, 22, "#4a3570", "#261a3a", 0.5, "#7a5cae"));
      this.shape(c, [[10, -20], [-4, -26, -14, -18], [-8, -10], [-20, -8], [-14, 2], [-28, 4], [-16, 10], [-2, 6], [2, -6], [10, -8]], gold, 2.6);
      this.flat(c, [[-6, -17], [-1, -13], [-6, -9], [-10, -13]], "#7a1f3a"); this.flat(c, [[-12, -3], [-7, 1], [-12, 5], [-17, 1]], "#7a1f3a");
      this.shape(c, [[-36, -4], [-45, 0], [-36, 5]], "#7a1f3a", 3);
    });
    leg(-14, [K, r.by], 54, 104, 6.8, shell, [50, -10], [30, -30]); leg(-6, [K + 28 + run, r.by], 44, 84, 6.6, shell, [62, -28], [36, -38]); leg(12, [F, r.fy], 42, 80, 6.6, shell, [66, -52], [34, -44]);
    const ax = num(r.ax, 21), ay = num(r.ay, -27);
    const hand = (dx, dy) => [r.hx + Math.cos(r.torso) * (ax + dx) - Math.sin(r.torso) * (ay + dy), r.hy + Math.sin(r.torso) * (ax + dx) + Math.cos(r.torso) * (ay + dy)];
    const far = sleeve(this, c, S, -8, hand(-2, -5), { fall: 34, col: dark, dark: tint(P.cloth, -0.45), skin: hexTint(P.skin, -0.25), trim: tint(gold, -0.3), shade: tint(robe, -0.65) });
    this.handOn(c, far.h, tint(P.skin, -0.2), 4.6);
    this.at(c, r.hx, r.hy, r.torso, () => {
      // skirts of the kimono open over the spider
      for (const [x, a, k] of [[-13, 0.42, 1], [13, -0.3, 1], [0, 0.04, 1.1]]) this.at(c, x * (1 - lie * 0.5), -6, a * (1 - lie), () => {
        this.shape(c, [[-10, 0], [10, 0], [16 * k, 26 * k], [0, 34 * k, -16 * k, 26 * k]], this.cel(-13, 0, 14, 0, dark, robe, 0.42));
        this.line(c, [[-15 * k, 22 * k], [0, 30 * k, 15 * k, 22 * k]], P.cloth, 3.4); this.line(c, [[-13 * k, 16 * k], [0, 23 * k, 13 * k, 16 * k]], gold, 1.6);
      });
      this.shape(c, [[-13, 0], [-18, -26, -15, -41], [0, -49, 14, -40], [19, -22, 13, 0]], this.cel(-15, 0, 17, 0, dark, robe, 0.42));
      this.flat(c, [[3, -47], [13, -41], [6, -27]], P.skin);
      this.line(c, [[13, -41], [5, -27], [-8, -17]], P.cloth, 4.4); this.line(c, [[1, -47], [4, -35], [7, -27]], P.cloth, 3.4); this.line(c, [[10, -42], [2, -27], [-9, -19]], gold, 1.6);
      // golden web
      for (const p of [[-16, -40], [-2, -22], [-13, -16], [-17, -26]]) this.line(c, [[-9, -31], p], gold, 1.4);
      this.line(c, [[-9, -31], [-3, -43]], gold, 1.4); this.line(c, [[-14, -37], [-7, -40], [-4, -28], [-10, -23], [-14, -28], [-14, -37]], gold, 1.4);
      this.shape(c, [[-15, -19], [16, -19], [17, -1], [-15, -1]], this.cel(-15, 0, 17, 0, tint(P.cloth, -0.4), P.cloth, 0.42), 3.4);
      this.line(c, [[-14, -10], [16, -10]], gold, 3.4); this.flat(c, [[4, -15], [9, -10], [4, -5], [-1, -10]], "#fff0c2");
    });
    this.at(c, S.head[0], S.head[1] - 2, r.torso * 0.4 + r.head, () => {
      this.shape(c, [[-3, 6], [6, 6], [6, 17], [-4, 17]], tint(P.skin, -0.25), 3);
      c.scale(1.12, 1.12);
      // pins like a second set of legs
      const pin = (a, L, x) => this.at(c, x, -20, a, () => { this.shape(c, [[-1.6, 0], [1.6, 0], [1.6, -L], [-1.6, -L]], gold, 3); this.shape(c, [[0, -L - 8], [5, -L], [0, -L + 5], [-5, -L]], "#ffe394", 3); this.ball(c, 0, -L, 1.6, P.cloth, 1); });
      pin(-1.75, 22, -6); pin(-1.3, 25, -5); pin(-0.85, 25, -3); pin(0.95, 21, 6); pin(1.4, 18, 7);
      this.shape(c, [[8, -14], [-4, -20, -14, -12], [-23, 0, -15, 10], [-8, 14, -4, 6], [0, 0]], this.cel(-20, 0, 0, 0, "#0e0916", P.helm, 0.42));
      this.shape(c, [[-13, -20], [-16, -39, 0, -39], [15, -39, 13, -21], [0, -13, -13, -20]], this.cel(-10, -38, 4, -18, "#3c2c5c", P.helm, 0.42, "#6a54a0"));
      this.shape(c, [[-7, -12], [11, -13], [13, -2], [12, 7, 4, 13], [-3, 11, -7, 4]], this.cel(-8, 0, 13, 0, "#b58aa6", P.skin, 0.36), 3.6);
      if (lie > 0.4) { this.line(c, [[-4, -2.4], [0.6, 1.4, 5.4, -1.2]], INK, 2.4); this.line(c, [[8.4, -1.4], [10.8, 0.8, 13.2, -2.4]], INK, 2.2); }
      else {
        this.flat(c, [[-4, -4.4], [5, -1.6], [3, 1.2], [-2, 0]], "#ff3d4f"); this.flat(c, [[13, -4.6], [8, -1.6], [9.6, 1], [12.6, -0.4]], "#ff3d4f");
        this.line(c, [[-5, -5], [0, -5.4, 6, -1.4]], INK, 2.4); this.line(c, [[8, -1.6], [10, -4.6, 13.6, -5]], INK, 2.2);
      }
      this.flat(c, [[4, 6.4], [7, 5], [10, 6], [7, 8.8]], P.cloth);
      this.shape(c, [[8, -22], [-14, -24, -13, -4], [-11, 4, -7, 5], [-8, -8, 5, -16], [11, -13, 14, -5], [18, -20, 8, -23]], this.cel(-12, 0, 14, 0, P.helm, "#33264e", 0.5), 3.4);
      for (const [x, y] of [[2.4, -8], [9.8, -8.2]]) this.flat(c, [[x, y - 2.2], [x + 1.8, y], [x, y + 2.2], [x - 1.8, y]], "#ff3d4f");
      this.shape(c, [[-9, -23], [0, -17, 12, -23], [11, -27], [0, -22, -9, -27]], gold, 2.8);
    });
    const near = sleeve(this, c, S, 7, hand(0, 0), { fall: 40, col: robe, dark: robe, shade: dark, skin: P.skin, trim: gold, mark: (q, a, b) => {
      this.flat(c, [[lerp(q[0], a[0], 0.72), lerp(q[1], a[1], 0.72)], a, b, [lerp(q[0], b[0], 0.78), lerp(q[1], b[1], 0.78)]], P.cloth);
      const m = [(q[0] + a[0] + b[0]) / 3, (q[1] + a[1] + b[1]) / 3]; for (const p of [q, a, b, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]]) this.line(c, [m, [lerp(m[0], p[0], 0.75), lerp(m[1], p[1], 0.75)]], gold, 1.4); } });
    this.handOn(c, near.h, P.skin, 5);
    legs([base[0] + 14, base[1]], [num(r.kx, 50), num(r.ky, -104)], [r.wx, r.wy], 7.4, shell, true);
  },
});
}
