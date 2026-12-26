/* Kanji Duel — four more N2 enemies: Wanyūdō, Ushi-oni, Ōmukade, Ochimusha. The place: a burning castle at night. */
"use strict";
{
  /* poses may carry more numbers than the usual ones; they are blended the same way */
  const more = (extra, ...n) => ({ ...pose(...n), ...extra });
  const lerp = (a, b, e) => a + (b - a) * e;
  const lerp2 = (a, b, e) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e)];
  const fallen = (f, r) => (f.state === "defeat" ? clamp(-r.tilt / 1.45, 0, 1) : 0);
  const out = (f) => f.state === "defeat" && f.t > 0.6;            // eyes closed, flames gone
  const soft = (l) => l.slice(1).map((p, j) => (j === l.length - 2 ? p : [p[0], p[1], (p[0] + l[j + 2][0]) / 2, (p[1] + l[j + 2][1]) / 2]));
  /* n points at even steps along a smooth curve through P */
  const spline = (P, n) => {
    const raw = [[P[0][0], P[0][1], 0]];
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(P.length - 1, i + 2)];
      for (let k = 1; k <= 8; k++) {
        const t = k / 8, q = [0, 1].map((j) => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t)), l = raw[raw.length - 1];
        raw.push([q[0], q[1], l[2] + Math.hypot(q[0] - l[0], q[1] - l[1])]);
      }
    }
    const all = raw[raw.length - 1][2], res = []; let j = 1;
    for (let i = 0; i < n; i++) {
      const w = all * i / (n - 1); while (j < raw.length - 1 && raw[j][2] < w) j++;
      const a = raw[j - 1], b = raw[j]; res.push(lerp2(a, b, clamp((w - a[2]) / ((b[2] - a[2]) || 1), 0, 1)));
    }
    return res;
  };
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
  /* tongues of fire round a circle, blown by [lx, ly] */
  const fire = (f, c, R, n, len, lx, ly, now, col, ink) => {
    const at = (a, d) => [Math.cos(a) * d, Math.sin(a) * d], pts = [at(-Math.PI / 2, R)];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2, s = Math.PI * 2 / n, low = Math.max(0, Math.sin(a + s / 2)), l = len * (0.84 + 0.34 * Math.sin(i * 2.4) + 0.16 * Math.sin(now * 7 + i * 1.9)) * (1 - 0.72 * low), g = 1 - 0.8 * low;
      const t = at(a + s * 1.02, R + l), k1 = at(a - s * 0.1, R + l * 0.78), k2 = at(a + s * 0.62, R + l * 0.34), v = at(a + s, R);
      pts.push([k1[0] + lx * 0.3, k1[1] + ly * 0.3 * g, t[0] + lx, t[1] + ly * g], [k2[0] + lx * 0.25, k2[1] + ly * 0.25 * g, v[0], v[1]]);
    }
    if (ink) f.shape(c, pts, col, ink); else f.flat(c, pts, col);
  };

  /* ===== Wanyūdō: a monk's furious face in a burning ox-cart wheel ===== */
  defineFoe({
    id: "wanyudo", level: "n2", temper: "quick", name: "入道", sub: "WANYŪDŌ · THE BURNING WHEEL", call: "IT", size: 1.04,
    intro: "It rolls out of the burning gate with a monk's scowl in its hub and an opinion about everyone. Do not hold its gaze for long. Do not stand in its way at all.",
    colors: { foe: "#ff5a30", deep: "#94210c", glow: "#ffd98a", slab: "#8c2206", under: "#f0a326", name: "#fff0c4" },
    palette: { robe: "#ef4a1c", trim: "#e2ad44", skin: "#e59a62", helm: "#4a2836", crest: "#ffc23c", cloth: "#ff8a22" },
    crest: [
      { fill: "#e8401a", d: "M50 98Q12 98 4 62-8 48-2 28 6 38 12 36 8 14 24-2 26 12 32 14 38-4 54-16 54 0 64 10 72 4 74-8 88 8 86 32 96 28 102 16 108 44 96 62 88 98 50 98Z" },
      { fill: "#ffbe36", d: "M50 94Q18 94 13 62 6 52 10 42 18 46 20 40 20 24 30 14 34 24 40 22 46 12 54 4 56 18 66 20 74 16 78 12 78 28 82 40 88 42 91 38 94 52 87 62 82 94 50 94Z" },
      { fill: "#160d1c", d: "M20 48 12 66 22 68 20 84 32 82 36 96 46 88 50 100 54 88 64 96 68 82 80 84 78 68 88 66 80 48Z" },
      { fill: "#eaa269", d: "M22 48Q22 18 50 18 78 18 78 48L74 64 60 72H40L26 64Z" },
      { fill: "#a8573a", d: "M50 18Q78 18 78 48L74 64 60 72H50Z", opacity: ".5" },
      { fill: "#fff6d8", d: "M29 52A8 8 0 1 1 45 52 8 8 0 1 1 29 52ZM55 52A8 8 0 1 1 71 52 8 8 0 1 1 55 52Z" },
      { fill: "#160d1c", d: "M37 53A3 3 0 1 1 43 53 3 3 0 1 1 37 53ZM57 53A3 3 0 1 1 63 53 3 3 0 1 1 57 53ZM18 32 34 36 49 48 47 54 32 47 22 46ZM82 32 66 36 51 48 53 54 68 47 78 46Z" },
      { fill: "#160d1c", d: "M50 64 62 63 76 74 66 72 50 71 34 72 24 74 38 63Z" },
      { fill: "#7c1410", d: "M35 74H65Q64 88 50 88 36 88 35 74Z" },
      { fill: "#fff6d8", d: "M37 74H63L61 80H39ZM42 87 44 82H56L58 87Q50 90 42 87Z" },
    ],
    build: { leg: [32, 32], arm: [20, 20], spine: 20, neck: 10, chains: [], gap: 104, size: 1, hop: 52 },
    poses: {
      idle:   more({ roll: 0, sq: 1, jaw: 0.25, blow: 0 }, -8, -65, 0, 0, 30, -60, 0, 14, 0, -30, 0, -30, -60),
      coil:   more({ roll: -0.75, sq: 1.1, jaw: 0, blow: 0.2 }, -26, -65, 0, 0, 10, -60, 0, -4, 0, -48, 0, -50, -60),
      dash:   more({ roll: 4.7, sq: 0.93, jaw: 0.7, blow: 1 }, 4, -65, 0, 0, 40, -60, 0, 26, 0, -18, 0, -20, -60),
      strike: more({ roll: 6.55, sq: 1.12, jaw: 1, blow: 0.5 }, 14, -65, 0, 0, 50, -60, 0, 40, 0, -12, 0, -10, -60),
      follow: more({ roll: 6.4, sq: 1.05, jaw: 0.9, blow: 0 }, 13, -65, 0, 0, 50, -60, 0, 38, 0, -12, 0, -10, -60),
      hit:    more({ roll: -0.55, sq: 0.95, jaw: 0.8, blow: -0.35 }, -18, -67, 0, 0, 20, -60, 0, 6, 0, -40, 0, -40, -60),
      win:    more({ roll: -0.12, sq: 1, jaw: 1, blow: 0 }, -6, -65, 0, 0, 30, -60, 0, 16, 0, -28, 0, -28, -60),
      fall:   more({ roll: -6.5, sq: 1, jaw: 0.5, blow: 0 }, 0, -65, 0, 0, 20, -60, 0, 30, 0, -30, 0, -20, -60),
    },
    draw(c, S) {
      const { r, P } = S, now = calm() ? 0 : this.clock, down = fallen(this, r), wood = P.helm, dim = hexTint(wood, -0.42), gold = P.trim, skin = P.skin, sdim = hexTint(skin, -0.36), hair = "#1c1226";
      const flat = lerp(1, 0.5, down), big = this.state === "win" ? 1.25 : 1, live = 1 - down;
      c.save();
      if (this.state === "defeat") {                 // the wheel tips over and lies flat, face to the sky
        c.rotate(-r.tilt); c.translate(-54 * down + r.hx * (1 - down), -r.lift * down - 65 * flat - 9 * down - Math.sin(down * Math.PI) * 14); c.scale(1, flat);
      } else { c.scale(r.sq, 1 / r.sq); c.translate(r.hx, r.hy); }
      const lx = -46 * r.blow, ly = -15 + Math.abs(r.blow) * 9;
      if (live > 0.12) {
        fire(this, c, 57, 13, 31 * live * big, lx * live, ly * live, now, "#e23a16", 4);
        fire(this, c, 56, 13, 21 * live * big, lx * 0.7 * live, ly * 0.8 * live, now + 0.05, "#ff8a1f");
        fire(this, c, 56, 13, 12 * live * big, lx * 0.45 * live, ly * 0.6 * live, now + 0.1, "#ffd84a");
      }
      const roll = calm() ? 0 : r.roll, turn = roll + now * 0.7 * live, disc = (x, y, q, col) => { if (this.mode !== "ink") return; c.beginPath(); c.arc(x, y, q, 0, Math.PI * 2); c.fillStyle = col; c.fill(); };
      const ring = (q, col, w) => { if (this.mode !== "ink") return; c.beginPath(); c.arc(0, 0, q, 0, Math.PI * 2); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
      this.ball(c, lerp(-7, 0, down), lerp(1, 17, down), 60, dim);                                               // thickness of the wheel
      this.ball(c, 0, 0, 62, this.cel(-60, -20, 60, 20, dim, wood, 0.4));
      disc(0, 0, 46, down > 0.5 ? "#2a1626" : "#d93912"); disc(0, 0, 40, down > 0.5 ? "#3a2030" : "#ffab2c");
      this.at(c, 0, 0, turn, () => {
        for (let i = 0; i < 12; i++) this.at(c, 0, 0, i * Math.PI / 6, () => this.shape(c, [[24, -3.4], [47, -4], [47, 4], [24, 3.4]], i % 2 ? wood : hexTint(wood, 0.12), 3));
      });
      ring(46.5, INK, 4); ring(55, tint(wood, -0.55), 1.8);
      this.at(c, 0, 0, turn, () => {
        for (let i = 0; i < 6; i++) this.at(c, 0, 0, i * Math.PI / 3 + 0.26, () => {                                          // brass fittings
          this.shape(c, [[45, -9], [64, -11], [66, 0, 64, 11], [45, 9], [47, 0, 45, -9]], gold, 3.4);
          this.flat(c, [[46.5, 1], [64.5, 1], [63, 10], [46, 8]], tint(gold, -0.32));
          disc(55.5, -5, 1.9, INK); disc(55.5, 5, 1.9, INK); });
      });
      // the face rolls with the wheel, but rests upright
      this.at(c, 1, 0, roll, () => {
        c.scale(0.84, 0.84);
        const j = r.jaw * 9, w = Math.sin(now * 3) * 1.2 * live;
        this.shape(c, [[-29, -8], [-43, -16, -43, 0], [-41, 12, -28, 9]], sdim, 3.6); this.line(c, [[-32, -4], [-39, -6, -36, 4]], tint(skin, -0.62), 2);          // ear
        if (this.mode === "ink") { c.beginPath(); c.arc(-39, 15, 5, 0, Math.PI * 2); c.strokeStyle = INK; c.lineWidth = 5.4; c.stroke(); c.strokeStyle = gold; c.lineWidth = 2.8; c.stroke(); }
        // beard, blown apart like black flames
        this.shape(c, [[-32, -2], [-40, 14, -52, 17 + w], [-44, 22, -39, 21], [-42, 33, -50, 39 - w], [-38, 40, -31, 34], [-30, 46, -34, 55 + j * 0.4], [-22, 52, -17, 42], [-12, 52, -10, 63 + j * 0.6], [-2, 54, 2, 45], [8, 52, 14, 61 + j * 0.6 + w], [18, 50, 18, 41], [26, 46, 36, 50 + j * 0.4], [33, 40, 32, 33], [40, 34, 49, 31 + w], [42, 25, 38, 20], [44, 18, 49, 11], [40, 10, 35, -2]], hair);
        this.shape(c, [[-33, -6], [-36, -41, 1, -42], [38, -42, 36, -6], [35, 10, 27, 20], [10, 28, -8, 24], [-29, 18, -33, -6]], this.cel(-34, 0, 36, 0, sdim, skin, 0.37));
        this.flat(c, [[8, -39], [30, -36, 32, -12], [28, -26, 8, -39]], tint(skin, 0.42));                                       // shine on the bald head
        for (const [y, k] of [[-30, 11], [-24, 15]]) this.line(c, [[4 - k, y + 1], [6, y - 4, 7 + k, y]], tint(skin, -0.5), 2.2);
        this.flat(c, [[-30, 2], [-14, 8, -8, 24], [-29, 18, -33, -6]], hair); this.flat(c, [[36, -2], [30, 8, 26, 20], [35, 14, 36, -2]], hair);
        // jaws
        this.shape(c, [[-14, 21], [6, 15, 28, 20], [30, 30 + j, 20, 35 + j], [6, 40 + j, -7, 35 + j], [-15, 30 + j, -14, 21]], "#74120f", 3.4);
        this.flat(c, [[-11.5, 21], [6, 17, 25.6, 20.6], [24.6, 27], [6, 25, -10.6, 27]], "#fff3d2");
        this.flat(c, [[-7, 34 + j], [-6, 29 + j], [6, 32 + j, 20, 29 + j], [20, 34 + j], [6, 38 + j, -7, 34 + j]], "#f3dfb4");
        for (const x of [-6, 0, 6.4, 12.8, 19]) { this.line(c, [[x, 20], [x, 26]], "#74120f", 1.7); if (x > -5) this.line(c, [[x, 31 + j], [x, 35.4 + j]], "#74120f", 1.7); }
        this.flat(c, [[-10, 24], [-5, 24], [-8, 32]], "#fff3d2"); this.flat(c, [[20, 24], [25, 24], [23.6, 32]], "#fff3d2");
        // eyes
        for (const [x, q] of [[-10, 9], [22, 8.4]]) {
          if (out(this)) { this.line(c, [[x - 7, -4], [x, 2, x + 7, -4]], INK, 3); continue; }
          this.ball(c, x, -4, q, "#ffe27a", 3); disc(x + 2.6, -2.4, 3.5, "#c2210c"); disc(x + 2.9, -2.2, 1.9, INK);
        }
        this.shape(c, [[2, -8], [2, 2, -4, 7], [-7, 16, 3, 16], [7, 19, 13, 16], [21, 15, 17, 7], [13, 2, 12, -8]], this.cel(-6, 0, 19, 0, tint(skin, -0.2), hexTint(skin, 0.12), 0.45), 3);
        this.flat(c, [[-1, 13], [4, 11], [5, 15]], INK); this.flat(c, [[15.6, 13], [11, 11], [10.4, 15]], INK);
        // moustache and brows
        this.shape(c, [[6, 16], [-6, 13, -20, 19], [-28, 22, -34, 16], [-32, 29, -19, 28], [-6, 27, 6, 20], [16, 26, 26, 26], [37, 27, 40, 15], [34, 20, 28, 18], [18, 13, 6, 16]], hair, 2.8);
        this.shape(c, [[4, -3], [-5, -10], [-19, -13], [-27, -8], [-26, -15], [-35, -18], [-27, -23], [-33, -31], [-18, -26], [-4, -21, 5, -10]], hair, 2.8);
        this.shape(c, [[9, -3], [17, -10], [28, -12], [34, -8], [34, -14], [42, -17], [35, -21], [40, -29], [27, -25], [15, -20, 9, -10]], hair, 2.8);
        this.line(c, [[4, -14], [6, -9], [5, -4]], tint(skin, -0.55), 2.4); this.line(c, [[9.5, -14], [8, -9], [9, -4]], tint(skin, -0.55), 2.4);
      });
      c.restore();
      if (down > 0.97) {                    // a last thread of smoke
        const s = Math.sin(now * 2) * 5;
        c.save(); c.rotate(-r.tilt); this.line(c, [[-20, -48], [-12, -60, -22 + s, -72], [-32 + s, -84, -22 - s, -98]], "#cdb6ba", 4.5); this.line(c, [[-88, -42], [-82, -52, -90 + s, -62], [-98, -70, -92 - s, -80]], "#a88f9a", 4); c.restore();
      }
    },
  });

  /* ===== Ushi-oni: bull skull and shoulders in front, spider behind ===== */
  defineFoe({
    id: "ushioni", level: "n2", temper: "heavy", name: "牛鬼", sub: "USHI-ONI · THE OX DEMON", call: "IT", size: 1.08,
    intro: "The smell of smoke has drawn the ox demon up from the sea. It breathes poison, empties villages, and lowers its horns to nobody, except to take aim.",
    colors: { foe: "#bd76f5", deep: "#4c2070", glow: "#f0d2ff", slab: "#38144f", under: "#7a3a22", name: "#f6e6c2" },
    palette: { robe: "#6a4034", trim: "#e6b04a", skin: "#8d5a45", helm: "#2b1a22", crest: "#c77bff", cloth: "#7a2fb0" },
    crest: [
      { fill: "#f4e6c4", d: "M34 34Q2 38-4 6-6-8 4-18 4 4 20 12 32 16 42 24ZM66 34Q98 38 104 6 106-8 96-18 96 4 80 12 68 16 58 24Z" },
      { fill: "#8d5f3e", d: "M34 34Q2 38-4 6 6 26 26 24L40 26ZM66 34Q98 38 104 6 94 26 74 24L60 26Z" },
      { fill: "#24141c", d: "M50 12 40 20 30 16 28 28 8 34 16 46 26 46 30 66 34 88 50 96 66 88 70 66 74 46 84 46 92 34 72 28 70 16 60 20Z" },
      { fill: "#80503f", d: "M30 34Q38 22 50 22 62 22 70 34L66 60 64 80Q50 90 36 80L34 60Z" },
      { fill: "#4a2a2a", d: "M50 22Q62 22 70 34L66 60 64 80Q57 86 50 86Z", opacity: ".7" },
      { fill: "#160d1c", d: "M27 34 48 46 47 56 29 48ZM73 34 52 46 53 56 71 48Z" },
      { fill: "#e6a4ff", d: "M31 44 46 50 42 55 34 52ZM69 44 54 50 58 55 66 52Z" },
      { fill: "#b58a72", d: "M34 66Q50 58 66 66L68 78Q60 88 50 88 40 88 32 78Z" },
      { fill: "#160d1c", d: "M37 70Q44 66 46 73 42 78 37 75ZM63 70Q56 66 54 73 58 78 63 75Z" },
      { fill: "none", stroke: "#f0bc4e", "stroke-width": "4.5", d: "M43 76Q40 94 50 95 60 94 57 76" },
    ],
    build: { leg: [40, 40], arm: [34, 38], spine: 48, neck: 8, chains: [], gap: 146, size: 1, hop: 16 },
    poses: {
      idle:   more({ nx: 0, ny: 0, jaw: 0.2 }, -26, -62, 0.95, -0.06, 40, 0, 0, 44, 0, -66, 0, 58, 0),
      coil:   more({ nx: 0, ny: 4, jaw: 0 }, -44, -56, 1.0, 0.3, 26, -5, 0, 38, 0, -72, 0, 50, 0),
      dash:   more({ nx: 2, ny: 12, jaw: 0.4 }, -10, -62, 1.12, 0.92, 48, -26, 0, 52, -4, -60, -8, 14, -14),
      strike: more({ nx: 14, ny: 14, jaw: 0.7 }, -2, -58, 1.2, 0.95, 54, 0, 0, 56, 0, -62, 0, 30, 0),
      follow: more({ nx: 10, ny: -12, jaw: 1 }, 0, -62, 0.86, -0.3, 54, 0, 0, 56, 0, -62, 0, 34, 0),
      hit:    more({ nx: -14, ny: -14, jaw: 0.9 }, -34, -60, 0.62, -0.5, 36, -30, 0, 36, -4, -72, 0, 58, -46),
      win:    more({ nx: 0, ny: -12, jaw: 1 }, -26, -66, 0.8, -0.38, 42, 0, 0, 44, 0, -66, 0, 58, 0),
      fall:   more({ nx: 0, ny: 0, jaw: 0.1 }, -20, -40, 1.2, 0.2, 60, 0, 0, 40, 0, -40, 0, 66, 0),
    },
    draw(c, S) {
      const { r, P, B } = S, fur = P.robe, dim = hexTint(fur, -0.42), pitch = hexTint(fur, -0.62), now = calm() ? 0 : this.clock, down = fallen(this, r), horn = "#f4e6c4", shell = "#5b2f52", shellDim = hexTint(shell, -0.42);
      c.save();
      if (this.state === "defeat") { c.rotate(-r.tilt); c.translate(-46 * down, -r.lift * down); }               // it breaks down on its belly, legs spread
      const hip = [r.hx, lerp(r.hy, -36, down)], tor = lerp(r.torso, 1.5, down);
      const sh = [hip[0] + Math.sin(tor) * B.spine, hip[1] - Math.cos(tor) * B.spine], hd = [sh[0] + 25 + r.nx + 6 * down, lerp(sh[1] + 11 + r.ny, -28, down)], ha = lerp(r.head, -0.55, down);
      // spider leg: hairy, with a hooked claw at its end
      const spider = (a, foot, knee, dead, deadKnee, w, col, shade) => {
        const kn = lerp2([a[0] + knee[0], a[1] + knee[1]], deadKnee, down), ft = lerp2(foot, dead, down), s = -1, an = lerp2(kn, ft, 0.8);
        this.shape(c, [[an[0] - w * 0.7, an[1]], [an[0] + s * w * 1.3, lerp(an[1], ft[1], 0.7), ft[0] + s * 5, ft[1]], [ft[0] - s * w * 0.3, lerp(an[1], ft[1], 0.8), an[0] + w * 0.7, an[1]]], horn, 3.4);
        tube(this, c, [kn, [lerp(kn[0], an[0], 0.5) - 7, lerp(kn[1], an[1], 0.5)], an], [w * 0.95, w * 1.05, w * 0.55], col, shade); tube(this, c, [a, lerp2(a, kn, 0.55), kn], [w * 1.3, w * 1.35, w * 0.95], col, shade);
        const L = Math.hypot(an[0] - kn[0], an[1] - kn[1]) || 1, ux = (an[0] - kn[0]) / L, uy = (an[1] - kn[1]) / L;
        for (const e of [0.18, 0.4, 0.62]) { const p = lerp2(kn, an, e); const q = p[0] - Math.sin(e * Math.PI) * 5; this.line(c, [[q - uy * w * 0.8, p[1] + ux * w * 0.8], [q + uy * w * 0.8, p[1] - ux * w * 0.8]], tint(shell, -0.7), 2.2); }
        const o = [-0.6, -0.8];
        this.shape(c, [[kn[0] - w, kn[1] + 2], [kn[0] + o[0] * w * 2.3, kn[1] + o[1] * w * 2.3], [kn[0] + w, kn[1] + 2]], col, 3.4); this.ball(c, kn[0], kn[1], w * 0.95, col, 0.1);
      };
      // forelimb: a bull's shoulder, a claw where the hoof should be
      const fore = (x, to, col, shade, k, dead) => {
        const a = [sh[0] + x, sh[1] + 20 - 4 * down], h0 = lerp2(to, dead, down), d = Math.hypot(h0[0] - a[0], h0[1] - 10 - a[1]), m = Math.min(1, 71 / d), h = [lerp(a[0], h0[0], m), lerp(a[1], h0[1] - 10, m)], el = joint(a[0], a[1], h[0], h[1], B.arm[0], B.arm[1], 1); el[1] = Math.min(el[1], -14);
        for (const [dx, l] of [[-7, 11], [1, 15], [9, 17]]) this.shape(c, [[h[0] + (dx - 3.5) * k, h[1] + 1], [h[0] + (dx + l * 0.9) * k, h[1] - 1, h[0] + (dx + l) * k, h[1] + 10], [h[0] + (dx + l * 0.3) * k, h[1] + 7, h[0] + (dx - 3) * k, h[1] + 7]], horn, 3.2);
        this.limb(c, el, h, 13 * k, 10.5 * k, col, 1.15);
        const ang = Math.atan2(h[1] - el[1], h[0] - el[0]);
        this.at(c, el[0], el[1], ang, () => { const L = Math.hypot(h[0] - el[0], h[1] - el[1]); this.shape(c, [[L - 17, -12 * k], [L - 1, -12 * k], [L + 4, 0, L - 1, 12 * k], [L - 14, 12 * k], [L - 22, 18 * k], [L - 21, 9 * k], [L - 30, 7 * k], [L - 20, 1], [L - 29, -5 * k], [L - 18, -6 * k]], shade, 3.4); });
        this.limb(c, a, el, 19 * k, 13.5 * k, col, 1.06);
        this.at(c, a[0], a[1], Math.atan2(el[1] - a[1], el[0] - a[0]), () => {                       // shaggy hair on the upper arm
          for (const [u, v] of [[-7, -9], [5, -13], [2, -3], [14, -7]]) this.line(c, [[u, v], [u + 7, v - 1, u + 11, v + 3]], tint(col, 0.28), 2.6);
          if (down < 0.5) this.shape(c, [[24, 12 * k], [30, 20 * k], [34, 12 * k], [42, 18 * k], [41, 8 * k]], shade, 3.2); });
      };
      const F = r.fx, K = r.bx, y0 = hip[1] - 4;
      spider([hip[0] - 4, y0], [K + 6, r.by], [-22, -58], [-76, 0], [-54, -58], 7, shellDim, null); spider([hip[0] + 12, y0], [K + 46, r.by], [-14, -30], [16, 0], [6, -40], 7, shellDim, null);
      fore(8, [r.ox, r.oy], dim, pitch, 0.94, [70, 0]);
      // tail with a tuft
      const sway = Math.sin(now * 1.8) * 5, tl = down ? [[hip[0] - 22, hip[1]], [hip[0] - 46, lerp(-70, -14, down)], [hip[0] - 62, lerp(-40, -7, down)]] : [[hip[0] - 22, hip[1] - 8], [hip[0] - 46, hip[1] - 14], [hip[0] - 50 + sway * 0.5, hip[1] + 14], [hip[0] - 40 + sway, hip[1] + 34]];
      tube(this, c, tl, tl.map((_, i) => 4.5 - i * 0.6), dim, null, 3.6); const te = tl[tl.length - 1]; this.shape(c, [[te[0] - 5, te[1] - 5], [te[0] - 12, te[1] + 6 - 6 * down], [te[0] - 5, te[1] + 5 - 4 * down], [te[0] - 4, te[1] + 15 - 14 * down], [te[0] + 3, te[1] + 5 - 4 * down], [te[0] + 9, te[1] + 9 - 8 * down], [te[0] + 5, te[1] - 5]], pitch, 3.4);
      // body: rump, hump, ragged fur below
      this.at(c, hip[0], hip[1], tor - Math.PI / 2, () => {
        this.shape(c, [[-30, 6], [-38, -20, -16, -32], [4, -42, 20, -46], [34, -62, 60, -48], [78, -36, 76, -8], [76, 14, 64, 26], [58, 36], [53, 27], [46, 38], [40, 28], [31, 39], [25, 29], [15, 37], [10, 27], [-1, 34], [-5, 25], [-17, 27], [-16, 19], [-28, 18], [-30, 6]], this.cel(10, -50, 18, 34, fur, dim, 0.5));
        for (const [x, y, k] of [[-8, -24, 0.9], [14, -33, 1.1], [38, -42, 1.2]]) this.flat(c, [[x - 9 * k, y - 4], [x + 3 * k, y - 7 * k], [x + 9 * k, y + 2], [x + 3 * k, y + 16 * k], [x + 1 * k, y + 4 * k]], P.cloth);           // poison marks
        for (const [x, y] of [[2, 4], [20, -4], [34, 12], [12, 16]]) this.line(c, [[x, y], [x + 3, y + 5, x + 1, y + 10]], pitch, 2.4);
      });
      spider([hip[0] - 14, y0 + 8], [K - 16, r.by], [-30, -36], [-98, 0], [-70, -46], 8.4, shell, shellDim); spider([hip[0] + 6, y0 + 10], [K + 22, r.by], [-22, -46], [-50, 0], [-32, -58], 8.8, shell, shellDim);
      // mane behind the head
      this.at(c, hd[0], hd[1], ha * 0.6 * (1 - down), () => this.shape(c, down > 0.6 ? [[14, -30], [2, -44], [-4, -34], [-18, -46], [-20, -32], [-38, -36], [-33, -20], [-50, -16], [-38, -5], [-50, 6], [-35, 10], [-38, 24], [14, 24]] : [[14, -30], [2, -44], [-4, -34], [-18, -46], [-20, -32], [-38, -36], [-33, -20], [-50, -16], [-38, -5], [-50, 6], [-35, 10], [-42, 25], [-27, 22], [-27, 38], [-14, 29], [-7, 42], [2, 28], [14, 20]], this.cel(-40, 0, 14, 0, pitch, dim, 0.62)));
      // skull
      this.at(c, hd[0], hd[1], ha, () => {
        const j = r.jaw * 11, hornOf = (pts, ws) => { tube(this, c, spline(pts, 8), ws, horn, "#b98a5a", 4, 0.05); };
        this.shape(c, [[-14, -14], [-30, -20, -38, -9], [-30, 1, -15, -3]], dim, 3.6); this.flat(c, [[-18, -11], [-28, -14, -33, -9], [-26, -5, -17, -7]], "#a4647a");                 // ears
        hornOf([[-10, -21], [-34, -25], [-46, -44], [-38, -74]], [10.5, 10.5, 10, 9, 7.6, 5.6, 3.2, 0.4]);
        this.shape(c, [[0, 14], [12, 20, 26, 17], [30, 24 + j, 26, 34 + j], [17, 43 + j, 6, 36 + j], [-2, 26 + j * 0.6, 0, 14]], this.cel(-4, 0, 30, 0, pitch, dim, 0.4));                     // lower jaw
        this.flat(c, [[4, 20], [14, 24, 26, 20], [25, 27 + j], [16, 32 + j, 7, 27 + j]], "#5c123c");
        if (r.jaw > 0.12) { this.flat(c, [[7, 30 + j], [9, 20 + j], [13, 31 + j]], horn); this.flat(c, [[25.6, 28 + j], [23.4, 18 + j], [20, 30 + j]], horn); }
        this.shape(c, [[-19, -12], [-18, -29, 3, -29], [25, -29, 26, -12], [27, 0, 33, 8], [38, 20, 28, 26], [16, 31, 4, 26], [-3, 20, -8, 8], [-20, 2, -19, -12]], this.cel(-19, 0, 34, 0, dim, P.skin, 0.4));
        this.shape(c, [[1, 9], [14, 2, 31, 7], [38, 18, 29, 26], [16, 31, 4, 26], [-3, 18, 1, 9]], this.cel(-2, 0, 35, 0, "#8a6152", "#c19a80", 0.4), 3);                                               // muzzle
        this.flat(c, [[5, 26], [7, 33], [11, 27.6]], horn); this.flat(c, [[30, 25], [29.6, 32], [25, 27.4]], horn);
        this.flat(c, [[4, 15], [9, 9, 13, 16], [10, 22, 5, 20]], INK); this.flat(c, [[31.6, 13], [27, 8, 23, 15], [26, 21, 31, 18]], INK); this.flat(c, [[6, 16.6], [9, 13, 11, 17], [9, 19.6, 6.6, 19]], P.crest); this.flat(c, [[30, 14], [27, 11.6, 25, 15.6], [27, 18, 29.6, 17]], P.crest);
        if (this.mode === "ink") { c.beginPath(); c.arc(18.6, 23, 8.4, -0.1, Math.PI + 0.1); c.strokeStyle = INK; c.lineWidth = 7; c.stroke(); c.strokeStyle = P.trim; c.lineWidth = 3.8; c.stroke(); }     // nose ring
        this.shape(c, [[-15, -26], [-9, -37], [-3, -29], [4, -39], [9, -29], [17, -36], [19, -25], [10, -15], [6, -5], [0, -15]], pitch, 3.2);                                                             // forelock
        hornOf([[17, -23], [42, -28], [54, -48], [44, -80]], [11.5, 11.5, 11, 10, 8.4, 6.2, 3.4, 0.4]);
        this.flat(c, [[-16, -13], [4, -4], [5, 1], [-3, 0], [-15, -7]], INK); this.flat(c, [[27, -14], [12, -4], [12, 1], [18, 0], [27, -8]], INK);
        if (out(this)) { this.line(c, [[-12, -3], [-6, 1, 0, 0]], INK, 2.6); this.line(c, [[14, 0], [20, 1, 25, -4]], INK, 2.6); }
        else {
          this.flat(c, [[-13, -7], [2, -0.6], [-2, 5, -10, 1]], "#e6a4ff"); this.flat(c, [[25.6, -7.6], [13.6, -0.6], [18, 5, 24, 0]], "#e6a4ff");
          this.flat(c, [[-7, -3], [-2, -1], [-3, 2]], "#fff"); this.flat(c, [[21, -4], [17, -1], [18.6, 1.6]], "#fff");
        }
        this.line(c, [[-6, 6], [0, 8, 2, 13]], tint(fur, -0.7), 2.2);
      });
      // breath of poison
      if (!out(this) && this.state !== "hit") {
        const mz = [hd[0] + Math.cos(ha) * 31 - Math.sin(ha) * 19, hd[1] + Math.sin(ha) * 31 + Math.cos(ha) * 19], puffs = 6, big = 7 + r.jaw * 4;
        for (let pass = 0; pass < 3; pass++) for (let i = 0; i < puffs; i++) {        // outlines first, so that the puffs melt into one cloud
          const p = (now * 0.55 + 0.3 + i / puffs) % 1, q = Math.sin(Math.PI * Math.pow(p, 0.7)) * big * (1 - down); if (q < 1.6) continue;
          const x = mz[0] + 3 + p * 25, y = mz[1] + 2 - p * p * 36 + Math.sin(i * 2.1) * 5;
          if (!pass) this.ball(c, x, y, q, "#8b3fc4", 3.6); else if (this.mode === "ink") { c.beginPath(); c.arc(x + (pass - 1) * q * 0.2, y - (pass - 1) * q * 0.25, q * (pass > 1 ? 0.6 : 1), 0, Math.PI * 2); c.fillStyle = pass > 1 ? P.crest : "#8b3fc4"; c.fill(); }
        }
      }
      fore(-10, [r.wx - 6, r.wy], fur, pitch, 1.08, [44, 0]);
      c.restore();
    },
  });

  /* ===== Ōmukade: the armoured centipede, rearing up in an S ===== */
  defineFoe({
    id: "mukade", level: "n2", temper: "steady", name: "百足", sub: "ŌMUKADE · THE GIANT CENTIPEDE", call: "IT", size: 1.06,
    intro: "Even dragons once begged a hero to deal with this one. It has wound itself seven times round a mountain; a burning castle is merely somewhere warm to wait.",
    colors: { foe: "#ffc42e", deep: "#7d4a00", glow: "#fff0b0", slab: "#123c3e", under: "#c9431a", name: "#ffe08a" },
    palette: { robe: "#2b6266", trim: "#f0b030", skin: "#d8361f", helm: "#143338", crest: "#ffd23e", cloth: "#f58220" },
    crest: [
      { fill: "none", stroke: "#f58220", "stroke-width": "6", d: "M34 24Q18 8 22-16M66 24Q82 8 78-16" },
      { fill: "#2b6266", d: "M20 20Q50-10 80 20L84 40H16Z" },
      { fill: "none", stroke: "#f0b030", "stroke-width": "4", d: "M20 24Q50-2 80 24" },
      { fill: "#ff9a26", d: "M24 58Q0 64 6 88 16 100 42 98 26 88 34 70ZM76 58Q100 64 94 88 84 100 58 98 74 88 66 70Z" },
      { fill: "#26121c", d: "M12 92Q22 100 42 98 32 92 28 85ZM88 92Q78 100 58 98 68 92 72 85Z" },
      { fill: "#dc3a22", d: "M50 14Q80 14 82 40 82 58 68 70L56 80H44L32 70Q18 58 18 40 20 14 50 14Z" },
      { fill: "#8a1a18", d: "M50 14Q80 14 82 40 82 58 68 70L56 80H50Z", opacity: ".6" },
      { fill: "#26121c", d: "M20 34 47 52 45 64 24 52ZM80 34 53 52 55 64 76 52Z" },
      { fill: "#ffe04a", d: "M25 46 43 57 38 63 29 57ZM75 46 57 57 62 63 71 57Z" },
      { fill: "#f0b030", d: "M50 16 58 34 50 50 42 34Z" },
      { fill: "#fff3d2", d: "M42 72H49L46 86ZM58 72H51L54 86Z" },
    ],
    build: { leg: [40, 40], arm: [20, 20], spine: 40, neck: 10, chains: [], gap: 128, size: 1, hop: 4 },
    /* hip: the bend at the back · other hand: the bend above it · weapon hand: the head · front foot: where it leaves the ground */
    poses: {
      idle:   more({ open: 0.4 }, -30, -66, 0, 0, 30, -128, 0.85, 26, 0, -66, 0, -14, -124),
      coil:   more({ open: 0.1 }, -26, -58, 0, 0, -20, -148, 0.35, 28, 0, -66, 0, -58, -112),
      dash:   more({ open: 1 }, -28, -78, 0, 0, 44, -148, 0.35, 30, 0, -62, 0, -12, -138),
      strike: more({ open: 0.55 }, -20, -74, 0, 0, 92, -72, 1.02, 34, 0, -62, 0, 38, -124),
      follow: more({ open: 0 }, -16, -66, 0, 0, 92, -50, 1.12, 36, 0, -62, 0, 46, -104),
      hit:    more({ open: 1 }, -22, -60, 0, 0, -8, -146, -0.35, 26, 0, -68, 0, -56, -116),
      win:    more({ open: 1 }, -30, -70, 0, 0, 24, -146, 0.35, 26, 0, -66, 0, -26, -132),
      fall:   more({ open: 0 }, -30, -60, 0, 0, -10, -130, -0.4, 26, 0, -68, 0, -50, -110),
    },
    draw(c, S) {
      const { r, P } = S, now = calm() ? 0 : this.clock, down = fallen(this, r), plate = P.robe, dim = hexTint(plate, -0.46), leg = P.cloth, legDim = hexTint(leg, -0.36), gold = P.trim;
      const w = Math.sin(now * 1.5) * 2.5 * (this.state === "idle" || this.state === "win" ? 1 : 0), D = (p, q) => lerp2(p, q, down);
      c.save();
      if (this.state === "defeat") { c.rotate(-r.tilt); c.translate(0, -r.lift * down); }                       // it drops in loose coils, not like a plank
      const head = D([r.wx + w, r.wy], [-104, -32]), ha = lerp(r.wa, 3.05, down);
      const back = [head[0] - Math.cos(ha) * 16, head[1] - Math.sin(ha) * 16];
      const N = 18, pts = spline([D([r.bx - 4, -9], [44, -8]), D([(r.bx + r.fx) / 2 - 8, -14], [16, -15]), D([r.fx, -24], [-14, -50]), D([r.hx, r.hy], [-42, -18]), D([r.ox + w * 0.6, r.oy], [-74, -52]), back], N);
      const half = [6, 8.5, 11, 13, 14.5, 15.5, 16.5, 17, 17.5, 18, 18, 18, 18, 17.5, 17, 16.5, 16, 15];
      const step = Math.hypot(pts[8][0] - pts[7][0], pts[8][1] - pts[7][1]), run = this.state === "attack" ? 3 : 1;
      for (let i = 0; i < N; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), h = half[i], lit = -0.8 * Math.sin(ang) - 0.6 * Math.cos(ang) > 0 ? 1 : -1;
        this.at(c, pts[i][0], pts[i][1], ang, () => {
          for (const s of [-lit, lit]) {                       // a pair of legs, then the plate over them
            const rip = Math.sin(now * 4 * run - i * 0.9 + (s > 0 ? 0 : 1.5)) * 4 * (1 - down), col = s === lit ? leg : legDim;
            if (i === 0) { tube(this, c, [[0, s * 3], [-14, s * 9], [-26, s * 7 + rip * 0.5]], [3.4, 2.8, 0.5], col, null, 3); continue; }
            // no leg goes into the ground
            const wy = (x, y) => pts[i][1] + Math.sin(ang) * x + Math.cos(ang) * y, reach = Math.min(20, h + 6), tip = [-5 + rip, s * (h + reach)], over = wy(tip[0], tip[1]) + 1;
            if (over > 0 && Math.abs(Math.cos(ang)) > 0.3) tip[1] -= over / Math.cos(ang);
            const kn = [5 + rip * 0.5, s * (h + reach * 0.45)]; if (Math.abs(tip[1]) < Math.abs(kn[1])) kn[1] = (tip[1] + s * h) / 2;
            tube(this, c, [[0, s * h * 0.7], kn, tip], [4.6, 3.8, 0.6], col, null, 3.2);
            this.flat(c, [[lerp(kn[0], tip[0], 0.5) - 1.8, lerp(kn[1], tip[1], 0.5)], [lerp(kn[0], tip[0], 0.5) + 2, lerp(kn[1], tip[1], 0.5)], tip], "#3a1420");
          }
          c.scale(clamp(step / 17, 0.85, 1.35), 1);
          this.shape(c, [[-13, -h * 0.86], [-2, -h * 1.12, 9, -h * 0.96], [14, 0, 9, h * 0.96], [-2, h * 1.12, -13, h * 0.86], [-9, 0, -13, -h * 0.86]], lit > 0 ? this.cel(0, -h, 0, h, dim, plate, 0.46) : this.cel(0, -h, 0, h, plate, dim, 0.54), 3.8);
          this.line(c, [[-8.6, -h * 0.84], [-4.6, 0, -8.6, h * 0.84]], gold, 2.6);
          this.line(c, [[-1, lit * h * 0.8], [3, lit * h * 0.62, 3, lit * h * 0.34]], tint(plate, 0.45), 2.4);
          this.flat(c, [[-1, -3.4], [4, 0], [-1, 3.4], [-6, 0]], gold);
        });
      }
      this.at(c, head[0], head[1], ha, () => {
        const red = P.skin, deep = hexTint(red, -0.42), o = r.open * 9, sw = Math.sin(now * 2.3) * 4;
        for (const s of [1, -1]) {
          tube(this, c, spline([[10, s * 13], [30, s * 32], [lerp(18 + sw * s * 0.6, 34, down), s * 54 * (s < 0 ? 1 - down * 0.6 : 1)], [lerp(-10 + sw, 44, down), s * 66 * (s < 0 ? 1 - down * 0.62 : 1)]], 9), [3.6, 3.4, 3.2, 3, 2.7, 2.3, 1.9, 1.4, 0.5], s > 0 ? legDim : leg, null, 3);                 // feelers
          this.shape(c, [[8, s * 15], [22, s * (30 + o), 38, s * (22 + o)], [50, s * (14 + o), 51, s * (1 + o * 0.8)], [42, s * (8 + o), 34, s * (10 + o * 0.8)], [27, s * 13, 20, s * 5]], s > 0 ? "#c8551a" : "#ff9a26", 3.8);      // jaws
          this.flat(c, [[41, s * (19.6 + o)], [49, s * (13 + o), 50.4, s * (3 + o * 0.8)], [43, s * (8.6 + o), 39, s * (9.6 + o)]], "#3a1420");
        }
        this.flat(c, [[22, -4], [33, -3], [23, 0]], "#fff3d2"); this.flat(c, [[22, 4], [33, 3], [23, 0]], "#fff3d2");
        this.shape(c, [[-20, -15], [-15, -26, 2, -24], [20, -21, 27, -8], [30, 0, 27, 8], [20, 21, 2, 24], [-15, 26, -20, 15], [-14, 0, -20, -15]], this.cel(0, -24, 0, 24, red, deep, 0.54));
        this.shape(c, [[-20, -14], [-11, -16, -8, -10], [-4, 0, -8, 10], [-11, 16, -20, 14], [-14, 0, -20, -14]], this.cel(0, -14, 0, 14, plate, dim, 0.54), 3);
        this.shape(c, [[-10, -4.6], [3, -5], [13, 0], [3, 5], [-10, 4.6]], gold, 3);
        this.flat(c, [[-6, -11], [-2, -20, 6, -20], [0, -17, -3, -10]], tint(red, 0.42));
        this.line(c, [[24, -5], [27, 0, 24, 5]], tint(red, -0.6), 2.2);
        for (const s of [1, -1]) {
          this.flat(c, [[-3, s * 22], [3, s * 11], [15, s * 3.6], [21, s * 5], [17, s * 15], [8, s * 21]], INK);
          if (out(this)) this.line(c, [[6, s * 17], [13, s * 13, 16, s * 7]], gold, 2.4);
          else { this.flat(c, [[4, s * 18.6], [7, s * 12], [18, s * 6], [15.6, s * 14, 4, s * 18.6]], P.crest); this.flat(c, [[10, s * 14.6], [11, s * 10.6], [14.6, s * 8.6], [14, s * 12.6]], "#a3170f"); }
        }
      });
      c.restore();
    },
  });

  /* ===== Ochimusha: the ghost of a warrior who ran, with half a spear ===== */
  defineFoe({
    id: "musha", level: "n2", temper: "steady", name: "武者", sub: "OCHIMUSHA · THE FALLEN WARRIOR", call: "HIM", size: 1.08,
    intro: "On the night the castle fell, he ran. Every night since, he has come back to do it properly: no helmet, no lord, most of a spear, and nothing left to lose.",
    colors: { foe: "#a9b9ff", deep: "#38447f", glow: "#eaf0ff", slab: "#232a55", under: "#8d9ab8", name: "#eef3ff" },
    palette: { robe: "#33405f", trim: "#a32a3c", skin: "#cfe0ea", helm: "#c3cad6", crest: "#8fd0ff", cloth: "#1d5a63" },
    crest: [
      { fill: "#8fc4ff", d: "M4 88Q-8 58 8 36 6 52 14 54 10 26 28 6 28 20 34 22 42 4 56-14 56 4 66 14 74 8 74-4 92 20 87 54 95 50 94 38 108 62 96 88Z" },
      { fill: "#e6f5ff", d: "M14 88Q6 66 16 52 20 60 24 56 22 34 36 20 40 28 46 24 50 14 54 8 58 22 68 26 80 36 78 56 82 58 86 52 94 70 86 88Z" },
      { fill: "#191424", d: "M50 20Q22 18 20 48L10 98 24 90 32 100 38 84H62L68 100 76 90 90 98 80 48Q78 18 50 20Z" },
      { fill: "#d6e6ee", d: "M28 46Q26 20 50 20 74 20 72 46L68 70Q60 86 50 86 40 86 32 70Z" },
      { fill: "#8a9fb6", d: "M50 20Q74 20 72 46L68 70Q60 86 50 86Z", opacity: ".7" },
      { fill: "#191424", d: "M28 30Q20 52 28 78L36 70 32 52 38 36ZM72 30Q80 52 72 78L66 66 69 50 62 36Z" },
      { fill: "#191424", d: "M32 44 48 50 47 62 36 60ZM68 44 52 50 53 62 64 60Z" },
      { fill: "#6fc0ff", d: "M36 54A5 5 0 1 1 46 54 5 5 0 1 1 36 54ZM54 54A5 5 0 1 1 64 54 5 5 0 1 1 54 54Z" },
      { fill: "#ffffff", d: "M39 54A2.4 2.4 0 1 1 44 54 2.4 2.4 0 1 1 39 54ZM56 54A2.4 2.4 0 1 1 61 54 2.4 2.4 0 1 1 56 54Z" },
      { fill: "#191424", d: "M40 74Q50 67 60 74L57 78Q50 74 43 78Z" },
      { fill: "#a32a3c", d: "M28 33Q50 24 72 33V41Q50 32 28 41Z" },
    ],
    build: { leg: [34, 36], arm: [27, 28], spine: 48, neck: 16, chains: [[1.42, -8, 9, 9, 0.5], [1.34, -11, 8, 9, 0.8]], gap: 134, size: 1, hop: 12, drop: [40, -9, 0.06] },
    poses: {
      idle:   pose(-14, -62, 0.36, -0.02, 28, -76, -0.32, 28, 0, -38, 0, 0, 0),
      coil:   pose(-26, -52, 0.02, 0.12, 4, -76, -0.04, 26, 0, -50, 0, 0, 0),
      dash:   pose(8, -56, 0.66, -0.35, 16, -76, 0, 48, -8, -56, -10, 0, 0),
      strike: pose(10, -50, 0.7, -0.4, 80, -66, -0.04, 58, 0, -60, 0, 0, 0),
      follow: pose(14, -47, 0.8, -0.45, 84, -60, -0.02, 60, 0, -60, 0, 0, 0),
      hit:    pose(-18, -56, -0.42, -0.28, 14, -98, -0.95, 30, -6, -42, 0, -44, -104),
      win:    pose(-4, -68, -0.04, 0.02, 32, -104, -1.42, 18, 0, -24, 0, -34, -60),
      fall:   pose(0, -62, 0.02, -0.1, 20, -84, 0, 14, -4, 0, 0, 24, -126),
    },
    draw(c, S) {
      const { r, P, B } = S, now = calm() ? 0 : this.clock, down = fallen(this, r), white = P.helm, grey = hexTint(white, -0.46), lace = P.trim, laceDim = hexTint(lace, -0.4), cloth = P.robe, cdim = hexTint(cloth, -0.42), hair = "#2b2542", live = 1 - down;
      const one = this.state === "win" || this.state === "hit" || !this.holds(), ax = Math.cos(r.wa), ay = Math.sin(r.wa);
      const ghost = (x, y, a, l, w, k) => this.at(c, x, y, a, () => {                                                   // a tongue of ghost fire along +x
        const s = Math.sin(now * 5 + k) * w * 0.35;
        this.shape(c, [[-w * 0.7, 0], [-w * 0.6, -w * 1.1, l * 0.22, -w * 0.9], [l * 0.62, -w * 0.5, l, s + w * 0.9], [l * 0.86, w * 0.1 + s, l * 0.58, w * 0.62], [l * 0.7, w * 0.9, l * 0.74, w * 1.7 + s], [l * 0.42, w * 0.8, l * 0.3, w * 0.95], [l * 0.05, w * 1.1, -w * 0.7, 0]], "#5fa8f2", 3.4);
        this.flat(c, [[-w * 0.3, 0], [0, -w * 0.6, l * 0.3, -w * 0.5], [l * 0.5, -w * 0.3, l * 0.78, s * 0.8 + w * 0.36], [l * 0.35, w * 0.4, -w * 0.3, 0]], "#d8f1ff"); });
      const arrow = (x, y, a, l) => this.at(c, x, y, a, () => {
        this.shape(c, [[0, -1.2], [l, -1.2], [l, 1.2], [0, 1.2]], "#b98a55", 3); this.shape(c, [[l - 12, -1], [l - 7, -5.5], [l + 5, -5.5], [l + 1, 0], [l + 5, 5.5], [l - 7, 5.5], [l - 12, 1]], "#f1ead8", 2.8); this.line(c, [[l - 7, 0], [l, 0]], lace, 2); });
      // banner on the back: a long narrow field flag, burnt off below
      this.at(c, r.hx, r.hy, r.torso * 0.7, () => {
        const f = (k) => Math.sin(now * 2.6 - k) * (2 + k * 1.6), y = -105, long = 1; c.scale(1 - 0.62 * down, 1);
        this.shape(c, [[-15, -20], [-11, -20], [-19, y - 8], [-23, y - 8]], "#57382f", 3.4);
        const L = [[-21, y], [-23 + f(1), y + 24, -20 + f(1.6), y + 44], [-19 + f(2), y + 62 * long]], R = [[-51 + f(1.2), y + 2], [-56 + f(1.8), y + 24, -52 + f(2.4), y + 44], [-55 + f(3), y + 72 * long]];
        this.shape(c, [L[0], L[1], L[2], [-27 + f(2.2), y + 56 * long], [-30 + f(2.4), y + 80 * long], [-37 + f(2.6), y + 62 * long], [-43 + f(2.8), y + 86 * long], [-47 + f(2.8), y + 66 * long], R[2], [R[1][2], R[1][3]], [R[1][0], R[1][1], R[0][0], R[0][1]]], this.cel(-54, 0, -20, 0, tint(P.cloth, -0.42), P.cloth, 0.42));
        for (const k of [0, 1, 2]) this.flat(c, [[-28 + f(1.2), y + 11 + k * 9], [-45 + f(1.6), y + 12 + k * 9], [-45 + f(1.7), y + 17 + k * 9], [-28 + f(1.3), y + 16 + k * 9]], "#dfe8ea");
        this.flat(c, [[-30 + f(2), y + 46], [-36 + f(2), y + 43], [-39 + f(2), y + 50], [-33 + f(2), y + 54]], INK);
        this.shape(c, [[-18, y - 3], [-54, y - 1], [-54, y + 3], [-18, y + 1]], "#57382f", 3.2);
        this.ball(c, -21.4, y - 9, 4, white, 3.2);
      });
      if (live > 0.3) { ghost(r.hx - 14, r.hy - 34, -2.5 - r.torso * 0.2, 40 * live, 8, 1); ghost(r.hx - 14, r.hy - 12, -2.85, 34 * live, 7, 3); }
      this.ribbon(c, S, 1, 25, 6, hexTint(hair, 0.1), "#120d1e", true);
      const far = this.arm(c, S, -9, one ? [r.ox, r.oy] : [r.wx - ax * 27, r.wy - ay * 27], 8.5, 6, cdim, hexTint(P.skin, -0.4));
      // legs that fade into fire: a ghost has no feet
      const leg = (fx, fy, side, col, dark) => {
        const hip = [r.hx + side * 6, r.hy], kn = joint(hip[0], hip[1], fx, fy - 7, B.leg[0], B.leg[1], -1), d = Math.hypot(fx - kn[0], fy - kn[1]) || 1, ux = (fx - kn[0]) / d, uy = (fy - kn[1]) / d, q = (l, s) => [kn[0] + ux * l - uy * s, kn[1] + uy * l + ux * s];
        const m = q(17, 0);
        if (live > 0.15) { const e = [fx - 13 + Math.sin(now * 3 + side) * 3, Math.min(-1, fy)], a = Math.atan2(e[1] - m[1], e[0] - m[0]); ghost(m[0], m[1], a, Math.hypot(e[0] - m[0], e[1] - m[1]) * live, 9.5, side); }
        this.shape(c, [[hip[0] + 12, hip[1] - 4], [kn[0] + 17, kn[1] - 5, ...q(20, -13)], q(26, -8), q(18, -4), q(31, 1), q(19, 5), q(28, 11), q(12, 14), [kn[0] - 12, kn[1] + 3, hip[0] - 13, hip[1] - 2]], this.cel(-34, 0, 34, 0, dark, col, side > 0 ? 0.42 : 0.7));
        this.line(c, [[hip[0] + 2, hip[1] + 8], [kn[0] + 4, kn[1], ...q(15, 0)]], tint(cloth, -0.7), 1.8);
        this.at(c, kn[0], kn[1], Math.atan2(uy, ux) - Math.PI / 2, () => {                            // knee plate
          this.shape(c, [[-7, -9], [2, -12, 12, -8], [15, 2, 10, 10], [2, 13, -6, 9]], side > 0 ? this.cel(-8, 0, 14, 0, grey, white, 0.4) : grey, 3.4); this.line(c, [[-6, 1], [3, 4, 13, 1]], side > 0 ? lace : laceDim, 2.4); });
      };
      leg(r.bx, r.by, -1, cdim, cdim); leg(r.fx, r.fy, 1, cloth, cdim);
      this.at(c, r.hx, r.hy, r.torso, () => {
        // skirt plates: one torn off short, one hanging by a cord
        const lame = (x, k, l, torn, col) => this.at(c, x, -5, -k, () => {
          this.shape(c, torn ? [[-9, 0], [9, 0], [11, l - 6], [4, l - 1], [0, l - 8], [-5, l], [-11, l - 4]] : [[-9, 0], [9, 0], [12, l], [0, l + 4, -12, l]], col, 3.6);
          for (let y = 7; y < l - 5; y += 8) this.line(c, [[-9.5 - y * 0.08, y], [0, y + 3, 9.5 + y * 0.08, y]], lace, 2.4); });
        const cel = this.cel(-10, 0, 12, 0, grey, white, 0.4);
        lame(-14, -0.3 * live, 24, false, grey); lame(14, 0.3, 15, true, cel); lame(0, 0, 25, true, cel);
        // breastplate with a hole burnt into its side
        this.shape(c, [[-13, -3], [-18, -30, -17, -45], [0, -52, 15, -44], [22, -25, 13, -3]], cdim);
        this.shape(c, [[-13, -3], [-17, -20, -17, -26], [-11, -22], [-9, -28], [-3, -25], [-5, -33], [1, -37], [-5, -41], [-2, -49], [8, -50, 15, -44], [22, -25, 13, -3]], this.cel(-17, 0, 20, 0, grey, white, 0.42), 3.6);
        this.flat(c, [[14, -42], [20, -25, 12.5, -5], [9, -5], [15, -25, 10, -44]], tint(white, 0.6));
        for (const [y, x0] of [[-11, -14], [-19, -10], [-27, -2], [-35, 2]]) this.line(c, [[x0, y], [(x0 + 16) / 2 + 2, y + 4, 17, y]], lace, 2.4);
        this.line(c, [[10, -44], [6, -37], [11, -31], [7, -25]], INK, 2);                                                       // crack
        this.shape(c, [[-14, -7], [14, -7], [14, 0], [-14, 0]], "#26223a", 3.4); this.line(c, [[7, -4], [12, 5, 9, 15]], "#4b4468", 3.4);
        if (down < 0.45) { arrow(-11, -34, -2.75, 28); arrow(-10, -12, 2.92, 25); arrow(15, 5, -0.28, 25); }
      });
      this.handOn(c, far.h, hexTint(P.skin, -0.3));
      this.ribbon(c, S, 0, 28, 7, hair, "#120d1e", true);
      // head: shaved crown, hair hanging loose
      this.at(c, S.head[0], S.head[1], r.torso * 0.4 + r.head, () => {
        c.scale(1.18, 1.18);
        const skin = P.skin, sd = hexTint(skin, -0.42), s = Math.sin(now * 2.2) * 1.5;
        if (live > 0.4 && this.holds()) ghost(-6, -18, -2.35, 25, 6, 5);
        this.shape(c, [[-1, -19], [-18, -23, -20, -5], [-21, 6, -31 + s, 12], [-23, 15], [-30 + s, 27], [-19, 23], [-19 + s, 36], [-11, 25], [-6 + s, 34], [-2, 14], [2, 0]], hair);
        this.shape(c, [[-9, -6], [-10, -21, 3, -21], [15, -21, 15, -7], [15, 2, 13, 8], [10, 16, 5, 17], [-3, 15, -7, 7]], this.cel(-9, 0, 16, 0, sd, skin, 0.36));
        this.flat(c, [[-9, -7], [-9, -20, 3, -20], [10, -20, 13, -14], [3, -17, -9, -7]], "#8fa7bd");                                                       // stubble of the shaved crown
        this.shape(c, [[-10, -11], [3, -13, 15.4, -10.6], [15.4, -6.6], [3, -8.6, -10, -6.6]], lace, 2.8); this.shape(c, [[-9, -11], [-20, -14 + s, -27, -9 + s], [-18, -8, -10, -7]], laceDim, 2.8);
        this.flat(c, [[-3, -5], [6, -2], [6.4, 3.4], [1, 5], [-3, 1.6]], INK); this.flat(c, [[15, -5], [9, -2], [9.4, 3.4], [12.6, 4], [15, 0.6]], INK);
        if (out(this)) { this.line(c, [[-1, 1], [2, 2.6, 5, 1]], sd, 1.8); this.line(c, [[10, 1], [12, 2.4, 14, 0.6]], sd, 1.8); }
        else if (this.mode === "ink") for (const [x, q] of [[2.8, 2.9], [11.8, 2.5]]) for (const [k, col] of [[1, "#4fa6ff"], [0.55, "#ffffff"]]) { c.beginPath(); c.arc(x, 0.6, q * k, 0, Math.PI * 2); c.fillStyle = col; c.fill(); }
        this.line(c, [[7.4, 2], [9.4, 6.4], [7, 7]], sd, 1.8); this.line(c, [[0, 6], [2, 8, 1.6, 11]], sd, 1.8);
        this.flat(c, [[2.6, 12], [7, 8.4, 12.6, 10.6], [11.6, 13], [7, 11.4, 3.6, 13.6]], INK); this.line(c, [[5, 11], [11, 10.8]], "#eef6fa", 1.3);
        this.shape(c, [[-10, -13], [-3, -19, 2, -17], [-3, -8, -1.6, 4], [-1, 14, 3 + s, 25], [-4, 20], [-5 + s, 32], [-10, 22], [-16 + s, 28], [-14, 4, -10, -13]], hair, 3); this.line(c, [[-6, -10], [-9, 4, -7 + s * 0.6, 20]], "#5a5080", 1.8);                    // lock beside the face
        this.line(c, [[12, -17], [17, -6, 13.6 + s * 0.5, 7]], hair, 2.4);
      });
      if (this.holds()) this.weapon(c, r.wx, r.wy, r.wa);
      if (!one) this.handOn(c, far.h, hexTint(P.skin, -0.3));
      const near = this.arm(c, S, 7, [r.wx, r.wy], 9.5, 6.4, cloth, P.skin);
      this.at(c, near.el[0], near.el[1], Math.atan2(near.h[1] - near.el[1], near.h[0] - near.el[0]), () => {
        this.shape(c, [[4, -7], [21, -6], [20, 0], [21, 6], [4, 7]], this.cel(0, -7, 0, 7, white, grey, 0.55), 3.4); this.line(c, [[9, -6], [9, 6]], lace, 2.2); this.line(c, [[15, -5.6], [15, 5.6]], lace, 2.2); });
      this.handOn(c, near.h, P.skin);
      this.plate(c, near, white, lace, lace, 0.98);
    },
    weapon(c, x, y, a) {
      this.at(c, x, y, a, () => {
        const steel = this.cel(0, -9, 0, 9, "#f4f9ff", "#93a4c4", 0.5);
        if (this.mode === "ink") for (const [lw, al] of [[24, 0.13], [14, 0.2]]) { c.globalAlpha = al; this.line(c, [[40, 0], [72, 0]], "#7fc4ff", lw); c.globalAlpha = this.alpha; }
        this.shape(c, [[-62, -1], [-54, -3], [40, -3.2], [40, 3.2], [-50, 3], [-57, 5], [-53, 1.4]], "#6a4238", 3.6);                       // splintered shaft
        this.line(c, [[-48, 1.4], [38, 1.6]], "#3f2430", 1.8);
        this.shape(c, [[24, -4.4], [40, -4.6], [40, 4.6], [24, 4.4]], this.palette.trim, 3.2); this.line(c, [[29, -4], [31, 4]], "#5c1626", 1.8); this.line(c, [[34, -4], [36, 4]], "#5c1626", 1.8);
        this.shape(c, [[41, 3], [42, 14, 54, 23], [53, 13, 52, 4]], steel, 3.4);                                                               // one side blade whole, the other snapped
        this.shape(c, [[41, -3], [42, -9], [46, -8], [48, -12], [52, -4]], steel, 3.4);
        this.shape(c, [[39, -5], [48, -5.4], [66, -7, 82, 0], [66, 7, 48, 5.4], [39, 5]], steel, 3.6); this.line(c, [[44, 0], [76, 0]], "#7688ac", 2);
      });
    },
  });
}
