/* Kanji Duel — two more N2 enemies: Tesso, Teppō. The place: a burning castle at night. */
"use strict";
{
  /* poses may carry more numbers than the usual ones; they are blended the same way
     jaw: how far the mouth is open */
  const more = (extra, ...n) => ({ ...pose(...n), ...extra });
  const lerp = (a, b, e) => a + (b - a) * e;
  const lerp2 = (a, b, e) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e)];
  const fallen = (f, r) => (f.state === "defeat" ? clamp(-r.tilt / 1.45, 0, 1) : 0);
  const out = (f) => f.state === "defeat" && f.t > 0.55;           // eyes closed
  const curve = (p0, p1, p2, p3, n) => Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1), u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    return [0, 1].map((j) => p0[j] * k[0] + p1[j] * k[1] + p2[j] * k[2] + p3[j] * k[3]);
  });
  const soft = (l) => l.slice(1).map((p, j) => (j === l.length - 2 ? p : [p[0], p[1], (p[0] + l[j + 2][0]) / 2, (p[1] + l[j + 2][1]) / 2]));
  /* a bent tube along points with a half width for each; shade: colour of the side to the right of its direction */
  const tube = (f, c, pts, ws, fill, shade, ink = 4, from = 0.1) => {
    const n = pts.length, side = (k) => pts.map((p, j) => {
      const a = pts[Math.max(0, j - 1)], b = pts[Math.min(n - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [p[0] - (b[1] - a[1]) / d * ws[j] * k, p[1] + (b[0] - a[0]) / d * ws[j] * k];
    });
    const L = side(1), R = side(-1).reverse(), M = side(from);
    f.shape(c, [L[0], ...soft(L), R[0], ...soft(R)], fill, ink);
    if (shade) f.flat(c, [M[0], ...soft(M), R[0], ...soft(R)], shade);
  };
  /* the ground's own frame: x from the figure's place, y 0 on the ground, whatever the body does */
  const world = (f, c, S, draw) => { c.save(); c.rotate(-S.r.tilt); c.translate(-f.offset(S.r), -S.r.lift); draw(); c.restore(); };
  const toWorld = (f, r, [x, y]) => { const k = Math.cos(r.tilt), s = Math.sin(r.tilt); return [f.offset(r) + x * k - y * s, r.lift + x * s + y * k]; };
  const there = (f) => f.offset({ dash: 1, px: 4 });               // where the figure stands when its blow lands
  const hitAt = () => PACE.impact / 1000;          // game.js, which knows it, comes after this file

  /* ===== Tesso: the abbot who became a rat with iron teeth, his stolen sutra and his small following ===== */
  const SCRAPS = [[92, -62, -60, -190, 5, 8], [100, -48, 70, -150, -7, 7], [88, -34, 150, -170, 8, 6.5], [106, -70, 40, -240, 6, 4.4], [96, -30, -30, -90, -9, 7], [92, -70, 110, -230, 7, 4], [110, -54, 120, -110, -5, 4.4], [84, -28, -90, -190, 9, 5], [98, -84, 90, -210, -6, 3.8]];
  const ironPaw = (f, c, h, a, fur, steel) => f.at(c, h[0], h[1], a, () => {
    for (const k of [1.2, 0, -1.2]) f.shape(c, [[1, k * 3.6 - 2.8], [16, k * 6.4 - 8, 25 - Math.abs(k), k * 8 + 6], [13, k * 6 - 0.5, 1, k * 3.6 + 2.8]], steel, 3);
    f.ball(c, 0, 0, 6.8, fur, 3.6);
    f.line(c, [[2, -3.4], [6, -3.6]], tint("#6d7482", -0.65), 1.6); f.line(c, [[2.6, 0.8], [6.6, 0.8]], tint("#6d7482", -0.65), 1.6);
  });
  /* a small rat; run: phase of its legs */
  const mouse = (f, c, x, y, s, run, col, up = 0) => f.at(c, x, y, -up, () => {
    c.scale(s, Math.abs(s));
    const k = Math.sin(run) * 4;
    f.line(c, [[-12, -4], [-22, -1, -27, -8 + k * 0.6], [-31, -14, -36, -10]], INK, 4.6); f.line(c, [[-12, -4], [-22, -1, -27, -8 + k * 0.6], [-31, -14, -36, -10]], "#c98a86", 2);
    f.line(c, [[-8, -3], [-9 + k, 0]], INK, 4); f.line(c, [[7, -3], [8 - k, 0]], INK, 4);
    f.shape(c, [[-14, -3], [-15, -14, -3, -14], [6, -14, 12, -9], [18, -6, 23, -4], [18, -1, 10, -1], [0, 0, -14, -3]], col, 3.4);
    f.flat(c, [[-13, -4], [0, -7, 18, -4], [16, -1.4, 10, -1.4], [0, -0.6, -13, -4]], tint(col, -0.45));
    f.ball(c, 3, -13.4, 3.3, "#c98a86", 2.8);
    if (f.mode === "ink") { c.globalAlpha = f.alpha * 0.35; f.ball(c, 12, -7.6, 4.6, "#ff5a2a", 0.01); c.globalAlpha = f.alpha; f.flat(c, [[9.6, -9.4], [15, -7.4], [11, -5.4]], "#ffd36a"); }
  });
  defineFoe({
    id: "tesso", level: "n2", temper: "quick", name: "鉄鼠", sub: "TESSO · THE IRON RAT", call: "HIM", size: 1.1,
    intro: "Cheated of an emperor’s promise, a monk came back as a rat with iron teeth. He has devoured libraries of sutras. Your kanji notes smell delicious.",
    colors: { foe: "#f0a500", deep: "#7a4300", glow: "#ffe2a0", slab: "#5c3206", under: "#8a8f9c", name: "#fff0cf" },
    palette: { robe: "#e58a1c", trim: "#6b3f28", skin: "#d9968f", helm: "#737b8b", crest: "#ffd27a", cloth: "#f3e6c4" },
    crest: [
      { fill: "#140d1c", d: "M30 38Q-4 36-4 10-2-12 20-12 38-10 41 10H59Q62-10 80-13 102-14 104 10 104 36 70 38L78 62 64 82 60 100H40L36 82 22 62Z" },
      { fill: "#737b8b", d: "M28 33Q1 32 1 10 3-7 20-7 34-6 37 13ZM72 33Q99 32 99 11L88 9 91-3 82-1 78-8Q66-6 63 13Z" },
      { fill: "#d9968f", d: "M28 27Q9 26 9 10 10 0 20 0 29 1 32 17ZM72 27Q91 26 91 17L81 13 82 6 75 2Q69 5 68 17Z" },
      { fill: "#8b93a3", d: "M50 9Q74 10 80 36L74 56 62 72H38L26 56 20 36Q26 10 50 9Z" },
      { fill: "#555c6c", d: "M50 9Q74 10 80 36L74 56 62 72H50Z" },
      { fill: "#140d1c", d: "M20 27 48 42 46 56 27 52ZM80 27 52 42 54 56 73 52Z" },
      { fill: "#ff3d2a", d: "M27 37 45 46 42 53 31 49ZM73 37 55 46 58 53 69 49Z" },
      { fill: "#ffe28a", d: "M35 42 39 44 38 51 35 50ZM65 42 61 44 62 51 65 50Z" },
      { fill: "#d9968f", d: "M40 60Q50 54 60 60L55 70H45Z" },
      { fill: "#e58a1c", d: "M12 66 36 78 40 100H4ZM88 66 64 78 60 100H96Z" },
      { fill: "#f4f9ff", stroke: "#140d1c", "stroke-width": "3", d: "M37 71H50V99L40 93Z" },
      { fill: "#a9b8d2", stroke: "#140d1c", "stroke-width": "3", d: "M50 71H63L60 93 50 99Z" },
    ],
    build: { leg: [27, 25], arm: [27, 27], spine: 62, neck: 9, chains: [[0.3, -30, 10, 9.5, 0.85]], gap: 116, size: 1, hop: 16, drop: [46, -8, 0] },
    poses: {
      idle:   more({ jaw: 0.35 }, -14, -42, 0.5, -0.12, 46, -62, 0.5, 14, 0, -26, 0, -40, -66),
      coil:   more({ jaw: 0.1 }, -28, -34, 0.74, -0.38, 4, -42, 0.1, 10, 0, -42, 0, -56, -54),
      dash:   more({ jaw: 1 }, 4, -40, 1.24, -0.6, 78, -40, -0.1, 14, -14, -44, -10, -44, -72),
      strike: more({ jaw: 1 }, 4, -34, 1.02, -0.42, 84, -46, 0.3, 38, 0, -40, 0, -40, -62),
      follow: more({ jaw: 0.3 }, 8, -32, 1.1, -0.32, 74, -24, 0.9, 40, 0, -40, 0, -42, -56),
      hit:    more({ jaw: 0.9 }, -18, -42, -0.12, -0.5, 32, -72, -0.5, 16, -6, -32, 0, -52, -86),
      win:    more({ jaw: 0.8 }, -10, -47, 0.24, -0.4, 46, -66, -0.55, 14, 0, -24, 0, -42, -112),
      fall:   more({ jaw: 0.5 }, 11, -36, 0.06, -0.34, 48, -66, 0.5, 40, -12, 25, -4, 38, -48),
    },
    draw(c, S) {
      const { r, P, B } = S, now = calm() ? 0 : this.clock, down = fallen(this, r), fur = P.helm, dim = hexTint(fur, -0.36), pale = hexTint(fur, 0.34), saf = P.robe, sdim = hexTint(saf, -0.36), steel = "#e9f1fb";
      const fight = this.state === "attack", off = this.offset(r), scurry = now * (fight ? 34 : 9);
      const small = (x, s, k, y = 0) => mouse(this, c, off + x + Math.sin(now * 1.7 + k) * 4, y - (fight ? Math.abs(Math.sin(scurry * 0.5 + k)) * 5 : 0), s, Math.sin(now * 1.7 + k + 1.2) > 0 || fight ? scurry + k : k, k === 2 ? "#4a4452" : "#5b5560");
      const h = [r.hx, r.hy], hw = toWorld(this, r, S.spine(-10, 2)), sway = Math.sin(now * 1.8) * 7;
      world(this, c, S, () => {
        // tail: a long bare whip in the ground's frame, so that it never sinks in; on the ground it lies flat
        const p = curve(hw, lerp2([hw[0] - 34, hw[1] + 40], [hw[0] + 20, -4], down), lerp2([hw[0] - 84, -2], [hw[0] + 50, -4], down), lerp2([hw[0] - 72 - sway * 0.6, hw[1] - 26 + sway], [hw[0] + 86, -5], down), 13);
        const w = [7, 6.6, 6.2, 5.8, 5.4, 5, 4.6, 4.1, 3.6, 3, 2.4, 1.7, 0.8];
        p.forEach((q, i) => { q[1] = Math.min(q[1], -w[i] - 1); });
        tube(this, c, p, w, P.skin, hexTint(P.skin, -0.36), 4, 0);
        for (let i = 1; i < 12; i++) { const a = p[i - 1], b = p[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d * w[i] * 0.86, ny = (b[0] - a[0]) / d * w[i] * 0.86; this.line(c, [[p[i][0] + nx, p[i][1] + ny], [p[i][0] - nx, p[i][1] - ny]], "#8d5257", 1.6); }
        small(lerp(-62, 78, down), 0.86, 2);
        // three cuts where the claw went through
        const e = this.t - hitAt() + 0.02;
        if (fight && !calm() && e > 0 && e < 0.2) for (const k of [0, 1, 2]) { const w = 6 * (1 - e / 0.2), x = there(this) + 98 + k * 12, y = -58 + k * 5, l = 48 * Math.min(1, e / 0.05); this.shape(c, [[x - 10, y - 22], [x + 20 + w, y + l * 0.3, x - 6, y + l], [x + 13 - w, y + l * 0.3, x - 10, y - 22]], "#fff1c4", 2.8); }
      });
      // the sutra streams from the hand behind him
      const far = this.arm(c, S, -10, [r.ox, r.oy], 8, 5, sdim, dim);
      if (this.holds()) {
        const free = this.cloth[0], hand = toWorld(this, r, far.h), dx = hand[0] - 4 - free[0].x, dy = hand[1] - free[0].y;
        this.cloth[0] = free.map((p) => ({ x: p.x + dx, y: Math.min(p.y + dy, -9) }));                       // hung on the hand, and never into the ground
        const { L, R } = this.ribbon(c, S, 0, 19, 21, P.cloth, "#cdb98f", true);
        this.cloth[0] = free;
        world(this, c, S, () => { for (let j = 1; j < L.length - 1; j++) for (const k of j % 3 ? [0.24, 0.5, 0.72] : [0.3, 0.62]) { const x = lerp(L[j][0], R[j][0], k), y = lerp(L[j][1], R[j][1], k); this.line(c, [[x - 2, y - 1.4], [x + 2, y + (j + k * 10 & 1 ? 1.6 : -1)]], "#2a1c28", 2); } });
        this.at(c, far.h[0] - 2, far.h[1], 0.16, () => { this.shape(c, [[-6, -13], [6, -13], [6, 13], [-6, 13]], this.cel(-6, 0, 6, 0, P.cloth, "#cdb98f", 0.5), 3.6); this.shape(c, [[-3.4, -18], [3.4, -18], [3.4, -13], [-3.4, -13]], "#a3283a", 3); this.shape(c, [[-3.4, 13], [3.4, 13], [3.4, 18], [-3.4, 18]], "#a3283a", 3); });
      }
      ironPaw(this, c, far.h, this.holds() ? 0.1 : 0.7, dim, "#a3b1ca");
      const leg = (fx, fy, side, col) => {
        const hip = [h[0] + side * 5, h[1] + 2], an = [fx - 13, fy - 12], kn = joint(hip[0], hip[1], an[0], an[1], B.leg[0], B.leg[1] - 4, -1).map((v, i) => (i ? Math.min(v, -11) : v)), nail = side > 0 ? steel : "#a3b1ca";
        for (const x of [4, 9, 14]) this.shape(c, [[fx + x - 4, fy - 5], [fx + x + 3, fy - 5, fx + x + 7, fy], [fx + x - 3, fy]], nail, 2.6);
        this.shape(c, [[an[0] - 5, an[1] + 1], [an[0] - 5, fy - 2, an[0] + 2, fy], [fx + 9, fy], [fx + 11, fy - 6, fx + 2, fy - 8], [an[0] + 8, an[1] + 2, an[0] + 5, an[1] - 4]], side > 0 ? P.skin : hexTint(P.skin, -0.36), 3.6);
        this.limb(c, kn, an, 8, 5, col); this.limb(c, hip, kn, 14, 9, col, 1.12);
        this.line(c, [[kn[0] - 6, kn[1] + 3], [kn[0] - 1, kn[1] + 6]], tint(fur, -0.6), 1.8);
      };
      leg(r.bx, r.by, -1, dim);
      const s = Math.sin(now * 2.4) * 1.6, hem = this.state === "defeat" ? 1 - 0.36 * clamp(this.t / 0.35, 0, 1) : 1;                  // he kneels on it when he falls
      this.at(c, h[0], h[1], r.torso * 0.45 * (1 - down), () => { c.scale(1, hem); this.shape(c, [[-14, -8], [13, -8], [19, 12], [22 + s, 24], [13, 17], [11 + s, 30], [4, 19], [-2 + s, 32], [-7, 20], [-15 + s, 30], [-17, 17], [-26 + s, 21], [-21, 4]], this.cel(-22, 0, 18, 0, tint(P.trim, -0.45), P.trim, 0.45)); });
      leg(r.fx, r.fy, 1, fur);
      const neck = S.spine(-1, 50);
      this.at(c, h[0], h[1], r.torso, () => {
        // mane along the crooked back, then the starved body in its robe
        const m = 9 * down;
        this.shape(c, [[-20, -22], [-33 + m, -31], [-25, -36], [-38 + m, -47], [-26, -50], [-36 + m, -64], [-21, -63], [-26 + m, -79], [-10, -72], [-8, -84], [4, -70], [6, -40]], this.cel(-36, 0, 6, 0, dim, fur, 0.4));
        this.shape(c, [[-13, 0], [-25, -14, -26, -36], [-25, -60, -8, -66], [8, -66, 14, -54], [21, -32, 12, 0]], this.cel(-20, 0, 18, 0, fur, pale, 0.5));
        for (const y of [-36, -29, -22]) this.line(c, [[4, y], [11, y + 4, 16, y - 1]], tint(fur, -0.5), 2);
        this.shape(c, [[-14, 0], [-27, -14, -28, -36], [-27, -58, -12, -65], [-4, -66], [2, -50], [4, -30, 13, -12], [13, 0]], this.cel(-27, 0, 12, 0, sdim, saf, 0.4));
        // a priest's robe is sewn from patches
        const seam = tint(saf, -0.52);
        this.line(c, [[-17, -62], [-8, -36, -6, -4]], seam, 1.8); this.line(c, [[-27, -42], [-14, -42, 2, -44]], seam, 1.8); this.line(c, [[-25, -20], [-10, -20, 8, -20]], seam, 1.8);
        this.flat(c, [[-15, -38], [-7, -39], [-6, -25], [-14, -24]], P.trim); this.line(c, [[-17, -34], [-13, -34]], P.crest, 1.4); this.line(c, [[-16, -28], [-12, -28]], P.crest, 1.4); this.line(c, [[-9, -33], [-4, -33]], P.crest, 1.4);
        this.line(c, [[-4, -65], [3, -49], [5, -30, 13, -13]], P.crest, 2.4);
      });
      this.at(c, h[0], h[1], r.torso * 0.5 * (1 - down), () => {
        c.scale(1, hem);
        this.shape(c, [[-15, -7], [14, -7], [18, 8], [12, 6], [10 + s, 17], [3, 8], [-3 + s, 20], [-9, 9], [-17 + s, 17], [-22, 6]], this.cel(-20, 0, 17, 0, sdim, saf, 0.42));
        this.shape(c, [[-15, -9], [0, -5, 14, -9], [14, -3], [0, 1, -15, -3]], P.cloth, 3.2); this.shape(c, [[7, -5], [12, -5], [14 + s, 13], [9 + s, 15]], P.cloth, 3);
      });
      // head: long snout, naked ears, steel incisors
      this.limb(c, neck, S.head, 17, 14, dim, 1);
      const jaw = r.jaw + (this.state === "idle" ? Math.max(0, Math.sin(now * 9)) * 0.14 : 0), twitch = Math.max(0, Math.sin(now * 2.1) - 0.86) * 2.6;
      this.at(c, S.head[0], S.head[1], r.torso * 0.36 + r.head, () => {
        c.scale(1.2, 1.2);
        const ear = (x, y, a, col, inn, torn) => this.at(c, x, y, a, () => {
          this.shape(c, torn ? [[-4, 6], [-15, -3, -12, -14], [-9, -23, 0, -24], [2, -17], [5, -19], [4, -10], [9, -13], [11, -20, 13, -14], [15, -3, 7, 6]] : [[-6, 6], [-14, -7, -6, -18], [2, -25, 9, -16], [14, -4, 7, 6]], col, 3.4);
          this.flat(c, torn ? [[-2, 3], [-11, -4, -8, -13], [-6, -18, -2, -19], [-1, -14], [1, -5], [10, -9], [11, -3, 5, 3]] : [[-3, 3], [-9, -7, -4, -14], [2, -20, 6, -13], [10, -4, 5, 3]], inn); });
        ear(6, -12, 0.2, dim, hexTint(P.skin, -0.42));
        this.at(c, 6, 10, jaw * 0.62, () => {
          for (const x of [21, 25]) this.shape(c, [[x - 2, 1], [x + 1, -9], [x + 3, 1]], "#c3cfe2", 2.4);
          this.shape(c, [[-8, -4], [10, 0, 27, -1], [31, 1, 28, 5], [16, 11, -4, 9]], dim, 3.6); });
        this.flat(c, [[4, 8], [37, 8], [6 + 24 * Math.cos(jaw * 0.62), 10 + 25 * Math.sin(jaw * 0.62)], [10, 13]], "#7a1420");
        this.shape(c, [[33, 7], [34, 18, 30, 25], [38, 23, 39, 7]], "#a3b1ca", 3); this.shape(c, [[37, 7], [40, 18, 36, 28], [45, 24, 46, 7]], steel, 3); this.line(c, [[42.4, 10], [42, 18]], "#ffffff", 1.6);
        this.shape(c, [[-15, 9], [-21, -8, -7, -14], [5, -19, 14, -12], [22, -10, 28, -5], [36, -2, 45, -1.6], [51, 1, 49, 7], [42, 11, 31, 10], [20, 9, 13, 13], [8, 22], [3, 15], [-3, 22], [-6, 14], [-14, 18]], this.cel(0, -16, 4, 18, fur, dim, 0.6));
        this.flat(c, [[12, 6], [28, 0, 45, 2], [49, 5, 45, 8], [30, 9, 18, 9.4]], pale);
        for (const x of [24, 28.5, 33]) this.line(c, [[x, -4.4 + (x - 24) * 0.2], [x + 2.6, -1, x + 1, 2.4]], tint(fur, -0.55), 1.7);                    // wrinkled with spite
        this.line(c, [[4, -16], [10, -4, 6, 8]], "#e2b0a8", 2.2); this.line(c, [[4.6, -10], [10, -11]], "#e2b0a8", 1.5); this.line(c, [[5, 3], [10, 3.6]], "#e2b0a8", 1.5);
        this.flat(c, [[9, -9], [22, -4], [19, 3], [11, 2]], INK);
        if (out(this)) { this.line(c, [[12, -5], [18, 0]], "#f3e6c4", 2); this.line(c, [[18, -5], [12, 0]], "#f3e6c4", 2); }
        else { this.flat(c, [[11, -6], [21, -2.6], [18, 1.8], [12, 0.6]], "#ff3320"); this.flat(c, [[16, -3.8], [18.6, -2.8], [17.6, 0.6], [15.6, 0]], "#ffe28a"); }
        this.line(c, [[7, -11], [23, -4.4]], INK, 3.4);
        this.shape(c, [[45, -4.6], [51, -6, 53.4, 0], [52, 5, 46.6, 3.6]], P.skin, 3); this.line(c, [[49, 1.4], [51, 0]], "#8d5257", 1.6);
        for (const [x, y] of [[20, 12], [18, 18], [24, 21]]) this.line(c, [[33, 5], [24, y - 6, x - 6, y + Math.sin(now * 11 + y) * 1.2]], "#e6e9f0", 1.3);
        ear(-9, -9, -0.62 + 0.7 * down - twitch * 0.4, fur, P.skin, true);
      });
      // prayer beads round the neck
      this.at(c, S.neck[0], S.neck[1], r.torso * 0.6 * (1 - down), () => { for (let i = 0; i < 8; i++) { const a = 0.05 + i * 0.4; this.ball(c, 4 - Math.cos(a) * -16, 2 + Math.sin(a) * 19, i === 4 ? 5.6 : 4.2, i === 4 ? "#3fae8c" : "#8c2f2a", 3); } });
      const near = this.arm(c, S, 5, [r.wx, r.wy], 9, 5.6, saf, fur);
      this.at(c, near.el[0], near.el[1], Math.atan2(near.el[1] - near.sh[1], near.el[0] - near.sh[0]), () => this.shape(c, [[-13, -10], [1, -9], [-3, -4], [5, 0], [-2, 4], [4, 12], [-6, 10], [-10, 17], [-15, 10]], this.cel(0, -10, 0, 14, saf, sdim, 0.5), 3.4));   // ragged sleeve
      ironPaw(this, c, near.h, r.wa, fur, steel);
      this.at(c, near.h[0], near.h[1], Math.atan2(near.el[1] - near.h[1], near.el[0] - near.h[0]), () => this.shape(c, [[5, -6.6], [11, -6.6], [11, 6.6], [5, 6.6]], "#3b3d4c", 3));
      world(this, c, S, () => {
        small(lerp(52, 30, down), 1, 0.4); small(lerp(-14, -52, down), 0.74, 4);
        if (fight && !calm() && this.t > hitAt() - 0.02 && this.t < 0.7) {
          const x0 = there(this) + 14;
          for (const [i, [x, y, vx, vy, a, w]] of SCRAPS.entries()) { const e = this.t - hitAt() - i * 0.012, k = Math.min(1, e * 14, 1.9 - e * 4); if (k > 0.1) this.at(c, x0 + x + vx * e, Math.min(-3, y + vy * e + 430 * e * e), a * e * 3 + x, () => { c.scale(k, k); this.shape(c, [[-w, -w], [w * 1.2, -w * 0.7], [w, w], [0, w * 0.4], [-w * 0.8, w * 0.9]], P.cloth, 2.6); this.line(c, [[-w * 0.5, -w * 0.3], [w * 0.5, 0]], INK, 1.6); }); }
        }
      });
    },
    /* the dropped sutra, unrolled along the ground */
    weapon(c, x, y, a) {
      this.at(c, x, y, a, () => {
        this.shape(c, [[0, 2], [22, 7, 44, 1], [58, -3, 72, 4], [70, 6], [74, 8], [58, 2, 44, 6], [22, 11, 0, 7]], this.palette.cloth, 3.4);
        this.ball(c, 0, 0, 7.4, this.palette.cloth, 3.6); this.ball(c, 0, 0, 2.6, "#a3283a", 2);
        this.line(c, [[-4.6, 1], [-4, -5, 2, -4.6]], "#a08a62", 1.5);
      });
    },
  });

  /* ===== Teppō: a foot soldier of the burning castle with his matchlock ===== */
  /* a cloud as a woodcutter cuts it: one outline round all the balls, a shadow below, a few curls; puffs: [x, y, radius] */
  const cloud = (f, c, puffs, fill = "#fdf8ec", shade = "#b9bfd0") => {
    const all = (grow, dx, dy) => { c.beginPath(); for (const [x, y, q] of puffs) { const w = Math.max(0.1, q + grow); c.moveTo(x + dx + w, y + dy); c.arc(x + dx, y + dy, w, 0, Math.PI * 2); } };
    all(0, 0, 0); f.shape(c, null, INK, 5);
    if (f.mode !== "ink") return;
    all(0, 0, 0); c.fillStyle = shade; c.fill(); all(-2.4, 1, -2); c.fillStyle = fill; c.fill();
    for (const [x, y, q, turn] of puffs) if (turn && q > 5) { c.beginPath(); c.arc(x, y, q * 0.62, turn, turn + 3.4); c.arc(x + Math.cos(turn + 3.4) * q * 0.3, y + Math.sin(turn + 3.4) * q * 0.3, q * 0.32, turn + 3.4, turn + 6); c.strokeStyle = "#77809c"; c.lineWidth = 2.2; c.stroke(); }
  };
  /* ember of a match with its thread of smoke; the smoke rises whatever the body does */
  const ember = (f, c, S, x, y, now, long) => {
    if (f.mode === "ink") { const k = 0.75 + 0.25 * Math.sin(now * 7); for (const [q, al, col] of [[11 * k, 0.22, "#ff7a1e"], [6.5, 0.4, "#ff9a2e"]]) { c.globalAlpha = f.alpha * al; c.beginPath(); c.arc(x, y, q, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } c.globalAlpha = f.alpha; }
    f.ball(c, x, y, 3.2, "#ff6a1a", 2); f.ball(c, x + 0.6, y - 0.6, 1.3, "#fff0a8", 0.01);
    if (long && f.mode === "ink") f.at(c, x, y, -S.r.tilt, () => { c.globalAlpha = f.alpha * 0.8; const s = (k) => Math.sin(now * 2.2 - k) * (2 + k * 1.6); f.line(c, [[0, -5], [5 + s(1), -12, 2 + s(1.6), -20], [-2 + s(2), -28, 4 + s(2.6), -35], [9 + s(3), -41, 5 + s(3.4), -long]], "#e9e4ee", 2.6); c.globalAlpha = f.alpha; });
  };
  defineFoe({
    id: "teppo", level: "n2", temper: "steady", name: "鉄砲", sub: "TEPPŌ · THE MUSKETEER", call: "HIM", size: 1.08,
    intro: "No horns, no curse, just a man who practises every day. One shot, then half a minute to reload. He has never needed it. Do copy the practising.",
    colors: { foe: "#2fb5b0", deep: "#0f5356", glow: "#c8fff6", slab: "#0e4044", under: "#d9a63c", name: "#eafffb" },
    palette: { robe: "#1f7276", trim: "#dca63a", skin: "#dba47c", helm: "#174f56", crest: "#f0bd4c", cloth: "#e9dfc6" },
    crest: [
      { fill: "#140d1c", d: "M50-20-10 28-8 38 18 44 22 78 50 102 78 78 82 44 108 38 110 28Z" },
      { fill: "#174f56", d: "M20 38H32L28 80 22 74ZM80 38H68L72 80 78 74Z" },
      { fill: "#a56c50", d: "M27 36H73L74 66H26Z" },
      { fill: "#4a2f3a", d: "M27 36H73V45L50 48 27 45Z" },
      { fill: "#e9dfc6", d: "M25 64Q50 72 75 64L73 80 50 98 27 80Z" },
      { fill: "#b3a68c", d: "M50 68Q64 68 75 64L73 80 50 98Z" },
      { fill: "#1f7276", d: "M50-14-4 28Q50 44 104 28Z" },
      { fill: "#174f56", d: "M50-14 104 28Q76 36 50 36Z" },
      { fill: "#dca63a", d: "M-5 27Q50 44 105 27L103 35Q50 50-3 35Z" },
      { fill: "#f0bd4c", stroke: "#140d1c", "stroke-width": "3", d: "M37 14A13 13 0 1 1 63 14 13 13 0 1 1 37 14Z" },
      { fill: "#174f56", d: "M42 8H58V12H42ZM42 16H58V20H42Z" },
      { fill: "#ffffff", d: "M30 51 47 56 44 63 33 61ZM70 51 53 56 56 63 67 61Z" },
      { fill: "#140d1c", d: "M27 46 48 54V58L27 51ZM73 46 52 54V58L73 51ZM37 53H43V63H37ZM63 53H57V63H63Z" },
    ],
    build: { leg: [34, 34], arm: [30, 30], spine: 48, neck: 18, chains: [[1.14, -10, 9, 6.6, 0.75]], gap: 142, size: 1, hop: 8, drop: [42, -13, 0.12] },
    poses: {
      idle:   pose(-8, -62, 0.08, 0.02, 25, -74, -0.82, 24, 0, -30, 0, 0, 0),
      coil:   pose(-20, -53, 0.1, 0.06, 0, -80, -0.42, 24, 0, -46, 0, 0, 0),
      dash:   pose(8, -55, 0.55, -0.25, 24, -74, -0.12, 48, -10, -54, -12, 0, 0),
      strike: pose(2, -52, 0.3, 0.02, 37, -93, 0.0, 44, 0, -46, 0, 0, 0),
      follow: pose(-6, -51, 0.04, -0.04, 22, -98, -0.34, 42, 0, -48, 0, 0, 0),
      hit:    pose(-16, -56, -0.42, -0.25, 14, -88, -1.15, 30, -6, -42, 0, -50, -92),
      win:    pose(-4, -66, -0.04, 0.04, 22, -82, -2.62, 18, 0, -24, 0, 27, -134),
      fall:   pose(-2, -62, 0.02, -0.08, 26, -76, 0, 16, -5, 4, 0, 24, -64),
    },
    draw(c, S) {
      const { r, P, B } = S, now = calm() ? 0 : this.clock, down = fallen(this, r), lac = P.robe, ldim = hexTint(lac, -0.42), gold = P.trim, gdim = hexTint(gold, -0.36), cloth = "#6a4650", cdim = hexTint(cloth, -0.42), pale = P.cloth, pdim = "#b3a68c";
      const one = this.state === "win" || this.state === "hit" || !this.holds(), ax = Math.cos(r.wa), ay = Math.sin(r.wa);
      this.ribbon(c, S, 0, 7, 12, pale, pdim, true);
      const far = this.arm(c, S, -9, one ? [r.ox, r.oy] : [r.wx + ax * 26 - ay * 3, r.wy + ay * 26 + ax * 3], 8.6, 6, cdim, cdim);
      if (this.state !== "win" && one) this.handOn(c, far.h, hexTint(P.skin, -0.25));
      const leg = (fx, fy, side, col) => {
        const hip = [r.hx + side * 5, r.hy], an = [fx - 1, fy - 8], kn = joint(hip[0], hip[1], an[0], an[1], B.leg[0], B.leg[1] - 2, -1), lit = side > 0;
        this.shape(c, [[fx - 8, fy - 9], [fx - 9, fy], [fx + 14, fy], [fx + 14, fy - 5, fx + 5, fy - 10]], lit ? P.skin : hexTint(P.skin, -0.3), 3.6);
        this.line(c, [[fx - 9, fy - 0.8], [fx + 14, fy - 0.8]], "#a8803e", 3.4); this.line(c, [[fx + 1, fy - 9], [fx + 8, fy - 1]], "#a8803e", 2.2); this.line(c, [[fx - 6, fy - 5], [fx + 3, fy - 6]], "#a8803e", 2);
        this.limb(c, kn, an, 8.6, 5.8, lit ? pale : pdim, 1.1);                                                  // gaiters, wound and tied
        this.at(c, kn[0], kn[1], Math.atan2(an[1] - kn[1], an[0] - kn[0]), () => { for (const x of [12, 20]) this.line(c, [[x - 2, -7.4], [x + 2, 7]], lit ? "#8a7a62" : "#6d604e", 1.9); });
        const d = Math.hypot(kn[0] - hip[0], kn[1] - hip[1]) || 1, a = Math.atan2(kn[1] - hip[1], kn[0] - hip[0]);
        this.at(c, hip[0], hip[1], a, () => { this.shape(c, [[-6, -12], [d * 0.6, -19, d + 5, -11], [d + 9, 0, d + 5, 10], [d * 0.55, 17, -6, 12]], this.cel(0, -14, 0, 14, col, tint(col, -0.42), 0.56)); this.line(c, [[4, 2], [d * 0.6, 4, d + 4, 1]], tint(cloth, -0.66), 1.7); this.line(c, [[8, -6], [d * 0.6, -8, d + 3, -5]], tint(cloth, -0.66), 1.7); });
      };
      leg(r.bx, r.by, -1, cdim); leg(r.fx, r.fy, 1, cloth);
      this.at(c, r.hx, r.hy, r.torso, () => {
        for (const [x, k, lit] of [[-14 + 11 * down, -0.28 * (1 - down), 0], [14, 0.26, 1], [0, 0, 1]]) this.at(c, x, -4, -k, () => {
          this.shape(c, [[-9, 0], [9, 0], [11, 21], [-11, 21]], lit ? this.cel(-10, 0, 11, 0, ldim, lac, 0.4) : ldim, 3.6);
          this.line(c, [[-9.4, 7], [9.4, 7]], INK, 1.8); this.line(c, [[-10, 13], [10, 13]], INK, 1.8); this.line(c, [[-10.4, 18.4], [10.4, 18.4]], lit ? gold : gdim, 2.4); });
        // plain breastplate of a common soldier, riveted bands, the lord's crest on it
        this.shape(c, [[-13, -3], [-18, -28, -16, -44], [0, -51, 14, -43], [23, -24, 13, -3]], this.cel(-17, 0, 21, 0, ldim, lac, 0.4));
        this.flat(c, [[13, -42], [21, -24, 12.5, -5], [9, -5], [16, -24, 9, -43]], tint(lac, 0.4));
        for (const y of [-14, -36]) this.line(c, [[-16, y], [2, y + 4, 18, y]], INK, 1.8);
        this.ball(c, 7, -23, 7.6, P.crest, 3); this.line(c, [[2.4, -25.4], [11.6, -25.4]], ldim, 2.6); this.line(c, [[2.4, -20.6], [11.6, -20.6]], ldim, 2.6);
        this.shape(c, [[-14, -8], [14, -8], [14, -1], [-14, -1]], pale, 3.4); this.line(c, [[-13, -4.4], [13, -4.4]], "#8a7a62", 1.6);
        // cartridge tubes on a strap over the shoulder
        this.line(c, [[-14, -46], [-10, -26, 6, -9]], INK, 6.4); this.line(c, [[-14, -46], [-10, -26, 6, -9]], "#8c3a2a", 3.4);
        for (const [x, y, a] of [[-14.6, -36, 0.16], [-11, -27.5, 0.3], [-6, -20, 0.46], [0, -13.6, 0.6]]) this.at(c, x, y, a, () => { this.shape(c, [[-3, -4], [3, -4], [3, 9], [-3, 9]], "#c98d48", 2.8); this.shape(c, [[-3.4, -7], [3.4, -7], [3.4, -3], [-3.4, -3]], "#2c2233", 2); });
        // powder flask and box at the belt
        this.at(c, -9 + 12 * down, 1, 0.12 + Math.sin(now * 2.6) * 0.04, () => { this.shape(c, [[-2.4, -3], [2.4, -3], [3, 3], [12, 8, 9, 17], [0, 23, -9, 17], [-12, 8, -3, 3]], this.cel(-9, 0, 9, 0, "#7c1e26", "#b8322f", 0.42), 3.2); this.shape(c, [[-3.4, -6], [3.4, -6], [3.4, -2], [-3.4, -2]], gold, 2.4); this.ball(c, 0.6, 12, 3, P.crest, 0.01); });
      });
      // head: iron hat, shaded eyes, cloth over nose and mouth
      this.at(c, S.head[0], S.head[1], r.torso * 0.35 + r.head, () => {
        c.scale(1.12, 1.12);
        const skin = P.skin, s = Math.sin(now * 2.4) * 1.4;
        this.shape(c, [[-8, -8], [-20, -6], [-23 + s, 8], [-20 + s, 17], [-13, 13], [-6, 12]], ldim, 3.4);                                       // cloth that guards the neck
        this.line(c, [[-15, -4], [-17 + s, 13]], tint(lac, -0.7), 1.6);
        this.shape(c, [[-9, -12], [12, -12], [14.4, -1], [13, 8], [9, 14, 3, 16], [-6, 13, -9, 4]], this.cel(-9, 0, 14, 0, "#4a2f3a", "#a56c50", 0.4), 3.6);
        this.flat(c, [[-9, -12], [13, -12], [14, -5], [2, -3, -9, -5]], "#3a2230");                                                        // shadow of the brim
        this.shape(c, [[-10, 6], [2, 10, 9, 7], [15.4, 6], [16, 10, 12, 15], [6, 20, 1, 20], [-7, 17, -10, 11]], this.cel(-10, 0, 15, 0, pdim, pale, 0.42), 3.2);
        this.line(c, [[-6, 10], [3, 13, 12, 9]], "#8a7a62", 1.5); this.line(c, [[-3, 14.6], [4, 16, 10, 13]], "#8a7a62", 1.5);
        if (out(this)) this.line(c, [[3, -1], [7.6, 2.4, 12.4, -0.6]], INK, 2.4);
        else { this.flat(c, [[1.6, -2.6], [13.6, -0.6], [12, 4], [5, 4]], "#ffffff"); this.flat(c, [[7, -2.4], [11.4, -1.4], [11, 4], [7.4, 4]], INK); this.line(c, [[8.6, 0], [9.6, 0.4]], "#ffffff", 1.4); this.line(c, [[0, -4.4], [14.4, -1]], INK, 3.2); }
        this.line(c, [[-3, -3], [-0.6, 3.4]], "#e2a98a", 1.7);                                                                               // an old scar
        this.at(c, 7 * down, -10 - 2 * down, 0.05 - 0.34 * down, () => {
          this.shape(c, [[-30, 0], [-17, -13, -3, -24], [1, -27, 5, -24], [20, -13, 33, 0], [31, 3], [2, 8, -28, 3]], this.cel(-28, 0, 30, 0, ldim, lac, 0.42));
          this.flat(c, [[4, -23], [19, -12, 30, -1], [24, 0], [15, -11, 2, -23]], tint(lac, 0.42));
          this.line(c, [[-28.6, 1], [2, 6.4, 31.6, 1]], gold, 3);
          this.at(c, 5, -9.4, 0, () => { this.ball(c, 0, 0, 6.4, P.crest, 2.6); this.line(c, [[-3.8, -2], [3.8, -2]], ldim, 2.2); this.line(c, [[-3.8, 2], [3.8, 2]], ldim, 2.2); });
          this.shape(c, [[-2, -23], [1, -30, 4, -23]], gold, 2.8);
        });
      });
      if (this.state === "win") this.handOn(c, far.h, hexTint(P.skin, -0.12));
      if (this.holds()) { this.weapon(c, r.wx, r.wy, r.wa); const q = [r.wx + ax * 13 + ay * 9, r.wy + ay * 13 - ax * 9]; if (!(this.state === "attack" && this.t > hitAt())) ember(this, c, S, q[0], q[1], now, 44); }
      if (!one) this.handOn(c, far.h, hexTint(P.skin, -0.2));
      const near = this.arm(c, S, 7, [r.wx, r.wy], 9.6, 6.4, cloth, P.skin);
      this.at(c, near.el[0], near.el[1], Math.atan2(near.h[1] - near.el[1], near.h[0] - near.el[0]), () => {
        this.shape(c, [[3, -7.6], [23, -6], [23, 6], [3, 7.6]], this.cel(0, -7, 0, 7, lac, ldim, 0.55), 3.4); this.line(c, [[8, -6.6], [8, 6.6]], gold, 2.2); this.line(c, [[18, -5.8], [18, 5.8]], gold, 2.2); });
      this.handOn(c, near.h, P.skin);
      // spare match-cord wound round the arm, its loose end alight
      this.at(c, near.sh[0], near.sh[1], Math.atan2(near.el[1] - near.sh[1], near.el[0] - near.sh[0]), () => {
        for (const x of [10, 15.4, 20.8]) { this.shape(c, [[x - 2, -11.4], [x + 1.6, -13.4, x + 4, -11], [x + 5, 0, x + 1.4, 11.4], [x - 2, 13.4, x - 4, 11], [x - 0.6, 0, x - 2, -11.4]], this.cel(0, -12, 0, 12, "#ecd49a", "#a8844a", 0.58), 2.6); for (const y of [-7, -2, 3, 8]) this.line(c, [[x - 1.6 - y * 0.12, y + 1.6], [x + 2.6 - y * 0.12, y - 1.6]], "#7d5a2a", 1.4); }
        this.shape(c, [[-9, -11], [2, -15, 9, -11], [11, 0, 8, 12], [0, 14, -8, 10], [-13, 0, -9, -11]], this.cel(0, -12, 0, 12, lac, ldim, 0.55), 3.4); this.line(c, [[5.4, -11], [7.6, 0, 4.6, 11.4]], gold, 2.4);
      });
      this.at(c, lerp(near.sh[0], near.el[0], 0.7), lerp(near.sh[1], near.el[1], 0.7) + 7, -r.tilt * 0.9 + Math.sin(now * 1.9) * 0.08, () => { this.line(c, [[0, 0], [-7, 8, -4, 17]], INK, 6.4); this.line(c, [[0, 0], [-7, 8, -4, 17]], "#e2c078", 3.4); if (!out(this)) ember(this, c, S, -4, 19, now + 2, 0); });
      // the shot: flash, then a cloud that stays where the gun went off
      if (this.state === "attack" && !calm() && this.t > hitAt() - 0.012) {
        const e = this.t - hitAt() + 0.012;
        world(this, c, S, () => {
          const x = there(this) + 124, y = -90, k = easeOut(clamp(e / 0.2, 0, 1)), gone = 1 - clamp((this.t - 0.42) / 0.34, 0, 1), q = 0.4 + 0.6 * k, rise = 46 * Math.max(0, e - 0.08);
          if (gone > 0) cloud(this, c, [[-10 * k, 7, 9, 0], [-2, -13 * k, 14, 2.6], [15 * k, 9 * k, 13, 0], [22 * k, -20 * k, 19, 3.4], [40 * k, 1, 16, 2.2], [47 * k, -24 * k, 14, 0], [6 * k, -36 * k, 13, 3], [30 * k, -42 * k, 12, 2.4]].map(([a, b, w, t], i) => [x + a * (0.55 + 0.45 * gone) + rise * 0.3, y + b * (0.55 + 0.45 * gone) - rise, w * q * clamp(gone * 1.5 - (i * 3 % 8) * 0.07, 0, 1), t && t + e * 3]).filter((p) => p[2] > 3.6));
        });
        if (e < 0.1) this.at(c, r.wx + ax * 92, r.wy + ay * 92 - 4, r.wa, () => {
          const k = 1.15 - e * 6; c.scale(k, k);
          this.shape(c, [[-4, -5], [-6, -24], [9, -12], [19, -36], [25, -13], [52, -21], [38, -4], [74, 0], [38, 6], [50, 22], [24, 14], [16, 34], [8, 12], [-7, 21], [-4, 5]], "#ff8a1e", 4);
          this.flat(c, [[0, -4], [12, -8], [19, -21], [23, -8], [38, -11], [32, -2], [56, 0], [32, 4], [37, 12], [22, 9], [15, 19], [11, 7], [0, 4]], "#ffe35a"); this.flat(c, [[2, -3], [18, -5], [36, 0], [18, 5], [2, 3]], "#fffdf0");
        });
      }
    },
    weapon(c, x, y, a) {
      this.at(c, x, y, a, () => {
        const wood = this.cel(0, -4, 0, 8, "#9a5232", "#5f2c22", 0.5), iron = this.cel(0, -9, 0, 0, "#8b96ad", "#474d63", 0.5), brass = this.palette.trim;
        this.shape(c, [[-26, -3], [-22, -8, -12, -6], [2, -5], [78, -4], [78, 2], [16, 4], [4, 5, -8, 4], [-16, 6, -24, 14], [-32, 10, -26, -3]], wood, 3.8);       // stock
        this.shape(c, [[4, -9], [86, -8.4], [86, -10], [93, -10], [93, 0], [86, 0], [86, -1.6], [4, -2]], iron, 3.4);                                       // barrel with its swollen muzzle
        this.line(c, [[10, -7], [84, -6.6]], "#c9d2e4", 1.6);
        for (const k of [34, 52, 70]) this.shape(c, [[k, -10], [k + 4, -10], [k + 4, 3.4], [k, 3.4]], brass, 2.6);
        this.shape(c, [[4, -5], [22, -5], [20, 1], [6, 1]], brass, 2.6); this.shape(c, [[8, -7], [10, -15], [16, -12], [14, -9], [12, -5]], brass, 2.6);       // lock plate and match holder
        this.shape(c, [[88, -10], [91, -10], [91, -13], [88, -13]], brass, 2); this.line(c, [[2, 5], [3, 11, 8, 10]], brass, 2.4);
      });
    },
  });
}
