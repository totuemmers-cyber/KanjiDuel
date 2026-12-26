/* ============================================================
   Kanji Duel — more N4 enemies on the bridge in the rain: sumo wrestler, river serpent, thunder beast, princess of the bridge
   ============================================================ */
"use strict";
{
  const lerp = (a, b, e) => a + (b - a) * e;
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const fallen = (r) => clamp(-r.tilt / 1.4, 0, 1);
  const wave = (f, speed, shift = 0) => (calm() ? 0 : Math.sin(f.clock * speed + shift));
  /* 0 at rest, 1 in the middle of an attack */
  const busy = (f, a = 0.08, b = 0.16) => (f.state === "attack" ? clamp(Math.min(f.t / a, (f.dur - f.t) / b), 0, 1) : 0);
  /* where a hand really ends up when it reaches for a point: a weapon is drawn there and never floats */
  const reach = (S, sx, to) => {
    const s = S.spine(sx, S.B.spine - 7), dx = to[0] - s[0], dy = to[1] - s[1], k = Math.min(1, (S.B.arm[0] + S.B.arm[1] - 0.6) / (Math.hypot(dx, dy) || 1));
    return [s[0] + dx * k, s[1] + dy * k];
  };
  const turn = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
  /* cloth that hangs from a forearm; g = down, d = how far it trails, len = how long */
  const sleeve = (f, c, r, arm, w, len, d, col, dark, edge) => {
    const g = [Math.sin(r.tilt), Math.cos(r.tilt)], { el, h } = arm, a = [lerp(el[0], h[0], 0.7), lerp(el[1], h[1], 0.7)], l = Math.hypot(h[0] - el[0], h[1] - el[1]) || 1;
    const n = [(h[1] - el[1]) / l * w, -(h[0] - el[0]) / l * w], p = [a[0] + g[0] * len + d, a[1] + g[1] * len], q = [el[0] + g[0] * len * 0.86 + d * 1.3 - 5 * g[1], el[1] + g[1] * len * 0.86];
    f.shape(c, [[el[0] + n[0], el[1] + n[1]], [a[0] + n[0], a[1] + n[1]], p, [q[0], q[1] + 4, q[0], q[1]], [el[0] - 8 * g[1], el[1] + 4, el[0] + n[0], el[1] + n[1]]], col);
    f.flat(c, [el, a, [p[0] - 1, p[1] - 2], [q[0] + 1, q[1] - 1]], dark);
    f.line(c, [[a[0] + n[0] * 0.8, a[1] + n[1] * 0.8], [p[0] - 1, p[1] - 1], [q[0] + 2, q[1]]], edge, 3.2);
  };

  /* ===== Sumo wrestler: a mountain with a topknot, rope belt and apron; stamps, charges, thrusts ===== */
  const palm = (f, c, p, a, col, k = 1) => f.at(c, p[0], p[1], a, () => {        // open hand, fingers along +x
    c.scale(k, k);
    f.limb(c, [-1, 6], [8, 14], 4.6, 3.8, col, 1);
    for (const [y, q, l] of [[-6.6, -0.26, 13], [-2.4, -0.08, 16], [2, 0.08, 15.4], [6, 0.24, 12]]) f.at(c, 4, y, q, () => f.limb(c, [0, 0], [l, 0], 3.7, 3.2, col, 1));
    f.ball(c, 0, 0, 10, col, 3.8);
    f.flat(c, [[-6, -5], [5, -9, 8, -3], [9, 4, 3, 8], [6, 0, -6, -5]], tint(col, 0.22));
    f.line(c, [[-3, -6], [3, 0, 0, 7]], tint(col, -0.45), 1.8);
  });
  defineFoe({
    id: "rikishi", level: "n4", temper: "heavy", name: "力士", sub: "RIKISHI · THE SUMO GIANT", call: "HIM", size: 1.1,
    intro: "The bridge has stood for three hundred years. He stamps once, and it reconsiders. No one has ever pushed him out of the ring, and tonight the bridge is the ring.",
    colors: { foe: "#e873c4", deep: "#7d2468", glow: "#ffd9f0", slab: "#6b1d58", under: "#0f1330", name: "#fff6e4" },
    palette: { robe: "#a83c8c", trim: "#efb63c", skin: "#efb98c", helm: "#17111f", crest: "#24356f", cloth: "#f5ead2" },
    crest: [
      { fill: "#a83c8c", d: "M-4 100 16 74H84L104 100Z" },
      { fill: "#efb98c", d: "M18 44Q18 20 50 18 82 20 82 44L88 66Q84 92 50 94 16 92 12 66Z" },
      { fill: "#c07a55", d: "M50 18Q82 20 82 44L88 66Q84 92 50 94Z", opacity: ".6" },
      { fill: "#17111f", d: "M14 48Q10 10 50 8 90 10 86 48L78 46Q76 26 50 26 24 26 22 46Z" },
      { fill: "#4a3866", d: "M42 12Q24-14 50-15 76-14 58 12Z" },
      { fill: "#17111f", d: "M50-15Q76-14 58 12H50Z", opacity: ".6" },
      { fill: "#fff6e4", d: "M40 4H60V11H40Z" },
      { fill: "#17111f", d: "M22 40 46 49 45 57 21 49ZM78 40 54 49 55 57 79 49Z" },
      { fill: "#fff", d: "M27 53 44 57 41 62 30 61ZM73 53 56 57 59 62 70 61Z" },
      { fill: "#17111f", d: "M36 55 42 57 40 62 36 61ZM64 55 58 57 60 62 64 61Z" },
      { fill: "#7a3524", d: "M42 68Q50 62 58 68L55 71H45Z" },
      { fill: "#5a1f1c", d: "M32 82Q50 72 68 82L66 86Q50 79 34 86Z" },
    ],
    build: { leg: [28, 27], arm: [32, 33], spine: 52, neck: 20, chains: [], gap: 142, size: 1.05, hop: 8 },
    poses: {
      idle:   pose(-10, -48, 0.16, -0.06, 60, -54, -0.55, 38, 0, -48, 0, 60, -96),
      coil:   pose(-22, -56, -0.26, 0.18, -30, -60, 0.1, 42, -52, -34, 0, 46, -126),
      dash:   pose(8, -42, 0.72, -0.35, 26, -58, -0.7, 46, -6, -52, -8, 48, -50),
      strike: pose(18, -42, 0.6, -0.3, 118, -84, -1.25, 58, 0, -58, 0, 16, -50),
      follow: pose(21, -41, 0.66, -0.32, 122, -80, -1.35, 58, 0, -58, 0, 10, -48),
      hit:    pose(-18, -48, -0.3, -0.25, 34, -106, -1.2, 32, -10, -44, 0, 44, -76),
      win:    pose(-6, -50, -0.04, -0.08, 56, -106, -0.9, 34, 0, -42, 0, -58, -106),
      fall:   pose(26, -58, 0.02, -0.06, 78, -74, 1.0, 44, -4, 22, 4, 34, -150),
    },
    draw(c, S) {
      const { r, P, B } = S, skin = P.skin, dim = hexTint(skin, -0.34), robe = P.robe, dark = hexTint(robe, -0.42), gold = P.trim, go = busy(this), down = fallen(r);
      const leg = (fx, fy, side, col) => {
        const hip = [r.hx + side * 14, r.hy + 2], kn = joint(hip[0], hip[1], fx, fy - 9, B.leg[0], B.leg[1], -1);
        this.limb(c, kn, [fx, fy - 9], 13, 9.4, col, 1.2);
        this.shape(c, [[fx - 11, fy - 10], [fx - 12, fy], [fx + 19, fy], [fx + 20, fy - 8, fx + 7, fy - 13]], col);
        for (const x of [8, 12, 16]) this.line(c, [[fx + x, fy - 5.5], [fx + x + 1, fy - 1.5]], tint(col, -0.55), 1.7);
        this.limb(c, hip, kn, 21, 15, col, 1.12);
      };
      // far arm in its sleeve
      const far = this.arm(c, S, -16, [r.ox, r.oy], 15, 10.5, dark, dim);
      sleeve(this, c, r, { el: far.sh, h: far.el }, 13, 22, -go * 8, dark, hexTint(robe, -0.6), tint(P.cloth, -0.35));
      palm(this, c, far.h, Math.atan2(far.h[1] - far.el[1], far.h[0] - far.el[0]) * 0.5 - 0.6 * (1 - down), dim, 0.95);
      // loops of the great rope behind his back
      this.at(c, r.hx, r.hy, r.torso, () => {
        for (const [y, k] of [[-6, -0.5], [2, 0.35]]) this.at(c, -30 + down * 15, y, k, () => {
          this.shape(c, [[4, -6], [-14, -15, -21, -2], [-20, 11, 4, 6]], "#f7efdc", 3.6);
          this.shape(c, [[-2, -2], [-10, -5, -13, 0], [-10, 4, -2, 2]], "#4b2340", 2.4);
        });
      });
      leg(r.bx, r.by, -1, dim);
      leg(r.fx, r.fy, 1, skin);
      this.at(c, r.hx, r.hy, r.torso, () => {
        // tail of the robe
        this.shape(c, [[-38, -30], [-20, -10], [-12, 10], [-22, 20], [-46 - go * 8 + down * 10, 18], [-48 + down * 8, -10, -38, -30]], this.cel(-46, 0, -10, 0, hexTint(robe, -0.55), dark, 0.5));
        this.line(c, [[-13, 10], [-22, 18.5], [-45 - go * 8 + down * 10, 16.5]], P.cloth, 2.8);
        // trunk: shoulders like a gate, belly like a bell
        this.shape(c, [[-26, 6], [-46, -20, -36, -46], [-24, -63, 4, -61], [32, -58, 35, -40], [47, -22, 40, -3], [30, 11, 0, 11], [-18, 11, -26, 6]], this.cel(-40, -6, 42, -20, dim, skin, 0.4));
        this.flat(c, [[33, -40], [43, -22, 37, -6], [30, -2], [37, -22, 25, -46]], tint(skin, 0.3));
        const cut = tint(skin, -0.5);
        this.line(c, [[4, -38], [16, -28, 33, -37]], cut, 2.8); this.line(c, [[4, -38], [-4, -30, -12, -31]], cut, 2.4); this.line(c, [[4, -40], [6, -50]], cut, 2.2);
        this.line(c, [[12, -8], [28, -6, 39, -14]], cut, 2.2); this.line(c, [[20, -17], [23, -14, 26, -17]], cut, 2.6);
        // open robe
        this.shape(c, [[2, -62], [-8, -36, -4, 2], [-28, 10], [-50, -20, -38, -47], [-24, -65, 2, -62]], this.cel(-46, 0, 2, 0, dark, robe, 0.46));
        for (const [x, y] of [[-15, -10], [-25, -26], [-30, -2], [-14, -34]]) this.at(c, x, y, 0.1, () => {                        // cherry blossoms
          if (this.mode !== "ink") return;
          c.fillStyle = "#ffd3ea"; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(Math.cos(i * 1.257) * 3.4, Math.sin(i * 1.257) * 3.4, 2.5, 0, Math.PI * 2); c.fill(); }
          c.fillStyle = "#a83c8c"; c.beginPath(); c.arc(0, 0, 1.5, 0, Math.PI * 2); c.fill();
        });
        this.shape(c, [[2, -62], [-8, -36, -4, 2], [-10, 4], [-15, -36, -6, -63]], P.cloth, 3);
        this.shape(c, [[21, -59], [36, -52, 38, -36], [40, -24], [33, -36, 27, -42], [22, -50, 15, -60]], robe, 3.2);
      });
      // ceremonial apron: hangs from the belt whatever the body does
      const hook = S.spine(15, -4), swing = go * 0.34 + wave(this, 1.3) * 0.02 + Math.max(0, -r.torso) * 0.3;
      this.at(c, hook[0], hook[1], swing, () => {
        c.scale(1, lerp(clamp((-2 - hook[1]) / 41, 0.6, 1), 1, down));
        this.shape(c, [[-19, -4], [19, -4], [22, 37], [0, 41, -22, 37]], gold);
        this.shape(c, [[-15.5, -4], [15.5, -4], [17.6, 27], [0, 30.6, -17.6, 27]], this.cel(-18, 0, 18, 0, "#172250", P.crest, 0.4), 2.4);
        if (this.mode === "ink") { c.beginPath(); c.arc(1, 11, 8, 0, Math.PI * 2); c.fillStyle = "#e5432f"; c.fill(); }
        this.flat(c, [[-16.8, 17], [-11, 9, -6, 16], [-1, 22, 4, 16], [9, 9, 17, 17], [17.4, 26.6], [0, 30, -17.4, 26.6]], "#f7efdc");
        this.flat(c, [[-17, 22], [-10, 16, -5, 22], [0, 26, 5, 22], [10, 16, 17.2, 22], [17.4, 26.6], [0, 30, -17.4, 26.6]], "#5f86d8");
        for (let x = -18; x <= 18; x += 4.5) this.line(c, [[x, 31.4 + (1 - x * x / 400) * 2.4], [x * 1.04, 37 + (1 - x * x / 400) * 2]], "#8a5410", 1.6);
      });
      // rope belt
      this.at(c, r.hx, r.hy, r.torso, () => {
        this.shape(c, [[-33, -11], [2, 3, 42, -12], [44, -5, 41, 1], [4, 16, -32, 3], [-36, -4, -33, -11]], this.cel(-34, 0, 42, 0, "#c9b6a8", "#f7efdc", 0.36));
        for (let x = -28; x < 40; x += 9) { const y = 6 - Math.pow((x - 4) / 38, 2) * 11; this.line(c, [[x - 3, y - 6.5], [x + 4, y - 2, x + 5, y + 5.5]], "#8d6f62", 2); }
        for (const x of [-14, 30]) this.shape(c, [[x - 4, 8], [x + 4, 8], [x + 1, 15], [x + 7, 15], [x + 3, 27], [x - 2, 18], [x - 6, 18]], "#fffaf0", 2.6);
      });
      // head
      this.at(c, S.head[0] + 9, S.head[1] - 2, r.torso * 0.25 + r.head, () => {
        this.shape(c, [[-17, 10], [-12, 24], [16, 25], [21, 12]], dim, 3.6);
        this.shape(c, [[-14, -20], [-24, -30, -13, -36], [2, -45, 19, -34], [23, -27, 12, -25], [2, -28, -2, -18]], this.cel(0, -42, 0, -20, "#3b2c52", P.helm, 0.35), 3.6);                   // topknot, folded forward
        this.shape(c, [[-14, -13], [0, -23, 16, -13], [20, -3], [24, 9], [21, 22, 5, 22], [-15, 22, -16, 6]], this.cel(-16, 0, 22, -3, dim, skin, 0.38));
        this.shape(c, [[-17, 4], [-25, -14, -12, -21], [4, -28, 18, -11], [10, -14, 3, -11], [-3, -6, -4, 2], [-8, 0], [-10, 8]], this.cel(-6, -22, 2, -6, "#3b2c52", P.helm, 0.34), 3.6);
        this.shape(c, [[-13, -25], [-3, -28], [0, -21], [-10, -18]], P.cloth, 2.6);
        this.shape(c, [[-10, 0], [-15, -3, -15, 5], [-13, 11, -8, 8]], skin, 2.8);
        this.flat(c, [[-1, -7], [10, -2.4], [9, 2], [-1, -2]], INK); this.flat(c, [[22, -7], [14, -2.4], [14.6, 2], [22, -2]], INK);        // brows
        if (!this.holds() || this.state === "hit") { this.line(c, [[1, 2.4], [5, 6.4, 9.2, 3.4]], INK, 2.2); this.line(c, [[14.8, 3.4], [17.8, 6, 21, 2.4]], INK, 2.2); }
        else {
          this.flat(c, [[1, 0.4], [9, 3], [3, 5.6]], "#fff"); this.flat(c, [[21, 0.4], [15, 3], [20, 5.4]], "#fff");
          this.flat(c, [[5, 1.4], [8.4, 2.8], [5.4, 4.8]], INK); this.flat(c, [[18.4, 1.4], [15.6, 2.8], [18.2, 4.6]], INK);
        }
        this.line(c, [[11.4, 3], [15, 8], [10.6, 8.6]], tint(skin, -0.55), 2.2);
        this.line(c, [[5, 15.4], [12, 11, 19, 14.6]], INK, 2.8); this.line(c, [[2, 9], [3, 13, 1, 16]], tint(skin, -0.45), 1.8);
        this.line(c, [[4, 20], [12, 18, 19, 19.6]], tint(skin, -0.45), 1.8);
        this.flat(c, [[-1, 8], [3, 7], [3, 10], [-1, 11]], "#e08a72");
      });
      // a wall of air in front of the palm
      if (this.state === "attack" && this.t > 0.2 && this.t < 0.38 && this.mode === "ink") {
        const e = (this.t - 0.2) / 0.18; c.globalAlpha = this.alpha * (1 - e);
        for (const k of [0, 1]) { const x = 126 + k * 13 + e * 8, h = 40 - k * 12 + e * 16; this.flat(c, [[x - 8, -86 - h], [x + 17, -86, x - 8, -86 + h], [x + 7, -86, x - 8, -86 - h]], k ? "#ffd9f0" : "#ffffff"); }
        c.globalAlpha = this.alpha;
      }
      const near = this.arm(c, S, 7, [r.wx, r.wy], 15.5, 12, skin, skin);
      const cuff = [lerp(near.sh[0], near.el[0], 0.5), lerp(near.sh[1], near.el[1], 0.5)];
      sleeve(this, c, r, { el: near.sh, h: near.el }, 13, 22, -go * 10, robe, dark, P.cloth);
      this.limb(c, near.sh, cuff, 17, 16, robe, 1.05);
      this.at(c, cuff[0], cuff[1], Math.atan2(near.el[1] - near.sh[1], near.el[0] - near.sh[0]), () => this.line(c, [[9, -13], [16, 0, 9, 13]], P.cloth, 3));
      palm(this, c, near.h, r.wa, skin, 1.14);
    },
  });

  /* ===== Nure-onna: the wet woman of the river, a serpent from the waist down ===== */
  /* a tapering body along a few points; returns both edges and the middle for scales and shading */
  const tube = (f, c, pts, wid, fill, ink) => {
    const M = [], L = [], R = [], n = pts.length;
    for (let i = 0; i < n - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
      for (let k = 0; k < (i === n - 2 ? 6 : 5); k++) {
        const t = k / 5, q = (j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t);
        M.push([q(0), q(1), lerp(wid[i], wid[i + 1], t)]);
      }
    }
    M.forEach((m, j) => { const a = M[Math.max(0, j - 1)], b = M[Math.min(M.length - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / d * m[2], y = (b[0] - a[0]) / d * m[2]; L.push([m[0] + x, m[1] + y]); R.push([m[0] - x, m[1] - y]); });
    const e = M.length - 1, cap = (i, s) => { const u = [(L[i][1] - R[i][1]) / 2 * s, -(L[i][0] - R[i][0]) / 2 * s]; return [[L[i][0] + u[0], L[i][1] + u[1], M[i][0] + u[0], M[i][1] + u[1]], [R[i][0] + u[0], R[i][1] + u[1], R[i][0], R[i][1]]]; };
    const end = cap(e, 1), start = cap(0, -1);
    f.shape(c, [...L, ...end, ...R.slice().reverse(), [R[0][0] + start[0][0] - L[0][0], R[0][1] + start[0][1] - L[0][1], start[0][2], start[0][3]], [start[0][0], start[0][1], L[0][0], L[0][1]]], fill, ink);
    return { M, L, R };
  };
  const between = (A, B, k) => A.map((a, i) => [lerp(a[0], B[i][0], k), lerp(a[1], B[i][1], k)]);
  const scales = (f, c, T, rows, col, step) => {                                 // little arcs, every second row shifted
    if (f.mode === "ink") rows.forEach((k, n) => { for (let j = 2 + (n % 2) * (step >> 1); j < T.M.length - 2; j += step) { const x = lerp(T.L[j][0], T.R[j][0], k), y = lerp(T.L[j][1], T.R[j][1], k); f.line(c, [[x - 3.6, y - 2], [x, y + 5, x + 3.6, y - 2]], col, 1.8); } });
  };
  const claws = (f, c, p, a, col, nail) => f.at(c, p[0], p[1], a, () => {        // thin fingers that end in long curved nails
    for (const [y, q, l] of [[-5, -0.62, 15], [5.4, 0.66, 12], [-2, -0.2, 18], [2.4, 0.2, 17]]) f.at(c, 2, y, q, () => {
      f.shape(c, [[8, -2.4], [l * 0.8 + 4, -4.6, l + 9, 5], [l * 0.7 + 3, 2, 8, 2.4]], nail, 2.6);
      f.limb(c, [2, 0], [10, 0], 2.8, 2.3, col, 1);
    });
    f.ball(c, 0, 0, 6.4, col, 3.2);
    f.line(c, [[-1, -4], [3, -2]], tint(col, -0.5), 1.4);
  });
  defineFoe({
    id: "nureonna", level: "n4", temper: "steady", name: "濡女", sub: "NURE-ONNA · THE RIVER SERPENT", call: "HER", size: 1.06,
    intro: "She washes her long black hair beneath the bridge and asks you, very politely, for a hand. Do not look for her feet. There is only river, and a great many scales.",
    colors: { foe: "#27c7b4", deep: "#0c655f", glow: "#c4fff0", slab: "#0b504e", under: "#0a1322", name: "#f2fff6" },
    palette: { robe: "#e6dfcc", trim: "#e2593f", skin: "#e3ecd9", helm: "#1a1a2e", crest: "#1fa99b", cloth: "#5fe6d2" },
    crest: [
      { fill: "#1fa99b", d: "M2 50Q-4-16 50-16 104-16 98 50L70 80H30Z" },
      { fill: "#0c655f", d: "M12-2 22 8 18 13 7 4ZM30-12 36 0 30 3 23-9ZM88-2 78 8 82 13 93 4ZM70-12 64 0 70 3 77-9ZM47-16H53V-4H47ZM0 22 13 26 12 32-1 30ZM100 22 87 26 88 32 101 30Z" },
      { fill: "#1a1a2e", d: "M50-4Q88-2 86 44L94 100H64L50 88 36 100H6L14 44Q12-2 50-4Z" },
      { fill: "#e3ecd9", d: "M28 36Q36 18 50 18 68 18 74 38 74 66 50 88 26 66 28 36Z" },
      { fill: "#8fb3a8", d: "M50 18Q68 18 74 38 74 66 50 88Z", opacity: ".75" },
      { fill: "#1fa99b", d: "M28 58 37 62 31 68ZM31 69 40 71 37 77Z" },
      { fill: "#1a1a2e", d: "M27 38 47 46 46 50 29 45ZM73 38 53 46 54 50 71 45Z" },
      { fill: "#ffe04a", d: "M30 48Q38 44 46 53 37 58 30 48ZM70 48Q62 44 54 53 63 58 70 48Z" },
      { fill: "#1a1a2e", d: "M38 46H40.6V56H38ZM59.4 46H62V56H59.4Z" },
      { fill: "#c9242f", d: "M40 69Q50 64 60 69 56 77 50 77 44 77 40 69Z" },
      { fill: "#e2344a", d: "M48 74H52V90L58 101 50 95 42 101 48 90Z" },
      { fill: "#1a1a2e", d: "M50 10Q62 20 60 40 56 56 64 74 72 60 78 40 74 10 50 10Z" },
    ],
    build: { leg: [30, 30], arm: [26, 27], spine: 42, neck: 19, chains: [[1.12, -10, 9, 9.4, 0.12], [1.08, -6, 8, 8.8, 0.3]], gap: 122, size: 1.02, hop: 5 },
    poses: {
      idle:   pose(-2, -84, 0.1, 0.04, 40, -106, -0.75, 32, 0, -42, 0, 34, -74),
      coil:   pose(-20, -102, -0.3, 0.3, 4, -152, -1.9, 26, 0, -42, 0, 20, -146),
      dash:   pose(12, -96, 0.3, -0.05, 34, -160, -1.2, 36, 0, -52, 0, 48, -150),
      strike: pose(30, -74, 0.84, -0.42, 88, -72, 0.4, 44, 0, -58, 0, 88, -98),
      follow: pose(31, -68, 0.98, -0.46, 80, -46, 0.9, 44, 0, -58, 0, 88, -64),
      hit:    pose(-16, -82, -0.44, -0.2, 26, -118, -0.9, 32, 0, -42, 0, 10, -134),
      win:    pose(-6, -98, -0.06, -0.08, 40, -116, -1.1, 30, 0, -40, 0, -42, -132),
      fall:   pose(3, -62, 0.02, -0.06, 28, -76, 0.3, 24, 0, -34, 0, 32, -104),
    },
    draw(c, S) {
      const { r, P } = S, teal = P.crest, deep = "#0d5f62", lite = "#5fe0c8", belly = "#e9e2b4", skin = P.skin, dim = hexTint(skin, -0.32), wet = "#a7a59c", down = fallen(r), go = busy(this);
      /* the serpent stays on the planks, also when the woman falls: drawn without the tilt */
      const upright = (draw) => this.at(c, 0, 0, -r.tilt, draw), floor = -r.lift * down, cx = (r.fx + r.bx) / 2 - down * 6, hw = (r.fx - r.bx) / 2 + 8, flat = clamp((hw - 46) / 14, 0, 1);
      const hip = turn(S.spine(-1, 0), r.tilt), top = -30 + flat * 2 + floor, sway = wave(this, 1.7) * 4;
      const ring = (x, y, w, thick, sag, light, dark) => {
        const T = tube(this, c, [[x - w, y - sag], [x - w * 0.55, y], [x + w * 0.55, y], [x + w, y - sag]], [thick * 0.82, thick, thick, thick * 0.82], light);
        this.flat(c, [...between(T.L, T.R, 0.42), ...T.L.slice().reverse()], dark);
        return T;
      };
      upright(() => {
        const q = cx - hw, w = go * 10;
        const T = tube(this, c, [[q + 26, -13 + floor], [q - 4, -10 + floor], [q - 20, -15 + floor], [q - 27 + sway * 0.4, -36 + floor], [q - 16 + sway - w, -56 + floor], [q - 22 + sway * 1.6 - w * 1.6, -72 + floor]], [12, 10.5, 8.6, 6.4, 4, 0.8], teal);
        this.flat(c, [...between(T.L, T.R, 0.4), ...T.L.slice().reverse()], deep);
        for (const j of [15, 18, 21]) this.line(c, [between(T.L, T.R, 0.1)[j], between(T.L, T.R, 0.9)[j]], lite, 2.4);
        // far side of the coils
        this.shape(c, [[cx - hw * 0.8, top - 2], [cx, top - 27, cx + hw * 0.76, top - 2], [cx, top + 10]], "#0a484d");
      });
      this.ribbon(c, S, 1, 13, 5, "#2b2944", null, false);
      const far = this.arm(c, S, -8, [r.ox, r.oy], 8.6, 5, wet, dim);
      sleeve(this, c, r, far, 7, 20, -go * 8, wet, "#77787c", "#8f3a34");
      claws(this, c, far.h, lerp(Math.atan2(far.h[1] - far.el[1], far.h[0] - far.el[0]) + 0.25, 0.3, down), dim, "#b9ad8c");
      upright(() => {
        const lower = ring(cx, -13 + floor, hw, 14.5, 4, teal, deep); scales(this, c, lower, [0.88, 0.62], "#0f7f7c", 4);
        // the body rising out of the coils
        const foot = [cx - 4 - flat * 16, top - 3], bend = [lerp(hip[0], foot[0], 0.6) - 15 * (1 - down), lerp(hip[1], foot[1], 0.55) + down * 2];
        const T = tube(this, c, [[hip[0], hip[1] - 4 * (1 - down)], bend, foot], [12, 14.5, 15], teal);
        this.flat(c, [...T.L, ...between(T.L, T.R, 0.36).reverse()], deep);
        const B1 = between(T.L, T.R, 0.72); this.flat(c, [...B1, ...T.R.slice().reverse()], belly);
        this.line(c, B1, INK, 1.8); if (this.mode === "ink") for (let j = 1; j < B1.length; j++) this.line(c, [B1[j], [T.R[j][0], T.R[j][1] + 1.5]], "#a99a62", 1.8);
        scales(this, c, T, [0.2, 0.5], "#0b4a50", 3);
        const upper = ring(cx - 2 - flat * 4, top, hw * 0.78, 12.6, 5, teal, deep); scales(this, c, upper, [0.86, 0.6], "#0f7f7c", 4);
        for (const U of [lower, upper]) this.line(c, between(U.L, U.R, 0.9).slice(3, 11), lite, 2.6);
      });
      // wet kimono
      this.at(c, r.hx, r.hy, r.torso, () => {
        this.shape(c, [[-13, -8], [13, -8], [18, 12], [13, 20], [10, 13], [5, 24], [0, 14], [-6, 25], [-10, 14], [-17, 21], [-18, 10]], this.cel(-16, 0, 17, 0, wet, P.robe, 0.42));
        this.flat(c, [[-16, 7], [16, 7], [17.4, 11], [13, 17], [10, 10], [5, 21], [0, 11], [-6, 22], [-10, 11], [-16, 17.6]], "#3b6f8f");
        this.shape(c, [[-12, 0], [-16, -22, -15, -38], [0, -46, 13, -38], [18, -26, 12, 0]], this.cel(-15, 0, 17, 0, wet, P.robe, 0.42));
        this.flat(c, [[4, -43], [14, -38], [9, -26]], skin); this.line(c, [[4, -43], [9, -26], [-6, -12]], P.trim, 3); this.line(c, [[14, -38], [9, -26]], P.trim, 3);
        this.line(c, [[-10, -34], [-6, -24, -9, -14]], "#8a8a86", 1.8);
        this.shape(c, [[-13, -14], [13.6, -14], [13, 0], [-13, 0]], P.trim, 3.4);
        this.flat(c, [[-11.6, -12.4], [-3, -12.4], [-3, -1.6], [-11.6, -1.6]], "#9c2f2c"); this.line(c, [[-11.6, -7], [12, -7]], "#ffe3b0", 2.2);
      });
      this.ribbon(c, S, 0, 24, 9, P.helm, "#0e0c1b", true);
      this.at(c, S.head[0] + 1, S.head[1], r.torso * 0.35 + r.head, () => {
        c.scale(1.14, 1.14);
        const hair = this.cel(-8, -20, 8, 0, "#39385c", P.helm, 0.3);
        this.shape(c, [[-3, 16], [-17, 20, -17, -4], [-15, -20, 1, -20], [15, -19, 13, -5]], hair, 3.6);
        this.shape(c, [[-6, -11], [10, -12], [14.6, -4], [14.4, 3], [11, 11], [6, 15, 1, 12], [-6, 8, -6, -11]], this.cel(-7, 0, 14, -2, dim, skin, 0.36), 3.6);
        this.flat(c, [[-3, 2], [1, 4], [-2, 7]], teal); this.flat(c, [[-2, 8], [2, 9], [1, 12]], teal);
        this.line(c, [[0, -6.4], [8, -3]], INK, 2.4); this.line(c, [[14, -6], [11, -3.4]], INK, 2.2);
        if (!this.holds() || this.state === "hit") { this.line(c, [[-0.6, -2.4], [4, 2, 8.6, -0.2]], INK, 2); this.line(c, [[10.8, -0.2], [12.6, 1.2, 14.2, -1.4]], INK, 2); }
        else {
          this.flat(c, [[-0.6, -4], [5, -4.4, 8.4, 0.2], [3, 3, -0.6, -4]], "#ffe04a"); this.flat(c, [[14, -3.4], [11.4, -2, 10.6, 0.2], [13, 1, 14.2, -0.6]], "#ffe04a");
          this.line(c, [[4.6, -2.6], [4.8, 0.8]], INK, 1.7); this.line(c, [[12.6, -2.4], [12.6, 0.4]], INK, 1.4);
          this.line(c, [[0, -4], [5, -4.4, 8.8, -0.2]], INK, 1.8);
        }
        this.flat(c, [[5.4, 7], [9, 5.8, 13, 6.8], [11, 10.6, 8, 10.4]], "#b5202e"); this.flat(c, [[7, 7], [8.6, 6.8], [8, 9.4]], "#fff"); this.flat(c, [[11, 6.8], [12.2, 6.8], [11.6, 9]], "#fff");
        // forked tongue, out of the open mouth
        const lick = wave(this, 7) * 1.6;
        this.shape(c, [[8.4, 8], [15, 9, 18, 14 + lick * 0.5], [22, 19 + lick, 28, 15 + lick], [23, 20 + lick], [27, 24 + lick], [18, 21 + lick, 14, 14], [12, 11, 7.6, 10]], "#e2344a", 2.2);
        // soaked strands over brow and cheek
        this.shape(c, [[-7, -17], [5, -24, 15, -11], [16, -5], [12, -9, 6, -12], [0, -10, -3, -5], [-5, 4, -3, 15], [-5, 27], [-9, 18], [-12, 30], [-16, 10, -15, -8]], hair, 3.4);
        this.shape(c, [[9, -14], [13.4, -8, 12.6, -1], [12, 6, 14, 15], [16.4, 6, 16, -2], [16, -9, 13, -13]], P.helm, 2);
        this.line(c, [[-10, -10], [-12, 4, -9, 16]], "#4b4a76", 1.8);
      });
      // drops from hair and sleeves
      if (this.mode === "ink" && !down) for (const [x, y, k] of [[-14, -4, 0], [20, 6, 0.37], [2, 14, 0.7]]) {
        const e = calm() ? 0.3 : (this.clock * 0.9 + k) % 1; c.globalAlpha = this.alpha * (1 - e);
        this.flat(c, [[r.hx + x, r.hy + y + e * 40 - 5], [r.hx + x + 3.4, r.hy + y + e * 40 + 3, r.hx + x, r.hy + y + e * 40 + 4], [r.hx + x - 3.4, r.hy + y + e * 40 + 3, r.hx + x, r.hy + y + e * 40 - 5]], "#b9fff2"); c.globalAlpha = this.alpha;
      }
      if (this.state === "attack" && this.t > 0.19 && this.t < 0.36 && this.mode === "ink") {      // four wet lines in the air
        c.globalAlpha = this.alpha * clamp((0.36 - this.t) / 0.1, 0, 1);
        for (const k of [0, 1, 2]) this.flat(c, [[82 - k * 10, -140 + k * 6], [134 - k * 12, -100 + k * 8, 104 - k * 12, -34 + k * 3], [120 - k * 12, -98 + k * 8, 82 - k * 10, -140 + k * 6]], k === 1 ? "#ffffff" : "#8ff5e2");
        c.globalAlpha = this.alpha;
      }
      const near = this.arm(c, S, 7, [r.wx, r.wy], 9.6, 5.4, P.robe, skin);
      sleeve(this, c, r, near, 7.6, 23, -go * 10, P.robe, wet, "#3b6f8f");
      claws(this, c, near.h, r.wa, skin, "#fbf0c6");
    },
  });

  /* ===== Raijū: lightning that grew teeth ===== */
  defineFoe({
    id: "raiju", level: "n4", temper: "quick", name: "雷獣", sub: "RAIJŪ · THE THUNDER BEAST", call: "IT", size: 1.12,
    intro: "Lightning struck the bridge, and this is what climbed out of the scorched hole. It is fond of storms and human navels, and it never takes the same road twice.",
    colors: { foe: "#f5ee52", deep: "#7d7a12", glow: "#fffdd0", slab: "#17408f", under: "#0a1026", name: "#fdf88a" },
    palette: { robe: "#4c86e8", trim: "#ffe93b", skin: "#eef7ff", helm: "#1d2c66", crest: "#ffe93b", cloth: "#bfe8ff" },
    crest: [
      { fill: "#ffe93b", d: "M50 8 38-14 34 6 14-12 18 14-6 8 8 30-12 40 10 48-6 66 14 66 10 84 28 76H72L90 84 86 66 106 66 90 48 112 40 92 30 106 8 82 14 86-12 66 6 62-14Z" },
      { fill: "#4c86e8", d: "M22 34 14 6 36 20H64L86 6 78 34 84 56 68 70 50 94 32 70 16 56Z" },
      { fill: "#1d2c66", d: "M22 28 19 14 32 23ZM78 28 81 14 68 23Z" },
      { fill: "#eef7ff", d: "M50 24 62 40 78 50 66 66 58 88 50 93 42 88 34 66 22 50 38 40Z" },
      { fill: "#a9c8f2", d: "M50 24 62 40 78 50 66 66 58 88 50 93Z", opacity: ".8" },
      { fill: "#1d2c66", d: "M20 38 47 54 43 63 28 56ZM80 38 53 54 57 63 72 56Z" },
      { fill: "#ffe93b", d: "M27 46 44 56 39 60 31 55ZM73 46 56 56 61 60 69 55Z" },
      { fill: "#ffe93b", stroke: "#1d2c66", "stroke-width": "2", d: "M53 16 42 34H49L46 48 58 29H51Z" },
      { fill: "#1d2c66", d: "M42 68H58L50 77ZM40 82 50 78 60 82 56 90 50 87 44 90Z" },
      { fill: "#fff", d: "M42 82 46 81 44.5 89ZM58 82 54 81 55.5 89Z" },
    ],
    build: { leg: [25, 22], arm: [31, 32], spine: 54, neck: 17, chains: [], gap: 124, size: 1.12, hop: 34 },
    poses: {
      idle:   pose(-36, -43, 1.17, -0.2, 58, -40, 0.25, -14, 0, -56, 0, 18, -5),
      coil:   pose(-34, -33, 1.36, -0.3, 30, -4, 0.05, -10, 0, -56, 0, 14, -4),
      dash:   pose(-8, -52, 1.12, -0.15, 70, -66, -0.3, -30, -22, -58, -30, 66, -88),
      strike: pose(-6, -52, 0.8, -0.1, 90, -72, 0.35, 2, 0, -48, 0, 86, -106),
      follow: pose(-4, -46, 0.98, -0.2, 80, -46, 0.8, 4, 0, -48, 0, 82, -78),
      hit:    pose(-30, -48, 0.5, -0.2, 42, -70, -0.4, 0, -6, -44, 0, 34, -116),
      win:    pose(-28, -51, 0.6, -0.5, 42, -82, -0.5, 0, 0, -42, 0, 34, -64),
      fall:   pose(10, -48, 0.06, 0.0, 50, -72, -0.3, 36, -26, 24, -2, 46, -112),
    },
    draw(c, S) {
      const { r, P, B } = S, white = P.skin, shade = "#92b4ea", limbs = "#dcecff", blue = P.robe, deep = "#2a4fa8", pale = "#6b96de", navy = P.helm, volt = P.trim, down = fallen(r), go = busy(this);
      const t = this.t, leap = this.state === "attack" && !calm() ? clamp(Math.min((t - 0.08) / 0.03, (0.23 - t) / 0.04), 0, 1) : 0, tick = calm() ? 0 : Math.floor(this.clock * 9);
      c.save(); c.translate(0, leap ? (Math.abs(((t - 0.09) / 0.07) % 2 - 1) * 2 - 1) * 17 * leap : 0);          // no straight line: up, down, up
      // the bolt it rides on
      if (this.state === "attack" && t > 0.11 && t < 0.4 && this.mode === "ink" && !calm()) {
        const k = clamp((0.4 - t) / 0.14, 0, 1), b = [[10, -60], [-34, -92], [-30, -58], [-84, -98], [-78, -44], [-150, -74]]; c.globalAlpha = this.alpha * k;
        for (const [w, col] of [[15, "#5fb4ff"], [8, volt], [3.4, "#ffffff"]]) this.line(c, b, col, w * (0.5 + k / 2));
        c.globalAlpha = this.alpha;
      }
      const leg = (fx, fy, side, col, sh) => {
        const hip = [r.hx + side * 5, r.hy + 1], hock = [fx - 11, fy - 15], kn = joint(hip[0], hip[1], hock[0], hock[1], B.leg[0], B.leg[1], -1);
        this.shape(c, [mid(kn, hock), [hock[0] - 15, hock[1] - 5], [hock[0] - 4, hock[1] + 4]], volt, 3);                      // spark on the heel
        this.limb(c, hock, [fx, fy - 6], 5, 5.4, col); this.limb(c, kn, hock, 9, 5.4, col, 1.2); this.limb(c, hip, kn, 16, 10, sh, 1.15);
        paw([fx, fy - 5], 0.08, col, 0.86);
      };
      const paw = (p, a, col, k = 1) => this.at(c, p[0], p[1], a, () => {
        c.scale(k, k);
        this.shape(c, [[-6, -5.6], [2, -10, 10, -5], [14, 0, 10, 5.8], [2, 7.4, -6, 5.6], [-10, 0, -6, -5.6]], col, 3.6);
        for (const y of [-4, 0.6, 5]) this.shape(c, [[9, y - 2.6], [17, y - 4, 23, y + 3], [15, y + 2, 9, y + 2.4]], volt, 2.4);
      });
      const fore = (sx, to, col, sh, a) => {
        const h = reach(S, sx, to), s = S.spine(sx, B.spine - 7), el = joint(s[0], s[1], h[0], h[1], B.arm[0], B.arm[1], 1), q = [2 * el[0] - (s[0] + h[0]) / 2, 2 * el[1] - (s[1] + h[1]) / 2], l = Math.hypot(q[0] - el[0], q[1] - el[1]) || 1;
        this.shape(c, [mid(el, h), [el[0] + (q[0] - el[0]) / l * 21, el[1] + (q[1] - el[1]) / l * 21], mid(el, s)], volt, 3);                  // spark on the elbow
        const m = this.arm(c, S, sx, to, 11.5, 6.4, sh, col);
        paw(m.h, a, col, 1.02); return m;
      };
      // tail: a jagged bolt
      const root = S.spine(-7, 0), lash = wave(this, 2.4) * 0.09;
      this.at(c, root[0], root[1], lerp(0.42 + lash - go * 0.45, 3.83, down), () => {
        this.shape(c, [[4, -9], [-24, -26], [-19, -9], [-52, -38], [-44, -15], [-68, -46], [-86, -76], [-60, -56], [-66, -76], [-32, -50], [-37, -66], [-2, -32], [-6, -44], [14, -8], [8, 6]].map(([x, y]) => [x * 0.82 + 2, y * 0.9 + 4]), this.cel(-60, -60, 6, 0, volt, blue, 0.5));
        this.line(c, [[4, -4], [-14, -22], [-12, -14], [-40, -42], [-37, -31], [-60, -58]], "#ffffff", 2.6);
      });
      fore(-6, [r.ox, r.oy], shade, pale, lerp(clamp(Math.atan2(r.oy - r.hy, 60) * 0.4, -0.5, 0.5) * go, -0.3, down));
      leg(r.bx, r.by, -1, shade, pale);
      this.at(c, r.hx, r.hy, r.torso, () => {
        // spikes of charged fur along the back; they go limp when it falls
        const z = wave(this, 13) * 1.5, q = (x, y) => [lerp(x, Math.max(x, -22) , down), y];
        this.shape(c, [[-4, 14], q(-28, 14 + z), [-17, 2], q(-42, -2 - z), [-20, -12], q(-53, -20 + z), [-22, -27], q(-58, -44 - z), [-20, -42], q(-50, -70 + z), [-10, -58], q(-24, -88 - z), [6, -62], [6, -10]], this.cel(-54, 0, -8, 0, volt, blue, 0.42));
        this.shape(c, [[-10, 12], [-20, -6, -16, -26], [-20, -56, 0, -62], [22, -62, 24, -44], [24, -22, 13, -8], [12, 8, 2, 13], [-6, 15, -10, 12]], this.cel(-17, 0, 22, -4, blue, white, 0.4));
        // paler still at the throat; ragged edge between back and flank and belly, ragged where it meets the blue
        this.flat(c, [[-6, 12], [2, 4], [-3, 0], [6, -10], [-1, -14], [7, -24], [0, -28], [7, -40], [0, -43], [6, -56], [-10, -56], [-14, -28, -8, -4]], blue);
        this.line(c, [[-10, -14], [-3, -10], [-8, -4]], navy, 2.6); this.line(c, [[-13, -30], [-4, -25], [-10, -19]], navy, 2.6); this.line(c, [[-12, -46], [-5, -40], [-11, -35]], navy, 2.6);
      });
      leg(r.fx, r.fy, 1, limbs, limbs);
      this.at(c, S.head[0] + 6, S.head[1] - 7, clamp(r.torso * 0.3 + r.head, -0.4, 0.6), () => {
        c.scale(1.16, 1.16);
        // ruff and swept-back ears
        this.shape(c, [[2, -13], [-22, -30], [-17, -17], [-34, -16], [-20, -6], [-34, 4], [-17, 6], [-24, 20], [-7, 15], [-4, 26], [6, 13]], this.cel(-34, 0, -6, 0, volt, blue, 0.36), 3.6);
        this.shape(c, [[2, -12], [-2, -26, -13, -45], [10, -36, 16, -10]], deep, 3.2);
        // lower jaw, tongue, skull
        this.shape(c, [[2, 8], [14, 13], [27, 14], [24, 19, 14, 20], [2, 18, -4, 8]], shade, 3.2);
        this.flat(c, [[4, 7], [27, 8], [25, 14], [13, 13]], "#7c1f3c"); this.flat(c, [[10, 11], [18, 9.6, 25, 12.6], [18, 15, 10, 11]], "#ff6f86");
        this.flat(c, [[21, 14.4], [23, 8], [25.6, 14]], "#fff"); this.flat(c, [[15, 13.6], [16.4, 9.6], [18.4, 13.8]], "#fff");
        this.shape(c, [[-12, 2], [-13, -15, 5, -16], [15, -14, 20, -6], [30, -5, 34, -1], [36, 5, 31, 7.4], [16, 8, 6, 9], [-6, 13, -12, 2]], this.cel(-2, 14, 4, -16, white, "#8fb8f2", 0.72), 3.6);
        this.flat(c, [[31, -3.4], [36, 0], [34, 4], [29, 1]], INK);
        this.flat(c, [[27, 7], [28.4, 12.6], [30.4, 7]], "#fff"); this.flat(c, [[17, 7.8], [18.4, 12], [20.4, 7.6]], "#fff"); this.line(c, [[31, 7.4], [16, 8, 6, 9]], INK, 2.2);
        this.flat(c, [[1, -10], [19, -4], [17, 1.4], [6, 0], [-4, 6], [0, -3]], navy);
        if (!this.holds() || this.state === "hit") { this.line(c, [[4, -6.4], [10, 0.4, 16.6, -2.6]], volt, 2.4); }
        else {
          this.flat(c, [[4, -7.4], [17, -2.6], [9.4, 0.4]], volt); this.flat(c, [[10, -4.6], [13.4, -3.4], [11, -0.8]], "#fff");
        }
        this.shape(c, [[-8, -5], [-20, -18, -36, -40], [-8, -34, 7, -13]], this.cel(-32, -38, 0, -10, volt, blue, 0.36), 3.4);
        this.flat(c, [[-4, -11], [-13, -20, -20, -29], [-6, -26, 2, -14]], navy);
        this.line(c, [[-6, 6], [-1, 4], [-3, 9], [3, 7]], volt, 2.2);
      });
      if (this.mode === "ink" && !down) [[-60, -84], [6, -118], [-22, -112], [34, -20], [-74, -24]].forEach(([x, y], i) => {              // stray sparks
        if ((tick * 3 + i * 2) % 5 > 1 || (calm() && i > 1)) return;
        const s = i % 2 ? 1 : -1; for (const [w, col] of [[4.4, INK], [2.2, "#fffbc0"]]) this.line(c, [[x, y], [x + 7 * s, y + 5], [x + 2 * s, y + 9], [x + 11 * s, y + 16]], col, w);
      });
      if (this.state === "attack" && t > 0.19 && t < 0.36 && this.mode === "ink") {
        c.globalAlpha = this.alpha * clamp((0.36 - t) / 0.1, 0, 1);
        for (const k of [0, 1, 2]) this.line(c, [[92 - k * 13, -128 + k * 6], [112 - k * 13, -96 + k * 4], [101 - k * 13, -90 + k * 4], [118 - k * 13, -56], [96 - k * 13, -22]], k === 1 ? "#ffffff" : volt, 5);
        c.globalAlpha = this.alpha;
      }
      fore(7, [r.wx, r.wy], limbs, limbs, r.wa + (this.state === "idle" ? wave(this, 2.6) * 0.12 : 0));
      c.restore();
    },
  });

  /* ===== Hashihime: candles on an iron crown, a nail for you and a torch to see it by ===== */
  const fire = (f, c, x, y, k, a, seed = 0) => f.at(c, x, y, a, () => {
    const w = wave(f, 9, seed) * 2.4, v = wave(f, 6.3, seed + 1) * 2;
    c.scale(k, k);
    if (f.mode === "ink") { c.globalAlpha = f.alpha * 0.2; c.beginPath(); c.arc(0, -12, 24 + v * 0.6, 0, Math.PI * 2); c.fillStyle = "#ffb347"; c.fill(); c.globalAlpha = f.alpha; }
    const ink = 3.2 / Math.sqrt(k);
    f.shape(c, [[0, 4], [-12, 3, -11, -9], [-11, -16, -6, -22 + v], [-5, -16, -3, -17], [-3, -28, 3 + w, -38 - v], [4, -26, 8, -20], [10, -22, 10, -26 + w], [15, -9, 10, -2], [7, 4, 0, 4]], "#f0532a", ink);
    f.flat(c, [[0, 2], [-8, 0, -6, -9], [-2, -14, 1 + w * 0.6, -26], [3, -15, 7, -10], [8, 1, 0, 2]], "#ffb62e");
    f.flat(c, [[0, 1], [-4, -1, -2, -7], [1, -9, 1, -15], [6, -3, 0, 1]], "#fff6c8");
  });
  const torch = (f, c, x, y, a, lit) => f.at(c, x, y, a, () => {                  // along +x
    f.shape(c, [[-20, -3], [24, -4], [24, 4], [-20, 3]], "#8a5a34", 3.4);
    f.shape(c, [[20, -6], [36, -9], [39, 0], [36, 9], [20, 6]], f.cel(0, -8, 0, 8, "#5a3a2c", "#2c1a1c", 0.5), 3.4);
    f.line(c, [[24, -6], [26, 6]], "#c9a06a", 2.2); f.line(c, [[30, -7], [32, 7]], "#c9a06a", 2.2);
    if (lit) fire(f, c, 36, 0, 1.08, -a - lit.tilt + lit.lean, 2);
  });
  defineFoe({
    id: "hashihime", level: "n4", temper: "steady", name: "橋姫", sub: "HASHIHIME · LADY OF THE BRIDGE", call: "HER", size: 1.06,
    intro: "She asked a god for revenge; he prescribed twenty-one days in the river. Candles burn on her crown, and the rain has learned to go around them.",
    colors: { foe: "#f2365a", deep: "#86102e", glow: "#ffd3cf", slab: "#850f2c", under: "#17111c", name: "#fff3dc" },
    palette: { robe: "#f6efe6", trim: "#d01f3c", skin: "#fbf3ea", helm: "#1c1420", crest: "#7d86a3", cloth: "#d01f3c" },
    crest: [
      { fill: "#1c1420", d: "M50 6Q86 8 84 48L96 100H4L16 48Q14 8 50 6Z" },
      { fill: "#f6efe6", stroke: "#1c1420", "stroke-width": "2", d: "M20-2H30V16H20ZM45-6H55V14H45ZM70-2H80V16H70Z" },
      { fill: "#ff8a2a", d: "M25-23Q35-8 25-1 15-8 25-23ZM50-28Q61-12 50-4 39-12 50-28ZM75-23Q85-8 75-1 65-8 75-23Z" },
      { fill: "#fff0a8", d: "M25-13Q29-6 25-2 21-6 25-13ZM50-18Q55-10 50-5 45-10 50-18ZM75-13Q79-6 75-2 71-6 75-13Z" },
      { fill: "#7d86a3", stroke: "#1c1420", "stroke-width": "2", d: "M14 14Q50 4 86 14V24Q50 14 14 24Z" },
      { fill: "#fbf3ea", d: "M28 38Q32 24 50 24 68 24 72 38 74 66 50 90 26 66 28 38Z" },
      { fill: "#d9b9bf", d: "M50 24Q68 24 72 38 74 66 50 90Z", opacity: ".8" },
      { fill: "#d01f3c", d: "M47 24H53L51.5 44H48.5ZM28 56 40 60 30 64ZM72 56 60 60 70 64ZM30 67 41 67 34 72ZM70 67 59 67 66 72Z" },
      { fill: "#1c1420", d: "M29 39 46 46 45 49 30 44ZM71 39 54 46 55 49 70 44Z" },
      { fill: "#1c1420", d: "M29 48Q38 45 46 54 36 59 29 48ZM71 48Q62 45 54 54 64 59 71 48Z" },
      { fill: "#ff5a3c", d: "M37 49 42 53 37 55ZM63 49 58 53 63 55Z" },
      { fill: "#d01f3c", d: "M41 73Q46 70 50 72 54 70 59 73 55 80 50 80 45 80 41 73Z" },
    ],
    build: { leg: [35, 35], arm: [26, 27], spine: 46, neck: 15, chains: [[1.16, -9, 11, 9.4, 0.32], [0.16, -10, 8, 9, 0.5]], gap: 138, size: 1, hop: 16, drop: [42, -7, 0.06] },
    poses: {
      idle:   pose(-3, -62, 0.03, 0.05, 40, -68, 0.62, 22, 0, -30, 0, 38, -98),
      coil:   pose(-18, -56, -0.22, 0.2, -2, -142, -0.35, 26, 0, -46, 0, 50, -72),
      dash:   pose(12, -58, 0.44, -0.2, 26, -148, -0.5, 40, -8, -54, -8, -26, -102),
      strike: pose(18, -50, 0.66, -0.3, 95, -68, 0.3, 50, 0, -62, 0, -26, -104),
      follow: pose(20, -48, 0.74, -0.34, 94, -50, 0.5, 50, 0, -64, 0, -30, -98),
      hit:    pose(-16, -58, -0.42, -0.2, 28, -94, -0.3, 28, -3, -40, 0, 6, -116),
      win:    pose(-3, -64, -0.05, -0.05, 34, -68, 0.8, 20, 0, -28, 0, 34, -120),
      fall:   pose(2, -62, 0.02, -0.08, 24, -82, 0, 14, -4, 2, 0, 28, -112),
    },
    draw(c, S) {
      const { r, P } = S, white = P.robe, shade = "#c3a9b8", red = P.trim, dark = "#8c1230", skin = P.skin, iron = P.crest, down = fallen(r), go = busy(this);
      const drift = clamp(-(((this.cloth[0] || [])[3] || {}).vx || 0) * 0.006, -4, 16);
      this.ribbon(c, S, 1, 10, 13, red, dark, false);                                                     // loose end of the sash
      const far = this.arm(c, S, -8, [r.ox, r.oy], 8.4, 5, shade, tint(skin, -0.25));
      const aim = -1.2 - go * 0.55 + Math.min(0, r.torso) * 0.6;
      if (this.holds()) torch(this, c, far.h[0], far.h[1], aim, { tilt: r.tilt, lean: -clamp(drift * 0.05, 0, 0.8) - go * 0.3 });
      sleeve(this, c, r, far, 7, 34, -go * 12, shade, "#94788f", dark);
      this.handOn(c, far.h, tint(skin, -0.2), 5);
      // gown: crimson under white, flames climbing from the hem
      const { hx, hy, fx, fy, bx, by } = r, b = bx - 14 - drift, y0 = Math.max(fy, by) - 1;
      this.shape(c, [[hx - 10, hy + 6], [hx + 12, hy + 4], [fx + 14, (hy + fy) * 0.45, fx + 19, fy - 1], [(fx + b) / 2, y0 + 4, b - 6, by - 1], [hx - 20, hy * 0.5, hx - 10, hy + 6]], this.cel(-40, 0, 30, 0, dark, red, 0.5));
      this.shape(c, [[hx - 12, hy - 5], [hx + 12, hy - 5], [lerp(hx, fx, 0.7) + 14, (hy + fy) * 0.48, fx + 9, fy - 5], [(fx + b) / 2 + 4, y0 - 2, b, by - 7], [lerp(hx, bx, 0.5) - 14, (hy + by) * 0.5, hx - 12, hy - 5]], this.cel(-26, 0, 24, 0, shade, white, 0.42));
      if (this.mode === "ink") {
        const n = 5, x = (k) => lerp(b + 3, fx + 7, k), y = (k) => lerp(by - 8, fy - 6, k) + Math.sin(k * Math.PI) * 2.4, pts = [[x(0), y(0)]];
        for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, h = (i % 2 ? 25 : 17) * (0.8 + 0.2 * Math.sin(k * Math.PI)), dx = (hx - x(k)) * 0.24; pts.push([x((i + 0.1) / n) + dx * 0.4, y(k) - h * 0.6, x(k) + dx, y(k) - h], [x((i + 0.55) / n), y(k) - h * 0.5, x((i + 1) / n), y((i + 1) / n) - (i === n - 1 ? 0 : 4)]); }
        this.flat(c, pts, red);
        this.line(c, [[hx + 7, hy + 4], [lerp(hx, fx, 0.7) + 5, (hy + fy) * 0.5, fx - 5, fy - 7]], shade, 2);
        this.line(c, [[hx - 3, hy + 6], [lerp(hx, bx, 0.3), (hy + by) * 0.5, lerp(bx, fx, 0.35), y0 - 28]], "#94788f", 1.8);
      }
      this.at(c, r.hx, r.hy, r.torso, () => {
        this.shape(c, [[-12, 4], [-15, -22, -15, -42], [0, -50, 13, -42], [18, -26, 12, 4], [0, 8, -12, 4]], this.cel(-15, 0, 17, 0, shade, white, 0.42));
        this.flat(c, [[3, -47], [14, -42], [8, -28]], skin);
        this.line(c, [[2, -47], [8, -27], [-5, -15]], red, 4); this.line(c, [[14.4, -41], [8, -27]], red, 4);
        this.shape(c, [[-13.4, -17], [14, -17], [13, 1], [-13, 1]], "#2a1a2c", 3.4);
        this.line(c, [[-12, -8], [13, -8]], red, 3.4); this.shape(c, [[2, -12], [9, -12], [9, -4], [2, -4]], red, 2.4);
        // bronze mirror on her breast
        this.line(c, [[0, -46], [6, -34], [13, -43]], "#5a3a2c", 1.8);
        this.ball(c, 6, -28, 6.6, "#c98a2e", 3); this.flat(c, [[6, -32], [10.6, -30, 9.6, -25], [7, -27, 6, -32]], "#ffe9a8");
      });
      this.ribbon(c, S, 0, 27, 10, P.helm, "#0f0a14", true);
      this.at(c, S.head[0] + 1, S.head[1] - 1, r.torso * 0.35 + r.head, () => {
        c.scale(1.12, 1.12);
        const hair = this.cel(-8, -20, 8, 0, "#43324e", P.helm, 0.3);
        this.shape(c, [[-2, 18], [-18, 20, -18, -4], [-15, -21, 1, -21], [16, -20, 14, -4]], hair, 3.6);
        this.shape(c, [[-6, -11], [10, -12], [14.4, -4], [14.2, 3], [11, 10], [7, 14.6, 1, 12], [-6, 8, -6, -11]], this.cel(-7, 0, 14, -2, "#cdb2bd", skin, 0.34), 3.6);
        this.flat(c, [[7.4, -12], [11, -12], [10.4, -4.4], [9.4, -4.4]], red);                                                         // vermilion on white
        this.flat(c, [[-3, 2.6], [4, 3.6], [-2, 5.6]], red); this.flat(c, [[-2.4, 7], [3.4, 6.8], [0, 9.6]], red); this.flat(c, [[14.4, 2.4], [11.6, 3.4], [13.6, 5]], red);
        this.flat(c, [[-0.4, -8.4], [7.4, -4.8], [7, -3], [-0.4, -6]], INK); this.flat(c, [[14, -7.6], [10.8, -4.6], [11, -3], [14.2, -5.4]], INK);
        if (!this.holds() || this.state === "hit") { this.line(c, [[0, -2.6], [4, 2, 8.4, -0.6]], INK, 2); this.line(c, [[10.8, -0.4], [12.6, 1, 14.2, -1.8]], INK, 2); }
        else {
          this.flat(c, [[0, -3.8], [5, -4.4, 8.4, -0.4], [4, 2.4, 0, -3.8]], INK); this.flat(c, [[14.2, -3.4], [11.6, -2.4, 10.8, -0.2], [13, 1, 14.3, -0.8]], INK);
          this.flat(c, [[3, -3], [6.6, -0.8], [3.8, 0.6]], "#ff5a3c"); this.flat(c, [[13.6, -2.4], [11.8, -0.6], [13.6, 0]], "#ff5a3c");
        }
        this.flat(c, [[6, 7.4], [8.4, 5.6, 10, 6.6], [12, 5.8, 13, 7.2], [11, 10.4, 8.6, 10.2]], "#c4142f"); this.line(c, [[6.4, 7.6], [10, 8, 12.8, 7.2]], "#4a0a18", 1.2);
        // front hair, parted, one long lock before the ear
        this.shape(c, [[-9, -16], [2, -25, 15, -12], [16, -5], [12, -9, 7, -13], [1, -11, -1.4, -4], [-3, 8, -2, 20], [-6, 34], [-9, 22], [-13, 30], [-17, 8, -9, -16]], hair, 3.4);
        this.line(c, [[-10, -8], [-12, 6, -9, 20]], "#5d4868", 1.8);
        // iron trivet, legs up, a candle on each leg
        const lamp = (x, y, h, seed) => {
          this.shape(c, [[x - 2.2, y], [x + 2.2, y], [x + 2.2, y - 11], [x - 2.2, y - 11]], iron, 2.8);
          this.shape(c, [[x - 5, y - 13], [x + 5, y - 13], [x + 4, y - 9.6], [x - 4, y - 9.6]], iron, 2.6);
          this.shape(c, [[x - 3.6, y - 13], [x - 3.6, y - 13 - h], [x + 3.6, y - 13 - h], [x + 3.6, y - 13]], this.cel(x - 4, 0, x + 4, 0, "#cdb2bd", "#fff8ea", 0.36), 2.6);
          this.flat(c, [[x + 0.4, y - 12.4 - h], [x + 3, y - 12.4 - h], [x + 2.4, y - 8 - h], [x + 1, y - 9 - h]], red);
          if (down < 0.25) fire(this, c, x, y - 14.6 - h, 0.4, -r.tilt - (r.torso * 0.35 + r.head) - clamp(drift * 0.05, 0, 0.7) - go * 0.3, seed);
        };
        lamp(1.5, -19, 7, 1);
        this.shape(c, [[-18, -11], [-2, -29, 17, -13], [17, -7], [-2, -22, -17, -4.6]], this.cel(-16, 0, 15, 0, "#4c536d", iron, 0.4), 3.2);
        lamp(-13, -14, 5, 3); lamp(14, -12, 5, 5);
      });
      const hand = reach(S, 7, [r.wx, r.wy]);
      if (this.holds()) this.weapon(c, hand[0], hand[1], r.wa);
      const near = this.arm(c, S, 7, hand, 9.6, 5.2, white, skin);
      sleeve(this, c, r, near, 7.6, 38, -go * 14, white, shade, red);
      this.handOn(c, near.h, skin, 5.4);
    },
    weapon(c, x, y, a) {
      if (this.state === "defeat") torch(this, c, x - 6, y + 2, 0.02, null);
      this.at(c, x, y, a, () => {                                                 // a carpenter's nail, as long as an arm
        this.shape(c, [[-14, -3.8], [30, -3.6], [64, 0], [30, 3.6], [-14, 3.8]], this.cel(0, -4, 0, 4, "#c6cde2", "#5b637f", 0.46), 3.4);
        this.shape(c, [[-20, -8], [-13, -8], [-13, 8], [-20, 8]], "#7d86a3", 3.2);
        this.flat(c, [[50, -1.6], [62, 0], [50, 1.6], [44, 0]], this.palette.trim);
      });
    },
  });
}
