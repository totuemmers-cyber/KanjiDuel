/* ============================================================
   Kanji Duel — more N5 enemies: Inoshishi (the wild boar), Kinoko (the mushroom folk)
   Both carry extra numbers in their poses; draw and weapon are called with the Fighter as `this`.
   ============================================================ */
"use strict";
{
const more = (p, extra) => Object.assign(p, extra);
const lerp = (a, b, e) => a + (b - a) * e;
const between = (p, q, e) => [lerp(p[0], q[0], e), lerp(p[1], q[1], e)];
const num = (v, d) => (v === undefined || v !== v ? d : v);          // an extra number is missing while blending from another enemy
const lying = (r) => clamp(-r.tilt / 1.4, 0, 1);
const wave = (f, speed, shift = 0) => (calm() ? 0 : Math.sin(f.clock * speed + shift));
const cross = (f, c, x, y, s, col, w) => { f.line(c, [[x - s, y - s], [x + s, y + s]], col, w); f.line(c, [[x + s, y - s], [x - s, y + s]], col, w); };
const oval = (f, c, x, y, w, h, a, fill, ink) => { c.beginPath(); c.ellipse(x, y, w, h, a, 0, Math.PI * 2); if (ink) f.shape(c, null, fill, ink); else f.flat(c, null, fill); };
/* how far the figure has moved since the blow: what is torn loose there stays there */
const since = (f, r) => f.offset({ ...r, dash: 1, px: 5 }) - f.offset(r);
/* a round cloud of steam or spores that swells and then shrinks away; e = 0-1 */
const puff = (f, c, x, y, rad, e, col, dark) => {
  if (f.mode !== "ink" || e <= 0 || e >= 1) return;
  rad *= Math.min(1, (1 - e) * 2.4);
  for (const [k, fill] of [[1.16, dark], [1, col]]) for (const [dx, dy, q] of [[0, 0, 1], [-0.9, 0.25, 0.7], [0.85, 0.3, 0.66], [0.2, -0.75, 0.66]]) { c.beginPath(); c.arc(x + dx * rad, y + dy * rad, rad * q * k, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); }
};

/* ===== Inoshishi: all shoulders and head, and no reverse gear =====
   The numbers of a pose mean here: h = middle of the barrel, torso = its pitch (positive = nose down), head = pitch of the skull,
   f = near front hoof, w = far front hoof, b = near hind hoof, o = far hind hoof; jaw = open 0-1. */
defineFoe({
  id: "inoshishi", level: "n5", temper: "heavy", name: "猪", sub: "INOSHISHI · THE WILD BOAR", call: "IT", size: 1.02,
  intro: "The Japanese word for “headlong” starts with this boar. It has collected two arrows and a calligrapher’s good brush, and it still does not do corners.",
  colors: { foe: "#c9764a", deep: "#5e2c1a", glow: "#ffd9b8", slab: "#5a2a1c", under: "#2a1418", name: "#ffe2c4" },
  palette: { robe: "#8a5238", trim: "#ecd9a4", skin: "#f2a08c", helm: "#3d2028", crest: "#ffd23c", cloth: "#d8402c" },
  crest: [
    { fill: "#3d2028", d: "M50-24 57-10 68-21 71-6 86-14 84 2 98 0 92 13 104 20 90 30 78 66H22L10 30-4 20 8 13 2 0 16 2 14-14 29-6 32-21 43-10Z" },
    { fill: "#8a5238", d: "M24 12Q4 12-6-10 18-10 36 4H64Q82-10 106-10 96 12 76 12 86 34 74 54L62 80H38L26 54Q14 34 24 12Z" },
    { fill: "#5e3324", d: "M50 4H64Q82-10 106-10 96 12 76 12 86 34 74 54L62 80H50Z", opacity: ".6" },
    { fill: "#f2a08c", d: "M24 7Q10 6 3-4 18-4 30 5ZM76 7Q90 6 97-4 82-4 70 5Z" },
    { fill: "#1a0f18", d: "M18 10 47 28 43 38 23 30ZM82 10 53 28 57 38 77 30Z" },
    { fill: "#ffd23c", d: "M25 20 42 31 38 35 28 29ZM75 20 58 31 62 35 72 29Z" },
    { fill: "#f2a08c", stroke: "#1a0f18", "stroke-width": "3.4", d: "M50 36Q75 36 75 52 75 69 50 69 25 69 25 52 25 36 50 36Z" },
    { fill: "#6b2230", d: "M40 44Q46 45 45 53 44 61 39 60 34 58 35 51 36 44 40 44ZM60 44Q54 45 55 53 56 61 61 60 66 58 65 51 64 44 60 44Z" },
    { fill: "#fff6dc", stroke: "#1a0f18", "stroke-width": "3", d: "M35 72Q2 70 5 22 14 48 36 56ZM65 72Q98 70 95 22 86 48 64 56Z" },
  ],
  build: { leg: [30, 28], arm: [30, 28], spine: 40, neck: 10, chains: [], gap: 122, size: 1, hop: 12 },
  poses: {
    idle:   more(pose(-34, -72, 0.05, 0.2, 6, 0, 0, 26, 0, -86, 0, -62, 0), { jaw: 0.2 }),
    coil:   more(pose(-48, -65, 0.16, 0.42, 8, 0, 0, 2, -20, -104, 0, -80, 0), { jaw: 0.1 }),
    dash:   more(pose(-22, -75, 0.06, 0.46, 46, -26, 0, 38, -12, -104, -14, -90, -26), { jaw: 0.35 }),
    strike: more(pose(-12, -74, -0.2, 0.1, 34, -12, 0, 24, 0, -70, 0, -52, 0), { jaw: 0.6 }),
    follow: more(pose(-14, -76, -0.42, -0.36, 40, -44, 0, 28, -30, -72, 0, -52, 0), { jaw: 0.9 }),
    hit:    more(pose(-50, -70, -0.22, -0.42, 14, -20, 0, 0, -6, -94, 0, -72, 0), { jaw: 1 }),
    win:    more(pose(-36, -73, -0.12, -0.3, 8, 0, 0, 28, -22, -86, 0, -62, 0), { jaw: 0.85 }),
    fall:   more(pose(-8, -44, 0.02, 0.1, 74, -4, 0, 52, -2, -106, -3, -92, -5), { jaw: 0.5 }),
  },
  draw(c, S) {
    const { r, P, B } = S, fur = P.robe, dim = hexTint(fur, -0.42), far = hexTint(fur, -0.5), night = P.helm, pink = P.skin, horn = "#fff3d2", lie = lying(r), jaw = num(r.jaw, 0.2), t = this.t;
    const hurt = this.state === "hit" || this.state === "defeat", rest = this.state === "idle", breath = wave(this, 2.6), cos = Math.cos(r.torso), sin = Math.sin(r.torso), on = (x, y) => [r.hx + cos * x - sin * y, r.hy + sin * x + cos * y];
    c.save();
    if (this.state === "defeat") { c.rotate(-r.tilt); c.translate(-66 * lie, -r.lift); }          // it drops on its belly, not on its back
    // at rest the near front hoof scrapes the ground now and then
    const beat = rest && !calm() ? (this.clock * 0.42) % 1 : 0, dig = beat > 0.55 ? Math.sin((beat - 0.55) / 0.45 * Math.PI * 4) : 0, up = beat > 0.55 ? Math.max(0, Math.cos((beat - 0.55) / 0.45 * Math.PI * 4 + 0.6)) : 0;
    const leg = (hip, x, y, w, col, dark, bend, skinned) => {
      const top = Math.min(0, y > -3 && lie < 0.5 ? 0 : y), d = Math.hypot(x - hip[0], top - 11 - hip[1]) || 1, a = between(hip, [x, top - 11], Math.min(1, 57 / d)), kn = joint(hip[0], hip[1], a[0], a[1], B.leg[0], B.leg[1], bend);
      if (lie) kn[1] = Math.min(kn[1], lerp(0, -w * 0.72 - 2, lie));
      const air = clamp(-top / 20, 0, 1) * (1 - lie), turn = lerp(0, Math.atan2(a[1] - kn[1], a[0] - kn[0]) - Math.PI / 2, air) - lie * 1.1;
      this.limb(c, kn, a, w * 0.6, 7.6, col); this.at(c, a[0], a[1], turn, () => {
        this.shape(c, [[-9, 0], [-11, 11], [12, 11], [13, 6, 8, 0]], "#2a1820", 3.6); this.line(c, [[4, 11], [2, 4]], "#8d6a62", 2);
        this.shape(c, [[-9, -2], [0, -4, 9, -2], [11, 3], [6, 1], [3, 4], [-2, 1], [-6, 4], [-11, 2]], dark, 2.6);
      });
      this.limb(c, hip, kn, w, w * 0.66, col, 1.08);
      if (skinned && this.mode === "ink") {                          // the thigh grows out of the flank: no outline at the top
        c.beginPath(); c.arc(hip[0], hip[1], w + 2.4, Math.PI * 0.98 + r.torso, Math.PI * 1.86 + r.torso); c.quadraticCurveTo(hip[0], hip[1] + w * 0.7, hip[0] - w - 2, hip[1]); c.fillStyle = col; c.fill();
      }
    };
    // tail with a tuft
    const root = on(-70, -18);
    this.at(c, root[0], root[1], r.torso + 0.5 + wave(this, 5.2) * 0.22 + (this.state === "attack" ? 0.6 : 0) - lie * 0.9, () => {
      this.shape(c, [[4, -5], [-14, -8, -22, 2], [-34, -2], [-30, 6], [-38, 12], [-26, 12], [-22, 20], [-16, 8], [-10, 0, 4, 5]], night, 3.4);
    });
    leg(on(30, 14), r.wx, r.wy, 15, far, night, 1); leg(on(-42, 10), r.ox, r.oy, 18, far, night, -1);
    this.at(c, r.hx, r.hy, r.torso, () => {
      // what the hunters left behind, and one brush
      const stick = (x, y, a, len, kind) => this.at(c, x, y, a, () => {
        this.shape(c, [[0, -2.2], [len, -2.2], [len, 2.2], [0, 2.2]], kind ? "#e3b95c" : "#b98552", 3);
        if (kind) {
          for (const k of [0.45, 0.75]) this.line(c, [[len * k, -2], [len * k, 2]], "#8a5c22", 1.8);
          this.shape(c, [[len - 1, -4], [len + 6, -4.6], [len + 6, 4.6], [len - 1, 4]], P.cloth, 2.6); this.shape(c, [[len + 6, -4.6], [len + 16, -8, len + 27, 1], [len + 16, 7, len + 6, 4.6]], "#fff6e2", 3); this.flat(c, [[len + 14, -4.6], [len + 20, -4, len + 26, 1], [len + 20, 4, len + 13, 4.4], [len + 17, 0]], INK);
        } else for (const s of [-1, 1]) { this.shape(c, [[len - 15, s * 1.6], [len - 9, s * 9], [len + 6, s * 9], [len, s * 1.6]], s > 0 ? "#fff6e2" : P.cloth, 2.6); this.line(c, [[len - 7, s * 3], [len - 3, s * 8]], "#8c6a5a", 1.4); }
      });
      const q = wave(this, 2.6, 1) * 0.03;
      stick(-40, -36, -2.12 + q, 50, 0); stick(-16, -46, -1.84 - q, 56, 1); stick(-58, -24, -2.6 + q, 38, 0);
      // the ridge of bristles
      const z = breath * 1.4 + (this.state === "attack" ? -6 : 0) + lie * 9, b = (x, y) => [x - 3, y + z];
      this.shape(c, [[-70, -10], b(-86, -30), [-66, -30], b(-74, -50), [-50, -38], b(-52, -64), [-32, -46], b(-34, -78), [-10, -54], b(-10, -88), [12, -62], b(16, -92), [32, -60], b(44, -84), [54, -44], [40, -10], [-40, 0]], night, 4);
      // barrel: the weight sits in front
      this.shape(c, [[-60, 28], [-84, 12, -76, -14], [-68, -38, -42, -42], [-20, -46, -4, -56], [20, -70, 44, -56], [66, -42, 64, -6], [62, 28, 36, 36], [0, 46, -28, 36], [-46, 34, -60, 28]], this.cel(-6, -54, 6, 44, fur, dim, 0.6), 4.6);
      // dark mantle over the shoulders, frayed at the edge
      this.flat(c, [[-44, -41], [-20, -46, -4, -56], [20, -70, 44, -56], [62, -44, 63, -14], [54, -2], [51, -14], [42, 6], [38, -10], [26, 12], [23, -8], [10, 4], [8, -16], [-6, -8], [-7, -26], [-22, -20], [-22, -33], [-38, -30]], night);
      this.flat(c, [[-2, -52], [20, -65, 40, -54], [22, -58, 2, -46]], hexTint(night, 0.2));
      for (const [x, y] of [[-12, 12], [-20, -6], [6, 22], [-12, 28], [2, 8]]) this.line(c, [[x + 5, y - 5], [x - 3, y], [x + 1, y + 5]], tint(fur, -0.55), 2.2);
    });
    leg(on(-46, 6), r.bx, r.by, 25, fur, night, -1, true);
    const paw = on(34, 12); leg(paw, r.fx + dig * 7, r.fy - up * 9, 19, fur, night, 1, true);
    // earth and stones from the hooves
    if (this.mode === "ink" && !calm()) {
      if (beat > 0.6) for (let i = 0; i < 3; i++) { const e = ((beat - 0.6) * 5 + i * 0.33) % 1; c.globalAlpha = this.alpha * (1 - e); this.at(c, r.fx - 14 - e * (22 + i * 8), -2 - Math.sin(e * Math.PI) * (12 + i * 6), e * 4 + i, () => this.flat(c, [[-4, -3], [3, -4], [5, 2], [-2, 4]], "#5a3528")); c.globalAlpha = this.alpha; }
      if (this.state === "attack" && t > 0.09 && t < 0.24) for (const i of [0, 1, 2]) puff(this, c, r.bx - 14 - i * 22, -8 - i * 5, 11 - i * 2, (t - 0.06) / 0.2 + i * 0.1, "#e9c39a", "#a8705a");
    }
    // sacred straw rope round the neck
    this.at(c, r.hx, r.hy, r.torso, () => {
      const g = (x, y, a, l) => [x + Math.cos(r.torso) * a + Math.sin(r.torso) * l, y - Math.sin(r.torso) * a + Math.cos(r.torso) * l], sway = wave(this, 2.1) * 3 - (this.state === "attack" ? 12 : 0), u = (this.state === "attack" ? 0.7 : 0.82) * (1 - lie * 0.7);
      for (const [x, y] of [[18, -2], [30, 28]]) {
        const z = (a, l) => g(x, y, a + sway * l / 34 - lie * l * 0.5, l * u);
        this.shape(c, [z(-5, 0), z(5, 0), z(3, 10), z(9, 11), z(5, 22), z(11, 23), z(2, 37), z(-1, 26), z(-6, 25), z(-2, 14), z(-7, 12)], "#fffaf0", 3);
      }
      this.shape(c, [[36, -66], [10, -34, 12, -8], [14, 24, 40, 42], [52, 38], [30, 16, 28, -8], [28, -34, 50, -60]], this.cel(12, 0, 32, 0, tint(P.trim, -0.36), P.trim, 0.34), 4);
      for (const [x, y, a] of [[34, -53, 0.5], [25, -38, 0.25], [20, -22, 0.05], [20, -5, -0.1], [22, 11, -0.35], [31, 27, -0.7]]) this.at(c, x, y, a, () => this.line(c, [[-7, 5], [0, 2, 8, -6]], "#8a6a3a", 2.4));
    });
    // head
    const nb = on(60, -6), ha = r.torso * 0.4 + r.head + (rest ? up * 0.03 : 0), hd = (x, y) => [nb[0] + Math.cos(ha) * x - Math.sin(ha) * y, nb[1] + Math.sin(ha) * x + Math.cos(ha) * y], m = clamp(jaw * 0.42, 0, 0.45);
    this.at(c, nb[0], nb[1], ha, () => {
      const flick = calm() || this.clock % 2.7 > 0.22 ? 0 : Math.sin(this.clock % 2.7 / 0.22 * Math.PI) * 0.35, back = this.state === "attack" || hurt ? 0.45 : lie * 0.7;
      const ear = (x, y, a, col, inner) => this.at(c, x, y, a, () => { this.shape(c, [[-10, 6], [-20, -14, -9, -36], [10, -22, 11, 2]], col, 3.6); if (inner) this.flat(c, [[-5, 0], [-11, -13, -7, -27], [5, -16, 5, 0]], inner); });
      ear(16, -34, 0.16 - back, far);
      const tusk = (x, y, k, col) => this.at(c, x, y, 0, () => { c.scale(k, k); this.shape(c, [[-10, -2], [-2, 17, 14, 8], [32, -6, 20, -44], [18, -18, 4, -8]], this.cel(0, 0, 22, -8, tint(horn, -0.3), col, 0.42), 3.6); });
      tusk(48, 11, 0.86, "#e6d2a8");
      // lower jaw
      this.at(c, 6, 14, m, () => {
        this.shape(c, [[-8, -10], [46, -8], [54, 0, 46, 8], [26, 16, 8, 20], [-14, 20, -8, -10]], this.cel(0, -8, 0, 18, "#b97a52", "#7a4532", 0.6), 4);
        this.flat(c, [[0, -8], [44, -7], [42, -1], [2, 4]], "#6d1524"); this.flat(c, [[8, -4], [24, -9, 39, -4], [24, 3, 8, 1]], "#ff7f86");
      });
      // skull: one great wedge
      this.shape(c, [[-20, 30], [-30, 24], [-24, 14], [-36, 8], [-26, -2], [-32, -16], [-20, -20], [-14, -40, 8, -38], [24, -36, 34, -24], [46, -19, 62, -20], [68, -2, 62, 13], [44, 14, 28, 13], [12, 14, 6, 26], [-2, 24], [-4, 34], [-12, 26]], this.cel(10, -34, -8, 32, fur, dim, 0.62), 4.4);
      // pale cheek, dark crest between the ears
      this.flat(c, [[60, 11], [44, 12, 28, 11], [12, 12, 5, 23], [-1, 20], [-4, 29], [-11, 22], [-18, 25], [-12, 12], [-20, 6], [-6, 4], [14, 0], [36, 0], [58, 4]], "#c08457");
      this.shape(c, [[-22, -20], [-34, -34], [-19, -33], [-24, -50], [-8, -40], [-4, -56], [6, -40], [16, -50], [18, -34], [30, -36], [28, -25], [8, -28], [-8, -22]], night, 3.2);
      for (const x of [36, 43, 50]) this.line(c, [[x, -18], [x + 4, -13, x + 2, -7]], tint(fur, -0.6), 2.4);
      // the snout, all pink and very proud of it
      const sn = rest ? wave(this, 7.3) * 0.7 : 0;
      this.shape(c, [[54, -21], [62, -25, 70, -20 + sn], [78, -4, 71, 14 + sn], [62, 19, 54, 14], [59, -4, 54, -21]], this.cel(0, -22, 0, 18, pink, "#c9645f", 0.62), 4);
      this.flat(c, [[58, -19], [63, -21, 67, -18], [70, -13], [62, -15]], "#ffd2c2");
      oval(this, c, 69, -8 + sn, 2.8, 5, -0.12, "#5a1a2a"); oval(this, c, 70, 5 + sn, 2.6, 4.4, 0.12, "#5a1a2a");
      // the eye: small, red-rimmed, offended
      if (lie > 0.6) cross(this, c, 16, -14, 6, INK, 3.8);
      else if (hurt) { this.line(c, [[9, -20], [21, -13], [9, -7]], INK, 4); }
      else {
        this.flat(c, [[1, -24], [30, -12], [24, -2], [8, -3]], "#2a1420"); this.flat(c, [[8, -17], [25, -10], [20, -4.6], [10, -6]], P.crest); this.flat(c, [[14, -14.4], [20, -12], [18, -5], [13.6, -5.6]], "#c21f24"); this.flat(c, [[16, -11.4], [18, -10.6], [17, -7.4], [15.6, -7.8]], INK);
        this.shape(c, [[-4, -28], [14, -26, 33, -12], [27, -10], [12, -19, -2, -20]], night, 2.6);
      }
      this.line(c, [[27, 0], [32, 3], [30, 8]], tint(fur, -0.55), 2.2);
      if (jaw > 0.3 || lie) this.flat(c, [[50, 12], [53, 18], [56, 12]], horn);
      if (lie > 0.6) this.shape(c, [[40, 14], [52, 13], [58, 24, 50, 28], [40, 27, 40, 14]], "#ff7f86", 3);
      tusk(37, 11, 1.02, horn);
      ear(-8, -28, -0.42 - flick - back, this.cel(-14, 0, 10, 0, dim, fur, 0.4), pink);
    });
    // breath: two clouds from the snout
    if (!calm() && !lie && !hurt) {
      const e = this.state === "win" ? (this.clock % 0.9) / 0.8 : rest ? (this.clock % 2.38 - 0.5) / 0.9 : this.state === "attack" && t < 0.2 ? (t - 0.02) / 0.18 : 0, s = hd(78, 0);
      if (e > 0 && e < 1) { const v = 34 * (1 - (1 - e) * (1 - e)); puff(this, c, s[0] + v, s[1] + 4 - v * 0.15, 4 + e * 8, e, "#fff4ea", "#d9b4b4"); puff(this, c, s[0] + v * 0.4, s[1] + 9 + v * 0.45, 3 + e * 6, e, "#fff4ea", "#d9b4b4"); }
    }
    // the toss: two arcs along the tusks, and the turf that comes with it
    if (this.state === "attack" && this.mode === "ink" && !calm() && t > 0.2 && t < 0.62) {
      const go = since(this, r), k = clamp((0.42 - t) / 0.14, 0, 1), rise = clamp((t - 0.2) / 0.09, 0, 1);
      if (k > 0) { c.globalAlpha = this.alpha * k; this.at(c, 78 + go, -78, 0, () => { for (const [q, col] of [[0, "#ffd9a0"], [9, "#ffffff"]]) this.flat(c, [[-8, 62 - q], [72 - q, 40, 34 - q * 0.6, lerp(20, -74, rise) + q], [50 - q * 2.4, 30, -8, 62 - q]], col); }); c.globalAlpha = this.alpha; }
      const e = t - 0.2; for (const [x, vx, vy, s, a] of [[70, 60, 420, 8, 1], [52, -90, 340, 6, 5], [84, 130, 300, 7, 3], [40, -170, 250, 5, 2], [66, -20, 500, 5, 6], [92, 190, 400, 5, 4]]) {
        const y = -4 - vy * e + 1050 * e * e; if (y > 0) continue;
        this.at(c, x + vx * e + go, y, a * (1 + e * 5), () => this.shape(c, [[-s, -s * 0.6], [s * 0.3, -s], [s, -s * 0.1], [s * 0.5, s * 0.8], [-s * 0.7, s * 0.7]], a % 2 ? "#6b3f2c" : "#4c7a35", 2.6));
      }
    }
    c.restore();
  },
});

/* ===== Kinoko: a mushroom with a family on its hat =====
   h = the root of the stem, torso = lean of the stem, head = tilt of the cap on top of that; sq = squash of the cap,
   fly = how far the children have been thrown off it 0-1. w: hand with the flute, wa its angle, o: the other hand. */
const HAT = [[-26, -58, -0.3, 1, 0], [-57, -39, -0.75, 0.86, 1]];     // where the children sit: x, y, lean, size, sort
/* a child, drawn from its feet up; arms = -1 hanging … 1 thrown up */
const child = (f, c, x, y, a, k, sort, arms, mood) => f.at(c, x, y, a, () => {
  c.scale(k, k);
  const cap = sort ? "#b8743c" : "#ffb52e", skin = "#fbe8c4", still = mood === "cry" ? 0 : wave(f, 5.2, sort * 2) * 0.12;
  const limb = (s) => f.at(c, s * (arms > 0.3 ? 9 : 7), -9, s * ((arms > 0.3 ? -0.75 : -arms * 1.1) + still), () => { const l = arms > 0.3 ? 14 : 9; f.shape(c, [[-2, -2.4], [s * l, -2.6], [s * (l + 2), 0, s * l, 2.6], [-2, 2.4]], skin, 2.4); });
  for (const s of [-1, 1]) { oval(f, c, s * 4.5 + 1, -1.6, 4, 2.8, 0, "#d8b586", 2.4); if (arms <= 0.3) limb(s); }
  f.shape(c, [[-6.5, -17], [-10, -2, -5, -1], [0, 0.6, 6, -1], [10, -2, 7, -17]], f.cel(-8, 0, 8, 0, "#d8b586", skin, 0.3), 2.8);
  if (mood === "cry") { f.line(c, [[-3.6, -11], [-0.6, -10]], INK, 1.8); f.line(c, [[3, -10], [6, -11]], INK, 1.8); f.flat(c, [[-3.4, -9.6], [-6, -4, -3, -4], [-0.6, -4.6, -1.4, -9]], "#6fc6f2"); f.flat(c, [[4, -9], [3.6, -4, 6, -4], [8, -4.6, 6, -9.6]], "#6fc6f2"); oval(f, c, 1.4, -4.4, 1.8, 2, 0, "#7d1020"); }
  else { oval(f, c, -1.4, -10.6, 1.5, 2.1, 0, INK); oval(f, c, 4.6, -10.6, 1.5, 2.1, 0, INK); f.flat(c, [[-1, -7], [1.8, -6, 4.6, -7], [1.8, -1.6, -1, -7]], "#a01525"); }
  f.shape(c, [[-15, -15], [-15, -29, 0, -30], [15, -29, 15, -15], [8, -12, 0, -14], [-8, -12, -15, -15]], f.cel(-13, 0, 14, -4, tint(cap, -0.34), cap, 0.32), 3);
  if (sort) { f.line(c, [[-6, -24], [6, -20]], "#fff1d2", 2.4); f.line(c, [[4, -26], [-3, -18]], "#fff1d2", 2.4); } else for (const [px, py, s] of [[-7, -20, 2.4], [2, -24, 3], [9, -18, 2.2]]) oval(f, c, px, py, s, s * 0.86, 0, "#fff6dc");
  if (arms > 0.3) { limb(-1); limb(1); }                              // thrown up in front of the brim
});
defineFoe({
  id: "kinoko", level: "n5", temper: "steady", name: "茸", sub: "KINOKO · THE MUSHROOM FOLK", call: "IT", size: 1.02,
  intro: "Its kanji is an ear under a tuft of grass, so yes, it heard what you said about soup. The two children on its hat heard it too.",
  colors: { foe: "#ee5f6b", deep: "#8a1c34", glow: "#ffe0cf", slab: "#a3223a", under: "#e8c48e", name: "#fff1d2" },
  palette: { robe: "#e2363f", trim: "#fff1d2", skin: "#f7e2ba", helm: "#7d1a2e", crest: "#ffb52e", cloth: "#fff1d2" },
  crest: [
    { fill: "#f7e2ba", stroke: "#140d1c", "stroke-width": "3", d: "M22 30H78Q80 48 84 62L50 98 16 62Q20 48 22 30Z" },
    { fill: "#e9ae7c", stroke: "#140d1c", "stroke-width": "3", d: "M2 24Q50 10 98 24 88 40 50 41 12 40 2 24Z" },
    { fill: "#140d1c", d: "M49 26H51V40H49ZM30 26 32 25 26 38 24 37ZM70 26 68 25 74 38 76 37ZM14 27 16 26 12 33 10 32ZM86 27 84 26 88 33 90 32Z", opacity: ".45" },
    { fill: "#e2363f", stroke: "#140d1c", "stroke-width": "3", d: "M-6 27Q-8-23 50-24 108-23 106 27 98 35 88 27 50 17 12 27 2 35-6 27Z" },
    { fill: "#8a1c34", d: "M50-22Q106-21 104 27 98 33 88 25 74 21 62 20 92 4 50-22Z", opacity: ".55" },
    { fill: "#fff1d2", d: "M36-11A13 10 0 1 0 36 9 13 10 0 1 0 36-11ZM70-17A9 6 0 1 0 70-5 9 6 0 1 0 70-17ZM80 1A9 8 0 1 0 80 17 9 8 0 1 0 80 1ZM10 3A7 7 0 1 0 10 17 7 7 0 1 0 10 3Z" },
    { fill: "#fff", stroke: "#140d1c", "stroke-width": "2.6", d: "M36 40A9.5 11 0 1 0 36 62 9.5 11 0 1 0 36 40ZM64 40A9.5 11 0 1 0 64 62 9.5 11 0 1 0 64 40Z" },
    { fill: "#140d1c", d: "M39 48A4.8 6 0 1 0 39 60 4.8 6 0 1 0 39 48ZM61 48A4.8 6 0 1 0 61 60 4.8 6 0 1 0 61 48ZM23 40 47 46V50L23 45ZM77 40 53 46V50L77 45Z" },
    { fill: "#ff9a8c", d: "M25 60A6 4.4 0 1 0 25 68.8 6 4.4 0 1 0 25 60ZM75 60A6 4.4 0 1 0 75 68.8 6 4.4 0 1 0 75 60Z" },
    { fill: "#8a1c34", stroke: "#140d1c", "stroke-width": "2.4", d: "M35 66Q50 71 65 65 63 81 50 81 38 81 35 66Z" },
    { fill: "#fff", d: "M44 69.4H54V75H44Z" },
  ],
  build: { leg: [23, 23], arm: [21, 21], spine: 66, neck: 0, chains: [], gap: 120, size: 1, hop: 30, drop: [58, -5, 0.04] },
  poses: {
    idle:   more(pose(-8, -31, 0.03, -0.03, 60, -66, -0.95, 14, 0, -28, 0, -56, -40), { sq: 0, fly: 0 }),
    coil:   more(pose(-22, -30, -0.3, -0.22, 28, -50, -0.4, 8, 0, -42, 0, -84, -42), { sq: 0.26, fly: 0 }),
    dash:   more(pose(-4, -46, 0.62, 0.42, 48, -52, -0.15, 16, -14, -50, -22, -62, -66), { sq: -0.16, fly: 0.25 }),
    strike: more(pose(6, -38, 0.86, 0.42, 74, -20, -0.06, 38, 0, -34, 0, -52, -72), { sq: 0.28, fly: 0.7 }),
    follow: more(pose(2, -36, 0.6, 0.2, 66, -34, -0.35, 28, 0, -32, 0, -58, -64), { sq: -0.2, fly: 1 }),
    hit:    more(pose(-24, -32, -0.36, -0.2, 34, -92, -1.7, 8, -8, -44, 0, -84, -72), { sq: 0.12, fly: 0.5 }),
    win:    more(pose(-6, -33, -0.06, -0.08, 24, -62, 0.62, 14, 0, -28, 0, 6, -62), { sq: 0, fly: 0 }),
    fall:   more(pose(9, -26, 0.4, 0.08, 64, -60, 0, 42, 8, 16, 0, 14, -18), { sq: 0.06, fly: 1 }),
  },
  weapon(c, x, y, a) {                                                  // shakuhachi: the root end is the heavy one
    this.at(c, x, y, a, () => {
      this.shape(c, [[-18, -4], [30, -4.6], [40, -8], [46, -7], [46, 7], [40, 8], [30, 4.6], [-18, 4]], this.cel(0, -5, 0, 6, "#e8c25e", "#9c6c26", 0.58), 3.6);
      for (const q of [-6, 10, 26]) { this.line(c, [[q, -4], [q, 4]], "#6e4514", 2.4); this.line(c, [[q + 2, -3.4], [q + 2, 1]], "#fff0b0", 1.4); }
      for (const q of [2, 18, 34]) oval(this, c, q, -0.6, 1.9, 1.7, 0, INK);
      this.line(c, [[40, 6], [43, 11]], "#9c6c26", 2.2); this.line(c, [[45, 5], [49, 9]], "#9c6c26", 2.2);
    });
  },
  draw(c, S) {
    const r = { ...S.r }, { P, B } = S, red = P.robe, dim = hexTint(red, -0.42), pale = P.skin, shade = "#cfa678", cream = P.trim, lie = lying(r), t = this.t, hurt = this.state === "hit" || !this.holds(), win = this.state === "win";
    const cos = Math.cos(r.torso), sin = Math.sin(r.torso), on = (x, y) => [r.hx + cos * x - sin * y, r.hy + sin * x + cos * y];
    // the fat bulb and the brim never sink into the ground, not even halfway through the fall
    const ca = r.torso * 0.5 + r.head, q = ca - r.torso, st = Math.sin(r.tilt), ct = Math.cos(r.tilt), low = (this.state === "defeat" ? r.lift - 5 * lie : 0) + 1 + Math.max(...[[-46, 6], [-28, 17], [0, 21], [30, 17], [46, 6], [-76 * Math.cos(q), -70 - 76 * Math.sin(q)]].map(([x, y]) => { const p = on(x, y); return p[0] * st + p[1] * ct; }));
    if (low > 0) { r.hx -= low * st; r.hy -= low * ct; }
    // the cap keeps bouncing a while after every blow
    const boing = calm() ? 0 : this.state === "attack" && t > 0.3 ? Math.sin((t - 0.3) * 30) * 0.13 * Math.exp(-(t - 0.3) * 6) : this.state === "idle" ? wave(this, 2.6) * 0.022 : win ? wave(this, 7) * 0.035 : 0;
    const sq = num(r.sq, 0) + boing, fly = num(r.fly, 0), neck = on(0, -70), onCap = (x, y) => { const X = x * (1 + sq * 0.7), Y = y * (1 - sq); return [neck[0] + Math.cos(ca) * X - Math.sin(ca) * Y, neck[1] + Math.sin(ca) * X + Math.cos(ca) * Y]; };
    const leg = (side, x, y, col) => {
      const hip = on(side * 17, 8), d = Math.hypot(x - hip[0], y - 8 - hip[1]) || 1, a = between(hip, [x, y - 8], Math.min(1, 44 / d)), l = Math.min(B.leg[0], Math.hypot(a[0] - hip[0], a[1] - hip[1]) * 0.53 + 0.5), kn = joint(hip[0], hip[1], a[0], a[1], l, l, -1);
      if (!lie) kn[1] = Math.min(kn[1], -12);
      this.limb(c, hip, kn, 12, 10, col); this.limb(c, kn, a, 10, 9, col);
      this.at(c, a[0], a[1], lie * 0.3, () => this.shape(c, [[-11, -3], [-14, 8], [18, 8], [21, -2, 8, -6], [0, -9, -11, -3]], this.cel(0, -6, 0, 9, "#a86a44", "#6e3d2c", 0.6), 3.8));
    };
    const arm = (x, y, to, col, dark) => {
      const sh = on(x, y), d = Math.hypot(to[0] - sh[0], to[1] - sh[1]) || 1, h = between(sh, to, Math.min(1, 41.4 / d)), el = joint(sh[0], sh[1], h[0], h[1], B.arm[0], B.arm[1], 1);
      return { h, draw: () => { this.limb(c, sh, el, 9, 8.6, col); this.limb(c, el, h, 8.6, 8, col); }, hand: () => { this.ball(c, h[0], h[1], 9.4, col, 3.8); this.at(c, h[0], h[1], Math.atan2(h[1] - el[1], h[0] - el[0]), () => { for (const k of [-3.4, 1]) this.line(c, [[3, k], [8, k]], dark, 1.8); }); } };
    };
    const front = arm(27, -30, [r.wx, r.wy], shade, "#8a5f3c"), rear = arm(-30, -26, [r.ox, r.oy], pale, "#a37a4c");
    front.draw();
    if (this.holds() && !win) this.weapon(c, front.h[0], front.h[1], r.wa);
    front.hand();
    leg(-1, r.bx, r.by, shade); leg(1, r.fx, r.fy, pale);
    // stem: face above, frill in the middle, fat bulb below
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-26, -78], [-28, -44, -36, -20], [-48, 6, -30, 15], [0, 24, 32, 15], [50, 6, 38, -20], [31, -44, 28, -78]], this.cel(-40, 0, 40, 0, shade, pale, 0.3), 4.6);
      for (const [x, y] of [[-24, 4], [-6, 11], [16, 8], [30, 1]]) this.line(c, [[x - 5, y], [x, y + 3.4, x + 5, y]], "#a37a4c", 2.2);
      this.shape(c, [[-31, -25], [0, -15, 34, -25], [47, -8], [37, -9], [33, 1], [23, -6], [14, 5], [5, -4], [-6, 5], [-13, -5], [-24, 2], [-29, -8], [-43, -6]], this.cel(-40, 0, 44, 0, "#dcb98c", "#fff6e0", 0.3), 3.6);
      for (const [x, y] of [[-24, -12], [-9, -9], [8, -9], [24, -13]]) this.line(c, [[x, y - 6], [x * 1.12, y]], "#b98e60", 1.8);
      // face
      const shut = !hurt && !calm() && this.clock % 3.3 < 0.13, ex = [-7, 17];
      oval(this, c, -17, -33, 6, 3.8, 0, "#ff9a8c"); oval(this, c, 26, -33, 4.6, 3.8, 0, "#ff9a8c");
      for (const [i, x] of ex.entries()) {
        if (hurt) { if (lie > 0.5) cross(this, c, x, -44, 5, INK, 3.6); else this.line(c, i ? [[x + 5, -49], [x - 5, -44], [x + 5, -39]] : [[x - 5, -49], [x + 5, -44], [x - 5, -39]], INK, 3.6); continue; }
        if (shut || win) { this.line(c, [[x - 7, -42], [x, -50, x + 7, -42]], INK, 3.4); continue; }
        oval(this, c, x, -45, i ? 7.6 : 9, 10.4, 0, "#fffdf4", 3); oval(this, c, x + 3, -43, 4, 5.4, 0, INK); oval(this, c, x + 4.4, -45.4, 1.5, 1.8, 0, "#fff");
        // half a lid: it is not impressed
        this.flat(c, [[x - (i ? 9 : 10.4), -46], [x - 9, -58, x, -57.4], [x + 9, -57, x + (i ? 9 : 10.4), -48]], i ? pale : "#ecd0a2"); this.line(c, [[x - (i ? 8 : 9.4), -46.4], [x + (i ? 8 : 9.4), -48.4]], INK, 3);
      }
      if (win) this.ball(c, 14, -30, 3, "#7d1020", 2.4);
      else if (hurt) { this.shape(c, [[0, -28], [8, -36, 18, -28], [9, -22, 0, -28]], "#7d1020", 2.8); if (lie > 0.5) this.shape(c, [[8, -27], [17, -29], [24, -20, 17, -17], [10, -18, 8, -27]], "#ff7f86", 2.6); }
      else if (this.state === "attack") { this.shape(c, [[-4, -31], [8, -34, 22, -32], [19, -20, 8, -19], [-2, -21, -4, -31]], "#7d1020", 2.8); this.flat(c, [[-2, -30], [8, -32.4, 20, -31], [18, -27.6], [0, -27]], "#fff"); }
      else { this.shape(c, [[-3, -30], [12, -27, 25, -35], [22, -21, 10, -21], [1, -21, -3, -30]], "#7d1020", 2.8); this.flat(c, [[5, -28], [13, -28.8], [12, -23.6], [7, -23.6]], "#fff"); }
    });
    // the cap: gills below, scarlet dome above
    this.at(c, neck[0], neck[1], ca, () => {
      c.scale(1 + sq * 0.7, 1 - sq);
      oval(this, c, 1, 0, 64, 17, 0, this.cel(-60, 0, 60, 0, "#b9744e", "#f0bd8c", 0.3), 4.4);
      for (let i = 0; i < 15; i++) { const a = 0.12 + i * (Math.PI - 0.24) / 14, x = Math.cos(a), y = Math.sin(a); this.line(c, [[1 + x * 27, -4 + y * 9], [1 + x * 61, y * 15.4]], "#8f4f38", 2); }
      this.shape(c, [[-73, 4], [-80, -34, -46, -54], [0, -80, 46, -54], [82, -34, 75, 4], [68, 14, 58, 4], [0, -15, -56, 4], [-66, 14, -73, 4]], this.cel(-66, 10, 62, -16, dim, red, 0.34), 5);
      this.flat(c, [[18, -61], [42, -54, 58, -36], [40, -48, 16, -56]], tint(red, 0.4)); this.flat(c, [[72, -8], [75, 8, 64, 6], [68, 0]], tint(red, 0.25));
      for (const [x, y, w, h, a] of [[18, -32, 15, 12, 0.1], [-20, -48, 11, 7.6, -0.35], [52, -22, 9, 11, 0.25], [-42, -20, 11, 11, -0.2], [-8, -16, 7, 5, 0], [44, -47, 7, 5, 0.6], [-62, -4, 5, 7, 0.1], [34, -8, 5.4, 4.4, 0.2]]) {
        oval(this, c, x, y, w, h, a, x < -10 ? "#d3b192" : "#dcb98c", 3); oval(this, c, x + 1.4, y - 1.2, w - 2.6, h - 2.4, a, x < -10 ? "#ecd3b0" : cream);
      }
    });
    if (win) this.weapon(c, front.h[0], front.h[1], r.wa);
    rear.draw(); rear.hand();
    if (win && this.mode === "ink" && !calm()) for (const i of [0, 1, 2]) {          // a tune, more or less
      const e = (this.clock * 0.5 + i / 3) % 1, x = 74 + i * 9 + Math.sin(e * 6 + i) * 7, y = -48 - e * 76, s = 0.8 + i * 0.12; c.globalAlpha = this.alpha * Math.min(1, (1 - e) * 2.5, e * 6);
      this.at(c, x, y, 0.15, () => { c.scale(s, s); for (const [col, w] of [[INK, 3], [i % 2 ? P.crest : cream, 0]]) { oval(this, c, 0, 0, 5.6 + w, 4.4 + w, -0.4, col); this.line(c, [[4.6, -1], [4.6, -19], [13, -14]], col, 2.6 + w * 1.6); } });
      c.globalAlpha = this.alpha;
    }
    // the children: on the hat, in the air, or beside the fallen parent
    HAT.forEach(([x, y, lean, k, sort]) => {
      const p = onCap(x, y), hop = win ? Math.abs(wave(this, 6.5, sort * 1.4)) * 12 : 0;
      if (this.state === "defeat") {
        const e = clamp((t - 0.1) / 0.6, 0, 1), co = Math.cos(r.tilt), si = Math.sin(r.tilt), g = [this.offset(r) + p[0] * co - p[1] * si, r.lift + p[0] * si + p[1] * co], to = sort ? [30, 0] : [-6, -58], q = between(g, to, e);
        c.save(); c.rotate(-r.tilt); c.translate(-this.offset(r), -r.lift); child(this, c, q[0], q[1] - Math.sin(e * Math.PI) * 60, lerp(lean, 0, e) + Math.sin(e * Math.PI) * (sort ? 1 : -1), k * 1.05, sort, e < 1 ? 1 : -0.7, "cry"); c.restore(); return;
      }
      child(this, c, p[0] - fly * (6 + sort * 16), p[1] - fly * (25 - sort * 4) - hop, lerp(ca + lean, sort ? -0.5 : 0.25, clamp(fly * 1.6, 0, 1)), k * 1.05, sort, win || fly > 0.1 ? 1 : 0.1 + wave(this, 2.1, sort) * 0.3, "");
    });
    // spores shaken out of the gills by the blow
    if (this.state === "attack" && this.mode === "ink" && !calm() && t > 0.21 && t < 0.72) {
      const go = since(this, r), e = t - 0.21;
      for (const [x, y, vx, vy, rad, late] of [[96, -72, 60, 30, 15, 0], [84, -44, 34, 52, 17, 0.03], [104, -112, 70, -40, 13, 0.02], [66, -58, -50, 40, 13, 0.05], [118, -88, 90, -4, 11, 0.06]]) { const q = clamp((e - late) / 0.44, 0, 1), m = 1 - (1 - q) * (1 - q); puff(this, c, x + vx * m + go, Math.min(-6 - rad * 1.2, y + vy * m), rad * (0.5 + m * 0.9), q, "#ffe9a8", "#d99a4e"); }
      c.globalAlpha = this.alpha * clamp((0.7 - t) / 0.2, 0, 1);
      for (let i = 0; i < 14; i++) { const a = i * 2.4, d = 26 + (i * 17) % 34, m = 1 - Math.exp(-e * 9); oval(this, c, 98 + Math.cos(a) * d * m * 1.3 + go, -76 + Math.sin(a) * d * m + e * 40, 2.4 + i % 3 * 0.7, 2.4 + i % 3 * 0.7, 0, i % 2 ? "#fffbe0" : "#e8873a"); }
      c.globalAlpha = this.alpha;
    }
  },
});
}
