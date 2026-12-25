/* ============================================================
   Kanji Duel — more N3 enemies: Amanojaku, the imp on its hands, and Taketora, the tiger off the folding screen
   They share the moonlit bamboo grove with foes/n3.js. Some poses carry extra numbers of their own.
   ============================================================ */
"use strict";
{
const more = (p, extra) => Object.assign(p, extra);
const lerp = (a, b, e) => a + (b - a) * e;
const between = (p, q, e) => [lerp(p[0], q[0], e), lerp(p[1], q[1], e)];
const num = (v, d) => (v === undefined || v !== v ? d : v);          // an extra number is missing while blending from another enemy
const lying = (r) => clamp(-r.tilt / 1.45, 0, 1);                    // 0 = upright, 1 = on the ground
const wave = (f, speed, shift = 0) => (calm() ? 0 : Math.sin(f.clock * speed + shift));
/* limb with a shadow colour of its own */
const tube = (f, c, a, b, w0, w1, col, dark, bulge = 1.12, ink = 4) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(w0, w1) * bulge;
  f.at(c, a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
    c.beginPath(); c.arc(0, 0, w0, Math.PI / 2, -Math.PI / 2); c.quadraticCurveTo(L * 0.4, -m, L, -w1); c.arc(L, 0, w1, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(L * 0.4, m, 0, w0); c.closePath();
    f.shape(c, null, f.cel(0, -w0, 0, w0, col, dark, 0.6), ink);
  });
};
/* shoulder, elbow, hand; the hand never leaves the reach of the limb */
const bent = (a, to, l1, l2, bend) => {
  const d = Math.hypot(to[0] - a[0], to[1] - a[1]) || 1, h = between(a, to, Math.min(1, (l1 + l2 - 0.5) / d));
  return { a, m: joint(a[0], a[1], h[0], h[1], l1, l2, bend), h };
};

/* ===== Amanojaku: whatever you do, it does the other way round, so it fights on its hands =====
   The numbers of a pose mean here: f, b = hands (they carry it), w = near foot in the geta, wa = where its sole looks,
   o, oa = far foot in the stolen glove; spin = cartwheel of the whole body, fl = which way the face looks. */
defineFoe({
  id: "amanojaku", level: "n3", temper: "quick", name: "天邪", sub: "AMANOJAKU · THE CONTRARY IMP", call: "IT", size: 1.08,
  intro: "Tell it to stand and it stands, on its hands. It reads every kanji upside down and is quite sure that yours are the ones the wrong way up.",
  colors: { foe: "#b7e334", deep: "#7a1558", glow: "#f2ffb8", slab: "#6e1450", under: "#1a2408", name: "#eaff9a" },
  palette: { robe: "#e0359a", trim: "#fff3dc", skin: "#b7e334", helm: "#4b1a55", crest: "#ffb52e", cloth: "#ff5fb4" },
  crest: [
    { fill: "#4b1a55", d: "M22 50 12 68 28 66 30 84 42 76 50 94 58 76 70 82 72 66 88 66 78 48Z" },
    { fill: "#b7e334", stroke: "#140d1c", "stroke-width": "3", d: "M14 14-22 40-6 44 18 44ZM86 14 122 40 106 44 82 44Z" },
    { fill: "#d8457f", d: "M10 24-10 38 12 38ZM90 24 110 38 88 38Z" },
    { fill: "#b7e334", stroke: "#140d1c", "stroke-width": "3", d: "M8 22Q8-20 50-22 92-20 92 22 92 52 74 64 50 76 26 64 8 52 8 22Z" },
    { fill: "#719c1f", d: "M10 26Q14 52 30 60 50 68 72 59 88 48 90 26 91 52 74 62 50 74 26 62 10 50 10 26Z" },
    { fill: "#ffb52e", stroke: "#140d1c", "stroke-width": "3", d: "M54 60 72 56 66 90Z" },
    { fill: "#140d1c", d: "M10 14Q22-18 50-18 78-18 90 14 72 2 50 3 28 2 10 14Z" },
    { fill: "#fff8e4", d: "M15 7 24-7 29 0 37-13 43-1 50-15 57-1 64-13 70 0 77-7 85 7 70-1 50 0 30-1 15 7Z" },
    { fill: "#ff5fb4", stroke: "#140d1c", "stroke-width": "3", d: "M56-2Q54 22 66 26 80 26 77 4 68-3 56-2Z" },
    { fill: "#fff8e4", stroke: "#140d1c", "stroke-width": "5", d: "M34 16A17 17 0 1 0 34 50 17 17 0 1 0 34 16ZM72 29A10 10 0 1 0 72 49 10 10 0 1 0 72 29Z" },
    { fill: "#e0359a", d: "M37 24A9 9 0 1 0 37 42 9 9 0 1 0 37 24Z" },
    { fill: "#140d1c", d: "M37 29A4 4 0 1 0 37 37 4 4 0 1 0 37 29ZM71 36A4 4 0 1 0 71 44 4 4 0 1 0 71 36ZM14 50 50 48 48 56 22 58Z" },
  ],
  build: { leg: [33, 32], arm: [31, 31], spine: 46, neck: 20, chains: [], gap: 91, size: 1, hop: 16, drop: [34, -13.5, 0] },
  poses: {
    idle:   more(pose(-2, -113, 3.1, 0.06, 31, -158, 3.35, 45, 0, -45, 0, -36, -152), { spin: 0, fl: -1, oa: 2.75 }),
    coil:   more(pose(-16, -106, 2.8, 0.22, -24, -160, 2.7, 42, -16, -38, 0, -66, -130), { spin: -0.08, fl: -1, oa: 2.0 }),
    dash:   more(pose(0, -108, 3.14, 0.1, 40, -150, 3.6, 34, 0, -34, 0, -42, -150), { spin: 4.4, fl: -1, oa: 2.7 }),
    strike: more(pose(12, -105, 3.62, -0.3, 78, -118, 4.62, 32, 0, -46, 0, -24, -158), { spin: 6.2832, fl: -1, oa: 2.9 }),
    follow: more(pose(12, -100, 3.66, -0.25, 70, -88, 4.95, 32, 0, -46, 0, -22, -154), { spin: 6.2832, fl: -1, oa: 2.9 }),
    hit:    more(pose(-18, -104, 2.7, -0.35, 8, -160, 2.9, 40, -26, -36, 0, -70, -132), { spin: -0.1, fl: -1, oa: 1.9 }),
    win:    more(pose(0, -97, 3.1, 0.1, 24, -146, 3.14, 40, -16, -42, -20, -24, -157), { spin: 3.1416, fl: 1, oa: 3.14 }),
    fall:   more(pose(-92, -15, 1.62, -0.05, -148, -2, 1.9, 6, 8, -16, 8, -138, 2), { spin: 0, fl: -1, oa: 1.2 }),
  },
  draw(c, S) {
    const { r, P, B, spine } = S, lie = lying(r), skin = P.skin, dim = "#719c1f", far = "#8fb82a", farDim = "#557a18", rose = P.robe, plum = P.helm;
    const spin = calm() && this.state === "attack" ? 0 : num(r.spin, 0), fl = num(r.fl, -1) < 0 ? -1 : 1, all = r.torso + spin, up = Math.cos(all) > 0.2, floor = this.state === "defeat" ? -r.lift : 0, hurt = (this.state === "hit" && this.t < 0.34) || (this.state === "defeat" && this.t > 0.05), won = this.state === "win", t = this.t;
    const rest = this.state === "idle" ? 1 : 0;
    c.save(); c.rotate(-r.tilt);
    // the wheel it turns while it comes flying
    if (this.state === "attack" && t > 0.1 && t < 0.36 && this.mode === "ink" && !calm()) {
      const k = clamp((0.36 - t) / 0.12, 0, 1) * clamp((t - 0.1) / 0.04, 0, 1), a = spin - 1.2; c.globalAlpha = this.alpha * k;
      [[78, rose, 8, 1.9], [67, skin, 6, 1.5], [85, "#fff8d8", 3, 1.2]].forEach(([rad, col, w, long]) => { for (const o of [0, Math.PI]) { c.beginPath(); c.arc(0, -82, rad, a + o - long * k, a + o); c.strokeStyle = col; c.lineWidth = w * k; c.stroke(); } });
      c.globalAlpha = this.alpha;
    }
    c.translate(0, -82); c.rotate(spin); c.translate(0, 82);
    /* long-fingered hand: flat on the ground, or spread in the air */
    const hand = (h, from, col, dark) => {
      const air = won ? 1 : clamp((floor - 12 - h[1]) / 14, 0, 1), a = lerp(Math.PI / 2, Math.atan2(h[1] - from[1], h[0] - from[0]), air), end = lerp(floor - 2.5, 999, air > 0.4 ? 1 : 0);
      for (const d of [-1.35, 1.35, -0.55, 0.5]) {
        const k = lerp(17, 14, air), p = [h[0] + Math.cos(a + d) * k, Math.min(end, h[1] + Math.sin(a + d) * k)], q = [p[0] + Math.cos(a + d) * 6, Math.min(end + 2, p[1] + Math.sin(a + d) * 6 + 2)];
        this.shape(c, [[p[0], p[1] - 2.6], q, [p[0] - Math.cos(a + d) * 2, p[1] + 2]], plum, 2.4);
        tube(this, c, h, p, 3.6, 2.8, col, dark, 1.05, 3);
      }
      this.ball(c, h[0], h[1], 6.4, col, 3.4); this.flat(c, [[h[0] - 5, h[1] - 3], [h[0] + 5, h[1] - 3], [h[0] + 4, h[1] + 4], [h[0] - 4, h[1] + 4]], col);
    };
    const arm = (sx, x, y, bend, col, dark) => {
      const p = !won && y > floor - 12 ? [x, floor - 9] : [x, y], m = bent(spine(sx, 37), p, B.arm[0], B.arm[1], bend);
      hand(m.h, m.m, col, dark); tube(this, c, m.m, m.h, 5.6, 4.6, col, dark); tube(this, c, m.a, m.m, 6.4, 5.8, col, dark);
      this.line(c, [[m.m[0] - 3, m.m[1] - 1.5], [m.m[0] + 3, m.m[1] - 1.5]], tint(dark, -0.3), 1.8);
    };
    /* feet: sole along +y, toes along +x */
    const foot = (p, a, draw) => this.at(c, p[0], p[1], a, () => { c.scale(fl, 1); draw(); });
    const leg = (sx, p, bend, col, dark) => {
      const m = bent(spine(sx, 1), p, B.leg[0], B.leg[1], bend);
      tube(this, c, m.m, m.h, 6, 4.6, col, dark); tube(this, c, m.a, m.m, 9, 6.2, col, dark, 1.08);
      this.ball(c, m.m[0], m.m[1], 6.6, col, 3.4); this.flat(c, [between(m.a, m.m, 0.7), [m.m[0] + 4, m.m[1] + 4], between(m.m, m.h, 0.35), [m.m[0] - 4, m.m[1] - 4]], col);
      return m.h;
    };
    const step = (y, low) => (won ? Math.max(y, -164 + low) : Math.min(y, floor - low + 4));
    // far leg, with a glove where the sock should be
    const wag = wave(this, 5.2) * rest, kick = wave(this, 2.6, 1) * rest;
    const fo = leg(7, [r.ox + kick * 3, step(r.oy, 10)], lie > 0.4 ? 1 : -1, far, farDim);
    foot(fo, num(r.oa, 3) + kick * 0.12, () => {
      for (const [x, y, a, l] of [[13, 1, -0.75, 13], [16, 4, -0.2 + wag * 0.12, 15], [15, 7, 0.26 - wag * 0.1, 14], [-3, 7, 2.5, 10]]) this.at(c, x, y, a, () => this.shape(c, [[-4, -4], [l - 4, -4], [l, -4, l, 0], [l, 4, l - 4, 4], [-4, 4]], rose, 3.2));
      this.shape(c, [[-8, -4], [6, -7, 17, -2], [22, 6, 14, 10], [0, 13, -9, 9], [-12, 2, -8, -4]], this.cel(0, -8, 0, 12, rose, "#94206c", 0.6), 3.4);
      this.line(c, [[4, -1], [12, 1]], "#94206c", 1.8); this.line(c, [[4, 4], [11, 5]], "#94206c", 1.8);
      this.shape(c, [[-9, -13], [8, -13], [9, -5], [-10, -5]], P.trim, 3.2); this.line(c, [[-3, -12], [-3, -6]], "#cbb692", 1.8); this.line(c, [[3, -12], [3, -6]], "#cbb692", 1.8);
    });
    arm(-13, r.fx - 92 * lie, r.fy, lie > 0.4 ? 1 : -1, skin, dim);
    arm(13, r.bx, r.by, lie > 0.4 ? -1 : 1, far, farDim);
    // the body, seen from the front: all belly
    const sag = up ? 5 : -5, body = up ? this.cel(-14, -30, 12, 12, skin, dim, 0.6) : this.cel(12, 6, -12, -46, skin, dim, 0.62);
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-11, 6], [-35, -5 + sag, -30, -23 + sag], [-25, -40, -15, -44], [0, -50, 15, -44], [25, -40, 30, -23 + sag], [35, -5 + sag, 11, 6], [0, 10, -11, 6]], body);
      for (const s of [-1, 1]) { this.line(c, [[s * 4, -39], [s * 10, -41, s * 15, -36]], dim, 2.2); this.line(c, [[s * 5, -34], [s * 12, -36, s * 17, -30]], dim, 2.2); }
      this.line(c, [[-3, -17 + sag], [0, -13 + sag, 3, -17 + sag]], INK, 2.4); this.line(c, [[0, -15 + sag], [0, -20 + sag]], INK, 2);
      for (const [x, y] of [[-17, -14], [-13, -9], [18, -20], [14, -10]]) this.flat(c, [[x, y - 2 + sag], [x + 2.4, y + sag], [x, y + 2 + sag], [x - 2.4, y + sag]], dim);
    });
    const fw = leg(-7, [r.wx - kick * 3, step(r.wy, this.holds() ? 22 : 9)], 1, skin, dim);
    foot(fw, r.wa - kick * 0.1, () => {
      for (const [x, y] of [[20, 2], [18, 6]]) this.shape(c, [[x - 3, y - 3], [x + 8, y - 1], [x - 2, y + 3]], plum, 2.4);
      this.shape(c, [[-7, -5], [2, -7, 13, -2], [23, 0, 21, 8], [6, 10, -8, 9], [-12, 2, -7, -5]], this.cel(0, -6, 0, 10, skin, dim, 0.62), 3.4);
      this.line(c, [[14, 3], [19, 4]], dim, 2);
      if (this.holds()) this.foe.weapon.call(this, c, 5, 9, 0);
    });
    // loincloth, and a festival mask tied on where no face belongs
    this.at(c, r.hx, r.hy, r.torso, () => {
      const u = wave(this, 2.4) * 2, k = 1 - lie * 0.4;                // the knot flutters, the ends hang down
      for (const [x, l] of [[26, 0], [19, 6]]) { const dy = up ? 1 : -1; this.shape(c, [[14, -1], [x, -4 + dy * 4], [x + 4 + u, dy * (19 + l) * k], [x - 1 + u, dy * (15 + l) * k], [x - 6 + u, dy * (20 + l) * k], [15, 6]], "#94206c", 3.2); }
      this.shape(c, [[-20, -7], [0, 1, 20, -7], [21, 4], [9, 15, 0, 15], [-9, 15, -21, 4]], this.cel(0, -4, 0, 14, rose, "#94206c", 0.6), 3.6);
      this.ball(c, 20, -1, 4.6, P.cloth, 3);
    });
    this.at(c, r.hx, r.hy, r.torso, () => this.at(c, -3, 1, Math.PI + 0.16, () => { c.scale(0.9, 0.9);
      this.shape(c, [[-12, -6], [-10, -16, 0, -16], [10, -16, 12, -6], [15, 6, 7, 11], [0, 15, -7, 11], [-15, 6, -12, -6]], this.cel(-12, 0, 13, 0, "#fff8ea", "#d9c3cf", 0.66), 3.4);
      this.flat(c, [[-11, -8], [-9, -15, 0, -15], [9, -15, 11, -8], [4, -13, 0, -9], [-4, -13, -11, -8]], INK);
      this.line(c, [[-8, -2], [-5.4, -5, -2.6, -2]], INK, 2); this.line(c, [[3, -2], [5.8, -5, 8.4, -2]], INK, 2);
      this.flat(c, [[-10, 3], [-7, 0, -4, 3], [-7, 6, -10, 3]], "#ff8fae"); this.flat(c, [[5, 3], [8, 0, 11, 3], [8, 6, 5, 3]], "#ff8fae");
      this.flat(c, [[-2.4, 6], [0.4, 4.4, 3, 6], [0.4, 9.4, -2.4, 6]], "#d8263e");
    }));
    // the head hangs on the chest
    const n = spine(0, 40), ha = r.torso + r.head * (fl < 0 ? -1 : 1), hx = n[0] + Math.sin(ha) * 23 + (fl < 0 ? 4 : -2), hy = n[1] - Math.cos(ha) * 23, gy = Math.cos(ha + spin);
    this.at(c, hx, hy, ha, () => {
      c.scale(fl * 1.06, 1.06);
      const lick = wave(this, 3.4) * 2, lid = calm() ? 0 : (this.clock * 0.42) % 1, shut = (o) => (hurt || lie > 0.6 ? 1 : rest && Math.abs(lid - o) < 0.022 ? 1 : 0);
      const ear = () => this.at(c, -20, 0, lie * 1.75, () => { c.translate(20, 0); this.shape(c, [[-20, -9], [-34, -20, -50, -20], [-44, -6, -36, 2], [-28, 9, -20, 7]], this.cel(0, -18, 0, 8, skin, dim, 0.6), 3.6); this.flat(c, [[-23, -6], [-34, -14, -43, -15], [-36, -3, -24, 3]], "#d8457f");
        this.shape(c, [[-33, 0], [-27, 3], [-30, 10], [-36, 7]], P.crest, 2.4); });
      if (lie >= 0.5) ear();
      this.shape(c, [[-20, -4], [-26, -20], [-17, -17], [-16, -29], [-6, -23], [1, -31], [6, -22], [14, -26], [16, -12]], plum, 3.4);
      this.line(c, [[-14, -18], [-13, -24]], rose, 2.4); this.line(c, [[-1, -20], [1, -27]], rose, 2.4);
      this.shape(c, [[20, -8], [36, -19], [33, -4], [24, 6]], far, 3.4);
      this.shape(c, [[7, -17], [15, -31, 23, -32], [25, -22, 20, -13]], this.cel(8, 0, 24, 0, P.crest, "#c96a18", 0.6), 3.4); this.line(c, [[12, -20], [20, -18]], "#a04c10", 1.8);
      this.shape(c, [[-25, -2], [-25, -21, 0, -22], [24, -22, 27, -4], [31, 10, 18, 19], [4, 26, -12, 20], [-27, 13, -25, -2]], gy > 0 ? this.cel(-8, -14, 6, 24, skin, dim, 0.62) : this.cel(4, 26, -6, -24, skin, dim, 0.66));
      if (lie < 0.5) ear();
      // grin from ear to ear
      const gape = hurt ? 5 : 0;
      this.flat(c, [[-20, 1], [-6, 9, 8, 8], [20, 7, 28, -1], [30, 12, 16, 18 + gape], [2, 24 + gape, -11, 17 + gape], [-20, 11, -20, 1]], INK);
      if (!hurt) { this.flat(c, [[-18, 4], [-5, 11.5, 8, 10.6], [19, 9.5, 27, 2.5], [25, 7], [21, 12.4], [18, 9.6], [13.4, 15.4], [9, 11.4], [3.6, 17], [-1, 12], [-7, 15.6], [-10, 10], [-15, 11.6]], "#fff8e4"); this.flat(c, [[-10, 16.4], [-6, 14.6], [-3, 19], [1.4, 16.6], [5, 19.8], [10, 15.8], [13, 18], [4, 21.6, -10, 16.4]], "#fff8e4"); }
      else { this.flat(c, [[-12, 14], [2, 10, 20, 14], [12, 25, 2, 25], [-8, 22, -12, 14]], "#8c1440"); this.flat(c, [[-17, 4], [-5, 11.5, 8, 10.6], [19, 9.5, 27, 2.5], [25, 8], [20, 13], [17, 10], [13, 15], [9, 11.4], [4, 16], [-1, 12], [-7, 15], [-10, 10], [-15, 11]], "#fff8e4"); }
      this.line(c, [[-22, 5], [-23, 0, -19, -2]], INK, 2.4); this.line(c, [[26, 1], [28, -4, 25, -6]], INK, 2.4);
      // tongue: hangs wherever down is today
      const tx = 13, ty = 14, dy = gy > 0 ? 1 : -1, tl = 16 + lick;
      this.shape(c, [[tx - 5, ty], [tx + 6, ty - 2], [tx + 17, ty + (dy < 0 ? -5 : 4), tx + 18, ty + dy * tl * 0.7], [tx + 17, ty + dy * tl * 1.25, tx + 11, ty + dy * tl * 0.9], [tx + 9, ty + 6, tx - 5, ty + 5]], this.cel(0, 0, 0, 20, "#ff6fbd", "#d8358f", 0.7), 3);
      // eyes of two sizes that never agree
      const near = shut(0.3), other = shut(0.62), look = hurt ? 0 : wave(this, 0.9) * 1.4;
      if (near && !rest) { this.line(c, [[-10, -13], [3, -4]], INK, 3.6); this.line(c, [[-10, -3], [3, -13]], INK, 3.6); }
      else if (near) { this.line(c, [[-13, -7], [-4, -1, 6, -7]], INK, 3.6); }
      else {
        this.ball(c, -3.5, -7.5, 10.4, "#fff8e4", 3.4);
        if (this.mode === "ink") { c.beginPath(); c.arc(0.5 + look, -7, 4.8, 0, 7); c.fillStyle = rose; c.fill(); c.beginPath(); c.arc(1.2 + look, -7, 2.2, 0, 7); c.fillStyle = INK; c.fill(); }
        this.flat(c, [[-15, -13], [-6, -21, 8, -12], [8, -9], [-4, -13, -14, -7]], dim); this.line(c, [[-15, -7], [-4, -14, 8, -9]], INK, 3);
      }
      if (other && !rest) { this.line(c, [[15, -12], [22, -4]], INK, 3); this.line(c, [[15, -4], [22, -12]], INK, 3); }
      else if (other) this.line(c, [[14, -7], [18, -4, 23, -7]], INK, 3);
      else { this.ball(c, 18.5, -7.5, 5.8, "#fff8e4", 3); if (this.mode === "ink") { c.beginPath(); c.arc(20 + look * 0.5, -7, 2.4, 0, 7); c.fillStyle = INK; c.fill(); } this.line(c, [[13, -16], [20, -19, 25, -13]], INK, 3); }
      this.shape(c, [[8, -5], [12, -8, 14, -1], [17, 5, 11, 5], [5, 5, 8, -5]], skin, 2.6);
    });
    // stars where the sandal lands
    if (this.state === "attack" && t > 0.21 && t < 0.38 && this.mode === "ink") {
      const k = clamp((0.38 - t) / 0.12, 0, 1), x = r.wx + 28, y = r.wy + 4; c.globalAlpha = this.alpha * k;
      for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, l = 32 + (i * 5) % 9 + (1 - k) * 14; this.line(c, [[x + Math.cos(a) * l * 0.62, y + Math.sin(a) * l * 0.62], [x + Math.cos(a) * l, y + Math.sin(a) * l]], i % 2 ? "#fff8d8" : P.cloth, 5 * k); }
      c.globalAlpha = this.alpha;
    }
    c.restore();
  },
  /* the geta: board, two teeth, one strap */
  weapon(c, x, y, a) {
    this.at(c, x, y, a, () => {
      for (const u of [-9, 7]) this.shape(c, [[u, 3], [u + 6, 3], [u + 7, 13], [u - 1, 13]], "#8a5228", 3.2);
      this.shape(c, [[-16, -1], [17, -1], [18, 4.4], [-16, 4.4]], this.cel(0, -1, 0, 5, "#d59a55", "#8a5228", 0.6), 3.4);
      this.line(c, [[-7, -1], [1, -10, 11, -2]], INK, 6); this.line(c, [[-7, -1], [1, -10, 11, -2]], this.palette.cloth, 3);
    });
  },
});

/* ===== Taketora: heavy as a rock, painted with a wide brush =====
   The numbers of a pose mean: f = near front paw, w = far front paw, b = near hind paw, o = far hind paw, torso = the back (1.57 = level),
   kx, ky = the head seen from the shoulder, head = its tilt; jaw = open 0-1, tl = where the tail starts off to, curl = how strongly it winds. */
/* a brush stroke along a curve: wet and fat at the start, dry and split at the end */
const stroke = (f, c, p, q, e, w, col = INK) => {
  if (f.mode !== "ink") return;
  const at = (t) => [(1 - t) * (1 - t) * p[0] + 2 * t * (1 - t) * q[0] + t * t * e[0], (1 - t) * (1 - t) * p[1] + 2 * t * (1 - t) * q[1] + t * t * e[1]];
  const l = Math.hypot(e[0] - p[0], e[1] - p[1]) || 1, nx = -(e[1] - p[1]) / l, ny = (e[0] - p[0]) / l, off = (t, d) => { const a = at(t); return [a[0] + nx * d, a[1] + ny * d]; };
  const m0 = off(0.45, w * 0.62), m1 = off(0.45, -w * 0.62);
  f.flat(c, [off(0, w * 0.42), [...m0, ...off(0.86, w * 0.42)], off(0.78, w * 0.12), off(1, w * 0.1), off(0.74, -w * 0.12), off(0.9, -w * 0.4), [...m1, ...off(0, -w * 0.42)]], col);
  f.line(c, [off(0.92, w * 0.4), off(1.06, w * 0.32)], col, w * 0.14);
};
const bamboo = (f, c, leaves) => {                                   // a stalk along +x, snapped off at both ends
  const leaf = (x, y, a, l) => f.at(c, x, y, a, () => { f.shape(c, [[0, 0], [l * 0.35, -6, l, 0], [l * 0.35, 5, 0, 0]], f.cel(0, -4, 0, 4, "#8fd062", "#3f8a3a", 0.5), 2.8); });
  f.line(c, [[40, -3], [56, -18]], INK, 4.4); f.line(c, [[40, -3], [56, -18]], "#4f9a3e", 2);
  leaves.forEach(([x, y, a, l], i) => leaf(x, y, a + wave(f, 2.1, i) * 0.07, l));
  f.shape(c, [[-60, -5], [70, -5], [79, -9], [75, -2], [82, 1], [73, 5], [-60, 5], [-67, 1], [-62, -1], [-69, -5]], f.cel(0, -5, 0, 6, "#7cc456", "#357a38", 0.55), 3.6);
  f.line(c, [[-56, -2.4], [66, -2.4]], "#c4ec94", 1.6);
  for (const x of [-34, 4, 42]) { f.line(c, [[x, -5], [x, 5]], INK, 3.4); f.line(c, [[x + 2.6, -4], [x + 2.6, 4]], "#d8f0a8", 1.8); }
};
const LEAVES = [[54, -17, -1.5, 26], [55, -17, -0.7, 30], [54, -16, 0.1, 25], [42, -5, -2.1, 22], [-34, -4, -2.3, 22], [-34, -4, -1.5, 19]];
defineFoe({
  id: "tora", level: "n3", temper: "heavy", name: "竹虎", sub: "TAKETORA · THE BAMBOO TIGER", call: "IT", size: 1.1,
  intro: "It walked off a folding screen and is still looking for the painter. The stripes on its brow read 王, king. It will check whether you knew.",
  colors: { foe: "#ff9d2e", deep: "#a3420c", glow: "#ffe8b8", slab: "#17452f", under: "#1c120a", name: "#ffe2a4" },
  palette: { robe: "#ff962b", trim: "#fff4dc", skin: "#ffb65c", helm: "#1d1420", crest: "#ffd21f", cloth: "#5aa843" },
  crest: [
    { fill: "#ff962b", stroke: "#140d1c", "stroke-width": "4", d: "M14 4Q2-22 26-18 38-14 38-4H62Q62-14 74-18 98-22 86 4L80 20H20Z" },
    { fill: "#fff4dc", d: "M18 0Q14-12 25-9 32-6 30 0L22 8ZM82 0Q86-12 75-9 68-6 70 0L78 8Z" },
    { fill: "#ff962b", stroke: "#140d1c", "stroke-width": "4", d: "M50-10Q86-8 88 24L100 30 90 38 98 50 84 54 82 68 68 72Q60 88 50 88 40 88 32 72L18 68 16 54 2 50 10 38 0 30 12 24Q14-8 50-10Z" },
    { fill: "#fff4dc", d: "M50 44Q62 38 74 48L90 40 84 52 80 66 66 70Q60 86 50 86 40 86 34 70L20 66 16 52 10 40 26 48Q38 38 50 44ZM22 14Q32 4 42 14L36 20ZM78 14Q68 4 58 14L64 20Z" },
    { fill: "#140d1c", d: "M36-7H64L62-1H38ZM39 4H61L60 9H40ZM35 15H65L62 21H38ZM47-7H53V20H47ZM10 22 24 26 12 32ZM90 22 76 26 88 32ZM8 42 24 44 14 50ZM92 42 76 44 86 50Z" },
    { fill: "#140d1c", d: "M31 20A13 14 0 1 0 31 48 13 14 0 1 0 31 20ZM69 20A13 14 0 1 0 69 48 13 14 0 1 0 69 20Z" },
    { fill: "#ffd21f", d: "M31 24A10 10 0 1 0 31 44 10 10 0 1 0 31 24ZM69 24A10 10 0 1 0 69 44 10 10 0 1 0 69 24Z" },
    { fill: "#140d1c", d: "M33 30A4 4 0 1 0 33 38 4 4 0 1 0 33 30ZM67 30A4 4 0 1 0 67 38 4 4 0 1 0 67 30ZM41 46H59L50 56ZM30 60 50 56 70 60 64 76 50 82 36 76Z" },
    { fill: "#c22a3c", d: "M38 68 50 64 62 68 58 76 50 79 42 76Z" },
    { fill: "#ffffff", d: "M34 60 42 59 39 72ZM66 60 58 59 61 72Z" },
  ],
  build: { leg: [31, 27], arm: [34, 33], spine: 66, neck: 16, chains: [], gap: 110, size: 1, hop: 46, drop: [-60, -69, 0.09] },
  poses: {
    idle:   more(pose(-60, -66, 1.52, 0.06, 42, 0, 0, 6, 0, -76, 0, -42, 0), { kx: 34, ky: 8, jaw: 0.22, tl: 3.2, curl: 1 }),
    coil:   more(pose(-66, -68, 1.86, 0.12, 34, 0, 0, 10, 0, -84, 0, -58, 0), { kx: 34, ky: 4, jaw: 0.1, tl: 3.9, curl: 0.7 }),
    dash:   more(pose(-46, -66, 1.3, -0.1, 92, -112, 0, 88, -58, -112, -16, -98, -6), { kx: 36, ky: -4, jaw: 0.9, tl: 3.2, curl: 0.4 }),
    strike: more(pose(-34, -64, 0.86, 0.0, 86, -152, 0, 96, -74, -62, 0, -28, 0), { kx: 24, ky: -8, jaw: 1, tl: 2.9, curl: 0.9 }),
    follow: more(pose(-30, -60, 0.96, 0.12, 90, -122, 0, 92, -48, -62, 0, -26, 0), { kx: 26, ky: -4, jaw: 0.4, tl: 2.9, curl: 0.9 }),
    hit:    more(pose(-64, -62, 1.16, -0.5, 36, -46, 0, 16, -12, -76, 0, -48, 0), { kx: 24, ky: -16, jaw: 0.8, tl: 2.9, curl: 0.6 }),
    win:    more(pose(-48, -42, 0.62, -0.12, 46, -92, 0, 14, 0, -40, 0, -22, 0), { kx: 18, ky: -28, jaw: 0.35, tl: 3.1, curl: 1 }),
    fall:   more(pose(-100, -27, 1.62, 0.1, 44, 8, 0, 34, 9, -64, 9, -160, 9), { kx: 40, ky: 4, jaw: 0, tl: 3.0, curl: 0.12 }),
  },
  draw(c, S) {
    const { r, P, B, spine } = S, lie = lying(r), fur = P.robe, dim = "#cf5f14", far = "#d9721c", farDim = "#96400f", white = P.trim, cream = "#e6c9a0", floor = this.state === "defeat" ? -r.lift : 0, t = this.t;
    const kx = num(r.kx, 32), ky = num(r.ky, 4), jaw = num(r.jaw, 0.2), tl = num(r.tl, 3.1), curl = num(r.curl, 0.8), idle = this.state === "idle" ? 1 : 0, won = this.state === "win", hurt = (this.state === "hit" && t < 0.34) || (this.state === "defeat" && t > 0.05);
    c.save(); c.rotate(-r.tilt);                                     // it falls flat like a rug, not on its back
    const paw = (p, a, col, dark, k = 1) => this.at(c, p[0], p[1], a, () => {
      c.scale(k, k);
      for (const x of [5, 12, 18]) this.shape(c, [[x - 1, -5], [x + 7, -3.4, x + 7.6, 1.4], [x - 1, 0.6]], "#fffdf2", 2.4);
      this.shape(c, [[-11, -9], [-15, 0, -8, 0], [14, 0], [21, -1, 19, -8], [15, -17, 2, -16], [-6, -16, -11, -9]], this.cel(0, -16, 0, 1, col, dark, 0.66), 3.8);
      for (const x of [5, 12]) this.line(c, [[x - 1, -7], [x + 2, -4, x + 1, -0.8]], INK, 2);
    });
    const ankle = (p, root, lean, len) => {                          // on the ground the paw stands flat, in the air it follows the leg
      const air = clamp((floor - p[1]) / 26, 0, 1) * (1 - lie), d = Math.hypot(root[0] - p[0], root[1] - p[1]) || 1, x = lerp(lean, (root[0] - p[0]) / d, air), y = lerp(-1, (root[1] - p[1]) / d, air), n = Math.hypot(x, y) || 1;
      return { j: [p[0] + x / n * len, p[1] + y / n * len], a: air * (Math.atan2(-y, -x) - Math.PI * 0.4) };
    };
    /* stripes wrap a limb from its back edge */
    const bands = (a, b, w0, w1, list) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); this.at(c, a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), () => { for (const [k, w, side] of list) { const h = lerp(w0, w1, k) * 1.02; stroke(this, c, [L * k, side * h], [L * k + 5, side * h * 0.2], [L * k - 2, -side * h * 0.45], w); } }); };
    const hind = (x, y, k, col, dark) => {
      const hip = spine(k ? 8 : 5, k ? 4 : 9), p = [x, y > -5 ? floor : y], an = ankle(p, hip, lerp(-0.5, -2.2, lie), 21), kn = joint(hip[0], hip[1], an.j[0], an.j[1], B.leg[0], B.leg[1], -1); kn[1] = Math.min(kn[1], floor - 14);
      tube(this, c, an.j, [p[0], p[1] - 9], 8.4, 8.6, col, dark); paw(p, an.a, col, dark, 0.95);
      tube(this, c, kn, an.j, 13, 8.2, col, dark, 1.08); tube(this, c, hip, kn, 24, 14, col, dark, 1.12);
      this.flat(c, [between(hip, kn, 0.7), [kn[0] + 7, kn[1] + 4], between(kn, an.j, 0.4), [kn[0] - 6, kn[1] - 3]], col);
      bands(hip, kn, 24, 14, k ? (lie > 0.5 ? [[0.3, 7, 1]] : [[0.1, 8, 1], [0.5, 7, 1], [0.9, 6, 1]]) : [[0.6, 6, 1]]); if (lie < 0.5) bands(kn, an.j, 12, 8, [[0.45, 5.4, 1], [0.95, 5, 1]]);
    };
    const front = (x, y, k, col, dark) => {
      const sh = spine(k ? 10 : 8, k ? 56 : 66), p = [x, y > -5 ? floor : y], an = ankle(p, sh, lerp(-0.08, -2, lie), 15), m = bent(sh, an.j, B.arm[0], B.arm[1], 1), end = [p[0] + m.h[0] - an.j[0], p[1] + m.h[1] - an.j[1]]; m.m[1] = Math.min(m.m[1], floor - 13);
      paw(end, an.a, col, dark, 1.26); tube(this, c, m.m, m.h, 12.5, 10.4, col, dark, 1.06); tube(this, c, sh, m.m, 21, 13, col, dark, 1.08);
      this.flat(c, [between(sh, m.m, 0.6), [m.m[0] + 8, m.m[1]], between(m.m, m.h, 0.5), [m.m[0] - 7, m.m[1]]], col);
      bands(sh, m.m, 21, 13, k ? [[0.2, 8, 1], [0.7, 7, 1]] : [[0.6, 6, 1]]); bands(m.m, m.h, 12, 10, [[0.3, 6, 1], [0.8, 5.4, 1]]);
      return end;
    };
    // the tail winds like an S and is never quite still
    const root = spine(-14, -6), N = 13, T = [[root[0], root[1]]], sw = wave(this, 1.7) * 0.16;
    for (let i = 1, a; i <= N; i++) { const u = i / N; a = tl + curl * (Math.sin(u * 5.6 - 0.7) * 1.5 + 1.15 * u) + sw * u * (1 + u); T.push([T[i - 1][0] + Math.cos(a) * 9.6, Math.min(floor - 8, T[i - 1][1] + Math.sin(a) * 9.6)]); }
    const side = (i, s) => { const a = T[Math.max(0, i - 1)], b = T[Math.min(N, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = lerp(9.4, 7, i / N) * s; return [T[i][0] - (b[1] - a[1]) / d * w, T[i][1] + (b[0] - a[0]) / d * w]; };
    const Lf = T.map((_, i) => side(i, 1)), Rt = T.map((_, i) => side(i, -1)), tip = [T[N][0] * 2.1 - T[N - 1][0] * 1.1, T[N][1] * 2.1 - T[N - 1][1] * 1.1];
    this.shape(c, [...Lf, [...tip, ...Rt[N]], ...Rt.slice(0, N).reverse()], fur);
    this.flat(c, [...T, ...(tl > 0 ? Lf : Rt).slice().reverse()], dim);
    this.flat(c, [Lf[N - 2], Lf[N - 1], Lf[N], [...tip, ...Rt[N]], Rt[N - 1], Rt[N - 2], T[N - 3]], INK);
    for (const i of [1, 3, 5, 7, 9]) this.flat(c, [Rt[i], [...T[i], ...between(T[i], Lf[i], 0.7)], [...T[i + 1], ...Rt[i + 1]]], INK);
    hind(r.ox, r.oy, 0, far, farDim); const pf = won ? null : front(r.wx, r.wy, 0, far, farDim);
    // the body: x = towards the belly, -y = towards the head
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-12, 24], [-34, 14, -31, -10], [-25, -26, -29, -40], [-46, -58, -36, -78], [-24, -98, 4, -96], [34, -94, 38, -70], [40, -48, 33, -30], [28, -6, 24, 10], [8, 30, -12, 24]], this.cel(-32, 0, 36, 0, fur, dim, 0.56), 4.6);
      this.flat(c, [[16, -95], [35, -90, 36, -70], [38, -48, 31, -30], [28, -10, 22, 8], [14, -4], [22, -16], [15, -26], [24, -38], [15, -48], [24, -60], [12, -70], [20, -80]], white);
      this.flat(c, [[34, -82], [37, -48, 31, -30], [28, -10, 22, 8], [18, 2], [27, -26], [31, -56]], cream);
      for (const [x, y, qx, qy, ex, ey, w] of [[-29, 12, -10, 12, 0, 4, 8], [-30, -5, -8, -2, 6, -12, 9], [-26, -21, -6, -16, 10, -26, 8.5], [-28, -37, -8, -30, 13, -40, 9], [-37, -53, -12, -44, 10, -55, 10], [-39, -69, -16, -60, 8, -72, 10], [-32, -86, -14, -76, 2, -86, 8]]) stroke(this, c, [x, y], [qx, qy], [ex, ey], w);
      for (const [x, y, ex, ey] of [[30, -34, 18, -30], [32, -50, 20, -46], [27, -14, 18, -12]]) stroke(this, c, [x, y], [(x + ex) / 2, y + 4], [ex, ey], 5);
    });
    hind(r.bx, r.by, 1, fur, dim);
    // the stalk it broke on its way through the grove
    const nb = spine(-22, 58);
    if (this.holds()) this.at(c, nb[0], nb[1], (r.torso - 1.52) * 0.5 - 0.62, () => this.foe.weapon.call(this, c, 0, 0, 0));
    const over = !won && (r.fy < -30 || lie > 0.5);                  // a raised or outstretched paw passes in front of the face
    let nf = over ? null : front(r.fx, r.fy, 1, fur, dim);
    const sh = spine(0, 66), hx = sh[0] + kx, hy = Math.min(sh[1] + ky + wave(this, 2.6) * idle, floor - 31);
    this.at(c, hx, hy, r.head, () => {
      c.scale(1.22, 1.22);
      // seen from three quarters: the middle of the face runs through x = 17, with an eye, a cheek and an ear on either side
      const lick = won ? Math.max(0, wave(this, 3)) : 0, drop = jaw * 13;
      const flick = wave(this, 0.8) > 0.93 ? wave(this, 22) * 0.16 : 0, flatEar = clamp(jaw - 0.4, 0, 0.6) * 0.6 + lie * 0.7;
      const ear = (x, y, a, k, col) => this.at(c, x, y, a, () => { c.scale(k, k); this.shape(c, [[-10, 6], [-14, -14, 0, -15], [13, -14, 10, 5]], INK, 3.6); this.flat(c, [[-6, 4], [-8, -9, 0, -10], [8, -9, 6, 4]], col); });
      ear(33, -27, 0.42 + flatEar, 0.86, "#e6a06a");
      // throat, tongue, lower jaw
      this.shape(c, [[-1, 4], [34, 4], [32, 13 + drop], [2, 13 + drop]], "#7a1626", 3);
      this.flat(c, [[7, 13 + drop], [17, 3 + drop, 27, 13 + drop]], "#ef6a72");
      this.shape(c, [[-3, 8 + drop * 0.7], [4, 12 + drop, 17, 12 + drop], [29, 12 + drop, 35, 8 + drop * 0.7], [35, 21 + drop, 18, 22 + drop], [0, 22 + drop, -3, 8 + drop * 0.7]], this.cel(0, 8, 0, 24 + drop, white, cream, 0.6), 3.6);
      for (const x of [9.5, 25]) this.flat(c, [[x - 2.6, 13 + drop], [x, 5 + drop], [x + 2.6, 13 + drop]], "#fffdf2");
      this.shape(c, [[-9, 17], [-15, 27], [-20, 18], [-32, 19], [-26, 9], [-38, 3], [-29, -4], [-33, -28, -8, -33], [13, -38, 31, -30], [44, -23, 42, -5], [49, 0], [43, 4], [46, 12], [38, 12], [34, 17], [31, 9], [17, 12, 2, 9]], this.cel(-20, 14, 10, -30, dim, fur, 0.3), 4.4);
      ear(-15, -28, -0.3 - flatEar + flick, 1, "#ffd9a8");
      // white: both cheeks, over the eyes
      this.flat(c, [[0, 2], [2, 9], [-9, 14], [-15, 22], [-18, 15], [-28, 16], [-22, 8], [-10, 5, 0, 2]], white);
      this.flat(c, [[33, 1], [40, 4], [42, 10], [36, 10], [33, 13], [31, 8]], white);
      this.flat(c, [[-15, -20], [-6, -31, 4, -21], [-5, -24]], white); this.flat(c, [[24, -21], [32, -29, 38, -20], [32, -23]], white);
      // 王 on the brow
      for (const [x0, x1, y, w] of [[8, 25, -31.6, 3.4], [10, 24, -27, 3], [8, 25, -22.4, 3.4]]) this.line(c, [[x0, y + 0.8], [(x0 + x1) / 2, y - 1, x1, y + 0.8]], INK, w); this.line(c, [[16.6, -32], [17, -22]], INK, 3);
      stroke(this, c, [-31, -15], [-24, -17], [-17, -12], 6); stroke(this, c, [-33, -1], [-24, -3], [-15, 1], 6); stroke(this, c, [-28, 13], [-20, 7], [-11, 9], 5);
      stroke(this, c, [42, -13], [40, -14], [38.6, -11], 4); stroke(this, c, [46, 0], [41, -2], [36, 1], 4.4);
      // round staring eyes on either side of the nose; they blink once in a long while
      const lid = calm() || won ? 1 : (this.clock * 0.23) % 1, EYES = [[-5, 1], [31, 0.8]];
      if (hurt) for (const [x, k] of EYES) { this.line(c, [[x - 6 * k, -16], [x + 6 * k, -6]], INK, 4 * k); this.line(c, [[x - 6 * k, -6], [x + 6 * k, -16]], INK, 4 * k); }
      else if (won || lid < 0.02) for (const [x, k] of EYES) this.line(c, [[x - 8 * k, -8], [x, -17, x + 8 * k, -8]], INK, 4 * k);
      else for (const [x, k] of EYES) {
        this.ball(c, x, -11, 8.6 * k, P.crest, 4.4 * k);
        if (this.mode === "ink") { c.beginPath(); c.arc(x + 1.8 * k, -10.4, 3.4 * k, 0, 7); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(x + 0.4 * k, -13.2, 1.6 * k, 0, 7); c.fillStyle = "#fff"; c.fill(); }
      }
      if (!won && !hurt) { this.line(c, [[-16, -20], [-6, -25, 6, -15]], INK, 4.4); this.line(c, [[24, -15], [32, -23, 39, -18]], INK, 3.8); }
      // muzzle, upper fangs, nose, whiskers
      this.flat(c, [[7, 9], [9.4, 21], [13.4, 9.6]], "#fffdf2"); this.line(c, [[7, 9], [9.4, 21], [13.4, 9.6]], INK, 2);
      this.flat(c, [[21.4, 9.6], [25, 20], [27, 9]], "#fffdf2"); this.line(c, [[21.4, 9.6], [25, 20], [27, 9]], INK, 2);
      this.flat(c, [[17, -5], [32, -7, 35, 3], [35, 12, 26, 11.4], [20, 11, 17, 7], [13, 12, 6, 12], [-4, 12, -4, 3], [-1, -7, 17, -5]], white);
      this.line(c, [[-3, 7], [0, 12, 6, 12], [14, 12, 17, 6], [20, 11.4, 26, 11.4], [33, 11, 34.6, 6]], INK, 2.8); this.line(c, [[17, -1], [17, 6]], INK, 2.6);
      this.shape(c, [[9, -9], [17, -12.6, 25, -9], [24, -3, 17, 0], [10, -3, 9, -9]], "#d8566a", 3);
      for (const [x, y] of [[7, 3], [3, 5.6], [8, 7], [26, 3], [30, 5.2], [26, 7]]) this.flat(c, [[x - 1.3, y], [x, y - 1.3], [x + 1.3, y], [x, y + 1.3]], INK);
      for (const [x, y, qx, qy, ex, ey] of [[2, 3, -10, 0, -20, 2], [2, 7, -10, 7, -18, 11], [32, 3, 41, 0, 48, 2], [32, 7, 40, 7, 46, 10]]) this.line(c, [[x, y], [qx, qy, ex, ey]], INK, 1.8);
      if (won) this.shape(c, [[13, 11], [26, 10, 30, 14 - lick * 4], [35, 20 - lick * 6, 28, 21 - lick * 4], [16, 21, 13, 11]], "#ef6a72", 3);
    });
    if (won) front(r.wx, r.wy + Math.max(0, wave(this, 3)) * -4, 0, fur, dim);
    if (over) nf = front(r.fx, r.fy, 1, fur, dim);
    // two paws, six furrows, and the leaves it brought along
    if (this.state === "attack" && t > 0.19 && t < 0.4 && this.mode === "ink") {
      const k = clamp((0.4 - t) / 0.12, 0, 1), e = clamp((t - 0.19) / 0.06, 0, 1); c.globalAlpha = this.alpha * k;
      for (const p of [pf, nf]) for (let i = 0; i < 3; i++) this.at(c, p[0] + 28 - i * 8, p[1] - 6 + i * 6, 0.3, () => { this.flat(c, [[8, -40 * e], [20, -8, -4, 26 * e], [10, -6, 8, -40 * e]], i === 1 ? "#ffffff" : "#ffe08a"); });
      if (!calm()) for (let i = 0; i < 7; i++) { const a = i * 1.7, d = 26 + (t - 0.19) * 260 + (i * 13) % 20; this.at(c, 40 + Math.cos(a) * d, -92 + Math.sin(a) * d * 0.7, a + t * 9, () => { this.flat(c, [[-10, 0], [0, -6, 11, 0], [0, 5, -10, 0]], INK); this.flat(c, [[-7.6, 0], [0, -3.6, 8, 0], [0, 3, -7.6, 0]], i % 2 ? "#8fd062" : "#5aa843"); }); }
      c.globalAlpha = this.alpha;
    }
    c.restore();
  },
  weapon(c, x, y, a) { this.at(c, x, y, a, () => bamboo(this, c, LEAVES)); },
});
}
