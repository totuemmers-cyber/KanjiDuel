/* ============================================================
   Kanji Duel — more N5 enemies: Azuki-arai, Jizō
   ============================================================ */
"use strict";
{
const cross = (f, c, x, y, s, col, w) => { f.line(c, [[x - s, y - s], [x + s, y + s]], col, w); f.line(c, [[x + s, y - s], [x - s, y + s]], col, w); };
const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
const toward = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const oval = (f, c, x, y, w, h, fill, ink) => { c.beginPath(); c.ellipse(x, y, w, h, 0, 0, Math.PI * 2); f.shape(c, null, fill, ink); };
/* a coloured line with an ink edge that also shows in the outline */
const wire = (f, c, pts, col, w, ink = 4.4) => {
  f.path(c, pts, true); c.strokeStyle = f.mode === "ink" ? INK : f.mode === "rim" ? "#ffd48a" : "#ffffff"; c.lineWidth = w + ink; c.stroke(); f.line(c, pts, col, w);
};
/* draw in the ground's frame; landed = at the spot where the blow falls, even while the body springs back */
const world = (f, c, S, landed, draw) => {
  c.save(); c.rotate(-S.r.tilt); c.translate(-f.offset(S.r), -S.r.lift);
  if (landed) c.translate(f.offset({ ...S.r, dash: 1, px: 0 }), 0);
  draw(); c.restore();
};

/* while a body topples, nothing may dip under the ground: the point p, lifted when needed */
const above = (S, p, room = 0) => {
  const { tilt, lift } = S.r, deep = p[0] * Math.sin(tilt) + p[1] * Math.cos(tilt) + lift + room;
  return deep > 0 ? [p[0] - deep * Math.sin(tilt), p[1] - deep * Math.cos(tilt)] : p;
};

/* ===== Azuki-arai: the old goblin who washes beans ===== */
const bean = (f, c, x, y, a, s = 1) => f.at(c, x, y, a, () => {
  oval(f, c, 0, 0, 5.2 * s, 3.9 * s, "#c02f38", 2.4);
  f.line(c, [[-1.6 * s, -1.2 * s], [1.8 * s, -1.2 * s]], "#ffe9dc", 1.7 * s);
});
// the shot: direction, speed, start delay, spin · the spill: where each bean ends up
const SHOT = [[-0.52, 1, 0, 1], [-0.4, 0.8, 0.02, 4], [-0.3, 1.1, 0.01, 2], [-0.21, 0.72, 0, 5], [-0.13, 1.15, 0.02, 3], [-0.05, 0.9, 0, 1], [0.03, 1.2, 0.01, 6], [0.1, 0.76, 0.02, 2], [0.18, 1.05, 0, 4], [0.27, 0.85, 0.01, 3], [0.36, 1.1, 0.02, 5], [0.47, 0.8, 0, 2], [-0.09, 0.6, 0.03, 3], [0.14, 0.58, 0.03, 1], [-0.34, 0.6, 0.03, 6], [0.31, 0.62, 0.03, 4]];
const SPILL = [[-150, 0.4, 1], [-128, 0.5, 2], [-14, 0.3, 0.4], [-2, 0.34, 2.6], [9, 0.42, 1.2], [17, 0.3, 0.1], [21, 0.5, 2], [31, 0.36, 0.7], [58, 0.42, 1.6], [67, 0.3, 0.2], [79, 0.5, 2.8], [92, 0.44, 1]];
defineFoe({
  id: "azukiarai", level: "n5", temper: "steady", name: "小豆", sub: "AZUKI-ARAI · THE BEAN WASHER", call: "HIM", size: 1.08,
  intro: "Shoki, shoki, shoki. He can count a whole sieve of beans at one glance, and he will not let you pass until you have read him the number.",
  colors: { foe: "#c4524a", deep: "#5c1a22", glow: "#ffd9c4", slab: "#6b1f2a", under: "#d8b25a", name: "#fff0dc" },
  palette: { robe: "#a33a44", trim: "#ecdcb4", skin: "#d9c98c", helm: "#e3bd6a", crest: "#e3bd6a", cloth: "#ecdcb4" },
  crest: [
    { fill: "#a9985c", d: "M22 30Q4 6-9 8-10 36 18 52ZM78 30Q96 6 109 8 110 36 82 52Z" },
    { fill: "#d9c98c", d: "M50-14Q86-12 86 32 86 60 70 74 50 86 30 74 14 60 14 32 14-12 50-14Z" },
    { fill: "#8f7f48", d: "M50-14Q86-12 86 32 86 60 70 74 60 80 50 80Z", opacity: ".45" },
    { fill: "none", stroke: "#8f7f48", "stroke-width": "3", d: "M32 4Q50-4 68 4M36 12Q50 6 64 12" },
    { fill: "#fffdf0", stroke: "#140d1c", "stroke-width": "4", d: "M31 17A15 15 0 1 0 31 47 15 15 0 1 0 31 17ZM70 21A12.5 12.5 0 1 0 70 46 12.5 12.5 0 1 0 70 21Z" },
    { fill: "#140d1c", d: "M34 27A6.4 6.4 0 1 0 34 39.8 6.4 6.4 0 1 0 34 27ZM67 29A5.4 5.4 0 1 0 67 39.8 5.4 5.4 0 1 0 67 29Z" },
    { fill: "#c98f5e", stroke: "#140d1c", "stroke-width": "3", d: "M50 38Q60 46 58 54 50 60 42 54 40 46 50 38Z" },
    { fill: "#5a1520", stroke: "#140d1c", "stroke-width": "3", d: "M26 58Q50 66 74 58 70 74 50 75 30 74 26 58Z" },
    { fill: "#fffbe6", stroke: "#140d1c", "stroke-width": "2.6", d: "M39 61H49.5V77H40ZM50.5 61H61L60 77H50.5Z" },
    { fill: "#c02f38", stroke: "#140d1c", "stroke-width": "2.4", d: "M41 88A9 6.6 0 1 1 59 88 9 6.6 0 1 1 41 88Z" },
  ],
  build: { leg: [23, 24], arm: [27, 28], spine: 40, neck: 20, chains: [[0.8, -12, 7, 6, 0.75]], gap: 118, size: 1.08, hop: 18, drop: [30, -31, 0.95] },
  // w: near hand on the rim of the sieve, wa: its tilt · o: the other hand when it is free (win, defeat)
  poses: {
    idle:   pose(-16, -41, 0.42, 0, 34, -37, 0, 14, 0, -36, 0, 0, 0),
    coil:   pose(-20, -33, 0.24, 0.12, -10, -36, -0.75, 16, 0, -44, 0, 0, 0),
    dash:   pose(6, -40, 0.6, -0.1, 20, -30, -0.45, 36, -12, -36, -14, 0, 0),
    strike: pose(4, -36, 0.5, -0.1, 73, -45, 1.05, 38, 0, -44, 0, 0, 0),
    follow: pose(4, -37, 0.46, -0.16, 74, -54, 1.3, 38, 0, -42, 0, 0, 0),
    hit:    pose(-20, -40, -0.25, -0.25, 24, -70, -0.35, 16, -8, -40, 0, 0, 0),
    win:    pose(-10, -44, 0.12, -0.3, 27, -44, 0.06, 13, 0, -26, 0, 48, -80),
    fall:   pose(3, -48, 0.02, 0.05, 30, -52, 0, 16, -8, 5, -2, 34, -104),
  },
  draw(c, S) {
    const { r, P, B, spine } = S, robe = P.robe, dark = hexTint(robe, -0.38), skin = P.skin, dim = hexTint(skin, -0.34), cut = tint(skin, -0.6), holds = this.holds(), hurt = this.state === "hit" || !holds, won = this.state === "win", fights = this.state === "attack", still = calm();
    // he rocks the sieve: shoki, shoki
    const rock = this.state === "idle" && !still ? Math.sin(this.clock * 6.2) : 0, wa = r.wa + rock * 0.1, hand = [r.wx + rock * 2.4, r.wy + Math.abs(rock) * 1.4];
    const rim = [hand[0] + Math.cos(wa) * 2 + Math.sin(wa) * 23, hand[1] + Math.sin(wa) * 2 - Math.cos(wa) * 23];
    const leg = (x, y, col, side) => {
      const [fx, fy] = holds ? [x, y] : above(S, [x, y], -Math.sin(r.tilt) * 11);
      const hip = [r.hx + side * 7, r.hy], kn = joint(hip[0], hip[1], fx, fy - 7, B.leg[0], B.leg[1], -1);
      this.limb(c, hip, kn, 8, 6.4, col); this.limb(c, kn, [fx, fy - 7], 6.6, 4.8, col, 1.15);
      this.line(c, [[kn[0] - 1, kn[1] - 3], [kn[0] + 5, kn[1], kn[0], kn[1] + 4]], cut, 1.7);
      this.shape(c, [[fx - 8, fy - 9], [fx - 10, fy], [fx + 20, fy], [fx + 21, fy - 6, fx + 14, fy - 7], [fx + 6, fy - 11]], col, 3.6);
      for (const x of [10, 15]) this.line(c, [[fx + x, fy - 0.6], [fx + x - 1, fy - 4.4]], cut, 1.7);
      return kn;
    };
    const roll = (a, w, col) => this.limb(c, toward(a.sh, a.el, 0.72), toward(a.sh, a.el, 1.02), w, w, col, 1);
    this.ribbon(c, S, 0, 4, 3, P.trim, tint(P.trim, -0.35));
    const free = won || !holds, fa = this.arm(c, S, -6, free ? [r.ox, r.oy] : rim, 9, 5.6, dark, dim, fights && r.wx < 34 ? -1 : 1);
    roll(fa, 10, hexTint(robe, -0.2)); if (free) this.handOn(c, fa.h, dim, 6);
    const kb = leg(r.bx, r.by, dim, -1), kn = leg(r.fx, r.fy, skin, 1);
    // short ragged kimono
    const K = [kb[0] - 13, kb[1] + 4], F = [kn[0] + 11, kn[1] + 5], hem = (k, d) => { const p = toward(K, F, k); return [p[0], p[1] + d]; };
    this.at(c, r.hx, r.hy, 0, () => {
      c.translate(-r.hx, -r.hy);
      this.shape(c, [spine(-18, 5), [r.hx - 24, r.hy + 4, K[0], K[1]], hem(0.12, 7), hem(0.24, 1), hem(0.38, 9), hem(0.5, 2), hem(0.62, 9), hem(0.76, 1), hem(0.88, 7), F, [kn[0] + 13, kn[1] - 8, ...spine(18, 4)]], robe);
      this.flat(c, [spine(-16.5, 5), [r.hx - 22, r.hy + 4, K[0] + 2, K[1]], hem(0.12, 5), hem(0.24, 0), hem(0.38, 7), spine(-3, 0)], dark);
      this.line(c, [spine(2, 0), hem(0.54, -1)], tint(robe, -0.6), 1.8); this.line(c, [spine(10, 0), hem(0.8, -2)], tint(robe, -0.6), 1.8);
    });
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-18, 5], [-28, -20, -18, -38], [-4, -48, 12, -38], [21, -18, 18, 5], [0, 10, -18, 5]], this.cel(-22, 0, 19, 0, dark, robe, 0.42));
      this.flat(c, [[0, -42], [12, -37], [15, -30], [7, -14], [2, -26]], skin); this.line(c, [[9, -32], [6, -27, 8, -22]], cut, 1.7);
      this.shape(c, [[-3, -43], [3, -42], [8, -14], [16, -30], [19, -25], [9, -4], [4, -6]], P.trim, 2.4);
      // patch with stitches, cord that holds the sleeves up, rope belt
      this.shape(c, [[-17, -23], [-7, -25], [-6, -14], [-16, -12]], "#5f7382", 2.4);
      for (const [x, y] of [[-12, -24], [-11, -13]]) this.line(c, [[x, y - 2.6], [x + 0.6, y + 2.6]], P.trim, 1.6);
      this.shape(c, [[-19, -5], [0, 0, 19, -6], [19, 2], [0, 7, -19, 3]], P.trim, 3.2);
      for (const x of [-12, -4, 4, 12]) this.line(c, [[x, -2], [x + 3, 3]], "#9c8552", 1.6);
    });
    this.at(c, S.head[0] + 5, S.head[1], r.torso * 0.3 + r.head, () => {
      // the ear folds up when he lies on it
      this.at(c, -14, 1, holds ? 0 : clamp(-r.tilt / 1.45, 0, 1), () => {
        this.shape(c, [[0, -7], [-16, -23, -33, -21], [-30, 1, 0, 8]], this.cel(0, -20, 0, 8, skin, dim, 0.5), 3.8);
        this.flat(c, [[-5, -6], [-16, -15, -26, -16], [-22, -3, -4, 3]], "#b9785a");
      });
      this.shape(c, [[-23, 0], [-28, -34, 4, -35], [33, -34, 31, -6], [32, 6, 25, 16], [14, 27, 0, 23], [-19, 18, -23, 0]], this.cel(-24, 4, 31, -4, dim, skin, 0.32), 4.2);
      this.flat(c, [[8, -31], [22, -29, 26, -16], [19, -24, 7, -26]], "#f6ecc0");
      dot(this, c, -12, -20, 2.6, dim); dot(this, c, -6, -26, 1.7, dim); dot(this, c, -14, -13, 1.5, dim);
      this.line(c, [[2, -23], [14, -27, 25, -22]], cut, 1.8); this.line(c, [[5, -18.6], [14, -21.6, 22, -18.4]], cut, 1.8);
      const gust = still ? 0 : Math.sin(this.clock * 3) * 2;
      for (const [x, y, l] of [[-9, -32, 0], [-3, -34, 3], [3, -34.6, 0]]) wire(this, c, [[x, y], [x - 4, y - 8 - l, x - 13 + gust, y - 9 - l]], "#fffaf0", 1.8, 2.8);
      if (hurt) { cross(this, c, 5, -5, 5.6, INK, 3.4); cross(this, c, 24, -6, 4.6, INK, 3.2); }
      else {
        const shut = !still && !fights && Math.sin(this.clock * 1.7) > 0.985, look = fights ? 3.4 : won ? 1.6 : 2.2, down = fights || won ? -0.5 : 3;
        this.ball(c, 5, -6, 11, shut ? skin : "#fffdf0", 3.4); this.ball(c, 24.6, -7, 8.8, shut ? skin : "#fffdf0", 3.2);
        if (shut) { this.line(c, [[-3, -4], [5, 0, 13, -4]], INK, 2.6); this.line(c, [[18, -5], [24, -2, 31, -5]], INK, 2.6); }
        else { dot(this, c, 5 + look, -6 + down, 4.6, INK); dot(this, c, 25.4 + look * 0.8, -7 + down, 3.9, INK); dot(this, c, 6.6 + look, -7.6 + down, 1.5, "#fff"); dot(this, c, 26.6 + look * 0.8, -8.4 + down, 1.3, "#fff"); }
        this.line(c, [[-4, 5.5], [3, 9, 10, 6.5]], cut, 1.8);
        if (fights) { this.line(c, [[-6, -19], [7, -18, 14, -11]], INK, 4); this.line(c, [[34, -18], [25, -18, 20, -12]], INK, 4); }
      }
      // grin with two buck teeth, white goatee
      this.shape(c, [[0, 21], [10, 27, 17, 21], [14, 34, 5 + (still ? 0 : Math.sin(this.clock * 3 + 1) * 1.4), 40], [6, 30, 0, 21]], "#fffaf0", 2.8);
      const open = won || fights || hurt ? 5 : 0;
      this.shape(c, [[-3, 9], [14, 15, 30, 7], [29, 15 + open, 15, 18 + open], [1, 18 + open, -3, 9]], "#5a1520", 2.8);
      this.shape(c, [[9, 12], [16.4, 12], [16.6, 21], [10, 21]], "#fffbe6", 2.4); this.shape(c, [[17, 12], [24, 11], [24, 20], [17.4, 21]], "#fffbe6", 2.4);
      // nose like a bean
      this.shape(c, [[14, -4], [26, -5, 27, 5], [24, 12, 15, 10], [8, 7, 14, -4]], this.cel(10, 10, 24, -4, "#a86f4a", "#dba26e", 0.4), 2.8);
      this.line(c, [[19, -1], [22, 0, 22.6, 3]], "#f8d8ae", 1.8);
    });
    if (holds) { this.weapon(c, hand[0], hand[1], wa); }
    if (holds && !free) this.at(c, rim[0], rim[1], wa, () => { for (const k of [-4, 0, 4]) this.line(c, [[k, -2], [k, 3]], INK, 5.6); for (const k of [-4, 0, 4]) this.line(c, [[k, -2], [k, 3]], dim, 3.4); });
    const na = this.arm(c, S, 5, hand, 10, 6, robe, skin, 1); roll(na, 11, hexTint(robe, 0.16));
    this.handOn(c, na.h, skin, 6.4);
    this.at(c, na.h[0], na.h[1], wa, () => { for (const k of [-2.6, 1.6]) this.line(c, [[k, -5], [k, 0]], cut, 1.7); });
    // a bean thrown up and caught
    if (won) { const k = still ? 0.5 : (this.clock * 1.1) % 1, a = fa.h, b = [S.head[0] + 24, S.head[1] + 14]; bean(this, c, a[0] + (b[0] - a[0]) * k, a[1] - 8 + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * 44, k * 9, 1.15); }
    // the shot of beans, bouncing off whatever stands in the way
    const age = this.t - PACE.impact / 1000 + 0.035;
    if (fights && age > 0 && age < 0.44 && !still) world(this, c, S, true, () => {
      if (age < 0.15 && this.mode === "ink") {
        c.globalAlpha = this.alpha * (1 - age / 0.15) * 0.75;
        for (const a of [-0.42, -0.2, 0.02, 0.22, 0.42]) this.flat(c, [[90, -51 + a * 40], [90 + Math.cos(a) * (36 + age * 260), -46 + Math.sin(a) * (60 + age * 300)], [90, -42 + a * 40]], "#ffe2b8");
        c.globalAlpha = this.alpha;
      }
      SHOT.forEach(([a, v, wait, spin], i) => {
        const t = Math.max(0, age - wait), sp = 640 * v, wall = 20 + (i * 7) % 23, go = wall / sp, u = Math.max(0, t - go), x = 90 + (u ? wall - u * (40 + (i * 61) % 170) : t * sp);
        const y = -46 + a * 46 + a * 1.5 * Math.min(t, go) * sp + (u ? u * (a * 300 - 150 - (i * 53) % 150) + 1100 * u * u : 0);
        if (age > wait) bean(this, c, x, Math.min(y, -3), spin + age * 14, 1.05);
      });
    });
    // spilled over the ground
    if (!holds) world(this, c, S, false, () => SPILL.forEach(([x, d, a], i) => {
      const k = clamp((this.t - 0.06) / d, 0, 1), y = -62 * (1 - k * k) - Math.sin(k * Math.PI) * (30 + (i * 17) % 34) - 3 + (i * 5) % 7;
      if (this.t > 0.06) bean(this, c, 18 + (x - 18) * k, y, a + (1 - k) * 8, 1.05);
    }));
  },
  /* the sieve; x, y = the hand on the near rim */
  weapon(c, x, y, a) {
    const I = PACE.impact / 1000, t = this.t, on = this.state === "attack", lost = this.state === "defeat";
    const full = lost ? 0.25 : on ? (t < I - 0.04 ? 1 : t < 0.5 ? 0.3 : 0.3 + 0.7 * clamp((t - 0.5) / 0.3, 0, 1)) : 1;
    this.at(c, x, y, a, () => {
      c.translate(8, -11);
      const cane = "#e3bd6a", shade = "#9c7434", w = 37;
      this.shape(c, [[-w, 0], [-35, 15, -25, 19], [0, 26, 25, 19], [35, 15, w, 0]], this.cel(-w, 0, w, 0, shade, "#cf9f4e", 0.4), 4);
      for (const k of [-28, -20, -12, -4, 4, 12, 20, 28]) { this.line(c, [[k, 9], [k * 0.86 + 5, 22 - Math.abs(k) * 0.12]], "#6f4d1e", 1.6); this.line(c, [[k, 9], [k * 0.86 - 5, 22 - Math.abs(k) * 0.12]], "#6f4d1e", 1.6); }
      oval(this, c, 0, 0, w, 13.5, cane, 4); oval(this, c, 0, 0, w - 5, 9.4, "#6b4320", 2.6);
      if (full > 0.02) {
        c.save(); c.translate(0, 5); c.scale(0.55 + full * 0.45, full);
        this.shape(c, [[-29, 0], [-28, -7, -21, -8], [-17, -14, -11, -12], [-6, -18, 0, -15], [6, -19, 11, -13], [18, -14, 21, -8], [28, -7, 29, 0], [16, 5, 0, 4.6], [-16, 5, -29, 0]], "#8f1f2c", 3);
        for (const [p, q, k] of [[-21, -2, 0.3], [-13, -7, -0.4], [-11, 0, 0.2], [-4, -11, 0.5], [-2, -3, -0.2], [6, -8, 0.1], [8, 0.4, 0.4], [14, -7, -0.5], [18, -1, 0.2]]) bean(this, c, p, q, k, 0.98);
        c.restore();
      }
      this.line(c, [[-w + 3, 5], [-22, 13.4, 0, 12], [22, 13.4, w - 3, 5]], "#f8e2a4", 2);
      for (const k of [-24, -14, 14, 24]) this.line(c, [[k, 7.6 + (24 - Math.abs(k)) * 0.12], [k + 1, 12.4]], "#8f1f2c", 2.4);
      // beans hop while he washes
      if (this.state === "idle" && !calm()) [[-20, 0, 15], [-9, 1.1, 22], [3, 2.3, 27], [13, 0.6, 20], [23, 1.7, 14]].forEach(([p, ph, h]) => {
        const j = Math.abs(Math.sin(this.clock * 3.1 + ph)); bean(this, c, p + Math.sin(this.clock * 3.1 + ph) * 3, -5 - j * h, this.clock * 2 + ph, 1.05);
      });
    });
  },
});

/* ===== Jizō: the roadside stone that stepped off its pedestal ===== */
const MOSS = "#7fa24a", MOSS2 = "#4f7434";
const SPECK = [[-27, -14, 1.5, 0], [-20, -30, 1.2, 1], [-10, -8, 1.6, 0], [2, -4, 1.1, 1], [14, -11, 1.5, 0], [26, -20, 1.3, 0], [31, -8, 1.1, 1], [-31, -26, 1.1, 1], [22, -4, 1.2, 1], [-4, -13, 1, 1], [29, -34, 1.2, 0], [-16, -18, 1.1, 1]];
const CHIPS = [[-62, 210, 5, 1], [-40, 300, 3.6, 2], [-14, 360, 5.4, 3], [22, 330, 4, 4], [52, 380, 6, 5], [80, 250, 4.4, 6], [104, 320, 3.6, 7], [128, 200, 5, 8]];
const chip = (f, c, x, y, a, s) => f.at(c, x, y, a, () => { f.shape(c, [[-s, -s * 0.5], [s * 0.2, -s], [s, 0], [s * 0.3, s * 0.9], [-s * 0.8, s * 0.5]], "#b9c0b2", 2.6); f.flat(c, [[-s, -s * 0.5], [-0.1 * s, 0], [-s * 0.8, s * 0.5]], "#717a72"); });
defineFoe({
  id: "jizo", level: "n5", temper: "heavy", name: "地蔵", sub: "JIZŌ · THE ROADSIDE STONE", call: "HIM", size: 1.08,
  intro: "Six hundred years he smiled at everyone on this road. Then a traveller misread the name on his pedestal, so he stepped down to help. He helps firmly.",
  colors: { foe: "#9bb08f", deep: "#3c4a3c", glow: "#eef6dc", slab: "#46543f", under: "#d23a3a", name: "#fff6e4" },
  palette: { robe: "#a7afa3", trim: "#fff0d8", skin: "#b9c0b2", helm: "#6d7488", crest: "#d9a63a", cloth: "#d5303a" },
  crest: [
    { fill: "#8b948a", d: "M12 34 4 40 2 58 8 70 16 66ZM88 34 96 40 98 58 92 70 84 66Z" },
    { fill: "#b9c0b2", d: "M22 22H78L90 40 88 62 74 80 50 88 26 80 12 62 10 40Z" },
    { fill: "#717a72", d: "M50 22H78L90 40 88 62 74 80 50 88 66 72 76 52Z", opacity: ".6" },
    { fill: "#d5303a", stroke: "#140d1c", "stroke-width": "3", d: "M10 32Q8-10 50-12 92-10 90 32Z" },
    { fill: "#8f1626", d: "M50-12Q92-10 90 32H70Q72 4 50-12Z", opacity: ".7" },
    { fill: "#fff0d8", stroke: "#140d1c", "stroke-width": "3", d: "M50-22A8 8 0 1 0 50-6 8 8 0 1 0 50-22ZM6 24Q50 12 94 24L93 37Q50 25 7 37Z" },
    { fill: "none", stroke: "#140d1c", "stroke-width": "5", "stroke-linecap": "round", d: "M22 54Q32 42 42 54M58 54Q68 42 78 54M38 68Q50 78 62 68" },
    { fill: "#e58f80", d: "M22 60A5 4 0 1 0 22 68 5 4 0 1 0 22 60ZM78 60A5 4 0 1 0 78 68 5 4 0 1 0 78 60Z" },
    { fill: "#7fa24a", d: "M12 62 20 60 26 70 34 72 36 83 26 80Z" },
    { fill: "#d5303a", stroke: "#140d1c", "stroke-width": "3", d: "M22 82Q50 96 78 82L90 104H10Z" },
  ],
  build: { leg: [13, 13], arm: [29, 30], spine: 66, neck: 20, chains: [], gap: 128, size: 1.06, hop: 62, drop: [6, -11, -0.2] },
  // h: middle of the robe's hem · w, wa: the staff · o: the other hand, seen from the body; far below = it holds the staff too
  poses: {
    idle:   pose(-14, -13, 0.02, 0.02, 41, -38, -1.55, 6, 0, -32, 0, 0, 100),
    coil:   pose(-24, -7, -0.14, 0.1, 2, -92, -2.25, 0, 0, -44, 0, 0, 100),
    dash:   pose(2, -20, 0.1, -0.05, 14, -104, -1.95, 24, -10, -16, -4, 0, 100),
    strike: pose(8, -19, 0.3, -0.12, 56, -62, 0, 34, 0, -20, 0, 0, 100),
    follow: pose(8, -17, 0.32, -0.12, 56, -52, 0.16, 34, 0, -20, 0, 0, 100),
    hit:    pose(-24, -19, -0.3, -0.16, 26, -66, -1.8, 2, -8, -36, 0, 40, -74),
    win:    pose(-12, -14, -0.05, -0.06, 42, -38, -1.5, 8, 0, -30, 0, 46, -78),
    fall:   pose(29, -16, -0.24, -0.02, 48, -50, 0, 40, -6, 12, -2, 52, -58),
  },
  draw(c, S) {
    const { r, P, B } = S, stone = P.robe, face = P.skin, dark = "#717a72", deep = "#59615c", lit = "#d6dbcb", cut = "#474f4c", red = P.cloth, wine = "#8f1626", holds = this.holds(), hurt = this.state === "hit" || !holds, won = this.state === "win", still = calm();
    const sin = Math.sin(r.torso), cos = Math.cos(r.torso);
    if (!holds) for (const [x, y] of [[-37, 4], [35, 4]]) {            // toppling, he turns on the edge of his hem
      const p = [r.hx + cos * x - sin * y, r.hy + sin * x + cos * y], q = above(S, p, 2); r.hx += q[0] - p[0]; r.hy += q[1] - p[1];
    }
    const on = (x, y) => [r.hx + cos * x - sin * y, r.hy + sin * x + cos * y], stern = this.state === "attack" && this.t > 0.04 && this.t < 0.66;
    const foot = (x, y, col, side) => {
      const [fx, fy] = holds ? [x, y] : above(S, [x, y], -Math.sin(r.tilt) * 11);
      this.limb(c, on(side * 17, -4), [fx, fy - 9], 12, 10, col, 1);
      this.shape(c, [[fx - 12, fy - 11], [fx - 14, fy], [fx + 19, fy], [fx + 20, fy - 7], [fx + 9, fy - 13]], col, 3.8);
      this.flat(c, [[fx - 10, fy - 10], [fx + 8, fy - 11.4], [fx + 17, fy - 6.6], [fx - 11, fy - 5]], side > 0 ? lit : stone);
      for (const x of [7, 13]) this.line(c, [[fx + x, fy - 1], [fx + x, fy - 5]], cut, 1.9);
    };
    const arm = (from, to, w, col, hand) => {
      const sh = on(from[0], from[1]), d = Math.hypot(to[0] - sh[0], to[1] - sh[1]), h = toward(sh, to, Math.min(1, (B.arm[0] + B.arm[1] - 1) / (d || 1))), el = joint(sh[0], sh[1], h[0], h[1], B.arm[0], B.arm[1], 1);
      this.limb(c, el, h, w * 0.62, w * 0.55, hand, 1);
      this.limb(c, sh, el, w, w * 0.96, col, 1);
      // square-cut sleeve
      const L = Math.hypot(h[0] - el[0], h[1] - el[1]) || 1;
      this.at(c, el[0], el[1], Math.atan2(h[1] - el[1], h[0] - el[0]), () => {
        this.shape(c, [[-7, -w * 0.9], [L * 0.6, -w * 0.82], [L * 0.72, w * 1.3], [L * 0.3, w * 1.55], [-8, w * 0.8]], this.cel(0, -w, 0, w * 1.5, col, tint(col, -0.36), 0.5));
        this.line(c, [[L * 0.5, -w * 0.7], [L * 0.6, w * 1.25]], cut, 1.8);
      });
      return h;
    };
    const w = [r.wx, r.wy], grip = [w[0] + Math.cos(r.wa) * 19, w[1] + Math.sin(r.wa) * 19];
    const free = r.oy < 0 ? clamp(-r.oy / 40, 0, 1) : 0, fh = arm([16, -48], toward(grip, on(r.ox, r.oy), free), 11, dark, dark);
    foot(r.bx, r.by, dark, -1); foot(r.fx, r.fy, stone, 1);
    this.at(c, r.hx, r.hy, r.torso, () => {
      // robe cut from one block
      this.shape(c, [[-35, 2], [-42, -22], [-36, -47], [-19, -64], [17, -64], [33, -48], [40, -23], [35, 2], [14, 6], [-15, 6]], this.cel(-42, 6, 40, -6, dark, stone, 0.36), 5);
      this.flat(c, [[33, -47], [38.4, -23], [33.6, 1], [25, 2], [30, -24]], lit); this.flat(c, [[-33.6, 1], [-40.4, -22], [-30, -26], [-24, 3]], deep);
      this.line(c, [[-34, -5], [-14, 0], [14, 0], [35, -5]], cut, 2.2);
      for (const s of [[[-18, -34], [-20, -14], [-12, -1]], [[2, -20], [1, -1]], [[21, -30], [20, -14], [14, -1]]]) this.line(c, s, cut, 2);
      this.line(c, [[-16.4, -34], [-18.4, -14], [-10.4, -1]], lit, 1);
      for (const [x, y, s, k] of SPECK) dot(this, c, x, y, s, k ? lit : deep);
      // a crack, moss on the hem and on the shoulder
      this.line(c, [[34, -36], [27, -30], [30, -24], [23, -17], [25, -12]], INK, 2);
      this.flat(c, [[-34, 0.6], [-37, -12], [-32, -10, -30, -15], [-25, -14, -25, -9], [-19, -11, -17, -5], [-11, -6, -8, 0], [-6, 4, -14, 4.6]], MOSS); this.flat(c, [[-34, 0.6], [-36, -8], [-25, -3, -8, 2], [-14, 4.6]], MOSS2);
      this.flat(c, [[16, 4.2], [19, -4, 25, -3], [30, -8, 35, -2], [33, 1]], MOSS);
      this.shape(c, [[-40, -38], [-41, -48, -34, -52], [-32, -63, -20, -66], [-9, -67, -8, -60], [-14, -57, -17, -52], [-22, -53, -24, -45], [-32, -46, -32, -38], [-37, -35, -40, -38]], this.cel(0, -66, 0, -38, MOSS, MOSS2, 0.5), 3);
      for (const [x, y] of [[-30, -53], [-22, -60], [-34, -45]]) dot(this, c, x, y, 1.7, "#c0d87c");
      // a sprout has found him
      const sway = still ? 0 : Math.sin(this.clock * 2.3) * 0.14;
      this.at(c, -33, -54, holds ? -0.35 + sway : 0.75 * clamp(-r.tilt / 1.45, 0, 1) - 0.35, () => {
        wire(this, c, [[0, 0], [-2, -8, 0, -15]], "#6fae3e", 2.4, 3.6);
        this.shape(c, [[0, -14], [-6, -25, -16, -23], [-14, -13, 0, -14]], "#8fce52", 2.8); this.shape(c, [[0, -14], [3, -26, 13, -26], [13, -15, 0, -14]], "#a9dd63", 2.8);
      });
      // bib with a hem of stitches
      const flap = still ? 0 : Math.sin(this.clock * 2.1) * 1.4;
      this.shape(c, [[-17, -64], [22, -64], [34, -46, 29 + flap, -32], [18 + flap, -19, 6 + flap, -20], [-12, -20, -17, -36], [-22, -50, -17, -64]], this.cel(-18, 0, 32, 0, wine, red, 0.3), 4);
      this.line(c, [[-15, -42], [-10, -25, 6 + flap, -25.4], [18 + flap, -25, 25 + flap, -36], [28, -46, 25, -54]], P.trim, 2.4);
      this.line(c, [[1, -49], [6, -53, 9, -48], [12, -53, 17, -48], [16, -41, 9, -36], [2, -41, 1, -49]], P.trim, 2);
    });
    this.at(c, ...on(4, -88), r.torso * 0.5 + r.head, () => {
      // round head with the chisel still in it
      this.shape(c, [[-27, 6], [-30, -8], [-22, -25], [-4, -33], [16, -31], [30, -17], [33, 0], [28, 15], [14, 26], [-8, 26], [-21, 18]], this.cel(-30, 8, 33, -6, dark, face, 0.32), 4.8);
      this.flat(c, [[31, -10], [31.4, 0], [27, 14], [14, 24.4], [22, 10], [25, -10]], lit);
      this.flat(c, [[-8, 24.4], [-20, 17], [-10, 12], [2, 20], [12, 24.4]], deep);
      for (const [x, y, s, k] of [[-10, 15, 1.4, 1], [2, 20, 1.2, 0], [23, 17, 1.3, 0], [-20, 11, 1.2, 1], [28, 2, 1.1, 0], [10, -4, 1.1, 1]]) dot(this, c, x, y, s, k ? lit : dark);
      // long ear with a chip out of it
      this.shape(c, [[-10, -8], [-20, -11], [-26, -5], [-22, 0], [-26, 4], [-22, 17], [-14, 19], [-10, 10]], face, 3.4); this.line(c, [[-14, -3], [-19, -2], [-18, 6], [-15, 12]], cut, 2);
      this.line(c, [[-7, 22], [-3, 15], [-6, 11], [-2, 6]], INK, 1.9);
      if (stern) {
        for (const [x, k] of [[2, 1], [21, -0.9]]) {
          this.flat(c, [[x - 8 * k, -3], [x + 7 * k, 2.6], [x + 5 * k, 6.4], [x - 5 * k, 4]], INK); this.flat(c, [[x - 4.6 * k, 0.2], [x + 5 * k, 3.2], [x + 4 * k, 5], [x - 3.4 * k, 3]], "#ffe9a0");
          this.line(c, [[x - 10 * k, -8], [x + 7 * k, -1.6]], INK, 3.6);
        }
        this.line(c, [[4, 16], [12, 13, 20, 15.6]], INK, 3.2);
      } else if (this.state === "hit") {
        for (const [x, k] of [[2, 1], [21, -1]]) this.line(c, [[x - 6 * k, -4], [x + 5 * k, 1], [x - 6 * k, 5]], INK, 3.4);
        this.shape(c, [[7, 14], [12, 10, 17, 14], [17, 20, 12, 20], [7, 20, 7, 14]], "#3a3f42", 2.6);
      } else if (!holds) {
        this.line(c, [[-5, 0], [2, 7, 9, 0]], INK, 3.4); this.line(c, [[15, 0], [21, 6, 27, 0]], INK, 3.4); this.line(c, [[7, 15], [10, 12.4, 13, 15], [15, 17, 18, 14.6]], INK, 2.8);
      } else {
        // closed and smiling; now and then he peeps
        const peep = this.state === "idle" && !still && Math.sin(this.clock * 0.9 + 0.6) > 0.93;
        this.line(c, [[-6, 4], [2, -7, 9, 3]], INK, 3.6);
        if (peep) { oval(this, c, 21, 0.6, 5.4, 4.4, "#fffdf0", 2.6); dot(this, c, 22.6, 0.8, 2.6, INK); } else this.line(c, [[15, 3], [22, -7, 28, 2]], INK, 3.6);
        this.line(c, [[4, 13], [12, 20, 20, 12]], INK, 3);
      }
      this.line(c, [[13, 2], [16.4, 8], [11.4, 8.6]], cut, 2.2);
      if (this.mode === "ink") { c.globalAlpha = this.alpha * 0.65; dot(this, c, -3, 11, 3.8, "#e58f80"); dot(this, c, 25.4, 9.4, 3, "#e58f80"); c.globalAlpha = this.alpha; }
      // knitted cap
      this.shape(c, [[-29, -10], [-32, -42, 2, -43], [34, -42, 33, -12], [4, -22, -29, -10]], this.cel(-30, 0, 33, 0, wine, red, 0.32), 4.4);
      for (const [y, h] of [[-33, 3], [-25, 4]]) this.line(c, [[-25, y + 9], [-20, y + 1], [-15, y + 5], [-9, y - h], [-3, y + 1], [3, y - h - 1], [9, y + 1], [15, y - h], [20, y + 4], [25, y], [30, y + 8]], tint(red, 0.3), 1.8);
      this.shape(c, [[-32, -12], [2, -27, 35, -14], [35, -5], [2, -17, -31, -3]], this.cel(-32, 0, 35, 0, "#c7ab8c", P.trim, 0.3), 3.6);
      for (const x of [-24, -16, -8, 0, 8, 16, 24, 30]) this.line(c, [[x, -19 + x * x * 0.0088], [x, -13 + x * x * 0.0088]], "#a8875f", 1.7);
      oval(this, c, 1, -45, 7.4, 6.6, P.trim, 3.4); this.line(c, [[-3, -43], [0, -46]], "#c7ab8c", 1.8); this.line(c, [[2, -42], [5, -45]], "#c7ab8c", 1.8);
      // a sparrow comes to sit on it
      if (won) { const k = 1 - easeOut(clamp(this.t / 0.55, 0, 1)), hop = still ? 0 : Math.max(0, Math.sin(this.clock * 4)) * 2; this.at(c, 2 - k * 70, -57 - k * 60 - hop, 0, () => {
        this.shape(c, [[-9, 0], [-23, -4], [-22, 3], [-8, 6]], "#6e4327", 2.8);
        this.shape(c, [[-11, 0], [-8, -12, 3, -13], [13, -14, 13, -5], [12, 6, 1, 7], [-9, 7, -11, 0]], this.cel(0, -13, 0, 7, "#a8683a", "#f4e6cc", 0.62), 3);
        this.shape(c, [[12, -8], [19, -5], [12, -3]], "#e8b23a", 2.2); dot(this, c, 8, -7, 1.9, INK); dot(this, c, 5, -1.6, 1.8, INK);
        this.shape(c, [[-9, -4], [1, -7, 2, 1], [-5, 4, -9, -4]], "#6e4327", 2.2);
      }); }
    });
    if (holds) this.weapon(c, w[0], w[1], r.wa);
    this.handOn(c, fh, dark, 7);
    if (free > 0.6) this.at(c, fh[0], fh[1], 0, () => { for (const k of [-4.4, 0, 4.4]) this.limb(c, [k, -3], [k * 1.15, -11 + Math.abs(k) * 0.5], 2.6, 2.4, face, 1); this.ball(c, 0, 0, 6.4, face, 0.1); });
    const nh = arm([-18, -40], holds ? w : on(30, -26), 11.5, stone, face);
    this.handOn(c, nh, face, 8);
    if (holds) this.at(c, nh[0], nh[1], r.wa, () => { for (const k of [-3.6, 0, 3.6]) this.line(c, [[k, -5], [k, 3]], cut, 1.8); });
    // landing: dust and chips of stone
    const age = this.t - PACE.impact / 1000;
    if (this.state === "attack" && age > -0.01 && age < 0.42 && !still) world(this, c, S, true, () => {
      const k = clamp(age / 0.4, 0, 1);
      if (this.mode === "ink") {
        c.globalAlpha = this.alpha * (1 - k) * 0.8;
        for (const [x, s, d] of [[-34, 13, -46], [-14, 10, -18], [46, 11, 20], [64, 14, 44]]) { c.beginPath(); c.ellipse(x + d * easeOut(k), -5 - k * 9, s * (0.6 + k), s * (0.4 + k * 0.6), 0, 0, Math.PI * 2); c.fillStyle = "#e6dcc4"; c.fill(); }
        c.globalAlpha = this.alpha;
      }
      CHIPS.forEach(([x, up, s, a]) => { const y = -up * age + 1050 * age * age; if (age > 0.02 && y < 6) chip(this, c, 14 + x * (0.4 + k * 0.8), y - 6, a + age * 11, s * (1 - k * 0.3)); });
    });
    if (hurt && this.t < 0.45 && !still) for (const [x, v, s] of [[-26, 150, 4.4], [6, 210, 5.4], [30, 170, 3.8]]) chip(this, c, r.hx + 20 + x * (1 + this.t * 3), r.hy - 70 - v * this.t + 620 * this.t * this.t, this.t * 12 + x, s);
  },
  /* the ringed staff, iron and brass */
  weapon(c, x, y, a) {
    const iron = "#6d7488", brass = "#e0ae42", g = Math.PI / 2 - a, ring = calm() ? 0 : Math.sin(this.clock * (this.state === "attack" ? 26 : 3.4)) * (this.state === "attack" ? 0.5 : 0.16);
    this.at(c, x, y, a, () => {
      this.shape(c, [[-34, -3.4], [68, -3.4], [68, 3.4], [-34, 3.4]], this.cel(0, -3.4, 0, 3.4, "#9aa3b8", iron, 0.45), 3.6);
      this.shape(c, [[-38, -2], [-31, -5], [-27, -5], [-27, 5], [-31, 5], [-38, 2]], brass, 3);
      for (const k of [-18, 36]) this.shape(c, [[k, -4.6], [k + 5, -4.6], [k + 5, 4.6], [k, 4.6]], brass, 2.6);
      this.shape(c, [[62, -5.4], [70, -7], [73, 0], [70, 7], [62, 5.4]], brass, 3);
      // the great loop and the rings that sing
      wire(this, c, [[72, 0], [76, -21, 90, -17], [100, -14, 105, 0], [100, 14, 90, 17], [76, 21, 72, 0]], brass, 4.2);
      this.shape(c, [[102, -4], [115, 0], [102, 4]], brass, 3); this.shape(c, [[78, -4], [86, -6, 92, 0], [86, 6, 78, 4]], iron, 2.6);
      for (const [p, q] of [[82, -17], [95, -14], [82, 17], [95, 14]]) {
        const v = g + ring + (q > 0 ? 0.12 : -0.12), rx = p + Math.cos(v) * 6.4, ry = q + Math.sin(v) * 6.4;
        c.beginPath(); c.arc(rx, ry, 6, 0, Math.PI * 2); c.strokeStyle = this.mode === "ink" ? INK : this.mode === "rim" ? "#ffd48a" : "#ffffff"; c.lineWidth = 5.6; c.stroke();
        if (this.mode === "ink") { c.beginPath(); c.arc(rx, ry, 6, 0, Math.PI * 2); c.strokeStyle = "#ffe08a"; c.lineWidth = 2.2; c.stroke(); }
      }
    });
  },
});
}
