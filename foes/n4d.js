/* Kanji Duel — two more N4 enemies on the bridge in the rain: Kawauso the otter gambler, Ōnamazu the catfish under the earthquakes */
"use strict";
{
  /* poses may carry more numbers than the usual ones; they are blended the same way */
  const more = (extra, ...n) => ({ ...pose(...n), ...extra });
  const lerp = (a, b, e) => a + (b - a) * e;
  const toward = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const fallen = (f, r) => (f.state === "defeat" ? clamp(-r.tilt / 1.45, 0, 1) : 0);
  const soft = (l) => l.slice(1).map((p, j) => (j === l.length - 2 ? p : [p[0], p[1], (p[0] + l[j + 2][0]) / 2, (p[1] + l[j + 2][1]) / 2]));
  const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
  const cross = (f, c, x, y, s, col, w) => { f.line(c, [[x - s, y - s], [x + s, y + s]], col, w); f.line(c, [[x + s, y - s], [x - s, y + s]], col, w); };
  /* the ground's own frame, wherever the body is and however it lies */
  const world = (f, c, S, draw) => { c.save(); c.rotate(-S.r.tilt); c.translate(-f.offset(S.r), -S.r.lift); draw(); c.restore(); };
  /* n points along a smooth curve through P */
  const spline = (P, n) => Array.from({ length: n }, (_, k) => {
    const u = k / (n - 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(u)), t = u - i, a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(P.length - 1, i + 2)];
    return [0, 1].map((j) => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t));
  });
  /* the line beside a row of points, k half widths to the left of its direction */
  const beside = (pts, ws, k) => pts.map((p, j) => {
    const a = pts[Math.max(0, j - 1)], b = pts[Math.min(pts.length - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [p[0] - (b[1] - a[1]) / d * ws[j] * k, p[1] + (b[0] - a[0]) / d * ws[j] * k];
  });
  /* a stripe between two such lines */
  const stripe = (pts, ws, k0, k1) => { const A = beside(pts, ws, k0), B = beside(pts, ws, k1).reverse(); return [A[0], ...soft(A), B[0], ...soft(B)]; };
  const tube = (f, c, pts, ws, fill, shade, ink = 4, from = 0.1, to = -1) => { f.shape(c, stripe(pts, ws, 1, -1), fill, ink); if (shade) f.flat(c, stripe(pts, ws, from, to), shade); };
  /* arm in a wide short sleeve */
  const sleeve = (f, c, S, sx, to, w, drop, col, skin, line) => {
    const { B, spine } = S, sh = spine(sx, B.spine - 7), [l1, l2] = B.arm, d = Math.hypot(to[0] - sh[0], to[1] - sh[1]), h = toward(sh, to, Math.min(1, (l1 + l2 - 0.5) / (d || 1)));
    const el = joint(sh[0], sh[1], h[0], h[1], l1, l2, 1), cuff = toward(el, h, 0.4);
    f.limb(c, el, h, w * 0.7, w * 0.56, skin, 1.05); f.limb(c, sh, el, w, w * 0.95, col);
    const n = Math.hypot(h[0] - el[0], h[1] - el[1]) || 1, ux = (h[0] - el[0]) / n, uy = (h[1] - el[1]) / n, k = ux < 0 ? -1 : 1, nx = -uy * k, ny = ux * k;     // n = the underside
    const t = S.r.tilt, down = [Math.sin(t), Math.cos(t)], e0 = [-nx * w - ux * 3, -ny * w - uy * 3], q = [cuff[0] - el[0], cuff[1] - el[1]], e1 = [q[0] - nx * w * 0.95, q[1] - ny * w * 0.95];
    const g0 = [nx * w * 0.9 - ux * 6, ny * w * 0.9 - uy * 6], g1 = [q[0] + ux * 2 + nx * w * 0.7 + down[0] * drop, q[1] + uy * 2 + ny * w * 0.7 + down[1] * drop];
    f.at(c, el[0], el[1], 0, () => {
      f.shape(c, [e0, e1, [q[0] + ux * 5, q[1] + uy * 5, g1[0], g1[1]], [(g0[0] + g1[0]) / 2 + down[0] * drop * 0.35, (g0[1] + g1[1]) / 2 + down[1] * drop * 0.35, g0[0], g0[1]], [-ux * (w + 3), -uy * (w + 3), e0[0], e0[1]]], f.cel(-10, 10, 12, -8, tint(col, -0.36), col, 0.42));
      if (line) f.line(c, [toward(e1, g1, 0.1), toward(e1, g1, 0.9)], line, 3);
    });
    return { sh, el, h };
  };
  /* a drop of water flying along a */
  const drop = (f, c, x, y, a, s, col = "#dff6ff") => f.at(c, x, y, a, () => f.shape(c, [[-s * 2.2, 0], [-s * 0.4, -s * 1.1, s * 0.6, -s * 0.8], [s * 1.5, 0, s * 0.6, s * 0.8], [-s * 0.4, s * 1.1, -s * 2.2, 0]], col, 2.4));

  /* ===== Kawauso: the otter as a wandering gambler, a carp for a sword ===== */
  const TOSS = [[-1.5, 74, 3.4], [-1.95, 96, 2.8], [-2.35, 70, 3.8], [-1.15, 88, 2.6], [-0.7, 64, 3.2], [-2.8, 60, 2.6], [-1.7, 120, 2.2], [-0.25, 74, 2.4]];     // angle, speed, size of the flying drops
  const splash = (f, c, x, y, t, k, lean = 0) => { for (const [a, v, s] of TOSS) { const q = a + lean, vx = Math.cos(q) * v * k * 3.8, vy = Math.sin(q) * v * k * 3.4, py = y + vy * t + 620 * t * t; if (py < 0) drop(f, c, x + vx * t, py, Math.atan2(vy + 1240 * t, vx), s * k * (1 - t * 1.6)); } };
  const strawHat = (f, c) => {                                    // wide and shallow, seen a little from below
    f.shape(c, [[-39, 3], [-35, -8, -19, -17], [-9, -24, 0, -24], [9, -24, 19, -17], [35, -8, 39, 3], [26, 13, 0, 13], [-26, 13, -39, 3]], f.cel(-30, 8, 22, -16, "#a97f3c", "#ecca7c", 0.44), 4);
    f.flat(c, [[-36.4, 3.4], [-20, 5.4, 0, 5.4], [20, 5.4, 36.4, 3.4], [25, 11.6, 0, 11.6], [-25, 11.6, -36.4, 3.4]], "#6d4a26");
    for (const x of [-31, -21, -10.5, 0, 10.5, 21, 31]) f.line(c, [[x * 0.16, -22], [x * 0.75, -12, x, 4.4 - Math.abs(x) * 0.04]], "#8a6230", 1.7);
    f.line(c, [[-29, -9.4], [0, -5, 29, -9.4]], "#8a6230", 1.7);
    f.shape(c, [[-6, -22], [0, -28, 6, -22], [0, -19, -6, -22]], "#1d5f5c", 2.8);
  };
  const die = (f, c, x, y, a) => f.at(c, x, y, a, () => { f.shape(c, [[-5.4, -5.4], [5.4, -5.4], [5.4, 5.4], [-5.4, 5.4]], "#fffaf0", 3.2); f.flat(c, [[-5.4, 2.4], [5.4, 2.4], [5.4, 5.4], [-5.4, 5.4]], "#cbbfc4"); dot(f, c, 0, -1, 2.3, "#d8352b"); });
  defineFoe({
    id: "kawauso", level: "n4", temper: "quick", name: "川獺", sub: "KAWAUSO · THE OTTER ROGUE", call: "HIM", size: 1.08,
    intro: "A wandering gambler, wet to the whiskers, bets his supper that you misread the next kanji. The supper is also his weapon. It is not thrilled.",
    colors: { foe: "#38b6a0", deep: "#0f5a55", glow: "#c6fff0", slab: "#0d4a4c", under: "#3a2014", name: "#fff6e4" },
    palette: { robe: "#1f9a8a", trim: "#f4ecd8", skin: "#a9622f", helm: "#22305c", crest: "#ecca7c", cloth: "#d8432f" },
    crest: [
      { fill: "#ecca7c", d: "M-12 26Q8-14 50-18 92-14 112 26 84 36 50 36 16 36-12 26Z" },
      { fill: "#a97f3c", d: "M50-18Q92-14 112 26 84 36 50 36Z", opacity: ".7" },
      { fill: "none", stroke: "#7d5a2a", "stroke-width": "3", d: "M50-18 14 30M50-18 86 30M50-18V32M6 6Q50 18 94 6" },
      { fill: "#6b3a20", d: "M12 34A11 11 0 1 0 22 54ZM88 34A11 11 0 1 1 78 54Z" },
      { fill: "#a5622f", d: "M50 22Q80 22 86 46 90 66 76 78 64 90 50 90 36 90 24 78 10 66 14 46 20 22 50 22Z" },
      { fill: "#6b3a20", d: "M50 22Q80 22 86 46 90 66 76 78 64 90 50 90Z", opacity: ".55" },
      { fill: "#4a2a1c", d: "M8 27Q50 40 92 27L88 38Q50 48 12 38Z" },
      { fill: "#f6e3c0", d: "M50 56Q62 50 74 58 84 68 72 78 62 90 50 90 38 90 28 78 16 68 26 58 38 50 50 56Z" },
      { fill: "#160f1c", d: "M36 50Q50 44 64 50 62 62 50 64 38 62 36 50ZM22 42 42 48 41 54Q28 58 22 42ZM78 42 58 48 59 54Q72 58 78 42Z" },
      { fill: "#ffe27a", d: "M28 48 39 51Q34 55 28 48ZM72 48 61 51Q66 55 72 48Z" },
      { fill: "none", stroke: "#160f1c", "stroke-width": "3.4", d: "M50 63V70M28 68Q38 80 50 70 64 80 76 64" },
      { fill: "none", stroke: "#fff8e6", "stroke-width": "2.6", d: "M24 66-4 60M24 71-2 76M76 66 104 60M76 71 102 78" },
      { fill: "#8fd04a", d: "M59 73 92 45Q98 30 112 30 110 46 96 49L62 78Z" },
    ],
    build: { leg: [21, 22], arm: [24, 25], spine: 63, neck: 17, chains: [[0.12, -10, 6, 7, 1.05]], gap: 134, size: 1.02, hop: 1, drop: [24, -18, 0.03] },
    // o: the hand with the die
    poses: {
      idle:   pose(-8, -42, -0.07, 0.12, 32, -62, -0.62, 17, 0, -26, 0, -46, -78),
      coil:   pose(-18, -28, -0.16, 0.2, -30, -72, -2.75, 20, 0, -40, 0, 26, -66),
      dash:   pose(-4, -17, -0.6, 0.55, -46, -74, -2.75, 40, 0, -34, -1, 6, -66),
      strike: pose(14, -34, 0.42, -0.2, 62, -80, 0.02, 44, 0, -38, 0, -28, -96),
      follow: pose(16, -32, 0.55, -0.25, 58, -58, 0.42, 45, 0, -40, 0, -30, -84),
      hit:    pose(-16, -40, -0.38, -0.25, 16, -100, -1.35, 24, -7, -32, 0, -58, -92),
      win:    pose(-6, -44, -0.1, 0.02, 16, -72, -2.8, 16, 0, -20, 0, 48, -80),
      fall:   pose(3, -42, 0.02, -0.06, 30, -70, 0, 14, -7, 5, -2, 26, -98),
    },
    draw(c, S) {
      const { r, P, B, spine } = S, fur = P.skin, dim = hexTint(fur, -0.4), sheen = hexTint(fur, 0.34), cream = "#f6e3c0", teal = P.robe, tdim = hexTint(teal, -0.4), white = P.trim, still = calm(), now = still ? 0 : this.clock;
      const down = fallen(this, r), holds = this.holds(), hurt = this.state === "hit" || !holds, won = this.state === "win", att = this.state === "attack", T = { ...S, B: { ...B, spine: B.spine - 5 } };
      // the tail: long and heavy, resting on the planks
      const flick = Math.sin(now * 1.7) * 5 + Math.max(0, Math.sin(now * 0.9)) * Math.sin(now * 7) * 3, hip = [r.hx - 6, r.hy + 4], back = att ? 14 : 0;
      const tail = spline([hip, toward([hip[0] - 24, hip[1] + 20], [hip[0] - 4, 2], down), toward([hip[0] - 52 - back, -11], [hip[0] - 6, 26], down), toward([hip[0] - 84 - back, -22 + flick * 0.6], [hip[0] - 8, 50], down), toward([hip[0] - 96 - back, -52 + flick], [hip[0] - 5, 76], down)], 12);
      const fat = [13, 13.4, 13, 12.4, 11.6, 10.8, 9.8, 8.8, 7.6, 6.2, 4.4, 1];
      tail.forEach((p, i) => {                                    // never in the ground
        const deep = p[0] * Math.sin(r.tilt) + p[1] * Math.cos(r.tilt) + r.lift + fat[i];
        if (deep > 0) { p[0] -= Math.sin(r.tilt) * deep; p[1] -= Math.cos(r.tilt) * deep; }
      });
      tube(this, c, tail, fat, fur, dim, 4, -0.1);
      this.flat(c, stripe(tail.slice(2, 9), fat.slice(2, 9).map((v, i) => v * (i % 6 ? 1 : 0.6)), 0.72, 0.4), sheen);
      // the hand that cannot leave the dice alone
      const far = sleeve(this, c, T, -7, [r.ox, r.oy], 8, 11, tdim, dim, "#b9b2a6");
      if (this.state === "idle" || won) { const q = still ? 0 : Math.abs(Math.sin(now * 2.3)); die(this, c, far.h[0] + (won ? 1 : -2), far.h[1] - 9 - q * 27, q * 3.1); if (won) die(this, c, far.h[0] + 8, far.h[1] - 8, 0.3); }
      this.ball(c, far.h[0], far.h[1], 5.6, dim, 3.6);
      const leg = (fx, fy, side, col) => {
        const h = [r.hx + side * 5, r.hy + 1], kn = joint(h[0], h[1], fx - 2, fy - 7, B.leg[0], B.leg[1], -1);
        this.limb(c, kn, [fx - 2, fy - 7], 7, 5.2, col, 1.15); this.limb(c, h, kn, 11.5, 7.6, col, 1.15);
        this.shape(c, [[fx - 8, fy - 8], [fx - 9, fy], [fx + 19, fy], [fx + 20, fy - 5, fx + 13, fy - 6], [fx + 5, fy - 11, fx - 8, fy - 8]], col, 3.6);           // webbed foot
        for (const x of [8, 14]) this.line(c, [[fx + x, fy - 1], [fx + x - 3, fy - 5]], tint(fur, -0.66), 1.8);
      };
      const fishBack = won || (att && Math.cos(r.wa) < -0.3);     // over the shoulder it passes behind the neck
      leg(r.bx, r.by, -1, dim);
      this.ribbon(c, S, 0, 5, 7.5, P.helm, "#141c3a");
      if (holds && fishBack) this.weapon(c, r.wx, r.wy, r.wa);
      leg(r.fx, r.fy, 1, fur);
      const sail = clamp((((this.cloth[0] || [])[3] || {}).vx || 0) * -0.012, -9, 9) + Math.sin(now * 2.6) * 1.2, tuck = down * 9;       // the coat tails swing
      this.at(c, r.hx, r.hy, r.torso, () => {
        // slim body, pale in front
        this.shape(c, [[-12, 5], [-15, -16, -12, -38], [-10, -58, -7, -80], [2, -86, 11, -78], [14, -58, 13, -38], [17, -14, 13, 5], [0, 11, -12, 5]], this.cel(-15, 0, 17, 0, dim, fur, 0.36));
        this.flat(c, [[3, -80], [10, -78], [12.4, -58, 11.4, -38], [15, -14, 11, 4], [4, 7, 0, 4], [2, -30, 3, -80]], cream);
        this.shape(c, [[-13, -19], [2, -15, 15.4, -19], [15.4, -4], [2, 0, -14, -4]], "#fffaf0", 3.2);                                   // the winnings are kept in the belly band
        for (const y of [-14, -9.4]) this.line(c, [[2, y + 0.6], [9, y, 14.6, y - 1.4]], "#c9bdc4", 1.6);
        // short coat, worn open
        this.shape(c, [[9, -69], [15, -61], [17, -36, 16 + sail * 0.2, 0], [11 + sail * 0.2, 2], [11, -34, 5, -65]], tdim, 3.4);
        this.shape(c, [[-7, -74], [4, -69], [6, -36, 3 + sail * 0.4, 7], [-10, 11, -23 - sail + tuck, 5], [-16, -16, -14, -38], [-16, -60, -7, -74]], this.cel(-20, 0, 6, 0, tdim, teal, 0.4), 4);
        this.flat(c, [[-1, -71], [3.4, -69], [5.2, -36, 2.4 + sail * 0.4, 5.6], [-2.6 + sail * 0.3, 7], [1.4, -36, -1, -71]], P.helm);     // collar
        this.line(c, [[-20 - sail * 0.8 + tuck, -4], [-10, 2, -2 + sail * 0.3, -0.6]], white, 3.2);
        for (const x of [-17, -11.4, -6]) this.flat(c, [[x - sail * 0.6 - 2.4 + tuck * 0.6, 6.4], [x - sail * 0.6 + tuck * 0.6, 1.6], [x - sail * 0.6 + 2.4 + tuck * 0.6, 7]], white);
        // his mark: the sign for river
        if (this.mode === "ink") { c.beginPath(); c.arc(-8.4, -28, 7.6, 0, Math.PI * 2); c.strokeStyle = white; c.lineWidth = 2; c.stroke(); }
        this.line(c, [[-4.8, -32], [-5, -26, -3.8, -23.8]], white, 2.1); this.line(c, [[-8.4, -31.6], [-8.4, -24.6]], white, 2.1); this.line(c, [[-12, -32.4], [-12, -23.6]], white, 2.1);
      });
      const hd = [S.head[0] + 3, S.head[1] + 2], ha = r.torso * 0.35 + r.head;
      if (down > 0.02) world(this, c, S, () => {                  // the hat rolls away
        const co = Math.cos(r.tilt), si = Math.sin(r.tilt), x = this.offset(r) + hd[0] * co - hd[1] * si, y = r.lift + hd[0] * si + hd[1] * co;
        this.at(c, lerp(x - 8, -158, down), lerp(y - 18, -13, down * down) - Math.sin(down * Math.PI) * 24, -0.4 - down * 5.98, () => strawHat(this, c));
      });
      this.at(c, hd[0], hd[1], ha, () => {
        c.scale(1.18, 1.18);
        if (down <= 0.02) this.at(c, -7, -16, -0.42, () => strawHat(this, c));
        const ear = (x, y, col) => { this.ball(c, x, y, 5.4, col, 3.6); dot(this, c, x + 0.6, y + 0.6, 2.7, "#5a2f22"); };
        ear(17, -13, dim);
        this.shape(c, [[-15, 12], [-22, -2, -13, -11], [-2, -19, 12, -14], [21, -11, 26, -5], [35, 0, 33, 8], [29, 17, 15, 17], [-2, 21, -15, 12]], this.cel(-18, 6, 24, -8, dim, fur, 0.36));
        this.flat(c, [[-7, -11], [2, -15.6, 11, -12.4], [4, -11, -4, -7]], sheen);
        this.flat(c, [[-10, 14], [-3, 6, 8, 5], [14, -2, 25, 0], [33, 1, 31.6, 8], [28, 15.4, 15, 15.4], [0, 19, -10, 14]], cream);
        this.flat(c, [[-10, 14], [2, 12, 14, 13], [24, 13, 30, 10.6], [26, 15.4, 15, 15.4], [0, 19, -10, 14]], "#d2b48e");
        // eyes: half shut and very sure of themselves
        if (hurt) { cross(this, c, 5, -4, 3.2, INK, 2.8); cross(this, c, 20, -5.4, 2.8, INK, 2.8); }
        else if (won || (!still && this.state === "idle" && now % 3.4 < 0.13)) { this.line(c, [[0, -2], [5, -7, 10, -2.4]], INK, 3); this.line(c, [[16, -4], [20, -8, 24, -4.6]], INK, 3); }
        else {
          this.flat(c, [[-2, -7.6], [6, -9, 11.6, -3.4], [8.4, 2.8, 3, 2], [-1.6, 0, -2, -7.6]], INK); this.flat(c, [[25, -7.6], [20, -8.6, 15.6, -4.6], [17, 0, 21, -0.6], [25, -2, 25, -7.6]], INK);
          this.flat(c, [[0.4, -4.8], [9.8, -3], [7.4, 1.2, 4, 0.6], [1, -0.6, 0.4, -4.8]], "#ffe27a"); this.flat(c, [[23.6, -5], [17.2, -3.8], [18.6, -1.2, 21, -1.8], [23.4, -2.6, 23.6, -5]], "#ffe27a");
          this.flat(c, [[4.8, -4], [8.4, -3.2], [7.8, 0], [5.2, 0.2]], INK); this.flat(c, [[18.4, -4.2], [21, -4.6], [21, -2], [19, -1.6]], INK);
          this.line(c, [[-2, -9.4], [4, -12.4, 11, -7.4]], tint(fur, -0.66), 2.8); this.line(c, [[26, -12], [21, -14.6, 16.4, -9.6]], tint(fur, -0.66), 2.6);
        }
        // broad nose and a grin on one side
        this.shape(c, [[19, -1.6], [26, -5.6, 33, -2.6], [34, 2.4, 28.6, 4.8], [21, 4, 19, -1.6]], INK, 1.6); this.line(c, [[24, -2], [28, -2.8]], "#8f86a8", 1.8);
        if (hurt || (att && this.t > 0.12 && this.t < 0.5)) { this.shape(c, [[9, 7], [18, 9.6, 28, 7.4], [27, 16, 19, 16.4], [10, 16, 9, 7]], "#6e1420", 2.6); this.flat(c, [[12, 8.2], [16, 9], [14, 12]], "#fffaf0"); this.flat(c, [[26, 8], [22.4, 8.8], [24.4, 11.6]], "#fffaf0"); }
        else { this.line(c, [[27.6, 4.6], [27, 8], [17, 13.4, 7.4, 6.6], [6, 5.4, 5.6, 3.6]], INK, 2.4); this.line(c, [[27, 8], [29.6, 10, 32, 7.4]], INK, 2.2); this.flat(c, [[12.4, 9.6], [16.4, 10.6], [14, 14]], "#fffaf0"); }
        for (const [y0, x1, y1] of [[4, -13, 1], [6.6, -13, 8], [9, -9, 15]]) this.line(c, [[12, y0], [0, y0 - 1.6, x1, y1]], "#fff8e6", 1.5);
        for (const [y1, x1] of [[-3, 46], [4, 48]]) this.line(c, [[31, 4], [39, y1 - 1, x1, y1 + 1]], "#fff8e6", 1.5);
        if (!hurt) {                                              // a long stalk of grass in the corner of the mouth
          const w = Math.sin(now * 2.1) * 2;
          this.path(c, [[21, 11.4], [34, 13, 46, 7 + w]], true); c.strokeStyle = this.mode === "ink" ? INK : this.mode === "rim" ? "#ffd48a" : "#ffffff"; c.lineWidth = 5; c.stroke(); this.line(c, [[21, 11.4], [34, 13, 46, 7 + w]], "#a9d65a", 2.2);
          this.shape(c, [[45, 8 + w], [48, 0 + w, 58, -2 + w], [56, 6 + w, 45, 8 + w]], "#a9d65a", 2.6);
        }
        ear(-10, -9, fur);
        this.line(c, [[-13, -4], [-10, 9, 2, 17.6]], P.cloth, 2.6);     // cord of the hat
      });
      if (holds && !fishBack) this.weapon(c, r.wx, r.wy, r.wa);
      const near = sleeve(this, c, T, 5, [r.wx, r.wy], 9.4, 14, teal, fur, white);
      this.ball(c, near.h[0], near.h[1], 6.4, fur, 3.6); this.line(c, [[near.h[0] + 1, near.h[1] - 3], [near.h[0] + 2, near.h[1] + 3]], tint(fur, -0.66), 1.7);
      if (still) return;
      if (this.state === "idle") for (const [x, y, k] of [[r.wx + 54, r.wy - 26, 0], [S.head[0] - 42, S.head[1] - 2, 0.55]]) { const q = (now * 0.8 + k) % 1; if (q < 0.62) drop(this, c, x, lerp(y, -3, (q / 0.62) ** 2), Math.PI / 2, 2.1); }
      if (att) {
        const t = this.t, w = clamp((t - 0.09) / 0.05, 0, 1) * clamp((0.36 - t) / 0.12, 0, 1);
        if (w > 0) this.at(c, r.fx + 14, 0, 0, () => {            // the bow wave of the slide
          c.scale(w, w);
          this.shape(c, [[14, 0], [22, -12, 12, -26], [8, -15, 0, -14], [0, -24, -8, -30], [-10, -14, -24, -11], [-44, -9, -72, 0]], "#8fd6f0", 3); this.flat(c, [[10, -1], [15, -10, 12, -17], [6, -8, -2, -8], [-14, -5, -34, -1]], "#f2fcff");
        });
        if (t > 0.225 && t < 0.52) splash(this, c, 144, -84, t - 0.155, 1, 0.15);
      }
    },
    /* the carp, held by the tail; it bends with the swing and has an opinion about it */
    weapon(c, x, y, a) {
      const t = this.t, still = calm(), k = still ? 0 : this.state === "attack" ? (t < 0.22 ? -20 * clamp((t - 0.05) / 0.12, 0, 1) : lerp(-20, 20, clamp((t - 0.22) / 0.04, 0, 1)) * Math.exp(-(t - 0.22) * 5) * Math.cos(Math.max(0, t - 0.26) * 24))
        : this.state === "defeat" ? (t > 0.6 ? -Math.abs(Math.sin(this.clock * 7)) * 9 : 8) : this.state === "win" ? 9 : Math.sin(this.clock * 2.6) * 2 + 4;
      this.at(c, x, y, a, () => {
        const at = (u, v) => { const q = u / 84, s = k * 2 * q / 84; return [u - v * s, k * q * q + v]; }, X = [2, 12, 24, 37, 50, 62, 73, 82, 87], W = [4.4, 6, 10, 13.6, 15, 14.4, 12, 8, 3.4], pts = X.map((u) => at(u, 0)), red = "#e8502e";
        this.shape(c, [[4, -4], [-8, -8, -20, -17], [-17, -6, -11, 0], [-17, 7, -19, 16], [-8, 9, 4, 4]], red, 3.4);
        for (const s of [-1, 1]) this.line(c, [[-3, s * 2], [-14, s * 9]], "#8f2418", 1.6);
        this.shape(c, [at(30, -11), [...at(34, -23), ...at(46, -25)], [...at(54, -20), ...at(62, -12)]], red, 3.4);                              // fins
        this.shape(c, [at(26, 9), [...at(22, 18), ...at(16, 20)], [...at(28, 21), ...at(36, 12)]], red, 3.2);
        this.shape(c, stripe(pts, W, 1, -1), "#fbf3ea", 4);
        this.flat(c, stripe(pts, W, 1, 0.42), "#b9b6cc");
        this.flat(c, [at(14, -6), [...at(24, -11), ...at(33, -12.6)], [...at(36, -2), ...at(28, 2)], [...at(18, 3), ...at(14, -6)]], red);      // patches of a very expensive carp
        this.flat(c, [at(45, -14.4), [...at(56, -15), ...at(65, -13)], [...at(68, -5), ...at(60, 0)], [...at(48, 0), ...at(45, -14.4)]], red);
        for (const [u, v] of [[36, 2], [43, -4], [44, 5], [51, 6]]) this.line(c, [at(u, v - 3), [...at(u - 4, v), ...at(u, v + 3)]], "#a59db8", 1.6);
        this.line(c, [at(64, -11), [...at(58, 0), ...at(65, 11)]], INK, 2.2);
        this.shape(c, [at(56, 3), [...at(46, 8), ...at(44, 15)], [...at(54, 15), ...at(60, 8)]], red, 2.8);
        const e = at(74, -3); dot(this, c, e[0], e[1], 5, INK); dot(this, c, e[0], e[1], 3.9, "#fff"); dot(this, c, e[0] + 1, e[1] + 0.4, 1.8, INK);
        this.shape(c, [at(83, -3), [...at(92, -5), ...at(92, 0)], [...at(93, 6), ...at(83, 5)]], "#f0a08c", 2.8); dot(this, c, ...at(88, 0.4), 1.8, INK);
        this.line(c, [at(80, 6), [...at(80, 11), ...at(76, 14)]], INK, 1.8);
      });
    },
  });

  /* ===== Ōnamazu: the catfish that shakes the islands, with the stone that should hold it down ===== */
  const SLABS = [[142, 13, 13, -0.6], [156, 13, 23, -0.3], [172, 15, 31, 0.06], [190, 13, 22, 0.34], [205, 11, 13, 0.6]];                   // x, width, height, lean of the broken ground
  const STONES = [[146, -1.9, 104, 5], [160, -1.45, 128, 6.5], [174, -1.6, 112, 4.4], [186, -1.15, 122, 5.4], [198, -0.9, 96, 4], [138, -2.1, 84, 3.8]];      // x, angle, speed, size
  const pebble = (f, c, x, y, a, s, col = "#8b86a0") => f.at(c, x, y, a, () => { f.shape(c, [[-s, s * 0.3], [-s * 0.6, -s * 0.8], [s * 0.4, -s], [s, -s * 0.1], [s * 0.6, s * 0.8], [-s * 0.4, s * 0.9]], col, 2.6); f.flat(c, [[-s * 0.6, -s * 0.6], [s * 0.3, -s * 0.8], [0, 0]], "#c9c4d6"); });
  defineFoe({
    id: "namazu", level: "n4", temper: "heavy", name: "大鯰", sub: "ŌNAMAZU · THE QUAKE CATFISH", call: "IT", size: 1.06,
    intro: "Every earthquake is this catfish turning over in bed. The gods put a stone on its head and wrote 石 on it, so there would be no misunderstanding.",
    colors: { foe: "#8f7be0", deep: "#3a2c78", glow: "#e4dcff", slab: "#2f2568", under: "#14202c", name: "#fff6e4" },
    palette: { robe: "#7d74b2", trim: "#efe0b4", skin: "#eadbd8", helm: "#a6a29c", crest: "#ffd84a", cloth: "#b79ad0" },
    crest: [
      { fill: "none", stroke: "#160f1c", "stroke-width": "9", d: "M12 50Q-8 48-5 12M88 50Q108 48 105 12" },
      { fill: "none", stroke: "#b79ad0", "stroke-width": "5", d: "M12 50Q-8 48-5 12M88 50Q108 48 105 12" },
      { fill: "#a6a29c", d: "M24 22 20 0 34-18 58-22 78-8 80 20Z" },
      { fill: "#6d6a78", d: "M58-22 78-8 80 20H56Z" },
      { fill: "#efe0b4", stroke: "#4a3420", "stroke-width": "2.6", d: "M18 4Q50 14 82 4V15Q50 25 18 15Z" },
      { fill: "#7d74b2", d: "M50 16Q88 14 104 40 112 60 92 70L50 78 8 70Q-12 60-4 40 12 14 50 16Z" },
      { fill: "#443b72", d: "M50 16Q88 14 104 40 112 60 92 70L50 78Z", opacity: ".6" },
      { fill: "#eadbd8", d: "M4 62Q50 80 96 62 92 92 50 98 8 92 4 62Z" },
      { fill: "#4a1026", stroke: "#160f1c", "stroke-width": "3", d: "M0 58Q50 40 100 58 88 78 50 80 12 78 0 58Z" },
      { fill: "#fff8e6", d: "M12 56 20 53 18 62ZM26 52 34 50 31 60ZM42 49 50 49 46 58ZM56 49 64 50 61 59ZM70 51 78 53 74 62ZM82 54 90 57 84 63Z" },
      { fill: "#ffd84a", stroke: "#160f1c", "stroke-width": "3.4", d: "M14 28A8.5 8.5 0 1 0 14 45 8.5 8.5 0 1 0 14 28ZM86 28A8.5 8.5 0 1 0 86 45 8.5 8.5 0 1 0 86 28Z" },
      { fill: "#160f1c", d: "M8 34H20V39H8ZM80 34H92V39H80ZM2 25 26 31 25 35 2 30ZM98 25 74 31 75 35 98 30Z" },
          ],
    build: { leg: [20, 20], arm: [20, 20], spine: 40, neck: 10, chains: [], gap: 164, size: 1, hop: 24 },
    /* w: middle of the head · o: the back · h: where the body meets the ground · b: the tail · open: mouth · up: lift of the tail
       n, f: fins, near and far · wn, wf: direction of the whiskers, cn, cf: how they curl · st: tilt of the stone */
    poses: {
      idle:   more({ open: 0.24, up: 40, n: 0.5, f: -0.05, wn: 2.75, cn: 0.1, wf: 0.4, cf: -0.17, st: 0 }, -10, -32, 0, 0, 18, -114, -0.04, 12, 0, -46, 0, -24, -72),
      coil:   more({ open: 0.75, up: 20, n: -2.4, f: 0.45, wn: 3.3, cn: 0.06, wf: 1.9, cf: 0.14, st: -0.1 }, -18, -32, 0, 0, -8, -122, -0.38, 6, 0, -56, 0, -44, -76),
      dash:   more({ open: 1, up: 16, n: -2.75, f: 0.2, wn: 3.8, cn: -0.05, wf: 3, cf: 0.12, st: -0.16 }, -8, -34, 0, 0, 26, -112, -0.2, 16, 0, -46, 0, -16, -74),
      strike: more({ open: 0, up: 78, n: -3.55, f: 0.1, wn: 5.55, cn: 0.12, wf: 5.2, cf: 0.17, st: 0.16 }, -24, -36, 0, 0, 72, -42, 0.08, 62, 0, -56, 0, 14, -52),
      follow: more({ open: 0.08, up: 60, n: -3.5, f: 0.1, wn: 6.2, cn: 0.09, wf: 6, cf: 0.1, st: 0.04 }, -24, -32, 0, 0, 72, -41, 0.03, 62, 0, -58, 0, 14, -42),
      hit:    more({ open: 0.7, up: 52, n: 0.95, f: 0, wn: 1.7, cn: 0.12, wf: -0.5, cf: 0.2, st: -0.3 }, -14, -32, 0, 0, -8, -114, -0.4, 8, 0, -52, 0, -42, -72),
      win:    more({ open: 0.95, up: 52, n: 0.4, f: -0.12, wn: 3, cn: 0.14, wf: 0.1, cf: -0.2, st: 0 }, -10, -32, 0, 0, 12, -120, -0.2, 12, 0, -46, 0, -28, -74),
      fall:   more({ open: 0.25, up: 0, n: 0.4, f: 0.3, wn: 2.4, cn: 0.07, wf: 0.4, cf: 0.03, st: -0.08 }, -14, -32, 0, 0, -10, -106, -0.1, 30, 0, -56, 0, -42, -70),
    },
    draw(c, S) {
      const { r, P } = S, back = P.robe, dim = hexTint(back, -0.44), sheen = hexTint(back, 0.42), pale = P.skin, pdim = hexTint(pale, -0.3), lip = P.cloth, still = calm(), now = still ? 0 : this.clock;
      const down = fallen(this, r), hurt = this.state === "hit" || !this.holds(), att = this.state === "attack", D = (p, q) => toward(p, q, down), breath = Math.sin(now * 2) * 0.5;
      c.save();
      if (this.state === "defeat") { c.rotate(-r.tilt); c.translate(0, -r.lift * down); }                 // it sinks onto its belly, stone on top
      const H = D([r.wx, r.wy], [-18, -37]), ha = lerp(r.wa, 0.02, down), co = Math.cos(ha), si = Math.sin(ha), on = (x, y) => [H[0] + x * co - y * si, H[1] + x * si + y * co];
      const hy = Math.min(r.hy, -30), sw = Math.sin(now * 1.6) * 4;
      const pts = spline([on(-5, 2), D([r.ox, r.oy], [-62, -30]), D([r.hx, hy], [-94, -22]), D([r.bx - 4, -18], [-122, -13]), D([r.bx - 36, -14 - r.up * 0.12], [-144, -8]), D([r.bx - 54, -18 - r.up * 0.6 + sw * 0.4], [-160, -7])], 16);
      const fat = [36, 38, 38.5, 38, 36, 33.5, 31, 28, 24.5, 21, 17.5, 14.5, 12, 9.6, 7.6, 6].map((w) => w * (1 - down * 0.2));
      pts.forEach((p, i) => { if (p[1] + fat[i] * 0.94 > 0 && i > 3) p[1] = -fat[i] * 0.94; });
      // fan of the tail
      const e = pts[15], e0 = pts[13], ta = Math.atan2(e[1] - e0[1], e[0] - e0[0]);
      this.at(c, e[0], e[1], ta + Math.sin(now * 1.6 - 0.8) * 0.14 * (1 - down), () => {
        const k = 1 - down * 0.62;
        this.shape(c, [[-8, -5], [8, -20 * k, 26, -25 * k], [24, -14 * k, 33, -9 * k], [28, 0, 33, 10 * k], [24, 14 * k, 25, 25 * k], [8, 20 * k, -8, 5]], lip, 3.8);
        this.flat(c, [[-6, 1], [28, 0.6], [33, 10 * k], [24, 14 * k, 25, 25 * k], [8, 20 * k, -6, 4]], hexTint(lip, -0.34));
        for (const y of [-15, -5, 6, 16]) this.line(c, [[0, y * 0.2], [21, y * k]], tint(lip, -0.6), 1.8);
      });
      /* a strong fin on a short arm, used like a hand */
      const fin = (x, y, a, k, col) => this.at(c, x, y, a, () => {
        c.scale(k, k * (1 - down * 0.55));
        this.shape(c, [[-2, -11], [12, -14, 26, -17], [44, -25, 57, -20], [50, -13, 50, -10], [58, -9, 64, -3], [56, 0, 54, 4], [60, 7, 63, 13], [54, 13, 50, 15], [52, 20, 52, 26], [34, 24, 22, 14], [10, 13, -2, 11], [-14, 9, -14, 0], [-14, -9, -2, -11]], this.cel(0, -16, 0, 18, hexTint(col, 0.1), hexTint(col, -0.4), 0.56), 4);
        for (const [x1, y1] of [[48, -16], [55, -3], [54, 11], [45, 19]]) this.line(c, [[24, y1 * 0.3], [x1, y1]], tint(col, -0.62), 2.2);
      });
      const chest = toward(pts[2], pts[4], 0.6), flap = Math.sin(now * 2) * 0.06;
      const F0 = D([chest[0] + 26, chest[1] + 2], [14, -11]), N0 = D([chest[0] + 2, chest[1] + 8], [-72, -12]);
      fin(F0[0], F0[1], lerp(r.f - flap, 0.02, down), 0.96, hexTint(back, -0.22));
      // back, belly and slime
      tube(this, c, pts, fat, back, null, 4.6);
      { let last = null; const forward = (p, i) => { const d = pts[Math.min(15, i + 1)], o = pts[Math.max(0, i - 1)], ok = !last || (p[0] - last[0]) * (d[0] - o[0]) + (p[1] - last[1]) * (d[1] - o[1]) > 5 * Math.hypot(d[0] - o[0], d[1] - o[1]); if (ok) last = p; return ok; };       // no knot on the inside of the bend
        const a = beside(pts, fat, 1), b = beside(pts, fat.map((w, i) => w * (0.5 + 0.12 * Math.exp(-(((i - 8) / 2.6) ** 2)) * (1 - down))), 1).filter(forward).reverse(); this.flat(c, [a[0], ...soft(a), b[0], ...soft(b)], dim); }
      const n = 13, bp = pts.slice(0, n), bf = fat.slice(0, n), rim = bf.map((w) => w - 1.6), inner = bf.map((w, i) => w * (0.1 + 0.55 * (i / n) ** 2));
      const B0 = beside(bp, rim, -1), B1 = beside(bp, inner, -1), B2 = beside(bp, bf.map((w, i) => w * (0.42 + 0.4 * (i / n) ** 2)), -1), poly = (a, b) => { const q = b.slice().reverse(); return [a[0], ...soft(a), q[0], ...soft(q)]; };
      this.flat(c, poly(B0, B1), pdim); this.flat(c, poly(B0, B2), pale);
      for (const i of [3, 4, 5, 6, 7, 8]) this.line(c, [B1[i], [...toward(toward(B1[i], B0[i], 0.5), pts[i + 1], 0.12), ...B0[i]]], "#a98f9e", 2);
      this.flat(c, stripe(pts.slice(3, 9), [0.6, 4.4, 5.6, 5, 3.6, 0.6], 1, -1).map((p) => p.map((v, i) => v + (i % 2 ? -2 : -13 + down * 13))), sheen);
      for (const [i, k, q] of [[4, 0.1, 4], [6, 0.32, 3.4], [7, -0.02, 2.6], [9, 0.3, 2.8]]) { const b = beside(pts, fat, k)[i]; dot(this, c, b[0], b[1], q, tint(back, -0.3)); }
      /* whiskers: a row of points that never sinks into the ground */
      const whisker = (p, a, curl, len, w, col, k) => {
        const l = [[p[0] - Math.cos(a) * 4.6, p[1] - Math.sin(a) * 4.6], p], m = 12; let q = p;
        for (let j = 1; j < m; j++) { const b = a + curl * j + Math.sin(now * 2.2 - j * 0.55 + k) * 0.09 * (1 - down) * (j / 4); q = [q[0] + Math.cos(b) * len, Math.min(q[1] + Math.sin(b) * len, -2.6)]; l.push(q); }
        tube(this, c, l, l.map((_, j) => (j ? lerp(w, 0.8, (j - 1) / (m - 1)) : w * 0.45)), col, null, 3.6);
      };
      const gape = Math.max(0, r.open + breath * 0.08) * (1 - down * 0.7), J = gape * 27;
      whisker(on(61, 6), r.wf, r.cf, 10.5, 4.6, hexTint(lip, -0.3), 1.4);
      fin(N0[0], N0[1], lerp(r.n + flap, 0.02, down), 1.05, hexTint(back, 0.12));
      this.at(c, H[0], H[1], ha, () => {
        c.scale(0.96, 0.96);
        // the pinning stone, bound with a sacred rope
        this.at(c, 6, -33, r.st + (this.state === "idle" ? 0 : Math.sin(this.t * 34) * 0.05 * Math.max(0, 1 - this.t * 1.4)), () => {
          this.shape(c, [[-31, 10], [-37, -4], [-34, -20], [-23, -34], [-8, -46], [9, -44], [24, -36], [34, -20], [36, -3], [31, 10]], this.cel(-28, 0, 26, -22, "#6d6a78", P.helm, 0.42), 4.4);
          this.flat(c, [[-8, -46], [9, -44], [24, -36], [14, -37], [2, -40]], "#d6d2c6");
          this.flat(c, [[-33, -20], [-23, -33], [-10, -44], [-11, -37, -17, -34], [-18, -26, -24, -25], [-26, -19, -33, -20]], "#6f9a4c");          // moss
          this.line(c, [[-6, -38], [11, -38]], INK, 2.6); this.line(c, [[3, -38], [6, -29, 12, -22]], INK, 2.6); this.line(c, [[5, -30.4], [-5.4, -30.4], [-5.4, -22], [5, -22], [5, -30.4]], INK, 2.4);     // 石, for the avoidance of doubt
          for (const x of [-15, 12]) this.shape(c, [[x - 4, -11], [x + 4, -11], [x + 4, -4], [x + 9, -3], [x + 6, 5], [x - 2, 5], [x + 0.4, -2], [x - 4, -2]], "#fffaf0", 2.6);
          this.shape(c, [[-36, -17], [0, -9, 36, -17], [39, -12, 37, -8], [0, 0, -37, -8], [-39, -12, -36, -17]], P.trim, 3.4);
          for (const x of [-32, -24, -16, -8, 0, 8, 16, 24]) this.line(c, [[x, -13.4 - Math.abs(x) * 0.05], [x + 6, -5.6 - Math.abs(x) * 0.06]], "#94743a", 2);
        });
        // lower jaw, throat, then the skull with its long lip
        this.at(c, -36, 8, gape * 0.1, () => { c.translate(36, -8);
          this.shape(c, [[-46, 4], [-44, 24 + J * 0.6, -16, 33 + J * 0.8], [14, 41 + J, 44, 31 + J * 0.8], [64, 22 + J * 0.5, 64, 6], [10, 0, -46, 4]], pale, 4.4);
          this.flat(c, [[-44, 8], [-42, 24 + J * 0.6, -16, 31 + J * 0.8], [6, 37 + J, 24, 35 + J * 0.9], [-14, 28 + J * 0.8, -28, 8]], pdim);
          this.shape(c, [[-38, 10], [-30, 12 + J * 0.95, 10, 5 + J * 1.36], [54, 8 + J * 1.05, 62, 6], [10, -6, -38, 10]], "#4a1026", 3);
          if (gape > 0.3) { this.flat(c, [[-16, 5 + J * 1.02], [2, J * 0.66, 18, 3 + J * 0.76], [36, J * 0.62, 46, 5 + J * 0.98], [14, 7 + J * 1.3, -16, 5 + J * 1.02]], "#d8587a"); }
        });
        this.shape(c, [[-51, 13], [-60, -10, -42, -24], [-20, -39, 16, -36], [56, -34, 67, -9], [71, 4, 64, 11], [58, 13, 52, 9], [14, -7, -30, 12], [-42, 20, -51, 13]], this.cel(-44, 14, 44, -26, dim, back, 0.36), 4.6);
        if (gape > 0.12) for (const [x, y] of [[-20, 7.6], [-8, 4], [4, 1.8], [16, 1.4], [28, 2.6], [40, 5.4]]) this.flat(c, [[x - 4, y - 1.4], [x + 4, y - 1.6], [x, y + 6]], "#fff8e6");
        this.shape(c, [[-46, 12], [-38, 11, -28, 6], [14, -13, 54, 3], [62, 6, 66, 4], [68, 10, 61, 12], [54, 12, 48, 8], [14, -4, -26, 13], [-38, 20, -46, 12]], lip, 3);
        this.line(c, [[-30, 9.6], [12, -8.6, 50, 4.6]], hexTint(lip, 0.45), 2);
        this.flat(c, [[8, -32], [40, -32, 54, -18], [36, -26, 8, -28]], sheen); dot(this, c, -2, -30, 2.4, sheen);
        for (const [x, y, q] of [[-44, -6, 3.6], [-36, 2, 2.6], [-2, -21, 3], [6, -14, 2]]) dot(this, c, x, y, q, tint(back, -0.5));
        for (const x of [24, 36]) this.line(c, [[x, -13], [x + 2, -16, x + 5, -13.4]], INK, 2.6);                                             // nostrils
        // rope round the head
        this.line(c, [[-29, -33], [-44, -20, -45, 14]], INK, 8); this.line(c, [[-29, -33], [-44, -20, -45, 14]], P.trim, 4.6);
        for (const [x, y] of [[-35, -25], [-40, -16], [-43, -6], [-44.6, 4]]) this.line(c, [[x - 2.4, y - 1], [x + 2.4, y + 2.4]], "#94743a", 1.8);
        // small eyes, a long way apart
        const shut = !still && now % 4.1 < 0.14, eye = (x, y, q, s) => {
          this.ball(c, x, y, q + 2.6, back, 3.6);
          if (hurt) { cross(this, c, x, y, q * 0.62, INK, 3); return; }
          if (shut) { this.line(c, [[x - q, y], [x, y + 3, x + q, y]], INK, 3); return; }
          dot(this, c, x, y + 0.6, q, P.crest); this.flat(c, [[x - q * 0.62 + 1, y + 0.6], [x + 1, y - 2.2, x + q * 0.62 + 1, y + 0.6], [x + 1, y + 3.4, x - q * 0.62 + 1, y + 0.6]], INK); dot(this, c, x + 3, y - 1.4, 1.2, "#fff");
          this.shape(c, [[x - q - 3, y - s], [x, y - q - 5, x + q + 3, y - 4 + s], [x + q + 1, y - 1 + s * 0.6], [x, y - 3, x - q - 2, y + 1 - s]], dim, 2.8);
        };
        eye(54, -21, 6, att ? -5 : -2); eye(-15, -17, 7.4, att ? 6 : 3);
      });
      whisker(on(-33, 11), r.wn, r.cn, 11, 5.4, lip, 0);
      c.restore();
      if (still) return;
      if (this.state === "idle" || this.state === "win") for (const [x, s, k] of [[48, 3.6, 0], [66, 2.6, 0.7], [34, 2.4, 1.5]]) { const q = Math.max(0, Math.sin(now * 5.4 - k)) * (this.state === "win" ? 1 : Math.max(0, Math.sin(now * 0.9 - 0.3))); pebble(this, c, x, -s * 0.8 - q * 11, q * 2, s); }
      if (att && this.t > 0.2 && this.t < 0.72) world(this, c, S, () => {                                // the bridge breaks open under the other one's feet
        c.translate(this.offset({ dash: 1, px: 0 }), 0);
        const t = this.t - 0.2, rise = easeOut(clamp(t / 0.07, 0, 1)) * clamp((0.52 - t) / 0.2, 0, 1);
        this.line(c, [[100, 3], [122, 7], [136, 2], [156, 8], [176, 3], [198, 8], [222, 4]], "#120a18", 4.4 * rise); this.line(c, [[136, 3], [146, 12], [160, 14]], "#120a18", 3 * rise);
        for (const [x, w, h, a] of SLABS) this.at(c, x, 3, a, () => { const k = h * rise; if (k < 1) return; this.shape(c, [[-w * 0.62, 0], [-w * 0.5, -k * 0.8], [-w * 0.05, -k], [w * 0.5, -k * 0.7], [w * 0.62, 0]], "#6b6480", 3.6); this.flat(c, [[-w * 0.5, -k * 0.8], [-w * 0.05, -k], [w * 0.5, -k * 0.7], [0, -k * 0.55]], "#b9b2cc"); });
        for (const [x, a, v, s] of STONES) { const y = -8 + Math.sin(a) * v * 2.3 * t + 560 * t * t; if (y < 0) pebble(this, c, x + Math.cos(a) * v * 1.4 * t, y, t * 9 * (a + 1.5 > 0 ? 1 : -1), s); }
      });
    },
  });
}
