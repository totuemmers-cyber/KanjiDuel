/* ============================================================
   Kanji Duel — more N5 enemies: Kappa, Tanuki, Karakasa
   ============================================================ */
"use strict";
{
const HALF = Math.PI / 2;
/* a soft tapering shape along a row of points; w = half widths, tip rounded */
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

/* ===== Kappa: shell, water dish, bamboo spear ===== */
defineFoe({
  id: "kappa", level: "n5", temper: "quick", name: "河童", sub: "KAPPA · THE RIVER IMP", call: "IT", size: 1.08,
  intro: "A river imp has climbed all the way up to the great gate, water still in the dish on its head. It adores cucumbers and good manners. You brought neither.",
  colors: { foe: "#7cc24a", deep: "#2f6a2a", glow: "#dcf7a8", slab: "#1d4f35", under: "#0c1614", name: "#fff6e4" },
  palette: { robe: "#3f7a35", trim: "#d9bd72", skin: "#6fae3e", helm: "#1c1626", crest: "#8fd8ee", cloth: "#8fd8ee" },
  crest: [
    { fill: "#1c1626", d: "M50 12 98 8 88 22 96 34 88 40L92 62 80 54 78 68 68 52H32L22 68 20 54 8 62 12 40Q16 12 50 12Z" },
    { fill: "#74b641", d: "M20 44Q24 32 50 32 76 32 80 44L78 64Q70 86 50 88 30 86 22 64Z" },
    { fill: "#3f7a2f", d: "M50 32Q76 32 80 44L78 64Q70 86 50 88Z", opacity: ".5" },
    { fill: "#1c1626", d: "M14 26 20 46 30 34 40 42 50 33 60 42 70 34 80 46 86 26Z" },
    { fill: "#fff6dc", d: "M21 49Q36 40 47 58 32 68 21 49ZM79 49Q64 40 53 58 68 68 79 49Z" },
    { fill: "#1c1626", d: "M34 50H43V61H36ZM66 50H57V61H64ZM18 42 48 53 48 58 18 48ZM82 42 52 53 52 58 82 48Z" },
    { fill: "#f2b53c", d: "M50 58Q62 60 72 72 60 72 50 88 40 72 28 72 38 60 50 58Z" },
    { fill: "#a8641a", d: "M28 72Q42 68 50 74 58 68 72 72 60 74 50 88 40 74 28 72Z" },
    { fill: "#f4ead0", d: "M14 18Q18 5 50 5 82 5 86 18 82 31 50 31 18 31 14 18Z" },
    { fill: "#58b9dc", d: "M20 17Q26 9 50 9 74 9 80 17 74 26 50 26 26 26 20 17Z" },
    { fill: "#e4f8ff", d: "M28 16Q34 11 48 11 38 14 34 19Z" },
  ],
  build: { leg: [29, 30], arm: [25, 27], spine: 43, neck: 13, chains: [], gap: 122, size: 1.04, hop: 34, drop: [44, -6, 0.03] },
  // ox: how far along the pole the other hand holds it
  poses: {
    idle:   pose(-12, -37, 0.5, -0.1, 34, -46, -1.0, 32, 0, -42, 0, 24, 0),
    coil:   pose(-24, -28, 0.66, -0.2, -20, -42, -0.24, 24, 0, -50, 0, 30, 0),
    dash:   pose(12, -50, 1.0, -0.4, 6, -76, -0.02, 40, -30, -48, -20, 26, 0),
    strike: pose(12, -38, 0.8, -0.35, 44, -56, -0.05, 54, 0, -52, 0, 20, 0),
    follow: pose(14, -36, 0.86, -0.38, 50, -52, -0.02, 54, 0, -54, 0, 16, 0),
    hit:    pose(-16, -44, -0.25, -0.3, 20, -84, -1.3, 34, -8, -38, 0, 20, 0),
    win:    pose(-6, -50, 0.0, -0.04, 38, -84, -1.45, 22, 0, -28, 0, -20, 0),
    fall:   pose(26, -52, 0.05, -0.1, 20, -70, 0, 36, -12, 16, -2, 0, 0),
  },
  draw(c, S) {
    const { r, P, B } = S, skin = P.skin, dim = hexTint(skin, -0.36), holds = this.holds(), hurt = this.state === "hit" || !holds;
    const leg = (fx, fy, col, side) => {
      const hip = [r.hx + side * 8, r.hy], kn = joint(hip[0], hip[1], fx, fy - 7, B.leg[0], B.leg[1], -side);
      this.limb(c, kn, [fx, fy - 7], 7.5, 5, col, 1.2); this.limb(c, hip, kn, 12.5, 8, col);
      this.shape(c, [[fx - 7, fy - 9], [fx - 10, fy], [fx + 5, fy + 0.5], [fx + 9, fy - 2.5], [fx + 14, fy + 0.5], [fx + 18, fy - 2.5], [fx + 25, fy], [fx + 16, fy - 11, fx + 4, fy - 12]], col, 3.6);
      this.line(c, [[fx + 9, fy - 3], [fx + 5, fy - 8]], tint(skin, -0.6), 1.6); this.line(c, [[fx + 18, fy - 3], [fx + 10, fy - 8]], tint(skin, -0.6), 1.6);
    };
    const hand = (h, col) => {
      this.ball(c, h[0], h[1], 6.4, col, 3.6);
      for (const k of [-2.4, 1.6]) this.line(c, [[h[0] + k, h[1] - 3.6], [h[0] + k + 1, h[1] + 3.6]], tint(skin, -0.6), 1.4);
    };
    const pole = [r.wx + Math.cos(r.wa) * r.ox, r.wy + Math.sin(r.wa) * r.ox];
    const far = this.arm(c, S, -4, holds ? pole : S.spine(34, 46), 8, 5.6, dim, dim);
    leg(r.bx, r.by, dim, -1);
    // shell
    this.at(c, r.hx, r.hy, r.torso, () => {
      c.scale(1.1, 1.08);
      this.shape(c, [[-2, -50], [-22, -58, -36, -40], [-46, -20, -32, -1], [-22, 9, -4, 3]], "#e6cf8e", 4);
      this.shape(c, [[-4, -47], [-22, -54, -33, -38], [-41, -20, -29, -3], [-20, 4, -4, -1]], this.cel(-36, -4, -8, -44, "#5a3a26", "#94683a", 0.45), 3);
      const cut = "#38202a";
      this.line(c, [[-14, -50], [-19, -36], [-37, -31]], cut, 2.4); this.line(c, [[-19, -36], [-22, -16], [-36, -13]], cut, 2.4); this.line(c, [[-22, -16], [-15, 0]], cut, 2.4);
      this.line(c, [[-19, -36], [-8, -33]], cut, 2.4); this.line(c, [[-22, -16], [-8, -13]], cut, 2.4);
    });
    leg(r.fx, r.fy, skin, 1);
    this.at(c, r.hx, r.hy, r.torso, () => {
      // trunk with a horny belly
      this.shape(c, [[-13, 2], [-17, -22, -13, -42], [0, -50, 13, -41], [23, -20, 15, 2]], this.cel(-16, 0, 20, 0, dim, skin, 0.4));
      this.shape(c, [[2, -41], [12, -41], [21, -20, 14, -1], [3, -1], [-2, -20, 2, -41]], this.cel(0, 0, 19, 0, "#c79a4c", "#f3dc98", 0.36), 3);
      for (const y of [-31, -21, -11]) this.line(c, [[1, y], [9, y + 3, 18, y]], "#8a5f2a", 2);
      // straw skirt
      this.shape(c, [[-17, -6], [16, -6], [22, 13], [16, 9], [13, 17], [7, 10], [2, 18], [-3, 10], [-9, 17], [-13, 9], [-22, 13]], this.cel(-20, 0, 20, 0, "#a07c3a", P.trim, 0.42), 3.6);
      for (const x of [-12, -5, 2, 9]) this.line(c, [[x, -2], [x * 1.25, 9]], "#6d4f22", 1.7);
      this.shape(c, [[-17, -9], [17, -9], [17, -3], [-17, -3]], "#efe0b4", 3);
      for (let x = -13; x < 16; x += 7) this.line(c, [[x, -8], [x + 3, -4]], "#94743a", 1.6);
    });
    if (holds) this.weapon(c, r.wx, r.wy, r.wa);
    hand(far.h, dim);
    this.at(c, S.head[0] + 4, S.head[1] - 1, r.torso * 0.25 + r.head, () => {
      c.scale(1.14, 1.14);
      const hair = P.helm;
      this.shape(c, [[-8, -24], [-20, -18], [-28, -5], [-21, -6], [-28, 7], [-18, 5], [-21, 16], [-10, 11], [-4, 12], [2, -10]], hair, 3.6);
      // face
      this.shape(c, [[-12, -14], [2, -24, 18, -14], [24, -3, 19, 9], [10, 18, 0, 16], [-13, 12, -12, -14]], this.cel(-13, 0, 21, -2, dim, skin, 0.34), 3.6);
      if (hurt) { cross(this, c, 0, -2, 3.8, INK, 2.8); cross(this, c, 16, -2, 3.2, INK, 2.8); }
      else {
        this.flat(c, [[-8, -7], [1, -13, 7.6, 0], [-1, 7, -8, -7]], "#fff6dc"); this.flat(c, [[23, -7], [15, -13, 11, 0], [19, 6, 23, -7]], "#fff6dc");
        this.flat(c, [[-0.6, -8], [5.4, -4.6], [5.6, 1.2], [0.6, 2]], INK); this.flat(c, [[17.6, -8], [13.4, -4.6], [13, 1.2], [17, 1.6]], INK);
        this.line(c, [[-10, -10], [7.6, -4]], INK, 3.4); this.line(c, [[24, -10], [11.6, -4]], INK, 3.2);
      }
      // beak
      this.shape(c, [[2, 8], [16, 10, 27, 9], [22, 18, 9, 17], [3, 15, 2, 8]], "#a5601c", 2.8);
      this.shape(c, [[-1, 8], [6, 1, 14, 1], [27, 2, 35, 11], [25, 9, 17, 12], [8, 13, -1, 8]], this.cel(2, 0, 10, 14, "#ffc84e", "#d98a26", 0.62), 3.2);
      this.line(c, [[17, 4.6], [20, 6]], "#7a4214", 1.8);
      // fringe and dish
      this.shape(c, [[-15, -27], [-27, -25], [-19, -20], [-26, -13], [-19, -15], [-21, -8], [-13, -14], [-10, -7], [-3, -17], [3, -11], [8, -17], [14, -11], [18, -17], [25, -13], [23, -20], [30, -24], [20, -27]], hair, 2.8);
      this.shape(c, [[-18, -27], [-17, -34, 2, -34], [22, -34, 23, -27], [21, -20, 2, -20], [-17, -20, -18, -27]], this.cel(-18, 0, 23, 0, "#bfa878", "#fbf1d4", 0.36), 3.4);
      this.shape(c, [[-14.5, -27.6], [-13, -32, 2, -32], [18, -32, 19.5, -27.6], [17, -23, 2, -23], [-13, -23, -14.5, -27.6]], this.cel(-13, 0, 17, 0, "#3a8fbd", "#6fcdeb", 0.4), 2.2);
      this.line(c, [[1, -29.4], [10, -29]], "#f0fcff", 1.8);
    });
    const near = this.arm(c, S, 7, holds ? [r.wx, r.wy] : S.spine(34, 14), 9.5, 6.2, skin, skin);
    hand(near.h, skin);
  },
  weapon(c, x, y, a) {
    this.at(c, x, y, a, () => {
      this.shape(c, [[-44, -3.4], [66, -3], [66, 3], [-44, 3.4]], this.cel(0, -4, 0, 4, "#e3c766", "#a8842f", 0.5), 3.4);
      for (const k of [-32, -10, 13, 36, 56]) this.line(c, [[k, -4], [k, 4]], "#6d5220", 2.4);
      this.shape(c, [[60, -5], [68, -5], [68, 5], [60, 5]], "#b5362f", 3);
      this.shape(c, [[67, -3], [74, -10, 80, -7], [102, 0], [80, 7], [74, 10, 67, 3]], this.cel(0, -7, 0, 7, "#f2f7fb", "#8fa0b8", 0.5), 3.4);
    });
  },
});

/* ===== Tanuki: belly, mallet, sake flask ===== */
const TANUKI_ARMS = { arm: [30, 32], spine: 54 };     // shoulders sit lower than the neck
defineFoe({
  id: "tanuki", level: "n5", temper: "heavy", name: "狸", sub: "TANUKI · THE TRICKSTER", call: "HIM", size: 1.04,
  intro: "Yesterday he was a teapot, this morning a milestone. Now the raccoon dog leans on his mallet, drums on his belly and demands a toll in sake, or in bruises.",
  colors: { foe: "#d99a5e", deep: "#74401f", glow: "#ffe2ba", slab: "#4f2d1c", under: "#150d0c", name: "#fff6e4" },
  palette: { robe: "#8a5a34", trim: "#f2deb4", skin: "#a87445", helm: "#33201f", crest: "#e3c078", cloth: "#2f8f86" },
  crest: [
    { fill: "#e3c078", d: "M50 0Q98 2 106 40 98 58 50 58 2 58-6 40 2 2 50 0Z" },
    { fill: "none", stroke: "#8f6a33", "stroke-width": "3", d: "M50 0 8 48M50 0 92 48M50 0 26 50M50 0 74 50" },
    { fill: "#33201f", d: "M12 20Q26 10 42 28L20 48ZM88 20Q74 10 58 28L80 48Z" },
    { fill: "#b07a48", d: "M50 22Q80 22 86 52 88 66 66 80L50 90 34 80Q12 66 14 52 20 22 50 22Z" },
    { fill: "#74401f", d: "M50 22Q80 22 86 52 88 66 66 80L50 90Z", opacity: ".45" },
    { fill: "#f2deb4", d: "M18 44 44 38 50 50 56 38 82 44 74 38 58 30H42L26 38ZM36 66Q50 54 64 66 64 84 50 88 36 84 36 66Z" },
    { fill: "#33201f", d: "M14 56Q26 42 44 48L46 60Q32 72 18 68ZM86 56Q74 42 56 48L54 60Q68 72 82 68Z" },
    { fill: "#ffd94a", d: "M27 54Q36 48 42 57 33 62 27 54ZM73 54Q64 48 58 57 67 62 73 54Z" },
    { fill: "#140d1c", d: "M33 51H39V60H34ZM67 51H61V60H66ZM41 62Q50 58 59 62 56 71 50 71 44 71 41 62Z" },
    { fill: "none", stroke: "#140d1c", "stroke-width": "3.4", d: "M50 70V75M38 74Q45 82 50 75 55 82 62 74" },
    { fill: "#5fae3c", d: "M50 28Q32 18 40-8 64 0 50 28Z" },
    { fill: "none", stroke: "#275c20", "stroke-width": "2.6", d: "M50 28Q50 10 42-4" },
  ],
  build: { leg: [21, 22], arm: [31, 32], spine: 64, neck: 9, chains: [[0.12, -28, 7, 10.5, 0.85]], gap: 112, size: 1.08, hop: 30, drop: [30, -23, 0.02] },
  poses: {
    idle:   pose(-10, -34, -0.02, 0.04, 42, -62, 1.5, 25, 0, -33, 0, -46, -66),
    coil:   pose(-20, -30, -0.2, 0.1, -10, -136, -2.5, 27, 0, -42, 0, 14, -128),
    dash:   pose(8, -42, 0.2, -0.1, 14, -146, -2.3, 34, -14, -34, -20, 32, -130),
    strike: pose(8, -30, 0.42, -0.28, 60, -62, 0.42, 42, 0, -42, 0, 44, -66),
    follow: pose(10, -27, 0.52, -0.32, 58, -52, 0.5, 42, 0, -43, 0, 42, -56),
    hit:    pose(-16, -34, -0.3, -0.2, 34, -112, -1.2, 28, -8, -36, 0, -54, -100),
    win:    pose(-4, -36, -0.08, -0.12, 46, -120, 1.5, 24, 0, -30, 0, 42, -62),
    fall:   pose(35, -36, 0, -0.1, 70, -56, 0, 43, -10, 19, -2, 34, -104),
  },
  draw(c, S) {
    const { r, P, B } = S, fur = P.skin, dim = hexTint(fur, -0.36), dark = P.helm, cream = P.trim, holds = this.holds(), hurt = this.state === "hit" || !holds, drinks = this.state === "win";
    S.B = TANUKI_ARMS;
    const leg = (fx, fy, col, side) => {
      const hip = [r.hx + side * 14, r.hy], kn = joint(hip[0], hip[1], fx, fy - 8, B.leg[0], B.leg[1], -1);
      this.limb(c, hip, kn, 17, 13, col); this.limb(c, kn, [fx, fy - 8], 12, 9.5, dark, 1.1);
      this.shape(c, [[fx - 11, fy - 9], [fx - 12, fy], [fx + 20, fy], [fx + 21, fy - 10, fx + 6, fy - 14]], dark);
      for (const x of [9, 15]) this.line(c, [[fx + x, fy - 1], [fx + x - 1, fy - 5]], "#8a6a5c", 1.8);
    };
    const paw = (h, col) => { this.ball(c, h[0], h[1], 9.5, col, 4); for (const k of [-3, 1.4]) this.line(c, [[h[0] + k + 2, h[1] - 6], [h[0] + k + 2.6, h[1] - 0.5]], "#8a6a5c", 1.7); };
    const flask = (x, y, a, k = 1) => this.at(c, x, y, a, () => {
      c.scale(k, k);
      this.shape(c, [[-4, 2], [-5, 8, -6, 11], [-17, 18, -14, 30], [-12, 39, 0, 39], [12, 39, 14, 30], [17, 18, 6, 11], [5, 8, 4, 2]], this.cel(-14, 0, 14, 0, "#9fa9a8", "#f2f0e2", 0.4), 3.6);
      this.shape(c, [[-5.5, -2], [5.5, -2], [5.5, 3], [-5.5, 3]], "#b5362f", 3);
      this.line(c, [[-6, 11], [0, 14, 6, 11]], P.cloth, 3.4);
      if (this.mode === "ink") { c.beginPath(); c.arc(2, 25, 5.4, 0, Math.PI * 2); c.strokeStyle = P.cloth; c.lineWidth = 2.6; c.stroke(); }
    });
    // striped tail
    const fat = [8, 13, 17, 19, 18, 14, 6], pts = this.cloth[0].map((p, i) => [p.x, Math.min(p.y, 1 - fat[i])]), T = along(pts, fat), n = pts.length, back = T.R.slice().reverse();
    c.save(); c.rotate(-r.tilt); c.translate(-this.offset(r), -r.lift);
    const q = pts[n - 1], o = pts[n - 2], tip = [q[0] + (q[0] - o[0]) * 0.55, q[1] + (q[1] - o[1]) * 0.55];
    this.shape(c, [T.L[0], ...soft(T.L), tip, back[0], ...soft(back)], fur);
    for (const j of [1, 3]) this.flat(c, [T.L[j], T.L[j + 1], [...pts[j + 1].map((v, i) => v + (pts[j + 1][i] - pts[j][i]) * 0.5), ...T.R[j + 1]], T.R[j], [...pts[j].map((v, i) => v + (pts[j + 1][i] - pts[j][i]) * 0.5), ...T.L[j]]], dark);
    this.flat(c, [T.L[5], T.L[6], tip, T.R[6], T.R[5]], dark);
    c.restore();
    if (drinks) this.weapon(c, r.ox, r.oy, r.wa);
    const far = this.arm(c, S, -17, [r.ox, r.oy], 13, 10, dim, hexTint(dark, -0.1));
    paw(far.h, dark);
    // straw hat on its back
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-10, -108], [-44, -112, -50, -76], [-50, -46, -26, -40], [0, -60, -10, -108]], this.cel(-50, -50, -16, -90, "#a37b3d", P.crest, 0.42));
      for (const [x, y] of [[-24, -107], [-41, -97], [-48, -78], [-45, -58]]) this.line(c, [[-22, -74], [x, y]], "#7d5a2a", 1.7);
    });
    leg(r.bx, r.by, dim, -1); leg(r.fx, r.fy, fur, 1);
    this.at(c, r.hx, r.hy, r.torso, () => {
      // the belly
      this.shape(c, [[-18, -68], [-44, -44, -38, -16], [-32, 9, 4, 9], [42, 8, 45, -20], [46, -48, 18, -68], [0, -76, -18, -68]], this.cel(-38, -20, 44, -34, dim, fur, 0.36), 4.4);
      this.flat(c, [[2, -62], [-18, -40, -12, -14], [-6, 6, 14, 6], [41, 4, 42.6, -20], [43, -46, 20, -62], [10, -66, 2, -62]], this.cel(-14, -10, 42, -34, "#c9a878", cream, 0.3));
      this.line(c, [[14, -17], [18, -13], [22, -17]], "#8a6038", 2.6);
      for (const s of [[[-31, -34], [-25, -31], [-29, -26]], [[-31, -22], [-24, -19], [-28, -14]]]) this.line(c, s, tint(fur, -0.65), 2.2);
      // apron and rope
      this.shape(c, [[-12, -2], [34, -4], [31, 21], [10, 25, -10, 20]], this.cel(-12, 0, 34, 0, tint(P.cloth, -0.4), P.cloth, 0.34), 3.8);
      if (this.mode === "ink") { c.beginPath(); c.arc(13, 10, 5.6, 0, Math.PI * 2); c.strokeStyle = "#f6ecd2"; c.lineWidth = 2.6; c.stroke(); }
      this.shape(c, [[-38, -14], [-10, 3, 14, 1], [36, 0, 44, -10], [43, -3], [34, 8, 14, 8], [-14, 9, -37, -6]], "#efe0b4", 3.4);
      for (const [x, y] of [[-28, -5], [-17, 0], [-5, 4], [8, 4.6], [21, 4], [33, 0]]) this.line(c, [[x - 2, y - 2.4], [x + 3, y + 3]], "#94743a", 1.9);
    });
    if (!drinks) {                    // the flask hangs from the rope and swings aside before it touches the ground
      const [fx, fy] = S.spine(-28, 9), high = -(fx * Math.sin(r.tilt) + fy * Math.cos(r.tilt) + r.lift * (holds ? 0 : 1)) - 6;
      this.at(c, fx, fy, -Math.acos(clamp(high / 33, 0.12, 1)) - r.tilt, () => { this.line(c, [[0, -2], [0, 5]], "#efe0b4", 3); flask(0, 5, 0, 0.8); });
    }
    if (holds && !drinks) this.weapon(c, r.wx, r.wy, r.wa);
    const near = this.arm(c, S, 14, [r.wx, r.wy], 14, 11, fur, dark);
    if (drinks) flask(near.h[0] + 4, near.h[1] - 16, -0.2, 0.95);
    paw(near.h, dark);
    this.at(c, S.head[0] + 6, S.head[1] - 2, r.torso * 0.4 + r.head, () => {
      const ear = (x, k, col) => { this.shape(c, [[x - 9, -14], [x - 13 + k, -34, x + k, -34], [x + 13 + k, -32, x + 9, -13]], dark); this.flat(c, [[x - 4, -17], [x - 6 + k, -28, x + k, -28], [x + 6 + k, -27, x + 4, -16]], col); };
      ear(-13, -4, "#7a5148"); ear(17, 4, "#c08a72");
      // cheeks and skull
      this.shape(c, [[-19, -13], [0, -30, 20, -14], [29, -4], [34, 6], [26, 7], [25, 14], [12, 24, 0, 21], [-14, 20, -19, 12], [-28, 12], [-23, 5], [-30, -1]], this.cel(-24, 0, 29, -4, dim, fur, 0.36));
      this.flat(c, [[-13, -11], [0, -19, 5, -7], [10, -19, 22, -11], [14, -21, 5, -17], [-4, -22, -13, -11]], cream);
      // mask
      this.flat(c, [[-20, -1], [-11, -14, 3, -7], [5, 3], [-4, 14, -17, 9]], dark); this.flat(c, [[28, 0], [20, -13, 10, -7], [9, 3], [17, 12, 26, 8]], dark);
      if (hurt) { cross(this, c, -4, 0, 3.6, "#ffe9b8", 2.8); cross(this, c, 18, 0, 3.2, "#ffe9b8", 2.8); }
      else {
        this.flat(c, [[-10, -4], [-2, -6, 2, 2], [-5, 6, -10, -4]], "#ffd94a"); this.flat(c, [[24, -4], [17, -6, 12.6, 2], [19, 6, 24, -4]], "#ffd94a");
        this.flat(c, [[-4, -3], [0, -1.6], [0, 2.6], [-4, 2.6]], INK); this.flat(c, [[18, -3], [14.6, -1.6], [14.6, 2.4], [18, 2.4]], INK);
        this.line(c, [[-13, -8], [3, -1.4]], INK, 3.2); this.line(c, [[26, -8], [12, -1.4]], INK, 3.2);
      }
      // muzzle
      this.shape(c, [[-2, 9], [2, 1, 9, 1], [19, 1, 22, 9], [21, 19, 10, 20], [-1, 19, -2, 9]], this.cel(-2, 0, 22, 0, "#cfae7e", cream, 0.3), 2.8);
      this.flat(c, [[4, 3], [10, 0, 17, 3], [15, 9, 10.6, 9], [6, 9, 4, 3]], INK); this.line(c, [[8, 4], [11, 3.6]], "#fff", 1.6);
      if (this.state === "attack") {
        this.flat(c, [[2, 11], [10, 14, 19, 10.6], [18, 19, 11, 19], [4, 19, 2, 11]], "#3a0d16");
        this.flat(c, [[4, 12], [7.4, 12.6], [6.4, 16.4]], "#fff6dc"); this.flat(c, [[17.4, 11.6], [14, 12.6], [15.4, 16.2]], "#fff6dc");
      } else { this.line(c, [[2, 12], [6, 17, 10.6, 12.4], [15, 17, 19, 11.6]], INK, 2.2); this.flat(c, [[15, 14], [18.4, 12.6], [17.6, 17]], "#fff6dc"); }
      // the leaf it changes shape with
      this.shape(c, [[4, -21], [-14, -28, -13, -46], [8, -44, 4, -21]], this.cel(-14, -30, 6, -36, "#3f8a35", "#7cc24a", 0.5), 3.2);
      this.line(c, [[3, -23], [0, -34, -9, -42]], "#275c20", 1.8);
    });
  },
  weapon(c, x, y, a) {
    this.at(c, x, y, a, () => {
      this.shape(c, [[-24, -4.4], [46, -4.4], [46, 4.4], [-24, 4.4]], this.cel(0, -4, 0, 4, "#c98f52", "#7a4a2a", 0.5), 3.6);
      for (const k of [-16, -9, -2]) this.line(c, [[k, -4], [k + 4, 4]], "#f2deb4", 2);
      this.shape(c, [[34, -31], [62, -31], [65, 0, 62, 31], [34, 31], [31, 0, 34, -31]], this.cel(34, 0, 63, 0, "#d9a261", "#96602f", 0.46), 4.4);
      this.line(c, [[41, -27], [39, 0, 41, 26]], "#8a5527", 1.8); this.line(c, [[54, -26], [56, 0, 54, 27]], "#5f3818", 1.8);
      for (const k of [-21, 21]) this.shape(c, [[32, k - 3.6], [64, k - 3.6], [64, k + 3.6], [32, k + 3.6]], "#454160", 3);
    });
  },
});

/* ===== Karakasa: the umbrella that hops ===== */
defineFoe({
  id: "karakasa", level: "n5", temper: "quick", name: "唐傘", sub: "KARAKASA · THE LOST UMBRELLA", call: "IT", size: 1.06,
  intro: "Someone left an umbrella at the gate a hundred years ago. It has since grown an eye, a leg and a very long tongue, and it would like a word about that.",
  colors: { foe: "#b88cf0", deep: "#54308a", glow: "#ecdcff", slab: "#40246e", under: "#120c1c", name: "#fff6e4" },
  palette: { robe: "#7446b0", trim: "#f3e3bd", skin: "#e0a878", helm: "#2a1838", crest: "#f3e3bd", cloth: "#e8445a" },
  crest: [
    { fill: "#2a1838", d: "M44-16H56L60 4H40Z" },
    { fill: "#8450c4", d: "M50-6Q82 30 98 78L82 70 66 82 50 72 34 82 18 70 2 78Q18 30 50-6Z" },
    { fill: "#4c2a80", d: "M50-6Q82 30 98 78L82 70 66 82 50 72Z", opacity: ".6" },
    { fill: "#f3e3bd", d: "M50 8 62 9Q68 16 71 21 50 27 29 21 32 16 38 9Z" },
    { fill: "none", stroke: "#2a1838", "stroke-width": "2.4", d: "M50-6Q28 30 18 70M50-6Q72 30 82 70" },
    { fill: "#fff8e6", d: "M22 43Q50 14 78 43 50 70 22 43Z" },
    { fill: "#d8303f", d: "M50 28A14 14 0 1 0 50 57 14 14 0 1 0 50 28Z" },
    { fill: "#140d1c", d: "M50 34A8 8 0 1 0 50 51 8 8 0 1 0 50 34ZM18 38Q50 8 82 38L78 44Q50 20 22 44Z" },
    { fill: "#2a0c1c", d: "M26 62Q50 70 74 62 70 82 50 82 30 82 26 62Z" },
    { fill: "#e8445a", d: "M42 72H60Q62 88 72 92 66 102 52 98 42 92 42 72Z" },
    { fill: "#fff8e6", d: "M32 64 41 67 37 74ZM68 64 59 67 63 74Z" },
  ],
  build: { leg: [29, 30], arm: [17, 18], spine: 60, neck: 30, chains: [], gap: 118, size: 1.02, hop: 46 },
  // w: tip of the tongue and its direction · head: bend of the tip · by: arms in 1/100 rad below the horizontal · ox: how far open, 0-100
  poses: {
    idle:   pose(-6, -52, 0.1, 0.12, 42, -44, 1.0, 2, 0, 0, 50, 62, 0),
    coil:   pose(-14, -30, -0.2, 0.5, 20, -36, 1.2, 2, 0, 0, 90, 5, 0),
    dash:   pose(4, -60, 0.3, -0.35, 34, -84, 0.2, 8, -14, 4, 20, 112, 0),
    strike: pose(8, -48, 0.42, -0.4, 118, -84, -0.15, 16, 0, 12, 70, 112, 0),
    follow: pose(10, -44, 0.5, -0.3, 120, -66, 0.6, 16, 0, 12, 80, 105, 0),
    hit:    pose(-14, -50, -0.38, -0.5, 34, -100, -1.2, 4, -1, 0, -60, 90, 0),
    win:    pose(-2, -58, -0.04, 0.05, 52, -92, -1.0, 2, 0, 0, -70, 90, 0),
    fall:   pose(28, -50, -0.4, 0.1, 62, -44, 2.3, 22, -4, 18, 130, 30, 0),
  },
  draw(c, S) {
    const { r, P, B, spine } = S, open = r.ox / 100, still = calm(), holds = this.holds(), hurt = this.state === "hit" || !holds;
    const col = P.robe, dim = hexTint(col, -0.4), R = 28 + 21 * open, top = -112 + 8 * open, rim = -2 - 12 * open;
    const N = 6, spin = this.state === "attack" ? r.dash * 7 : 0, off = (spin - Math.floor(spin)) * Math.PI / N;
    // a point of the paper: t = round the pole (-90° … 90°), k = from the tip to the rim
    const at = (t, k) => [R * Math.sin(t) * Math.pow(k, 0.62), top + (rim - top) * k + Math.cos(t) * 9 * k];
    const world = (x, y) => spine(x, -y);
    const arm = (x, dir, sk) => {
      const th = r.by / 100 + (still ? 0 : Math.sin(this.clock * 2.6 + dir) * 0.12), sh = world(x, -36), h = [sh[0] + Math.cos(th) * 29 * dir, sh[1] + Math.sin(th) * 29], el = joint(sh[0], sh[1], h[0], h[1], B.arm[0], B.arm[1], dir);
      this.limb(c, sh, el, 4, 3.6, sk); this.limb(c, el, h, 3.8, 3.2, sk);
      for (const k of [-0.7, 0, 0.7]) { const a = Math.atan2(h[1] - el[1], h[0] - el[0]) + k; this.shape(c, [[h[0], h[1]], [h[0] + Math.cos(a) * 9, h[1] + Math.sin(a) * 9]], sk, 6.4); }
      if (this.mode === "ink") for (const k of [-0.7, 0, 0.7]) { const a = Math.atan2(h[1] - el[1], h[0] - el[0]) + k; this.line(c, [[h[0], h[1]], [h[0] + Math.cos(a) * 9, h[1] + Math.sin(a) * 9]], sk, 3); }
      this.ball(c, h[0], h[1], 4.6, sk, 3.2);
    };
    arm(-R * 0.55, -1, hexTint(P.skin, -0.35));
    // underside
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-R, rim], [-R * 0.9, rim - 9, 0, rim - 9], [R * 0.9, rim - 9, R, rim], [R * 0.8, rim + 11, 0, rim + 11], [-R * 0.8, rim + 11, -R, rim]], P.helm);
    });
    // the leg in its wooden shoe
    const fx = r.fx, fy = r.fy, hip = world(0, rim - 2), kn = joint(hip[0], hip[1], fx, fy - 17, B.leg[0], B.leg[1], -1);
    this.limb(c, kn, [fx, fy - 17], 8.6, 5.6, P.skin, 1.3); this.limb(c, hip, kn, 10, 8, P.skin, 1.1);
    this.shape(c, [[fx - 8, fy - 20], [fx - 10, fy - 10], [fx + 17, fy - 10], [fx + 18, fy - 17, fx + 6, fy - 21]], P.skin, 3.6);
    this.line(c, [[fx + 1, fy - 20], [fx + 11, fy - 11]], P.cloth, 3.4);
    for (const x of [-8, 9]) this.shape(c, [[fx + x, fy - 7], [fx + x + 6, fy - 7], [fx + x + 6, fy], [fx + x, fy]], "#7a4a2a", 3.2);
    this.shape(c, [[fx - 15, fy - 11], [fx + 21, fy - 11], [fx + 20, fy - 5], [fx - 14, fy - 5]], "#c98f52", 3.4);
    this.at(c, r.hx, r.hy, r.torso, () => {
      // cap and tip, nodding
      this.at(c, 0, top + 8, r.head, () => {
        this.shape(c, [[-3, -2], [-2.6, -20], [2.6, -20], [3, -2]], "#c98f52", 3.4);
        this.shape(c, [[-9, 5], [-5, -10], [5, -10], [9, 5]], this.cel(-9, 0, 9, 0, P.helm, "#5a3a6a", 0.45), 3.6);
      });
      // oiled paper
      const side = (t, a, b) => [0.2, 0.4, 0.6, 0.8, 1].map((k) => at(t, a + (b - a) * k));
      const edge = [], ribs = [];
      for (let i = 0; i <= N; i++) { const t = -HALF + i * Math.PI / N + off; if (t < HALF - 0.02 && t > -HALF + 0.02) ribs.push(t); }
      const ts = [HALF, ...ribs.slice().reverse(), -HALF];
      for (let i = 1; i < ts.length; i++) { const m = at((ts[i] + ts[i - 1]) / 2, 0.93), e = at(ts[i], 1); edge.push([m[0], m[1], e[0], e[1]]); }
      const left = side(-HALF, 0.03, 1).reverse().slice(1);
      this.shape(c, [at(-HALF, 0.03), at(HALF, 0.03), ...side(HALF, 0.03, 1), ...edge, ...left], this.cel(-R, 0, R, 0, dim, col, 0.42), 4.4);
      const band = (a, b, light, dark) => {
        const row = (k) => [-1, -0.6, -0.2, 0.2, 0.6, 1].map((s) => at(s * HALF * 0.97, k));
        this.flat(c, [...row(a), ...row(b).reverse()], this.cel(-R, 0, R, 0, dark, light, 0.42));
      };
      band(0.2, 0.31, P.trim, "#b09a7c"); band(0.86, 0.91, P.trim, "#b09a7c");
      for (const t of ribs) this.line(c, [at(t, 0.05), ...side(t, 0.05, 0.97)], tint(col, -0.68), 1.9);
      // a patch from better days
      this.shape(c, [[-R * 0.62, -40], [-R * 0.36, -42], [-R * 0.33, -30], [-R * 0.6, -28]], "#b9a27e", 2.4);
      // face
      const ex = 6 + open * 2, ey = -56;
      if (hurt) { this.shape(c, [[ex - 17, ey], [ex, ey - 17, ex + 17, ey], [ex, ey + 15, ex - 17, ey]], hexTint(col, 0.2), 3.4); this.line(c, [[ex - 14, ey + 1], [ex, ey + 9, ex + 14, ey + 1]], INK, 3.6); }
      else {
        this.shape(c, [[ex - 19, ey + 1], [ex - 2, ey - 21, ex + 19, ey - 1], [ex + 1, ey + 19, ex - 19, ey + 1]], this.cel(ex - 18, 0, ex + 18, 0, "#d3c3b4", "#fffaf0", 0.32), 3.6);
        if (this.mode === "ink") for (const [q, f] of [[8.6, "#d8303f"], [5, INK]]) { c.beginPath(); c.arc(ex + 4, ey, q, 0, Math.PI * 2); c.fillStyle = f; c.fill(); }
        this.flat(c, [[ex + 5, ey - 5], [ex + 9, ey - 4], [ex + 6, ey - 1]], "#fff");
        this.shape(c, [[ex - 21, ey - 7], [ex - 4, ey - 25, ex + 21, ey - 7], [ex + 4, ey - 12, ex - 21, ey - 7]], hexTint(col, -0.15), 3);
      }
      this.shape(c, [[-11, -34], [6, -27, 27, -35], [26, -17, 9, -16], [-6, -17, -11, -34]], "#2a0c1c", 3.2);
      this.flat(c, [[-7, -32], [0, -30], [-3, -24]], "#fffaf0"); this.flat(c, [[24, -33], [17, -31], [20.6, -25]], "#fffaf0");
    });
    arm(R * 0.74, 1, P.skin);
    // the tongue
    const m0 = world(8, -25), wag = still || this.state !== "idle" && this.state !== "win" ? 0 : Math.sin(this.clock * 3.1) * 4, tip = [r.wx + wag * 0.4, r.wy + wag];
    const len = Math.hypot(tip[0] - m0[0], tip[1] - m0[1]), a0 = r.torso + 0.35;
    const p1 = [m0[0] + Math.cos(a0) * len * 0.42, m0[1] + Math.sin(a0) * len * 0.42], p2 = [tip[0] - Math.cos(r.wa) * len * 0.42, tip[1] - Math.sin(r.wa) * len * 0.42];
    const mid = [], w = [];
    for (let i = 0; i <= 9; i++) {
      const t = i / 9, u = 1 - t;
      mid.push([0, 1].map((k) => u * u * u * m0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * tip[k])); w.push(5.6 + 3.6 * t * t - (i === 9 ? 3 : 0));
    }
    const T = along(mid, w), rr = T.R.slice().reverse(), end = [tip[0] + Math.cos(r.wa) * 8, tip[1] + Math.sin(r.wa) * 8];
    this.shape(c, [T.L[0], ...soft(T.L), [end[0], end[1], ...rr[0]], ...soft(rr), [m0[0] - Math.cos(a0) * 9, m0[1] - Math.sin(a0) * 9, ...T.L[0]]], P.cloth, 3.8);
    const low = mid.map((p, i) => [(p[0] + T.L[i][0] * 2) / 3, (p[1] + T.L[i][1] * 2) / 3]);
    this.flat(c, [low[0], ...soft(low), T.L[9], ...soft(T.L.slice().reverse())], "#a3243f");
    this.line(c, [mid[1], ...soft(mid.slice(1, 9))], "#8a1c38", 1.8);
  },
});
}
