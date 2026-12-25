/* ============================================================
   Kanji Duel — more N3 enemies: Okuri-ōkami, Kodama, Shōjō, Hyakume
   They share the moonlit bamboo grove with foes/n3.js. Some poses carry extra numbers of their own.
   ============================================================ */
"use strict";
{
const more = (p, extra) => Object.assign(p, extra);
const lerp = (a, b, e) => a + (b - a) * e;
const between = (p, q, e) => [lerp(p[0], q[0], e), lerp(p[1], q[1], e)];
const num = (v, d) => (v === undefined || v !== v ? d : v);          // an extra number is missing while blending from another enemy
const lying = (r) => clamp(-r.tilt / 1.45, 0, 1);                    // 0 = upright, 1 = on its back
const down = (r) => [Math.sin(r.tilt), Math.cos(r.tilt)];            // where cloth hangs, seen from the turned body
const drift = (f) => clamp(-(((f.cloth[0] || [])[3] || {}).vx || 0) * 0.02, -16, 16);
/* ribbon that comes to rest on the ground instead of sinking into it */
const trail = (f, c, S, i, ...brush) => {
  const pts = f.cloth[i], low = Math.min(20, brush[1] / 2 - 2);
  f.cloth[i] = pts.map((p) => (p.y > -low ? { x: p.x, y: -low + (p.y + low) * 0.12 } : p));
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

/* ===== Okuri-ōkami: a lean wolf on four legs, torn straw rope and talisman round its neck =====
   The numbers of a pose mean here: f = near front paw, w = far front paw, b = near hind paw, o = far hind paw,
   torso = the back (1.57 = level), head = tilt of the skull; nk = lean of the neck, jaw = open 0-1, tl = angle of the tail. */
defineFoe({
  id: "okami", level: "n3", temper: "quick", name: "送狼", sub: "OKURI-ŌKAMI · THE ESCORT WOLF", call: "IT", size: 1.12,
  intro: "Walk home at night and this wolf trots quietly behind you, all the way to your door. It is perfectly polite until you stumble. Do not stumble.",
  colors: { foe: "#9fb0d6", deep: "#33446f", glow: "#e6edff", slab: "#2a3a60", under: "#8e2a24", name: "#fff6e4" },
  palette: { robe: "#647ba6", trim: "#e2c98e", skin: "#d3dcea", helm: "#2b3553", crest: "#ffd23c", cloth: "#d8402c" },
  crest: [
    { fill: "#2b3553", d: "M26 46 14-8 40 18 50 12 60 18 86-8 74 46 92 58 80 62 88 76 72 74 66 92H34L28 74 12 76 20 62 8 58Z" },
    { fill: "#647ba6", d: "M28 44 19 4 42 26 50 20 58 26 81 4 72 44 78 58 66 66 60 84 50 92 40 84 34 66 22 58Z" },
    { fill: "#33446f", d: "M50 20 58 26 81 4 72 44 78 58 66 66 60 84 50 92Z", opacity: ".6" },
    { fill: "#17101f", d: "M23 12 36 28 29 36ZM77 12 64 28 71 36Z" },
    { fill: "#e6edff", d: "M22 58 36 60 44 54 50 30 56 54 64 60 78 58 66 68 60 86 50 94 40 86 34 68Z" },
    { fill: "#17101f", d: "M26 40 47 52 44 60 31 55ZM74 40 53 52 56 60 69 55Z" },
    { fill: "#ffd23c", d: "M31 46 44 53 41 57 33 53ZM69 46 56 53 59 57 67 53Z" },
    { fill: "#17101f", d: "M41 64H59L54 72H46Z" },
    { fill: "#6d1524", d: "M36 74 50 76 64 74 58 90 50 94 42 90Z" },
    { fill: "#fffdf2", d: "M37 74 44 76 41 86ZM63 74 56 76 59 86ZM45 92 47 84 50 90 53 84 55 92Z" },
  ],
  build: { leg: [30, 29], arm: [33, 34], spine: 70, neck: 20, chains: [], gap: 104, size: 1, hop: 44 },
  poses: {
    idle:   more(pose(-54, -72, 1.32, 0.14, 40, -20, 0, 14, 0, -64, 0, -34, 0), { nk: 0.66, jaw: 0.3, tl: 2.45 }),
    coil:   more(pose(-62, -68, 1.76, 0.02, 36, 0, 0, 16, 0, -76, 0, -48, 0), { nk: 1.15, jaw: 0.15, tl: 2.9 }),
    dash:   more(pose(-42, -62, 1.18, 0.0, 104, -92, 0, 98, -62, -102, -18, -88, -8), { nk: 0.85, jaw: 1, tl: 3.3 }),
    strike: more(pose(-30, -62, 0.76, 0.3, 96, -86, 0, 90, -62, -56, 0, -18, 0), { nk: 1.1, jaw: 1, tl: 3.0 }),
    follow: more(pose(-26, -58, 0.88, 0.42, 94, -68, 0, 86, -42, -56, 0, -16, 0), { nk: 1.35, jaw: 0.12, tl: 2.7 }),
    hit:    more(pose(-58, -62, 1.0, -0.55, 40, -58, 0, 22, -26, -70, 0, -40, 0), { nk: 0.1, jaw: 0.9, tl: 2.4 }),
    win:    more(pose(-46, -46, 0.72, -0.92, 26, 0, 0, 12, 0, -40, 0, -24, 0), { nk: 0.42, jaw: 0.65, tl: 2.75 }),
    fall:   more(pose(-98, -10, 1.56, 0.2, 44, 4, 0, 34, 8, -28, 8, -14, 5), { nk: 1.72, jaw: 0.45, tl: 2.85 }),
  },
  draw(c, S) {
    const P = this.palette, B = S.B, r = S.r, lie = lying(r), still = calm(), fur = P.robe, dim = hexTint(fur, -0.4), far = hexTint(fur, -0.42), pale = P.skin, night = P.helm;
    const nk = num(r.nk, 0.8), jaw = num(r.jaw, 0.3), tl = num(r.tl, 2.6), wave = still ? 0 : Math.sin(this.clock * 2.6), floor = (y) => (y > -5 ? (lie > 0.5 ? y : 0) : y);
    const { spine } = S;
    c.save(); c.rotate(-r.tilt);                                     // it falls on its side, not on its back
    const paw = (p, a, col) => this.at(c, p[0], p[1], a, () => {
      for (const x of [4, 9, 14]) this.shape(c, [[x - 2, -4.4], [x + 5, -3, x + 5.4, 1.6], [x - 2, 0.4]], "#fffdf2", 2.2);
      this.shape(c, [[-7, -9], [-9, 0], [10, 0], [14, -1, 13, -5], [9, -11, 2, -12]], col, 3.4);
      this.line(c, [[4, -5], [5, -0.6]], INK, 1.5); this.line(c, [[9, -5], [9.6, -0.8]], INK, 1.5);
    });
    /* on the ground the paw stands flat, in the air it follows the leg */
    const ankle = (p, root, lean, len) => {
      const air = clamp(-p[1] / 24, 0, 1) * (1 - lie), d = Math.hypot(root[0] - p[0], root[1] - p[1]) || 1, x = lerp(lean, (root[0] - p[0]) / d, air), y = lerp(-1, (root[1] - p[1]) / d, air), n = Math.hypot(x, y) || 1;
      return { j: [p[0] + x / n * len, p[1] + y / n * len], a: air * (Math.atan2(-y, -x) - Math.PI * 0.42) };
    };
    const hind = (x, y, k, col, dark) => {
      const hip = spine(k ? 6 : 2, k ? 4 : 8), p = [x, floor(y)], an = ankle(p, hip, lerp(-0.55, -2.4, lie), 22), kn = joint(hip[0], hip[1], an.j[0], an.j[1], B.leg[0], B.leg[1], -1);
      tube(this, c, an.j, [p[0], p[1] - 6], 5.4, 5.6, col, dark); paw(p, an.a, col);
      tube(this, c, kn, an.j, 9, 5.2, col, dark, 1.1); tube(this, c, hip, kn, 16, 9, col, dark, 1.14);
      this.line(c, [between(hip, kn, 0.45), between(hip, kn, 0.95)], tint(col, -0.55), 2);
      this.shape(c, [[an.j[0] - 3, an.j[1] - 6], [an.j[0] - 12, an.j[1] - 1], [an.j[0] - 2, an.j[1] + 5]], col, 2.6);
    };
    const front = (x, y, k, col, dark) => {
      const sh = spine(k ? 8 : 4, k ? 58 : 64), p = [x, floor(y)], an = ankle(p, sh, lerp(-0.1, -2, lie), 15), d = Math.hypot(an.j[0] - sh[0], an.j[1] - sh[1]) || 1;
      const wr = between(sh, an.j, Math.min(1, 66.5 / d)), el = joint(sh[0], sh[1], wr[0], wr[1], B.arm[0], B.arm[1], 1), end = [p[0] + wr[0] - an.j[0], p[1] + wr[1] - an.j[1]];
      tube(this, c, wr, [end[0], end[1] - 5], 5, 5.4, col, dark); paw(end, an.a, col);
      tube(this, c, el, wr, 7.6, 5, col, dark); tube(this, c, sh, el, 15, 8, col, dark, 1.1);
      this.shape(c, [[el[0] + 3, el[1] - 5], [el[0] - 13, el[1] - 2], [el[0] - 7, el[1] + 2], [el[0] - 11, el[1] + 8], [el[0] + 2, el[1] + 6]], col, 2.6);
    };
    // tail
    const root = spine(-6, -4);
    this.at(c, root[0], root[1], tl + wave * 0.09, () => {
      const u = wave * 5;
      this.shape(c, [[-6, 8], [16, 17, 34, 14 + u * 0.4], [44, 15 + u], [48, 9 + u], [62, 8 + u], [78, -5 + u], [66, -6 + u], [62, -13 + u], [48, -11 + u * 0.7], [40, -17 + u * 0.5], [20, -14, -4, -8]], this.cel(0, -14, 0, 15, dim, fur, 0.5));
      this.flat(c, [[55, 7 + u], [51, 0 + u], [58, -1 + u], [55, -9 + u], [62, -11 + u], [66, -5 + u], [75, -4 + u], [62, 6.6 + u]], pale);
    });
    hind(r.ox, r.oy, 0, far, tint(far, -0.4)); front(r.wx, r.wy, 0, far, tint(far, -0.4));
    // the lean body: x = towards the belly, -y = towards the head
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-13, 10], [-22, -8, -15, -28], [-17, -52, -25, -68], [-16, -90, 4, -92], [30, -88, 27, -64], [23, -42, 8, -28], [12, -8, 15, 4], [4, 20, -13, 10]], this.cel(-22, 0, 26, 0, fur, dim, 0.5));
      this.flat(c, [[25, -72], [27, -46, 8.5, -29], [6, -33], [17, -48, 18, -72]], pale);
      for (const y of [-33, -40, -47, -54]) this.line(c, [[-6, y + 3], [3, y - 1, 12 - (y + 33) * 0.2, y + 2]], tint(fur, -0.62), 2);          // ribs
      // bristles along the back
      this.shape(c, [[-14, -4], [-25, -8], [-16, -14], [-28, -22], [-17, -28], [-31, -38], [-19, -43], [-36, -56], [-23, -61], [-37, -76], [-14, -86], [-8, -58], [-10, -24]], night, 3.2);
    });
    hind(r.bx, r.by, 1, fur, dim);
    const base = spine(-4, 70);
    this.at(c, base[0], base[1], nk, () => {
      // neck and mane
      this.shape(c, [[-24, 14], [-38, 8], [-27, 0], [-38, -10], [-25, -13], [-32, -26], [-15, -34], [12, -34], [20, -18], [31, -8], [24, 0], [35, 14], [22, 14], [22, 28], [10, 20], [0, 30], [-8, 18]], this.cel(-30, 0, 32, 0, night, fur, 0.36));
      this.flat(c, [[14, -30], [19, -17], [28, -8], [21, 0], [31, 12], [20, 12], [20, 24], [10, 16], [8, -4]], pale);
    });
    front(r.fx, r.fy, 1, fur, dim);
    this.at(c, base[0], base[1], nk, () => {
      // torn sacred rope with its talisman
      const g = [Math.sin(nk), Math.cos(nk)], sway = still ? 0 : Math.sin(this.clock * 2.1) * 3, hang = (x, y, a, b) => [x + g[0] * a + g[1] * b, y + g[1] * a - g[0] * b];
      const e = [-22, 2];
      this.shape(c, [e, hang(...e, 14, -9), hang(...e, 24, -8 - sway), hang(...e, 20, -4 - sway), hang(...e, 27, -2 - sway), hang(...e, 14, 0), [-15, 3]], P.trim, 3);
      this.shape(c, [[-27, -8], [0, 5, 25, -12], [29, -3], [2, 17, -27, 2]], this.cel(-26, 0, 28, 0, tint(P.trim, -0.4), P.trim, 0.36), 3.6);
      for (let i = 0; i < 7; i++) this.line(c, [[-21 + i * 7, -3 + Math.sin(i / 6 * Math.PI) * 5], [-18 + i * 7, 4 + Math.sin(i / 6 * Math.PI) * 5 - i * 0.8]], "#8a6a3a", 2);
      const t = [17, 2], u = 1 - lie * 0.55, q = (a, b) => hang(...t, a, b);
      this.shape(c, [q(0, -7), q(0, 7), q(29 * u, 8 + sway), q(25 * u, 3 + sway), q(31 * u, -2 + sway), q(27 * u, -8 + sway)], "#fffaf0", 3);
      this.line(c, [q(5 * u, 0), q(23 * u, sway * 0.7)], P.cloth, 2.4); for (const y of [8, 14, 20]) this.line(c, [q(y * u, -4 + sway * y * 0.03), q((y - 1.6) * u, 4 + sway * y * 0.03)], P.cloth, 2);
    });
    const hd = [base[0] + Math.sin(nk) * 31, base[1] - Math.cos(nk) * 31];
    this.at(c, hd[0], hd[1], r.head, () => {
      c.scale(1.16, 1.16);
      const back = Math.max(clamp(jaw - 0.3, 0, 0.7) * 0.5, lie * 0.62);                   // ears flatten when it bites
      this.at(c, 1, -14, -0.1 - back, () => this.shape(c, [[-6, 2], [-6, -25], [9, 0]], night, 3.2));
      // open throat, tongue, lower jaw
      const j = jaw * 0.62, m = (x, y) => [4 + (x - 4) * Math.cos(j) - (y - 7) * Math.sin(j), 7 + (x - 4) * Math.sin(j) + (y - 7) * Math.cos(j)];
      this.shape(c, [[2, 4], [34, 4], m(34, 7), m(2, 12)], "#6d1524", 3);
      this.flat(c, [m(8, 6), m(20, 2 + j * 4), m(32, 5), m(30, 8), m(8, 9)], "#e2606a");
      this.shape(c, [m(-6, 6), m(8, 7), m(31, 6), m(36, 7), m(35, 11), m(24, 15), m(6, 17), m(-8, 14)], this.cel(-6, 0, 30, 0, dim, pale, 0.3), 3.2);
      this.flat(c, [m(28, 7), m(31.5, -3), m(34, 7)], "#fffdf2"); for (const x of [12, 17, 22]) this.flat(c, [m(x - 2, 7.4), m(x, 2.4), m(x + 2, 7.2)], "#fffdf2");
      // skull and muzzle
      this.shape(c, [[-10, 15], [-15, 24], [-20, 13], [-31, 17], [-25, 6], [-36, 2], [-24, -5], [-28, -15], [-14, -17], [0, -24, 12, -14], [17, -9], [30, -8, 38, -7], [44, -5, 43, 1], [41, 6, 34, 6], [20, 5, 9, 9], [0, 10, -10, 15]], this.cel(-26, 0, 40, 0, dim, fur, 0.3));
      this.flat(c, [[41, 2], [34, 5], [20, 3.6, 9, 7.4], [0, 8, -9, 13], [-14, 20], [-19, 11], [-10, 4], [4, 4], [12, -2], [26, 0]], pale);
      this.flat(c, [[34, 4.6], [31.6, 15], [28.4, 4.6]], "#fffdf2"); this.line(c, [[34, 5.4], [31.6, 15], [28.4, 5]], INK, 1.6);
      for (const x of [15, 20, 25]) this.flat(c, [[x - 2.2, 5], [x, 10], [x + 2.2, 5]], "#fffdf2");
      this.shape(c, [[37, -9], [45, -8, 45, -2], [41, 1], [36, -4]], INK, 2);
      this.line(c, [[22, -5], [25, -2]], tint(fur, -0.6), 1.8); this.line(c, [[27, -5.4], [30, -2.6]], tint(fur, -0.6), 1.8);
      // burning eye
      if (lie <= 0.75) this.flat(c, [[-2, -11], [16, -5], [12, 1], [2, 0]], INK);
      if (this.mode === "ink" && lie <= 0.75) { c.globalAlpha = this.alpha * 0.4; this.flat(c, [[8, -7], [-12, -15 - wave], [-26, -13 - wave * 2], [-12, -9], [2, -1]], P.crest); c.globalAlpha = this.alpha; }
      if (lie > 0.75) this.line(c, [[-1, -7], [6, -1, 14, -4]], INK, 3);
      else { this.flat(c, [[1, -8], [13, -3.8], [10, -0.6], [3, -1.4]], P.crest); this.flat(c, [[5, -6], [8, -5], [7, -1.4], [5, -1.6]], "#fff6d8"); }
      this.at(c, -8, -13, -0.32 - back * 1.6, () => { this.shape(c, [[-8, 4], [-10, -30], [9, -1]], this.cel(-10, 0, 8, 0, night, fur, 0.4), 3.4); this.flat(c, [[-4, 0], [-7, -20], [4, -2]], "#8a4a5e"); });
    });
    // the bite closes in two bright arcs
    if (this.state === "attack" && this.t > 0.2 && this.t < 0.36 && this.mode === "ink") {
      c.globalAlpha = this.alpha * clamp((0.36 - this.t) / 0.1, 0, 1);
      const x = hd[0] + 40, y = hd[1] + 14, o = 14 + clamp((0.29 - this.t) / 0.09, 0, 1) * 20;
      for (const k of [-1, 1]) this.at(c, x, y + k * o, 0.25, () => { for (const [q, col] of [[0, "#ffe08a"], [7, "#ffffff"]]) this.flat(c, [[-34 + q, 0], [2, k * 30, 36 - q, 0], [2, k * (9 + q), -34 + q, 0]], col); });
      c.globalAlpha = this.alpha;
    }
    c.restore();
  },
});

/* ===== Kodama: an old tree that got up; one arm has grown into a club ===== */
defineFoe({
  id: "kodama", level: "n3", temper: "steady", name: "木霊", sub: "KODAMA · THE TREE SPIRIT", call: "IT", size: 1.06,
  intro: "Someone took an axe to the oldest tree in the grove. The axe is still there; the woodcutter is not. Now the tree is asking who sent him.",
  colors: { foe: "#a8cc44", deep: "#48601a", glow: "#efffb4", slab: "#3b4c17", under: "#1c120c", name: "#fff6e4" },
  palette: { robe: "#8a6642", trim: "#ecd9a4", skin: "#a57c50", helm: "#4a3226", crest: "#e6ffa0", cloth: "#86ac34" },
  crest: [
    { fill: "#5d7f22", d: "M8 20Q0 10 12 4 14-10 28-6 40-14 46 0 58 2 52 12 44 22 30 18 18 26 8 20ZM62 14Q56 4 68 0 74-10 84-4 98-4 96 8 104 18 90 22 74 26 62 14Z" },
    { fill: "#a8cc44", d: "M12 12Q14-4 28-2 38-8 42 4 30 2 24 10 18 8 12 12ZM68 8Q74-6 84 0 94 0 92 8 80 4 68 8Z" },
    { fill: "#4a3226", d: "M22 46 28 22 36 34 42 12 50 30 60 8 64 32 74 20 78 46 84 70 76 96H24L16 70Z" },
    { fill: "#a57c50", d: "M26 48 30 32 37 42 43 22 50 38 59 20 62 40 72 32 74 48 79 70 72 94H28L21 70Z" },
    { fill: "#5a3c28", d: "M50 38 59 20 62 40 72 32 74 48 79 70 72 94H50Z", opacity: ".55" },
    { fill: "#17101f", d: "M27 46 46 54Q47 66 38 67 28 66 27 46ZM73 46 54 54Q53 66 62 67 72 66 73 46Z" },
    { fill: "#e6ffa0", d: "M33 57A5 5 0 1 0 43 58 5 5 0 1 0 33 57ZM57 58A5 5 0 1 0 67 57 5 5 0 1 0 57 58Z" },
    { fill: "#17101f", d: "M36 76 43 73 47 77 53 72 58 77 65 74 60 88 50 91 40 87Z" },
    { fill: "none", stroke: "#4a3226", "stroke-width": "2.6", d: "M50 42 48 54 51 66M30 74 33 88M70 74 67 88" },
  ],
  build: { leg: [23, 24], arm: [34, 36], spine: 58, neck: 8, chains: [[0.92, -24, 6, 9.5, 0.4]], gap: 122, size: 1.02, hop: 16 },
  poses: {
    idle:   pose(-10, -48, 0.08, 0, 42, -66, 1.2, 24, 0, -36, 0, 54, -98),
    coil:   pose(-22, -42, -0.24, 0, -106, -112, -2.75, 26, 0, -48, 0, 44, -92),
    dash:   pose(6, -48, 0.16, 0, -60, -130, -2.35, 44, -16, -44, -8, 48, -78),
    strike: pose(14, -42, 0.44, 0, 86, -72, 0.04, 50, 0, -46, 0, -28, -76),
    follow: pose(16, -40, 0.54, 0, 82, -48, 0.42, 50, 0, -48, 0, -30, -84),
    hit:    pose(-20, -46, -0.32, 0, 24, -84, -0.5, 26, -6, -40, 0, -56, -110),
    win:    pose(-8, -52, -0.06, 0, 46, -92, -1.0, 20, 0, -30, 0, 50, -132),
    fall:   pose(20, -48, 0.02, 0, 48, -66, 1.5, 32, -4, 10, 0, 40, -112),
  },
  draw(c, S) {
    const { r, P, B } = S, bark = P.robe, lit = P.skin, dim = hexTint(bark, -0.42), hole = "#1a1016", moss = P.cloth, mossDim = hexTint(moss, -0.38), glow = P.crest, lie = lying(r), still = calm();
    const breathe = still ? 0 : Math.sin(this.clock * 1.7), cut = tint(bark, -0.62);
    trail(this, c, S, 0, 30, 20, mossDim, tint(moss, -0.6), true);
    // far arm: a hand of twigs
    const far = reach(S, 4, 52, [r.ox, r.oy]), fa = Math.atan2(far.h[1] - far.el[1], far.h[0] - far.el[0]);
    this.at(c, far.h[0], far.h[1], fa, () => {
      for (const [a, L, b] of [[-0.95, 22, 0.5], [-0.35, 30, 0.35], [0.2, 28, -0.3], [0.8, 20, -0.5]]) this.at(c, 0, 0, a + breathe * 0.05, () => {
        this.shape(c, [[-2, -4.4], [L * 0.55, -3 + b * 5], [L, b * 14], [L * 0.5, 3 + b * 5], [-2, 4.4]], dim, 3);
      });
    });
    tube(this, c, far.el, far.h, 7.4, 6, dim, tint(dim, -0.4)); tube(this, c, far.sh, far.el, 11, 8.4, dim, tint(dim, -0.4));
    this.shape(c, [[far.el[0] - 4, far.el[1] - 6], [far.el[0] - 7, far.el[1] - 19], [far.el[0] + 4, far.el[1] - 7]], dim, 3);
    // legs of twisted root
    const leg = (fx, fy, side) => {
      const col = side > 0 ? lit : dim, dk = side > 0 ? dim : tint(dim, -0.4), hip = [r.hx + side * 13, r.hy], kn = joint(hip[0], hip[1], fx, fy - 9, B.leg[0], B.leg[1], -1);
      this.shape(c, [[fx - 9, fy - 14], [fx - 13, fy - 5, fx - 22, fy], [fx - 9, fy - 2], [fx - 5, fy + 2], [fx + 1, fy - 3], [fx + 8, fy + 2], [fx + 12, fy - 3], [fx + 27, fy + 1], [fx + 14, fy - 7, fx + 9, fy - 15]], this.cel(0, -14, 0, 2, col, dk, 0.72), 3.6);
      tube(this, c, kn, [fx, fy - 11], 12, 9, col, dk, 1.15); tube(this, c, hip, kn, 16, 13, col, dk);
      this.line(c, [[hip[0] + 5, hip[1] + 6], [kn[0] + 7, kn[1], fx + 3, fy - 10]], cut, 2); this.line(c, [[hip[0] - 5, hip[1] + 8], [kn[0] - 3, kn[1], fx - 4, fy - 12]], cut, 2);
    };
    leg(r.bx, r.by, -1); leg(r.fx, r.fy, 1);
    /* a pad of needles, as pines look in old prints */
    const pad = (x, y, k, a) => this.at(c, x, y, a + breathe * 0.03, () => {
      c.scale(k, k);
      this.shape(c, [[-24, 6], [-34, 2, -26, -5], [-24, -16, -11, -12], [-4, -22, 7, -13], [20, -17, 22, -5], [34, -2, 25, 6], [14, 12, 6, 6], [-4, 13, -12, 7], [-18, 11, -24, 6]], this.cel(0, -18, 0, 10, moss, mossDim, 0.6), 3.8);
      for (const [px, py] of [[-15, -4], [-3, -9], [11, -6], [19, 0]]) for (const s of [-1, 0, 1]) this.line(c, [[px, py + 3], [px + s * 4, py - 3]], "#d3ea7a", 1.5);
    });
    const branch = (pts) => this.shape(c, pts, this.cel(-30, 0, 30, 0, dim, lit, 0.5), 3.6);
    this.at(c, r.hx, r.hy, r.torso, () => {
      branch([[-24, -92], [-34, -108, -44, -116], [-36, -118], [-26, -112, -20, -104], [-20, -120], [-14, -122], [-10, -96]]);
      pad(lerp(-42, -26, lie), -120, 0.86, -0.1); pad(-16, -127, 0.7, 0.04);
      branch([[10, -96], [20, -108, 20, -118], [27, -118], [26, -104, 22, -90]]);
      pad(26, -120, 0.62, 0.08);
      // the woodcutter's axe
      this.at(c, lerp(-33, -26, lie), lerp(-30, -44, lie), lerp(-2.75, -1.95, lie), () => {
        this.shape(c, [[8, -2.6], [46, -4], [47, 2], [8, 2.6]], "#c99a5e", 3.2);
        this.shape(c, [[2, -7], [13, -5], [13, 6], [4, 15, -8, 17], [-5, 4, -7, -9]], this.cel(0, -8, 0, 16, "#a9b4c8", "#667090", 0.5), 3.2);
      });
      // trunk with a broken crown
      this.shape(c, [[-27, 12], [-18, -16, -27, -40], [-38, -62, -30, -84], [-31, -103], [-22, -95], [-17, -112], [-8, -98], [1, -114], [7, -98], [17, -107], [20, -93], [32, -80, 30, -58], [22, -36, 24, -16], [24, 0, 29, 12], [18, 10], [12, 19], [4, 11], [-4, 20], [-11, 11], [-20, 18]], this.cel(-32, 0, 32, 0, dim, lit, 0.42));
      this.line(c, [[-22, -84], [-27, -62, -19, -42], [-13, -24, -19, -8]], cut, 2.4); this.line(c, [[-12, -92], [-17, -70, -10, -48], [-7, -40, -9, -34]], cut, 2.2);
      this.line(c, [[24, -56], [17, -40, 19, -30]], cut, 2.2); this.line(c, [[7, -40], [4, -34], [6, -28]], cut, 2); this.line(c, [[3, -106], [1, -98], [4, -92]], cut, 2); this.line(c, [[-20, -104], [-19, -94]], cut, 2);
      this.line(c, [[27, -74], [24, -64]], tint(lit, 0.35), 2.4);
      // shelf fungi on the shaded side
      for (const [x, y, k] of [[-31, -66, 1], [-33, -54, 0.75]]) this.shape(c, [[x + 9 * k, y + 3], [x - 14 * k, y + 5], [x - 12 * k, y - 6 * k, x + 8 * k, y - 5 * k]], "#f0dcb4", 3);
      // hollow face: slanted holes with a light deep inside
      const e = lie > 0.7 ? 0 : 1 + breathe * 0.08;                  // the light goes out with it
      this.flat(c, [[-15, -91], [-2, -92, 8, -76], [4, -64, -5, -66], [-15, -71, -15, -91]], hole); this.flat(c, [[30, -90], [18, -92, 12, -77], [15, -65, 22, -67], [30, -72, 30, -90]], hole);
      if (this.mode === "ink" && e) for (const [x, y, s] of [[-3.6, -75.5, 6], [21, -75.5, 5.2]]) {
        c.globalAlpha = this.alpha * 0.32; c.beginPath(); c.arc(x, y, s * 1.6 * e, 0, Math.PI * 2); c.fillStyle = glow; c.fill();
        c.globalAlpha = this.alpha; c.beginPath(); c.arc(x, y, s * e, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(x + 1, y + 0.6, s * 0.42, 0, Math.PI * 2); c.fillStyle = "#ffffff"; c.fill();
      }
      this.flat(c, [[-19, -96], [0, -96], [11, -80], [8, -75.6], [-2, -84], [-17, -87]], lit); this.flat(c, [[32, -95], [20, -95], [11, -80], [12, -75.6], [19, -83], [31, -86]], lit);
      this.line(c, [[-17, -87], [-2, -84], [8.4, -75.6]], cut, 3); this.line(c, [[30, -86], [19, -83], [11.6, -75.6]], cut, 3); this.line(c, [[-13, -93], [0, -91, 6, -84]], cut, 1.8);
      this.flat(c, [[-10, -57], [-2, -60], [4, -55], [10, -61], [16, -55], [25, -59], [21, -45, 10, -42], [-6, -41, -10, -57]], hole);
      this.flat(c, [[-3, -45.4], [1, -50], [5, -44]], lit); this.flat(c, [[9, -43.6], [13, -50], [16, -45]], lit);
      this.line(c, [[-11, -57], [-2, -60.6], [4, -55.6], [10, -61.6], [16, -55.6], [26, -59]], cut, 2);
      // moss creeping over the shoulder
      this.shape(c, [[-34, -90], [-31, -100, -22, -97], [-14, -94, -17, -88], [-20, -90], [-21, -79], [-25, -87], [-28, -73], [-31, -83], [-35, -76], [-38, -84, -34, -90]], this.cel(-36, 0, -14, 0, mossDim, moss, 0.45), 3);
      // sacred rope
      const g = 1 - lie;
      for (const x of [-15, 2, 18]) this.shape(c, [[x - 4, -20], [x + 4, -20], [x + 1, -11], [x + 7, -11], [x + 3, 0], [x + 8, 0], [x + 1 + breathe * g, 13], [x - 1, 3], [x - 5, 3], [x - 2, -8], [x - 7, -8]], "#fffaf0", 2.8);
      this.shape(c, [[-26, -31], [0, -19, 27, -32], [31, -26, 28, -20], [0, -5, -26, -18], [-30, -25, -26, -31]], this.cel(-28, 0, 29, 0, tint(P.trim, -0.4), P.trim, 0.38), 3.8);
      for (let i = 0; i < 8; i++) { const u = i / 7, y = Math.sin(u * Math.PI) * 6; this.line(c, [[-22 + i * 6, -28 + y], [-18 + i * 6, -17 + y]], "#8f7340", 2.2); }
    });
    // near arm: shoulder of bark, forearm swelling into the club
    const near = reach(S, -14, 41, [r.wx, r.wy]);
    this.at(c, near.h[0], near.h[1], r.wa, () => {
      this.shape(c, [[24, -12], [30, -27], [37, -25], [38, -13]], dim, 3.4);
      this.shape(c, [[-10, -7], [12, -9, 26, -14], [48, -20, 66, -17], [73, -19], [71, -10], [79, -5], [72, 1], [78, 8], [70, 11], [71, 18], [58, 18], [40, 21, 26, 14], [10, 9, -10, 7]], this.cel(0, -18, 0, 18, lit, dim, 0.5));
      this.shape(c, [[46, 16], [51, 30], [58, 27], [57, 15]], dim, 3.2);
      this.line(c, [[4, -3], [24, -7, 40, -6]], cut, 2.2); this.line(c, [[14, 5], [34, 9, 48, 6], [60, 4, 68, 7]], cut, 2.2); this.line(c, [[52, -11], [60, -8, 68, -10]], cut, 2.2);
      if (this.mode === "ink") { c.beginPath(); c.ellipse(47, -2, 7.4, 5.4, 0.2, 0, Math.PI * 2); c.strokeStyle = cut; c.lineWidth = 2.2; c.stroke(); c.beginPath(); c.ellipse(47, -2, 3, 2, 0.2, 0, Math.PI * 2); c.fillStyle = hole; c.fill(); }
      this.shape(c, [[16, -11], [24, -20, 38, -18], [50, -22, 57, -17], [54, -12], [48, -14], [43, -7], [37, -13], [30, -5], [25, -11], [20, -7]], this.cel(0, -20, 0, -5, moss, mossDim, 0.62), 2.8);
    });
    tube(this, c, near.el, near.h, 11.5, 9.4, lit, dim, 1.05); tube(this, c, near.sh, near.el, 13.5, 11, lit, dim, 1.08);
    this.line(c, [between(near.el, near.h, 0.1), between(near.el, near.h, 0.8)], cut, 2.2); this.line(c, [between(near.sh, near.el, 0.05), between(near.sh, near.el, 0.7)], cut, 2.2);
    this.at(c, near.sh[0], near.sh[1], r.torso, () => this.shape(c, [[-15, 0], [-17, -15, -1, -16], [14, -16, 14, -4], [9, -7], [7, 1], [3, -5], [-1, 8], [-5, -4], [-9, 5], [-11, -3]], this.cel(-16, 0, 16, 0, mossDim, moss, 0.4), 3.2));
  },
});

/* ===== Shōjō: a mane of vermilion, a robe of brocade, a sake jar whirled on a rope ===== */
defineFoe({
  id: "shojo", level: "n3", temper: "heavy", name: "猩々", sub: "SHŌJŌ · THE SAKE SPIRIT", call: "HIM", size: 1.08,
  intro: "He smells of rice wine and sings off-key, and his jar never runs dry. He will gladly pour you a cup, right after he has hit you with the jar.",
  colors: { foe: "#ff5236", deep: "#a01d14", glow: "#ffd0b4", slab: "#b02a16", under: "#143c40", name: "#fff3d0" },
  palette: { robe: "#f3dda6", trim: "#d79a2c", skin: "#f0a27c", helm: "#e63c1e", crest: "#f4c04a", cloth: "#1f6d70" },
  crest: [
    { fill: "#a01d14", d: "M50-14 42-4 28-10 24 4 8 4 10 20-4 28 6 40-6 54 6 62-2 80 12 82 14 98H86L88 82 102 80 94 62 106 54 94 40 104 28 90 20 92 4 76 4 72-10 58-4Z" },
    { fill: "#f0452a", d: "M50-4 40 6 30 0 28 12 14 14 18 28 6 36 16 46 8 58 18 68 14 82 26 92H74L86 82 82 68 92 58 84 46 94 36 82 28 86 14 72 12 70 0 60 6Z" },
    { fill: "#f0a27c", d: "M28 44Q26 24 40 26 50 28 60 26 74 24 72 44 80 58 72 72 64 88 50 88 36 88 28 72 20 58 28 44Z" },
    { fill: "#c9563c", d: "M50 27Q56 28 60 26 74 24 72 44 80 58 72 72 64 88 50 88Z", opacity: ".45" },
    { fill: "#a01d14", d: "M28 36 46 42 45 48 28 43ZM72 36 54 42 55 48 72 43Z" },
    { fill: "none", stroke: "#1a1016", "stroke-width": "4", d: "M30 52Q37 45 45 52M55 52Q63 45 70 52" },
    { fill: "#e4472e", d: "M24 58A6 5 0 1 0 36 58 6 5 0 1 0 24 58ZM64 58A6 5 0 1 0 76 58 6 5 0 1 0 64 58Z" },
    { fill: "#8a2f26", d: "M44 57 48 55 50 58 52 55 56 57 53 61H47Z" },
    { fill: "#4a0f18", d: "M30 64Q50 70 70 64 66 82 50 82 34 82 30 64Z" },
    { fill: "#fffdf2", d: "M32 65Q50 71 68 65L67 70Q50 75 33 70ZM37 70 43 71 40 77ZM63 70 57 71 60 77Z" },
  ],
  build: { leg: [26, 27], arm: [32, 33], spine: 52, neck: 12, chains: [[1.0, -22, 10, 11, 0.32], [1.4, -20, 9, 11, 0.55], [0.6, -24, 8, 10.5, 0.42]], gap: 134, size: 1.06, hop: 30, drop: [16, -17, 0.02] },
  poses: {
    idle:   pose(-10, -50, 0.18, -0.02, 50, -84, 1.54, 24, 0, -36, 0, 54, -122),
    coil:   pose(-22, -44, -0.26, 0.05, -66, -132, -2.6, 24, 0, -46, 0, 42, -100),
    dash:   pose(6, -52, 0.22, -0.05, -22, -142, -2.3, 40, -18, -42, -22, 54, -104),
    strike: pose(12, -42, 0.62, -0.3, 90, -60, 0.02, 50, 0, -50, 0, -34, -108),
    follow: pose(14, -40, 0.74, -0.34, 86, -44, 0.3, 50, 0, -52, 0, -34, -100),
    hit:    pose(-20, -48, -0.4, -0.15, 36, -72, 0.9, 28, -8, -40, 0, -56, -120),
    win:    pose(-8, -53, -0.14, -0.16, 48, -84, 1.56, 20, 0, -30, 0, 34, -156),
    fall:   pose(22, -50, 0.02, -0.05, 44, -76, 0, 32, -4, 14, 0, 42, -122),
  },
  draw(c, S) {
    const { r, P, B } = S, hair = P.helm, hairDim = hexTint(hair, -0.36), robe = P.robe, dark = "#b08546", skin = P.skin, skinDim = hexTint(skin, -0.32), gold = P.trim, green = P.cloth, lie = lying(r), w = drift(this), g = down(r);
    const strand = hexTint(hair, -0.52);
    // hair that reaches the ground
    trail(this, c, S, 2, 34, 20, hairDim, tint(hair, -0.55), true); trail(this, c, S, 0, 48, 24, hair, hairDim, true); trail(this, c, S, 1, 30, 14, hair, hairDim, true);
    /* arm in a wide brocade sleeve; h = the furry hand */
    const sleeve = (arm, col, shade, fur, k) => {
      const { sh, el, h } = arm, on = (p, a, b) => [p[0] + g[0] * a + g[1] * b, p[1] + g[1] * a - g[0] * b], cuff = between(el, h, 0.66), F = 36 * k * (1 - lie * 0.55);
      tube(this, c, el, h, 8.4, 6.6, fur, tint(fur, -0.4));
      const a = on(cuff, F, -5 - w), b = on(el, F * 0.95, -11 - w * 1.2), m = on(cuff, F * 0.5, 4 - w * 0.3), n = on(el, F * 0.4, -14 - w * 0.5), low = [(a[0] + b[0]) / 2 + g[0] * 6, (a[1] + b[1]) / 2 + g[1] * 6];
      this.shape(c, [sh, cuff, [...m, ...a], [...low, ...b], [...n, ...sh]], shade);
      this.flat(c, [between(cuff, a, 0.66), a, [...low, ...b], between(n, b, 0.55)], k === 1 ? green : hexTint(green, -0.4));
      this.line(c, [between(cuff, a, 0.64), between(n, b, 0.52)], gold, 2.4);
      tube(this, c, el, cuff, 10.4, 9.4, col, col); this.flat(c, [on(cuff, 2, 7), on(el, 2, 0), on(n, 0, 3), on(m, 0, -2)], shade);
      tube(this, c, sh, el, 13, 10.8, col, shade);
      if (k === 1) for (const [p, q, e] of [[sh, el, 0.3], [sh, el, 0.8], [el, cuff, 0.6]]) this.at(c, ...between(p, q, e), Math.atan2(q[1] - p[1], q[0] - p[0]), () => { this.flat(c, [[-5, -2], [0, -6.4], [5, -2], [0, 2.4]], gold); this.flat(c, [[-2, -2], [0, -4], [2, -2], [0, 0]], "#c22f2a"); });
      this.line(c, [on(cuff, -9, 2), on(cuff, 9, 1)], gold, 2.6);
    };
    const far = reach(S, -8, 46, [r.ox, r.oy]);
    // the cup in the far hand
    this.at(c, far.h[0], far.h[1], r.tilt ? -r.tilt * 0.4 : 0, () => {
      c.translate(5, 0);
      this.shape(c, [[-4, -5], [5, -5], [6, -1], [-5, -1]], "#8c1a1c", 2.8);
      this.shape(c, [[-17, -19], [18, -19], [14, -6, 5, -5], [-5, -5], [-14, -6, -17, -19]], this.cel(-16, 0, 17, 0, "#8c1a1c", "#d92f2a", 0.42), 3.4);
      this.line(c, [[-15, -18], [16, -18]], P.crest, 2.6); this.flat(c, [[4, -15], [8, -12], [4, -9], [0, -12]], P.crest);
    });
    sleeve(far, dark, hexTint(dark, -0.36), skinDim, 0.86);
    this.ball(c, far.h[0], far.h[1], 7.6, skinDim, 3.6);
    const leg = (fx, fy, side) => {
      const wine = side > 0 ? "#8a2342" : "#5a1732", dk = tint(wine, -0.42), hip = [r.hx + side * 9, r.hy], kn = joint(hip[0], hip[1], fx, fy - 9, B.leg[0], B.leg[1], -1), an = between(kn, [fx, fy - 9], 0.72);
      tube(this, c, kn, [fx, fy - 8], 9, 7, side > 0 ? hair : hairDim, side > 0 ? hairDim : strand);
      this.shape(c, [[fx - 10, fy - 9], [fx - 11, fy], [fx + 17, fy], [fx + 18, fy - 7, fx + 6, fy - 12]], side > 0 ? skin : skinDim, 3.6);
      for (const x of [6, 11]) this.line(c, [[fx + x, fy - 5], [fx + x + 1, fy - 1]], INK, 1.7);
      tube(this, c, kn, an, 14.5, 12.5, wine, dk, 1.12); tube(this, c, hip, kn, 17.5, 15, wine, dk, 1.12);
      this.line(c, [[an[0] - 12, an[1] - 1], [an[0], an[1] + 5, an[0] + 12, an[1] - 1]], gold, 2.6);
      this.line(c, [[hip[0] + 4, hip[1] + 8], [kn[0] + 5, kn[1], an[0] + 3, an[1]]], dk, 2);
    };
    leg(r.bx, r.by, -1); leg(r.fx, r.fy, 1);
    this.at(c, r.hx, r.hy, r.torso, () => {
      // mane over back and shoulders
      this.shape(c, [[4, -62], [-24, -72], [-46, -56], [-40, -50], [-54, -36], [-43, -32], [-53, -12], [-41, -14], [-44, 8], [-32, -4], [-28, 14], [-18, -4], [0, -20]], this.cel(-52, 0, 0, 0, hairDim, hair, 0.4));
      this.line(c, [[-22, -56], [-40, -36, -36, -12]], strand, 2.4); this.line(c, [[-14, -52], [-28, -30, -26, -4]], strand, 2.4);
      // skirts of the robe
      for (const [x, a] of [[-14, 0.24], [14, -0.24]]) this.at(c, x, -7, a, () => {
        this.shape(c, [[-13, 0], [13, 0], [17, 24], [0, 29, -17, 24]], this.cel(-14, 0, 15, 0, dark, robe, 0.42));
        this.line(c, [[-15.6, 18], [0, 23, 15.6, 18]], green, 4.4); this.line(c, [[-15, 13.6], [0, 18, 15, 13.6]], gold, 1.8);
      });
      this.shape(c, [[-20, -3], [-30, -28, -24, -50], [-8, -62, 14, -55], [32, -44, 27, -20], [25, -8, 21, -3], [0, 4, -20, -3]], this.cel(-26, -20, 28, -30, dark, robe, 0.42));
      for (const [x, y] of [[-17, -36], [-7, -24], [-20, -18], [-3, -44], [22, -30], [21, -14]]) { this.flat(c, [[x - 6, y], [x, y - 7], [x + 6, y], [x, y + 7]], gold); this.flat(c, [[x - 2.6, y], [x, y - 3], [x + 2.6, y], [x, y + 3]], "#c22f2a"); }
      this.shape(c, [[22, -53], [11, -34], [4, -8], [12, -8], [17, -30, 28, -44]], hair, 3);                    // hairy chest
      this.line(c, [[21, -45], [16, -34]], strand, 2); this.line(c, [[16, -40], [11, -26]], strand, 2);
      this.line(c, [[20, -54], [8, -34], [0, -7]], green, 5); this.line(c, [[17, -55], [5, -35], [-3, -8]], gold, 1.8);
      this.shape(c, [[-23, -13], [0, -5, 25, -13], [25, 0], [0, 7, -22, 0]], this.cel(-22, 0, 25, 0, tint(green, -0.42), green, 0.42), 3.6);
      this.line(c, [[-21, -5], [0, 2, 24, -5]], P.crest, 2.6);
      this.shape(c, [[9, -5], [4, 16], [11, 14], [14, 20], [18, 12], [17, -5]], green, 3); this.shape(c, [[6, -9], [21, -10], [21, 2], [6, 2]], P.crest, 3);
    });
        this.at(c, S.head[0] + 9, S.head[1] - 4, r.torso * 0.3 + r.head, () => {
      // the great mane round the face
      this.shape(c, [[6, -38], [0, -30], [-9, -42], [-13, -31], [-26, -38], [-25, -26], [-40, -26], [-34, -15], [-48, -8], [-37, -1], [-48, 12], [-35, 12], [-42, 28], [-28, 24], [-28, 38], [-16, 28], [-8, 36], [0, 22], [20, 14], [28, -6], [33, -16], [25, -19], [27, -30], [17, -28], [15, -39]], this.cel(-46, 0, 26, 0, hairDim, hair, 0.34));
      for (const [a, b, d] of [[[-10, -22], [-24, -24], [-31, -18]], [[-14, -10], [-30, -10], [-38, -4]], [[-14, 2], [-28, 6], [-36, 16]], [[-10, 12], [-20, 18], [-23, 28]], [[2, -24], [2, -30], [-2, -34]]]) this.line(c, [a, [...b, ...d]], strand, 2.2);
      // ape face, flushed with drink
      this.shape(c, [[-12, 1], [-22, -4, -20, 6], [-18, 13, -10, 10]], skinDim, 3);
      this.shape(c, [[-13, -8], [-10, -20, 4, -16], [16, -20, 21, -9], [22, -2, 20, 1], [30, 7, 27, 14], [22, 25, 8, 23], [-6, 22, -11, 11], [-16, 2, -13, -8]], this.cel(-13, 0, 25, 0, skinDim, skin, 0.32));
      this.flat(c, [[-8, 1], [-4, -2, 0, 1], [1, 6, -4, 6], [-9, 6, -8, 1]], "#e4472e"); this.flat(c, [[18, 1], [22, 0, 24, 4], [22, 7, 18, 5]], "#e4472e");
      this.flat(c, [[-10, -13], [4, -9], [5, -5], [-9, -8]], hairDim); this.flat(c, [[21, -13], [12, -9], [12, -5], [21, -8]], hairDim);
      if (lie > 0.75) { this.line(c, [[-6, -3], [2, -1]], INK, 2.6); this.line(c, [[12, -1], [19, -3]], INK, 2.6); }
      else {                                                         // laughing eyes with a sharp gleam
        this.flat(c, [[-7, -1.4], [-2, -8, 5, -2], [0, -1, -7, -1.4]], "#fff3c4"); this.flat(c, [[11, -2], [15, -8, 21, -2], [16, -1, 11, -2]], "#fff3c4");
        this.flat(c, [[-1, -5], [2.6, -5], [2, -1.4], [-1, -1.6]], INK); this.flat(c, [[14.4, -5], [17.6, -5], [17.4, -1.6], [14.6, -1.6]], INK);
        this.line(c, [[-8, -1], [-2, -9, 6, -1.6]], INK, 2.6); this.line(c, [[10.6, -1.6], [15, -9, 22, -1.6]], INK, 2.6);
      }
      this.flat(c, [[6, 3], [9, 0.6], [11, 3], [13, 0.6], [16, 3], [13.4, 5.6], [8.4, 5.6]], "#8a2f26");
      this.shape(c, [[-5, 8], [8, 12, 26, 7.4], [24, 20, 11, 20], [-2, 20, -5, 8]], "#4a0f18", 2.8);
      this.flat(c, [[-4, 9], [8, 13, 25, 8.4], [24, 12], [9, 16, -2, 12.4]], "#fffdf2"); this.flat(c, [[0, 12], [5, 13], [3, 18.4]], "#fffdf2"); this.flat(c, [[22, 11.6], [17, 13], [19.6, 18]], "#fffdf2");
      this.line(c, [[5, 11], [5, 13]], INK, 1.2); this.line(c, [[11, 11.4], [11, 14]], INK, 1.2); this.line(c, [[17, 10.6], [17, 13]], INK, 1.2);
      // fringe
      this.shape(c, [[-15, -6], [-14, -17], [-9, -11], [-4, -20], [1, -14], [6, -21], [10, -14], [15, -21], [18, -14], [23, -18], [25, -27], [8, -34], [-14, -29], [-21, -14]], hair, 3);
    });
    if (this.holds()) this.weapon(c, r.wx, r.wy, r.wa);
    const near = reach(S, 6, 39, [r.wx, r.wy]);
    sleeve(near, robe, dark, skin, 1);
    this.ball(c, near.h[0], near.h[1], 9, skin, 3.8);
    this.line(c, [[near.h[0] + 1, near.h[1] - 4], [near.h[0] + 6, near.h[1] - 3]], INK, 1.7); this.line(c, [[near.h[0] + 1, near.h[1] + 1], [near.h[0] + 7, near.h[1] + 1]], INK, 1.7);
    // sake flies out of the jar
    if (this.state === "attack" && this.t > 0.22 && this.t < 0.4 && this.mode === "ink") {
      const e = (this.t - 0.22) / 0.18; c.globalAlpha = this.alpha * clamp((0.4 - this.t) / 0.1, 0, 1);
      for (const [a, k, s] of [[-1.5, 46, 6], [-1.1, 60, 4.6], [-0.7, 48, 6.6], [-0.25, 58, 4.4], [0.2, 46, 5.4], [-1.95, 52, 4]]) this.at(c, r.wx + 62, r.wy, a, () => this.shape(c, [[k * e + 4, 0], [k * e + 14, -s, k * e + 20, 0], [k * e + 14, s, k * e + 4, 0]], "#e9fbff", 2.4));
      c.globalAlpha = this.alpha;
    }
  },
  weapon(c, x, y, a) {
    this.at(c, x, y, a, () => {
      const straw = "#e2c27a", glaze = this.palette.cloth;
      this.shape(c, [[-20, -2.6], [48, -2.4], [48, 2.4], [-20, 2.6], [-25, 5], [-24, 0], [-26, -5]], straw, 3.2);
      if (this.mode === "ink") for (let i = -16; i < 34; i += 6) this.line(c, [[i, -2], [i + 3, 2]], "#8f6f36", 1.6);
      c.translate(-14, 0);
      this.shape(c, [[32, -8], [41, -9], [42, 9], [32, 8]], "#f0e2c0", 3.2);
      this.shape(c, [[40, -6], [48, -7, 53, -16], [62, -25, 78, -22], [89, -19, 89, 0], [89, 19, 78, 22], [62, 25, 53, 16], [48, 7, 40, 6]], this.cel(0, -23, 0, 23, "#3f9c98", "#17484f", 0.5, "#a9e6da"));
      this.shape(c, [[41, -7], [47, -7, 53, -14], [58, -6], [54, 0], [60, 6], [53, 15], [47, 7, 41, 7]], "#f0e2c0", 2.8);          // run of pale glaze
      this.line(c, [[44, -8], [47, 0, 44, 8]], "#c22f2a", 3.6);
      // label: 酒, upright while the jar hangs
      this.at(c, 73, 0, -Math.PI / 2, () => {
        c.scale(-1, 1);
        this.shape(c, [[-12, 0], [0, -12], [12, 0], [0, 12]], "#fffaf0", 2.6);
        for (const l of [[[-6, -3.6], [-4.6, -2.4]], [[-6.6, 0], [-5, 0.8]], [[-6.4, 5], [-4.4, 2.6]], [[-2.4, -4.6], [6, -4.6]], [[-2, -1.8], [5.6, -1.8], [5.6, 5], [-2, 5], [-2, -1.8]], [[0.6, -4.6], [0.4, 1]], [[3, -4.6], [3.2, 1]], [[-1.4, 2.4], [5, 2.4]]]) this.line(c, l, "#1a1016", 1.4);
      });
    });
  },
});

/* ===== Hyakume: a hill of dark cloth that looks back with a hundred eyes ===== */
defineFoe({
  id: "hyakume", level: "n3", temper: "steady", name: "百目", sub: "HYAKUME · THE HUNDRED EYES", call: "HIM", size: 1.08,
  intro: "A hundred eyes open in the dark between the stalks, and every one of them reads over your shoulder. He saw your mistake before you made it.",
  colors: { foe: "#ffdf3a", deep: "#6b4a10", glow: "#fff8c4", slab: "#2b1240", under: "#b88f1c", name: "#ffe65c" },
  palette: { robe: "#5a2c78", trim: "#c9414f", skin: "#c3a9cf", helm: "#341648", crest: "#ffdf3a" },
  crest: [
    { fill: "#23102f", d: "M50-14Q18-8 14 34L4 74 16 100H84L96 74 86 34Q82-8 50-14Z" },
    { fill: "#5a2c78", d: "M50-6Q24-2 21 36L12 74 22 96H78L88 74 79 36Q76-2 50-6Z" },
    { fill: "#c3a9cf", d: "M50 14Q74 18 74 46 74 76 50 88 26 76 26 46 26 18 50 14Z" },
    { fill: "#7d5c94", d: "M50 14Q74 18 74 46 74 76 50 88Z", opacity: ".7" },
    { fill: "#17101f", d: "M26 36Q50 8 74 36 50 62 26 36ZM28 60Q38 48 47 62 37 72 28 60ZM72 60Q62 48 53 62 63 72 72 60ZM40 3Q50-6 60 3 50 12 40 3ZM10 78Q17 70 24 80 16 86 10 78ZM90 78Q83 70 76 80 84 86 90 78Z" },
    { fill: "#ffdf3a", d: "M31 36Q50 15 69 36 50 55 31 36ZM31 60Q38 52 44 62 37 68 31 60ZM69 60Q62 52 56 62 63 68 69 60ZM43 3Q50-3 57 3 50 9 43 3ZM12 78Q17 73 22 80 16 84 12 78ZM88 78Q83 73 78 80 84 84 88 78Z" },
    { fill: "#d2502c", d: "M50 25A11 11 0 1 0 50 47 11 11 0 1 0 50 25Z" },
    { fill: "#17101f", d: "M50 27Q56 36 50 46 44 36 50 27ZM37 57 40 61 37 65 35 61ZM63 57 65 61 63 65 60 61ZM50 0 52 3 50 6 48 3Z" },
    { fill: "#fffbe0", d: "M43 28H48V33H43Z" },
    { fill: "none", stroke: "#17101f", "stroke-width": "3", d: "M39 77Q50 72 61 77" },
  ],
  build: { leg: [30, 30], arm: [44, 46], spine: 58, neck: 4, chains: [[0.9, -30, 9, 10, 0.12]], gap: 142, size: 1.02, hop: 12 },
  poses: {
    idle:   more(pose(-14, -48, 0.24, 0, 56, -92, -1.25, 24, 0, -42, 0, 46, -34), { eye: 1 }),
    coil:   more(pose(-26, -34, 0.34, 0.25, 16, -46, -0.6, 18, 0, -50, 0, 30, -40), { eye: 0 }),
    dash:   more(pose(8, -44, 0.52, 0, 30, -70, -0.5, 34, -4, -52, -6, 40, -84), { eye: 0.15 }),
    strike: more(pose(16, -46, 0.62, -0.25, 116, -74, 0.05, 44, 0, -54, 0, 108, -106), { eye: 1.3 }),
    follow: more(pose(18, -44, 0.7, -0.3, 108, -56, 0.3, 44, 0, -54, 0, 112, -84), { eye: 1.25 }),
    hit:    more(pose(-22, -46, -0.16, -0.25, 58, -88, -1.5, 24, -4, -46, 0, 46, -124), { eye: 0.3 }),
    win:    more(pose(-12, -56, 0.02, -0.05, 60, -112, -1.2, 22, 0, -38, 0, 52, -148), { eye: 1.15 }),
    fall:   more(pose(34, -48, 0.02, 0, 82, -52, 1.0, 46, -6, 12, -2, 74, -88), { eye: 0 }),
  },
  draw(c, S) {
    const { r, P } = S, robe = P.robe, dark = P.helm, skin = P.skin, skinDim = hexTint(skin, -0.36), lie = lying(r), still = calm(), open = num(r.eye, 1), sin = Math.sin(r.torso), cos = Math.cos(r.torso);
    const here = (x, y) => [(x - r.hx) * cos + (y - r.hy) * sin, -(x - r.hx) * sin + (y - r.hy) * cos];       // figure → turned body
    let n = 0;
    /* one eye; each blinks in its own time, all shut when he gathers and all wide at the blow */
    const eye = (x, y, s, a, big) => {
      const i = n++; if (this.mode !== "ink") return;
      const lid = still ? 1 : clamp((0.99 - Math.sin(this.clock * (0.8 + (i % 5) * 0.11) + i * 2.4 + 3)) * 20, 0, 1), o = clamp(open * (open > 1.05 ? 1 : lid), 0, 1.3), look = s * (0.1 + (still ? 0 : Math.sin(this.clock * 0.7 + (i % 3)) * 0.12));
      this.at(c, x, y, a, () => {
        const h = s * 1.3 * o;                                       // the lids are curves: half as high as their handles
        if (h < s * 0.25) { this.line(c, [[-s, 0], [0, s * 0.62, s, 0]], INK, 2.8); this.line(c, [[-s * 0.8, 0.6], [0, s * 0.5, s * 0.8, 0.6]], tint(robe, 0.3), 1.1); return; }
        const lids = (e, k) => this.flat(c, [[-s - e, 0], [-s * 0.5, -h * 0.5 - e * k, 0, -h * 0.5 - e * k], [s * 0.5, -h * 0.5 - e * k, s + e, 0], [s * 0.5, h * 0.5 + e * k, 0, h * 0.5 + e * k], [-s * 0.5, h * 0.5 + e * k, -s - e, 0]], e ? INK : P.crest);
        lids(2.8, 0.8); lids(0, 1);
        const q = Math.min(s * 0.5, h * 0.46), dot = (rad, col) => { c.beginPath(); c.arc(look, 0, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); };
        if (big) { dot(q * 1.06, "#d2502c"); this.flat(c, [[look, -q], [look + q * 0.8, 0, look, q], [look - q * 0.8, 0, look, -q]], INK); }
        else dot(q * 0.78, INK);
        if (s > 6) this.flat(c, [[look - q * 0.7, -q * 0.7], [look - q * 0.1, -q * 0.7], [look - q * 0.1, -q * 0.15], [look - q * 0.7, -q * 0.15]], "#fffbe0");
      });
    };
    /* long hand, palm turned out, an eye in the middle */
    const hand = (p, a, col, k) => this.at(c, p[0], p[1], a, () => {
      const dk = tint(col, -0.4);
      for (const [y, b, L] of [[8, 0.72, 17], [-7.5, -0.4, 24], [-2.6, -0.12, 28], [2.8, 0.16, 26]]) this.at(c, 9, y, b * k, () => {
        this.shape(c, [[-3, -3.4], [L * 0.5, -4, L, -2], [L + 9, 1.6], [L, 2.8], [L * 0.5, 4, -3, 3.6]], this.cel(0, -4, 0, 4, col, dk, 0.62), 3);
        this.flat(c, [[L - 1, -1.8], [L + 8, 1.5], [L - 1, 2.4]], "#2a1236"); this.line(c, [[L * 0.52, -2.6], [L * 0.52, 2.4]], dk, 1.5);
      });
      this.shape(c, [[-8, -6], [0, -13, 11, -11], [18, -4, 14, 8], [6, 14, -4, 10], [-10, 6, -8, -6]], this.cel(0, -12, 0, 13, col, dk, 0.66), 3.6);
      eye(4, 0, 7.4, Math.PI / 2 * clamp(-a, 0, 1), true);
    });
    trail(this, c, S, 0, 40, 44, dark, "#1c0b2a", true);
    const arm = (sx, up, to, a, col, cloth, w0) => {
      const m = reach(S, sx, up, to), dk = tint(cloth, -0.42), cuff = between(m.el, m.h, 0.34);
      tube(this, c, m.el, m.h, 6.4, 5.4, col, tint(col, -0.4)); hand(m.h, a, col, 1);
      const g = down(r), d = (p, y, x) => [p[0] + g[0] * y + g[1] * x, p[1] + g[1] * y - g[0] * x], F = 1 - lie * 0.6;
      this.shape(c, [m.sh, cuff, d(cuff, 15 * F, 3), d(cuff, 13 * F, -4), d(cuff, 25 * F, -8), d(m.el, 18 * F, -6), d(m.el, 25 * F, -14), between(m.sh, m.el, 0.4)], dk, 3.4);
      tube(this, c, m.el, cuff, w0 * 0.92, w0 * 0.86, cloth, dk, 1.05); tube(this, c, m.sh, m.el, w0 * 1.25, w0 * 0.95, cloth, dk, 1.08);
      return m;
    };
    arm(6, 50, [r.ox, r.oy], Math.atan2(r.oy + 80, r.ox - 10) * 0.35 - (lie ? 0 : 0.05), skinDim, dark, 10);
    // bare feet under the hem
    for (const [x, y, col] of [[r.bx + 6, r.by, skinDim], [r.fx, r.fy, skin]]) { this.shape(c, [[x - 9, y - 10], [x - 10, y], [x + 16, y], [x + 17, y - 6, x + 5, y - 11]], col, 3.4); for (const k of [5, 10]) this.line(c, [[x + k, y - 4], [x + k + 1, y - 0.6]], INK, 1.6); }
    this.at(c, r.hx, r.hy, r.torso, () => {
      // the cloak, one great hump from crown to hem
      const F = here(r.fx + 14, r.fy - 6), K = here(r.bx - 17, r.by - 4), hem = [0.14, 0.28, 0.42, 0.56, 0.7, 0.85].map((u, i) => { const p = between(F, K, u); return [p[0] + (i % 2 ? 0 : -sin * 9), p[1] + (i % 2 ? 4 : -9) * cos]; });
      this.shape(c, [[31, -56], [35, -22, lerp(26, F[0], 0.6), lerp(-6, F[1], 0.5)], F, ...hem, K, [lerp(-50, K[0], 0.4), lerp(-8, K[1], 0.45), -47, -40], [-50, -84, -20, -96], [10, -106, 27, -84], [35, -72, 31, -56]], this.cel(-48, 0, 36, 0, dark, robe, 0.44));
      const fold = (x, y, u) => { const p = between(F, K, u); this.line(c, [[x, y], [lerp(x, p[0], 0.5) + 4, lerp(y, p[1], 0.5), p[0], p[1] - 7]], tint(robe, -0.6), 2.2); };
      fold(20, -30, 0.2); fold(0, -26, 0.46); fold(-26, -30, 0.74);
      this.line(c, [[-30, -84], [-42, -66, -38, -46]], tint(dark, 0.18), 2); this.line(c, [[-6, -92], [-20, -76, -20, -58]], tint(robe, -0.6), 2);
      const low = (u, d, s, a) => { const p = between([lerp(24, -40, u), -14], between(F, K, u), d); eye(p[0], p[1], s, a); };
      eye(-31, -72, 6.6, -0.5); eye(-15, -84, 5.2, -0.2); eye(3, -89, 5.8, 0.1); eye(-37, -52, 5, 0.3); eye(-17, -65, 8, -0.15, true); eye(0, -71, 4.6, 0.3); eye(-30, -36, 7.4, 0.15, true); eye(-39, -20, 4.6, -0.3); eye(-17, -46, 4.4, 0.4);
      eye(-14, -26, 6, -0.25); eye(1, -14, 5, 0.2); eye(19, -20, 6.4, -0.1); eye(23, -38, 4.2, 0.4);
      low(0.12, 0.5, 5.4, 0.2); low(0.36, 0.42, 7, -0.15); low(0.6, 0.62, 5, 0.25); low(0.84, 0.44, 6.2, -0.2); low(0.9, 0.86, 4, 0.2); low(0.28, 0.82, 4, 0.1); low(0.66, 0.2, 4, 0.1);
      // hooded head, sunk between the shoulders
      this.at(c, 21, -68, r.head - r.torso * 0.55, () => {
        // string of heavy beads
        for (const [x, y] of [[-20, 15], [-13, 23], [-3, 28], [8, 28], [17, 23]]) this.ball(c, x, y, 5.6, P.trim, 3);
        this.shape(c, [[-20, 17], [-31, -4, -20, -24], [-8, -40, 10, -34], [26, -30, 27, -8], [27, 10, 17, 20], [6, 27, -20, 17]], this.cel(-24, 0, 26, 0, dark, robe, 0.4));
        this.shape(c, [[-10, 6], [-14, -16, 0, -22], [16, -26, 22, -10], [26, 2, 19, 13], [11, 22, 2, 18], [-7, 15, -10, 6]], this.cel(-11, 0, 23, 0, skinDim, skin, 0.36), 3.4);
        eye(7, -8, 11, 0.04, true); eye(-2, 5.6, 4.6, 0.3); eye(16, 5, 4.2, -0.3); eye(-16, -22, 4.4, -0.7); eye(8, -30, 4, 0.1);
        this.line(c, [[2, 13.6], [9, 11, 17, 13]], INK, 2.4);
      });
    });
    const m = arm(-4, 46, [r.wx, r.wy], r.wa, skin, robe, 12), up = Math.atan2(m.el[1] - m.sh[1], m.el[0] - m.sh[0]);
    for (const [u, k, s] of [[0.02, -3, 6.4], [0.42, 3, 5], [0.8, -2, 5.6]]) { const p = between(m.sh, m.el, u); eye(p[0] - Math.sin(up) * k, p[1] + Math.cos(up) * k, s, Math.cos(up) < 0 ? up + Math.PI : up, u < 0.1); }
    // a flash from every eye at once
    if (this.state === "attack" && this.t > 0.2 && this.t < 0.34 && this.mode === "ink") {
      c.globalAlpha = this.alpha * clamp((0.34 - this.t) / 0.1, 0, 1) * 0.8;
      for (const [a, L] of [[-0.9, 40], [-0.45, 54], [0, 46], [0.45, 52], [0.9, 38], [-1.5, 34], [1.5, 32]]) this.at(c, 138, -92, a, () => this.flat(c, [[16, -2.6], [L, 0], [16, 2.6]], "#fff8c4"));
      c.globalAlpha = this.alpha;
    }
  },
});
}
