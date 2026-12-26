/* ============================================================
   Kanji Duel — more N1 enemies: Raijin, Enma, Shinigami
   draw and weapon are called with the Fighter as `this`; its brushes are in fighter.js.
   ============================================================ */
"use strict";

{
/* world "down" as seen from the (possibly falling) body, so that sleeves hang */
const down = (r) => [Math.sin(r.tilt), Math.cos(r.tilt)];
/* wide sleeve over a finished arm; k = how far it hangs at the wrist, torn = ragged hem. Returns the open end. */
const sleeve = (f, c, S, arm, w, k, fill, torn) => {
  const { sh, el, h } = arm, g = down(S.r), L = Math.hypot(h[0] - el[0], h[1] - el[1]) || 1, u = [(h[0] - el[0]) / L, (h[1] - el[1]) / L];
  let o = [g[0] - Math.abs(u[1]) * 0.55 * g[1], g[1] + Math.abs(u[1]) * 0.55 * g[0]]; const ol = Math.hypot(o[0], o[1]); o = [o[0] / ol, o[1] / ol];
  const e = [h[0] - u[0] * 7, h[1] - u[1] * 7], a = [e[0] - o[0] * w * 0.55, e[1] - o[1] * w * 0.55], b = [e[0] + o[0] * k - u[0] * 5, e[1] + o[1] * k - u[1] * 5];
  const v = [sh[0] - b[0], sh[1] - b[1]], hem = [];
  if (torn) for (let i = 1; i < 6; i++) { const m = i / 6, cut = i % 2 ? 7 : -5; hem.push([b[0] + v[0] * m * 0.72 + o[0] * cut, b[1] + v[1] * m * 0.72 + o[1] * cut]); }
  else hem.push([el[0] + o[0] * k * 0.95, el[1] + o[1] * k * 0.95, sh[0] + o[0] * w * 1.25, sh[1] + o[1] * w * 1.25]);
  f.shape(c, [[sh[0] - o[0] * w - u[0] * 4, sh[1] - o[1] * w - u[1] * 4], [el[0] - o[0] * w * 1.1, el[1] - o[1] * w * 1.1, a[0], a[1]], b, ...hem, [sh[0] - w, sh[1] + 2]], fill);
  return { a, b, o, u };
};
/* trail of a swung weapon: a crescent from its place at the dash to where it is now */
const trail = (f, c, S, len, col, edge, wide) => {
  if (f.state !== "attack" || f.t < 0.2 || f.t > 0.42 || calm()) return;
  const r = S.r, sh = S.spine(6, S.B.spine - 7), tip = [r.wx + Math.cos(r.wa) * len, r.wy + Math.sin(r.wa) * len];
  const R = Math.hypot(tip[0] - sh[0], tip[1] - sh[1]), a1 = Math.atan2(tip[1] - sh[1], tip[0] - sh[0]), a0 = Math.max(-2.5, a1 - 2.6) + (a1 - Math.max(-2.5, a1 - 2.6)) * clamp((f.t - 0.25) / 0.17, 0, 1);
  const out = [], inn = [], n = 22;
  for (let i = 0; i <= n; i++) { const e = i / n, a = a0 + (a1 - a0) * e, w = wide * Math.sin(e * 2.2) ; out.push([sh[0] + Math.cos(a) * R, sh[1] + Math.sin(a) * R]); inn.push([sh[0] + Math.cos(a) * (R - w), sh[1] + Math.sin(a) * (R - w)]); }
  const mid = out.map((p, i) => [p[0] + (inn[i][0] - p[0]) * 0.45, p[1] + (inn[i][1] - p[1]) * 0.45]);
  f.flat(c, [...out, ...inn.slice().reverse()], col);
  f.flat(c, [...out, ...mid.slice().reverse()], edge);
  for (const k of [1.22, 1.5]) f.line(c, out.slice(6).map((p, i) => [p[0] + (inn[i + 6][0] - p[0]) * k, p[1] + (inn[i + 6][1] - p[1]) * k]), col, 2.4);   // dry bristles, cut air
};
const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
const cuff = (f, c, arm, col, w) => f.limb(c, [arm.h[0] + (arm.el[0] - arm.h[0]) * 0.32, arm.h[1] + (arm.el[1] - arm.h[1]) * 0.32], [arm.h[0] + (arm.el[0] - arm.h[0]) * 0.48, arm.h[1] + (arm.el[1] - arm.h[1]) * 0.48], w, w + 0.5, col, 1);
/* a small forked spark; k changes its shape */
const spark = (f, c, x, y, a, len, k) => f.at(c, x, y, a, () => {
  const z = [[0, 0]]; for (let i = 1; i < 5; i++) z.push([len * i / 4, (i % 2 ? 1 : -1) * (2.5 + ((k * 7 + i * 5) % 4))]);
  f.line(c, z, "#3fb8f2", 5); f.line(c, z, "#f4fdff", 2);
});

/* ===== Raijin: ring of thunder drums, celestial scarf, a bolt in the fist ===== */
defineFoe({
  id: "raijin", level: "n1", temper: "quick", name: "雷神", sub: "RAIJIN · THE THUNDER GOD", call: "HIM", size: 1.14,
  intro: "The thunder god drums the sun awake and grins at your little brush. Children hide their navels from him; you had better hide your doubts.",
  colors: { foe: "#3fc4f0", deep: "#14608f", glow: "#d8f6ff", slab: "#123f66", under: "#0a1424", name: "#ffe27a" },
  palette: { robe: "#2f8fc4", trim: "#f2b632", skin: "#7fbfdc", helm: "#0e2438", crest: "#ffd84a", cloth: "#17a088" },
  crest: [
    { fill: "#f4f1ff", d: "M20 60 4 50 14 42 0 26 16 26 10 4 28 14 32-12 46 6 56-16 64 6 80-10 78 14 94 6 86 26 100 28 88 42 98 52 80 60Z" },
    { fill: "#ffd84a", d: "M30 30Q22 12 28-4 38 8 42 24ZM70 30Q78 12 72-4 62 8 58 24Z" },
    { fill: "#7fcdec", d: "M24 40Q30 22 50 22 70 22 76 40L73 66Q64 88 50 90 36 88 27 66Z" },
    { fill: "#2f7fae", d: "M50 22Q70 22 76 40L73 66Q64 88 50 90Z", opacity: ".6" },
    { fill: "#0c1a2c", d: "M24 32 48 48 47 55 25 43ZM76 32 52 48 53 55 75 43Z" },
    { fill: "#ffe95c", d: "M30 47 46 55 41 60 32 56ZM70 47 54 55 59 60 68 56Z" },
    { fill: "#0c1a2c", d: "M28 64Q50 70 72 64 68 84 50 85 32 84 28 64Z" },
    { fill: "#fffaf0", d: "M32 67Q50 72 68 67L66 74Q50 78 34 74ZM38 82 42 75 46 83ZM62 82 58 75 54 83Z" },
  ],
  build: { leg: [29, 31], arm: [30, 31], spine: 50, neck: 9, chains: [[1.02, -10, 11, 10, 0.95], [0.9, -14, 9, 10, 0.7]], gap: 142, size: 1, hop: 34, drop: [52, -58, 1.45] },
  poses: {
    idle:   pose(-8, -49, 0.16, -0.02, 57, -94, -1.12, 36, 0, -40, 0, -50, -118),
    coil:   pose(-20, -40, -0.16, 0.1, -10, -148, -2.75, 30, 0, -46, 0, -58, -104),
    dash:   pose(12, -58, 0.42, -0.2, 4, -156, -2.5, 46, -30, -40, -20, -42, -134),
    strike: pose(12, -42, 0.5, -0.28, 86, -72, 0.24, 56, 0, -56, 0, -34, -112),
    follow: pose(13, -38, 0.64, -0.36, 80, -48, 0.36, 56, 0, -56, 0, -36, -98),
    hit:    pose(-16, -47, -0.42, -0.3, 16, -122, -2.1, 32, -8, -40, 0, -48, -112),
    win:    pose(-4, -54, -0.04, -0.12, 34, -150, -1.2, 28, 0, -32, 0, -46, -134),
    fall:   pose(0, -54, 0, -0.15, 20, -74, 0, 16, -4, -4, 0, 26, -120),
  },
  draw(c, S) {
    const { r, P, B, spine } = S, dim = hexTint(P.skin, -0.34), gold = P.trim, scarf = P.cloth, red = "#c8322e", still = calm();
    const beat = still ? 3 : Math.floor(this.clock * 7);
    this.ribbon(c, S, 1, 9, 15, tint(scarf, -0.36), null);
    // ring of drums; it breaks away when he falls
    const e = this.state === "defeat" ? clamp((this.t - 0.1) / 0.6, 0, 1) : 0, fall = e * e, m = spine(-10, 43);
    c.save();
    let cx = m[0], cy = m[1], rx = 47, ry = 57, turn = r.torso * 0.5;
    if (this.state === "defeat") {     // out of the falling body's frame
      const off = this.offset(r), cs = Math.cos(r.tilt), sn = Math.sin(r.tilt);
      c.rotate(-r.tilt); c.translate(-off, -r.lift);
      cx = off + m[0] * cs - m[1] * sn; cy = r.lift + m[0] * sn + m[1] * cs;
      cx += (-62 - cx) * fall; cy += (-16 - cy) * fall; rx += 44 * fall; ry += (10 - ry) * fall; turn = (turn + r.tilt) * (1 - fall);
    }
    c.translate(cx, cy); c.rotate(turn);
    const a0 = -Math.PI / 2 - 1.95, a1 = -Math.PI / 2 + 1.95;
    c.beginPath(); c.ellipse(0, 0, rx + 2.4, ry + 2.4, 0, a0, a1); c.ellipse(0, 0, rx - 2.4, Math.max(1, ry - 2.4), 0, a1, a0, true); c.closePath();
    this.shape(c, null, gold, 3.4);
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.63;
      this.at(c, Math.cos(a) * rx, Math.sin(a) * ry, -turn * 0.4 + a + Math.PI / 2, () => {
        this.ball(c, 0, 0, 13, this.cel(-12, 0, 12, 0, tint(red, -0.38), red, 0.5), 4);
        if (this.mode !== "ink") return;
        for (let k = 0; k < 8; k++) { c.beginPath(); c.arc(Math.cos(k * 0.785) * 11.2, Math.sin(k * 0.785) * 11.2, 1.1, 0, 7); c.fillStyle = "#ffd84a"; c.fill(); }
        c.beginPath(); c.arc(0, 0, 9.4, 0, 7); c.fillStyle = "#f7e6bd"; c.fill();
        for (let k = 0; k < 3; k++) this.at(c, 0, 0, k * 2.094, () => {      // three commas chasing each other
          c.beginPath(); c.arc(0, -4, 2.7, 0, 7); c.fillStyle = INK; c.fill();
          this.line(c, [[1.6, -4.6], [6.4, -4.4, 7, 0.4]], INK, 2);
        });
      });
    }
    c.restore();
    this.ribbon(c, S, 0, 11, 19, scarf, tint(scarf, -0.36));

    // far arm with a drumstick
    const far = this.arm(c, S, -13, [r.ox, r.oy], 11.5, 8, dim, dim, r.ox < 0 ? -1 : 1);
    if (this.holds()) this.at(c, far.h[0], far.h[1], Math.atan2(far.h[1] - far.el[1], far.h[0] - far.el[0]) + (r.ox < 0 ? 0.75 : -0.5), () => {
      this.shape(c, [[-11, -2.4], [27, -2], [27, 2], [-11, 2.4]], "#8a4a26", 3.4); this.ball(c, 30, 0, 6.4, this.cel(0, -6, 0, 6, "#fff3d6", "#d8a24a", 0.55), 3.4);
    });
    this.ball(c, far.h[0], far.h[1], 7.6, dim);
    cuff(this, c, far, hexTint(gold, -0.3), 8.2);
    const leg = (fx, fy, skin, col, side) => {
      const hip = [r.hx + side * 7, r.hy], kn = joint(hip[0], hip[1], fx, fy - 8, B.leg[0], B.leg[1], -1), s = [kn[0] + (fx - kn[0]) * 0.3, kn[1] + (fy - 8 - kn[1]) * 0.3];
      this.limb(c, kn, [fx, fy - 8], 9.5, 6.4, skin, 1.3);
      this.shape(c, [[fx - 8, fy - 9], [fx - 9.5, fy], [fx + 15, fy], [fx + 15, fy - 7, fx + 5, fy - 11]], skin);
      for (const x of [6, 10.5, 15]) this.flat(c, [[fx + x - 2, fy - 4], [fx + x + 2.6, fy + 0.4], [fx + x - 2.6, fy + 0.4]], "#fff3d6");
      this.shape(c, [[fx - 8, fy - 17], [fx + 8, fy - 17], [fx + 8, fy - 11.5], [fx - 8, fy - 11.5]], P.crest, 3);
      // baggy trousers, gathered below the knee
      this.limb(c, hip, s, 15, 12.5, col, 1.42);
      this.line(c, [[hip[0] + 4, hip[1] + 6], [kn[0] + 7, kn[1] - 3, s[0] + 5, s[1]]], tint(col, -0.5), 1.8);
      this.line(c, [[hip[0] - 5, hip[1] + 8], [kn[0] - 4, kn[1], s[0] - 4, s[1]]], tint(col, -0.5), 1.8);
      this.at(c, s[0], s[1], Math.atan2(fy - 8 - kn[1], fx - kn[0]) - Math.PI / 2, () => this.shape(c, [[-13, -2], [13, -2], [12, 5], [-12, 5]], side > 0 ? red : tint(red, -0.35), 3.2));
    };
    leg(r.bx, r.by, dim, hexTint(gold, -0.36), -1); leg(r.fx, r.fy, P.skin, gold, 1);
    this.at(c, r.hx, r.hy, r.torso, () => {
      // loincloth
      this.shape(c, [[-17, -6], [18, -6], [22, 9], [10, 14], [6, 30], [-3, 24], [-6, 12], [-21, 10]], this.cel(-18, 0, 20, 0, tint(gold, -0.36), "#ffcf52", 0.42));
      this.line(c, [[-19, 7], [-6, 9]], red, 2.4); this.line(c, [[9, 11], [20, 7]], red, 2.4); this.line(c, [[-2, 21], [6, 26]], red, 2.4);
      // trunk
      this.shape(c, [[-14, -4], [-27, -28, -25, -47], [-10, -60, 13, -54], [32, -45, 24, -23], [18, -10, 16, -4], [0, 1, -14, -4]], this.cel(-24, -18, 28, -30, dim, P.skin, 0.42));
      this.flat(c, [[25, -45], [28, -36, 21, -21], [16, -9, 14, -5], [10, -5], [19, -26, 17, -50]], tint(P.skin, 0.38));
      const cut = tint(P.skin, -0.58);
      this.line(c, [[-6, -32], [6, -23, 23, -31]], cut, 2.6); this.line(c, [[9, -46], [10, -8]], cut, 2);
      this.line(c, [[1, -20], [9, -17, 18, -20]], cut, 2); this.line(c, [[2, -12], [9, -9.5, 16, -12]], cut, 2);
      // strap that carries the ring
      this.shape(c, [[-23, -50], [-16, -54], [18, -12], [16, -4], [11, -5]], this.cel(-20, 0, 20, 0, tint(red, -0.4), red, 0.45), 3.4);
      this.line(c, [[-17, -48], [13, -10]], P.crest, 1.8);
      this.shape(c, [[-16, -9], [17, -9], [18, -1], [-17, -1]], red, 3.4);
      this.ball(c, 9, -5, 6, this.cel(0, -5, 0, 5, "#ffe27a", "#d8932a", 0.55), 3);
    });
    // scarf across the shoulders
    this.at(c, S.neck[0], S.neck[1], r.torso, () => this.shape(c, [[-20, -4], [0, 5, 20, -5], [23, 1, 18, 6], [0, 15, -22, 6]], this.cel(-18, 0, 20, 0, tint(scarf, -0.36), scarf, 0.4), 3.6));
    if (this.holds()) this.weapon(c, r.wx, r.wy, r.wa);
    const near = this.arm(c, S, 13, [r.wx, r.wy], 13.5, 8.8, P.skin, P.skin);
    this.ball(c, near.h[0], near.h[1], 8.2, P.skin);
    cuff(this, c, near, P.crest, 9);
    this.line(c, [[near.h[0] - 3, near.h[1] + 3], [near.h[0] + 4, near.h[1] + 3]], tint(P.skin, -0.58), 1.8);
    this.at(c, S.head[0] + 9, S.head[1] - 1, r.torso * 0.3 + r.head, () => {
      const hair = "#f1eefc", shade = "#9d97cf";
      // hair blown upwards by his own storm
      this.shape(c, [[12, -8], [22, -22], [13, -24], [16, -42], [5, -31], [-1, -52], [-9, -34], [-22, -47], [-21, -29], [-38, -32], [-28, -17], [-41, -11], [-27, -4], [-32, 9], [-16, 7], [-8, 12]], this.cel(-34, -10, 16, -26, shade, hair, 0.46));
      for (const l of [[[-14, -8], [-20, -16, -30, -25]], [[-8, -14], [-14, -26, -17, -38]], [[0, -15], [-2, -30, -1, -42]], [[8, -14], [10, -24, 13, -33]], [[-14, -1], [-22, -4, -31, -9]]]) this.line(c, l, "#5d5798", 1.8);
      const horn = (x, k) => this.shape(c, [[x - 4.5, -12], [x - 5 * k, -24, x + 5 * k, -37], [x + 8 * k, -23, x + 5, -13]], this.cel(0, -37, 0, -12, "#f7b52c", "#a3541a", 0.55), 3.4);
      horn(-6, -1);
      this.shape(c, [[-12, -8], [1, -19, 15, -10], [19, -4], [17, 7], [11, 18, 1, 17], [-10, 13, -12, -8]], this.cel(-12, 0, 18, -4, dim, P.skin, 0.38));
      this.shape(c, [[-11, -5], [-24, -13], [-13, 6]], dim, 3.2);                       // ear
      this.shape(c, [[-13, 6], [-9, 6], [-9, 11], [-13, 11]], P.crest, 2.6);
      horn(10, 1);
      this.flat(c, [[-6, -12], [6, -4], [5, 0.6], [-5, -5]], "#0c1a2c"); this.flat(c, [[20, -12], [9.6, -4], [10.4, 0.6], [19, -6]], "#0c1a2c");
      if (this.state === "defeat" && this.t > 0.4) { this.line(c, [[-3, 0], [1, 3, 5, 1.4]], INK, 2.2); this.line(c, [[11, 1.4], [15, 3, 18, 0]], INK, 2.2); } else {
        this.flat(c, [[-4, -4], [5.6, 0.8], [-1, 3]], "#ffe95c"); this.flat(c, [[18.6, -4.4], [10.4, 0.8], [16.6, 2.4]], "#ffe95c");
        this.flat(c, [[0.4, -1.8], [3.6, -0.2], [1, 1.6]], INK); this.flat(c, [[15.8, -2.2], [12.6, -0.2], [15, 1.4]], INK);
      }
      this.line(c, [[7, 1], [10.6, 4.4], [6.4, 5]], tint(P.skin, -0.58), 1.8);
      // grin
      this.flat(c, [[-7, 4], [6, 10, 17.6, 4.6], [16.6, 14, 6, 15.4], [-4, 14, -7, 4]], "#0c1a2c");
      this.flat(c, [[-4.6, 6.4], [6, 11.2, 16.4, 6.6], [15.4, 9.4], [6, 13.4, -3, 9.4]], "#fffaf0");
      for (const x of [0, 4, 8, 12]) this.line(c, [[x, 8], [x, 12]], "#0c1a2c", 1.1);
      this.flat(c, [[-3, 7.6], [0.6, 8.6], [-0.8, 14]], "#fffaf0"); this.flat(c, [[11.6, 9], [15, 7.6], [13.8, 13.6]], "#fffaf0");
    });
    // static
    if (this.holds()) {
      const s = [[-50, -150, -2.2], [-66, -96, 2.9], [30, -158, -0.9], [-68, -66, 2.7], [-40, -44, 2.4]];
      for (let i = 0; i < 2; i++) { const p = s[(beat * 2 + i * 3) % 5]; spark(this, c, p[0], p[1], p[2], 17, beat + i); }
      if (this.state === "attack" && this.t > 0.21 && this.t < 0.42) for (let i = 0; i < 5; i++) spark(this, c, r.wx + Math.cos(r.wa) * 78, r.wy + Math.sin(r.wa) * 78, -2.4 + i * 1.15 + (beat % 2) * 0.4, 30 + (i * 13) % 17, beat + i);
    }
  },
  weapon(c, x, y, a) {
    this.at(c, x, y, a, () => {
      if (this.mode === "ink") for (const [w, al] of [[24, 0.14], [15, 0.22]]) { c.globalAlpha = this.alpha * al; this.line(c, [[14, -4], [92, 0]], "#ffe95c", w); c.globalAlpha = this.alpha; }
      this.shape(c, [[8, -3], [40, -17], [37, -6], [72, -16], [67, -5], [106, 1], [58, 11], [64, 2], [28, 13], [33, 3], [8, 5]], this.cel(0, -12, 0, 11, "#fffbe0", "#ffd02e", 0.52), 3.8);
      // vajra grip
      this.shape(c, [[-13, -3.4], [10, -3.4], [10, 3.4], [-13, 3.4]], "#7a3a1e", 3.4);
      this.shape(c, [[8, -8], [14, -5], [14, 5], [8, 8], [11, 0]], "#f2b632", 3); this.shape(c, [[-12, -7], [-25, 0], [-12, 7], [-15, 0]], "#f2b632", 3);
    });
  },
});

/* ===== Enma: judge of the dead, his verdict written with a giant brush ===== */
defineFoe({
  id: "enma", level: "n1", temper: "heavy", name: "閻魔", sub: "ENMA · THE JUDGE OF THE DEAD", call: "HIM", size: 1.2,
  intro: "The king of the underworld has left his court to try your case in person. Every kanji you ever guessed is in his files, and his brush is already wet.",
  colors: { foe: "#35b87c", deep: "#11573c", glow: "#c9f7d8", slab: "#0e4a36", under: "#0a1512", name: "#ffd98a" },
  palette: { robe: "#1f7a57", trim: "#e6ad3c", skin: "#a8332c", helm: "#15121f", crest: "#f0c04a", cloth: "#6b2a86" },
  crest: [
    { fill: "#15121f", d: "M22 48 8 58 18 64 6 76 20 80 16 94 32 90 38 104 50 94 62 104 68 90 84 94 80 80 94 76 82 64 92 58 78 48Z" },
    { fill: "#c23a30", d: "M24 30H76L77 56Q72 74 50 76 28 74 23 56Z" },
    { fill: "#7c1b22", d: "M50 30H76L77 56Q72 74 50 76Z", opacity: ".6" },
    { fill: "#15121f", d: "M20 32 46 43 48 50 40 47 22 43ZM80 32 54 43 52 50 60 47 78 43Z" },
    { fill: "#fff0b8", d: "M28 47 46 52 42 58 31 56ZM72 47 54 52 58 58 69 56Z" },
    { fill: "#15121f", d: "M39 49H44V57H39ZM56 49H61V57H56ZM50 62Q34 60 24 74 36 72 42 76L46 86H54L58 76Q64 72 76 74 66 60 50 62Z" },
    { fill: "#fff6dc", d: "M40 74 43 66 47 74ZM60 74 57 66 53 74Z" },
    { fill: "#e6ad3c", d: "M2 14H20V26H2ZM80 14H98V26H80ZM18 22H82V33H18Z" },
    { fill: "#15121f", stroke: "#e6ad3c", "stroke-width": "4", d: "M22 23 14-14H86L78 23Z" },
    { fill: "none", stroke: "#ffd75e", "stroke-width": "5", d: "M36-7H64M39 5H61M34 17H66M50-7V17" },
  ],
  build: { leg: [32, 32], arm: [35, 35], spine: 58, neck: 9, chains: [[0.12, -24, 8, 12, 0.45], [0.9, -26, 9, 11, 0.6]], gap: 156, size: 1, hop: 10, drop: [30, -9, 0.03] },
  poses: {
    idle:   pose(-6, -58, 0.05, 0.02, 60, -86, -1.42, 28, 0, -34, 0, -50, -80),
    coil:   pose(-20, -54, -0.18, 0.12, 32, -158, -2.72, 26, 0, -46, 0, -56, -92),
    dash:   pose(8, -60, 0.2, -0.05, 60, -164, -2.62, 40, -8, -46, -6, -38, -104),
    strike: pose(12, -50, 0.46, -0.26, 96, -78, 0.22, 52, 0, -52, 0, -36, -100),
    follow: pose(13, -46, 0.56, -0.3, 92, -56, 0.32, 52, 0, -52, 0, -40, -92),
    hit:    pose(-16, -58, -0.32, -0.25, 30, -120, -1.9, 28, -5, -40, 0, -50, -104),
    win:    pose(-4, -64, -0.05, -0.08, 46, -128, -1.25, 26, 0, -32, 0, -50, -86),
    fall:   pose(0, -60, 0, -0.1, 26, -78, 0, 16, -4, -10, 0, 30, -112),
  },
  draw(c, S) {
    const { r, P, spine } = S, robe = P.robe, dark = hexTint(robe, -0.42), gold = P.trim, plum = P.cloth;
    trail(this, c, S, 104, "#140d1c", "#2c2340", 24);
    this.ribbon(c, S, 1, 13, 20, tint(plum, -0.1), tint(plum, -0.5));
    this.ribbon(c, S, 0, 32, 46, dark, tint(robe, -0.66));
    // far arm with the judge's tablet
    const far = this.arm(c, S, -20, [r.ox, r.oy], 14, 8, dark, hexTint(P.skin, -0.3), r.ox < 0 ? -1 : 1);
    if (this.holds()) this.at(c, far.h[0], far.h[1], r.ox < 0 ? -2.2 : -1.25, () => {
      this.shape(c, [[-13, -5], [38, -8], [42, 0, 38, 8], [-13, 5]], this.cel(0, -8, 0, 8, "#fff1cc", "#cfa766", 0.55), 3.6);
      for (const y of [-3, 2]) this.line(c, [[12, y], [33, y * 1.2]], "#8a5a2c", 1.6);
    });
    this.ball(c, far.h[0], far.h[1], 8.4, hexTint(P.skin, -0.3));
    const wide = (arm, w, k, col, lining) => {
      const o = sleeve(this, c, S, arm, w, k, col), q = [o.b[0] - o.u[0] * 8, o.b[1] - o.u[1] * 8], p = [o.a[0] - o.u[0] * 8, o.a[1] - o.u[1] * 8];
      this.shape(c, [o.a, o.b, q, p], gold, 3.2);
      this.line(c, [[p[0] - o.u[0] * 4, p[1] - o.u[1] * 4], [q[0] - o.u[0] * 4, q[1] - o.u[1] * 4]], lining, 3);
    };
    wide(far, 15, 40, dark, tint(plum, -0.2));
    // shoes and the skirt of the robe
    for (const [fx, fy] of [[r.bx, r.by], [r.fx, r.fy]]) this.shape(c, [[fx - 12, fy - 9], [fx - 12, fy], [fx + 17, fy], [fx + 25, fy - 6, fx + 20, fy - 13], [fx + 14, fy - 7, fx + 6, fy - 11]], "#241c30");
    this.at(c, r.hx, r.hy, 0, () => {
      const f = r.fx - r.hx + 13, b = r.bx - r.hx - 18, y = -r.hy - 5, T = Math.sin(r.torso) * 6;
      const skirt = (k) => [[-26 + T, -6], [b - 2, y * 0.45, b, y - k], [(b + f) / 2, y + 6 - k, f, y - k], [f + 6, y * 0.4, 27 + T, -8]];
      this.shape(c, skirt(0), this.cel(-42, 0, 42, 0, dark, robe, 0.46));
      this.line(c, [[b + 2, y - 7], [(b + f) / 2, y - 1, f - 1, y - 7]], gold, 5); this.line(c, [[b + 2, y - 14], [(b + f) / 2, y - 8, f, y - 14]], tint(plum, 0.12), 3);
      this.line(c, [[-14 + T, 4], [b * 0.6, y * 0.5, b * 0.62, y - 14]], tint(robe, -0.66), 2.2); this.line(c, [[-2 + T, 6], [-6, y * 0.5, b * 0.18, y - 12]], tint(robe, -0.66), 2.2);
      for (const [x, m] of [[b * 0.72, 0.6], [b * 0.3, 0.34], [b * 0.1, 0.74]]) { dot(this, c, x, y * m, 6, gold); dot(this, c, x, y * m, 4, dark); dot(this, c, x, y * m, 1.8, gold); }
      // embroidered front panel
      const g = f * 0.55;
      this.shape(c, [[2 + T, -2], [g - 12, y * 0.5, g - 13, y - 3], [g, y + 4, g + 14, y - 3], [g + 14, y * 0.5, 23 + T, -2]], this.cel(-4, 0, 44, 0, tint(plum, -0.36), plum, 0.42), 3.6);
      this.line(c, [[7 + T, 2], [g - 7, y * 0.5, g - 8, y - 5]], gold, 2.2); this.line(c, [[18 + T, 2], [g + 9, y * 0.5, g + 9, y - 5]], gold, 2.2);
      for (const m of [0.36, 0.64]) this.at(c, 12 + T + (g - 11 - T) * m + 1, y * m, 0, () => this.flat(c, [[0, -7], [6, 0], [0, 7], [-6, 0]], gold));
    });
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-25, 0], [-41, -28, -34, -54], [-12, -70, 16, -64], [42, -54, 36, -26], [32, -8, 26, 0]], this.cel(-36, 0, 38, 0, dark, robe, 0.44));
      this.flat(c, [[30, -56], [39, -42, 32, -20], [28, -6, 24, -4], [20, -4], [32, -30, 22, -62]], tint(robe, 0.2));
      // crossed collar
      this.shape(c, [[-14, -66], [22, -64], [24, -56], [14, -26], [6, -20], [-6, -34]], tint(plum, -0.1), 3.4);
      this.shape(c, [[-22, -62], [-12, -67], [14, -24], [10, -10], [4, -12]], this.cel(-18, 0, 14, 0, tint(gold, -0.35), gold, 0.45), 3.4);
      this.shape(c, [[-27, -11], [28, -11], [29, 3], [-27, 3]], "#241c30", 3.8);
      for (const x of [-20, -7, 24]) this.shape(c, [[x - 4, -8], [x + 4, -8], [x + 4, 0], [x - 4, 0]], gold, 2.4);
      this.shape(c, [[3, -14], [18, -14], [22, -4], [18, 6], [3, 6], [-1, -4]], this.cel(0, -14, 0, 6, "#ffe08a", gold, 0.5), 3.4);
      this.flat(c, [[7, -10], [14, -10], [17, -4], [14, 2], [7, 2], [4, -4]], "#c4303a");
    });
    if (this.holds()) this.weapon(c, r.wx, r.wy, r.wa);
    const near = this.arm(c, S, 19, [r.wx, r.wy], 16, 9.4, robe, P.skin);
    this.ball(c, near.h[0], near.h[1], 9.4, P.skin);
    this.at(c, near.h[0], near.h[1], r.wa, () => { for (const x of [-4, 0.5, 5]) this.line(c, [[x, -1], [x + 0.6, 7]], tint(P.skin, -0.6), 1.8); });
    wide(near, 17, 46, robe, plum);
    this.at(c, S.head[0] + 11, S.head[1] + 1, r.torso * 0.3 + r.head, () => {
      const red = P.skin, dim = hexTint(red, -0.38), beard = "#1d1830", hi = "#4a4270";
      // hair and wings of the crown behind
      this.shape(c, [[-10, -16], [-26, -14], [-22, -6], [-33, -2], [-24, 5], [-34, 14], [-20, 16], [-6, 10]], beard);
      this.shape(c, [[-14, -27], [-46, -35], [-49, -27], [-42, -21], [-14, -19]], this.cel(0, -34, 0, -19, "#3a3354", "#1a1528", 0.5), 3.6);
      this.line(c, [[-18, -24], [-43, -29]], gold, 2.2);
      this.shape(c, [[-17, -18], [21, -18], [23, 0], [18, 20, 2, 20], [-16, 18, -17, -18]], this.cel(-16, 0, 22, -4, dim, red, 0.38));
      this.shape(c, [[-14, -8], [-23, -10, -21, 1], [-19, 8, -13, 5]], dim, 3.2);
      // beard, bristling to all sides
      this.shape(c, [[-17, 0], [-10, 7], [2, 6], [8, 8], [16, 6], [23, -2], [31, 8], [26, 12], [36, 22], [27, 25], [33, 38], [22, 36], [21, 50], [11, 42], [4, 57], [-3, 43], [-13, 50], [-13, 36], [-26, 38], [-20, 25], [-32, 22], [-22, 13], [-28, 5]], this.cel(-28, 20, 32, 10, "#120d1e", beard, 0.45));
      for (const l of [[[-12, 14], [-18, 24, -19, 32]], [[-3, 20], [-6, 32, -8, 42]], [[5, 21], [6, 36, 4, 48]], [[13, 19], [17, 32, 17, 42]], [[21, 12], [27, 20, 28, 30]]]) this.line(c, l, hi, 2.2);
      // roaring mouth
      this.flat(c, [[-5, 10], [7, 5, 19, 9.6], [18, 19, 7, 20], [-4, 19, -5, 10]], "#5a0d14");
      this.flat(c, [[-3, 18], [-0.6, 9.4], [2.4, 18.6]], "#fff6dc"); this.flat(c, [[12.6, 18.6], [15.4, 9], [17.8, 16.6]], "#fff6dc");
      this.flat(c, [[2.6, 8.4], [12.6, 8], [11.4, 11], [3.8, 11.4]], "#fff6dc");
      // moustache
      this.flat(c, [[7.6, 2.6], [-2, 2, -11, 17], [-3, 9.6, 7.8, 8.4]], beard); this.flat(c, [[8.6, 2.6], [17, 1.6, 27, 15], [18, 8.6, 8.4, 8.4]], beard);
      // eyes, brows, nose
      if (this.state === "defeat" && this.t > 0.4) { this.line(c, [[-5, -3], [0, 1, 5, -1]], INK, 2.4); this.line(c, [[12, -1], [16, 1, 21, -3]], INK, 2.4); } else {
        this.flat(c, [[-6, -8.6], [6, -3], [1, 1.4], [-5, -0.6]], "#fff0b8"); this.flat(c, [[21.6, -8.6], [11, -3], [14.6, 1.2], [20.4, -1]], "#fff0b8");
        dot(this, c, 0.8, -3.2, 2.3, INK); dot(this, c, 15.6, -3.4, 2.2, INK);
      }
      this.flat(c, [[-13, -17], [-4, -14, 7, -5.4], [6.6, -1.4], [-3, -7, -9, -7.4]], beard); this.flat(c, [[27, -17], [19, -14, 10, -5.4], [10.4, -1.4], [18, -7, 23, -7.6]], beard);
      this.line(c, [[7, -1], [12, 2.6, 7.4, 4]], tint(red, -0.6), 2);
      // crown
      this.shape(c, [[-16, -25], [-22, -56], [0, -61, 27, -57], [23, -25], [2, -22, -16, -25]], this.cel(-20, 0, 26, 0, "#17121f", "#352c4c", 0.42));
      this.line(c, [[-19.6, -53], [0, -57.6, 24.6, -54]], gold, 4);
      this.line(c, [[-3, -51], [-1, -28]], gold, 1.8);
      if (this.mode === "ink") for (const l of [[[5, -48], [19, -49]], [[6, -40], [18, -40.6]], [[4, -31], [20, -31.4]], [[12, -48.4], [12, -31]]]) this.line(c, l, "#ffd75e", 3.4);
      this.shape(c, [[-19, -27], [2, -22, 25, -27], [25, -17], [2, -12, -19, -17]], this.cel(-18, 0, 24, 0, tint(gold, -0.36), "#f6c558", 0.42), 3.6);
      this.ball(c, 12, -19.6, 4, "#35c48a", 2.8);
      this.shape(c, [[24, -26], [40, -33], [44, -26], [38, -20], [24, -19]], this.cel(0, -33, 0, -19, "#4a4168", "#241c36", 0.5), 3.4);
    });
  },
  weapon(c, x, y, a) {
    this.at(c, x, y, a, () => {
      this.shape(c, [[-62, -4], [58, -5.4], [58, 5.4], [-62, 4]], this.cel(0, -5, 0, 5, "#b8342e", "#5e1520", 0.5), 3.8);
      for (const x of [-56, -24, 24, 44]) this.shape(c, [[x - 3, -6.4], [x + 3, -6.4], [x + 3, 6.4], [x - 3, 6.4]], "#e6ad3c", 2.8);
      this.ball(c, -66, 0, 5.6, "#e6ad3c", 3.2);
      // hair of the brush, soaked with ink
      this.shape(c, [[64, -9], [78, -21, 92, -15], [106, -9, 122, 3], [104, 15, 90, 16], [76, 19, 64, 9]], this.cel(0, -16, 0, 16, "#fff3d6", "#cda878", 0.55));
      this.flat(c, [[84, -15.4], [97, -14, 119, 2.4], [104, 12, 90, 14.4], [94, 8], [82, 4], [92, -2], [80, -9]], "#17101f");
      this.line(c, [[94, -9], [106, -5, 113, 0]], "#5a4c86", 2.4);
      this.shape(c, [[54, -8], [66, -11.5], [66, 11.5], [54, 8]], this.cel(0, -11, 0, 11, "#ffe08a", "#c98a1e", 0.5), 3.4);
    });
  },
});

/* ===== Shinigami: hovering shroud, bone mask, scythe ===== */
defineFoe({
  id: "shinigami", level: "n1", temper: "steady", name: "死神", sub: "SHINIGAMI · THE SOUL REAPER", call: "IT", size: 1.17,
  intro: "It climbed the mountain without drawing a breath. It is never late and never angry, and it whetted its scythe on every reading you forgot.",
  colors: { foe: "#a77bff", deep: "#46248f", glow: "#eadcff", slab: "#24143f", under: "#0b0812", name: "#f1ecff" },
  palette: { robe: "#4b4470", trim: "#e8dfca", skin: "#efe8d6", helm: "#1d1830", crest: "#b98cff", cloth: "#7d4fe0" },
  crest: [
    { fill: "#5d5490", stroke: "#cdb0ff", "stroke-width": "4", d: "M50-14Q86-2 90 44L100 92 80 82 72 98 50 86 28 98 20 82 0 92 10 44Q14-2 50-14Z" },
    { fill: "#2c2549", d: "M50-14Q86-2 90 44L100 92 80 82 72 98 50 86Z" },
    { fill: "#0c0814", d: "M50 8Q78 14 78 50 76 78 50 90 24 78 22 50 22 14 50 8Z" },
    { fill: "#f6f0e0", d: "M50 16Q72 18 72 44 72 66 60 80L50 88 40 80Q28 66 28 44 28 18 50 16Z" },
    { fill: "#b9adc4", d: "M50 16Q72 18 72 44 72 66 60 80L50 88Z" },
    { fill: "#0c0814", d: "M31 40 47 49 45 60Q34 60 31 40ZM69 40 53 49 55 60Q66 60 69 40ZM50 60 54 68H46Z" },
    { fill: "#c79bff", d: "M35 47 45 52 43 57Q37 56 35 47ZM65 47 55 52 57 57Q63 56 65 47Z" },
    { fill: "none", stroke: "#0c0814", "stroke-width": "2.6", d: "M38 74H62M44 70V78M50 70V79M56 70V78M58 17 54 28 61 36" },
  ],
  build: { leg: [36, 36], arm: [33, 35], spine: 52, neck: 13, chains: [[0.95, -10, 9, 12, 0.5], [0.45, -12, 9, 12, 0.32]], gap: 116, size: 1, hop: 16, drop: [70, -76, 1.72] },
  poses: {
    idle:   pose(-6, -74, 0.12, 0.08, 46, -84, -1.62, 14, -10, -34, -6, -30, -90),
    coil:   pose(-18, -66, -0.14, 0.18, -16, -118, -2.95, 14, -12, -46, -8, -30, -90),
    dash:   pose(16, -72, 0.55, -0.25, -4, -128, -2.85, 6, -22, -64, -26, -30, -90),
    strike: pose(12, -64, 0.42, -0.15, 56, -100, 0.04, 18, -10, -58, -14, -30, -90),
    follow: pose(8, -60, 0.28, 0, 40, -74, 0.42, 16, -10, -56, -12, -30, -90),
    hit:    pose(-18, -70, -0.42, -0.3, 22, -110, -2.0, 18, -14, -24, -8, -50, -120),
    win:    pose(-4, -80, -0.02, 0.12, 38, -112, -1.5, 10, -12, -30, -8, -46, -112),
    fall:   pose(0, -62, 0.05, -0.1, 24, -92, 0, 8, 0, -8, 0, 28, -118),
  },
  draw(c, S) {
    const { r, P, spine } = S, robe = P.robe, dark = hexTint(robe, -0.46), bone = P.trim, glow = P.crest, still = calm(), now = still ? 0 : this.clock;
    const held = this.holds(), dir = [Math.cos(r.wa), Math.sin(r.wa)], both = held && this.state !== "hit" && this.state !== "win";
    trail(this, c, S, 84, "#6a3fc8", "#cdb0ff", 26);
    // souls that follow it
    if (this.mode === "ink") {
      const gone = this.state === "defeat" ? clamp(1 - this.t / 0.8, 0, 1) : 1;
      [[-62, -128, 1], [-50, -52, 0.8], [46, -34, 0.7]].forEach(([x, y, k], i) => { if (gone > 0) this.at(c, x + Math.sin(now * 0.9 + i * 2) * 5, y + Math.sin(now * 1.4 + i * 2.1) * 6, 0, () => {
        const q = k * gone, w = Math.sin(now * 5 + i) * 2.5;
        c.scale(q, q);
        c.globalAlpha = this.alpha * 0.22; c.beginPath(); c.arc(0, 0, 17, 0, 7); c.fillStyle = glow; c.fill(); c.globalAlpha = this.alpha;
        this.shape(c, [[-8, 2], [-9, -8, -5 - w, -22], [2, -14, 4 - w, -17], [9, -8, 8, 2], [7, 10, 0, 10], [-7, 10, -8, 2]], "#8f5cf0", 3);
        this.flat(c, [[-4, 3], [-3, -5, -1 - w * 0.5, -10], [5, -3, 4, 3], [2, 7, -4, 3]], "#f3eaff");
      }); });
    }
    const thin = this.state === "defeat" ? 0.55 : 1;
    this.ribbon(c, S, 1, 26 * thin, 40 * thin, dark, tint(robe, -0.7), true);
    this.ribbon(c, S, 0, 24 * thin, 34 * thin, hexTint(robe, -0.2), tint(robe, -0.6), true);
    // bony hand: long fingers closed round the shaft, or spread
    const hand = (h, a, grip, col) => {
      this.ball(c, h[0], h[1], 5.2, col, 3.4);
      this.at(c, h[0], h[1], a, () => {
        if (grip) for (const x of [-6, -1.8, 2.4, 6.6]) this.limb(c, [x, -4.4], [x + 0.8, 5.4], 2.3, 1.7, col, 1);
        else for (const k of [-0.55, -0.18, 0.18, 0.55]) this.limb(c, [3, k * 7], [17, k * 19], 2.2, 1.2, col, 1);
      });
    };
    const w1 = [r.wx, r.wy], w2 = both ? [r.wx - dir[0] * 34, r.wy - dir[1] * 34] : [r.ox, r.oy];
    const far = this.arm(c, S, -9, w2, 8, 4, dark, hexTint(P.skin, -0.34), !both && r.ox < 0 ? -1 : 1);
    const farHand = () => hand(far.h, both ? r.wa : Math.atan2(far.h[1] - far.el[1], far.h[0] - far.el[0]), both, hexTint(P.skin, -0.28));
    if (!both) farHand();
    sleeve(this, c, S, far, 9, 30, dark, true);
    // shroud: bone-white layer inside, ragged dark layer outside; no feet
    this.at(c, r.hx, r.hy, 0, () => {
      const f = r.fx - r.hx, b = r.bx - r.hx, y = -r.hy - 8, w = (i) => Math.sin(now * 3.1 + i * 1.3) * 2.6, T = Math.sin(r.torso) * 8;
      this.shape(c, [[-12, -8], [b * 0.7, y * 0.5, b - 18 + w(0), y - 6], [b - 6, y - 15], [b - 2 + w(1), y + 2], [b + 9, y - 12], [(f + b) / 2 + w(2), y + 6], [f - 9, y - 12], [f + 4 + w(3), y + 1], [f + 8, y * 0.5, 15, -8]], this.cel(-24, 0, 24, 0, tint(bone, -0.42), bone, 0.5));
      for (const k of [0.2, 0.5, 0.8]) this.line(c, [[-2 + T * 0.3, 6], [b + (f - b) * k * 0.9, y * 0.5, b + (f - b) * k, y - 16]], tint(bone, -0.55), 1.8);
      this.shape(c, [[-15, -10], [b * 0.7 - 8, y * 0.4, b - 27 + w(1), y - 16], [b - 13, y - 22], [b - 12 + w(2), y - 5], [b, y - 22], [b * 0.35 + 5 + w(3), y - 14], [0, y * 0.4, 1, -8]], this.cel(-40, 0, 10, 0, dark, hexTint(robe, -0.12), 0.45));
      this.shape(c, [[17, -10], [f + 17, y * 0.35, f + 19 + w(4), y - 14], [f + 10, y - 22], [f + 6 + w(5), y - 9], [f + 6, y * 0.35, 7, -8]], this.cel(0, 0, 30, 0, robe, tint(robe, 0.16), 0.5));
    });
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-13, -2], [-19, -28, -20, -43], [-4, -56, 14, -48], [23, -34, 15, -2]], this.cel(-18, 0, 20, 0, dark, robe, 0.44));
      // open front: bone cloth, ribs
      this.shape(c, [[-1, -48], [13, -48], [16, -26, 12, -3], [2, -3], [-1, -24, -1, -48]], this.cel(-2, 0, 14, 0, tint(bone, -0.36), bone, 0.4), 3);
      for (const y of [-37, -29, -21]) this.line(c, [[1, y], [7, y + 4, 13.6, y - 1]], tint(bone, -0.62), 2);
      this.shape(c, [[-15, -9], [16, -9], [17, -1], [-15, -1]], "#6a3fc8", 3.4);
      this.shape(c, [[5, -10], [13, -10], [15, -4], [9, 2], [3, -4]], this.cel(0, -10, 0, 2, "#f0e6ff", glow, 0.5), 2.8);
    });
    if (held) this.weapon(c, r.wx, r.wy, r.wa);
    if (both) farHand();
    const near = this.arm(c, S, 8, w1, 9.5, 4.6, robe, P.skin, r.wx < spine(8, S.B.spine - 7)[0] ? -1 : 1);
    hand(near.h, held ? r.wa : Math.atan2(near.h[1] - near.el[1], near.h[0] - near.el[0]), held, P.skin);
    sleeve(this, c, S, near, 10, 36, robe, true);
    this.shape(c, [[near.sh[0] - 13, near.sh[1] - 2], [near.sh[0] - 4, near.sh[1] - 16, near.sh[0] + 9, near.sh[1] - 8], [near.sh[0] + 16, near.sh[1] + 4], [near.sh[0] + 8, near.sh[1] + 4], [near.sh[0] + 5, near.sh[1] + 13], [near.sh[0] - 2, near.sh[1] + 5], [near.sh[0] - 9, near.sh[1] + 11]], tint(robe, 0.14), 3.4);
    this.at(c, S.head[0], S.head[1], r.torso * 0.35 + r.head, () => {
      const lit = this.state !== "defeat" || this.t < 0.3;
      // hood
      this.shape(c, [[10, -20], [-4, -38, -30, -34], [-22, -26, -22, -10], [-24, 6, -27, 17], [-8, 26, 12, 20], [21, 10, 20, -4], [19, -14, 10, -20]], this.cel(-22, 0, 20, -6, dark, robe, 0.5));
      this.line(c, [[-8, -26], [-18, -10, -17, 12]], tint(robe, -0.66), 2); this.line(c, [[-2, -25], [-11, -8, -9, 14]], tint(robe, -0.66), 1.8);
      this.shape(c, [[9, -18], [-6, -14, -6, 2], [-5, 14, 6, 19], [17, 14, 19, 0], [18, -14, 9, -18]], "#0c0814", 3);
      this.line(c, [[9, -18.5], [-7, -15, -7, 2], [-6, 14, 5, 20]], tint(bone, -0.1), 2.6);
      // mask
      this.shape(c, [[7, -13], [-3, -10, -2, 1], [0, 11, 7, 18], [15, 12, 17, 0], [17, -11, 7, -13]], this.cel(-3, 0, 17, 0, "#b7aac6", "#fdf8ea", 0.38), 2.8);
      this.flat(c, [[-1, -4], [7, 0], [6, 5], [0.6, 5, -1, -4]], "#0c0814"); this.flat(c, [[17, -4], [10.4, 0], [11, 5], [16, 5, 17, -4]], "#0c0814");
      if (lit) {
        if (this.mode === "ink") { c.globalAlpha = this.alpha * 0.35; dot(this, c, 3.6, 1.8, 5.6, glow); dot(this, c, 13.4, 1.8, 5, glow); c.globalAlpha = this.alpha; }
        this.flat(c, [[0.8, -1], [6, 1.4], [5, 4], [1.6, 3.6]], "#b06bff"); this.flat(c, [[16, -1], [11.4, 1.4], [12, 4], [15.2, 3.6]], "#b06bff");
        this.flat(c, [[2, 0.6], [5, 1.8], [4, 3]], "#fff"); this.flat(c, [[14.8, 0.6], [12.4, 1.8], [13.2, 3]], "#fff");
      }
      this.flat(c, [[8.6, 4], [10.4, 8], [7.4, 8]], "#0c0814");
      this.line(c, [[3, 11], [8, 12, 13.4, 10.6]], "#0c0814", 1.6); for (const x of [5, 7.8, 10.6]) this.line(c, [[x, 9.8], [x, 13.4]], "#0c0814", 1.2);
      this.line(c, [[11, -12], [9.4, -7.6], [12, -4.6]], "#6b5a80", 1.4);
    });
  },
  weapon(c, x, y, a) {
    this.at(c, x, y, a, () => {
      this.shape(c, [[-66, -3], [0, -5, 82, -3.4], [82, 3.4], [0, 1, -66, 3]], this.cel(0, -4, 0, 4, "#8d7a9c", "#4a3a5e", 0.5), 3.6);
      for (const x of [-50, -20, 20, 52]) this.line(c, [[x, -3.6], [x + 5, 2.6]], "#e8dfca", 2);
      this.shape(c, [[-64, -5], [-78, 0], [-64, 5]], "#cfc6de", 3);
      if (this.mode === "ink") { c.globalAlpha = this.alpha * 0.2; this.line(c, [[78, 0], [100, 40, 60, 84]], "#b98cff", 24); c.globalAlpha = this.alpha; }
      this.shape(c, [[70, -8], [90, -10], [116, 40, 58, 92], [84, 44, 68, 8]], this.cel(74, 30, 100, 26, "#f7f3ff", "#a397c4", 0.42), 3.8);
      this.line(c, [[86, -4], [108, 38, 66, 81]], "#6a4fa8", 2);
      for (const [px, py, k] of [[86, 14, 0.25], [90, 28, 0.6], [87, 42, 0.95]]) this.at(c, px, py, k, () => { this.line(c, [[-4, 0], [4, 0]], "#7d3fe0", 2.2); this.line(c, [[0, -4], [0, 4]], "#7d3fe0", 2.2); });
      this.shape(c, [[66, -8], [76, -9], [76, 9], [66, 8]], "#e8dfca", 3.2);
      this.ball(c, 71, 0, 4, "#b06bff", 2.6);
    });
  },
});
}
