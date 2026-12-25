/* ============================================================
   Kanji Duel — more N3 enemies: Getto the moon rabbit, Baku the dream eater
   They come down into the moonlit bamboo grove when everybody else is asleep. Baku's poses carry extra numbers of their own.
   ============================================================ */
"use strict";
{
const more = (p, extra) => Object.assign(p, extra);
const lerp = (a, b, e) => a + (b - a) * e;
const between = (p, q, e) => [lerp(p[0], q[0], e), lerp(p[1], q[1], e)];
const num = (v, d) => (v === undefined || v !== v ? d : v);          // an extra number is missing while blending from another enemy
const lying = (r) => clamp(-r.tilt / 1.45, 0, 1);                    // 0 = upright, 1 = on the ground
const wave = (f, speed, shift = 0) => (calm() ? 0 : Math.sin(f.clock * speed + shift));
const turn = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
/* ribbon that comes to rest on the ground instead of sinking into it */
const trail = (f, c, S, i, ...brush) => {
  const pts = f.cloth[i]; f.cloth[i] = pts.map((p) => (p.y > -5 ? { x: p.x, y: -5 + (p.y + 5) * 0.12 } : p));
  f.ribbon(c, S, i, ...brush); f.cloth[i] = pts;
};
/* limb with a shadow colour of its own */
const tube = (f, c, a, b, w0, w1, col, dark, bulge = 1.12) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(w0, w1) * bulge;
  f.at(c, a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
    c.beginPath(); c.arc(0, 0, w0, Math.PI / 2, -Math.PI / 2); c.quadraticCurveTo(L * 0.4, -m, L, -w1); c.arc(L, 0, w1, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(L * 0.4, m, 0, w0); c.closePath();
    f.shape(c, null, f.cel(0, -w0, 0, w0, col, dark, 0.6));
  });
};
/* shoulder, elbow, hand; the hand never leaves the reach of the arm */
const reach = (S, sx, up, to, bend = 1) => {
  const sh = S.spine(sx, up), [l1, l2] = S.B.arm, d = Math.hypot(to[0] - sh[0], to[1] - sh[1]) || 1, h = between(sh, to, Math.min(1, (l1 + l2 - 0.5) / d));
  return { sh, el: joint(sh[0], sh[1], h[0], h[1], l1, l2, bend), h };
};

/* ===== Getto: the hare from the moon, with the mallet he pounds rice cakes with ===== */
const MOCHI = "#fffaf0", MOCHI_DIM = "#cfc6e2";
defineFoe({
  id: "getto", level: "n3", temper: "quick", name: "月兎", sub: "GETTO · THE MOON RABBIT", call: "HIM", size: 1.08,
  intro: "He has pounded rice cakes on the moon for a thousand years. Tonight he came down for something softer: a kanji you only half remember.",
  colors: { foe: "#ffe08a", deep: "#7a5a14", glow: "#fff8dc", slab: "#26315f", under: "#0f1228", name: "#fff3c4" },
  palette: { robe: "#2b3c7c", trim: "#f4c64e", skin: "#f7f6fb", helm: "#1b2450", crest: "#ffe08a", cloth: "#d8344a" },
  crest: [
    { fill: "#1b2450", d: "M6 100 14 72 34 64H66L86 72 94 100Z" },
    { fill: "#f7f6fb", d: "M34 34Q14 10 20-22 36-14 46 24ZM66 34Q86 10 82-10L74-6 78-18Q64-14 54 24Z" },
    { fill: "#8d8fc0", d: "M36 26Q22 6 25-10 35 0 42 22ZM64 26Q76 8 75-4 65 2 58 22Z" },
    { fill: "#d8344a", d: "M25 9 40 4 43 12 29 17ZM75 9 60 4 57 12 71 17Z" },
    { fill: "#f7f6fb", d: "M50 16Q74 16 78 38L94 48 82 54 88 66 72 66 64 86 50 92 36 86 28 66 12 66 18 54 6 48 22 38Q26 16 50 16Z" },
    { fill: "#a9acd2", d: "M50 16Q74 16 78 38L94 48 82 54 88 66 72 66 64 86 50 92 56 60Z", opacity: ".8" },
    { fill: "#17101f", d: "M22 36 47 48 45 59 29 55ZM78 36 53 48 55 59 71 55Z" },
    { fill: "#ff2f45", d: "M29 45 44 52 41 56 32 53ZM71 45 56 52 59 56 68 53Z" },
    { fill: "#17101f", d: "M43 64H57L50 72ZM48.6 71H51.4V78L62 82 60 85 50 81 40 85 38 82 48.6 78Z" },
    { fill: "#d8344a", d: "M64 22 68 22 61 44 58 42Z" },
  ],
  build: { leg: [30, 30], arm: [27, 28], spine: 45, neck: 13, chains: [[0.06, -11, 7, 8.5, 0.7], [0.1, -9, 6, 8, 1.1]], gap: 138, size: 1.04, hop: 88, drop: [100, -16, Math.PI + 0.24] },
  poses: {
    idle:   pose(-8, -60, 0.14, 0, 36, -82, -1.12, 22, 0, -30, 0, 26, -60),
    coil:   pose(-24, -43, 0.7, -0.3, 2, -64, -2.95, 20, 0, -46, 0, 4, -50),
    dash:   pose(0, -70, -0.16, 0.2, 12, -146, -2.3, 26, -34, -26, -14, 0, -120),
    strike: pose(12, -50, 0.44, -0.24, 78, -90, -0.36, 46, 0, -40, 0, 40, -100),
    follow: pose(14, -45, 0.6, -0.34, 74, -68, -0.06, 46, 0, -42, 0, 40, -80),
    hit:    pose(-16, -58, -0.42, -0.2, 20, -104, -1.75, 28, -8, -34, 0, -46, -112),
    win:    pose(-12, -66, -0.06, -0.16, 36, -80, 1.45, 38, -31, -26, 0, -34, -66),
    fall:   pose(4, -60, 0.02, -0.05, 30, -84, 0, 26, -10, 8, -2, 30, -122),
  },
  draw(c, S) {
    const { r, P, B } = S, fur = P.skin, dim = "#a9acd2", dusk = "#7d80b0", navy = P.robe, night = P.helm, gold = P.trim, lie = lying(r), attack = this.state === "attack", t = this.t;
    const one = this.state === "win" || this.state === "hit" || !this.holds(), breathe = wave(this, 2.6);
    // at the top of the leap he stands before the moon he came from
    if (attack && !calm() && this.mode === "ink" && t > 0.09 && t < 0.23) {
      const k = clamp(Math.min((t - 0.09) / 0.05, (0.23 - t) / 0.05), 0, 1), x = r.hx - 6, y = r.hy - 40;
      for (const [rad, al, col] of [[92, 0.16, "#fff0b0"], [76, 0.92, "#ffe9a6"]]) { c.globalAlpha = this.alpha * al * k; c.beginPath(); c.arc(x, y, rad * (0.8 + k * 0.2), 0, Math.PI * 2); c.fillStyle = col; c.fill(); }
      c.globalAlpha = this.alpha * 0.5 * k; for (const [a, b, q] of [[-40, -34, 11], [34, 38, 14], [-46, 22, 7], [48, -22, 8]]) { c.beginPath(); c.arc(x + a, y + b, q, 0, Math.PI * 2); c.fillStyle = "#e9c25e"; c.fill(); }
      c.globalAlpha = this.alpha;
    }
    const near = reach(S, 6, 38, [r.wx, r.wy]), g = near.h, along = [Math.cos(r.wa), Math.sin(r.wa)];
    const far = reach(S, -8, 38, one ? [r.ox, r.oy] : [g[0] - along[0] * 21, g[1] - along[1] * 21]);
    const behind = this.holds() && along[0] < -0.45;
    trail(this, c, S, 1, 6, 8, hexTint(P.cloth, -0.35), null); trail(this, c, S, 0, 7, 10, P.cloth, tint(P.cloth, -0.4));
    if (behind) this.weapon(c, g[0], g[1], r.wa);
    const fist = (p, a, col) => this.at(c, p[0], p[1], a, () => {
      this.shape(c, [[-6, -6], [2, -9, 7, -5], [10, 0, 7, 6], [0, 9, -6, 6]], col, 3.6);
      for (const y of [-2.6, 1.8]) this.line(c, [[2, y], [7.6, y]], tint(col, -0.55), 1.6);
    });
    const arm = (m, col, dark, cloth) => {
      tube(this, c, m.el, m.h, 7.4, 5.4, col, dark); tube(this, c, m.sh, m.el, 9.6, 7.4, col, dark, 1.2);
      this.at(c, m.el[0], m.el[1], Math.atan2(m.h[1] - m.el[1], m.h[0] - m.el[0]), () => {              // laced guard on the forearm
        this.shape(c, [[4, -8], [21, -6.6], [21, 6.6], [4, 8]], cloth, 3.2); this.line(c, [[6, -7], [6, 7]], gold, 2.2); this.line(c, [[19, -5.6], [19, 5.6]], gold, 2.2);
        this.shape(c, [[2, 5], [-9, 9], [-3, 0], [-7, -5], [3, -5]], col, 2.4);
      });
    };
    arm(far, dim, dusk, night); fist(far.h, Math.atan2(far.h[1] - far.el[1], far.h[0] - far.el[0]), dim);
    // hare's legs: heavy thigh, thin shin, very long foot
    const leg = (fx, fy, side, col, dark) => {
      const air = clamp(-fy / 26, 0, 1) * (1 - lie) * (this.state === "win" ? 0 : 1), hip = [r.hx + side * 6, r.hy], heel = [fx - 17, fy - 19], kn = joint(hip[0], hip[1], heel[0], heel[1], B.leg[0], B.leg[1], -1);
      this.at(c, heel[0], heel[1], air * 0.75, () => {
        this.shape(c, [[-6, -3], [0, -8, 6, -4], [16, 4, 29, 8], [38, 10, 36, 19], [12, 19], [2, 14, -6, 4]], this.cel(0, 2, 0, 19, col, dark, 0.62), 3.8);
        this.line(c, [[27, 11], [28, 18]], INK, 1.6); this.line(c, [[32, 11.6], [33, 18]], INK, 1.6);
      });
      tube(this, c, kn, heel, 9.4, 5.6, col, dark, 1.1); tube(this, c, hip, kn, 16.5, 10.5, col, dark, 1.2);
      this.at(c, ...between(kn, heel, 0.62), Math.atan2(heel[1] - kn[1], heel[0] - kn[0]), () => { this.shape(c, [[-7, -7.4], [7, -6.4], [7, 6.4], [-7, 7.4]], side > 0 ? navy : night, 3); this.line(c, [[0, -6], [0, 6]], gold, 2); });
      this.line(c, [between(hip, kn, 0.5), between(hip, kn, 0.86)], tint(col, -0.4), 2);
      this.shape(c, [[kn[0] + 4, kn[1] - 8], [kn[0] + 13, kn[1] - 3], [kn[0] + 8, kn[1] + 1], [kn[0] + 11, kn[1] + 7], [kn[0] + 2, kn[1] + 6]], col, 2.4);
    };
    leg(r.bx, r.by, -1, dim, dusk);
    this.at(c, r.hx + lie * 10, r.hy, r.torso, () => this.shape(c, [[-10, -6], [-18, -14], [-20, -7], [-30, -10], [-25, -2], [-32, 5], [-23, 6], [-22, 13], [-10, 8]], this.cel(-28, 0, -8, 0, dim, fur, 0.3), 3.4));
    leg(r.fx, r.fy, 1, fur, dim);
    this.at(c, r.hx, r.hy, r.torso, () => {
      // short skirt of the vest
      for (const [x, a] of [[-10, 0.2], [10, -0.2], [0, 0]]) this.at(c, x, -4, a, () => { this.shape(c, [[-8.5, 0], [8.5, 0], [11, 17], [0, 21, -11, 17]], this.cel(-10, 0, 11, 0, night, navy, 0.42)); this.line(c, [[-9.6, 13], [0, 17, 9.8, 13]], gold, 2.2); });
      // chest fur under the open vest
      this.shape(c, [[-13, -3], [-21, -28, -18, -42], [0, -52, 17, -42], [23, -24, 13, -3]], this.cel(-18, 0, 20, 0, dim, fur, 0.42));
      this.flat(c, [[11, -34], [14, -29], [9, -28], [12, -22], [6, -23], [8, -16], [2, -22], [2, -40], [14, -42]], "#dcdcef");
      this.shape(c, [[4, -48], [0, -26, 7, -3], [-13, -3], [-22, -28, -18, -43], [-8, -50, 4, -48]], this.cel(-20, 0, 6, 0, night, navy, 0.4));
      this.shape(c, [[14, -45], [19, -40], [23, -22, 14, -3], [11, -3], [18, -22, 11, -44]], navy, 3.2);
      this.line(c, [[3, -47], [-1, -26, 6, -4]], gold, 3);
      if (this.mode === "ink") { for (const [rad, col] of [[8.4, gold], [6, "#fff0b4"]]) { c.beginPath(); c.arc(-8.6, -29, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } this.flat(c, [[-12, -27], [-9, -31, -5, -30], [-6, -25, -12, -27]], "#e9c25e"); }
      this.shape(c, [[-15, -10], [15, -10], [15, -1], [-15, -1]], this.cel(-15, 0, 15, 0, tint(P.cloth, -0.4), P.cloth, 0.4), 3.4); this.line(c, [[-14, -5.5], [14, -5.5]], gold, 2.2);
      this.shape(c, [[-14, -10], [-6, -11], [-5, 0], [-13, 1]], P.cloth, 2.8);
    });
    // head: long and lean, brows like a drawn bow
    this.at(c, S.head[0] + 3, S.head[1] - 4, r.torso * 0.35 + r.head, () => {
      c.scale(1.14, 1.14);
      const twitch = calm() ? 0 : Math.max(0, Math.sin(this.clock * 1.9)) ** 24 * 0.16, fly = attack ? clamp(t / 0.1, 0, 1) * clamp((this.dur - t) / 0.2, 0, 1) : 0, bend = lerp(-0.42 - fly * 0.4 + breathe * 0.02 - (this.state === "hit" ? 0.35 : 0), 0.04, lie);
      const ear = (a, col, inner, notch) => this.at(c, -5, -11, a, () => {
        c.scale(0.94, 0.94);
        this.shape(c, [[-5, 4], [-11, -14, -9, -30], [-15, -46, -12, -58], [-9, -68, -5, -76], [3, -66, 6, -52], ...(notch ? [[7.4, -46], [0, -43], [6.6, -37]] : []), [7, -24, 5, 4]], col, 3.6);
        this.flat(c, [[-3, -4], [-6, -16, -4, -32], [-8, -48, -5.4, -66], [0, -54, notch ? -1.6 : 1.6, -42], [2, -20, 1, -4]], inner);
      });
      ear(bend - 0.5 - twitch * 0.5, this.cel(-10, 0, 6, 0, dusk, dim, 0.45), "#6a5a92", false);
      ear(bend - 0.26 + twitch, this.cel(-10, 0, 6, 0, dim, fur, 0.42), "#c98fae", true);
      // the cord that ties them back
      this.at(c, -5, -11, bend - 0.38, () => {
        this.shape(c, [[-13, -25], [0, -21, 11, -27], [12, -20], [0, -14, -13, -18]], this.cel(-12, 0, 10, 0, tint(P.cloth, -0.4), P.cloth, 0.4), 3.2);
        this.shape(c, [[-12, -23], [-24, -24], [-27, -15 + breathe], [-21, -17 + breathe], [-20, -10 + breathe], [-12, -18]], P.cloth, 2.6);
      });
      // fur ruff
      this.shape(c, [[-14, 4], [-26, 4], [-19, 11], [-29, 18], [-18, 20], [-21, 31], [-9, 26], [-3, 36], [4, 26], [13, 31], [13, 20], [21, 16], [12, 10]], this.cel(-26, 0, 16, 0, dim, fur, 0.44), 3.6);
      // skull
      this.shape(c, [[-13, -10], [-6, -21, 6, -18], [15, -15, 19, -7], [27, -2, 28, 4], [28, 10, 20, 12], [10, 17, 0, 14], [-4, 18], [-7, 13], [-15, 15], [-12, 8], [-21, 5], [-14, 1]], this.cel(-14, 0, 24, -3, dim, fur, 0.32), 3.8);
      this.flat(c, [[27, 7], [20, 12, 10, 14], [2, 13], [8, 9], [18, 9]], "#c9cae4");
      if (lie > 0.75 || (this.state === "hit" && t < 0.3)) { this.line(c, [[1, -5], [7, -1, 13, -3]], INK, 3); this.line(c, [[18, -3], [21, -1, 23, -3]], INK, 2.6); }
      else {
        this.flat(c, [[-4, -10], [14, -4], [13, 3], [4, 3], [-2, -2]], INK); this.flat(c, [[25, -7], [18, -3.4], [18.4, 2], [23, 1.6]], INK);
        this.flat(c, [[0, -5], [12, -1.4], [10.6, 1.6], [4, 1.4]], "#ff2f45"); this.flat(c, [[24, -4], [19.4, -1.6], [19.8, 1], [22.6, 0.6]], "#ff2f45");
        this.flat(c, [[6, -3.4], [9, -2.6], [8.4, 0.8], [6, 0.6]], "#fff2d8");
      }
      this.shape(c, [[-7, -13], [4, -13], [16, -5.4], [14.6, -2.6], [4, -7.6], [-5, -8.6]], fur, 2.4);                             // brow
      this.line(c, [[2, -17], [8, -11]], P.cloth, 2.2);
      this.flat(c, [[23.6, 0], [29.4, 1.4], [27, 5.6]], "#7a2f48");
      this.line(c, [[27, 5], [24.6, 8.4], [17, 11.6]], INK, 2.4); this.line(c, [[24.6, 8.4], [27.4, 9.4]], INK, 2);
      for (const y of [0, 3.4]) this.line(c, [[14, 7 + y * 0.5], [1, 6 + y * 1.6]], "#8488b4", 1.4);
    });
    if (this.holds() && !behind) this.weapon(c, g[0], g[1], r.wa);
    arm(near, fur, dim, navy); fist(g, this.holds() ? r.wa : 0, fur);
    // sleeve cap of the vest
    this.at(c, near.sh[0], near.sh[1], Math.atan2(near.el[1] - near.sh[1], near.el[0] - near.sh[0]) - Math.PI / 2, () => { this.shape(c, [[-11, -4], [-9, -14, 1, -13], [12, -12, 12, -2], [13, 6], [0, 10, -12, 6]], this.cel(-12, 0, 12, 0, night, navy, 0.4), 3.4); this.line(c, [[-11, 3.4], [0, 7, 12, 3.4]], gold, 2.4); if (this.mode === "ink") { c.beginPath(); c.arc(1, -4.6, 5.6, 0, Math.PI * 2); c.fillStyle = "#ffe08a"; c.fill(); } });
    // what he hits stays stuck to the mallet until it snaps
    if (attack && !calm() && t > 0.215 && t < 0.64 && this.mode === "ink") {
      const hit = [140 + (1 - r.dash) * this.reach + 4 - r.px, -64 - r.lift], m = turn([66, 38], r.wa), face = [g[0] + m[0], g[1] + m[1]], d = Math.hypot(hit[0] - face[0], hit[1] - face[1]), thin = clamp(1 - d / 230, 0, 1);
      const e = clamp((t - 0.215) / 0.14, 0, 1);
      if (e < 1) { c.globalAlpha = this.alpha * (1 - e); for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.2, q = 26 + e * 40; this.line(c, [[hit[0] + Math.cos(a) * q, hit[1] + Math.sin(a) * q * 0.8], [hit[0] + Math.cos(a) * (q + 20 * (1 - e)), hit[1] + Math.sin(a) * (q + 20 * (1 - e)) * 0.8]], i % 2 ? "#ffe08a" : "#ffffff", 5); } c.globalAlpha = this.alpha; }
      if (thin > 0.12) {
        for (const [k, w, sag] of [[-13, 7, 5], [1, 10, 14], [13, 6, 22]]) { const u = turn([k, 0], r.wa), A = [face[0] + u[0], face[1] + u[1]], Z = [hit[0] + k * 0.8, hit[1] + 6], M = [(A[0] + Z[0]) / 2, (A[1] + Z[1]) / 2 + sag + d * 0.12]; for (const [q, col] of [[4.6, INK], [0, MOCHI]]) this.line(c, [A, [...M, ...Z]], col, w * thin + q); }
        this.shape(c, [[hit[0] - 20, hit[1]], [hit[0] - 14, hit[1] - 11, hit[0], hit[1] - 9], [hit[0] + 17, hit[1] - 11, hit[0] + 20, hit[1] + 2], [hit[0] + 16, hit[1] + 9], [hit[0] + 9, hit[1] + 20, hit[0] + 6, hit[1] + 8], [hit[0] - 3, hit[1] + 14, hit[0] - 9, hit[1] + 8], [hit[0] - 18, hit[1] + 12, hit[0] - 20, hit[1]]], MOCHI, 3.2);
      }
    }
  },
  weapon(c, x, y, a) {
    this.at(c, x, y, a, () => {
      const wood = "#dba765", dark = "#94602f", gold = this.palette.trim, g = [Math.sin(a), Math.cos(a)], bob = wave(this, 2.2) * 3;
      this.shape(c, [[-35, -3.4], [60, -3.4], [60, 3.4], [-35, 3.4]], this.cel(0, -3.4, 0, 3.4, "#c98d4c", "#7c4c26", 0.5), 3.6);
      this.shape(c, [[-38, -5], [-30, -5], [-30, 5], [-38, 5]], gold, 3);
      for (const q of [-14, -8, 10, 16]) this.line(c, [[q, -3], [q + 3, 3]], "#f3e3c0", 1.7);
      // a string of rice cake hangs from the striking face
      const p = (u, v) => [62 + g[0] * v + g[1] * u, 38 + g[1] * v - g[0] * u], long = this.state === "win" ? 8 : 30 + bob;
      if (g[1] > -0.2 || Math.abs(g[0]) > 0.5) this.shape(c, [p(-8, -4), [...p(-2, 8), ...p(-1.6, long * 0.7)], [...p(-6, long + 3), ...p(0, long + 7)], [...p(6, long + 3), ...p(1.6, long * 0.7)], [...p(2, 8), ...p(9, -4)]], MOCHI, 3);
      // the head: a drum of old wood
      this.shape(c, [[53, -33], [66, -37, 79, -33], [82, -10], [80, 0], [82, 10], [79, 33], [66, 37, 53, 33], [50, 10], [52, 0], [50, -10]], this.cel(50, 0, 82, 0, wood, dark, 0.62));
      this.line(c, [[57, -28], [58, -16]], tint(wood, 0.4), 2.4); this.line(c, [[57, 10], [58, 18]], tint(wood, 0.4), 2.4); this.line(c, [[70, -20], [69, -6, 71, 8]], "#7c4c26", 1.8); this.line(c, [[63, 6], [64, 22]], "#7c4c26", 1.8);
      this.shape(c, [[51.6, -29], [66, -25, 80.4, -29], [81, -22], [66, -18, 51, -22]], gold, 2.8); this.shape(c, [[51, 21], [66, 25, 81, 21], [80.4, 28], [66, 32, 51.6, 28]], gold, 2.8);
      this.shape(c, [[60, -6], [72, -6], [72, 6], [60, 6]], "#7c4c26", 2.8);
      this.shape(c, [[50, 31], [66, 37, 82, 31], [87, 39, 80, 43], [74, 41], [70, 50, 64, 44], [58, 49, 54, 43], [45, 42, 50, 31]], this.cel(48, 0, 84, 0, MOCHI, MOCHI_DIM, 0.64), 3.2);
    });
  },
});

/* ===== Baku: carved for a temple beam, woken by the smell of a bad dream =====
   The numbers of a pose mean here: hx, hy = haunches, torso = pitch of the back (0 = level), f, b = near front and hind paw, g, o = the far ones,
   w = tip of the trunk, wa = where the tip points, tr = how the trunk leaves the face, puff = how full it is. */
const DREAM = [["#ffc4ea", "#e08cc8"], ["#c9d8ff", "#8fa4ee"], ["#fff0c0", "#e8b86a"]];
/* the smooth body along a few points, with both edges for rings and shading */
const hose = (f, c, pts, w0, w1, fill, ink) => {
  const n = 16, [p0, p1, p2, p3] = pts, M = [], L = [], R = [];
  for (let i = 0; i <= n; i++) { const t = i / n, q = 1 - t; M.push([0, 1].map((k) => q * q * q * p0[k] + 3 * q * q * t * p1[k] + 3 * q * t * t * p2[k] + t * t * t * p3[k])); }
  M.forEach((m, i) => { const a = M[Math.max(0, i - 1)], b = M[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = lerp(w0, w1, Math.pow(i / n, 0.8)), x = -(b[1] - a[1]) / d * w, y = (b[0] - a[0]) / d * w; L.push([m[0] + x, m[1] + y]); R.push([m[0] - x, m[1] - y]); });
  f.shape(c, [...L, ...R.slice().reverse()], fill, ink);
  return { M, L, R };
};
const spiral = (f, c, x, y, rad, a, col, w, way = 1, turns = 1.6) => {
  if (f.mode !== "ink") return;
  c.beginPath(); for (let i = 0; i <= 15; i++) { const u = i / 15, q = a + way * u * turns * Math.PI * 2, k = rad * (1 - u * 0.88); if (i) c.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); else c.moveTo(x + Math.cos(q) * k, y + Math.sin(q) * k); }
  c.strokeStyle = col; c.lineWidth = w; c.stroke();
};
/* a scrap of somebody's dream: a curl of cloud with an eye, or with half a character in it */
const dream = (f, c, x, y, k, a, kind, al) => {
  if (f.mode !== "ink" || k < 0.05 || al < 0.03) return;
  const [col, dk] = DREAM[kind % 3];
  c.globalAlpha = f.alpha * al;
  f.at(c, x, y, a, () => {
    c.scale(k, k);
    f.shape(c, [[-13, 6], [-21, 2, -16, -6], [-14, -15, -4, -12], [4, -19, 11, -10], [20, -9, 18, 0], [28, 2, 38, -4], [32, 9, 17, 9], [8, 14, 0, 9], [-8, 13, -13, 6]], f.cel(0, -14, 0, 12, col, dk, 0.62), 3.4);
    if (kind % 2) { f.line(c, [[-8, -5], [8, -5]], "#3a2a78", 2.4); f.line(c, [[0, -9], [0, 6]], "#3a2a78", 2.4); f.line(c, [[-1, -3], [-4, 3, -9, 5]], "#3a2a78", 2.4); f.line(c, [[1, -3], [4, 3, 10, 4]], "#3a2a78", 2.4); }
    else { f.flat(c, [[-10, -2], [0, -12, 10, -2], [0, 6, -10, -2]], "#fffdf2"); f.line(c, [[-10, -2], [0, -12, 10, -2]], INK, 2.2); c.beginPath(); c.arc(-1, -2.6, 3.6, 0, Math.PI * 2); c.fillStyle = "#3a2a78"; c.fill(); }
  });
  c.globalAlpha = f.alpha;
};
defineFoe({
  id: "baku", level: "n3", temper: "heavy", name: "獏", sub: "BAKU · THE DREAM EATER", call: "IT", size: 1.08,
  intro: "Call its name three times and it eats your nightmares. It has had the one about the exam already. Now it is sniffing at your vocabulary.",
  colors: { foe: "#8a7bff", deep: "#3a2a8c", glow: "#ece4ff", slab: "#35268a", under: "#140f30", name: "#fff3d6" },
  palette: { robe: "#7566ea", trim: "#fff0cc", skin: "#efab4c", helm: "#1f9e98", crest: "#ffd257", cloth: "#d8405c" },
  crest: [
    { fill: "#14605f", d: "M50-16Q66-22 72-8 88-12 90 4 106 6 100 22 112 34 98 44 104 60 88 64L70 84H30L12 64Q-4 60 2 44-12 34 0 22-6 6 10 4 12-12 28-8 34-22 50-16Z" },
    { fill: "none", stroke: "#8fe6cf", "stroke-width": "4", d: "M22 6Q12 0 8 10 10 18 18 14M78 6Q88 0 92 10 90 18 82 14M12 36Q0 32 4 44 12 48 14 42M88 36Q100 32 96 44 88 48 86 42M42-6Q36-14 30-4M58-6Q64-14 70-4" },
    { fill: "#7566ea", d: "M50 4Q84 4 84 38 84 56 66 62L62 82Q60 98 48 98 34 96 38 84L36 62Q16 56 16 38 16 4 50 4Z" },
    { fill: "#3a2a8c", d: "M50 4Q84 4 84 38 84 56 66 62L62 82Q60 98 50 98Z", opacity: ".55" },
    { fill: "none", stroke: "#fff0cc", "stroke-width": "4", d: "M50 30Q38 28 40 17 46 8 57 12 64 20 56 25 49 24 51 19" },
    { fill: "#17101f", d: "M20 34 45 44 42 55 25 50ZM80 34 55 44 58 55 75 50Z" },
    { fill: "#ffd257", d: "M27 41 41 47 38 51 29 48ZM73 41 59 47 62 51 71 48Z" },
    { fill: "none", stroke: "#2a1d6b", "stroke-width": "3", d: "M39 62Q50 67 62 62M39 71Q50 76 61 71M39 80Q50 85 60 80" },
    { fill: "#fff6de", stroke: "#17101f", "stroke-width": "2.5", d: "M35 60Q34 78 20 76 24 68 23 58ZM65 60Q66 78 80 76 76 68 77 58Z" },
  ],
  build: { leg: [23, 31], arm: [24, 33], spine: 62, neck: 20, chains: [], gap: 172, size: 1.02, hop: 12 },
  poses: {
    idle:   more(pose(-46, -65, -0.04, 0.04, 104, -84, -1.5, 22, 0, -60, 0, -32, 0), { gx: 42, gy: 0, tr: 1.05, puff: 0.2 }),
    coil:   more(pose(-58, -58, -0.34, -0.3, 74, -158, -0.7, 26, -20, -70, 0, -40, 0), { gx: 30, gy: 0, tr: 0.1, puff: 1 }),
    dash:   more(pose(-36, -64, -0.2, -0.25, 66, -166, -1.9, 54, -26, -76, 0, -48, -6), { gx: 66, gy: -12, tr: -0.2, puff: 0.9 }),
    strike: more(pose(-22, -61, 0.06, -0.04, 166, -96, 0.1, 48, 0, -62, 0, -30, 0), { gx: 66, gy: 0, tr: 0.1, puff: 0 }),
    follow: more(pose(-20, -59, 0.1, 0.12, 156, -56, 0.9, 48, 0, -62, 0, -30, 0), { gx: 66, gy: 0, tr: 0.2, puff: 0 }),
    hit:    more(pose(-54, -62, -0.26, -0.42, 72, -150, -2.3, 20, -12, -66, 0, -38, 0), { gx: 34, gy: 0, tr: -0.5, puff: 0 }),
    win:    more(pose(-40, -35, -0.68, 0.36, 92, -146, -2.4, 20, 0, -36, 0, -14, 0), { gx: 36, gy: 0, tr: 0.3, puff: 0.6 }),
    fall:   more(pose(-104, -20, 0.02, 0.24, 78, 2, 0.05, 20, 10, -62, 10, -50, 10), { gx: 32, gy: 10, tr: 0.6, puff: 0 }),
  },
  draw(c, S) {
    const { r, P, B } = S, lie = lying(r), body = P.robe, dim = "#4a3cb4", deep = "#33278a", cream = P.trim, mane = P.helm, maneDim = "#12666a", amber = P.skin, attack = this.state === "attack", t = this.t;
    const puff = num(r.puff, 0), gx = num(r.gx, r.fx + 18), gy = num(r.gy, 0), tr = num(r.tr, 0.8), breathe = wave(this, 2.6), floor = (y) => (y > -5 && lie < 0.5 ? 0 : y);
    const spot = (x, y) => { const p = turn([x, y], r.torso); return [r.hx + p[0], r.hy + p[1]]; };
    c.save(); c.rotate(-r.tilt);                                     // it sinks onto its belly, not onto its back
    const leg = (root, x, y, hind, near) => {
      const col = near ? body : dim, dark = near ? dim : deep, sock = near ? amber : "#b0722f", sockDim = near ? "#b0722f" : "#7a4a28", p = [x, floor(y)], an = [p[0] - 4, p[1] - 13], [l1, l2] = hind ? B.leg : B.arm, kn = joint(root[0], root[1], an[0], an[1], l1, l2, hind ? -1 : 1);
      tube(this, c, kn, an, 13, 10.5, sock, sockDim, 1.05);
      this.at(c, kn[0], kn[1], Math.atan2(an[1] - kn[1], an[0] - kn[0]), () => { for (const q of [8, 15, 22]) this.flat(c, [[q, -11], [q + 4, -3, q + 1, 5], [q - 2, -2, q - 3, -11]], "#3a2048"); });
      this.at(c, p[0], p[1], clamp(-p[1] / 30, 0, 1) * (1 - lie) * 0.5, () => {
        for (const q of [6, 12, 18]) this.shape(c, [[q - 2, -5], [q + 6, -4, q + 6, 2], [q - 2, 0]], "#fffdf2", 2.2);
        this.shape(c, [[-14, -12], [-18, 0], [14, 0], [19, -2, 17, -8], [12, -17, 0, -17], [-10, -18, -14, -12]], this.cel(0, -16, 0, 0, sock, sockDim, 0.66), 3.8);
        this.line(c, [[5, -7], [6, -1]], INK, 1.8); this.line(c, [[11, -8], [12, -1.4]], INK, 1.8);
        this.flat(c, [[-6, -16], [-2, -10, -4, -5], [-9, -10, -11, -15]], "#3a2048"); this.flat(c, [[3, -16.6], [6, -13, 5, -9], [0, -12, -1, -16.6]], "#3a2048");
      });
      tube(this, c, root, kn, hind ? 23 : 19, 14, col, dark, 1.1);
      // a flame of fur behind the joint, the way carvers do it
      this.at(c, kn[0], kn[1], (hind ? 0 : 0.2) + r.torso, () => { this.shape(c, [[3, -13], [-10, -17, -20, -12], [-32, -12, -35, -24], [-40, -8, -28, 0], [-32, 2, -36, -1], [-31, 13, -16, 10], [-4, 14, 5, 9], [10, -2, 3, -13]].map((p) => p.map((v) => v * 0.8)), near ? mane : maneDim, 3); if (near) spiral(this, c, -8, -1, 5.4, 0, "#a8f0dc", 2, 1, 1.1); });
    };
    // ox tail with a carved tuft
    const root = spot(-26, -16), sway = wave(this, 1.6) * 5, low = -r.lift * lie, tail = [root, [root[0] - 24, root[1] - 18 * (1 - lie)], [root[0] - 34 + sway, lerp(root[1] - 8, low - 8, lie)], [root[0] - 32 + sway, lerp(Math.min(root[1] + 22, -36), low - 10, lie)]];
    hose(this, c, tail, 6.5, 4, dim, 3.8);
    this.at(c, tail[3][0], tail[3][1], lie * 1.3 - sway * 0.03, () => { this.shape(c, [[-5, -4], [-16, 2, -12, 13], [-14, 25, 0, 32], [-3, 24, 4, 21], [15, 14, 9, 4], [6, -5, -5, -4]], this.cel(-12, 0, 10, 0, maneDim, mane, 0.4), 3.6); spiral(this, c, -1, 9, 7, 2, cream, 2.2); });
    leg(spot(4, 4), r.ox, r.oy, true, false); leg(spot(66, 4), gx, gy, false, false);
    // the round body: +x towards the head
    this.at(c, r.hx, r.hy, r.torso, () => {
      const q = puff * 6;
      this.path(c, [[-27, 14], [-42, -10, -27, -31], [-8, -47 - q, 22, -41 - q], [44, -52 - q, 66, -43], [92, -28, 86, 2], [80, 27 + q, 50, 29 + q], [20, 34 + q, -6, 28], [-20, 27, -27, 14]]);
      this.shape(c, null, this.cel(0, -44, 0, 32, body, dim, 0.6));
      this.flat(c, [[-4, 25], [20, 31 + q, 50, 26 + q], [74, 22 + q, 82, 4], [70, 12, 48, 14], [20, 20, -4, 25]], "#d9c6f0");
      spiral(this, c, 28, -18, 15, 2.6, cream, 4); this.line(c, [[12, -28], [8, -38, 20, -38]], cream, 3);
      this.line(c, [[42, -34], [50, -40, 58, -36]], cream, 3);
      // ridge of curls along the back
      for (const [x, y, k] of [[-22, -32, 7], [-8, -39, 8], [8, -42, 8.6], [24, -43, 9]]) { this.ball(c, x, y - q, k, mane, 3.4); spiral(this, c, x, y - q, k * 0.62, 2.4, "#a8f0dc", 1.8, 1, 1.1); }
    });
    leg(spot(-4, 6), r.bx, r.by, true, true);
    const hipMark = spot(-6, 0); c.globalAlpha = this.alpha * (1 - lie); spiral(this, c, hipMark[0], hipMark[1], 13, 0.4 + r.torso, cream, 3.8, -1); c.globalAlpha = this.alpha;
    // head and trunk
    const neck = spot(78, -26 + lie * 30), look = r.torso * 0.5 + r.head, off = turn([16, -16], look), hd = [neck[0] + off[0], neck[1] + off[1]], on = (x, y) => { const p = turn([x * 1.16, y * 1.16], look); return [hd[0] + p[0], hd[1] + p[1]]; };
    const front = (part) => leg(spot(62, 6), r.fx, r.fy, false, true);
    front();
    const shoulder = spot(62, -2); spiral(this, c, shoulder[0], shoulder[1], 11, 2.8 + r.torso, cream, 3.6);
    const curl = (x, y, k, col = mane) => { this.ball(c, x, y, k, col, 3.4); spiral(this, c, x, y, k * 0.66, x * 0.1 + 2, "#a8f0dc", 2, x < 0 ? 1 : -1, 1.2); };
    this.at(c, hd[0], hd[1], look, () => {
      c.scale(1.16, 1.16);
      for (const [x, y, k] of [[4, 32, 9], [-10, 34, 10], [-24, 30, 10.5], [-35, 18, 10], [-39, 3, 10], [-35, -12, 10], [-24, -23, 10], [-9, -29, 9.6], [4, -27, 8]]) curl(x, y > 0 ? y * (1 - lie * 0.4) : y, k, y > 24 ? maneDim : mane);
      for (const [x, y, k] of [[-6, 22, 9], [-20, 17, 10], [-26, 3, 10], [-22, -11, 9.4]]) curl(x, y > 0 ? y * (1 - lie * 0.4) : y, k);
      // lower jaw, open
      this.shape(c, [[-6, 10], [10, 14, 22, 12], [24, 21, 13, 25], [-2, 27, -10, 14]], dim, 3.4); this.flat(c, [[0, 13], [20, 14], [17, 20, 9, 21], [2, 20, 0, 13]], "#8e1f3c"); this.flat(c, [[5, 18], [12, 15, 18, 18], [12, 22, 5, 18]], "#ff7f98");
    });
    // the trunk drinks dreams at one end and spits them out of the same one
    const p0 = on(12, 2), d0 = [Math.cos(tr + look), Math.sin(tr + look)], tip = [r.wx, r.wy], d1 = [Math.cos(r.wa), Math.sin(r.wa)], gap = Math.hypot(tip[0] - p0[0], tip[1] - p0[1]), k0 = Math.max(26, gap * 0.5), k1 = Math.max(26, gap * 0.45);
    const T = hose(this, c, [p0, [p0[0] + d0[0] * k0, p0[1] + d0[1] * k0], [tip[0] - d1[0] * k1, tip[1] - d1[1] * k1], tip], 14, 7.4, body);
    this.flat(c, [...T.L, ...T.L.map((p, i) => between(p, T.R[i], 0.36)).reverse()], dim);
    for (let i = 5; i < 16; i += 2) this.line(c, [between(T.L[i], T.R[i], 0.12), between(T.L[i], T.R[i], 0.72)], deep, 2);
    this.at(c, tip[0], tip[1], r.wa, () => {
      this.shape(c, [[-5, -8], [4, -11], [10, -8], [6, 0], [9, 8], [3, 9.6], [-5, 8]], body, 3.6); this.flat(c, [[5, -7.6], [8, -7], [4.6, 0], [7, 6.4], [4, 6.6], [1, 0]], "#ff9dc0");
    });
    this.at(c, hd[0], hd[1], look, () => {
      c.scale(1.16, 1.16);
      // skull over the root of the trunk
      this.shape(c, [[-15, 11], [-22, -12, -7, -21], [8, -28, 19, -16], [27, -8, 25, 2], [23, 10, 14, 13], [0, 17, -15, 11]], this.cel(-2, -22, 4, 14, body, dim, 0.66));
      spiral(this, c, 10, -18, 5.6, 2.6, cream, 2.2, 1, 1.15);
      // tusk
      this.shape(c, [[8, 5], [17, 5], [21, 13, 30, 11], [38, 8, 41, -5], [47, 12, 35, 19], [18, 25, 8, 5]], this.cel(0, 4, 0, 19, "#fffaea", "#d8bd8c", 0.6), 3.2);
      this.shape(c, [[5, 4], [11, 0, 18, 3], [21, 8, 19, 12], [14, 15, 9, 13], [5, 10, 5, 4]], P.crest, 2.8);
      // small, folded eye of a rhinoceros
      this.line(c, [[-6, -7], [-4, 4, 6, 4]], deep, 2); this.line(c, [[-9, -5], [-6, 8, 5, 7.4]], deep, 1.8);
      const shut = lie > 0.7 || (this.state === "hit" && t < 0.3) || (!calm() && this.state === "idle" && this.clock % 4.1 < 0.12);
      if (shut) this.line(c, [[-3, -4], [4, 1, 12, -3]], INK, 3.2);
      else { this.flat(c, [[-6, -9], [5, -12, 16, -4], [11, 4.6, 2, 3.4], [-4, 1, -6, -9]], INK); this.flat(c, [[-2.4, -6], [5, -8, 13, -3], [8, 2.4, 2, 1], [-1.6, -0.6, -2.4, -6]], P.crest); this.flat(c, [[5, -7], [8.4, -6], [8, 0.4], [5.4, 0.8]], INK); this.flat(c, [[2, -5.4], [4, -5.4], [3.6, -3]], "#fff"); if (this.state === "win") this.flat(c, [[-5, -9], [5, -13, 16, -4], [5, -4.4, -4, -4]], body); }
      this.shape(c, [[-8, -7], [-9, -17, 1, -14], [10, -13, 17, -4.6], [8, -8.6, 0, -8.6], [-4, -8, -8, -7]], cream, 2.6);
      // ear
      this.at(c, -13, -8, 0.1 + wave(this, 2.1) * 0.05 + lie * 0.3 - (attack ? 0.25 : 0), () => { this.shape(c, [[4, -6], [-8, -22, -24, -22], [-30, -8, -20, 4], [-8, 12, 4, 6]], this.cel(0, -20, 0, 8, body, dim, 0.6), 3.6); this.flat(c, [[-1, -3], [-8, -15, -20, -17], [-24, -8, -17, 0], [-8, 5, -1, 3]], "#e88fb8"); });
    });
    // dreams on their way in
    const eat = this.state === "idle" || this.state === "win" ? 1 : attack && t < 0.2 ? 1.6 : 0;
    if (eat && !lie) for (let i = 0; i < 3; i++) {
      const u = calm() ? 0.2 + i * 0.25 : (this.clock * (attack ? 1.6 : 0.24) + i / 3) % 1, v = 1 - u, a = r.wa + (i - 0.2) * 0.6 + Math.sin(u * 5 + i) * 0.35 * v, d = 8 + v * 58;
      dream(this, c, tip[0] + Math.cos(a) * d, tip[1] + Math.sin(a) * d, 0.25 + Math.min(1, v * 1.5) * 0.62, a, i, clamp(Math.min(u * 5, v * 8), 0, 1));
    }
    // and all of them at once on their way out
    if (attack && t > 0.2 && t < 0.46 && !calm()) {
      const e = (t - 0.2) / 0.26, a = clamp((1 - e) * 2.2, 0, 1);
      if (this.mode === "ink") { c.globalAlpha = this.alpha * a * 0.9; for (const [k, col] of [[0, "#8a7bff"], [1, "#ffc4ea"], [2, "#fffdf2"]]) this.at(c, 170 + e * 16, -94, 0, () => spiral(this, c, 0, 0, (30 - k * 7) + e * 30, k * 2.1 + e * 5, col, 8 - k * 1.6, 1, 1.1)); c.globalAlpha = this.alpha; }
      [[-0.9, 1], [-0.3, 0], [0.35, 2], [0.95, 1], [2.4, 0]].forEach(([q, kind]) => dream(this, c, 170 + Math.cos(q) * (18 + e * 52), -94 + Math.sin(q) * (18 + e * 52), 0.6 + e * 0.35, q + Math.PI, kind, a));
    }
    // beaten, it lets the last one go
    if (lie > 0.9 && this.state === "defeat") { const u = calm() ? 0.4 : (this.t * 0.35) % 1; dream(this, c, tip[0] + 6 + Math.sin(u * 6) * 6, tip[1] - 12 - u * 46, 0.35 + u * 0.4, -1.57, 0, clamp(Math.min(u * 6, (1 - u) * 3), 0, 1)); }
    c.restore();
  },
});
}
